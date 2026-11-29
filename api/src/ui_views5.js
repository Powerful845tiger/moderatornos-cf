// Admin views, part 5.
export default `function accountView(me) {
  const npf = pwField(
    'New password',
    () => me.username,
    () => {
      pw.querySelector('.go').disabled = !npf.ok();
    },
  );
  const pw = el(
    'form',
    {
      onsubmit: async (e) => {
        e.preventDefault();
        if (!npf.ok()) return;
        try {
          await api('POST', '/me/password', { password: pw.cur.value, new_password: npf.input.value });
          pw.reset();
          npf.update();
          say('Password changed');
        } catch (x) {
          say(x.message, true);
        }
      },
    },
    el('h2', { class: 'h3' }, 'Change password'),
    field('Current password', el('input', { type: 'password', name: 'cur', autocomplete: 'current-password' })),
    npf.node,
    el('button', { class: 'go', disabled: true }, 'Change password'),
  );
  const box = el('div', {});
  const twofaBox = () => {
    if (me.totp_enabled) {
      const f = el(
        'form',
        {
          onsubmit: async (e) => {
            e.preventDefault();
            try {
              await api('POST', '/2fa/disable', { password: f.password.value, code: f.code.value });
              me.totp_enabled = false;
              box.replaceChildren(twofaBox());
              say('2FA disabled');
            } catch (x) {
              say(x.message, true);
            }
          },
        },
        el('h2', { class: 'h3' }, 'Two-factor authentication: on'),
        field('Password', el('input', { type: 'password', name: 'password' })),
        field('Current code', el('input', { type: 'text', name: 'code', autocomplete: 'one-time-code' })),
        el('button', {}, 'Disable 2FA'),
      );
      return f;
    }
    const f = el(
      'form',
      {
        onsubmit: async (e) => {
          e.preventDefault();
          try {
            const r = await api('POST', '/2fa/setup', { password: f.password.value });
            const g = el(
              'form',
              {
                onsubmit: async (e2) => {
                  e2.preventDefault();
                  try {
                    const k = await api('POST', '/2fa/enable', { code: g.code.value });
                    me.totp_enabled = true;
                    box.replaceChildren(
                      el(
                        'div',
                        { class: 'msg' },
                        el('h2', { class: 'h3' }, 'Recovery codes (shown once, store them safely)'),
                        el(
                          'p',
                          {},
                          'Each code works once. If you lose your password, the Forgot password link on the sign-in page accepts one of these codes to set a new password.',
                        ),
                        el('pre', {}, k.recovery_codes.join('\\n')),
                      ),
                      twofaBox(),
                    );
                  } catch (x) {
                    say(x.message, true);
                  }
                },
              },
              el('h2', { class: 'h3' }, 'Scan or enter the secret in your authenticator app'),
              qrSvg(r.qr),
              el(
                'p',
                {},
                'Cannot scan? Enter this secret: ',
                el('code', {}, r.secret),
                ' ',
                el(
                  'button',
                  {
                    type: 'button',
                    onclick: async (ev) => {
                      try {
                        await navigator.clipboard.writeText(r.secret);
                        ev.target.textContent = 'Copied';
                      } catch {
                        ev.target.textContent = 'Select and copy it';
                      }
                    },
                  },
                  'Copy secret',
                ),
              ),
              el('p', {}, el('a', { class: 'tall', href: r.otpauth }, 'Open in authenticator app on this device')),
              field(
                'Code from the app',
                el('input', { type: 'text', name: 'code', autocomplete: 'one-time-code', inputmode: 'numeric' }),
              ),
              el(
                'div',
                { class: 'actions' },
                el('button', {}, 'Turn on 2FA'),
                el('button', { type: 'button', onclick: () => box.replaceChildren(twofaBox()) }, 'Cancel setup'),
              ),
            );
            box.replaceChildren(g);
          } catch (x) {
            say(x.message, true);
          }
        },
      },
      el('h2', { class: 'h3' }, 'Two-factor authentication: off'),
      field('Password', el('input', { type: 'password', name: 'password' })),
      el('button', {}, 'Start setup'),
    );
    return f;
  };
  box.append(twofaBox());
  app.append(el('div', { class: 'cols2' }, el('p', {}, 'Signed in as ' + me.username + ' (' + me.role + ')'), pw, box));
}

function styleguide() {
  mode(false, 'Style guide');
  const row = (...k) => el('div', { class: 'row' }, ...k);
  const sec = (t, ...k) => [el('h2', {}, t), ...k];
  const box = el(
    'div',
    { class: 'sg' },
    ...sec(
      'Buttons',
      row(
        el('button', { type: 'button' }, 'Default'),
        el('button', { class: 'primary', type: 'button' }, 'Primary'),
        el('button', { class: 'danger', type: 'button' }, 'Danger'),
        el('button', { type: 'button', disabled: true }, 'Disabled'),
      ),
    ),
    ...sec(
      'Type',
      el('h1', {}, 'Heading 1'),
      el('h2', {}, 'Heading 2'),
      el('h3', {}, 'Heading 3'),
      el('p', {}, 'Body text, 1rem.'),
      el('p', { class: 'mut' }, 'Muted text and hints.'),
    ),
    ...sec(
      'Form',
      el(
        'form',
        { class: 'cols', onsubmit: (e) => e.preventDefault() },
        field('Text input', el('input', { type: 'text', value: 'Sample' })),
        field('Date', el('input', { type: 'date' })),
        field('Select', el('select', {}, el('option', {}, 'One'), el('option', {}, 'Two'))),
        field('Checkbox', el('input', { type: 'checkbox' })),
        field('Text area', el('textarea', {})),
        field('File upload', el('input', { type: 'file' })),
        el('div', { class: 'actions' }, el('button', {}, 'Save'), el('button', { type: 'button' }, 'Cancel')),
      ),
    ),
    ...sec('Messages', el('div', { class: 'msg' }, 'Notice'), el('div', { class: 'msg err' }, 'Error')),
  );
  app.replaceChildren(box);
}
const htmlEl = (h) => {
  const d = el('div', { class: 'markdown' });
  d.innerHTML = h;
  return d;
};`;
