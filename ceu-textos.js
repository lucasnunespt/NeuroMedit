/* ==========================================================
   ceu-textos.js — os textos dos seis mapas do céu do nascimento.
   Ficam aqui, e não nos translations-*.js, porque esses carregam em todas as páginas
   e estes só fazem falta quando alguém abre o céu. O pt-BR é a língua canónica.
   O hindi (hi) existe só no mapa indiano: não é uma língua do site.
   ========================================================== */
const L = (s) => s.split("|");

const pt = {
  titulo: "O céu do seu nascimento", ou: "ou", fase: "A Lua naquele dia", mapa: "Mapa", creditos: L("Lua|Figuras|Estrelas|Cidades"),
  mapas: { ocidental: "Ocidental", chines: "Chinês", asteca: "Asteca", maia: "Maia", indiano: "Indiano", egipcio: "Egípcio" },
  tradicao: "O significado é tradição: serve para se perguntar, não para se definir.",
  ocidental: { sol: "Sol", lua: "Lua", asc: "Ascendente", perto: "quase {s}", mudou: "mudou de signo nesse dia", passa: "O Sol chega aqui por volta de {d}", verEstrelas: "Ver as estrelas de verdade", verFigura: "Ver a figura", roda: "Os doze signos. Arraste para o lado.", notaCurta: "Astronomia e tradição",
    nota: "A posição dos astros é astronomia. A ciência não mostrou que ela descreva a personalidade. O signo é uma divisão do ano em doze partes, por isso não coincide com a constelação de mesmo nome." },
  chines: { ano: "Ano", mes: "Mês", hora: "Hora", anoDe: "Ano chinês de {a}", mesOnde: "O animal do mês, pela posição do Sol", horaOnde: "O animal da hora, {h}", anos: "Anos de {l}", roda: "Os doze animais. Arraste para o lado.", notaCurta: "Calendário e tradição",
    animais: L("Rato|Boi|Tigre|Coelho|Dragão|Serpente|Cavalo|Cabra|Macaco|Galo|Cão|Porco"), elementos: L("Madeira|Fogo|Terra|Metal|Água"),
    nota: "O ano chinês começa no Ano Novo Lunar, entre 21 de janeiro e 20 de fevereiro. Cada ano junta um animal e um de cinco elementos, e a mesma combinação só volta ao fim de 60 anos." },
  meso: { dia: "Dia", trezena: "Trezena", volta: "O seu dia volta em {d}", eHoje: "É hoje", proximo: "O próximo é {d}", trezenaOnde: "Abre os 13 dias onde o seu é o número {n}", roda: "Os vinte sinais. Arraste para o lado.", notaCurta: "Calendário e tradição",
    nota: "Vinte sinais juntam-se a treze números, e a mesma combinação só volta ao fim de 260 dias. É uma conta de dias: não depende dos astros. O dia aqui vai de meia-noite a meia-noite; os antigos podiam contá-lo de outra forma. As figuras são ilustrações, não os glifos originais." },
  asteca: { nota: "Entre os astecas chamava-se tonalpohualli, a conta dos dias. A ligação ao nosso calendário segue a correlação de Alfonso Caso.",
    signos: L("Crocodilo|Vento|Casa|Lagarto|Serpente|Morte|Cervo|Coelho|Água|Cão|Macaco|Erva|Junco|Jaguar|Águia|Abutre|Movimento|Sílex|Chuva|Flor") },
  maia: { nota: "Entre os maias chama-se tzolk’in, ou chol q’ij em k’iche’, e continua vivo nas terras altas da Guatemala. A barra vale cinco e o ponto vale um. Os cinco números são a conta longa (correlação GMT). Vários sinais têm mais de um sentido; aqui está um deles.",
    signos: L("Nenúfar|Vento|Noite|Rede|Serpente|Morte|Cervo|Estrela|Água|Cão|Macaco|Caminho|Milho|Jaguar|Águia|Coruja|Terra|Obsidiana|Tempestade|Sol") },
  indiano: { sol: "Sol", lua: "Lua", asc: "Ascendente", casa: "Casa da Lua", perto: "quase {s}", mudou: "mudou nesse dia", casaMudou: "sem a hora, pode ser uma ou outra", casaOnde: "casa {n} de 27, {q}.º quarto", roda: "Os doze signos indianos. Arraste para o lado.", notaCurta: "Astronomia e tradição", voltar: "Voltar ao português",
    signos: L("Carneiro|Touro|Casal|Caranguejo|Leão|Donzela|Balança|Escorpião|Arco|Makara|Pote|Peixes"),
    casas: L("Cabeça de cavalo|Ventre|Chama|Carro|Cabeça de cervo|Lágrima|Aljava|Flor|Serpente|Trono|Cama|Cama|Mão|Joia|Broto|Arco do triunfo|Lótus|Guarda-sol|Raízes|Leque|Presa de elefante|Ouvido|Tambor|Círculo vazio|Espada|Serpente da água|Peixe"),
    nota: "São os mesmos astros do mapa ocidental, contados a partir das estrelas e não das estações. As duas contas já se afastaram cerca de 24 graus, por isso o signo costuma recuar um. Na Índia, o signo principal é o da Lua, que passa por 27 casas; várias têm mais do que um símbolo, e aqui está um deles. Conta de Lahiri." },
  egipcio: { dia: "Dia", mes: "Mês", decano: "Decano", estacao: "Estação", diaMes: "{d} de {m}", anoDe: "ano {a}", decanoTitulo: "{n}.º decano", decanoOnde: "Os dez dias de {a} a {b} de {m}\num de 36 grupos de estrelas", extraOnde: "Dia {n} dos que ficam fora dos meses", mesOnde: "{m} · mês {n} de 12", roda: "Os doze meses egípcios. Arraste para o lado.", notaCurta: "Calendário e tradição",
    signos: L("Thoth|Barca de Opet|Hathor|Osíris|Trigo|Fogo|Faraó|Renenutet|Khonsu|Festa do Vale|Ipet|Nascimento de Rá"), estacoes: L("A Cheia|O Brotar|A Colheita"), estacoesOnde: L("Akhet · o Nilo cobre os campos|Peret · a terra reaparece e semeia-se|Shemu · o tempo seco"), dias: L("Osíris|Hórus|Set|Ísis|Néftis|O dia a mais"),
    nota: "O ano egípcio tinha 12 meses de 30 dias, três estações ligadas ao Nilo e cinco dias a mais, o nascimento de cinco deuses. Cada dez dias tinham o seu decano, um de 36 grupos de estrelas. As datas seguem o calendário copta, que continua esse ano até hoje. O zodíaco dos 12 deuses que circula na internet é uma construção moderna, por isso não está aqui." }
};

