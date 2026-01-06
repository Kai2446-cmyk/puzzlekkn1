import React, { useEffect, useState } from 'react';

interface SuccessModalProps {
  onNext: () => void;
  score?: number;
}

const SuccessModal: React.FC<SuccessModalProps> = ({ onNext, score = 0 }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShow(true), 50);
    return () => clearTimeout(t);
  }, []);

  const getStars = () => {
    if (score > 3500) return '⭐⭐⭐';
    if (score > 2000) return '⭐⭐';
    return '⭐';
  };

  return (
    <div className="fixed inset-0 bg-[#064e3b]/80 backdrop-blur-md flex items-center justify-center z-[500] p-4 overflow-hidden">
      {/* Flying Eco Elements */}
      <div className="absolute inset-0 pointer-events-none">
          {[...Array(15)].map((_, i) => (
              <div key={i} className="absolute text-2xl md:text-3xl animate-eco-float" style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 5}s`,
                  animationDuration: `${3 + Math.random() * 4}s`
              }}>
                {['🍃', '🌿', '🌱', '✨', '🌸'][i % 5]}
              </div>
          ))}
      </div>

      {/* Main Modal Container - Optimized for Smart TV (max-w-2xl) and Mobile */}
      <div className={`bg-white rounded-[2.5rem] md:rounded-[4rem] border-[6px] md:border-[12px] border-emerald-400 p-6 md:p-10 max-w-lg md:max-w-2xl w-full max-h-[95vh] flex flex-col items-center justify-center overflow-y-auto text-center shadow-[0_30px_60px_rgba(0,0,0,0.5)] transition-all duration-1000 transform ${show ? 'scale-100 opacity-100 translate-y-0' : 'scale-50 opacity-0 translate-y-20'}`}>
        
        {/* Trophy Section - Responsive scale for TV */}
        <div className="relative inline-block mb-4 md:mb-6 shrink-0">
            <div className="absolute -inset-8 bg-yellow-400 rounded-full blur-3xl opacity-30 animate-pulse" />
            <div className="text-7xl md:text-[10rem] animate-trophy-bounce drop-shadow-2xl">🏆</div>
            <div className="absolute top-0 right-0 text-3xl md:text-6xl animate-spin-slow">🌟</div>
        </div>
        
        <h2 className="text-3xl md:text-6xl font-fredoka text-emerald-800 mb-2 tracking-tight">Luar Biasa!</h2>
        
        <div className="text-2xl md:text-5xl mb-4 md:mb-6 tracking-[0.3em] md:tracking-[0.5em] animate-bounce-slow">
            {getStars()}
        </div>

        {/* Score Box - Responsive width for TV */}
        <div className="bg-emerald-50 p-4 md:p-8 rounded-[2rem] md:rounded-[3rem] mb-6 md:mb-8 border-2 border-dashed border-emerald-200 w-full">
            <p className="text-[10px] md:text-lg font-black text-emerald-300 uppercase tracking-widest mb-1">TOTAL SKOR</p>
            <p className="text-5xl md:text-8xl font-fredoka text-emerald-600 mb-2">{score}</p>
            <p className="text-xs md:text-xl text-emerald-700 font-bold leading-relaxed italic">
              "Keren Puzzlenya beres , jangan lupa menanam ya !!"
            </p>
        </div>
        
        <button 
          onClick={onNext}
          className="group w-full bg-[#10b981] hover:bg-[#059669] text-white font-fredoka text-2xl md:text-5xl py-5 md:py-10 px-8 md:px-14 rounded-[1.5rem] md:rounded-[3rem] shadow-[0_8px_0_0_#065f46] md:shadow-[0_15px_0_0_#065f46] hover:translate-y-[4px] md:hover:translate-y-[8px] active:translate-y-[12px] active:shadow-none transition-all flex items-center justify-center gap-3 md:gap-6 shrink-0 mb-2"
        >
          SIAP LAGI!
          <span className="text-3xl md:text-6xl group-hover:rotate-12 transition-transform">🚀</span>
        </button>
      </div>

      <style>{`
        @keyframes trophy-bounce {
          0%, 100% { transform: translateY(0) rotate(0); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes eco-float {
          0% { transform: translate(0, 0) rotate(0deg); opacity: 0; }
          20% { opacity: 1; }
          100% { transform: translate(${Math.random() * 200 - 100}px, -100vh) rotate(360deg); opacity: 0; }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-trophy-bounce { animation: trophy-bounce 3s infinite ease-in-out; }
        .animate-bounce-slow { animation: bounce-slow 2s infinite ease-in-out; }
        .animate-eco-float { animation: eco-float 5s linear infinite; }
        .animate-spin-slow { animation: spin-slow 8s linear infinite; }
        
        /* Hide scrollbar but keep functionality */
        ::-webkit-scrollbar { width: 0px; background: transparent; }
      `}</style>
    </div>
  );
};

export default SuccessModal;