import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: [true, 'Event ID is required'],
    },
    registrationDate: {
      type: Date,
      default: Date.now,
    },
    registrationStatus: {
      type: String,
      enum: ['registered', 'cancelled'],
      default: 'registered',
    },
    attendanceStatus: {
      type: String,
      enum: ['pending', 'present', 'absent'],
      default: 'pending',
    },
    pointsAwarded: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index prevents duplicate registration rows for the same user & event
registrationSchema.index({ userId: 1, eventId: 1 }, { unique: true });
registrationSchema.index({ eventId: 1, registrationStatus: 1 });
registrationSchema.index({ userId: 1, registrationStatus: 1 });

const Registration = mongoose.model('Registration', registrationSchema);

export default Registration;

