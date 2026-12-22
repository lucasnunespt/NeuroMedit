# Comunidade

A página `comunidade.html`: um lugar fechado e calmo para partilhar o que a prática deixou.
Corre só com o plano gratuito do Firebase (login Google + Firestore), sem Cloud Functions.

## Ficheiros

| Ficheiro | O que faz |
|---|---|
| `comunidade.html` / `comunidade.css` | A página e o estilo (só tokens) |
| `comunidade.js` | Os ecrãs e os botões |
| `comunidade-dados.js` | Tudo o que lê e escreve no Firestore |
| `firestore.rules` (bloco COMUNIDADE) | Quem pode o quê. É aqui que a segurança existe a sério |
| `tests/comunidade.test.mjs` | Testes das regras |

## Antes de a página funcionar: publicar as regras

A página não funciona enquanto as regras novas não estiverem no Firebase. No terminal do VS Code, na pasta do projeto:

```
npx firebase login
npx firebase deploy --only firestore:rules
```

Para correr os testes das regras (precisa de Java): `npm install` e depois `npm run testar-regras`.

## Cidades (nov 2026)

A comunidade passou a ser a **comunidade internacional de yoga e meditação** do NeuroMedit, em três níveis:

1. **Mundo**: os círculos (Calma, Sono, Foco, Partilhas) continuam globais e online.
2. **Cidade** (`#cidade=lisboa`): a camada presencial. Tem o mural da cidade, os encontros no lugar (ou online) e as subcomunidades.
3. **Subcomunidades**: os grupos que os professores criam dentro de uma cidade (campo `cidade` em `comGrupos`).

Decisões do Lucas:

- **Uma cidade só abre com anfitrião.** As outras aparecem "Em breve", com o botão "Quero o NeuroMedit em…". Os pedidos (`comPedidosCidade`, incluindo cidades fora da lista) só o Lucas os vê, para saber onde abrir a seguir.
- **Os anfitriões aprovam quem entra na sua cidade.** Quem pede para entrar escolhe a cidade. O anfitrião só aprova ou recusa os pedidos pendentes da sua cidade, e não vê e-mails nem muda papéis. O Lucas continua a ver tudo.
- **A cidade é escolhida, não detetada.** Não há localização automática. Muda-se no perfil ou em "Esta é a minha cidade".
- **Lista inicial** (botão "Criar a lista de cidades" na Gestão): Lisboa (aberta, com o Lucas como anfitrião), Porto, Sevilha, Madrid, Paris e as 27 capitais do Brasil. Abrir uma cidade = escolher um anfitrião na página dela.

Encontros: online (link do Meet) ou presenciais (lugar numa cidade aberta, com "Ver no mapa").

Por fazer: o mapa das cidades como pontos de luz na Terra (vistas Europa e Américas do design system); seguir mais de uma cidade.

## Encontros, seguir e anfitriões (nov 2026)

Adaptado da pesquisa sobre comunidades de yoga e meditação (sanghas do Plum Village, Insight Timer, Meetup, estúdios):

- **Encontro fixo semanal** (`repete: "semanal"`): como as sanghas, o mesmo dia e hora todas as semanas. O site mostra sempre a próxima data.
- **"N pessoas vão"** (`vao` no encontro): o contador muda no mesmo lote que o lugar guardado; as regras só deixam subir ou descer 1, com o lugar criado ou apagado nesse momento.
- **Lembrete**: quem guardou lugar vê, no topo do mural, o encontro das próximas 24 horas. Sem servidor, só aparece ao abrir o site; por isso cada encontro tem também **"Pôr no calendário"** (Google Calendar; os semanais repetem).
- **Seguir professores**: `comMembros/{prof}/seguidores/{uid}` e a lista própria em `users/{uid}.comSigo`. Quando o professor marca um encontro ou publica um aviso, os seguidores recebem um aviso no sino (tipo `seguindo`).
- **Boas-vindas**: ao aprovar alguém na página da cidade, o anfitrião manda uma mensagem curta (aviso `boas-vindas`). Nos estúdios, até 90% de quem vem pela primeira vez não volta; uma pessoa que fala com elas muda isso.
- **Quero ser anfitrião** (`comPedidosAnfitriao/{uid}`): na lista de cidades e nas cidades em breve. O Lucas vê os pedidos na Gestão e pode tornar a pessoa professora.
- **Dia Internacional do Yoga** (21 de junho, ONU): destaque na lista de cidades, com contagem dos dias e "Pôr no calendário".

