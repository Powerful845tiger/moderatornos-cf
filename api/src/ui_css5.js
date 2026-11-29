// Admin page styles, part 5.
export default `@media (max-width: 640px) {
  table[role="table"] {
    display: block;
    overflow: visible;
    border: 0;
    background: none;
  }
  table[role="table"] tr {
    display: block;
    margin: 0 0 0.7rem;
    background: var(--card);
    border: 1px solid var(--bd);
    border-radius: var(--r2);
    padding: 0.3rem 0.9rem;
  }
  table[role="table"] tr:first-child:has(th) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    padding: 0;
    border: 0;
    margin: 0;
  }
  table[role="table"] td {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    width: auto !important;
    max-width: none !important;
    min-width: 0 !important;
    border: 0;
    padding: 0.4rem 0;
    text-align: right;
    overflow-wrap: anywhere;
  }
  table[role="table"] td::before {
    content: attr(data-label);
    flex: 0 0 auto;
    color: var(--mut);
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    text-align: left;
    max-width: 45%;
  }
  table[role="table"] td:not([data-label])::before {
    content: none;
  }
  table[role="table"] td:not([data-label]) {
    justify-content: flex-start;
    flex-wrap: wrap;
    padding-top: 0.6rem;
    text-align: left;
  }
  table[role="table"] td[data-empty] {
    display: none;
  }
  table[role="table"] td button {
    white-space: nowrap;
    flex: 0 0 auto;
    margin: 0;
  }
  table[role="table"] td:not([data-label]) {
    gap: 0.5rem;
    align-items: center;
  }
  table[role="table"] {
    margin-top: 0.4rem;
  }
  .tw {
    overflow: visible;
  }
}
label > input[type="checkbox"] {
  order: -1;
}
input[type="checkbox"]:checked {
  background: var(--ac);
  border-color: var(--ac);
}
input[type="checkbox"]:checked::after {
  content: "";
  width: 0.3rem;
  height: 0.65rem;
  border: solid var(--acf);
  border-width: 0 0.17rem 0.17rem 0;
  transform: rotate(45deg) translate(-0.05rem, -0.05rem);
}
label:has(> input[type="checkbox"]) {
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  gap: 0.7rem;
  min-height: var(--h);
  margin: 0.25rem 0;
  font-size: 1rem;
  color: var(--fg);
  cursor: pointer;
}
input[type="file"] {
  display: block;
  width: 100%;
  padding: var(--sp2);
  border: 2px dashed var(--inp);
  border-radius: var(--r2);
  background: var(--bg);
  color: var(--mut);
  font: inherit;
  cursor: pointer;
  min-height: 5rem;
}
input[type="file"]:hover {
  border-color: var(--ac);
  background: var(--hov);
}
input[type="file"]::file-selector-button {
  font: 500 1rem var(--sans);
  min-height: var(--h);
  padding: 0 1.1rem;
  margin-right: var(--sp2);
  border: 1px solid var(--ac);
  border-radius: var(--r1);
  background: var(--ac);
  color: var(--acf);
  cursor: pointer;
}
form img[hidden] {
  display: none !important;
}
form img[width="96"] {
  display: block;
  width: 6rem;
  height: 6rem;
  object-fit: cover;
  border-radius: var(--r2);
  border: 1px solid var(--bd);
  margin: var(--sp1) 0 var(--sp2);
}
form.cols {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
  column-gap: var(--sp3);
}
form.cols > h2,
form.cols > h3,
form.cols > .actions,
form.cols > .full,
form.cols > div:has(textarea),
form.cols > div:has(input[type="file"]),
form.cols > button {
  grid-column: 1/-1;
}
.cols2 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 26rem), 1fr));
  gap: var(--sp3);
  align-items: start;
}
.cols2 > form,
.cols2 > div > form {
  margin: 0;
}
.cols2 > p {
  grid-column: 1/-1;
  margin: 0;
}
.msg {
  border-radius: var(--r1);
}
.badge {
  display: inline-flex;
  align-items: center;
  min-height: 1.7rem;
  padding: 0 0.7rem;
  border: 1px solid var(--inp);
  border-radius: 2rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--mut);
  background: var(--bg);
}
.badge[data-on="1"] {
  background: var(--ac);
  border-color: var(--ac);
  color: var(--acf);
}
.pubstate {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-right: var(--sp1);
  font-size: 0.9rem;
  color: var(--mut);
}
.actions.bar {
  position: sticky;
  bottom: 0;
  z-index: 5;
  background: var(--card);
  margin: var(--sp3) calc(var(--sp3) * -1) calc(var(--sp3) * -1);
  padding: var(--sp2) var(--sp3);
  border-top: 1px solid var(--bd);
  border-radius: 0 0 var(--r2) var(--r2);
}
.actions.bar .danger {
  margin-left: auto;
}
@media (max-width: 480px) {
  .actions.bar {
    margin: var(--sp3) -1.1rem -1.1rem;
    padding: var(--sp2) 1.1rem;
  }
}
form > button {
  margin-top: var(--sp2);
}
h3 {
  margin: var(--sp3) 0 var(--sp1);
}
table button {
  min-height: 2.75rem;
}
td button + button {
  margin-left: var(--sp1);
}
td:last-child {
  white-space: nowrap;
}
@media (max-width: 700px) {
  td:last-child {
    white-space: normal;
    min-width: 9rem;
  }
  td button + button {
    margin: var(--sp1) 0 0;
  }
}
.sg h2 {
  margin-top: var(--sp4);
}
.sg .row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp1);
  align-items: center;
  margin: var(--sp1) 0;
}
.sg code {
  color: var(--mut);
}
.sg table td:first-child {
  width: 12rem;
}
@media print {
  header.top,
  nav {
    display: none;
  }
  body {
    background: #fff;
    color: #000;
  }
}
.toast {
  position: fixed;
  left: 50%;
  transform: translateX(-50%);
  bottom: 5.5rem;
  z-index: 50;
  max-width: min(40rem, 92vw);
  margin: 0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.18);
  display: flex;
  gap: 1rem;
  align-items: center;
  justify-content: space-between;
}
.toast .x {
  min-height: 2.75rem;
}
`;
