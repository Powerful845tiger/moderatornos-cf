// Admin page styles, part 3.
export default `.mned-content p {
  margin: 0.5em 0;
}
.mned-content ul,
.mned-content ol {
  padding-left: 1.5rem;
}
.mned-content blockquote {
  margin: 0.8em 0;
  padding: 0.1em 1rem;
  border-left: 3px solid var(--ac);
  color: var(--mut);
}
.mned-content code {
  background: var(--hov);
  padding: 0.1em 0.3em;
  border-radius: 0.25rem;
}
.mned-content pre {
  background: var(--hov);
  padding: 0.7rem 1rem;
  border-radius: 0.4rem;
  overflow: auto;
}
.mned-content pre code {
  background: none;
  padding: 0;
}
.mned-content img {
  max-width: 100%;
  height: auto;
  border-radius: 0.3rem;
}
.mned-content img.ProseMirror-selectednode {
  outline: 2px solid var(--ring);
}
.mned-content a {
  color: var(--ac);
  text-decoration: underline;
}
.mned-content hr {
  border: 0;
  border-top: 1px solid var(--bd);
  margin: 1.2em 0;
}
.mned-content table {
  display: table;
  table-layout: fixed;
  width: 100%;
  margin: 0.8rem 0;
  border: 1px solid var(--bd);
  border-collapse: collapse;
}
.mned-content td,
.mned-content th {
  border: 1px solid var(--bd);
  padding: 0.4rem 0.6rem;
  vertical-align: top;
  font-size: 0.95rem;
  text-transform: none;
  letter-spacing: 0;
  color: var(--fg);
}
.mned-content th {
  background: var(--hov);
  font-weight: 600;
}
.mned-content td p,
.mned-content th p {
  margin: 0;
}
.mned-content .selectedCell {
  background: var(--hov);
}
@media (max-width: 700px) {
  .mned-b {
    padding: 0 0.5rem;
  }
  .fwrap {
    display: flex;
    flex-wrap: wrap;
    margin: 0.4rem 0;
  }
}
.pwrow {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.3rem;
}
.pwrow input {
  flex: 1 1 auto;
  width: auto;
  min-width: 0;
  margin: 0;
}
body .pwrow button.pwtog {
  flex: none;
  width: auto;
  margin: 0;
  padding: 0 1rem;
  min-width: 4.5rem;
}
.meter {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 0.25rem;
  margin: 0.6rem 0 0.25rem;
}
.meter span {
  height: 0.4rem;
  border-radius: 0.2rem;
  background: var(--bd);
}
.meter[data-level="1"] span:nth-child(-n + 1),
.meter[data-level="2"] span:nth-child(-n + 2) {
  background: var(--bad);
}
.meter[data-level="3"] span:nth-child(-n + 3) {
  background: oklch(0.7 0.13 75);
}
.meter[data-level="4"] span:nth-child(-n + 4),
.meter[data-level="5"] span:nth-child(-n + 5) {
  background: var(--ac);
}
.mtxt {
  font-size: 0.85rem;
  color: var(--mut);
}
.rules {
  list-style: none;
  margin: 0.6rem 0 0;
  padding: 0;
  display: grid;
  gap: 0.25rem;
}
.rule {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  font-size: 0.9rem;
  color: var(--mut);
}
.rule i {
  flex: none;
  width: 1.05rem;
  height: 1.05rem;
  border: 1.5px solid var(--inp);
  border-radius: 50%;
  display: inline-grid;
  place-items: center;
  font-style: normal;
  font-size: 0.7rem;
  line-height: 1;
}
.rule[data-ok="1"] {
  color: var(--fg);
}
.rule[data-ok="1"] i {
  background: var(--ac);
  border-color: var(--ac);
  color: var(--acf);
}
.rule[data-ok="1"] i::before {
  content: "\\2713";
}
.rule[data-ok="0"] {
  color: var(--bad);
}
.rule[data-ok="0"] i {
  border-color: var(--bad);
}
.rule[data-ok="0"] i::before {
  content: "\\2715";
}
.rule[data-ok="2"] i::before {
  content: "?";
}
button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.seo {
  margin: 1rem 0;
  border-top: 1px solid var(--bd);
  padding-top: 0.8rem;
}
.seo summary {
  cursor: pointer;
  font: 600 1.05rem var(--serif);
}
.socrow {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}
.socimg {
  max-width: 14rem;
  max-height: 8rem;
  border-radius: 0.3rem;
  border: 1px solid var(--bd);
}
.cnt {
  text-align: right;
  font-size: 0.8rem;
}
.pv {
  margin: 1.5rem 0;
}
.pvbar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  align-items: center;
  margin-bottom: 0.6rem;
}
.pvbar button {
  margin-left: auto;
}
.pvcard {
  background: var(--card);
  border: 1px solid var(--bd);
  border-radius: 0.6rem;
  padding: clamp(1rem, 3vw, 2rem);
  max-width: 72rem;
}
.pvt {
  font: 700 clamp(1.7rem, 1.3rem + 1vw, 2.5rem)/1.15 var(--serif);
  margin: 0 0 0.5rem;
}
.pvmeta {
  color: var(--mut);
  font-size: 0.9rem;
  margin-bottom: 1.2rem;
}
.pvh {
  font: 700 0.8rem var(--sans);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--mut);
  margin: 1.4rem 0 0.4rem;
}
.pvseo {
  margin-top: 1.5rem;
  padding-top: 0.8rem;
  border-top: 1px dashed var(--bd);
}
.markdown {
  line-height: 1.65;
}
.markdown > * + * {
  margin-top: 0.75rem;
}
.markdown a {
  color: var(--ac);
  text-decoration: underline;
  text-underline-offset: 4px;
}
.markdown ul {
  list-style: disc;
  padding-left: 1.5rem;
}
.markdown ol {
  list-style: decimal;
  padding-left: 1.5rem;
}
.markdown code {
  background: var(--hov);
  padding: 0.1em 0.3em;
  border-radius: 0.25rem;
}
.markdown pre {
  background: var(--hov);
  padding: 0.8rem 1rem;
  border-radius: 0.5rem;
  overflow-x: auto;
}
.markdown pre code {
  background: none;
  padding: 0;
}
`;
