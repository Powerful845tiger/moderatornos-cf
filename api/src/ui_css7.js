// Admin page styles, part 7.
export default `@media (max-width: 640px) {
  nav {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
  }
  nav::-webkit-scrollbar {
    display: none;
  }
  nav button {
    flex: 0 0 auto;
  }
  .fbox {
    width: 100%;
  }
  .fwrap {
    display: flex;
  }
}
.fwrap {
  margin: 0.6rem 0 1rem;
}
[hidden] {
  display: none !important;
}
@media (max-width: 600px) {
  form .actions.bar {
    padding: 0.5rem 1.1rem;
  }
  .stlab {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
  .actions.bar button {
    padding: 0 0.8rem;
  }
}
@media (min-width: 2560px) {
  html {
    font-size: min(96px, calc(1.22vw - 4.5px));
  }
}
`;
