import React, { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

interface SimpleRichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
  height?: string;
}

const SimpleRichTextEditor = forwardRef<any, SimpleRichTextEditorProps>(({
  value,
  onChange,
  placeholder = 'Enter text...',
  label,
  required = false,
  height = '200px'
}, ref) => {
  const internalRef = useRef<any>(null);
  
  useImperativeHandle(ref, () => ({
    getEditor: () => internalRef.current?.getEditor(),
    focus: () => internalRef.current?.focus(),
    blur: () => internalRef.current?.blur()
  }));

  const modules = {
    toolbar: [
      ['bold', 'italic', 'underline'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['link'],
      ['clean'],
    ],
    clipboard: {
      matchVisual: false,
    },
  };

  const formats = [
    'bold', 'italic', 'underline',
    'list', 'bullet',
    'link',
  ];

  return (
    <div className="w-full">
      {label && (
        <label className="block text-xs font-medium text-gray-700 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      <div className="relative">
        <div className="border border-gray-300 rounded overflow-hidden focus-within:ring-1 focus-within:ring-blue-500 focus-within:border-blue-500 transition-all">
          <ReactQuill
            ref={internalRef}
            theme="snow"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            modules={modules}
            formats={formats}
            style={{ height }}
            className="bg-white text-sm"
          />
        </div>
      </div>
    </div>
  );
});

SimpleRichTextEditor.displayName = 'SimpleRichTextEditor';

export default SimpleRichTextEditor;