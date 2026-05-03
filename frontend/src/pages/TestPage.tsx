import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const TestPage: React.FC = () => {
  const navigate = useNavigate();

  console.log('TestPage component loaded successfully');

  return (
    <div className="w-full min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <div className="text-center">
          <div className="text-green-600 text-6xl mb-4">✅</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Test Page Working!
          </h1>
          <p className="text-gray-600 mb-6">
            This confirms that routing and component rendering are working correctly.
          </p>
          
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-medium text-gray-900 mb-2">Component Status:</h3>
            <ul className="text-sm text-left space-y-1">
              <li>✅ React Router working</li>
              <li>✅ Component rendering working</li>
              <li>✅ Navigation working</li>
              <li>✅ CSS styles loading</li>
            </ul>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors flex items-center justify-center"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </button>
            
            <button
              onClick={() => navigate('/projects')}
              className="w-full bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700 transition-colors"
            >
              Go to Projects
            </button>

            <button
              onClick={() => console.log('Test button clicked')}
              className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors"
            >
              Test Console Log
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestPage;