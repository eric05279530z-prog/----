(function () {
  if (typeof THREE === 'undefined' || typeof THREE.CSS3DRenderer === 'undefined') {
    const badge = document.getElementById('conn-badge');
    if (badge) badge.innerHTML = '<span class="dot-wait"></span> 3D 元件載入中，請確認網路或重新整理';
    return;
  }

  const COLORS = [
    { hex: '#38bdf8', name: '天藍色' },
    { hex: '#f472b6', name: '櫻花粉' },
    { hex: '#facc15', name: '星光金' },
    { hex: '#34d399', name: '薄荷綠' },
    { hex: '#a78bfa', name: '幻紫羅' },
    { hex: '#fb7185', name: '珊瑚紅' }
  ];
  const HATS = [
    { id: 'cap', icon: '🎬', label: '🎬 導演帽' },
    { id: 'halo', icon: '✨', label: '✨ 光環' },
    { id: 'bunny', icon: '🐰', label: '🐰 兔耳' },
    { id: 'crown', icon: '👑', label: '👑 皇冠' }
  ];

  let chosenColor = COLORS[0].hex;
  let chosenColorName = COLORS[0].name;
  let chosenHat = 'cap';
  let chosenHatIcon = '🎬';
  let chosenHatLabel = '🎬 導演帽';
  let entered = false;
  let lightsOn = true;
  let boothDoorOpen = true;
  let cinemaViewMode = 0;
  let seatYawOffset = 0;
  let seatPitchOffset = 0;
  let seatChatOpen = false;
  let myChips = 5000;
  let mySeatIndex = -1;

  const DISCO_MODES = [
    { id: 'rainbow', label: '🌈 賭場炫彩燈：自動彩虹' },
    { id: 'cyber', label: '🌌 賭場炫彩燈：賽博紫藍' },
    { id: 'neon', label: '💖 賭場炫彩燈：霓虹粉金' },
    { id: 'off', label: '🌑 賭場炫彩燈：關閉' }
  ];
  let discoModeIdx = 0;

  const SAFE_SPAWN = { x: 0, y: 0, z: 4.5 };

  const CINEMA_W = 20.0;
  const CINEMA_MIN_Z = -40.0;
  const CINEMA_MAX_Z = 25.0;

  const CASINO_X_MIN = 20.6;
  const CASINO_X_MAX = 43.0;
  const CASINO_Z_MIN = -9.0;
  const CASINO_Z_MAX = 19.0;
  const PASSAGE_Z_MIN = 3.5;
  const PASSAGE_Z_MAX = 8.5;

  const TIERS = [];
  for (let r = 0; r < 6; r++) {
    TIERS.push({
      row: r,
      zStart: -18.0 + r * 2.5,
      zEnd: -15.5 + r * 2.5,
      y: r * 0.45
    });
  }

  const REAR_STAIR_Z0 = -3.0;
  const REAR_STAIR_Z1 = 1.0;
  const REAR_STAIR_TOP_Y = 2.25;

  const CTRL2_Y = 5.0;
  const CTRL2_X0 = -8.5;
  const CTRL2_X1 = 8.5;
  const CTRL2_Z0 = 12.0;
  const CTRL2_Z1 = 23.0;

  const STAIR2_Z0 = 4.5;
  const STAIR2_Z1 = 12.0;
  const STAIR2_X_KEEP = 6.0;
  const STAIR2_WIDTH = 2.8;

  const DOOR_X0 = STAIR2_X_KEEP - STAIR2_WIDTH / 2;
  const DOOR_X1 = STAIR2_X_KEEP + STAIR2_WIDTH / 2;

  const CASINO_TABLES = [
    { id: 1, name: 'AI 貴賓賭桌 #1', shortLabel: '桌 #1', x: 26.5, z: -4.2, r: 3.6, hitR: 1.35, color: '#facc15' },
    { id: 2, name: 'AI 貴賓賭桌 #2', shortLabel: '桌 #2', x: 36.5, z: -4.2, r: 3.6, hitR: 1.35, color: '#facc15' },
    { id: 3, name: 'AI 貴賓賭桌 #3', shortLabel: '桌 #3', x: 26.5, z: 14.5, r: 3.6, hitR: 1.35, color: '#facc15' },
    { id: 4, name: 'AI 貴賓賭桌 #4', shortLabel: '桌 #4', x: 36.5, z: 14.5, r: 3.6, hitR: 1.35, color: '#facc15' },
    { id: 5, name: 'AI 貴賓賭桌 #5', shortLabel: '桌 #5', x: 26.5, z: 1.5,  r: 3.5, hitR: 1.35, color: '#38bdf8' },
    { id: 6, name: 'AI 貴賓賭桌 #6', shortLabel: '桌 #6', x: 36.5, z: 1.5,  r: 3.5, hitR: 1.35, color: '#38bdf8' },
    { id: 7, name: 'AI 貴賓賭桌 #7', shortLabel: '桌 #7', x: 26.5, z: 9.8,  r: 3.5, hitR: 1.35, color: '#38bdf8' },
    { id: 8, name: 'AI 貴賓賭桌 #8', shortLabel: '桌 #8', x: 36.5, z: 9.8,  r: 3.5, hitR: 1.35, color: '#38bdf8' }
  ];

  let autoElectricDoor = true;
  let electricDoorOpenRatio = 0;

  const WALL_BOXES = [];
  let boothDoorCollisionBox = null;

  function addWallBox(minX, maxX, minY, maxY, minZ, maxZ) {
    const box = { minX: minX, maxX: maxX, minY: minY, maxY: maxY, minZ: minZ, maxZ: maxZ };
    WALL_BOXES.push(box);
    return box;
  }

  addWallBox(-8.5, DOOR_X0, 0, CTRL2_Y - 0.1, 12.0, 23.0);
  addWallBox(DOOR_X1, 8.5, 0, CTRL2_Y - 0.1, 12.0, 23.0);
  addWallBox(CTRL2_X0 - 0.35, CTRL2_X0 + 0.35, CTRL2_Y - 0.2, CTRL2_Y + 4.5, CTRL2_Z0 - 0.2, CTRL2_Z1 + 0.2);
  addWallBox(CTRL2_X1 - 0.35, CTRL2_X1 + 0.35, CTRL2_Y - 0.2, CTRL2_Y + 4.5, CTRL2_Z0 - 0.2, CTRL2_Z1 + 0.2);
  addWallBox(CTRL2_X0 - 0.35, CTRL2_X1 + 0.35, CTRL2_Y - 0.2, CTRL2_Y + 4.5, CTRL2_Z1 - 0.35, CTRL2_Z1 + 0.35);
  addWallBox(CTRL2_X0 - 0.35, DOOR_X0, CTRL2_Y - 0.2, CTRL2_Y + 4.5, CTRL2_Z0 - 0.35, CTRL2_Z0 + 0.35);
  addWallBox(DOOR_X1, CTRL2_X1 + 0.35, CTRL2_Y - 0.2, CTRL2_Y + 4.5, CTRL2_Z0 - 0.35, CTRL2_Z0 + 0.35);

  boothDoorCollisionBox = addWallBox(DOOR_X0, DOOR_X1, CTRL2_Y, CTRL2_Y + 3.5, CTRL2_Z0 - 0.2, CTRL2_Z0 + 0.2);
  addWallBox(-3.65, 0.65, CTRL2_Y, CTRL2_Y + 1.6, 13.6, 14.8);

  addWallBox(-16.4, -9.6, 0, 1.5, 17.1, 18.9);
  addWallBox(-16.0, -10.0, 0, 2.8, 20.2, 21.1);

  addWallBox(10.8, 18.8, 0, 3.6, 21.6, 22.1);
  addWallBox(10.8, 11.3, 0, 3.6, 15.5, 22.0);
  addWallBox(12.8, 16.8, 0, 1.2, 15.2, 16.4);

  addWallBox(30.9, 32.1, 0, 1.3, 5.5, 6.5);
  CASINO_TABLES.forEach(function (t) {
    addWallBox(t.x - 1.05, t.x + 1.05, 0, 1.2, t.z - 0.72, t.z + 0.72);
  });

  function syncBoothDoorCollision() {
    if (!boothDoorCollisionBox) return;
    if (boothDoorOpen) {
      boothDoorCollisionBox.minY = -999;
      boothDoorCollisionBox.maxY = -998;
    } else {
      boothDoorCollisionBox.minY = CTRL2_Y;
      boothDoorCollisionBox.maxY = CTRL2_Y + 3.5;
    }
  }
  syncBoothDoorCollision();

  function hitsWall(nx, ny, nz) {
    const r = 0.34;
    for (let i = 0; i < WALL_BOXES.length; i++) {
      const b = WALL_BOXES[i];
      if (ny + 1.65 > b.minY && ny + 0.05 < b.maxY) {
        if (nx + r > b.minX && nx - r < b.maxX && nz + r > b.minZ && nz - r < b.maxZ) {
          return true;
        }
      }
    }
    return false;
  }

  function getFloorHeightAt(x, z, currentY) {
    if (x >= CTRL2_X0 && x <= CTRL2_X1 && z >= CTRL2_Z0 && z <= CTRL2_Z1 && currentY >= 3.6) {
      return CTRL2_Y;
    }
    if (z >= STAIR2_Z0 && z <= STAIR2_Z1 && Math.abs(x - STAIR2_X_KEEP) <= STAIR2_WIDTH / 2 + 0.25) {
      const t = (z - STAIR2_Z0) / (STAIR2_Z1 - STAIR2_Z0);
      return Math.max(0, Math.min(CTRL2_Y, t * CTRL2_Y));
    }
    if (z >= REAR_STAIR_Z0 && z <= REAR_STAIR_Z1 && Math.abs(x) <= 19.3) {
      const tRear = (REAR_STAIR_Z1 - z) / (REAR_STAIR_Z1 - REAR_STAIR_Z0);
      return Math.max(0, Math.min(REAR_STAIR_TOP_Y, tRear * REAR_STAIR_TOP_Y));
    }
    for (let i = 0; i < TIERS.length; i++) {
      const tr = TIERS[i];
      if (z >= tr.zStart && z <= tr.zEnd && Math.abs(x) <= 19.3) {
        return tr.y;
      }
    }
    return 0;
  }

  const css3dWrap = document.getElementById('css3d-wrap');
  const webglWrap = document.getElementById('webgl-wrap');
  const labelsLayer = document.getElementById('labels-layer');

  const scene = new THREE.Scene();
  const cssScene = new THREE.Scene();
  scene.background = new THREE.Color('#090c16');
  scene.fog = new THREE.FogExp2('#090c16', 0.0068);

  const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 300);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.domElement.tabIndex = 0;
  webglWrap.appendChild(renderer.domElement);

  const cssRenderer = new THREE.CSS3DRenderer();
  cssRenderer.setSize(window.innerWidth, window.innerHeight);
  css3dWrap.appendChild(cssRenderer.domElement);

  const hemiLight = new THREE.HemisphereLight('#fde68a', '#1e1b4b', 1.15);
  scene.add(hemiLight);
  const dirLight = new THREE.DirectionalLight('#fffbeb', 1.05);
  dirLight.position.set(14, 24, 12);
  scene.add(dirLight);

  const screenGlowLight = new THREE.PointLight('#fef9c3', 2.4, 58);
  screenGlowLight.position.set(0, 9.8, -35.0);
  const cinemaSpotL = new THREE.PointLight('#fbbf24', 2.0, 48);
  cinemaSpotL.position.set(-11, 13.0, -12);
  const cinemaSpotR = new THREE.PointLight('#fbbf24', 2.0, 48);
  cinemaSpotR.position.set(11, 13.0, -12);
  const lobbyLight = new THREE.PointLight('#fde68a', 1.8, 38);
  lobbyLight.position.set(0, 10.0, 15);
  const ctrlRoomLight = new THREE.PointLight('#fef08a', 1.8, 22);
  ctrlRoomLight.position.set(0, CTRL2_Y + 3.4, 17.5);
  const wcCeilingLight = new THREE.PointLight('#f8fafc', 1.4, 14);
  wcCeilingLight.position.set(14.8, 3.3, 18.6);
  const snackWarmLight = new THREE.PointLight('#fbbf24', 1.5, 13);
  snackWarmLight.position.set(-13.0, 2.9, 17.8);

  scene.add(screenGlowLight, cinemaSpotL, cinemaSpotR, lobbyLight, ctrlRoomLight, wcCeilingLight, snackWarmLight);

  const casinoBaseLightA = new THREE.PointLight('#fffbeb', 2.4, 34);
  casinoBaseLightA.position.set(27.0, 11.5, 5.0);
  const casinoBaseLightB = new THREE.PointLight('#fffbeb', 2.4, 34);
  casinoBaseLightB.position.set(37.0, 11.5, 5.0);
  const casinoLight1 = new THREE.PointLight('#38bdf8', 2.6, 26);
  casinoLight1.position.set(27.0, 8.5, -2.5);
  const casinoLight2 = new THREE.PointLight('#f472b6', 2.6, 26);
  casinoLight2.position.set(36.5, 8.5, 5.5);
  const casinoLight3 = new THREE.PointLight('#34d399', 2.6, 26);
  casinoLight3.position.set(28.5, 8.5, 13.8);
  const casinoHallLight = new THREE.PointLight('#a78bfa', 2.1, 24);
  casinoHallLight.position.set(25.5, 8.5, 6.0);
  scene.add(casinoBaseLightA, casinoBaseLightB, casinoLight1, casinoLight2, casinoLight3, casinoHallLight);

  const goldMat = new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 0.78, roughness: 0.25 });
  const velvetWallMat = new THREE.MeshStandardMaterial({ color: '#2b0912', roughness: 0.85 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#181b26', roughness: 0.65, metalness: 0.18 });
  const carpetMat = new THREE.MeshStandardMaterial({ color: '#881337', roughness: 0.85 });
  const tileFloorMat = new THREE.MeshStandardMaterial({ color: '#1e2433', roughness: 0.5, metalness: 0.2 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#bae6fd', transparent: true, opacity: 0.28, roughness: 0.08, metalness: 0.12
  });

  const mainFloor = new THREE.Mesh(
    new THREE.BoxGeometry(CINEMA_W * 2, 0.6, CINEMA_MAX_Z - CINEMA_MIN_Z),
    tileFloorMat
  );
  mainFloor.position.set(0, -0.3, (CINEMA_MIN_Z + CINEMA_MAX_Z) / 2);
  scene.add(mainFloor);

  const mainCeiling = new THREE.Mesh(
    new THREE.BoxGeometry(CINEMA_W * 2 + 1.2, 0.8, CINEMA_MAX_Z - CINEMA_MIN_Z + 1.2),
    woodMat
  );
  mainCeiling.position.set(0, 18.5, (CINEMA_MIN_Z + CINEMA_MAX_Z) / 2);
  scene.add(mainCeiling);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 18.5, CINEMA_MAX_Z - CINEMA_MIN_Z), velvetWallMat);
  leftWall.position.set(-CINEMA_W - 0.4, 9.25, (CINEMA_MIN_Z + CINEMA_MAX_Z) / 2);

  const rightWallFront = new THREE.Mesh(new THREE.BoxGeometry(0.8, 18.5, PASSAGE_Z_MIN - CINEMA_MIN_Z), velvetWallMat);
  rightWallFront.position.set(CINEMA_W + 0.4, 9.25, (CINEMA_MIN_Z + PASSAGE_Z_MIN) / 2);

  const rightWallBack = new THREE.Mesh(new THREE.BoxGeometry(0.8, 18.5, CINEMA_MAX_Z - PASSAGE_Z_MAX), velvetWallMat);
  rightWallBack.position.set(CINEMA_W + 0.4, 9.25, (PASSAGE_Z_MAX + CINEMA_MAX_Z) / 2);

  const passageHeader = new THREE.Mesh(new THREE.BoxGeometry(1.4, 14.5, PASSAGE_Z_MAX - PASSAGE_Z_MIN), woodMat);
  passageHeader.position.set(CINEMA_W + 0.3, 11.25, (PASSAGE_Z_MIN + PASSAGE_Z_MAX) / 2);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(CINEMA_W * 2 + 1.6, 18.5, 0.8), woodMat);
  backWall.position.set(0, 9.25, CINEMA_MAX_Z + 0.4);

  const SCREEN_Z = CINEMA_MIN_Z + 0.15;
  const SCREEN_Y = 9.8;
  const SCREEN_W_3D = 26.88;
  const SCREEN_H_3D = 15.12;
  const SCREEN_CENTER_VEC = new THREE.Vector3(0, SCREEN_Y, SCREEN_Z);

  const frontWallTop = new THREE.Mesh(new THREE.BoxGeometry(CINEMA_W * 2 + 1.6, 2.0, 0.8), woodMat);
  frontWallTop.position.set(0, 17.8, CINEMA_MIN_Z - 0.4);
  const frontWallBot = new THREE.Mesh(new THREE.BoxGeometry(CINEMA_W * 2 + 1.6, 2.4, 0.8), woodMat);
  frontWallBot.position.set(0, 1.1, CINEMA_MIN_Z - 0.4);
  const frontWallLeft = new THREE.Mesh(new THREE.BoxGeometry(7.0, 18.5, 0.8), velvetWallMat);
  frontWallLeft.position.set(-16.9, 9.25, CINEMA_MIN_Z - 0.4);
  const frontWallRight = new THREE.Mesh(new THREE.BoxGeometry(7.0, 18.5, 0.8), velvetWallMat);
  frontWallRight.position.set(16.9, 9.25, CINEMA_MIN_Z - 0.4);

  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(SCREEN_W_3D + 0.8, 0.45, 0.5), goldMat);
  frameTop.position.set(0, SCREEN_Y + SCREEN_H_3D / 2 + 0.2, SCREEN_Z + 0.1);
  const frameBot = new THREE.Mesh(new THREE.BoxGeometry(SCREEN_W_3D + 0.8, 0.45, 0.5), goldMat);
  frameBot.position.set(0, SCREEN_Y - SCREEN_H_3D / 2 - 0.2, SCREEN_Z + 0.1);
  const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.45, SCREEN_H_3D + 0.8, 0.5), goldMat);
  frameL.position.set(-SCREEN_W_3D / 2 - 0.2, SCREEN_Y, SCREEN_Z + 0.1);
  const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.45, SCREEN_H_3D + 0.8, 0.5), goldMat);
  frameR.position.set(SCREEN_W_3D / 2 + 0.2, SCREEN_Y, SCREEN_Z + 0.1);

  scene.add(
    leftWall, rightWallFront, rightWallBack, passageHeader, backWall,
    frontWallTop, frontWallBot, frontWallLeft, frontWallRight,
    frameTop, frameBot, frameL, frameR
  );

  const wallScreenEl = document.createElement('div');
  wallScreenEl.className = 'wall-screen-box';
  wallScreenEl.innerHTML =
    '<div class="wall-standby" id="yt-standby-box">' +
      '<h2>STARLIGHT PALACE CINEMA</h2>' +
      '<p>大螢幕已固定在影廳前牆上 · 前往二樓控制室輸入 YouTube 連結即可同步循環播放</p>' +
    '</div>' +
    '<div id="yt-player-host" style="display:none;"></div>';

  const cssScreenObj = new THREE.CSS3DObject(wallScreenEl);
  cssScreenObj.position.set(0, SCREEN_Y, SCREEN_Z);
  cssScreenObj.scale.set(0.021, 0.021, 0.021);
  cssScene.add(cssScreenObj);

  const holeMat = new THREE.MeshBasicMaterial({
    color: 0x000000,
    opacity: 0,
    blending: THREE.NoBlending
  });
  const screenHoleMesh = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN_W_3D, SCREEN_H_3D), holeMat);
  screenHoleMesh.position.set(0, SCREEN_Y, SCREEN_Z);
  scene.add(screenHoleMesh);

  const ytPlayerHost = wallScreenEl.querySelector('#yt-player-host');
  const ytStandbyBox = wallScreenEl.querySelector('#yt-standby-box');

  let activeYtId = '';
  let ytPlayer = null;
  let ytApiReady = typeof YT !== 'undefined' && Boolean(YT.Player);
  let isVideoPaused = false;
  let currentVolume = 80;
  let isMuted = false;
  let captionsEnabled = true;
  let pendingSeekSec = null;
  let trackedPlaybackSec = 0;

  const ccToggleBtn = document.getElementById('cc-toggle-btn');
  const pauseToggleBtn = document.getElementById('pause-toggle-btn');
  const modalLightBtn = document.getElementById('modal-light-btn');
  const modalDoorBtn = document.getElementById('modal-door-btn');
  const ctrlStatusBar = document.getElementById('ctrl-status-bar');

  function setConsoleStatus(txt) {
    if (ctrlStatusBar) ctrlStatusBar.textContent = '控制台狀態：' + txt;
  }

  function updatePauseBtnLabel() {
    if (!pauseToggleBtn) return;
    pauseToggleBtn.textContent = isVideoPaused ? '▶️ 繼續播放' : '⏸️ 暫停播放';
  }

  function updateModalDoorBtnLabel() {
    if (!modalDoorBtn) return;
    modalDoorBtn.textContent = boothDoorOpen ? '🚪 控制室門：開' : '🔒 控制室門：關';
  }

  function applyCaptionsState(enabled, shouldBroadcast) {
    captionsEnabled = Boolean(enabled);
    if (ccToggleBtn) {
      ccToggleBtn.textContent = captionsEnabled ? '💬 YT 字幕：開' : '💬 YT 字幕：關';
      ccToggleBtn.classList.toggle('cc-on', captionsEnabled);
    }
    if (ytPlayer) {
      try {
        if (captionsEnabled) {
          if (typeof ytPlayer.loadModule === 'function') ytPlayer.loadModule('captions');
          if (typeof ytPlayer.setOption === 'function') {
            ytPlayer.setOption('captions', 'track', { languageCode: 'zh-Hant' });
            ytPlayer.setOption('captions', 'reload', true);
          }
        } else {
          if (typeof ytPlayer.setOption === 'function') {
            ytPlayer.setOption('captions', 'track', {});
          }
          if (typeof ytPlayer.unloadModule === 'function') {
            ytPlayer.unloadModule('captions');
          }
        }
      } catch (e) {}
    } else if (activeYtId && ytPlayerHost) {
      const fallbackIframe = ytPlayerHost.querySelector('#yt-fallback-frame');
      if (fallbackIframe) {
        const s = Math.max(0, Math.floor(getCurrentVideoTime()));
        const ccPolicy = captionsEnabled ? 1 : 0;
        const muteParam = isMuted ? 1 : 0;
        fallbackIframe.src =
          'https://www.youtube.com/embed/' + activeYtId +
          '?autoplay=' + (isVideoPaused ? 0 : 1) +
          '&playsinline=1&loop=1&playlist=' + activeYtId +
          '&rel=0&modestbranding=1&cc_load_policy=' + ccPolicy +
          '&mute=' + muteParam + '&start=' + s;
      }
    }
    setConsoleStatus(captionsEnabled ? 'YT 字幕已開啟' : 'YT 字幕已關閉');
    if (shouldBroadcast) {
      broadcast({ type: 'captions', enabled: captionsEnabled, by: me ? me.name : '控台' }, false);
      publishRoomState();
      if (entered) addChat('控制台', captionsEnabled ? '已開啟 YT 字幕' : '已關閉 YT 字幕');
    }
  }

  if (ccToggleBtn) {
    ccToggleBtn.addEventListener('click', function () {
      applyCaptionsState(!captionsEnabled, true);
    });
  }

  function applyPauseState(paused, shouldBroadcast) {
    isVideoPaused = Boolean(paused);
    updatePauseBtnLabel();
    if (ytPlayer) {
      try {
        if (isVideoPaused && typeof ytPlayer.pauseVideo === 'function') {
          trackedPlaybackSec = getCurrentVideoTime();
          ytPlayer.pauseVideo();
        } else if (!isVideoPaused && typeof ytPlayer.playVideo === 'function') {
          ytPlayer.playVideo();
        }
      } catch (e) {}
    }
    setConsoleStatus(isVideoPaused ? '影片已暫停' : '影片播放中');
    if (shouldBroadcast) {
      broadcast({ type: 'pause_state', paused: isVideoPaused, timeSec: getCurrentVideoTime(), by: me ? me.name : '控台' }, false);
      if (entered) addChat('控制台', isVideoPaused ? '已暫停影片播放' : '已恢復影片播放');
    }
  }

  if (pauseToggleBtn) {
    pauseToggleBtn.addEventListener('click', function () {
      if (!activeYtId) {
        setConsoleStatus('目前尚未播放影片，請先輸入 YouTube 連結');
        if (entered) addChat('控制台', '目前尚未播放影片，請先輸入 YouTube 連結。');
        return;
      }
      applyPauseState(!isVideoPaused, true);
    });
  }

  window.onYouTubeIframeAPIReady = function () {
    ytApiReady = true;
    if (activeYtId) mountYouTubePlayer(activeYtId, pendingSeekSec);
  };

  function mountYouTubePlayer(vid, startSec) {
    if (!ytPlayerHost) return;
    ytStandbyBox.style.display = 'none';
    ytPlayerHost.style.display = 'block';
    ytPlayerHost.innerHTML = '<div id="yt-api-target" style="width:100%;height:100%;"></div>';

    const s = Math.max(0, Math.floor(startSec || 0));
    trackedPlaybackSec = s;
    isVideoPaused = false;
    updatePauseBtnLabel();
    const ccPolicy = captionsEnabled ? 1 : 0;

    if (ytApiReady && typeof YT !== 'undefined' && YT.Player) {
      if (ytPlayer && typeof ytPlayer.destroy === 'function') {
        try { ytPlayer.destroy(); } catch (e) {}
        ytPlayer = null;
      }
      ytPlayer = new YT.Player('yt-api-target', {
        width: '1280',
        height: '720',
        videoId: vid,
        playerVars: {
          autoplay: 1,
          playsinline: 1,
          loop: 1,
          playlist: vid,
          rel: 0,
          modestbranding: 1,
          cc_load_policy: ccPolicy,
          cc_lang_pref: 'zh-Hant',
          hl: 'zh-Hant',
          start: s
        },
        events: {
          onReady: function (ev) {
            try {
              if (typeof startSec === 'number' && startSec > 0) {
                ev.target.seekTo(startSec, true);
              }
              if (isMuted) ev.target.mute();
              else {
                ev.target.unMute();
                ev.target.setVolume(currentVolume);
              }
              applyCaptionsState(captionsEnabled, false);
              ev.target.playVideo();
            } catch (e) {}
          },
          onStateChange: function (ev) {
            if (typeof YT !== 'undefined' && YT.PlayerState) {
              if (ev.data === YT.PlayerState.PAUSED) {
                isVideoPaused = true;
                trackedPlaybackSec = getCurrentVideoTime();
                updatePauseBtnLabel();
              } else if (ev.data === YT.PlayerState.PLAYING) {
                isVideoPaused = false;
                updatePauseBtnLabel();
              } else if (ev.data === YT.PlayerState.ENDED) {
                trackedPlaybackSec = 0;
                try {
                  ev.target.seekTo(0, true);
                  ev.target.playVideo();
                } catch (e) {}
              }
            }
          }
        }
      });
    } else {
      pendingSeekSec = startSec || 0;
      const muteParam = isMuted ? 1 : 0;
      ytPlayerHost.innerHTML =
        '<iframe id="yt-fallback-frame" style="width:100%;height:100%;border:none;" ' +
        'src="https://www.youtube.com/embed/' + vid + '?autoplay=1&playsinline=1&loop=1&playlist=' + vid + '&rel=0&modestbranding=1&cc_load_policy=' + ccPolicy + '&mute=' + muteParam + '&start=' + s + '" ' +
        'allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    }
  }

  function extractYtId(raw) {
    if (!raw) return '';
    const s = String(raw).trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
    const m = s.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return m ? m[1] : '';
  }

  function castYouTube(raw, startSec) {
    const vid = extractYtId(raw);
    if (!vid) return false;
    activeYtId = vid;
    mountYouTubePlayer(vid, startSec || 0);
    setConsoleStatus('正在同步播放影片 ID：' + vid);
    return true;
  }

  function stopYouTube() {
    activeYtId = '';
    pendingSeekSec = null;
    trackedPlaybackSec = 0;
    isVideoPaused = false;
    updatePauseBtnLabel();
    if (ytPlayer && typeof ytPlayer.destroy === 'function') {
      try { ytPlayer.destroy(); } catch (e) {}
      ytPlayer = null;
    }
    if (ytPlayerHost) {
      ytPlayerHost.innerHTML = '';
      ytPlayerHost.style.display = 'none';
    }
    if (ytStandbyBox) ytStandbyBox.style.display = 'flex';
    setConsoleStatus('已清空大螢幕，回到待機畫面');
  }

  function getCurrentVideoTime() {
    if (ytPlayer && typeof ytPlayer.getCurrentTime === 'function') {
      try {
        const t = Number(ytPlayer.getCurrentTime());
        if (!Number.isNaN(t) && t >= 0) {
          trackedPlaybackSec = t;
          return t;
        }
      } catch (e) {}
    }
    return trackedPlaybackSec;
  }

  function seekVideoTo(sec) {
    const target = Math.max(0, Number(sec) || 0);
    trackedPlaybackSec = target;
    if (ytPlayer && typeof ytPlayer.seekTo === 'function') {
      try {
        ytPlayer.seekTo(target, true);
        if (!isVideoPaused && typeof ytPlayer.playVideo === 'function') {
          ytPlayer.playVideo();
        }
        return;
      } catch (e) {}
    }
    if (activeYtId) {
      mountYouTubePlayer(activeYtId, target);
    }
  }

  function applyVolume(vol, muted, shouldBroadcast) {
    currentVolume = Math.max(0, Math.min(100, Number(vol)));
    isMuted = Boolean(muted);
    if (!isMuted && currentVolume === 0) {
      isMuted = true;
    }
    const slider = document.getElementById('volume-slider');
    const label = document.getElementById('volume-val');
    const muteBtn = document.getElementById('mute-toggle-btn');
    if (slider) slider.value = isMuted ? 0 : currentVolume;
    if (label) label.textContent = isMuted ? '靜音' : (currentVolume + '%');
    if (muteBtn) muteBtn.textContent = isMuted ? '🔇 靜音中' : '🔊 音量';
    if (ytPlayer) {
      try {
        if (isMuted) {
          if (typeof ytPlayer.mute === 'function') ytPlayer.mute();
        } else {
          if (typeof ytPlayer.unMute === 'function') ytPlayer.unMute();
          if (typeof ytPlayer.setVolume === 'function') ytPlayer.setVolume(currentVolume);
        }
      } catch (e) {}
    } else if (activeYtId && ytPlayerHost) {
      const fallbackIframe = ytPlayerHost.querySelector('#yt-fallback-frame');
      if (fallbackIframe) {
        const s = Math.max(0, Math.floor(getCurrentVideoTime()));
        const ccPolicy = captionsEnabled ? 1 : 0;
        const muteParam = isMuted ? 1 : 0;
        fallbackIframe.src =
          'https://www.youtube.com/embed/' + activeYtId +
          '?autoplay=' + (isVideoPaused ? 0 : 1) +
          '&playsinline=1&loop=1&playlist=' + activeYtId +
          '&rel=0&modestbranding=1&cc_load_policy=' + ccPolicy +
          '&mute=' + muteParam + '&start=' + s;
      }
    }
    setConsoleStatus(isMuted ? '已切換為靜音' : ('音量已調整至 ' + currentVolume + '%'));
    if (shouldBroadcast) {
      broadcast({ type: 'volume', vol: currentVolume, muted: isMuted }, false);
    }
  }

  function fastForwardVideo(deltaSec, shouldBroadcast) {
    if (!activeYtId) {
      setConsoleStatus('目前尚未播放影片，無法快進');
      if (entered) addChat('同步控制', '目前沒有正在播放的影片。');
      return;
    }
    const cur = getCurrentVideoTime();
    const nextSec = Math.max(0, cur + deltaSec);
    trackedPlaybackSec = nextSec;
    seekVideoTo(nextSec);
    setConsoleStatus('已快進 +' + deltaSec + ' 秒（進度 ' + Math.floor(nextSec) + 's）');
    if (shouldBroadcast) {
      broadcast({ type: 'seek_sync', ytId: activeYtId, timeSec: nextSec, delta: deltaSec, by: me ? me.name : '控台' }, false);
      if (entered) addChat('控制台', '已快進 +' + deltaSec + ' 秒（目前進度 ' + Math.floor(nextSec) + 's）');
    }
  }

  const sconceBulbs = [];
  [-28, -18, -8, 2, 14].forEach(function (wz) {
    [-CINEMA_W + 0.1, CINEMA_W - 0.1].forEach(function (wx) {
      if (wx > 0 && wz > 2 && wz < 10) return;
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, 18.0, 0.6), goldMat);
      col.position.set(wx, 9.0, wz);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), new THREE.MeshBasicMaterial({ color: '#fef08a' }));
      bulb.position.set(wx > 0 ? wx - 0.32 : wx + 0.32, 6.2, wz);
      scene.add(col, bulb);
      sconceBulbs.push(bulb);
    });
  });

  const seatVelvetMat = new THREE.MeshStandardMaterial({ color: '#9f1239', roughness: 0.72 });
  const seatFrameMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.45, metalness: 0.55 });
  const allSeats = [];

  function buildChairMesh(x, y, z, rotY) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.85), seatFrameMat);
    base.position.y = 0.08;
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.18, 0.74), seatVelvetMat);
    cushion.position.set(0, 0.46, 0.04);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.82, 0.18), seatVelvetMat);
    back.position.set(0, 0.88, 0.34);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.06, 0.2), goldMat);
    trim.position.set(0, 1.3, 0.34);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 0.8), seatFrameMat);
    armL.position.set(-0.46, 0.62, 0.05);
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 0.8), seatFrameMat);
    armR.position.set(0.46, 0.62, 0.05);
    g.add(base, cushion, back, trim, armL, armR);
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    scene.add(g);
    allSeats.push({ index: allSeats.length, x: x, y: y, z: z, rotY: rotY });
  }

  TIERS.forEach(function (tr) {
    if (tr.y > 0) {
      const fullTier = new THREE.Mesh(new THREE.BoxGeometry(38.6, tr.y, 2.5), carpetMat);
      fullTier.position.set(0, tr.y / 2, (tr.zStart + tr.zEnd) / 2);
      scene.add(fullTier);

      const goldEdgeFront = new THREE.Mesh(new THREE.BoxGeometry(38.64, 0.07, 0.14), goldMat);
      goldEdgeFront.position.set(0, tr.y + 0.01, tr.zStart + 0.06);
      const goldEdgeBack = new THREE.Mesh(new THREE.BoxGeometry(38.64, 0.07, 0.14), goldMat);
      goldEdgeBack.position.set(0, tr.y + 0.01, tr.zEnd - 0.06);
      scene.add(goldEdgeFront, goldEdgeBack);
    }
    const seatZ = (tr.zStart + tr.zEnd) / 2 + 0.25;
    for (let i = 0; i < 9; i++) {
      buildChairMesh(-17.4 + i * 1.9, tr.y, seatZ, 0);
      buildChairMesh(2.2 + i * 1.9, tr.y, seatZ, 0);
    }
  });

  (function buildRearStairsToBleachers() {
    const stepCount = 10;
    const dz = REAR_STAIR_Z1 - REAR_STAIR_Z0;
    const stepDepth = dz / stepCount;
    for (let s = 0; s < stepCount; s++) {
      const tTop = (s + 1) / stepCount;
      const h = tTop * REAR_STAIR_TOP_Y;
      const zBack = REAR_STAIR_Z1 - s * stepDepth;
      const zFront = zBack - stepDepth;
      const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(38.6, h, stepDepth + 0.02), carpetMat);
      stepMesh.position.set(0, h / 2, (zFront + zBack) / 2);
      scene.add(stepMesh);

      const nosing = new THREE.Mesh(new THREE.BoxGeometry(38.64, 0.06, 0.14), goldMat);
      nosing.position.set(0, h + 0.01, zFront + 0.07);
      scene.add(nosing);
    }
  })();

  const SNACK_POS = { x: -13.0, z: 16.0, r: 4.2 };
  const snackShop = new THREE.Group();
  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.15, 1.7), new THREE.MeshStandardMaterial({ color: '#5c0f18', roughness: 0.5 }));
  counterBase.position.set(-13.0, 0.575, 18.0);
  const counterMarble = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 1.85), goldMat);
  counterMarble.position.set(-13.0, 1.2, 18.0);
  snackShop.add(counterBase, counterMarble);

  const posMachine = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.42, 0.5), new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.3, metalness: 0.6 }));
  posMachine.position.set(-10.8, 1.48, 18.0);
  snackShop.add(posMachine);

  const popBase = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.55, 1.2), new THREE.MeshStandardMaterial({ color: '#b91c1c', roughness: 0.45 }));
  popBase.position.set(-14.8, 1.54, 18.0);
  const popGlass = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.15, 1.08), glassMat);
  popGlass.position.set(-14.8, 2.38, 18.0);
  const popRoof = new THREE.Mesh(new THREE.ConeGeometry(1.08, 0.55, 4), new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4 }));
  popRoof.rotation.y = Math.PI / 4;
  popRoof.position.set(-14.8, 3.22, 18.0);
  snackShop.add(popBase, popGlass, popRoof);

  const puffMat = new THREE.MeshStandardMaterial({ color: '#fde047', roughness: 0.75 });
  for (let k = 0; k < 8; k++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), puffMat);
    puff.position.set(-14.8 + ((k % 3) - 1) * 0.28, 2.0 + Math.floor(k / 3) * 0.22, 18.0 + (k % 2 === 0 ? 0.18 : -0.18));
    snackShop.add(puff);
  }

  const shelfBack = new THREE.Mesh(new THREE.BoxGeometry(5.8, 2.8, 0.35), woodMat);
  shelfBack.position.set(-13.0, 1.4, 20.8);
  snackShop.add(shelfBack);
  const snackColors = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981', '#ec4899'];
  for (let sy = 0; sy < 3; sy++) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.1, 0.85), goldMat);
    board.position.set(-13.0, 0.7 + sy * 0.85, 20.45);
    snackShop.add(board);
    for (let sx = 0; sx < 6; sx++) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.45, 0.45),
        new THREE.MeshStandardMaterial({ color: snackColors[(sy + sx) % snackColors.length], roughness: 0.5 })
      );
      box.position.set(-15.1 + sx * 0.84, 0.98 + sy * 0.85, 20.4);
      snackShop.add(box);
    }
  }
  scene.add(snackShop);

  const snackTag = document.createElement('div');
  snackTag.className = 'floating-tag';
  snackTag.innerHTML = '<div class="sign-title">🍿 爆米花零食店</div><div class="sign-sub">按 E 拿取</div>';
  labelsLayer.appendChild(snackTag);

  const wcGroup = new THREE.Group();
  const wcTileMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.35 });
  const wcPartMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 });
  const wcDoorMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.42, metalness: 0.25 });

  const wcBackWall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.6, 0.3), wcTileMat);
  wcBackWall.position.set(14.8, 1.8, 21.8);
  const wcLeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.6, 6.2), wcTileMat);
  wcLeftWall.position.set(11.0, 1.8, 18.8);

  const wcCeiling = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.28, 7.2), wcTileMat);
  wcCeiling.position.set(15.35, 3.74, 18.5);
  const wcCeilingTrim = new THREE.Mesh(new THREE.BoxGeometry(8.95, 0.14, 0.25), goldMat);
  wcCeilingTrim.position.set(15.35, 3.62, 14.95);
  const wcLampPanel = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.08, 1.4),
    new THREE.MeshBasicMaterial({ color: '#fef9c3' })
  );
  wcLampPanel.position.set(14.8, 3.58, 18.2);

  const wcDiv1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.5, 2.8), wcPartMat);
  wcDiv1.position.set(13.5, 1.25, 20.3);
  const wcDiv2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.5, 2.8), wcPartMat);
  wcDiv2.position.set(16.0, 1.25, 20.3);
  const wcDoorFrame1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.24), goldMat);
  wcDoorFrame1.position.set(12.25, 2.55, 18.9);
  const wcDoorFrame2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.24), goldMat);
  wcDoorFrame2.position.set(14.75, 2.55, 18.9);

  [12.25, 14.75].forEach(function (dx) {
    const stallDoor = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.25, 0.08), wcDoorMat);
    stallDoor.position.set(dx, 1.25, 18.9);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.14), goldMat);
    handle.position.set(dx + 0.42, 1.18, 18.95);
    wcGroup.add(stallDoor, handle);
  });

  const vanBase = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.9, 0.95), wcPartMat);
  vanBase.position.set(14.8, 0.45, 15.8);
  const vanTop = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.12, 1.05), wcTileMat);
  vanTop.position.set(14.8, 0.95, 15.8);
  const faucet = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.35, 10), goldMat);
  faucet.position.set(14.8, 1.18, 16.05);
  const soapBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.28, 12), new THREE.MeshStandardMaterial({ color: '#38bdf8' }));
  soapBottle.position.set(13.7, 1.14, 15.85);
  const mirrorGlass = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.35, 0.08), glassMat);
  mirrorGlass.position.set(14.8, 2.05, 15.4);
  const mirrorBorder = new THREE.Mesh(new THREE.BoxGeometry(3.64, 1.48, 0.06), goldMat);
  mirrorBorder.position.set(14.8, 2.05, 15.36);

  wcGroup.add(
    wcBackWall, wcLeftWall, wcCeiling, wcCeilingTrim, wcLampPanel,
    wcDiv1, wcDiv2, wcDoorFrame1, wcDoorFrame2,
    vanBase, vanTop, faucet, soapBottle, mirrorGlass, mirrorBorder
  );
  scene.add(wcGroup);

  const wcTag = document.createElement('div');
  wcTag.className = 'floating-tag';
  wcTag.innerHTML = '<div class="sign-title">🚻 洗手間</div>';
  labelsLayer.appendChild(wcTag);

  const supportWallMat = new THREE.MeshStandardMaterial({ color: '#1b2030', roughness: 0.65, metalness: 0.2 });
  const supportTrimMat = new THREE.MeshStandardMaterial({ color: '#2b0912', roughness: 0.8 });

  const leftSupportW = DOOR_X0 - CTRL2_X0;
  const underSupportMain = new THREE.Mesh(
    new THREE.BoxGeometry(leftSupportW, CTRL2_Y - 0.25, CTRL2_Z1 - CTRL2_Z0),
    supportWallMat
  );
  underSupportMain.position.set(CTRL2_X0 + leftSupportW / 2, (CTRL2_Y - 0.25) / 2, (CTRL2_Z0 + CTRL2_Z1) / 2);

  const underVelvetFront = new THREE.Mesh(
    new THREE.BoxGeometry(leftSupportW - 0.6, CTRL2_Y - 0.6, 0.16),
    supportTrimMat
  );
  underVelvetFront.position.set(CTRL2_X0 + leftSupportW / 2, (CTRL2_Y - 0.25) / 2, CTRL2_Z0 - 0.04);

  [-8.3, -4.1, 0.1, DOOR_X0 - 0.16].forEach(function (px) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.32, CTRL2_Y - 0.25, 0.36), goldMat);
    pillar.position.set(px, (CTRL2_Y - 0.25) / 2, CTRL2_Z0 - 0.05);
    scene.add(pillar);
  });

  const rightSupportW = CTRL2_X1 - DOOR_X1;
  const underSupportRight = new THREE.Mesh(
    new THREE.BoxGeometry(rightSupportW, CTRL2_Y - 0.25, CTRL2_Z1 - CTRL2_Z0),
    supportWallMat
  );
  underSupportRight.position.set(DOOR_X1 + rightSupportW / 2, (CTRL2_Y - 0.25) / 2, (CTRL2_Z0 + CTRL2_Z1) / 2);

  const underPillarR = new THREE.Mesh(new THREE.BoxGeometry(0.32, CTRL2_Y - 0.25, 0.36), goldMat);
  underPillarR.position.set(DOOR_X1 + 0.16, (CTRL2_Y - 0.25) / 2, CTRL2_Z0 - 0.05);

  scene.add(underSupportMain, underVelvetFront, underSupportRight, underPillarR);

  const ctrlFloor = new THREE.Mesh(
    new THREE.BoxGeometry(CTRL2_X1 - CTRL2_X0, 0.5, CTRL2_Z1 - CTRL2_Z0),
    woodMat
  );
  ctrlFloor.position.set((CTRL2_X0 + CTRL2_X1) / 2, CTRL2_Y - 0.25, (CTRL2_Z0 + CTRL2_Z1) / 2);
  scene.add(ctrlFloor);

  const PROJECTOR_CAM_POS = new THREE.Vector3(0, CTRL2_Y + 2.2, CTRL2_Z0 - 0.55);
  const projGroup = new THREE.Group();
  const projBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.72, 1.3),
    new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.75, roughness: 0.25 })
  );
  projBody.position.set(0, CTRL2_Y + 2.2, CTRL2_Z0 + 0.45);
  const projTrim = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 1.36), goldMat);
  projTrim.position.set(0, CTRL2_Y + 2.58, CTRL2_Z0 + 0.45);
  const projLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.28, 0.45, 18),
    new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.85, roughness: 0.2 })
  );
  projLens.rotation.x = Math.PI / 2;
  projLens.position.set(0, CTRL2_Y + 2.2, CTRL2_Z0 - 0.25);
  const projGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.05, 18),
    new THREE.MeshBasicMaterial({ color: '#38bdf8' })
  );
  projGlass.rotation.x = Math.PI / 2;
  projGlass.position.set(0, CTRL2_Y + 2.2, CTRL2_Z0 - 0.48);
  projGroup.add(projBody, projTrim, projLens, projGlass);
  scene.add(projGroup);

  (function buildSecondFloorRamp() {
    const sx = STAIR2_X_KEEP;
    const dz = STAIR2_Z1 - STAIR2_Z0;
    const rampLen = Math.hypot(dz, CTRL2_Y);
    const rampAng = Math.atan2(CTRL2_Y, dz);

    const topCarpet = new THREE.Mesh(new THREE.BoxGeometry(STAIR2_WIDTH + 0.04, 0.14, rampLen), carpetMat);
    topCarpet.position.set(sx, CTRL2_Y / 2 + 0.04, (STAIR2_Z0 + STAIR2_Z1) / 2);
    topCarpet.rotation.x = -rampAng;
    scene.add(topCarpet);

    for (let s = 0; s < 16; s++) {
      const t = (s + 0.5) / 16;
      const sz = STAIR2_Z0 + t * dz;
      const sy = t * CTRL2_Y;
      const tread = new THREE.Mesh(new THREE.BoxGeometry(STAIR2_WIDTH + 0.04, 0.07, 0.18), goldMat);
      tread.position.set(sx, sy + 0.1, sz);
      scene.add(tread);
    }
  })();

  const boothH = 4.5;
  const boothMidY = CTRL2_Y + boothH / 2;
  const boothLeftWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, boothH, CTRL2_Z1 - CTRL2_Z0), woodMat);
  boothLeftWall.position.set(CTRL2_X0, boothMidY, (CTRL2_Z0 + CTRL2_Z1) / 2);
  const boothRightWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, boothH, CTRL2_Z1 - CTRL2_Z0), woodMat);
  boothRightWall.position.set(CTRL2_X1, boothMidY, (CTRL2_Z0 + CTRL2_Z1) / 2);
  const boothBackWall = new THREE.Mesh(new THREE.BoxGeometry(CTRL2_X1 - CTRL2_X0 + 0.5, boothH, 0.45), woodMat);
  boothBackWall.position.set(0, boothMidY, CTRL2_Z1);
  const boothRoof = new THREE.Mesh(
    new THREE.BoxGeometry(CTRL2_X1 - CTRL2_X0 + 0.8, 0.4, CTRL2_Z1 - CTRL2_Z0 + 0.8),
    woodMat
  );
  boothRoof.position.set(0, CTRL2_Y + boothH + 0.2, (CTRL2_Z0 + CTRL2_Z1) / 2);

  const leftFrontW = DOOR_X0 - CTRL2_X0;
  const rightFrontW = CTRL2_X1 - DOOR_X1;
  const fWallLowL = new THREE.Mesh(new THREE.BoxGeometry(leftFrontW, 1.2, 0.36), woodMat);
  fWallLowL.position.set(CTRL2_X0 + leftFrontW / 2, CTRL2_Y + 0.6, CTRL2_Z0);
  const fWinL = new THREE.Mesh(new THREE.BoxGeometry(leftFrontW, 2.3, 0.12), glassMat);
  fWinL.position.set(CTRL2_X0 + leftFrontW / 2, CTRL2_Y + 2.35, CTRL2_Z0);
  const fWallLowR = new THREE.Mesh(new THREE.BoxGeometry(rightFrontW, 3.5, 0.36), woodMat);
  fWallLowR.position.set(DOOR_X1 + rightFrontW / 2, CTRL2_Y + 1.75, CTRL2_Z0);
  const fHeader = new THREE.Mesh(new THREE.BoxGeometry(CTRL2_X1 - CTRL2_X0, 1.0, 0.36), woodMat);
  fHeader.position.set(0, CTRL2_Y + boothH - 0.5, CTRL2_Z0);

  const doorFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.5, 0.42), goldMat);
  doorFrameL.position.set(DOOR_X0, CTRL2_Y + 1.75, CTRL2_Z0);
  const doorFrameR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.5, 0.42), goldMat);
  doorFrameR.position.set(DOOR_X1, CTRL2_Y + 1.75, CTRL2_Z0);
  const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(STAIR2_WIDTH + 0.14, 0.16, 0.42), goldMat);
  doorFrameTop.position.set(STAIR2_X_KEEP, CTRL2_Y + 3.45, CTRL2_Z0);

  const doorPivot = new THREE.Group();
  doorPivot.position.set(DOOR_X0 + 0.06, CTRL2_Y, CTRL2_Z0);
  const doorW = DOOR_X1 - DOOR_X0 - 0.12;
  const doorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(doorW, 3.4, 0.15),
    new THREE.MeshStandardMaterial({ color: '#7f1d1d', roughness: 0.45 })
  );
  doorMesh.position.set(doorW / 2, 1.7, 0);
  const doorGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(doorW - 0.18, 3.15, 0.18), goldMat);
  doorGoldTrim.position.set(doorW / 2, 1.7, 0);
  const doorGlassInset = new THREE.Mesh(
    new THREE.BoxGeometry(doorW - 0.34, 2.95, 0.2),
    new THREE.MeshStandardMaterial({ color: '#5c0f18', roughness: 0.4 })
  );
  doorGlassInset.position.set(doorW / 2, 1.7, 0);
  doorPivot.add(doorMesh, doorGoldTrim, doorGlassInset);

  scene.add(
    boothLeftWall, boothRightWall, boothBackWall, boothRoof,
    fWallLowL, fWinL, fWallLowR, fHeader,
    doorFrameL, doorFrameR, doorFrameTop, doorPivot
  );

  const BOOTH_CONSOLE_POS = { x: -1.5, y: CTRL2_Y, z: 14.2, r: 6.2 };
  const consoleDesk = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 1.05, 1.1),
    new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.65, roughness: 0.3 })
  );
  consoleDesk.position.set(-1.5, CTRL2_Y + 0.525, 14.2);
  const consoleTrim = new THREE.Mesh(new THREE.BoxGeometry(4.28, 0.08, 1.18), goldMat);
  consoleTrim.position.set(-1.5, CTRL2_Y + 1.06, 14.2);
  const ytMonitor = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.78, 0.08), new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
  ytMonitor.position.set(-2.3, CTRL2_Y + 1.5, 14.1);
  const lightSwitchBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.24, 0.45),
    new THREE.MeshStandardMaterial({ color: '#eab308', emissive: '#ca8a04', emissiveIntensity: 0.45 })
  );
  lightSwitchBox.position.set(-0.5, CTRL2_Y + 1.2, 14.2);
  scene.add(consoleDesk, consoleTrim, ytMonitor, lightSwitchBox);

  const boothTag = document.createElement('div');
  boothTag.className = 'floating-tag';
  boothTag.innerHTML = '<div class="sign-title">🎛️ 主控台</div><div class="sign-sub">按 E 操作</div>';
  labelsLayer.appendChild(boothTag);

  const casinoFloor = new THREE.Mesh(
    new THREE.BoxGeometry(CASINO_X_MAX - CASINO_X_MIN, 0.6, CASINO_Z_MAX - CASINO_Z_MIN),
    new THREE.MeshStandardMaterial({ color: '#0a291f', roughness: 0.35, metalness: 0.35 })
  );
  casinoFloor.position.set((CASINO_X_MIN + CASINO_X_MAX) / 2, -0.3, (CASINO_Z_MIN + CASINO_Z_MAX) / 2);

  const casinoRunner = new THREE.Mesh(
    new THREE.BoxGeometry(18.0, 0.04, 3.6),
    new THREE.MeshStandardMaterial({ color: '#991b1b', roughness: 0.7 })
  );
  casinoRunner.position.set(31.5, 0.02, 6.0);

  const casinoCeiling = new THREE.Mesh(
    new THREE.BoxGeometry(CASINO_X_MAX - CASINO_X_MIN + 0.8, 0.6, CASINO_Z_MAX - CASINO_Z_MIN + 0.8),
    woodMat
  );
  casinoCeiling.position.set((CASINO_X_MIN + CASINO_X_MAX) / 2, 14.0, (CASINO_Z_MIN + CASINO_Z_MAX) / 2);

  const casinoWallN = new THREE.Mesh(new THREE.BoxGeometry(CASINO_X_MAX - CASINO_X_MIN + 0.8, 14.0, 0.6), woodMat);
  casinoWallN.position.set((CASINO_X_MIN + CASINO_X_MAX) / 2, 7.0, CASINO_Z_MIN - 0.3);
  const casinoWallS = new THREE.Mesh(new THREE.BoxGeometry(CASINO_X_MAX - CASINO_X_MIN + 0.8, 14.0, 0.6), woodMat);
  casinoWallS.position.set((CASINO_X_MIN + CASINO_X_MAX) / 2, 7.0, CASINO_Z_MAX + 0.3);
  const casinoWallE = new THREE.Mesh(new THREE.BoxGeometry(0.6, 14.0, CASINO_Z_MAX - CASINO_Z_MIN + 0.8), woodMat);
  casinoWallE.position.set(CASINO_X_MAX + 0.3, 7.0, (CASINO_Z_MIN + CASINO_Z_MAX) / 2);

  const casinoWallWN = new THREE.Mesh(new THREE.BoxGeometry(0.6, 14.0, PASSAGE_Z_MIN - CASINO_Z_MIN + 0.3), woodMat);
  casinoWallWN.position.set(CASINO_X_MIN, 7.0, (CASINO_Z_MIN + PASSAGE_Z_MIN) / 2);
  const casinoWallWS = new THREE.Mesh(new THREE.BoxGeometry(0.6, 14.0, CASINO_Z_MAX - PASSAGE_Z_MAX + 0.3), woodMat);
  casinoWallWS.position.set(CASINO_X_MIN, 7.0, (PASSAGE_Z_MAX + CASINO_Z_MAX) / 2);
  const casinoEntryHeader = new THREE.Mesh(new THREE.BoxGeometry(0.9, 10.2, PASSAGE_Z_MAX - PASSAGE_Z_MIN), woodMat);
  casinoEntryHeader.position.set(CASINO_X_MIN, 8.9, (PASSAGE_Z_MIN + PASSAGE_Z_MAX) / 2);

  const doorArchTop = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.45, PASSAGE_Z_MAX - PASSAGE_Z_MIN + 0.4), goldMat);
  doorArchTop.position.set(CASINO_X_MIN, 3.85, (PASSAGE_Z_MIN + PASSAGE_Z_MAX) / 2);

  const doorHalfW = (PASSAGE_Z_MAX - PASSAGE_Z_MIN) * 0.46;
  const eDoorLeafN = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.5, doorHalfW), glassMat);
  const eDoorFrameN = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.5, 0.1), goldMat);
  eDoorLeafN.add(eDoorFrameN);
  eDoorLeafN.position.set(CASINO_X_MIN, 1.75, PASSAGE_Z_MIN + doorHalfW / 2);

  const eDoorLeafS = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.5, doorHalfW), glassMat);
  const eDoorFrameS = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.5, 0.1), goldMat);
  eDoorLeafS.add(eDoorFrameS);
  eDoorLeafS.position.set(CASINO_X_MIN, 1.75, PASSAGE_Z_MAX - doorHalfW / 2);

  const casinoNeonSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 1.15, 8.2),
    new THREE.MeshBasicMaterial({ color: '#facc15' })
  );
  casinoNeonSign.position.set(21.05, 6.2, 6.0);

  scene.add(
    casinoFloor, casinoRunner, casinoCeiling, casinoWallN, casinoWallS, casinoWallE,
    casinoWallWN, casinoWallWS, casinoEntryHeader, doorArchTop, eDoorLeafN, eDoorLeafS, casinoNeonSign
  );

  const CASINO_WALL_SCREEN_X = CASINO_X_MAX - 0.08;
  const CASINO_WALL_SCREEN_Y = 6.2;
  const CASINO_WALL_SCREEN_Z = 6.0;
  const CASINO_SCREEN_W_3D = 16.4;
  const CASINO_SCREEN_H_3D = 8.6;

  const cFrameTop = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.4, CASINO_SCREEN_W_3D + 0.8), goldMat);
  cFrameTop.position.set(CASINO_WALL_SCREEN_X - 0.05, CASINO_WALL_SCREEN_Y + CASINO_SCREEN_H_3D / 2 + 0.2, CASINO_WALL_SCREEN_Z);
  const cFrameBot = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.4, CASINO_SCREEN_W_3D + 0.8), goldMat);
  cFrameBot.position.set(CASINO_WALL_SCREEN_X - 0.05, CASINO_WALL_SCREEN_Y - CASINO_SCREEN_H_3D / 2 - 0.2, CASINO_WALL_SCREEN_Z);
  const cFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.45, CASINO_SCREEN_H_3D + 0.8, 0.4), goldMat);
  cFrameL.position.set(CASINO_WALL_SCREEN_X - 0.05, CASINO_WALL_SCREEN_Y, CASINO_WALL_SCREEN_Z - CASINO_SCREEN_W_3D / 2 - 0.2);
  const cFrameR = new THREE.Mesh(new THREE.BoxGeometry(0.45, CASINO_SCREEN_H_3D + 0.8, 0.4), goldMat);
  cFrameR.position.set(CASINO_WALL_SCREEN_X - 0.05, CASINO_WALL_SCREEN_Y, CASINO_WALL_SCREEN_Z + CASINO_SCREEN_W_3D / 2 + 0.2);
  scene.add(cFrameTop, cFrameBot, cFrameL, cFrameR);

  const centerBoardEl = document.createElement('div');
  centerBoardEl.className = 'casino-center-board';
  centerBoardEl.innerHTML =
    '<div class="ccb-top">' +
      '<div class="ccb-title">🎰 皇家賭場 · 即時排名與賭王大螢幕</div>' +
      '<div class="ccb-reset-info" id="ccb-reset-timer">空場重算倒數：120s</div>' +
    '</div>' +
    '<div class="ccb-grid">' +
      '<div class="ccb-king-spotlight">' +
        '<div>' +
          '<div class="ccb-king-badge">👑 本場賭王特寫（CHIP KING）</div>' +
          '<div class="ccb-king-avatar-row">' +
            '<div class="ccb-king-avatar" id="ccb-king-avatar">👑</div>' +
            '<div class="ccb-king-name" id="ccb-king-name">等待入場</div>' +
          '</div>' +
          '<div class="ccb-king-chips" id="ccb-king-chips">$5,000</div>' +
        '</div>' +
        '<div class="ccb-king-sub" id="ccb-king-meta">目前全場籌碼第一名 · 賭場無人滿 2 分鐘自動重算</div>' +
      '</div>' +
      '<div class="ccb-rank-box">' +
        '<div class="ccb-rank-title">🏆 賭場籌碼即時排名</div>' +
        '<div class="ccb-rank-list" id="ccb-rank-list">' +
          '<div class="ccb-rank-item top1"><span>👑 #1 等待入場</span><span>$5,000</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="ccb-rules-box">' +
        '<div class="ccb-rules-title">📜 賭場現場即時狀況與規則</div>' +
        '<div class="ccb-live-status" id="ccb-live-table-status">目前各賭桌：全部 AI 荷官待機中</div>' +
        '<div class="ccb-rule-line">• <b>21點：</b>A 可計 1 或 11 點，起手 21 點賠 1.5 倍；AI 荷官低於 17 點必須補牌。</div>' +
        '<div class="ccb-rule-line">• <b>三張撲克：</b>同花順 &gt; 三條 &gt; 順子 &gt; 同花 &gt; 一對 &gt; 高牌，勝出贏等額籌碼。</div>' +
      '</div>' +
    '</div>' +
    '<div class="ccb-bottom-bar">' +
      '<span id="ccb-casino-pop">目前賭場人數：0 人</span>' +
      '<span id="ccb-cycle-count">統計重算次數：第 1 輪</span>' +
    '</div>';

  const cssCasinoBoard = new THREE.CSS3DObject(centerBoardEl);
  cssCasinoBoard.position.set(CASINO_WALL_SCREEN_X, CASINO_WALL_SCREEN_Y, CASINO_WALL_SCREEN_Z);
  cssCasinoBoard.rotation.y = -Math.PI / 2;
  cssCasinoBoard.scale.set(0.01, 0.01, 0.01);
  cssScene.add(cssCasinoBoard);

  const casinoHoleMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(CASINO_SCREEN_W_3D, CASINO_SCREEN_H_3D),
    holeMat
  );
  casinoHoleMesh.position.set(CASINO_WALL_SCREEN_X, CASINO_WALL_SCREEN_Y, CASINO_WALL_SCREEN_Z);
  casinoHoleMesh.rotation.y = -Math.PI / 2;
  scene.add(casinoHoleMesh);

  const CASINO_DISCO_CTRL_POS = { x: 31.5, z: 6.0, r: 3.4 };
  const discoPedestal = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 1.0, 0.9),
    new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.65, roughness: 0.3 })
  );
  discoPedestal.position.set(31.5, 0.5, 6.0);
  const discoPedestalTop = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.98), goldMat);
  discoPedestalTop.position.set(31.5, 1.02, 6.0);
  const discoPanelBtn = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.16, 0.5),
    new THREE.MeshBasicMaterial({ color: '#38bdf8' })
  );
  discoPanelBtn.position.set(31.5, 1.12, 6.0);
  scene.add(discoPedestal, discoPedestalTop, discoPanelBtn);

  const discoCtrlTag = document.createElement('div');
  discoCtrlTag.className = 'floating-tag';
  discoCtrlTag.innerHTML = '<div class="sign-title">🌈 燈控台</div><div class="sign-sub">按 E 切換</div>';
  discoCtrlTag.style.display = 'none';
  labelsLayer.appendChild(discoCtrlTag);

  const discoStrips = [];
  function createDiscoStrip(w, h, d, x, y, z) {
    const mat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    bar.position.set(x, y, z);
    scene.add(bar);
    discoStrips.push(bar);
  }
  createDiscoStrip(14.0, 0.24, 0.24, 31.5, 10.5, -5.5);
  createDiscoStrip(14.0, 0.24, 0.24, 31.5, 10.5, 15.5);
  createDiscoStrip(0.24, 0.24, 16.0, 23.0, 10.5, 6.0);
  createDiscoStrip(0.24, 0.24, 16.0, 40.0, 10.5, 6.0);

  function makeCapsule(r, len, mat) {
    const g = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 18), mat);
    const top = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), mat);
    const bot = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), mat);
    top.position.y = len * 0.5;
    bot.position.y = -len * 0.5;
    g.add(cyl, top, bot);
    return g;
  }

  const feltGreenMat = new THREE.MeshStandardMaterial({ color: '#065f46', roughness: 0.65 });
  const aiBotMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.4, metalness: 0.3 });

  CASINO_TABLES.forEach(function (t) {
    const tbl = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.9, 1.25), woodMat);
    base.position.y = 0.45;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 1.45), goldMat);
    rail.position.y = 0.94;
    const felt = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.04, 1.2), feltGreenMat);
    felt.position.y = 1.0;
    const signBadge = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.22, 0.14),
      new THREE.MeshBasicMaterial({ color: t.color })
    );
    signBadge.position.set(0, 1.2, -0.55);
    tbl.add(base, rail, felt, signBadge);
    tbl.position.set(t.x, 0, t.z);
    scene.add(tbl);

    const bot = new THREE.Group();
    const bBody = makeCapsule(0.32, 0.32, aiBotMat);
    bBody.position.y = 0.75;
    const bHead = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), new THREE.MeshStandardMaterial({ color: '#f8fafc' }));
    bHead.position.y = 1.42;
    const bHat = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.16, 16), goldMat);
    bHat.position.y = 1.82;
    bot.add(bBody, bHead, bHat);
    bot.position.set(t.x, 0, t.z - 1.15);
    scene.add(bot);

    const tag = document.createElement('div');
    tag.className = 'floating-tag';
    tag.innerHTML = '<div class="sign-title">🤖 ' + t.shortLabel + '</div><div class="sign-sub">按 E 賭桌</div>';
    tag.style.display = 'none';
    labelsLayer.appendChild(tag);
    t.tagEl = tag;
  });

  const passageTag = document.createElement('div');
  passageTag.className = 'floating-tag';
  passageTag.innerHTML = '<div class="sign-title">🎰 皇家賭場</div>';
  labelsLayer.appendChild(passageTag);

  function createCharacter(name, color, hatId, hideTag) {
    const root = new THREE.Group();
    const rig = new THREE.Group();
    root.add(rig);

    const bodyMat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.4 });
    const body = makeCapsule(0.38, 0.36, bodyMat);
    body.position.y = 0.82;
    rig.add(body);

    const handL = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), bodyMat);
    const handR = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), bodyMat);
    handL.position.set(-0.48, 0.82, 0.05);
    handR.position.set(0.48, 0.82, 0.05);
    rig.add(handL, handR);

    const bucketGroup = new THREE.Group();
    bucketGroup.visible = false;
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.28, 14), new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.6 }));
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 12), new THREE.MeshStandardMaterial({ color: '#fef08a', roughness: 0.8 }));
    puff.position.y = 0.16;
    bucketGroup.add(cup, puff);
    bucketGroup.position.set(0.46, 0.96, 0.28);
    rig.add(bucketGroup);

    const footMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 });
    const footL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), footMat);
    const footR = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), footMat);
    footL.position.set(-0.2, 0.15, 0.06);
    footR.position.set(0.2, 0.15, 0.06);
    rig.add(footL, footR);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 22, 22), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 }));
    head.position.y = 1.56;
    rig.add(head);

    const eyeMat = new THREE.MeshBasicMaterial({ color: '#0f172a' });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), eyeMat);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), eyeMat);
    eyeL.position.set(-0.16, 1.6, 0.43);
    eyeR.position.set(0.16, 1.6, 0.43);
    rig.add(eyeL, eyeR);

    const hatMat = new THREE.MeshStandardMaterial({ color: color, emissive: color, emissiveIntensity: 0.25 });
    if (hatId === 'cap') {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.18, 18), hatMat);
      cap.position.set(0, 2.02, 0);
      const brim = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.05, 0.34), hatMat);
      brim.position.set(0, 1.96, 0.38);
      rig.add(cap, brim);
    } else if (hatId === 'halo') {
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 10, 28), new THREE.MeshBasicMaterial({ color: '#facc15' }));
      halo.rotation.x = Math.PI / 2;
      halo.position.set(0, 2.22, 0);
      rig.add(halo);
    } else if (hatId === 'bunny') {
      const earL = makeCapsule(0.08, 0.3, hatMat);
      const earR = makeCapsule(0.08, 0.3, hatMat);
      earL.position.set(-0.18, 2.15, 0);
      earR.position.set(0.18, 2.15, 0);
      rig.add(earL, earR);
    } else if (hatId === 'crown') {
      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.18, 0.22, 6),
        new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.35 })
      );
      crown.position.set(0, 2.12, 0);
      rig.add(crown);
    }

    let tagEl = null;
    if (!hideTag) {
      tagEl = document.createElement('div');
      tagEl.className = 'floating-tag';
      tagEl.innerHTML = '<div class="bubble-tag" style="display:none;"></div><div class="name-tag">' + name + '</div>';
      labelsLayer.appendChild(tagEl);
    }

    return {
      group: root, rig: rig, handL: handL, handR: handR, footL: footL, footR: footR,
      bucketGroup: bucketGroup, hasPopcorn: false, isSitting: false, seatIndex: -1,
      tagEl: tagEl,
      bubbleEl: tagEl ? tagEl.querySelector('.bubble-tag') : null,
      nameEl: tagEl ? tagEl.querySelector('.name-tag') : null,
      bubbleTimer: 0, walkPhase: 0, isMoving: false,
      name: name, color: color, hat: hatId, chips: 5000, activeCasinoInfo: '',
      lastSeen: performance.now(), lastTs: 0
    };
  }

  function animateCharacter(char, dt, now) {
    char.bucketGroup.visible = Boolean(char.hasPopcorn);
    if (char.isSitting) {
      char.rig.position.y = -0.22;
      char.footL.position.set(-0.22, 0.35, 0.38);
      char.footR.position.set(0.22, 0.35, 0.38);
      char.handL.position.set(-0.46, 0.78, 0.22);
      char.handR.position.set(0.46, 0.85, 0.26);
      return;
    }
    char.footL.position.y = 0.15;
    char.footR.position.y = 0.15;
    if (char.isMoving) {
      char.walkPhase += dt * 12;
      const s = Math.sin(char.walkPhase);
      char.handL.position.z = 0.05 + s * 0.16;
      char.handR.position.z = char.hasPopcorn ? 0.25 : (0.05 - s * 0.16);
      char.footL.position.z = 0.06 - s * 0.18;
      char.footR.position.z = 0.06 + s * 0.18;
      char.rig.position.y = Math.abs(Math.cos(char.walkPhase)) * 0.06;
    } else {
      char.rig.position.y = Math.sin(now * 0.004) * 0.025;
      char.handL.position.z = 0.05;
      char.handR.position.z = char.hasPopcorn ? 0.25 : 0.05;
      char.footL.position.z = 0.06;
      char.footR.position.z = 0.06;
    }
  }

  const SUITS = [
    { sym: '♠', red: false },
    { sym: '♥', red: true },
    { sym: '♦', red: true },
    { sym: '♣', red: false }
  ];
  const RANKS = [
    { label: 'A', val21: 11, tcpVal: 14 },
    { label: '2', val21: 2,  tcpVal: 2 },
    { label: '3', val21: 3,  tcpVal: 3 },
    { label: '4', val21: 4,  tcpVal: 4 },
    { label: '5', val21: 5,  tcpVal: 5 },
    { label: '6', val21: 6,  tcpVal: 6 },
    { label: '7', val21: 7,  tcpVal: 7 },
    { label: '8', val21: 8,  tcpVal: 8 },
    { label: '9', val21: 9,  tcpVal: 9 },
    { label: '10', val21: 10, tcpVal: 10 },
    { label: 'J', val21: 10, tcpVal: 11 },
    { label: 'Q', val21: 10, tcpVal: 12 },
    { label: 'K', val21: 10, tcpVal: 13 }
  ];

  let shoe = [];
  function shuffleShoe() {
    shoe = [];
    for (let d = 0; d < 6; d++) {
      for (let s = 0; s < SUITS.length; s++) {
        for (let r = 0; r < RANKS.length; r++) {
          shoe.push({
            suit: SUITS[s].sym,
            red: SUITS[s].red,
            label: RANKS[r].label,
            val21: RANKS[r].val21,
            tcpVal: RANKS[r].tcpVal
          });
        }
      }
    }
    for (let i = shoe.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = shoe[i];
      shoe[i] = shoe[j];
      shoe[j] = tmp;
    }
  }
  shuffleShoe();

  function drawCard() {
    if (shoe.length < 24) shuffleShoe();
    return shoe.pop();
  }

  function evalBlackjackInfo(cards) {
    if (!Array.isArray(cards) || cards.length === 0) {
      return { total: 0, isSoft: false, isNatural: false };
    }
    let sum = 0;
    let aceCount = 0;
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      if (c.label === 'A') {
        aceCount += 1;
        sum += 11;
      } else {
        sum += Number(c.val21) || 0;
      }
    }
    while (sum > 21 && aceCount > 0) {
      sum -= 10;
      aceCount -= 1;
    }
    return {
      total: sum,
      isSoft: aceCount > 0 && sum <= 21,
      isNatural: cards.length === 2 && sum === 21
    };
  }

  function evalBlackjack(cards) {
    return evalBlackjackInfo(cards).total;
  }

  function evalThreeCardPoker(cards) {
    if (!Array.isArray(cards) || cards.length !== 3) {
      return { rankOrder: 0, title: '未發牌', score: 0 };
    }
    const sorted = cards.slice().sort(function (a, b) {
      return Number(b.tcpVal) - Number(a.tcpVal);
    });
    const v0 = Number(sorted[0].tcpVal);
    const v1 = Number(sorted[1].tcpVal);
    const v2 = Number(sorted[2].tcpVal);

    const isFlush = (cards[0].suit === cards[1].suit && cards[1].suit === cards[2].suit);
    const isNormalStraight = (v0 === v1 + 1 && v1 === v2 + 1);
    const isWheelStraight = (v0 === 14 && v1 === 3 && v2 === 2);
    const isStraight = isNormalStraight || isWheelStraight;
    const straightTop = isWheelStraight ? 3 : v0;
    const isThreeKind = (v0 === v1 && v1 === v2);

    let isPair = false;
    let pairVal = 0;
    let kickerVal = 0;
    if (v0 === v1 && v1 !== v2) {
      isPair = true;
      pairVal = v0;
      kickerVal = v2;
    } else if (v1 === v2 && v0 !== v1) {
      isPair = true;
      pairVal = v1;
      kickerVal = v0;
    }

    if (isFlush && isStraight) {
      return { rankOrder: 6, title: '同花順', score: 6000000 + straightTop * 100 };
    }
    if (isThreeKind) {
      return { rankOrder: 5, title: '三條', score: 5000000 + v0 * 100 };
    }
    if (isStraight) {
      return { rankOrder: 4, title: '順子', score: 4000000 + straightTop * 100 };
    }
    if (isFlush) {
      return { rankOrder: 3, title: '同花', score: 3000000 + v0 * 10000 + v1 * 100 + v2 };
    }
    if (isPair) {
      return { rankOrder: 2, title: '一對', score: 2000000 + pairVal * 10000 + kickerVal };
    }
    return { rankOrder: 1, title: '高牌', score: 1000000 + v0 * 10000 + v1 * 100 + v2 };
  }

  const aiTableSessions = {};
  function resetAllAiTableSessions() {
    CASINO_TABLES.forEach(function (t) {
      const prev = aiTableSessions[t.id];
      aiTableSessions[t.id] = {
        tableId: t.id,
        gameType: prev ? prev.gameType : 'bj',
        phase: 'idle',
        bet: prev ? prev.bet : 100,
        lockedBet: prev ? prev.lockedBet : 100,
        pHand: [],
        dHand: [],
        hideDealerCard: false,
        statusText: 'AI 機器人荷官已就緒：選擇下注金額並按「下注並發牌」開始！'
      };
    });
  }
  resetAllAiTableSessions();

  let activeCasinoTable = null;
  const casinoModal = document.getElementById('casino-modal');
  const chipPill = document.getElementById('chip-pill');

  function getMyActiveCasinoInfo() {
    if (!activeCasinoTable || casinoModal.style.display !== 'flex') return '';
    const st = aiTableSessions[activeCasinoTable.id];
    if (!st) return '';
    const gLabel = st.gameType === 'bj' ? '21點' : '三張撲克';
    if (st.phase === 'player_turn') {
      return activeCasinoTable.shortLabel + ' 正在玩' + gLabel + '（注 $' + (st.lockedBet || st.bet) + '）';
    }
    return activeCasinoTable.shortLabel + ' 準備玩' + gLabel;
  }

  function updateChipUI() {
    myChips = Math.max(0, Math.floor(myChips));
    if (chipPill) chipPill.textContent = '💰 籌碼：$' + myChips.toLocaleString();
    const bankEl = document.getElementById('casino-bankroll');
    if (bankEl) bankEl.textContent = '💰 你的籌碼：$' + myChips.toLocaleString();
    if (me) me.chips = myChips;
  }

  function renderCardEl(card, hidden) {
    const div = document.createElement('div');
    if (hidden) {
      div.className = 'playing-card back';
      div.textContent = '★';
      return div;
    }
    div.className = 'playing-card' + (card.red ? ' red' : '');
    div.innerHTML = '<span>' + card.label + '</span><span>' + card.suit + '</span>';
    return div;
  }

  function settleAiRound(st, outcome, note, payoutMult) {
    st.phase = 'idle';
    st.hideDealerCard = false;
    const betAmt = st.lockedBet || st.bet || 100;
    const mult = typeof payoutMult === 'number' ? payoutMult : 2;
    if (outcome === 'win') {
      myChips += Math.floor(betAmt * mult);
      updateChipUI();
      st.statusText = note;
    } else if (outcome === 'lose') {
      updateChipUI();
      st.statusText = note;
    } else {
      myChips += betAmt;
      updateChipUI();
      st.statusText = note;
    }
    sendState();
    updateLeaderboardAndCasinoBoard(0);
    renderCasinoUI();
  }

  function compareAndSettleAi(st) {
    st.hideDealerCard = false;
    if (st.gameType === 'bj') {
      const pPts = evalBlackjack(st.pHand);
      const dPts = evalBlackjack(st.dHand);
      if (pPts > 21) {
        settleAiRound(st, 'lose', '💥 玩家爆牌（' + pPts + ' 點），AI 荷官勝出！（輸 $' + st.lockedBet + '）', 2);
      } else if (dPts > 21) {
        settleAiRound(st, 'win', '🎉 AI 荷官爆牌（' + dPts + ' 點），玩家勝出！（贏得 $' + st.lockedBet + '）', 2);
      } else if (pPts > dPts) {
        settleAiRound(st, 'win', '🎉 玩家 ' + pPts + ' 點勝 AI 荷官 ' + dPts + ' 點！（贏得 $' + st.lockedBet + '）', 2);
      } else if (pPts < dPts) {
        settleAiRound(st, 'lose', '🤖 AI 荷官 ' + dPts + ' 點勝玩家 ' + pPts + ' 點！（輸 $' + st.lockedBet + '）', 2);
      } else {
        settleAiRound(st, 'push', '🤝 雙方皆為 ' + pPts + ' 點平手，退回下注 $' + st.lockedBet + '！', 1);
      }
    } else {
      const pRes = evalThreeCardPoker(st.pHand);
      const dRes = evalThreeCardPoker(st.dHand);
      if (pRes.score > dRes.score) {
        settleAiRound(st, 'win', '♠️ 玩家「' + pRes.title + '」勝 AI 荷官「' + dRes.title + '」！（贏得 $' + st.lockedBet + '）', 2);
      } else if (pRes.score < dRes.score) {
        settleAiRound(st, 'lose', '🤖 AI 荷官「' + dRes.title + '」勝玩家「' + pRes.title + '」！（輸 $' + st.lockedBet + '）', 2);
      } else {
        settleAiRound(st, 'push', '🤝 雙方皆為「' + pRes.title + '」平手，退回下注 $' + st.lockedBet + '！', 1);
      }
    }
  }

  function executeAiDealerDrawAndSettle(st) {
    st.hideDealerCard = false;
    if (st.gameType === 'bj') {
      let dInfo = evalBlackjackInfo(st.dHand);
      while (dInfo.total < 17) {
        st.dHand.push(drawCard());
        dInfo = evalBlackjackInfo(st.dHand);
      }
    }
    compareAndSettleAi(st);
  }

  function startAiDeal(st) {
    st.pHand = [];
    st.dHand = [];
    if (st.gameType === 'bj') {
      st.pHand.push(drawCard(), drawCard());
      st.dHand.push(drawCard(), drawCard());
      const pInfo = evalBlackjackInfo(st.pHand);
      const dInfo = evalBlackjackInfo(st.dHand);
      if (pInfo.isNatural || dInfo.isNatural) {
        st.hideDealerCard = false;
        if (pInfo.isNatural && dInfo.isNatural) {
          settleAiRound(st, 'push', '🤝 雙方皆起手 Blackjack（21點），平手退注 $' + st.lockedBet + '！', 1);
        } else if (pInfo.isNatural) {
          const winProfit = Math.floor(st.lockedBet * 1.5);
          settleAiRound(st, 'win', '🃏 玩家起手 Blackjack（21點），1.5 倍賠付贏得 $' + winProfit + '！', 2.5);
        } else {
          settleAiRound(st, 'lose', '🤖 AI 荷官起手 Blackjack（21點），莊家勝出！', 2);
        }
        return;
      }
      st.phase = 'player_turn';
      st.hideDealerCard = true;
      st.statusText = '已發牌（目前 ' + pInfo.total + ' 點）— 請按「要牌 (H)」或「停牌 (S)」。';
    } else {
      st.pHand.push(drawCard(), drawCard(), drawCard());
      st.dHand.push(drawCard(), drawCard(), drawCard());
      const pEval = evalThreeCardPoker(st.pHand);
      st.phase = 'player_turn';
      st.hideDealerCard = true;
      st.statusText = '已發三張撲克（你的牌型：' + pEval.title + '）— 請按「亮牌並比牌」。';
    }
    sendState();
    updateLeaderboardAndCasinoBoard(0);
    renderCasinoUI();
  }

  function renderCasinoUI() {
    if (!activeCasinoTable || casinoModal.style.display !== 'flex') return;
    const st = aiTableSessions[activeCasinoTable.id];
    const pNameDisp = me ? me.name : '玩家';

    document.getElementById('casino-table-title').textContent = '🤖 ' + activeCasinoTable.name;
    document.getElementById('casino-seats-info').textContent = '莊家：AI 機器人荷官 · 玩家：' + pNameDisp;
    updateChipUI();

    const isPlayingRound = st.phase !== 'idle';
    document.getElementById('game-bj-btn').disabled = isPlayingRound;
    document.getElementById('game-tcp-btn').disabled = isPlayingRound;
    document.getElementById('game-bj-btn').classList.toggle('active', st.gameType === 'bj');
    document.getElementById('game-tcp-btn').classList.toggle('active', st.gameType === 'tcp');

    document.querySelectorAll('[data-bet]').forEach(function (b) {
      b.disabled = isPlayingRound;
      b.classList.toggle('active', Number(b.getAttribute('data-bet')) === st.bet);
    });

    const dBox = document.getElementById('dealer-cards');
    const pBox = document.getElementById('player-cards');
    const dLbl = document.getElementById('dealer-hand-label');
    const pLbl = document.getElementById('player-hand-label');
    dBox.innerHTML = '';
    pBox.innerHTML = '';

    st.dHand.forEach(function (c, idx) {
      dBox.appendChild(renderCardEl(c, st.hideDealerCard && idx === 0));
    });
    st.pHand.forEach(function (c) {
      pBox.appendChild(renderCardEl(c, false));
    });

    if (st.gameType === 'bj') {
      const pInfo = evalBlackjackInfo(st.pHand);
      const pLabelPts = st.pHand.length ? (pInfo.total + ' 點' + (pInfo.isSoft ? '（軟牌）' : '')) : '尚未發牌';
      let dLabelPts = '尚未發牌';
      if (st.dHand.length) {
        if (st.hideDealerCard) {
          const visiblePts = evalBlackjack(st.dHand.slice(1));
          dLabelPts = '明牌 ' + visiblePts + ' 點 + 1 張蓋牌';
        } else {
          dLabelPts = evalBlackjack(st.dHand) + ' 點';
        }
      }
      dLbl.textContent = 'AI 機器人荷官 · 21點：' + dLabelPts;
      pLbl.textContent = pNameDisp + ' · 21點：' + pLabelPts;
    } else {
      const pEval = st.pHand.length === 3 ? evalThreeCardPoker(st.pHand).title : '尚未發牌';
      const dEval = (st.dHand.length === 3 && !st.hideDealerCard)
        ? evalThreeCardPoker(st.dHand).title
        : (st.hideDealerCard ? '3 張蓋牌中' : '尚未發牌');
      dLbl.textContent = 'AI 機器人荷官 · 三張撲克：' + dEval;
      pLbl.textContent = pNameDisp + ' · 三張撲克：' + pEval;
    }

    document.getElementById('casino-status-msg').textContent = st.statusText;

    const actBox = document.getElementById('casino-action-buttons');
    actBox.innerHTML = '';

    if (st.phase === 'idle') {
      const betBtn = document.createElement('button');
      betBtn.type = 'button';
      betBtn.className = 'c-btn c-btn-gold';
      betBtn.textContent = '💵 下注 $' + st.bet + ' 並發牌';
      betBtn.onclick = function () {
        if (st.phase !== 'idle') return;
        if (myChips < st.bet) {
          myChips = 1000;
          updateChipUI();
          addChat('皇家賭場', '籌碼不足，系統已自動補充 $1,000 救濟金！');
        }
        myChips = Math.max(0, myChips - st.bet);
        updateChipUI();
        st.lockedBet = st.bet;
        sendState();
        updateLeaderboardAndCasinoBoard(0);
        startAiDeal(st);
      };
      actBox.appendChild(betBtn);
      return;
    }

    if (st.phase === 'player_turn') {
      if (st.gameType === 'bj') {
        const hitBtn = document.createElement('button');
        hitBtn.type = 'button';
        hitBtn.id = 'bj-hit-btn';
        hitBtn.className = 'c-btn c-btn-green';
        hitBtn.textContent = '➕ 要牌 (H)';
        hitBtn.onclick = function () {
          if (st.phase !== 'player_turn') return;
          st.pHand.push(drawCard());
          const pts = evalBlackjack(st.pHand);
          if (pts > 21) {
            st.hideDealerCard = false;
            settleAiRound(st, 'lose', '💥 玩家要牌後爆牌（' + pts + ' 點），AI 荷官勝出！（輸 $' + st.lockedBet + '）', 2);
          } else if (pts === 21) {
            executeAiDealerDrawAndSettle(st);
          } else {
            st.statusText = '玩家目前 ' + pts + ' 點 — 可繼續按 H 要牌或按 S 停牌。';
            updateLeaderboardAndCasinoBoard(0);
            renderCasinoUI();
          }
        };

        const standBtn = document.createElement('button');
        standBtn.type = 'button';
        standBtn.id = 'bj-stand-btn';
        standBtn.className = 'c-btn c-btn-red';
        standBtn.textContent = '✋ 停牌 (S)';
        standBtn.onclick = function () {
          if (st.phase !== 'player_turn') return;
          executeAiDealerDrawAndSettle(st);
        };

        actBox.appendChild(hitBtn);
        actBox.appendChild(standBtn);
      } else {
        const revealBtn = document.createElement('button');
        revealBtn.type = 'button';
        revealBtn.className = 'c-btn c-btn-green';
        revealBtn.textContent = '🃏 亮牌並與 AI 荷官比牌';
        revealBtn.onclick = function () {
          if (st.phase !== 'player_turn') return;
          executeAiDealerDrawAndSettle(st);
        };
        actBox.appendChild(revealBtn);
      }
    }
  }

  function openCasinoModal(tbl) {
    activeCasinoTable = tbl || CASINO_TABLES[0];
    renderCasinoUI();
    casinoModal.style.display = 'flex';
    keys.clear();
    sendState();
    updateLeaderboardAndCasinoBoard(0);
  }

  function closeCasinoModal() {
    casinoModal.style.display = 'none';
    sendState();
    updateLeaderboardAndCasinoBoard(0);
    renderer.domElement.focus();
  }

  document.getElementById('close-casino-modal').onclick = closeCasinoModal;
  casinoModal.addEventListener('click', function (e) { if (e.target === casinoModal) closeCasinoModal(); });

  document.getElementById('game-bj-btn').onclick = function () {
    if (!activeCasinoTable) return;
    const st = aiTableSessions[activeCasinoTable.id];
    if (st.phase !== 'idle') return;
    st.gameType = 'bj';
    st.pHand = [];
    st.dHand = [];
    st.hideDealerCard = false;
    st.statusText = '已切換為 21點 (Blackjack)，請選擇下注金額並發牌。';
    sendState();
    updateLeaderboardAndCasinoBoard(0);
    renderCasinoUI();
  };

  document.getElementById('game-tcp-btn').onclick = function () {
    if (!activeCasinoTable) return;
    const st = aiTableSessions[activeCasinoTable.id];
    if (st.phase !== 'idle') return;
    st.gameType = 'tcp';
    st.pHand = [];
    st.dHand = [];
    st.hideDealerCard = false;
    st.statusText = '已切換為 三張撲克 (Three Card Poker)，請選擇下注金額並發牌。';
    sendState();
    updateLeaderboardAndCasinoBoard(0);
    renderCasinoUI();
  };

  document.querySelectorAll('[data-bet]').forEach(function (btn) {
    btn.onclick = function () {
      if (!activeCasinoTable) return;
      const st = aiTableSessions[activeCasinoTable.id];
      if (st.phase !== 'idle') return;
      st.bet = Number(btn.getAttribute('data-bet')) || 100;
      sendState();
      updateLeaderboardAndCasinoBoard(0);
      renderCasinoUI();
    };
  });

  const previewBadge = document.getElementById('preview-badge');
  const previewNameLabel = document.getElementById('preview-name-label');
  const previewStyleLabel = document.getElementById('preview-style-label');
  const nickInput = document.getElementById('nick-input');

  function updateStartPreviewCard() {
    previewBadge.style.background = chosenColor;
    previewBadge.textContent = chosenHatIcon;
    previewNameLabel.textContent = nickInput.value.trim() || '影院觀眾';
    previewStyleLabel.textContent = '造型：' + chosenColorName + ' · ' + chosenHatLabel + ' · 初始籌碼 $5,000';
  }
  nickInput.addEventListener('input', updateStartPreviewCard);

  const colorRow = document.getElementById('color-row');
  COLORS.forEach(function (cObj, idx) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'color-dot' + (idx === 0 ? ' active' : '');
    b.style.background = cObj.hex;
    b.style.color = cObj.hex;
    b.onclick = function () {
      document.querySelectorAll('.color-dot').forEach(function (el) { el.classList.remove('active'); });
      b.classList.add('active');
      chosenColor = cObj.hex;
      chosenColorName = cObj.name;
      updateStartPreviewCard();
    };
    colorRow.appendChild(b);
  });

  const hatRow = document.getElementById('hat-row');
  HATS.forEach(function (h, idx) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hat-btn' + (idx === 0 ? ' active' : '');
    b.textContent = h.label;
    b.onclick = function () {
      document.querySelectorAll('.hat-btn').forEach(function (el) { el.classList.remove('active'); });
      b.classList.add('active');
      chosenHat = h.id;
      chosenHatIcon = h.icon;
      chosenHatLabel = h.label;
      updateStartPreviewCard();
    };
    hatRow.appendChild(b);
  });

  const lightBtn = document.getElementById('light-toggle-btn');
  function applyTheaterLights(on, shouldBroadcast) {
    lightsOn = Boolean(on);
    if (lightsOn) {
      scene.background = new THREE.Color('#090c16');
      scene.fog.color.set('#090c16');
      scene.fog.density = 0.0068;
      hemiLight.intensity = 1.15;
      dirLight.intensity = 1.05;
      screenGlowLight.intensity = 2.4;
      cinemaSpotL.intensity = 2.0;
      cinemaSpotR.intensity = 2.0;
      lobbyLight.intensity = 1.8;
      ctrlRoomLight.intensity = 1.8;
      wcCeilingLight.intensity = 1.4;
      snackWarmLight.intensity = 1.5;
      sconceBulbs.forEach(function (b) { b.material.color.set('#fef08a'); });
      lightBtn.textContent = '💡 電影院燈：開';
      if (modalLightBtn) modalLightBtn.textContent = '💡 電影院燈：開';
    } else {
      scene.background = new THREE.Color('#010104');
      scene.fog.color.set('#010104');
      scene.fog.density = 0.011;
      hemiLight.intensity = 0.012;
      dirLight.intensity = 0.0;
      screenGlowLight.intensity = 1.1;
      cinemaSpotL.intensity = 0.0;
      cinemaSpotR.intensity = 0.0;
      lobbyLight.intensity = 0.0;
      ctrlRoomLight.intensity = 0.0;
      wcCeilingLight.intensity = 0.0;
      snackWarmLight.intensity = 0.45;
      sconceBulbs.forEach(function (b) { b.material.color.set('#05070d'); });
      lightBtn.textContent = '🌑 電影院燈：極暗（爆米花微光）';
      if (modalLightBtn) modalLightBtn.textContent = '🌑 電影院燈：極暗';
    }
    setConsoleStatus(lightsOn ? '電影院燈光已開啟' : '電影院已切換為極暗觀影模式');
    if (shouldBroadcast) {
      broadcast({ type: 'lights', on: lightsOn, by: me ? me.name : '觀眾' }, false);
      publishRoomState();
      if (entered) addChat('燈光控制', lightsOn ? '已開啟電影院燈光' : '已切換為電影院極暗模式');
    }
  }
  function toggleTheaterLights() {
    applyTheaterLights(!lightsOn, true);
  }
  lightBtn.addEventListener('click', toggleTheaterLights);
  document.getElementById('booth-light-btn').addEventListener('click', toggleTheaterLights);
  if (modalLightBtn) modalLightBtn.addEventListener('click', toggleTheaterLights);

  const discoToggleBtn = document.getElementById('disco-toggle-btn');
  const shopDiscoBtn = document.getElementById('shop-disco-btn');
  function setDiscoMode(idx, shouldBroadcast) {
    discoModeIdx = idx % DISCO_MODES.length;
    discoToggleBtn.textContent = DISCO_MODES[discoModeIdx].label;
    updateLeaderboardAndCasinoBoard(0);
    if (shouldBroadcast) {
      broadcast({ type: 'disco', mode: discoModeIdx }, false);
      publishRoomState();
      if (entered) addChat('炫彩燈控', '已切換為「' + DISCO_MODES[discoModeIdx].label + '」');
    }
  }
  discoToggleBtn.onclick = function () { setDiscoMode(discoModeIdx + 1, true); };
  shopDiscoBtn.onclick = function () { setDiscoMode(discoModeIdx + 1, true); };

  const myId = 'p_' + Math.random().toString(36).slice(2, 8);
  let me = null;
  const peers = new Map();
  const seenIds = new Set();
  let seq = 0;
  const TOPIC = 'starlight_palace_3d/hall_1/v30';
  const STATE_TOPIC = 'starlight_palace_3d/hall_1/v30_retained_room';
  let mqttClient = null;
  let mqttReady = false;
  const connBadge = document.getElementById('conn-badge');

  let bc = null;
  try { bc = new BroadcastChannel('starlight_palace_bc_v30'); } catch (e) {}

  function broadcast(payload, retainFlag) {
    seq += 1;
    const msg = Object.assign({ senderId: myId, msgId: myId + '_' + seq, ts: Date.now() }, payload);
    const str = JSON.stringify(msg);
    if (mqttClient && mqttReady) {
      try { mqttClient.publish(TOPIC, str, { qos: 0, retain: Boolean(retainFlag) }); } catch (e) {}
    }
    if (bc) {
      try { bc.postMessage(msg); } catch (e) {}
    }
  }

  function publishRoomState() {
    const curTime = activeYtId ? getCurrentVideoTime() : 0;
    const roomPayload = {
      senderId: myId,
      type: 'room_state',
      ts: Date.now(),
      ytId: activeYtId,
      timeSec: curTime,
      lightsOn: lightsOn,
      discoMode: discoModeIdx,
      doorOpen: boothDoorOpen,
      captions: captionsEnabled
    };
    if (mqttClient && mqttReady) {
      try { mqttClient.publish(STATE_TOPIC, JSON.stringify(roomPayload), { qos: 0, retain: true }); } catch (e) {}
    }
    if (bc) {
      try { bc.postMessage(roomPayload); } catch (e) {}
    }
  }

  function sendState() {
    if (!entered || !me) return;
    broadcast({
      type: 'state',
      name: me.name,
      color: me.color,
      hat: chosenHat,
      x: Number(me.group.position.x.toFixed(2)),
      y: Number(me.group.position.y.toFixed(2)),
      z: Number(me.group.position.z.toFixed(2)),
      rot: Number(me.group.rotation.y.toFixed(2)),
      moving: me.isMoving,
      sitting: me.isSitting,
      seatIndex: me.isSitting ? mySeatIndex : -1,
      chips: myChips,
      popcorn: me.hasPopcorn,
      casinoInfo: getMyActiveCasinoInfo()
    }, false);
  }

  function sendWorldSnapshot() {
    if (!entered) return;
    sendState();
    const curSec = activeYtId ? getCurrentVideoTime() : 0;
    broadcast({
      type: 'world',
      ytId: activeYtId,
      timeSec: curSec,
      lightsOn: lightsOn,
      doorOpen: boothDoorOpen,
      discoMode: discoModeIdx,
      vol: currentVolume,
      muted: isMuted,
      captions: captionsEnabled
    }, false);
  }

  function removePeer(id, text) {
    const p = peers.get(id);
    if (!p) return;
    const n = p.name;
    scene.remove(p.group);
    if (p.tagEl) p.tagEl.remove();
    peers.delete(id);
    if (entered) addChat('影院系統', n + text);
  }

  function syncRemoteVideo(ytId, timeSec, notifyText) {
    const elapsed = typeof timeSec === 'number' ? timeSec : 0;
    if (ytId) {
      if (ytId !== activeYtId) {
        castYouTube(ytId, elapsed);
        if (entered && notifyText) addChat('同步控制', notifyText);
      } else if (elapsed > 0 && Math.abs(getCurrentVideoTime() - elapsed) > 3) {
        seekVideoTo(elapsed);
      }
    } else if (activeYtId) {
      stopYouTube();
      if (entered && notifyText) addChat('同步控制', notifyText);
    }
  }

  function handleMsg(msg) {
    if (!msg || msg.senderId === myId) return;
    if (msg.msgId && msg.type !== 'state' && msg.type !== 'room_state') {
      if (seenIds.has(msg.msgId)) return;
      seenIds.add(msg.msgId);
      if (seenIds.size > 300) seenIds.delete(seenIds.values().next().value);
    }

    if (msg.type === 'hello') {
      sendWorldSnapshot();
    } else if (msg.type === 'state') {
      if (!entered) return;
      let p = peers.get(msg.senderId);
      if (!p) {
        p = createCharacter(msg.name || '觀眾', msg.color || '#38bdf8', msg.hat || 'cap', false);
        p.group.position.set(msg.x || 0, msg.y || 0, msg.z || 0);
        scene.add(p.group);
        peers.set(msg.senderId, p);
        addChat('影院系統', (msg.name || '觀眾') + ' 走進了星光影城。');
      }
      if (msg.ts && p.lastTs && msg.ts < p.lastTs) return;
      p.lastTs = msg.ts || Date.now();
      p.name = msg.name || '觀眾';
      p.color = msg.color || '#38bdf8';
      p.hat = msg.hat || 'cap';
      p.targetPos = new THREE.Vector3(msg.x || 0, msg.y || 0, msg.z || 0);
      p.targetRot = msg.rot || 0;
      p.isMoving = Boolean(msg.moving);
      p.isSitting = Boolean(msg.sitting);
      p.seatIndex = p.isSitting && typeof msg.seatIndex === 'number' ? msg.seatIndex : -1;
      p.chips = typeof msg.chips === 'number' ? msg.chips : 5000;
      p.hasPopcorn = Boolean(msg.popcorn);
      p.activeCasinoInfo = typeof msg.casinoInfo === 'string' ? msg.casinoInfo : '';
      p.lastSeen = performance.now();
      if (p.nameEl) p.nameEl.textContent = p.name + ' · $' + p.chips.toLocaleString();
    } else if (msg.type === 'cast_yt') {
      syncRemoteVideo(msg.ytId, msg.timeSec || 0, (msg.by || '觀眾') + ' 已同步播放 YouTube 影片（循環開啟）');
    } else if (msg.type === 'stop_yt') {
      syncRemoteVideo('', 0, (msg.by || '觀眾') + ' 已清空大螢幕');
    } else if (msg.type === 'seek_sync') {
      if (msg.ytId && msg.ytId !== activeYtId) castYouTube(msg.ytId, msg.timeSec || 0);
      else seekVideoTo(msg.timeSec || 0);
      if (entered) addChat('同步控制', (msg.by || '控台') + ' 已快進 +' + (msg.delta || 10) + ' 秒');
    } else if (msg.type === 'pause_state') {
      if (typeof msg.timeSec === 'number' && msg.timeSec > 0) trackedPlaybackSec = msg.timeSec;
      applyPauseState(Boolean(msg.paused), false);
    } else if (msg.type === 'volume') {
      applyVolume(msg.vol, msg.muted, false);
    } else if (msg.type === 'captions') {
      if (typeof msg.enabled === 'boolean' && msg.enabled !== captionsEnabled) {
        applyCaptionsState(msg.enabled, false);
        if (entered) addChat('同步控制', msg.enabled ? '已開啟 YT 字幕' : '已關閉 YT 字幕');
      }
    } else if (msg.type === 'lights') {
      if (typeof msg.on === 'boolean' && msg.on !== lightsOn) {
        applyTheaterLights(msg.on, false);
        if (entered) addChat('同步控制', msg.on ? '已開啟電影院燈光' : '已切換電影院極暗模式');
      }
    } else if (msg.type === 'disco') {
      if (typeof msg.mode === 'number' && msg.mode !== discoModeIdx) {
        setDiscoMode(msg.mode, false);
      }
    } else if (msg.type === 'door') {
      boothDoorOpen = Boolean(msg.open);
      syncBoothDoorCollision();
      updateModalDoorBtnLabel();
    } else if (msg.type === 'world' || msg.type === 'room_state') {
      if (typeof msg.ytId === 'string') {
        syncRemoteVideo(msg.ytId, msg.timeSec || 0, msg.ytId ? '已同步至目前影片播放時間' : '');
      }
      if (typeof msg.lightsOn === 'boolean' && msg.lightsOn !== lightsOn) {
        applyTheaterLights(msg.lightsOn, false);
      }
      if (typeof msg.doorOpen === 'boolean') {
        boothDoorOpen = msg.doorOpen;
        syncBoothDoorCollision();
        updateModalDoorBtnLabel();
      }
      if (typeof msg.discoMode === 'number' && msg.discoMode !== discoModeIdx) {
        setDiscoMode(msg.discoMode, false);
      }
      if (typeof msg.vol === 'number') {
        applyVolume(msg.vol, Boolean(msg.muted), false);
      }
      if (typeof msg.captions === 'boolean' && msg.captions !== captionsEnabled) {
        applyCaptionsState(msg.captions, false);
      }
    } else if (msg.type === 'chat') {
      if (!entered) return;
      addChat(msg.name, msg.text);
      const p = peers.get(msg.senderId);
      if (p && p.bubbleEl) {
        p.bubbleEl.textContent = msg.text;
        p.bubbleEl.style.display = 'block';
        p.bubbleTimer = 3.5;
      }
    } else if (msg.type === 'bye') {
      removePeer(msg.senderId, ' 離開了影城。');
    }
  }

  if (bc) bc.onmessage = function (ev) { handleMsg(ev.data); };

  if (typeof mqtt !== 'undefined') {
    try {
      mqttClient = mqtt.connect('wss://broker.emqx.io:8084/mqtt', {
        clientId: 'sp_' + myId + '_' + Math.random().toString(36).slice(2, 5),
        clean: true,
        connectTimeout: 5000,
        reconnectPeriod: 3000
      });
      mqttClient.on('connect', function () {
        mqttReady = true;
        connBadge.innerHTML = '<span class="dot-live"></span> 同步頻道已連線';
        mqttClient.subscribe([TOPIC, STATE_TOPIC], { qos: 0 });
        broadcast({ type: 'hello' }, false);
      });
      mqttClient.on('message', function (_t, buf) {
        try { handleMsg(JSON.parse(buf.toString())); } catch (e) {}
      });
    } catch (e) {}
  } else {
    connBadge.innerHTML = '<span class="dot-live"></span> 多分頁同步就緒';
  }

  let camYaw = Math.PI;
  let camPitch = 0.24;
  let camDist = 6.2;

  function applySeatScreenCamera(eyePos, yawOff, pitchOff) {
    camera.position.copy(eyePos);
    camera.lookAt(SCREEN_CENTER_VEC);
    if (Math.abs(yawOff) > 0.0001 || Math.abs(pitchOff) > 0.0001) {
      const euler = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
      euler.y += yawOff;
      euler.x = Math.max(-1.2, Math.min(1.2, euler.x + pitchOff));
      camera.quaternion.setFromEuler(euler);
    }
  }

  function snapCameraToPlayer() {
    if (!me) return;
    if (me.isSitting && cinemaViewMode === 0) {
      const eyeY = me.group.position.y + 1.24;
      applySeatScreenCamera(
        new THREE.Vector3(me.group.position.x, eyeY, me.group.position.z - 0.14),
        seatYawOffset,
        seatPitchOffset
      );
      return;
    }
    const lookAtTarget = new THREE.Vector3(me.group.position.x, me.group.position.y + 1.48, me.group.position.z);
    const camX = lookAtTarget.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist;
    const camY = Math.max(0.5, lookAtTarget.y + Math.sin(camPitch) * camDist);
    const camZ = lookAtTarget.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist;
    camera.position.set(camX, camY, camZ);
    camera.lookAt(lookAtTarget);
  }

  const sittingMiniHint = document.getElementById('sitting-mini-hint');
  const hudEl = document.getElementById('hud');

  function openSeatChatBox() {
    if (!me || !me.isSitting) return;
    seatChatOpen = true;
    hudEl.classList.add('seat-chat-visible');
    keys.clear();
    setTimeout(function () {
      const inp = document.getElementById('chat-input');
      if (inp) inp.focus();
    }, 30);
  }

  function closeSeatChatBox() {
    seatChatOpen = false;
    hudEl.classList.remove('seat-chat-visible');
    const inp = document.getElementById('chat-input');
    if (inp && document.activeElement === inp) inp.blur();
    renderer.domElement.focus();
  }

  sittingMiniHint.onclick = function () {
    if (seatChatOpen) closeSeatChatBox();
    else openSeatChatBox();
  };

  function unstuckNow() {
    keys.clear();
    dragging = false;
    closeSeatChatBox();
    closeYtModal();
    closeCasinoModal();
    cinemaViewMode = 0;
    seatYawOffset = 0;
    seatPitchOffset = 0;
    mySeatIndex = -1;
    if (me) {
      me.isSitting = false;
      me.seatIndex = -1;
      me.isMoving = false;
      me.velY = 0;
      me.onGround = true;
      me.group.visible = true;
      me.group.position.set(SAFE_SPAWN.x, SAFE_SPAWN.y, SAFE_SPAWN.z);
      me.group.rotation.y = Math.PI;
      applySittingHudVisibility();
      sendState();
    }
    camYaw = Math.PI;
    camPitch = 0.24;
    camDist = 6.2;
    snapCameraToPlayer();
    renderer.domElement.focus();
    if (entered) addChat('影院系統', '已按下 Esc 脫離卡死，回到中央安全區。');
  }

  function isSeatOccupiedByPeer(seatObj) {
    if (!seatObj) return false;
    for (const [, p] of peers.entries()) {
      if (!p.isSitting) continue;
      if (typeof p.seatIndex === 'number' && p.seatIndex === seatObj.index) {
        return true;
      }
      const px = p.targetPos ? p.targetPos.x : p.group.position.x;
      const py = p.targetPos ? p.targetPos.y : p.group.position.y;
      const pz = p.targetPos ? p.targetPos.z : p.group.position.z;
      if (Math.abs(py - (seatObj.y + 0.16)) < 0.75 && Math.hypot(px - seatObj.x, pz - seatObj.z) < 0.72) {
        return true;
      }
    }
    return false;
  }

  let nearestSeat = null;
  let nearestSeatOccupied = false;
  let nearSnack = false;
  let nearDoor = false;
  let nearElectricDoor = false;
  let nearBoothConsole = false;
  let nearCasinoDiscoCtrl = false;
  let nearestCasinoTable = null;
  const povBtn = document.getElementById('pov-btn');

  function applySittingHudVisibility() {
    if (me && me.isSitting) {
      hudEl.classList.add('cinema-locked-hidden');
      labelsLayer.classList.add('cinema-locked-hidden');
      sittingMiniHint.style.display = 'inline-flex';
    } else {
      seatChatOpen = false;
      hudEl.classList.remove('cinema-locked-hidden', 'seat-chat-visible');
      labelsLayer.classList.remove('cinema-locked-hidden');
      sittingMiniHint.style.display = 'none';
    }
  }

  function updatePovButtonLabel() {
    if (cinemaViewMode === 0) povBtn.textContent = '🎥 第一人稱看電影';
    else if (cinemaViewMode === 1) povBtn.textContent = '📽️ 2樓放映機視角';
    else povBtn.textContent = '👤 切回第三人稱';
  }

  function toggleSit() {
    if (!me) return;
    if (me.isSitting) {
      closeSeatChatBox();
      me.isSitting = false;
      me.seatIndex = -1;
      mySeatIndex = -1;
      cinemaViewMode = 0;
      seatYawOffset = 0;
      seatPitchOffset = 0;
      me.group.visible = true;
      me.group.position.z -= 0.5;
      applySittingHudVisibility();
      sendState();
      return;
    }
    if (nearestSeat) {
      if (isSeatOccupiedByPeer(nearestSeat)) {
        if (entered) addChat('觀眾席', '這個位置已經有人坐下了，請選擇其他空位！');
        return;
      }
      me.isSitting = true;
      me.seatIndex = nearestSeat.index;
      mySeatIndex = nearestSeat.index;
      cinemaViewMode = 0;
      seatYawOffset = 0;
      seatPitchOffset = 0;
      seatChatOpen = false;
      me.group.position.set(nearestSeat.x, nearestSeat.y + 0.16, nearestSeat.z);
      me.group.rotation.y = nearestSeat.rotY === 0 ? Math.PI : 0;
      applySittingHudVisibility();
      snapCameraToPlayer();
      sendState();
    }
  }
  document.getElementById('sit-btn').onclick = toggleSit;

  function cycleCinemaViewMode() {
    if (!me || !me.isSitting) {
      cinemaViewMode = 0;
      return;
    }
    cinemaViewMode = (cinemaViewMode + 1) % 3;
    if (cinemaViewMode === 0) {
      seatYawOffset = 0;
      seatPitchOffset = 0;
    }
    updatePovButtonLabel();
  }
  povBtn.onclick = cycleCinemaViewMode;

  function takeSnack() {
    if (!me) return;
    me.hasPopcorn = true;
    addChat('爆米花零食店', me.name + ' 拿了爆米花與零食！');
    sendState();
  }
  document.getElementById('snack-btn').onclick = takeSnack;

  function toggleBoothDoor() {
    boothDoorOpen = !boothDoorOpen;
    syncBoothDoorCollision();
    updateModalDoorBtnLabel();
    setConsoleStatus(boothDoorOpen ? '控制室門已開啟' : '控制室門已關閉');
    broadcast({ type: 'door', open: boothDoorOpen }, false);
    publishRoomState();
    addChat('控制室門', boothDoorOpen ? '已開啟二樓控制室門' : '已關閉二樓控制室門');
  }
  document.getElementById('door-btn').addEventListener('click', toggleBoothDoor);
  if (modalDoorBtn) modalDoorBtn.addEventListener('click', toggleBoothDoor);

  const autoDoorBtn = document.getElementById('auto-door-btn');
  function updateAutoDoorBtnLabel() {
    if (!autoDoorBtn) return;
    autoDoorBtn.textContent = autoElectricDoor ? '⚡ 電動門：自動感應' : '🔒 電動門：手動鎖定';
  }
  updateAutoDoorBtnLabel();
  autoDoorBtn.onclick = function () {
    autoElectricDoor = !autoElectricDoor;
    updateAutoDoorBtnLabel();
    addChat('賭場電動門', autoElectricDoor ? '已切換為自動感應開關' : '已切換為手動鎖定');
  };

  const ytModal = document.getElementById('yt-modal');
  const ytLinkInput = document.getElementById('yt-link-input');
  function openYtModal() {
    updatePauseBtnLabel();
    updateModalDoorBtnLabel();
    ytModal.style.display = 'flex';
    keys.clear();
    setTimeout(function () { ytLinkInput.focus(); }, 30);
  }
  function closeYtModal() {
    ytModal.style.display = 'none';
    ytLinkInput.blur();
    renderer.domElement.focus();
  }
  document.getElementById('booth-btn').addEventListener('click', openYtModal);
  document.getElementById('close-yt-modal').addEventListener('click', closeYtModal);
  ytModal.addEventListener('click', function (e) { if (e.target === ytModal) closeYtModal(); });

  function submitYtCast() {
    const raw = ytLinkInput.value.trim();
    const vid = extractYtId(raw);
    if (!vid) {
      setConsoleStatus('連結無效，請貼上 YouTube 網址或 11 碼影片 ID');
      addChat('同步控制', '請貼上有效的 YouTube 連結或 11 碼影片 ID。');
      return;
    }
    castYouTube(vid, 0);
    broadcast({ type: 'cast_yt', ytId: vid, timeSec: 0, by: me ? me.name : '控台' }, false);
    publishRoomState();
    addChat('同步控制', '已同步播放 YouTube 影片（自動循環）');
    closeYtModal();
  }
  document.getElementById('yt-cast-btn').addEventListener('click', submitYtCast);
  ytLinkInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitYtCast();
    }
  });

  document.getElementById('skip-ad-btn').addEventListener('click', function () {
    fastForwardVideo(10, true);
  });
  document.getElementById('reload-skip-btn').addEventListener('click', function () {
    fastForwardVideo(30, true);
  });

  const volSlider = document.getElementById('volume-slider');
  const muteBtn = document.getElementById('mute-toggle-btn');
  volSlider.addEventListener('input', function () {
    const v = Number(volSlider.value);
    applyVolume(v, v === 0, true);
  });
  muteBtn.addEventListener('click', function () {
    if (!isMuted) {
      applyVolume(currentVolume, true, true);
    } else {
      const restoreVol = currentVolume > 0 ? currentVolume : 80;
      applyVolume(restoreVol, false, true);
    }
  });

  document.getElementById('yt-stop-btn').addEventListener('click', function () {
    stopYouTube();
    broadcast({ type: 'stop_yt', by: me ? me.name : '控台' }, false);
    publishRoomState();
    addChat('同步控制', '已清空大螢幕並切回待機畫面。');
  });

  document.getElementById('casino-table-btn').onclick = function () {
    openCasinoModal(nearestCasinoTable || CASINO_TABLES[0]);
  };

  const keys = new Set();
  let jumpPressed = false;
  let dragging = false;
  let prevX = 0;
  let prevY = 0;

  function triggerInteractE() {
    if (!entered || !me) return;
    if (me.isSitting) { toggleSit(); return; }
    if (nearBoothConsole) { openYtModal(); return; }
    if (nearestCasinoTable) { openCasinoModal(nearestCasinoTable); return; }
    if (nearCasinoDiscoCtrl) { setDiscoMode(discoModeIdx + 1, true); return; }
    if (nearSnack) { takeSnack(); return; }
    if (nearDoor) { toggleBoothDoor(); return; }
    if (nearElectricDoor) {
      autoElectricDoor = !autoElectricDoor;
      updateAutoDoorBtnLabel();
      addChat('賭場電動門', autoElectricDoor ? '已切換為自動感應開關' : '已切換為手動鎖定');
      return;
    }
    if (nearestSeat) { toggleSit(); }
  }

  document.getElementById('enter-btn').onclick = function () {
    const n = nickInput.value.trim() || '影院觀眾';
    me = createCharacter(n, chosenColor, chosenHat, true);
    me.velY = 0;
    me.onGround = true;
    me.group.position.set(SAFE_SPAWN.x, SAFE_SPAWN.y, SAFE_SPAWN.z);
    me.group.rotation.y = Math.PI;
    scene.add(me.group);

    myChips = 5000;
    updateChipUI();
    applySittingHudVisibility();

    document.getElementById('start-screen').style.display = 'none';
    document.getElementById('hud').style.display = 'block';
    entered = true;
    renderer.domElement.focus();

    updateLeaderboardAndCasinoBoard(0);
    addChat('影院系統', '歡迎 ' + n + '！已領取初始籌碼 $5,000，支援 21 點與三張撲克 AI 賭桌。');
    broadcast({ type: 'hello' }, false);
    sendWorldSnapshot();
  };

  window.addEventListener('keydown', function (e) {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') {
      if (e.key === 'Escape') {
        e.preventDefault();
        unstuckNow();
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      unstuckNow();
      return;
    }

    if (ytModal.style.display === 'flex') {
      return;
    }

    if (me && me.isSitting && e.code === 'Space') {
      e.preventDefault();
      if (seatChatOpen) closeSeatChatBox();
      else openSeatChatBox();
      return;
    }

    if (casinoModal.style.display === 'flex' && activeCasinoTable) {
      const st = aiTableSessions[activeCasinoTable.id];
      if (st && st.phase === 'player_turn' && st.gameType === 'bj') {
        if (e.code === 'KeyH' || e.key === 'h' || e.key === 'H') {
          const hitEl = document.getElementById('bj-hit-btn');
          if (hitEl) { e.preventDefault(); hitEl.click(); return; }
        }
        if (e.code === 'KeyS' || e.key === 's' || e.key === 'S') {
          const standEl = document.getElementById('bj-stand-btn');
          if (standEl) { e.preventDefault(); standEl.click(); return; }
        }
      }
      return;
    }

    keys.add(e.code);
    if (e.code === 'Space') { e.preventDefault(); jumpPressed = true; }
    if (e.code === 'KeyE' || e.key === 'e' || e.key === 'E') {
      e.preventDefault();
      triggerInteractE();
    }
    if (e.code === 'KeyV' || e.key === 'v' || e.key === 'V') {
      if (entered && me && me.isSitting) {
        cycleCinemaViewMode();
      }
    }
  });

  window.addEventListener('keyup', function (e) { keys.delete(e.code); });

  renderer.domElement.addEventListener('pointerdown', function (e) {
    if (!entered) return;
    renderer.domElement.focus();
    dragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  });
  window.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    const dx = e.clientX - prevX;
    const dy = e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;
    if (entered && me && me.isSitting && cinemaViewMode === 0) {
      seatYawOffset = Math.max(-0.85, Math.min(0.85, seatYawOffset - dx * 0.0045));
      seatPitchOffset = Math.max(-0.55, Math.min(0.55, seatPitchOffset - dy * 0.004));
    } else {
      camYaw -= dx * 0.0065;
      camPitch = Math.max(-0.35, Math.min(1.15, camPitch + dy * 0.0055));
    }
  });
  window.addEventListener('pointerup', function () { dragging = false; });

  document.getElementById('jump-btn').onclick = function () { jumpPressed = true; };
  document.getElementById('unstuck-btn').onclick = unstuckNow;

  document.getElementById('copy-invite-btn').onclick = function () {
    const url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        addChat('邀請連結', '已複製目前網址，傳給朋友即可一起進同一個星光影城！');
      }).catch(function () {
        addChat('邀請連結', url);
      });
    } else {
      addChat('邀請連結', url);
    }
  };

  const chatLog = document.getElementById('chat-log');
  function addChat(sender, text) {
    const line = document.createElement('div');
    line.className = 'chat-line';
    line.textContent = sender + '：' + text;
    chatLog.appendChild(line);
    while (chatLog.children.length > 24) chatLog.removeChild(chatLog.firstChild);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  document.getElementById('chat-form').onsubmit = function (e) {
    e.preventDefault();
    if (!entered || !me) return;
    const inp = document.getElementById('chat-input');
    const txt = inp.value.trim();
    if (!txt) return;
    addChat(me.name, txt);
    broadcast({ type: 'chat', name: me.name, text: txt }, false);
    inp.value = '';
    if (me.isSitting) {
      closeSeatChatBox();
    }
  };

  let casinoEmptySec = 0;
  let casinoCycleIndex = 1;
  const ccbResetTimer = centerBoardEl.querySelector('#ccb-reset-timer');
  const ccbKingAvatar = centerBoardEl.querySelector('#ccb-king-avatar');
  const ccbKingName = centerBoardEl.querySelector('#ccb-king-name');
  const ccbKingChips = centerBoardEl.querySelector('#ccb-king-chips');
  const ccbKingMeta = centerBoardEl.querySelector('#ccb-king-meta');
  const ccbRankList = centerBoardEl.querySelector('#ccb-rank-list');
  const ccbCasinoPop = centerBoardEl.querySelector('#ccb-casino-pop');
  const ccbCycleCount = centerBoardEl.querySelector('#ccb-cycle-count');
  const ccbLiveTableStatus = centerBoardEl.querySelector('#ccb-live-table-status');

  function hatIdToEmoji(hatId) {
    for (let i = 0; i < HATS.length; i++) {
      if (HATS[i].id === hatId) return HATS[i].icon;
    }
    return '👑';
  }

  function buildCasinoStatusSummary(casinoPop, remainSec) {
    const activeNotes = [];
    CASINO_TABLES.forEach(function (ct) {
      const st = aiTableSessions[ct.id];
      if (st && st.phase !== 'idle') {
        const gameLabel = st.gameType === 'bj' ? '21點' : '三張撲克';
        const betAmt = st.lockedBet || st.bet || 100;
        activeNotes.push(ct.shortLabel + ' ' + gameLabel + '（' + (me ? me.name : '玩家') + ' · 注 $' + betAmt + '）');
      }
    });
    peers.forEach(function (p) {
      if (p.activeCasinoInfo) {
        activeNotes.push(p.name + ' @ ' + p.activeCasinoInfo);
      }
    });
    const lampLabel = DISCO_MODES[discoModeIdx].label.replace('🌈 賭場炫彩燈：', '');
    const doorStatusLabel = autoElectricDoor ? '電動門自動感應' : '電動門手動鎖定';
    const tablesText = activeNotes.length > 0
      ? ('現場牌局：' + activeNotes.join('、'))
      : '各賭桌 AI 荷官待機中';
    const popText = casinoPop > 0
      ? ('賭場在場 ' + casinoPop + ' 人')
      : ('賭場空場（' + remainSec + 's 後重算）');

    return popText + ' · ' + tablesText + ' · ' + lampLabel + ' · ' + doorStatusLabel;
  }

  function updateLeaderboardAndCasinoBoard(dt) {
    const list = document.getElementById('lb-list');
    const rows = [];
    let casinoPop = 0;

    if (entered && me) {
      const meInCasino = me.group.position.x > 20.5;
      if (meInCasino) casinoPop += 1;
      rows.push({
        name: me.name,
        chips: myChips,
        isMe: true,
        inCasino: meInCasino,
        icon: chosenHatIcon,
        color: chosenColor
      });
    }
    peers.forEach(function (p) {
      const peerInCasino = p.group.position.x > 20.5;
      if (peerInCasino) casinoPop += 1;
      rows.push({
        name: p.name,
        chips: typeof p.chips === 'number' ? p.chips : 5000,
        isMe: false,
        inCasino: peerInCasino,
        icon: hatIdToEmoji(p.hat),
        color: p.color || '#38bdf8'
      });
    });

    rows.sort(function (a, b) { return b.chips - a.chips; });

    if (list) {
      list.innerHTML = '';
      rows.forEach(function (r, idx) {
        const div = document.createElement('div');
        div.className = 'lb-row' + (r.isMe ? ' me' : '');
        div.innerHTML = '<span>#' + (idx + 1) + ' ' + r.name + '</span><span class="lb-pts">$' + r.chips.toLocaleString() + '</span>';
        list.appendChild(div);
      });
    }
    const onlinePill = document.getElementById('online-pill');
    if (onlinePill) onlinePill.innerHTML = '<span class="dot-live"></span> 影院人數：' + rows.length;

    if (casinoPop === 0) {
      casinoEmptySec += dt;
      if (casinoEmptySec >= 120) {
        casinoEmptySec = 0;
        casinoCycleIndex += 1;
        shuffleShoe();
        resetAllAiTableSessions();
        if (entered) {
          myChips = 5000;
          updateChipUI();
          sendState();
          addChat('皇家賭場', '賭場無人停留滿 2 分鐘，已自動洗牌並重算第 ' + casinoCycleIndex + ' 輪統計！');
        }
      }
    } else {
      casinoEmptySec = 0;
    }

    const remainSec = Math.max(0, Math.ceil(120 - casinoEmptySec));
    if (ccbResetTimer) ccbResetTimer.textContent = '空場重算倒數：' + remainSec + 's';
    if (ccbCasinoPop) ccbCasinoPop.textContent = '目前賭場人數：' + casinoPop + ' 人（全館 ' + rows.length + ' 人）';
    if (ccbCycleCount) ccbCycleCount.textContent = '統計重算次數：第 ' + casinoCycleIndex + ' 輪';

    if (ccbLiveTableStatus) {
      ccbLiveTableStatus.textContent = buildCasinoStatusSummary(casinoPop, remainSec);
    }

    if (rows.length > 0) {
      const king = rows[0];
      if (ccbKingAvatar) {
        ccbKingAvatar.textContent = king.icon || '👑';
        if (king.color) ccbKingAvatar.style.background = king.color;
      }
      if (ccbKingName) ccbKingName.textContent = king.name;
      if (ccbKingChips) ccbKingChips.textContent = '$' + king.chips.toLocaleString();
      if (ccbKingMeta) {
        ccbKingMeta.textContent =
          '位置：' + (king.inCasino ? '🎰 皇家賭場內' : '🎬 影城大廳') +
          ' · 全館 ' + rows.length + ' 人 · 賭場在場 ' + casinoPop + ' 人';
      }
      if (ccbRankList) {
        ccbRankList.innerHTML = '';
        rows.slice(0, 5).forEach(function (r, idx) {
          const item = document.createElement('div');
          item.className = 'ccb-rank-item' + (idx === 0 ? ' top1' : '');
          const medal = idx === 0 ? '👑 #1 ' : ('#' + (idx + 1) + ' ');
          const locTag = r.inCasino ? ' [賭場]' : '';
          item.innerHTML = '<span>' + medal + r.name + locTag + '</span><span>$' + r.chips.toLocaleString() + '</span>';
          ccbRankList.appendChild(item);
        });
      }
    } else {
      if (ccbKingAvatar) {
        ccbKingAvatar.textContent = '👑';
        ccbKingAvatar.style.background = '#38bdf8';
      }
      if (ccbKingName) ccbKingName.textContent = '等待玩家';
      if (ccbKingChips) ccbKingChips.textContent = '$5,000';
      if (ccbKingMeta) {
        ccbKingMeta.textContent = '賭場目前空場 · ' + remainSec + ' 秒後若無人進入將自動重算';
      }
      if (ccbRankList) {
        ccbRankList.innerHTML = '<div class="ccb-rank-item"><span>尚無在線玩家籌碼紀錄</span><span>$5,000</span></div>';
      }
    }

    cssCasinoBoard.updateMatrixWorld();
  }

  const projVec = new THREE.Vector3();
  function placeTag(el, x, y, z, distLimit) {
    if (!el) return;
    if (me && me.isSitting) {
      el.style.display = 'none';
      return;
    }
    projVec.set(x, y, z);
    const dist = camera.position.distanceTo(projVec);
    projVec.project(camera);
    if (projVec.z > 1 || dist > (distLimit || 42)) {
      el.style.display = 'none';
      return;
    }
    const sx = (projVec.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-projVec.y * 0.5 + 0.5) * window.innerHeight;
    if (sx < -120 || sx > window.innerWidth + 120 || sy < -100 || sy > window.innerHeight + 100) {
      el.style.display = 'none';
      return;
    }
    el.style.display = 'block';
    el.style.left = sx.toFixed(1) + 'px';
    el.style.top = sy.toFixed(1) + 'px';
  }

  function updateDiscoLights(now) {
    const mode = DISCO_MODES[discoModeIdx].id;
    const t = now * 0.0022;
    if (mode === 'off') {
      casinoLight1.intensity = 0;
      casinoLight2.intensity = 0;
      casinoLight3.intensity = 0;
      casinoHallLight.intensity = 0;
      casinoBaseLightA.intensity = 0.8;
      casinoBaseLightB.intensity = 0.8;
      discoStrips.forEach(function (s) { s.material.color.set('#1e293b'); });
      discoPanelBtn.material.color.set('#475569');
      return;
    }
    casinoBaseLightA.intensity = 2.4;
    casinoBaseLightB.intensity = 2.4;
    casinoLight1.intensity = 2.6;
    casinoLight2.intensity = 2.6;
    casinoLight3.intensity = 2.6;
    casinoHallLight.intensity = 2.1;

    let c1, c2, c3;
    if (mode === 'rainbow') {
      c1 = new THREE.Color().setHSL(t % 1, 0.95, 0.58);
      c2 = new THREE.Color().setHSL((t + 0.33) % 1, 0.95, 0.58);
      c3 = new THREE.Color().setHSL((t + 0.66) % 1, 0.95, 0.58);
    } else if (mode === 'cyber') {
      c1 = new THREE.Color('#38bdf8');
      c2 = new THREE.Color('#a855f7');
      c3 = new THREE.Color('#22d3ee');
    } else {
      c1 = new THREE.Color('#f472b6');
      c2 = new THREE.Color('#facc15');
      c3 = new THREE.Color('#fb7185');
    }
    casinoLight1.color.copy(c1);
    casinoLight2.color.copy(c2);
    casinoLight3.color.copy(c3);
    casinoHallLight.color.copy(c2);
    discoStrips.forEach(function (s, idx) {
      s.material.color.copy(idx % 2 === 0 ? c1 : c2);
    });
    discoPanelBtn.material.color.copy(c1);
  }

  let lastTime = performance.now();
  let syncAcc = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    const targetDoorAngle = boothDoorOpen ? -1.42 : 0;
    doorPivot.rotation.y += (targetDoorAngle - doorPivot.rotation.y) * Math.min(1, dt * 10);

    let wantElectricDoorOpen = false;
    if (autoElectricDoor) {
      if (me && Math.abs(me.group.position.x - CASINO_X_MIN) < 3.4 && Math.abs(me.group.position.z - 6.0) < 3.2) {
        wantElectricDoorOpen = true;
      }
      peers.forEach(function (p) {
        if (Math.abs(p.group.position.x - CASINO_X_MIN) < 3.4 && Math.abs(p.group.position.z - 6.0) < 3.2) {
          wantElectricDoorOpen = true;
        }
      });
    }
    const targetEDoorRatio = wantElectricDoorOpen ? 1 : 0;
    electricDoorOpenRatio += (targetEDoorRatio - electricDoorOpenRatio) * Math.min(1, dt * 8);
    const slideDist = doorHalfW * 0.92 * electricDoorOpenRatio;
    eDoorLeafN.position.z = (PASSAGE_Z_MIN + doorHalfW / 2) - slideDist;
    eDoorLeafS.position.z = (PASSAGE_Z_MAX - doorHalfW / 2) + slideDist;

    updateDiscoLights(now);

    if (entered && me) {
      if (!me.isSitting) {
        me.group.visible = true;
        let moveF = 0;
        let moveR = 0;
        if (keys.has('KeyW') || keys.has('ArrowUp')) moveF += 1;
        if (keys.has('KeyS') || keys.has('ArrowDown')) moveF -= 1;
        if (keys.has('KeyA') || keys.has('ArrowLeft')) moveR -= 1;
        if (keys.has('KeyD') || keys.has('ArrowRight')) moveR += 1;

        const fwdX = -Math.sin(camYaw);
        const fwdZ = -Math.cos(camYaw);
        const rightX = Math.cos(camYaw);
        const rightZ = -Math.sin(camYaw);

        let vx = fwdX * moveF + rightX * moveR;
        let vz = fwdZ * moveF + rightZ * moveR;
        const len = Math.hypot(vx, vz);

        if (len > 0.001) {
          vx /= len;
          vz /= len;
          const speed = 7.4;
          const nextX = me.group.position.x + vx * speed * dt;
          const nextZ = me.group.position.z + vz * speed * dt;
          const curY = me.group.position.y;

          if (!hitsWall(nextX, curY, me.group.position.z)) me.group.position.x = nextX;
          if (!hitsWall(me.group.position.x, curY, nextZ)) me.group.position.z = nextZ;

          const floorAtNext = getFloorHeightAt(me.group.position.x, me.group.position.z, curY);
          if (floorAtNext > curY + 0.05) {
            if (floorAtNext - curY <= 0.85) {
              me.group.position.y = floorAtNext;
            } else {
              me.group.position.x -= vx * speed * dt;
              me.group.position.z -= vz * speed * dt;
            }
          }

          me.group.rotation.y = Math.atan2(vx, vz);
          me.isMoving = true;
        } else {
          me.isMoving = false;
        }

        if (jumpPressed && me.onGround) {
          me.velY = 7.6;
          me.onGround = false;
        }
        jumpPressed = false;

        me.velY -= 19.5 * dt;
        me.group.position.y += me.velY * dt;

        const supportY = getFloorHeightAt(me.group.position.x, me.group.position.z, me.group.position.y + 0.25);
        if (me.group.position.y <= supportY) {
          me.group.position.y = supportY;
          me.velY = 0;
          me.onGround = true;
        }

        const inCasinoZone =
          (me.group.position.x > 19.3 && me.group.position.z >= PASSAGE_Z_MIN - 0.8 && me.group.position.z <= PASSAGE_Z_MAX + 0.8) ||
          me.group.position.x > 20.6;
        if (inCasinoZone) {
          me.group.position.x = Math.max(19.0, Math.min(42.2, me.group.position.x));
          me.group.position.z = Math.max(CASINO_Z_MIN + 0.8, Math.min(CASINO_Z_MAX - 0.8, me.group.position.z));
        } else {
          me.group.position.x = Math.max(-19.1, Math.min(19.3, me.group.position.x));
          me.group.position.z = Math.max(CINEMA_MIN_Z + 0.8, Math.min(CINEMA_MAX_Z - 0.8, me.group.position.z));
        }

        if (me.group.position.y < -1.0 || me.group.position.y > 16.0 || Number.isNaN(me.group.position.y)) {
          unstuckNow();
        }

        const lookAtTarget = new THREE.Vector3(me.group.position.x, me.group.position.y + 1.48, me.group.position.z);
        const camX = lookAtTarget.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist;
        const camY = Math.max(0.5, lookAtTarget.y + Math.sin(camPitch) * camDist);
        const camZ = lookAtTarget.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist;
        camera.position.set(camX, camY, camZ);
        camera.lookAt(lookAtTarget);
      } else {
        if (cinemaViewMode === 0) {
          me.group.visible = false;
          const eyeY = me.group.position.y + 1.24;
          applySeatScreenCamera(
            new THREE.Vector3(me.group.position.x, eyeY, me.group.position.z - 0.14),
            seatYawOffset,
            seatPitchOffset
          );
        } else if (cinemaViewMode === 1) {
          me.group.visible = true;
          camera.position.copy(PROJECTOR_CAM_POS);
          camera.lookAt(0, SCREEN_Y - 0.2, SCREEN_Z);
        } else {
          me.group.visible = true;
          const lookAtTarget = new THREE.Vector3(me.group.position.x, me.group.position.y + 1.4, me.group.position.z);
          camera.position.set(
            lookAtTarget.x + Math.sin(camYaw) * Math.cos(camPitch) * 4.4,
            Math.max(0.8, lookAtTarget.y + Math.sin(camPitch) * 4.4),
            lookAtTarget.z + Math.cos(camYaw) * Math.cos(camPitch) * 4.4
          );
          camera.lookAt(lookAtTarget);
        }
      }

      animateCharacter(me, dt, now);

      nearestSeat = null;
      nearestSeatOccupied = false;
      let bestSeatD = 2.15;
      for (let i = 0; i < allSeats.length; i++) {
        const s = allSeats[i];
        const d = Math.hypot(me.group.position.x - s.x, me.group.position.z - s.z);
        if (d < bestSeatD && Math.abs(me.group.position.y - s.y) < 1.2) {
          bestSeatD = d;
          nearestSeat = s;
        }
      }
      if (nearestSeat) {
        nearestSeatOccupied = isSeatOccupiedByPeer(nearestSeat);
      }

      nearSnack = Math.hypot(me.group.position.x - SNACK_POS.x, me.group.position.z - SNACK_POS.z) < SNACK_POS.r;
      nearDoor = Math.hypot(me.group.position.x - STAIR2_X_KEEP, me.group.position.z - CTRL2_Z0) < 3.4 && Math.abs(me.group.position.y - CTRL2_Y) < 2.4;
      nearElectricDoor = Math.abs(me.group.position.x - CASINO_X_MIN) < 3.4 && Math.abs(me.group.position.z - 6.0) < 3.4;
      nearBoothConsole = Math.hypot(me.group.position.x - BOOTH_CONSOLE_POS.x, me.group.position.z - BOOTH_CONSOLE_POS.z) < BOOTH_CONSOLE_POS.r && Math.abs(me.group.position.y - CTRL2_Y) < 3.0;
      nearCasinoDiscoCtrl = Math.hypot(me.group.position.x - CASINO_DISCO_CTRL_POS.x, me.group.position.z - CASINO_DISCO_CTRL_POS.z) < CASINO_DISCO_CTRL_POS.r && Math.abs(me.group.position.y) < 1.6;

      nearestCasinoTable = null;
      let bestTblD = 3.8;
      for (let tIdx = 0; tIdx < CASINO_TABLES.length; tIdx++) {
        const ct = CASINO_TABLES[tIdx];
        const td = Math.hypot(me.group.position.x - ct.x, me.group.position.z - ct.z);
        if (td < bestTblD) {
          bestTblD = td;
          nearestCasinoTable = ct;
        }
      }

      const sitBtn = document.getElementById('sit-btn');
      const snackBtn = document.getElementById('snack-btn');
      const doorBtn = document.getElementById('door-btn');
      const autoDoorB = document.getElementById('auto-door-btn');
      const boothBtn = document.getElementById('booth-btn');
      const boothLightBtn = document.getElementById('booth-light-btn');
      const casinoTblBtn = document.getElementById('casino-table-btn');
      const shopDiscoB = document.getElementById('shop-disco-btn');

      povBtn.style.display = me.isSitting ? 'inline-block' : 'none';
      if (me.isSitting) updatePovButtonLabel();

      if (me.isSitting) {
        sitBtn.style.display = 'inline-block';
        sitBtn.textContent = '🚶 起身 (E)';
      } else if (nearestSeat) {
        sitBtn.style.display = 'inline-block';
        sitBtn.textContent = nearestSeatOccupied ? '🚫 已有觀眾坐下' : '🪑 坐下 (E)';
      } else {
        sitBtn.style.display = 'none';
      }

      snackBtn.style.display = nearSnack ? 'inline-block' : 'none';
      doorBtn.style.display = nearDoor ? 'inline-block' : 'none';
      autoDoorB.style.display = nearElectricDoor ? 'inline-block' : 'none';
      boothBtn.style.display = nearBoothConsole ? 'inline-block' : 'none';
      boothLightBtn.style.display = nearBoothConsole ? 'inline-block' : 'none';
      casinoTblBtn.style.display = nearestCasinoTable ? 'inline-block' : 'none';
      shopDiscoB.style.display = nearCasinoDiscoCtrl ? 'inline-block' : 'none';

      syncAcc += dt;
      if (syncAcc >= 0.12) {
        syncAcc = 0;
        sendState();
      }
    }

    const staleIds = [];
    peers.forEach(function (p, id) {
      if (now - p.lastSeen > 12000) {
        staleIds.push(id);
        return;
      }
      if (p.targetPos) {
        p.group.position.lerp(p.targetPos, Math.min(1, dt * 11));
        if (p.isSitting) {
          p.group.rotation.y = p.targetRot || Math.PI;
        } else if (typeof p.targetRot === 'number') {
          p.group.rotation.y = p.targetRot;
        }
      }
      animateCharacter(p, dt, now);
      if (p.bubbleTimer > 0) {
        p.bubbleTimer -= dt;
        if (p.bubbleTimer <= 0 && p.bubbleEl) p.bubbleEl.style.display = 'none';
      }
      placeTag(p.tagEl, p.group.position.x, p.group.position.y + 2.55, p.group.position.z, 38);
    });
    staleIds.forEach(function (id) { removePeer(id, ' 連線逾時離開。'); });

    placeTag(snackTag, -13.0, 3.65, 18.0, 26);
    placeTag(wcTag, 14.8, 3.85, 18.5, 24);
    placeTag(boothTag, -1.5, CTRL2_Y + 2.2, 14.2, 24);
    placeTag(passageTag, 20.5, 4.3, 6.0, 34);

    const playerInsideCasino = Boolean(entered && me && me.group.position.x > 20.6);
    if (!playerInsideCasino) {
      discoCtrlTag.style.display = 'none';
    } else {
      placeTag(discoCtrlTag, 31.5, 1.85, 6.0, 22);
    }

    CASINO_TABLES.forEach(function (ct) {
      if (!playerInsideCasino) {
        ct.tagEl.style.display = 'none';
        return;
      }
      const distToTable = Math.hypot(me.group.position.x - ct.x, me.group.position.z - ct.z);
      if (distToTable > 8.5) {
        ct.tagEl.style.display = 'none';
        return;
      }
      placeTag(ct.tagEl, ct.x, 1.85, ct.z, 14);
    });

    updateLeaderboardAndCasinoBoard(dt);

    renderer.render(scene, camera);
    cssRenderer.render(cssScene, camera);
  }

  window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    cssRenderer.setSize(window.innerWidth, window.innerHeight);
  });

  window.addEventListener('beforeunload', function () {
    if (entered) broadcast({ type: 'bye' }, false);
  });

  requestAnimationFrame(animate);
})();
// === 手機觸控虛擬方向鍵（直接寫入 mobileMove，避免被瀏覽器吃鍵） ===
  (function setupMobilePad() {
    const oldPad = document.getElementById('mobile-pad');
    if (oldPad) oldPad.remove();

    const pad = document.createElement('div');
    pad.id = 'mobile-pad';
    pad.innerHTML =
      '<div></div><button type="button" class="mpad-btn" data-dir="f" data-val="1">▲</button><div></div>' +
      '<button type="button" class="mpad-btn" data-dir="r" data-val="-1">◀</button>' +
      '<button type="button" class="mpad-btn" data-dir="f" data-val="-1">▼</button>' +
      '<button type="button" class="mpad-btn" data-dir="r" data-val="1">▶</button>';
    const hudRoot = document.getElementById('hud');
    if (hudRoot) hudRoot.appendChild(pad);

    const activePointers = new Map();

    const recomputeMobileMove = function () {
      let f = 0;
      let r = 0;
      activePointers.forEach(function (v) {
        if (v.dir === 'f') f += v.val;
        if (v.dir === 'r') r += v.val;
      });
      mobileMove.f = Math.max(-1, Math.min(1, f));
      mobileMove.r = Math.max(-1, Math.min(1, r));
    };

    const clearAll = function () {
      activePointers.clear();
      mobileMove.f = 0;
      mobileMove.r = 0;
    };

    pad.querySelectorAll('.mpad-btn').forEach(function (btn) {
      const dir = btn.getAttribute('data-dir');
      const val = Number(btn.getAttribute('data-val')) || 0;

      btn.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        e.stopPropagation();
        try { btn.setPointerCapture(e.pointerId); } catch (_) {}
        activePointers.set(e.pointerId, { dir: dir, val: val });
        recomputeMobileMove();
      }, { passive: false });

      const releasePointer = function (e) {
        e.preventDefault();
        e.stopPropagation();
        activePointers.delete(e.pointerId);
        recomputeMobileMove();
      };

      btn.addEventListener('pointerup', releasePointer, { passive: false });
      btn.addEventListener('pointercancel', releasePointer, { passive: false });
      btn.addEventListener('lostpointercapture', releasePointer);
    });

    window.addEventListener('blur', clearAll);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) clearAll();
    });

    const enterBtnEl = document.getElementById('enter-btn');
    if (enterBtnEl) {
      enterBtnEl.addEventListener('click', function () {
        pad.classList.add('show-pad');
      });
    }
  })();