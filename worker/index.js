const ALLOWED_ORIGIN = '*';
const MODEL          = 'claude-sonnet-4-20250514';
const MAX_TOKENS     = 1000;

const HTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Plantae — Guia de Cuidados</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Syne:wght@400;500;700;800&display=swap" rel="stylesheet"/>
  <style>
    /* ─── TOKENS ─────────────────────────────────────────── */
    :root {
      --ink:       #0b0f0c;
      --ink2:      #111714;
      --surface:   #161c18;
      --muted:     #2a3530;
      --border:    #243029;
      --gold:      #c8a96e;
      --gold-dim:  #8c6f3f;
      --sage:      #7aab8a;
      --sage-dim:  #4a7a5a;
      --off:       #9aab9e;
      --white:     #f0ede6;
      --white-dim: #8a8880;
      --r:         16px;
    }

    /* ─── RESET ──────────────────────────────────────────── */
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { scroll-behavior: smooth; }
    body {
      font-family: 'Syne', sans-serif;
      background: var(--ink);
      color: var(--white);
      min-height: 100vh;
      overflow-x: hidden;
      cursor: none;
    }

    /* ─── CURSOR ─────────────────────────────────────────── */
    .cursor {
      width: 10px; height: 10px;
      background: var(--gold);
      border-radius: 50%;
      position: fixed;
      top: 0; left: 0;
      pointer-events: none;
      z-index: 9999;
      transition: transform 0.15s ease, opacity 0.2s;
      mix-blend-mode: difference;
    }
    .cursor-ring {
      width: 36px; height: 36px;
      border: 1.5px solid var(--gold);
      border-radius: 50%;
      position: fixed;
      top: 0; left: 0;
      pointer-events: none;
      z-index: 9998;
      transition: transform 0.35s cubic-bezier(.16,1,.3,1), width 0.3s, height 0.3s, opacity 0.2s;
      opacity: 0.5;
    }

    /* ─── CANVAS PARTICLES ───────────────────────────────── */
    #canvas {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 0;
      opacity: 0.35;
    }

    /* ─── NOISE OVERLAY ──────────────────────────────────── */
    body::before {
      content: '';
      position: fixed;
      inset: 0;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E");
      opacity: 0.03;
      pointer-events: none;
      z-index: 1;
    }

    /* ─── LAYOUT ─────────────────────────────────────────── */
    .wrap {
      position: relative;
      z-index: 2;
      max-width: 900px;
      margin: 0 auto;
      padding: 0 32px 120px;
    }

    /* ─── NAV ────────────────────────────────────────────── */
    nav {
      position: relative;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 36px 32px 0;
      max-width: 900px;
      margin: 0 auto;
    }

    .nav-logo {
      display: flex;
      align-items: baseline;
      gap: 10px;
    }

    .nav-logo-mark {
      font-family: 'Cormorant Garamond', serif;
      font-size: 1.6rem;
      font-style: italic;
      font-weight: 300;
      color: var(--gold);
      letter-spacing: -0.5px;
    }

    .nav-logo-sub {
      font-size: 0.65rem;
      font-weight: 700;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: var(--white-dim);
    }

    .nav-badge {
      font-size: 0.7rem;
      font-weight: 500;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: var(--sage);
      border: 1px solid var(--sage-dim);
      padding: 5px 12px;
      border-radius: 100px;
    }

    /* ─── HERO ───────────────────────────────────────────── */
    .hero {
      padding: 100px 0 72px;
      text-align: center;
    }

    .hero-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: var(--gold);
      margin-bottom: 32px;
    }

    .hero-eyebrow::before,
    .hero-eyebrow::after {
      content: '';
      display: block;
      width: 32px;
      height: 1px;
      background: var(--gold-dim);
    }

    .hero-title {
      font-family: 'Cormorant Garamond', serif;
      font-size: clamp(3.2rem, 8vw, 6rem);
      font-weight: 300;
      line-height: 1.05;
      letter-spacing: -1px;
      color: var(--white);
      margin-bottom: 20px;
    }

    .hero-title em {
      font-style: italic;
      color: var(--gold);
    }

    .hero-sub {
      font-size: 0.95rem;
      font-weight: 400;
      color: var(--off);
      letter-spacing: 0.3px;
      max-width: 400px;
      margin: 0 auto 56px;
      line-height: 1.6;
    }

    /* ─── SEARCH BOX ─────────────────────────────────────── */
    .search-outer {
      position: relative;
      max-width: 560px;
      margin: 0 auto 28px;
    }

    .search-box {
      display: flex;
      align-items: center;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 6px 6px 6px 24px;
      transition: border-color 0.3s, box-shadow 0.3s;
    }

    .search-box:focus-within {
      border-color: var(--gold-dim);
      box-shadow: 0 0 0 4px rgba(200,169,110,0.08), 0 20px 60px rgba(0,0,0,0.4);
    }

    .search-icon {
      color: var(--white-dim);
      font-size: 1.1rem;
      margin-right: 14px;
      flex-shrink: 0;
      font-style: normal;
    }

    .search-input {
      flex: 1;
      background: transparent;
      border: none;
      outline: none;
      font-family: 'Syne', sans-serif;
      font-size: 1rem;
      font-weight: 400;
      color: var(--white);
      padding: 12px 0;
      caret-color: var(--gold);
    }

    .search-input::placeholder { color: var(--muted); }

    .search-btn {
      flex-shrink: 0;
      background: var(--gold);
      color: var(--ink);
      border: none;
      border-radius: 10px;
      padding: 14px 28px;
      font-family: 'Syne', sans-serif;
      font-size: 0.88rem;
      font-weight: 700;
      letter-spacing: 0.5px;
      cursor: none;
      transition: background 0.2s, transform 0.15s;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .search-btn:hover { background: #dfc080; transform: scale(1.02); }
    .search-btn:active { transform: scale(0.97); }

    /* ─── TAGS ───────────────────────────────────────────── */
    .tags {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 8px;
      max-width: 560px;
      margin: 0 auto;
    }

    .tag-label {
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: var(--white-dim);
      align-self: center;
      margin-right: 4px;
    }

    .tag {
      background: transparent;
      border: 1px solid var(--border);
      border-radius: 100px;
      padding: 6px 16px;
      font-family: 'Syne', sans-serif;
      font-size: 0.8rem;
      font-weight: 500;
      color: var(--off);
      cursor: none;
      transition: all 0.2s;
    }

    .tag:hover {
      border-color: var(--sage-dim);
      color: var(--sage);
      background: rgba(122,171,138,0.07);
    }

    /* ─── DIVIDER ────────────────────────────────────────── */
    .divider {
      width: 1px;
      height: 80px;
      background: linear-gradient(to bottom, transparent, var(--border), transparent);
      margin: 72px auto;
    }

    /* ─── FEATURE GRID ───────────────────────────────────── */
    .features {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1px;
      background: var(--border);
      border: 1px solid var(--border);
      border-radius: var(--r);
      overflow: hidden;
    }

    .feature {
      background: var(--ink2);
      padding: 32px 24px;
      transition: background 0.2s;
    }

    .feature:hover { background: var(--surface); }

    .feature-icon {
      font-size: 1.5rem;
      margin-bottom: 16px;
      display: block;
    }

    .feature-name {
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: var(--gold);
      margin-bottom: 8px;
    }

    .feature-desc {
      font-size: 0.82rem;
      color: var(--off);
      line-height: 1.55;
    }

    /* ─── RESULT ─────────────────────────────────────────── */
    #resultSection { display: none; }

    .result-wrap {
      animation: fadeUp 0.6s cubic-bezier(.16,1,.3,1) both;
    }

    @keyframes fadeUp {
      from { opacity:0; transform:translateY(32px); }
      to   { opacity:1; transform:translateY(0); }
    }

    /* Plant header */
    .plant-header {
      position: relative;
      border: 1px solid var(--border);
      border-radius: var(--r);
      overflow: hidden;
      margin-bottom: 2px;
      background: var(--ink2);
      padding: 56px 48px;
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 32px;
    }

    .plant-header::before {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(ellipse at 80% 50%, rgba(122,171,138,0.08) 0%, transparent 70%);
    }

    .plant-header-left { position: relative; }

    .plant-genus {
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: var(--sage);
      margin-bottom: 12px;
    }

    .plant-name {
      font-family: 'Cormorant Garamond', serif;
      font-size: clamp(2.4rem, 5vw, 4rem);
      font-weight: 300;
      line-height: 1;
      color: var(--white);
    }

    .plant-scientific {
      font-family: 'Cormorant Garamond', serif;
      font-style: italic;
      font-size: 1.1rem;
      color: var(--gold-dim);
      margin-top: 10px;
    }

    .plant-header-right {
      position: relative;
      text-align: right;
      flex-shrink: 0;
    }

    .plant-emoji-big {
      font-size: 4.5rem;
      display: block;
      filter: drop-shadow(0 0 40px rgba(122,171,138,0.3));
      animation: float 4s ease-in-out infinite alternate;
    }

    @keyframes float {
      from { transform: translateY(0); }
      to   { transform: translateY(-10px); }
    }

    .diff-pill {
      display: inline-block;
      margin-top: 12px;
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 2px;
      text-transform: uppercase;
      padding: 5px 14px;
      border-radius: 100px;
      border: 1px solid;
    }

    .diff-easy   { color: #6fcf97; border-color: #2a6647; background: rgba(111,207,151,0.08); }
    .diff-medium { color: #f2994a; border-color: #7a4a1a; background: rgba(242,153,74,0.08); }
    .diff-hard   { color: #eb5757; border-color: #7a2020; background: rgba(235,87,87,0.08); }

    /* Care grid */
    .care-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2px;
      margin-bottom: 2px;
    }

    .care-card {
      background: var(--ink2);
      border: 1px solid var(--border);
      border-radius: 0;
      padding: 32px;
      transition: background 0.2s;
      position: relative;
      overflow: hidden;
    }

    .care-card::after {
      content: '';
      position: absolute;
      top: 0; left: 0;
      width: 3px;
      height: 100%;
      background: var(--gold);
      opacity: 0;
      transition: opacity 0.3s;
    }

    .care-card:hover { background: var(--surface); }
    .care-card:hover::after { opacity: 1; }

    /* Make the grid have rounded corners via border-radius on first/last */
    .care-grid .care-card:first-child { border-radius: var(--r) 0 0 0; }
    .care-grid .care-card:nth-child(2) { border-radius: 0 var(--r) 0 0; }
    .care-grid .care-card:nth-last-child(2) { border-radius: 0 0 0 var(--r); }
    .care-grid .care-card:last-child { border-radius: 0 0 var(--r) 0; }

    .care-card-icon {
      font-size: 1.8rem;
      margin-bottom: 16px;
      display: block;
    }

    .care-card-title {
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: var(--gold);
      margin-bottom: 10px;
    }

    .care-card-text {
      font-size: 0.9rem;
      line-height: 1.65;
      color: var(--off);
      font-family: 'Cormorant Garamond', serif;
      font-size: 1rem;
    }

    /* Tip */
    .tip-strip {
      background: var(--ink2);
      border: 1px solid var(--border);
      border-top: none;
      border-radius: 0 0 var(--r) var(--r);
      padding: 28px 32px;
      display: flex;
      align-items: flex-start;
      gap: 16px;
    }

    .tip-strip-icon {
      font-size: 1.3rem;
      flex-shrink: 0;
      margin-top: 2px;
    }

    .tip-strip-label {
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: var(--sage);
      margin-bottom: 6px;
    }

    .tip-strip-text {
      font-family: 'Cormorant Garamond', serif;
      font-size: 1rem;
      line-height: 1.6;
      color: var(--off);
    }

    /* Back btn */
    .back-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-top: 40px;
      background: transparent;
      border: 1px solid var(--border);
      border-radius: 100px;
      padding: 12px 24px;
      font-family: 'Syne', sans-serif;
      font-size: 0.82rem;
      font-weight: 500;
      color: var(--off);
      cursor: none;
      transition: all 0.2s;
    }

    .back-btn:hover {
      border-color: var(--gold-dim);
      color: var(--gold);
    }

    /* ─── LOADING ────────────────────────────────────────── */
    #loadingState {
      display: none;
      flex-direction: column;
      align-items: center;
      gap: 24px;
      padding: 100px 0;
      text-align: center;
    }

    .loader-ring {
      width: 64px; height: 64px;
      border: 2px solid var(--border);
      border-top-color: var(--gold);
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    .loader-text {
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: var(--white-dim);
    }

    .loader-plant {
      font-family: 'Cormorant Garamond', serif;
      font-style: italic;
      font-size: 1.1rem;
      color: var(--gold);
    }

    /* ─── ERROR ──────────────────────────────────────────── */
    #errorState {
      display: none;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      padding: 80px 0;
      text-align: center;
    }

    .error-icon { font-size: 3rem; }

    .error-msg {
      font-family: 'Cormorant Garamond', serif;
      font-size: 1.2rem;
      color: var(--off);
    }

    .error-retry {
      margin-top: 8px;
      background: transparent;
      border: 1px solid var(--border);
      color: var(--off);
      border-radius: 100px;
      padding: 10px 24px;
      font-family: 'Syne', sans-serif;
      font-size: 0.82rem;
      cursor: none;
      transition: all 0.2s;
    }

    .error-retry:hover { border-color: var(--gold-dim); color: var(--gold); }

    /* ─── FOOTER ─────────────────────────────────────────── */
    footer {
      position: relative;
      z-index: 2;
      border-top: 1px solid var(--border);
      padding: 32px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      max-width: 900px;
      margin: 0 auto;
    }

    .footer-logo {
      font-family: 'Cormorant Garamond', serif;
      font-style: italic;
      color: var(--gold-dim);
      font-size: 1rem;
    }

    .footer-info {
      font-size: 0.75rem;
      color: var(--white-dim);
      letter-spacing: 0.5px;
    }

    /* ─── RESPONSIVE ─────────────────────────────────────── */
    @media(max-width: 700px) {
      nav { padding: 24px 20px 0; }
      .wrap { padding: 0 20px 80px; }
      .hero { padding: 72px 0 48px; }
      .features { grid-template-columns: 1fr 1fr; }
      .care-grid { grid-template-columns: 1fr; }
      .care-grid .care-card { border-radius: 0 !important; }
      .care-grid .care-card:first-child { border-radius: var(--r) var(--r) 0 0 !important; }
      .care-grid .care-card:last-child { border-radius: 0 !important; }
      .plant-header { flex-direction: column; align-items: flex-start; padding: 36px 28px; }
      .plant-header-right { text-align: left; }
      footer { flex-direction: column; gap: 8px; text-align: center; }
    }
  </style>
</head>
<body>

  <!-- Custom cursor -->
  <div class="cursor" id="cursor"></div>
  <div class="cursor-ring" id="cursorRing"></div>

  <!-- Particle canvas -->
  <canvas id="canvas"></canvas>

  <!-- Nav -->
  <nav>
    <div class="nav-logo">
      <span class="nav-logo-mark">Plantae</span>
      <span class="nav-logo-sub">Guia</span>
    </div>
    <span class="nav-badge">IA · Botânica</span>
  </nav>

  <!-- Main -->
  <div class="wrap">

    <!-- Hero -->
    <section class="hero" id="heroSection">
      <div class="hero-eyebrow">Cuidados de plantas</div>
      <h1 class="hero-title">
        Toda planta<br/>
        merece <em>atenção</em>.
      </h1>
      <p class="hero-sub">
        Digite o nome de qualquer planta e descubra como cultivá-la com sabedoria.
      </p>

      <div class="search-outer">
        <div class="search-box">
          <i class="search-icon">✦</i>
          <input id="plantInput" class="search-input" type="text"
            placeholder="Ex: orquídea, samambaia, aloe vera…" autocomplete="off"/>
          <button class="search-btn" onclick="searchPlant()">
            Explorar <span>→</span>
          </button>
        </div>
      </div>

      <div class="tags">
        <span class="tag-label">Popular</span>
        <button class="tag" onclick="quickSearch('Orquídea')">Orquídea</button>
        <button class="tag" onclick="quickSearch('Samambaia')">Samambaia</button>
        <button class="tag" onclick="quickSearch('Aloe vera')">Aloe vera</button>
        <button class="tag" onclick="quickSearch('Cacto')">Cacto</button>
        <button class="tag" onclick="quickSearch('Roseira')">Roseira</button>
        <button class="tag" onclick="quickSearch('Manjericão')">Manjericão</button>
      </div>
    </section>

    <!-- Features (show only on hero) -->
    <div id="featuresBlock">
      <div class="divider"></div>
      <div class="features">
        <div class="feature">
          <span class="feature-icon">💧</span>
          <div class="feature-name">Rega</div>
          <div class="feature-desc">Frequência e quantidade ideal de água</div>
        </div>
        <div class="feature">
          <span class="feature-icon">☀️</span>
          <div class="feature-name">Luz</div>
          <div class="feature-desc">Sol, meia sombra ou interior</div>
        </div>
        <div class="feature">
          <span class="feature-icon">🌱</span>
          <div class="feature-name">Solo</div>
          <div class="feature-desc">Substrato, drenagem e nutrientes</div>
        </div>
        <div class="feature">
          <span class="feature-icon">🐛</span>
          <div class="feature-name">Pragas</div>
          <div class="feature-desc">Identificar e tratar problemas comuns</div>
        </div>
      </div>
    </div>

    <!-- Loading -->
    <div id="loadingState">
      <div class="loader-ring"></div>
      <div class="loader-text">Consultando</div>
      <div class="loader-plant" id="loadingPlantName"></div>
    </div>

    <!-- Error -->
    <div id="errorState">
      <span class="error-icon">🍂</span>
      <p class="error-msg" id="errorMsg">Planta não encontrada.</p>
      <button class="error-retry" onclick="resetSearch()">Tentar novamente</button>
    </div>

    <!-- Result -->
    <section id="resultSection">
      <div class="result-wrap">
        <div class="plant-header">
          <div class="plant-header-left">
            <div class="plant-genus" id="plantGenus">Planta</div>
            <div class="plant-name" id="plantName"></div>
            <div class="plant-scientific" id="plantScientific"></div>
          </div>
          <div class="plant-header-right">
            <span class="plant-emoji-big" id="plantEmoji">🌿</span>
            <div id="diffPill"></div>
          </div>
        </div>

        <div class="care-grid" id="careGrid"></div>

        <div class="tip-strip" id="tipStrip" style="display:none">
          <span class="tip-strip-icon">✦</span>
          <div>
            <div class="tip-strip-label">Dica especial</div>
            <div class="tip-strip-text" id="tipText"></div>
          </div>
        </div>

        <button class="back-btn" onclick="resetSearch()">← Nova pesquisa</button>
      </div>
    </section>

  </div><!-- /wrap -->

  <footer>
    <span class="footer-logo">Plantae</span>
    <span class="footer-info">Projeto acadêmico · IA generativa · 2025</span>
  </footer>

  <script>
  /* ── CURSOR ── */
  const cursor = document.getElementById('cursor');
  const ring   = document.getElementById('cursorRing');
  let mx=0, my=0, rx=0, ry=0;
  document.addEventListener('mousemove', e => { mx=e.clientX; my=e.clientY; });
  (function loop() {
    rx += (mx - rx) * 0.12; ry += (my - ry) * 0.12;
    cursor.style.transform = \`translate(${mx-5}px,${my-5}px)\`;
    ring.style.transform   = \`translate(${rx-18}px,${ry-18}px)\`;
    requestAnimationFrame(loop);
  })();
  document.querySelectorAll('button,.tag,.back-btn,.error-retry').forEach(el => {
    el.addEventListener('mouseenter', () => { ring.style.width='52px'; ring.style.height='52px'; ring.style.opacity='0.8'; });
    el.addEventListener('mouseleave', () => { ring.style.width='36px'; ring.style.height='36px'; ring.style.opacity='0.5'; });
  });

  /* ── PARTICLES ── */
  (function() {
    const cvs = document.getElementById('canvas');
    const ctx = cvs.getContext('2d');
    let W, H, pts=[];
    function resize() { W=cvs.width=innerWidth; H=cvs.height=innerHeight; }
    resize(); window.addEventListener('resize', resize);
    for(let i=0;i<55;i++) pts.push({
      x: Math.random()*1600, y: Math.random()*900,
      vx:(Math.random()-.5)*.25, vy:(Math.random()-.5)*.25,
      r: Math.random()*1.5+.5, a: Math.random()
    });
    function draw() {
      ctx.clearRect(0,0,W,H);
      pts.forEach(p => {
        p.x+=p.vx; p.y+=p.vy;
        if(p.x<0)p.x=W; if(p.x>W)p.x=0;
        if(p.y<0)p.y=H; if(p.y>H)p.y=0;
        ctx.beginPath();
        ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fillStyle=\`rgba(122,171,138,${p.a*0.6})\`;
        ctx.fill();
      });
      pts.forEach((a,i) => pts.slice(i+1).forEach(b => {
        const d=Math.hypot(a.x-b.x,a.y-b.y);
        if(d<120){
          ctx.beginPath();
          ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
          ctx.strokeStyle=\`rgba(122,171,138,${(1-d/120)*0.12})\`;
          ctx.lineWidth=.5; ctx.stroke();
        }
      }));
      requestAnimationFrame(draw);
    }
    draw();
  })();

  /* ── EMOJI MAP ── */
  const EMOJIS = {
    cacto:'🌵',cactus:'🌵',rosa:'🌹',roseira:'🌹',girassol:'🌻',
    tulipa:'🌷',orquídea:'🌸',orquidea:'🌸',margarida:'🌼',
    lavanda:'💜',bambu:'🎋',palmeira:'🌴',samambaia:'🌿',
    aloe:'🌵',manjericão:'🌿',hortela:'🌿',hortelã:'🌿',
    limoeiro:'🍋',laranjeira:'🍊',bananeira:'🍌',figueira:'🌳'
  };
  function emoji(name) {
    const l=name.toLowerCase();
    for(const[k,v] of Object.entries(EMOJIS)) if(l.includes(k)) return v;
    return '🪴';
  }

  /* ── UI HELPERS ── */
  function show(id){ document.getElementById(id).style.display='flex'; }
  function hide(id){ document.getElementById(id).style.display='none'; }
  function showBlock(id){ document.getElementById(id).style.display='block'; }
  function hideBlock(id){ document.getElementById(id).style.display='none'; }

  function quickSearch(n){ document.getElementById('plantInput').value=n; searchPlant(); }

  function resetSearch(){
    hideBlock('resultSection');
    hide('loadingState'); hide('errorState');
    showBlock('heroSection'); showBlock('featuresBlock');
    document.getElementById('plantInput').value='';
    document.getElementById('plantInput').focus();
  }

  /* ── SEARCH ── */
  document.getElementById('plantInput').addEventListener('keydown', e=>{ if(e.key==='Enter') searchPlant(); });

  async function searchPlant(){
    const name = document.getElementById('plantInput').value.trim();
    if(!name) return;

    // UI: loading
    hideBlock('heroSection'); hideBlock('featuresBlock');
    hideBlock('resultSection');
    hide('errorState');
    document.getElementById('loadingPlantName').textContent = name;
    show('loadingState');

    try {
      const data = await fetchCare(name);
      render(name, data);
    } catch(e) {
      hide('loadingState');
      document.getElementById('errorMsg').textContent = e.message || 'Erro ao carregar dados.';
      show('errorState');
    }
  }

  /* ── API CALL ── */
  async function fetchCare(plant) {
    const res = await fetch('https://plantae-worker.lucas-f87.workers.dev/api/plant', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ plant })
    });
    if(!res.ok) throw new Error(\`Erro ${res.status} ao consultar a IA.\`);
    const json = await res.json();
    if(json.erro) throw new Error(json.erro);
    return json;
  }

  /* ── RENDER ── */
  const DIFF = { 'Fácil':'diff-easy', 'Médio':'diff-medium', 'Difícil':'diff-hard' };

  function render(query, info) {
    hide('loadingState');

    document.getElementById('plantName').textContent    = info.nome_popular || query;
    document.getElementById('plantScientific').textContent = info.nome_cientifico || '';
    document.getElementById('plantGenus').textContent   = 'Guia de cuidados';
    document.getElementById('plantEmoji').textContent   = emoji(info.nome_popular || query);

    const diff = info.nivel_dificuldade || 'Médio';
    document.getElementById('diffPill').innerHTML =
      \`<span class="diff-pill ${DIFF[diff]||'diff-medium'}">${diff}</span>\`;

    const grid = document.getElementById('careGrid');
    grid.innerHTML = '';
    if(info.cuidados) {
      Object.values(info.cuidados).forEach(s => {
        const d = document.createElement('div');
        d.className = 'care-card';
        d.innerHTML = \`
          <span class="care-card-icon">${s.icone||'🌿'}</span>
          <div class="care-card-title">${s.titulo}</div>
          <div class="care-card-text">${s.descricao}</div>\`;
        grid.appendChild(d);
      });
    }

    const tip = document.getElementById('tipStrip');
    if(info.dica_especial) {
      document.getElementById('tipText').textContent = info.dica_especial;
      tip.style.display = 'flex';
    } else {
      tip.style.display = 'none';
    }

    showBlock('resultSection');
  }
  </script>

</body>
</html>
`;

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders() });
    }
    const url = new URL(request.url);
    if (url.pathname === '/api/plant' && request.method === 'POST') {
      return handlePlant(request, env);
    }
    if (url.pathname === '/' || url.pathname === '/index.html') {
      return new Response(HTML, {
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      });
    }
    return new Response('Not found', { status: 404 });
  }
};

