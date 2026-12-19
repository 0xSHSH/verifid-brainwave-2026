const mongoose = require("mongoose");

const CredentialSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [150, "Title max 150 chars"],
    },
    issuer: {
      type: String,
      required: [true, "Issuer is required"],
      trim: true,
      maxlength: [100, "Issuer max 100 chars"],
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
    },
    description: {
      type: String,
      default: "",
      maxlength: [500, "Description max 500 chars"],
    },
    fileUrl: {
      type: String,
      default: null, // Cloudinary URL or local path
    },
    filePublicId: {
      type: String,
      default: null, // Cloudinary public_id for deletion
    },

    // Blockchain fields
    credentialHash: {
      type: String,
      default: null, // hex string: 0x...
      index: true,
    },
    txHash: {
      type: String,
      default: null, // blockchain transaction hash
    },
    blockNumber: {
      type: Number,
      default: null,
    },
    mintedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["draft", "pending", "minted", "failed"],
      default: "draft",
    },

    // Display fields
    isPublic: {
      type: Boolean,
      default: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    qrCode: {
      type: String, // base64 data URI
      default: null,
    },
  },
  { timestamps: true, optimisticConcurrency: true }
);

// Compound index for user's credentials sorted by date
CredentialSchema.index({ userId: 1, date: -1 });

// Public-safe projection helper (called on query results)
CredentialSchema.methods.toPublicJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model("Credential", CredentialSchema);