## Quem pode o quê

- **Lucas (admin)**: aprova e remove pessoas, convida, resolve denúncias, apaga qualquer coisa.
- **Professor** (o Lucas dá o papel na Gestão): cria círculos, grupos, avisos e encontros; só apaga o que criou.
- **Membro**: publica, responde, denuncia; só edita e apaga o que é seu.
- **Partilha sem nome**: o nome fica escondido dos membros; só a moderação o consegue ler.
- **Números só onde ajudam a aparecer** (nov 2026, decisão do Lucas): "Isto ressoou em mim" continua visível só a quem carregou. Pode-se **seguir professores**, mas o número de seguidores só o próprio professor o vê (no perfil). Cada encontro mostra **"N pessoas vão"** (quantos, nunca quem). Sem curtidas nem rankings.

## O que ficou diferente por não haver plano Blaze

- **Avisos no site, não por e-mail**: o pedido aprovado, as respostas e as inclusões em grupos aparecem nas Novidades (o sino).
- **Convite**: guarda o e-mail da pessoa; ela entra logo quando fizer login com esse e-mail. É o Lucas que lhe manda o link.
- **Encontros ao vivo**: o professor cola o link de uma sala do Google Meet.
- **Foto de perfil**: a da conta Google.
- **Foto da prática** (nov 2026): sem Storage. O aparelho corta a foto ao centro em 4:3, reduz para 960×720 (ou menos) em JPEG e guarda-a no próprio documento da partilha, no campo `imagem` (a regra aceita só `data:image/jpeg;base64,…` até 200 000 caracteres). **É preciso publicar as regras outra vez** para isto funcionar.
- **Perfil**: um só, no avatar do topo ("Meu perfil na comunidade"). Saiu da lateral (nov 2026).
- **Etiqueta Professor nas partilhas**: campo `professor: true`, que a regra só aceita de quem é professor e nunca numa partilha sem nome. Também precisa das regras publicadas.
- **Capas das práticas**: cada prática tem o seu planeta (Respiração Calma → Vênus, Quem está falando? → Saturno, Desacelerar à Noite → Lua, Antes de Dormir → Netuno). O cartão leva direto à prática.
- **Sem resumo semanal.**

## Dívida de design system (não esquecer)

Combinado com o Lucas em nov 2026: estes componentes nasceram no código e ainda têm de ser levados ao design system.

- [ ] Cartão de partilha (`.com-cartao` com autor, etiqueta da prática e ações)
- [ ] Campo de publicar / responder (`.com-novo`, `.com-campo`)
- [ ] Ação de texto e ação de perigo (`.com-acao`, `.com-acao--perigo`, `.com-perigo`)
- [ ] Opção em pílula com estado ligado (`.com-opt`)
- [ ] Mensagem de conversa (`.com-msg`)
- [ ] Janela de confirmação, com nome a escrever (`.com-dialogo`)
- [ ] Aviso curto no fundo do ecrã (`.com-aviso`)
- [ ] Item de círculo na lateral, que vira pílula no telemóvel (`.com-circ`)
- [ ] Botão de perfil e menu da conta, lupa e Novidades da barra do topo
- [ ] Lateral colada à esquerda (`.com-esq` em ecrãs largos): segue a anatomia da SideNav, com destinos em cima e conta/gestão no fundo
- [ ] Região "Dos professores" em dourado da Luz (`.com-prof`: `luz-gold` misturado em `surface` e `line`)
- [ ] Menu "Mais opções" (`.com-menu`), onde fica "Apagar círculo"
- [ ] Foto da prática (`.com-imagem`): 4:3, `radius-md`, tom quente `accent` em soft-light
- [ ] Capa do círculo com o seu planeta (`.com-topo--capa`): Partilhas → Saturno, Calma → Vênus, Sono → Lua, Foco → Netuno; os criados depois recebem um pelo id
- [ ] "Em destaque" (`.com-destaque`): o aviso mais recente dos professores fixado no topo do feed, como os destaques dos grupos do Facebook
- [ ] Campo de publicar fechado numa linha (`.com-compor-abrir`), que abre ao tocar
- [ ] Etiqueta "Professor" (`.com-selo`), segue o Badge (tom neutro) com borda dourada
- [ ] "Sobre este círculo" na coluna da direita (propósito e cuidado); no telemóvel ficam na capa
- [ ] Lista de cidades com ponto de luz (`.com-cidade`, `.com-cidade-ponto`): aberta = `luz-gold`, em breve = só contorno
- [ ] Badge em código (`.com-badge`, tons feito e neutro), igual ao Badge do design system
- [ ] Página da cidade (capa com país, "Esta é a minha cidade", anfitriões, pedidos para entrar)
- [ ] Encontro presencial (`.com-enc-lugar`, com "Ver no mapa")
- [ ] Cartão da prática com capa de planeta em pontos (`.com-pratica`, `planeta()` em comunidade.js): versão pequena (64 px) dos Planetas, com cor do tema (`accent-dark`/`accent`) e não sobre o fundo da Luz

