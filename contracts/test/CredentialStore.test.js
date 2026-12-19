const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CredentialStore", function () {
  let contract;
  let owner, addr1, addr2;

  // Helper: compute a bytes32 hash from a string
  const toHash = (s) => ethers.keccak256(ethers.toUtf8Bytes(s));

  beforeEach(async () => {
    [owner, addr1, addr2] = await ethers.getSigners();
    const CredentialStore = await ethers.getContractFactory("CredentialStore");
    contract = await CredentialStore.deploy();
  });

  describe("storeCredential", () => {
    it("stores a hash and emits CredentialStored", async () => {
      const hash = toHash("Brainwave 2026 First Place");
      await expect(contract.connect(addr1).storeCredential(hash))
        .to.emit(contract, "CredentialStored")
        .withArgs(hash, (ts) => ts > 0, addr1.address);
    });

    it("records timestamp greater than zero", async () => {
      const hash = toHash("test-credential");
      await contract.storeCredential(hash);
      expect(await contract.credentials(hash)).to.be.gt(0);
    });

    it("records storedBy address", async () => {
      const hash = toHash("test-address");
      await contract.connect(addr1).storeCredential(hash);
      expect(await contract.storedBy(hash)).to.equal(addr1.address);
    });

    it("reverts if hash already stored", async () => {
      const hash = toHash("duplicate");
      await contract.storeCredential(hash);
      await expect(contract.storeCredential(hash)).to.be.revertedWith(
        "CredentialStore: already stored"
      );
    });

    it("allows different hashes from same address", async () => {
      await contract.storeCredential(toHash("cred-1"));
      await contract.storeCredential(toHash("cred-2"));
      expect(await contract.credentials(toHash("cred-1"))).to.be.gt(0);
      expect(await contract.credentials(toHash("cred-2"))).to.be.gt(0);
    });
  });

  describe("verifyCredential", () => {
    it("returns exists=false for unstored hash", async () => {
      const [exists, ts, recorder] = await contract.verifyCredential(toHash("ghost"));
      expect(exists).to.be.false;
      expect(ts).to.equal(0);
      expect(recorder).to.equal(ethers.ZeroAddress);
    });

    it("returns exists=true with correct data after storage", async () => {
      const hash = toHash("verified-cred");
      await contract.connect(addr2).storeCredential(hash);
      const [exists, ts, recorder] = await contract.verifyCredential(hash);
      expect(exists).to.be.true;
      expect(ts).to.be.gt(0);
      expect(recorder).to.equal(addr2.address);
    });
  });

  describe("batchVerify", () => {
    it("verifies multiple hashes at once", async () => {
      const h1 = toHash("batch-1");
      const h2 = toHash("batch-2");
      const h3 = toHash("batch-3-not-stored");
      await contract.storeCredential(h1);
      await contract.storeCredential(h2);

      const [results, timestamps] = await contract.batchVerify([h1, h2, h3]);
      expect(results[0]).to.be.true;
      expect(results[1]).to.be.true;
      expect(results[2]).to.be.false;
      expect(timestamps[0]).to.be.gt(0);
      expect(timestamps[2]).to.equal(0);
    });
  });
});
