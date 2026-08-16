import React from 'react';
import ContainerDiv from './ui/ContainerDiv';

const Footer = () => {
  return (
    <ContainerDiv variant="footer" className="flex flex-col items-center justify-center gap-4 border-t border-gray-800 text-center px-4">
      <div className="text-red-600 font-black text-xl tracking-wider">
        parrotStream
      </div>

      <div className="text-gray-400 text-sm font-medium">
        Contact Us
      </div>

      <p className="text-gray-500 text-xs max-w-md">
        ParrotStream provides movie and show information. We do not own or host any media content; all data is provided by TMDb.
      </p>
    </ContainerDiv>
  );
};

export default Footer;