## Por fazer

- ~~Traduzir a página~~ Feito (nov 2026): textos em translations-*.js com chaves `com_*`. O que as pessoas escrevem fica como foi escrito; os quatro círculos iniciais e a prática escolhida são traduzidos na hora de mostrar.
- Barra de baixo no telemóvel ao estilo do mockup (hoje a Comunidade está no Menu).
- Política de privacidade revista por alguém da área, e decidir a idade mínima.
- Ao apagar um círculo, as respostas de outras pessoas e os "ressoou" ficam órfãos na base de dados (não aparecem em lado nenhum); limpar exige o plano Blaze ou um script do Lucas.
- Com Blaze: e-mails, resumo semanal, fotos próprias.

## Vistoria (25 nov 2026)

Antes de a primeira pessoa de fora usar a comunidade, revimos cada ecrã como admin, anfitrião, membro, quem está à espera e visitante, em 1440, 1024, 768, 390 e 320 px.

- **Cabeçalho:** a lateral começa por baixo do cabeçalho. Antes subia por trás do logótipo e a borda cortava o nome "NeuroMedit".
- **Espaço no topo:** o cabeçalho é sticky e já ocupa o seu lugar; a página deixou de somar a altura dele outra vez (no telemóvel havia ~90 px vazios).
- **Anfitriões:**
  - O Lucas escolhe entre todos os membros aprovados, não só professores.
  - Pode tirar um anfitrião.
  - Pode **convidar por e-mail** quem ainda não está na comunidade. Ao entrar com essa conta Google, a pessoa fica aprovada e anfitriã da cidade do convite, e a cidade abre. Isto acontece num só lote, que as regras confirmam contra o convite.
  - "Copiar mensagem" prepara o texto para mandar pelo WhatsApp.
- **O anfitrião marca encontros e cria subcomunidades na sua cidade**, mesmo sem ser professor. Quem criou um grupo continua a geri-lo.
- **Partilha como no Facebook:**
  - As ações secundárias (editar, denunciar, apagar) ficam num "⋯".
  - Em baixo, uma barra com "Isto ressoou em mim" e "Comentar".
  - Quem partilha sem nome tem um ícone de pessoa (antes era um ponto).
- **Comentários:**
  - Balões com o nome e o texto; por baixo, quando e as ações.
  - A caixa de comentar é uma pílula que cresce com o texto, com o enviar dentro. No computador, Enter envia e Shift+Enter muda de linha.
  - **Comentários denunciáveis:** a denúncia marca o comentário e manda a partilha para a fila de moderação, onde "Abrir" mostra o comentário marcado.
- **Telemóvel:** o destaque do Dia do Yoga e o lembrete já não espremem o texto; o lixo de um encontro fica ao lado do título; "Seguir" tem área de toque maior.

Testes: 31 cliques antigos, 25 dos fluxos novos, cidades e anfitriões. Auditoria automática a 110 ecrãs: sem rolagem horizontal nem erros. As regras novas têm testes em `tests/comunidade.test.mjs`, ainda por correr no emulador.

## A porta e a Terra (26 nov 2026)

