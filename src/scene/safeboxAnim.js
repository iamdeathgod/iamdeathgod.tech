import * as THREE from 'three';
import { createLabelTexture, createSafeBoxPlateTexture } from './textures.js';

/**
 * Builds the centerpiece SafeBox glass lockbox and its interactive 3D isolation
 * animation (mirroring safebox-probe: import → seal/verify → block Files & TCP → contain).
 *
 * Uses simple low-poly primitives + fake contact shadows (zero real-time shadow maps,
 * zero post-processing) so it stays silky smooth on Intel UHD 620.
 */
export function createSafeBox(contactShadowTex) {
  const group = new THREE.Group();
  group.name = 'safebox-root';

  // Helper for crisp low-poly contact shadow decal
  function addShadow(w, d, x, y, z, opacity = 0.6) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        opacity,
        depthWrite: false,
      })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    group.add(m);
    return m;
  }

  // Contact shadows under plinth and flanking targets
  addShadow(0.68, 0.56, 0, 0.002, 0, 0.68);
  addShadow(0.24, 0.22, -0.45, 0.002, 0.02, 0.48);
  addShadow(0.24, 0.22, 0.45, 0.002, 0.02, 0.48);

  // Materials (reused where possible for fewer state changes)
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x2a3340,
    roughness: 0.48,
    metalness: 0.55,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x1a212b,
    roughness: 0.6,
    metalness: 0.4,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd9a152,
    roughness: 0.35,
    metalness: 0.72,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x9ec8e8,
    transparent: true,
    opacity: 0.2,
    roughness: 0.14,
    metalness: 0.12,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const shieldFrameMat = new THREE.MeshBasicMaterial({
    color: 0x49bfa9,
    transparent: true,
    opacity: 0.32,
  });

  // --- Base Plinth ---
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.045, 0.40), metalMat);
  plinth.position.y = 0.0225;
  group.add(plinth);

  // Corner bolts on plinth
  const boltGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.008, 6);
  for (const bx of [-0.22, 0.22]) {
    for (const bz of [-0.17, 0.17]) {
      const bolt = new THREE.Mesh(boltGeo, brassMat);
      bolt.position.set(bx, 0.047, bz);
      group.add(bolt);
    }
  }

  // Front engraved plate
  const plateTex = createSafeBoxPlateTexture();
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.036),
    new THREE.MeshBasicMaterial({ map: plateTex })
  );
  plate.position.set(-0.02, 0.0225, 0.201);
  group.add(plate);

  // Status LED on plinth right front
  const ledMat = new THREE.MeshBasicMaterial({ color: 0x49bfa9 });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 8), ledMat);
  led.position.set(0.18, 0.0225, 0.202);
  group.add(led);

  // Inner allowed container floor tray (AppContainer folder)
  const trayMat = new THREE.MeshStandardMaterial({
    color: 0x1a3836,
    emissive: 0x2f8f7e,
    emissiveIntensity: 0.35,
    roughness: 0.6,
  });
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.008, 0.25), trayMat);
  tray.position.set(0, 0.049, 0);
  group.add(tray);

  // Subtle inner rim strips indicating isolated safe zone
  const rimStripGeo = new THREE.BoxGeometry(0.36, 0.006, 0.008);
  for (const rz of [-0.13, 0.13]) {
    const strip = new THREE.Mesh(rimStripGeo, shieldFrameMat);
    strip.position.set(0, 0.055, rz);
    group.add(strip);
  }

  // --- Glass Enclosure (0.40 x 0.29 x 0.30, sitting on plinth top y=0.045) ---
  const boxW = 0.40;
  const boxH = 0.29;
  const boxD = 0.30;
  const boxY = 0.045 + boxH / 2;

  // Back, left, right, top glass panels
  const backPanel = new THREE.Mesh(new THREE.PlaneGeometry(boxW, boxH), glassMat);
  backPanel.position.set(0, boxY, -boxD / 2);
  group.add(backPanel);

  const leftPanel = new THREE.Mesh(new THREE.PlaneGeometry(boxD, boxH), glassMat);
  leftPanel.rotation.y = Math.PI / 2;
  leftPanel.position.set(-boxW / 2, boxY, 0);
  group.add(leftPanel);

  const rightPanel = new THREE.Mesh(new THREE.PlaneGeometry(boxD, boxH), glassMat);
  rightPanel.rotation.y = -Math.PI / 2;
  rightPanel.position.set(boxW / 2, boxY, 0);
  group.add(rightPanel);

  const topPanel = new THREE.Mesh(new THREE.PlaneGeometry(boxW, boxD), glassMat);
  topPanel.rotation.x = -Math.PI / 2;
  topPanel.position.set(0, 0.045 + boxH, 0);
  group.add(topPanel);

  // Solid corner frame posts
  const postGeo = new THREE.BoxGeometry(0.018, boxH + 0.012, 0.018);
  for (const px of [-boxW / 2, boxW / 2]) {
    for (const pz of [-boxD / 2, boxD / 2]) {
      const post = new THREE.Mesh(postGeo, trimMat);
      post.position.set(px, boxY, pz);
      group.add(post);
    }
  }

  // Top & bottom frame bars
  const hBarX = new THREE.BoxGeometry(boxW + 0.018, 0.016, 0.016);
  const hBarZ = new THREE.BoxGeometry(0.016, 0.016, boxD + 0.018);
  for (const by of [0.045 + boxH, 0.052]) {
    for (const bz of [-boxD / 2, boxD / 2]) {
      const bar = new THREE.Mesh(hBarX, trimMat);
      bar.position.set(0, by, bz);
      group.add(bar);
    }
    for (const bx of [-boxW / 2, boxW / 2]) {
      const bar = new THREE.Mesh(hBarZ, trimMat);
      bar.position.set(bx, by, 0);
      group.add(bar);
    }
  }

  // Subtle brass padlock icon/clasp on top edge
  const lockTop = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.024, 0.036), brassMat);
  lockTop.position.set(0, 0.045 + boxH + 0.016, boxD / 2 - 0.01);
  group.add(lockTop);

  // Hinged front glass door (pivots on left edge x = -boxW/2, z = boxD/2)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-boxW / 2, boxY, boxD / 2);
  const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(boxW - 0.02, boxH - 0.02), glassMat);
  doorGlass.position.set(boxW / 2, 0, 0);
  doorPivot.add(doorGlass);

  // Door inner edge frame + brass handle
  const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(boxW - 0.01, 0.012, 0.012), shieldFrameMat);
  doorFrameTop.position.set(boxW / 2, boxH / 2 - 0.01, 0);
  doorPivot.add(doorFrameTop);

  const doorFrameRight = new THREE.Mesh(new THREE.BoxGeometry(0.012, boxH - 0.01, 0.012), shieldFrameMat);
  doorFrameRight.position.set(boxW - 0.01, 0, 0);
  doorPivot.add(doorFrameRight);

  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.055, 0.022), brassMat);
  handle.position.set(boxW - 0.032, 0, 0.014);
  doorPivot.add(handle);
  group.add(doorPivot);

  // Subtle glowing shield barrier wireframes on left/right walls (light up red on block!)
  const leftBarrierMat = new THREE.MeshBasicMaterial({
    color: 0xff4c3b,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const rightBarrierMat = new THREE.MeshBasicMaterial({
    color: 0xff4c3b,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const barrierGeo = new THREE.PlaneGeometry(boxD * 0.92, boxH * 0.88);
  const leftBarrier = new THREE.Mesh(barrierGeo, leftBarrierMat);
  leftBarrier.rotation.y = Math.PI / 2;
  leftBarrier.position.set(-boxW / 2 - 0.005, boxY, 0);
  group.add(leftBarrier);

  const rightBarrier = new THREE.Mesh(barrierGeo, rightBarrierMat);
  rightBarrier.rotation.y = -Math.PI / 2;
  rightBarrier.position.set(boxW / 2 + 0.005, boxY, 0);
  group.add(rightBarrier);

  // Crisp X cross marks on blocked faces (also tilted slightly toward front camera for immediate readability)
  function createBlockCross(mat) {
    const cross = new THREE.Group();
    const barGeo = new THREE.BoxGeometry(0.145, 0.024, 0.012);
    const a = new THREE.Mesh(barGeo, mat);
    a.rotation.z = Math.PI / 4;
    const b = new THREE.Mesh(barGeo, mat);
    b.rotation.z = -Math.PI / 4;
    cross.add(a, b);
    return cross;
  }

  const leftCrossMat = new THREE.MeshBasicMaterial({ color: 0xff5a4a, transparent: true, opacity: 0 });
  const leftCross = createBlockCross(leftCrossMat);
  leftCross.position.set(-boxW / 2 - 0.02, boxY, boxD / 2 + 0.015);
  group.add(leftCross);

  const rightCrossMat = new THREE.MeshBasicMaterial({ color: 0xff5a4a, transparent: true, opacity: 0 });
  const rightCross = createBlockCross(rightCrossMat);
  rightCross.position.set(boxW / 2 + 0.02, boxY, boxD / 2 + 0.015);
  group.add(rightCross);

  // --- Untrusted Program Block (.EXE) ---
  const exeGroup = new THREE.Group();
  const exeTex = createLabelTexture('.EXE', '#b8682f', '#fff3e2', '#f2b36e');
  const exeBodyMat = new THREE.MeshStandardMaterial({
    color: 0xd98042,
    emissive: 0x6b3210,
    emissiveIntensity: 0.45,
    roughness: 0.42,
    metalness: 0.15,
  });
  const exeCube = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.095, 0.095), exeBodyMat);
  exeGroup.add(exeCube);

  const exeFront = new THREE.Mesh(
    new THREE.PlaneGeometry(0.088, 0.036),
    new THREE.MeshBasicMaterial({ map: exeTex })
  );
  exeFront.position.z = 0.049;
  exeGroup.add(exeFront);
  exeGroup.position.set(0, 0.155, 0);
  group.add(exeGroup);

  // --- Animated Probe Pulses (attempt Files & Network) ---
  const probeGeo = new THREE.SphereGeometry(0.019, 8, 8);
  const filesProbeMat = new THREE.MeshBasicMaterial({ color: 0xf27d6b, transparent: true, opacity: 0 });
  const filesProbe = new THREE.Mesh(probeGeo, filesProbeMat);
  filesProbe.position.set(-0.08, 0.165, 0);
  group.add(filesProbe);

  const netProbeMat = new THREE.MeshBasicMaterial({ color: 0xf27d6b, transparent: true, opacity: 0 });
  const netProbe = new THREE.Mesh(probeGeo, netProbeMat);
  netProbe.position.set(0.08, 0.165, 0);
  group.add(netProbe);

  // Local safe container write pulse (allowed!)
  const localPulseMat = new THREE.MeshBasicMaterial({
    color: 0x5ee6ce,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const localPulse = new THREE.Mesh(new THREE.RingGeometry(0.055, 0.078, 16), localPulseMat);
  localPulse.rotation.x = -Math.PI / 2;
  localPulse.position.set(0, 0.057, 0);
  group.add(localPulse);

  // --- Flanking External Targets ---
  // Left: Host Files / Documents canary folder
  const filesTarget = new THREE.Group();
  filesTarget.position.set(-0.45, 0, 0.02);
  const folderBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.09, 0.055),
    new THREE.MeshStandardMaterial({ color: 0xc29b59, roughness: 0.72 })
  );
  folderBase.position.y = 0.05;
  filesTarget.add(folderBase);
  const folderTab = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.022, 0.055),
    new THREE.MeshStandardMaterial({ color: 0xb08a49, roughness: 0.72 })
  );
  folderTab.position.set(-0.035, 0.102, 0);
  filesTarget.add(folderTab);

  // White canary sheet peeking out
  const paper = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.075, 0.012),
    new THREE.MeshStandardMaterial({ color: 0xeae2d2, roughness: 0.9 })
  );
  paper.position.set(0.008, 0.086, 0);
  paper.rotation.z = -0.06;
  filesTarget.add(paper);

  const filesLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.17, 0.064),
    new THREE.MeshBasicMaterial({ map: createLabelTexture('FILES', '#1b222c', '#f2ece1', '#c29b59') })
  );
  filesLabel.position.set(0, 0.165, 0);
  filesTarget.add(filesLabel);
  group.add(filesTarget);

  // Right: Network / Outbound TCP mini node
  const netTarget = new THREE.Group();
  netTarget.position.set(0.45, 0, 0.02);
  const netStand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.056, 0.02, 8),
    trimMat
  );
  netStand.position.y = 0.01;
  netTarget.add(netStand);
  const netPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.009, 0.009, 0.08, 6),
    metalMat
  );
  netPole.position.y = 0.055;
  netTarget.add(netPole);
  const netGlobe = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.055, 1),
    new THREE.MeshStandardMaterial({
      color: 0x5c8ec4,
      emissive: 0x1c3d63,
      emissiveIntensity: 0.45,
      wireframe: true,
    })
  );
  netGlobe.position.y = 0.105;
  netTarget.add(netGlobe);

  const netLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.17, 0.064),
    new THREE.MeshBasicMaterial({ map: createLabelTexture('TCP/IP', '#1b222c', '#f2ece1', '#5c8ec4') })
  );
  netLabel.position.set(0, 0.20, 0);
  netTarget.add(netLabel);
  group.add(netTarget);

  // Click target bounding box (invisible, easier raycasting on touch & mouse)
  const hitBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.40, 0.50),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitBox.position.set(0, 0.18, 0.02);
  hitBox.userData.sectionId = 'safebox';
  group.add(hitBox);

  // --- Animation State Machine ---
  // Phases: 'idle' (overview), or active timeline 0..10s looping cleanly across 4 steps
  let mode = 'idle'; // 'idle' | 'playing' | 'paused_step'
  let elapsed = 0;
  let currentStep = 0;
  let onStepChange = null;
  const stepDuration = 2.6;
  const totalDuration = stepDuration * 4;

  function setStepCallback(fn) {
    onStepChange = fn;
  }

  function startSequence() {
    mode = 'playing';
    elapsed = 0;
    currentStep = -1;
  }

  function jumpToStep(stepIndex) {
    mode = 'paused_step';
    const clamped = Math.max(0, Math.min(3, stepIndex));
    elapsed = clamped * stepDuration + 1.25;
    currentStep = clamped;
    onStepChange?.(clamped);
  }

  function resetToIdle() {
    mode = 'idle';
    elapsed = 0;
    currentStep = 0;
    doorPivot.rotation.y = 0;
    exeGroup.position.set(0, 0.155, 0);
    exeGroup.rotation.set(0, 0, 0);
    filesProbeMat.opacity = 0;
    netProbeMat.opacity = 0;
    leftBarrierMat.opacity = 0;
    rightBarrierMat.opacity = 0;
    leftCrossMat.opacity = 0;
    rightCrossMat.opacity = 0;
    localPulseMat.opacity = 0;
    trayMat.emissiveIntensity = 0.35;
    ledMat.color.setHex(0x49bfa9);
    shieldFrameMat.color.setHex(0x49bfa9);
    shieldFrameMat.opacity = 0.3;
  }

  function smoothstep(a, b, x) {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function update(dt, time, reducedMotion) {
    // Gentle wireframe rotation on TCP node (still honors reduced motion)
    if (!reducedMotion) {
      netGlobe.rotation.y = time * 0.45;
    }

    if (mode === 'idle') {
      // Quiet living room state
      exeGroup.position.y = reducedMotion ? 0.155 : 0.155 + Math.sin(time * 1.4) * 0.008;
      exeGroup.rotation.y = reducedMotion ? 0.15 : Math.sin(time * 0.6) * 0.12;
      doorPivot.rotation.y = 0;
      filesProbeMat.opacity = 0;
      netProbeMat.opacity = 0;
      leftBarrierMat.opacity = 0;
      rightBarrierMat.opacity = 0;
      leftCrossMat.opacity = 0;
      rightCrossMat.opacity = 0;
      localPulseMat.opacity = 0;
      filesTarget.visible = true;
      netTarget.visible = true;
      return;
    }

    // Active SafeBox inspection mode
    if (mode === 'playing' && !reducedMotion) {
      elapsed += dt;
      if (elapsed >= totalDuration) {
        elapsed = elapsed % totalDuration;
      }
    }

    const step = Math.min(3, Math.floor(elapsed / stepDuration));
    const localT = (elapsed - step * stepDuration) / stepDuration; // 0..1 within step

    if (step !== currentStep) {
      currentStep = step;
      onStepChange?.(step);
    }

    // Reset default opacities before applying step visuals
    filesProbeMat.opacity = 0;
    netProbeMat.opacity = 0;
    leftBarrierMat.opacity = 0;
    rightBarrierMat.opacity = 0;
    leftCrossMat.opacity = 0;
    rightCrossMat.opacity = 0;
    localPulseMat.opacity = 0;

    if (step === 0) {
      // Step 1: Import — front door opens, .exe slides from front into container tray
      const openAmt = smoothstep(0.0, 0.25, localT);
      const slide = smoothstep(0.2, 0.85, localT);
      doorPivot.rotation.y = -openAmt * 1.55;
      exeGroup.position.set(0, 0.155 + Math.sin(slide * Math.PI) * 0.035, 0.42 * (1 - slide));
      exeGroup.rotation.y = (1 - slide) * 0.35;
      ledMat.color.setHex(0xe6a95c);
      shieldFrameMat.color.setHex(0xe6a95c);
      shieldFrameMat.opacity = 0.45;
      trayMat.emissiveIntensity = 0.25;
    } else if (step === 1) {
      // Step 2: Seal & verify — door swings closed, teal zero-capability shield turns on
      const closeAmt = smoothstep(0.0, 0.42, localT);
      doorPivot.rotation.y = -(1 - closeAmt) * 1.55;
      exeGroup.position.set(0, 0.155, 0);
      exeGroup.rotation.y = Math.sin(localT * Math.PI * 2) * 0.08;
      ledMat.color.setHex(0x49bfa9);
      shieldFrameMat.color.setHex(0x49bfa9);
      shieldFrameMat.opacity = 0.45 + smoothstep(0.35, 0.8, localT) * 0.45;
      trayMat.emissiveIntensity = 0.45 + smoothstep(0.4, 0.9, localT) * 0.35;
    } else if (step === 2) {
      // Step 3: Block escapes — probes race left (Files) and right (TCP) and bounce off glass
      doorPivot.rotation.y = 0;
      exeGroup.position.set(0, 0.155, 0);
      ledMat.color.setHex(0xe06a5a);
      shieldFrameMat.color.setHex(0x49bfa9);
      shieldFrameMat.opacity = 0.72;

      const cycle = (localT * 2) % 1;
      // Shoot out to glass wall (-0.185 / +0.185), then recoil back
      const reach = cycle < 0.45 ? smoothstep(0, 0.45, cycle) : 1 - smoothstep(0.45, 0.9, cycle);
      const hitFlash = cycle >= 0.38 && cycle <= 0.85 ? 1 - Math.abs(cycle - 0.55) * 2.2 : 0.25;
      const clampedFlash = Math.max(0.22, Math.min(1, hitFlash));

      filesProbe.position.set(-0.055 - reach * 0.135, 0.165, 0);
      netProbe.position.set(0.055 + reach * 0.135, 0.165, 0);
      filesProbeMat.opacity = 0.92;
      netProbeMat.opacity = 0.92;

      leftBarrierMat.opacity = clampedFlash * 0.32;
      rightBarrierMat.opacity = clampedFlash * 0.32;
      leftCrossMat.opacity = clampedFlash;
      rightCrossMat.opacity = clampedFlash;
      trayMat.emissiveIntensity = 0.45;
    } else {
      // Step 4: Contain & stop — local container write allowed, subtle teal ring inside
      doorPivot.rotation.y = 0;
      exeGroup.position.set(0, 0.155, 0);
      ledMat.color.setHex(0x49bfa9);
      shieldFrameMat.color.setHex(0x49bfa9);
      shieldFrameMat.opacity = 0.65;
      trayMat.emissiveIntensity = 0.85;

      const pulse = (localT * 1.6) % 1;
      localPulse.scale.setScalar(0.8 + pulse * 1.45);
      localPulseMat.opacity = (1 - pulse) * 0.75;

      // Keep quiet muted reminder on blocked sides
      leftCrossMat.opacity = 0.3;
      rightCrossMat.opacity = 0.3;
    }
  }

  return {
    group,
    hitBox,
    update,
    startSequence,
    jumpToStep,
    resetToIdle,
    setStepCallback,
  };
}
