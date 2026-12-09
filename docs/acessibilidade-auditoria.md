# Auditoria de acessibilidade — 1.ª ronda (8 dez 2026)

O que foi verificado: o axe-core (WCAG 2.2 AA e boas práticas), no Chromium, no telemóvel (Pixel 7) e no computador (1440 px). Páginas: Início, Biblioteca, uma sessão (calm), Filosofia e Comunidade (entrada, círculo, conversa a dois e grupo, com dados de teste). Também verifiquei o contraste nos temas dia, noite e sono, a ordem do Tab e o tamanho dos alvos de toque.

Ferramentas automáticas apanham cerca de um terço dos problemas. O resto só aparece com um leitor de ecrã real (VoiceOver no iPhone, TalkBack no Android). A 2.ª ronda tem de ser feita com um telemóvel na mão.

## Corrigido nesta ronda (branch `a11y-paineis`)

- **Painel de configurações e janela de login escondidos, mas alcançáveis pelo teclado** (todas as páginas, grave). Estavam com `aria-hidden="true"`, mas os botões lá dentro continuavam a receber foco com o Tab. Com um leitor de ecrã, a pessoa entrava num painel invisível. Agora ficam `inert` enquanto estão fechados. Testado: o Tab já não entra neles e o painel abre com o foco no botão Fechar.
- **Chat dos grupos**: o título "Quem está no grupo" saltava de nível (h1 → h3). Passou para uma página própria, com h1 (branch `chat-grupos`).
- **Início com endereço limpo (/home)**: o Voltar aparecia e nenhum separador ficava marcado como atual (`aria-current`). Foi corrigido (branch `barra-inicio-sem-voltar`).

## Por corrigir, por página

### Todas as páginas
- [ ] **Links do rodapé com 23 px de altura** (Filosofia, Colaboradores, Contato, Instagram). Ficam abaixo do mínimo de 24 px da WCAG 2.2 e longe dos 44 px que a NN/g recomenda para o polegar. O estilo está repetido em vários CSS (about.css, complete.css e outros); o melhor é passá-lo para o design system e dar `min-height: 44px` com `display: inline-flex`.
- [ ] **Configurações**: os interruptores (48×28) e as opções (40 px de altura) ficam abaixo dos 44 px. Cumprem a WCAG, mas não a regra da zona do polegar do próprio design system.
- [ ] **Tema sono**: o botão principal tem contraste de 2,95:1, e o mínimo para texto é 4,5:1. Escurecer o texto ou clarear o fundo nesse tema.
- [ ] **Contraste por confirmar à mão**: entre 23 e 57 elementos por página ficaram "por decidir" no axe, porque estão sobre gradientes ou imagens (hero, cartões da biblioteca). Verificar com o Contrast Checker do design system nos 10 temas.

### Comunidade
- [ ] **Sem `<main>` nem `<h1>` na entrada e no círculo**: o leitor de ecrã não consegue saltar para o conteúdo nem anunciar o título da página. A entrada (globo, introdução) precisa de um h1 visível ou só para leitores de ecrã.
- [ ] **Cartão de Apoio com título vazio** quando o parceiro não tem título (`#com-apoio-t`): não mostrar o h3 vazio.
- [ ] **Conversa a dois**: o nome no topo (link para o perfil) tem 24 px de altura. Alargar a área de toque a 44 px.
- [ ] **Globo (canvas)**: confirmar que tem um texto alternativo com o que mostra (países com gente) e que a introdução se lê toda sem ver o globo.

### Sessões de meditação
- [ ] Com VoiceOver: confirmar que o play, a pausa e o Sair se anunciam com nome e estado, e que a respiração animada não rouba o foco.
- [ ] Confirmar que "Reduzir animações" também pára o brilho de 11 s.

## 2.ª ronda (precisa do Lucas e de um telemóvel)
1. iPhone com VoiceOver: Início → Biblioteca → uma sessão → Comunidade (entrada, mensagem, grupo).
2. Android com TalkBack: o mesmo percurso.
3. Ampliar o texto para 200 % e ver se nada se corta.
4. Pessoa cega ou com baixa visão a testar, se for possível (o teste com utilizadores de out 2026 não incluiu ninguém).
