import React, { useEffect, useState } from 'react';
import Button from '../common/Button';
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

interface ManageTokensModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertToSubject: (token: Token) => void;
  onInsertToBody: (token: Token) => void;
  onAddTokenToBoth?: (token: Token) => void;
  subjectRef?: React.RefObject<any>;
  bodyRef?: React.RefObject<any>;
}

const ManageTokensModal: React.FC<ManageTokensModalProps> = ({ 
  isOpen, 
  onClose, 
  onInsertToSubject, 
  onInsertToBody,
  onAddTokenToBoth,
  subjectRef,
  bodyRef 
}) => {
  const { tokens, fetchTokens } = useAppStore();
  const [focusedEditor, setFocusedEditor] = useState<'subject' | 'body' | null>(null);
  const [selectedToken, setSelectedToken] = useState<Token | null>(null);
  const [selectedForAdd, setSelectedForAdd] = useState<Token | null>(null);

  // Default tokens if none are available
  const defaultTokens: Token[] = [
    { name: 'Name', value: 'name', description: 'Recipient\'s full name', isDefault: true },
    { name: 'Email', value: 'email', description: 'Recipient\'s email address', isDefault: true },
    { name: 'Designation', value: 'designation', description: 'Job title or position', isDefault: true },
    { name: 'Company', value: 'company', description: 'Company name', isDefault: true },
    { name: 'Phone', value: 'phone', description: 'Phone number', isDefault: true },
    { name: 'Address', value: 'address', description: 'Recipient\'s address', isDefault: true },
  ];

  const availableTokens = tokens.length > 0 ? tokens : defaultTokens;

  // Track which editor is focused
  useEffect(() => {
    if (!isOpen) return;
    
    const checkFocus = () => {
      const subjectEditor = subjectRef?.current?.getEditor();
      const bodyEditor = bodyRef?.current?.getEditor();
      
      if (subjectEditor && subjectEditor.hasFocus()) {
        setFocusedEditor('subject');
      } else if (bodyEditor && bodyEditor.hasFocus()) {
        setFocusedEditor('body');
      } else {
        setFocusedEditor(null);
      }
    };

    const interval = setInterval(checkFocus, 100);
    
    return () => {
      clearInterval(interval);
    };
  }, [isOpen, subjectRef, bodyRef]);

  useEffect(() => {
    if (isOpen) {
      fetchTokens();
    }
  }, [isOpen, fetchTokens]);

  const handleTokenClick = (token: Token) => {
    // Only allow selection for adding to both
    setSelectedForAdd(selectedForAdd?.value === token.value ? null : token);
  };

  const handleTokenSelect = (token: Token) => {
    setSelectedForAdd(selectedForAdd?.value === token.value ? null : token);
  };

  const handleAddToken = () => {
    if (selectedForAdd) {
      // Insert into both Subject and Body editors
      onInsertToSubject(selectedForAdd);
      onInsertToBody(selectedForAdd);
      
      // Also add to token lists if function available
      if (onAddTokenToBoth) {
        onAddTokenToBoth(selectedForAdd);
      }
      
      toast.success(`${selectedForAdd.name} inserted into both Subject and Body`);
      setSelectedForAdd(null);
      onClose();
    }
  };

  const handleInsertToSubject = () => {
    if (selectedToken) {
      onInsertToSubject(selectedToken);
      toast.success(`${selectedToken.name} inserted into subject`);
      setSelectedToken(null);
      onClose();
    }
  };

  const handleInsertToBody = () => {
    if (selectedToken) {
      onInsertToBody(selectedToken);
      toast.success(`${selectedToken.name} inserted into body`);
      setSelectedToken(null);
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Manage Tokens" size="md">
      <div className="space-y-4">
        <div className="bg-blue-50 border border-blue-200 rounded p-3">
          <div className="flex items-center space-x-2 text-sm">
            <span className="text-blue-800 font-medium">Instructions:</span>
            <span className="text-blue-700">Click on a token to select it, then click "Add Token" to insert it into both Subject Line and Body Editor.</span>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-900 mb-3">Available Tokens</h3>
          
          <div className="grid grid-cols-2 gap-3">
            {availableTokens.map((token) => (
              <div
                key={token._id || token.value}
                className={`border rounded p-3 transition-colors cursor-pointer ${
                  selectedForAdd?.value === token.value
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handleTokenClick(token)}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-900">{token.name}</span>
                  <div className="flex items-center space-x-2">
                    {token.isDefault && (
                      <span className="px-1.5 py-0.5 rounded text-xs bg-green-100 text-green-800">
                        Built-in
                      </span>
                    )}
                    {selectedForAdd?.value === token.value && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center">
                  <span className="inline-flex items-center px-2 py-1 rounded text-xs font-mono bg-blue-100 text-blue-800">
                    {`{{${token.value}}}`}
                  </span>
                </div>
                
                <p className="text-xs text-gray-600 mt-2">
                  {token.description || `Insert ${token.name} into your email template`}
                </p>
              </div>
            ))}
          </div>
          
          {selectedForAdd && (
            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded">
              <p className="text-sm text-blue-800">
                <strong>{selectedForAdd.name}</strong> selected. Click "Add Token" to insert it into both Subject Line and Body Editor.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end items-center space-x-3 mt-4 pt-3 border-t border-gray-200">
        <Button onClick={onClose} variant="outline" className="text-sm px-4 py-2">
          Close
        </Button>
        <Button
          onClick={handleAddToken}
          disabled={!selectedForAdd}
          className="text-sm px-4 py-2"
        >
          Add Token
        </Button>
      </div>
    </Modal>
  );
};

export default ManageTokensModal;