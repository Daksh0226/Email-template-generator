// src/services/TemplateService.ts
import { BaseService } from './BaseService';
import TemplateModel, { ITemplate } from '../models/Template';

export class TemplateService extends BaseService<ITemplate> {
  async create(data: Partial<ITemplate> & { _userInfo: { id: string; name: string } }): Promise<ITemplate> {
    const { _userInfo, ...templateData } = data;

    const template = new TemplateModel(templateData);
    (template as any)._userInfo = _userInfo;

    return await template.save();
  }

  async getAll(projectId: string, userId: string): Promise<ITemplate[]> {
    return await TemplateModel.find({ projectId, userId });
  }

  async delete(id: string, projectId: string, userId: string): Promise<void> {
    await TemplateModel.deleteOne({ _id: id, projectId, userId });
  }
}
