import { Document } from 'mongoose';

export interface IBaseDocument extends Document {
  createdBy?: string;
  createdAt?: Date;
  updatedBy?: string;
  updatedAt?: Date;
}