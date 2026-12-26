import * as THREE from 'three';

/**
 * Smooth damped camera fly-to controller with touch/mouse drag panning across
 * the workshop room, flick inertia, subtle desktop hover parallax, portrait
 * framing, and prefers-reduced-motion support.
 */
export function createCameraController(camera, config) {
  const goalPos = new THREE.Vector3();
  const goalTarget = new THREE.Vector3();
  const currentTarget = new THREE.Vector3();
  const displayPos = new THREE.Vector3();
  const displayTarget = new THREE.Vector3();

  let activeView = 'overview';
  let pointerX = 0; // -1..1 (desktop hover parallax)
  let pointerY = 0; // -1..1
  let isPortrait = false;
  let fovGoal = config.camera.overview.fov;

  // User pan state (active in overview mode)
  let panX = 0; // world-space slide left/right (-maxPanX..+maxPanX)
  let panY = 0; // gentle vertical tilt
  let velX = 0; // flick inertia
  let velY = 0;
  let viewportW = 1280;
  let viewportH = 800;

  function getPanBounds() {
    // On narrow portrait phones, allow sliding fully from the rainy window (-X)
    // across the desk to the corkboard, light switch, and workshop door (+X).
    if (isPortrait) {
      return { maxX: 1.9, minY: -0.22, maxY: 0.45 };
    }
    return { maxX: 0.72, minY: -0.14, maxY: 0.28 };
  }

  function clampPan() {
    const b = getPanBounds();
    panX = Math.max(-b.maxX, Math.min(b.maxX, panX));
    panY = Math.max(b.minY, Math.min(b.maxY, panY));
  }

  function computePose(viewName) {
    if (viewName !== 'overview') {
      const section = config.sections.find((s) => s.id === viewName);
      if (section?.camera) {
        const pose = isPortrait && section.cameraPortrait ? section.cameraPortrait : section.camera;
        return {
          pos: pose.position,
          target: pose.target,
          fov: pose.fov || 40,
        };
      }
    }

    if (isPortrait) {
      return {
        pos: config.camera.overviewPortrait.position,
        target: config.camera.overviewPortrait.target,
        fov: config.camera.overviewPortrait.fov,
      };
    }
    return {
      pos: config.camera.overview.position,
      target: config.camera.overview.target,
      fov: config.camera.overview.fov,
    };
  }

  function applyPose(viewName, instant = false) {
    activeView = viewName;
    const pose = computePose(viewName);
    goalPos.set(pose.pos[0], pose.pos[1], pose.pos[2]);
    goalTarget.set(pose.target[0], pose.target[1], pose.target[2]);
    fovGoal = pose.fov;

    // Reset slide/inertia whenever transitioning between overview and a zoomed object
    panX = 0;
    panY = 0;
    velX = 0;
    velY = 0;

    if (instant) {
      camera.position.copy(goalPos);
      currentTarget.copy(goalTarget);
      camera.fov = fovGoal;
      camera.updateProjectionMatrix();
      camera.lookAt(currentTarget);
    }
  }

  function setSize(width, height) {
    viewportW = Math.max(1, width);
    viewportH = Math.max(1, height);
    isPortrait = viewportW / viewportH < 0.92;
    camera.aspect = viewportW / viewportH;
    const prevPanX = panX;
    const prevPanY = panY;
    applyPose(activeView, true);
    if (activeView === 'overview') {
      panX = prevPanX;
      panY = prevPanY;
      clampPan();
    }
    camera.updateProjectionMatrix();
  }

  function setPointer(nx, ny) {
    pointerX = Math.max(-1, Math.min(1, nx));
    pointerY = Math.max(-1, Math.min(1, ny));
  }

  /** Pan camera smoothly in response to touch/mouse drag delta (pixels) */
  function panBy(dxPx, dyPx) {
    if (activeView !== 'overview') return;
    // Dragging finger right pulls the left side of the room into view (panX decreases)
    const scaleX = isPortrait ? 3.4 / viewportW : 2.1 / viewportW;
    const scaleY = isPortrait ? 1.5 / viewportH : 0.9 / viewportH;
    panX -= dxPx * scaleX;
    panY += dyPx * scaleY;
    clampPan();
  }

  /** Apply gentle release momentum (pixels/sec) */
  function setFlickVelocity(vxPx, vyPx) {
    if (activeView !== 'overview') return;
    const scaleX = isPortrait ? 3.4 / viewportW : 2.1 / viewportW;
    const scaleY = isPortrait ? 1.5 / viewportH : 0.9 / viewportH;
    velX = -Math.max(-1800, Math.min(1800, vxPx)) * scaleX;
    velY = Math.max(-900, Math.min(900, vyPx)) * scaleY;
  }

  function stopFlick() {
    velX = 0;
    velY = 0;
  }

  function flyTo(viewName, reducedMotion = false) {
    applyPose(viewName, reducedMotion);
  }

  function getActiveView() {
    return activeView;
  }

  function getPanRatio() {
    const b = getPanBounds();
    return b.maxX > 0 ? panX / b.maxX : 0; // -1 (left wall) .. +1 (right wall)
  }

  function update(dt, reducedMotion) {
    // Apply coasting inertia when user flicks across the room
    if (activeView === 'overview' && !reducedMotion && (Math.abs(velX) > 0.002 || Math.abs(velY) > 0.002)) {
      panX += velX * dt;
      panY += velY * dt;
      const b = getPanBounds();
      if (panX <= -b.maxX || panX >= b.maxX) velX = 0;
      if (panY <= b.minY || panY >= b.maxY) velY = 0;
      clampPan();
      const drag = Math.exp(-5.8 * dt);
      velX *= drag;
      velY *= drag;
    }

    // Keep camera comfortably inside the room while swinging look yaw smoothly toward
    // the left rainy window and right corkboard/switch/door walls.
    const camSlideX = Math.max(-1.05, Math.min(1.05, panX * 0.42));
    const lookSlideX = panX * 1.48;
    const lookSlideY = panY * 0.68;

    if (reducedMotion) {
      displayPos.set(goalPos.x + camSlideX, goalPos.y + panY * 0.25, goalPos.z);
      displayTarget.set(goalTarget.x + lookSlideX, goalTarget.y + lookSlideY, goalTarget.z);
      camera.position.copy(displayPos);
      currentTarget.copy(displayTarget);
      if (Math.abs(camera.fov - fovGoal) > 0.05) {
        camera.fov = fovGoal;
        camera.updateProjectionMatrix();
      }
      camera.lookAt(currentTarget);
      return;
    }

    const parallaxScale = activeView === 'overview' && !isPortrait ? 0.14 : activeView === 'overview' ? 0.0 : 0.04;
    displayPos.set(
      goalPos.x + camSlideX + pointerX * parallaxScale,
      goalPos.y + panY * 0.25 - pointerY * (parallaxScale * 0.55),
      goalPos.z
    );
    displayTarget.set(
      goalTarget.x + lookSlideX + pointerX * (parallaxScale * 0.25),
      goalTarget.y + lookSlideY - pointerY * (parallaxScale * 0.15),
      goalTarget.z
    );

    const alpha = 1 - Math.exp(-(activeView === 'overview' ? 8.5 : 5.0) * dt);
    camera.position.lerp(displayPos, alpha);
    currentTarget.lerp(displayTarget, alpha);

    if (Math.abs(camera.fov - fovGoal) > 0.04) {
      camera.fov += (fovGoal - camera.fov) * alpha;
      camera.updateProjectionMatrix();
    }

    camera.lookAt(currentTarget);
  }

  applyPose('overview', true);

  return {
    setSize,
    setPointer,
    panBy,
    setFlickVelocity,
    stopFlick,
    flyTo,
    getActiveView,
    getPanRatio,
    update,
  };
}
