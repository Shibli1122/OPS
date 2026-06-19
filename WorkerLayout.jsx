/* =====================================================================
   AL FAROOQ OPTICS - DESIGN SYSTEM
   Concept: "Optician's bench" — the precision of a lens-cutting workshop
   crossed with the calm of an eye clinic. Deep ink navy (not pure black,
   evokes a darkened exam room), a warm brass/amber accent (the color of
   old optical instruments and frame displays), and a cool clinical teal
   for stock/positive states. Monospace numerals for prescriptions and
   prices, since precision digits matter here.
   ===================================================================== */

:root {
  /* Light mode (default — counter is usually lit) */
  --bg: #F7F6F3;
  --bg-elevated: #FFFFFF;
  --bg-sunken: #EEECE6;
  --ink: #1B2027;
  --ink-soft: #5B6470;
  --ink-faint: #8B92A0;
  --border: #E2DFD6;
  --border-strong: #CFCBBE;

  --brass: #B8854A;
  --brass-dark: #8C631F;
  --brass-soft: #F0E3CE;

  --teal: #1F6F66;
  --teal-soft: #DCEEEA;
  --danger: #B3402F;
  --danger-soft: #F7E2DD;
  --amber-warn: #B8863E;
  --amber-warn-soft: #FBF0DC;

  --focus-ring: #1F6F66;

  --font-display: 'Fraunces', 'Georgia', serif;
  --font-body: 'Inter', -apple-system, 'Segoe UI', sans-serif;
  --font-mono: 'IBM Plex Mono', 'Courier New', monospace;

  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;

  --shadow-card: 0 1px 2px rgba(27,32,39,0.04), 0 4px 16px rgba(27,32,39,0.06);
  --shadow-pop: 0 8px 30px rgba(27,32,39,0.14);
}

[data-theme="dark"] {
  --bg: #11151A;
  --bg-elevated: #181D24;
  --bg-sunken: #0C0F13;
  --ink: #ECEAE4;
  --ink-soft: #A8AFB9;
  --ink-faint: #6E7682;
  --border: #262C34;
  --border-strong: #343C46;

  --brass: #D9A35F;
  --brass-dark: #B8854A;
  --brass-soft: #2A2318;

  --teal: #4FB3A3;
  --teal-soft: #16302C;
  --danger: #E0786A;
  --danger-soft: #3A1F1B;
  --amber-warn: #E0B463;
  --amber-warn-soft: #332918;

  --shadow-card: 0 1px 2px rgba(0,0,0,0.3), 0 4px 16px rgba(0,0,0,0.4);
  --shadow-pop: 0 8px 30px rgba(0,0,0,0.5);
}

* { box-sizing: border-box; }

html, body, #root {
  height: 100%;
  margin: 0;
}

body {
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-body);
  font-size: 14.5px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  transition: background 0.2s ease, color 0.2s ease;
}

::selection { background: var(--brass-soft); }

:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

h1, h2, h3 { font-family: var(--font-display); font-weight: 600; letter-spacing: -0.01em; margin: 0; }
p { margin: 0; }

.mono { font-family: var(--font-mono); }

button { font-family: inherit; cursor: pointer; }
input, select, textarea { font-family: inherit; }

a { color: inherit; text-decoration: none; }

/* Scrollbars */
::-webkit-scrollbar { width: 9px; height: 9px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--border-strong); border-radius: 6px; }
::-webkit-scrollbar-thumb:hover { background: var(--ink-faint); }

table th {
  text-align: left;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--ink-faint);
  text-transform: uppercase;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border);
  background: var(--bg-sunken);
}
table td {
  padding: 11px 16px;
  border-bottom: 1px solid var(--border);
  color: var(--ink);
}
table tr:last-child td { border-bottom: none; }
table tr:hover td { background: var(--bg-sunken); }

@media print {
  body * { visibility: hidden; }
  #print-area, #print-area * { visibility: visible; }
  #print-area { position: absolute; left: 0; top: 0; width: 100%; }
}
