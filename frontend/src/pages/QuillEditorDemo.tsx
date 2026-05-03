import React, { useState } from 'react';
import QuillEditor from '../components/common/QuillEditor';

const QuillEditorDemo: React.FC = () => {
  const [content1, setContent1] = useState('<p>Welcome to the Quill Editor demo!</p>');
  const [content2, setContent2] = useState('');
  const [content3, setContent3] = useState('<h2>Read-only Editor</h2><p>This editor is in read-only mode.</p>');

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            React Quill Editor Demo
          </h1>
          <p className="text-lg text-gray-600">
            Fully functional rich text editor with complete toolbar visibility
          </p>
        </div>

        {/* Demo Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Standard Editor */}
          <div className="space-y-4">
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Standard Editor
              </h2>
              <p className="text-gray-600 mb-4">
                Full-featured editor with complete toolbar and 300px height
              </p>
              <QuillEditor
                value={content1}
                onChange={setContent1}
                placeholder="Start writing your content here..."
                height="300px"
                className="mb-4"
              />
              
              {/* Content Preview */}
              <div className="mt-4 p-4 bg-gray-50 rounded-md">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Content Preview:</h3>
                <div className="text-sm text-gray-600 max-h-32 overflow-y-auto">
                  <pre className="whitespace-pre-wrap">{content1}</pre>
                </div>
              </div>
            </div>
          </div>

          {/* Compact Editor */}
          <div className="space-y-4">
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Compact Editor
              </h2>
              <p className="text-gray-600 mb-4">
                Smaller editor with 200px minimum height
              </p>
              <QuillEditor
                value={content2}
                onChange={setContent2}
                placeholder="Write something amazing..."
                height="200px"
                className="mb-4"
              />
              
              {/* Word Count */}
              <div className="mt-4 p-4 bg-blue-50 rounded-md">
                <h3 className="text-sm font-medium text-blue-700 mb-2">Statistics:</h3>
                <div className="text-sm text-blue-600">
                  <p>Characters: {content2.replace(/<[^>]*>/g, '').length}</p>
                  <p>Words: {content2.replace(/<[^>]*>/g, '').split(/\s+/).filter(word => word.length > 0).length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Read-only Editor */}
          <div className="space-y-4">
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Read-only Editor
              </h2>
              <p className="text-gray-600 mb-4">
                Display-only mode with disabled editing
              </p>
              <QuillEditor
                value={content3}
                onChange={() => {}} // No-op for read-only
                height="250px"
                readOnly={true}
                className="mb-4"
              />
            </div>
          </div>

          {/* Large Editor */}
          <div className="space-y-4">
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Large Editor
              </h2>
              <p className="text-gray-600 mb-4">
                Spacious editor with 400px height for longer content
              </p>
              <QuillEditor
                value={content1}
                onChange={setContent1}
                placeholder="Write a long article or document..."
                height="400px"
                className="mb-4"
              />
            </div>
          </div>
        </div>

        {/* Features List */}
        <div className="mt-12 bg-white rounded-lg p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            Editor Features
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Full Toolbar</h3>
              <p className="text-sm text-gray-600">Complete formatting options with headers, fonts, colors, and more</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">No Clipping</h3>
              <p className="text-sm text-gray-600">Toolbar is always fully visible with proper overflow handling</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Responsive</h3>
              <p className="text-sm text-gray-600">Adapts to different screen sizes with mobile-friendly toolbar</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Card Layout</h3>
              <p className="text-sm text-gray-600">Beautiful card-style design with shadows and rounded corners</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Customizable</h3>
              <p className="text-sm text-gray-600">Configurable height, placeholder, and read-only modes</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Tailwind Styled</h3>
              <p className="text-sm text-gray-600">Built with Tailwind CSS for consistent and modern styling</p>
            </div>
          </div>
        </div>

        {/* Usage Instructions */}
        <div className="mt-8 bg-gray-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Usage Example</h3>
          <pre className="bg-gray-800 text-green-400 p-4 rounded-md text-sm overflow-x-auto">
{`import QuillEditor from './components/common/QuillEditor';

const MyComponent = () => {
  const [content, setContent] = useState('');

  return (
    <QuillEditor
      value={content}
      onChange={setContent}
      placeholder="Start writing..."
      height="300px"
      className="my-custom-class"
    />
  );
};`}
          </pre>
        </div>
      </div>
    </div>
  );
};

export default QuillEditorDemo;