const en = {
  titulo: "The sky of your birth", ou: "or", fase: "The Moon that day", mapa: "Map", creditos: L("Moon|Figures|Stars|Cities"),
  mapas: { ocidental: "Western", chines: "Chinese", asteca: "Aztec", maia: "Maya", indiano: "Indian", egipcio: "Egyptian" },
  tradicao: "The meaning is tradition: it is there to ask yourself questions, not to define you.",
  ocidental: { sol: "Sun", lua: "Moon", asc: "Ascendant", perto: "almost {s}", mudou: "changed sign that day", passa: "The Sun arrives here around {d}", verEstrelas: "See the real stars", verFigura: "See the figure", roda: "The twelve signs. Drag sideways.", notaCurta: "Astronomy and tradition",
    nota: "The position of the planets is astronomy. Science has not shown that it describes personality. A sign is one of twelve divisions of the year, so it does not match the constellation of the same name." },
  chines: { ano: "Year", mes: "Month", hora: "Hour", anoDe: "Chinese year of {a}", mesOnde: "The animal of the month, by the Sun’s position", horaOnde: "The animal of the hour, {h}", anos: "Years {l}", roda: "The twelve animals. Drag sideways.", notaCurta: "Calendar and tradition",
    animais: L("Rat|Ox|Tiger|Rabbit|Dragon|Snake|Horse|Goat|Monkey|Rooster|Dog|Pig"), elementos: L("Wood|Fire|Earth|Metal|Water"),
    nota: "The Chinese year begins at the Lunar New Year, between 21 January and 20 February. Each year pairs an animal with one of five elements, and the same pair only returns after 60 years." },
  meso: { dia: "Day", trezena: "Trecena", volta: "Your day returns on {d}", eHoje: "It’s today", proximo: "The next one is {d}", trezenaOnde: "Opens the 13 days where yours is number {n}", roda: "The twenty signs. Drag sideways.", notaCurta: "Calendar and tradition",
    nota: "Twenty signs combine with thirteen numbers, and the same pair only returns after 260 days. It is a count of days: it does not depend on the stars. Here the day runs from midnight to midnight; the ancients may have counted it differently. The figures are illustrations, not the original glyphs." },
  asteca: { nota: "The Aztecs called it tonalpohualli, the count of days. The link to our calendar follows Alfonso Caso’s correlation.",
    signos: L("Crocodile|Wind|House|Lizard|Serpent|Death|Deer|Rabbit|Water|Dog|Monkey|Grass|Reed|Jaguar|Eagle|Vulture|Movement|Flint|Rain|Flower") },
  maia: { nota: "The Maya call it tzolk’in, or chol q’ij in K’iche’, and it is still alive in the Guatemalan highlands. A bar is five and a dot is one. The five numbers are the long count (GMT correlation). Several signs have more than one meaning; this is one of them.",
    signos: L("Water lily|Wind|Night|Net|Serpent|Death|Deer|Star|Water|Dog|Monkey|Path|Maize|Jaguar|Eagle|Owl|Earth|Obsidian|Storm|Sun") },
  indiano: { sol: "Sun", lua: "Moon", asc: "Ascendant", casa: "Lunar mansion", perto: "almost {s}", mudou: "changed that day", casaMudou: "without the time, it could be either", casaOnde: "mansion {n} of 27, quarter {q}", roda: "The twelve Indian signs. Drag sideways.", notaCurta: "Astronomy and tradition", voltar: "Back to English",
    signos: L("Ram|Bull|Couple|Crab|Lion|Maiden|Scales|Scorpion|Bow|Makara|Pot|Fishes"),
    casas: L("Horse’s head|Womb|Flame|Cart|Deer’s head|Teardrop|Quiver|Flower|Serpent|Throne|Bed|Bed|Hand|Jewel|Sprout|Triumphal arch|Lotus|Parasol|Roots|Fan|Elephant tusk|Ear|Drum|Empty circle|Sword|Water serpent|Fish"),
    nota: "The same Sun and Moon as the Western map, counted from the stars instead of the seasons. The two counts have drifted about 24 degrees apart, so the sign usually moves back by one. In India the main sign is the Moon’s, which passes through 27 mansions; several have more than one symbol, and this is one of them. Lahiri reckoning." },
  egipcio: { dia: "Day", mes: "Month", decano: "Decan", estacao: "Season", diaMes: "{d} {m}", anoDe: "year {a}", decanoTitulo: "Decan {n}", decanoOnde: "The ten days from {a} to {b} {m}\none of 36 groups of stars", extraOnde: "Day {n} of those outside the months", mesOnde: "{m} · month {n} of 12", roda: "The twelve Egyptian months. Drag sideways.", notaCurta: "Calendar and tradition",
    signos: L("Thoth|Barque of Opet|Hathor|Osiris|Wheat|Fire|Pharaoh|Renenutet|Khonsu|Feast of the Valley|Ipet|Birth of Ra"), estacoes: L("The Flood|The Sprouting|The Harvest"), estacoesOnde: L("Akhet · the Nile covers the fields|Peret · the land returns and is sown|Shemu · the dry season"), dias: L("Osiris|Horus|Set|Isis|Nephthys|The extra day"),
    nota: "The Egyptian year had 12 months of 30 days, three seasons tied to the Nile and five extra days, the births of five gods. Every ten days had its decan, one of 36 groups of stars. The dates follow the Coptic calendar, which continues that year to this day. The zodiac of 12 gods found online is a modern construction, so it is not here." }
};