async function handlePlant(request, env) {
  let body;
  try { body = await request.json(); }
  catch { return jsonError('Corpo da requisição inválido.', 400); }

  const plant = (body.plant || '').trim();
  if (!plant || plant.length > 120) return jsonError('Nome da planta inválido.', 400);

  const prompt = buildPrompt(plant);
  let anthropicRes;
  try {
    anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type':      'application/json',
        'x-api-key':         env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({ model: MODEL, max_tokens: MAX_TOKENS, messages: [{ role: 'user', content: prompt }] }),
    });
  } catch { return jsonError('Erro ao contactar a IA.', 502); }

  if (!anthropicRes.ok) {
    const errBody = await anthropicRes.text().catch(() => '');
    console.error('Anthropic error:', anthropicRes.status, errBody);
    return jsonError('Serviço de IA indisponível.', 502);
  }

  const data = await anthropicRes.json();
  const text = (data.content || []).map(b => b.text || '').join('');
  let parsed;
  try {
    const clean = text.replace(/```json|```/g, '').trim();
    parsed = JSON.parse(clean);
  } catch { return jsonError('Resposta da IA em formato inesperado.', 500); }

  return new Response(JSON.stringify(parsed), {
    headers: { 'Content-Type': 'application/json', ...corsHeaders() },
  });
}

