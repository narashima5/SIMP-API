import { Schema, model, Document, Types } from 'mongoose';

export interface IApplication extends Document {
  student: Types.ObjectId; // Reference to Student
  internship: Types.ObjectId; // Reference to Internship
  status: 'pending' | 'shortlisted' | 'accepted' | 'rejected';
  coverLetter?: string;
  resumeUrlOverride?: string; // Custom resume for this application, if any
  appliedDate: Date;
  reviewedDate?: Date;
  feedback?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ApplicationSchema = new Schema<IApplication>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student reference is required'],
    },
    internship: {
      type: Schema.Types.ObjectId,
      ref: 'Internship',
      required: [true, 'Internship reference is required'],
    },
    status: {
      type: String,
      enum: ['pending', 'shortlisted', 'accepted', 'rejected'],
      default: 'pending',
    },
    coverLetter: {
      type: String,
      maxlength: [1000, 'Cover letter cannot exceed 1000 characters'],
    },
    resumeUrlOverride: {
      type: String,
      trim: true,
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    reviewedDate: {
      type: Date,
    },
    feedback: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent double application to the same internship
ApplicationSchema.index({ student: 1, internship: 1 }, { unique: true });

export const Application = model<IApplication>('Application', ApplicationSchema);
