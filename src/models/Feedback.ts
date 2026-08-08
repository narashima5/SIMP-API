import { Schema, model, Document, Types } from 'mongoose';

export interface IFeedback extends Document {
  internship: Types.ObjectId; // Reference to Internship
  student: Types.ObjectId; // Reference to Student
  submittedBy: Types.ObjectId; // Reference to User (Student, Org, or Coordinator)
  targetRole: 'student' | 'organization'; // Who receives this feedback
  rating: number; // 1 to 5
  comments: string;
  createdAt: Date;
  updatedAt: Date;
}

const FeedbackSchema = new Schema<IFeedback>(
  {
    internship: {
      type: Schema.Types.ObjectId,
      ref: 'Internship',
      required: [true, 'Internship reference is required'],
    },
    student: {
      type: Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student reference is required'],
    },
    submittedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Submitter reference is required'],
    },
    targetRole: {
      type: String,
      enum: ['student', 'organization'],
      required: [true, 'Target role is required'],
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    comments: {
      type: String,
      required: [true, 'Comments are required'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Feedback = model<IFeedback>('Feedback', FeedbackSchema);
