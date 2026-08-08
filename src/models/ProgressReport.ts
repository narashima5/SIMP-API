import { Schema, model, Document, Types } from 'mongoose';

export interface IProgressReport extends Document {
  student: Types.ObjectId; // Reference to Student
  coordinator: Types.ObjectId; // Reference to FacultyCoordinator
  internship: Types.ObjectId; // Reference to Internship
  weekNumber: number;
  startDate: Date;
  endDate: Date;
  tasksCompleted: string;
  challengesFaced?: string;
  hoursLogged: number;
  status: 'pending' | 'approved' | 'rejected';
  comments?: string;
  submissionDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ProgressReportSchema = new Schema<IProgressReport>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student reference is required'],
    },
    coordinator: {
      type: Schema.Types.ObjectId,
      ref: 'FacultyCoordinator',
      required: [true, 'Coordinator reference is required'],
    },
    internship: {
      type: Schema.Types.ObjectId,
      ref: 'Internship',
      required: [true, 'Internship reference is required'],
    },
    weekNumber: {
      type: Number,
      required: [true, 'Week number is required'],
      min: [1, 'Week number must be at least 1'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    tasksCompleted: {
      type: String,
      required: [true, 'Tasks completed description is required'],
    },
    challengesFaced: {
      type: String,
    },
    hoursLogged: {
      type: Number,
      required: [true, 'Hours logged is required'],
      min: [0, 'Hours logged cannot be negative'],
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    comments: {
      type: String,
      trim: true,
    },
    submissionDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Unique report per student per week
ProgressReportSchema.index({ student: 1, weekNumber: 1 }, { unique: true });

export const ProgressReport = model<IProgressReport>('ProgressReport', ProgressReportSchema);
