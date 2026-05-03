import React, { useState, useMemo, useEffect } from 'react';
import ReactQuill from 'react-quill';
import Button from '../common/Button';
import { useAppStore } from '../../store/useAppStore';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  height?: string;
  showTokens?: boolean;
  label?: string;
  required?: boolean;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = 'Enter text...',
  height = '200px',
  showTokens = true,
  label,
  required = false,
}) => {
  const [editorInstance, setEditorInstance] = useState<any>(null);
  const { tokens, fetchTokens } = useAppStore();

  useEffect(() => {
    fetchTokens();
  }, [fetchTokens]);

  const modules = useMemo(() => ({
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ color: [] }, { background: [] }],
      [{ list: 'ordered' }, { list: 'bullet' }],
      [{ align: [] }],
      ['link', 'image'],
      ['clean'],
    ],
    clipboard: {
      matchVisual: false,
    },
  }), []);

  const formats = [
    'header', 'font', 'size',
    'bold', 'italic', 'underline', 'strike', 'blockquote',
    'list', 'bullet', 'indent',
    'link', 'image', 'video',
    'color', 'background',
    'align',
  ];

  const insertToken = (token: any) => {
    if (editorInstance) {
      const quill = editorInstance.getEditor();
      const range = quill.getSelection();
      const index = range ? range.index : quill.getLength();
      
      // Insert the token with double curly braces
      const tokenValue = `{{${token.value}}}`;
      quill.insertText(index, tokenValue, {
        background: '#e3f2fd',
        color: '#1976d2',
        bold: true,
      });
      
      // Move cursor after the inserted token
      quill.setSelection(index + tokenValue.length);
    }
  };

  const handleChange = (content: string) => {
    onChange(content);
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      <div className="border border-gray-300 rounded-lg overflow-hidden rich-text-editor">
        <ReactQuill
          ref={setEditorInstance}
          theme="snow"
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          modules={modules}
          formats={formats}
          style={{
            height: height,
            maxHeight: height,
          }}
          className="bg-white"
        />
      </div>


    </div>
  );
};

export default RichTextEditor;