import { BookOpen, ShieldAlert, Sparkles, ChevronLeft, Zap, Heart } from 'lucide-react';
import { GameOptions } from '../types';
import { GameAudio } from './AudioEngine';

interface HowToPlayProps {
  options: GameOptions;
  onBack: () => void;
}

export default function HowToPlay({ options, onBack }: HowToPlayProps) {
  const handleBack = () => {
    GameAudio.playHit();
    onBack();
  };

  const keys = options.keyBindings;

  return (
    <div className="flex flex-col items-center justify-between w-full h-full bg-black text-slate-100 p-6 md:p-8 font-sans overflow-y-auto">
      
      {/* Header */}
      <div className="text-center w-full max-w-lg mb-4">
        <h2 className="text-2xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-200 mb-1">
          MANA COMBAT GUIDE
        </h2>
        <p className="text-xs text-cyan-400 tracking-wider font-mono">
          [ คู่มือเวทมนตร์ต่างโลกและการปะทะ 3 มิติ ]
        </p>
      </div>

      <div className="w-full max-w-lg space-y-4 flex-1">
        {/* Story Snippet */}
        <div className="border border-amber-950 bg-amber-950/10 p-3 rounded text-xs leading-relaxed text-amber-200/90 font-sans italic text-center">
          "ยินดีต้อนรับสู่สถาบันเวทมนตร์ไร้ร่าย การทดสอบนี้สร้างด้วย ThreeJS ในมิติ 3D สมจริง โดยใช้ตัวละครแบบ 2D Facing Camera หันหาหน้ากล้องตลอดเวลา เดินได้อิสระ 8 ทิศทาง!"
        </div>

        {/* Basic Controls Map */}
        <div className="border border-slate-850 rounded-lg p-4 bg-slate-950/60 shadow-md">
          <h3 className="text-xs font-bold text-cyan-400 tracking-widest mb-3 flex items-center gap-2 font-mono">
            <Zap className="w-4 h-4" />
            MOVEMENT CONTROLS [การเคลื่อนที่ 8 ทิศทาง]
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="flex justify-between items-center bg-black/40 p-2 border border-slate-900 rounded">
              <span className="text-slate-400 font-sans">Move Up [ขึ้น]:</span>
              <kbd className="px-1.5 py-0.5 bg-slate-900 border border-slate-700 rounded text-cyan-400">W / ↑</kbd>
            </div>
            <div className="flex justify-between items-center bg-black/40 p-2 border border-slate-900 rounded">
              <span className="text-slate-400 font-sans">Move Down [ลง]:</span>
              <kbd className="px-1.5 py-0.5 bg-slate-900 border border-slate-700 rounded text-cyan-400">S / ↓</kbd>
            </div>
            <div className="flex justify-between items-center bg-black/40 p-2 border border-slate-900 rounded">
              <span className="text-slate-400 font-sans">Move Left [ซ้าย]:</span>
              <kbd className="px-1.5 py-0.5 bg-slate-900 border border-slate-700 rounded text-cyan-400">A / ←</kbd>
            </div>
            <div className="flex justify-between items-center bg-black/40 p-2 border border-slate-900 rounded">
              <span className="text-slate-400 font-sans">Move Right [ขวา]:</span>
              <kbd className="px-1.5 py-0.5 bg-slate-900 border border-slate-700 rounded text-cyan-400">D / →</kbd>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 text-center">
            * ตัวละครจะเคลื่อนที่ลื่นไหลตามทิศทางพร้อมการหันหน้าแบบ 8 ทิศทางที่สมบูรณ์แบบ
          </p>
        </div>

        {/* Special Actions list */}
        <div className="border border-slate-850 rounded-lg p-4 bg-slate-950/60 shadow-md">
          <h3 className="text-xs font-bold text-amber-400 tracking-widest mb-3 flex items-center gap-2 font-mono">
            <Sparkles className="w-4 h-4" />
            SPECIAL ACTIONS & SPELLS [การโจมตีและอัญเชิญพลัง]
          </h3>
          
          <div className="space-y-2.5 text-xs">
            {/* Punch / Attack */}
            <div className="flex gap-3 bg-black/40 p-2.5 border border-slate-900 rounded">
              <div className="flex flex-col items-center justify-center min-w-[50px]">
                <kbd className="px-2 py-0.5 bg-slate-900 border border-slate-700 rounded text-rose-400 font-mono mb-1">P</kbd>
                <span className="text-[9px] text-slate-500">ATTACK</span>
              </div>
              <div className="flex-1">
                <div className="font-semibold text-slate-200">ต่อย / โจมตีระยะประชิด <span className="text-[10px] text-rose-400">(P Key)</span></div>
                <div className="text-[10px] text-slate-400">ปล่อย Hit Box โจมตีศัตรูในระยะใกล้ด้านหน้า พร้อมเร่งความเร็วอนิเมชั่นให้ว่องไวยิ่งขึ้นเพื่อสร้างคอมโบต่อเนื่อง</div>
              </div>
            </div>

            {/* Shockwave Energy Skill */}
            <div className="flex gap-3 bg-black/40 p-2.5 border border-slate-900 rounded">
              <div className="flex flex-col items-center justify-center min-w-[50px]">
                <kbd className="px-2 py-0.5 bg-slate-900 border border-slate-700 rounded text-amber-300 font-mono mb-1">O</kbd>
                <span className="text-[9px] text-slate-500">ENERGY BURST</span>
              </div>
              <div className="flex-1">
                <div className="font-semibold text-slate-200">ระเบิดพลังมานา (Shockwave Burst) <span className="text-[10px] text-amber-300">(O Key)</span></div>
                <div className="text-[10px] text-slate-400">ปลดปล่อยวงแหวนเวทมนตร์สีทองขยายรอบตัว เพื่อผลักดันและสลายพลังชีวิตศัตรูทุกตัวในระยะสายฟ้าแลบ</div>
              </div>
            </div>

            {/* Dance Move */}
            <div className="flex gap-3 bg-black/40 p-2.5 border border-slate-900 rounded">
              <div className="flex flex-col items-center justify-center min-w-[50px]">
                <kbd className="px-2 py-0.5 bg-slate-900 border border-slate-700 rounded text-emerald-400 font-mono mb-1">K</kbd>
                <span className="text-[9px] text-slate-500">DANCE</span>
              </div>
              <div className="flex-1">
                <div className="font-semibold text-slate-200">ระบำมานา (Dance Style) <span className="text-[10px] text-emerald-400">(K Key)</span></div>
                <div className="text-[10px] text-slate-400">เข้าสู่โหมดผ่อนคลาย เล่นท่าทางเต้นอันสง่างามจากโรงเรียนฝึกสอนเวทมนตร์เพื่อฟื้นฟูพลัง</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tips */}
        <div className="border border-red-950 bg-red-950/10 p-3 rounded text-[11px] text-slate-400 space-y-1">
          <div className="font-semibold text-rose-400 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" />
            TIPS FOR SURVIVAL:
          </div>
          <p>• ระวังศัตรูหลากหลายชนิดที่จะเดินเข้ามาปะทะคุณ ยิ่งเวลาผ่านไปศัตรูจะเกิดเพิ่มขึ้นเร็วขึ้น!</p>
          <p>• เก็บคริสตัลมานาสีแดงและทองบนพื้นเพื่อฟื้นฟู HP และรับมานาเพิ่มพูนคะแนนสะสม</p>
        </div>
      </div>

      {/* Back Button */}
      <button
        id="btn-back-menu-how"
        onClick={handleBack}
        className="mt-6 flex items-center gap-2 px-6 py-2 border border-amber-400/80 hover:border-amber-400 text-amber-400 font-bold tracking-widest text-xs transition duration-200 hover:bg-amber-950/10 hover:shadow-md hover:shadow-amber-950/20 rounded"
      >
        <ChevronLeft className="w-4 h-4" />
        BACK TO SANCTUARY [กลับสู่หน้าหลัก]
      </button>
    </div>
  );
}
