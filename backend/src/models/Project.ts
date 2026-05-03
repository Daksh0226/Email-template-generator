import mongoose from 'mongoose';
import { AuditPlugin } from '../plugins/AuditPlugin';
import { IBaseDocument } from './BaseDocument';
import { time } from 'console';

export interface IProject extends IBaseDocument {
  name: string;
  description?: string;
  userId?: string;
  createdBy?: string;
  updatedBy?: string;
}

const projectSchema = new mongoose.Schema<IProject>({
  name: { type: String, required: true },
  description: { type: String },
  userId: { type: String }, // Owner of the project
  createdBy: { type: String }, // User who created the project
  updatedBy: { type: String }, // User who last updated the project
}, { timestamps: true }); // Automatically adds createdAt and updatedAt fields

// Apply the OOP-style audit plugin
AuditPlugin.apply(projectSchema);

export default mongoose.model<IProject>('Project', projectSchema);
