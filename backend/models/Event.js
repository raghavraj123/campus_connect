import mongoose from 'mongoose';

export const EVENT_CATEGORIES = [
  'Technical',
  'Hackathon',
  'Workshop',
  'Cultural',
  'Sports',
  'Seminar',
  'Creative Arts',
  'Career',
  'Club Activity',
];

export const EVENT_STATUSES = ['published', 'cancelled', 'completed', 'draft'];

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      minlength: [3, 'Event title must be at least 3 characters'],
      maxlength: [120, 'Event title cannot exceed 120 characters'],
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
      maxlength: [260, 'Short description cannot exceed 260 characters'],
    },
    description: {
      type: String,
      required: [true, 'Full description is required'],
      trim: true,
      maxlength: [4000, 'Description cannot exceed 4000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Event category is required'],
      enum: {
        values: EVENT_CATEGORIES,
        message: 'Invalid event category',
      },
    },
    image: {
      type: String,
      trim: true,
      default: '/images/event-fallback.svg',
    },
    startTime: {
      type: Date,
      required: [true, 'Start date and time are required'],
    },
    endTime: {
      type: Date,
      required: [true, 'End date and time are required'],
    },
    venue: {
      type: String,
      required: [true, 'Event venue is required'],
      trim: true,
      maxlength: [140, 'Venue cannot exceed 140 characters'],
    },
    organizerName: {
      type: String,
      required: [true, 'Organizer name is required'],
      trim: true,
      maxlength: [100, 'Organizer name cannot exceed 100 characters'],
    },
    organizerContact: {
      type: String,
      required: [true, 'Organizer contact is required'],
      trim: true,
      maxlength: [120, 'Organizer contact cannot exceed 120 characters'],
    },
    organizerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    eligibility: {
      type: String,
      trim: true,
      default: 'Open to all students',
      maxlength: [160, 'Eligibility cannot exceed 160 characters'],
    },
    maxParticipants: {
      type: Number,
      required: [true, 'Maximum participant capacity is required'],
      min: [1, 'Capacity must be at least 1'],
      max: [10000, 'Capacity cannot exceed 10,000'],
    },
    registeredCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    registrationDeadline: {
      type: Date,
      required: [true, 'Registration deadline is required'],
    },
    featured: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: {
        values: EVENT_STATUSES,
        message: 'Invalid event status',
      },
      default: 'published',
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ status: 1, startTime: 1 });
eventSchema.index({ category: 1 });
eventSchema.index({ title: 'text', shortDescription: 'text', description: 'text', venue: 'text' });

const Event = mongoose.model('Event', eventSchema);

export default Event;

