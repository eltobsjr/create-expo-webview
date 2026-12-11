const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const { parseArgs } = require('node:util');
const prompts = require('prompts');
const { version } = require('../package.json');
const v = require('./validate');
const { generate } = require('./generate');

const HELP = `
create-expo-webview ${version}
Transforma um site em um app Android/iOS com Expo.

Uso:
  npx create-expo-webview [pasta] [opções]

Sem opções, o CLI pergunta o que falta.

Opções:
  --name <texto>        Nome do app
  --url <https://...>   Site que o app vai abrir
  --package <id>        Package name (padrão: com.app.<nome>)
  --color <#RRGGBB>     Cor de fundo e do splash (padrão: #000000)
  --status-bar <estilo> auto, light (texto claro) ou dark (texto escuro)
  --icon <arquivo.png>  Ícone quadrado, mínimo 1024x1024
  --no-install          Não roda npm install
  --no-git              Não cria repositório Git
  -y, --yes             Usa os padrões, sem perguntar (exige --name e --url)
  -h, --help            Mostra esta ajuda
  -v, --version         Mostra a versão
`;

const OPTIONS = {
  name: { type: 'string' },
  url: { type: 'string' },
  package: { type: 'string' },
  color: { type: 'string' },
  'status-bar': { type: 'string' },
  icon: { type: 'string' },
  'no-install': { type: 'boolean' },
  'no-git': { type: 'boolean' },
  yes: { type: 'boolean', short: 'y' },
  help: { type: 'boolean', short: 'h' },
  version: { type: 'boolean', short: 'v' },
};

class Cancelled extends Error {}

async function collect(flags) {
  const answers = {
    name: flags.name,
    url: flags.url,
    packageName: flags.package,
    bgColor: flags.color,
    statusBar: flags['status-bar'],
    icon: flags.icon,
  };

  // Valores recebidos por flag são validados antes de qualquer pergunta.
  const checks = [
    ['--name', answers.name, v.validateName],
    ['--url', answers.url, v.validateUrl],
    ['--package', answers.packageName, v.validatePackageName],
    ['--color', answers.bgColor, v.validateColor],
    ['--status-bar', answers.statusBar, (s) => v.STATUS_BAR_STYLES.includes(s) || 'Use auto, light ou dark'],
    ['--icon', answers.icon, v.validateIcon],
  ];
  for (const [flag, value, validate] of checks) {
    if (value === undefined) continue;
    const result = validate(value);
    if (result !== true) throw new Error(`${flag}: ${result}`);
  }

  if (flags.yes) {
    if (!answers.name || !answers.url) throw new Error('Com --yes, informe --name e --url.');
    answers.packageName ??= v.defaultPackageName(answers.name);
    answers.bgColor ??= '#000000';
    answers.statusBar ??= 'auto';
    return answers;
  }

  const questions = [
    { name: 'name', type: 'text', message: 'Nome do app:', validate: v.validateName },
    { name: 'url', type: 'text', message: 'URL do site:', initial: 'https://', validate: v.validateUrl },
    {
      name: 'packageName',
      type: 'text',
      message: 'Package name (Android):',
      initial: (_, all) => v.defaultPackageName(all.name ?? answers.name),
      validate: v.validatePackageName,
    },
    { name: 'bgColor', type: 'text', message: 'Cor de fundo (hex):', initial: '#000000', validate: v.validateColor },
    {
      name: 'statusBar',
      type: 'select',
      message: 'Texto da barra de status:',
      choices: [
        { title: 'Automático (contrasta com a cor de fundo)', value: 'auto' },
        { title: 'Claro (para fundo escuro)', value: 'light' },
        { title: 'Escuro (para fundo claro)', value: 'dark' },
      ],
    },
    { name: 'icon', type: 'text', message: 'Ícone PNG 1024x1024 (Enter usa o padrão):', validate: v.validateIcon },
  ].filter((question) => answers[question.name] === undefined);

  if (questions.length && !process.stdin.isTTY) {
    throw new Error('Terminal não interativo: use --yes com --name e --url.');
  }

  const typed = await prompts(questions, {
    onCancel: () => {
      throw new Cancelled();
    },
  });
  return { ...answers, ...typed };
}

function initGit(cwd) {
  try {
    for (const args of [['init', '-q'], ['add', '.'], ['commit', '-qm', 'Initial commit']]) {
      execFileSync('git', args, { cwd, stdio: 'pipe' });
    }
    console.log('✔ Repositório Git criado');
  } catch {
    console.log('! Não foi possível criar o commit inicial (verifique o git e o seu user.name/email)');
  }
}

async function run(argv) {
  const { values: flags, positionals } = parseArgs({ args: argv, options: OPTIONS, allowPositionals: true });
  if (flags.help) return console.log(HELP), 0;
  if (flags.version) return console.log(version), 0;
  if (positionals.length > 1) throw new Error('Informe no máximo uma pasta.');

  let answers;
  try {
    answers = await collect(flags);
  } catch (error) {
    if (!(error instanceof Cancelled)) throw error;
    console.log('\nCancelado.');
    return 1;
  }

  answers.name = answers.name.trim();
  const targetDir = path.resolve(positionals[0] ?? v.slugify(answers.name));
  generate(answers, targetDir);
  console.log(`✔ Projeto criado em ${targetDir}`);

  let installed = false;
  if (!flags['no-install']) {
    console.log('… Instalando dependências');
    const npm = spawnSync('npm', ['install'], { cwd: targetDir, stdio: 'inherit', shell: process.platform === 'win32' });
    installed = npm.status === 0;
    if (!installed) console.log('! npm install falhou; rode de novo dentro da pasta');
  }

  if (!flags['no-git']) initGit(targetDir);

  console.log(`
Próximos passos:
  cd ${path.relative(process.cwd(), targetDir) || '.'}${installed ? '' : '\n  npm install'}
  npx expo start

Gerar APK:
  npx eas-cli build -p android --profile preview
`);
  return 0;
}

module.exports = { run };
