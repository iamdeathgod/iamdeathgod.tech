import * as THREE from 'three';

/**
 * Smooth damped camera fly-to controller with gentle pointer parallax,
 * responsive desktop/portrait framing, and prefers-reduced-motion support.
 */
export function createCameraController(camera, config) {
  const goalPos = new THREE.Vector3();
  const goalTarget = new THREE.Vector3();
  const currentTarget = new THREE.Vector3();
  const displayPos = new THREE.Vector3();
  const displayTarget = new THREE.Vector3();

  let activeView = 'overview'; // 'overview' | 'safebox' | 'terminal'
  let pointerX = 0; // -1..1
  let pointerY = 0; // -1..1
  let isPortrait = false;
  let fovGoal = config.camera.overview.fov;

  function computePose(viewName) {
    if (viewName === 'safebox') {
      if (isPortrait) {
        return {
          pos: config.camera.safeboxPortrait.position,
          target: config.camera.safeboxPortrait.target,
          fov: 48,
        };
      }
      const section = config.sections.find((s) => s.id === 'safebox');
      return {
        pos: section.camera.position,
        target: section.camera.target,
        fov: 38,
      };
    }

    if (viewName === 'terminal') {
      if (isPortrait) {
        return {
          pos: config.camera.terminalPortrait.position,
          target: config.camera.terminalPortrait.target,
          fov: config.camera.terminalPortrait.fov,
        };
      }
      const section = config.sections.find((s) => s.id === 'terminal');
      return {
        pos: section.camera.position,
        target: section.camera.target,
        fov: 38,
      };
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

    if (instant) {
      camera.position.copy(goalPos);
      currentTarget.copy(goalTarget);
      camera.fov = fovGoal;
      camera.updateProjectionMatrix();
      camera.lookAt(currentTarget);
    }
  }

  function setSize(width, height) {
    isPortrait = width / Math.max(1, height) < 0.92;
    camera.aspect = width / Math.max(1, height);
    applyPose(activeView, true);
    camera.updateProjectionMatrix();
  }

  function setPointer(nx, ny) {
    pointerX = Math.max(-1, Math.min(1, nx));
    pointerY = Math.max(-1, Math.min(1, ny));
  }

  function flyTo(viewName, reducedMotion = false) {
    applyPose(viewName, reducedMotion);
  }

  function getActiveView() {
    return activeView;
  }

  function update(dt, reducedMotion) {
    if (reducedMotion) {
      camera.position.copy(goalPos);
      currentTarget.copy(goalTarget);
      if (Math.abs(camera.fov - fovGoal) > 0.05) {
        camera.fov = fovGoal;
        camera.updateProjectionMatrix();
      }
      camera.lookAt(currentTarget);
      return;
    }

    // Subtle handcrafted diorama parallax only on overview (smaller when inspecting SafeBox)
    const parallaxScale = activeView === 'overview' ? 0.16 : 0.045;
    displayPos.set(
      goalPos.x + pointerX * parallaxScale,
      goalPos.y - pointerY * (parallaxScale * 0.55),
      goalPos.z
    );
    displayTarget.set(
      goalTarget.x + pointerX * (parallaxScale * 0.25),
      goalTarget.y - pointerY * (parallaxScale * 0.15),
      goalTarget.z
    );

    const alpha = 1 - Math.exp(-5.0 * dt);
    camera.position.lerp(displayPos, alpha);
    currentTarget.lerp(displayTarget, alpha);

    if (Math.abs(camera.fov - fovGoal) > 0.04) {
      camera.fov += (fovGoal - camera.fov) * alpha;
      camera.updateProjectionMatrix();
    }

    camera.lookAt(currentTarget);
  }

  // Initialize starting pose immediately
  applyPose('overview', true);

  return {
    setSize,
    setPointer,
    flyTo,
    getActiveView,
    update,
  };
}
