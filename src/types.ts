export type GameScreen = 'MENU' | 'PLAYING' | 'OPTIONS' | 'HOW_TO_PLAY' | 'GAME_OVER' | 'VICTORY';

export interface KeyBindings {
  up: string;
  down: string;
  left: string;
  right: string;
  attack: string;
  skill: string;
  dance: string;
}

export interface Spell {
  id: string;
  nameTh: string;
  nameEn: string;
  manaCost: number;
  damage: number;
  color: string;
  speed: number;
  cooldown: number; // in ms
  description: string;
}

export interface GameOptions {
  soundEnabled: boolean;
  musicEnabled: boolean;
  showOnScreenControls: boolean;
  keyBindings: KeyBindings;
}

export interface HighScore {
  name: string;
  score: number;
  level: number;
  date: string;
}

export interface PlayerStats {
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  xp: number;
  maxXp: number;
  level: number;
  score: number;
  kills: number;
}
