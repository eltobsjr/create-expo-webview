import { Linking } from 'react-native';

const WEB_SCHEMES = /^(https?|about|data|blob):/i;

const open = (url) => Linking.openURL(url);

// Links "intent://" do Android: tenta o app e, se não houver, a URL alternativa.
function openIntent(url) {
  const scheme = /;scheme=([^;]+)/.exec(url)?.[1];
  const fallback = /;S\.browser_fallback_url=([^;]+)/.exec(url)?.[1];
  const target = scheme ? url.replace(/^intent:/, `${scheme}:`).split('#Intent')[0] : url;
  return open(target).catch(() => (fallback ? open(decodeURIComponent(fallback)) : null));
}

/** Páginas web ficam no app; tel:, mailto:, whatsapp: etc. abrem o app do sistema. */
export function handleNavigation({ url }) {
  if (WEB_SCHEMES.test(url)) return true;
  const opening = url.startsWith('intent:') ? openIntent(url) : open(url);
  opening.catch(() => {});
  return false;
}
