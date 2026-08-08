import { Schema, model, Document, Types } from 'mongoose';

export interface IStudent extends Document {
  user: Types.ObjectId; // Reference to User
  name: string;
  studentId: string; // e.g. 2023CS8042
  department: string;
  phone?: string;
  cgpa?: number;
  skills: string[];
  resumeUrl?: string;
  bio?: string;
  assignedCoordinator?: Types.ObjectId; // Reference to FacultyCoordinator
  currentInternship?: Types.ObjectId; // Reference to Internship (if placed)
  placementStatus: 'unplaced' | 'applied' | 'placed' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

const StudentSchema = new Schema<IStudent>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      unique: true,
    },
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
    },
    studentId: {
      type: String,
      required: [true, 'Student ID/Roll Number is required'],
      unique: true,
      trim: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    cgpa: {
      type: Number,
      min: [0, 'CGPA cannot be less than 0'],
      max: [10, 'CGPA cannot exceed 10'],
    },
    skills: {
      type: [String],
      default: [],
    },
    resumeUrl: {
      type: String,
      trim: true,
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
    },
    assignedCoordinator: {
      type: Schema.Types.ObjectId,
      ref: 'FacultyCoordinator',
    },
    currentInternship: {
      type: Schema.Types.ObjectId,
      ref: 'Internship',
    },
    placementStatus: {
      type: String,
      enum: ['unplaced', 'applied', 'placed', 'completed'],
      default: 'unplaced',
    },
  },
  {
    timestamps: true,
  }
);

export const Student = model<IStudent>('Student', StudentSchema);
