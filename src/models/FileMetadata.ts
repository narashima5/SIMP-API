import { Schema, model, Document, Types } from 'mongoose';

export interface IFileMetadata extends Document {
  user: Types.ObjectId;
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  category: 'resume' | 'offer_letter' | 'completion_certificate';
  url: string;
  createdAt: Date;
  updatedAt: Date;
}

const FileMetadataSchema = new Schema<IFileMetadata>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
    },
    filename: {
      type: String,
      required: [true, 'Filename is required'],
    },
    originalName: {
      type: String,
      required: [true, 'Original name is required'],
    },
    mimetype: {
      type: String,
      required: [true, 'Mimetype is required'],
    },
    size: {
      type: Number,
      required: [true, 'File size is required'],
    },
    category: {
      type: String,
      enum: ['resume', 'offer_letter', 'completion_certificate'],
      required: [true, 'Category is required'],
    },
    url: {
      type: String,
      required: [true, 'URL is required'],
    },
  },
  {
    timestamps: true,
  }
);

export const FileMetadata = model<IFileMetadata>('FileMetadata', FileMetadataSchema);
