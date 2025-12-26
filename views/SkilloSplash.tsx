import React from 'react';

const SkilloSplash: React.FC = () => {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center scene">
      <div className="text-center">
        <h1 className="text-blue-600 text-[14rem] md:text-[22rem] leading-none font-black tracking-tight skillo-logo">Skillo</h1>
      </div>
      <style>{`
        .scene { perspective: 1200px; }

        @keyframes flyIn {
          0% {
            transform: translateY(-70vh) scale(0.5) rotateX(12deg);
            opacity: 0;
            filter: blur(12px) saturate(0) drop-shadow(0 24px 48px rgba(37,99,235,0.10));
          }
          25% {
            transform: translateY(-25vh) scale(0.7) rotateX(6deg);
            opacity: 0.15;
            filter: blur(8px) saturate(0.4) drop-shadow(0 28px 56px rgba(37,99,235,0.12));
          }
          75% {
            transform: translateY(0) scale(1.15) rotateX(1deg);
            opacity: 1;
            filter: blur(1px) saturate(0.9) drop-shadow(0 36px 72px rgba(37,99,235,0.18));
          }
          100% {
            transform: translateY(0) scale(1) rotateX(0deg);
            opacity: 1;
            filter: blur(0px) saturate(1) drop-shadow(0 18px 36px rgba(37,99,235,0.12));
          }
        }
        .skillo-logo {
          animation: flyIn 3400ms cubic-bezier(0.22, 1, 0.36, 1) 180ms both;
          text-shadow: 0 14px 44px rgba(37, 99, 235, 0.18);
          will-change: transform, opacity, filter;
          transform-origin: center;
          backface-visibility: hidden;
          transform: translateZ(0);
        }
      `}</style>
    </div>
  );
};

export default SkilloSplash;