Quem ainda não entrou vê primeiro uma janela escura da Luz com a **Terra** (componente do design system, `terra.js` + `terra.css` + `data/terra.json`) e três passos: **país → cidade → entrar com o Google**. Como no Meetup e no Insight Timer, primeiro vê-se o que existe perto de si e só depois se pede a conta.

- A escolha fica em `sessionStorage` (`com-escolha-pais`, `com-escolha-cidade`) e chega já marcada ao pedido de entrada.
- "Minha cidade não está aqui" e "Outro país" entram pelos círculos online.
- As cidades leem-se antes do login: a regra de `comCidades` passou a `allow read: if true` (o documento não tem nomes nem e-mails).
- Membros: "Todas as cidades" tem a Terra no topo e a lista compacta (país → cidades; Espanha, França e Itália agrupadas por região).
- Cidades novas (Itália e as maiores de Portugal, Espanha e França) vivem em `CIDADES_INICIAIS` com latitude e longitude (só para a Terra). O Lucas cria as que faltam com **"Acrescentar cidades novas"**, em Todas as cidades; entram em breve e as abertas não mudam.
- Testes de cliques: `teste-porta.py` no ambiente de teste (28/28).
- Faixa da home: `faixa-terra.js` desenha o mundo plano em pontos (projeção Equal Earth, áreas verdadeiras) por baixo do convite "Medite com quem está perto de você", que leva à porta. As cidades vêm de `cidades-lista.js`, sem o Firebase.
- A porta, o mapa de Todas as cidades e a faixa da home seguem o tema do dia (26 nov 2026): cartões `surface`, tipografia da página, botão `com-pri`. As cores da Terra vêm de `--terra-*` em `terra.css` (acento nos temas claros, luz dourada nos escuros).
- Barras de rolagem (todo o site com `theme-sync.css`): finas, em pílula, cor `text-subtle` (`text-soft` com o cursor), calha transparente.

## Perfil, @utilizador e o caminho da comunidade (27 nov 2026)

Feito nesta fase:
- **@utilizador único** (`comUsuarios/{nome}` → `uid`; 3–20 letras minúsculas, números, `.` ou `_`). Muda-se num lote: apaga o antigo, cria o novo e atualiza a ficha; as regras verificam as duas pontas.
- **Perfil e configurações** (`#perfil`): foto própria (quadrado reduzido no navegador, ≤ 30 000 caracteres na ficha) ou a do Google, nome, @, uma linha sobre a pessoa (140), até 6 interesses (meditação, yoga, respiração, ciência, espiritualidade, movimento, terapias), cidade, os meus dados e os cuidados.
- **Página de cada pessoa** (`#u=uid`): foto, nome, @, selo, cidade, linha, interesses, seguir (professores). Os nomes nas partilhas e nos comentários levam a ela.
- **"Preciso de calma agora"** no fim da barra lateral: leva ao alívio imediato (index.html).
- As partilhas e os comentários guardam só fotos curtas (links); uma foto carregada fica no perfil.

Próximas fases (por ordem):
1. **Mensagens** aluno–professor e aluno–aluno, com pedido de mensagem no primeiro contacto, bloquear e denunciar, e "quem me pode escrever" nas configurações.
2. **Como estou antes e depois** de cada prática (privado, ligado às sessões) e o meu padrão ao longo das semanas.
3. **Barra "Próximos eventos"**: encontros da comunidade e eventos de bem-estar submetidos por anfitriões e professores, aprovados pelo Lucas; **um espaço patrocinado** discreto, marcado, só de bem-estar.
4. **Horas calmas** (avisos num resumo), **parceiro de prática**, **respirar juntos agora**, **pergunta da semana** nos círculos.
5. **Opiniões escritas** sobre professores e encontros, **perguntas ao professor**, **"a ciência por trás"** de cada prática, **traduzir com um toque**.
6. Negócio: comissão nas reservas e encontros pagos, plano para profissionais.

## Pesquisa de pessoas e a página de cada professor (nov 2026)

