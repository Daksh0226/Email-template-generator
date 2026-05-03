import React from 'react';
import EmailTemplateEditor from '../components/templates/EmailTemplateEditor';

const EmailTemplatePage: React.FC = () => {
  return (
    <div className="w-full min-h-screen bg-gray-50">
      <EmailTemplateEditor />
    </div>
  );
};

export default EmailTemplatePage;