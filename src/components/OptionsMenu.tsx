import React, { useState } from 'react';
import { GameOptions, KeyBindings } from '../types';
import { Settings, Volume2, VolumeX, Keyboard, Smartphone, RefreshCw, ChevronLeft, Shield } from 'lucide-react';
import { GameAudio } from './AudioEngine';

interface OptionsMenuProps {
  options: GameOptions;
  onOptionsChange: (newOptions: GameOptions) => void;
  onBack: () => void;
}

export default function OptionsMenu({ options, onOptionsChange, onBack }: OptionsMenuProps) {
  const [bindingKey, setBindingKey] = useState<keyof KeyBindings | null>(null);

  const handleKeyClick = (key: keyof KeyBindings) => {
    setBindingKey(key);
    GameAudio.playHit();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!bindingKey) return;
    e.preventDefault();
    
    let keyName = e.key;
    if (keyName === ' ') keyName = 'Space';
    
    const updatedKeyBindings = {
      ...options.keyBindings,
      [bindingKey]: keyName
    };

    onOptionsChange({
      ...options,
      keyBindings: updatedKeyBindings
    });

    setBindingKey(null);
    GameAudio.playLevelUp();
  };

  const toggleSound = () => {
    const nextVal = !options.soundEnabled;
    GameAudio.setSoundEnabled(nextVal);
    onOptionsChange({ ...options, soundEnabled: nextVal });
    GameAudio.playHit();
  };

  const toggleMusic = () => {
    const nextVal = !options.musicEnabled;
    GameAudio.setMusicEnabled(nextVal);
    onOptionsChange({ ...options, musicEnabled: nextVal });
    if (nextVal) {
      GameAudio.startMusic();
    } else {
      GameAudio.stopMusic();
    }
    GameAudio.playHit();
  };

  const toggleOnScreen = () => {
    onOptionsChange({ ...options, showOnScreenControls: !options.showOnScreenControls });
    GameAudio.playHit();
  };

  const resetControls = () => {
    const defaultBindings: KeyBindings = {
      up: 'KeyW',
      down: 'KeyS',
      left: 'KeyA',
      right: 'KeyD',
      attack: 'KeyP',
      skill: 'KeyO',
      dance: 'KeyK'
    };
    onOptionsChange({ ...options, keyBindings: defaultBindings });
    GameAudio.playLevelUp();
  };

  return (
    <div 
      className="flex flex-col items-center justify-between w-full h-full bg-black text-slate-100 p-6 md:p-8 font-sans overflow-y-auto"
      onKeyDown={bindingKey ? handleKeyDown : undefined}
      tabIndex={bindingKey ? 0 : -1}
    >
      {/* Header */}
      <div className="text-center w-full max-w-lg mb-4">
        <h2 className="text-3xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-amber-300 to-teal-400 mb-1 font-sans">
          OPTIONS & CONTROLS
        </h2>
        <p className="text-xs text-amber-300/80 tracking-wider font-mono">
          [ ปรับแต่งระบบพลังเวทมนตร์และการควบคุม ]
        </p>
      </div>

      <div className="w-full max-w-lg space-y-6 flex-1">
        {/* Audio Configuration */}
        <div className="border border-slate-800 rounded-lg p-4 bg-slate-950/70 shadow-lg shadow-cyan-950/20">
          <h3 className="text-sm font-bold text-cyan-400 tracking-wider mb-3 flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-cyan-400" />
            AUDIO & SOUND [ระบบเสียง]
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <button
              id="btn-toggle-sfx"
              onClick={toggleSound}
              className={`flex items-center justify-between px-3 py-2 border text-xs tracking-wider transition duration-200 ${
                options.soundEnabled 
                  ? 'border-emerald-500 text-emerald-400 bg-emerald-950/20' 
                  : 'border-slate-800 text-slate-500 bg-black'
              }`}
            >
              <span>SFX: {options.soundEnabled ? 'ON' : 'OFF'}</span>
              {options.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              id="btn-toggle-bgm"
              onClick={toggleMusic}
              className={`flex items-center justify-between px-3 py-2 border text-xs tracking-wider transition duration-200 ${
                options.musicEnabled 
                  ? 'border-cyan-500 text-cyan-400 bg-cyan-950/20' 
                  : 'border-slate-800 text-slate-500 bg-black'
              }`}
            >
              <span>BGM: {options.musicEnabled ? 'ON' : 'OFF'}</span>
              {options.musicEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Input Settings */}
        <div className="border border-slate-800 rounded-lg p-4 bg-slate-950/70 shadow-lg shadow-cyan-950/20">
          <h3 className="text-sm font-bold text-cyan-400 tracking-wider mb-3 flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-cyan-400" />
            CONTROL STYLE [รูปแบบการบังคับ]
          </h3>
          <div className="flex gap-3">
            <button
              id="btn-toggle-onscreen"
              onClick={toggleOnScreen}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 border text-xs tracking-wider transition duration-200 ${
                options.showOnScreenControls 
                  ? 'border-amber-400 text-amber-300 bg-amber-950/20' 
                  : 'border-slate-800 text-slate-400 hover:border-slate-600'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              ON-SCREEN PAD: {options.showOnScreenControls ? 'DISPLAYED' : 'HIDDEN'}
            </button>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-mono leading-relaxed">
            * เปิดใช้งานปุ่มกดจำลองบนหน้าจอ เหมาะสำหรับเล่นด้วยเมาส์หรือจอสัมผัส
          </p>
        </div>

        {/* Key Bindings */}
        <div className="border border-slate-800 rounded-lg p-4 bg-slate-950/70 shadow-lg shadow-cyan-950/20 relative">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-bold text-cyan-400 tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              KEY BINDINGS [ตั้งค่าปุ่มตัวละคร]
            </h3>
            <button
              id="btn-reset-keys"
              onClick={resetControls}
              className="text-[10px] font-mono border border-slate-800 hover:border-amber-400 hover:text-amber-300 px-2 py-0.5 transition duration-150 flex items-center gap-1"
            >
              <RefreshCw className="w-2.5 h-2.5 animate-spin-slow" />
              DEFAULT
            </button>
          </div>

          {bindingKey && (
            <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center rounded-lg border border-cyan-500/50 z-10 p-4">
              <div className="animate-pulse text-amber-300 text-sm font-mono tracking-widest text-center">
                PRESS ANY KEY FOR "{bindingKey.toUpperCase()}"...
              </div>
              <p className="text-[10px] text-slate-500 mt-2 text-center">
                กดปุ่มใดๆ บนคีย์บอร์ดของคุณเพื่อบันทึกปุ่มควบคุมใหม่
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            {(Object.keys(options.keyBindings) as Array<keyof KeyBindings>).map((key) => (
              <div 
                key={key} 
                className="flex items-center justify-between border border-slate-900 bg-black/50 p-2 rounded hover:border-slate-800"
              >
                <span className="text-slate-400 font-sans capitalize">{key === 'attack' ? 'Attack (ต่อย/โจมตี)' : key === 'skill' ? 'Skill Burst (ระเบิดวงแหวน)' : key === 'dance' ? 'Dance (เต้นสนุกสนาน)' : key}:</span>
                <button
                  id={`keybind-btn-${key}`}
                  onClick={() => handleKeyClick(key)}
                  className="px-2 py-1 border border-cyan-950 hover:border-cyan-500 text-cyan-400 font-bold bg-cyan-950/10 min-w-[70px] text-center rounded transition hover:scale-105"
                >
                  {options.keyBindings[key]}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Back Button */}
      <button
        id="btn-back-menu"
        onClick={onBack}
        className="mt-6 flex items-center gap-2 px-6 py-2 border border-amber-400/80 hover:border-amber-400 text-amber-400 font-bold tracking-widest text-xs transition duration-200 hover:bg-amber-950/10 hover:shadow-md hover:shadow-amber-950/20 rounded"
      >
        <ChevronLeft className="w-4 h-4" />
        BACK TO SANCTUARY [กลับสู่หน้าหลัก]
      </button>
    </div>
  );
}