function buildPrompt(plant) {
  return `Você é um especialista em botânica e jardinagem. O usuário quer saber como cuidar de: "${plant}".

Responda APENAS em JSON válido, sem markdown, sem texto fora do JSON:

{
  "nome_popular": "nome popular em português",
  "nome_cientifico": "nome científico",
  "cuidados": {
    "rega":        { "titulo": "Rega",            "icone": "💧", "descricao": "..." },
    "luz":         { "titulo": "Luz Solar",        "icone": "☀️", "descricao": "..." },
    "solo":        { "titulo": "Solo e Vaso",      "icone": "🪴", "descricao": "..." },
    "temperatura": { "titulo": "Temperatura",      "icone": "🌡️", "descricao": "..." },
    "adubo":       { "titulo": "Adubação",         "icone": "🌱", "descricao": "..." },
    "poda":        { "titulo": "Poda",             "icone": "✂️", "descricao": "..." },
    "pragas":      { "titulo": "Pragas e Doenças", "icone": "🐛", "descricao": "..." }
  },
  "dica_especial": "uma dica ou curiosidade especial",
  "nivel_dificuldade": "Fácil | Médio | Difícil"
}

Se o nome não corresponder a nenhuma planta conhecida, retorne: {"erro": "Planta não encontrada"}`;
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin':  ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function jsonError(msg, status = 400) {
  return new Response(JSON.stringify({ erro: msg }), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders() },
  });
}
