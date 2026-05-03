import React, { useState } from 'react';
import { useAppStore } from '../../store/useAppStore';

const VariableManagementDemo: React.FC = () => {
  const { tokens, addToken, deleteToken, fetchTokens } = useAppStore();
  const [newToken, setNewToken] = useState({ name: '', value: '', description: '' });

  // Default variables (only 2)
  const defaultVariables = [
    { id: 'default-1', name: 'Name', value: 'name', description: 'Recipient name' },
    { id: 'default-2', name: 'Email', value: 'email', description: 'Recipient email' }
  ];

  // Combine default variables with tokens from manage token
  const availableVariables = [
    ...defaultVariables,
    ...tokens.map(token => ({
      id: token._id || token.name,
      name: token.name,
      value: token.value,
      description: token.description || `Custom token: ${token.name}`
    }))
  ];

  const handleAddToken = async () => {
    if (newToken.name && newToken.value) {
      try {
        await addToken(newToken);
        setNewToken({ name: '', value: '', description: '' });
        await fetchTokens(); // Refresh tokens
      } catch (error) {
        console.error('Failed to add token:', error);
      }
    }
  };

  const handleDeleteToken = async (tokenId: string) => {
    try {
      await deleteToken(tokenId);
      await fetchTokens(); // Refresh tokens
    } catch (error) {
      console.error('Failed to delete token:', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Variable Management Demo
        </h2>

        {/* Current Available Variables */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Available Variables ({availableVariables.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableVariables.map((variable) => (
              <div 
                key={variable.id} 
                className="p-4 border border-gray-200 rounded-md bg-gray-50"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-mono text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      {`{{${variable.value}}}`}
                    </div>
                    <div className="mt-1 text-sm font-medium text-gray-700">
                      {variable.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      {variable.description}
                    </div>
                  </div>
                  {!variable.id.startsWith('default-') && (
                    <button
                      onClick={() => handleDeleteToken(variable.id)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add New Token */}
        <div className="border-t border-gray-200 pt-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Add New Token
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Token Name
              </label>
              <input
                type="text"
                value={newToken.name}
                onChange={(e) => setNewToken(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Company"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Token Value
              </label>
              <input
                type="text"
                value={newToken.value}
                onChange={(e) => setNewToken(prev => ({ ...prev, value: e.target.value }))}
                placeholder="e.g., company"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <input
                type="text"
                value={newToken.description}
                onChange={(e) => setNewToken(prev => ({ ...prev, description: e.target.value }))}
                placeholder="e.g., Company name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <button
            onClick={handleAddToken}
            disabled={!newToken.name || !newToken.value}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Add Token
          </button>
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-blue-50 rounded-md p-4">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            How it works:
          </h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Only 2 default variables are shown: Name and Email</li>
            <li>• Additional variables can be added through "Manage Tokens"</li>
            <li>• New tokens appear in the Available Variables list</li>
            <li>• Tokens are stored and persist across sessions</li>
            <li>• Default variables cannot be deleted</li>
          </ul>
        </div>

        {/* Current Tokens from Store */}
        <div className="mt-6 bg-gray-50 rounded-md p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">
            Tokens in Store ({tokens.length}):
          </h3>
          <pre className="text-xs text-gray-600 overflow-x-auto">
            {JSON.stringify(tokens, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
};

export default VariableManagementDemo;