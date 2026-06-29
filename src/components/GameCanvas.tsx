import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { Swords, Shield, Volume2, VolumeX, RotateCcw, Home, Sparkles, Activity, Heart, Award, Flame } from 'lucide-react';
import { GameOptions, PlayerStats } from '../types';
import { GameAudio } from './AudioEngine';

const ENDING_DIALOGUE = [
  {
    speaker: 'NPC',
    name: 'Sylphiette [ซิลฟี]',
    avatar: 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/npc1_pdraha.png',
    textTh: 'รูเดียส! ในที่สุดคุณก็จัดการบอสแห่งความมืดสำเร็จแล้ว! สุดยอดไปเลยค่ะ!',
    textEn: 'Rudeus! You have finally defeated the dark boss! That was absolutely incredible!'
  },
  {
    speaker: 'PLAYER',
    name: 'Rudeus [รูเดียส]',
    avatar: 'https://raw.githubusercontent.com/banyapon/banyapon.github.io/refs/heads/main/studio/images/player.png',
    textTh: 'ซิลฟี่! ผมทำได้แล้วครับ... ขอบคุณที่รอผมนะ พลังเวทของบอสตนนี้แข็งแกร่งมากจริงๆ',
    textEn: 'Sylphiette! I did it... thank you for waiting for me. This boss\'s magical energy was truly immense.'
  },
  {
    speaker: 'NPC',
    name: 'Sylphiette [ซิลฟี]',
    avatar: 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/npc1_pdraha.png',
    textTh: 'ฉันเฝ้ามองอยู่ตลอดเลยค่ะ การใช้ดาบและร่ายเวทมนตร์วายุร่วมกับวงแหวนเพลิงทองคำนั้นงดงามมาก!',
    textEn: 'I was watching you the entire time! Your spell-casting combination of wind slashes and gold fire rings was gorgeous!'
  },
  {
    speaker: 'PLAYER',
    name: 'Rudeus [รูเดียส]',
    avatar: 'https://raw.githubusercontent.com/banyapon/banyapon.github.io/refs/heads/main/studio/images/player.png',
    textTh: 'ขอบคุณนะซิลฟี่ การฝึกฝนสมาธิทำให้ผมสามารถร่ายเวทโดยไม่ต้องท่องคำพยากรณ์ได้คล่องขึ้นน่ะครับ',
    textEn: 'Thank you, Sylphiette. Concentrating and mastering silent spell casting really helped me speed up my reactions.'
  },
  {
    speaker: 'NPC',
    name: 'Sylphiette [ซิลฟี]',
    avatar: 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/npc1_pdraha.png',
    textTh: 'นั่นมันสุดยอดอัจฉริยะชัดๆ! ไม่มีใครในอาณาจักรทำแบบนั้นได้นอกจากคุณเลยนะคะ!',
    textEn: 'That is the mark of a true magic prodigy! No one in the entire kingdom can cast silent magic like you!'
  },
  {
    speaker: 'PLAYER',
    name: 'Rudeus [รูเดียส]',
    avatar: 'https://raw.githubusercontent.com/banyapon/banyapon.github.io/refs/heads/main/studio/images/player.png',
    textTh: 'ฮะๆ ไม่ขนาดนั้นหรอกครับ... ผมยังมีอะไรที่ต้องเรียนรู้อีกเยอะเลยล่ะ',
    textEn: 'Haha, don\'t praise me too much... I still have a long way to go and much more to learn.'
  },
  {
    speaker: 'NPC',
    name: 'Sylphiette [ซิลฟี]',
    avatar: 'https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/npc1_pdraha.png',
    textTh: 'มีความนอบน้อมถ่อมตนเสมอเลยนะ สมกับเป็นรูเดียสของฉันจริงๆ กลับไปฉลองที่บ้านด้วยกันเถอะนะคะ!',
    textEn: 'You are always so humble. That is exactly why you are my favorite wizard! Let\'s go home and celebrate together!'
  },
  {
    speaker: 'PLAYER',
    name: 'Rudeus [รูเดียส]',
    avatar: 'https://raw.githubusercontent.com/banyapon/banyapon.github.io/refs/heads/main/studio/images/player.png',
    textTh: 'ครับ! ไปกันเถอะครับซิลฟี่ ขอบคุณสำหรับทุกๆ อย่างนะครับ!',
    textEn: 'Yes! Let\'s go home, Sylphiette. Thank you for always believing in me!'
  }
];

interface GameCanvasProps {
  options: GameOptions;
  onBackToMenu: () => void;
  onGameOver: (stats: PlayerStats) => void;
}

