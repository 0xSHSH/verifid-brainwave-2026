const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [100, "Name too long"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Invalid email"],
    },
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      lowercase: true,
      trim: true,
      minlength: [3, "Username min 3 chars"],
      maxlength: [30, "Username max 30 chars"],
      match: [/^[a-z0-9_-]+$/, "Username: letters, numbers, _ and - only"],
    },
    passwordHash: {
      type: String,
      required: true,
      select: false, // never returned by default
    },
    walletAddress: {
      type: String,
      default: null,
      trim: true,
      match: [/^0x[a-fA-F0-9]{40}$/, "Invalid Ethereum address"],
    },
    avatarUrl: {
      type: String,
      default: null,
    },
    bio: {
      type: String,
      default: "",
      maxlength: [300, "Bio max 300 chars"],
    },
    institution: {
      type: String,
      default: "",
      maxlength: [100, "Institution max 100 chars"],
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
    trustScore: {
      type: Number,
      default: null,
      min: 0,
      max: 100,
    },
    trustScoreUpdatedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Hash password before save
UserSchema.pre("save", async function (next) {
  if (!this.isModified("passwordHash")) return next();
  const salt = await bcrypt.genSalt(12);
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
  next();
});

// Compare password
UserSchema.methods.comparePassword = async function (plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

// Public-safe toJSON (strip passwordHash)
UserSchema.methods.toPublicJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  return obj;
};

module.exports = mongoose.model("User", UserSchema);
