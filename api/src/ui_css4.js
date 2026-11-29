// Admin page styles, part 4.
export default `.markdown h1,
.markdown h2,
.markdown h3 {
  font-weight: 700;
}
.markdown blockquote {
  border-left: 3px solid var(--ac);
  padding-left: 1rem;
  color: var(--mut);
}
.markdown table {
  display: block;
  overflow-x: auto;
  border-collapse: collapse;
}
.markdown th,
.markdown td {
  border: 1px solid var(--bd);
  padding: 0.4rem 0.7rem;
  text-align: left;
  text-transform: none;
  letter-spacing: 0;
  font-size: 0.95rem;
}
.markdown th {
  background: var(--hov);
}
.markdown img {
  max-width: 100%;
  height: auto;
  border-radius: 0.4rem;
}
.mnimg {
  display: block;
  margin: 1rem auto;
  max-width: 100%;
}
.mnimg.s-s {
  width: 33%;
}
.mnimg.s-m {
  width: 60%;
}
.mnimg.s-f {
  width: 100%;
}
.mnimg.a-l {
  float: left;
  margin: 0.3rem 1.2rem 0.6rem 0;
}
.mnimg.a-r {
  float: right;
  margin: 0.3rem 0 0.6rem 1.2rem;
}
.mnimg .cap {
  display: block;
  margin-top: 0.35rem;
  font-size: 0.85rem;
  color: var(--mut);
}
.markdown::after {
  content: "";
  display: block;
  clear: both;
}
@media (max-width: 640px) {
  .mnimg.s-s,
  .mnimg.s-m {
    width: 100%;
  }
  .mnimg.a-l,
  .mnimg.a-r {
    float: none;
    margin: 1rem auto;
  }
}
.video {
  position: relative;
  aspect-ratio: 16/9;
  max-width: 48rem;
  margin: 1rem 0;
}
.video iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
  border-radius: 0.5rem;
}
.mned-content img[src*="#s=s"] {
  width: 33%;
}
.mned-content img[src*="#s=m"],
.mned-content img[src*="s=m&"] {
  width: 60%;
}
.mned-content img[src*="s=s&"] {
  width: 33%;
}
.mned-content img[src*="a=l"] {
  float: left;
  margin: 0.3rem 1rem 0.5rem 0;
}
.mned-content img[src*="a=r"] {
  float: right;
  margin: 0.3rem 0 0.5rem 1rem;
}
.mned-content img:not([src*="a=l"]):not([src*="a=r"]) {
  display: block;
  margin-left: auto;
  margin-right: auto;
}
.mned-video {
  clear: both;
  padding: 1.2rem;
  text-align: center;
  border: 1px dashed var(--ac);
  border-radius: 0.4rem;
  background: var(--hov);
  color: var(--mut);
  margin: 0.8rem 0;
}
.mned-video.ProseMirror-selectednode {
  outline: 2px solid var(--ring);
}
.diff {
  margin-top: 1rem;
  border: 1px solid var(--bd);
  border-radius: 0.5rem;
  padding: 0.8rem 1rem;
  background: var(--card);
}
.diffhead {
  margin-bottom: 0.5rem;
}
.dfield {
  margin: 0.8rem 0;
}
.dname {
  font: 600 0.95rem var(--serif);
  margin-bottom: 0.3rem;
}
.dcols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
}
.dh {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--mut);
  margin-bottom: 0.2rem;
}
.dcol {
  font:
    0.82rem/1.5 ui-monospace,
    Menlo,
    Consolas,
    monospace;
  border: 1px solid var(--bd);
  border-radius: 0.3rem;
  overflow: auto;
}
.dl {
  padding: 0 0.5rem;
  white-space: pre-wrap;
  word-break: break-word;
  min-height: 1.5em;
}
.dl.del {
  background: oklch(0.58 0.22 27/0.18);
}
.dl.add {
  background: oklch(0.62 0.14 152/0.22);
}
.dl.pad {
  background: var(--hov);
}
@media (max-width: 700px) {
  .dcols {
    grid-template-columns: 1fr;
  }
}

/* Design kit: shared tokens and components for every admin page */
.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--sp1);
  margin-top: var(--sp3);
}
form .actions {
  border-top: 1px solid var(--bd);
  padding-top: var(--sp2);
}
form .actions.bar {
  padding-top: var(--sp2);
}
nav {
  gap: var(--sp1);
}
nav button {
  border-radius: var(--r1);
}
button.sm {
  min-height: 2.75rem;
}
input[type="checkbox"] {
  appearance: none;
  -webkit-appearance: none;
  flex: none;
  width: 1.4rem;
  height: 1.4rem;
  min-height: 0;
  margin: 0;
  border: 2px solid var(--inp);
  border-radius: 0.35rem;
  background: var(--bg);
  display: inline-grid;
  place-items: center;
  cursor: pointer;
  vertical-align: middle;
  padding: 0;
}
input[hidden] {
  display: none !important;
}
`;
