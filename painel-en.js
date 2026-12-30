/**
 * painel-en.js — o painel do professor em inglês (dez 2026).
 *
 * O painel é feito por vários módulos (Agenda, Pedidos, Ajustes, Perfil, Dinheiro, Gestão) que escrevem os textos
 * diretamente em português. Em vez de mexer em centenas de linhas, este módulo traduz o que aparece no ecrã:
 * cada nó de texto (e os atributos placeholder, aria-label e title) cujo conteúdo, sem espaços nas pontas, está no
 * dicionário passa a inglês, também quando os módulos o desenham de novo. Os valores dos campos nunca são tocados.
 * Só corre quando a língua do site não é português. As mensagens do dia do Lucas (painel-mensagens.js) ficam em PT.
 */
import { lingua, recarregarAoMudar } from "./lingua.js";

const EN = {
  // Navegação e conta
  "Painel": "Dashboard", "Agenda": "Calendar", "Pedidos": "Requests", "Ajustes": "Settings", "Perfil público": "Public profile",
  "Dinheiro": "Money", "Professores": "Teachers", "Lixeira": "Bin", "Conta": "Account", "Sair": "Sign out", "Sair da conta": "Sign out",
  "Sair do painel": "Leave the dashboard", "Entrar com Google": "Sign in with Google", "Entrou como": "Signed in as", "Bem-vindo de volta,": "Welcome back,",
  "Início": "Home", "Ir para o início": "Go to the home page", "Site": "Website", "Site NeuroMedit": "NeuroMedit website", "Comunidade": "Community", "comunidade": "community",
  "Ver a minha página": "See my page", "A sua página": "Your page", "A página onde as pessoas reservam:": "The page where people book:",
  "abrir a minha página de reserva": "open my booking page", "Criar a minha página": "Create my page", "Sem acesso": "No access", "não é admin": "not an admin",
  "Esta página é só para o Lucas. Entre com a sua conta Google.": "This page is only for Lucas. Sign in with your Google account.",
  "Esta conta ainda não tem um painel. Se quer marcar uma": "This account doesn't have a dashboard yet. If you want to book a",
  "É professor ou terapeuta e quer receber reservas pelo NeuroMedit?": "Are you a teacher or therapist who wants to take bookings through NeuroMedit?",
  "Para ter um @ e aparecer na comunidade, entre em": "To get an @ and appear in the community, go to",
  "Carregando…": "Loading…", "Um momento…": "One moment…", "Tem certeza?": "Are you sure?", "Desfazer": "Undo", "Cancelar": "Cancel", "Limpar": "Clear",
  "Guardar alterações": "Save changes", "Tirar": "Remove",
  // Estado da página
  "Rascunho: só você vê": "Draft: only you can see it", "À espera de aprovação": "Waiting for approval", "Página retirada": "Page withdrawn",
  "A sua página está pública. O que mudar nos Ajustes aparece logo.": "Your page is public. What you change in Settings shows straight away.",
  "Preencha os Ajustes e a Agenda. Quando a página estiver como quer, peça a aprovação: só depois ela fica pública e as pessoas podem reservar.": "Fill in Settings and the Calendar. When the page looks the way you want, ask for approval: only then does it go public and people can book.",
  "Pedir aprovação": "Ask for approval", "O pedido foi enviado. O Lucas vai ver a sua página e responde em breve. Pode continuar a editar.": "Your request was sent. Lucas will look at your page and reply soon. You can keep editing.",
  "O Lucas retirou a sua página, por isso já não está pública. Se foi por engano, fale com ele.": "Lucas withdrew your page, so it's no longer public. If this was a mistake, talk to him.",
  "Não consegui enviar o pedido. Tente de novo.": "I couldn't send the request. Please try again.",
  // Agenda
  "Disponibilidade": "Availability", "Livre": "Free", "Indisponível": "Unavailable", "A partir de": "From", "A partir da hora": "From the hour", "A partir de…": "From…",
  "A partir de que horas?": "From what time?", "Hora": "Time", "Mês anterior": "Previous month", "Mês seguinte": "Next month",
  "Toque num dia para dizer quando está livre.": "Tap a day to say when you're free.", "Mês ainda vazio. Toque num dia para começar.": "Month still empty. Tap a day to start.",
  "Este dia já passou.": "This day has already passed.", "Nada aparece para reservar neste dia.": "Nothing shows up for booking on this day.",
  "Deslize para cima ou para baixo, ou toque numa hora.": "Swipe up or down, or tap a time.", "Preencher com a semana padrão": "Fill with the standard week",
  "Semana padrão": "Standard week", "Sim, substituir": "Yes, replace", "a partir das 06:00": "from 06:00",
  "Guardado. Quem reserva já vê estes dias.": "Saved. People booking can already see these days.",
  "Quem reserva vê horários de hora em hora, das 09:00 às 20:00.": "People booking see hourly times, from 09:00 to 20:00.",
  "Não consegui ler a agenda. Verifique a ligação e recarregue.": "I couldn't load the calendar. Check your connection and reload.",
  "Como é a sua semana tipo. Na Agenda, \"Preencher com a semana padrão\" usa isto.": "What your typical week looks like. In the Calendar, \"Fill with the standard week\" uses this.",
  "seg": "Mon", "ter": "Tue", "qua": "Wed", "qui": "Thu", "sex": "Fri", "sáb": "Sat", "dom": "Sun",
  // Pedidos
  "À espera de você": "Waiting for you", "Próximas": "Upcoming", "canceladas": "cancelled", "Pedido novo · à espera do sinal": "New request · waiting for deposit",
  "Recebi o sinal e confirmar": "Deposit received, confirm", "Libertar o horário": "Free up the time", "Cancelar o pedido": "Cancel the request",
  "Cancelar esta sessão": "Cancel this session", "Cancelar e devolver o sinal": "Cancel and refund the deposit", "Cancelar, o sinal fica": "Cancel, keep the deposit",
  "Motivo (opcional, só você vê)": "Reason (optional, only you see it)", "Sessão feita": "Session done", "Faltou (sinal ficou)": "No-show (deposit kept)",
  "Cancelada pela pessoa": "Cancelled by the person", "Cancelada por você": "Cancelled by you", "Libertada por você": "Freed up by you",
  "sem sinal, horário libertado": "no deposit, time freed up", "o sinal ainda não tinha chegado": "the deposit hadn't arrived yet", "Reembolso a fazer": "Refund to make",
  "Nada por agora. Quando alguém pedir uma sessão, aparece aqui.": "Nothing for now. When someone requests a session, it shows up here.",
  "Nenhuma sessão confirmada por agora.": "No confirmed sessions for now.", "Nenhuma sessão cancelada.": "No cancelled sessions.",
  "Apagar do histórico": "Delete from history", "Apagar esta sessão do histórico?": "Delete this session from history?",
  "Apagar esta sessão do histórico? O sinal que ficou deixa de contar nas contas do Dinheiro.": "Delete this session from history? The kept deposit stops counting in Money.",
  "Não consegui apagar tudo. Tente de novo.": "I couldn't delete everything. Please try again.",
  "Não consegui ler os pedidos agora.": "I couldn't load the requests right now.",
  "Não consegui ler os pedidos agora. Verifique a ligação; atualiza sozinho quando voltar.": "I couldn't load the requests right now. Check your connection; it updates by itself when it's back.",
  "Como correu?": "How did it go?",
  // Ajustes
  "Receber pedidos": "Take bookings", "Ligado: as pessoas veem os seus dias livres.": "On: people see your free days.",
  "Em pausa: ninguém consegue reservar. Nada é apagado.": "Paused: nobody can book. Nothing is deleted.",
  "Valores": "Prices", "Sessão": "Session", "sessão": "session", "sessões": "sessions", "Sessões": "Sessions", "avulsa (€)": "single (€)", "Pacote de 3 (€)": "Package of 3 (€)", "Pacote de 4 (€)": "Package of 4 (€)",
  "Massagem avulsa (€)": "Single massage (€)", "Soltar: 1 massagem + 1 meditação (€)": "Release: 1 massage + 1 meditation (€)", "Cuidar: 2 massagens + 3 meditações (€)": "Care: 2 massages + 3 meditations (€)",
  "Desconto de lançamento (%)": "Launch discount (%)", "Desconto válido até": "Discount valid until", "Preço 0: não aparece na reserva.": "Price 0: doesn't show on the booking page.",
  "Duração da": "Length of the", "(min)": "(min)", "Duração da massagem (min)": "Massage length (min)", "Tempo livre entre duas": "Free time between two",
  ", para chegar de um sítio ao outro.": ", to get from one place to the other.", "30 min": "30 min", "1 hora": "1 hour", "2 horas": "2 hours", "19h": "7 pm",
  "Pagamento": "Payment", "Sinal (€)": "Deposit (€)", "Sinal da massagem e dos pacotes com massagem (€)": "Deposit for massage and packages with massage (€)", "MB Way": "MB Way",
  "WhatsApp": "WhatsApp", "E-mail para avisos": "Email for alerts", "Regras": "Rules", "Cancelar sem custo até (horas antes)": "Cancel at no cost until (hours before)",
  "Validade do pacote (meses)": "Package validity (months)", "Suplemento em casa do cliente, por visita (€)": "At the client's home, extra per visit (€)",
  "Locais": "Places", "Onde aceita": "Where you work", ". Quem reserva só vê os marcados.": ". People booking only see the ticked ones.", "Adicionar local": "Add place", "Outro local": "Other place",
  "Ex.: Em casa do cliente": "E.g.: At the client's home", "Sugestões (um toque para acrescentar):": "Suggestions (tap to add):", "Ainda sem locais. Adicione o primeiro abaixo.": "No places yet. Add the first one below.",
  "No meu espaço": "In my space", "Parque ou natureza": "Park or nature", "Em sua casa (eu vou até você)": "At your home (I come to you)", "Em casa do cliente": "At the client's home",
  "Num parque ou ao ar livre": "In a park or outdoors", "Num lugar à sua escolha": "In a place of your choice", "Espaço interior tranquilo": "Quiet indoor space", "Casa do Ser": "Casa do Ser",
  "Moradas": "Addresses", "Rua, número, código postal": "Street, number, postcode",
  "Com morada, o local ganha o botão \"Como chegar\" na sua página e o botão \"Rota\" nas suas próximas sessões. Sem morada, aparece \"O ponto de encontro fica combinado na reserva\". Nunca ponha aqui a morada de um cliente.": "With an address, the place gets a \"Directions\" button on your page and a \"Route\" button in your upcoming sessions. Without one, it shows \"The meeting point is arranged when you book\". Never put a client's address here.",
  "Deslocações": "Travel", "Como se cobra": "How it's charged", "Acréscimo fixo": "Fixed extra", "Viagem paga pela pessoa (orçamento)": "Travel paid by the person (quote)",
  "Tempo que ocupa na agenda": "Time it takes in the calendar", "Só a folga normal": "Just the normal break", "1 hora antes e depois": "1 hour before and after", "Meio dia": "Half a day", "O dia inteiro": "The whole day",
  "Porto e o Norte": "Porto and the North", "Fora de Portugal": "Outside Portugal", "Madrid e outras cidades": "Madrid and other cities", "Tempo de deslocação": "Travel time",
  "Quando a sessão é em casa da pessoa, ela escolhe a zona na reserva. O acréscimo soma-se ao suplemento de ir a casa. \"A combinar\" e \"Viagem paga pela pessoa\" chegam-lhe como pedido, e o valor combina-se por mensagem antes do sinal.": "When the session is at the person's home, they choose the area when booking. The extra adds to the home-visit supplement. \"To be agreed\" and \"Travel paid by the person\" reach you as a request, and the amount is agreed by message before the deposit.",
  "Não consegui ler os ajustes. Verifique a ligação e recarregue.": "I couldn't load the settings. Check your connection and reload.", "Não consegui guardar. Tente de novo.": "I couldn't save. Please try again.",
  "Só você vê isto. Tudo fica guardado sozinho.": "Only you see this. Everything saves by itself.", "Área": "Field",
  "Decide a palavra que o painel usa: aula, consulta, treino ou sessão.": "Decides the word the dashboard uses: class, appointment, workout or session.",
  // Aulas de grupo
  "Aulas de grupo": "Group classes",
  "Aulas que dá noutros sítios (estúdios, ginásios, parques). Aparecem na sua página com um botão para marcar onde a pessoa paga: no estúdio, por mensagem ou aqui. Sem vagas nem contagens.": "Classes you teach elsewhere (studios, gyms, parks). They appear on your page with a button to book where the person pays: at the studio, by message or here. No spots or counts.",
  // Perfil
  "O que as pessoas veem na sua página. Guarda sozinho.": "What people see on your page. Saves by itself.", "Nome": "Name", "Cidade": "City", "O que faz (uma linha)": "What you do (one line)",
  "No NeuroMedit desde (ano)": "On NeuroMedit since (year)", "Sobre (2 ou 3 frases, na primeira pessoa)": "About (2 or 3 sentences, in the first person)",
  "O seu @ (neuromedit.com/@…)": "Your @ (neuromedit.com/@…)", "Letras minúsculas, números, ponto e _ (3 a 20).": "Lowercase letters, numbers, dot and _ (3 to 20).",
  "Esse @ já é de outra pessoa.": "That @ already belongs to someone else.", "Interesses": "Interests",
  "Guardado na sua página; a comunidade não foi atualizada.": "Saved on your page; the community wasn't updated.",
  "Guardado. Escolha um @ para a comunidade receber o seu perfil.": "Saved. Choose an @ so the community gets your profile.",
  "Não consegui ler o perfil agora.": "I couldn't load the profile right now.",
  "Foto": "Photo", "A sua foto": "Your photo", "Usar a foto da conta Google": "Use my Google account photo", "Escolher uma foto": "Choose a photo", "Escolher foto": "Choose photo", "Remover a foto": "Remove the photo",
  "Sem foto, a sua página mostra o símbolo do NeuroMedit.": "Without a photo, your page shows the NeuroMedit symbol.", "Preparando a foto…": "Preparing the photo…",
  "Essa imagem é grande demais. Tente outra.": "That image is too big. Try another.", "Não consegui abrir essa imagem. Tente outra.": "I couldn't open that image. Try another.",
  "Não consegui ler essa imagem. Tente um JPEG ou PNG.": "I couldn't read that image. Try a JPEG or PNG.",
  "Depoimentos": "Testimonials", "O que as pessoas escreveram sobre as suas": "What people wrote about your",
  ". Só palavras reais, e só com a autorização de quem as escreveu. Aparecem na sua página pública.": ". Only real words, and only with permission from whoever wrote them. They appear on your public page.",
  "Adicionar depoimento": "Add testimonial", "O que escreveram": "What they wrote", "Quem escreveu": "Who wrote it", "Nome ou iniciais": "Name or initials", "Quando": "When",
  "Escreva o que a pessoa disse.": "Write what the person said.", "Falta quem escreveu. Pode ser só as iniciais.": "Who wrote it is missing. Initials are fine.",
  "Ainda nenhum. A sua página mostra uma frase a dizer que os primeiros aparecem depois.": "None yet. Your page shows a sentence saying the first ones appear later.",
  "1 depoimento à espera da sua aprovação": "1 testimonial waiting for your approval", "Aprovar e mostrar na página": "Approve and show on the page",
  "Recusar este depoimento? Ele é apagado.": "Reject this testimonial? It will be deleted.",
  "Perguntas na sua página": "Questions on your page", "Quem visita a sua página pode fazer uma pergunta. Ela só aparece a todos depois de você responder.": "Visitors to your page can ask a question. It only shows to everyone after you answer.",
  "Nenhuma pergunta à espera.": "No questions waiting.", "A sua resposta": "Your answer", "Responder e mostrar na página": "Answer and show on the page", "Apagar esta pergunta?": "Delete this question?",
  // Dinheiro
  "A visão de hoje": "Today's vision", "Só o que entrou. Sem despesas.": "Only what came in. No expenses.", "entrou neste mês": "came in this month",
  "Pago na hora": "Paid on the day", "Sinais que ficaram": "Kept deposits", "Sinais recebidos e já devolvidos": "Deposits received and already refunded",
  "Ainda por receber": "Still to receive", "Restante das sessões confirmadas": "Remaining from confirmed sessions", "Confirmadas, ainda por fazer": "Confirmed, not yet done",
  "Pacotes vendidos": "Packages sold", "Ainda não há sessões neste mês.": "No sessions this month yet.",
  // Gestão (Lucas)
  "Perfis à espera de aprovação": "Profiles waiting for approval", "Pedir alterações": "Ask for changes", "Enviar pedido de alterações": "Send change request",
  "O que falta ou deve mudar (a pessoa lê isto no painel dela)": "What's missing or should change (the person reads this in their dashboard)",
  "Ainda não há professores. Quando alguém criar uma página, ou entrar com um convite, aparece aqui.": "No teachers yet. When someone creates a page, or signs in with an invite, they show up here.",
  "Não consegui ler os professores agora.": "I couldn't load the teachers right now.", "Mover para a lixeira": "Move to bin", "Apagar para sempre": "Delete forever",
  "Adicionar um professor": "Add a teacher", "E-mail Google da pessoa": "The person's Google email", "Sobre a pessoa (duas ou três frases)": "About the person (two or three sentences)",
  "Reserve uma página para o e-mail da pessoa. Quando ela entrar com esse e-mail Google, a página passa a ser dela, já aprovada. Até lá não é pública.": "Reserve a page for the person's email. When they sign in with that Google email, the page becomes theirs, already approved. Until then it isn't public.",
  "Reservar a página": "Reserve the page", "Editar foto e textos": "Edit photo and texts", "Remover o convite": "Remove the invite", "À espera de entrarem": "Waiting for them to sign in",
  "Escreva o e-mail Google da pessoa.": "Write the person's Google email.", "Falta o nome.": "The name is missing.", "Não consegui reservar. Tente de novo.": "I couldn't reserve it. Please try again.",
  "Convite atualizado.": "Invite updated.", "Página reservada. Diga à pessoa para entrar em neuromedit.com/profissional com esse e-mail Google.": "Page reserved. Tell the person to sign in at neuromedit.com/profissional with that Google email.",
  "Só com autorização escrita da pessoa. A foto é cortada ao centro.": "Only with the person's written permission. The photo is cropped to the centre.",
  "Foto pronta. Fica guardada ao reservar a página.": "Photo ready. It's saved when you reserve the page.", "Não consegui. Tente de novo.": "That didn't work. Please try again.",
  "Avisos": "Alerts", "Lucas": "Lucas"
};

