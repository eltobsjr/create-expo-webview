const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const STATUS_BAR_STYLES = ['auto', 'light', 'dark'];

// Palavras reservadas do Java: não podem ser um segmento do package name.
const JAVA_RESERVED = new Set(
  ('abstract assert boolean break byte case catch char class const continue default do double else enum ' +
    'extends final finally float for goto if implements import instanceof int interface long native new ' +
    'package private protected public return short static strictfp super switch synchronized this throw ' +
    'throws transient try void volatile while true false null').split(' ')
);

function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function defaultPackageName(appName) {
  let segment = slugify(appName).replace(/-/g, '');
  if (!/^[a-z]/.test(segment) || JAVA_RESERVED.has(segment)) segment = `app${segment}`;
  return `com.app.${segment}`;
}

// Cada validador devolve true ou a mensagem de erro (formato usado pelo prompts).
function validateName(name) {
  return slugify(name ?? '') ? true : 'Informe um nome com pelo menos uma letra ou número';
}

function validatePackageName(value) {
  const segments = String(value).split('.');
  const valid =
    segments.length >= 2 &&
    segments.every((s) => /^[a-zA-Z][a-zA-Z0-9_]*$/.test(s) && !JAVA_RESERVED.has(s));
  return valid ? true : 'Use o formato com.empresa.app (letras, números e _; sem hífen)';
}

function validateUrl(value) {
  let url;
  try {
    url = new URL(String(value).trim());
  } catch {
    return 'URL inválida (exemplo: https://meusite.com)';
  }
  if (url.protocol !== 'https:') return 'Use https:// (Android e iOS bloqueiam http no app instalado)';
  return url.hostname.includes('.') ? true : 'URL sem domínio válido';
}

function validateColor(value) {
  return /^#[0-9a-fA-F]{6}$/.test(value) ? true : 'Use o formato #RRGGBB';
}

/** Texto da barra de status que contrasta com a cor de fundo. */
function statusBarFor(style, bgColor) {
  if (style !== 'auto') return style;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(bgColor.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? 'dark' : 'light';
}

/** Aceita caminho com ~, aspas (arrastar e soltar) ou relativo. */
function resolveIconPath(value) {
  const clean = String(value).trim().replace(/^(['"])(.*)\1$/, '$2');
  return path.resolve(clean.replace(/^~(?=$|\/|\\)/, os.homedir()));
}

function validateIcon(value) {
  if (!String(value ?? '').trim()) return true;
  const file = resolveIconPath(value);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return `Arquivo não encontrado: ${file}`;
  const header = Buffer.alloc(24);
  const fd = fs.openSync(file, 'r');
  try {
    fs.readSync(fd, header, 0, 24, 0);
  } finally {
    fs.closeSync(fd);
  }
  if (header.toString('latin1', 1, 4) !== 'PNG') return 'O ícone precisa ser um PNG';
  const width = header.readUInt32BE(16);
  const height = header.readUInt32BE(20);
  if (width !== height) return `O ícone precisa ser quadrado (recebido ${width}x${height})`;
  return width >= 1024 ? true : `O ícone precisa ter ao menos 1024x1024 (recebido ${width}x${height})`;
}

module.exports = {
  STATUS_BAR_STYLES,
  slugify,
  defaultPackageName,
  validateName,
  validatePackageName,
  validateUrl,
  validateColor,
  validateIcon,
  resolveIconPath,
  statusBarFor,
};
