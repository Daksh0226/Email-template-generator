import mongoose, { Document } from 'mongoose';
import { IBaseDocument } from './BaseDocument';

export interface IUser extends IBaseDocument {
  name: string;
  email: string;
  password: string;
}

const userSchema = new mongoose.Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdBy: { type: String },
  updatedBy: { type: String },
});

export default mongoose.model<IUser>('User', userSchema);