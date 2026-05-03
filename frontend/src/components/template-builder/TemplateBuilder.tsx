import React, { useState } from 'react';
import { Save, Eye, Plus, Trash2, Move } from 'lucide-react';
import { EmailComponent } from '../../types';
import Button from '../common/Button';
import Modal from '../common/Modal';

interface TemplateBuilderProps {
  onSave: (components: EmailComponent[], htmlContent: string) => void;
  isLoading?: boolean;
}

const TemplateBuilder: React.FC<TemplateBuilderProps> = ({ onSave, isLoading }) => {
  const [components, setComponents] = useState<EmailComponent[]>([]);
  const [previewMode, setPreviewMode] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState<string | null>(null);

  const addComponent = (type: EmailComponent['type']) => {
    const newComponent: EmailComponent = {
      id: `component-${Date.now()}`,
      type,
      content: getDefaultContent(type),
      styles: getDefaultStyles(type)
    };
    setComponents([...components, newComponent]);
  };

  const getDefaultContent = (type: EmailComponent['type']): string => {
    switch (type) {
      case 'text':
        return 'Enter your text here...';
      case 'image':
        return 'https://via.placeholder.com/300x200';
      case 'button':
        return 'Click Here';
      default:
        return '';
    }
  };

  const getDefaultStyles = (type: EmailComponent['type']) => {
    switch (type) {
      case 'text':
        return {
          fontSize: '16px',
          color: '#333333',
          padding: '10px',
          textAlign: 'left' as const,
        };
      case 'image':
        return {
          width: '100%',
          maxWidth: '300px',
          height: 'auto',
          padding: '10px',
        };
      case 'button':
        return {
          backgroundColor: '#007bff',
          color: '#ffffff',
          padding: '12px 24px',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontSize: '16px',
          textDecoration: 'none',
          display: 'inline-block',
        };
      default:
        return {};
    }
  };

  const updateComponent = (id: string, updates: Partial<EmailComponent>) => {
    setComponents(components.map(comp => 
      comp.id === id ? { ...comp, ...updates } : comp
    ));
  };

  const deleteComponent = (id: string) => {
    setComponents(components.filter(comp => comp.id !== id));
    if (selectedComponent === id) {
      setSelectedComponent(null);
    }
  };

  const moveComponent = (id: string, direction: 'up' | 'down') => {
    const index = components.findIndex(comp => comp.id === id);
    if (
      (direction === 'up' && index > 0) ||
      (direction === 'down' && index < components.length - 1)
    ) {
      const newComponents = [...components];
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      [newComponents[index], newComponents[targetIndex]] = [newComponents[targetIndex], newComponents[index]];
      setComponents(newComponents);
    }
  };

  const generateHTML = (): string => {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Email Template</title>
        </head>
        <body style="margin: 0; padding: 20px; font-family: Arial, sans-serif;">
          <div style="max-width: 600px; margin: 0 auto;">
            ${components.map(component => {
              const styleString = Object.entries(component.styles || {})
                .map(([key, value]) => `${key.replace(/([A-Z])/g, '-$1').toLowerCase()}: ${value}`)
                .join('; ');
              
              switch (component.type) {
                case 'text':
                  return `<div style="${styleString}">${component.content}</div>`;
                case 'image':
                  return `<img src="${component.content}" style="${styleString}" alt="Email image" />`;
                case 'button':
                  return `<a href="#" style="${styleString}">${component.content}</a>`;
                default:
                  return `<div style="${styleString}">${component.content}</div>`;
              }
            }).join('\n')}
          </div>
        </body>
      </html>
    `;
  };

  const handleSave = () => {
    const htmlContent = generateHTML();
    onSave(components, htmlContent);
  };

  const renderComponent = (component: EmailComponent) => {
    const isSelected = selectedComponent === component.id;
    
    return (
      <div
        key={component.id}
        className={`relative border-2 ${isSelected ? 'border-primary-500' : 'border-transparent'} rounded-lg p-2 hover:border-primary-300 cursor-pointer`}
        onClick={() => setSelectedComponent(component.id)}
      >
        {component.type === 'text' && (
          <div
            style={component.styles}
            dangerouslySetInnerHTML={{ __html: component.content }}
          />
        )}
        {component.type === 'image' && (
          <img
            src={component.content}
            alt="Template image"
            style={component.styles}
          />
        )}
        {component.type === 'button' && (
          <button style={component.styles}>
            {component.content}
          </button>
        )}
        
        {isSelected && (
          <div className="absolute top-0 right-0 flex space-x-1 bg-white shadow-lg rounded-bl-lg p-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                moveComponent(component.id, 'up');
              }}
              className="p-1 hover:bg-secondary-100 rounded"
              title="Move up"
            >
              <Move size={12} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                moveComponent(component.id, 'down');
              }}
              className="p-1 hover:bg-secondary-100 rounded"
              title="Move down"
            >
              <Move size={12} className="rotate-180" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteComponent(component.id);
              }}
              className="p-1 hover:bg-red-100 text-red-600 rounded"
              title="Delete"
            >
              <Trash2 size={12} />
            </button>
          </div>
        )}
      </div>
    );
  };

  const selectedComponentData = components.find(comp => comp.id === selectedComponent);

  return (
    <div className="h-full flex">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r border-secondary-200 flex flex-col">
        {/* Component Library */}
        <div className="p-4 border-b border-secondary-200">
          <h3 className="font-medium text-secondary-900 mb-3">Add Components</h3>
          <div className="space-y-2">
            <button
              onClick={() => addComponent('text')}
              className="w-full p-3 text-left border border-secondary-200 rounded-lg hover:bg-secondary-50 transition-colors"
            >
              <div className="font-medium">Text Block</div>
              <div className="text-sm text-secondary-600">Add text content</div>
            </button>
            <button
              onClick={() => addComponent('image')}
              className="w-full p-3 text-left border border-secondary-200 rounded-lg hover:bg-secondary-50 transition-colors"
            >
              <div className="font-medium">Image</div>
              <div className="text-sm text-secondary-600">Add an image</div>
            </button>
            <button
              onClick={() => addComponent('button')}
              className="w-full p-3 text-left border border-secondary-200 rounded-lg hover:bg-secondary-50 transition-colors"
            >
              <div className="font-medium">Button</div>
              <div className="text-sm text-secondary-600">Add a call-to-action button</div>
            </button>
          </div>
        </div>

        {/* Properties Panel */}
        {selectedComponentData && (
          <div className="flex-1 p-4 overflow-y-auto">
            <h3 className="font-medium text-secondary-900 mb-3">Properties</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">
                  Content
                </label>
                {selectedComponentData.type === 'text' ? (
                  <textarea
                    value={selectedComponentData.content}
                    onChange={(e) => updateComponent(selectedComponentData.id, { content: e.target.value })}
                    className="w-full px-3 py-2 border border-secondary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                    rows={4}
                  />
                ) : (
                  <input
                    type="text"
                    value={selectedComponentData.content}
                    onChange={(e) => updateComponent(selectedComponentData.id, { content: e.target.value })}
                    className="w-full px-3 py-2 border border-secondary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">
                  Font Size
                </label>
                <input
                  type="text"
                  value={selectedComponentData.styles?.fontSize || '16px'}
                  onChange={(e) => updateComponent(selectedComponentData.id, {
                    styles: { ...selectedComponentData.styles, fontSize: e.target.value }
                  })}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700 mb-1">
                  Color
                </label>
                <input
                  type="color"
                  value={selectedComponentData.styles?.color || '#333333'}
                  onChange={(e) => updateComponent(selectedComponentData.id, {
                    styles: { ...selectedComponentData.styles, color: e.target.value }
                  })}
                  className="w-full h-10 border border-secondary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              {selectedComponentData.type === 'button' && (
                <div>
                  <label className="block text-sm font-medium text-secondary-700 mb-1">
                    Background Color
                  </label>
                  <input
                    type="color"
                    value={selectedComponentData.styles?.backgroundColor || '#007bff'}
                    onChange={(e) => updateComponent(selectedComponentData.id, {
                      styles: { ...selectedComponentData.styles, backgroundColor: e.target.value }
                    })}
                    className="w-full h-10 border border-secondary-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Main Canvas */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="bg-white border-b border-secondary-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPreviewMode(!previewMode)}
              >
                <Eye size={16} className="mr-2" />
                {previewMode ? 'Edit' : 'Preview'}
              </Button>
            </div>
            <Button
              onClick={handleSave}
              disabled={isLoading || components.length === 0}
              size="sm"
            >
              <Save size={16} className="mr-2" />
              {isLoading ? 'Saving...' : 'Save Template'}
            </Button>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 bg-secondary-50 p-8 overflow-y-auto">
          <div className="max-w-2xl mx-auto bg-white shadow-lg rounded-lg min-h-96">
            <div className="p-8">
              {components.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-secondary-400 mb-4">
                    <Plus size={48} className="mx-auto" />
                  </div>
                  <h3 className="text-lg font-medium text-secondary-900 mb-2">
                    Start Building Your Template
                  </h3>
                  <p className="text-secondary-600">
                    Add components from the sidebar to get started
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {components.map(renderComponent)}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewMode && (
        <Modal
          isOpen={previewMode}
          onClose={() => setPreviewMode(false)}
          title="Template Preview"
          size="lg"
        >
          <div className="bg-white border border-secondary-200 rounded-lg p-6 max-h-96 overflow-y-auto">
            <div dangerouslySetInnerHTML={{ __html: generateHTML() }} />
          </div>
        </Modal>
      )}
    </div>
  );
};

export default TemplateBuilder;