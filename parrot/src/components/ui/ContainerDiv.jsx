import React from 'react';

const ContainerDiv = ({ children, variant = 'nav', className = '', ...props }) => {
  const heightClass = variant === 'nav' ? 'min-h-[70px]' : 'min-h-[200px] py-8';

  return (
    <div
      className={`bg-black text-white w-full ${heightClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default ContainerDiv;