- **Pesquisa** (`bottom-nav.js` + `pesquisa-pessoas.js`): além de práticas e páginas, mostra até 5 pessoas. Profissionais aprovados (públicos) levam a `perfil.html?p=…`; membros da comunidade (nome ou @) só aparecem para quem já é membro, porque as regras só deixam membros ler `comMembros`. Carrega na primeira pesquisa e não atrasa os outros resultados.
- **Página da pessoa** (`#u=uid`): o que faz (da página profissional), link "Ver página e reservas", encontros próximos e passados, fotos publicadas (partilhas com imagem, não anónimas) e comunidades (cidade e grupos abertos; os privados só se eu também estiver lá).
- **Privacidade**: em Perfil e configurações, "Mostrar na minha página as comunidades em que estou" (`comMembros.mostrarComunidades`, boolean, por omissão ligado). Desligado, a cidade e os grupos ficam escondidos para os outros.

## Mensagens diretas (nov 2026)

- **Onde:** "Mensagens" na barra lateral (com o número de novas), `#mensagens` (lista e pedidos) e `#m=uidA_uidB` (a conversa). No perfil de cada pessoa, o botão "Mensagem".
- **Como funciona:** uma conversa por par (`comConversas/{uidA_uidB}`, ordem alfabética). Começa como **pedido**: só quem pediu escreve, e a outra pessoa recebe um aviso no sino. Quem recebe **aceita** ou **bloqueia**. Qualquer um bloqueia; só quem bloqueou desbloqueia; quem foi bloqueado não consegue "tomar" o bloqueio.
- **Quem me pode escrever** (Perfil e configurações): qualquer membro, só professores ou ninguém (`comMembros.quemEscreve`). As regras verificam-no ao criar a conversa.
- **Denunciar** bloqueia e marca a conversa. Só então o Lucas a pode ler (em Gestão → Conversas denunciadas), e arquiva a denúncia quando decidir. Fora disso, ninguém além dos dois lê as mensagens.
- **Apagar os meus dados** também apaga as mensagens que escrevi.
- **Testes das regras:** em `tests/comunidade.test.mjs` ("Mensagens diretas"). Precisam do emulador (Java + rede Google), que o ambiente do agente não tem.
- **Pesquisa:** só aparecem membros que escolheram um @.

## Espaço de apoio (nov 2026)

- Um parceiro de cada vez (`comApoio/atual`), no fim da coluna da direita, sempre marcado como "Apoio · nome". O link leva `rel="sponsored"`.
- Só o Lucas o põe, muda ou tira, em Gestão → Espaço de apoio. Os membros só leem.
- Critério: só o que combina com a calma da comunidade (estúdios, retiros, livros, terapias). Nada de anúncios automáticos nem rastreio.

## Menos botões à entrada, no telemóvel (nov 2026)

- Até 940 px, a coluna da esquerda não aparece no topo. Fica **uma linha só**: "onde estou ▾" (o nome do círculo, cidade ou secção), calma (sol), mensagens (com o número de novas) e perfil (a foto).
- "Onde estou" abre a mesma coluna como painel por cima da página (cidades, círculos, grupos, calma, mensagens, perfil, novo círculo, gestão). Fecha ao escolher um destino, no X ou com Escape.
- No computador nada muda: a coluna continua à esquerda.

## Perfil editado num só lugar (nov 2026)

- Quem tem página profissional edita o perfil **só no painel** (Ajustes › Perfil público): foto, nome, cidade, o que faz, sobre, @, interesses, depoimentos e moradas. Cada gravação também atualiza a ficha da comunidade (nome, foto pequena, primeira frase do "Sobre" como bio, interesses, @).
- Na comunidade, "Perfil e configurações" mostra um resumo com "Editar o meu perfil" (→ `painel.html?ir=perfil#ajustes`) e só as definições da comunidade: cidade, privacidade, quem pode escrever, os meus dados.
- Alunos (sem página profissional) continuam a editar o perfil na comunidade.

## Privacidade a sério nos grupos (nov 2026)

- `comGrupos` (com a lista `membros`) só é legível por quem está no grupo (e pelo Lucas).
- Para descobrir grupos abertos há a vitrine `comGruposAbertos/{id}`: nome, cidade, quem criou e o número de pessoas, nunca quem são. Entrar e sair mudam a lista e o número no mesmo lote; as regras verificam que o número bate com a lista.
- Na página de uma pessoa só aparecem os grupos em comum. Quem não está num grupo aberto vê só o nome, o número e "Entrar".
- Os grupos abertos de antes ganham a sua entrada na vitrine quando o Lucas abre a comunidade.
- A cidade continua guardada na ficha (o anfitrião precisa dela para aprovar quem entra); o interruptor esconde-a da página.

