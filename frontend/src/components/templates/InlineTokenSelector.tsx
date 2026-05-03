import React, { useState, useRef, useEffect } from 'react';
import { Popover } from '@headlessui/react';
import { ChevronDownIcon } from '@heroicons/react/20/solid';
import toast from 'react-hot-toast';

interface Token {
  _id?: string;
  name: string;
  value: string;
  description?: string;
  isDefault?: boolean;
}

interface InlineTokenSelectorProps {
  tokens: Token[];
  onInsertToSubject: (token: Token) => void;
  onInsertToBody: (token: Token) => void;
  subjectRef?: React.RefObject<any>;
  bodyRef?: React.RefObject<any>;
}

const InlineTokenSelector: React.FC<InlineTokenSelectorProps> = ({
  tokens,
  onInsertToSubject,
  onInsertToBody,
  subjectRef,
  bodyRef
}) => {
  const [selectedToken, setSelectedToken] = useState<Token | null>(null);
  const [focusedEditor, setFocusedEditor] = useState<'subject' | 'body' | null>(null);

  // Track which editor is focused
  useEffect(() => {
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

    // Check focus periodically
    const interval = setInterval(checkFocus, 100);
    
    // Also check on focus/blur events
    document.addEventListener('focusin', checkFocus);
    document.addEventListener('focusout', checkFocus);

    return () => {
      clearInterval(interval);
      document.removeEventListener('focusin', checkFocus);
      document.removeEventListener('focusout', checkFocus);
    };
  }, [subjectRef, bodyRef]);

  const handleTokenClick = (token: Token, closePopover: () => void) => {
    // If an editor is focused, insert directly
    if (focusedEditor === 'subject') {
      onInsertToSubject(token);
      closePopover();
      toast.success(`${token.name} inserted into subject`);
    } else if (focusedEditor === 'body') {
      onInsertToBody(token);
      closePopover();
      toast.success(`${token.name} inserted into body`);
    } else {
      // No editor focused, show popover menu
      setSelectedToken(token);
    }
  };

  const handleInsertToSubject = (closePopover: () => void) => {
    if (selectedToken) {
      onInsertToSubject(selectedToken);
      setSelectedToken(null);
      closePopover();
      toast.success(`${selectedToken.name} inserted into subject`);
    }
  };

  const handleInsertToBody = (closePopover: () => void) => {
    if (selectedToken) {
      onInsertToBody(selectedToken);
      setSelectedToken(null);
      closePopover();
      toast.success(`${selectedToken.name} inserted into body`);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Available Variables</h3>
        {focusedEditor && (
          <div className="flex items-center space-x-2 text-sm">
            <span className="text-gray-600">Inserting into:</span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              focusedEditor === 'subject' 
                ? 'bg-blue-100 text-blue-800' 
                : 'bg-green-100 text-green-800'
            }`}>
              {focusedEditor === 'subject' ? 'Subject' : 'Body'}
            </span>
          </div>
        )}
      </div>
      <p className="text-sm text-gray-600 mb-4">
        Click any variable to insert it. {focusedEditor 
          ? `Will insert into ${focusedEditor} field.` 
          : 'Click in Subject or Body field first, or choose where to insert.'
        }
      </p>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {tokens.map((token) => (
          <Popover key={token._id || token.value} className="relative">
            {({ open, close }) => (
              <>
                <Popover.Button
                  onClick={() => handleTokenClick(token, close)}
                  className="inline-flex items-center justify-center px-3 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 w-full"
                >
                  <span className="font-mono text-xs">{`{{${token.value}}}`}</span>
                </Popover.Button>

                {selectedToken?.value === token.value && (
                  <Popover.Panel className="absolute z-50 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 p-2">
                    <div className="space-y-1">
                      <div className="px-3 py-2 text-sm font-medium text-gray-900 border-b border-gray-100">
                        Insert {token.name}
                      </div>
                      <button
                        onClick={() => handleInsertToSubject(close)}
                        className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors flex items-center space-x-2"
                      >
                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                        <span>Insert into Subject</span>
                      </button>
                      <button
                        onClick={() => handleInsertToBody(close)}
                        className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors flex items-center space-x-2"
                      >
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                        <span>Insert into Body</span>
                      </button>
                    </div>
                  </Popover.Panel>
                )}
              </>
            )}
          </Popover>
        ))}
      </div>

      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Quick Tips:</h4>
        <ul className="text-xs text-gray-600 space-y-1">
          <li>• Click in Subject or Body field first, then click a variable for direct insertion</li>
          <li>• Variables will be inserted at your cursor position</li>
          <li>• Use variables like <code className="bg-gray-200 px-1 rounded">{"{{name}}"}</code> to personalize emails</li>
        </ul>
      </div>
    </div>
  );
};

export default InlineTokenSelector;