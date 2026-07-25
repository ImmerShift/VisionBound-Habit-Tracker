import React, { useImperativeHandle, forwardRef, useState } from 'react';
import { 
  motion, 
  useMotionValue, 
  useTransform, 
  useAnimation
} from 'framer-motion';
import { CardData, BucketType } from '../types';
import { Hammer, Trophy, ClipboardList, Quote } from 'lucide-react';
import { SWIPE_THRESHOLD } from '../constants';

const MotionDiv = motion.div as any;

export interface SwipeableCardHandle {
  triggerSwipe: (direction: BucketType) => Promise<void>;
}

interface SwipeableCardProps {
  data: CardData;
  active: boolean;
  onSwipe: (direction: BucketType, card: CardData) => void;
}

const SwipeableCard = forwardRef<SwipeableCardHandle, SwipeableCardProps>(({ data, active, onSwipe }, ref) => {
  const [isFlipped, setIsFlipped] = useState(false);

  // Motion values for x and y translation
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const controls = useAnimation();

  // Rotation based on X movement
  const rotate = useTransform(x, [-200, 200], [-25, 25]);

  // Opacity for visual cues
  const needsWorkOpacity = useTransform(x, [-100, -25], [1, 0]);
  const masteredOpacity = useTransform(x, [25, 100], [0, 1]);
  const neutralOpacity = useTransform(y, [-100, -25], [1, 0]);

  useImperativeHandle(ref, () => ({
    triggerSwipe: async (direction: BucketType) => {
      if (direction === BucketType.Neutral) {
        await controls.start({ y: -1000, transition: { duration: 0.4 } });
      } else if (direction === BucketType.NeedsWork) {
        await controls.start({ x: -500, rotate: -20, transition: { duration: 0.4 } });
      } else if (direction === BucketType.Mastered) {
        await controls.start({ x: 500, rotate: 20, transition: { duration: 0.4 } });
      }
      onSwipe(direction, data);
    }
  }));
  
  const handleDragEnd = (_: any, info: any) => {
    (async () => {
      const xOffset = info.offset.x;
      const yOffset = info.offset.y;
      const xVelocity = info.velocity.x;
      const yVelocity = info.velocity.y;

      // Check Swipe Up (Neutral)
      if (yOffset < -SWIPE_THRESHOLD && Math.abs(yOffset) > Math.abs(xOffset)) {
          await controls.start({ y: -1000, transition: { duration: 0.4 } });
          onSwipe(BucketType.Neutral, data);
          return;
      }

      // Check Left (Needs Work)
      if (xOffset < -SWIPE_THRESHOLD || xVelocity < -500) {
          await controls.start({ x: -500, rotate: -20, transition: { duration: 0.4 } });
          onSwipe(BucketType.NeedsWork, data);
          return;
      }

      // Check Right (Mastered)
      if (xOffset > SWIPE_THRESHOLD || xVelocity > 500) {
          await controls.start({ x: 500, rotate: 20, transition: { duration: 0.4 } });
          onSwipe(BucketType.Mastered, data);
          return;
      }

      // Snap back if no threshold met
      controls.start({ x: 0, y: 0, rotate: 0, transition: { type: 'spring', stiffness: 300, damping: 20 } });
    })();
  };

  const handleFlip = () => {
      // Allow flip only if it's the active card
      if (active) {
          setIsFlipped(!isFlipped);
      }
  };

  return (
    <MotionDiv
      drag={active} // Only allow drag if it's the active card
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }} // Free movement but snap origin
      dragElastic={0.6} // Rubber band effect
      onDragEnd={handleDragEnd}
      animate={controls}
      style={{ 
        x, 
        y, 
        rotate,
        zIndex: active ? 10 : 5,
        cursor: active ? 'grab' : 'default',
        position: 'absolute',
      } as any}
      initial={{ scale: active ? 1 : 0.95, y: active ? 0 : 10 }}
      whileTap={{ scale: 1.05 }}
      // Outer Container for Positioning and Swipe Physics
      className="relative w-full max-w-sm mx-auto aspect-[1/1.58]"
    >
        {/* Flip Container */}
        <MotionDiv
            initial={false}
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
            style={{ transformStyle: 'preserve-3d' }}
            className="w-full h-full relative"
            onClick={handleFlip}
        >
            {/* ================= FRONT FACE ================= */}
            <div 
                className={`absolute inset-0 rounded-3xl shadow-2xl overflow-hidden flex flex-col justify-between p-5 sm:p-8 select-none touch-none ${data.color}`}
                style={{ backfaceVisibility: 'hidden' }}
            >
                {/* Matte Noise Texture Overlay */}
                <div className="absolute inset-0 bg-noise pointer-events-none mix-blend-overlay" />

                {/* Visual Cues Overlays */}
                <MotionDiv 
                    style={{ opacity: needsWorkOpacity }}
                    className="absolute inset-0 bg-red-500/40 z-20 flex items-center justify-center pointer-events-none"
                >
                    <div className="border-4 border-white rounded-full p-4 transform -rotate-12">
                        <Hammer size={64} color="white" strokeWidth={3} />
                    </div>
                </MotionDiv>

                <MotionDiv 
                    style={{ opacity: masteredOpacity }}
                    className="absolute inset-0 bg-green-500/40 z-20 flex items-center justify-center pointer-events-none"
                >
                    <div className="border-4 border-white rounded-full p-4 transform rotate-12">
                        <Trophy size={64} color="white" strokeWidth={3} />
                    </div>
                </MotionDiv>

                <MotionDiv 
                    style={{ opacity: neutralOpacity }}
                    className="absolute inset-0 bg-gray-500/40 z-20 flex items-center justify-center pointer-events-none"
                >
                    <div className="border-4 border-white rounded-full p-4">
                        <ClipboardList size={64} color="white" strokeWidth={3} />
                    </div>
                </MotionDiv>

                {/* Front Content */}
                <div className="relative z-10 h-full flex flex-col justify-between">
                    {/* Massive Watermark */}
                    <div className="absolute -top-6 -left-6 text-[120px] font-black text-white opacity-10 leading-none pointer-events-none">
                        {data.number}
                    </div>

                    <div className="flex justify-between items-start mt-2">
                        <span className="bg-white/20 text-white px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm tracking-wider uppercase">
                            {data.category}
                        </span>
                        <span className="text-white/80 font-mono font-bold text-lg">
                            {data.number}
                        </span>
                    </div>

                    <div className="mb-8">
                        <h2 className="text-3xl md:text-4xl font-bold text-white leading-tight drop-shadow-md break-words whitespace-normal">
                            {data.text}
                        </h2>
                    </div>

                    <div className="w-full flex justify-center pb-2 opacity-60">
                        <div className="w-16 h-1 bg-white/50 rounded-full" />
                    </div>
                </div>
            </div>

            {/* ================= BACK FACE ================= */}
            <div 
                className={`absolute inset-0 rounded-3xl shadow-2xl overflow-hidden flex flex-col justify-between p-5 sm:p-6 text-center select-none touch-none ${data.color} text-white`}
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            >
                {/* Matte Noise Texture Overlay */}
                <div className="absolute inset-0 bg-noise pointer-events-none mix-blend-overlay" />
                
                {/* Subtle Gradient for back face distinction */}
                <div className="absolute inset-0 bg-black/10 pointer-events-none" />

                {/* Top Half: Wisdom */}
                <div className="relative z-10 flex flex-col items-center justify-center flex-1">
                    <div className="bg-white/10 p-2 rounded-full mb-4 backdrop-blur-sm">
                        <Quote size={20} className="text-white/40 fill-white/20" />
                    </div>
                    
                    <p className="text-xl italic font-serif leading-relaxed text-center px-6 text-white drop-shadow-md break-words whitespace-normal">
                        "{data.quote}"
                    </p>
                    
                    <div className="mt-4">
                        <div className="w-6 h-0.5 bg-white/40 mx-auto mb-2" />
                        <p className="text-xs font-bold tracking-widest mt-4 text-white/80 uppercase">
                            {data.author}
                        </p>
                    </div>
                </div>

                {/* Bottom Half: Habit Tracker Preview */}
                <div className="relative z-10 pt-6 pb-2 border-t border-white/10 mt-2">
                    <p className="text-[10px] font-bold tracking-widest text-white/60 mb-2 uppercase">
                        21-Day Transformation Preview
                    </p>
                    <div className="grid grid-cols-7 gap-2 max-w-[220px] mx-auto">
                        {[...Array(21)].map((_, i) => (
                            <div 
                                key={i}
                                className={`
                                    w-3 h-3 rounded-full border border-white/30 
                                    ${i === 0 ? 'bg-white/30' : 'bg-transparent'}
                                `}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </MotionDiv>
    </MotionDiv>
  );
});

export default SwipeableCard;