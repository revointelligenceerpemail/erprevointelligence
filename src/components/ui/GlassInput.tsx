import React from 'react';

interface GlassInputProps {
  type?: string;
  placeholder?: string;
  label?: string;
  value?: string | number;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
  icon?: React.ReactNode;
  maxLength?: number;
  required?: boolean;
}

export const GlassInput: React.FC<GlassInputProps> = ({
  type = 'text',
  placeholder,
  label,
  value,
  onChange,
  className = '',
  icon,
  ...props
}) => {
  return (
    <div className={`relative ${className}`}>
      {label && (
         <label className="text-sm text-gray-600 mb-1 block">{label}</label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
            {icon}
          </div>
        )}
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={`glass-input ${icon ? 'pl-10' : ''}`}
          {...props}
        />
      </div>
    </div>
  );
};
