# Vendinha Fácil (MVP — Sistematização 02)

Aplicativo web progressivo (PWA) desenvolvido para pequenos vendedores gerenciarem seus clientes, catálogo de produtos, controle de estoque e vendas diretamente pelo navegador, com envio rápido de comprovante via WhatsApp.

## Características Principais
- **100% Local e Offline-first**: Sem tela de login, sem servidores externos, sem webhooks/Make e sem serviços pagos. Os dados são persistidos no **LocalStorage** do navegador deste aparelho.
- **Gestão de Clientes**: Cadastro, busca instantânea, edição, exclusão e atalho direto para conversa no WhatsApp (chave única: telefone).
- **Produtos e Estoque**: Controle de preço de custo, preço de venda, estoque atual, cálculo automático de lucro bruto unitário e potencial, além de upload de imagem PNG com redimensionamento automático (chave única: nome do produto).
- **Carrinho e "Pagar dia primeiro?"**: Adição de múltiplos produtos com validação de estoque, opção de acréscimo automático de **R$ 1,00 por unidade** para pagamento no 1º dia do mês seguinte e geração de comprovante formatado para WhatsApp.
- **Backup em JSON**: Exportação e importação validada com confirmação antes de substituir registros locais.
- **Central de Testes**: Página `testes.html` com bateria automatizada em namespace isolado (`vft_`).

## Estrutura de Arquivos
- `index.html` — Interface principal mobile-first do aplicativo.
- `styles.css` — Folha de estilos dedicada com identidade visual verde (`#166534`), tipografia Inter, cards elevados, microinterações e responsividade.
- `app.js` — Regras de negócio, persistência em LocalStorage, cálculos financeiros, validação e gerador de comprovante WhatsApp.
- `sw.js` e `manifest.json` — Configuração PWA e cache offline dos recursos essenciais.
- `testes.html` e `tests.js` — Central de testes automatizados no navegador.
- `tests-node.js` — Executor da suíte de testes via Node.js (`node tests-node.js`).
- `docs/validacao.md` — Roteiro de testes com usuários, questionário de satisfação e tabelas para registro real.
- `docs/relatorios-e-checklist.md` — Relatório técnico de alterações, testes executados e checklist da Sistematização 02.

## Guia de Publicação no GitHub Pages
1. Crie um repositório público no GitHub (por exemplo, `vendinha-facil`).
2. Envie **todos os arquivos e pastas** desta pasta para a raiz do repositório (`Add file > Upload files`).
3. Acesse **Settings > Pages** no repositório.
4. Em **Build and deployment > Source**, selecione **Deploy from a branch**, escolha a branch `main` e a pasta `/ (root)`, e clique em **Save**.
5. Aguarde a publicação e acesse `https://SEU-USUARIO.github.io/vendinha-facil/`.
6. Abra o endereço uma primeira vez conectado à internet para que o Service Worker armazene os arquivos em cache.
