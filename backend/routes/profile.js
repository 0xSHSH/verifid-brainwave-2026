const express = require("express");
const User = require("../models/User");
const Credential = require("../models/Credential");
const { verifyCredentialOnChain, batchVerifyOnChain, isDemoMode } = require("../services/blockchain");
const { computeTrustScore } = require("../services/ai");
const { generateProfileQR } = require("../services/qr");

const { verifyHashLocally } = require("../services/hash");

function metadataMatches(c) {
  return verifyHashLocally({
    userId: c.userId._id, title: c.title, issuer: c.issuer,
    date: c.date, description: c.description,
  }, c.credentialHash);
}

const router = express.Router();

// ─── IMPORTANT: Static sub-routes MUST come before /:username ─────────────────
// /api/profile/verify/:credentialId was being swallowed by /:username

// ─── GET /api/profile/verify/:credentialId ────────────────────────────────────
// Public single-credential verification (no auth required)
router.get("/verify/:credentialId", async (req, res) => {
  try {
    const credential = await Credential.findById(req.params.credentialId).populate(
      "userId",
      "name username avatarUrl isPublic"
    );

    if (!credential || !credential.isPublic || !credential.userId?.isPublic) {
      return res.status(404).json({ error: "Credential not found or private" });
    }

    if (credential.status !== "minted" || !credential.credentialHash) {
      return res.json({
        verified: false,
        reason: "Not yet minted — no blockchain record exists",
        credential: {
          title: credential.title,
          issuer: credential.issuer,
          date: credential.date,
          description: credential.description,
          tags: credential.tags,
          status: credential.status,
          txHash: null,
          mintedAt: null,
        },
        student: credential.userId,
      });
    }

    const chainResult = await verifyCredentialOnChain(credential.credentialHash);

    res.json({
      verified: chainResult.exists && metadataMatches(credential),
      demo: chainResult.demo,
      credential: {
        title: credential.title,
        issuer: credential.issuer,
        date: credential.date,
        description: credential.description,
        tags: credential.tags,
        status: credential.status,
        txHash: credential.txHash,
        mintedAt: credential.mintedAt,
      },
      student: credential.userId,
      chainData: chainResult,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/profile/:username ───────────────────────────────────────────────
router.get("/:username", async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username.toLowerCase() });

    if (!user || !user.isPublic) {
      return res.status(404).json({ error: "Profile not found" });
    }

    const credentials = await Credential.find({
      userId: user._id,
      isPublic: true,
    }).select("-filePublicId -qrCode").sort({ date: -1 });

    const publicUser = user.toPublicJSON();
    delete publicUser.email;
    const profileQR = await generateProfileQR(user.username).catch(() => null);

    res.json({
      user: publicUser,
      credentials,
      profileQR,
      totalCredentials: credentials.length,
      mintedCredentials: credentials.filter((c) => c.status === "minted").length,
      demoMode: isDemoMode(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/profile/:username/verify-all ────────────────────────────────────
router.get("/:username/verify-all", async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username.toLowerCase() });
    if (!user || !user.isPublic) {
      return res.status(404).json({ error: "Profile not found" });
    }

    const minted = await Credential.find({
      userId: user._id,
      isPublic: true,
      status: "minted",
      credentialHash: { $ne: null },
    });

    if (minted.length === 0) {
      return res.json({
        results: [],
        allVerified: false,
        verifiedCount: 0,
        totalChecked: 0,
        demoMode: isDemoMode(),
      });
    }

    const hashes = minted.map((c) => c.credentialHash);
    const { results, timestamps, demo } = await batchVerifyOnChain(hashes);

    const verificationResults = minted.map((c, i) => ({
      credentialId: c._id,
      title: c.title,
      issuer: c.issuer,
      verified: results[i] && metadataMatches(c),
      timestamp: timestamps[i] ? new Date(timestamps[i] * 1000).toISOString() : null,
      txHash: c.txHash,
    }));

    res.json({
      results: verificationResults,
      allVerified: verificationResults.every(r => r.verified),
      verifiedCount: verificationResults.filter(r => r.verified).length,
      totalChecked: minted.length,
      demoMode: demo,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/profile/:username/trust-score ──────────────────────────────────
router.post("/:username/trust-score", async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username.toLowerCase() });
    if (!user || !user.isPublic) return res.status(404).json({ error: "Profile not found" });

    const credentials = await Credential.find({ userId: user._id, isPublic: true });
    const { score, summary, tags } = await computeTrustScore({ user, credentials });

    user.trustScore = score;
    user.trustScoreUpdatedAt = new Date();
    await user.save();

    res.json({ score, summary, tags });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
