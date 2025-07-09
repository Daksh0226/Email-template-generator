import mongoose, { Document } from 'mongoose';
import { IBaseDocument } from './BaseDocument';

export interface ITemplate extends IBaseDocument {
  title: string;
  subject: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  body: string;
  attachments?: string[]; 
  projectId: string;
}

const templateSchema = new mongoose.Schema<ITemplate>({
  title: { type: String, required: true },
  subject: { type: String, required: true },
  to: [{ type: String, required: true }],
  cc: [{ type: String }],
  bcc: [{ type: String }],
  body: { type: String, required: true },
  attachments: [{ type: String }],
  projectId: { type: String, required: true },
  createdBy: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedBy: { type: String },
  updatedAt: { type: Date }
}, { timestamps: true });

export default mongoose.model<ITemplate>('Template', templateSchema);