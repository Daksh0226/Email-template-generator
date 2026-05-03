import mongoose from 'mongoose';
import { IBaseDocument } from './BaseDocument';
import { AuditPlugin } from '../plugins/AuditPlugin';

export interface ITemplate extends IBaseDocument {
  title: string;
  subject: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  body: string;
  bodyType?: 'html' | 'text';
  attachments?: {
    filename: string;
    path: string;
    size: number;
    type: string;
  }[];
  images?: {
    filename: string;
    path: string;
    alt?: string;
    size: number;
  }[];
  projectId: string;
  userId?: string;
  createdBy?: string;
  updatedBy?: string;
}

const templateSchema = new mongoose.Schema<ITemplate>({
  title: { type: String, required: true },
  subject: { type: String, required: true },
  to: [{ type: String, required: true }],
  cc: [{ type: String }],
  bcc: [{ type: String }],
  body: { type: String, required: true },
  bodyType: { type: String, enum: ['html', 'text'], default: 'html' },
  attachments: [{
    filename: { type: String, required: true },
    path: { type: String, required: true },
    size: { type: Number, required: true },
    type: { type: String, required: true }
  }],
  images: [{
    filename: { type: String, required: true },
    path: { type: String, required: true },
    alt: { type: String },
    size: { type: Number, required: true }
  }],
  projectId: { type: String, required: true },
  userId: { type: String }, // Owner of the template
  createdBy: { type: String }, // User who created the template
  updatedBy: { type: String } // User who last updated the template
}, { timestamps: true });

// ✅ Automatically adds: userId, createdBy, updatedBy, createdAt, updatedAt
AuditPlugin.apply(templateSchema);

export default mongoose.model<ITemplate>('Template', templateSchema);