const es = {
  titulo: "El cielo de tu nacimiento", ou: "o", fase: "La Luna aquel día", mapa: "Mapa", creditos: L("Luna|Figuras|Estrellas|Ciudades"),
  mapas: { ocidental: "Occidental", chines: "Chino", asteca: "Azteca", maia: "Maya", indiano: "Indio", egipcio: "Egipcio" },
  tradicao: "El significado es tradición: sirve para preguntarte, no para definirte.",
  ocidental: { sol: "Sol", lua: "Luna", asc: "Ascendente", perto: "casi {s}", mudou: "cambió de signo ese día", passa: "El Sol llega aquí hacia el {d}", verEstrelas: "Ver las estrellas de verdad", verFigura: "Ver la figura", roda: "Los doce signos. Arrastra hacia un lado.", notaCurta: "Astronomía y tradición",
    nota: "La posición de los astros es astronomía. La ciencia no ha mostrado que describa la personalidad. El signo es una división del año en doce partes, por eso no coincide con la constelación del mismo nombre." },
  chines: { ano: "Año", mes: "Mes", hora: "Hora", anoDe: "Año chino de {a}", mesOnde: "El animal del mes, por la posición del Sol", horaOnde: "El animal de la hora, {h}", anos: "Años {l}", roda: "Los doce animales. Arrastra hacia un lado.", notaCurta: "Calendario y tradición",
    animais: L("Rata|Buey|Tigre|Conejo|Dragón|Serpiente|Caballo|Cabra|Mono|Gallo|Perro|Cerdo"), elementos: L("Madera|Fuego|Tierra|Metal|Agua"),
    nota: "El año chino empieza en el Año Nuevo Lunar, entre el 21 de enero y el 20 de febrero. Cada año une un animal y uno de cinco elementos, y la misma combinación solo vuelve a los 60 años." },
  meso: { dia: "Día", trezena: "Trecena", volta: "Tu día vuelve el {d}", eHoje: "Es hoy", proximo: "El próximo es el {d}", trezenaOnde: "Abre los 13 días donde el tuyo es el número {n}", roda: "Los veinte signos. Arrastra hacia un lado.", notaCurta: "Calendario y tradición",
    nota: "Veinte signos se unen a trece números, y la misma combinación solo vuelve a los 260 días. Es una cuenta de días: no depende de los astros. Aquí el día va de medianoche a medianoche; los antiguos podían contarlo de otra forma. Las figuras son ilustraciones, no los glifos originales." },
  asteca: { nota: "Los aztecas la llamaban tonalpohualli, la cuenta de los días. El enlace con nuestro calendario sigue la correlación de Alfonso Caso.",
    signos: L("Cocodrilo|Viento|Casa|Lagartija|Serpiente|Muerte|Venado|Conejo|Agua|Perro|Mono|Hierba|Caña|Jaguar|Águila|Buitre|Movimiento|Pedernal|Lluvia|Flor") },
  maia: { nota: "Los mayas la llaman tzolk’in, o chol q’ij en k’iche’, y sigue viva en las tierras altas de Guatemala. La barra vale cinco y el punto vale uno. Los cinco números son la cuenta larga (correlación GMT). Varios signos tienen más de un sentido; este es uno de ellos.",
    signos: L("Nenúfar|Viento|Noche|Red|Serpiente|Muerte|Venado|Estrella|Agua|Perro|Mono|Camino|Maíz|Jaguar|Águila|Búho|Tierra|Obsidiana|Tormenta|Sol") },
  indiano: { sol: "Sol", lua: "Luna", asc: "Ascendente", casa: "Casa de la Luna", perto: "casi {s}", mudou: "cambió ese día", casaMudou: "sin la hora, puede ser una u otra", casaOnde: "casa {n} de 27, cuarto {q}", roda: "Los doce signos indios. Arrastra hacia un lado.", notaCurta: "Astronomía y tradición", voltar: "Volver al español",
    signos: L("Carnero|Toro|Pareja|Cangrejo|León|Doncella|Balanza|Escorpión|Arco|Makara|Cántaro|Peces"),
    casas: L("Cabeza de caballo|Vientre|Llama|Carro|Cabeza de ciervo|Lágrima|Carcaj|Flor|Serpiente|Trono|Cama|Cama|Mano|Joya|Brote|Arco de triunfo|Loto|Parasol|Raíces|Abanico|Colmillo de elefante|Oído|Tambor|Círculo vacío|Espada|Serpiente de agua|Pez"),
    nota: "Son los mismos astros del mapa occidental, contados desde las estrellas y no desde las estaciones. Las dos cuentas ya se han separado unos 24 grados, por eso el signo suele retroceder uno. En la India, el signo principal es el de la Luna, que pasa por 27 casas; varias tienen más de un símbolo, y este es uno de ellos. Cómputo de Lahiri." },
  egipcio: { dia: "Día", mes: "Mes", decano: "Decano", estacao: "Estación", diaMes: "{d} de {m}", anoDe: "año {a}", decanoTitulo: "Decano {n}", decanoOnde: "Los diez días del {a} al {b} de {m}\nuno de 36 grupos de estrellas", extraOnde: "Día {n} de los que quedan fuera de los meses", mesOnde: "{m} · mes {n} de 12", roda: "Los doce meses egipcios. Arrastra hacia un lado.", notaCurta: "Calendario y tradición",
    signos: L("Thot|Barca de Opet|Hathor|Osiris|Trigo|Fuego|Faraón|Renenutet|Jonsu|Fiesta del Valle|Ipet|Nacimiento de Ra"), estacoes: L("La Crecida|El Brote|La Cosecha"), estacoesOnde: L("Akhet · el Nilo cubre los campos|Peret · la tierra reaparece y se siembra|Shemu · el tiempo seco"), dias: L("Osiris|Horus|Set|Isis|Neftis|El día de más"),
    nota: "El año egipcio tenía 12 meses de 30 días, tres estaciones ligadas al Nilo y cinco días de más, el nacimiento de cinco dioses. Cada diez días tenían su decano, uno de 36 grupos de estrellas. Las fechas siguen el calendario copto, que continúa ese año hasta hoy. El zodiaco de los 12 dioses que circula en internet es una construcción moderna, por eso no está aquí." }
};

