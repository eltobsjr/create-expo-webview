# create-expo-webview

Crie um app mobile a partir de qualquer site em segundos.

## Uso

```bash
npx create-expo-webview
```

O CLI vai perguntar:

1. **Nome do app** — nome do projeto
2. **URL do site** — site que será embrulhado no app
3. **Package name** — identificador Android (ex: `com.app.meuapp`)
4. **Cor de fundo** — cor da splash screen e background (hex)
5. **Barra de status** — estilo da barra de status (clara/escura/automática)
6. **Ícone personalizado** — caminho da imagem PNG (1024x1024) ou Enter pro padrão
7. **Inicializar Git** — cria repositório Git automaticamente

Depois ele cria o projeto e instala as dependências automaticamente.

## Exemplo

```bash
$ npx create-expo-webview

🌐 create-expo-webview
Transforme qualquer site em um app mobile

? Nome do app: Minha Loja
? URL do site (com https://): https://minhaloja.com.br
? Package name (Android): com.app.minhaloja
? Cor de fundo (hex): #1a1a2e
? Estilo da barra de status: › Automático
? Caminho do ícone (1024x1024 PNG) ou Enter para usar o padrão: › /home/user/minha-logo.png
? Inicializar repositório Git? › Sim

📁 Criando projeto em ./minha-loja
🎨 Ícone personalizado copiado
📦 Instalando dependências...
✅ Dependências instaladas
✅ Repositório Git inicializado

✨ Projeto criado com sucesso!

Próximos passos:
  cd minha-loja
  npx expo start

Build APK:
  eas login
  eas build -p android --profile preview
```

## O que é gerado

```
meu-app/
├── components/
│   └── WebViewScreen.js
├── assets/
│   ├── icon.png
│   ├── adaptive-icon.png
│   └── splash-icon.png
├── App.js
├── index.js
├── package.json
├── app.json
├── eas.json
└── .gitignore
```

## Como funciona

1. Cria um projeto Expo com `react-native-webview`
2. Configura o `App.js` com a URL e estilo da barra de status
3. Configura `app.json` com nome, package e cores
4. Copia o ícone personalizado ou usa os ícones padrão
5. Instala as dependências via `npm install`
6. Inicializa repositório Git (opcional)

## Build

### Desenvolvimento

```bash
cd meu-app
npx expo start
```

### APK (para instalar no celular)

```bash
eas login
eas build -p android --profile preview
```

### Play Store

```bash
eas build -p android --profile production
```

## Requisitos

- Node.js >= 18
- npm ou yarn
- Conta no [Expo](https://expo.dev/) (gratuito) para build

## Licença

MIT
