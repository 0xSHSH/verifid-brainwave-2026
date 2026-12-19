const express = require("express");
const fs = require("fs");
const path = require("path");
const { body, validationResult } = require("express-validator");
const Credential = require("../models/Credential");
const authMiddleware = require("../middleware/auth");
const { generateCredentialHash, verifyHashLocally } = require("../services/hash");
const { storeCredentialOnChain, verifyCredentialOnChain, isDemoMode } = require("../services/blockchain");
const { generateCredentialQR } = require("../services/qr");
const { autoTagCredential } = require("../services/ai");

const router = express.Router();
router.use(authMiddleware);

// ─── Helper ───────────────────────────────────────────────────────────────────
function buildExplorerUrl(txHash) {
  if (isDemoMode()) return null;
  const network = process.env.NETWORK || "amoy";
  const base =
    network === "mumbai"
      ? "https://mumbai.polygonscan.com" // dead since April 2024 — set NETWORK=amoy
      : "https://amoy.polygonscan.com";
  return `${base}/tx/${txHash}`;
}

// ─── GET /api/credentials ─────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    const credentials = await Credential.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json({ credentials, demoMode: isDemoMode() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/credentials ────────────────────────────────────────────────────
router.post(
  "/",
  [
    body("title").trim().notEmpty().withMessage("Title required"),
    body("issuer").trim().notEmpty().withMessage("Issuer required"),
    body("date").isISO8601().withMessage("Valid date required (ISO 8601)"),
    body("description").optional().trim(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const { title, issuer, date, description = "", fileUrl, filePublicId, tags } = req.body;

      if (fileUrl && (typeof fileUrl !== "string" || !/^https?:\/\//i.test(fileUrl))) {
        return res.status(400).json({ error: "Expected an HTTP(S) upload URL" });
      }
      const credentialHash = generateCredentialHash({
        userId: req.user.id,
        title,
        issuer,
        date: new Date(date),
        description,
      });

      // Auto-tag with Gemini (optional — silently skip if no API key)
      let finalTags = Array.isArray(tags) ? tags : [];
      if (finalTags.length === 0 && process.env.GEMINI_API_KEY) {
        try {
          finalTags = await autoTagCredential({ title, issuer, description });
        } catch (_) {}
      }

      const credential = await Credential.create({
        userId: req.user.id,
        title,
        issuer,
        date: new Date(date),
        description,
        fileUrl: fileUrl || null,
        filePublicId: filePublicId || null,
        credentialHash,
        tags: finalTags,
        status: "draft",
      });

      // Generate QR — don't fail the whole request if QR fails
      try {
        credential.qrCode = await generateCredentialQR(credential._id.toString());
        await credential.save();
      } catch (_) {}

      res.status(201).json({ credential });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// ─── GET /api/credentials/:id ─────────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const credential = await Credential.findOne({ _id: req.params.id, userId: req.user.id });
    if (!credential) return res.status(404).json({ error: "Credential not found" });
    res.json({ credential });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── PATCH /api/credentials/:id ───────────────────────────────────────────────
router.patch("/:id", async (req, res) => {
  try {
    const credential = await Credential.findOne({ _id: req.params.id, userId: req.user.id });
    if (!credential) return res.status(404).json({ error: "Credential not found" });
    const locked = ["pending", "minted"].includes(credential.status);
    if (credential.status === "pending") return res.status(409).json({ error: "Mint in progress" });
    if (locked && Object.keys(req.body).some(key => key !== "isPublic")) {
      return res.status(400).json({ error: "Cannot edit a minted credential — it is anchored to the blockchain." });
    }
    const allowed = ["description", "tags", "isPublic"];
    for (const key of allowed) {
      if (req.body[key] !== undefined) credential[key] = req.body[key];
    }
    if (!locked) credential.credentialHash = generateCredentialHash(credential);
    await credential.save();
    res.json({ credential });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── DELETE /api/credentials/:id ──────────────────────────────────────────────
router.delete("/:id", async (req, res) => {
  try {
    const credential = await Credential.findOneAndDelete({ _id: req.params.id, userId: req.user.id, status: { $ne: "pending" } });
    if (!credential) return res.status(404).json({ error: "Credential not found" });

    // Best-effort cleanup of the attached certificate file. Failures here
    // must never block the credential deletion itself.
    const asset = credential.filePublicId;
    if (asset && path.basename(asset).startsWith(req.user.id + "-") &&
        (asset === path.basename(asset) || asset === "verifid-credentials/" + path.basename(asset))) {
      if (credential.fileUrl?.includes("/uploads/")) {
        // Local disk storage
        try {
          const filePath = path.join(__dirname, "../uploads", path.basename(credential.filePublicId));
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        } catch (_) {}
      } else if (
        process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
      ) {
        // Cloudinary storage
        try {
          const cloudinary = require("cloudinary").v2;
          cloudinary.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET,
          });
          await cloudinary.uploader.destroy(credential.filePublicId);
        } catch (_) {}
      }
    }

    res.json({ message: "Credential deleted", id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/credentials/:id/mint ──────────────────────────────────────────
router.post("/:id/mint", async (req, res) => {
  let claimed = false;
  try {
    const credential = await Credential.findOne({ _id: req.params.id, userId: req.user.id });
    if (!credential) return res.status(404).json({ error: "Credential not found" });
    if (credential.status === "pending") return res.status(409).json({ error: "Mint in progress" });
    if (credential.status === "minted") {
      return res.status(400).json({
        error: "Already minted",
        txHash: credential.txHash,
        explorerUrl: buildExplorerUrl(credential.txHash),
      });
    }

    if (!credential.credentialHash) {
      return res.status(400).json({ error: "No hash computed for this credential" });
    }

    credential.credentialHash = generateCredentialHash(credential);
    credential.status = "pending";
    await credential.save();
    claimed = true;

    const result = await storeCredentialOnChain(credential.credentialHash);

    credential.txHash = result.txHash;
    credential.blockNumber = result.blockNumber;
    credential.mintedAt = new Date(result.timestamp * 1000);
    credential.status = "minted";
    // tag demo credentials clearly
    if (result.demo && !credential.tags.includes("Demo")) {
      credential.tags = [...credential.tags, "Demo"];
    }
    await credential.save();

    res.json({
      credential,
      message: result.demo
        ? "Credential stored (demo mode — simulated blockchain TX)"
        : "Credential minted successfully! ⛓️",
      explorerUrl: buildExplorerUrl(result.txHash),
      demo: result.demo,
    });
  } catch (err) {
    try {
      if (!claimed && err.name === "VersionError") return res.status(409).json({ error: "Credential changed" });
      if (claimed) await Credential.findOneAndUpdate(
        { _id: req.params.id, userId: req.user.id, status: "pending" }, { status: "failed" }
      );
    } catch (_) {}
    console.error("Mint error:", err.message);
    res.status(500).json({ error: `Mint failed: ${err.message}` });
  }
});

// ─── GET /api/credentials/:id/verify ─────────────────────────────────────────
router.get("/:id/verify", async (req, res) => {
  try {
    const credential = await Credential.findOne({ _id: req.params.id, userId: req.user.id });
    if (!credential) return res.status(404).json({ error: "Credential not found" });

    if (!credential.credentialHash) {
      return res.status(400).json({ error: "No hash to verify" });
    }

    const localIntact = verifyHashLocally(
      {
        userId: req.user.id,
        title: credential.title,
        issuer: credential.issuer,
        date: credential.date,
        description: credential.description,
      },
      credential.credentialHash
    );

    const chainResult = await verifyCredentialOnChain(credential.credentialHash);

    res.json({
      localIntact,
      onChain: chainResult,
      overallVerified: credential.status === "minted" && localIntact && chainResult.exists,
      demo: chainResult.demo,
      credential: {
        title: credential.title,
        issuer: credential.issuer,
        date: credential.date,
        status: credential.status,
        txHash: credential.txHash,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/credentials/:id/qr ─────────────────────────────────────────────
router.get("/:id/qr", async (req, res) => {
  try {
    const credential = await Credential.findOne({ _id: req.params.id, userId: req.user.id });
    if (!credential) return res.status(404).json({ error: "Credential not found" });

    if (!credential.qrCode) {
      credential.qrCode = await generateCredentialQR(credential._id.toString());
      await credential.save();
    }

    res.json({ qrCode: credential.qrCode });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
