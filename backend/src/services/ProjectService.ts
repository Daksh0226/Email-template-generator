// src/services/ProjectService.ts
import { BaseService } from './BaseService';
import ProjectModel, { IProject } from '../models/Project';
import mongoose from 'mongoose';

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

  async update(id: string, userId: string, data: Partial<IProject> & { _userInfo: { id: string; name: string } }) {
    console.log('=== PROJECT SERVICE UPDATE ===');
    console.log('ID:', id);
    console.log('User ID:', userId);
    console.log('Data:', data);
    
    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      console.log('Invalid ObjectId:', id);
      throw new Error('Invalid project ID');
    }
    
    // Check if the project exists first
    const existingProject = await ProjectModel.findOne({ _id: id, userId });
    console.log('Existing project:', existingProject);
    
    if (!existingProject) {
      console.log('Project not found with ID:', id, 'and userId:', userId);
      throw new Error('Project not found or you do not have permission to update it');
    }
    
    const { _userInfo, ...projectData } = data;
    
    console.log('Project data to update:', projectData);
    console.log('User info:', _userInfo);
    
    const updateData = {
      ...projectData,
      updatedBy: _userInfo.name,
      updatedAt: new Date()
    };
    
    console.log('Final update data:', updateData);
    console.log('Query filter:', { _id: id, userId });
    
    const updatedProject = await ProjectModel.findOneAndUpdate(
      { _id: id, userId },
      updateData,
      { new: true }
    );

    console.log('Updated project result:', updatedProject);

    if (!updatedProject) {
      console.log('Project not found or permission denied after update');
      throw new Error('Project not found or you do not have permission to update it');
    }

    return updatedProject;
  }

  async delete(id: string, userId: string) {
    await ProjectModel.deleteOne({ _id: id, userId });
  }
}