## Check-in, depoimentos e perguntas (nov 2026)

- **Check-in** (`checkin.js`): "Como você chega?" (1–5) antes de cada prática; no fim, a resposta de "Como você se sente agora?" fica junto e aparece a diferença e o padrão das últimas práticas. Só no aparelho (localStorage).
- **Depoimentos dos alunos**: em "As minhas sessões", nas sessões feitas, "Deixar um depoimento" (`depoimentos/{reserva}`). O profissional aprova no painel (copia para o perfil) ou recusa (apaga).
- **Perguntas e respostas** em `perfil.html`: quem tem conta pergunta (`perguntas`); só aparece a todos depois de respondida no painel (Perfil público › Perguntas na sua página).

## Dias na Terra e o plano do ano (dez 2026)

`comunidade-dias.js`, rota `#dias`, botão na coluna da esquerda logo abaixo de "Calma agora" (ícone `calendar`). Protótipo aprovado no canvas "NeuroMedit · Comunidade com a Redoma".

**Copos e cofre (21 dez 2026).** Cada área do plano mostra um Copo (design system) que enche com o progresso; a linha tracejada é o ritmo esperado. A área Dinheiro vira um Cofre: a pessoa define quanto quer juntar no ano e vai somando o que guardou (número negativo para tirar). `E.cofre = {meta, guardado}` fica em `nm-dias`, só no aparelho, como o resto do plano. Moeda: real para cidades do Brasil, euro nas outras.

- **Dias:** quantos dias a pessoa já viveu (um número só), a idade, "Hoje é todos os dias." e uma lista curta "A seguir" (aniversário, próxima estação, lua cheia e, se houver nos próximos 120 dias e for visível no país dela, um eclipse).
- **Coluna da direita** (`direitaDias`): "O céu de hoje" (fase da Lua, quando fica cheia, próxima estação com hora) e "Olhar mais longe" (até que ano planejar). **Nada de idades nem de anos já preenchidos** (22 dez 2026): os 50 anos por omissão assustaram pessoas nos testes de usabilidade. A pessoa escolhe primeiro (1, 3, 5, 10 anos ou outro ano) e só depois vê; pode tirar. Não se mostra a percentagem da vida percorrida. No telemóvel desce para baixo do conteúdo, como a `com-dir` das outras telas.
- **O céu do seu nascimento** (22 dez 2026): seis mapas do mesmo nascimento, com a Lua daquele dia. Cada mapa e a biblioteca de astronomia só se carregam a pedido.
  - `comunidade-ceu.js` faz as contas ocidentais; `ceu-chines.js`, `ceu-mesoamerica.js`, `ceu-indiano.js` e `ceu-egipcio.js` as outras; `ceu-mapas.js` junta e `ceu-cena.js` desenha. Regras e créditos: componente `CeuNascimento` do design system.
  - Os textos vivem em `ceu-textos.js`, e não nos `translations-*.js`, para não pesarem em todas as páginas. O hindi existe só no mapa indiano.
  - `E.natal` guarda a cidade inteira (nome, lugar, fuso); `E.mapa` e `E.hindi`, a última escolha. Tudo em `nm-dias`, só no aparelho.
  - As cidades (`dados/cidades/`) geram-se com `ferramentas/gerar-cidades.cjs`.
- **Plano do ano**, com a estrutura do painel Metas 2027, mais simples: até 3 áreas (Corpo e mente, Trabalho, Projeto próprio, Aprender, Relações, Dinheiro), cada uma com meta, hábito e barra com a linha do ritmo esperado; "Hoje" (a semente, com visto; noutro dia pede uma nova); "Esta semana" (os hábitos com − e +); dia da revisão. Copiar e apagar (com segundo toque a confirmar).
- **Dois caminhos:** Rápido (2 perguntas: o que quer para o ano e em que área, e a semente de hoje) ou Completo (7 passos: até que ano, visão, áreas, metas, hábitos, ritmo, hoje). Em dezembro planeia-se o ano seguinte.
- **Personalização sem perguntas a mais**, tudo no aparelho:
  - as áreas vêm sugeridas pelos motivos de entrada (`motivos` da ficha: sono e calma → Corpo e mente; foco e prof → Trabalho), com a linha "Sugerido porque…";
  - o hábito de Corpo e mente vem dos check-ins (`nm-checkins`): a hora habitual das práticas e quantas vezes saiu mais leve, a partir de 3 práticas;
  - quem chega tenso (check-in 1 ou 2 nas últimas 3 horas) vê primeiro "Primeiro, a calma", com "Respirar agora" e "Planejar mesmo assim".
