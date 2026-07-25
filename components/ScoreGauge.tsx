import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';

const MotionDiv = motion.div as any;
const MotionCircle = motion.circle as any;

interface ScoreGaugeProps {
  score: number;
}

const ScoreGauge: React.FC<ScoreGaugeProps> = ({ score }) => {
  const count = useMotionValue(0);
  const rounded = useTransform(count, Math.round);
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    const controls = animate(count, score, { duration: 1.5, ease: "easeOut" });
    return controls.stop;
  }, [score]);

  // Sync motion value to state for rendering
  useEffect(() => {
    return rounded.on("change", (v) => setDisplayScore(v));
  }, [rounded]);

  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  
  const strokeDashoffset = circumference - (score / 100) * circumference;

  let colorClass = 'text-orange-500';
  let strokeClass = 'stroke-orange-500';
  
  if (score > 50) {
      colorClass = 'text-teal-600';
      strokeClass = 'stroke-teal-600';
  }
  if (score >= 80) {
      colorClass = 'text-yellow-500';
      strokeClass = 'stroke-yellow-500';
  }

  return (
    <div className="relative flex items-center justify-center w-full">
      <MotionDiv
        animate={{ scale: [1, 1.02, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="relative w-48 h-48 sm:w-64 sm:h-64 flex items-center justify-center"
      >
        {/* SVG Container */}
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 256 256">
          {/* Background Circle */}
          <circle
            cx="128"
            cy="128"
            r={radius}
            stroke="currentColor"
            strokeWidth="12"
            fill="transparent"
            className="text-slate-100"
          />
          {/* Progress Circle */}
          <MotionCircle
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            cx="128"
            cy="128"
            r={radius}
            stroke="currentColor"
            strokeWidth="12"
            fill="transparent"
            strokeDasharray={circumference}
            strokeLinecap="round"
            className={`${strokeClass} drop-shadow-lg`}
          />
        </svg>

        {/* Text Content - Absolute Centered */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-slate-400 text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-1">VisionScore™</span>
            <div className={`text-5xl sm:text-6xl font-black ${colorClass} leading-none`}>
                {displayScore}
            </div>
        </div>
      </MotionDiv>
    </div>
  );
};

export default ScoreGauge;