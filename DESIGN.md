# Design — NeuroMedit

## Fonte única de verdade

O design system oficial do NeuroMedit é este:

**https://claude.ai/artifact/JHzwjfKnJ11kwCCJkcxvrQ**

Cores, tipografia, ícones, espaçamento, raios, sombras e movimento vêm dele. O CSS deste repositório segue o design system, e não o contrário: se os dois discordarem, o design system ganha e o código é corrigido.

No artifact, os ficheiros que contam são:

- `project/README.md` — o livro da marca: princípios, temas, regras de uso de cor, tipografia, forma, movimento e iconografia.
- `project/tokens.json` — os valores (cores por tema, famílias e estilos de texto, espaçamento, raios, sombras).
- `project/components/<Nome>/README.md` — guia de cada componente; `project/components/bundle.css` — o CSS de referência.

## A regra

> **Nenhuma cor, fonte, raio, sombra ou duração nova fora dos tokens.**

- Usa `var(--token)` com o nome exato do token (`--bg`, `--text-soft`, `--accent`, `--radius-pill`, `--shadow-card`…). Não escrevas o valor literal no CSS.
- Não há fallbacks inventados: em `var(--x, …)`, o valor de reserva também tem de ser um valor de token.
- O design system ainda **não tem tokens de movimento**. As únicas durações documentadas são o ciclo de respiração da Luz (11 s: inspira 4,5 s, expira 6,5 s) e o `sessionBreathe` das sessões (8 s). Qualquer outra duração precisa de ser proposta primeiro.
- Precisas mesmo de um valor que não existe? Propõe-o **primeiro** como adição ao design system (com nome, valor em cada tema e nota de uso). Só depois de entrar nos tokens é que vai para o código.
- O que o README do design system marca como "Decidido, ainda por implementar" é direção, não código atual.

### Tokens com variável própria em `tokens.css`

`tokens.css` (carregado antes de qualquer outra folha) define as variáveis dos tokens que não mudam com o tema: `--radius-pill`, `--radius-chip`, `--control-height`, `--button-pad-x`, `--font-sans`, `--font-serif`, `--luz-gold`, `--luz-gold-soft`, `--luz-glow-core`, `--luz-glow-mid` e `--glow-gold`. As cores e sombras por tema continuam em `theme-sync.css` e no CSS de cada página.

## Temas

Os nomes dos tokens são sempre os mesmos; só os valores mudam com o tema (`theme-sync.js`): `calm` (padrão), `dawn`, `day`, `evening`, `night`, `late-night` e `luz`. Uma regra de CSS nunca deve depender de um tema específico através de um valor literal.

## Componentes existentes

Antes de criar um componente novo, usa um destes:

| Componente | O que é | Origem no código |
|---|---|---|
| **Button** | Botão em pílula: `primary` (um por ecrã, `accent`), `secondary` (borda `line`), `link` (`text-soft`). Altura mínima `control-height`, raio `radius-pill`. | `home.css`, `session.css` |
| **Chip** | Etiqueta de metadados de uma sessão, não clicável. Só na preparação, nunca durante a prática. | `.session-chip` em `session.css` |
| **BottomNav** | Barra inferior do telemóvel: pílula com Início, Biblioteca e Menu, círculo Voltar e, na Biblioteca, círculo de busca. Respeita a mão dominante. Some durante a prática. | `bottom-nav.css`, `bottom-nav.js` |
| **SessionOrb** | Orbe que respira no centro da sessão (ciclo de 8 s), com uma palavra no centro. Decorativo. | `.airlock-orb`, `.practice-orb` em `session.css` |
| **LuzOrbButton** | O único controlo da versão Luz: círculo dourado de 58px só com ícone (play/pause), sempre sobre o escuro da Luz. | `.luz-orb-btn` em `luz-airlock.css` |
| **Planeta** | Planeta de pontos de brilho para fundo de página: SVG base + SVG que respira em 11 s. Um por ecrã, num canto. | ativos do grupo Planetas no design system |
| **CeuNascimento** | O céu do nascimento: a Lua do dia, uma roda e figuras em pontos de luz, em seis mapas. Sempre noite, mesmo em página clara: é a única exceção. Só posições e calendários, nunca traços de personalidade. | `ceu-cena.js`, `ceu-cena.css`, `ceu-mapas.js` |
| **CampoCidade** | País e cidade, com procura tolerante. | `campo-cidade.js`, `campo-cidade.css` |
| **CartaoVitrine** | Apresenta uma funcionalidade a quem ainda não entrou: imagem do produto sem texto, "Novo" opcional, nome e uma frase. | `previa()` em `comunidade.js`, `.com-vit-*` |
| **LinhaIcone** | Ícone num círculo, nome e uma frase, em listas de 2 a 4; com ou sem ligação. | `linhaVit()` em `comunidade.js`, `.com-vit-linha` |
| **SessionCard** | Cartão da biblioteca: disponível (link), "Em breve" (bloqueado, com ícone `lock`) ou com o botão redondo "i" no canto, que leva à explicação ou aos estudos. O cartão nunca abre nem muda de tamanho; "Por que funciona" dobrado foi retirado em dez 2026. Sempre dentro de `nm-session-grid`. | `library.html`, `library.css` (alinhamento em curso, ver Roadmap › Para o site) |
| **Copo** | Progresso que enche como água num copo, com o ritmo esperado tracejado; variante **Cofre** para dinheiro (meta e quanto já guardou). Superfície ondula ao ritmo de `duration-breath`, parada com menos movimento. | `comunidade-dias.js` (`copoSvg`), `comunidade.css` (`.com-copo*`) |
| **Folha** (ramo) | Ramo de folhas pequenas a contornar cada partilha por dentro, diferente em cada uma (gerado a partir do id). Só traço, 32% de opacidade, atrás do texto. | `comunidade-folha.js`, `.com-ramo*` |
| **FolhaPartilha** | Compartilhar um post: enviar a quem já conversa no NeuroMedit e grelha de apps (sem logótipos). No telemóvel sobe de baixo. | `comunidade-partilhar.js`, `.com-fp-*` |

