import ui_css from './ui_css.js';
import ui_css2 from './ui_css2.js';
import ui_css3 from './ui_css3.js';
import ui_css4 from './ui_css4.js';
import ui_css5 from './ui_css5.js';
import ui_css6 from './ui_css6.js';
import ui_css7 from './ui_css7.js';

const HEAD = `<!doctype html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<meta name="ts-sitekey" content="">
<link rel="preconnect" href="https://challenges.cloudflare.com">
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" async defer>
</script>
<meta name="description" content="Moderatornos admin sign-in and content management.">
<meta name="theme-color" content="#110f0b">
<meta property="og:site_name" content="Moderatornos">
<meta property="og:type" content="website">
<meta property="og:title" content="Admin | Moderatornos">
<meta property="og:description" content="Moderatornos admin sign-in and content management.">
<meta property="og:image" content="{{SITE_URL}}/og-admin.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Moderatornos admin">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{{SITE_URL}}/og-admin.png">
<title>Admin | Moderatornos</title>
`;
const BODY = `<script src="/admin/theme.js"></script></head>
<body><a class="skip" href="#ttl">Skip to content</a>
<header class="top"><div><span class="mark" aria-hidden="true">M</span><a class="brand" href="/">Moderatornos<small>Admin</small></a><a class="site" href="/">View site</a><button type="button" id="theme" class="theme" aria-label="Switch to dark mode"></button></div></header>
<main id="main"><h1 id="ttl" tabindex="-1">Admin</h1><div id="app"></div></main>
<script src="/admin/editor.js"></script>
<script src="/admin/app.js"></script>
</body></html>`;
export default HEAD + '<style>' + ui_css + ui_css2 + ui_css3 + ui_css4 + ui_css5 + ui_css6 + ui_css7 + '</style>' + BODY;
