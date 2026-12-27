import { SITE_CONFIG } from '../config.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function makeLink(href, label, primary = false) {
  const a = document.createElement('a');
  a.className = primary ? 'link-btn link-btn--primary' : 'link-btn';
  a.href = href;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  a.textContent = label;
  return a;
}

/**
 * Renders factual, placeholder-honest detail panels for:
 * photos (500px placeholder), games, garden (Free Garden), opensource (corkboard), and contact (door).
 */
export function renderSectionPanelContent(sectionId, bodyEl, tagEl) {
  bodyEl.innerHTML = '';

  if (sectionId === 'agentboxx') {
    const cfg = SITE_CONFIG.agentboxx;
    tagEl.textContent = cfg.license;

    const header = el('div');
    header.append(
      el('p', 'panel-eyebrow', cfg.eyebrow),
      Object.assign(el('h2', 'panel-title', cfg.title), { id: 'section-panel-title' }),
      el('p', 'panel-tagline', cfg.tagline)
    );

    const links = el('div', 'panel-links');
    links.append(
      makeLink(cfg.repoUrl, 'GitHub repository ↗', true),
      makeLink(cfg.securityUrl, 'SECURITY.md ↗'),
      makeLink(cfg.designUrl, 'DESIGN.md ↗')
    );

    const notice = el('div', 'security-notice');
    notice.append(
      el('strong', null, 'Honest limits'),
      el('p', null, cfg.limitsNotice)
    );

    const summary = el('p', 'panel-summary', cfg.summary);

    const dl = el('dl', 'facts-list');
    const cmdDt = el('dt', null, 'Quick start (CLI & GUI)');
    const cmdDd = el('dd');
    cmdDd.append(el('pre', 'code-block', cfg.commands.join('\n')));
    dl.append(cmdDt, cmdDd);

    for (const fact of cfg.facts) {
      dl.append(el('dt', null, fact.label), el('dd', null, fact.value));
    }

    bodyEl.append(header, links, notice, summary, dl);
    return true;
  }

  if (sectionId === 'photos') {
    const cfg = SITE_CONFIG.photos;
    tagEl.textContent = 'External link';

    const header = el('div');
    header.append(
      el('p', 'panel-eyebrow', cfg.eyebrow),
      Object.assign(el('h2', 'panel-title', cfg.title), { id: 'section-panel-title' }),
      el('p', 'panel-tagline', cfg.note)
    );

    const card = el('div', 'info-card');
    card.append(
      el('p', 'info-card__meta', '500px profile URL is currently a marked placeholder:'),
      el('p', 'info-card__placeholder', cfg.url),
      el('p', 'info-card__meta', cfg.placeholderHint)
    );

    bodyEl.append(header, card);
    return true;
  }

  if (sectionId === 'games') {
    const cfg = SITE_CONFIG.games;
    tagEl.textContent = `Shelf · ${cfg.items.length} titles`;

    const header = el('div');
    header.append(
      el('p', 'panel-eyebrow', cfg.eyebrow),
      Object.assign(el('h2', 'panel-title', cfg.title), { id: 'section-panel-title' }),
      el('p', 'panel-tagline', cfg.intro)
    );

    const list = el('ul', 'card-stack');
    for (const game of cfg.items) {
      const li = el('li', 'info-card info-card--game');
      li.style.borderLeftColor = game.accent;

      const head = el('div', 'info-card__head');
      head.append(
        el('h3', 'info-card__title', game.title),
        el('span', 'info-card__tag', game.genre)
      );

      li.append(head);
      if (game.handle) {
        li.append(el('p', 'info-card__meta', game.handle));
      } else if (game.handlePlaceholder) {
        li.append(el('p', 'info-card__placeholder', game.handlePlaceholder));
      }
      list.append(li);
    }

    const note = el(
      'p',
      'probe-note',
      'No ranks, match stats, or hours are shown here. Fill in optional IDs/URLs in src/config.js whenever you want.'
    );

    bodyEl.append(header, list, note);
    return true;
  }

  if (sectionId === 'garden') {
    const cfg = SITE_CONFIG.garden;
    tagEl.textContent = cfg.status;

    const header = el('div');
    header.append(
      el('p', 'panel-eyebrow', cfg.eyebrow),
      Object.assign(el('h2', 'panel-title', cfg.title), { id: 'section-panel-title' }),
      el('p', 'panel-tagline', `${cfg.engine} · ${cfg.platform}`)
    );

    const card = el('div', 'info-card');
    card.append(
      el('div', 'status-pills')
    );
    card.firstChild.append(
      el('span', 'status-chip status-chip--allowed', cfg.status),
      el('span', 'status-chip', cfg.engine),
      el('span', 'status-chip', cfg.platform)
    );

    const summary = el('p', 'panel-summary', cfg.summary);
    const note = el('p', 'probe-note', cfg.note);

    bodyEl.append(header, card, summary, note);
    return true;
  }

  if (sectionId === 'opensource') {
    const cfg = SITE_CONFIG.opensource;
    const sb = SITE_CONFIG.safebox;
    tagEl.textContent = `${sb.license}`;

    const header = el('div');
    header.append(
      el('p', 'panel-eyebrow', cfg.eyebrow),
      Object.assign(el('h2', 'panel-title', cfg.title), { id: 'section-panel-title' }),
      el('p', 'panel-tagline', cfg.intro)
    );

    const links = el('div', 'panel-links');
    links.append(
      makeLink(sb.contributingUrl, 'CONTRIBUTING.md ↗', true),
      makeLink(sb.issuesUrl, 'Issues ↗'),
      makeLink(sb.repoUrl, 'SafeBox repo ↗')
    );

    const pTitle = el('dt', null, 'Principles');
    const pList = el('ul', 'bullet-list');
    for (const line of cfg.principles) {
      pList.append(el('li', null, line));
    }

    const sTitle = el('dt', null, 'Development setup');
    const sBody = el('dd', null, cfg.setup);

    const cTitle = el('dt', null, 'Common checks');
    const code = el('pre', 'code-block', cfg.commands.join('\n'));

    const prNote = el('p', 'probe-note', cfg.prNotes);

    const dl = el('dl', 'facts-list');
    const pDd = el('dd');
    pDd.append(pList);
    const cDd = el('dd');
    cDd.append(code);
    dl.append(pTitle, pDd, sTitle, sBody, cTitle, cDd);

    bodyEl.append(header, links, dl, prNote);
    return true;
  }

  if (sectionId === 'contact') {
    const cfg = SITE_CONFIG.contact;
    tagEl.textContent = SITE_CONFIG.owner.handle;

    const header = el('div');
    header.append(
      el('p', 'panel-eyebrow', cfg.eyebrow),
      Object.assign(el('h2', 'panel-title', cfg.title), { id: 'section-panel-title' }),
      el('p', 'panel-tagline', cfg.intro)
    );

    const linkList = el('ul', 'card-stack');
    for (const item of cfg.links) {
      const li = el('li', 'info-card');
      const head = el('div', 'info-card__head');
      head.append(el('span', 'info-card__tag', item.label));
      const a = document.createElement('a');
      a.href = item.url;
      if (/^https?:\/\//i.test(item.url)) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = `${item.value} ↗`;
      } else {
        a.textContent = item.value;
      }
      li.append(head, a);
      linkList.append(li);
    }

    const phTitle = el('p', 'panel-eyebrow', 'Marked placeholders');
    const phList = el('ul', 'card-stack');
    for (const item of cfg.placeholders) {
      const li = el('li', 'info-card');
      const head = el('div', 'info-card__head');
      head.append(el('span', 'info-card__tag', item.label));
      li.append(head, el('p', 'info-card__placeholder', item.value));
      phList.append(li);
    }

    const note = el('p', 'probe-note', 'Update these placeholders once inside src/config.js.');
    bodyEl.append(header, linkList, phTitle, phList, note);
    return true;
  }

  return false;
}
