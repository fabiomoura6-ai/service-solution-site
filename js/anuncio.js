// Service Solution — anúncio automático de equipamentos à venda (página inicial)
// Aparece depois de alguns segundos ou de rolar parte da página, mostra os
// equipamentos do catálogo em rodízio e some de vez quando o visitante fecha.
(function () {
  var EN = document.documentElement.lang === 'en';
  function L(pt, en) { return EN ? en : pt; }
  var COND = { 'Novo': 'New', 'Seminovo': 'Pre-owned', 'Seminovo revisado': 'Pre-owned, serviced', 'Usado revisado': 'Used, serviced', 'Usado no estado': 'Used, as is' };
  var CHAVE = 'ss-anuncio-fechado';
  var ESPERA = 10000;      // ms até aparecer sozinho
  var ROLAGEM = 0.3;       // ou ao rolar 30% da página
  var TROCA = 7000;        // ms entre um equipamento e outro

  try { if (sessionStorage.getItem(CHAVE)) return; } catch (e) {}
  var itens = (window.CATALOGO || []).filter(function (e) {
    return e.status !== 'vendido' && e.fotos && e.fotos[0];
  });
  if (!itens.length) return;
  // Começa por um equipamento aleatório para variar entre visitas
  var pos = Math.floor(Math.random() * itens.length);
  var poucoMovimento = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var el = document.createElement('aside');
  el.className = 'anuncio';
  el.setAttribute('aria-label', L('Equipamento à venda', 'Equipment for sale'));
  el.innerHTML =
    '<button type="button" class="anuncio__fechar" aria-label="' + L('Fechar anúncio', 'Close ad') + '">&times;</button>' +
    '<a class="anuncio__link">' +
      '<span class="anuncio__foto"><img alt=""></span>' +
      '<span class="anuncio__texto">' +
        '<span class="anuncio__selo"></span>' +
        '<strong class="anuncio__nome"></strong>' +
        '<span class="anuncio__preco">' + L('Preço sob consulta', 'Price on request') + '</span>' +
        '<span class="anuncio__cta">' + L('Ver equipamento', 'See equipment') + ' →</span>' +
      '</span>' +
    '</a>' +
    '<span class="anuncio__pontos" aria-hidden="true"></span>';
  document.body.appendChild(el);

  var link = el.querySelector('.anuncio__link'), img = el.querySelector('img');
  var selo = el.querySelector('.anuncio__selo'), nome = el.querySelector('.anuncio__nome');
  var pontos = el.querySelector('.anuncio__pontos');
  pontos.innerHTML = itens.length > 1 ? itens.map(function () { return '<i></i>'; }).join('') : '';

  function mostrarItem(i) {
    var e = itens[i], titulo = (EN && e.nome_en) || e.nome;
    link.href = L('vendas.html#', 'sales.html#') + encodeURIComponent(e.codigo);
    img.src = e.fotos[0];
    selo.textContent = L('À venda', 'For sale') + (e.condicao ? ' · ' + ((EN && COND[e.condicao]) || e.condicao) : '');
    nome.textContent = titulo;
    link.setAttribute('aria-label', L('À venda: ', 'For sale: ') + titulo + L('. Ver equipamento', '. See equipment'));
    Array.prototype.forEach.call(pontos.children, function (p, k) { p.className = k === i ? 'ativo' : ''; });
  }
  mostrarItem(pos);
  // Pré-carrega as próximas fotos para a troca não piscar
  itens.forEach(function (e) { new Image().src = e.fotos[0]; });

  var timer = null, pausado = false, aberto = false, escondidoPorSecao = false;
  function proximo() {
    if (pausado || escondidoPorSecao || itens.length < 2) return;
    if (poucoMovimento) { pos = (pos + 1) % itens.length; mostrarItem(pos); return; }
    el.classList.add('anuncio--trocando');
    setTimeout(function () {
      pos = (pos + 1) % itens.length; mostrarItem(pos);
      el.classList.remove('anuncio--trocando');
    }, 250);
  }
  function abrir() {
    if (aberto) return;
    aberto = true;
    el.classList.add('anuncio--visivel');
    timer = setInterval(proximo, TROCA);
    window.removeEventListener('scroll', aoRolar);
  }
  function aoRolar() {
    var total = document.documentElement.scrollHeight - innerHeight;
    if (total > 0 && scrollY / total >= ROLAGEM) abrir();
  }
  setTimeout(abrir, ESPERA);
  window.addEventListener('scroll', aoRolar, { passive: true });

  el.querySelector('.anuncio__fechar').addEventListener('click', function () {
    clearInterval(timer);
    el.classList.remove('anuncio--visivel');
    setTimeout(function () { el.remove(); }, 400);
    try { sessionStorage.setItem(CHAVE, '1'); } catch (e) {}
  });
  // Pausa o rodízio enquanto o visitante olha ou navega pelo teclado
  el.addEventListener('mouseenter', function () { pausado = true; });
  el.addEventListener('mouseleave', function () { pausado = false; });
  el.addEventListener('focusin', function () { pausado = true; });
  el.addEventListener('focusout', function () { pausado = false; });

  // Sai da frente do formulário de contato e do rodapé
  if ('IntersectionObserver' in window) {
    var alvos = document.querySelectorAll('#contato, footer');
    var visiveis = new Set();
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) { en.isIntersecting ? visiveis.add(en.target) : visiveis.delete(en.target); });
      escondidoPorSecao = visiveis.size > 0;
      el.classList.toggle('anuncio--recolhido', escondidoPorSecao);
    }, { threshold: 0.15 });
    alvos.forEach(function (a) { obs.observe(a); });
  }
})();
