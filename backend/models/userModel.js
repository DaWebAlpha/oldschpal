import mongoose from 'mongoose';
import validator from 'validator';
import { createId } from '@paralleldrive/cuid2';
import bcrypt from 'bcrypt';

// ✅ Reusable name field
const nameField = {
  type: String,
  required: true,
  trim: true,
  minlength: 2,
  maxlength: 30,
  lowercase: true,
  validate: {
    validator: str => /^[A-Za-z0-9\s_-]+$/.test(str),
    message: props =>
      `${props.value} contains invalid characters. Only letters, numbers, spaces, hyphens, and underscores are allowed.`,
  },
};

// ✅ User schema
const userSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      default: () => createId(),
      unique: true,
      immutable: true,
    },
    firstName: nameField,
    lastName: nameField,
    email: {
      type: String,
      trim: true,
      required: true,
      unique: true,
      lowercase: true,
      validate: {
        validator: validator.isEmail,
        message: props => `${props.value} is not a valid email address!`,
      },
    },
    phoneNumber: {
      type: String,
      required: true,
      trim:true,
      unique: true,
      validate: {
        validator: value => validator.isMobilePhone(value, 'any'),
        message: props => `${props.value} is not a valid phone number!`,
      },
    },
    password: {
      type: String,
      trim: true,
      required: true,
      minlength: 6,
      maxlength: 120,
    },
    birthDate: {
      type: Date,
      required: true,
    },
    gender: {
      type: String,
      required: true,
      enum: ['male', 'female', 'other'],
    },
  },
  { timestamps: true }
);

// 🔐 Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// 🔍 Compare password method
userSchema.methods.comparePassword = async function (plainTextPassword) {
  return await bcrypt.compare(plainTextPassword, this.password);
};

export const User = mongoose.model('User', userSchema);
