const QRCode = require("qrcode");

const BASE_URL = process.env.FRONTEND_URL || "http://localhost:5173";

/**
 * Generate a QR code PNG as a base64 data URI.
 * The QR encodes the public verification URL for a credential.
 *
 * @param {string} credentialId  MongoDB ObjectId string
 * @returns {Promise<string>}    base64 data URI  "data:image/png;base64,..."
 */
async function generateCredentialQR(credentialId) {
  const url = `${BASE_URL}/verify/${credentialId}`;
  return QRCode.toDataURL(url, {
    errorCorrectionLevel: "H",
    type: "image/png",
    quality: 0.92,
    margin: 2,
    color: {
      dark: "#0F172A",  // slate-900
      light: "#FFFFFF",
    },
    width: 300,
  });
}

/**
 * Generate a QR for a public profile URL.
 * @param {string} username
 * @returns {Promise<string>}
 */
async function generateProfileQR(username) {
  const url = `${BASE_URL}/u/${username}`;
  return QRCode.toDataURL(url, {
    errorCorrectionLevel: "M",
    width: 250,
    margin: 2,
    color: { dark: "#0F172A", light: "#FFFFFF" },
  });
}

module.exports = { generateCredentialQR, generateProfileQR };
