export function applyBrowserBranding() {
  const iconHref = `${import.meta.env.BASE_URL}latte-favicon.png?v=${Date.now()}`;
  document.title = 'Latte';

  document
    .querySelectorAll<HTMLLinkElement>(
      "link[rel='icon'], link[rel='shortcut icon'], link[rel='apple-touch-icon'], link[rel='mask-icon']"
    )
    .forEach((link) => link.remove());

  const favicon = document.createElement('link');
  favicon.id = 'latte-runtime-favicon';
  favicon.rel = 'icon';
  favicon.type = 'image/png';
  favicon.href = iconHref;
  document.head.appendChild(favicon);

  const shortcutIcon = document.createElement('link');
  shortcutIcon.rel = 'shortcut icon';
  shortcutIcon.type = 'image/png';
  shortcutIcon.href = iconHref;
  document.head.appendChild(shortcutIcon);

  const appleIcon = document.createElement('link');
  appleIcon.rel = 'apple-touch-icon';
  appleIcon.href = iconHref;
  document.head.appendChild(appleIcon);
}