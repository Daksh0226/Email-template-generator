// src/services/ProjectService.ts
import { BaseService } from './BaseService';
import ProjectModel, { IProject } from '../models/Project';

export class ProjectService extends BaseService<IProject> {
  async create(data: Partial<IProject> & { _userInfo: { id: string; name: string } }) {
    const { _userInfo, ...projectData } = data;

    const project = new ProjectModel(projectData);
    (project as any)._userInfo = _userInfo;

    return await project.save();
  }

  async getAll(userId: string) {
    return await ProjectModel.find({ userId });
  }

  async delete(id: string, userId: string) {
    await ProjectModel.deleteOne({ _id: id, userId });
  }
}