- **Sem localização automática**, como o resto da Comunidade: o hemisfério vem da cidade escolhida (latitude em `cidades-lista.js`). Sem cidade, a pessoa escolhe norte ou sul. Perto do equador (|lat| < 8°) mostra equinócios e solstícios.
- **Privacidade:** data de nascimento, plano, progresso e semana ficam só no aparelho (`localStorage`, chave `nm-dias`). Nada vai para o Firestore nem para as regras. `carregarEu()` passou a devolver `motivos`, que já estavam na ficha da própria pessoa. Guardar o plano na conta fica para depois da auditoria de dados, como opção que a pessoa liga.
- **Design system:** só tokens e componentes da página (`com-cartao`, `com-pri`, `com-opt`, `com-acao`, `com-campo`); erro com o ícone `alert` em `accent-dark`; foco volta ao título a cada passo. "Calma agora" passou a branco quente (`luz-glow-core`), texto curto, pílula.
- **Astronomia:** estações pelas fórmulas de Jean Meeus; fases da Lua aproximadas (± meio dia); eclipses da NASA (F. Espenak) até 2030, sem os penumbrais. Depois de 2030 a lista de eclipses fica vazia até alguém acrescentar os novos.
- **Textos:** chaves `com_dias_*` nas cinco línguas (`translations-*.js`). `com_calma` ficou "Calma agora"; `com_calma_s` passou a ser só o nome acessível do botão.
- **Fica para a segunda versão:** a Redoma como fundo opcional em Ajustes (primeiro entra no design system como proposta), guardar o plano na conta, eclipses depois de 2030.

## Posts como numa rede social (dez 2026)

- **Início fixo**: sem link, a Comunidade abre nas "Partilhas depois da prática" (pelo nome; se mudar o nome, usa o círculo com ordem 0).
- **Ramo de folhas douradas** a contornar cada partilha por dentro, discreto e sempre diferente (`comunidade-folha.js`).
- **Ver mais**: textos com mais de 6 linhas mostram o começo e o botão; na página da partilha aparece tudo.
- **Compartilhar** ao lado de Ressoou e Comentar: folha com quem já conversa no NeuroMedit (envia por mensagem direta) e WhatsApp, Telegram, Facebook, LinkedIn, X, e-mail, copiar link e, no telemóvel, a folha do sistema (Instagram).
- **Menu ⋯**: Copiar link, Ver perfil e Mensagem ao autor (se tiver nome), além de editar, denunciar e apagar.
- Por fazer (muda regras): republicar com uma frase; cidades por onde a pessoa passou e fotos no perfil.

## A vitrine da entrada (dez 2026)

Por baixo da porta, quem ainda não entrou vê tudo o que o NeuroMedit oferece, em cinco partes: Conhecer-se, Meditar, Estar com outras pessoas, Entender, Sessões e quem ensina. No fim, "Escolher o meu lugar" volta à porta.

- As imagens (`assets/images/vitrine`) são capturas do próprio site, sem texto dentro, para servirem às cinco línguas. A foto do campo é um fotograma de `assets/videos/flowers.mp4`.
- "10.000 dias" é um número de exemplo e diz-se "Exemplo".
- O cartão do céu é escuro em todos os temas: é a exceção já registada do CeuNascimento.
- A introdução passou de três para quatro coisas ("Conhecer-se" é a primeira).
- Quando nascer uma funcionalidade nova, entra aqui, e "Novo" sai das antigas.
- No design system: `CartaoVitrine` e `LinhaIcone` (22 dez 2026).
- O céu do nascimento abre sempre no mapa ocidental; os outros só quando se escolhem.
