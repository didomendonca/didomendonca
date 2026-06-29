import { useState, useEffect } from 'react';
import { GameScreen, GameOptions, HighScore, PlayerStats } from './types';
import MainMenu from './components/MainMenu';
import OptionsMenu from './components/OptionsMenu';
import HowToPlay from './components/HowToPlay';
import GameCanvas from './components/GameCanvas';
import GameOverScreen from './components/GameOverScreen';
import { GameAudio } from './components/AudioEngine';
import { Sparkles, Compass } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Default keybindings and game options
const DEFAULT_OPTIONS: GameOptions = {
  soundEnabled: true,
  musicEnabled: true,
  showOnScreenControls: true, // Display on-screen touch controllers for accessibility
  keyBindings: {
    up: 'KeyW',
    down: 'KeyS',
    left: 'KeyA',
    right: 'KeyD',
    attack: 'KeyP',
    skill: 'KeyO',
    dance: 'KeyK'
  }
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<GameScreen>('MENU');
  const [options, setOptions] = useState<GameOptions>(DEFAULT_OPTIONS);
  const [highScores, setHighScores] = useState<HighScore[]>([]);
  const [lastGameStats, setLastGameStats] = useState<PlayerStats | null>(null);

  // Load configuration and highscores from localStorage on start
  useEffect(() => {
    try {
      const savedOptions = localStorage.getItem('mt_game_options');
      if (savedOptions) {
        const parsed = JSON.parse(savedOptions);
        setOptions(parsed);
        // Sync audio state to synthesize engine
        GameAudio.setSoundEnabled(parsed.soundEnabled);
        GameAudio.setMusicEnabled(parsed.musicEnabled);
      } else {
        GameAudio.setSoundEnabled(DEFAULT_OPTIONS.soundEnabled);
        GameAudio.setMusicEnabled(DEFAULT_OPTIONS.musicEnabled);
      }

      const savedScores = localStorage.getItem('mt_high_scores');
      if (savedScores) {
        setHighScores(JSON.parse(savedScores));
      }
    } catch (e) {
      console.error("Failed to load options/scores from localStorage", e);
    }
  }, []);

  // Save options to localStorage when altered
  const handleOptionsChange = (newOptions: GameOptions) => {
    setOptions(newOptions);
    try {
      localStorage.setItem('mt_game_options', JSON.stringify(newOptions));
    } catch (e) {
      console.error("Failed to persist options", e);
    }
  };

  const handleSaveScore = (name: string, score: number, level: number) => {
    const newRecord: HighScore = {
      name,
      score,
      level,
      date: new Date().toLocaleDateString()
    };
    const updated = [...highScores, newRecord]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10); // Keep top 10

    setHighScores(updated);
    try {
      localStorage.setItem('mt_high_scores', JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to persist scores", e);
    }
  };

  // Sound effects controller helper for Main Menu toggle
  const toggleSoundState = () => {
    const nextVal = !options.soundEnabled;
    GameAudio.setSoundEnabled(nextVal);
    handleOptionsChange({
      ...options,
      soundEnabled: nextVal
    });
  };

  // Start background ambient melody when user interacts with Menu screen
  useEffect(() => {
    if (currentScreen === 'MENU') {
      GameAudio.startMusic();
    } else if (currentScreen !== 'PLAYING') {
      // Keep music playing during options or instructions unless they explicitly switched off
    }
    return () => {
      // Cleanup music when leaving playing or menu if needed, but standard logic keeps it smooth
    };
  }, [currentScreen]);

  return (
    <div className="w-screen h-screen bg-[#050505] text-slate-100 flex items-center justify-center relative overflow-hidden select-none">
      
      {/* Immersive background twinkling stars effect */}
      <div className="absolute inset-0 pointer-events-none opacity-25 z-0 bg-[radial-gradient(#111827_1px,transparent_1px)] [background-size:16px_16px]" />

      {/* Floating magical background glowing particles */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-950/20 rounded-full blur-[120px] pointer-events-none z-0 animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-950/15 rounded-full blur-[120px] pointer-events-none z-0 animate-pulse" />

      {/* 
        Main Game Frame Container: 
        Occupies around 60% of the screen size on wider screens (Desktop) as requested: "สนเนฬหญ่ซัก 60%".
        Fills 100% on small viewports for perfect mobile experience.
        Styled with distinct golden/slate borders.
      */}
      <div 
        className="w-full h-full md:w-[65%] md:h-[88%] lg:w-[60%] lg:h-[85%] bg-black/95 border-0 md:border-2 border-slate-900 shadow-2xl shadow-cyan-950/30 rounded-none md:rounded-2xl overflow-hidden flex flex-col relative z-10 transition-all duration-300"
      >
        {/* Subtle upper magical runes status-bar border decoration */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-amber-400 to-teal-500 z-50 opacity-80" />

        <AnimatePresence mode="wait">
          {currentScreen === 'MENU' && (
            <motion.div 
              key="menu"
              className="w-full h-full"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              <MainMenu 
                onNavigate={setCurrentScreen}
                highScores={highScores}
                soundEnabled={options.soundEnabled}
                onToggleSound={toggleSoundState}
              />
            </motion.div>
          )}

          {currentScreen === 'OPTIONS' && (
            <motion.div 
              key="options"
              className="w-full h-full"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ duration: 0.25 }}
            >
              <OptionsMenu 
                options={options}
                onOptionsChange={handleOptionsChange}
                onBack={() => setCurrentScreen('MENU')}
              />
            </motion.div>
          )}

          {currentScreen === 'HOW_TO_PLAY' && (
            <motion.div 
              key="how_to_play"
              className="w-full h-full"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.25 }}
            >
              <HowToPlay 
                options={options}
                onBack={() => setCurrentScreen('MENU')}
              />
            </motion.div>
          )}

          {currentScreen === 'PLAYING' && (
            <motion.div 
              key="playing"
              className="w-full h-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <GameCanvas 
                options={options}
                onBackToMenu={() => {
                  GameAudio.stopMusic();
                  setCurrentScreen('MENU');
                }}
                onGameOver={(stats) => {
                  setLastGameStats(stats);
                  setCurrentScreen('GAME_OVER');
                }}
              />
            </motion.div>
          )}

          {currentScreen === 'GAME_OVER' && lastGameStats && (
            <motion.div 
              key="game_over"
              className="w-full h-full"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.3 }}
            >
              <GameOverScreen 
                stats={lastGameStats}
                onRestart={() => setCurrentScreen('PLAYING')}
                onHome={() => setCurrentScreen('MENU')}
                onSaveScore={handleSaveScore}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Decorative ambient borders on top-right & bottom-left corners for full-viewport atmosphere */}
      <div className="absolute top-6 left-6 text-[10px] font-mono text-slate-800 tracking-widest uppercase hidden lg:block">
        <div className="flex items-center gap-2">
          <Compass className="w-3.5 h-3.5 animate-spin-slow text-slate-800" />
          <span>PORTAL_ACTIVE: MANA_LEVEL_STABLE</span>
        </div>
      </div>

      <div className="absolute bottom-6 right-6 text-[10px] font-mono text-slate-800 tracking-widest uppercase hidden lg:block">
        <span>G-RUNE VERSION: 2.1.2_PROD</span>
      </div>
    </div>
  );
}