// Textos com números ou nomes no meio.
const PADROES = [
  [/^(\d+) depoimentos à espera da sua aprovação$/, "$1 testimonials waiting for your approval"],
  [/^(.+): a partir de que horas$/, "$1: from what time"],
  [/^(\d+) livres · (\d+) a partir de certa hora · (\d+) indisponíveis$/, "$1 free · $2 from a certain time · $3 unavailable"],
  [/^Limpar o histórico \((\d+)\)$/, "Clear history ($1)"],
  [/^Apagar (\d+) sessões do histórico\?(.*)$/, "Delete $1 sessions from history?$2"],
  [/^O Lucas pediu: "(.*)"$/s, "Lucas asked: \"$1\""],
  [/^Quem reserva vê horários de hora em hora, das (\d\d:\d\d) às 21:00\.$/, "People booking see hourly times, from $1 to 21:00."],
  [/^Rota até (.+), no Google Maps$/, "Route to $1, on Google Maps"],
  [/^Remover o convite para (.+)\? A página reservada deixa de existir\.$/, "Remove the invite for $1? The reserved page will no longer exist."],
  [/^Retirar a página de (.+)\? Deixa de ser pública e de aceitar reservas\. Pode restaurá-la na lixeira\.$/, "Withdraw $1's page? It stops being public and taking bookings. You can restore it from the bin."],
  [/^Apagar para sempre a página de (.+), com a agenda\? Não há volta\. Os pedidos de sessão já feitos ficam como estão\.$/, "Delete $1's page forever, with the calendar? There's no going back. Session requests already made stay as they are."],
  [/^O que (.+) deve mudar$/, "What $1 should change"],
  [/^Todos os dias de (\S+) a partir de hoje passam a seguir a sua semana padrão\. O que já tinha marcado nesses dias é substituído\.$/, "Every day of $1 from today will follow your standard week. What you had set on those days is replaced."],
  [/^livre a partir das (\d+) horas$/, "free from $1:00"],
  [/^neuromedit\.com\/@(\S+) está livre\. Guarda sozinho\.$/, "neuromedit.com/@$1 is available. Saves by itself."],
  [/^O seu endereço: (.+)$/, "Your address: $1"],
  [/^· pacote de (\d+)$/, "· package of $1"]
];

