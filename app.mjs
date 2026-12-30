import { PENTAD_SUMMARY } from './data/benchmark-pentad-data.mjs';

function clearChildren(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

let lastTriggerBtn = null;

function openChartDialog(src, title, triggerBtn) {
  lastTriggerBtn = triggerBtn || null;
  const dialog = document.getElementById('chart-dialog');
  document.getElementById('dialog-title').textContent = title;
  const img = document.getElementById('dialog-img');
  img.src = src;
  img.alt = title;
  document.getElementById('dialog-caption').textContent = `${title} (XML-validated pure-EN SVG generated deterministically from pinned benchmark seed).`;
  if (typeof dialog.showModal === 'function') {
    dialog.showModal();
  } else {
    dialog.setAttribute('open', 'open');
  }
}

function initDialog() {
  const dialog = document.getElementById('chart-dialog');
  const closeBtn = document.getElementById('dialog-close-btn');

  function closeModal() {
    if (typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
    if (lastTriggerBtn && typeof lastTriggerBtn.focus === 'function') {
      lastTriggerBtn.focus();
    }
  }

  closeBtn.addEventListener('click', closeModal);
  dialog.addEventListener('click', (ev) => {
    if (ev.target === dialog) closeModal();
  });
  dialog.addEventListener('close', () => {
    if (lastTriggerBtn && typeof lastTriggerBtn.focus === 'function') {
      lastTriggerBtn.focus();
    }
  });
}

function initKpis() {
  document.getElementById('kpi-total-sims').textContent = PENTAD_SUMMARY.totalSimulationsExecuted.toLocaleString('en-US');
  document.getElementById('kpi-suites').textContent = String(PENTAD_SUMMARY.suites.length);
  document.getElementById('kpi-charts').textContent = String(PENTAD_SUMMARY.totalCharts);
  document.getElementById('kpi-seeds').textContent = `${PENTAD_SUMMARY.suites.length} / ${PENTAD_SUMMARY.suites.length}`;
}

function renderPentadMatrix() {
  const tbody = document.getElementById('pentad-table-body');
  clearChildren(tbody);

  for (const s of PENTAD_SUMMARY.suites) {
    const tr = el('tr');
    tr.append(
      el('td', '', s.benchmarkId),
      el('td', '', s.shortFocus),
      el('td', '', `${s.seed} (${s.totalSimulationsExecuted.toLocaleString('en-US')})`),
      el('td', '', s.headlineBaseline),
      el('td', '', s.headlineIntermediate),
      el('td', '', s.headlineHotl),
      el('td', '', s.headlineGain)
    );
    tbody.appendChild(tr);
  }
}

function renderSuiteDetail(suite, containerId) {
  const root = document.getElementById(containerId);
  clearChildren(root);

  const head = el('div', 'suite-head');
  head.appendChild(el('h3', '', `${suite.benchmarkId}: ${suite.name}`));

  const chips = el('div', 'meta-chips');
  chips.appendChild(el('span', 'pill pill-accent', `seed=${suite.seed}`));
  chips.appendChild(el('span', 'pill pill-green', `${suite.totalSimulationsExecuted.toLocaleString('en-US')} runs`));
  if (suite.corpusSha256) {
    chips.appendChild(el('span', 'pill pill-accent', `sha256:${suite.corpusSha256.slice(0, 12)}...`));
  }
  head.appendChild(chips);
  root.appendChild(head);

  root.appendChild(el('p', 'detail-copy', suite.methodologyNote));

  const regimeGrid = el('div', 'regime-grid');
  for (const reg of suite.regimes) {
    const card = el('article', reg.isHotl ? 'regime-card is-hotl' : 'regime-card');
    card.appendChild(el('h4', '', reg.label));
    const list = el('ul', 'metric-list');
    for (const m of reg.metrics) {
      const li = el('li');
      li.appendChild(el('span', '', m.label));
      li.appendChild(el('strong', '', m.value));
      list.appendChild(li);
    }
    card.appendChild(list);
    regimeGrid.appendChild(card);
  }
  root.appendChild(regimeGrid);

  root.appendChild(el('h4', 'sub-heading', `Track-by-Track Verification (${suite.tracks.length} Tracks)`));
  const tableWrap = el('div', 'table-wrapper');
  tableWrap.setAttribute('tabindex', '0');
  tableWrap.setAttribute('role', 'region');
  tableWrap.setAttribute('aria-label', `${suite.benchmarkId} track metrics`);

  const table = el('table', 'data-table');
  const thead = el('thead');
  const headRow = el('tr');
  for (const col of ['Track ID', 'Baseline', 'Copilot / Intermediate', 'NexusClaw Org-OS (HOTL)', 'Key Delta / Boundary']) {
    const th = el('th', '', col);
    th.setAttribute('scope', 'col');
    headRow.appendChild(th);
  }
  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = el('tbody');
  for (const t of suite.tracks) {
    const tr = el('tr');
    tr.append(
      el('td', '', t.trackId),
      el('td', '', t.baseline),
      el('td', '', t.intermediate),
      el('td', '', t.hotl),
      el('td', '', t.delta)
    );
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  tableWrap.appendChild(table);
  root.appendChild(tableWrap);

  root.appendChild(el('h4', 'sub-heading', `${suite.benchmarkId} Verified SVG Charts (3)`));
  const chartGrid = el('div', 'chart-grid');
  for (const c of suite.charts) {
    const fig = el('figure', 'chart-card');
    const img = el('img');
    img.src = `./charts/${c.filename}`;
    img.alt = c.title;
    img.loading = 'lazy';
    img.decoding = 'async';

    const cap = el('figcaption');
    cap.appendChild(el('span', '', c.title));
    const zoomBtn = el('button', 'btn-zoom', 'Zoom');
    zoomBtn.type = 'button';
    zoomBtn.setAttribute('aria-label', `Zoom ${c.title}`);
    zoomBtn.addEventListener('click', () => openChartDialog(`./charts/${c.filename}`, c.title, zoomBtn));
    cap.appendChild(zoomBtn);

    fig.append(img, cap);
    chartGrid.appendChild(fig);
  }
  root.appendChild(chartGrid);
}

function initTabs() {
  const defs = [
    { tab: document.getElementById('tab-flg21'), panel: document.getElementById('panel-flg21') },
    { tab: document.getElementById('tab-flg22'), panel: document.getElementById('panel-flg22') },
    { tab: document.getElementById('tab-flg23'), panel: document.getElementById('panel-flg23') },
    { tab: document.getElementById('tab-flg24'), panel: document.getElementById('panel-flg24') },
    { tab: document.getElementById('tab-flg25'), panel: document.getElementById('panel-flg25') },
    { tab: document.getElementById('tab-gallery'), panel: document.getElementById('panel-gallery') },
  ];

  function activate(index, moveFocus = false) {
    defs.forEach((d, idx) => {
      const active = idx === index;
      d.tab.setAttribute('aria-selected', active ? 'true' : 'false');
      d.tab.setAttribute('tabindex', active ? '0' : '-1');
      d.panel.hidden = !active;
      if (active && moveFocus) d.tab.focus();
    });
  }

  defs.forEach((d, idx) => {
    d.tab.addEventListener('click', () => activate(idx, false));
    d.tab.addEventListener('keydown', (ev) => {
      if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        activate((idx + 1) % defs.length, true);
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        activate((idx - 1 + defs.length) % defs.length, true);
      } else if (ev.key === 'Home') {
        ev.preventDefault();
        activate(0, true);
      } else if (ev.key === 'End') {
        ev.preventDefault();
        activate(defs.length - 1, true);
      }
    });
  });
}

function initGallery() {
  const filter = document.getElementById('gallery-filter');
  const grid = document.getElementById('gallery-grid');
  const status = document.getElementById('gallery-count-live');

  const cards = [...grid.querySelectorAll('.chart-card')];
  for (const btn of grid.querySelectorAll('.btn-zoom')) {
    btn.addEventListener('click', () => {
      openChartDialog(btn.dataset.src, btn.dataset.title, btn);
    });
  }

  filter.addEventListener('change', () => {
    const val = filter.value;
    let visible = 0;
    for (const card of cards) {
      const match = val === 'all' || card.dataset.suite === val;
      card.hidden = !match;
      if (match) visible += 1;
    }
    status.textContent = `Showing ${visible} of ${cards.length} XML-validated SVG charts`;
  });
}

function boot() {
  initKpis();
  renderPentadMatrix();
  const detailMap = {
    'FLG-21': 'detail-flg21',
    'FLG-22': 'detail-flg22',
    'FLG-23': 'detail-flg23',
    'FLG-24': 'detail-flg24',
    'FLG-25': 'detail-flg25',
  };
  for (const suite of PENTAD_SUMMARY.suites) {
    const targetId = detailMap[suite.benchmarkId];
    if (targetId) renderSuiteDetail(suite, targetId);
  }
  initTabs();
  initGallery();
  initDialog();
}

boot();
