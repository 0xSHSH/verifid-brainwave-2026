/**
 * Shared validation helpers used across routes.
 */

const isValidEthAddress = (addr) => /^0x[a-fA-F0-9]{40}$/.test(addr);

const isValidHexHash = (hash) => /^0x[a-fA-F0-9]{64}$/.test(hash);

const sanitizeUsername = (username) =>
  username.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");

module.exports = { isValidEthAddress, isValidHexHash, sanitizeUsername };
