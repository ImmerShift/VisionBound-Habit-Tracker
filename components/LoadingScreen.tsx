import React from 'react';
import lighthouse from '../src/assets/brand/icon.png';

// Full-screen loader while the app checks the saved sign-in.
// Swap the lighthouse for the lighthouse loading animation (GIF/WebP) once we have the file.
const LoadingScreen: React.FC = () => (
  <div role="status" className="h-screen w-full flex flex-col items-center justify-center gap-4 bg-white">
    <img src={lighthouse} alt="" className="w-24 h-24 animate-pulse" />
    <p className="text-slate-500 font-medium">Loading…</p>
  </div>
);

export default LoadingScreen;
