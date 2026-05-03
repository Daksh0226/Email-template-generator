import React, { useRef, useEffect } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import '../../styles/ReactQuillAlignment.css';

interface ReactQuillEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  height?: string;
  className?: string;
  readOnly?: boolean;
  variant?: 'subject' | 'body';
  showToolbar?: boolean;
}

const ReactQuillEditor: React.FC<ReactQuillEditorProps> = ({
  value,
  onChange,
  placeholder = "Start typing...",
  height = "120px",
  className = "",
  readOnly = false,
  variant = 'body',
  showToolbar = true
}) => {
  const quillRef = useRef<ReactQuill>(null);

  // Subject line configuration (minimal toolbar)
  const subjectModules = {
    toolbar: showToolbar ? [
      ['bold', 'italic', 'underline'],
      [{ 'color': [] }],
      ['clean']
    ] : false,
    clipboard: {
      matchVisual: false,
    }
  };

  // Email body configuration (full toolbar)
  const bodyModules = {
    toolbar: showToolbar ? [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      [{ 'align': [] }],
      ['blockquote', 'code-block'],
      ['link', 'image'],
      ['clean']
    ] : false,
    clipboard: {
      matchVisual: false,
    }
  };

  const formats = [
    'header', 'bold', 'italic', 'underline', 'strike',
    'color', 'background', 'list', 'bullet', 'align',
    'blockquote', 'code-block', 'link', 'image'
  ];

  const modules = variant === 'subject' ? subjectModules : bodyModules;

  useEffect(() => {
    // Force left alignment after component mounts
    if (quillRef.current) {
      const editor = quillRef.current.getEditor();
      const editorElement = editor.root;
      
      // Apply left alignment styles directly
      editorElement.style.textAlign = 'left';
      editorElement.style.direction = 'ltr';
      editorElement.style.paddingLeft = '16px';
      editorElement.style.paddingRight = '16px';
      
      // Remove any center alignment that might be inherited
      editorElement.classList.remove('ql-align-center', 'ql-align-right');
      
      // Ensure the editor starts with left alignment
      editor.format('align', false);
    }
  }, []);

  // Handle content changes and ensure left alignment
  const handleChange = (content: string) => {
    onChange(content);
    
    // Ensure alignment stays left for subject line
    if (variant === 'subject' && quillRef.current) {
      const editor = quillRef.current.getEditor();
      const editorElement = editor.root;
      editorElement.style.textAlign = 'left';
    }
  };

  return (
    <div className={`react-quill-wrapper ${variant}-editor ${className}`}>
      <div className="bg-white rounded-md border border-gray-300 overflow-hidden">
        <ReactQuill
          ref={quillRef}
          theme="snow"
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          readOnly={readOnly}
          modules={modules}
          formats={formats}
          style={{
            height: height,
            minHeight: height
          }}
          className={`quill-editor-${variant}`}
        />
      </div>

      <style jsx>{`
        /* Subject Line Editor Specific Styles */
        .subject-editor .ql-editor {
          text-align: left !important;
          direction: ltr !important;
          padding: 12px 16px !important;
          font-size: 16px !important;
          line-height: 1.5 !important;
          min-height: ${variant === 'subject' ? '60px' : height} !important;
          max-height: ${variant === 'subject' ? '120px' : 'none'} !important;
          overflow-y: auto !important;
        }

        /* Body Editor Specific Styles */
        .body-editor .ql-editor {
          text-align: left !important;
          direction: ltr !important;
          padding: 16px !important;
          font-size: 16px !important;
          line-height: 1.6 !important;
          min-height: ${height} !important;
          overflow-y: auto !important;
        }

        /* Toolbar Styles */
        .react-quill-wrapper .ql-toolbar {
          border: none !important;
          border-bottom: 1px solid #e5e7eb !important;
          padding: 8px 12px !important;
          background: #f9fafb !important;
          border-top-left-radius: 0.375rem !important;
          border-top-right-radius: 0.375rem !important;
        }

        /* Subject toolbar - more compact */
        .subject-editor .ql-toolbar {
          padding: 6px 12px !important;
          min-height: 36px !important;
        }

        /* Body toolbar - standard */
        .body-editor .ql-toolbar {
          padding: 8px 12px !important;
          min-height: 44px !important;
        }

        /* Toolbar buttons */
        .react-quill-wrapper .ql-toolbar button {
          margin: 0 2px !important;
          padding: 4px !important;
          border-radius: 4px !important;
          transition: all 0.2s ease !important;
          width: 28px !important;
          height: 28px !important;
        }

        .react-quill-wrapper .ql-toolbar button:hover {
          background-color: #e5e7eb !important;
        }

        .react-quill-wrapper .ql-toolbar button.ql-active {
          background-color: #3b82f6 !important;
          color: white !important;
        }

        /* Container styles */
        .react-quill-wrapper .ql-container {
          border: none !important;
          font-family: inherit !important;
        }

        /* Placeholder styles */
        .react-quill-wrapper .ql-editor.ql-blank::before {
          color: #9ca3af !important;
          font-style: italic !important;
          left: 16px !important;
          text-align: left !important;
        }

        /* Force left alignment for all content */
        .react-quill-wrapper .ql-editor p,
        .react-quill-wrapper .ql-editor div,
        .react-quill-wrapper .ql-editor span {
          text-align: left !important;
        }

        /* Remove any center alignment classes */
        .react-quill-wrapper .ql-align-center {
          text-align: left !important;
        }

        /* Focus styles */
        .react-quill-wrapper:focus-within {
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1) !important;
        }

        /* Responsive adjustments */
        @media (max-width: 768px) {
          .subject-editor .ql-editor,
          .body-editor .ql-editor {
            padding: 12px !important;
            font-size: 14px !important;
          }
          
          .react-quill-wrapper .ql-toolbar {
            padding: 6px 8px !important;
          }
          
          .react-quill-wrapper .ql-toolbar button {
            width: 24px !important;
            height: 24px !important;
            padding: 2px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ReactQuillEditor;