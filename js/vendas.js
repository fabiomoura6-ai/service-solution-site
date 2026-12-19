// Service Solution — vitrine de equipamentos à venda
(function () {
  var WA = '5554996572095';

  // Página em inglês (sales.html): usa os campos *_en do catálogo; sem tradução, mostra o português
  var EN = document.documentElement.lang === 'en';
  function L(pt, en) { return EN ? en : pt; }
  var TRAD = { 'Novo': 'New', 'Seminovo': 'Pre-owned', 'Seminovo revisado': 'Pre-owned, serviced', 'Usado revisado': 'Used, serviced', 'Usado no estado': 'Used, as is',
    'Cirurgia': 'Surgery', 'Diagnóstico e imagem': 'Diagnostics and imaging', 'Consultório e refração': 'Office and refraction', 'Peças e acessórios': 'Parts and accessories' };
  function tr(v) { return (EN && TRAD[v]) || v; }
  function campo(e, c) { var v = e[c + '_en']; return EN && v && v.length ? v : e[c]; }
  var lista = (window.CATALOGO || []).filter(function (e) { return e.status !== 'vendido'; });
  var ORDEM_CAT = ['Lasers', 'Cirurgia', 'Diagnóstico e imagem', 'Consultório e refração', 'Peças e acessórios'];
  var ORDEM_COND = ['Novo', 'Seminovo', 'Seminovo revisado', 'Usado revisado', 'Usado no estado'];

  lista.sort(function (a, b) {
    if (!!b.destaque !== !!a.destaque) return b.destaque ? 1 : -1;
    return String(b.codigo).localeCompare(String(a.codigo), 'pt', { numeric: true });
  });

  var $ = function (id) { return document.getElementById(id); };
  var grid = $('vitrine-grid'), vazio = $('vitrine-vazio'), conta = $('vitrine-conta');
  var selCond = $('filtro-cond'), busca = $('filtro-busca'), cats = $('filtro-cat');
  var filtro = { cat: '', cond: '', texto: '' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function semAcento(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function linkItem(e) { return location.href.split('#')[0] + '#' + encodeURIComponent(e.codigo); }
  function waItem(e) {
    var t = L('Olá! Tenho interesse no equipamento *', 'Hello! I am interested in the *') + campo(e, 'nome') + '*' + (e.codigo ? L(' (código ', ' (code ') + e.codigo + ')' : '') +
      L(' que vi no site da Service Solution.\n', ' I saw on the Service Solution website.\n') + linkItem(e);
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
  }
  function ordenar(valores, ordem) {
    return valores.sort(function (a, b) {
      var ia = ordem.indexOf(a), ib = ordem.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b, 'pt');
    });
  }
  function unicos(campo) {
    var vistos = {};
    lista.forEach(function (e) { if (e[campo]) vistos[e[campo]] = (vistos[e[campo]] || 0) + 1; });
    return vistos;
  }
  function selos(e) {
    var h = '';
    if (e.condicao) h += '<span class="selo-item selo-item--cond">' + esc(tr(e.condicao)) + '</span>';
    if (e.status === 'reservado') h += '<span class="selo-item selo-item--reservado">' + L('Reservado', 'Reserved') + '</span>';
    return h;
  }

  // Filtros
  var porCat = unicos('categoria');
  var chips = [['', L('Todos', 'All'), lista.length]].concat(ordenar(Object.keys(porCat), ORDEM_CAT).map(function (c) { return [c, tr(c), porCat[c]]; }));
  cats.innerHTML = chips.map(function (c, i) {
    return '<button type="button" class="chip" data-cat="' + esc(c[0]) + '" aria-pressed="' + (i === 0) + '">' + esc(c[1]) + ' <small>' + c[2] + '</small></button>';
  }).join('');
  cats.addEventListener('click', function (ev) {
    var b = ev.target.closest('.chip'); if (!b) return;
    filtro.cat = b.getAttribute('data-cat');
    cats.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    render();
  });
  ordenar(Object.keys(unicos('condicao')), ORDEM_COND).forEach(function (c) {
    var o = document.createElement('option'); o.value = c; o.textContent = tr(c); selCond.appendChild(o);
  });
  selCond.addEventListener('change', function () { filtro.cond = selCond.value; render(); });
  busca.addEventListener('input', function () { filtro.texto = semAcento(busca.value.trim()); render(); });
  if (!lista.length) document.querySelector('.filtros').hidden = true;

  // Cartões
  function render() {
    var itens = lista.filter(function (e) {
      if (filtro.cat && e.categoria !== filtro.cat) return false;
      if (filtro.cond && e.condicao !== filtro.cond) return false;
      if (filtro.texto) {
        var alvo = semAcento([e.nome, campo(e, 'nome'), e.fabricante, e.categoria, tr(e.categoria), campo(e, 'descricao'), e.codigo].join(' '));
        if (alvo.indexOf(filtro.texto) < 0) return false;
      }
      return true;
    });
    grid.innerHTML = itens.map(function (e, i) {
      var foto = e.fotos && e.fotos[0]
        ? '<img src="' + esc(e.fotos[0]) + '" alt="' + esc(campo(e, 'nome')) + '" loading="' + (i < 6 ? 'eager' : 'lazy') + '">'
        : '<div class="produto__sem-foto"><svg aria-hidden="true"><use href="#emblema"/></svg><span>' + L('Foto em breve', 'Photo coming soon') + '</span></div>';
      var meta = [e.fabricante, e.ano].filter(Boolean).map(esc).join(' · ');
      return '<article class="produto">' +
        '<button type="button" class="produto__foto" data-abrir="' + esc(e.codigo) + '" aria-label="' + L('Ver detalhes de ', 'See details of ') + esc(campo(e, 'nome')) + '">' + foto +
        '<span class="produto__selos">' + selos(e) + '</span></button>' +
        '<div class="produto__info">' +
        '<p class="produto__cat">' + esc(tr(e.categoria) || '') + '</p>' +
        '<h3>' + esc(campo(e, 'nome')) + '</h3>' +
        (meta ? '<p class="produto__meta">' + meta + '</p>' : '') +
        '<p class="produto__preco">' + L('Preço <b>sob consulta</b>', 'Price <b>on request</b>') + '</p>' +
        '<div class="produto__acoes">' +
        '<button type="button" class="btn btn--ghost btn--sm" data-abrir="' + esc(e.codigo) + '">' + L('Detalhes', 'Details') + '</button>' +
        '<a class="btn btn--wa btn--sm" href="' + waItem(e) + '" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg>' + L('Tenho interesse', 'I\'m interested') + '</a>' +
        '</div></div></article>';
    }).join('');

    var nada = itens.length === 0;
    vazio.hidden = !nada;
    if (nada && lista.length) {
      $('vazio-titulo').textContent = L('Nenhum equipamento com esses filtros', 'No equipment matches these filters');
      $('vazio-texto').textContent = L('Tente outra categoria ou condição, ou diga o que você procura que buscamos para você.', 'Try another category or condition, or tell us what you need and we will look for it.');
    }
    conta.textContent = lista.length ? itens.length + (itens.length === 1 ? L(' equipamento', ' item') : L(' equipamentos', ' items')) : '';
  }

  // Detalhes (janela)
  var modal = $('modal');
  function abrir(codigo, semHash) {
    var e = lista.filter(function (x) { return String(x.codigo) === String(codigo); })[0];
    if (!e || !modal.showModal) return;
    var fotos = e.fotos || [];
    var foto = $('modal-foto');
    foto.src = fotos[0] || 'img/og-emblema.png'; foto.alt = campo(e, 'nome');
    $('modal-miniaturas').innerHTML = fotos.length > 1 ? fotos.map(function (f, i) {
      return '<button type="button" data-foto="' + esc(f) + '" aria-label="' + L('Foto ', 'Photo ') + (i + 1) + '" aria-pressed="' + (i === 0) + '"><img src="' + esc(f) + '" alt=""></button>';
    }).join('') : '';
    $('modal-meta').textContent = [tr(e.categoria), e.fabricante, e.ano].filter(Boolean).join(' · ');
    $('modal-titulo').textContent = campo(e, 'nome');
    $('modal-selos').innerHTML = selos(e);
    $('modal-descricao').textContent = campo(e, 'descricao') || '';
    $('modal-itens').innerHTML = (campo(e, 'itens') || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    $('modal-wa').href = waItem(e);
    $('modal-codigo').textContent = e.codigo ? L('Código ', 'Code ') + e.codigo : '';
    modal.showModal();
    if (!semHash) history.replaceState(null, '', '#' + encodeURIComponent(e.codigo));
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-abrir]'); if (a) abrir(a.getAttribute('data-abrir'));
  });
  $('modal-miniaturas').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-foto]'); if (!b) return;
    $('modal-foto').src = b.getAttribute('data-foto');
    this.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
  });
  modal.addEventListener('click', function (ev) {
    if (ev.target === modal || ev.target.closest('[data-fechar]')) modal.close();
  });
  modal.addEventListener('close', function () {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  });

  render();
  function abrirPeloEndereco() {
    if (location.hash.length > 1 && !modal.open) abrir(decodeURIComponent(location.hash.slice(1)), true);
  }
  abrirPeloEndereco();
  window.addEventListener('hashchange', abrirPeloEndereco);

  // Formulários "Procuro" e "Venda seu equipamento" → WhatsApp
  function ligarForm(id, titulo, campos) {
    var form = $(id); if (!form) return;
    var erro = form.querySelector('.form__erro');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var f = form.elements;
      var faltando = ['equipamento', 'nome'].filter(function (n) {
        var v = !f[n].value.trim(); f[n].setAttribute('aria-invalid', v ? 'true' : 'false'); return v;
      });
      erro.hidden = !faltando.length;
      if (faltando.length) { f[faltando[0]].focus(); return; }
      var linhas = [L('Olá! Vim pelo site da Service Solution.', 'Hello! I found you through the Service Solution website.'), '*' + titulo + '*'];
      campos.forEach(function (c) { var v = f[c[0]].value.trim(); if (v) linhas.push('*' + c[1] + ':* ' + v); });
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(linhas.join('\n')), '_blank', 'noopener');
    });
  }
  ligarForm('form-procuro', L('Procuro um equipamento', 'Looking for equipment'), [['equipamento', L('Equipamento', 'Equipment')], ['nome', L('Nome', 'Name')], ['clinica', L('Clínica/cidade', 'Clinic/city and country')], ['detalhes', L('Detalhes', 'Details')]]);
  ligarForm('form-venda', L('Quero vender um equipamento', 'I want to sell equipment'), [['equipamento', L('Equipamento', 'Equipment')], ['ano', L('Ano', 'Year')], ['estado', L('Estado', 'Condition')], ['cidade', L('Cidade', 'City and country')], ['nome', L('Nome', 'Name')], ['clinica', L('Clínica/hospital', 'Clinic/hospital')], ['obs', L('Observações', 'Notes')]]);
})();
