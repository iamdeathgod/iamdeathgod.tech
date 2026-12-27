/**
 * Single source of truth for all site text, links, placeholders, palette tokens,
 * and workshop section metadata.
 *
 * Anything marked [PLACEHOLDER] is intentionally uninvented so Amit can fill in
 * the exact value in one place.
 */

export const SITE_CONFIG = {
  owner: {
    name: 'Amit Yadav',
    handle: 'iamdeathgod',
    githubUrl: 'https://github.com/iamdeathgod',
    siteUrl: 'https://iamdeathgod.tech/',
    roles: ['Coder', 'Open source supporter', 'Photographer', 'Gamer'],
    subtitleNight: 'Workshop · Night',
    subtitleDay: 'Workshop · Day',
    locationPlaceholder: '[LOCATION_PLACEHOLDER]',
    emailPlaceholder: 'deathgod@iamdeathgod.tech',
  },

  meta: {
    title: 'Amit Yadav — Workshop Portfolio',
    hintDesktop: 'Click any object in the room · Drag to slide · Type to press keys · Esc returns',
    hintTouch: 'Swipe left or right to explore · Tap any object or use the bar below',
    phaseNotice: 'All workshop objects are live. Unknown links remain marked as [PLACEHOLDER] until configured.',
  },

  // Theme palettes shared with Three.js lighting, walls, window sky, and light switch
  theme: {
    night: {
      background: 0x0f1927,
      fogColor: 0x101c2b,
      fogNear: 7.5,
      fogFar: 18.0,
      wallBackTint: 0xffffff,
      wallSideTint: 0xffffff,
      floorTint: 0xffffff,
      baseboard: 0x3b2a20,
      lampLight: 0xffc87e,
      lampIntensity: 4.35,
      lampPoolOpacity: 0.78,
      lampShadeGlow: 0xffe4b3,
      heroFillColor: 0xffdfb5,
      heroFillIntensity: 1.3,
      moonLight: 0x6ea0d8,
      moonIntensity: 1.25,
      windowBounceColor: 0x66a3e0,
      windowBounceIntensity: 2.8,
      moonWashColor: 0x6ea8e8,
      moonWashOpacity: 0.25,
      rainOpacity: 0.65,
      ambient: 0x3e5270,
      ambientIntensity: 0.72,
      hemiSky: 0x4c6e98,
      hemiGround: 0x3c2b1f,
      hemiIntensity: 0.58,
      windowSkyTop: '#0d1a2e',
      windowSkyBottom: '#1c3554',
    },
    day: {
      background: 0xc2d5e8,
      fogColor: 0xcad9e8,
      fogNear: 9.0,
      fogFar: 22.0,
      wallBackTint: 0xe7e1d5,
      wallSideTint: 0xdcd5c8,
      floorTint: 0xc8b8a6,
      baseboard: 0x6b523d,
      lampLight: 0xffe2b3,
      lampIntensity: 0.45,
      lampPoolOpacity: 0.12,
      lampShadeGlow: 0xeae2d2,
      heroFillColor: 0xfff7ea,
      heroFillIntensity: 0.6,
      moonLight: 0xfff1d6,
      moonIntensity: 1.75,
      windowBounceColor: 0xd8ebfc,
      windowBounceIntensity: 2.4,
      moonWashColor: 0xfff2cf,
      moonWashOpacity: 0.22,
      rainOpacity: 0.24,
      ambient: 0xdde6f0,
      ambientIntensity: 0.92,
      hemiSky: 0xd4e6f8,
      hemiGround: 0x9b8772,
      hemiIntensity: 1.15,
      windowSkyTop: '#6ea2d4',
      windowSkyBottom: '#cfe3f5',
    },
  },

  // SafeBox hero project — facts pulled from https://github.com/iamdeathgod/SafeBoxx
  safebox: {
    id: 'safebox',
    title: 'SafeBox',
    tagline: 'Isolated Windows 10/11 AppContainer runner, written in Rust.',
    license: 'MIT License',
    latestVersion: 'v0.5.0',
    repoUrl: 'https://github.com/iamdeathgod/SafeBoxx',
    releasesUrl: 'https://github.com/iamdeathgod/SafeBoxx/releases',
    issuesUrl: 'https://github.com/iamdeathgod/SafeBoxx/issues',
    contributingUrl: 'https://github.com/iamdeathgod/SafeBoxx/blob/main/CONTRIBUTING.md',
    summary:
      'Runs untrusted Windows 10/11 executables inside a dedicated Windows AppContainer with zero capabilities and a Job Object configured with JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE. Built directly against Windows APIs via the windows crate — no Sandboxie code and no kernel driver.',
    securityNotice:
      'SafeBox reduces risk when running untrusted Windows programs, but it does not make malware safe. Do not rely on it as a substitute for a full virtual machine or disposable hardware when handling confirmed or high-risk malware.',
    facts: [
      {
        label: 'Isolation',
        value: 'Dedicated AppContainer profile (SafeBox.<id>) with zero capabilities — no network access and no private library access.',
      },
      {
        label: 'Filesystem',
        value: 'Access granted only to its own container folder (%LOCALAPPDATA%\\SafeBox\\containers\\<id>\\). Metadata stays outside.',
      },
      {
        label: 'Fail-closed launch',
        value: 'Starts suspended inside a Job Object, verifies AppContainer status, Low integrity level (≤ 0x1000), non-elevated token, and no admin group before resuming.',
      },
      {
        label: 'Cleanup',
        value: 'Reparse-point-safe delete unlinks symlinks/junctions directly without following them, kills the process tree, and removes the profile.',
      },
    ],
    probeNote:
      'The animation mirrors safebox-probe, the repo’s own harmless test binary that checks local container writes, a Documents canary read, an outside write, and an outbound TCP connection.',
    animationSteps: [
      {
        id: 'import',
        label: '1. Import',
        short: 'Copy program in',
        caption: 'An untrusted .exe is copied into its own container folder (%LOCALAPPDATA%\\SafeBox\\containers\\<id>\\).',
      },
      {
        id: 'seal',
        label: '2. Seal & verify',
        short: 'Zero capabilities',
        caption: 'The glass lockbox closes. Launched suspended, verified as AppContainer, Low integrity, non-admin, attached to a Job Object.',
      },
      {
        id: 'block',
        label: '3. Block escapes',
        short: 'Files & TCP denied',
        caption: 'Attempts to read a Documents canary file, write outside the container, or open an outbound TCP socket hit the barrier and are denied.',
      },
      {
        id: 'local',
        label: '4. Contain & stop',
        short: 'Scoped & killable',
        caption: 'Reads and writes inside its own folder work normally. Stopping closes the Job Object and terminates the whole process tree.',
      },
    ],
  },

  // AgentBoxx — Linux bubblewrap sandbox for AI coding agents (verified from github.com/iamdeathgod/agentboxx)
  agentboxx: {
    id: 'agentboxx',
    title: 'AgentBoxx',
    eyebrow: 'Linux sandbox · Python 3.10+ · bubblewrap',
    tagline: 'Run AI coding agents in a safe bubblewrap sandbox on Linux, with review, apply, discard, and undo.',
    license: 'MIT License',
    repoUrl: 'https://github.com/iamdeathgod/agentboxx',
    designUrl: 'https://github.com/iamdeathgod/agentboxx/blob/main/DESIGN.md',
    securityUrl: 'https://github.com/iamdeathgod/agentboxx/blob/main/SECURITY.md',
    contributingUrl: 'https://github.com/iamdeathgod/agentboxx/blob/main/CONTRIBUTING.md',
    summary:
      'Runs AI coding agents on a copy of your project inside Linux namespaces via bubblewrap — hiding your real home folder, clearing environment secrets, and letting you inspect every diff before touching the original. No virtual machines or Docker; minimal Python 3.10+ standard library dependencies (plus optional tkinter GUI).',
    limitsNotice:
      'AgentBoxx reduces blast radius, but it is not a bulletproof boundary: it shares the Linux kernel (not a VM), cloud agents need --network on (so files in the working copy and the agent’s own login can be sent out), there is no disk quota yet, and changes you apply run on your host.',
    commands: [
      'agentboxx run ./my-project -- /bin/sh -c \'echo "hello" > note.txt\'',
      'agentboxx diff',
      'agentboxx apply   # or: agentboxx discard',
      'agentboxx undo',
      'agentboxx gui     # optional desktop window',
    ],
    facts: [
      {
        label: 'Fail closed',
        value: 'If bubblewrap is missing or blocked (such as stock Ubuntu 24.04 AppArmor userns restrictions), AgentBoxx stops with a clear error instead of running unprotected.',
      },
      {
        label: 'Supported agents',
        value: 'Claude Code (claude) and Antigravity CLI (agy), installed and signed in inside isolated AgentBoxx storage separate from your real $HOME.',
      },
      {
        label: 'Resource limits',
        value: 'Supports --network {on,off}, --memory SIZE (systemd cgroup v2 or RLIMIT_AS), --cpu-seconds N, and --cpu-quota PCT.',
      },
      {
        label: 'Safety defaults',
        value: 'Network defaults off for run (on with warning for launch), .git/ is auto-skipped on apply, and session logs use mode 0600 without secret env values.',
      },
    ],
  },

  // Film camera (500px external link — strictly NO gallery/photos hosted on this site)
  photos: {
    title: 'Photography',
    eyebrow: 'Film camera · External link',
    url: 'https://500px.com/p/iamdeathgod',
    note: 'No gallery and no photos are hosted on this site.',
  },

  // Game controller & wall shelf
  games: {
    title: 'Games',
    eyebrow: 'Controller & shelf',
    intro: 'Games kept on the workshop shelf.',
    items: [
      {
        title: 'Valorant',
        genre: 'Tactical shooter',
        accent: '#c94a4f',
        handlePlaceholder: '[VALORANT_ID_PLACEHOLDER]',
      },
      {
        title: 'Free Fire',
        genre: 'Battle royale',
        accent: '#e08a38',
        handle: 'FF ID: TExDEATHGOD',
      },
    ],
  },

  // Potted plant — Free Garden
  garden: {
    title: 'Free Garden',
    eyebrow: 'Potted plant · In development',
    status: 'In development',
    engine: 'Godot 4',
    platform: 'Mobile · Multiplayer',
    summary:
      'Free Garden is a Godot 4 mobile multiplayer garden game, currently in development.',
    note: 'No release date, screenshots, or store links are published yet. Details stay minimal until there is something ready to share.',
  },

  // Corkboard — Open source & contributing to SafeBox (sourced from SafeBoxx/CONTRIBUTING.md)
  opensource: {
    title: 'Open Source',
    eyebrow: 'Corkboard · SafeBox contributing',
    intro:
      'SafeBox is MIT licensed and built directly against Windows APIs in Rust with no kernel driver and minimal dependencies.',
    principles: [
      'Keep it simple and small — no kernel drivers, no copied Sandboxie code, minimal dependencies.',
      'Fail closed — if any isolation check fails, the target process must not run.',
      'Never loosen permissions — only grant a container’s AppContainer SID access to its own folder.',
      'Verify against real Windows APIs — do not claim isolation behavior without testing it on Windows.',
    ],
    setup: 'Windows 10/11, Rust (stable, MSVC toolchain), and Visual Studio Build Tools (C++ workload / Windows SDK).',
    commands: [
      'cargo fmt --all',
      'cargo clippy --workspace --all-targets -- -D warnings',
      'cargo test --workspace',
      'cargo build --workspace',
    ],
    prNotes:
      'If you touch crates/safebox-core, re-run safebox-probe via safebox-cli and include the result summary (elevated vs. standard user).',
  },

  // Door — Contact & external links
  contact: {
    title: 'Contact & Links',
    eyebrow: 'Workshop door',
    intro: 'Links and contact details.',
    links: [
      { label: 'Email', value: 'deathgod@iamdeathgod.tech', url: 'mailto:deathgod@iamdeathgod.tech' },
      { label: 'GitHub', value: 'github.com/iamdeathgod', url: 'https://github.com/iamdeathgod' },
      { label: '500px', value: '500px.com/p/iamdeathgod', url: 'https://500px.com/p/iamdeathgod' },
      { label: 'SafeBox repo', value: 'github.com/iamdeathgod/SafeBoxx', url: 'https://github.com/iamdeathgod/SafeBoxx' },
      { label: 'SafeBox releases', value: 'v0.5.0', url: 'https://github.com/iamdeathgod/SafeBoxx/releases' },
      { label: 'Website', value: 'iamdeathgod.tech', url: 'https://iamdeathgod.tech/' },
    ],
    placeholders: [
      { label: 'Location', value: '[LOCATION_PLACEHOLDER]' },
    ],
  },

  // All 8 workshop objects
  sections: [
    {
      id: 'safebox',
      label: 'SafeBox',
      objectName: 'Glass lockbox',
      status: 'active',
      summary: 'Rust AppContainer sandbox for Windows 10/11 (MIT, v0.5.0).',
      camera: {
        position: [0.38, 1.40, 0.72],
        target: [0.38, 0.96, -1.20],
        fov: 38,
      },
      cameraPortrait: {
        position: [0.0, 1.56, 0.94],
        target: [0.0, 0.62, -1.20],
        fov: 50,
      },
    },
    {
      id: 'agentboxx',
      label: 'AgentBoxx',
      objectName: 'Mini sandbox box',
      status: 'active',
      summary: 'Run AI coding agents in a Linux bubblewrap sandbox with review, apply, discard, and undo (MIT, Python 3.10+).',
      url: 'https://github.com/iamdeathgod/agentboxx',
      camera: {
        position: [1.08, 1.24, 0.08],
        target: [1.26, 0.88, -0.92],
        fov: 38,
      },
      cameraPortrait: {
        position: [1.08, 1.32, 0.24],
        target: [1.12, 0.70, -0.92],
        fov: 48,
      },
    },
    {
      id: 'terminal',
      label: 'CRT Terminal',
      objectName: 'CRT monitor',
      status: 'active',
      summary: 'Public GitHub repositories loaded from the GitHub API. Commands: help, projects, safebox, agentboxx, photos, games, about.',
      url: 'https://github.com/iamdeathgod?tab=repositories',
      camera: {
        position: [-0.36, 1.24, -0.26],
        target: [-0.52, 0.98, -1.42],
        fov: 38,
      },
      cameraPortrait: {
        position: [-0.26, 1.24, -0.22],
        target: [-0.70, 0.88, -1.38],
        fov: 48,
      },
    },
    {
      id: 'photos',
      label: 'Photography',
      objectName: 'Film camera',
      status: 'active',
      summary: 'Opens 500px profile in a new tab. No gallery or photos are hosted on this site.',
      url: 'https://500px.com/p/iamdeathgod',
      camera: {
        position: [0.78, 1.16, -0.44],
        target: [1.02, 0.89, -1.26],
        fov: 36,
      },
      cameraPortrait: {
        position: [0.80, 1.20, -0.35],
        target: [0.86, 0.84, -1.26],
        fov: 46,
      },
    },
    {
      id: 'games',
      label: 'Games',
      objectName: 'Controller & shelf',
      status: 'active',
      summary: 'Valorant and Free Fire (FF ID: TExDEATHGOD).',
      camera: {
        position: [0.32, 2.08, 0.36],
        target: [0.32, 2.08, -1.99],
        fov: 42,
      },
      cameraPortrait: {
        position: [-0.08, 2.12, -0.02],
        target: [-0.08, 1.98, -1.99],
        fov: 50,
      },
    },
    {
      id: 'garden',
      label: 'Free Garden',
      objectName: 'Potted plant',
      status: 'active',
      summary: 'Godot 4 mobile multiplayer garden game, currently in development.',
      camera: {
        position: [1.06, 1.22, -0.60],
        target: [1.34, 0.96, -1.56],
        fov: 36,
      },
      cameraPortrait: {
        position: [1.10, 1.26, -0.52],
        target: [1.16, 0.92, -1.56],
        fov: 46,
      },
    },
    {
      id: 'opensource',
      label: 'Open Source',
      objectName: 'Corkboard',
      status: 'active',
      summary: 'Open source principles and how to contribute to SafeBox.',
      url: 'https://github.com/iamdeathgod/SafeBoxx/blob/main/CONTRIBUTING.md',
      camera: {
        position: [1.68, 1.72, -0.44],
        target: [1.68, 1.72, -2.16],
        fov: 40,
      },
      cameraPortrait: {
        position: [1.36, 1.72, -0.35],
        target: [1.36, 1.62, -2.16],
        fov: 50,
      },
    },
    {
      id: 'contact',
      label: 'Contact',
      objectName: 'Door',
      status: 'active',
      summary: 'Contact details and external links.',
      camera: {
        position: [-0.28, 1.48, -0.32],
        target: [2.44, 1.18, -1.06],
        fov: 46,
      },
      cameraPortrait: {
        position: [0.22, 1.38, -0.82],
        target: [2.48, 1.12, -1.06],
        fov: 52,
      },
    },
    {
      id: 'theme',
      label: 'Day / Night',
      objectName: 'Light switch',
      status: 'active',
      summary: 'Toggles the workshop between warm desk lamp night mode and daylight mode.',
    },
  ],

  // CRT Monitor interactive terminal configuration
  terminal: {
    prompt: 'amit@workshop:~$',
    title: 'CRT Terminal',
    subtitle: 'Public GitHub repositories · no stars, no invented entries',
    apiUrl: 'https://api.github.com/users/iamdeathgod/repos?sort=updated&per_page=30',
    githubProfileReposUrl: 'https://github.com/iamdeathgod?tab=repositories',
    excludeRepos: ['safeboxx', 'agentboxx'],
    commands: ['help', 'projects', 'safebox', 'agentboxx', 'photos', 'games', 'about'],
    welcomeLines: [
      'Workshop shell ready. Type a command or click one below.',
      'Available: help, projects, safebox, agentboxx, photos, games, about',
    ],
    photosInfo: {
      note: 'No photos or gallery are hosted on this site.',
      urlPlaceholder: 'https://500px.com/p/iamdeathgod',
    },
    gamesList: [
      { title: 'Valorant', note: 'Tactical shooter' },
      { title: 'Free Fire', note: 'Battle royale · FF ID: TExDEATHGOD' },
    ],
    aboutLines: [
      'Amit Yadav (iamdeathgod)',
      'Coder, open source supporter, photographer, and gamer.',
      'Main project: SafeBox (MIT, Rust AppContainer tool for Windows 10/11).',
      'Currently developing: Free Garden (Godot 4 mobile multiplayer garden game).',
    ],
  },

  // Camera framing presets
  camera: {
    overview: {
      position: [0.0, 2.02, 3.18],
      target: [0.0, 1.08, -1.35],
      fov: 48,
    },
    overviewPortrait: {
      position: [0.0, 2.08, 4.35],
      target: [0.0, 1.08, -1.25],
      fov: 58,
    },
  },
};
