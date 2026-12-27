import { SITE_CONFIG } from './config.js';
import { renderSectionPanelContent } from './sections/panels.js';

/**
 * Builds and manages the accessible HTML overlay:
 * - Keyboard-focusable hotspot buttons synced to 3D object anchors
 * - Hover/focus pill label
 * - SafeBox non-modal detail panel with live step readout & replay
 * - CRT Terminal non-modal panel
 * - Reusable non-modal panel for Photos placeholder, Games, Free Garden, Open Source, and Contact
 * - Native <dialog> plain List View (semantic fallback for slow devices & screen readers)
 */
export function createUI(callbacks) {
  const titleEl = document.getElementById('site-title');
  const subtitleEl = document.getElementById('site-subtitle');
  const hintEl = document.getElementById('hud-hint');
  const statusEl = document.getElementById('room-status');
  const hotspotLayer = document.getElementById('hotspot-layer');
  const mobileDock = document.getElementById('mobile-dock');
  const hoverPill = document.getElementById('hover-pill');
  const hoverTitle = document.getElementById('hover-pill-title');
  const hoverHint = document.getElementById('hover-pill-hint');

  const safeboxPanel = document.getElementById('safebox-panel');
  const safeboxLicense = document.getElementById('safebox-license');
  const safeboxBody = document.getElementById('safebox-panel-body');
  const backBtn = document.getElementById('back-to-room-btn');

  const terminalPanel = document.getElementById('terminal-panel');
  const terminalBackBtn = document.getElementById('terminal-back-btn');

  const sectionPanel = document.getElementById('section-panel');
  const sectionPanelTag = document.getElementById('section-panel-tag');
  const sectionPanelBody = document.getElementById('section-panel-body');
  const sectionBackBtn = document.getElementById('section-back-btn');

  const listViewBtn = document.getElementById('list-view-btn');
  const listThemeBtn = document.getElementById('list-theme-btn');
  const fallbackListBtn = document.getElementById('fallback-list-btn');
  const listDialog = document.getElementById('list-view-dialog');
  const listDialogSubtitle = document.getElementById('list-dialog-subtitle');
  const listViewContent = document.getElementById('list-view-content');
  const motionToggleBtn = document.getElementById('motion-toggle-btn');

  let loadedRepos = [];

  // Populate top HUD text from single config
  document.title = SITE_CONFIG.meta.title;
  titleEl.textContent = SITE_CONFIG.owner.name;
  subtitleEl.textContent = SITE_CONFIG.owner.subtitleNight;

  const isTouch = window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth <= 900;
  hintEl.textContent = isTouch ? SITE_CONFIG.meta.hintTouch : SITE_CONFIG.meta.hintDesktop;

  // --- SafeBox detail panel DOM ---
  let stepButtons = [];
  let captionEl = null;
  let filesChip = null;
  let netChip = null;
  let localChip = null;

  function renderSafeBoxPanel() {
    const sb = SITE_CONFIG.safebox;
    safeboxLicense.textContent = `${sb.latestVersion} · ${sb.license}`;
    safeboxBody.innerHTML = '';

    const header = document.createElement('div');
    const eyebrow = document.createElement('p');
    eyebrow.className = 'panel-eyebrow';
    eyebrow.textContent = 'Main project · Rust · Windows 10/11';

    const h2 = document.createElement('h2');
    h2.id = 'safebox-panel-title';
    h2.className = 'panel-title';
    h2.textContent = sb.title;

    const tagline = document.createElement('p');
    tagline.className = 'panel-tagline';
    tagline.textContent = sb.tagline;

    header.append(eyebrow, h2, tagline);

    const animBox = document.createElement('div');
    animBox.className = 'anim-box';

    const animTop = document.createElement('div');
    animTop.className = 'anim-box__top';
    const animLabel = document.createElement('span');
    animLabel.className = 'anim-box__label';
    animLabel.textContent = 'Isolation walkthrough';
    const replayBtn = document.createElement('button');
    replayBtn.type = 'button';
    replayBtn.className = 'hud-btn';
    replayBtn.textContent = 'Replay';
    replayBtn.addEventListener('click', () => callbacks.onReplaySafeBox());
    animTop.append(animLabel, replayBtn);

    const stepsWrap = document.createElement('div');
    stepsWrap.className = 'anim-steps';
    stepButtons = sb.animationSteps.map((step, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'step-btn';
      btn.setAttribute('aria-pressed', index === 0 ? 'true' : 'false');
      btn.textContent = step.label;
      btn.addEventListener('click', () => callbacks.onSelectSafeBoxStep(index));
      stepsWrap.appendChild(btn);
      return btn;
    });

    captionEl = document.createElement('p');
    captionEl.className = 'anim-caption';
    captionEl.textContent = sb.animationSteps[0].caption;

    const chips = document.createElement('div');
    chips.className = 'status-pills';
    filesChip = document.createElement('span');
    filesChip.className = 'status-chip';
    filesChip.textContent = 'Files: waiting';
    netChip = document.createElement('span');
    netChip.className = 'status-chip';
    netChip.textContent = 'TCP/IP: waiting';
    localChip = document.createElement('span');
    localChip.className = 'status-chip';
    localChip.textContent = 'Container: ready';
    chips.append(filesChip, netChip, localChip);

    animBox.append(animTop, stepsWrap, captionEl, chips);

    const summary = document.createElement('p');
    summary.className = 'panel-summary';
    summary.textContent = sb.summary;

    const notice = document.createElement('div');
    notice.className = 'security-notice';
    const noticeTitle = document.createElement('strong');
    noticeTitle.textContent = 'Security notice';
    const noticeBody = document.createElement('p');
    noticeBody.textContent = sb.securityNotice;
    notice.append(noticeTitle, noticeBody);

    const links = document.createElement('div');
    links.className = 'panel-links';
    const repoLink = document.createElement('a');
    repoLink.className = 'link-btn link-btn--primary';
    repoLink.href = sb.repoUrl;
    repoLink.target = '_blank';
    repoLink.rel = 'noopener noreferrer';
    repoLink.textContent = 'GitHub repository ↗';

    const releasesLink = document.createElement('a');
    releasesLink.className = 'link-btn';
    releasesLink.href = sb.releasesUrl;
    releasesLink.target = '_blank';
    releasesLink.rel = 'noopener noreferrer';
    releasesLink.textContent = `Releases (${sb.latestVersion}) ↗`;
    links.append(repoLink, releasesLink);

    const dl = document.createElement('dl');
    dl.className = 'facts-list';
    for (const fact of sb.facts) {
      const dt = document.createElement('dt');
      dt.textContent = fact.label;
      const dd = document.createElement('dd');
      dd.textContent = fact.value;
      dl.append(dt, dd);
    }

    const probeNote = document.createElement('p');
    probeNote.className = 'probe-note';
    probeNote.textContent = sb.probeNote;

    safeboxBody.append(header, links, animBox, notice, summary, dl, probeNote);
  }

  function updateSafeBoxStepUI(stepIndex) {
    const sb = SITE_CONFIG.safebox;
    const step = sb.animationSteps[stepIndex];
    if (!step) return;

    stepButtons.forEach((btn, idx) => {
      btn.setAttribute('aria-pressed', idx === stepIndex ? 'true' : 'false');
    });
    if (captionEl) captionEl.textContent = step.caption;

    if (filesChip && netChip && localChip) {
      if (stepIndex === 0) {
        filesChip.className = 'status-chip';
        filesChip.textContent = 'Files: outside';
        netChip.className = 'status-chip';
        netChip.textContent = 'TCP/IP: outside';
        localChip.className = 'status-chip';
        localChip.textContent = 'Container: importing';
      } else if (stepIndex === 1) {
        filesChip.className = 'status-chip';
        filesChip.textContent = 'Files: locked';
        netChip.className = 'status-chip';
        netChip.textContent = 'TCP/IP: 0 caps';
        localChip.className = 'status-chip status-chip--allowed';
        localChip.textContent = 'Token: AppContainer OK';
      } else if (stepIndex === 2) {
        filesChip.className = 'status-chip status-chip--blocked';
        filesChip.textContent = 'Files: DENIED';
        netChip.className = 'status-chip status-chip--blocked';
        netChip.textContent = 'TCP/IP: DENIED';
        localChip.className = 'status-chip status-chip--allowed';
        localChip.textContent = 'Container: isolated';
      } else {
        filesChip.className = 'status-chip status-chip--blocked';
        filesChip.textContent = 'Files: blocked';
        netChip.className = 'status-chip status-chip--blocked';
        netChip.textContent = 'TCP/IP: blocked';
        localChip.className = 'status-chip status-chip--allowed';
        localChip.textContent = 'Container: read/write OK';
      }
    }
  }

  // --- Plain List View <dialog> ---
  function renderListView() {
    const { owner, safebox, sections, meta, contact } = SITE_CONFIG;
    listDialogSubtitle.textContent = `${owner.roles.join(' · ')} — GitHub: ${owner.handle}`;
    listViewContent.innerHTML = '';

    const intro = document.createElement('p');
    intro.className = 'panel-summary';
    intro.textContent = meta.phaseNotice;
    listViewContent.appendChild(intro);

    // SafeBox hero entry
    const sbCard = document.createElement('section');
    sbCard.className = 'list-section list-section--hero';

    const sbHead = document.createElement('div');
    sbHead.className = 'list-section__head';
    const sbTitle = document.createElement('h3');
    sbTitle.textContent = `${safebox.title} (${safebox.latestVersion})`;
    const sbMeta = document.createElement('span');
    sbMeta.className = 'list-meta';
    sbMeta.textContent = `${safebox.license} · Live`;
    sbHead.append(sbTitle, sbMeta);

    const sbDesc = document.createElement('p');
    sbDesc.textContent = safebox.summary;

    const sbNotice = document.createElement('div');
    sbNotice.className = 'security-notice';
    sbNotice.style.marginTop = '12px';
    const nTitle = document.createElement('strong');
    nTitle.textContent = 'Security notice';
    const nBody = document.createElement('p');
    nBody.textContent = safebox.securityNotice;
    sbNotice.append(nTitle, nBody);

    const sbLinks = document.createElement('div');
    sbLinks.className = 'panel-links';
    sbLinks.style.marginTop = '12px';
    const rLink = document.createElement('a');
    rLink.className = 'link-btn link-btn--primary';
    rLink.href = safebox.repoUrl;
    rLink.target = '_blank';
    rLink.rel = 'noopener noreferrer';
    rLink.textContent = 'GitHub repository ↗';
    const relLink = document.createElement('a');
    relLink.className = 'link-btn';
    relLink.href = safebox.releasesUrl;
    relLink.target = '_blank';
    relLink.rel = 'noopener noreferrer';
    relLink.textContent = 'Releases ↗';
    sbLinks.append(rLink, relLink);

    sbCard.append(sbHead, sbDesc, sbNotice, sbLinks);
    listViewContent.appendChild(sbCard);

    // Remaining sections grid
    const ul = document.createElement('ul');
    ul.className = 'list-grid';
    for (const sec of sections) {
      if (sec.id === 'safebox') continue;
      const li = document.createElement('li');
      li.className = 'list-section';

      const head = document.createElement('div');
      head.className = 'list-section__head';
      const h3 = document.createElement('h3');
      h3.textContent = sec.label;
      const metaSpan = document.createElement('span');
      metaSpan.className = 'list-meta';
      metaSpan.textContent = `${sec.objectName} · Live`;
      head.append(h3, metaSpan);

      const p = document.createElement('p');
      p.textContent = sec.summary;
      li.append(head, p);

      if (sec.id === 'terminal' && loadedRepos.length > 0) {
        const rList = document.createElement('ul');
        rList.className = 'list-repos';
        for (const repo of loadedRepos) {
          const rLi = document.createElement('li');
          const a = document.createElement('a');
          a.href = repo.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = `${repo.name} ↗`;
          rLi.appendChild(a);
          if (repo.language) rLi.append(` (${repo.language})`);
          if (repo.description) rLi.append(` — ${repo.description}`);
          rList.appendChild(rLi);
        }
        li.appendChild(rList);
      }

      if (sec.id === 'contact') {
        const cList = document.createElement('ul');
        cList.className = 'list-repos';
        for (const item of contact.links) {
          const cLi = document.createElement('li');
          const a = document.createElement('a');
          a.href = item.url;
          if (/^https?:\/\//i.test(item.url)) {
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.textContent = `${item.label}: ${item.value} ↗`;
          } else {
            a.textContent = `${item.label}: ${item.value}`;
          }
          cLi.appendChild(a);
          cList.appendChild(cLi);
        }
        li.appendChild(cList);
      }

      if (sec.urlPlaceholder) {
        const ph = document.createElement('p');
        ph.className = 'list-placeholder';
        ph.textContent = `Placeholder link: ${sec.urlPlaceholder}`;
        li.appendChild(ph);
      } else if (sec.emailPlaceholder) {
        const ph = document.createElement('p');
        ph.className = 'list-placeholder';
        ph.textContent = `Placeholder contact: ${sec.emailPlaceholder}`;
        li.appendChild(ph);
      }

      if (sec.url) {
        const link = document.createElement('a');
        link.href = sec.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.style.display = 'inline-block';
        link.style.marginTop = '8px';
        link.style.fontSize = '0.75rem';
        link.textContent = 'Open link ↗';
        li.appendChild(link);
      }

      ul.appendChild(li);
    }
    listViewContent.appendChild(ul);
  }

  function setLoadedRepos(repos) {
    loadedRepos = Array.isArray(repos) ? repos : [];
    renderListView();
  }

  // --- Hotspot keyboard buttons overlaid over 3D object anchors ---
  const hotspotButtons = new Map();
  for (const sec of SITE_CONFIG.sections) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hotspot-btn';
    btn.dataset.sectionId = sec.id;
    btn.dataset.active = 'true';
    // Keep visual pulse beacon strictly on SafeBox centerpiece so the room stays peaceful
    if (sec.id === 'safebox') {
      btn.classList.add('hotspot-btn--beacon');
    }

    const sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent =
      sec.id === 'theme'
        ? `${sec.label} (${sec.objectName}) — toggle theme`
        : `${sec.label} (${sec.objectName}) — open section`;
    btn.appendChild(sr);

    btn.addEventListener('click', () => callbacks.onSelectSection(sec.id));
    btn.addEventListener('focus', () => callbacks.onHoverSection(sec.id, true));
    btn.addEventListener('blur', () => callbacks.onHoverSection(null, false));
    btn.addEventListener('pointerenter', () => callbacks.onHoverSection(sec.id, true));
    btn.addEventListener('pointerleave', () => callbacks.onHoverSection(null, false));

    hotspotLayer.appendChild(btn);
    hotspotButtons.set(sec.id, btn);

    // Compact bottom pill button for one-thumb mobile navigation
    const dockBtn = document.createElement('button');
    dockBtn.type = 'button';
    dockBtn.className = 'dock-pill';
    dockBtn.dataset.sectionId = sec.id;
    dockBtn.textContent = sec.id === 'theme' ? 'Day/Night' : sec.id === 'terminal' ? 'Terminal' : sec.id === 'photos' ? 'Photos' : sec.id === 'opensource' ? 'Open Source' : sec.label;
    dockBtn.addEventListener('click', () => callbacks.onSelectSection(sec.id));
    mobileDock.appendChild(dockBtn);
  }

  function updateHotspotPositions(projectedMap, hideAll) {
    hotspotLayer.hidden = hideAll;
    if (hideAll) return;

    for (const [id, btn] of hotspotButtons.entries()) {
      const pos = projectedMap[id];
      if (!pos || !pos.visible) {
        btn.style.visibility = 'hidden';
      } else {
        btn.style.visibility = 'visible';
        btn.style.left = `${pos.x}px`;
        btn.style.top = `${pos.y}px`;
      }
    }
  }

  function getHoverHint(sec) {
    if (sec.id === 'theme') return `${sec.objectName} · click to toggle`;
    if (sec.id === 'photos') return `${sec.objectName} · 500px external link`;
    return `${sec.objectName} · click to open`;
  }

  function showHoverTooltip(sectionId, screenPos) {
    if (!sectionId || !screenPos) {
      hoverPill.hidden = true;
      return;
    }
    const sec = SITE_CONFIG.sections.find((s) => s.id === sectionId);
    if (!sec) {
      hoverPill.hidden = true;
      return;
    }
    hoverTitle.textContent = sec.label;
    hoverHint.textContent = getHoverHint(sec);
    hoverPill.style.left = `${Math.max(90, Math.min(window.innerWidth - 90, screenPos.x))}px`;
    hoverPill.style.top = `${Math.max(84, screenPos.y - 20)}px`;
    hoverPill.hidden = false;
  }

  let statusTimer = null;
  function announceStatus(message) {
    statusEl.textContent = message;
    clearTimeout(statusTimer);
    if (message) {
      statusTimer = setTimeout(() => {
        statusEl.textContent = '';
      }, 3600);
    }
  }

  function setActivePanel(panelId, previousSectionId = null) {
    safeboxPanel.hidden = panelId !== 'safebox';
    terminalPanel.hidden = panelId !== 'terminal';

    const isGeneric =
      panelId === 'agentboxx' ||
      panelId === 'photos' ||
      panelId === 'games' ||
      panelId === 'garden' ||
      panelId === 'opensource' ||
      panelId === 'contact';

    if (isGeneric) {
      renderSectionPanelContent(panelId, sectionPanelBody, sectionPanelTag);
      sectionPanel.hidden = false;
    } else {
      sectionPanel.hidden = true;
    }

    if (panelId) {
      hoverPill.hidden = true;
      hintEl.hidden = true;
      mobileDock.hidden = true;
      if (panelId === 'safebox') {
        requestAnimationFrame(() => backBtn.focus({ preventScroll: true }));
      } else if (isGeneric) {
        requestAnimationFrame(() => sectionBackBtn.focus({ preventScroll: true }));
      }
    } else {
      hintEl.hidden = false;
      mobileDock.hidden = false;
      const focusBtn = hotspotButtons.get(previousSectionId || 'safebox');
      if (focusBtn) {
        requestAnimationFrame(() => focusBtn.focus({ preventScroll: true }));
      }
    }
  }

  function setThemeUI(mode) {
    const isDay = mode === 'day';
    document.documentElement.dataset.theme = isDay ? 'day' : 'night';
    subtitleEl.textContent = isDay ? SITE_CONFIG.owner.subtitleDay : SITE_CONFIG.owner.subtitleNight;
    listThemeBtn.textContent = isDay ? 'Night mode' : 'Day mode';
    const metaScheme = document.querySelector('meta[name="color-scheme"]');
    if (metaScheme) metaScheme.setAttribute('content', isDay ? 'light' : 'dark');
  }

  function setMotionLabel(paused) {
    motionToggleBtn.textContent = paused ? 'Resume motion' : 'Pause motion';
    motionToggleBtn.setAttribute('aria-label', paused ? 'Resume ambient motion' : 'Pause ambient motion');
  }

  function openListView() {
    if (!listDialog.open) {
      renderListView();
      listDialog.showModal();
      callbacks.onListDialogChange?.(true);
    }
  }

  backBtn.addEventListener('click', () => callbacks.onBackToRoom());
  terminalBackBtn.addEventListener('click', () => callbacks.onBackToRoom());
  sectionBackBtn.addEventListener('click', () => callbacks.onBackToRoom());
  listViewBtn.addEventListener('click', openListView);
  listThemeBtn.addEventListener('click', () => callbacks.onToggleTheme());
  fallbackListBtn.addEventListener('click', openListView);
  motionToggleBtn.addEventListener('click', () => callbacks.onToggleMotion());

  listDialog.addEventListener('close', () => {
    listDialog.returnValue = '';
    callbacks.onListDialogChange?.(false);
  });

  // Fallback light-dismiss for browsers without <dialog closedby="any">
  let pressedOutside = false;
  listDialog.addEventListener('pointerdown', (e) => {
    const r = listDialog.getBoundingClientRect();
    pressedOutside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  });
  listDialog.addEventListener('pointerup', (e) => {
    const r = listDialog.getBoundingClientRect();
    const releasedOutside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (pressedOutside && releasedOutside && listDialog.open) {
      listDialog.close();
    }
  });

  renderSafeBoxPanel();
  renderListView();

  return {
    updateHotspotPositions,
    showHoverTooltip,
    announceStatus,
    setActivePanel,
    setLoadedRepos,
    setThemeUI,
    updateSafeBoxStepUI,
    setMotionLabel,
    openListView,
    isListOpen: () => listDialog.open,
  };
}
