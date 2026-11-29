// Admin page styles, part 1.
export default `@font-face {
  font-family: "Inter Variable";
  font-weight: 100 900;
  font-display: swap;
  src: url(/fonts/inter.woff2) format("woff2");
}
@font-face {
  font-family: "Source Serif 4 Variable";
  font-weight: 200 900;
  font-display: swap;
  src: url(/fonts/serif.woff2) format("woff2");
}
:root {
  color-scheme: light dark;
  --hue: 152;
  --bg: oklch(0.975 0.006 85);
  --fg: oklch(0.2 0.012 85);
  --card: oklch(0.99 0.004 85);
  --mut: oklch(0.45 0.015 85);
  --bd: oklch(0.87 0.01 85);
  --inp: oklch(0.84 0.01 85);
  --ac: oklch(0.42 0.09 var(--hue));
  --acf: oklch(0.98 0.01 var(--hue));
  --hov: oklch(0.94 0.02 var(--hue));
  --ring: oklch(0.6 0.16 var(--hue));
  --bad: oklch(0.58 0.22 27);
  --r1: 0.5rem;
  --r2: 0.75rem;
  --h: 2.75rem;
  --sp1: 0.5rem;
  --sp2: 1rem;
  --sp3: 1.5rem;
  --sp4: 2.25rem;
  --sans: "Inter Variable", ui-sans-serif, system-ui, sans-serif;
  --serif: "Source Serif 4 Variable", Georgia, serif;
}
:root[data-theme="light"] {
  color-scheme: light;
}
:root[data-theme="dark"] {
  color-scheme: dark;
  --bg: oklch(0.17 0.008 85);
  --fg: oklch(0.96 0.004 265);
  --card: oklch(0.21 0.009 85);
  --mut: oklch(0.72 0.015 265);
  --bd: oklch(1 0 0/10%);
  --inp: oklch(1 0 0/15%);
  --ac: oklch(0.76 0.1 var(--hue));
  --acf: oklch(0.17 0.03 var(--hue));
  --hov: oklch(0.27 0.03 var(--hue));
  --ring: oklch(0.6 0.13 var(--hue));
  --bad: oklch(0.7 0.19 22);
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: oklch(0.17 0.008 85);
    --fg: oklch(0.96 0.004 265);
    --card: oklch(0.21 0.009 85);
    --mut: oklch(0.72 0.015 265);
    --bd: oklch(1 0 0/10%);
    --inp: oklch(1 0 0/15%);
    --ac: oklch(0.76 0.1 var(--hue));
    --acf: oklch(0.17 0.03 var(--hue));
    --hov: oklch(0.27 0.03 var(--hue));
    --ring: oklch(0.6 0.13 var(--hue));
    --bad: oklch(0.7 0.19 22);
  }
}
* {
  box-sizing: border-box;
}
html {
  font-size: max(clamp(1.1rem, 0.95rem + 0.45vw, 1.75rem), min(0.95vw, 0.27vw + 26.1px));
}
body {
  margin: 0;
  background: var(--bg);
  color: var(--fg);
  font: 1rem/1.55 var(--sans);
  -webkit-font-smoothing: antialiased;
}
header.top {
  border-bottom: 1px solid var(--bd);
  background: var(--card);
}
header.top div {
  max-width: 76rem;
  margin: 0 auto;
  padding: 0.9rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.7rem;
}
.mark {
  display: inline-grid;
  place-items: center;
  width: 2.3rem;
  height: 2.3rem;
  border-radius: 0.4rem;
  background: var(--ac);
  color: var(--acf);
  font: 600 1.35rem/1 var(--serif);
}
.brand {
  font: 600 1.3rem var(--serif);
  color: var(--fg);
  text-decoration: none;
}
.brand small {
  font: 500 0.8rem var(--sans);
  color: var(--mut);
  margin-left: 0.55rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
header.top a.site {
  margin-left: auto;
  color: var(--mut);
  font-size: 0.9rem;
}
a {
  color: var(--ac);
}
main {
  max-width: 76rem;
  margin: 0 auto;
  padding: 2rem 1.5rem 4rem;
}
h1 {
  font: 600 clamp(1.8rem, 1.3rem + 1vw, 2.7rem)/1.2 var(--serif);
  margin: 0 0 1.2rem;
}
h2,
h3 {
  font-family: var(--serif);
  font-weight: 600;
}
h2 {
  font-size: 1.5rem;
  margin: 0.2rem 0 0.6rem;
}
h3 {
  font-size: 1.15rem;
  margin: 1.2rem 0 0.4rem;
}
nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  margin-bottom: 1.2rem;
  padding-bottom: 0.6rem;
  border-bottom: 1px solid var(--bd);
}
button {
  font: 500 1rem/1.2 var(--sans);
  min-height: var(--h);
  min-width: var(--h);
  padding: 0 1.1rem;
  border: 1px solid var(--inp);
  border-radius: var(--r1);
  background: var(--card);
  color: var(--fg);
  cursor: pointer;
  margin: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
}
button:hover:not(:disabled) {
  background: var(--hov);
}
button:focus-visible,
input:focus-visible,
select:focus-visible,
textarea:focus-visible,
a:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}
nav button {
  border-color: transparent;
  background: none;
}
nav button:disabled {
  background: var(--hov);
  color: var(--ac);
  font-weight: 600;
  opacity: 1;
}
form button:not([type="button"]),
button.primary {
  background: var(--ac);
  color: var(--acf);
  border-color: var(--ac);
  font-weight: 600;
}
form button:not([type="button"]):hover:not(:disabled) {
  background: var(--ac);
  filter: brightness(1.08);
}
table {
  width: 100%;
  border-collapse: collapse;
  background: var(--card);
  border: 1px solid var(--bd);
  border-radius: var(--r2);
  overflow: hidden;
  display: table;
  margin: 0.8rem 0;
}
@media (max-width: 700px) {
  table {
    display: block;
    overflow-x: auto;
  }
}
td,
th {
  padding: 0.7rem 0.95rem;
  border-bottom: 1px solid var(--bd);
  text-align: left;
}
tr:last-child td {
  border-bottom: 0;
}
th {
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--mut);
  font-weight: 600;
}
tr:hover td {
  background: var(--hov);
}
label {
  display: block;
  margin: var(--sp2) 0 0.35rem;
  font-size: 0.875rem;
  color: var(--mut);
}
input[type="text"],
input[type="password"],
input[type="date"],
select,
textarea {
  width: 100%;
  min-height: var(--h);
  padding: 0 0.85rem;
  font: inherit;
  color: var(--fg);
  background: var(--bg);
  border: 1px solid var(--inp);
  border-radius: var(--r1);
}
textarea {
  min-height: 7rem;
  padding: 0.7rem 0.85rem;
}
select {
  padding-right: 0.5rem;
}
form {
  background: var(--card);
  border: 1px solid var(--bd);
  border-radius: var(--r2);
  padding: var(--sp3);
  max-width: none;
  margin: var(--sp2) 0;
}
.msg {
  padding: 0.75rem 1rem;
  margin: 0.5rem 0;
  border-radius: 0.4rem;
  background: var(--hov);
  border: 1px solid var(--bd);
}
.err {
  border-color: var(--bad);
  color: var(--bad);
  background: var(--card);
}
`;
