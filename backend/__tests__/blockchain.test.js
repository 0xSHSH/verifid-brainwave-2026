/**
 * Tests for blockchain.js's demo-mode fallback. These run with no
 * PRIVATE_KEY / CONTRACT_ADDRESS set (the default test environment), which
 * is exactly the "no blockchain configured yet" state every fresh clone of
 * this repo starts in — so these tests double as a guarantee that the app
 * is demoable out of the box.
 */

describe("blockchain.js — demo mode", () => {
  let blockchain;

  beforeEach(() => {
    // Force a clean module + env state for every test — isDemoMode() reads
    // process.env at call time, and we want to flip it between tests below.
    jest.resetModules();
    delete process.env.PRIVATE_KEY;
    delete process.env.CONTRACT_ADDRESS;
    blockchain = require("../services/blockchain");
  });

  it("isDemoMode() is true when PRIVATE_KEY and CONTRACT_ADDRESS are unset", () => {
    expect(blockchain.isDemoMode()).toBe(true);
  });

  it("isDemoMode() is true when values are left as their .env.example placeholders", () => {
    process.env.PRIVATE_KEY = "your_metamask_private_key_without_0x_prefix";
    process.env.CONTRACT_ADDRESS = "REPLACE_AFTER_DEPLOY";
    expect(blockchain.isDemoMode()).toBe(true);
  });

  it("isDemoMode() is false only once BOTH real values are present", () => {
    process.env.PRIVATE_KEY = "abc123";
    process.env.CONTRACT_ADDRESS = "0x1234567890123456789012345678901234567890";
    expect(blockchain.isDemoMode()).toBe(false);
  });

  it("storeCredentialOnChain() in demo mode returns a simulated tx with demo:true", async () => {
    const fakeHash = "0x" + "a".repeat(64);
    const result = await blockchain.storeCredentialOnChain(fakeHash);

    expect(result.demo).toBe(true);
    expect(result.txHash).toMatch(/^0x[a-f0-9]{64}$/);
    expect(typeof result.blockNumber).toBe("number");
    expect(typeof result.timestamp).toBe("number");
  }, 10000);

  it("verifyCredentialOnChain() finds a hash that was previously stored in demo mode", async () => {
    const fakeHash = "0x" + "b".repeat(64);
    await blockchain.storeCredentialOnChain(fakeHash);

    const verification = await blockchain.verifyCredentialOnChain(fakeHash);
    expect(verification.exists).toBe(true);
    expect(verification.demo).toBe(true);
    expect(verification.explorerUrl).toBeNull();
  }, 10000);

  it("verifyCredentialOnChain() correctly reports exists:false for a hash never stored — this IS the tamper-detection demo", async () => {
    const neverStoredHash = "0x" + "c".repeat(64);
    const verification = await blockchain.verifyCredentialOnChain(neverStoredHash);
    expect(verification.exists).toBe(false);
    expect(verification.explorerUrl).toBeNull();
  });

  it("batchVerifyOnChain() correctly distinguishes stored vs unstored hashes", async () => {
    const stored = "0x" + "d".repeat(64);
    const unstored = "0x" + "e".repeat(64);
    await blockchain.storeCredentialOnChain(stored);

    const { results, demo } = await blockchain.batchVerifyOnChain([stored, unstored]);
    expect(demo).toBe(true);
    expect(results).toEqual([true, false]);
  }, 10000);
});
