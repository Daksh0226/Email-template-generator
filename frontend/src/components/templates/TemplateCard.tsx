import React from 'react';
import { 
  Mail, 
  Calendar, 
  Trash2,
  Paperclip,
  Image
} from 'lucide-react';
import { Template } from '../../types';

interface TemplateCardProps {
  template: Template;
  onDelete: (template: Template) => void;
  onDuplicate?: (template: Template) => void;
  onSend?: (template: Template) => void;
}

const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  onDelete,
  onDuplicate,
  onSend
}) => {
  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const getPreviewText = (htmlContent: string) => {
    // Simple HTML strip for preview
    const textContent = htmlContent.replace(/<[^>]*>/g, '');
    return truncateText(textContent, 100);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-secondary-200 hover:shadow-md transition-shadow">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary-100 rounded-lg">
              <Mail className="h-5 w-5 text-primary-600" />
            </div>
            <div>
              <h3 className="font-semibold text-secondary-900">
                {template.title}
              </h3>
              <p className="text-sm text-secondary-500">
                {template.subject}
              </p>
            </div>
          </div>
        </div>

        {/* Template Preview */}
        <div className="mb-4">
          <div className="bg-secondary-50 rounded-lg p-3 h-20 overflow-hidden">
            <p className="text-sm text-secondary-600 line-clamp-3">
              {getPreviewText(template.body)}
            </p>
          </div>
        </div>

        {/* Recipients */}
        <div className="mb-4">
          <p className="text-xs text-secondary-500 mb-1">Recipients</p>
          <div className="flex flex-wrap gap-1">
            {template.to.slice(0, 2).map((email, index) => (
              <span 
                key={index}
                className="inline-flex items-center px-2 py-1 bg-primary-100 text-primary-700 text-xs rounded"
              >
                {email}
              </span>
            ))}
            {template.to.length > 2 && (
              <span className="inline-flex items-center px-2 py-1 bg-secondary-100 text-secondary-600 text-xs rounded">
                +{template.to.length - 2} more
              </span>
            )}
          </div>
        </div>

        {/* Attachments & Images */}
        {((template.attachments && template.attachments.length > 0) || 
          (template.images && template.images.length > 0)) && (
          <div className="mb-4">
            <div className="flex items-center space-x-4 text-xs text-secondary-500">
              {template.attachments && template.attachments.length > 0 && (
                <div className="flex items-center">
                  <Paperclip size={12} className="mr-1" />
                  {template.attachments.length} attachment{template.attachments.length !== 1 ? 's' : ''}
                </div>
              )}
              {template.images && template.images.length > 0 && (
                <div className="flex items-center">
                  <Image size={12} className="mr-1" />
                  {template.images.length} image{template.images.length !== 1 ? 's' : ''}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-secondary-500">
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <Calendar size={12} className="mr-1" />
              Created {new Date(template.createdAt).toLocaleDateString()}
            </div>
          </div>
          <div>
            Updated {new Date(template.updatedAt).toLocaleDateString()}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2 mt-4">
          <button
            onClick={() => onDelete(template)}
            className="w-full flex items-center justify-center px-3 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors"
          >
            <Trash2 size={14} className="mr-2" />
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default TemplateCard;