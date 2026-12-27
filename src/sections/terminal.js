import { SITE_CONFIG } from '../config.js';
import { fetchPublicRepos } from '../services/github.js';

/**
 * Wires the interactive CRT Terminal panel:
 * - Commands: help, projects, safebox, photos, games, about (plus clear)
 * - Live GitHub API public repos (no star counts, no invented fallback entries)
 * - Live sync to the 3D CRT canvas texture
 * - Command history via ArrowUp/ArrowDown
 * - Keystroke pass-through to animate the 3D mechanical keyboard
 */
export function createTerminalController({ onScreenUpdate, onOpenSafeBox, onOpenAgentBoxx, onKeyType, onReposLoaded }) {
  const cfg = SITE_CONFIG.terminal;
  const subtitleEl = document.getElementById('terminal-panel-subtitle');
  const quickCmdsEl = document.getElementById('terminal-quick-cmds');
  const outputEl = document.getElementById('terminal-output');
  const formEl = document.getElementById('terminal-form');
  const promptEl = document.getElementById('terminal-prompt');
  const inputEl = document.getElementById('terminal-input');

  subtitleEl.textContent = cfg.subtitle;
  promptEl.textContent = cfg.prompt;

  const history = [];
  let historyIndex = -1;
  let screenLines = [];
  let initialized = false;

  function pushScreenLines(items) {
    for (const item of items) {
      screenLines.push(item);
    }
    if (screenLines.length > 24) {
      screenLines = screenLines.slice(-24);
    }
    syncScreen();
  }

  function syncScreen() {
    const typed = inputEl.value || '';
    onScreenUpdate?.(screenLines, `${cfg.prompt} ${typed}_`);
  }

  function createEntry(cmdText) {
    const wrap = document.createElement('div');
    wrap.className = 'term-entry';
    if (cmdText !== null) {
      const cmdLine = document.createElement('div');
      cmdLine.className = 'term-entry__cmd';
      cmdLine.textContent = `${cfg.prompt} ${cmdText}`;
      wrap.appendChild(cmdLine);
    }
    outputEl.appendChild(wrap);
    return wrap;
  }

  function addParagraph(parent, text, className = 'term-entry__text') {
    const p = document.createElement('p');
    p.className = className;
    p.textContent = text;
    parent.appendChild(p);
    return p;
  }

  function scrollBottom() {
    outputEl.scrollTop = outputEl.scrollHeight;
  }

  async function runProjects(entry) {
    const loading = addParagraph(entry, 'Fetching public repositories from api.github.com...', 'term-entry__muted');
    pushScreenLines([{ text: `${cfg.prompt} projects`, color: '#e6c27a' }, { text: 'fetching api.github.com...', color: '#8ef0bf' }]);
    scrollBottom();

    const result = await fetchPublicRepos();
    loading.remove();

    if (result.status !== 'ok') {
      addParagraph(entry, result.message, 'term-entry__err');
      const link = document.createElement('a');
      link.href = cfg.githubProfileReposUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Open GitHub repositories ↗';
      entry.appendChild(link);

      pushScreenLines([{ text: 'error: github api unavailable', color: '#f39d92' }]);
      scrollBottom();
      return;
    }

    onReposLoaded?.(result.repos);

    if (result.repos.length === 0) {
      addParagraph(entry, 'No other public non-fork repositories returned.', 'term-entry__muted');
      pushScreenLines([{ text: '0 other public repos found.', color: '#8ef0bf' }]);
      scrollBottom();
      return;
    }

    addParagraph(
      entry,
      `${result.repos.length} other public repositories (SafeBox has its own lockbox):`,
      'term-entry__muted'
    );

    const ul = document.createElement('ul');
    ul.className = 'term-repo-list';
    for (const repo of result.repos) {
      const li = document.createElement('li');
      li.className = 'term-repo';

      const head = document.createElement('div');
      head.className = 'term-repo__head';
      const a = document.createElement('a');
      a.className = 'term-repo__name';
      a.href = repo.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = `${repo.name} ↗`;
      head.appendChild(a);

      if (repo.language) {
        const lang = document.createElement('span');
        lang.className = 'term-repo__lang';
        lang.textContent = repo.language;
        head.appendChild(lang);
      }

      li.appendChild(head);
      if (repo.description) {
        const desc = document.createElement('p');
        desc.className = 'term-repo__desc';
        desc.textContent = repo.description;
        li.appendChild(desc);
      }
      ul.appendChild(li);
    }
    entry.appendChild(ul);

    const screenPreview = result.repos.slice(0, 5).map((r) => ({
      text: `> ${r.name}${r.language ? ` [${r.language}]` : ''}`,
      color: '#6be0a6',
    }));
    if (result.repos.length > 5) {
      screenPreview.push({ text: `... +${result.repos.length - 5} more`, color: '#8ef0bf' });
    }
    pushScreenLines(screenPreview);
    scrollBottom();
  }

  async function execute(raw) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return;

    const cmd = trimmed.toLowerCase();
    history.push(trimmed);
    historyIndex = history.length;

    if (cmd === 'clear') {
      outputEl.innerHTML = '';
      screenLines = [];
      pushScreenLines([{ text: 'screen cleared.', color: '#8ef0bf' }]);
      return;
    }

    const entry = createEntry(trimmed);

    if (cmd === 'help') {
      addParagraph(entry, 'Commands:\n  help       Show this list\n  projects   Other public GitHub repos (live API)\n  safebox    Main Rust AppContainer project\n  agentboxx  Linux bubblewrap AI agent sandbox\n  photos     500px profile link (no gallery here)\n  games      Games on the shelf\n  about      Who built this workshop\n  clear      Clear output');
      pushScreenLines([
        { text: `${cfg.prompt} help`, color: '#e6c27a' },
        { text: 'help  projects  safebox', color: '#6be0a6' },
        { text: 'agentboxx  photos  games', color: '#6be0a6' },
        { text: 'about  clear', color: '#6be0a6' },
      ]);
    } else if (cmd === 'projects') {
      await runProjects(entry);
      return;
    } else if (cmd === 'safebox') {
      const sb = SITE_CONFIG.safebox;
      addParagraph(entry, `${sb.title} (${sb.latestVersion}, ${sb.license})\n${sb.tagline}`);
      addParagraph(entry, sb.securityNotice, 'term-entry__muted');

      const repoLink = document.createElement('a');
      repoLink.href = sb.repoUrl;
      repoLink.target = '_blank';
      repoLink.rel = 'noopener noreferrer';
      repoLink.textContent = 'SafeBox repository ↗';
      entry.appendChild(repoLink);

      const jumpBtn = document.createElement('button');
      jumpBtn.type = 'button';
      jumpBtn.className = 'term-action-btn';
      jumpBtn.textContent = 'Inspect glass lockbox →';
      jumpBtn.addEventListener('click', () => onOpenSafeBox?.());
      entry.appendChild(jumpBtn);

      pushScreenLines([
        { text: `${cfg.prompt} safebox`, color: '#e6c27a' },
        { text: `SafeBox ${sb.latestVersion} (MIT, Rust)`, color: '#6be0a6' },
        { text: 'AppContainer, 0 caps, no net.', color: '#6be0a6' },
      ]);
    } else if (cmd === 'agentboxx') {
      const ab = SITE_CONFIG.agentboxx;
      addParagraph(entry, `${ab.title} (${ab.license})\n${ab.tagline}`);
      addParagraph(entry, ab.limitsNotice, 'term-entry__muted');

      const repoLink = document.createElement('a');
      repoLink.href = ab.repoUrl;
      repoLink.target = '_blank';
      repoLink.rel = 'noopener noreferrer';
      repoLink.textContent = 'AgentBoxx repository ↗';
      entry.appendChild(repoLink);

      const jumpBtn = document.createElement('button');
      jumpBtn.type = 'button';
      jumpBtn.className = 'term-action-btn';
      jumpBtn.textContent = 'Inspect AgentBoxx →';
      jumpBtn.addEventListener('click', () => onOpenAgentBoxx?.());
      entry.appendChild(jumpBtn);

      pushScreenLines([
        { text: `${cfg.prompt} agentboxx`, color: '#e6c27a' },
        { text: 'AgentBoxx (MIT, bubblewrap)', color: '#6be0a6' },
        { text: 'diff / apply / discard / undo', color: '#6be0a6' },
      ]);
    } else if (cmd === 'photos') {
      addParagraph(entry, cfg.photosInfo.note);
      const photoUrl = SITE_CONFIG.photos.url;
      if (/^https?:\/\//i.test(photoUrl)) {
        const a = document.createElement('a');
        a.href = photoUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = `${photoUrl.replace(/^https?:\/\//i, '')} ↗`;
        entry.appendChild(a);
        pushScreenLines([
          { text: `${cfg.prompt} photos`, color: '#e6c27a' },
          { text: 'no gallery hosted here.', color: '#6be0a6' },
          { text: photoUrl.replace(/^https?:\/\//i, ''), color: '#8ef0bf' },
        ]);
      } else {
        addParagraph(entry, `500px profile placeholder: ${cfg.photosInfo.urlPlaceholder}`, 'term-entry__muted');
        pushScreenLines([
          { text: `${cfg.prompt} photos`, color: '#e6c27a' },
          { text: 'no gallery hosted here.', color: '#6be0a6' },
          { text: `link: ${cfg.photosInfo.urlPlaceholder}`, color: '#8ef0bf' },
        ]);
      }
    } else if (cmd === 'games') {
      const lines = cfg.gamesList.map((g) => `  - ${g.title} (${g.note})`).join('\n');
      addParagraph(entry, `On the shelf:\n${lines}`);
      pushScreenLines([
        { text: `${cfg.prompt} games`, color: '#e6c27a' },
        ...cfg.gamesList.map((g) => ({ text: `- ${g.title}`, color: '#6be0a6' })),
      ]);
    } else if (cmd === 'about') {
      addParagraph(entry, cfg.aboutLines.join('\n'));
      const gh = document.createElement('a');
      gh.href = SITE_CONFIG.owner.githubUrl;
      gh.target = '_blank';
      gh.rel = 'noopener noreferrer';
      gh.textContent = `github.com/${SITE_CONFIG.owner.handle} ↗`;
      entry.appendChild(gh);

      pushScreenLines([
        { text: `${cfg.prompt} about`, color: '#e6c27a' },
        { text: 'Amit Yadav (iamdeathgod)', color: '#6be0a6' },
        { text: 'coder / oss / photo / games', color: '#8ef0bf' },
      ]);
    } else {
      addParagraph(entry, `Unknown command: "${trimmed}". Type "help" to list commands.`, 'term-entry__err');
      pushScreenLines([
        { text: `${cfg.prompt} ${trimmed}`, color: '#e6c27a' },
        { text: 'unknown command (try help)', color: '#f39d92' },
      ]);
    }

    scrollBottom();
  }

  // Build quick-command chips for touch & fast navigation
  for (const command of cfg.commands) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'term-cmd-btn';
    btn.textContent = command;
    btn.addEventListener('click', () => {
      execute(command);
      inputEl.focus({ preventScroll: true });
    });
    quickCmdsEl.appendChild(btn);
  }

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = inputEl.value;
    inputEl.value = '';
    syncScreen();
    execute(val);
  });

  inputEl.addEventListener('input', () => {
    syncScreen();
  });

  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0 && historyIndex > 0) {
        historyIndex -= 1;
        inputEl.value = history[historyIndex];
        syncScreen();
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex < history.length - 1) {
        historyIndex += 1;
        inputEl.value = history[historyIndex];
      } else {
        historyIndex = history.length;
        inputEl.value = '';
      }
      syncScreen();
      return;
    }
    if (!e.metaKey && !e.ctrlKey && !e.altKey) {
      onKeyType?.(e.key);
    }
  });

  function onOpen() {
    if (!initialized) {
      initialized = true;
      const welcome = createEntry(null);
      for (const line of cfg.welcomeLines) {
        addParagraph(welcome, line, 'term-entry__muted');
      }
      pushScreenLines([
        { text: 'amit@workshop:~$ help', color: '#e6c27a' },
        { text: 'help  projects  safebox', color: '#6be0a6' },
        { text: 'photos  games  about', color: '#6be0a6' },
      ]);
    } else {
      syncScreen();
    }
    requestAnimationFrame(() => inputEl.focus({ preventScroll: true }));
  }

  return {
    onOpen,
    execute,
  };
}
