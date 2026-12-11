# Changelog

## 2.0.0

### Mudanças que quebram compatibilidade
- Requer Node.js 22.13 ou superior.
- Só aceita URLs `https://`.
- O app gerado usa Expo SDK 58 (antes 51) e guarda a configuração em `src/config.js`.

### Adicionado
- Botão voltar do Android navega no histórico do site.
- Tela de erro com "Tentar novamente" e indicador de carregamento.
- Links `tel:`, `mailto:`, `whatsapp:` e `intent:` abrem o app do sistema.
- Opções de linha de comando e modo não interativo (`--yes`).
- `bundleIdentifier` do iOS, testes e CI.

### Corrigido
- Package name padrão com hífen, que quebrava o build Android.
- Aspas no nome ou na URL geravam arquivos inválidos.
- Opções de barra de status com os rótulos invertidos.
- Cancelar no meio das perguntas gerava erro.
- Ícone inexistente era ignorado sem aviso.
- Ícones padrão não eram quadrados.