function traduzir(s) {
  const nucleo = s.trim();
  if (!nucleo) return null;
  let t = EN[nucleo];
  if (t == null) for (const [re, para] of PADROES) if (re.test(nucleo)) { t = nucleo.replace(re, para); break; }
  if (t == null || t === nucleo) return null;
  return s.replace(nucleo, t);
}
const ATRIBUTOS = ["placeholder", "aria-label", "title"];
function percorrer(raiz) {
  if (raiz.nodeType === 3) { const t = traduzir(raiz.nodeValue); if (t != null) raiz.nodeValue = t; return; }
  if (raiz.nodeType !== 1 || raiz.closest?.("script,style,textarea,[data-sem-traducao]")) return;
  ATRIBUTOS.forEach((a) => { const v = raiz.getAttribute(a); if (v) { const t = traduzir(v); if (t != null) raiz.setAttribute(a, t); } });
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n = w.nextNode();
  while (n) {
    if (n.nodeType === 3) { if (!n.parentElement?.closest("script,style,textarea,[data-sem-traducao]")) { const t = traduzir(n.nodeValue); if (t != null) n.nodeValue = t; } }
    else ATRIBUTOS.forEach((a) => { const v = n.getAttribute(a); if (v) { const t = traduzir(v); if (t != null) n.setAttribute(a, t); } });
    n = w.nextNode();
  }
}

if (lingua() !== "pt") {
  document.documentElement.lang = lingua();
  const ir = () => {
    percorrer(document.body);
    new MutationObserver((ms) => ms.forEach((m) => {
      if (m.type === "characterData") percorrer(m.target);
      else if (m.type === "attributes") percorrer(m.target);
      else m.addedNodes.forEach(percorrer);
    })).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ir, { once: true }); else ir();
}
recarregarAoMudar();
