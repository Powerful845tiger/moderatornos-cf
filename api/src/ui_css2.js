// Admin page styles, part 2.
export default `pre,
code {
  font-family: ui-monospace, Menlo, Consolas, monospace;
  font-size: 0.85rem;
}
pre {
  white-space: pre-wrap;
}
body.auth main {
  max-width: 32rem;
  padding-top: clamp(2rem, 8vh, 6rem);
}
body.auth form {
  padding: 2rem;
}
p.alt {
  margin: 1rem 0 0;
  text-align: center;
  font-size: 0.9rem;
}
body.auth form button {
  width: 100%;
  margin: var(--sp3) 0 0;
}
body.auth form {
  max-width: none;
}
body.auth h1 {
  text-align: center;
}
@media (max-width: 480px) {
  main {
    padding: 1rem 0.85rem 2rem;
  }
  form,
  body.auth form {
    padding: 1.1rem;
  }
  th,
  td {
    padding: 0.5rem 0.55rem;
  }
  header.top div {
    padding: 0.7rem 0.85rem;
  }
}
.fwrap {
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  margin: 0.1rem 0.6rem;
  vertical-align: middle;
}
.fbox {
  width: min(24rem, 70vw);
  padding: 0.6rem 0.8rem;
  font: inherit;
  color: var(--fg);
  background: var(--bg);
  border: 1px solid var(--inp);
  border-radius: 0.4rem;
}
.fnote {
  color: var(--mut);
  font-size: 0.85rem;
}
tr[hidden] {
  display: none;
}
form.wide {
  max-width: none;
}
.grid2 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
  gap: 0 1.2rem;
}
.edwrap {
  margin: 1.2rem 0;
}
.edlabel {
  font-size: 0.9rem;
  color: var(--mut);
  margin-bottom: 0.35rem;
}
.edlabel small {
  margin-left: 0.6rem;
  font-size: 0.8rem;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.3rem;
  margin-top: 1.2rem;
}
.savestat {
  color: var(--mut);
  font-size: 0.85rem;
  margin-left: 0.6rem;
}
label.inl {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--fg);
}
.draftbar {
  margin: 0.4rem 0;
}
.draftbar:not(:empty) {
  padding: 0.7rem 1rem;
  border: 1px solid var(--ac);
  border-radius: 0.4rem;
  background: var(--hov);
}
button.danger {
  color: var(--bad);
}
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  align-items: center;
  padding: 0.4rem;
  border: 1px solid var(--inp);
  border-radius: 0.4rem;
  background: var(--bg);
}
.tags input {
  flex: 1;
  min-width: 10rem;
  border: 0;
  background: none;
  padding: 0.3rem;
}
.chips {
  display: contents;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  padding: 0.15rem 0.2rem 0.15rem 0.6rem;
  border: 1px solid var(--bd);
  border-radius: 2rem;
  background: var(--hov);
  font-size: 0.9rem;
}
.chip button {
  min-height: 2rem;
  min-width: 2rem;
  padding: 0;
  margin: 0;
  border: 0;
  background: none;
  font-size: 1.1rem;
  line-height: 1;
}
.revwrap {
  margin-top: 1.4rem;
  border-top: 1px solid var(--bd);
  padding-top: 0.8rem;
}
.revwrap summary {
  cursor: pointer;
  font: 600 1.05rem var(--serif);
}
.rev {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 0.4rem 0;
  border-bottom: 1px solid var(--bd);
  font-size: 0.92rem;
}
.mut {
  color: var(--mut);
}
.mned {
  border: 1px solid var(--inp);
  border-radius: 0.4rem;
  background: var(--bg);
  position: relative;
}
.mned-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.15rem;
  align-items: center;
  padding: 0.35rem;
  border-bottom: 1px solid var(--bd);
  background: var(--card);
  border-radius: 0.4rem 0.4rem 0 0;
  position: sticky;
  top: 0;
  z-index: 2;
}
.mned-b {
  margin: 0;
  padding: 0 0.4rem;
  font-size: 0.9rem;
  border-color: transparent;
  background: none;
}
.mned-b.wide {
  padding: 0 0.55rem;
}
.mned-b[data-active="1"] {
  background: var(--hov);
  color: var(--ac);
  border-color: var(--ac);
}
.mned-sep {
  width: 1px;
  align-self: stretch;
  margin: 0.2rem 0.3rem;
  background: var(--bd);
}
.mned-right {
  margin-left: auto;
}
.mned-tbl {
  display: contents;
}
.mned-tbl[hidden] {
  display: none;
}
.mned-content {
  min-height: 8rem;
  max-height: 34rem;
  overflow: auto;
  padding: 0.8rem 1rem;
  outline: none;
  line-height: 1.65;
}
.mned-content:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: -2px;
  border-radius: 0 0 0.4rem 0.4rem;
}
.mned-src {
  width: 100%;
  min-height: 14rem;
  border: 0;
  border-radius: 0 0 0.4rem 0.4rem;
  font:
    0.85rem/1.5 ui-monospace,
    Menlo,
    Consolas,
    monospace;
}
.mned-note {
  position: absolute;
  right: 0.8rem;
  bottom: 0.6rem;
  padding: 0.3rem 0.7rem;
  border: 1px solid var(--bd);
  border-radius: 0.4rem;
  background: var(--card);
  font-size: 0.85rem;
}
.mned-content p.is-editor-empty:first-child::before {
  content: attr(data-placeholder);
  color: var(--mut);
  float: left;
  height: 0;
  pointer-events: none;
}
.mned-content h1,
.mned-content h2,
.mned-content h3 {
  font-family: var(--serif);
  line-height: 1.25;
  margin: 1.1em 0 0.4em;
}
.mned-content h2 {
  font-size: 1.4rem;
}
.mned-content h3 {
  font-size: 1.15rem;
}
`;
