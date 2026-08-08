import { Schema, model, Document, Types } from 'mongoose';

export interface IOrganization extends Document {
  user: Types.ObjectId; // Reference to User
  name: string;
  industry: string;
  website?: string;
  address?: string;
  description?: string;
  contactPerson: {
    name: string;
    designation: string;
    email: string;
    phone: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const OrganizationSchema = new Schema<IOrganization>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      unique: true,
    },
    name: {
      type: String,
      required: [true, 'Organization name is required'],
      trim: true,
    },
    industry: {
      type: String,
      required: [true, 'Industry type is required'],
      trim: true,
    },
    website: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    contactPerson: {
      name: {
        type: String,
        required: [true, 'Contact person name is required'],
        trim: true,
      },
      designation: {
        type: String,
        required: [true, 'Contact person designation is required'],
        trim: true,
      },
      email: {
        type: String,
        required: [true, 'Contact person email is required'],
        trim: true,
        lowercase: true,
      },
      phone: {
        type: String,
        required: [true, 'Contact person phone number is required'],
        trim: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

export const Organization = model<IOrganization>('Organization', OrganizationSchema);
