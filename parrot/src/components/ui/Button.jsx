import React from 'react';
import { twMerge } from 'tailwind-merge';

const Button = ({ children, onClick, className = '', ...props }) => {
  return (
    <button
      onClick={onClick}
      className={twMerge(`text-white text-sm md:text-base font-medium transition-colors hover:text-gray-300 focus:outline-none bg-transparent border-none cursor-pointer`, className)}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;