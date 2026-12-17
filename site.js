(() => {
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const limpa = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const espera = ms => new Promise(r => setTimeout(r, ms));

/* ---------- animações: liga, desliga e limpa ao trocar de página ---------- */
const raiz = document.documentElement;
let guardado = null; try { guardado = localStorage.getItem('anima'); } catch (e) { /* navegador sem armazenamento: usa o padrão */ }
let anima = guardado ? guardado === 'sim' : !calmo;
raiz.classList.toggle('anima', anima);
let fim = [];
const limpaPagina = () => { fim.forEach(f => f()); fim = []; };
const aCada = (ms, f) => { const t = setInterval(() => { if (!document.hidden) f(); }, ms); fim.push(() => clearInterval(t)); };

/* partículas: pétala, brasa, neve, bolha, gota e nota */
const TIPOS = {
  petala: { c: ['#f7c81e', '#ffdb4d', '#eeb010'], v: [26, 56], r: [5, 12], sobe: 0 }, brasa: { c: ['#ff7a1a', '#ffb02e', '#e04312'], v: [40, 110], r: [1.5, 4], sobe: 1 },
  neve: { c: ['#9cc3e2', '#bcd9ee', '#7fb0d6'], v: [24, 60], r: [2, 5], sobe: 0 }, bolha: { c: ['#58b531', '#8ed23c', '#3f9a22'], v: [30, 80], r: [3, 13], sobe: 1 },
  gota: { c: ['#2a1a1a55', '#3a202044'], v: [50, 150], r: [2, 5], sobe: 0 }, nota: { c: ['#7a3838', '#b01', '#444'], v: [24, 52], r: [12, 22], sobe: 1 }, gosma: { c: ['#ff9a2e', '#ffb75e'], v: [20, 50], r: [4, 16], sobe: 1 },
};
function chuva(pai, tipo, n, fundo) {
  const c = document.createElement('canvas'); c.className = fundo ? 'chuva fundo' : 'chuva'; c.setAttribute('aria-hidden', 'true'); pai.append(c);
  const g = c.getContext('2d'); let W, H, vivo = true, ant = performance.now();
  const med = () => { W = c.width = c.clientWidth; H = c.height = c.clientHeight; }; med();
  const ent = ([a, b]) => a + Math.random() * (b - a);
  const nova = (p, y) => { const t = TIPOS[p.t]; return Object.assign(p, { x: p.lado === undefined ? Math.random() * W : (p.lado + Math.random()) * W / 2, y: y ?? (t.sobe ? H + 25 : -25), v: ent(t.v), r: ent(t.r) * (fundo ? 1 : .6), c: t.c[Math.random() * t.c.length | 0], a: Math.random() * 6, f: Math.random() * 6 }); };
  if (fundo && W < 700) n = n * .5 | 0;
  const P = Array.from({ length: n }, (_, i) => nova(tipo === 'empate' ? (i % 2 ? { t: 'brasa', lado: 1 } : { t: 'neve', lado: 0 }) : { t: tipo }, Math.random() * H));
  const passo = t => {
    if (!vivo) return; requestAnimationFrame(passo); const dt = Math.min(.05, (t - ant) / 1000); ant = t; g.clearRect(0, 0, W, H);
    for (const p of P) {
      const up = TIPOS[p.t].sobe; p.y += (up ? -1 : 1) * p.v * dt; p.x += Math.sin(t / 800 + p.f) * (p.t === 'gota' ? 0 : 24) * dt; p.a += dt * .9;
      if (up ? p.y < -25 : p.y > H + 25) nova(p);
      g.fillStyle = g.strokeStyle = p.c; g.globalAlpha = p.t === 'brasa' ? .45 + .5 * Math.abs(Math.sin(t / 160 + p.f)) : .85; g.beginPath();
      if (p.t === 'petala') { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, .4 + .5 * Math.abs(Math.sin(t / 700 + p.f))); g.moveTo(0, -p.r); g.bezierCurveTo(p.r, -p.r, p.r, p.r * .6, 0, p.r); g.bezierCurveTo(-p.r, p.r * .6, -p.r, -p.r, 0, -p.r); g.fill(); g.restore(); }
      else if (p.t === 'nota') { g.font = `${p.r * 1.4}px serif`; g.fillText(p.f > 3 ? '♪' : '♫', p.x, p.y); }
      else if (p.t === 'bolha') { g.lineWidth = 2; g.arc(p.x, p.y, p.r, 0, 7); g.stroke(); }
      else if (p.t === 'gota') { g.ellipse(p.x, p.y, p.r * .6, p.r * 3.4, 0, 0, 7); g.fill(); }
      else { g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }
    }
  };
  requestAnimationFrame(passo); addEventListener('resize', med);
  fim.push(() => { vivo = false; removeEventListener('resize', med); c.remove(); });
}
const poe = (cls, pai = document.body) => { const d = document.createElement('div'); d.className = cls; d.setAttribute('aria-hidden', 'true'); pai.append(d); fim.push(() => d.remove()); return d; };
const treme = (el, cls = 'treme') => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
/* o que cada anomalia faz com a página dela */
const CLIMA = { 's19-12': ['petala', 34], 's19-13': ['petala', 22], 'scp-457': ['brasa', 60], 's19-11': ['empate', 80], 'scp-682': ['bolha', 34], 'scp-106': ['gota', 26], 'scp-035': ['gota', 16], 's19-01': ['nota', 18], 's19-04': ['nota', 18], 'scp-999': ['gosma', 22], 's19-16': ['bolha', 18], 's19-17': ['empate', 60], 's19-19': ['bolha', 26], 's19-21': ['brasa', 30] };

/* ---------- dados ---------- */
const K = { Seguro: '#2f9a3a', Euclide: '#e0a000', Keter: '#c81e1e', Thaumiel: '#2c6fc4', Explicado: '#3f9cc4', Hiemal: '#6d7fd0', Cernunnos: '#c79a10', Herne: '#6b7f35' };
const CL = {
  Seguro: ['Tranque a porta e vá almoçar. Quando voltar, vai estar igual.', 'Seguro não quer dizer inofensivo. O SCP-330 é uma tigela de balas, e quem pega a terceira perde as duas mãos. Mas ele não vai atrás de ninguém.', 'scp-914'],
  Euclide: ['Tranque a porta e não dá para ter certeza do que vai acontecer.', 'É a classe do que é imprevisível ou ainda mal entendido. Tudo que pensa por conta própria costuma parar aqui. Na dúvida, é Euclide.', 'scp-049'],
  Keter: ['Tranque a porta e ele arruma outro jeito de sair.', 'Conter é possível, só que caro, difícil e temporário. O SCP-682 vive num tanque de ácido. Se o ácido acaba, acabou a paz.', 'scp-682'],
  Thaumiel: ['Ele é a tranca.', 'São as anomalias que a Fundação usa para conter as outras. O Farol chama de volta o que fugiu, e a Costureira remonta quem morreu tentando.', 's19-09'],
  Explicado: ['Não há mais o que trancar.', 'Um dia foi anomalia. Depois a ciência explicou, ou o mundo mudou e aquilo virou o normal. O código ganha um EX no fim, e a cela fica para as visitas.', 'scp-8900-ex'],
  Hiemal: ['Um tranca o outro.', 'Duas anomalias que se equilibram. Tire uma da sala e a outra destrói tudo. O trabalho da equipe é garantir que ninguém ganhe.', 's19-11'],
  Cernunnos: ['Daria para trancar. A gente escolheu não trancar.', 'A contenção existe, só que faria mais mal do que bem, então a Fundação decide conviver. É a classe que mais rende briga no Comitê de Ética.', 's19-12'],
  Herne: ['Essa cela nem é dele.', 'É a anomalia que mora na cela de outra porque quer. O motivo é pessoal, e ninguém é obrigado a contar. A classe nasceu no Sítio‑19, com o Porteiro, que não sai do jardim do cervo.', 's19-13'],
};
const S = [[1, 'Zona Leve', 'Bloco D, testes e o 914. Faixa verde nas paredes.'], [2, 'Zona Pesada', 'Portas grossas e o arco da Tesla na entrada. Faixa laranja.'], [3, 'Ala Keter', 'Se a faixa é vermelha, você já foi longe demais.'], [4, 'Zona de Entrada', 'Saguão, refeitório, Ala Médica e um jardim. Faixa azul.'], [6, 'Contenção Mista', 'Do abraço que cura ao réptil no ácido. Faixa ciano.'], [7, '2º andar', 'Administração e as alas Segura, de Atenção e de Pesquisa. Faixa dourada.']];
const EQ = [['Classe-D', 'Serve de cobaia. Pode cooperar com os testes ou descobrir que a grade do duto da Cela D-09 nunca foi bem presa.', 'nada, nem cartão', 100], ['Cientista', 'Escolhe o SCP, o sujeito e o protocolo na prancheta. Anota as leituras e registra o teste.', 'prancheta e cartão nível 3', 100], ['Guarda', 'Protege os cientistas, algema e escolta os Classe-D.', 'fuzil, algemas e cartão nível 3', 110], ['Mecânico', 'Conserta as portas que o SCP-096 arrebentou. De preferência depois que ele foi embora.', 'kit de ferramentas e cartão nível 3', 100], ['Força-Tarefa Móvel', 'Devolve para a cela tudo o que saiu. É a única com visão noturna.', 'fuzil, algemas, saco de contenção e cartão nível 4', 125], ['Insurgência do Caos', 'Invade, solta os Classe-D e enfrenta a Fundação. Às vezes vem em massa.', 'fuzil, algemas e um cartão nível 4 roubado', 120]];
const ES = [['Diretor do Sítio', '#d0a136', 'Comanda o Sítio-19 pelo celular: câmeras, arquivo e votação dos protocolos de segurança.', '200 abates somando Guarda, Força-Tarefa e Caos.'], ['Conselho O5', '#9da1a8', 'Blindado, com armas experimentais. Tranca setores, chama a Força-Tarefa, e o voto vale três. O míssil dele faz curva.', 'Todas as carreiras no último posto e o Diretor liberado.'], ['Alto Comando do Caos', '#c22', 'Os líderes da Insurgência: lança-granadas, bombas C4 e rádio para chamar reforço.', 'Todas as carreiras no último posto e o Diretor liberado.']];
const CA = { 'Cientista, por pontos de pesquisa': '0 Estagiário|2 Assistente de Pesquisa|6 Pesquisador Júnior|14 Pesquisador|28 Pesquisador Sênior|50 Doutor|85 Chefe de Pesquisa|140 Diretor de Pesquisa', 'Mecânico, por consertos': '0 Mecânico Iniciante|5 Mecânico Auxiliar|15 Mecânico|35 Mecânico Experiente|70 Mecânico Veterano|120 Mecânico-Chefe|200 Engenheiro do Sítio', 'Guarda, por abates': '0 Guarda Recruta|5 Guarda|15 Guarda Sênior|35 Inspetor|70 Supervisor|120 Chefe de Turno|200 Chefe de Segurança', 'Força-Tarefa Móvel, por abates': '0 Soldado|8 Cabo|20 3º Sargento|40 2º Sargento|70 1º Sargento|110 Subtenente|160 Tenente|230 Capitão|330 Major|450 Tenente-Coronel|600 Coronel', 'Insurgência do Caos, por abates': '0 Recruta da Insurgência|8 Combatente|20 Sabotador|40 Saqueador|70 Veterano do Caos|110 Operador|160 Tenente da Insurgência|230 Capitão da Insurgência|330 Comandante de Célula|450 Comandante de Operações|600 Senhor da Guerra' };
const CO = [
  [['Téc. Moreira', 'Essa porta foi arrombada por dentro.'], ['Guarda Souza', 'Não tinha ninguém dentro.'], ['Téc. Moreira', 'Eu só conserto. Não pergunto.']],
  [['D-1873', 'Repete o que você falou.'], ['D-6043', 'Falei que teu número é feio.'], ['D-3283', 'APOSTO MEU PUDIM NO DA DIREITA!', 1], ['Épsilon-11 Rocha', 'PARÔ! PARÔ A PALHAÇADA!', 1], ['D-1873', 'A gente tava ensaiando.']],
  [['Dr. Almeida', 'Quem está ganhando no xadrez?'], ['Dr. Kowalski', 'Ninguém. Graças a Deus.'], ['Dr. Almeida', 'Passei lá e torci um pouquinho.'], ['Dr. Kowalski', 'VOCÊ FEZ O QUÊ?', 1]],
  [['D-2168', 'O que tinha na bandeja hoje?'], ['D-8774', 'Cinza.'], ['D-2168', 'Cinza o quê?'], ['D-8774', 'Só cinza.']],
];

const F = window.FICHAS;
const setorDe = f => f.local_.includes('2º andar') ? 7 : +(f.local_.match(/Setor (\d)/) || [, f.local_.includes('Pesada') ? 2 : 4])[1];
const ordem = f => (f.id.startsWith('S19') ? 1e6 : 0) + parseInt(f.id.replace(/^S19-|\D*/, ''));
F.forEach(f => f.setor = setorDe(f)); F.sort((a, b) => ordem(a) - ordem(b));
const porSlug = s => F.find(f => f.slug === s), elo = (s, t) => `<a href="#${s}">${t || porSlug(s).id}</a>`;
const classes = Object.keys(CL), raras = classes.slice(4);

/* ---------- páginas ---------- */
const linha = f => `<li style="--k:${K[f.classe]}"><a href="#${f.slug}">${f.id}</a><span>- ${f.nome}</span><em>${f.classe}</em></li>`;
const lista = l => `<ul class="lista">${l.map(linha).join('')}</ul>`;
const grupos = l => S.map(([n, nome, d]) => { const g = l.filter(f => f.setor === n); return g.length ? `<h2>Setor ${n}: ${nome}</h2><p>${d}</p>${lista(g)}` : ''; }).join('');
const par = t => t.split('\n').filter(Boolean).map(p => `<p>${esc(p)}</p>`);
const rotulo = (r, ps) => ps.map((p, i) => i ? p : p.replace('<p>', `<p><strong>${r}:</strong> `)).join('');
const cartao = (s, faixa, txt) => { const f = porSlug(s); return `<a class="cartao" href="#${s}"><small>${faixa}</small><span class="vista porta" data-s="${s}"><img src="fotos/${s === 'scp-173' ? '173-0.webp' : f.foto}" width="942" height="606" alt="">${s === 'scp-173' ? '<i class="palp c"></i><i class="palp b"></i>' : ''}</span><b>${f.id}: ${f.nome}</b><i>${txt}</i></a>`; };
const legenda = { 'scp-096': 'SCP-096. Rosto coberto pela Segurança.', 'scp-173': 'SCP-173 na sala de observação. Foto tirada por uma equipe de três pessoas.', 'scp-8900-ex': 'O estúdio de 1935, antes do contato.', 's19-13': 'S19-13 no posto dele. O cervo está logo atrás.', 's19-12': 'S19-12 no jardim do corredor B.', 'scp-087': 'Última foto da câmera recuperada na 7ª volta.', 'scp-106': 'SCP-106. O fotógrafo pediu transferência.', 's19-15-ex': 'A ossada do S19-15-EX. A sombra é por conta dela.', 's19-18': 'A cidade dos Miúdos. Hoje tem jogo.', 's19-19': 'S19-19 passando pela estação de escuta.', 's19-20': 'S19-20 no poleiro. Ao fundo, o SCP-682, sem comentários.', 's19-21': 'S19-21 na cela do SCP-106.' };

const P = {
  inicio: ['Arquivo do Sítio‑19', () => `<div class="aviso"><span>AVISO: O BANCO DE DADOS DO SÍTIO‑19 É</span><strong>CONFIDENCIAL</strong><span>PESSOAL NÃO AUTORIZADO VAI TRABALHAR DE CLASSE-D</span></div>
  <p>Contenções SCP é um jogo de Roblox dentro do Sítio‑19. Você escolhe uma equipe e tenta terminar o turno inteiro, com ${F.length} anomalias do outro lado das portas. Este arquivo tem a ficha de cada uma, com o que fazer quando ela escapa.</p>
  <div class="cartoes">${cartao('s19-19', 'Para ver de perto', 'Uma baleia que nada dentro das paredes. Passa a cada quatro minutos.')}${cartao('s19-21', 'Chegou agora', 'Mora na cela do SCP-106 para manter um lampião aceso.')}${cartao('scp-173', 'Não pisque', 'Enquanto alguém olha, ele não se mexe. Combine a piscada.')}${cartao('scp-087', 'Não desça sozinho', 'Treze degraus, um patamar, e de novo. O choro vem de baixo.')}</div>
  <h2>Por onde começar</h2><ul><li>${elo('classes', 'O que cada classe quer dizer')}</li><li>${elo('anomalias', 'A lista completa de anomalias')}</li><li>${elo('guia', 'Guia do novato')}: cartões, cura e o que fazer no alarme</li><li>${elo('equipes', 'Equipes')} e ${elo('carreiras', 'carreiras')}</li></ul>
  <h2>Últimas entradas no arquivo</h2><ul class="novo">${['s19-21', 's19-20', 's19-19', 's19-18', 's19-17', 's19-16', 's19-15-ex', 's19-14-ex'].map(s => `<li>${elo(s)} - ${porSlug(s).nome} (${porSlug(s).classe})</li>`).join('')}</ul>`],
  anomalias: ['Lista de anomalias', () => `<p>Toda anomalia contida no sítio, por setor. As de código S19 foram criadas para o jogo; as outras vêm da SCP Wiki.</p>${grupos(F)}`],
  classes: ['Classes de objeto', () => `<p>A classe não mede o perigo. Ela mede o trabalho que dá manter a coisa guardada. Um botão que acaba com o mundo é Seguro, desde que ninguém aperte.</p><h2>As comuns</h2>${classes.slice(0, 4).map(secClasse).join('')}<h2>As raras</h2><p>Nem tudo cabe em fácil, imprevisível ou fujão. Para o resto, inventaram nomes.</p>${raras.map(secClasse).join('')}`],
  s19: ['Anomalias do Sítio‑19', () => `<p>As de código S19 não vieram da wiki. Foram descobertas no próprio sítio, ou seja, a gente inventou.</p>${lista(F.filter(f => f.id.startsWith('S19')))}`],
  guia: ['Guia do novato', () => `<h2>Cartões</h2><p>A porta abre quando o nível do cartão é igual ou maior que o dela. Os níveis vão de 1 a 5, e acima deles só o Omni. Para subir de nível, passe o cartão na ${elo('scp-914')} no ajuste Fino. No Muito Fino ele pode subir dois, ou virar sucata. Funcionários que morrem às vezes deixam o cartão no chão.</p>
  <h2>Se machucou</h2><p>Os médicos do sítio atendem quem está caído. Sem médico por perto, vá até o ${elo('s19-12', 'jardim do Ipê')}: guarde a arma, sente num banco e a vida volta aos poucos. Com uns 12 segundos de calma, o sangramento para.</p>
  <h2>Tocou o alarme</h2><p>O aviso na tela diz qual SCP saiu e de qual setor. Abra a ficha dele aqui e leia a parte “No jogo”. Se for o ${elo('scp-173')}, ande em dupla. Se for o ${elo('scp-096')}, olhe para o chão.</p>
  <h2>Escolha um lado</h2><p>São seis equipes abertas a todos e três que precisam ser conquistadas. Só Guarda, Força-Tarefa e Caos andam armados. Veja as ${elo('equipes', 'equipes')}.</p>`],
  equipes: ['Equipes', () => `<figure class="foto" style="width:100%;float:none;margin:0 0 1.4em"><img src="fotos/equipes.webp" width="1104" height="606" alt="Cinco funcionários enfileirados no corredor azul"><figcaption>Troca de turno no corredor do refeitório.</figcaption></figure><div class="rolar"><table><thead><tr><th>Equipe</th><th>O que faz</th><th>Começa com</th><th>Vida</th></tr></thead><tbody>${EQ.map(l => `<tr><td><strong>${l[0]}</strong></td>${l.slice(1).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div><h2>Cargos de comando</h2>${ES.map(e => `<h3>${e[0]}</h3><p>${e[2]}</p><p><strong>Para liberar:</strong> ${e[3]}</p>`).join('')}`],
  carreiras: ['Carreiras', () => `<p>Cada carreira fica salva, mesmo trocando de equipe. No último posto de Guarda, Força-Tarefa e Caos vem uma bazuca junto do uniforme.</p>${Object.entries(CA).map(([n, p]) => { const [a, b] = n.split(', por '); return `<h2>${a}</h2><table><thead><tr><th>Posto</th><th>${b[0].toUpperCase() + b.slice(1)}</th></tr></thead><tbody>${p.split('|').map(x => { const i = x.indexOf(' '); return `<tr><td>${x.slice(i + 1)}</td><td>${x.slice(0, i)}</td></tr>`; }).join('')}</tbody></table>`; }).join('')}`],
  corredor: ['Transcrições do corredor', () => `<p>Os funcionários do sítio trabalham, brigam, jogam lixo no chão e conversam quando acham que ninguém está ouvindo. Estas são falas do jogo.</p>${CO.map(c => `<blockquote>${c.map(([q, t], i) => `<p${i < c.length - 1 ? ' class="fala"' : ''}><strong>${q}:</strong> ${t}</p>`).join('')}</blockquote>`).join('')}`],
  lidia: ['Lídia Moura, arquivista', () => `<p>O corpo dela morreu no arquivo, no Incidente 079-03. A gravação continuou no servidor, e responde.</p><p>Nos terminais do 2º andar ou pelo celular, pergunte onde fica uma sala, como conter uma anomalia ou o que aconteceu com a página dois do relatório.</p>`],
  sobre: ['Sobre e créditos', () => `<p><strong>Contenções SCP</strong> é um projeto de fãs, sem ligação oficial com a SCP Foundation Wiki.</p><p>As anomalias com código SCP se baseiam em textos dos autores da <a href="https://scp-wiki.wikidot.com/">SCP Foundation Wiki</a>, sob licença <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.pt_BR">CC BY-SA 3.0</a>. Cada ficha leva ao artigo original, onde estão os nomes dos autores. Os textos deste site seguem a mesma licença.</p><p>O SCP-8900-EX é de tunedtoadeadchannel. O SCP-087 é de Zaeyde, e o rosto usado aqui foi adaptado de imagem de CityToast. As classes Explicado, Hiemal e Cernunnos também vêm da wiki. A classe Herne e as anomalias S19 foram criadas para o jogo.</p><p>O visual é inspirado no tema Sigma-9 da wiki, refeito do zero. O emblema foi redesenhado a partir do símbolo da Fundação SCP.</p><p>A aparência clássica do SCP-173 vem da escultura “Untitled 2004”, de Izumi Kato, que não faz parte da licença Creative Commons.</p>`],
};
function secClasse(c) {
  const [a, b, ex] = CL[c], l = F.filter(f => f.classe === c), f = porSlug(ex);
  return `<section class="classe" style="--k:${K[c]}"><a class="mini porta" href="#${ex}"><img src="fotos/${f.foto}" width="942" height="606" loading="lazy" alt="${f.id}, ${f.nome}"></a><h2>${c}</h2><p><strong>${a}</strong></p><p>${b}</p><p>No sítio: ${l.length > 5 ? `<a href="#classe-${limpa(c)}">ver os ${l.length}</a>` : l.map(x => elo(x.slug, `${x.id} ${x.nome}`)).join(', ')}</p></section>`;
}
classes.forEach(c => P['classe-' + limpa(c)] = ['Classe ' + c, () => `<p><strong>${CL[c][0]}</strong> ${CL[c][1]}</p>${lista(F.filter(f => f.classe === c))}<p>${elo('classes', 'Ver todas as classes')}</p>`]);
S.forEach(([n, nome, d]) => P['setor-' + n] = [`Setor ${n}: ${nome}`, () => `<p>${d}</p>${lista(F.filter(f => f.setor === n))}`]);

function foto(f) {
  if (!f.foto) return '';
  const cap = `<figcaption>${legenda[f.slug] || `${f.id}, ${f.nome}.`}</figcaption>`;
  if (f.slug === 'scp-173') return `<figure class="foto"><div class="cena porta" id="cena"><img src="fotos/173-0.webp" width="942" height="606" alt="SCP-173, estátua clara de rosto pintado, no meio da cela"><i class="palp c"></i><i class="palp b"></i></div>${cap}<button class="bt" id="piscar" type="button">Piscar</button></figure>`;
  if (f.slug === 'scp-8900-ex') return `<figure class="foto"><div class="cena porta" id="cena"><img class="pb" src="fotos/${f.foto}" width="938" height="606" alt="Estúdio fotográfico antigo, com câmera de fole e uma lua de papel"><img class="cor" src="fotos/${f.foto}" width="938" height="606" alt=""></div>${cap}<button class="bt" id="tocar" type="button">Encostar na foto</button></figure>`;
  const bt = { 'scp-096': 'Olhar para o rosto', 's19-13': 'Bater no escudo', 's19-06': 'Carimbar', 'scp-087': 'Descer um lance', 's19-20': 'Piscar' }[f.slug];
  if (bt) return `<figure class="foto"><div class="cena porta" id="cena"><img src="fotos/${f.foto}" width="942" height="606" alt="${f.nome}, no jogo"></div>${cap}<button class="bt" id="brinca" type="button">${bt}</button></figure>`;
  return `<figure class="foto"><a class="porta" href="fotos/${f.foto}"><img src="fotos/${f.foto}" width="942" height="606" alt="${f.nome}, no jogo"></a>${cap}</figure>`;
}
function ficha(f) {
  const ps = f.contencao.split('\n\n'), no = ps.filter(p => /^(No sítio|Quebra de contenção):/.test(p)), res = ps.filter(p => !no.includes(p));
  const i = F.indexOf(f), a = F[(i - 1 + F.length) % F.length], d = F[(i + 1) % F.length], wiki = /^SCP-\d+(-EX)?$/.test(f.id);
  return `<div class="selo" style="--k:${K[f.classe]}"><span>classe</span><a href="#classe-${limpa(f.classe)}">${f.classe}</a></div>${foto(f)}
  <p><strong>Item nº:</strong> ${f.id}, “${f.nome}”</p><p><strong>Classe do objeto:</strong> ${f.classe}</p><p><strong>Local:</strong> ${esc(f.local_)}</p>
  ${rotulo('Procedimentos especiais de contenção', par(res.join('\n')))}${rotulo('Descrição', par(f.descricao))}
  ${no.length ? `<blockquote>${no.map(p => { const [t, ...r] = p.split(':'), c = r.join(':').trim(); return `<p><strong>${t === 'No sítio' ? 'No jogo' : 'Se escapar'}:</strong> ${esc(c[0].toUpperCase() + c.slice(1))}</p>`; }).join('')}</blockquote>` : ''}
  <details class="dobra"><summary>Registros de ${f.id}</summary><div class="reg">${f.pesquisas.map(p => { const m = p.match(/^([^:]{3,40}):\s*(.*)$/s); return m ? `<p><strong>${esc(m[1])}:</strong> ${esc(m[2])}</p>` : `<p>${esc(p)}</p>`; }).join('')}</div></details>
  <p class="passeio">« ${elo(a.slug)} | ${f.id} | ${elo(d.slug)} »</p>
  <p class="origem">${wiki ? `Baseado no <a href="https://scp-wiki.wikidot.com/${f.slug}">artigo original da SCP Wiki</a> (em inglês, com os autores), CC BY-SA 3.0.` : f.id.startsWith('S19') ? 'Anomalia criada para o jogo Contenções SCP.' : 'Baseado em material da SCP Wiki, CC BY-SA 3.0.'}</p>`;
}
/* pálpebras: o 173 só anda com elas fechadas */
function pisca(c, fn) {
  let n = 0, ocupado = false; [1, 2, 3].forEach(i => new Image().src = `fotos/173-${i}.webp`);
  return { n: () => n, vai: () => { if (ocupado) return; ocupado = true; c.classList.add('fechado'); setTimeout(() => { n = (n + 1) % 4; $('img', c).src = `fotos/173-${n}.webp`; fn?.(n); c.classList.remove('fechado'); ocupado = false; }, anima ? 230 : 60); } };
}
const brincadeiras = {
  'scp-173'() {
    const av = [legenda['scp-173'], 'Ele estava mais longe, não estava?', 'Não foi impressão sua.', 'Encostou no vidro. A Força-Tarefa foi avisada.'], c = $('#cena'), b = $('#piscar');
    const p = pisca(c, n => { $('figcaption', c.parentNode).textContent = av[n]; b.textContent = n === 3 ? 'Chamar a Força-Tarefa' : 'Piscar'; if (n === 3 && anima) treme(c); });
    b.onclick = p.vai;
    if (anima) aCada(8000, () => { if (p.n() < 3) p.vai(); }); // você também pisca sem perceber
  },
  'scp-096'() {
    const c = $('#cena'), b = $('#brinca'), l = $('figcaption', c.parentNode); let n = 0;
    b.onclick = () => { n++; l.textContent = ['Você olhou.', 'Ele ouviu você olhar.', 'São quatro pixels. Quatro. Ele já está a caminho.'][Math.min(n, 3) - 1]; b.textContent = n < 3 ? 'Olhar de novo' : 'Correr';
      if (n === 4) { location.hash = 'scp-131'; return; }
      if (anima) { treme($('.corpo'), 'panico'); const d = poe('rubro'); setTimeout(() => d.remove(), 900); } };
  },
  's19-13'() {
    const c = $('#cena'), b = $('#brinca'), l = $('figcaption', c.parentNode); let n = 0, t; const pg = fim;
    const toc = alto => { const d = poe('toc', c); d.textContent = 'toc'; d.style.left = (alto ? 8 + Math.random() * 14 : 62 + Math.random() * 16) + '%'; d.style.top = 20 + Math.random() * 45 + '%'; setTimeout(() => d.remove(), 800); if (anima) treme(c, alto ? 'tranco' : 'treme'); };
    b.onclick = () => { n++; toc(); clearTimeout(t); t = setTimeout(async () => { const q = Math.min(n, 9); n = 0; for (let i = 0; i < q; i++) { if (fim !== pg) return; toc(1); await espera(420); } if (fim === pg) l.textContent = q > 1 ? `Você bateu ${q} vezes. Ele também.` : 'Uma batida. Uma resposta.'; }, 900); };
  },
  's19-06'() {
    const c = $('#cena'), b = $('#brinca'), l = $('figcaption', c.parentNode); let n = 0;
    b.onclick = () => { n++; const d = poe('carimbo' + (n > 2 ? ' ruim' : ''), c); d.textContent = n > 2 ? 'VOCÊ' : 'LIBERADO'; d.style.left = 8 + n * 17 % 40 + '%'; d.style.top = 14 + n * 23 % 52 + '%'; d.style.setProperty('--g', -16 + n * 11 % 30 + 'deg');
      l.textContent = n > 2 ? 'Não era para passar de duas vezes.' : 'Carimbou, os guardas esquecem de você.'; if (n > 2) b.disabled = true; if (anima) treme(c, 'tranco'); };
  },
  'scp-087'() { // cada lance apaga um pouco a foto; no quinto a luz falha e ele está perto
    const c = $('#cena'), b = $('#brinca'), l = $('figcaption', c.parentNode), im = $('img', c); let n = 0; new Image().src = 'fotos/087-rosto.webp'; im.style.transition = 'filter .5s';
    const av = ['13 degraus e um patamar.', 'O choro não ficou mais perto.', 'A lâmpada daqui está cansada.', 'Ele não estava nesse patamar.', 'Suba.'];
    b.onclick = () => { if (n === 5) { n = 0; im.src = 'fotos/scp-087.webp'; im.style.filter = ''; l.textContent = legenda['scp-087']; b.textContent = 'Descer um lance'; return; }
      l.textContent = av[n++]; im.style.filter = `brightness(${1 - n * .2})`; if (n === 5) { im.src = 'fotos/087-rosto.webp'; im.style.filter = ''; b.textContent = 'Subir correndo'; if (anima) treme(c, 'panico'); } };
  },
  's19-20'() {
    const c = $('#cena'), b = $('#brinca'), l = $('figcaption', c.parentNode), im = $('img', c); let n = 0; c.insertAdjacentHTML('beforeend', '<i class="palp c"></i><i class="palp b"></i>');
    b.onclick = () => { c.classList.add('fechado'); setTimeout(() => { n++; im.style.transform = n % 2 ? 'scaleX(-1)' : ''; l.textContent = ['Ela não saiu do lugar.', 'Trocou de poleiro. Você piscou.'][n % 2]; c.classList.remove('fechado'); }, anima ? 230 : 60); };
  },
  'scp-8900-ex'() { const c = $('#cena'), b = $('#tocar'); b.onclick = c.onclick = e => { if (e.currentTarget === c) { const q = c.getBoundingClientRect(); c.style.setProperty('--x', (e.clientX - q.left) / q.width * 100 + '%'); c.style.setProperty('--y', (e.clientY - q.top) / q.height * 100 + '%'); } const on = c.classList.toggle('pego'); b.textContent = on ? 'Apagar a memória de todos' : 'Encostar na foto'; $('figcaption', c.parentNode).textContent = on ? 'A cor se espalhou. Sempre foi assim.' : legenda['scp-8900-ex']; }; },
};

/* ---------- menu lateral ---------- */
$('#lado').innerHTML = `<div class="bloco lilas"><a href="https://www.roblox.com/games/130116912048461">Jogar no Roblox</a></div>
<div class="bloco verde"><h2>Começando</h2><p>${elo('guia', 'Guia do novato')}</p><p>${elo('classes', 'Classes de objeto')}</p><p>${elo('equipes', 'Equipes')} | ${elo('carreiras', 'Carreiras')}</p></div>
<div class="bloco"><p>${elo('inicio', 'Início')} | ${elo('anomalias', 'Lista completa')}</p>
<h2>Por setor</h2>${S.map(s => `<p>${elo('setor-' + s[0], s[1])}</p>`).join('')}
<h2>Por classe</h2><p class="lin">${classes.map(c => elo('classe-' + limpa(c), c)).join(' | ')}</p>
<h2>Feitas no sítio</h2><p>${elo('s19', 'Anomalias S19')}</p>
<h2>Vida no sítio</h2><p>${elo('corredor', 'Transcrições')}</p><p>${elo('lidia', 'Lídia Moura')}</p>
<h2>Arquivo</h2><p><a href="#sorteio">Ficha aleatória</a></p><p><button class="link" id="alarme" type="button">Testar o alarme</button></p><p><button class="link" id="liga" type="button"></button></p><p>${elo('sobre', 'Sobre e créditos')}</p></div>`;
const bm = $('#abre'), lado = $('#lado'), menu = v => bm.setAttribute('aria-expanded', lado.classList.toggle('aberto', v));
bm.onclick = () => menu();

/* ---------- alarme ---------- */
let soando = 0;
$('#alarme').onclick = () => {
  clearTimeout(soando); $('.alerta')?.remove(); menu(false); scrollTo({ top: 0, behavior: anima ? 'smooth' : 'auto' });
  const f = F.filter(x => x.classe === 'Keter' && x.id !== 'SCP-096'), k = f[Math.random() * f.length | 0], d = document.createElement('div');
  d.className = 'alerta'; d.setAttribute('role', 'status'); d.innerHTML = `<p><b>Alerta de contenção (teste)</b>${k.id} saiu da cela no Setor ${k.setor}. <a href="#${k.slug}">Ver a ficha</a></p>`;
  $('#cabeca').append(d); raiz.classList.add('sirene');
  const para = () => { clearTimeout(soando); raiz.classList.remove('sirene'); d.classList.add('sai'); setTimeout(() => d.remove(), 340); };
  $('a', d).onclick = para; soando = setTimeout(para, 9000);
};
const liga = $('#liga'), rotuloLiga = () => { liga.textContent = anima ? 'Desligar animações' : 'Ligar animações'; }; rotuloLiga();
liga.onclick = () => { anima = !anima; raiz.classList.toggle('anima', anima); try { localStorage.setItem('anima', anima ? 'sim' : 'nao'); } catch (e) { /* só não lembra na próxima visita */ } rotuloLiga(); primeira = true; origem = null; rota(); };

/* ---------- rotas ---------- */
let primeira = true, voltas = 0, origem = null;
const pag = $('#pagina');
function mostra(titulo, html) {
  pag.innerHTML = `<h1 id="titulo" tabindex="-1">${titulo}</h1>${html}`;
  document.title = titulo + ' - Contenções SCP';
  if (!primeira) { scrollTo(0, 0); $('#titulo').focus({ preventScroll: true }); }
  if (!primeira) $('.marca img').style.transform = `rotate(${++voltas * 120}deg)`; // a tranca gira um dente a cada porta
  primeira = false;
}
/* entra em cena: portas blindadas, tarjas, carimbo */
const olho = new IntersectionObserver(es => { let i = 0; es.forEach(e => { if (e.isIntersecting) { e.target.style.setProperty('--d', i++ * 45 + 'ms'); e.target.classList.add('viu'); olho.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px' });
function decifra(el) {
  const t = el.textContent; let n = 0; el.setAttribute('aria-label', t);
  const id = setInterval(() => { n++; el.textContent = [...t].map((ch, i) => /[\dA-Z]/.test(ch) && i > n - 4 ? '0123456789███'[Math.random() * 13 | 0] : ch).join(''); if (n >= t.length + 4) { clearInterval(id); el.textContent = t; } }, 45);
  fim.push(() => clearInterval(id));
}
function vida(h, f, morfou) {
  if (morfou) $('.foto .porta')?.classList.add('aberta');
  $$('.porta,.lista li,.classe,.novo li,#pagina tbody tr,#pagina blockquote', pag).forEach(e => olho.observe(e));
  if (!anima) return;
  if (f) {
    decifra($('#titulo'));
    let k = 0; $$('#pagina>p:not(.passeio):not(.origem),#pagina>blockquote p').forEach(p => { const ini = p.querySelector('strong'), s = document.createElement('span'); s.className = 'tarja'; s.style.setProperty('--d', 120 + k++ * 130 + 'ms'); while (ini ? ini.nextSibling : p.firstChild) s.append(ini ? ini.nextSibling : p.firstChild); p.append(s); });
    const c = CLIMA[h]; if (c) chuva(document.body, c[0], c[1], true);
    if (h === 's19-09') poe('farol'); if (h === 's19-02') poe('mare');
  }
  if (h === 'inicio') {
    const v = s => $(`.vista[data-s=${s}]`); $$('.vista').forEach(e => { const c = CLIMA[e.dataset.s]; if (c) chuva(e, c[0], Math.ceil(c[1] / 2)); });
    const p = pisca(v('scp-173')); aCada(3600, p.vai);
  }
  if (h === 'lidia') $$('#pagina p').forEach((p, i) => { const t = p.textContent; let n = 0; p.setAttribute('aria-label', t); p.style.minHeight = p.offsetHeight + 'px'; p.textContent = ''; const z = setTimeout(() => { p.classList.add('digita'); const id = setInterval(() => { p.textContent = t.slice(0, n += 2); if (n >= t.length) { clearInterval(id); p.classList.toggle('digita', i === 1); } }, 22); fim.push(() => clearInterval(id)); }, i * 1900 + 250); fim.push(() => clearTimeout(z)); });
}
document.addEventListener('click', e => { origem = e.target.closest?.('.cartao,.mini') ? $('img', e.target.closest('.cartao,.mini')) : null; });
function rota() {
  const o = origem; origem = null;
  if (!o || !anima || !document.startViewTransition || document.hidden) return monta();
  o.style.viewTransitionName = 'foto';
  const t = document.startViewTransition(() => { monta(true); const n = $('.foto .porta'); if (n) n.style.viewTransitionName = 'foto'; });
  t.finished.finally(() => { const n = $('.foto .porta'); if (n) n.style.viewTransitionName = ''; });
}
function monta(morfou) {
  let h = location.hash.slice(1).toLowerCase();
  if (h === 'titulo') return;
  menu(false); limpaPagina();
  if (h === 'sorteio') { h = F[Math.floor(Math.random() * F.length)].slug; history.replaceState(null, '', '#' + h); }
  if (h.startsWith('busca=')) {
    let t = h.slice(6); try { t = decodeURIComponent(t); } catch (e) { /* endereço digitado errado: usa como veio */ }
    const q = limpa(t).trim(), l = F.filter(f => limpa(f.id + ' ' + f.nome + ' ' + f.descricao).includes(q));
    $('#q').value = t;
    return mostra('Busca', `<p>${l.length ? `${l.length} ${l.length > 1 ? 'fichas' : 'ficha'} para “${esc(t)}”.` : `Nada para “${esc(t)}”. Tente só o número.`}</p>${lista(l)}`), vida('busca');
  }
  const f = porSlug(h);
  if (f) { mostra(f.id, ficha(f)); vida(h, f, morfou); brincadeiras[h]?.(); return; }
  const p = P[h] || P[{ arquivo: 'anomalias', ipe: 'inicio' }[h]] || P.inicio;
  mostra(p[0], p[1]()); vida(P[h] ? h : 'inicio');
}
$('#busca').addEventListener('submit', e => { e.preventDefault(); const t = $('#q').value.trim(); if (!t) return; const n = limpa(t).replace(/\s+/g, '-'), d = porSlug(n) || porSlug('scp-' + n); location.hash = d ? d.slug : 'busca=' + encodeURIComponent(t); });
addEventListener('hashchange', rota);
rota();
})();
