import { Schema, model, Document, Types } from 'mongoose';

export interface IInternship extends Document {
  organization: Types.ObjectId; // Reference to Organization
  title: string;
  description: string;
  skillsRequired: string[];
  durationWeeks: number;
  location: string; // e.g. 'Remote', 'Onsite', 'Hybrid'
  stipend: number; // Stipend amount, 0 for unpaid
  status: 'draft' | 'open' | 'filled' | 'closed';
  applicantsCount: number;
  internshipType: 'Full-time' | 'Part-time' | 'Contract' | 'Temporary';
  startDate?: Date;
  endDate?: Date;
  openingsCount: number;
  applicationDeadline?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const InternshipSchema = new Schema<IInternship>(
  {
    organization: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: [true, 'Organization reference is required'],
    },
    title: {
      type: String,
      required: [true, 'Internship title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Internship description is required'],
    },
    skillsRequired: {
      type: [String],
      default: [],
    },
    durationWeeks: {
      type: Number,
      required: [true, 'Duration in weeks is required'],
      min: [1, 'Duration must be at least 1 week'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    stipend: {
      type: Number,
      required: [true, 'Stipend value is required (enter 0 if unpaid)'],
      min: [0, 'Stipend cannot be negative'],
    },
    status: {
      type: String,
      enum: ['draft', 'open', 'filled', 'closed'],
      default: 'open',
    },
    applicantsCount: {
      type: Number,
      default: 0,
    },
    internshipType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Temporary'],
      default: 'Full-time',
    },
    startDate: {
      type: Date,
    },
    endDate: {
      type: Date,
    },
    openingsCount: {
      type: Number,
      default: 1,
    },
    applicationDeadline: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

export const Internship = model<IInternship>('Internship', InternshipSchema);
