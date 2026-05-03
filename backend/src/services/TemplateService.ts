// src/services/TemplateService.ts
import { BaseService } from './BaseService';
import TemplateModel, { ITemplate } from '../models/Template';

export class TemplateService extends BaseService<ITemplate> {
  async create(data: Partial<ITemplate> & { _userInfo: { id: string; name: string } }): Promise<ITemplate> {
    try {
      console.log('TemplateService create called with:', data);
      const { _userInfo, ...templateData } = data;

      console.log('Template data after extraction:', templateData);
      console.log('User info:', _userInfo);

      const template = new TemplateModel(templateData);
      (template as any)._userInfo = _userInfo;

      console.log('Template model created, about to save...');
      const savedTemplate = await template.save();
      console.log('Template saved successfully:', savedTemplate);

      return savedTemplate;
    } catch (error) {
      console.error('TemplateService create error:', error);
      throw error;
    }
  }

  async getAll(projectId: string, userId: string): Promise<ITemplate[]> {
    return await TemplateModel.find({ projectId, userId });
  }

  async delete(id: string, projectId: string, userId: string): Promise<void> {
    await TemplateModel.deleteOne({ _id: id, projectId, userId });
  }
}
