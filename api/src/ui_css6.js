// Admin page styles, part 6.
export default `.dlg {
  border: 1px solid var(--bd);
  border-radius: var(--r2);
  padding: 1.5rem;
  max-width: min(30rem, 92vw);
  background: var(--card);
  color: inherit;
}
.dlg::backdrop {
  background: rgba(0, 0, 0, 0.45);
}
.dlg .actions {
  display: flex;
  gap: 1rem;
  margin-top: 1.2rem;
  flex-wrap: wrap;
}
.linkbox {
  border: 1px solid var(--bd);
  border-radius: var(--r2);
  padding: 1rem;
  margin: 1rem 0;
  background: var(--card);
}
.linkbox .row {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}
.linkbox input {
  flex: 1 1 18rem;
  min-width: 0;
}
.ferr {
  color: var(--err, #b3261e);
  margin: 0.3rem 0 0;
  font-size: 0.9rem;
}
input[aria-invalid="true"] {
  border-color: var(--err, #b3261e);
}
td.cut {
  overflow-wrap: anywhere;
  min-width: 9rem;
  max-width: 26rem;
}
h1:focus {
  outline: none;
}
.badge {
  white-space: nowrap;
}
th {
  white-space: nowrap;
}
nav button[aria-current="page"] {
  font-weight: 700;
  background: #e3efe7;
  color: #15301f;
}
:root[data-theme="dark"] nav button[aria-current="page"] {
  background: #2a4a38;
  color: #f0f2f4;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) nav button[aria-current="page"] {
    background: #2a4a38;
    color: #f0f2f4;
  }
}
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
.skip {
  position: absolute;
  left: 0.5rem;
  top: -4rem;
  background: var(--ac);
  color: var(--acf);
  padding: 0.7rem 1rem;
  z-index: 100;
  border-radius: 0.3rem;
}
.skip:focus {
  top: 0.5rem;
}
html {
  scroll-padding-bottom: 7rem;
  scroll-padding-top: 1rem;
}
.brand,
header.top a.site {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}
.h3 {
  font: 600 1.15rem/1.3 var(--serif);
  margin: 1.2rem 0 0.4rem;
}
label:has(> input[type="checkbox"]) {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 44px;
}
input[type="checkbox"] {
  width: 1.35rem;
  height: 1.35rem;
  flex: none;
}
td.cut,
td.wrap {
  overflow-wrap: anywhere;
}
td.wrap {
  min-width: 8rem;
  max-width: 30rem;
  white-space: normal;
}
.audit td:last-child {
  white-space: normal;
}
.qr {
  display: block;
  width: 12rem;
  height: 12rem;
  background: #fff;
  padding: 0.5rem;
  border: 1px solid var(--bd);
  margin: 0.5rem 0;
}
@media (max-width: 600px) {
  form .actions.bar {
    padding: 0.5rem 0;
    gap: 0.4rem;
  }
  form .actions.bar button {
    min-height: 44px;
    padding: 0 0.8rem;
  }
}
.actions.sec {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}
.pubstate {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}
@media (max-width: 600px) {
  .actions.bar {
    gap: 0.4rem;
  }
  .pubstate {
    font-size: 0.85rem;
  }
}
input,
select,
textarea {
  min-height: 44px;
}
input[type="checkbox"] {
  min-height: 0;
}
input[type="file"] {
  min-height: 0;
  padding: 0.5rem 0;
}
th,
td {
  position: relative;
}
summary {
  min-height: 44px;
  display: flex;
  align-items: center;
  cursor: pointer;
}
.chip button {
  min-width: 44px;
  min-height: 44px;
}
.chip {
  align-items: center;
}
a.tall {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
}
::placeholder {
  color: oklch(0.42 0.015 85);
  opacity: 1;
}
:root[data-theme="dark"] ::placeholder {
  color: oklch(0.8 0.015 265);
  opacity: 1;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) ::placeholder {
    color: oklch(0.8 0.015 265);
    opacity: 1;
  }
}
.tw {
  overflow-x: auto;
  max-width: 100%;
}
.tw:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}
@media (max-width: 700px) {
  table {
    display: table;
  }
}
form > .h3:first-child,
form > h2:first-child,
form > h3:first-child {
  margin-top: 0;
}
header.top div {
  flex-wrap: nowrap;
}
header.top .brand {
  min-width: 0;
}
@media (max-width: 480px) {
  header.top .brand small {
    display: none;
  }
  header.top div {
    gap: 0.4rem;
  }
}
header.top a.site {
  white-space: nowrap;
  min-width: 2.75rem;
}
button.theme {
  display: grid;
  place-items: center;
  flex: none;
  width: max(2rem, 44px);
  height: max(2rem, 44px);
  min-height: 44px;
  min-width: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--mut);
  border-radius: var(--r1);
  cursor: pointer;
}
button.theme:hover {
  color: var(--fg);
  background: transparent;
}
button.theme svg {
  width: 1rem;
  height: 1rem;
}
`;
