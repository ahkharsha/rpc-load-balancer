// client/src/components/ui/Button.tsx
import React, { ReactElement } from 'react';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary';
  size?: 'default' | 'small';
  icon?: ReactElement | null;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  onClick, 
  className = '', 
  type = 'button', 
  variant = 'primary', 
  size = 'default', 
  icon = null 
}) => {
  const baseStyle = 'inline-flex items-center justify-center font-semibold rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 disabled:opacity-50';

  const variantStyles = {
    primary: 'bg-cyan-600 text-white hover:bg-cyan-500',
    secondary: 'bg-gray-700 text-gray-200 hover:bg-gray-600',
  };

  const sizeStyles = {
    default: 'px-4 py-2 text-sm',
    small: 'px-2 py-1 text-xs',
  };

  return (
    <button type={type} onClick={onClick} className={`${baseStyle} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}>
      {/* Only clone if icon is a valid React element to satisfy types */}
      {icon && React.isValidElement(icon) ? React.cloneElement(icon, { className: "mr-2 -ml-1 h-5 w-5" } as any) : null}
      {children}
    </button>
  );
};