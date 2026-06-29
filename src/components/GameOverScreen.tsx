import React, { useState } from 'react';
import { PlayerStats, HighScore } from '../types';
import { GameAudio } from './AudioEngine';
import { Award, Trophy, RotateCcw, Home, Sparkles, Swords } from 'lucide-react';

interface GameOverScreenProps {
  stats: PlayerStats;
  onRestart: () => void;
  onHome: () => void;
  onSaveScore: (name: string, score: number, level: number) => void;
}

export default function GameOverScreen({ stats, onRestart, onHome, onSaveScore }: GameOverScreenProps) {
  const [name, setName] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSaveScore(name.trim(), stats.score, stats.level);
    setSaved(true);
    GameAudio.playLevelUp();
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-black text-slate-100 p-6 md:p-8 font-sans overflow-y-auto">
      
      {/* Runes background container */}
      <div className="absolute inset-0 pointer-events-none opacity-5 flex items-center justify-center">
        <div className="w-[120%] h-[120%] rounded-full border border-dashed border-red-500 animate-[spin_40s_linear_infinite]" />
      </div>

      <div className="w-full max-w-md border border-red-950 bg-slate-950/95 rounded-lg p-6 md:p-8 shadow-2xl shadow-red-950/20 text-center relative z-10 space-y-6">
        
        {/* Banner */}
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold tracking-widest text-red-500 uppercase animate-pulse">
            DIED IN COMBAT
          </h2>
          <p className="text-xs text-slate-400 tracking-wider font-mono">
            [ สิ้นสุดการฝึกซ้อมเวทมนตร์ ]
          </p>
        </div>

        {/* Story touch to match MT */}
        <p className="text-xs text-slate-500 italic font-serif">
          "แม้รูเดียสจะสามารถร่ายมนตร์ได้รวดเร็วเพียงใด แต่นักเวทยังคงอ่อนแอเมื่อเผชิญกับการถูกล้อมกรอบ ฝึกฝนมานาของเจ้าต่อไป!"
        </p>

        {/* Stats Summary Grid */}
        <div className="grid grid-cols-2 gap-3 border border-slate-900 bg-black/60 p-4 rounded-lg text-sm">
          <div className="text-center p-2 border-r border-slate-900">
            <div className="text-[10px] text-slate-500 tracking-wider uppercase font-mono mb-1">FINAL SCORE [คะแนน]</div>
            <div className="text-2xl font-bold text-amber-400 font-mono">{stats.score}</div>
          </div>
          <div className="text-center p-2">
            <div className="text-[10px] text-slate-500 tracking-wider uppercase font-mono mb-1">LEVEL ATTAINED [เลเวล]</div>
            <div className="text-2xl font-bold text-cyan-400 font-mono">LV. {stats.level}</div>
          </div>
          <div className="col-span-2 border-t border-slate-900 pt-2 text-center text-xs text-slate-400 flex justify-around font-mono">
            <span>KILLS: <strong className="text-slate-200">{stats.kills} beasts</strong></span>
            <span>XP EARNED: <strong className="text-slate-200">{Math.round(stats.xp)}</strong></span>
          </div>
        </div>

        {/* Highscore Name input */}
        {!saved ? (
          <form onSubmit={handleSubmit} className="border border-slate-900 p-4 rounded-lg bg-slate-900/20 space-y-3">
            <label className="block text-xs font-bold text-cyan-400 tracking-wider uppercase font-mono">
              SUBMIT RECORD [บันทึกอันดับในสถาบัน]
            </label>
            <div className="flex gap-2">
              <input
                id="input-player-name"
                type="text"
                maxLength={15}
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ชื่อนักเวทของคุณ..."
                className="flex-1 bg-black border border-slate-800 hover:border-slate-700 focus:border-cyan-500 text-xs px-3 py-2 rounded text-slate-100 placeholder-slate-600 focus:outline-none font-mono"
              />
              <button
                id="btn-submit-score"
                type="submit"
                className="px-4 py-2 border border-cyan-500/80 text-cyan-400 font-bold text-xs tracking-wider transition duration-150 hover:bg-cyan-950/20 rounded uppercase"
              >
                SAVE [บันทึก]
              </button>
            </div>
          </form>
        ) : (
          <div className="p-3 border border-emerald-950 bg-emerald-950/10 rounded-lg text-emerald-400 text-xs font-mono tracking-wide flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400 animate-spin-slow" />
            RECORD SUCCESSFULLY COMMITTED TO ACADEMY!
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            id="btn-restart-game"
            onClick={() => {
              GameAudio.playHit();
              onRestart();
            }}
            className="flex-1 flex items-center justify-center gap-2 py-3 border border-amber-400 text-amber-300 font-bold tracking-widest text-xs transition duration-200 bg-amber-950/10 hover:bg-amber-400 hover:text-black rounded hover:shadow-[0_0_15px_rgba(251,191,36,0.15)]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            RETRY [ฝึกสวดเวทอีกครั้ง]
          </button>
          
          <button
            id="btn-return-home"
            onClick={() => {
              GameAudio.playHit();
              onHome();
            }}
            className="flex-1 flex items-center justify-center gap-2 py-3 border border-slate-700 text-slate-300 font-bold tracking-widest text-xs transition duration-200 hover:border-slate-400 bg-slate-900/10 hover:bg-slate-800 rounded"
          >
            <Home className="w-3.5 h-3.5" />
            MAIN SANCTUARY [หน้าหลัก]
          </button>
        </div>
      </div>
    </div>
  );
}
