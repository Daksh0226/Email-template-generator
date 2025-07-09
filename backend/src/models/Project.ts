import mongoose, { Document } from 'mongoose';
import { IBaseDocument } from './BaseDocument';

export interface IProject extends IBaseDocument {
  name: string;
  userId: string;
}

const projectSchema = new mongoose.Schema<IProject>({
  name: { type: String, required: true },
  userId: { type: String, required: true },
  createdBy: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedBy: { type: String },
  updatedAt: { type: Date }
}, { timestamps: true });

export default mongoose.model<IProject>('Project', projectSchema);