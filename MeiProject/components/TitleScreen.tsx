import React, { useState, useEffect } from 'react';

interface TitleScreenProps {
  onStart: () => void;
}

const TitleScreen: React.FC<TitleScreenProps> = ({ onStart }) => {
  const [showCredits, setShowCredits] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const credits = [
    { role: "Developed by", name: "Ardhi Bersama Tim KKN 17" },
    { role: "Project Theme", name: "Eco-Education & Sustainability" },
    { role: "Design & Art", name: "Team KKN 17" },
    { role: "Music & SFX", name: "Nature Ambient Collection" },
    { role: "Special Thanks", name: "Pesantren Hasanatul Huda" },
  ];

  return (
    /* Perubahan: overflow-y-auto supaya bisa scroll di Android */
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#f0f9ff] relative overflow-y-auto overflow-x-hidden select-none">
      {/* Dynamic Background Layers */}
      <div className="absolute inset-0 bg-gradient-to-b from-sky-100 via-emerald-50 to-emerald-200 -z-10" />
      
      {/* Interactive Parallax Background Elements */}
      <div 
        className="absolute inset-0 pointer-events-none transition-transform duration-500 ease-out"
        style={{ transform: `translate(${mousePos.x * -0.5}px, ${mousePos.y * -0.5}px)` }}
      >
        <div className="absolute top-[10%] left-[5%] text-9xl opacity-10 animate-pulse-slow">🌿</div>
        <div className="absolute top-[60%] right-[10%] text-[12rem] opacity-5 animate-bounce-slow">🌳</div>
        <div className="absolute bottom-[10%] left-[15%] text-8xl opacity-10 animate-float-slow">🌸</div>
      </div>

      {/* Floating Clouds with varying speeds */}
      <div className="absolute top-12 left-[-20%] text-9xl opacity-20 animate-drift-slow pointer-events-none">☁️</div>
      <div className="absolute top-48 right-[-20%] text-[10rem] opacity-15 animate-drift-fast pointer-events-none">☁️</div>
      <div className="absolute top-1/3 left-[-15%] text-8xl opacity-10 animate-drift-medium pointer-events-none">☁️</div>

      {/* Dynamic Particles System */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <div 
            key={i} 
            className="absolute animate-swirl text-3xl opacity-30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.8}s`,
              animationDuration: `${10 + Math.random() * 10}s`
            }}
          >
            {['🍃', '🌿', '🌱', '✨'][i % 4]}
          </div>
        ))}
      </div>

      {/* Info Button with staggered entrance */}
      <button 
        onClick={() => setShowCredits(true)}
        className={`absolute top-8 right-8 z-50 bg-white/90 p-4 rounded-[1.5rem] shadow-xl border-4 border-emerald-100 text-emerald-600 hover:bg-emerald-500 hover:text-white hover:scale-110 hover:rotate-3 transition-all active:scale-95 group transition-all duration-1000 ${isLoaded ? 'translate-y-0 opacity-100' : '-translate-y-20 opacity-0'}`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 group-hover:animate-wiggle" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </button>

      {/* Main Content with Parallax and Entry Animations */}
      <div 
        className={`z-10 text-center flex flex-col items-center max-w-4xl transition-all duration-[1500ms] ${isLoaded ? 'scale-100 opacity-100 translate-y-0' : 'scale-90 opacity-0 translate-y-10'}`}
        style={{ transform: `translate(${mousePos.x}px, ${mousePos.y}px)` }}
      >
        <div className="relative mb-16 group">
            {/* Background Glows */}
            <div className="absolute -inset-10 bg-emerald-400 rounded-full blur-[100px] opacity-30 animate-pulse" />
            <div className="absolute -inset-10 bg-yellow-200 rounded-full blur-[80px] opacity-20 animate-pulse" style={{animationDelay: '1s'}} />
            
            {/* Main Logo Box */}
            <div className="bg-white border-[12px] border-emerald-500 p-10 md:p-16 rounded-[5rem] shadow-[0_40px_100px_-20px_rgba(6,95,70,0.4)] relative overflow-hidden transform group-hover:rotate-1 transition-transform duration-700">
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-shimmer" />
                
                {/* Title Text - Perubahan: flex-wrap agar tidak terpotong di HP */}
                <h1 className="text-6xl md:text-[12rem] font-fredoka text-emerald-600 leading-none mb-6 flex flex-wrap justify-center">
                  {"HijaukanYu!".split("").map((char, i) => (
                    <span 
                      key={i} 
                      className="inline-block hover:text-yellow-400 hover:-translate-y-4 transition-all duration-300 cursor-default animate-letter-float"
                      style={{ animationDelay: `${i * 0.1}s` }}
                    >
                      {char}
                    </span>
                  ))}
                </h1>
                
                <div className="bg-emerald-100 py-3 px-10 rounded-full inline-flex items-center gap-3 animate-pop-in">
                  <span className="text-2xl">🌱</span>
                  <p className="text-emerald-800 font-bold uppercase tracking-[0.4em] text-sm md:text-xl">
                    The Green Puzzle
                  </p>
                  <span className="text-2xl">🌱</span>
                </div>
            </div>

            {/* Logo Decor Elements */}
            <div className="absolute -top-16 -right-16 text-9xl animate-spin-slow-bounce pointer-events-none">🌻</div>
            <div className="absolute -bottom-10 -left-16 text-8xl animate-sway pointer-events-none">🌿</div>
            <div className="absolute top-1/2 -left-20 text-6xl opacity-40 animate-bounce-slow pointer-events-none">🦋</div>
        </div>

        {/* Action Button */}
        <button 
          onClick={onStart}
          className="group relative transform transition-all active:scale-95"
        >
          <div className="absolute inset-0 bg-emerald-900 rounded-[3rem] blur-xl translate-y-4 opacity-40 group-hover:opacity-60 transition-opacity" />
          <div className="relative px-24 py-10 bg-gradient-to-b from-emerald-400 to-emerald-600 hover:from-emerald-300 hover:to-emerald-500 rounded-[3rem] text-white font-fredoka text-6xl shadow-[0_15px_0_0_#064e3b] hover:shadow-[0_10px_0_0_#064e3b] hover:translate-y-[5px] active:translate-y-[15px] active:shadow-none transition-all duration-150 flex items-center gap-6">
            MAINKAN
            <span className="group-hover:translate-x-2 group-hover:-rotate-12 transition-transform duration-300">🎮</span>
          </div>
        </button>

        <p className="mt-20 text-emerald-900/40 text-2xl font-bold tracking-tight animate-fade-in-up">
          <span className="inline-block animate-bounce">✨</span> Susun kepingan, hijaukan masa depan! <span className="inline-block animate-bounce">✨</span>
        </p>
      </div>

      {/* KKN Identity - Perubahan: bottom-auto agar tidak overlap di layar kecil saat scroll */}
      <div className={`mt-10 md:absolute md:bottom-8 md:right-10 text-right transition-all duration-1000 delay-500 ${isLoaded ? 'translate-x-0 opacity-40' : 'translate-x-20 opacity-0'} hover:opacity-100`}>
        <div className="flex items-center gap-4 justify-end">
          <div className="h-[2px] w-12 bg-emerald-400 rounded-full group-hover:w-20 transition-all"></div>
          <p className="text-emerald-900 font-fredoka text-lg uppercase tracking-[0.3em]">KKN 17 Desa Parung</p>
        </div>
        <p className="text-[10px] font-bold text-emerald-500/60 uppercase mt-1 tracking-widest">Official Educational Project 2024</p>
      </div>

      {/* Credits Overlay Modal */}
      {showCredits && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-[#064e3b]/60 backdrop-blur-xl animate-fade-in">
          <div className="bg-white rounded-[3rem] w-full max-w-lg max-h-[85vh] flex flex-col shadow-[0_40px_100px_-20px_rgba(0,0,0,0.6)] border-[8px] border-emerald-100 relative animate-slide-up-elastic">
            <button 
              onClick={() => setShowCredits(false)}
              className="absolute top-4 right-4 z-[1010] bg-red-500 text-white p-3 rounded-2xl shadow-xl hover:bg-red-600 hover:rotate-90 transition-all active:scale-90"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="overflow-y-auto p-10 md:p-12 custom-scrollbar">
              <h2 className="text-5xl font-fredoka text-emerald-700 text-center mb-10 flex items-center justify-center gap-3">
                <span className="animate-spin-slow text-3xl">🌟</span>
                KREDIT
                <span className="animate-spin-slow text-3xl">🌟</span>
              </h2>
              
              <div className="space-y-6">
                {credits.map((item, idx) => (
                  <div key={idx} className="flex flex-col items-center animate-fade-in-up" style={{animationDelay: `${idx * 0.08}s`}}>
                    <div className="w-16 h-1 bg-emerald-100 rounded-full mb-3" />
                    <p className="text-emerald-500 text-[10px] font-black uppercase tracking-[0.4em] mb-1">{item.role}</p>
                    <p className="text-emerald-900 font-fredoka text-2xl text-center leading-tight hover:text-emerald-500 transition-colors">{item.name}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Background Decorative Ground */}
      <div className="absolute bottom-[-15%] w-[140%] h-[30%] bg-gradient-to-t from-emerald-600/30 to-transparent blur-[120px] -z-0"></div>

      <style>{`
        @keyframes drift-slow { from { transform: translateX(-10vw); } to { transform: translateX(110vw); } }
        @keyframes drift-medium { from { transform: translateX(-10vw); } to { transform: translateX(110vw); } }
        @keyframes drift-fast { from { transform: translateX(110vw); } to { transform: translateX(-10vw); } }
        
        .animate-drift-slow { animation: drift-slow 80s linear infinite; }
        .animate-drift-medium { animation: drift-medium 55s linear infinite; }
        .animate-drift-fast { animation: drift-fast 40s linear infinite; }
        
        @keyframes swirl {
          0% { transform: translateY(0) rotate(0deg) translateX(0); opacity: 0; }
          20% { opacity: 0.4; }
          80% { opacity: 0.4; }
          100% { transform: translateY(-100vh) rotate(720deg) translateX(50px); opacity: 0; }
        }
        .animate-swirl { animation: swirl linear infinite; }
        
        @keyframes letter-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
        .animate-letter-float { animation: letter-float 3s ease-in-out infinite; }
        
        @keyframes spin-slow-bounce {
          0%, 100% { transform: rotate(0deg) scale(1); }
          50% { transform: rotate(15deg) scale(1.1); }
        }
        .animate-spin-slow-bounce { animation: spin-slow-bounce 6s ease-in-out infinite; }
        
        @keyframes sway {
          0%, 100% { transform: rotate(-5deg); }
          50% { transform: rotate(15deg); }
        }
        .animate-sway { animation: sway 4s ease-in-out infinite; }
        
        @keyframes wiggle {
          0%, 100% { transform: rotate(0); }
          25% { transform: rotate(-10deg); }
          75% { transform: rotate(10deg); }
        }
        .animate-wiggle { animation: wiggle 0.5s ease-in-out infinite; }

        @keyframes pop-in {
          0% { transform: scale(0); opacity: 0; }
          80% { transform: scale(1.1); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        .animate-pop-in { animation: pop-in 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }

        @keyframes fade-in-up {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-fade-in-up { animation: fade-in-up 0.8s ease-out forwards; }

        @keyframes slide-up-elastic {
          from { transform: translateY(100px) scale(0.9); opacity: 0; }
          to { transform: translateY(0) scale(1); opacity: 1; }
        }
        .animate-slide-up-elastic { animation: slide-up-elastic 0.7s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }

        @keyframes shimmer {
          from { transform: translateX(-100%); }
          to { transform: translateX(100%); }
        }
        .animate-shimmer { animation: shimmer 3s linear infinite; }
        
        .animate-pulse-slow { animation: pulse 6s ease-in-out infinite; }
        .animate-spin-slow { animation: spin 12s linear infinite; }

        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f0fdf4;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #10b981;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #059669;
        }
      `}</style>
    </div>
  );
};

export default TitleScreen;