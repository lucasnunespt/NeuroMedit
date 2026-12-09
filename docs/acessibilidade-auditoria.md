# Auditoria de acessibilidade — 1.ª ronda (8 dez 2026)

O que foi verificado: o axe-core (WCAG 2.2 AA e boas práticas), no Chromium, no telemóvel (Pixel 7) e no computador (1440 px). Páginas: Início, Biblioteca, uma sessão (calm), Filosofia e Comunidade (entrada, círculo, conversa a dois e grupo, com dados de teste). Também verifiquei o contraste nos temas dia, noite e sono, a ordem do Tab e o tamanho dos alvos de toque.

Ferramentas automáticas apanham cerca de um terço dos problemas. O resto só aparece com um leitor de ecrã real (VoiceOver no iPhone, TalkBack no Android). A 2.ª ronda tem de ser feita com um telemóvel na mão.

## Corrigido nesta ronda (branch `a11y-paineis`)

- **Painel de configurações e janela de login escondidos, mas alcançáveis pelo teclado** (todas as páginas, grave). Estavam com `aria-hidden="true"`, mas os botões lá dentro continuavam a receber foco com o Tab. Com um leitor de ecrã, a pessoa entrava num painel invisível. Agora ficam `inert` enquanto estão fechados. Testado: o Tab já não entra neles e o painel abre com o foco no botão Fechar.
- **Chat dos grupos**: o título "Quem está no grupo" saltava de nível (h1 → h3). Passou para uma página própria, com h1 (branch `chat-grupos`).
- **Início com endereço limpo (/home)**: o Voltar aparecia e nenhum separador ficava marcado como atual (`aria-current`). Foi corrigido (branch `barra-inicio-sem-voltar`).

## Corrigido na 2.ª leva (branch `a11y-correcoes`, 9 dez)

- **Links do rodapé**: área de toque com o token `--control-height` (50 px; eram 23 px), regra única em theme-sync.css.
- **Configurações**: as opções passaram a ter a altura de `--control-height`; os interruptores continuam a parecer 48×28, mas a área de toque tem essa mesma altura.
- **Botão principal da home**: o texto claro sobre dourado dava 3,07:1. Agora o texto é escuro (4,62:1) e o hover clareia (5,17:1). Os 10 temas passam no axe.
- **Conversa a dois**: tem h1 (só para leitores de ecrã) e o nome no topo tem área de toque de 44 px.
- **Cartão de Apoio**: sem título, já não mostra um h3 vazio.
- **"Reduzir animações"**: o globo (rotação, brilho de 11 s, ser de luz) e as rolagens suaves da Comunidade também param. Antes só paravam com a definição do sistema.
- **Reflow a 320 px e texto a 200 %**: nenhuma página obriga a rolar para o lado (home, sobre, why, poema, criadores). Os links do rodapé passam à linha seguinte, os e-mails e os títulos quebram, os botões não passam do ecrã e a palavra decorativa da respiração é cortada.

Afinal não eram problemas: a entrada da Comunidade tem `<main>` e h1, e o globo tem descrição (`role="img"` com aria-label). Na 1.ª ronda, os dados de teste estavam incompletos e a página nem chegou a abrir.

## Por corrigir

- [ ] **Contraste sobre gradientes e imagens**: o axe deixou 23 a 57 elementos por página "por decidir". Verificar à mão nos 10 temas (hero, cartões da biblioteca).
- [ ] **Sessões de meditação com VoiceOver**: confirmar que o play, a pausa e o Sair se anunciam com nome e estado, e que a respiração animada não rouba o foco.
- [x] **Chat dos grupos**: o mesmo h1 só para leitores de ecrã foi acrescentado ao PR #54.

## 2.ª ronda (precisa do Lucas e de um telemóvel)
1. iPhone com VoiceOver: Início → Biblioteca → uma sessão → Comunidade (entrada, mensagem, grupo).
2. Android com TalkBack: o mesmo percurso.
3. Ampliar o texto para 200 % e ver se nada se corta.
4. Pessoa cega ou com baixa visão a testar, se for possível (o teste com utilizadores de out 2026 não incluiu ninguém).
