import React from 'react';

export const LighthouseIcon = ({ size = 24, className = "" }: { size?: number | string, className?: string }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    {/* Base/Tower */}
    <path d="M8 22l1-9h6l1 9" />
    <path d="M6 22h12" />
    {/* Balcony */}
    <path d="M7 13h10" />
    {/* Lantern Room */}
    <path d="M9.5 13l-.5-6h6l-.5 6" />
    {/* Roof */}
    <path d="M12 3l-3.5 4h7L12 3z" />
    {/* Antenna/Top */}
    <path d="M12 3v-1" />
    {/* Light Beams */}
    <path d="M19 6l2-1" />
    <path d="M5 6l-2-1" />
  </svg>
);

export default LighthouseIcon;