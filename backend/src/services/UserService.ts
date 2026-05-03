import { BaseService } from './BaseService';
import UserModel, { IUser } from '../models/User';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export class UserService extends BaseService<IUser> {
  async create(data: Partial<IUser>): Promise<IUser> {
    if (!data.email || !data.password || !data.name) {
      throw new Error("Name, email, and password are required");
    }

    const existingUser = await UserModel.findOne({ email: data.email });
    if (existingUser) {
      throw new Error("Email already registered");
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await UserModel.create({
      ...data,
      password: hashedPassword,
    });

    return user;
  }

  async login(email: string, password: string): Promise<string> {
    const user = await UserModel.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new Error("Invalid credentials");
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT secret not configured");
    }

    const token = jwt.sign({ id: user._id, name: user.name }, process.env.JWT_SECRET, {
      expiresIn: '1h',
    });

    return token;
  }

  async getAll(userId?: string): Promise<IUser[]> {
    return await UserModel.find();
  }

  async delete(id: string, userId?: string): Promise<void> {
    await UserModel.deleteOne({ _id: id });
  }

  async findById(id: string): Promise<IUser | null> {
    return await UserModel.findById(id);
  }
}
