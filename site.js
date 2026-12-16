(() => {
const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const F = window.FICHAS, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

/* ---------- desenhos das celas ---------- */
const K = { Seguro: '#2f9a3a', Euclide: '#d98a00', Keter: '#cf1f1d', Thaumiel: '#2c6fc4', Explicado: '#3f8fb0', Hiemal: '#6d7fd0', Cernunnos: '#b98700', Herne: '#5a6b2f' };
const T = '#1b1b1d';
const bicho = (x, y, o = {}) => `<g transform="translate(${x} ${y}) scale(${o.s || 1})"><g class="vivo ${o.c || ''}">${o.antes || ''}<path d="M-15 0v-14C-22-34-17-50-17-62a17 17 0 0 1 34 0c0 12 5 28-2 48V0H5v-13H-5V0z" ${o.vazio ? `fill="none" stroke="${o.cor || T}" stroke-width="2.5" stroke-dasharray="5 5"` : `fill="${o.cor || T}"`}/>${o.vazio ? '' : o.dorme ? '<path d="M-10-62h7M3-62h7" stroke="#fff" stroke-width="2.5"/>' : '<circle cx="-6" cy="-63" r="3.6" fill="#fff"/><circle cx="7" cy="-63" r="3.6" fill="#fff"/>'}${o.mais || ''}</g></g>`;
const galhos = '<path d="M-8-76c-4-12-18-12-22-26m10 13c-8 0-13-3-16-8M8-76c4-12 18-12 22-26m-10 13c8 0 13-3 16-8" fill="none" stroke="#7a4b12" stroke-width="4.5" stroke-linecap="round"/><g fill="#f4c21f" stroke="#b98700"><circle cx="-31" cy="-104" r="6"/><circle cx="-37" cy="-95" r="5"/><circle cx="-17" cy="-96" r="5"/><circle cx="31" cy="-104" r="6"/><circle cx="37" cy="-95" r="5"/><circle cx="17" cy="-96" r="5"/></g>';
const sala = (k, dentro, o = {}) => `<svg viewBox="0 0 300 176" role="img" aria-label="${o.alt}">${o.fora || ''}
<rect x="16" y="14" width="236" height="148" fill="${o.fundo || '#fff'}"/>${o.semfaixa ? '' : `<rect x="16" y="118" width="236" height="44" fill="${k}" opacity=".9"/>`}${o.meio || ''}
<path d="M252 ${o.quebrada ? '44V14H16v148h236v-8' : o.aberta ? '58V14H16v148h236' : '162V14H16v148h236'}" fill="none" stroke="${T}" stroke-width="9" ${o.traco ? 'stroke-dasharray="14 9"' : ''}/>
${o.quebrada || o.aberta ? '' : `<path d="M252 62v96" stroke="#8c9096" stroke-width="15"/><path d="M252 62v96" stroke="${T}" stroke-width="2"/>`}${dentro}</svg>`;
const D = {
  Seguro: k => sala(k, bicho(134, 158, { dorme: 1 }), { alt: 'Cela fechada com a criatura parada, de olhos fechados' }),
  Euclide: k => sala(k, bicho(66, 158, { vazio: 1 }) + bicho(204, 158, { vazio: 1 }) + bicho(134, 158, { c: 'pula' }), { alt: 'Cela fechada; a criatura pode estar em três lugares ao mesmo tempo' }),
  Keter: k => sala(k, bicho(248, 158, { c: 'foge' }) + `<g fill="${T}"><path d="M262 52l15-7-4 15zM274 86l16-2-9 12zM279 132l14 6-13 7zM258 30l9-13 6 13z"/></g>`, { quebrada: 1, alt: 'Cela com a parede arrebentada e a criatura saindo' }),
  Thaumiel: k => sala(k, bicho(60, 158, {}) + bicho(212, 158, { cor: k, c: 'segura', antes: `<path d="M10-40l26-6M10-28l26 2" stroke="${k}" stroke-width="8" stroke-linecap="round"/>` }), { semfaixa: 1, alt: 'Uma segunda criatura, azul, segura a porta da cela para a outra não sair' }),
  Explicado: k => sala(k, '', { fora: `<rect width="300" height="176" fill="#7cc3e6"/><g fill="#fff"><circle cx="270" cy="38" r="9"/><circle cx="281" cy="34" r="11"/><circle cx="290" cy="40" r="8"/><circle cx="272" cy="126" r="7"/><circle cx="282" cy="122" r="9"/><circle cx="292" cy="127" r="7"/></g>`, fundo: '#cfcfcd', semfaixa: 1, traco: 1, aberta: 1, alt: 'Cela vazia e aberta; a cor que era da anomalia agora é o céu do lado de fora' }),
  Hiemal: k => sala(k, bicho(96, 158, { cor: '#3b86c8', c: 'empA', mais: '<path d="M14-40h20M14-28h20" stroke="#3b86c8" stroke-width="8" stroke-linecap="round"/>' }) + bicho(172, 158, { cor: '#c8471b', c: 'empB', mais: '<path d="M-14-40h-20M-14-28h-20" stroke="#c8471b" stroke-width="8" stroke-linecap="round"/>' }), { semfaixa: 1, meio: '<path d="M20 18h114v140H20z" fill="#d8ecf8"/><path d="M134 18h114v140H134z" fill="#f9dccb"/>', alt: 'Duas criaturas, uma azul e uma laranja, empurram uma à outra sem sair do lugar' }),
  Cernunnos: k => sala(k, bicho(126, 158, { dorme: 1, mais: galhos, s: .86 }) + `<path d="M274 164l14-92" stroke="#8c9096" stroke-width="13"/><path d="M274 164l14-92" stroke="${T}" stroke-width="2"/>`, { aberta: 1, fundo: '#fdf3cf', alt: 'Cela sem porta; a criatura de galhos floridos descansa lá dentro e a porta está encostada do lado de fora' }),
  Herne: k => sala(k, bicho(72, 158, { dorme: 1, mais: galhos, s: .78 }) + bicho(186, 158, { mais: `<path d="M-20-72h40v-9h-40z" fill="${k}" stroke="${T}" stroke-width="3"/><path d="M10-52h34v50H10z" fill="#aeb3b9" stroke="${T}" stroke-width="3.5"/><path d="M11-30h32v9H11z" fill="${k}"/><circle cx="27" cy="-40" r="6" fill="none" stroke="#b98700" stroke-width="3"/>` }), { aberta: 1, fundo: '#f1f4e2', alt: 'Cela aberta com duas criaturas; a de galhos floridos dorme e a outra, de elmo e escudo, fica entre ela e a saída' }),
};
const CL = {
  Seguro: ['Tranque a porta e vá almoçar. Quando voltar, vai estar igual.', 'Seguro não quer dizer inofensivo. O SCP-330 é uma tigela de balas, e quem pega a terceira perde as duas mãos. Mas ele não vai atrás de ninguém.'],
  Euclide: ['Tranque a porta e não dá para ter certeza do que vai acontecer.', 'É a classe do que é imprevisível ou ainda mal entendido. Tudo que pensa por conta própria costuma parar aqui. Na dúvida, é Euclide.'],
  Keter: ['Tranque a porta e ele arruma outro jeito de sair.', 'Conter é possível, só que caro, difícil e temporário. O SCP-682 vive num tanque de ácido. Se o ácido acaba, acabou a paz.'],
  Thaumiel: ['Ele é a tranca.', 'São as anomalias que a Fundação usa para conter as outras. O Farol chama de volta o que fugiu, e a Costureira remonta quem morreu tentando.'],
  Explicado: ['Não há mais o que trancar.', 'Um dia foi anomalia. Depois a ciência explicou, ou o mundo mudou e aquilo virou o normal. O código ganha um EX no fim, e a cela fica para as visitas.'],
  Hiemal: ['Um tranca o outro.', 'Duas anomalias que se equilibram. Tire uma da sala e a outra destrói tudo. O trabalho da equipe é garantir que ninguém ganhe.'],
  Cernunnos: ['Daria para trancar. A gente escolheu não trancar.', 'A contenção existe, só que faria mais mal do que bem, então a Fundação decide conviver. É a classe que mais rende briga no Comitê de Ética.'],
  Herne: ['Essa cela nem é dele.', 'É a anomalia que mora na cela de outra porque quer. O motivo é pessoal, e ninguém é obrigado a contar. A classe nasceu no Sítio‑19, para o Porteiro, que não sai do jardim do cervo.'],
};
const conta = c => F.filter(f => f.classe === c).length;
const cela = c => `<article class="cela" style="--k:${K[c]}">${D[c](K[c])}<div><h3>${c}</h3><p><strong>${CL[c][0]}</strong></p><p>${CL[c][1]}</p>${conta(c) > 1 ? `<button class="ver" type="button" data-classe="${c}">Ver os ${conta(c)} do sítio</button>` : `<a class="ver" href="#${F.find(f => f.classe === c).slug}">Ver ${F.find(f => f.classe === c).nome}, o único do sítio</a>`}</div></article>`;
const classes = Object.keys(CL);
$('#cl-comuns').innerHTML = classes.slice(0, 3).map(cela).join('');
$('#cl-raras').innerHTML = classes.slice(3).map(cela).join('');
$$('[data-total]').forEach(e => e.textContent = F.length);

/* ---------- 173 ---------- */
const av = ['Atrás do vidro está o SCP-173. Enquanto alguém olha para ele, ele não se mexe.', 'Ele estava mais longe, não estava?', 'Não foi impressão sua.', 'Encostou no vidro. A Força-Tarefa foi avisada. Na próxima, traga um amigo e combinem quem pisca.'];
const quadros = $$('#vidro img'), bt = $('#piscar'); let passo = 0, ocupado = false;
bt.addEventListener('click', () => {
  if (ocupado) return; ocupado = true;
  $('#vidro').classList.add('fechado');
  setTimeout(() => {
    quadros[passo].classList.remove('on'); passo = (passo + 1) % 4; quadros[passo].classList.add('on');
    $('#aviso').textContent = av[passo]; $('.rot', bt).textContent = passo === 3 ? 'Chamar a Força-Tarefa' : 'Piscar';
    $('#vidro').classList.remove('fechado'); ocupado = false;
  }, calmo ? 60 : 230);
});

/* ---------- 8900 ---------- */
const ct = $('#contagio');
ct.addEventListener('click', e => {
  const r = ct.getBoundingClientRect(), t = e.detail === 0;
  if (!ct.classList.contains('pego')) { ct.style.setProperty('--x', t ? '50%' : (e.clientX - r.left) / r.width * 100 + '%'); ct.style.setProperty('--y', t ? '50%' : (e.clientY - r.top) / r.height * 100 + '%'); }
  requestAnimationFrame(() => ct.classList.toggle('pego'));
});

/* ---------- mural ---------- */
const M = { 's19-13': 'Vestiu a porta que tiraram do jardim e nunca disse por quê.', 's19-10': 'Uma porta de hotel que abre em qualquer sala do sítio.', 's19-01': 'Feito de peças de piano. Toda porta que abre soa desafinada para ele.', 's19-11': 'Gelo e brasa na mesma partida de xadrez há quatro milhões de lances.', 's19-09': 'Um farol a 300 quilômetros do mar, para quem se perdeu no corredor.', 's19-03': 'Um guarda-roupa que muda de lugar quando ninguém olha.', 's19-02': 'Óleo com maré. Ele sobe duas vezes por dia e procura tornozelos.', 's19-04': 'Dedica uma música a você, e os SCPs soltos também escutam.', 's19-08': 'Entregue um uniforme e ela costura de volta quem vestia.', 's19-07': 'Dá para entrar na foto. O problema é a hora de sair.', 's19-06': 'Carimbou, os guardas esquecem de você. Não passe de duas vezes.' };
const porSlug = s => F.find(f => f.slug === s);
$('#mural').innerHTML = Object.entries(M).filter(([s]) => porSlug(s)).map(([s, t]) => `<a href="#${s}"><div class="q"><img src="fotos/${porSlug(s).foto}" width="942" height="606" loading="lazy" alt=""></div><strong>${porSlug(s).id} ${porSlug(s).nome}</strong><span>${t}</span></a>`).join('');

/* ---------- arquivo ---------- */
const S = [[1, 'Zona Leve', 'Bloco D, testes e o 914. Faixa verde.', '#2f9a3a'], [2, 'Zona Pesada', 'Portas grossas e o arco da Tesla na entrada. Faixa laranja.', '#c97f00'], [3, 'Ala Keter', 'Se a faixa é vermelha, você já foi longe demais.', '#cf1f1d'], [4, 'Entrada', 'Saguão, refeitório, Ala Médica e um jardim. Faixa azul.', '#2678c9'], [6, 'Ala Mista', 'Do abraço que cura ao réptil no ácido. Faixa ciano.', '#0d8c9b'], [7, '2º andar', 'Administração e as alas Segura, de Atenção e de Pesquisa. Faixa dourada.', '#a67c1a']];
const setorDe = f => f.local_.includes('2º andar') ? 7 : +(f.local_.match(/Setor (\d)/) || [, f.local_.includes('Pesada') ? 2 : 4])[1];
const ordem = f => (f.id.startsWith('S19') ? 1e6 : 0) + parseInt(f.id.replace(/^S19-|\D*/, '')) ;
F.forEach(f => f.setor = setorDe(f)); F.sort((a, b) => a.setor - b.setor || ordem(a) - ordem(b));
let filtro = null;
$('#filtros').innerHTML = classes.map(c => `<button type="button" aria-pressed="false" data-c="${c}" style="--k:${K[c]}">${c}</button>`).join('');
const limpa = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
let visiveis = F;
function lista() {
  const q = limpa($('#q').value.trim());
  visiveis = F.filter(f => (!filtro || f.classe === filtro) && (!q || limpa(f.id + ' ' + f.nome + ' ' + f.descricao).includes(q)));
  $('#setores').innerHTML = S.map(([n, nome, desc, cor]) => {
    const l = visiveis.filter(f => f.setor === n); if (!l.length) return '';
    return `<section class="setor" style="--s:${cor}"><header><span class="num">${n}</span><h3>${nome}</h3><p>${desc}</p></header><ul>${l.map(f => `<li><a href="#${f.slug}" style="--k:${K[f.classe]}"><b>${f.id.replace('SCP-', '')}</b><span>${f.nome}</span><i>${f.classe}</i></a></li>`).join('')}</ul></section>`;
  }).join('') || '<p>Nada com esse nome. Tente só o número, ou tire o filtro de classe.</p>';
  $('#conta').textContent = visiveis.length === F.length ? `${F.length} fichas` : `${visiveis.length} de ${F.length} fichas`;
  $$('#filtros button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === filtro));
}
$('#q').addEventListener('input', lista);
$('#filtros').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { filtro = filtro === b.dataset.c ? null : b.dataset.c; lista(); } });
$$('button.ver').forEach(b => b.addEventListener('click', () => { filtro = b.dataset.classe; $('#q').value = ''; lista(); $('#arquivo').scrollIntoView(); }));
lista();

/* ---------- ficha ---------- */
const dlg = $('#ficha'); let atual = null;
const par = t => t.split('\n').filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('');
const legenda = { 'scp-096': 'Rosto coberto a pedido da Segurança. É para o seu bem.', 'scp-173': 'Foto tirada por uma equipe de três pessoas.' };
function abre(f) {
  atual = f;
  const ps = f.contencao.split('\n\n'), no = ps.filter(p => /^(No sítio|Quebra de contenção):/.test(p)), res = ps.filter(p => !no.includes(p));
  const wiki = /^SCP-\d+(-EX)?$/.test(f.id);
  $('.papel').style.setProperty('--k', K[f.classe]);
  $('#f-corpo').innerHTML = `<h2 class="f-cod" id="f-nome">${f.id}</h2><p class="f-nome">${f.nome}</p>
  <dl class="f-dados"><div><dt>Classe</dt><dd><mark>${f.classe}</mark></dd></div><div><dt>Local</dt><dd>${esc(f.local_)}</dd></div></dl>
  ${f.foto ? `<figure><img src="fotos/${f.foto}" alt="${f.nome}, no jogo">${legenda[f.slug] ? `<figcaption>${legenda[f.slug]}</figcaption>` : ''}</figure>` : ''}
  <h3>Contenção</h3>${par(res.join('\n'))}
  <h3>Descrição</h3>${par(f.descricao)}
  ${no.length ? `<div class="nositio">${no.map(p => { const [t, ...r] = p.split(':'); const c = r.join(':').trim(); return `<h3>${t === 'No sítio' ? 'No jogo' : 'Se escapar'}</h3><p>${esc(c[0].toUpperCase() + c.slice(1))}</p>`; }).join('')}</div>` : ''}
  <h3>Registros</h3><ul>${f.pesquisas.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
  ${wiki ? `<p class="orig"><a href="https://scp-wiki.wikidot.com/${f.slug}">Artigo original na SCP Wiki, em inglês</a></p>` : f.id.startsWith('S19') ? '<p class="orig">Anomalia criada para este jogo.</p>' : ''}`;
  if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
}
const pelaHash = () => { const f = porSlug(location.hash.slice(1).toLowerCase()); if (f) abre(f); else if (dlg.open) dlg.close(); };
addEventListener('hashchange', pelaHash);
dlg.addEventListener('close', () => { if (atual && location.hash.slice(1) === atual.slug) history.replaceState(null, '', location.pathname + location.search); });
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
$('.fechar').addEventListener('click', () => dlg.close());
const vira = d => { const L = visiveis.includes(atual) ? visiveis : F; const f = L[(L.indexOf(atual) + d + L.length) % L.length]; history.replaceState(null, '', '#' + f.slug); abre(f); };
$('#ant').addEventListener('click', () => vira(-1)); $('#prox').addEventListener('click', () => vira(1));
dlg.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') vira(-1); if (e.key === 'ArrowRight') vira(1); });

/* ---------- equipes ---------- */
const EQ = [['Classe-D', 'Serve de cobaia. Pode cooperar com os testes ou descobrir que a grade do duto da Cela D-09 nunca foi bem presa.', 'nada, nem cartão', 100], ['Cientista', 'Escolhe o SCP, o sujeito e o protocolo na prancheta. Anota as leituras e registra o teste.', 'prancheta e cartão nível 3', 100], ['Guarda', 'Protege os cientistas, algema e escolta os Classe-D.', 'fuzil, algemas e cartão nível 3', 110], ['Mecânico', 'Conserta as portas que o SCP-096 arrebentou. De preferência depois que ele foi embora.', 'kit de ferramentas e cartão nível 3', 100], ['Força-Tarefa Móvel', 'Devolve para a cela tudo o que saiu. É a única com visão noturna.', 'fuzil, algemas, saco de contenção e cartão nível 4', 125], ['Insurgência do Caos', 'Invade, solta os Classe-D e enfrenta a Fundação. Às vezes vem em massa.', 'fuzil, algemas e um cartão nível 4 roubado', 120]];
$('#tb-eq').innerHTML = EQ.map(l => `<tr>${l.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
const ES = [['Diretor do Sítio', '#d0a136', 'Comanda o Sítio-19 pelo celular: câmeras, arquivo e votação dos protocolos de segurança.', '200 abates somando Guarda, Força-Tarefa e Caos.'], ['Conselho O5', '#9da1a8', 'Blindado, com armas experimentais. Tranca setores, chama a Força-Tarefa, e o voto vale três. O míssil dele faz curva.', 'Todas as carreiras no último posto e o Diretor liberado.'], ['Alto Comando do Caos', '#c22', 'Os líderes da Insurgência: lança-granadas, bombas C4 e rádio para chamar reforço.', 'Todas as carreiras no último posto e o Diretor liberado.']];
$('#especiais').innerHTML = ES.map(e => `<div style="--k:${e[1]}"><h4>${e[0]}</h4><p>${e[2]}</p><p>Para liberar: ${e[3][0].toLowerCase() + e[3].slice(1)}</p></div>`).join('');
const CA = { 'Cientista, por pontos de pesquisa': '0 Estagiário|2 Assistente de Pesquisa|6 Pesquisador Júnior|14 Pesquisador|28 Pesquisador Sênior|50 Doutor|85 Chefe de Pesquisa|140 Diretor de Pesquisa', 'Mecânico, por consertos': '0 Mecânico Iniciante|5 Mecânico Auxiliar|15 Mecânico|35 Mecânico Experiente|70 Mecânico Veterano|120 Mecânico-Chefe|200 Engenheiro do Sítio', 'Guarda, por abates': '0 Guarda Recruta|5 Guarda|15 Guarda Sênior|35 Inspetor|70 Supervisor|120 Chefe de Turno|200 Chefe de Segurança', 'Força-Tarefa Móvel, por abates': '0 Soldado|8 Cabo|20 3º Sargento|40 2º Sargento|70 1º Sargento|110 Subtenente|160 Tenente|230 Capitão|330 Major|450 Tenente-Coronel|600 Coronel', 'Insurgência do Caos, por abates': '0 Recruta da Insurgência|8 Combatente|20 Sabotador|40 Saqueador|70 Veterano do Caos|110 Operador|160 Tenente da Insurgência|230 Capitão da Insurgência|330 Comandante de Célula|450 Comandante de Operações|600 Senhor da Guerra' };
$('#carreiras').innerHTML = Object.entries(CA).map(([n, p]) => `<details><summary>${n}</summary><ol>${p.split('|').map(x => { const i = x.indexOf(' '); return `<li>${x.slice(i + 1)}<span>${x.slice(0, i)}</span></li>`; }).join('')}</ol></details>`).join('');

/* ---------- falas (do jogo) ---------- */
const CO = [
  [['Téc. Moreira', 'Essa porta foi arrombada por dentro.'], ['Guarda Souza', 'Não tinha ninguém dentro.'], ['Téc. Moreira', 'Eu só conserto. Não pergunto.']],
  [['D-1873', 'Repete o que você falou.'], ['D-6043', 'Falei que teu número é feio.'], ['D-3283', 'APOSTO MEU PUDIM NO DA DIREITA!', 1], ['Épsilon-11 Rocha', 'PARÔ! PARÔ A PALHAÇADA!', 1], ['D-1873', 'A gente tava ensaiando.']],
  [['Dr. Almeida', 'Quem está ganhando no xadrez?'], ['Dr. Kowalski', 'Ninguém. Graças a Deus.'], ['Dr. Almeida', 'Passei lá e torci um pouquinho.'], ['Dr. Kowalski', 'VOCÊ FEZ O QUÊ?', 1]],
  [['D-2168', 'O que tinha na bandeja hoje?'], ['D-8774', 'Cinza.'], ['D-2168', 'Cinza o quê?'], ['D-8774', 'Só cinza.']],
];
$('#conversas').innerHTML = CO.map(c => { const a = c[0][0]; return `<div class="conversa">${c.map(([q, t, g]) => `<p class="fala${q === a ? '' : ' d'}${g ? ' grito' : ''}"><small>${q}</small><span>${t}</span></p>`).join('')}</div>`; }).join('');

/* ---------- faixa do teto acompanha o setor ---------- */
const nav = $$('.teto nav a');
const ob = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return;
  document.documentElement.style.setProperty('--faixa', `var(--${e.target.dataset.cor})`);
  nav.forEach(a => a.getAttribute('href') === '#' + e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
}), { rootMargin: '-80px 0px -82% 0px' });
$$('[data-cor]').forEach(s => ob.observe(s));

const mn = $('.menu'), nv = $('#nav'), abreMenu = v => { nv.classList.toggle('aberto', v); mn.setAttribute('aria-expanded', nv.classList.contains('aberto')); };
mn.addEventListener('click', () => abreMenu()); nv.addEventListener('click', () => abreMenu(false));

/* ---------- pétalas ---------- */
const cv = $('#petalas');
if (!calmo) {
  const g = cv.getContext('2d'); let on = false, P = [], ant = 0;
  const med = () => { cv.width = cv.clientWidth; cv.height = cv.clientHeight; };
  const nova = y => ({ x: Math.random() * cv.width, y: y ?? -20, r: 5 + Math.random() * 8, a: Math.random() * 6, v: 22 + Math.random() * 30, f: Math.random() * 6 });
  const laco = t => { if (!on) return; const dt = Math.min(.05, (t - ant) / 1000); ant = t; g.clearRect(0, 0, cv.width, cv.height);
    P.forEach((p, i) => { p.y += p.v * dt; p.x += Math.sin(t / 900 + p.f) * 26 * dt; p.a += dt * .9; if (p.y > cv.height + 20) P[i] = nova();
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, .45 + .4 * Math.abs(Math.sin(t / 700 + p.f))); g.fillStyle = i % 3 ? '#ffe680' : '#fff3b8'; g.beginPath(); g.moveTo(0, -p.r); g.bezierCurveTo(p.r, -p.r, p.r, p.r * .6, 0, p.r); g.bezierCurveTo(-p.r, p.r * .6, -p.r, -p.r, 0, -p.r); g.fill(); g.restore(); });
    requestAnimationFrame(laco); };
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !on) { on = true; med(); if (!P.length) P = Array.from({ length: cv.width < 700 ? 14 : 30 }, () => nova(Math.random() * cv.height)); ant = performance.now(); requestAnimationFrame(laco); } else if (!e.isIntersecting) on = false; }).observe(cv);
  addEventListener('resize', med);
}
pelaHash();
})();
