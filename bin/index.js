#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const prompts = require('prompts');

const TEMPLATES_DIR = path.join(__dirname, '..', 'templates');

const COLORS = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  cyan: '\x1b[36m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
};

function log(msg, color = 'reset') {
  console.log(`${COLORS[color]}${msg}${COLORS.reset}`);
}

function replaceTemplate(content, vars) {
  return content
    .replace(/\{\{APP_NAME\}\}/g, vars.appName)
    .replace(/\{\{SLUG\}\}/g, vars.slug)
    .replace(/\{\{URL\}\}/g, vars.url)
    .replace(/\{\{PACKAGE_NAME\}\}/g, vars.packageName)
    .replace(/\{\{BG_COLOR\}\}/g, vars.bgColor)
    .replace(/\{\{DISPLAY_NAME\}\}/g, vars.displayName)
    .replace(/\{\{STATUS_BAR\}\}/g, vars.statusBar);
}

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function copyIcon(srcPath, destDir, filename) {
  const destPath = path.join(destDir, filename);
  fs.copyFileSync(srcPath, destPath);
}

async function main() {
  log('\n🌐 create-expo-webview', 'cyan');
  log('Transforme qualquer site em um app mobile\n', 'bright');

  const response = await prompts([
    {
      type: 'text',
      name: 'appName',
      message: 'Nome do app:',
      validate: (v) => (v.trim() ? true : 'Nome é obrigatório'),
    },
    {
      type: 'text',
      name: 'url',
      message: 'URL do site (com https://):',
      initial: 'https://',
      validate: (v) => {
        if (!v.startsWith('http')) return 'URL deve começar com http:// ou https://';
        return true;
      },
    },
    {
      type: 'text',
      name: 'packageName',
      message: 'Package name (Android):',
      initial: (prev, values) => `com.app.${slugify(values.appName)}`,
    },
    {
      type: 'text',
      name: 'bgColor',
      message: 'Cor de fundo (hex):',
      initial: '#000000',
      validate: (v) => (/^#[0-9a-fA-F]{6}$/.test(v) ? true : 'Use formato #RRGGBB'),
    },
    {
      type: 'select',
      name: 'statusBar',
      message: 'Estilo da barra de status:',
      choices: [
        { title: 'Clara (texto escuro)', value: 'light' },
        { title: 'Escura (texto claro)', value: 'dark' },
        { title: 'Automático', value: 'auto' },
      ],
      initial: 2,
    },
    {
      type: 'text',
      name: 'iconPath',
      message: 'Caminho do ícone (1024x1024 PNG) ou Enter para usar o padrão:',
      initial: '',
    },
    {
      type: 'confirm',
      name: 'initGit',
      message: 'Inicializar repositório Git?',
      initial: true,
    },
  ]);

  if (!response.url) {
    log('\n❌ Cancelado.', 'red');
    process.exit(1);
  }

  const vars = {
    appName: response.appName.trim(),
    slug: slugify(response.appName),
    url: response.url.trim(),
    packageName: response.packageName.trim(),
    bgColor: response.bgColor.trim(),
    displayName: response.appName.trim(),
    statusBar: response.statusBar,
  };

  const projectDir = path.join(process.cwd(), vars.slug);

  if (fs.existsSync(projectDir)) {
    log(`\n❌ Pasta "${vars.slug}" já existe.`, 'red');
    process.exit(1);
  }

  log(`\n📁 Criando projeto em ./${vars.slug}`, 'yellow');

  const templateFiles = [
    { src: 'App.js', dest: 'App.js' },
    { src: 'index.js', dest: 'index.js' },
    { src: 'package.json', dest: 'package.json' },
    { src: 'app.json', dest: 'app.json' },
    { src: 'eas.json', dest: 'eas.json' },
    { src: 'components/WebViewScreen.js', dest: 'components/WebViewScreen.js' },
    { src: 'gitignore', dest: '.gitignore' },
  ];

  fs.mkdirSync(projectDir, { recursive: true });
  fs.mkdirSync(path.join(projectDir, 'components'), { recursive: true });
  const assetsDir = path.join(projectDir, 'assets');
  fs.mkdirSync(assetsDir, { recursive: true });

  for (const file of templateFiles) {
    const srcPath = path.join(TEMPLATES_DIR, file.src);
    const destPath = path.join(projectDir, file.dest);

    if (fs.existsSync(srcPath)) {
      const content = fs.readFileSync(srcPath, 'utf-8');
      fs.writeFileSync(destPath, replaceTemplate(content, vars));
    }
  }

  const hasCustomIcon = response.iconPath && response.iconPath.trim() && fs.existsSync(response.iconPath.trim());

  if (hasCustomIcon) {
    const iconSrc = response.iconPath.trim();
    copyIcon(iconSrc, assetsDir, 'icon.png');
    copyIcon(iconSrc, assetsDir, 'adaptive-icon.png');
    copyIcon(iconSrc, assetsDir, 'splash-icon.png');
    log('🎨 Ícone personalizado copiado', 'green');
  } else {
    const defaultAssets = ['icon.png', 'adaptive-icon.png', 'splash-icon.png', 'favicon.png'];
    for (const asset of defaultAssets) {
      const src = path.join(TEMPLATES_DIR, 'assets', asset);
      if (fs.existsSync(src)) {
        fs.copyFileSync(src, path.join(assetsDir, asset));
      }
    }
    log('📦 Usando ícones padrão', 'yellow');
  }

  log('📦 Instalando dependências...', 'yellow');

  try {
    execSync('npm install', {
      cwd: projectDir,
      stdio: 'pipe',
    });
    log('✅ Dependências instaladas', 'green');
  } catch {
    log('⚠️  Erro ao instalar. Rode manualmente: cd ' + vars.slug + ' && npm install', 'yellow');
  }

  if (response.initGit) {
    try {
      execSync('git init && git add . && git commit -m "Initial commit"', {
        cwd: projectDir,
        stdio: 'pipe',
      });
      log('✅ Repositório Git inicializado', 'green');
    } catch {
      log('⚠️  Erro ao inicializar Git', 'yellow');
    }
  }

  log('\n✨ Projeto criado com sucesso!', 'green');
  log('\nPróximos passos:', 'bright');
  log(`  cd ${vars.slug}`);
  log('  npx expo start');
  log('\nBuild APK:', 'bright');
  log('  eas login');
  log('  eas build -p android --profile preview');
  log('');
}

main().catch((err) => {
  if (err.name === 'ExitPromptError') {
    log('\n❌ Cancelado.', 'red');
  } else {
    console.error(err);
  }
  process.exit(1);
});
