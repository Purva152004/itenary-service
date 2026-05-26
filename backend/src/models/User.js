const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"]
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false
    },
    avatar: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) {
    return;
  }

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function matchPassword(password) {
  if (!this.password) {
    return false;
  }

const isBcryptHash =
  this.password.startsWith("$2a$") ||
  this.password.startsWith("$2b$") ||
  this.password.startsWith("$2y$");

  if (!isBcryptHash) {
    const isLegacyMatch = password === this.password;

    if (isLegacyMatch) {
      const salt = await bcrypt.genSalt(12);
      this.password = await bcrypt.hash(password, salt);
      await this.save();
    }

    return isLegacyMatch;
  }

  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model("User", userSchema);