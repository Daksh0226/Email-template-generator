import { BaseService } from './BaseService';
import ProjectModel, { IProject } from '../models/Project';

export class ProjectService extends BaseService<IProject> {
  async create(data: Partial<IProject>) {
    return await ProjectModel.create(data);
  }

  async getAll(userId: string) {
    return await ProjectModel.find({ userId });
  }

  async delete(id: string, userId: string) {
    await ProjectModel.deleteOne({ _id: id, userId });
  }
}