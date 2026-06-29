import { Play, Settings, BookOpen, Volume2, Trophy, Shield, HelpCircle } from 'lucide-react';
import { GameScreen, HighScore } from '../types';
import { GameAudio } from './AudioEngine';
import { motion } from 'motion/react';

interface MainMenuProps {
  onNavigate: (screen: GameScreen) => void;
  highScores: HighScore[];
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export default function MainMenu({ onNavigate, highScores, soundEnabled, onToggleSound }: MainMenuProps) {
  const triggerNavigation = (screen: GameScreen) => {
    GameAudio.playHit();
    onNavigate(screen);
  };

  return (
    <div className="flex flex-col items-center justify-between w-full h-full bg-black text-slate-100 p-6 md:p-8 relative overflow-hidden font-sans select-none">
      
      {/* Background Magic Runes Decorative Effect */}
      <div className="absolute inset-0 pointer-events-none opacity-20 flex items-center justify-center">
        <div className="w-[150%] h-[150%] rounded-full border-4 border-dashed border-cyan-500/20 animate-[spin_60s_linear_infinite]" />
        <div className="absolute w-[110%] h-[110%] rounded-full border-2 border-dotted border-amber-500/10 animate-[spin_40s_linear_infinite]" />
        <div className="absolute w-[80%] h-[80%] rounded-full border border-teal-500/10 animate-[spin_20s_linear_infinite]" />
      </div>

      {/* Header Sound Toggle */}
      <div className="w-full flex justify-end z-10">
        <button
          id="btn-sound-toggle-menu"
          onClick={() => {
            onToggleSound();
            GameAudio.playHit();
          }}
          className="border border-slate-800 hover:border-cyan-500/80 p-2 text-slate-400 hover:text-cyan-400 transition bg-black/60 rounded"
          title="Toggle SFX"
        >
          <Volume2 className={`w-4 h-4 ${soundEnabled ? 'text-emerald-400 animate-pulse' : 'text-slate-600'}`} />
        </button>
      </div>

      {/* Main Logo Container */}
      <div className="flex flex-col items-center justify-center max-w-xl text-center z-10 mt-2 flex-1">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative mb-6"
        >
          {/* Logo with clean glowing borders */}
          <div className="relative group p-1.5 bg-black/80 border border-slate-900 rounded-lg shadow-2xl shadow-cyan-950/40">
            <img 
              id="img-app-logo"
              src="https://res.cloudinary.com/dsucg33fv/image/upload/v1782709347/logo_i8827v.png" 
              alt="เกิดชาตินี้พี่ต้องเทพ Magic School Logo"
              className="max-h-[140px] md:max-h-[180px] object-contain select-none"
              referrerPolicy="no-referrer"
            />
            {/* Glowing magic circle frame */}
            <div className="absolute -inset-1 border border-cyan-500/20 rounded-lg pointer-events-none group-hover:border-cyan-500/40 transition duration-300" />
          </div>
        </motion.div>

        {/* Title Text */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="space-y-1 mb-8"
        >
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500 font-sans uppercase">
            เกิดชาตินี้พี่ต้องเทพ
          </h1>
          <p className="text-xs text-cyan-400/90 tracking-[0.25em] font-mono font-semibold uppercase">
            Silent Magic Academy [สถาบันเวทมนตร์ไร้ร่าย]
          </p>
        </motion.div>

        {/* Action Menu (Styled border-heavy buttons) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="flex flex-col w-64 space-y-3"
        >
          <button
            id="btn-play-game"
            onClick={() => triggerNavigation('PLAYING')}
            className="group flex items-center justify-between w-full px-5 py-3 border border-amber-400 text-amber-300 font-bold tracking-widest text-xs transition duration-200 bg-amber-950/10 hover:bg-amber-400 hover:text-black rounded shadow-[0_0_15px_rgba(251,191,36,0.1)] hover:shadow-[0_0_20px_rgba(251,191,36,0.25)]"
          >
            <span className="flex items-center gap-2">
              <Play className="w-3.5 h-3.5 fill-current" />
              START TRAINING [เริ่มฝึกเวท]
            </span>
            <span className="opacity-40 group-hover:opacity-100 font-mono">▶</span>
          </button>

          <button
            id="btn-options-menu"
            onClick={() => triggerNavigation('OPTIONS')}
            className="group flex items-center justify-between w-full px-5 py-3 border border-cyan-500/80 text-cyan-400 font-bold tracking-widest text-xs transition duration-200 bg-cyan-950/10 hover:bg-cyan-500 hover:text-black rounded hover:shadow-[0_0_15px_rgba(6,182,212,0.1)]"
          >
            <span className="flex items-center gap-2">
              <Settings className="w-3.5 h-3.5" />
              KEY OPTIONS [ตั้งค่าการบังคับ]
            </span>
            <span className="opacity-40 group-hover:opacity-100 font-mono">⚙</span>
          </button>

          <button
            id="btn-howtoplay-menu"
            onClick={() => triggerNavigation('HOW_TO_PLAY')}
            className="group flex items-center justify-between w-full px-5 py-3 border border-slate-700 text-slate-300 font-bold tracking-widest text-xs transition duration-200 hover:border-slate-400 bg-slate-900/10 hover:bg-slate-800 rounded"
          >
            <span className="flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5" />
              HOW TO PLAY [วิธีอัญเชิญเวท]
            </span>
            <span className="opacity-40 group-hover:opacity-100 font-mono">?</span>
          </button>
        </motion.div>
      </div>

      {/* Leaderboard or Quick Stat Summary Footer */}
      <div className="w-full max-w-lg border border-slate-900 bg-slate-950/80 p-4 rounded-lg flex items-center justify-between z-10 font-mono mt-4 relative">
        <div className="absolute top-0 left-4 -translate-y-1/2 bg-black px-2 text-[10px] text-amber-400 flex items-center gap-1 border border-slate-900 rounded">
          <Trophy className="w-3 h-3 text-amber-400" />
          <span>TOP ACADEMY RECORD</span>
        </div>
        
        {highScores.length > 0 ? (
          <div className="flex items-center justify-between w-full text-xs text-slate-300 mt-1">
            <span className="font-semibold text-cyan-400">#1 {highScores[0].name}</span>
            <span className="text-amber-400 font-bold">LV.{highScores[0].level} ({highScores[0].score} pts)</span>
          </div>
        ) : (
          <div className="w-full text-center text-xs text-slate-500 py-1 font-sans">
            ไม่มีสถิติการเล่นในปัจจุบัน — เริ่มต้นการเป็นผู้เชี่ยวชาญคนแรก!
          </div>
        )}
      </div>

      {/* Developer and Theme Credit in margin */}
      <div className="text-[10px] text-slate-600 font-mono mt-4 flex items-center gap-2 z-10 select-none">
        <Shield className="w-3 h-3 text-slate-700" />
        <span>Rudeus Greyrat's Mana Training Simulation © MT-2026</span>
      </div>
    </div>
  );
}
