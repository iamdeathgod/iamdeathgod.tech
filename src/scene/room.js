import * as THREE from 'three';
import {
  createContactShadowTexture,
  createCorkTexture,
  createCrtDisplay,
  createDeskWoodTexture,
  createFloorTexture,
  createLabelTexture,
  createLampPoolTexture,
  createPosterTexture,
  createRainTexture,
  createRugTexture,
  createSteamTexture,
  createWallTexture,
  createWindowSkyDisplay,
} from './textures.js';
import { createSafeBox } from './safeboxAnim.js';

/**
 * Builds the entire low-poly workshop room using primitive geometries,
 * procedural canvas textures, fake radial contact shadows (no real-time shadow maps),
 * and zero post-processing. Supports dynamic night/day theme switching.
 */
export function buildWorkshopRoom(theme) {
  const root = new THREE.Group();
  const hitTargets = []; // meshes with userData.sectionId for raycasting
  const hotspotAnchors = {}; // sectionId -> THREE.Vector3 (world coords for keyboard buttons)

  // Shared procedural textures
  const floorTex = createFloorTexture();
  const deskWoodTex = createDeskWoodTexture();
  const wallBackTex = createWallTexture('#293446');
  const wallSideTex = createWallTexture('#212b3b');
  const wallBackDayTex = createWallTexture('#dad2c4');
  const wallSideDayTex = createWallTexture('#cfc6b7');
  const contactShadowTex = createContactShadowTexture();
  const lampPoolTex = createLampPoolTexture();
  const steamTex = createSteamTexture();
  const rainTex = createRainTexture();
  const windowSky = createWindowSkyDisplay();
  windowSky.render('night', theme.windowSkyTop, theme.windowSkyBottom);
  const crtDisplay = createCrtDisplay();
  const rugTex = createRugTexture();
  const corkTex = createCorkTexture();
  const posterTex = createPosterTexture();

  // Helper: flat fake contact shadow plane
  function addShadow(parent, w, d, x, y, z, opacity = 0.55) {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        opacity,
        depthWrite: false,
      })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  // Helper: register clickable/keyboard target
  function registerHit(mesh, sectionId, anchorWorld) {
    mesh.userData.sectionId = sectionId;
    hitTargets.push(mesh);
    if (anchorWorld) {
      hotspotAnchors[sectionId] = new THREE.Vector3(...anchorWorld);
    }
  }

  // --- Lighting Rig (no real-time shadows — tuned for warm lamp vs cool blue night) ---
  const hemi = new THREE.HemisphereLight(theme.hemiSky, theme.hemiGround, theme.hemiIntensity);
  root.add(hemi);

  const ambient = new THREE.AmbientLight(theme.ambient, theme.ambientIntensity);
  root.add(ambient);

  // Warm tungsten desk lamp key light
  const lampPoint = new THREE.PointLight(theme.lampLight, 4.4, 5.2, 1.55);
  lampPoint.position.set(-0.62, 1.38, -1.24);
  root.add(lampPoint);

  // Subtle fill directly above SafeBox so glass edges and brass bolts sparkle gently
  const heroFill = new THREE.PointLight(0xffdfb5, 1.3, 2.4, 1.7);
  heroFill.position.set(0.08, 1.36, -0.78);
  root.add(heroFill);

  // Cool blue moonlight streaming through left window
  const moonDir = new THREE.DirectionalLight(theme.moonLight, 1.25);
  moonDir.position.set(-4.2, 2.6, 0.2);
  root.add(moonDir);

  const windowBounce = new THREE.PointLight(0x66a3e0, 2.8, 5.4, 1.5);
  windowBounce.position.set(-1.95, 1.68, -1.05);
  root.add(windowBounce);

  // --- Room Shell ---
  const floorMat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.9 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 6.4), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 0.4);
  root.add(floor);

  const backWallMat = new THREE.MeshStandardMaterial({ map: wallBackTex, roughness: 0.96 });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 3.6), backWallMat);
  backWall.position.set(0, 1.8, -2.2);
  root.add(backWall);

  const sideWallMat = new THREE.MeshStandardMaterial({ map: wallSideTex, roughness: 0.96 });
  // Left wall with window cutout (placed at x = -2.55 so the rainy window is framed beside the desk!)
  const leftWallGroup = new THREE.Group();
  leftWallGroup.position.x = -2.55;
  leftWallGroup.rotation.y = Math.PI / 2;
  const winW = 1.62;
  const winH = 1.44;
  // rotation.y = +PI/2 maps local +X -> world -Z, so world z = -1.10 => local x = +1.10
  const winCX = 1.10;
  const winCY = 1.68;
  // Below window
  const lwBot = new THREE.Mesh(new THREE.PlaneGeometry(6.4, winCY - winH / 2), sideWallMat);
  lwBot.position.set(-0.4, (winCY - winH / 2) / 2, 0);
  leftWallGroup.add(lwBot);
  // Above window
  const topH = 3.6 - (winCY + winH / 2);
  const lwTop = new THREE.Mesh(new THREE.PlaneGeometry(6.4, topH), sideWallMat);
  lwTop.position.set(-0.4, winCY + winH / 2 + topH / 2, 0);
  leftWallGroup.add(lwTop);
  // Back-side wall strip (local x > winCX + winW/2)
  const lwBackW = Math.max(0.05, 2.2 - (winCX + winW / 2));
  const lwBack = new THREE.Mesh(new THREE.PlaneGeometry(lwBackW, winH), sideWallMat);
  lwBack.position.set(winCX + winW / 2 + lwBackW / 2, winCY, 0);
  leftWallGroup.add(lwBack);
  // Front-side wall strip (local x < winCX - winW/2)
  const lwFrontW = 4.6;
  const lwFront = new THREE.Mesh(new THREE.PlaneGeometry(lwFrontW, winH), sideWallMat);
  lwFront.position.set(winCX - winW / 2 - lwFrontW / 2, winCY, 0);
  leftWallGroup.add(lwFront);
  root.add(leftWallGroup);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.6), sideWallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(2.55, 1.8, 0.4);
  root.add(rightWall);

  // Baseboards
  const trimMat = new THREE.MeshStandardMaterial({ color: theme.baseboard, roughness: 0.85 });
  const bbBack = new THREE.Mesh(new THREE.BoxGeometry(5.16, 0.14, 0.04), trimMat);
  bbBack.position.set(0, 0.07, -2.18);
  root.add(bbBack);
  const bbLeft = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 5.8), trimMat);
  bbLeft.position.set(-2.53, 0.07, 0.5);
  root.add(bbLeft);
  const bbRight = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 5.8), trimMat);
  bbRight.position.set(2.53, 0.07, 0.5);
  root.add(bbRight);

  // Subtle woven rug on floor
  const rug = new THREE.Mesh(
    new THREE.PlaneGeometry(3.25, 2.25),
    new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.98 })
  );
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(-0.05, 0.004, -0.45);
  root.add(rug);

  // Soft moonlight floor wash coming from left window
  const moonWash = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.1),
    new THREE.MeshBasicMaterial({
      map: lampPoolTex,
      color: 0x6ea8e8,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  moonWash.rotation.x = -Math.PI / 2;
  moonWash.position.set(-1.55, 0.008, -0.82);
  root.add(moonWash);

  // --- Rainy Night Window (left wall) ---
  const winGroup = new THREE.Group();
  winGroup.position.set(-2.55, winCY, -1.10);
  winGroup.rotation.y = Math.PI / 2;

  // Exterior night sky plane set slightly behind frame
  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(winW + 0.1, winH + 0.1),
    new THREE.MeshBasicMaterial({ map: windowSky.texture })
  );
  skyPlane.position.z = -0.22;
  winGroup.add(skyPlane);

  // Animated rain streaks pane
  const rainMat = new THREE.MeshBasicMaterial({
    map: rainTex,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const rainPane = new THREE.Mesh(new THREE.PlaneGeometry(winW - 0.06, winH - 0.06), rainMat);
  rainPane.position.z = -0.04;
  winGroup.add(rainPane);

  // Window wooden frame & mullions
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x3b2a20, roughness: 0.78 });
  const topFrame = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.16, 0.08, 0.16), frameMat);
  topFrame.position.set(0, winH / 2 + 0.02, 0.0);
  winGroup.add(topFrame);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.24, 0.07, 0.26), frameMat);
  sill.position.set(0, -winH / 2 - 0.02, 0.05);
  winGroup.add(sill);
  for (const fx of [-winW / 2 - 0.03, winW / 2 + 0.03]) {
    const sideF = new THREE.Mesh(new THREE.BoxGeometry(0.08, winH + 0.1, 0.14), frameMat);
    sideF.position.set(fx, 0, 0);
    winGroup.add(sideF);
  }
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.045, winH, 0.06), frameMat);
  mullionV.position.set(0, 0, -0.01);
  winGroup.add(mullionV);
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(winW, 0.045, 0.06), frameMat);
  mullionH.position.set(0, 0.1, -0.01);
  winGroup.add(mullionH);
  root.add(winGroup);

  // --- Desk ---
  const deskGroup = new THREE.Group();
  const deskY = 0.78;
  const deskW = 2.86;
  const deskD = 1.12;
  const deskZ = -1.25;

  // Desk floor shadow
  addShadow(root, deskW + 0.5, deskD + 0.45, 0, 0.009, deskZ, 0.62);

  const deskTop = new THREE.Mesh(
    new THREE.BoxGeometry(deskW, 0.065, deskD),
    new THREE.MeshStandardMaterial({ map: deskWoodTex, roughness: 0.72 })
  );
  deskTop.position.set(0, deskY - 0.0325, deskZ);
  deskGroup.add(deskTop);

  // Desk edge lip bevel feel
  const deskIronMat = new THREE.MeshStandardMaterial({ color: 0x22272f, roughness: 0.65, metalness: 0.35 });
  const legGeo = new THREE.BoxGeometry(0.055, deskY - 0.06, 0.055);
  for (const lx of [-deskW / 2 + 0.12, deskW / 2 - 0.12]) {
    for (const lz of [deskZ - deskD / 2 + 0.1, deskZ + deskD / 2 - 0.1]) {
      const leg = new THREE.Mesh(legGeo, deskIronMat);
      leg.position.set(lx, (deskY - 0.06) / 2, lz);
      deskGroup.add(leg);
    }
    const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, deskD - 0.22), deskIronMat);
    crossBar.position.set(lx, 0.18, deskZ);
    deskGroup.add(crossBar);
  }

  // Right-side under-desk drawer unit
  const drawerUnit = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.42, 0.78),
    new THREE.MeshStandardMaterial({ color: 0x4b3324, roughness: 0.8 })
  );
  drawerUnit.position.set(deskW / 2 - 0.42, deskY - 0.27, deskZ + 0.04);
  deskGroup.add(drawerUnit);
  for (const dy of [0.58, 0.44]) {
    const knob = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.018, 0.025),
      new THREE.MeshStandardMaterial({ color: 0xc9964e, metalness: 0.6, roughness: 0.35 })
    );
    knob.position.set(deskW / 2 - 0.42, dy, deskZ + 0.44);
    deskGroup.add(knob);
  }

  // Painted warm lamp pool directly on desktop
  const lampPool = new THREE.Mesh(
    new THREE.PlaneGeometry(2.15, 1.45),
    new THREE.MeshBasicMaterial({
      map: lampPoolTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  lampPool.rotation.x = -Math.PI / 2;
  lampPool.position.set(-0.32, deskY + 0.002, -1.20);
  deskGroup.add(lampPool);

  root.add(deskGroup);

  // --- Desk Chair (pulled gently to left so SafeBox stays unobstructed) ---
  const chair = new THREE.Group();
  chair.position.set(-0.42, 0, -0.04);
  chair.rotation.y = 0.28;
  addShadow(root, 0.85, 0.85, -0.42, 0.009, -0.04, 0.5);
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0x4d5a47, roughness: 0.9 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.44), cushionMat);
  seat.position.y = 0.45;
  chair.add(seat);
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.34, 0.06), cushionMat);
  backrest.position.set(0, 0.68, 0.2);
  backrest.rotation.x = -0.1;
  chair.add(backrest);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.38, 6), deskIronMat);
  post.position.y = 0.24;
  chair.add(post);
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.03, 0.04), deskIronMat);
    arm.position.y = 0.045;
    arm.rotation.y = (i * Math.PI) / 4;
    chair.add(arm);
  }
  root.add(chair);

  // --- HERO: SafeBox Glass Lockbox at Desk Center ---
  const safebox = createSafeBox(contactShadowTex);
  safebox.group.position.set(0.0, deskY, -1.20);
  root.add(safebox.group);
  registerHit(safebox.hitBox, 'safebox', [0.0, deskY + 0.32, -1.16]);

  // --- Warm Architect Desk Lamp ---
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-1.12, deskY, -1.46);
  addShadow(root, 0.34, 0.34, -1.12, deskY + 0.002, -1.46, 0.55);
  const lampBodyMat = new THREE.MeshStandardMaterial({ color: 0x3b493f, roughness: 0.48, metalness: 0.35 });
  const lampBrassMat = new THREE.MeshStandardMaterial({ color: 0xd9a152, roughness: 0.34, metalness: 0.72 });
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.04, 12), lampBodyMat);
  lampBase.position.y = 0.02;
  lampGroup.add(lampBase);
  const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.46, 0.028), lampBodyMat);
  arm1.position.set(0.04, 0.24, 0);
  arm1.rotation.z = -0.22;
  lampGroup.add(arm1);
  const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), lampBrassMat);
  elbow.position.set(0.09, 0.46, 0);
  lampGroup.add(elbow);
  const arm2 = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.42, 0.024), lampBodyMat);
  arm2.position.set(0.26, 0.57, 0.08);
  arm2.rotation.z = -1.04;
  arm2.rotation.x = 0.2;
  lampGroup.add(arm2);
  const shadeGroup = new THREE.Group();
  shadeGroup.position.set(0.45, 0.61, 0.14);
  shadeGroup.rotation.z = -0.78;
  shadeGroup.rotation.x = 0.24;
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.17, 12, 1, true), lampBodyMat);
  shade.material = lampBodyMat.clone();
  shade.material.side = THREE.DoubleSide;
  shadeGroup.add(shade);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.042, 10, 10),
    new THREE.MeshBasicMaterial({ color: theme.lampShadeGlow })
  );
  bulb.position.y = -0.045;
  shadeGroup.add(bulb);
  lampGroup.add(shadeGroup);
  root.add(lampGroup);

  // --- CRT Monitor (Placeholder for Phase 2) ---
  const crtGroup = new THREE.Group();
  crtGroup.position.set(-0.76, deskY, -1.48);
  crtGroup.rotation.y = 0.42;
  addShadow(root, 0.52, 0.46, -0.76, deskY + 0.002, -1.48, 0.58);
  const crtShellMat = new THREE.MeshStandardMaterial({ color: 0xc8bfa8, roughness: 0.72 });
  const crtStand = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.035, 0.24), crtShellMat);
  crtStand.position.y = 0.0175;
  crtGroup.add(crtStand);
  const crtBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.32), crtShellMat);
  crtBody.position.set(0, 0.20, -0.01);
  crtGroup.add(crtBody);
  const crtBack = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.24, 0.14), crtShellMat);
  crtBack.position.set(0, 0.19, -0.22);
  crtGroup.add(crtBack);
  const crtBezel = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.26, 0.02),
    new THREE.MeshStandardMaterial({ color: 0x1b2024, roughness: 0.65 })
  );
  crtBezel.position.set(0, 0.21, 0.151);
  crtGroup.add(crtBezel);
  const crtScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.31, 0.22),
    new THREE.MeshBasicMaterial({ map: crtDisplay.texture })
  );
  crtScreen.position.set(0, 0.21, 0.163);
  crtGroup.add(crtScreen);
  const crtLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.008, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0x62e39c })
  );
  crtLed.position.set(0.14, 0.068, 0.155);
  crtGroup.add(crtLed);
  root.add(crtGroup);
  const crtHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.38, 0.44),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  crtHit.position.set(0, 0.20, 0);
  crtGroup.add(crtHit);
  registerHit(crtHit, 'terminal', [-0.76, deskY + 0.44, -1.46]);

  // --- Mechanical Keyboard with Reactive Keys ---
  const kbGroup = new THREE.Group();
  kbGroup.position.set(-0.62, deskY, -0.92);
  kbGroup.rotation.y = 0.24;
  addShadow(root, 0.56, 0.24, -0.62, deskY + 0.002, -0.92, 0.52);

  const kbCase = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.028, 0.175),
    new THREE.MeshStandardMaterial({ color: 0x262c34, roughness: 0.62 })
  );
  kbCase.position.y = 0.014;
  kbGroup.add(kbCase);

  const keyBaseGeo = new THREE.BoxGeometry(0.027, 0.016, 0.027);
  const keyStdMat = new THREE.MeshStandardMaterial({ color: 0xd9d2c5, roughness: 0.72 });
  const keyModMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.72 });
  const keyAccentMat = new THREE.MeshStandardMaterial({ color: 0xc96953, roughness: 0.65 });
  const keyMap = new Map(); // normalized key string -> { mesh, restY, press }
  const allKeys = [];

  const rows = [
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
    ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']'],
    ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", 'enter'],
    ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'shift'],
  ];

  rows.forEach((row, rIdx) => {
    const z = -0.056 + rIdx * 0.034;
    const xOffset = -0.196 + rIdx * 0.008;
    row.forEach((label, cIdx) => {
      const isAccent = label === 'enter' || label === '1';
      const isMod = label === 'shift';
      const mesh = new THREE.Mesh(keyBaseGeo, isAccent ? keyAccentMat : isMod ? keyModMat : keyStdMat);
      if (label === 'enter' || label === 'shift') {
        mesh.scale.x = 1.55;
      }
      mesh.position.set(xOffset + cIdx * 0.034, 0.034, z);
      kbGroup.add(mesh);
      const entry = { mesh, restY: 0.034, press: 0 };
      keyMap.set(label, entry);
      allKeys.push(entry);
    });
  });
  // Spacebar
  const spaceMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.016, 0.026), keyStdMat);
  spaceMesh.position.set(-0.01, 0.034, 0.072);
  kbGroup.add(spaceMesh);
  const spaceEntry = { mesh: spaceMesh, restY: 0.034, press: 0 };
  keyMap.set(' ', spaceEntry);
  allKeys.push(spaceEntry);

  // Subtle retro mouse beside keyboard
  const mouse = new THREE.Mesh(
    new THREE.BoxGeometry(0.064, 0.032, 0.10),
    new THREE.MeshStandardMaterial({ color: 0xcbc3b4, roughness: 0.68 })
  );
  mouse.position.set(0.32, 0.016, 0.02);
  kbGroup.add(mouse);
  root.add(kbGroup);

  function pressKey(rawKey) {
    const k = String(rawKey || '').toLowerCase();
    const target = keyMap.get(k) || allKeys[Math.floor(Math.random() * allKeys.length)];
    if (target) {
      target.press = 1.0;
    }
  }

  // --- Steaming Ceramic Coffee Mug ---
  const mugGroup = new THREE.Group();
  mugGroup.position.set(0.56, deskY, -0.88);
  addShadow(root, 0.16, 0.16, 0.56, deskY + 0.002, -0.88, 0.5);

  const coaster = new THREE.Mesh(
    new THREE.CylinderGeometry(0.062, 0.062, 0.008, 12),
    new THREE.MeshStandardMaterial({ color: 0x8d5e37, roughness: 0.92 })
  );
  coaster.position.y = 0.004;
  mugGroup.add(coaster);

  const mugMat = new THREE.MeshStandardMaterial({ color: 0xe3dac9, roughness: 0.6 });
  const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.038, 0.092, 12), mugMat);
  mugBody.position.y = 0.054;
  mugGroup.add(mugBody);

  const mugCoffee = new THREE.Mesh(
    new THREE.CircleGeometry(0.039, 12),
    new THREE.MeshStandardMaterial({ color: 0x26150c, roughness: 0.35 })
  );
  mugCoffee.rotation.x = -Math.PI / 2;
  mugCoffee.position.y = 0.098;
  mugGroup.add(mugCoffee);

  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.007, 6, 10, Math.PI * 1.2), mugMat);
  mugHandle.position.set(0.042, 0.056, 0);
  mugHandle.rotation.z = -Math.PI / 2;
  mugGroup.add(mugHandle);

  // Rising steam wisps (lightweight textured planes)
  const steamWisps = [];
  for (let i = 0; i < 5; i++) {
    const mat = new THREE.MeshBasicMaterial({
      map: steamTex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const wisp = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.14), mat);
    wisp.position.set(0, 0.14, 0);
    mugGroup.add(wisp);
    steamWisps.push({ mesh: wisp, mat, offset: i / 5, sway: (i % 2 === 0 ? 1 : -1) * 0.018 });
  }
  root.add(mugGroup);

  // --- Film Camera (Placeholder for 500px external link) ---
  const camGroup = new THREE.Group();
  camGroup.position.set(0.86, deskY, -1.26);
  camGroup.rotation.y = -0.52;
  addShadow(root, 0.28, 0.22, 0.86, deskY + 0.002, -1.26, 0.5);
  const camBlack = new THREE.MeshStandardMaterial({ color: 0x1d2024, roughness: 0.65 });
  const camSilver = new THREE.MeshStandardMaterial({ color: 0xc9cdd4, roughness: 0.35, metalness: 0.72 });
  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.072), camBlack);
  camBody.position.y = 0.05;
  camGroup.add(camBody);
  const camTop = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.026, 0.074), camSilver);
  camTop.position.y = 0.11;
  camGroup.add(camTop);
  const prism = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.032, 0.062), camSilver);
  prism.position.set(0, 0.132, 0);
  camGroup.add(prism);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.062, 12), camBlack);
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, 0.055, 0.064);
  camGroup.add(lens);
  const lensGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.03, 12),
    new THREE.MeshStandardMaterial({ color: 0x4b749f, roughness: 0.12, metalness: 0.5 })
  );
  lensGlass.position.set(0, 0.055, 0.096);
  camGroup.add(lensGlass);
  const shutter = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.016, 8), camSilver);
  shutter.position.set(-0.062, 0.128, 0.01);
  camGroup.add(shutter);
  root.add(camGroup);
  const camHit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.22), new THREE.MeshBasicMaterial({ visible: false }));
  camHit.position.set(0, 0.09, 0.02);
  camGroup.add(camHit);
  registerHit(camHit, 'photos', [0.86, deskY + 0.22, -1.24]);

  // --- Potted Plant (Placeholder for Free Garden — Godot 4 game) ---
  const plantGroup = new THREE.Group();
  plantGroup.position.set(1.16, deskY, -1.56);
  addShadow(root, 0.26, 0.26, 1.16, deskY + 0.002, -1.56, 0.5);
  const potMat = new THREE.MeshStandardMaterial({ color: 0xb16244, roughness: 0.85 });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.064, 0.14, 10), potMat);
  pot.position.y = 0.07;
  plantGroup.add(pot);
  const potRim = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.094, 0.026, 10), potMat);
  potRim.position.y = 0.135;
  plantGroup.add(potRim);
  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.082, 0.082, 0.01, 10),
    new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.95 })
  );
  soil.position.y = 0.145;
  plantGroup.add(soil);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x4f8a5b, roughness: 0.78 });
  const leafLightMat = new THREE.MeshStandardMaterial({ color: 0x6ba66c, roughness: 0.76 });
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.12 + (i % 2) * 0.04, 0.012), leafMat);
    stem.position.set(Math.cos(angle) * 0.028, 0.2, Math.sin(angle) * 0.028);
    stem.rotation.z = Math.cos(angle) * 0.35;
    stem.rotation.x = Math.sin(angle) * 0.35;
    plantGroup.add(stem);

    const leaf = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.042 + (i % 2) * 0.008, 0),
      i % 2 === 0 ? leafMat : leafLightMat
    );
    leaf.scale.set(1.25, 0.45, 0.9);
    leaf.position.set(Math.cos(angle) * 0.072, 0.26 + (i % 2) * 0.035, Math.sin(angle) * 0.072);
    leaf.rotation.y = -angle;
    plantGroup.add(leaf);
  }
  root.add(plantGroup);
  const plantHit = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.28), new THREE.MeshBasicMaterial({ visible: false }));
  plantHit.position.set(0, 0.18, 0);
  plantGroup.add(plantHit);
  registerHit(plantHit, 'garden', [1.16, deskY + 0.38, -1.56]);

  // --- AgentBoxx Mini Linux Sandbox Box (front-right of desk, clear of camera & plant) ---
  const abGroup = new THREE.Group();
  abGroup.position.set(1.12, deskY, -0.92);
  abGroup.rotation.y = -0.22;
  addShadow(root, 0.36, 0.28, 1.12, deskY + 0.002, -0.92, 0.55);

  const abPlinthMat = new THREE.MeshStandardMaterial({ color: 0x1e2934, roughness: 0.5, metalness: 0.45 });
  const abPostMat = new THREE.MeshStandardMaterial({ color: 0x161d26, roughness: 0.6, metalness: 0.4 });
  const abGlassMat = new THREE.MeshStandardMaterial({
    color: 0x62d6bc,
    transparent: true,
    opacity: 0.24,
    roughness: 0.16,
    metalness: 0.1,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const abPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.028, 0.20), abPlinthMat);
  abPlinth.position.y = 0.014;
  abGroup.add(abPlinth);

  const abPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.20, 0.024),
    new THREE.MeshBasicMaterial({ map: createLabelTexture('AGENTBOXX', '#15202b', '#8ef0d4', '#49bfa9') })
  );
  abPlate.position.set(-0.015, 0.014, 0.101);
  abGroup.add(abPlate);

  const abLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.006, 6, 6),
    new THREE.MeshBasicMaterial({ color: 0x5ee6ce })
  );
  abLed.position.set(0.105, 0.014, 0.102);
  abGroup.add(abLed);

  // Translucent bubblewrap-teal containment shell
  const abW = 0.21;
  const abH = 0.14;
  const abD = 0.15;
  const abShell = new THREE.Mesh(new THREE.BoxGeometry(abW, abH, abD), abGlassMat);
  abShell.position.y = 0.028 + abH / 2;
  abGroup.add(abShell);

  const abPostGeo = new THREE.BoxGeometry(0.01, abH + 0.006, 0.01);
  for (const px of [-abW / 2, abW / 2]) {
    for (const pz of [-abD / 2, abD / 2]) {
      const p = new THREE.Mesh(abPostGeo, abPostMat);
      p.position.set(px, 0.028 + abH / 2, pz);
      abGroup.add(p);
    }
  }

  // Amber COPY card inside sandbox + cream ORIG sheet tucked safely outside back-right
  const copyCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.078, 0.068, 0.028),
    new THREE.MeshStandardMaterial({ color: 0xd98e46, emissive: 0x4d2808, emissiveIntensity: 0.3, roughness: 0.5 })
  );
  copyCard.position.set(-0.01, 0.078, 0.0);
  copyCard.rotation.y = 0.12;
  abGroup.add(copyCard);

  const copyLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.072, 0.028),
    new THREE.MeshBasicMaterial({ map: createLabelTexture('COPY', '#9c561a', '#fff4e4', '#f2b872') })
  );
  copyLabel.position.set(-0.01, 0.078, 0.015);
  copyLabel.rotation.y = 0.12;
  abGroup.add(copyLabel);

  const origCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.082, 0.012),
    new THREE.MeshStandardMaterial({ color: 0xebe3d3, roughness: 0.85 })
  );
  origCard.position.set(0.085, 0.068, -0.092);
  origCard.rotation.z = -0.08;
  abGroup.add(origCard);

  root.add(abGroup);
  const abHit = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.26), new THREE.MeshBasicMaterial({ visible: false }));
  abHit.position.set(0, 0.10, 0);
  abGroup.add(abHit);
  registerHit(abHit, 'agentboxx', [1.12, deskY + 0.22, -0.92]);

  // --- Wall Shelf with Game Controller & Boxes (Placeholder for Games) ---
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(-0.08, 1.98, -1.99);
  const shelfPlank = new THREE.Mesh(
    new THREE.BoxGeometry(1.48, 0.045, 0.28),
    new THREE.MeshStandardMaterial({ map: deskWoodTex, roughness: 0.78 })
  );
  shelfGroup.add(shelfPlank);
  for (const bx of [-0.52, 0.52]) {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.16, 0.2), deskIronMat);
    bracket.position.set(bx, -0.09, -0.03);
    shelfGroup.add(bracket);
  }
  // 2 game boxes (Valorant, Free Fire)
  const gameCases = [
    { x: -0.44, color: 0xc94a4f }, // Valorant crimson
    { x: -0.34, color: 0xe08a38 }, // Free Fire amber/orange
  ];
  gameCases.forEach((gc) => {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.24, 0.18),
      new THREE.MeshStandardMaterial({ color: gc.color, roughness: 0.65 })
    );
    box.position.set(gc.x, 0.142, 0);
    shelfGroup.add(box);
  });
  // Low-poly Game Controller on shelf
  const ctrl = new THREE.Group();
  ctrl.position.set(0.22, 0.06, 0.02);
  ctrl.rotation.x = -0.35;
  const ctrlMat = new THREE.MeshStandardMaterial({ color: 0xd8d3c8, roughness: 0.55 });
  const ctrlBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.048), ctrlMat);
  ctrl.add(ctrlBody);
  for (const gx of [-0.11, 0.11]) {
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.052), ctrlMat);
    grip.position.set(gx, -0.055, 0);
    grip.rotation.z = gx < 0 ? 0.3 : -0.3;
    ctrl.add(grip);
  }
  const btnColors = [0x4ea3e3, 0xe06253, 0x5ec985, 0xe8bc54];
  btnColors.forEach((bc, i) => {
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.011, 6, 6),
      new THREE.MeshBasicMaterial({ color: bc })
    );
    b.position.set(0.06 + (i % 2) * 0.026, 0.01 + Math.floor(i / 2) * 0.026 - 0.01, 0.028);
    ctrl.add(b);
  });
  shelfGroup.add(ctrl);
  // Small book stack on far right of shelf
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.16), new THREE.MeshStandardMaterial({ color: 0x3b526b, roughness: 0.85 }));
  b1.position.set(0.55, 0.047, 0);
  shelfGroup.add(b1);
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.14), new THREE.MeshStandardMaterial({ color: 0x8f4f3c, roughness: 0.85 }));
  b2.position.set(0.55, 0.095, 0.005);
  shelfGroup.add(b2);
  root.add(shelfGroup);
  const shelfHit = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.36, 0.36), new THREE.MeshBasicMaterial({ visible: false }));
  shelfHit.position.set(0, 0.12, 0.02);
  shelfGroup.add(shelfHit);
  registerHit(shelfHit, 'games', [-0.08, 2.24, -1.94]);

  // --- Corkboard (Placeholder for Open Source / SafeBox contributing) ---
  const corkGroup = new THREE.Group();
  corkGroup.position.set(1.36, 1.72, -2.16);
  const corkFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 0.045), frameMat);
  corkGroup.add(corkFrame);
  const corkFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.60),
    new THREE.MeshStandardMaterial({ map: corkTex, roughness: 0.92 })
  );
  corkFace.position.z = 0.025;
  corkGroup.add(corkFace);
  // Pinned notes
  const notes = [
    { x: -0.22, y: 0.12, w: 0.22, h: 0.20, rot: -0.06, color: 0xefe5c8 },
    { x: 0.14, y: 0.11, w: 0.26, h: 0.18, rot: 0.05, color: 0xd9e8df },
    { x: -0.08, y: -0.14, w: 0.28, h: 0.16, rot: 0.03, color: 0xe6d2a2 },
  ];
  notes.forEach((n) => {
    const note = new THREE.Mesh(
      new THREE.PlaneGeometry(n.w, n.h),
      new THREE.MeshStandardMaterial({ color: n.color, roughness: 0.92 })
    );
    note.position.set(n.x, n.y, 0.03);
    note.rotation.z = n.rot;
    corkGroup.add(note);
    const pin = new THREE.Mesh(
      new THREE.SphereGeometry(0.013, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xd45b4e })
    );
    pin.position.set(n.x, n.y + n.h * 0.36, 0.038);
    corkGroup.add(pin);
  });
  root.add(corkGroup);
  const corkHit = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.72, 0.14), new THREE.MeshBasicMaterial({ visible: false }));
  corkHit.position.set(0, 0, 0.04);
  corkGroup.add(corkHit);
  registerHit(corkHit, 'opensource', [1.36, 1.98, -2.08]);

  // --- Framed Night Poster (back-left decor balancing the corkboard) ---
  const posterGroup = new THREE.Group();
  posterGroup.position.set(-1.38, 1.82, -2.17);
  const posterFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.035), frameMat);
  posterGroup.add(posterFrame);
  const posterArt = new THREE.Mesh(
    new THREE.PlaneGeometry(0.48, 0.64),
    new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.85 })
  );
  posterArt.position.z = 0.02;
  posterGroup.add(posterArt);
  root.add(posterGroup);

  // --- Workshop Door (right wall, clearly visible in overview) ---
  const doorGroup = new THREE.Group();
  doorGroup.position.set(2.52, 0, -1.06);
  doorGroup.rotation.y = -Math.PI / 2;
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.22, 0.08), frameMat);
  doorFrame.position.y = 1.11;
  doorGroup.add(doorFrame);
  const doorPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 2.12, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x4b382b, roughness: 0.82 })
  );
  doorPanel.position.set(0, 1.07, 0.03);
  doorGroup.add(doorPanel);
  const doorHandle = new THREE.Mesh(
    new THREE.SphereGeometry(0.036, 8, 8),
    lampBrassMat
  );
  doorHandle.position.set(-0.34, 1.02, 0.09);
  doorGroup.add(doorHandle);
  root.add(doorGroup);
  const doorHit = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.25, 0.2), new THREE.MeshBasicMaterial({ visible: false }));
  doorHit.position.set(0, 1.12, 0.08);
  doorGroup.add(doorHit);
  registerHit(doorHit, 'contact', [2.36, 1.38, -1.06]);

  // --- Light Switch (back wall right beside doorway, faces camera cleanly) ---
  const switchGroup = new THREE.Group();
  switchGroup.position.set(2.18, 1.24, -2.17);
  const switchPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.16, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xd9d2c5, roughness: 0.65 })
  );
  switchGroup.add(switchPlate);
  const switchToggle = new THREE.Mesh(
    new THREE.BoxGeometry(0.028, 0.056, 0.024),
    new THREE.MeshStandardMaterial({ color: 0xf2ece1, roughness: 0.55 })
  );
  switchToggle.position.set(0, -0.008, 0.014);
  switchToggle.rotation.x = 0.25;
  switchGroup.add(switchToggle);
  root.add(switchGroup);
  const switchHit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.16), new THREE.MeshBasicMaterial({ visible: false }));
  switchGroup.add(switchHit);
  registerHit(switchHit, 'theme', [2.18, 1.32, -2.10]);

  let currentThemeMode = 'night';
  let baseLampIntensity = theme.lampIntensity;

  function setTheme(mode, nextTheme) {
    currentThemeMode = mode === 'day' ? 'day' : 'night';
    baseLampIntensity = nextTheme.lampIntensity;

    hemi.color.setHex(nextTheme.hemiSky);
    hemi.groundColor.setHex(nextTheme.hemiGround);
    hemi.intensity = nextTheme.hemiIntensity;

    ambient.color.setHex(nextTheme.ambient);
    ambient.intensity = nextTheme.ambientIntensity;

    lampPoint.color.setHex(nextTheme.lampLight);
    lampPoint.intensity = baseLampIntensity;

    heroFill.color.setHex(nextTheme.heroFillColor);
    heroFill.intensity = nextTheme.heroFillIntensity;

    moonDir.color.setHex(nextTheme.moonLight);
    moonDir.intensity = nextTheme.moonIntensity;

    windowBounce.color.setHex(nextTheme.windowBounceColor);
    windowBounce.intensity = nextTheme.windowBounceIntensity;

    moonWash.material.color.setHex(nextTheme.moonWashColor);
    moonWash.material.opacity = nextTheme.moonWashOpacity;

    rainMat.opacity = nextTheme.rainOpacity;

    bulb.material.color.setHex(nextTheme.lampShadeGlow);
    lampPool.material.opacity = nextTheme.lampPoolOpacity;

    backWallMat.map = currentThemeMode === 'day' ? wallBackDayTex : wallBackTex;
    backWallMat.color.setHex(0xffffff);
    backWallMat.needsUpdate = true;

    sideWallMat.map = currentThemeMode === 'day' ? wallSideDayTex : wallSideTex;
    sideWallMat.color.setHex(0xffffff);
    sideWallMat.needsUpdate = true;

    floorMat.color.setHex(nextTheme.floorTint);
    trimMat.color.setHex(nextTheme.baseboard);

    windowSky.render(currentThemeMode, nextTheme.windowSkyTop, nextTheme.windowSkyBottom);

    // Flip physical toggle switch lever (up = day, down = night)
    if (currentThemeMode === 'day') {
      switchToggle.position.y = 0.008;
      switchToggle.rotation.x = -0.25;
    } else {
      switchToggle.position.y = -0.008;
      switchToggle.rotation.x = 0.25;
    }
  }

  // --- Ambient Animation Update ---
  function updateAmbient(dt, time, reducedMotion) {
    // Update reactive keyboard key springs (always responsive even with reduced motion)
    for (let i = 0; i < allKeys.length; i++) {
      const k = allKeys[i];
      if (k.press > 0.001) {
        k.press = Math.max(0, k.press - dt * 6.5);
        k.mesh.position.y = k.restY - k.press * 0.009;
      }
    }

    // Update SafeBox isolation animation
    safebox.update(dt, time, reducedMotion);

    if (reducedMotion) {
      for (const w of steamWisps) {
        w.mat.opacity = 0.16;
      }
      return;
    }

    // Rain falling steadily across window pane
    rainTex.offset.y += dt * (currentThemeMode === 'day' ? 0.32 : 0.55);
    rainTex.offset.x -= dt * 0.06;

    // Gentle steam rising & curling from coffee mug
    for (const w of steamWisps) {
      const p = (time * 0.34 + w.offset) % 1;
      w.mesh.position.y = 0.13 + p * 0.22;
      w.mesh.position.x = Math.sin(p * Math.PI * 2 + w.offset * 6) * w.sway;
      w.mesh.scale.setScalar(0.65 + p * 0.75);
      w.mat.opacity = Math.sin(p * Math.PI) * 0.34;
    }

    // Very subtle tungsten filament breath at night only
    lampPoint.intensity =
      currentThemeMode === 'night'
        ? baseLampIntensity + Math.sin(time * 0.9) * 0.12
        : baseLampIntensity;
  }

  return {
    root,
    hitTargets,
    hotspotAnchors,
    safebox,
    crtDisplay,
    pressKey,
    setTheme,
    updateAmbient,
  };
}
