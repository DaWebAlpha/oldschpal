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

// ✅ Schema definition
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
      sparse: true, // allows null duplicates
      unique: true,
      lowercase: true,
      validate: {
        validator: value => !value || validator.isEmail(value),
        message: props => `${props.value} is not a valid email address!`,
      },
    },
    phoneNumber: {
      type: String,
      sparse: true,
      unique: true,
      validate: {
        validator: value => !value || validator.isMobilePhone(value, 'any'),
        message: props => `${props.value} is not a valid phone number!`,
      },
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false, // hide password by default in queries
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

// ✅ Custom validation: must provide either email or phone
userSchema.pre('validate', function (next) {
  if (!this.email && !this.phoneNumber) {
    this.invalidate('email', 'Either email or phone number must be provided');
    this.invalidate('phoneNumber', 'Either phone number or email must be provided');
  }
  next();
});

// 🔐 Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// 🔍 Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model('User', userSchema);

