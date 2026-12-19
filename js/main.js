// Service Solution — interações do site
(function () {
  document.documentElement.classList.add('js');

  // Textos das páginas em inglês (en.html e sales.html)
  var EN = document.documentElement.lang === 'en';
  function L(pt, en) { return EN ? en : pt; }

  // Botão PT/EN: lembra a escolha do visitante
  document.querySelectorAll('[data-idioma]').forEach(function (a) {
    a.addEventListener('click', function () { try { localStorage.setItem('ss-idioma', a.getAttribute('data-idioma')); } catch (e) {} });
  });

  // Ano no rodapé
  var ano = document.getElementById('ano');
  if (ano) ano.textContent = new Date().getFullYear();

  // Sombra no topo ao rolar
  var topo = document.getElementById('topo');
  function aoRolar() { topo.classList.toggle('rolado', window.scrollY > 8); }
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  // Menu móvel
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu');
  function fechar() { menu.classList.remove('aberto'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', L('Abrir menu', 'Open menu')); }
  btn.addEventListener('click', function () {
    var aberto = menu.classList.toggle('aberto');
    btn.setAttribute('aria-expanded', String(aberto));
    btn.setAttribute('aria-label', aberto ? L('Fechar menu', 'Close menu') : L('Abrir menu', 'Open menu'));
  });
  menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', fechar); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fechar(); });

  // Botões "Solicitar proposta" etc. já escolhem o assunto do formulário
  var assunto = document.getElementById('assunto');
  if (assunto) document.querySelectorAll('[data-assunto]').forEach(function (a) {
    a.addEventListener('click', function () { assunto.value = a.getAttribute('data-assunto'); });
  });

  // Formulário: monta a mensagem e abre WhatsApp ou e-mail (site estático, nada é guardado)
  var form = document.getElementById('form-contato');
  var erro = document.getElementById('form-erro');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var faltando = ['nome', 'mensagem'].filter(function (n) {
      var vazio = !f[n].value.trim();
      f[n].setAttribute('aria-invalid', vazio ? 'true' : 'false');
      return vazio;
    });
    erro.hidden = faltando.length === 0;
    if (faltando.length) { f[faltando[0]].focus(); return; }

    var linhas = [
      L('Olá! Vim pelo site da Service Solution.', 'Hello! I found you through the Service Solution website.'),
      L('*Assunto:* ', '*Subject:* ') + f.assunto.value,
      L('*Nome:* ', '*Name:* ') + f.nome.value.trim()
    ];
    if (f.clinica.value.trim()) linhas.push(L('*Clínica/hospital:* ', '*Clinic/hospital:* ') + f.clinica.value.trim());
    if (f.cidade.value.trim()) linhas.push(L('*Cidade:* ', '*City and country:* ') + f.cidade.value.trim());
    if (f.equipamento.value.trim()) linhas.push(L('*Equipamento:* ', '*Equipment:* ') + f.equipamento.value.trim());
    linhas.push('', f.mensagem.value.trim());
    var texto = linhas.join('\n');

    var via = (e.submitter && e.submitter.value) || 'wa';
    if (via === 'email') {
      window.location.href = 'mailto:fabio.moura6@icloud.com?subject=' +
        encodeURIComponent(L('Site — ', 'Website — ') + f.assunto.value) + '&body=' + encodeURIComponent(texto.replace(/\*/g, ''));
    } else {
      window.open('https://wa.me/5554996572095?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    }
  });

  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.revela').forEach(function (el) { el.classList.add('visivel'); });
    return;
  }

  // Animação de entrada
  var obs = new IntersectionObserver(function (itens) {
    itens.forEach(function (i) {
      if (i.isIntersecting) { i.target.classList.add('visivel'); obs.unobserve(i.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.revela').forEach(function (el, n) {
    el.style.transitionDelay = (n % 4) * 70 + 'ms';
    obs.observe(el);
  });

  // Destaca o item do menu da seção visível
  var links = {};
  menu.querySelectorAll('a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var obsSecao = new IntersectionObserver(function (itens) {
    itens.forEach(function (i) {
      if (i.isIntersecting && links[i.target.id]) {
        Object.keys(links).forEach(function (k) { links[k].classList.remove('ativo'); });
        links[i.target.id].classList.add('ativo');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) obsSecao.observe(s); });
})();
