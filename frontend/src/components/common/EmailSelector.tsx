import React, { useState } from 'react';
import Select from 'react-select';
import CreatableSelect from 'react-select/creatable';

interface EmailOption {
  label: string;
  value: string;
}

interface EmailSelectorProps {
  value: string[];
  onChange: (emails: string[]) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
  isMulti?: boolean;
  suggestions?: string[];
}

const EmailSelector: React.FC<EmailSelectorProps> = ({
  value,
  onChange,
  placeholder = 'Enter email addresses...',
  label,
  required = false,
  isMulti = true,
  suggestions = [],
}) => {
  // Convert email strings to option objects
  const selectedOptions: EmailOption[] = value.map(email => ({
    label: email,
    value: email,
  }));

  // Create suggested options from predefined list
  const suggestedOptions: EmailOption[] = suggestions.map(email => ({
    label: email,
    value: email,
  }));

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validateEmail = (inputValue: string): boolean => {
    return emailRegex.test(inputValue.trim());
  };

  const handleChange = (selectedOptions: any) => {
    if (selectedOptions) {
      const emails = selectedOptions.map((option: EmailOption) => option.value);
      onChange(emails);
    } else {
      onChange([]);
    }
  };

  const [inputValue, setInputValue] = useState('');

  const handleInputChange = (newInputValue: string, { action }: any) => {
    if (action === 'input-change') {
      setInputValue(newInputValue);
    }
    return newInputValue;
  };

  const handleKeyDown = (event: any) => {
    const currentInput = inputValue;
    
    // Handle Enter, Tab, comma, semicolon, or space (if email contains @) as delimiters
    if (
      ['Enter', 'Tab'].includes(event.key) ||
      (event.key === ',' || event.key === ';') ||
      (event.key === ' ' && currentInput.includes('@'))
    ) {
      event.preventDefault();
      
      if (currentInput && validateEmail(currentInput.trim())) {
        const newEmail = currentInput.trim();
        if (!value.includes(newEmail)) {
          onChange([...value, newEmail]);
        }
        setInputValue('');
      }
    }
  };

  const handleCreateOption = (inputValue: string) => {
    const email = inputValue.trim();
    if (validateEmail(email) && !value.includes(email)) {
      onChange([...value, email]);
      setInputValue('');
    }
  };

  const formatCreateLabel = (inputValue: string) => {
    if (validateEmail(inputValue)) {
      return `Add "${inputValue}"`;
    }
    return `"${inputValue}" is not a valid email`;
  };

  const isValidNewOption = (inputValue: string) => {
    return validateEmail(inputValue) && !value.includes(inputValue.trim());
  };

  const customStyles = {
    control: (provided: any, state: any) => ({
      ...provided,
      minHeight: '42px',
      borderColor: state.isFocused ? '#3b82f6' : '#d1d5db',
      boxShadow: state.isFocused ? '0 0 0 2px rgba(59, 130, 246, 0.2)' : null,
      borderRadius: '6px',
      '&:hover': {
        borderColor: '#9ca3af',
      },
    }),
    multiValue: (provided: any) => ({
      ...provided,
      backgroundColor: '#f3f4f6',
      borderRadius: '16px',
      border: '1px solid #d1d5db',
      margin: '2px',
    }),
    multiValueLabel: (provided: any) => ({
      ...provided,
      color: '#374151',
      fontSize: '14px',
      padding: '2px 8px',
    }),
    multiValueRemove: (provided: any) => ({
      ...provided,
      color: '#6b7280',
      borderRadius: '0 16px 16px 0',
      '&:hover': {
        backgroundColor: '#ef4444',
        color: 'white',
      },
    }),
    input: (provided: any) => ({
      ...provided,
      margin: '2px',
    }),
    placeholder: (provided: any) => ({
      ...provided,
      color: '#9ca3af',
    }),
    menu: (provided: any) => ({
      ...provided,
      zIndex: 9999,
      borderRadius: '6px',
      border: '1px solid #d1d5db',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
    }),
    option: (provided: any, state: any) => ({
      ...provided,
      backgroundColor: state.isSelected ? '#3b82f6' : state.isFocused ? '#f3f4f6' : 'white',
      color: state.isSelected ? 'white' : '#374151',
      '&:hover': {
        backgroundColor: state.isSelected ? '#3b82f6' : '#f3f4f6',
      },
    }),
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      
      <CreatableSelect
        isMulti={isMulti}
        value={selectedOptions}
        onChange={handleChange}
        onInputChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onCreateOption={handleCreateOption}
        inputValue={inputValue}
        options={suggestedOptions}
        placeholder={placeholder}
        formatCreateLabel={formatCreateLabel}
        isValidNewOption={isValidNewOption}
        styles={customStyles}
        components={{
          DropdownIndicator: null,
          IndicatorSeparator: null,
        }}
        menuIsOpen={inputValue.length > 0 && suggestedOptions.length > 0}
        className="basic-multi-select"
        classNamePrefix="select"
        isClearable={false}
        backspaceRemovesValue={true}
        noOptionsMessage={() => null}
        createOptionPosition="first"
      />
      
      <p className="text-xs text-gray-500 mt-1">
        Press Enter, Tab, comma, semicolon, or space after @ to add emails
      </p>
    </div>
  );
};

export default EmailSelector;