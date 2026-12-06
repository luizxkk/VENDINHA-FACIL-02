# Relatórios e Checklist — Sistematização 02

## 1. Relatório das Alterações Realizadas (Lapidação Visual e Arquitetural)
- **Separação e organização de estilos (`styles.css`)**: Extração e refatoração do CSS para uma folha de estilos dedicada, preservando integralmente a paleta solicitada (`#166534`, `#DCFCE7`, `#F8FAFC`, `#FFFFFF`, `#0F172A`, `#DC2626`) e a fonte `Inter`.
- **Cabeçalho institucional e status offline**: Inclusão de barra superior fixa com identidade visual do *Vendinha Fácil* e indicador de disponibilidade offline do PWA.
- **Hero de boas-vindas e hierarquia de KPIs na Home**: Criação de cartão de boas-vindas em destaque com botão principal para *Nova venda*, seguido pelos 5 indicadores calculados localmente (Clientes, Produtos, Unidades em estoque, Total de vendas e Valor para o dia primeiro) com ícones dedicados.
- **Cards de clientes e produtos mais legíveis**: Inclusão de avatares com iniciais nos clientes, miniaturas/ícones nos produtos, badges de companhia/pelotão e alertas visuais de nível de estoque (verde, âmbar para estoque baixo e vermelho para esgotado).
- **Fluxo de venda mais fluido**: Adição de botões de incremento/decremento (`−` / `+`) na quantidade, botão para limpar carrinho, cartão interativo destacado para o switch *"Pagar dia primeiro?"* e tela de confirmação com resumo detalhado e botão de comprovante WhatsApp.
- **Central de Testes (`testes.html`) alinhada ao design system**: Atualização visual da página de testes mantendo o isolamento total no namespace `vft_`.
- **Service Worker (`sw.js`) atualizado**: Cache versionado (`vendinha-v2`) incluindo `styles.css` e todos os ativos essenciais com caminhos relativos compatíveis com GitHub Pages.

## 2. Relatório dos Testes Efetivamente Executados
- **Suíte automatizada via Node.js (`node tests-node.js`)**: **11 de 11 testes passaram** (CRUD de clientes e produtos, unicidade de telefone e nome, cálculo de acréscimo de R$ 1,00/unidade e data prevista do 1º dia do próximo mês, baixa automática de estoque, bloqueio de venda acima do estoque, persistência em LocalStorage, indicadores da Home e exportação/importação/validação de backup JSON).
- **Observação de transparência acadêmica**: Os testes automatizados validam toda a camada de regras de negócio e persistência. Testes manuais em aparelhos físicos (Android, iOS, instalação PWA na tela inicial e abertura real do aplicativo WhatsApp) devem ser executados por você no navegador após publicar no GitHub Pages e registrados abaixo:
  - `[ ]` Persistência após fechar e reabrir o navegador
  - `[ ]` Upload e redimensionamento de imagem PNG em produto
  - `[ ]` Funcionamento offline após primeiro carregamento (Service Worker)
  - `[ ]` Abertura do comprovante preenchido no WhatsApp
  - `[ ]` Teste em dispositivo móvel (Android / iOS)

## 3. Checklist das Exigências do Professor (PDF Sistematização 02)
- [ ] **Capítulo 6 estruturado conforme modelo**: 6.1 Prototipação (telas e fluxos reais do MVP), 6.2 Desenvolvimento e Implementação (equipe, metodologia e ferramentas), 7 Considerações do Projeto e Referências.
- [ ] **Justificativa do escopo MVP**: Explicar a remoção de tela de login/cadastro (diferente do exemplo do iFood no material) para agilizar o uso individual local pelo pequeno vendedor.
- [ ] **Ciclo do MVP aplicado**: Identificação do problema, definição das funcionalidades essenciais, desenvolvimento rápido, teste com grupo inicial, coleta de feedback real (`docs/validacao.md`) e iteração.
- [ ] **Formatação acadêmica**: Documento final individual em PDF seguindo a norma ABNT NBR 10520/2023.
- [ ] **Links e evidências**: Inserir no trabalho o link publicado no GitHub Pages e capturas reais das telas do aplicativo em funcionamento.