Fora do design system por agora (não copiar como modelo sem o propor antes): cabeçalho, folha "Menu", painel de definições e ecrã de feedback. Estão por documentar, por esta ordem, em `project/07-roadmap.md` do design system.

## Propostas para o design system (por aprovar)

Já estão no site, mas ainda não estão no design system. Ficam aqui descritas para o Lucas decidir se entram como componentes, com este nome ou outro. Até lá, não se copiam como modelo noutras páginas.

### SerDeLuzNoGlobo — a pessoa de luz no centro da Terra (dez 2026, PR #50)

- **O que é**: a figura da Luz (a mesma das meditações, `js/luz-figure.js`) em 3D, sentada a meditar no núcleo do globo da Comunidade. É decorativa: o globo continua a ser o único elemento com significado (`role="img"` e descrição).
- **Onde**: só no globo da Comunidade (`terra.js`, opção `ser: { lon, lat }`). Um por ecrã.
- **Forma**: cerca de 1100 pontos de brilho, com profundidade elíptica e as pernas para a frente. Roda com o globo, porque está "dentro" dele.
- **Camadas**: o mar fica transparente enquanto o ser está ligado. Os países que passam à frente apagam o ser onde lhe tocam (`destination-out`), por isso a terra prevalece sempre.
- **Cor**: as cores da Luz, `--luz-glow-core`, `--luz-glow-mid` e `--luz-gold`, em todos os temas. Nos temas claros, os pontos ganham a cor da terra para não desaparecerem (deteção pela luminância de `--terra-*`).
- **Tamanho**: pequeno e discreto. Quando se aproxima (zoom acima de ~1,4), desvanece, porque de perto vê-se a superfície e não o núcleo.
- **Movimento**: respira em `--duration-breath` (11 s: inspira 4,5 s, expira 6,5 s), o único loop permitido. Com "Reduzir animações" ou `prefers-reduced-motion`, fica parado a meio da respiração.

### IntroducaoComunidade — primeira visita à Comunidade (dez 2026, PR #49)

- **O que é**: três passos curtos sobre o globo da entrada, antes de qualquer pergunta. Aparece só na primeira visita (`localStorage` `nm-com-intro`) e pode ser revista.
- **Passos**: 1) boas-vindas; 2) as cidades que brilham já têm comunidade, com a legenda do globo, que depois voa até Portugal; 3) o que se encontra lá, numa lista de três (sem feed infinito, sem contagens). Termina no passo do país, para a pessoa nunca escolher o país duas vezes.
- **Estrutura**: título h1 com foco programático a cada passo, texto de apoio, um só botão primário ("Continuar", e no fim "Começar"), "Saltar introdução" sempre visível como link secundário e pontos de progresso (`aria-hidden`; o grupo anuncia "passo n de 3").
- **Navegação**: durante a introdução, a barra de baixo some, como durante a prática, e a saída é "Saltar introdução". Depois, a entrada mostra os passos País · Cidade · Entrar · Cuidados, e a cidade aparece só como resumo com "trocar" (NN/g: não pedir o que já se sabe).
- **Telemóvel**: o globo fica mais pequeno (`min(100%, 36vh)`) para o botão caber sempre na zona do polegar, sem rolar.

## Dívida conhecida

O código atual ainda tem muitos valores literais que não correspondem a nenhum token (gradientes `--surface-static-*`, tokens `--header-*`, cores e durações soltas em várias páginas). Estão listados ficheiro a ficheiro, sem alterar nada, em [`docs/valores-fora-do-sistema.md`](docs/valores-fora-do-sistema.md). Ao tocar num desses ficheiros, não acrescentes valores novos; se puderes, troca o literal pelo token equivalente.
