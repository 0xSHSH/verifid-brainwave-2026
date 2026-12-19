/**
 * Format a date string/Date object into a readable string.
 * e.g. "June 14, 2026"
 */
export function formatDate(date) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Truncate a long hex string (tx hash, address) for display.
 * e.g. "0x4a9f...c831"
 */
export function truncateHash(hash, chars = 4) {
  if (!hash) return "";
  if (hash.length <= chars * 2 + 2) return hash;
  return `${hash.slice(0, chars + 2)}...${hash.slice(-chars)}`;
}

/**
 * Format a Polygon explorer URL for a tx hash or address.
 */
export function explorerUrl(hashOrAddress, type = "tx", network = "amoy") {
  const base = network === "mumbai" ? "https://mumbai.polygonscan.com" : "https://amoy.polygonscan.com";
  return `${base}/${type}/${hashOrAddress}`;
}

/**
 * Capitalize first letter of a string.
 */
export function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}
