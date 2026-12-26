import * as THREE from 'three';
import { SITE_CONFIG } from './config.js';
import { buildWorkshopRoom } from './scene/room.js';
import { createCameraController } from './scene/camera.js';
import { createUI } from './ui.js';
import { createTerminalController } from './sections/terminal.js';

const THEME_STORAGE_KEY = 'amit-workshop-theme';

function loadSavedTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'day' ? 'day' : 'night';
  } catch {
    return 'night';
  }
}

function saveTheme(mode) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage errors (private browsing, blocked storage)
  }
}

function init() {
  const host = document.getElementById('scene-host');
  const fallback = document.getElementById('webgl-fallback');
  let themeMode = loadSavedTheme();
  const initialTheme = SITE_CONFIG.theme[themeMode];

  // Motion preference + manual WCAG 2.2.2 Pause/Resume button
  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  let userPausedMotion = prefersReduced;
  let isListDialogOpen = false;
  let isTabHidden = document.hidden;
  let activeSection = null;
  let hoveredSectionId = null;
  let rafId = null;
  let lastTime = performance.now();
  let simTime = 0;

  // Renderer — optimized for Intel UHD 620 (8 GB RAM):
  // - Pixel ratio capped at 1.5
  // - No shadow maps (fake contact shadows used instead)
  // - No post-processing pipeline
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'default',
    });
  } catch {
    fallback.hidden = false;
    const fbUi = createUI({
      onSelectSection: () => {},
      onHoverSection: () => {},
      onBackToRoom: () => {},
      onReplaySafeBox: () => {},
      onSelectSafeBoxStep: () => {},
      onToggleMotion: () => {},
      onToggleTheme: () => {
        themeMode = themeMode === 'night' ? 'day' : 'night';
        saveTheme(themeMode);
        fbUi.setThemeUI(themeMode);
      },
      onListDialogChange: () => {},
    });
    fbUi.setThemeUI(themeMode);
    fbUi.openListView();
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = false;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(initialTheme.background);
  scene.fog = new THREE.Fog(initialTheme.fogColor, initialTheme.fogNear, initialTheme.fogFar);

  const camera = new THREE.PerspectiveCamera(
    SITE_CONFIG.camera.overview.fov,
    window.innerWidth / Math.max(1, window.innerHeight),
    0.1,
    30
  );
  const cameraCtrl = createCameraController(camera, SITE_CONFIG);
  cameraCtrl.setSize(window.innerWidth, window.innerHeight);

  // Build workshop room & props
  const room = buildWorkshopRoom(SITE_CONFIG.theme.night);
  scene.add(room.root);

  // UI layer
  const ui = createUI({
    onSelectSection: handleSelectSection,
    onHoverSection: handleHoverSection,
    onBackToRoom: handleBackToRoom,
    onReplaySafeBox: () => {
      room.safebox.startSequence();
      if (userPausedMotion) {
        room.safebox.jumpToStep(0);
      }
      ui.announceStatus('Replaying SafeBox isolation walkthrough.');
      renderSingleFrame();
    },
    onSelectSafeBoxStep: (stepIdx) => {
      room.safebox.jumpToStep(stepIdx);
      ui.updateSafeBoxStepUI(stepIdx);
      renderSingleFrame();
    },
    onToggleMotion: () => {
      userPausedMotion = !userPausedMotion;
      ui.setMotionLabel(userPausedMotion);
      ui.announceStatus(userPausedMotion ? 'Ambient motion paused.' : 'Ambient motion resumed.');
      renderSingleFrame();
    },
    onToggleTheme: toggleTheme,
    onListDialogChange: (open) => {
      isListDialogOpen = open;
      syncLoopState();
    },
  });

  function applyTheme(mode, announce = false, shouldRender = true) {
    themeMode = mode === 'day' ? 'day' : 'night';
    const next = SITE_CONFIG.theme[themeMode];
    scene.background.setHex(next.background);
    scene.fog.color.setHex(next.fogColor);
    scene.fog.near = next.fogNear;
    scene.fog.far = next.fogFar;
    room.setTheme(themeMode, next);
    ui.setThemeUI(themeMode);
    saveTheme(themeMode);
    if (announce) {
      ui.announceStatus(themeMode === 'day' ? 'Switched to day mode.' : 'Switched to night mode.');
    }
    if (shouldRender) {
      renderSingleFrame();
    }
  }

  function toggleTheme() {
    applyTheme(themeMode === 'night' ? 'day' : 'night', true, true);
  }

  ui.setMotionLabel(userPausedMotion);
  applyTheme(themeMode, false, false);
  room.safebox.setStepCallback((stepIdx) => ui.updateSafeBoxStepUI(stepIdx));

  const terminal = createTerminalController({
    onScreenUpdate: (lines, promptLine) => {
      room.crtDisplay.render(lines, promptLine);
      if (userPausedMotion && !isTabHidden) {
        renderSingleFrame();
      }
    },
    onOpenSafeBox: () => {
      handleSelectSection('safebox');
    },
    onKeyType: (key) => {
      room.pressKey(key);
      if (userPausedMotion && !isTabHidden) {
        renderSingleFrame();
      }
    },
    onReposLoaded: (repos) => {
      ui.setLoadedRepos(repos);
    },
  });

  function handleSelectSection(sectionId) {
    if (sectionId === 'theme') {
      toggleTheme();
      return;
    }

    if (sectionId === 'photos') {
      const targetUrl = SITE_CONFIG.photos.url;
      if (/^https?:\/\//i.test(targetUrl)) {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
        ui.announceStatus('Opened 500px profile in a new tab.');
        return;
      }
      // Still a marked placeholder — fly to camera and explain honestly instead of opening broken URL
      room.safebox.resetToIdle();
      activeSection = 'photos';
      cameraCtrl.flyTo('photos', userPausedMotion);
      ui.setActivePanel('photos');
      renderSingleFrame();
      return;
    }

    if (sectionId === 'safebox') {
      activeSection = 'safebox';
      cameraCtrl.flyTo('safebox', userPausedMotion);
      ui.setActivePanel('safebox');
      if (userPausedMotion) {
        room.safebox.jumpToStep(2);
      } else {
        room.safebox.startSequence();
      }
      renderSingleFrame();
      return;
    }

    if (sectionId === 'terminal') {
      room.safebox.resetToIdle();
      activeSection = 'terminal';
      cameraCtrl.flyTo('terminal', userPausedMotion);
      ui.setActivePanel('terminal');
      terminal.onOpen();
      renderSingleFrame();
      return;
    }

    if (
      sectionId === 'games' ||
      sectionId === 'garden' ||
      sectionId === 'opensource' ||
      sectionId === 'contact'
    ) {
      room.safebox.resetToIdle();
      activeSection = sectionId;
      cameraCtrl.flyTo(sectionId, userPausedMotion);
      ui.setActivePanel(sectionId);
      renderSingleFrame();
    }
  }

  function handleBackToRoom() {
    if (!activeSection) return;
    const prev = activeSection;
    activeSection = null;
    cameraCtrl.flyTo('overview', userPausedMotion);
    room.safebox.resetToIdle();
    ui.setActivePanel(null, prev);
    ui.announceStatus('Returned to workshop room.');
    renderSingleFrame();
  }

  function handleHoverSection(sectionId, fromKeyboard = false) {
    hoveredSectionId = sectionId;
    host.style.cursor = sectionId ? 'pointer' : 'default';
    if (!sectionId || activeSection) {
      ui.showHoverTooltip(null, null);
      return;
    }
    const anchor = room.hotspotAnchors[sectionId];
    if (anchor) {
      ui.showHoverTooltip(sectionId, projectPoint(anchor));
    } else if (fromKeyboard) {
      ui.showHoverTooltip(sectionId, { x: window.innerWidth / 2, y: window.innerHeight / 2 });
    }
  }

  // Projection helper for synced HTML hotspot buttons & tooltips
  const projVec = new THREE.Vector3();
  function projectPoint(worldPos) {
    projVec.copy(worldPos).project(camera);
    const visible = projVec.z >= -1 && projVec.z <= 1;
    return {
      x: (projVec.x * 0.5 + 0.5) * window.innerWidth,
      y: (-projVec.y * 0.5 + 0.5) * window.innerHeight,
      visible,
    };
  }

  function updateOverlays() {
    const projected = {};
    for (const [id, anchor] of Object.entries(room.hotspotAnchors)) {
      projected[id] = projectPoint(anchor);
    }
    ui.updateHotspotPositions(projected, activeSection !== null || isListDialogOpen);

    if (hoveredSectionId && !activeSection && !isListDialogOpen) {
      const p = projected[hoveredSectionId];
      ui.showHoverTooltip(hoveredSectionId, p && p.visible ? p : null);
    }
  }

  // --- Raycasting for Pointer Click/Tap & Hover ---
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();

  function pickSection(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(room.hitTargets, false);
    return hits.length > 0 ? hits[0].object.userData.sectionId : null;
  }

  let pointerMoved = false;
  let downX = 0;
  let downY = 0;

  renderer.domElement.addEventListener('pointerdown', (e) => {
    downX = e.clientX;
    downY = e.clientY;
    pointerMoved = false;
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) {
      pointerMoved = true;
    }
    const rect = renderer.domElement.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    cameraCtrl.setPointer(nx, ny);

    if (activeSection || isListDialogOpen) return;
    const hitId = pickSection(e.clientX, e.clientY);
    if (hitId !== hoveredSectionId) {
      handleHoverSection(hitId, false);
    }
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    if (pointerMoved || activeSection || isListDialogOpen) return;
    const hitId = pickSection(e.clientX, e.clientY);
    if (hitId) {
      handleSelectSection(hitId);
    }
  });

  // --- Keyboard Interaction (Esc returns + keys press physical 3D keycaps) ---
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !isListDialogOpen && activeSection) {
      e.preventDefault();
      handleBackToRoom();
      return;
    }

    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || isListDialogOpen) return;

    if (!e.metaKey && !e.ctrlKey && !e.altKey) {
      room.pressKey(e.key);
      if (userPausedMotion && !isTabHidden) {
        renderSingleFrame();
      }
    }
  });

  // --- Resize Handler ---
  window.addEventListener('resize', () => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    cameraCtrl.setSize(window.innerWidth, window.innerHeight);
    renderSingleFrame();
  });

  // --- Render Loop (pauses cleanly when tab hidden or List View open) ---
  function renderSingleFrame() {
    cameraCtrl.update(0.016, userPausedMotion);
    room.updateAmbient(0.016, simTime, userPausedMotion);
    renderer.render(scene, camera);
    updateOverlays();
  }

  function tick(now) {
    rafId = null;
    if (isTabHidden || isListDialogOpen) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    if (!userPausedMotion) {
      simTime += dt;
    }

    cameraCtrl.update(dt, userPausedMotion);
    room.updateAmbient(dt, simTime, userPausedMotion);
    renderer.render(scene, camera);
    updateOverlays();

    rafId = requestAnimationFrame(tick);
  }

  function syncLoopState() {
    if (isTabHidden || isListDialogOpen) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      return;
    }
    if (rafId === null) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  document.addEventListener('visibilitychange', () => {
    isTabHidden = document.hidden;
    syncLoopState();
  });

  renderSingleFrame();
  syncLoopState();
}

init();