const it = {
  titulo: "Il cielo della tua nascita", ou: "o", fase: "La Luna quel giorno", mapa: "Mappa", creditos: L("Luna|Figure|Stelle|Città"),
  mapas: { ocidental: "Occidentale", chines: "Cinese", asteca: "Azteca", maia: "Maya", indiano: "Indiana", egipcio: "Egizia" },
  tradicao: "Il significato è tradizione: serve per farsi domande, non per definirsi.",
  ocidental: { sol: "Sole", lua: "Luna", asc: "Ascendente", perto: "quasi {s}", mudou: "ha cambiato segno quel giorno", passa: "Il Sole arriva qui intorno al {d}", verEstrelas: "Vedi le stelle vere", verFigura: "Vedi la figura", roda: "I dodici segni. Trascina di lato.", notaCurta: "Astronomia e tradizione",
    nota: "La posizione degli astri è astronomia. La scienza non ha mostrato che descriva la personalità. Il segno è una divisione dell’anno in dodici parti, perciò non coincide con la costellazione dallo stesso nome." },
  chines: { ano: "Anno", mes: "Mese", hora: "Ora", anoDe: "Anno cinese {a}", mesOnde: "L’animale del mese, secondo la posizione del Sole", horaOnde: "L’animale dell’ora, {h}", anos: "Anni {l}", roda: "I dodici animali. Trascina di lato.", notaCurta: "Calendario e tradizione",
    animais: L("Topo|Bue|Tigre|Coniglio|Drago|Serpente|Cavallo|Capra|Scimmia|Gallo|Cane|Maiale"), elementos: L("Legno|Fuoco|Terra|Metallo|Acqua"),
    nota: "L’anno cinese comincia con il Capodanno lunare, tra il 21 gennaio e il 20 febbraio. Ogni anno unisce un animale e uno di cinque elementi, e la stessa combinazione torna solo dopo 60 anni." },
  meso: { dia: "Giorno", trezena: "Tredicina", volta: "Il tuo giorno torna il {d}", eHoje: "È oggi", proximo: "Il prossimo è il {d}", trezenaOnde: "Apre i 13 giorni in cui il tuo è il numero {n}", roda: "I venti segni. Trascina di lato.", notaCurta: "Calendario e tradizione",
    nota: "Venti segni si uniscono a tredici numeri, e la stessa combinazione torna solo dopo 260 giorni. È un conto dei giorni: non dipende dagli astri. Qui il giorno va da mezzanotte a mezzanotte; gli antichi potevano contarlo in altro modo. Le figure sono illustrazioni, non i glifi originali." },
  asteca: { nota: "Gli aztechi lo chiamavano tonalpohualli, il conto dei giorni. Il legame con il nostro calendario segue la correlazione di Alfonso Caso.",
    signos: L("Coccodrillo|Vento|Casa|Lucertola|Serpente|Morte|Cervo|Coniglio|Acqua|Cane|Scimmia|Erba|Canna|Giaguaro|Aquila|Avvoltoio|Movimento|Selce|Pioggia|Fiore") },
  maia: { nota: "I maya lo chiamano tzolk’in, o chol q’ij in k’iche’, ed è ancora vivo negli altipiani del Guatemala. La barra vale cinque e il punto vale uno. I cinque numeri sono il lungo computo (correlazione GMT). Diversi segni hanno più di un significato; questo è uno di essi.",
    signos: L("Ninfea|Vento|Notte|Rete|Serpente|Morte|Cervo|Stella|Acqua|Cane|Scimmia|Cammino|Mais|Giaguaro|Aquila|Gufo|Terra|Ossidiana|Tempesta|Sole") },
  indiano: { sol: "Sole", lua: "Luna", asc: "Ascendente", casa: "Casa della Luna", perto: "quasi {s}", mudou: "è cambiato quel giorno", casaMudou: "senza l’ora, può essere l’una o l’altra", casaOnde: "casa {n} di 27, quarto {q}", roda: "I dodici segni indiani. Trascina di lato.", notaCurta: "Astronomia e tradizione", voltar: "Torna all’italiano",
    signos: L("Montone|Toro|Coppia|Granchio|Leone|Fanciulla|Bilancia|Scorpione|Arco|Makara|Vaso|Pesci"),
    casas: L("Testa di cavallo|Grembo|Fiamma|Carro|Testa di cervo|Lacrima|Faretra|Fiore|Serpente|Trono|Letto|Letto|Mano|Gioiello|Germoglio|Arco di trionfo|Loto|Parasole|Radici|Ventaglio|Zanna di elefante|Orecchio|Tamburo|Cerchio vuoto|Spada|Serpente d’acqua|Pesce"),
    nota: "Sono gli stessi astri della mappa occidentale, contati dalle stelle e non dalle stagioni. I due conti si sono già allontanati di circa 24 gradi, perciò il segno di solito arretra di uno. In India il segno principale è quello della Luna, che passa per 27 case; diverse hanno più di un simbolo, e questo è uno di essi. Computo di Lahiri." },
  egipcio: { dia: "Giorno", mes: "Mese", decano: "Decano", estacao: "Stagione", diaMes: "{d} {m}", anoDe: "anno {a}", decanoTitulo: "Decano {n}", decanoOnde: "I dieci giorni dal {a} al {b} {m}\nuno di 36 gruppi di stelle", extraOnde: "Giorno {n} di quelli fuori dai mesi", mesOnde: "{m} · mese {n} di 12", roda: "I dodici mesi egizi. Trascina di lato.", notaCurta: "Calendario e tradizione",
    signos: L("Thot|Barca di Opet|Hathor|Osiride|Grano|Fuoco|Faraone|Renenutet|Khonsu|Festa della Valle|Ipet|Nascita di Ra"), estacoes: L("La Piena|Il Germoglio|Il Raccolto"), estacoesOnde: L("Akhet · il Nilo copre i campi|Peret · la terra riappare e si semina|Shemu · il tempo secco"), dias: L("Osiride|Horus|Set|Iside|Nefti|Il giorno in più"),
    nota: "L’anno egizio aveva 12 mesi di 30 giorni, tre stagioni legate al Nilo e cinque giorni in più, la nascita di cinque dèi. Ogni dieci giorni avevano il loro decano, uno di 36 gruppi di stelle. Le date seguono il calendario copto, che continua quell’anno fino a oggi. Lo zodiaco dei 12 dèi che circola in rete è una costruzione moderna, perciò non è qui." }
};

