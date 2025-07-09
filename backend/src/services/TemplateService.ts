import { BaseService } from './BaseService';
import TemplateModel, { ITemplate } from '../models/Template';

export class TemplateService extends BaseService<ITemplate> {
  async create(data: Partial<ITemplate>): Promise<ITemplate> {
    if (!data.projectId) {
      throw new Error('projectId is required to create a template');
    }
    return await TemplateModel.create(data);
  }

  async getAll(projectId: string): Promise<ITemplate[]> {
    return await TemplateModel.find({ projectId });
  }

  async delete(id: string, projectId: string): Promise<void> {
    await TemplateModel.deleteOne({ _id: id, projectId });
  }
}
