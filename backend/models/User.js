import mongoose from 'mongoose';

export const ALLOWED_INTERESTS = [
  'Technology',
  'Coding',
  'Sports',
  'Music',
  'Dance',
  'Photography',
  'Entrepreneurship',
  'Creative arts',
  'Career development',
];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      select: false,
    },
    rollNumber: {
      type: String,
      trim: true,
      default: '',
      maxlength: [30, 'Roll number cannot exceed 30 characters'],
    },
    course: {
      type: String,
      trim: true,
      default: '',
      maxlength: [60, 'Course cannot exceed 60 characters'],
    },
    branch: {
      type: String,
      trim: true,
      default: '',
      maxlength: [60, 'Branch cannot exceed 60 characters'],
    },
    year: {
      type: Number,
      min: [1, 'Year must be between 1 and 6'],
      max: [6, 'Year must be between 1 and 6'],
      default: 1,
    },
    role: {
      type: String,
      enum: ['student', 'admin'],
      default: 'student',
    },
    interests: {
      type: [String],
      default: [],
    },
    savedEvents: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Event',
      },
    ],
    points: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    _id: this._id,
    name: this.name,
    email: this.email,
    rollNumber: this.rollNumber,
    course: this.course,
    branch: this.branch,
    year: this.year,
    role: this.role,
    interests: this.interests || [],
    savedEvents: this.savedEvents || [],
    points: this.points || 0,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

const User = mongoose.model('User', userSchema);

export default User;