const ru = {
  titulo: "Небо вашего рождения", ou: "или", fase: "Луна в тот день", mapa: "Карта", creditos: L("Луна|Фигуры|Звёзды|Города"),
  mapas: { ocidental: "Западная", chines: "Китайская", asteca: "Ацтекская", maia: "Майя", indiano: "Индийская", egipcio: "Египетская" },
  tradicao: "Значение — это традиция: она помогает задавать себе вопросы, а не определять себя.",
  ocidental: { sol: "Солнце", lua: "Луна", asc: "Асцендент", perto: "почти {s}", mudou: "в тот день знак сменился", passa: "Солнце приходит сюда около {d}", verEstrelas: "Увидеть настоящие звёзды", verFigura: "Увидеть фигуру", roda: "Двенадцать знаков. Проведите в сторону.", notaCurta: "Астрономия и традиция",
    nota: "Положение светил — это астрономия. Наука не показала, что оно описывает характер. Знак — одна из двенадцати частей года, поэтому он не совпадает с одноимённым созвездием." },
  chines: { ano: "Год", mes: "Месяц", hora: "Час", anoDe: "Китайский год {a}", mesOnde: "Животное месяца, по положению Солнца", horaOnde: "Животное часа, {h}", anos: "Годы: {l}", roda: "Двенадцать животных. Проведите в сторону.", notaCurta: "Календарь и традиция",
    animais: L("Крыса|Бык|Тигр|Кролик|Дракон|Змея|Лошадь|Коза|Обезьяна|Петух|Собака|Свинья"), elementos: L("Дерево|Огонь|Земля|Металл|Вода"),
    nota: "Китайский год начинается в лунный Новый год, между 21 января и 20 февраля. Каждый год соединяет животное и одну из пяти стихий, и то же сочетание возвращается только через 60 лет." },
  meso: { dia: "День", trezena: "Тресена", volta: "Ваш день вернётся {d}", eHoje: "Это сегодня", proximo: "Следующий — {d}", trezenaOnde: "Открывает 13 дней, где ваш — под номером {n}", roda: "Двадцать знаков. Проведите в сторону.", notaCurta: "Календарь и традиция",
    nota: "Двадцать знаков соединяются с тринадцатью числами, и то же сочетание возвращается только через 260 дней. Это счёт дней: от светил он не зависит. Здесь день идёт от полуночи до полуночи; древние могли считать иначе. Фигуры — иллюстрации, а не подлинные глифы." },
  asteca: { nota: "У ацтеков он назывался тональпоуалли, счёт дней. Связь с нашим календарём — по корреляции Альфонсо Касо.",
    signos: L("Крокодил|Ветер|Дом|Ящерица|Змея|Смерть|Олень|Кролик|Вода|Собака|Обезьяна|Трава|Тростник|Ягуар|Орёл|Гриф|Движение|Кремень|Дождь|Цветок") },
  maia: { nota: "Майя называют его цолькин, а на языке киче — чоль-ких, и он до сих пор жив в горах Гватемалы. Черта означает пять, точка — один. Пять чисел — это длинный счёт (корреляция GMT). У многих знаков несколько значений; здесь одно из них.",
    signos: L("Кувшинка|Ветер|Ночь|Сеть|Змея|Смерть|Олень|Звезда|Вода|Собака|Обезьяна|Путь|Кукуруза|Ягуар|Орёл|Сова|Земля|Обсидиан|Гроза|Солнце") },
  indiano: { sol: "Солнце", lua: "Луна", asc: "Асцендент", casa: "Дом Луны", perto: "почти {s}", mudou: "сменился в тот день", casaMudou: "без времени рождения возможны оба", casaOnde: "дом {n} из 27, четверть {q}", roda: "Двенадцать индийских знаков. Проведите в сторону.", notaCurta: "Астрономия и традиция", voltar: "Вернуться к русскому",
    signos: L("Баран|Бык|Пара|Краб|Лев|Дева|Весы|Скорпион|Лук|Макара|Кувшин|Рыбы"),
    casas: L("Голова коня|Лоно|Пламя|Повозка|Голова оленя|Слеза|Колчан|Цветок|Змея|Трон|Ложе|Ложе|Рука|Драгоценность|Росток|Триумфальная арка|Лотос|Зонт от солнца|Корни|Веер|Бивень слона|Ухо|Барабан|Пустой круг|Меч|Водяной змей|Рыба"),
    nota: "Это те же светила, что и на западной карте, но отсчёт идёт от звёзд, а не от времён года. Два отсчёта уже разошлись примерно на 24 градуса, поэтому знак обычно сдвигается на один назад. В Индии главный знак — лунный; Луна проходит 27 домов, у многих несколько символов, здесь один из них. Отсчёт Лахири." },
  egipcio: { dia: "День", mes: "Месяц", decano: "Декан", estacao: "Сезон", diaMes: "{d} {m}", anoDe: "год {a}", decanoTitulo: "{n}-й декан", decanoOnde: "Десять дней, {a}–{b} {m}\nодна из 36 групп звёзд", extraOnde: "День {n} из тех, что вне месяцев", mesOnde: "{m} · месяц {n} из 12", roda: "Двенадцать египетских месяцев. Проведите в сторону.", notaCurta: "Календарь и традиция",
    signos: L("Тот|Ладья Опета|Хатхор|Осирис|Пшеница|Огонь|Фараон|Рененутет|Хонсу|Праздник Долины|Ипет|Рождение Ра"), estacoes: L("Разлив|Всходы|Жатва"), estacoesOnde: L("Ахет · Нил покрывает поля|Перет · земля выходит из воды, и её засевают|Шему · сухое время"), dias: L("Осирис|Гор|Сет|Исида|Нефтида|Лишний день"),
    nota: "В египетском году было 12 месяцев по 30 дней, три сезона, связанных с Нилом, и пять дополнительных дней — дни рождения пяти богов. У каждых десяти дней был свой декан, одна из 36 групп звёзд. Даты — по коптскому календарю, который продолжает этот год до сих пор. Зодиак 12 богов из интернета — современная выдумка, поэтому его здесь нет." }
};

