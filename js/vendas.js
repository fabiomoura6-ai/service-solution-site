// Service Solution — vitrine de equipamentos à venda
(function () {
  var WA = '5511977720013';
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
    var t = 'Olá! Tenho interesse no equipamento *' + e.nome + '*' + (e.codigo ? ' (código ' + e.codigo + ')' : '') +
      ' que vi no site da Service Solution.\n' + linkItem(e);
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
    if (e.condicao) h += '<span class="selo-item selo-item--cond">' + esc(e.condicao) + '</span>';
    if (e.status === 'reservado') h += '<span class="selo-item selo-item--reservado">Reservado</span>';
    return h;
  }

  // Filtros
  var porCat = unicos('categoria');
  var chips = [['', 'Todos', lista.length]].concat(ordenar(Object.keys(porCat), ORDEM_CAT).map(function (c) { return [c, c, porCat[c]]; }));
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
    var o = document.createElement('option'); o.value = c; o.textContent = c; selCond.appendChild(o);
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
        var alvo = semAcento([e.nome, e.fabricante, e.categoria, e.descricao, e.codigo].join(' '));
        if (alvo.indexOf(filtro.texto) < 0) return false;
      }
      return true;
    });
    grid.innerHTML = itens.map(function (e, i) {
      var foto = e.fotos && e.fotos[0]
        ? '<img src="' + esc(e.fotos[0]) + '" alt="' + esc(e.nome) + '" loading="' + (i < 6 ? 'eager' : 'lazy') + '">'
        : '<div class="produto__sem-foto"><svg aria-hidden="true"><use href="#emblema"/></svg><span>Foto em breve</span></div>';
      var meta = [e.fabricante, e.ano].filter(Boolean).map(esc).join(' · ');
      return '<article class="produto">' +
        '<button type="button" class="produto__foto" data-abrir="' + esc(e.codigo) + '" aria-label="Ver detalhes de ' + esc(e.nome) + '">' + foto +
        '<span class="produto__selos">' + selos(e) + '</span></button>' +
        '<div class="produto__info">' +
        '<p class="produto__cat">' + esc(e.categoria || '') + '</p>' +
        '<h3>' + esc(e.nome) + '</h3>' +
        (meta ? '<p class="produto__meta">' + meta + '</p>' : '') +
        '<p class="produto__preco">Preço <b>sob consulta</b></p>' +
        '<div class="produto__acoes">' +
        '<button type="button" class="btn btn--ghost btn--sm" data-abrir="' + esc(e.codigo) + '">Detalhes</button>' +
        '<a class="btn btn--wa btn--sm" href="' + waItem(e) + '" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg>Tenho interesse</a>' +
        '</div></div></article>';
    }).join('');

    var nada = itens.length === 0;
    vazio.hidden = !nada;
    if (nada && lista.length) {
      $('vazio-titulo').textContent = 'Nenhum equipamento com esses filtros';
      $('vazio-texto').textContent = 'Tente outra categoria ou condição, ou diga o que você procura que buscamos para você.';
    }
    conta.textContent = lista.length ? itens.length + (itens.length === 1 ? ' equipamento' : ' equipamentos') : '';
  }

  // Detalhes (janela)
  var modal = $('modal');
  function abrir(codigo, semHash) {
    var e = lista.filter(function (x) { return String(x.codigo) === String(codigo); })[0];
    if (!e || !modal.showModal) return;
    var fotos = e.fotos || [];
    var foto = $('modal-foto');
    foto.src = fotos[0] || 'img/og-emblema.png'; foto.alt = e.nome;
    $('modal-miniaturas').innerHTML = fotos.length > 1 ? fotos.map(function (f, i) {
      return '<button type="button" data-foto="' + esc(f) + '" aria-label="Foto ' + (i + 1) + '" aria-pressed="' + (i === 0) + '"><img src="' + esc(f) + '" alt=""></button>';
    }).join('') : '';
    $('modal-meta').textContent = [e.categoria, e.fabricante, e.ano].filter(Boolean).join(' · ');
    $('modal-titulo').textContent = e.nome;
    $('modal-selos').innerHTML = selos(e);
    $('modal-descricao').textContent = e.descricao || '';
    $('modal-itens').innerHTML = (e.itens || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    $('modal-wa').href = waItem(e);
    $('modal-codigo').textContent = e.codigo ? 'Código ' + e.codigo : '';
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
      var linhas = ['Olá! Vim pelo site da Service Solution.', '*' + titulo + '*'];
      campos.forEach(function (c) { var v = f[c[0]].value.trim(); if (v) linhas.push('*' + c[1] + ':* ' + v); });
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(linhas.join('\n')), '_blank', 'noopener');
    });
  }
  ligarForm('form-procuro', 'Procuro um equipamento', [['equipamento', 'Equipamento'], ['nome', 'Nome'], ['clinica', 'Clínica/cidade'], ['detalhes', 'Detalhes']]);
  ligarForm('form-venda', 'Quero vender um equipamento', [['equipamento', 'Equipamento'], ['ano', 'Ano'], ['estado', 'Estado'], ['cidade', 'Cidade'], ['nome', 'Nome'], ['clinica', 'Clínica/hospital'], ['obs', 'Observações']]);
})();
