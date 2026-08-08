import { Schema, model, Document, Types } from 'mongoose';

export interface IFacultyCoordinator extends Document {
  user: Types.ObjectId; // Reference to User
  name: string;
  employeeId: string;
  department: string;
  designation: string;
  phone?: string;
  assignedStudents: Types.ObjectId[]; // Array of references to Student
  createdAt: Date;
  updatedAt: Date;
}

const FacultyCoordinatorSchema = new Schema<IFacultyCoordinator>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      unique: true,
    },
    name: {
      type: String,
      required: [true, 'Coordinator name is required'],
      trim: true,
    },
    employeeId: {
      type: String,
      required: [true, 'Employee ID is required'],
      unique: true,
      trim: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    assignedStudents: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Student',
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const FacultyCoordinator = model<IFacultyCoordinator>('FacultyCoordinator', FacultyCoordinatorSchema);
