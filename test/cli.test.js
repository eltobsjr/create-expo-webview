const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const v = require('../src/validate');
const { generate } = require('../src/generate');
const { run } = require('../src/cli');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'cew-'));
const read = (dir, file) => fs.readFileSync(path.join(dir, file), 'utf8');
const options = {
  name: 'Loja "Zé" d\'Ouro',
  url: "https://exemplo.com/a?q='x'",
  packageName: 'com.app.loja_ze',
  bgColor: '#ffffff',
  statusBar: 'auto',
};

test('package padrão é válido para Android', () => {
  for (const name of ['Minha Loja', '99 Táxis', 'new', 'Ação & Cia']) {
    assert.equal(v.validatePackageName(v.defaultPackageName(name)), true, name);
  }
  assert.notEqual(v.validatePackageName('com.app.minha-loja'), true);
});

test('URL, cor e nome inválidos são recusados', () => {
  for (const url of ['https://', 'httpfoo', 'http://exemplo.com', 'exemplo.com']) {
    assert.notEqual(v.validateUrl(url), true, url);
  }
  assert.notEqual(v.validateColor('#fff'), true);
  assert.notEqual(v.validateName('   '), true);
});

test('ícone padrão do template passa na validação', () => {
  assert.equal(v.validateIcon(path.join(__dirname, '..', 'template', 'assets', 'icon.png')), true);
});

test('gera projeto sem quebrar com aspas no nome e na URL', () => {
  const dir = path.join(tmp(), 'app');
  generate(options, dir);
  const app = JSON.parse(read(dir, 'app.json')).expo;
  assert.equal(app.name, options.name);
  assert.equal(app.android.package, 'com.app.loja_ze');
  assert.equal(app.ios.bundleIdentifier, 'com.app.loja-ze');
  const config = JSON.parse(read(dir, 'src/config.js').split('export default ')[1].replace(/;\s*$/, ''));
  assert.equal(config.url, new URL(options.url).href);
  assert.equal(config.statusBarStyle, 'dark');
  assert.ok(fs.existsSync(path.join(dir, '.gitignore')));
});

test('não escreve em pasta que já tem arquivos', () => {
  const dir = tmp();
  fs.writeFileSync(path.join(dir, 'x'), '');
  assert.throws(() => generate(options, dir), /não está vazia/);
});

test('--yes exige nome e URL', async () => {
  await assert.rejects(run(['--yes', '--name', 'A']), /--url/);
  await assert.rejects(run(['--url', 'http://a.com']), /https/);
});
