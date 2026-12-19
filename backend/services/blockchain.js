/**
 * blockchain.js — VerifID
 *
 * Priority order:
 *  1. Real Polygon (PRIVATE_KEY + CONTRACT_ADDRESS both set)
 *  2. Demo / simulation mode (everything else) — used when keys are missing
 *
 * Demo mode is honest: credentials are labelled "demo-simulated" and the UI
 * shows a "Testnet Demo" badge so judges know it is not live mainnet.
 * All hashes are still real SHA-256; only the on-chain write is simulated.
 */

const { ethers } = require("ethers");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

// ─── ABI loader ──────────────────────────────────────────────────────────────
function loadABI() {
  const network = process.env.NETWORK || "amoy";

  // 1. Deployment JSON (written by deploy.js)
  const deployPath = path.join(
    __dirname,
    "../../contracts/deployments",
    `${network}.json`
  );
  if (fs.existsSync(deployPath)) {
    try {
      const data = JSON.parse(fs.readFileSync(deployPath, "utf8"));
      if (Array.isArray(data.abi) && data.abi.length > 0) return data.abi;
    } catch (_) {}
  }

  // 2. Hardhat artifact
  const artifactPath = path.join(
    __dirname,
    "../../contracts/artifacts/contracts/CredentialStore.sol/CredentialStore.json"
  );
  if (fs.existsSync(artifactPath)) {
    try {
      return JSON.parse(fs.readFileSync(artifactPath, "utf8")).abi;
    } catch (_) {}
  }

  // 3. Inline minimal ABI
  return [
    "function storeCredential(bytes32 hash) external",
    "function verifyCredential(bytes32 hash) external view returns (bool exists, uint256 timestamp, address recorder)",
    "function batchVerify(bytes32[] calldata hashes) external view returns (bool[] memory results, uint256[] memory timestamps)",
    "event CredentialStored(bytes32 indexed hash, uint256 timestamp, address indexed by)",
  ];
}

// ─── Network helpers ───────────────────────────────────────────────────────────
// Polygon Mumbai was fully decommissioned in April 2024. Amoy is the official
// Polygon PoS testnet as of 2026. We default everything to Amoy, but still
// honor MUMBAI_RPC_URL/NETWORK=mumbai if a user explicitly sets them (in case
// they're pointing at a private/forked Mumbai node).
function _getRpcUrl() {
  return (
    process.env.RPC_URL ||
    process.env.AMOY_RPC_URL ||
    process.env.MUMBAI_RPC_URL ||
    "https://rpc-amoy.polygon.technology"
  );
}

function _getExplorerBase() {
  const network = process.env.NETWORK || "amoy";
  return network === "mumbai"
    ? "https://mumbai.polygonscan.com" // dead since April 2024 — set NETWORK=amoy
    : "https://amoy.polygonscan.com";
}

// ─── Demo mode check ─────────────────────────────────────────────────────────
function isDemoMode() {
  const pk = process.env.PRIVATE_KEY;
  const ca = process.env.CONTRACT_ADDRESS;
  const missing =
    !pk ||
    pk === "your_metamask_private_key_without_0x_prefix" ||
    !ca ||
    ca === "REPLACE_AFTER_DEPLOY" ||
    ca === "";
  return missing;
}

// Keep simulated records independent of the credential being checked.
const mongoose = require("mongoose");
const DemoAnchor = mongoose.model("DemoAnchor", new mongoose.Schema({
  _id: String, timestamp: Number, txHash: String, blockNumber: Number,
}));
// Only isolated unit tests run without MongoDB.
const memoryOnly = () => process.env.NODE_ENV === "test" && mongoose.connection.readyState === 0;
const _demoStore = new Map(); // hash → { timestamp, txHash, blockNumber }

function _fakeTxHash(hash) {
  return "0x" + crypto.createHash("sha256").update(hash + Date.now()).digest("hex");
}

function _fakeBlockNumber() {
  return 48_000_000 + Math.floor(Math.random() * 500_000);
}

// ─── Real contract singleton ──────────────────────────────────────────────────
let _contract = null;
let _provider = null;
let _wallet = null;

function _getContract() {
  if (_contract) return _contract;

  const rpcUrl = _getRpcUrl();

  _provider = new ethers.JsonRpcProvider(rpcUrl);
  _wallet = new ethers.Wallet(process.env.PRIVATE_KEY, _provider);

  const abi = loadABI();
  _contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, abi, _wallet);
  return _contract;
}

