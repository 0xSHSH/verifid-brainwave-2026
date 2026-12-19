const crypto = require("crypto");

/**
 * Generate a deterministic SHA-256 hash from credential metadata.
 * The same input always produces the same hash — this is the core trust guarantee.
 *
 * IMPORTANT: Never change this function after credentials are minted.
 * Changing the input format would invalidate all existing on-chain hashes.
 *
 * @param {Object} params
 * @param {string} params.userId       MongoDB ObjectId as string
 * @param {string} params.title        Credential title
 * @param {string} params.issuer       Issuing organization
 * @param {string|Date} params.date    Credential date (ISO string or Date)
 * @param {string} params.description  Optional description
 * @returns {string}  0x-prefixed hex string (64 chars = bytes32)
 */
function generateCredentialHash({ userId, title, issuer, date, description = "" }) {
  // Normalize inputs to prevent whitespace / case divergence
  const normalized = {
    userId: String(userId).trim(),
    title: String(title).trim().toLowerCase(),
    issuer: String(issuer).trim().toLowerCase(),
    date:
      date instanceof Date
        ? date.toISOString().split("T")[0] // YYYY-MM-DD
        : String(date).split("T")[0],
    description: String(description).trim().toLowerCase(),
  };

  // Canonical string — field order is fixed and must never change
  const canonical = [
    `userId:${normalized.userId}`,
    `title:${normalized.title}`,
    `issuer:${normalized.issuer}`,
    `date:${normalized.date}`,
    `description:${normalized.description}`,
    `verifid:v1`, // version tag so future schema changes can be detected
  ].join("|");

  const hash = crypto.createHash("sha256").update(canonical).digest("hex");
  return `0x${hash}`;
}

/**
 * Verify that a given hash matches the expected value from credential metadata.
 * Used during the "tamper demo" — if the metadata was changed, hashes won't match.
 */
function verifyHashLocally(credentialMetadata, storedHash) {
  const computed = generateCredentialHash(credentialMetadata);
  return computed === storedHash;
}

module.exports = { generateCredentialHash, verifyHashLocally };
