const fs = require('node:fs');
const path = require('node:path');
const { slugify, statusBarFor, resolveIconPath } = require('./validate');

const TEMPLATE_DIR = path.join(__dirname, '..', 'template');
const ICON_FILES = ['icon.png', 'adaptive-icon.png', 'splash-icon.png'];

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function writeJson(file, data) {
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
}

/**
 * Cria o projeto em targetDir. Os valores do usuário entram apenas por
 * serialização JSON, então aspas e barras não quebram os arquivos gerados.
 */
function generate({ name, url, packageName, bgColor, statusBar, icon }, targetDir) {
  if (fs.existsSync(targetDir) && fs.readdirSync(targetDir).length > 0) {
    throw new Error(`A pasta ${targetDir} já existe e não está vazia.`);
  }

  fs.cpSync(TEMPLATE_DIR, targetDir, { recursive: true });
  // O npm não publica arquivos .gitignore, por isso o template usa outro nome.
  fs.renameSync(path.join(targetDir, 'gitignore'), path.join(targetDir, '.gitignore'));

  const slug = slugify(name);

  const appFile = path.join(targetDir, 'app.json');
  const app = readJson(appFile);
  app.expo.name = name;
  app.expo.slug = slug;
  app.expo.ios.bundleIdentifier = packageName.replace(/_/g, '-');
  app.expo.android.package = packageName;
  app.expo.android.adaptiveIcon.backgroundColor = bgColor;
  app.expo.plugins = [
    ['expo-splash-screen', { backgroundColor: bgColor, image: './assets/splash-icon.png', imageWidth: 200 }],
  ];
  writeJson(appFile, app);

  const packageFile = path.join(targetDir, 'package.json');
  const pkg = readJson(packageFile);
  pkg.name = slug;
  writeJson(packageFile, pkg);

  const config = { url: new URL(url).href, backgroundColor: bgColor, statusBarStyle: statusBarFor(statusBar, bgColor) };
  fs.writeFileSync(
    path.join(targetDir, 'src', 'config.js'),
    `// Edite aqui para mudar o site ou as cores do app.\nexport default ${JSON.stringify(config, null, 2)};\n`
  );

  if (icon) {
    for (const file of ICON_FILES) {
      fs.copyFileSync(resolveIconPath(icon), path.join(targetDir, 'assets', file));
    }
  }
}

module.exports = { generate };
