// Solutions, part 4.
export default `else
  api('GET', '/me')
    .then((m) => {
      if (m.anonymous) return login();
      ME = m;
      if (location.hash === '#styleguide') styleguide();
      else {
        const t = location.hash.slice(1);
        show(TABS().includes(t) ? t : 'people');
      }
    })
    .catch(() => login());
`;
