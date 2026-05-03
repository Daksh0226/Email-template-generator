import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Save, X } from 'lucide-react';
import Button from '../common/Button';
import Input from '../common/Input';
import Modal from '../common/Modal';
import { useAppStore } from '../../store/useAppStore';
import toast from 'react-hot-toast';

interface Token {
  _id?: string;
  name: string;
  value: string;
  description?: string;
  isDefault?: boolean;
}

interface TokenManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TokenManagementModal: React.FC<TokenManagementModalProps> = ({ isOpen, onClose }) => {
  const [editingToken, setEditingToken] = useState<Token | null>(null);
  const [newToken, setNewToken] = useState<Token>({ name: '', value: '', description: '' });
  const [isLoading, setIsLoading] = useState(false);
  const { tokens, fetchTokens, addToken, updateToken, deleteToken } = useAppStore();

  useEffect(() => {
    if (isOpen) {
      loadTokens();
    }
  }, [isOpen, fetchTokens]);

  const loadTokens = async () => {
    try {
      setIsLoading(true);
      await fetchTokens();
    } catch (error) {
      console.error('Error loading tokens:', error);
      toast.error('Failed to load tokens');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToken = async () => {
    if (!newToken.name.trim() || !newToken.value.trim()) {
      toast.error('Please fill in token name and value');
      return;
    }

    // Check if token value already exists
    if (tokens.some(token => token.value === newToken.value)) {
      toast.error('Token value already exists');
      return;
    }

    try {
      await addToken({
        ...newToken,
        isDefault: false
      });
      
      setNewToken({ name: '', value: '', description: '' });
      toast.success('Token added successfully');
    } catch (error) {
      toast.error('Failed to add token');
    }
  };

  const handleEditToken = (token: Token) => {
    if (token.isDefault) {
      toast.error('Cannot edit default tokens');
      return;
    }
    setEditingToken({ ...token });
  };

  const handleSaveEdit = async () => {
    if (!editingToken) return;

    if (!editingToken.name.trim() || !editingToken.value.trim()) {
      toast.error('Please fill in token name and value');
      return;
    }

    // Check if token value already exists (excluding current token)
    if (tokens.some(token => token.value === editingToken.value && token._id !== editingToken._id)) {
      toast.error('Token value already exists');
      return;
    }

    try {
      await updateToken(editingToken._id!, editingToken);
      setEditingToken(null);
      toast.success('Token updated successfully');
    } catch (error) {
      toast.error('Failed to update token');
    }
  };

  const handleDeleteToken = async (tokenId: string) => {
    const token = tokens.find(t => t._id === tokenId);
    if (token?.isDefault) {
      toast.error('Cannot delete default tokens');
      return;
    }

    if (window.confirm('Are you sure you want to delete this token?')) {
      try {
        await deleteToken(tokenId);
        toast.success('Token deleted successfully');
      } catch (error) {
        toast.error('Failed to delete token');
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingToken(null);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Manage Dynamic Tokens" size="large">
      <div className="max-h-96 overflow-y-auto">
        {/* Add New Token Section */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Token</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Token Name"
              value={newToken.name}
              onChange={(e) => setNewToken({ ...newToken, name: e.target.value })}
              placeholder="e.g., First Name"
            />
            <Input
              label="Token Value"
              value={newToken.value}
              onChange={(e) => setNewToken({ ...newToken, value: e.target.value })}
              placeholder="e.g., firstName"
            />
            <div className="md:col-span-2">
              <Input
                label="Description (Optional)"
                value={newToken.description}
                onChange={(e) => setNewToken({ ...newToken, description: e.target.value })}
                placeholder="e.g., Recipient's first name"
              />
            </div>
          </div>
          <div className="mt-4">
            <Button onClick={handleAddToken} size="sm" className="flex items-center space-x-2">
              <Plus className="w-4 h-4" />
              <span>Add Token</span>
            </Button>
          </div>
        </div>

        {/* Tokens List */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Tokens</h3>
          {isLoading ? (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-500 mt-2">Loading tokens...</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {tokens.map((token) => (
                <div key={token._id || token.value} className="border border-gray-200 rounded-lg p-4">
                  {editingToken?._id === token._id ? (
                    // Edit Mode
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                          label="Token Name"
                          value={editingToken?.name || ''}
                          onChange={(e) => editingToken && setEditingToken({ ...editingToken, name: e.target.value })}
                        />
                        <Input
                          label="Token Value"
                          value={editingToken?.value || ''}
                          onChange={(e) => editingToken && setEditingToken({ ...editingToken, value: e.target.value })}
                        />
                      </div>
                      <Input
                        label="Description"
                        value={editingToken?.description || ''}
                        onChange={(e) => editingToken && setEditingToken({ ...editingToken, description: e.target.value })}
                      />
                      <div className="flex space-x-2">
                        <Button
                          onClick={handleSaveEdit}
                          size="sm"
                          className="flex items-center space-x-1"
                        >
                          <Save className="w-4 h-4" />
                          <span>Save</span>
                        </Button>
                        <Button
                          onClick={handleCancelEdit}
                          variant="outline"
                          size="sm"
                          className="flex items-center space-x-1"
                        >
                          <X className="w-4 h-4" />
                          <span>Cancel</span>
                        </Button>
                      </div>
                    </div>
                  ) : (
                    // View Mode
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <span className="font-medium text-gray-900">{token.name}</span>
                          <code className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm">
                            {`{{${token.value}}}`}
                          </code>
                          {token.isDefault && (
                            <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">
                              Default
                            </span>
                          )}
                        </div>
                        {token.description && (
                          <p className="text-sm text-gray-600 mt-1">{token.description}</p>
                        )}
                      </div>
                      
                      {!token.isDefault && (
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEditToken(token)}
                            className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50"
                            title="Edit token"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteToken(token._id!)}
                            className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50"
                            title="Delete token"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Usage Instructions */}
        <div className="mt-6 bg-blue-50 rounded-lg p-4">
          <h4 className="font-semibold text-blue-900 mb-2">How to Use Tokens</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Use double curly braces to insert tokens: <code className="bg-blue-200 px-1 rounded">{"{{name}}"}</code></li>
            <li>• Tokens can be used in both email subject and body</li>
            <li>• Click "Insert Dynamic Token" button in the editor to insert them automatically</li>
            <li>• Custom tokens will be available across all your templates</li>
          </ul>
        </div>
      </div>

      <div className="flex justify-end mt-6 pt-4 border-t border-gray-200">
        <Button onClick={onClose} variant="outline">
          Close
        </Button>
      </div>
    </Modal>
  );
};

export default TokenManagementModal;