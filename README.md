# create-expo-webview

Transforme um site em um app Android/iOS com [Expo](https://expo.dev/), em um comando.

```bash
npx create-expo-webview
```

## O que o app gerado faz

- Abre o seu site em tela cheia, respeitando as áreas seguras do aparelho
- Botão voltar do Android volta no site antes de fechar o app
- Mostra carregamento e uma tela de erro com "Tentar novamente"
- Abre `tel:`, `mailto:`, `whatsapp:` e `intent:` no app do sistema
- Já vem com perfis de build para APK e Play Store

## Opções

```bash
npx create-expo-webview [pasta] [opções]
```

| Opção | Descrição |
|---|---|
| `--name <texto>` | Nome do app |
| `--url <https://...>` | Site que o app vai abrir |
| `--package <id>` | Package name (padrão: `com.app.<nome>`) |
| `--color <#RRGGBB>` | Cor de fundo e do splash (padrão: `#000000`) |
| `--status-bar <estilo>` | `auto`, `light` (texto claro) ou `dark` (texto escuro) |
| `--icon <arquivo.png>` | Ícone quadrado, mínimo 1024x1024 |
| `--no-install` | Não roda `npm install` |
| `--no-git` | Não cria repositório Git |
| `-y`, `--yes` | Usa os padrões sem perguntar (exige `--name` e `--url`) |

Sem perguntas:

```bash
npx create-expo-webview --yes --name "Minha Loja" --url https://minhaloja.com.br
```

## Projeto gerado

```
minha-loja/
├── App.js
├── src/
│   ├── config.js         # URL e cores: edite aqui
│   ├── WebViewScreen.js
│   ├── ErrorScreen.js
│   └── links.js
├── assets/
├── app.json
├── eas.json
└── package.json
```

## Rodar e publicar

```bash
cd minha-loja
npx expo start                                          # desenvolvimento
npx eas-cli build -p android --profile preview          # APK
npx eas-cli build -p android --profile production       # Play Store
```

As lojas costumam recusar apps que apenas embrulham um site sem nenhum recurso próprio. Confira as políticas antes de publicar.

## Requisitos

- Node.js 22.13 ou superior
- Conta gratuita no Expo para builds na nuvem

## Desenvolvimento

```bash
npm install
npm test
```

```
bin/        ponto de entrada
src/        CLI, validação e geração
template/   projeto copiado para o usuário
test/       testes (node:test)
```

## Licença

[MIT](LICENSE)
