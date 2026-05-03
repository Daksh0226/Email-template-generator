import React, { useState } from 'react';
import ReactQuillEditor from '../common/ReactQuillEditor';

const EmailEditorExample: React.FC = () => {
  const [subjectContent, setSubjectContent] = useState('');
  const [bodyContent, setBodyContent] = useState('');

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Email Editor with Fixed Alignment
        </h2>

        {/* Email Editor Container */}
        <div className="border border-gray-300 rounded-md p-4 bg-gray-50 space-y-6">
          
          {/* Subject Line Editor */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subject Line *
            </label>
            <ReactQuillEditor
              value={subjectContent}
              onChange={setSubjectContent}
              placeholder="Enter your email subject..."
              height="80px"
              variant="subject"
              showToolbar={true}
              className="subject-line-editor"
            />
          </div>

          {/* Divider */}
          <div className="border-t border-gray-200"></div>

          {/* Email Body Editor */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Body *
            </label>
            <ReactQuillEditor
              value={bodyContent}
              onChange={setBodyContent}
              placeholder="Compose your email message..."
              height="300px"
              variant="body"
              showToolbar={true}
              className="email-body-editor"
            />
          </div>
        </div>

        {/* Content Preview */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gray-50 rounded-md p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Subject Preview:</h3>
            <div className="text-sm text-gray-600 p-2 bg-white rounded border min-h-[40px]">
              <div dangerouslySetInnerHTML={{ __html: subjectContent || '<em>No subject entered</em>' }} />
            </div>
          </div>
          
          <div className="bg-gray-50 rounded-md p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Body Preview:</h3>
            <div className="text-sm text-gray-600 p-2 bg-white rounded border min-h-[100px] max-h-[200px] overflow-y-auto">
              <div dangerouslySetInnerHTML={{ __html: bodyContent || '<em>No content entered</em>' }} />
            </div>
          </div>
        </div>

        {/* Usage Instructions */}
        <div className="mt-8 bg-blue-50 rounded-md p-4">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            ✅ Fixed Issues:
          </h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Subject line text now starts from the left edge</li>
            <li>• Consistent alignment between subject and body editors</li>
            <li>• Proper padding and spacing using Tailwind CSS</li>
            <li>• Responsive design for mobile devices</li>
            <li>• Clean, reusable component architecture</li>
          </ul>
        </div>
      </div>

      {/* Additional Examples */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Subject Only Example */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Subject Line Only
          </h3>
          <ReactQuillEditor
            value=""
            onChange={() => {}}
            placeholder="Quick subject line editor..."
            height="60px"
            variant="subject"
            showToolbar={false}
            className="mb-4"
          />
          <p className="text-sm text-gray-600">
            Minimal subject editor without toolbar
          </p>
        </div>

        {/* Body Only Example */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Email Body Only
          </h3>
          <ReactQuillEditor
            value=""
            onChange={() => {}}
            placeholder="Rich text email content..."
            height="200px"
            variant="body"
            showToolbar={true}
            className="mb-4"
          />
          <p className="text-sm text-gray-600">
            Full-featured body editor with complete toolbar
          </p>
        </div>
      </div>

      {/* Code Example */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Usage Example
        </h3>
        <pre className="bg-gray-900 text-green-400 p-4 rounded-md text-sm overflow-x-auto">
{`import ReactQuillEditor from './components/common/ReactQuillEditor';

const MyEmailForm = () => {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  return (
    <div className="space-y-4">
      {/* Subject Line */}
      <ReactQuillEditor
        value={subject}
        onChange={setSubject}
        placeholder="Enter email subject..."
        height="80px"
        variant="subject"
        showToolbar={true}
      />

      {/* Email Body */}
      <ReactQuillEditor
        value={body}
        onChange={setBody}
        placeholder="Compose your message..."
        height="300px"
        variant="body"
        showToolbar={true}
      />
    </div>
  );
};`}
        </pre>
      </div>
    </div>
  );
};

export default EmailEditorExample;