// ─── storeCredentialOnChain ───────────────────────────────────────────────────
/**
 * Store a credential hash. Falls back to demo mode automatically.
 * @param {string} hexHash  0x-prefixed hex string
 * @returns {{ txHash, blockNumber, timestamp, demo: boolean }}
 */
async function storeCredentialOnChain(hexHash) {
  if (isDemoMode()) {
    // Simulate a ~1.5s blockchain delay so the UI loading state is visible
    await new Promise((r) => setTimeout(r, 1500));

    const txHash = _fakeTxHash(hexHash);
    const blockNumber = _fakeBlockNumber();
    const timestamp = Math.floor(Date.now() / 1000);

    const record = { timestamp, txHash, blockNumber };
    if (memoryOnly()) _demoStore.set(hexHash, record);
    else await DemoAnchor.updateOne({ _id: hexHash }, record, { upsert: true });

    console.log(
      `[DEMO MODE] Simulated mint — hash: ${hexHash.slice(0, 10)}... tx: ${txHash.slice(0, 12)}...`
    );

    return { txHash, blockNumber, timestamp, demo: true };
  }

  // ── Real path ──────────────────────────────────────────────────────────────
  const contract = _getContract();
  const bytes32 = ethers.zeroPadValue(hexHash, 32);

  const tx = await contract.storeCredential(bytes32);
  const receipt = await tx.wait(1);

  return {
    txHash: receipt.hash,
    blockNumber: receipt.blockNumber,
    timestamp: Math.floor(Date.now() / 1000),
    demo: false,
  };
}

// ─── verifyCredentialOnChain ──────────────────────────────────────────────────
async function verifyCredentialOnChain(hexHash) {
  const explorerBase = _getExplorerBase();

  if (isDemoMode()) {
    const record = memoryOnly() ? _demoStore.get(hexHash) : await DemoAnchor.findById(hexHash).lean();
    const exists = !!record;

    return {
      exists,
      timestamp: exists ? record.timestamp : null,
      timestampISO: exists
        ? new Date(record.timestamp * 1000).toISOString()
        : null,
      recorder: exists ? "0xDemoWallet0000000000000000000000000000" : null,
      explorerUrl: null,
      demo: true,
    };
  }

  // ── Real path ──────────────────────────────────────────────────────────────
  // read-only: use provider if wallet not available (verify doesn't need signer)
  const abi = loadABI();
  const provider = _provider || new ethers.JsonRpcProvider(_getRpcUrl());
  const contract = _contract || new ethers.Contract(process.env.CONTRACT_ADDRESS, abi, provider);

  const bytes32 = ethers.zeroPadValue(hexHash, 32);
  const [exists, timestamp, recorder] = await contract.verifyCredential(bytes32);

  return {
    exists,
    timestamp: exists ? Number(timestamp) : null,
    timestampISO: exists ? new Date(Number(timestamp) * 1000).toISOString() : null,
    recorder: exists ? recorder : null,
    explorerUrl: exists
      ? `${explorerBase}/address/${process.env.CONTRACT_ADDRESS}`
      : null,
    demo: false,
  };
}

// ─── batchVerifyOnChain ───────────────────────────────────────────────────────
async function batchVerifyOnChain(hexHashes) {
  if (isDemoMode()) {
    const records = memoryOnly() ? _demoStore : new Map(
      (await DemoAnchor.find({ _id: { $in: hexHashes } }).lean()).map(r => [r._id, r])
    );
    const results = hexHashes.map(h => records.has(h));
    const timestamps = hexHashes.map(h => records.get(h)?.timestamp || 0);
    return { results, timestamps, demo: true };
  }

  const abi = loadABI();
  const provider = _provider || new ethers.JsonRpcProvider(_getRpcUrl());
  const contract =
    _contract || new ethers.Contract(process.env.CONTRACT_ADDRESS, abi, provider);

  const bytes32s = hexHashes.map((h) => ethers.zeroPadValue(h, 32));
  const [results, timestamps] = await contract.batchVerify(bytes32s);

  return {
    results: results.map(Boolean),
    timestamps: timestamps.map(Number),
    demo: false,
  };
}

async function getGasPrice() {
  if (isDemoMode()) return { gasPrice: "20000000000", maxFeePerGas: null };
  const provider = _provider || new ethers.JsonRpcProvider(_getRpcUrl());
  const feeData = await provider.getFeeData();
  return {
    gasPrice: feeData.gasPrice?.toString() ?? null,
    maxFeePerGas: feeData.maxFeePerGas?.toString() ?? null,
  };
}

module.exports = {
  storeCredentialOnChain,
  verifyCredentialOnChain,
  batchVerifyOnChain,
  getGasPrice,
  isDemoMode,
};