export default function GameCanvas({ options, onBackToMenu, onGameOver }: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  // Core React UI States (mirrored for high-performance React render)
  const [hp, setHp] = useState(5);
  const [maxHp] = useState(5);
  const [mp, setMp] = useState(100);
  const [maxMp] = useState(100);
  const [level, setLevel] = useState(1);
  const [xp, setXp] = useState(0);
  const [score, setScore] = useState(0);
  const [kills, setKills] = useState(0);
  const [gameState, setGameState] = useState<'ALIVE' | 'DEAD' | 'ENDING' | 'FINISHED'>('ALIVE');
  const [currentPlayerState, setCurrentPlayerState] = useState<'IDLE' | 'WALK' | 'ATTACK' | 'DANCE'>('IDLE');
  const [pressedKeys, setPressedKeys] = useState<{ [key: string]: boolean }>({});

  // Boss state indicators
  const [bossActive, setBossActive] = useState(false);
  const [bossHp, setBossHp] = useState(0);
  const [bossMaxHp, setBossMaxHp] = useState(0);
  const [endingDialogueIndex, setEndingDialogueIndex] = useState<number>(-1);

  // Sound triggers in Canvas
  const [soundEnabled, setSoundEnabled] = useState(options.soundEnabled);
  const [musicEnabled, setMusicEnabled] = useState(options.musicEnabled);

  // Game loop and Three.js internal references
  const gameLoopRef = useRef<number | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  // Game entity states stored in refs for 60fps bypass lag free
  const stateRef = useRef({
    player: {
      position: new THREE.Vector3(0, 0.8, 0),
      velocity: new THREE.Vector3(0, 0, 0),
      hp: 5,
      maxHp: 5,
      mp: 100,
      maxMp: 100,
      xp: 0,
      maxXp: 100,
      level: 1,
      score: 0,
      kills: 0,
      action: 'IDLE' as 'IDLE' | 'WALK' | 'ATTACK' | 'DANCE',
      direction: new THREE.Vector3(0, 0, 1), // facing forward
      facingLeft: false,
      lastAttackTime: 0,
      lastSkillTime: 0,
      isInvulnerable: false,
      invulnerableUntil: 0,
    },
    keys: {} as { [key: string]: boolean },
    enemies: [] as Array<{
      id: string;
      mesh: THREE.Mesh;
      texture: THREE.Texture;
      hp: number;
      maxHp: number;
      speed: number;
      type: 'slime_red' | 'slime_purple' | 'mage';
      bobOffset: number;
      spawnTime: number;
      isHurt: boolean;
      hurtUntil: number;
      isAttacking?: boolean;
      attackUntil?: number;
    }>,
    boss: null as {
      mesh: THREE.Mesh;
      texture: THREE.Texture;
      hp: number;
      maxHp: number;
      speed: number;
      phase: 'IDLE_STILL' | 'DASH' | 'PRE_ATTACK_PULSE' | 'ATTACK_LAUNCH';
      phaseTimer: number;
      phaseDuration: number;
      targetPosition: THREE.Vector3;
      scalePhase: number;
      isHurt: boolean;
      hurtUntil: number;
    } | null,
    bossProjectiles: [] as Array<{
      mesh: THREE.Mesh;
      targetPos: THREE.Vector3;
      spawnPos: THREE.Vector3;
      warningRing: THREE.Mesh | null;
      progress: number;
      duration: number;
    }>,
    warpPortal: null as {
      mesh: THREE.Mesh;
      active: boolean;
    } | null,
    bossSpawned: false,
    portalActive: false,
    endingState: null as {
      npcMesh: THREE.Mesh;
      npcTexture: THREE.Texture;
      npcPosition: THREE.Vector3;
      npcSpeed: number;
      hasReachedPlayer: boolean;
      walkFrame: number;
      walkTimer: number;
    } | null,
    dyingEnemies: [] as Array<{
      mesh: THREE.Mesh;
      velocity: THREE.Vector3;
      lifetime: number;
      maxLifetime: number;
      spinSpeed: THREE.Vector3;
    }>,
    crystals: [] as Array<{
      mesh: THREE.Mesh;
      type: 'hp' | 'mp' | 'score';
      value: number;
      bobOffset: number;
    }>,
    projectiles: [] as Array<{
      mesh: THREE.Mesh;
      velocity: THREE.Vector3;
      damage: number;
      lifetime: number;
      maxLifetime: number;
      type: 'slash' | 'ring';
    }>,
    particles: [] as Array<{
      mesh: THREE.Mesh;
      velocity: THREE.Vector3;
      lifetime: number;
      maxLifetime: number;
    }>,
    spawnTimer: 0,
    nextSpawnTime: 1.5, // Random 1-3 seconds for spawning slimes
    crystalSpawnTimer: 0,
    lastTime: 0,
  });

  // Toggle internal sound
  const toggleSound = () => {
    const nextVal = !soundEnabled;
    setSoundEnabled(nextVal);
    GameAudio.setSoundEnabled(nextVal);
    GameAudio.playHit();
  };

  const toggleMusic = () => {
    const nextVal = !musicEnabled;
    setMusicEnabled(nextVal);
    GameAudio.setMusicEnabled(nextVal);
    if (nextVal) {
      GameAudio.startMusic();
    } else {
      GameAudio.stopMusic();
    }
  };

  // Setup Keyboard / Mouse dispatch triggers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const k = e.code;
      stateRef.current.keys[k] = true;
      setPressedKeys({ ...stateRef.current.keys });

      // Action mappings from options keybindings
      const binds = options.keyBindings;
      const keyStr = e.key.toLowerCase();
      const codeStr = e.code.toLowerCase();

      // Check for custom keys or default mappings
      const isAttackKey = e.key === 'p' || e.key === 'P' || e.code === 'KeyP' || codeStr === binds.attack.toLowerCase() || keyStr === binds.attack.toLowerCase();
      const isSkillKey = e.key === 'o' || e.key === 'O' || e.code === 'KeyO' || codeStr === binds.skill.toLowerCase() || keyStr === binds.skill.toLowerCase();
      const isDanceKey = e.key === 'k' || e.key === 'K' || e.code === 'KeyK' || codeStr === binds.dance.toLowerCase() || keyStr === binds.dance.toLowerCase();

      if (isAttackKey && stateRef.current.player.hp > 0) {
        triggerPunchAttack();
      } else if (isSkillKey && stateRef.current.player.hp > 0) {
        triggerSkillBurst();
      } else if (isDanceKey && stateRef.current.player.hp > 0) {
        triggerDanceStyle();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const k = e.code;
      stateRef.current.keys[k] = false;
      setPressedKeys({ ...stateRef.current.keys });
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [options]);

  // Special punch action triggers
  const triggerPunchAttack = () => {
    const now = performance.now();
    const player = stateRef.current.player;
    if (player.action === 'ATTACK' && now - player.lastAttackTime < 250) return; // limit rapid spamming slightly for clean animations

    player.action = 'ATTACK';
    player.lastAttackTime = now;
    setCurrentPlayerState('ATTACK');

    // Synthesis sound trigger
    GameAudio.playSpell('wind');

    // Spawn visual slash wave mesh in front of the player
    if (sceneRef.current) {
      const slashGeometry = new THREE.RingGeometry(0.2, 1.2, 32, 1, 0, Math.PI);
      const slashMaterial = new THREE.MeshBasicMaterial({
        color: 0x22d3ee, // cyan
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
      });
      const slashMesh = new THREE.Mesh(slashGeometry, slashMaterial);

      // Position in front of player
      const attackDistance = 1.5;
      const pPos = player.position;
      const dir = player.direction.clone().normalize();

      slashMesh.position.copy(pPos).add(dir.multiplyScalar(attackDistance));
      slashMesh.position.y = pPos.y;

      // Orient slash mesh to face away from player (or rotate to face flight path)
      slashMesh.lookAt(pPos.clone().add(player.direction));
      slashMesh.rotateY(Math.PI / 2); // align the arc shape nicely

      sceneRef.current.add(slashMesh);

      // Add to projectiles array to fly forward and damage enemies
      stateRef.current.projectiles.push({
        mesh: slashMesh,
        velocity: player.direction.clone().normalize().multiplyScalar(15), // speedy slash
        damage: 30,
        lifetime: 0,
        maxLifetime: 0.3, // 300ms lifetime
        type: 'slash',
      });
    }
  };

  // Special magic ring shockwave trigger (O Key)
  const triggerSkillBurst = () => {
    const player = stateRef.current.player;
    if (player.mp < 25) {
      // not enough mana, play buzzer sound
      GameAudio.playHit();
      return;
    }

    const now = performance.now();
    player.mp -= 25;
    setMp(player.mp);
    player.action = 'ATTACK';
    player.lastSkillTime = now;
    setCurrentPlayerState('ATTACK');

    // Epic sound
    GameAudio.playExplosion(); // epic sound

    // Spawn expanding magic ring on the ground
    if (sceneRef.current) {
      const ringGeom = new THREE.RingGeometry(0.1, 0.4, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b, // amber magic light
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending
      });
      const ringMesh = new THREE.Mesh(ringGeom, ringMat);
      ringMesh.position.copy(player.position);
      ringMesh.position.y = 0.08; // slightly off floor
      ringMesh.rotateX(-Math.PI / 2); // lay flat on ground

      sceneRef.current.add(ringMesh);

      stateRef.current.projectiles.push({
        mesh: ringMesh,
        velocity: new THREE.Vector3(0, 0, 0), // stationary, only expands!
        damage: 60,
        lifetime: 0,
        maxLifetime: 0.5, // 500ms
        type: 'ring',
      });

      // Spawn concentric spark ring particles
      for (let i = 0; i < 24; i++) {
        const angle = (i / 24) * Math.PI * 2;
        const sparkGeom = new THREE.BoxGeometry(0.15, 0.15, 0.15);
        const sparkMat = new THREE.MeshBasicMaterial({
          color: 0xfbc02d,
          transparent: true,
          opacity: 0.9
        });
        const sparkMesh = new THREE.Mesh(sparkGeom, sparkMat);
        sparkMesh.position.copy(player.position);
        sparkMesh.position.y = 0.2;

        sceneRef.current.add(sparkMesh);

        stateRef.current.particles.push({
          mesh: sparkMesh,
          velocity: new THREE.Vector3(Math.cos(angle) * 8, 0.5 + Math.random() * 2, Math.sin(angle) * 8),
          lifetime: 0,
          maxLifetime: 0.4 + Math.random() * 0.2,
        });
      }
    }
  };

  // Dance action triggers (K Key)
  const triggerDanceStyle = () => {
    const player = stateRef.current.player;
    player.action = 'DANCE';
    setCurrentPlayerState('DANCE');

    // Play happy levelUp style ding!
    GameAudio.playLevelUp();

    // Spawn floating musical note particle
    if (sceneRef.current) {
      for (let i = 0; i < 5; i++) {
        const noteGeom = new THREE.BoxGeometry(0.1, 0.2, 0.1);
        const noteMat = new THREE.MeshBasicMaterial({
          color: 0x34d399, // green note light
          transparent: true,
          opacity: 0.8
        });
        const noteMesh = new THREE.Mesh(noteGeom, noteMat);
        noteMesh.position.copy(player.position).add(new THREE.Vector3(
          (Math.random() - 0.5) * 1.2,
          1.0 + Math.random() * 0.5,
          (Math.random() - 0.5) * 1.2
        ));
        sceneRef.current.add(noteMesh);

        stateRef.current.particles.push({
          mesh: noteMesh,
          velocity: new THREE.Vector3((Math.random() - 0.5) * 1.5, 2.5 + Math.random() * 1.5, (Math.random() - 0.5) * 1.5),
          lifetime: 0,
          maxLifetime: 0.8 + Math.random() * 0.4,
        });
      }
    }

    // Dance boosts healing!
    player.hp = Math.min(player.maxHp, player.hp + 12);
    player.mp = Math.min(player.maxMp, player.mp + 20);
    setHp(player.hp);
    setMp(player.mp);
  };

  // Main Three.js Lifecycle mount
  useEffect(() => {
    if (!mountRef.current) return;

    // 1. Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020204);
    // Add realistic ambient space fog to blend edges
    scene.fog = new THREE.FogExp2(0x020204, 0.04);
    sceneRef.current = scene;

    // 2. Camera setup
    const containerWidth = mountRef.current.clientWidth || 800;
    const containerHeight = mountRef.current.clientHeight || 600;
    const camera = new THREE.PerspectiveCamera(45, containerWidth / containerHeight, 0.1, 100);
    // Camera placed slightly high, pointing down for RPG isometric vibe
    camera.position.set(0, 11, 13);
    cameraRef.current = camera;

    // 3. WebGL Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(containerWidth, containerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.id = "game-threejs-canvas";
    // Clear and append
    mountRef.current.innerHTML = '';
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfffbeb, 0.85);
    dirLight.position.set(10, 20, 15);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.bias = -0.001;
    scene.add(dirLight);

    // Decorative magical central light source
    const pointLight = new THREE.PointLight(0x06b6d4, 1.5, 18);
    pointLight.position.set(0, 3, 0);
    scene.add(pointLight);

    // 5. Ground Plane with tiled texture (As requested: Ground Plane 50)
    const textureLoader = new THREE.TextureLoader();
    const groundTextureUrl = "https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/ground_d1kjrx.png";
    const groundTexture = textureLoader.load(groundTextureUrl, (tex) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      // Tile nicely over 50x50 space
      tex.repeat.set(16, 16);
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
    });

    const groundGeo = new THREE.PlaneGeometry(50, 50);
    const groundMat = new THREE.MeshStandardMaterial({
      map: groundTexture,
      roughness: 0.8,
      metalness: 0.1,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.rotateX(-Math.PI / 2);
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    // Grid helper overlay for a nice retro arena layout
    const gridHelper = new THREE.GridHelper(50, 25, 0x1e293b, 0x0f172a);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);

    // Border boundary indicator rings to keep player within 50x50 field
    const boundaryGeo = new THREE.RingGeometry(24.5, 25.0, 64);
    const boundaryMat = new THREE.MeshBasicMaterial({
      color: 0x991b1b, // deep red border line
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.4
    });
    const boundaryRing = new THREE.Mesh(boundaryGeo, boundaryMat);
    boundaryRing.rotateX(-Math.PI / 2);
    boundaryRing.position.y = 0.02;
    scene.add(boundaryRing);

    // 6. Player Billboard Mesh & Sprite Setup
    const playerTextureUrl = "https://raw.githubusercontent.com/banyapon/banyapon.github.io/refs/heads/main/studio/images/player.png";
    const playerTexture = textureLoader.load(playerTextureUrl, (tex) => {
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      // We have a 4x4 frame grid
      tex.repeat.set(0.25, 0.25);
    });

    // We make a custom Plane mesh that mirrors its scale to face camera and tilt
    const playerGeo = new THREE.PlaneGeometry(1.6, 1.6);
    const playerMat = new THREE.MeshBasicMaterial({
      map: playerTexture,
      transparent: true,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
    });
    const playerMesh = new THREE.Mesh(playerGeo, playerMat);
    playerMesh.position.copy(stateRef.current.player.position);
    playerMesh.castShadow = true;
    scene.add(playerMesh);

    // Helper reference to modify player texture in real-time game loop
    const playerRef = {
      mesh: playerMesh,
      texture: playerTexture,
      frameIndex: 0,
      frameTimeAccumulator: 0,
    };

    // 7. Spawning initial crystals on floor
    for (let i = 0; i < 15; i++) {
      spawnCrystal(scene, (Math.random() - 0.5) * 36, (Math.random() - 0.5) * 36);
    }

    // 8. Start loop
    stateRef.current.lastTime = performance.now();
    
    // Play sound intro
    GameAudio.playLevelUp();
    if (musicEnabled) {
      GameAudio.startMusic();
    }

    // Boss & Ending Helpers
    const spawnBoss = (sc: THREE.Scene, playerPos: THREE.Vector3) => {
      const bTextureUrl = "https://res.cloudinary.com/dsucg33fv/image/upload/v1782709455/boss_e8jti1.png";
      const bTexture = textureLoader.load(bTextureUrl, (tex) => {
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        tex.repeat.set(0.25, 0.5); // 4 columns, 2 rows
      });

      const bGeo = new THREE.PlaneGeometry(3.2, 3.2);
      const bMat = new THREE.MeshBasicMaterial({
        map: bTexture,
        transparent: true,
        alphaTest: 0.45,
        side: THREE.DoubleSide,
      });

      const bMesh = new THREE.Mesh(bGeo, bMat);
      bMesh.position.set(0, 2.2, -8.0);
      bMesh.castShadow = true;
      sc.add(bMesh);

      stateRef.current.boss = {
        mesh: bMesh,
        texture: bTexture,
        hp: 12,
        maxHp: 12,
        speed: 4.5,
        phase: 'IDLE_STILL',
        phaseTimer: 0,
        phaseDuration: 1.5,
        targetPosition: new THREE.Vector3(0, 2.2, -8.0),
        scalePhase: 0,
        isHurt: false,
        hurtUntil: 0
      };

      setBossActive(true);
      setBossHp(12);
      setBossMaxHp(12);
    };

    const handleBossDefeated = (sc: THREE.Scene) => {
      const currentBoss = stateRef.current.boss;
      if (!currentBoss) return;

      GameAudio.playExplosion();

      // Fly away and spin dying
      const flyVel = new THREE.Vector3(
        (Math.random() - 0.5) * 5,
        18 + Math.random() * 5,
        10 + Math.random() * 4
      );

      stateRef.current.dyingEnemies.push({
        mesh: currentBoss.mesh,
        velocity: flyVel,
        lifetime: 0,
        maxLifetime: 1.6,
        spinSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 6,
          14 + Math.random() * 6,
          (Math.random() - 0.5) * 6
        )
      });

      stateRef.current.boss = null;
      setBossActive(false);

      // Spawn Warp Portal at center
      const portalGeo = new THREE.RingGeometry(0.1, 1.5, 32);
      const portalMat = new THREE.MeshBasicMaterial({
        color: 0x06b6d4, // Cyan glowing portal
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide
      });
      const portalMesh = new THREE.Mesh(portalGeo, portalMat);
      portalMesh.rotateX(-Math.PI / 2);
      portalMesh.position.set(0, 0.05, 0);
      sc.add(portalMesh);

      stateRef.current.warpPortal = {
        mesh: portalMesh,
        active: true
      };

      spawnImpactSparks(sc, new THREE.Vector3(0, 0.5, 0), 0x06b6d4, 40);
    };

    const triggerEndingCutscene = (sc: THREE.Scene) => {
      setGameState('ENDING');

      // Clear all normal slimes
      for (const slime of stateRef.current.enemies) {
        sc.remove(slime.mesh);
        slime.mesh.geometry.dispose();
        (slime.mesh.material as THREE.MeshBasicMaterial).dispose();
      }
      stateRef.current.enemies = [];

      // Clear all crystals/potions
      for (const crystal of stateRef.current.crystals) {
        sc.remove(crystal.mesh);
        crystal.mesh.geometry.dispose();
        (crystal.mesh.material as THREE.MeshBasicMaterial).dispose();
      }
      stateRef.current.crystals = [];

      // Clear all projectiles
      for (const proj of stateRef.current.projectiles) {
        sc.remove(proj.mesh);
        proj.mesh.geometry.dispose();
        (proj.mesh.material as THREE.MeshBasicMaterial).dispose();
      }
      stateRef.current.projectiles = [];

      // Reposition player
      stateRef.current.player.position.set(0, 0.8, 2.0);
      stateRef.current.player.velocity.set(0, 0, 0);

      // Load NPC Sylphiette
      const npcUrl = "https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/npc1_pdraha.png";
      const npcTexture = textureLoader.load(npcUrl, (tex) => {
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        tex.repeat.set(0.25, 0.5); // 4 cols, 2 rows
      });

      const npcGeo = new THREE.PlaneGeometry(1.6, 1.6);
      const npcMat = new THREE.MeshBasicMaterial({
        map: npcTexture,
        transparent: true,
        alphaTest: 0.5,
        side: THREE.DoubleSide
      });
      const npcMesh = new THREE.Mesh(npcGeo, npcMat);
      npcMesh.position.set(0, 0.8, -6.0);
      npcMesh.castShadow = true;
      sc.add(npcMesh);

      stateRef.current.endingState = {
        npcMesh: npcMesh,
        npcTexture: npcTexture,
        npcPosition: new THREE.Vector3(0, 0.8, -6.0),
        npcSpeed: 2.4,
        hasReachedPlayer: false,
        walkFrame: 0,
        walkTimer: 0
      };

      GameAudio.playLevelUp();
    };

    const animate = (time: number) => {
      gameLoopRef.current = requestAnimationFrame(animate);

      const delta = Math.min((time - stateRef.current.lastTime) / 1000, 0.1); // cap delta to avoid massive teleporting jumps
      stateRef.current.lastTime = time;

      const keys = stateRef.current.keys;
      const player = stateRef.current.player;

      if (player.hp <= 0) {
        // Player is dead, run game over routine
        setGameState('DEAD');
        cancelAnimationFrame(gameLoopRef.current);
        onGameOver({
          hp: 0,
          maxHp: player.maxHp,
          mp: player.mp,
          maxMp: player.maxMp,
          xp: player.xp,
          maxXp: player.maxXp,
          level: player.level,
          score: player.score,
          kills: player.kills,
        });
        return;
      }

      // ------------------------------------------
      // PLAYER MOVEMENT & PHYSICS
      // ------------------------------------------
      const moveDir = new THREE.Vector3(0, 0, 0);

      const binds = options.keyBindings;
      // Handle standard directional binds
      if (keys['KeyW'] || keys['ArrowUp']) moveDir.z -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) moveDir.z += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) moveDir.x -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) moveDir.x += 1;

      // Handle diagonal normalization so we don't sprint diagonally
      if (moveDir.lengthSq() > 0) {
        moveDir.normalize();
        player.direction.copy(moveDir); // remember last moving direction

        // Update action state
        if (player.action !== 'ATTACK' && player.action !== 'DANCE') {
          player.action = 'WALK';
          setCurrentPlayerState('WALK');
        }

        // Apply movement velocity
        const speed = player.action === 'DANCE' ? 1.5 : 6.8; // move slower when dancing
        player.velocity.copy(moveDir).multiplyScalar(speed);

        // Update facing side based on X direction
        if (moveDir.x !== 0) {
          player.facingLeft = moveDir.x < 0;
        }

        // Play footstep audio pacing
        if (player.action === 'WALK' && Math.floor(time / 200) % 2 === 0) {
          // Play a very subtle synthesized step sound
          if (soundEnabled && Math.random() < 0.15) {
            GameAudio.playHit(); // light pop
          }
        }
      } else {
        // No keys pressed, decelerate player
        player.velocity.set(0, 0, 0);
        if (player.action !== 'ATTACK' && player.action !== 'DANCE') {
          player.action = 'IDLE';
          setCurrentPlayerState('IDLE');
        }
      }

      // Check action recovery times to return to Idle automatically
      const nowTime = performance.now();
      if (player.action === 'ATTACK' && nowTime - player.lastAttackTime > 250) {
        player.action = 'IDLE';
        setCurrentPlayerState('IDLE');
      }

      // Apply velocity position
      player.position.addScaledVector(player.velocity, delta);

      // Enforce 50x50 circular boundaries
      const distFromCenter = Math.sqrt(player.position.x * player.position.x + player.position.z * player.position.z);
      if (distFromCenter > 24.2) {
        player.position.normalize().multiplyScalar(24.2); // push back inside
      }

      // Keep player position anchored smoothly on Y = 0.8
      player.position.y = 0.8;
      playerMesh.position.copy(player.position);

      // Make player billboard face the camera
      playerMesh.quaternion.copy(camera.quaternion);

      // Mirror the texture horizontally based on facing direction!
      if (player.facingLeft) {
        playerTexture.repeat.set(-0.25, 0.25);
      } else {
        playerTexture.repeat.set(0.25, 0.25);
      }

      // ------------------------------------------
      // SPRITE ROW ANIMATION SELECTION (MATHEMATICALLY CALCULATED FOR CHOPPED CELL MAP)
      // ------------------------------------------
      // Row 0 is Idle, Row 1 is Walk, Row 2 is Attack, Row 3 is Dance
      let row = 0;
      let animSpeed = 120; // 120ms per frame

      if (player.action === 'WALK') {
        row = 1;
        animSpeed = 100;
      } else if (player.action === 'ATTACK') {
        row = 2;
        animSpeed = 50; // faster animation speed as requested!
      } else if (player.action === 'DANCE') {
        row = 3;
        animSpeed = 150;
      }

      // Animate columns (0 to 3 frames per row)
      playerRef.frameTimeAccumulator += delta * 1000;
      if (playerRef.frameTimeAccumulator >= animSpeed) {
        playerRef.frameIndex = (playerRef.frameIndex + 1) % 4;
        playerRef.frameTimeAccumulator = 0;
      }

      // Map texture offsets
      // offset.x = column (0-3) * 0.25
      // offset.y = (3 - row) * 0.25
      playerTexture.offset.x = playerRef.frameIndex * 0.25;
      playerTexture.offset.y = (3 - row) * 0.25;

      // ------------------------------------------
      // ENEMY LOGIC (WAVE SPAWNING & SINE WAVING BOUNCE)
      // ------------------------------------------
      stateRef.current.spawnTimer += delta;
      if (stateRef.current.spawnTimer >= stateRef.current.nextSpawnTime) {
        stateRef.current.spawnTimer = 0;
        stateRef.current.nextSpawnTime = 1.0 + Math.random() * 2.0; // Random 1-3 seconds!
        spawnSlime(scene, player.position);
      }

      // Boss Spawn trigger: 10 kills or more!
      if (player.kills >= 10 && !stateRef.current.bossSpawned) {
        stateRef.current.bossSpawned = true;
        spawnBoss(scene, player.position);
      }

      const activeEnemies = stateRef.current.enemies;
      for (let i = activeEnemies.length - 1; i >= 0; i--) {
        const slime = activeEnemies[i];

        // Move slime towards player position
        const toPlayer = player.position.clone().sub(slime.mesh.position);
        toPlayer.y = 0; // maintain height
        const dist = toPlayer.length();

        // Slow them down slightly if hurt/knocked back
        const actualSpeed = slime.isHurt ? -4.0 : slime.speed;

        if (dist > 0.4) {
          toPlayer.normalize();
          slime.mesh.position.addScaledVector(toPlayer, actualSpeed * delta);
        }

        // Bob up and down on the floor
        slime.mesh.position.y = 0.7;

        // Billboarding for enemy
        slime.mesh.quaternion.copy(camera.quaternion);

        // Flip horizontally based on direction: หันขวาเป็นค่าหลัก, flip when moving left
        const baseScale = slime.type === 'slime_purple' ? 1.8 : 1.4;
        slime.mesh.scale.y = baseScale;
        slime.mesh.scale.z = baseScale;
        if (toPlayer.x < 0) {
          slime.mesh.scale.x = -baseScale; // Flip to face left
        } else {
          slime.mesh.scale.x = baseScale;  // Normal to face right
        }

        // Animate enemy sprite frames: แถวแรกยืน (row 0), แถวที่สองเดิน (row 1)
        const isWalking = dist > 1.1;
        const enemyRow = isWalking ? 1 : 0; // Row 1 = walk, Row 0 = stand
        const enemyCol = Math.floor((time / 150) + slime.bobOffset) % 4;

        slime.texture.offset.x = enemyCol * 0.25;
        slime.texture.offset.y = (1 - enemyRow) * 0.5; // Since offset.y is 0.5 for top row, 0.0 for bottom row

        // Handle visual flash color: เวลาโจมตีให้กระพริบสีแดง, default/boss tints, hurt flash
        if (slime.isAttacking && slime.attackUntil && time < slime.attackUntil) {
          // Flashing red
          const flashRed = Math.floor(time / 80) % 2 === 0;
          if (flashRed) {
            (slime.mesh.material as THREE.MeshBasicMaterial).color.setHex(0xef4444); // Bright red
          } else {
            (slime.mesh.material as THREE.MeshBasicMaterial).color.setHex(slime.type === 'slime_purple' ? 0xa855f7 : 0xffffff);
          }
        } else if (slime.isHurt && time > slime.hurtUntil) {
          slime.isHurt = false;
          // reset color
          (slime.mesh.material as THREE.MeshBasicMaterial).color.setHex(slime.type === 'slime_purple' ? 0xa855f7 : 0xffffff);
        } else if (!slime.isHurt && (!slime.isAttacking || (slime.attackUntil && time >= slime.attackUntil))) {
          // Normal base color
          (slime.mesh.material as THREE.MeshBasicMaterial).color.setHex(slime.type === 'slime_purple' ? 0xa855f7 : 0xffffff);
        }

        // Player - Slime collision damage
        if (dist < 1.0 && !player.isInvulnerable) {
          // Player hit! Lose exactly 1 HP out of 5
          player.hp = Math.max(0, player.hp - 1);
          setHp(player.hp);
          GameAudio.playPlayerHit(); // player hurt sound

          // Set enemy attack trigger and flash red
          slime.isAttacking = true;
          slime.attackUntil = time + 500; // Attack flash duration

          // Set invulnerable state
          player.isInvulnerable = true;
          player.invulnerableUntil = time + 1000; // 1 second invulnerability

          // Bounce player back
          const knockback = toPlayer.clone().negate().multiplyScalar(2.0);
          player.position.add(knockback);

          // Spawn hurt splash particles
          spawnImpactSparks(scene, player.position, 0xef4444, 8);
        }

        // Clean dead slimes (Convert to flying-away / rapid flashing dying enemy)
        if (slime.hp <= 0) {
          const pushDir = slime.mesh.position.clone().sub(player.position).normalize();
          if (pushDir.lengthSq() === 0) pushDir.set(1, 0, 0);

          // Fly away out of screen!
          const flyVelocity = new THREE.Vector3(
            pushDir.x * 12 + (Math.random() - 0.5) * 4,
            16 + Math.random() * 6,
            pushDir.z * 12 + (Math.random() - 0.5) * 4
          );

          stateRef.current.dyingEnemies.push({
            mesh: slime.mesh,
            velocity: flyVelocity,
            lifetime: 0,
            maxLifetime: 0.9,
            spinSpeed: new THREE.Vector3(
              (Math.random() - 0.5) * 8,
              15 + Math.random() * 10, // spin wildly
              (Math.random() - 0.5) * 8
            )
          });

          player.score += slime.type === 'slime_purple' ? 30 : 15;
          player.xp += slime.type === 'slime_purple' ? 25 : 12;
          player.kills += 1;

          setScore(player.score);
          setXp(player.xp);
          setKills(player.kills);

          // Play squish synth sound
          GameAudio.playLevelUp();

          // Spawn potion using item.png at enemy death spot
          spawnCrystal(scene, slime.mesh.position.x, slime.mesh.position.z);
          spawnImpactSparks(scene, slime.mesh.position, 0xa855f7, 12);

          // Check level up
          if (player.xp >= player.maxXp) {
            player.level += 1;
            player.xp = 0;

            setLevel(player.level);
            setHp(player.hp);
            setXp(0);

            // LevelUp melody chime!
            GameAudio.playLevelUp();
            spawnImpactSparks(scene, player.position, 0xfacc15, 30);
          }

          activeEnemies.splice(i, 1);
        }
      }

      // Reset player invulnerability state flash
      if (player.isInvulnerable) {
        if (time > player.invulnerableUntil) {
          player.isInvulnerable = false;
          playerMesh.visible = true;
        } else {
          // Toggle blinking visibility
          playerMesh.visible = Math.floor(time / 80) % 2 === 0;
        }
      }

      // ------------------------------------------
      // BOSS LOGIC & PROJECTILES & PORTAL UPDATES
      // ------------------------------------------
      const boss = stateRef.current.boss;
      if (boss && gameState === 'ALIVE') {
        boss.phaseTimer += delta;

        // Face the camera (Billboard)
        boss.mesh.quaternion.copy(camera.quaternion);

        // Smooth movement towards targetPosition
        const moveVec = boss.targetPosition.clone().sub(boss.mesh.position);
        if (moveVec.lengthSq() > 0.01) {
          const moveDist = boss.speed * delta;
          if (moveVec.length() <= moveDist) {
            boss.mesh.position.copy(boss.targetPosition);
          } else {
            boss.mesh.position.addScaledVector(moveVec.normalize(), moveDist);
          }
        }

        // Handle visual tint/flash for hurt
        if (boss.isHurt && time > boss.hurtUntil) {
          boss.isHurt = false;
          (boss.mesh.material as THREE.MeshBasicMaterial).color.setHex(0xffffff);
        }

        // Frame animations (Row 0 = standing/hover, Row 1 = charging/shooting)
        const bossCol = Math.floor((time / 150)) % 4;
        let bossRow = 0; // standing hover

        if (boss.phase === 'IDLE_STILL') {
          bossRow = 0;
          // Hover up and down smoothly
          boss.mesh.position.y = 2.0 + Math.sin(time / 250) * 0.4;
          boss.targetPosition.y = boss.mesh.position.y;
          boss.mesh.scale.set(1, 1, 1);

          if (boss.phaseTimer >= boss.phaseDuration) {
            // Dash to new spot
            boss.phase = 'DASH';
            boss.phaseTimer = 0;
            boss.phaseDuration = 1.0 + Math.random() * 0.5;

            const angle = Math.random() * Math.PI * 2;
            const distFromCenter = 4.0 + Math.random() * 8.0;
            const targetX = Math.cos(angle) * distFromCenter;
            const targetZ = Math.sin(angle) * distFromCenter;
            boss.targetPosition.set(targetX, 2.5, targetZ);
            boss.speed = 8.5;
          }
        } else if (boss.phase === 'DASH') {
          bossRow = 1; // charge
          boss.mesh.scale.set(1.1, 0.9, 1);

          if (boss.phaseTimer >= boss.phaseDuration || boss.mesh.position.distanceTo(boss.targetPosition) < 0.2) {
            boss.phase = 'PRE_ATTACK_PULSE';
            boss.phaseTimer = 0;
            boss.phaseDuration = 1.6;
            boss.targetPosition.copy(boss.mesh.position);
          }
        } else if (boss.phase === 'PRE_ATTACK_PULSE') {
          bossRow = 1;
          // rapid scale pulse warning!
          const pulseFactor = 1.0 + Math.sin(time / 60) * 0.45;
          boss.mesh.scale.set(pulseFactor, pulseFactor, 1);

          // Orange warning flash
          if (Math.floor(time / 80) % 2 === 0) {
            (boss.mesh.material as THREE.MeshBasicMaterial).color.setHex(0xf97316);
          } else {
            (boss.mesh.material as THREE.MeshBasicMaterial).color.setHex(0xffffff);
          }

          if (boss.phaseTimer >= boss.phaseDuration) {
            boss.phase = 'ATTACK_LAUNCH';
            boss.phaseTimer = 0;
            boss.phaseDuration = 0.5;
            boss.mesh.scale.set(1, 1, 1);
            (boss.mesh.material as THREE.MeshBasicMaterial).color.setHex(0xffffff);

            // Launch 4 fireballs near player
            const playerPos = player.position;
            const numFireballs = 4;
            for (let f = 0; f < numFireballs; f++) {
              const offsetDist = Math.random() * 5.0;
              const offsetAngle = Math.random() * Math.PI * 2;
              const targetX = playerPos.x + Math.cos(offsetAngle) * offsetDist;
              const targetZ = playerPos.z + Math.sin(offsetAngle) * offsetDist;
              const targetPos = new THREE.Vector3(targetX, 0.05, targetZ);

              if (targetPos.length() > 23.5) {
                targetPos.setLength(22.0);
              }

              // Ground warning ring
              const ringGeo = new THREE.RingGeometry(0.01, 1.2, 32);
              const ringMat = new THREE.MeshBasicMaterial({
                color: 0xef4444,
                transparent: true,
                opacity: 0.15,
                side: THREE.DoubleSide
              });
              const ringMesh = new THREE.Mesh(ringGeo, ringMat);
              ringMesh.rotateX(-Math.PI / 2);
              ringMesh.position.copy(targetPos);
              scene.add(ringMesh);

              // Sphere projectile
              const ballGeo = new THREE.SphereGeometry(0.4, 16, 16);
              const ballMat = new THREE.MeshBasicMaterial({
                color: 0xf97316,
                transparent: true,
                opacity: 0.95
              });
              const ballMesh = new THREE.Mesh(ballGeo, ballMat);
              ballMesh.position.copy(boss.mesh.position);
              scene.add(ballMesh);

              stateRef.current.bossProjectiles.push({
                mesh: ballMesh,
                targetPos: targetPos,
                spawnPos: boss.mesh.position.clone(),
                warningRing: ringMesh,
                progress: 0.0,
                duration: 1.8 + Math.random() * 0.4
              });
            }

            GameAudio.playExplosion();
          }
        } else if (boss.phase === 'ATTACK_LAUNCH') {
          bossRow = 1;
          if (boss.phaseTimer >= boss.phaseDuration) {
            boss.phase = 'IDLE_STILL';
            boss.phaseTimer = 0;
            boss.phaseDuration = 1.5 + Math.random() * 1.5;
            boss.speed = 4.0;
          }
        }

        boss.texture.offset.x = bossCol * 0.25;
        boss.texture.offset.y = (1 - bossRow) * 0.5;
      }

      // Update falling fireballs
      const bossProjs = stateRef.current.bossProjectiles;
      for (let i = bossProjs.length - 1; i >= 0; i--) {
        const bProj = bossProjs[i];
        bProj.progress += delta / bProj.duration;

        if (bProj.progress >= 1.0) {
          // Lands
          if (bProj.warningRing) {
            scene.remove(bProj.warningRing);
            bProj.warningRing.geometry.dispose();
            (bProj.warningRing.material as THREE.MeshBasicMaterial).dispose();
          }

          scene.remove(bProj.mesh);
          bProj.mesh.geometry.dispose();
          (bProj.mesh.material as THREE.MeshBasicMaterial).dispose();

          spawnImpactSparks(scene, bProj.targetPos, 0xef4444, 15);
          GameAudio.playHit();

          const distToPlayer = player.position.distanceTo(bProj.targetPos);
          if (distToPlayer < 1.4 && !player.isInvulnerable && gameState === 'ALIVE') {
            player.hp = Math.max(0, player.hp - 1);
            setHp(player.hp);
            GameAudio.playPlayerHit();

            player.isInvulnerable = true;
            player.invulnerableUntil = time + 1000;

            spawnImpactSparks(scene, player.position, 0xef4444, 12);
          }

          bossProjs.splice(i, 1);
          continue;
        }

        if (bProj.warningRing) {
          bProj.warningRing.rotateZ(delta * 2.0);
          const flashOn = Math.floor(time / (120 - bProj.progress * 80)) % 2 === 0;
          (bProj.warningRing.material as THREE.MeshBasicMaterial).opacity = flashOn ? 0.35 : 0.1;
        }

        // Parabolar arc
        const currentX = THREE.MathUtils.lerp(bProj.spawnPos.x, bProj.targetPos.x, bProj.progress);
        const currentZ = THREE.MathUtils.lerp(bProj.spawnPos.z, bProj.targetPos.z, bProj.progress);
        const peakHeight = 8.0;
        const currentY = THREE.MathUtils.lerp(bProj.spawnPos.y, bProj.targetPos.y, bProj.progress) + Math.sin(Math.PI * bProj.progress) * peakHeight;

        bProj.mesh.position.set(currentX, currentY, currentZ);

        if (Math.random() < 0.35) {
          spawnImpactSparks(scene, bProj.mesh.position, 0xf97316, 1);
        }
      }

      // Update Portal
      const portal = stateRef.current.warpPortal;
      if (portal && portal.active && gameState === 'ALIVE') {
        portal.mesh.rotateZ(delta * 3.5);

        if (Math.random() < 0.15) {
          spawnImpactSparks(scene, portal.mesh.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2, 0.1, (Math.random() - 0.5) * 2)), 0x06b6d4, 1);
        }

        const dist = player.position.distanceTo(portal.mesh.position);
        if (dist < 1.2) {
          triggerEndingCutscene(scene);
        }
      }

      // Ending sequence cinematic
      if (gameState === 'ENDING') {
        const ending = stateRef.current.endingState;
        if (ending) {
          player.position.set(0, 0.8, 2.0);
          player.velocity.set(0, 0, 0);

          camera.position.set(3.5, 2.8, 5.0);
          camera.lookAt(new THREE.Vector3(0, 1.0, -1.0));

          ending.npcMesh.quaternion.copy(camera.quaternion);

          if (!ending.hasReachedPlayer) {
            const npcToPlayer = new THREE.Vector3(0, 0.8, 0.5).sub(ending.npcMesh.position);
            const distZ = npcToPlayer.length();

            if (distZ > 1.4) {
              ending.npcMesh.position.z += ending.npcSpeed * delta;

              ending.walkTimer += delta;
              if (ending.walkTimer >= 0.15) {
                ending.walkTimer = 0;
                ending.walkFrame = (ending.walkFrame + 1) % 4;
              }
              ending.npcTexture.offset.x = ending.walkFrame * 0.25;
              ending.npcTexture.offset.y = 0.0; // walking row
            } else {
              ending.hasReachedPlayer = true;
              ending.npcTexture.offset.x = 0;
              ending.npcTexture.offset.y = 0.5; // stand row
              setEndingDialogueIndex(0);
            }
          } else {
            ending.npcTexture.offset.x = 0;
            ending.npcTexture.offset.y = 0.5;
          }
        }
      }

      // ------------------------------------------
      // POTIONS GATHERING & MAGNETIZE PICKUP SYSTEM
      // ------------------------------------------
      const activeCrystals = stateRef.current.crystals;
      for (let i = activeCrystals.length - 1; i >= 0; i--) {
        const crystal = activeCrystals[i];
        
        // Always face camera (billboard)
        crystal.mesh.quaternion.copy(camera.quaternion);

        // Beautiful hover bobbing
        crystal.mesh.position.y = 0.5 + Math.sin((time / 200) + crystal.bobOffset) * 0.15;

        const distToPlayer = player.position.distanceTo(crystal.mesh.position);

        // Magnetic vacuum pull within 4.5 units radius
        if (distToPlayer < 4.5) {
          const pullDir = player.position.clone().sub(crystal.mesh.position).normalize();
          crystal.mesh.position.addScaledVector(pullDir, 9.0 * delta);
        }

        // Collision collection
        if (distToPlayer < 0.9) {
          scene.remove(crystal.mesh);
          crystal.mesh.geometry.dispose();
          (crystal.mesh.material as THREE.MeshBasicMaterial).dispose();

          if (crystal.type === 'hp') {
            player.hp = Math.min(player.maxHp, player.hp + 1); // restore 1 Hit Point / Life
            setHp(player.hp);
          } else {
            player.mp = Math.min(player.maxMp, player.mp + 25);
            setMp(player.mp);
          }

          // synthesis item gather sound!
          if (soundEnabled) {
            GameAudio.playLevelUp(); // pick sound
          }

          // Sparkle collection particles
          spawnImpactSparks(scene, crystal.mesh.position, 0xfacc15, 6);

          activeCrystals.splice(i, 1);
        }
      }

      // ------------------------------------------
      // PROJECTILES & EXPLODING MAGIC SHOCKWAVES
      // ------------------------------------------
      const activeProjs = stateRef.current.projectiles;
      for (let i = activeProjs.length - 1; i >= 0; i--) {
        const proj = activeProjs[i];
        proj.lifetime += delta;

        if (proj.lifetime >= proj.maxLifetime) {
          scene.remove(proj.mesh);
          proj.mesh.geometry.dispose();
          (proj.mesh.material as THREE.MeshBasicMaterial).dispose();
          activeProjs.splice(i, 1);
          continue;
        }

        if (proj.type === 'slash') {
          // Standard linear wave travel
          proj.mesh.position.addScaledVector(proj.velocity, delta);

          // Hit detection on Boss!
          const boss = stateRef.current.boss;
          if (boss && !boss.isHurt) {
            const bDist = proj.mesh.position.distanceTo(boss.mesh.position);
            if (bDist < 1.8) {
              boss.hp -= 1;
              setBossHp(boss.hp);
              boss.isHurt = true;
              boss.hurtUntil = time + 250;
              (boss.mesh.material as THREE.MeshBasicMaterial).color.setHex(0xffffff); // flash white

              const kVec = proj.velocity.clone().normalize().multiplyScalar(0.8);
              boss.mesh.position.add(kVec);

              spawnImpactSparks(scene, boss.mesh.position, 0xef4444, 18);
              GameAudio.playHit();

              if (boss.hp <= 0) {
                handleBossDefeated(scene);
              }
            }
          }

          // Hit detection on enemies (exactly 2 hits required)
          for (const slime of activeEnemies) {
            const dist = proj.mesh.position.distanceTo(slime.mesh.position);
            if (dist < 1.5 && !slime.isHurt) {
              slime.hp -= 1; // Subtract exactly 1 HP out of 2 max
              slime.isHurt = true;
              slime.hurtUntil = time + 250; // Brief flashing state
              (slime.mesh.material as THREE.MeshBasicMaterial).color.setHex(0xffffff); // Flash white on hit

              // First Hit: knockback backward along player attack direction
              const kVec = proj.velocity.clone().normalize().multiplyScalar(4.5);
              slime.mesh.position.add(kVec);

              spawnImpactSparks(scene, slime.mesh.position, 0x22d3ee, 10);
            }
          }
        } else if (proj.type === 'ring') {
          // Stationary shockwave ring expands
          const progress = proj.lifetime / proj.maxLifetime;
          const currentRadius = progress * 6.5; // reaches 6.5 scale

          proj.mesh.scale.set(currentRadius, currentRadius, 1);
          // Fade opacity out towards end of life
          (proj.mesh.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1.0 - progress);

          // Radial Hit detection on Boss!
          const boss = stateRef.current.boss;
          if (boss && !boss.isHurt) {
            const radialDist = player.position.distanceTo(boss.mesh.position);
            if (radialDist < currentRadius + 0.5 && radialDist > currentRadius - 1.2) {
              boss.hp -= 1;
              setBossHp(boss.hp);
              boss.isHurt = true;
              boss.hurtUntil = time + 250;
              (boss.mesh.material as THREE.MeshBasicMaterial).color.setHex(0xffffff); // flash white

              const push = boss.mesh.position.clone().sub(player.position).normalize().multiplyScalar(1.0);
              boss.mesh.position.add(push);

              spawnImpactSparks(scene, boss.mesh.position, 0xf59e0b, 20);
              GameAudio.playHit();

              if (boss.hp <= 0) {
                handleBossDefeated(scene);
              }
            }
          }

          // Radial hit checks
          for (const slime of activeEnemies) {
            const radialDist = player.position.distanceTo(slime.mesh.position);
            // Hit slimes that fall inside the expanding ring radius
            if (radialDist < currentRadius + 0.3 && radialDist > currentRadius - 1.2 && !slime.isHurt) {
              slime.hp -= 1; // Subtract exactly 1 HP out of 2 max
              slime.isHurt = true;
              slime.hurtUntil = time + 250;
              (slime.mesh.material as THREE.MeshBasicMaterial).color.setHex(0xffffff); // Flash white

              // First Hit: massive radial knockback vector
              const push = slime.mesh.position.clone().sub(player.position).normalize().multiplyScalar(5.0);
              slime.mesh.position.add(push);

              spawnImpactSparks(scene, slime.mesh.position, 0xf59e0b, 12);
            }
          }
        }
      }

      // ------------------------------------------
      // DYING ENEMIES FLY AWAY & FLASH WHITE LOGIC
      // ------------------------------------------
      const dyingEnemies = stateRef.current.dyingEnemies;
      for (let i = dyingEnemies.length - 1; i >= 0; i--) {
        const dying = dyingEnemies[i];
        dying.lifetime += delta;

        if (dying.lifetime >= dying.maxLifetime) {
          scene.remove(dying.mesh);
          dying.mesh.geometry.dispose();
          (dying.mesh.material as THREE.MeshBasicMaterial).dispose();
          dyingEnemies.splice(i, 1);
          continue;
        }

        // Apply fly-away physics (parabolic high velocity)
        dying.mesh.position.addScaledVector(dying.velocity, delta);
        dying.velocity.y -= 12.0 * delta; // pull down with gravity

        // Spin wildly as they fly away
        dying.mesh.rotateX(dying.spinSpeed.x * delta);
        dying.mesh.rotateY(dying.spinSpeed.y * delta);
        dying.mesh.rotateZ(dying.spinSpeed.z * delta);

        // Shrink scale to 0 as they disappear
        const progress = dying.lifetime / dying.maxLifetime;
        dying.mesh.scale.setScalar((1.0 - progress) * 1.4);

        // Rapid white flashing blinking effect
        const flashOn = Math.floor(time / 45) % 2 === 0;
        if (flashOn) {
          (dying.mesh.material as THREE.MeshBasicMaterial).color.setHex(0xffffff);
          (dying.mesh.material as THREE.MeshBasicMaterial).opacity = 0.9;
        } else {
          (dying.mesh.material as THREE.MeshBasicMaterial).color.setHex(0x333333);
          (dying.mesh.material as THREE.MeshBasicMaterial).opacity = 0.3;
        }
      }

      // ------------------------------------------
      // DYNAMIC 3D PARTICLES MOVEMENT
      // ------------------------------------------
      const activeParts = stateRef.current.particles;
      for (let i = activeParts.length - 1; i >= 0; i--) {
        const p = activeParts[i];
        p.lifetime += delta;

        if (p.lifetime >= p.maxLifetime) {
          scene.remove(p.mesh);
          p.mesh.geometry.dispose();
          (p.mesh.material as THREE.MeshBasicMaterial).dispose();
          activeParts.splice(i, 1);
          continue;
        }

        // Apply physics to particles
        p.mesh.position.addScaledVector(p.velocity, delta);
        p.velocity.y -= 9.8 * delta; // pull down with gravity

        // Shrink particle over time
        const shrink = 1.0 - (p.lifetime / p.maxLifetime);
        p.mesh.scale.set(shrink, shrink, shrink);
      }

      // ------------------------------------------
      // CAMERA SMOOTH FOLLOW (RPG ANGLE LERP)
      // ------------------------------------------
      const targetCamX = player.position.x;
      const targetCamY = player.position.y + 10;
      const targetCamZ = player.position.z + 12;

      camera.position.x += (targetCamX - camera.position.x) * 0.1;
      camera.position.y += (targetCamY - camera.position.y) * 0.1;
      camera.position.z += (targetCamZ - camera.position.z) * 0.1;
      camera.lookAt(player.position.x, player.position.y - 0.5, player.position.z);

      // Render the frame!
      renderer.render(scene, camera);
    };

    gameLoopRef.current = requestAnimationFrame(animate);

    // Resize observer to scale WebGL properly
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (rendererRef.current && cameraRef.current) {
          rendererRef.current.setSize(w, h);
          cameraRef.current.aspect = w / h;
          cameraRef.current.updateProjectionMatrix();
        }
      }
    });

    if (mountRef.current) {
      resizeObserver.observe(mountRef.current);
    }

    // Cleanup on unmount
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
      resizeObserver.disconnect();
      GameAudio.stopMusic();

      // Clear ThreeJS scene
      scene.clear();
      renderer.dispose();
    };
  }, []);

  // Spawn slime function
  const spawnSlime = (scene: THREE.Scene, playerPos: THREE.Vector3) => {
    // Spawn at random angle at 16-20 units distance to feel immersive
    const angle = Math.random() * Math.PI * 2;
    const distance = 16 + Math.random() * 4;
    const spawnX = playerPos.x + Math.cos(angle) * distance;
    const spawnZ = playerPos.z + Math.sin(angle) * distance;

    // Check if within arena boundary
    if (Math.sqrt(spawnX * spawnX + spawnZ * spawnZ) > 23.5) return;

    // Load Enemy texture from enemy.png
    const isPurpleBoss = Math.random() < 0.20;
    const slimeColor = isPurpleBoss ? 'slime_purple' : 'slime_red';

    const textureLoader = new THREE.TextureLoader();
    const enemyUrl = "https://raw.githubusercontent.com/banyapon/banyapon.github.io/refs/heads/main/studio/images/enemy.png";
    const texture = textureLoader.load(enemyUrl, (tex) => {
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.repeat.set(0.25, 0.5); // 4 columns, 2 rows
    });

    const baseScale = isPurpleBoss ? 1.8 : 1.4;
    const slimeGeo = new THREE.PlaneGeometry(baseScale, baseScale);
    const slimeMat = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      color: isPurpleBoss ? 0xa855f7 : 0xffffff // boss is purple tinted, standard is white (original colors)
    });

    const slimeMesh = new THREE.Mesh(slimeGeo, slimeMat);
    slimeMesh.position.set(spawnX, 0.7, spawnZ);
    slimeMesh.castShadow = true;

    scene.add(slimeMesh);

    stateRef.current.enemies.push({
      id: Math.random().toString(),
      mesh: slimeMesh,
      texture: texture,
      hp: 2, // Every enemy has 2 hit points
      maxHp: 2,
      speed: isPurpleBoss ? 2.5 : 3.5,
      type: slimeColor,
      bobOffset: Math.random() * Math.PI * 2,
      spawnTime: performance.now(),
      isHurt: false,
      hurtUntil: 0,
      isAttacking: false,
      attackUntil: 0
    });
  };

  // Spawn glowing crystals (now potion bottles using item.png)
  const spawnCrystal = (scene: THREE.Scene, x: number, z: number) => {
    const textureLoader = new THREE.TextureLoader();
    const potionUrl = "https://raw.githubusercontent.com/banyapon/banyapon.github.io/refs/heads/main/studio/images/potion.png";
    const texture = textureLoader.load(potionUrl, (tex) => {
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
    });

    const geo = new THREE.PlaneGeometry(0.8, 0.8);
    const mat = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      alphaTest: 0.4,
      side: THREE.DoubleSide
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, 0.5, z);
    scene.add(mesh);

    stateRef.current.crystals.push({
      mesh: mesh,
      type: Math.random() < 0.4 ? 'hp' : 'mp', // heals HP (hit count) or replenishes MP
      value: 1,
      bobOffset: Math.random() * Math.PI * 2
    });
  };

  // Spawn impact fire sparks
  const spawnImpactSparks = (scene: THREE.Scene, pos: THREE.Vector3, colorHex: number, count: number) => {
    for (let i = 0; i < count; i++) {
      const sparkGeo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
      const sparkMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.9
      });
      const sparkMesh = new THREE.Mesh(sparkGeo, sparkMat);
      sparkMesh.position.copy(pos).add(new THREE.Vector3(
        (Math.random() - 0.5) * 0.5,
        (Math.random() - 0.5) * 0.5,
        (Math.random() - 0.5) * 0.5
      ));

      scene.add(sparkMesh);

      // Random speed burst
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 4;
      stateRef.current.particles.push({
        mesh: sparkMesh,
        velocity: new THREE.Vector3(
          Math.cos(angle) * speed,
          3 + Math.random() * 4,
          Math.sin(angle) * speed
        ),
        lifetime: 0,
        maxLifetime: 0.3 + Math.random() * 0.2
      });
    }
  };

  const handleResetGame = () => {
    // Reload window or reset stateRef cleanly
    const player = stateRef.current.player;
    player.hp = player.maxHp;
    player.mp = player.maxMp;
    player.xp = 0;
    player.score = 0;
    player.kills = 0;
    player.level = 1;
    player.action = 'IDLE';

    setHp(player.hp);
    setMp(player.mp);
    setXp(0);
    setScore(0);
    setKills(0);
    setLevel(1);
    setGameState('ALIVE');

    // Remove old slimes
    if (sceneRef.current) {
      for (const slime of stateRef.current.enemies) {
        sceneRef.current.remove(slime.mesh);
        slime.mesh.geometry.dispose();
      }
      stateRef.current.enemies = [];

      for (const crystal of stateRef.current.crystals) {
        sceneRef.current.remove(crystal.mesh);
        crystal.mesh.geometry.dispose();
      }
      stateRef.current.crystals = [];
    }

    GameAudio.playLevelUp();
    if (musicEnabled) {
      GameAudio.startMusic();
    }
    // Reinit request
    window.location.reload();
  };

  return (
    <div className="flex flex-col md:flex-row w-full h-full bg-[#030306] overflow-hidden select-none relative font-sans text-slate-100">
      
      {/* 3D WebGL Canvas Container */}
      <div className="flex-1 h-[60%] md:h-full relative overflow-hidden" ref={containerRef}>
        
        {/* Actual WebGL Mount */}
        <div ref={mountRef} className="w-full h-full absolute inset-0" />

        {/* Dynamic HUD Overlaid on top left of WebGL */}
        <div className="absolute top-4 left-4 z-20 space-y-2 pointer-events-none">
          {/* Level banner */}
          <div className="flex items-center gap-2 bg-black/75 px-3 py-1.5 border border-cyan-500/30 rounded-lg backdrop-blur-sm shadow-lg">
            <Award className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="text-xs font-bold tracking-wider font-mono text-cyan-400">
              ACADEMY LEVEL: {level}
            </span>
          </div>

          {/* Current score panel */}
          <div className="flex items-center gap-2 bg-black/75 px-3 py-1 border border-slate-800 rounded-lg backdrop-blur-sm text-slate-300 font-mono text-xs">
            <span>BANISHED RECORD:</span>
            <span className="text-amber-400 font-bold">{score} PTS</span>
          </div>
        </div>

        {/* Onscreen Volume Toggle top-right of WebGL */}
        <div className="absolute top-4 right-4 z-20 flex gap-2">
          <button
            onClick={toggleSound}
            className="p-2 bg-black/70 hover:bg-black border border-slate-800 text-slate-300 hover:text-cyan-400 rounded transition backdrop-blur-sm active:scale-95"
            title="SFX toggling"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-600" />}
          </button>
          <button
            onClick={toggleMusic}
            className="p-2 bg-black/70 hover:bg-black border border-slate-800 text-slate-300 hover:text-cyan-400 rounded transition backdrop-blur-sm active:scale-95"
            title="Music toggling"
          >
            <Flame className={`w-4 h-4 ${musicEnabled ? 'text-amber-400 animate-pulse' : 'text-slate-600'}`} />
          </button>
        </div>

        {/* Boundary Danger Indicator */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/80 px-4 py-1.5 border border-red-500/30 rounded-full text-[10px] font-mono tracking-widest text-red-400/80 pointer-events-none backdrop-blur-sm animate-pulse shadow-md shadow-red-950/20">
          CIRCULAR SANCTUARY BOUNDS: 50M FIELD
        </div>

        {/* Boss Health Bar Overlay */}
        {bossActive && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 w-[80%] max-w-md bg-black/80 border border-red-500/40 rounded-lg p-2.5 shadow-lg shadow-red-950/30 backdrop-blur-sm z-40 text-center animate-fade-in pointer-events-none">
            <div className="flex justify-between items-center text-[10px] font-mono text-red-400 font-bold mb-1 tracking-widest uppercase">
              <span>🔥 ELITE BOSS: THE BLACK DEVIL 🔥</span>
              <span>{bossHp} / {bossMaxHp} HP</span>
            </div>
            <div className="w-full bg-slate-950 h-3 rounded overflow-hidden p-px border border-red-950">
              <div 
                className="bg-gradient-to-r from-red-600 to-amber-500 h-full rounded transition-all duration-300"
                style={{ width: `${(bossHp / bossMaxHp) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* RPG Dialogue Overlay during Ending Cutscene */}
        {gameState === 'ENDING' && endingDialogueIndex >= 0 && (
          <div className="absolute bottom-4 left-4 right-4 bg-slate-950/95 border-2 border-cyan-500/50 rounded-2xl p-4 md:p-5 flex flex-col justify-between shadow-2xl shadow-cyan-950/40 z-50 backdrop-blur-md animate-fade-in">
            {/* Avatar & Speaker Row */}
            <div className="flex items-start gap-4 mb-3">
              <div className="relative w-16 h-16 md:w-20 md:h-20 bg-slate-900 border-2 border-cyan-500/40 rounded-xl overflow-hidden flex-shrink-0 shadow-lg">
                <img 
                  src={ENDING_DIALOGUE[endingDialogueIndex].avatar} 
                  alt={ENDING_DIALOGUE[endingDialogueIndex].name}
                  className="w-full h-full object-cover scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute bottom-0 inset-x-0 h-1 bg-cyan-500" />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-bold text-cyan-400 tracking-wider mb-1 font-sans">
                  {ENDING_DIALOGUE[endingDialogueIndex].name}
                </h4>
                <div className="text-slate-200 text-xs md:text-sm font-sans leading-relaxed min-h-[44px]">
                  <p className="font-semibold">{ENDING_DIALOGUE[endingDialogueIndex].textTh}</p>
                  <p className="text-[11px] text-slate-400 mt-1">{ENDING_DIALOGUE[endingDialogueIndex].textEn}</p>
                </div>
              </div>
            </div>

            {/* Footer interaction row */}
            <div className="flex justify-between items-center border-t border-slate-900 pt-2 text-[10px] font-mono text-slate-500">
              <span>DIALOGUE: {endingDialogueIndex + 1} / {ENDING_DIALOGUE.length}</span>
              <button 
                onClick={() => {
                  if (endingDialogueIndex < ENDING_DIALOGUE.length - 1) {
                    setEndingDialogueIndex(prev => prev + 1);
                    GameAudio.playHit();
                  } else {
                    // Dialogue complete! Set game state to finished!
                    setGameState('FINISHED');
                    GameAudio.playLevelUp();
                  }
                }}
                className="px-4 py-1.5 bg-cyan-950/60 hover:bg-cyan-500 hover:text-black border border-cyan-500/40 text-cyan-400 rounded-lg text-xs font-bold tracking-widest transition active:scale-95 flex items-center gap-1.5"
              >
                <span>NEXT [ถัดไป]</span>
                <span className="animate-pulse">▶</span>
              </button>
            </div>
          </div>
        )}

        {/* Grand Victory Ending / Finished Screen */}
        {gameState === 'FINISHED' && (
          <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center z-50 p-6 backdrop-blur-xl text-center">
            <div className="max-w-md w-full bg-slate-950 border-2 border-amber-400/40 rounded-2xl p-6 md:p-8 space-y-6 shadow-2xl shadow-amber-950/30">
              <div className="space-y-3">
                <div className="inline-flex p-4 bg-amber-950/40 border-2 border-amber-400/40 rounded-full text-amber-400 shadow-lg shadow-amber-900/10 animate-bounce">
                  <Sparkles className="w-10 h-10" />
                </div>
                <h2 className="text-3xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-200 uppercase font-sans">
                  FINISH
                </h2>
                <p className="text-sm text-emerald-400 font-bold tracking-wider uppercase font-mono">
                  🎉 CONGRATULATIONS! VICTORY ACHIEVED! 🎉
                </p>
                <p className="text-xs text-slate-400 font-sans max-w-sm mx-auto leading-relaxed mt-2">
                  คุณสามารถรอดชีวิตจากการฝึกฝนเวทมนตร์ ปราบจอมมารสีดำ และพบกับบทสรุปแสนประทับใจร่วมกับซิลฟี่ได้สำเร็จ!
                </p>
              </div>

              {/* Mini Stats Summary */}
              <div className="bg-black/50 p-4 rounded-xl border border-slate-900 font-mono text-xs text-left space-y-2">
                <div className="flex justify-between border-b border-slate-900/50 pb-1">
                  <span className="text-slate-400">Total Banished Kills:</span>
                  <span className="text-amber-400 font-bold">{kills} enemies</span>
                </div>
                <div className="flex justify-between border-b border-slate-900/50 pb-1">
                  <span className="text-slate-400">Character Level:</span>
                  <span className="text-cyan-400 font-bold">LV.{level}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Final High Score:</span>
                  <span className="text-emerald-400 font-bold">{score} pts</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => {
                    GameAudio.stopMusic();
                    onBackToMenu();
                  }}
                  className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-extrabold tracking-widest text-xs transition duration-200 rounded-xl active:scale-95 shadow-lg shadow-amber-950/50"
                >
                  RETURN TO MAIN TITLE [กลับไปหน้าแรก]
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Black screen and modal when Player is Dead */}
        {gameState === 'DEAD' && (
          <div className="absolute inset-0 bg-black/95 flex items-center justify-center z-50 p-4 backdrop-blur-md">
            <div className="max-w-md w-full bg-slate-950 border-2 border-red-900 rounded-2xl p-6 text-center space-y-6 shadow-2xl shadow-red-950/40">
              <div className="space-y-2">
                <div className="inline-flex p-3 bg-red-950/40 border border-red-500/40 rounded-full text-red-500 animate-bounce">
                  <Flame className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-rose-400 uppercase">
                  MANA EXPERIMENT COLLAPSED
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  [ การสะสมมานาสิ้นสุดลงเมื่อหมดสติ ]
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-black/50 p-4 rounded-xl border border-slate-900 font-mono text-xs">
                <div className="text-left text-slate-400">Banished Slimes:</div>
                <div className="text-right text-emerald-400 font-bold">{kills} slimes</div>
                
                <div className="text-left text-slate-400">Reached Level:</div>
                <div className="text-right text-cyan-400 font-bold">LV.{level}</div>

                <div className="text-left text-slate-400">Total Score:</div>
                <div className="text-right text-amber-400 font-bold">{score} pts</div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  onClick={handleResetGame}
                  className="w-full py-3 border border-amber-400 text-amber-300 font-bold tracking-widest text-xs transition duration-200 bg-amber-950/15 hover:bg-amber-400 hover:text-black rounded active:scale-95"
                >
                  RE-AWAKEN TRAINING [ฝึกซ้อมใหม่อีกครั้ง]
                </button>
                <button
                  onClick={onBackToMenu}
                  className="w-full py-3 border border-slate-800 text-slate-400 font-bold tracking-widest text-xs transition duration-200 hover:border-slate-500 bg-slate-900/10 hover:bg-slate-800 rounded active:scale-95"
                >
                  RETURN TO HOME [กลับสู่หน้าหลัก]
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Rightside Spacing / Controls and stats HUD overlay sidebar (40%) */}
      <div className="w-full md:w-80 bg-slate-950 border-t md:border-t-0 md:border-l border-slate-900 p-4 flex flex-col justify-between overflow-y-auto z-10 relative">
        <div className="space-y-5">
          {/* Header character card */}
          <div className="flex items-center gap-3 pb-3 border-b border-slate-900">
            <div className="p-1.5 bg-cyan-950/40 border border-cyan-500/30 rounded-lg">
              <Activity className="w-5 h-5 text-cyan-400 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-200 tracking-wider">
                RUDEUS GREYRAT (3D)
              </h3>
              <p className="text-[10px] text-slate-500 font-mono">
                [ 2D BILLBOARD CHARACTER ]
              </p>
            </div>
          </div>

          {/* Core HUD gauges */}
          <div className="space-y-3 font-mono">
            {/* HP Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-slate-400">
                <span className="text-rose-400 flex items-center gap-1">
                  <Heart className="w-3 h-3 text-rose-500 fill-current" />
                  VITALITY [พลังชีวิต]:
                </span>
                <span className="text-rose-400 font-bold">{hp} / {maxHp} HITS</span>
              </div>
              <div className="flex items-center gap-1.5 py-1">
                {[...Array(5)].map((_, i) => (
                  <Heart
                    key={i}
                    className={`w-6 h-6 transition-all duration-300 ${
                      i < hp
                        ? 'text-rose-500 fill-rose-500 drop-shadow-[0_0_4px_rgba(239,68,68,0.5)] animate-pulse'
                        : 'text-slate-800 fill-slate-950 scale-90 border border-slate-900'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* MP Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-slate-400">
                <span className="text-cyan-400">MANA [พลังเวทมนตร์]:</span>
                <span className="text-cyan-400 font-bold">{mp}/{maxMp}</span>
              </div>
              <div className="w-full bg-slate-900 h-2 rounded overflow-hidden p-px border border-cyan-950/40">
                <div 
                  className="bg-cyan-500 h-full rounded transition-all duration-300"
                  style={{ width: `${(mp / maxMp) * 100}%` }}
                />
              </div>
            </div>

            {/* EXP Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-slate-400">
                <span className="text-amber-400 font-bold">MANA KNOWLEDGE [LV.{level}]:</span>
                <span>{xp}/100</span>
              </div>
              <div className="w-full bg-slate-900 h-2 rounded overflow-hidden p-px border border-slate-800">
                <div 
                  className="bg-amber-400 h-full rounded transition-all duration-300"
                  style={{ width: `${xp}%` }}
                />
              </div>
            </div>
          </div>

          {/* Current Animation State */}
          <div className="border border-slate-900 bg-black/40 p-3 rounded-lg space-y-2">
            <h4 className="text-[10px] font-bold text-slate-500 tracking-widest uppercase font-mono">
              CHARACTER STATE [สถานะตัวละคร]
            </h4>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Current Action:</span>
              <span className="text-cyan-400 font-bold font-mono tracking-wider bg-cyan-950/30 px-2 py-0.5 border border-cyan-900 rounded uppercase">
                {currentPlayerState}
              </span>
            </div>
            <p className="text-[9px] text-slate-500 font-mono leading-relaxed">
              * ขยับตัวเพื่อเปลี่ยนเป็น WALK • กด P เพื่อ ATTACK เร่งความเร็ว • ยืนนิ่งเพื่อบ๊อบบิ้ง IDLE
            </p>
          </div>

          {/* Action trigger keys feedback */}
          <div className="space-y-2">
            <h4 className="text-[10px] font-bold text-slate-500 tracking-widest uppercase font-mono">
              MANA KEYBOARD TRIGGER [แป้นควบคุม]
            </h4>
            
            <div className="grid grid-cols-3 gap-1.5 text-center font-mono">
              <div className={`p-1.5 border rounded text-[10px] transition ${pressedKeys['KeyW'] || pressedKeys['ArrowUp'] ? 'border-amber-400 text-amber-300 bg-amber-950/20' : 'border-slate-900 bg-black/40 text-slate-600'}`}>W / ▲</div>
              <div className={`p-1.5 border rounded text-[10px] transition ${pressedKeys['KeyA'] || pressedKeys['ArrowLeft'] ? 'border-amber-400 text-amber-300 bg-amber-950/20' : 'border-slate-900 bg-black/40 text-slate-600'}`}>A / ◀</div>
              <div className={`p-1.5 border rounded text-[10px] transition ${pressedKeys['KeyS'] || pressedKeys['ArrowDown'] ? 'border-amber-400 text-amber-300 bg-amber-950/20' : 'border-slate-900 bg-black/40 text-slate-600'}`}>S / ▼</div>
              <div className={`p-1.5 border rounded text-[10px] transition ${pressedKeys['KeyD'] || pressedKeys['ArrowRight'] ? 'border-amber-400 text-amber-300 bg-amber-950/20' : 'border-slate-900 bg-black/40 text-slate-600'}`}>D / ▶</div>
              
              {/* Action commands */}
              <div className={`p-1.5 border rounded text-[10px] transition ${pressedKeys['KeyP'] ? 'border-cyan-400 text-cyan-300 bg-cyan-950/20 font-bold' : 'border-slate-900 bg-black/40 text-slate-600'}`}>
                P [ต่อย]
              </div>
              <div className={`p-1.5 border rounded text-[10px] transition ${pressedKeys['KeyO'] ? 'border-amber-400 text-amber-300 bg-amber-950/20 font-bold' : 'border-slate-900 bg-black/40 text-slate-600'}`}>
                O [วงแหวน]
              </div>
            </div>
          </div>
        </div>

        {/* Touch / Click virtual trigger controls for accessibility and mouse interaction */}
        <div className="mt-4 pt-3 border-t border-slate-900 space-y-2">
          <span className="text-[9px] font-mono text-slate-500 uppercase text-center block">
            — TOUCHPAD SPELLBOARD [คลิกร่ายเวท] —
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={triggerPunchAttack}
              className="py-2.5 border border-cyan-500/80 text-cyan-400 font-bold text-xs bg-cyan-950/10 hover:bg-cyan-500 hover:text-black rounded active:scale-95 transition"
            >
              PUNCH [ P ]
            </button>
            <button
              onClick={triggerSkillBurst}
              className="py-2.5 border border-amber-400 text-amber-300 font-bold text-xs bg-amber-950/10 hover:bg-amber-400 hover:text-black rounded active:scale-95 transition"
            >
              BURST SKILL [ O ]
            </button>
          </div>
          <p className="text-[10px] text-slate-500 font-mono text-center">
            * สังหาร Slime เพื่อรับ EXP คุ้มครองสถาบัน!
          </p>
        </div>
      </div>
    </div>
  );
}
