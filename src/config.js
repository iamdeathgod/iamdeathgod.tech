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
    roles: ['Coder', 'Open source supporter', 'Photographer', 'Gamer'],
    subtitle: 'Workshop · Night',
    locationPlaceholder: '[LOCATION_PLACEHOLDER]',
    emailPlaceholder: '[EMAIL_PLACEHOLDER]',
  },

  meta: {
    title: 'Amit Yadav — Workshop Portfolio',
    hintDesktop: 'Click the lockbox (SafeBox) or CRT monitor (terminal) · Type to press keys · Esc returns',
    hintTouch: 'Tap the lockbox (SafeBox) or CRT monitor (terminal) · Use List view for plain text',
    phaseNotice: 'Phase 2 build: Room, camera, SafeBox, and CRT Terminal (live GitHub API) are live.',
  },

  // Theme palette shared between CSS expectations and Three.js scene lighting/materials
  theme: {
    night: {
      background: 0x0f1927,
      fogColor: 0x101c2b,
      fogNear: 7.5,
      fogFar: 18.0,
      wallBack: 0x2a3547,
      wallSide: 0x232d3d,
      baseboard: 0x3b2a20,
      floor: 0x32241b,
      ceiling: 0x18202c,
      lampLight: 0xffc87e,
      lampShadeGlow: 0xffe4b3,
      moonLight: 0x6ea0d8,
      ambient: 0x3e5270,
      ambientIntensity: 0.72,
      hemiSky: 0x4c6e98,
      hemiGround: 0x3c2b1f,
      hemiIntensity: 0.58,
      windowSkyTop: '#0d1a2e',
      windowSkyBottom: '#1c3554',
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

  // Placeholder definitions for the other workshop objects (wired in later phases)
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
      },
    },
    {
      id: 'terminal',
      label: 'CRT Terminal',
      objectName: 'CRT monitor',
      status: 'active',
      summary: 'Public GitHub repositories loaded from the GitHub API. Commands: help, projects, safebox, photos, games, about.',
      url: 'https://github.com/iamdeathgod?tab=repositories',
      camera: {
        position: [-0.04, 1.18, -0.34],
        target: [-0.49, 0.96, -1.42],
      },
    },
    {
      id: 'photos',
      label: 'Photography',
      objectName: 'Film camera',
      status: 'planned',
      plannedPhase: 'Next section',
      summary: 'Links directly to 500px in a new tab. No gallery or photos are hosted on this site.',
      urlPlaceholder: '[500PX_URL]',
    },
    {
      id: 'games',
      label: 'Games',
      objectName: 'Controller & shelf',
      status: 'planned',
      plannedPhase: 'Next section',
      summary: 'Valorant, CS2, and Assetto Corsa.',
    },
    {
      id: 'garden',
      label: 'Free Garden',
      objectName: 'Potted plant',
      status: 'planned',
      plannedPhase: 'Next section',
      summary: 'Godot 4 mobile multiplayer garden game, currently in development.',
    },
    {
      id: 'opensource',
      label: 'Open Source',
      objectName: 'Corkboard',
      status: 'planned',
      plannedPhase: 'Next section',
      summary: 'Open source notes and how to contribute to SafeBox.',
      url: 'https://github.com/iamdeathgod/SafeBoxx/blob/main/CONTRIBUTING.md',
    },
    {
      id: 'contact',
      label: 'Contact',
      objectName: 'Door',
      status: 'planned',
      plannedPhase: 'Next section',
      summary: 'Contact details and external links (placeholders until configured).',
      emailPlaceholder: '[EMAIL_PLACEHOLDER]',
    },
    {
      id: 'theme',
      label: 'Day / Night',
      objectName: 'Light switch',
      status: 'planned',
      plannedPhase: 'Next section',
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
    excludeRepos: ['safeboxx'],
    commands: ['help', 'projects', 'safebox', 'photos', 'games', 'about'],
    welcomeLines: [
      'Workshop shell ready. Type a command or click one below.',
      'Available: help, projects, safebox, photos, games, about',
    ],
    photosInfo: {
      note: 'No photos or gallery are hosted on this site.',
      urlPlaceholder: '[500PX_URL]',
    },
    gamesList: [
      { title: 'Valorant', note: 'Tactical shooter' },
      { title: 'CS2', note: 'Tactical shooter' },
      { title: 'Assetto Corsa', note: 'Sim racing' },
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
    // Wider fallback for portrait/narrow screens so the whole desk and lockbox fit nicely
    overviewPortrait: {
      position: [0.0, 2.28, 3.75],
      target: [0.0, 1.04, -1.25],
      fov: 50,
    },
    // SafeBox focus shifts slightly up so the bottom sheet leaves the lockbox unobstructed
    safeboxPortrait: {
      position: [0.0, 1.48, 0.55],
      target: [0.0, 0.80, -1.20],
    },
    terminalPortrait: {
      position: [-0.26, 1.24, -0.22],
      target: [-0.70, 0.88, -1.38],
      fov: 48,
    },
  },
};