/* Só o mapa indiano. Aqui os nomes tradicionais vêm primeiro, porque são os que se usam em hindi. */
const hi = {
  titulo: "आपके जन्म का आकाश", ou: "या", fase: "उस दिन का चंद्रमा", mapa: "मानचित्र", creditos: L("चंद्रमा|आकृतियाँ|तारे|शहर"),
  fases: L("अमावस्या|शुक्ल पक्ष का चंद्रमा|शुक्ल अष्टमी के आसपास|शुक्ल पक्ष, लगभग पूर्ण|पूर्णिमा|कृष्ण पक्ष, लगभग पूर्ण|कृष्ण अष्टमी के आसपास|कृष्ण पक्ष का चंद्रमा"),
  tradicao: "इनका अर्थ परंपरा है: यह स्वयं से प्रश्न करने के लिए है, स्वयं को परिभाषित करने के लिए नहीं।",
  indiano: { sol: "सूर्य", lua: "चंद्र", asc: "लग्न", casa: "नक्षत्र", perto: "लगभग {s}", mudou: "उस दिन राशि बदली", casaMudou: "समय के बिना, दोनों में से कोई भी हो सकता है", casaOnde: "27 में से नक्षत्र {n}, चरण {q}", roda: "बारह राशियाँ। बगल की ओर खींचें।", notaCurta: "खगोल विज्ञान और परंपरा",
    signos: L("मेष|वृषभ|मिथुन|कर्क|सिंह|कन्या|तुला|वृश्चिक|धनु|मकर|कुंभ|मीन"),
    casas: L("अश्विनी|भरणी|कृत्तिका|रोहिणी|मृगशिरा|आर्द्रा|पुनर्वसु|पुष्य|आश्लेषा|मघा|पूर्वा फाल्गुनी|उत्तरा फाल्गुनी|हस्त|चित्रा|स्वाति|विशाखा|अनुराधा|ज्येष्ठा|मूल|पूर्वाषाढ़ा|उत्तराषाढ़ा|श्रवण|धनिष्ठा|शतभिषा|पूर्वा भाद्रपद|उत्तरा भाद्रपद|रेवती"),
    simbolos: L("घोड़े का सिर|योनि|ज्वाला|रथ|हिरण का सिर|आँसू|तरकश|फूल|सर्प|सिंहासन|शय्या|शय्या|हाथ|रत्न|अंकुर|तोरण|कमल|छत्र|जड़ें|पंखा|हाथीदाँत|कान|ढोल|रिक्त वृत्त|तलवार|जल सर्प|मछली"),
    nota: "ये वही सूर्य और चंद्र हैं जो पश्चिमी मानचित्र में हैं, पर गणना ऋतुओं से नहीं, तारों से होती है। दोनों गणनाओं में अब लगभग 24 अंश का अंतर है, इसलिए राशि प्रायः एक पीछे हो जाती है। भारत में मुख्य राशि चंद्र राशि है, और चंद्रमा 27 नक्षत्रों से गुजरता है। कई नक्षत्रों के एक से अधिक प्रतीक हैं; यहाँ उनमें से एक है। लाहिरी अयनांश।" }
};

const TODOS = { pt, en, es, it, ru, hi };
export const textos = (lingua) => TODOS[String(lingua).slice(0, 2)] || pt;
