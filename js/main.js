(function () {
  'use strict';

  /* =========================================================
     EDITE AQUI — dados que mudam com frequência
     ========================================================= */

  // Número de WhatsApp com DDI e DDD, somente dígitos (confirmado).
  // Todas as links de WhatsApp da página são montadas a partir desta única constante.
  var WHATSAPP_NUMBER = '5511979860261';

  // Horários de funcionamento (confirmados): aberto todos os dias.
  // Seg–sex até 15h; fins de semana e feriados até 17h.
  // Formato: { abre: 'HH:MM', fecha: 'HH:MM' }. Use null para um dia sem horário confirmado.
  // Para um dia que nunca abre, use { fechado: true }.
  var HORARIOS = {
    seg: { abre: '11:00', fecha: '15:00' },
    ter: { abre: '11:00', fecha: '15:00' },
    qua: { abre: '11:00', fecha: '15:00' },
    qui: { abre: '11:00', fecha: '15:00' },
    sex: { abre: '11:00', fecha: '15:00' },
    sab: { abre: '11:00', fecha: '17:00' },
    dom: { abre: '11:00', fecha: '17:00' }
  };

  // FERIADOS: feriados nacionais abrem das 11h às 17h (data fixa em MM-DD).
  // O selo "Aberto agora" considera também Carnaval, Sexta-feira Santa e Corpus Christi,
  // calculados a partir da Páscoa. Se houver feriado local, inclua a data em FERIADOS_FIXOS.
  var FERIADOS_FIXOS = ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '12-25'];
  var HORARIO_FERIADO = { abre: '11:00', fecha: '17:00' };

  // PRATO DO DIA — como o Leo atualiza:
  // 1) Edite este array PRATOS_DO_DIA, logo aqui no topo de js/main.js.
  // 2) Cada item segue o formato:
  //      { nome: 'Feijoada com couve', descricao: 'Servida com arroz, farofa e laranja.' }
  // 3) Use uma descrição curta (uma linha). Para esconder o bloco, deixe o array vazio: [].
  // 4) Não precisa mexer no HTML nem rodar build: salve o arquivo e recarregue a página.
  // Enquanto o array estiver vazio, o bloco "Hoje no fogão" fica invisível.
  var PRATOS_DO_DIA = [];

  // Preço do self-service (comida à vontade) por pessoa. Crianças de 5 a 12 anos
  // pagam metade do valor em qualquer dia (calculado automaticamente).
  var PRECOS = {
    semana: 40,
    fds: 50,
    feriado: 50
  };
  var IDADE_CRIANCA = '5 a 12 anos';

  // Links diretos das avaliações no Google, na mesma ordem dos cards.
  // Copie o link de cada avaliação no Google Maps e cole aqui.
  // Com '' (vazio), o card abre a página de avaliações do restaurante.
  var REVIEW_LINKS = ['', '', '', '', ''];
  var URL_AVALIACOES = 'https://www.google.com/maps/place/?q=place_id:ChIJR6-Qm2OrzpQRdvUmJ9u0VYQ';

  /* =========================================================
     Fim da área de edição
     ========================================================= */

  // Brasas do hero e do rodapé (mesmo efeito, em escalas diferentes)
  function criarBrasas(id, quantidade) {
    var box = document.getElementById(id);
    if (!box) return;
    for (var i = 0; i < quantidade; i++) {
      var s = document.createElement('span');
      s.className = 'ember';
      var size = 3 + (i % 4) * 2;
      s.style.left = ((i * 37 + 8) % 62) + 'vw';
      s.style.bottom = (-10 + (i % 5) * 18) + 'px';
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.animationDuration = (6 + (i % 7) * 1.3).toFixed(1) + 's';
      s.style.animationDelay = '-' + ((i * 0.83) % 8).toFixed(1) + 's';
      box.appendChild(s);
    }
  }
  criarBrasas('embers', 26);
  criarBrasas('embers-footer', 16);

  /* =========================================================
     Vídeo de fundo da Hero
     Regra de ouro: nada de vídeo no caminho crítico. O LCP é o
     hero.webp (preload no <head>); o vídeo só recebe src depois
     do load/idle. Desktop usa o corte horizontal; até 800px usa
     o corte vertical. Reduced-motion e Save-Data/2G são ignorados.
     ========================================================= */
  (function () {
    var hero = document.querySelector('.hero');
    var video = document.getElementById('hero-video');
    if (!hero || !video) return;

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var mobileQuery = window.matchMedia ? window.matchMedia('(max-width: 800px)') : null;
    var conn = navigator.connection || navigator.mozConnection || null;
    var economia = conn && (conn.saveData === true || /2g$/.test(conn.effectiveType || ''));
    if (reduce || economia) return;

    function srcAtual() {
      return mobileQuery && mobileQuery.matches
        ? 'images/otimizadas/hero-video-mobile.mp4'
        : 'images/otimizadas/hero-video.mp4';
    }

    function reproduzir() {
      var promessa = video.play();
      if (promessa && promessa.catch) promessa.catch(function () { /* autoplay bloqueado: mantém o WebP */ });
    }

    function iniciar() {
      if (video.dataset.carregado) return;
      video.dataset.carregado = '1';
      video.src = srcAtual();
      reproduzir();
    }

    function agendar(callback) {
      if (window.requestIdleCallback) window.requestIdleCallback(callback, { timeout: 3000 });
      else window.setTimeout(callback, 1500);
    }

    var disparado = false;
    function disparar() {
      if (disparado) return;
      disparado = true;
      agendar(iniciar);
    }
    // Não depende só do load: Mapbox e Google Fonts podem demorar.
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { window.setTimeout(disparar, 1200); }, { once: true });
    } else {
      window.setTimeout(disparar, 1200);
    }
    window.addEventListener('load', disparar, { once: true });

    // Se a janela cruzar 800px, troca o corte sem recarregar a página.
    if (mobileQuery) {
      function trocarCorte() {
        if (!video.dataset.carregado) return;
        video.src = srcAtual();
        video.load();
        reproduzir();
      }
      if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', trocarCorte);
      else if (mobileQuery.addListener) mobileQuery.addListener(trocarCorte);
    }

    video.addEventListener('playing', function () {
      video.parentElement.classList.add('is-playing');
      hero.classList.add('has-video');
    });
    video.addEventListener('error', function () {
      video.parentElement.classList.remove('is-playing');
      hero.classList.remove('has-video');
    });

    // Não gasta CPU/bateria com o vídeo fora da tela ou com a aba em segundo plano.
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (entradas) {
        if (entradas[0].isIntersecting && video.dataset.carregado) reproduzir();
        else video.pause();
      }, { threshold: 0.01 }).observe(hero);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) video.pause();
      else if (video.dataset.carregado) reproduzir();
    });
  })();

  // Calculadora de grupo: adultos + crianças de 5 a 12 anos (meio preço)
  var pessoas = 4, criancas = 0, dia = 'semana';
  var elPessoas = document.getElementById('pessoas');
  var elCriancas = document.getElementById('criancas');
  var elTotal = document.getElementById('total');
  var elDica = document.getElementById('dica');
  var elPrecoNota = document.getElementById('preco-nota');
  var fmt = function (n) { return 'R$ ' + n.toLocaleString('pt-BR'); };
  var dicas = {
    semana: 'Dia de semana: as avaliações não apontam fila. Almoço das 11h às 15h.',
    fds: 'As avaliações citam fila nos fins de semana por causa de excursões. Chegue cedo: o almoço vai das 11h às 17h.',
    feriado: 'Feriado: o almoço vai das 11h às 17h. Costuma ter mais movimento, então chegue cedo.'
  };

  function render() {
    var preco = PRECOS[dia];
    var precoCrianca = preco / 2;
    elPessoas.textContent = pessoas;
    if (elCriancas) elCriancas.textContent = criancas;
    elTotal.textContent = fmt(pessoas * preco + criancas * precoCrianca);
    elDica.textContent = dicas[dia];
    if (elPrecoNota) {
      elPrecoNota.textContent = 'Self-service a ' + fmt(preco) + ' por adulto e ' + fmt(precoCrianca) +
        ' por criança de ' + IDADE_CRIANCA + ' (meio preço), à vontade. Pode repetir quantos pratos quiser.';
    }
    document.querySelectorAll('.seg').forEach(function (b) {
      var on = b.getAttribute('data-dia') === dia;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  if (elPessoas && elTotal && elDica && document.getElementById('mais') && document.getElementById('menos')) {
    function mudarPessoas(delta) {
      pessoas = Math.min(40, Math.max(1, pessoas + delta));
      render();
    }

    function mudarCriancas(delta) {
      criancas = Math.min(40, Math.max(0, criancas + delta));
      render();
    }

    // Um toque conta na hora; se a pessoa segurar, acelera sozinho.
    function configurarStepper(botao, delta, acao) {
      if (!botao) return;
      if (!window.PointerEvent) {
        botao.addEventListener('click', function () { acao(delta); });
        return;
      }
      var espera = null, repeticao = null;
      function parar() {
        if (espera) { clearTimeout(espera); espera = null; }
        if (repeticao) { clearInterval(repeticao); repeticao = null; }
      }
      botao.addEventListener('pointerdown', function (event) {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        event.preventDefault(); // evita o duplo toque dar zoom e a seleção de texto
        acao(delta);
        espera = setTimeout(function () {
          repeticao = setInterval(function () { acao(delta); }, 110);
        }, 350);
      });
      ['pointerup', 'pointercancel', 'pointerleave', 'blur'].forEach(function (nome) {
        botao.addEventListener(nome, parar);
      });
      // Enter/Espaço no teclado também contam como um toque.
      botao.addEventListener('click', function (event) {
        if (event.detail === 0) acao(delta);
      });
    }

    configurarStepper(document.getElementById('mais'), 1, mudarPessoas);
    configurarStepper(document.getElementById('menos'), -1, mudarPessoas);
    configurarStepper(document.getElementById('mais-criancas'), 1, mudarCriancas);
    configurarStepper(document.getElementById('menos-criancas'), -1, mudarCriancas);
    document.querySelectorAll('.seg').forEach(function (b) {
      b.addEventListener('click', function () { dia = b.getAttribute('data-dia'); render(); });
    });
    render();
  }

  // As demais citações de preço na página usam a mesma constante PRECOS.
  document.querySelectorAll('[data-preco-resumo]').forEach(function (el) {
    el.textContent = fmt(PRECOS.semana) + ' na semana · ' + fmt(PRECOS.fds) +
      ' no fim de semana ou feriado';
  });
  document.querySelectorAll('[data-preco-detalhe]').forEach(function (el) {
    el.textContent = fmt(PRECOS.semana) + ' por adulto em dia de semana e ' + fmt(PRECOS.fds) +
      ' aos fins de semana e feriados, à vontade. Crianças de ' + IDADE_CRIANCA +
      ' pagam metade. Pode repetir quantos pratos quiser.';
  });

  /* ---------- Avaliações: links diretos e carrossel ---------- */
  document.querySelectorAll('[data-review-index]').forEach(function (link) {
    var i = parseInt(link.getAttribute('data-review-index'), 10);
    var url = REVIEW_LINKS[i];
    if (url) link.setAttribute('href', url);
  });

  var carousel = document.getElementById('reviews-carousel');
  if (carousel) {
    document.querySelectorAll('[data-review-scroll]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = carousel.querySelector('.quote');
        var passo = card ? card.getBoundingClientRect().width + 20 : 340;
        var dir = parseInt(btn.getAttribute('data-review-scroll'), 10);
        if (carousel.scrollBy) {
          carousel.scrollBy({ left: dir * passo, behavior: 'smooth' });
        } else {
          carousel.scrollLeft += dir * passo;
        }
      });
    });
  }

  /* ---------- Carrossel de vídeos do cardápio ---------- */
  var videoTrack = document.getElementById('video-track');
  if (videoTrack) {
    document.querySelectorAll('[data-video-scroll]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = videoTrack.querySelector('.video-card');
        var passo = card ? card.getBoundingClientRect().width + 18 : 310;
        var dir = parseInt(btn.getAttribute('data-video-scroll'), 10);
        if (videoTrack.scrollBy) videoTrack.scrollBy({ left: dir * passo, behavior: 'smooth' });
        else videoTrack.scrollLeft += dir * passo;
      });
    });

    var clips = Array.prototype.slice.call(videoTrack.querySelectorAll('video[data-src]'));
    var reduzido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var connVideo = navigator.connection || navigator.mozConnection || null;
    var economiaVideo = connVideo && (connVideo.saveData === true || /2g$/.test(connVideo.effectiveType || ''));

    function ehDesktop() {
      return window.matchMedia && window.matchMedia('(min-width: 1024px)').matches;
    }
    function tocar(v) {
      if (!v.getAttribute('src') || document.hidden) return;
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* autoplay bloqueado: mantém o poster */ });
    }
    function pararTodos() {
      clips.forEach(function (v) { v.pause(); });
    }

    // Nada de download no caminho crítico: só o card visível recebe o src.
    if (!reduzido && !economiaVideo && window.IntersectionObserver) {
      var obs = new IntersectionObserver(function (entradas) {
        if (!ehDesktop()) {
          var maisVisivel = null;
          var maiorVisibilidade = 0;
          clips.forEach(function (v) {
            var r = v.parentNode.getBoundingClientRect();
            var visivelX = Math.max(0, Math.min(r.right, window.innerWidth) - Math.max(r.left, 0));
            var visivelY = Math.max(0, Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0));
            var visibilidade = visivelX * visivelY / (r.width * r.height || 1);
            if (visibilidade > maiorVisibilidade) {
              maiorVisibilidade = visibilidade;
              maisVisivel = v;
            }
          });
          clips.forEach(function (v) { v.pause(); });
          if (maisVisivel && maiorVisibilidade >= 0.5) {
            if (!maisVisivel.getAttribute('src')) maisVisivel.src = maisVisivel.getAttribute('data-src');
            tocar(maisVisivel);
          }
        } else {
          entradas.forEach(function (entrada) {
            var v = entrada.target;
            if (entrada.isIntersecting) {
              if (!v.getAttribute('src')) v.src = v.getAttribute('data-src');
              if (v === clips[0]) tocar(v);
            } else {
              v.pause();
            }
          });
        }
      }, { threshold: [0.25, 0.5, 0.75] });
      clips.forEach(function (v) { obs.observe(v); });

      // Evita cinco decodificadores H.264 ligados ao mesmo tempo no desktop.
      clips.forEach(function (v) {
        var card = v.parentNode;
        function ativar() {
          if (!ehDesktop()) return;
          pararTodos();
          tocar(v);
        }
        function desativar() {
          v.pause();
          if (clips[0]) tocar(clips[0]);
        }
        card.addEventListener('mouseenter', ativar);
        card.addEventListener('focusin', ativar);
        card.addEventListener('mouseleave', desativar);
        card.addEventListener('focusout', desativar);
      });

      document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
          pararTodos();
        } else {
          clips.forEach(function (v) {
            var r = v.getBoundingClientRect();
            if (r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth && (!ehDesktop() || v === clips[0])) tocar(v);
          });
        }
      });
    }
  }

  /* ---------- WhatsApp: uma única constante ---------- */
  function waUrl(texto) {
    var url = 'https://wa.me/' + WHATSAPP_NUMBER;
    return texto ? url + '?text=' + encodeURIComponent(texto) : url;
  }

  document.querySelectorAll('[data-wa]').forEach(function (link) {
    link.setAttribute('href', waUrl());
  });

  // Texto do telefone também sai da mesma constante.
  function numeroParaExibir() {
    var d = String(WHATSAPP_NUMBER).replace(/\D/g, '');
    if (d.length > 11 && d.slice(0, 2) === '55') d = d.slice(2);
    if (d.length < 10) return d;
    var ddd = d.slice(0, 2);
    var resto = d.slice(2);
    return '(' + ddd + ') ' + resto.slice(0, resto.length - 4) + '-' + resto.slice(-4);
  }

  document.querySelectorAll('[data-wa-numero]').forEach(function (el) {
    el.textContent = numeroParaExibir();
  });

  // Botão "Ligar": mesmo número, em formato de telefone.
  document.querySelectorAll('[data-tel]').forEach(function (link) {
    link.setAttribute('href', 'tel:+' + String(WHATSAPP_NUMBER).replace(/\D/g, ''));
  });

  // "Enviar local no WhatsApp": mensagem pronta com endereço, Plus Code e rota.
  var mensagemLocal = [
    'Restaurante e Empório Cachoeira do Salto',
    'Endereço: Estr. Bela Vista, Extrema – MG, 37640-000',
    'Plus Code: 5P2J+M2 Extrema',
    'Google Maps: https://www.google.com/maps/dir/?api=1&destination=-22.848289,-46.2699398'
  ].join('\n');

  document.querySelectorAll('[data-wa-local]').forEach(function (link) {
    link.setAttribute('href', waUrl(mensagemLocal));
  });

  /* ---------- Selo "Aberto agora" (fuso America/Sao_Paulo) ---------- */
  var SEMANA = { Mon: 'seg', Tue: 'ter', Wed: 'qua', Thu: 'qui', Fri: 'sex', Sat: 'sab', Sun: 'dom' };
  var NOMES_DIA = { seg: 'segunda', ter: 'terça', qua: 'quarta', qui: 'quinta', sex: 'sexta', sab: 'sábado', dom: 'domingo' };
  var ORDEM = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'];

  var fmtDia = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short' });
  var fmtHora = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  var fmtData = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit'
  });

  function isoDeData(d) {
    return d.getUTCFullYear() + '-' +
      String(d.getUTCMonth() + 1).padStart(2, '0') + '-' +
      String(d.getUTCDate()).padStart(2, '0');
  }

  // Páscoa pelo algoritmo de Meeus/Jones/Butcher, para os feriados móveis.
  function pascoa(ano) {
    var a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
    var d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
    var g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    var i = Math.floor(c / 4), k = c % 4;
    var l = (32 + 2 * e + 2 * i - h - k) % 7;
    var m = Math.floor((a + 11 * h + 22 * l) / 451);
    var mes = Math.floor((h + l - 7 * m + 114) / 31);
    var dia = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(Date.UTC(ano, mes - 1, dia));
  }

  function ehFeriado(iso) {
    if (FERIADOS_FIXOS.indexOf(iso.slice(5)) !== -1) return true;
    var pas = pascoa(parseInt(iso.slice(0, 4), 10));
    // Carnaval (segunda e terça), Sexta-feira Santa e Corpus Christi.
    return [-48, -47, -2, 60].some(function (delta) {
      var d = new Date(pas.getTime());
      d.setUTCDate(d.getUTCDate() + delta);
      return isoDeData(d) === iso;
    });
  }

  function agoraEmSP() {
    var agora = new Date();
    var partes = fmtData.formatToParts(agora);
    var p = {};
    partes.forEach(function (x) { p[x.type] = x.value; });
    var data = p.year + '-' + p.month + '-' + p.day;
    return {
      dia: SEMANA[fmtDia.format(agora)],
      hora: fmtHora.format(agora),
      data: data,
      feriado: ehFeriado(data)
    };
  }

  function proximaAbertura(diaAtual) {
    var i = ORDEM.indexOf(diaAtual);
    for (var passo = 1; passo <= 7; passo++) {
      var chave = ORDEM[(i + passo) % 7];
      var h = HORARIOS[chave];
      if (h && h.abre) {
        return (passo === 1 ? 'amanhã' : NOMES_DIA[chave]) + ' às ' + h.abre;
      }
    }
    return null;
  }

  function atualizarBadges() {
    var agora = agoraEmSP();
    var h = agora.feriado ? HORARIO_FERIADO : HORARIOS[agora.dia];
    var texto, estado;

    if (h && h.fechado) {
      texto = 'Fechado hoje · ' + NOMES_DIA[agora.dia] + ' não abre';
      estado = 'is-closed';
    } else if (!h || !h.abre || !h.fecha) {
      texto = 'Confirme o horário pelo WhatsApp';
      estado = 'is-unknown';
    } else if (agora.hora >= h.abre && agora.hora < h.fecha) {
      texto = (agora.feriado ? 'Feriado · ' : '') + 'Aberto agora · fecha às ' + h.fecha;
      estado = 'is-open';
    } else {
      var abertura = proximaAbertura(agora.dia);
      texto = 'Fechado · abre ' + (abertura || '[CONFIRMAR]');
      estado = 'is-closed';
    }

    document.querySelectorAll('[data-open-badge]').forEach(function (el) {
      if (el.textContent !== texto) el.textContent = texto;
      var cls = 'open-badge ' + estado;
      if (el.className !== cls) el.className = cls;
    });
  }

  if (document.querySelector('[data-open-badge]')) {
    atualizarBadges();
    window.setInterval(atualizarBadges, 60000);
  }

  /* ---------- Reserva para grupo pelo WhatsApp ---------- */
  var formGrupo = document.getElementById('form-grupo');
  if (formGrupo) {
    var campoData = document.getElementById('g-data');
    var campoDataCalendario = document.getElementById('g-data-calendario');
    var botaoDataCalendario = document.getElementById('g-data-picker');
    var status = document.getElementById('form-status');

    function hojeEmSP() {
      var partes = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit'
      }).formatToParts(new Date());
      var p = {};
      partes.forEach(function (x) { p[x.type] = x.value; });
      return p.year + '-' + p.month + '-' + p.day;
    }

    function formatarDataVisita() {
      var valor = campoData.value;
      var posicaoOriginal = campoData.selectionStart === null ? valor.length : campoData.selectionStart;
      var digitosAntes = valor.slice(0, posicaoOriginal).replace(/\D/g, '').length;
      var digitos = valor.replace(/\D/g, '').slice(0, 8);
      var formatado = digitos.slice(0, 2);
      if (digitos.length >= 2) formatado += '/';
      if (digitos.length > 2) formatado += digitos.slice(2, 4);
      if (digitos.length >= 4) formatado += '/';
      if (digitos.length > 4) formatado += digitos.slice(4);
      campoData.value = formatado;

      var novaPosicao = Math.min(digitosAntes, digitos.length);
      if (digitosAntes >= 2 && digitos.length >= 2) novaPosicao++;
      if (digitosAntes >= 4 && digitos.length >= 4) novaPosicao++;
      campoData.setSelectionRange(novaPosicao, novaPosicao);
    }

    function dataBRParaISO(valor) {
      var partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(valor);
      if (!partes) return '';
      var dia = parseInt(partes[1], 10);
      var mes = parseInt(partes[2], 10);
      var ano = parseInt(partes[3], 10);
      var data = new Date(Date.UTC(ano, mes - 1, dia));
      if (data.getUTCFullYear() !== ano || data.getUTCMonth() !== mes - 1 || data.getUTCDate() !== dia) return '';
      return partes[3] + '-' + partes[2] + '-' + partes[1];
    }

    function atualizarDataBR() {
      var partes = campoDataCalendario.value.split('-');
      campoData.value = partes.length === 3 ? partes[2] + '/' + partes[1] + '/' + partes[0] : '';
      campoData.setCustomValidity('');
      status.textContent = '';
    }

    campoDataCalendario.min = hojeEmSP();
    botaoDataCalendario.addEventListener('click', function () {
      campoDataCalendario.value = dataBRParaISO(campoData.value) || hojeEmSP();
      if (typeof campoDataCalendario.showPicker === 'function') campoDataCalendario.showPicker();
      else campoDataCalendario.click();
    });
    campoDataCalendario.addEventListener('change', atualizarDataBR);
    campoData.addEventListener('input', function () {
      formatarDataVisita();
      campoData.setCustomValidity('');
      status.textContent = '';
    });

    formGrupo.addEventListener('submit', function (event) {
      event.preventDefault();
      status.textContent = '';

      var dataISO = campoData.value ? dataBRParaISO(campoData.value) : '';
      if (campoData.value && !dataISO) {
        campoData.setCustomValidity('Informe uma data válida no formato DD/MM/AAAA.');
        campoData.reportValidity();
        status.textContent = 'Confira a data da visita no formato DD/MM/AAAA.';
        campoData.focus();
        return;
      }

      if (!formGrupo.checkValidity()) {
        status.textContent = 'Confira os campos destacados antes de continuar.';
        var invalido = formGrupo.querySelector(':invalid');
        if (invalido) invalido.focus();
        formGrupo.reportValidity();
        return;
      }

      var hoje = hojeEmSP();
      if (dataISO < hoje) {
        campoData.setCustomValidity('A data não pode ser no passado.');
        campoData.reportValidity();
        status.textContent = 'Escolha uma data de hoje em diante.';
        campoData.focus();
        return;
      }
      campoData.setCustomValidity('');

      var nome = document.getElementById('g-nome').value.trim();
      var pessoasGrupo = document.getElementById('g-pessoas').value.trim();
      var data = campoData.value;
      var horario = document.getElementById('g-horario').value.trim();
      var obs = document.getElementById('g-obs').value.trim();

      var mensagem = [
        'Olá! Gostaria de reservar uma visita em grupo.',
        '',
        'Nome: ' + nome,
        'Pessoas: ' + pessoasGrupo,
        'Data: ' + data,
        'Horário de chegada: ' + horario,
        'Observações: ' + (obs || 'Nenhuma')
      ].join('\n');

      var novaJanela = window.open(waUrl(mensagem), '_blank', 'noopener,noreferrer');
      status.textContent = novaJanela
        ? 'Mensagem pronta! Confira no WhatsApp antes de enviar.'
        : 'Não foi possível abrir o WhatsApp. Permita pop-ups neste site e tente novamente.';
    });
  }

  /* ---------- Copiar endereço e Plus Code ---------- */
  var statusCopia = document.getElementById('copy-status');

  function copiarComFallback(texto, ok, falha) {
    var campo = document.createElement('textarea');
    campo.value = texto;
    campo.setAttribute('readonly', '');
    campo.style.position = 'fixed';
    campo.style.opacity = '0';
    document.body.appendChild(campo);
    campo.select();
    var sucesso = false;
    try { sucesso = document.execCommand('copy'); } catch (e) { sucesso = false; }
    document.body.removeChild(campo);
    sucesso ? ok() : falha();
  }

  document.querySelectorAll('[data-copy]').forEach(function (botao) {
    botao.addEventListener('click', function () {
      var alvo = document.getElementById(botao.getAttribute('data-copy'));
      if (!alvo || !statusCopia) return;
      var texto = alvo.textContent.trim();
      function ok() { statusCopia.textContent = 'Copiado: ' + texto; }
      function falha() { statusCopia.textContent = 'Não foi possível copiar. Selecione e copie o texto manualmente.'; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(texto).then(ok, function () { copiarComFallback(texto, ok, falha); });
      } else {
        copiarComFallback(texto, ok, falha);
      }
    });
  });

  /* ---------- Prato do dia ---------- */
  var blocoDia = document.getElementById('prato-dia');
  if (blocoDia) {
    var listaDia = document.getElementById('prato-dia-lista');
    if (!Array.isArray(PRATOS_DO_DIA) || PRATOS_DO_DIA.length === 0) {
      blocoDia.hidden = true;
    } else {
      PRATOS_DO_DIA.forEach(function (prato) {
        var item = document.createElement('div');
        item.className = 'daily-item';
        var nome = document.createElement('div');
        nome.className = 'serif daily-item-nome';
        nome.textContent = prato && prato.nome ? prato.nome : '[CONFIRMAR]';
        var descricao = document.createElement('p');
        descricao.className = 'daily-item-desc';
        descricao.textContent = prato && prato.descricao ? prato.descricao : '';
        item.appendChild(nome);
        item.appendChild(descricao);
        listaDia.appendChild(item);
      });
      blocoDia.hidden = false;
    }
  }

  /* ---------- Vídeo completo: play sob demanda ---------- */
  var conhecaVideo = document.getElementById('conheca-video');
  var conhecaPlay = document.getElementById('conheca-play');
  var conhecaPlayer = document.getElementById('conheca-player');
  if (conhecaVideo && conhecaPlay) {
    conhecaPlay.addEventListener('click', function () {
      if (!conhecaVideo.getAttribute('src')) conhecaVideo.src = conhecaVideo.getAttribute('data-src');
      conhecaVideo.controls = true;
      var promessa = conhecaVideo.play();
      if (promessa && promessa.catch) promessa.catch(function () {});
    });
    conhecaVideo.addEventListener('playing', function () {
      if (conhecaPlayer) conhecaPlayer.classList.add('is-playing');
    });
    conhecaVideo.addEventListener('error', function () {
      if (conhecaPlayer) conhecaPlayer.classList.remove('is-playing');
    });
  }

  /* ---------- Mapa 3D (Mapbox GL JS) ---------- */
  var MAPBOX_TOKEN = 'pk.eyJ1IjoiYWdlbmNpYXYxM3ZpdmUiLCJhIjoiY213eTVsdnMyMDh2MDMwb2NvOWMyZWwwOCJ9.irbgB7wQ1wuJftihcpiUvw';
  var COORDS_EXATAS = [-46.2699398, -22.848289]; // [longitude, latitude]
  var ENDERECO_GEOCODE = 'Estrada Bela Vista, Extrema, MG, Brazil';

  // Centraliza via geocoding do Mapbox; se falhar, usa as coordenadas exatas.
  function buscarCentro(callback) {
    if (!window.fetch) { callback(COORDS_EXATAS); return; }
    var url = 'https://api.mapbox.com/geocoding/v5/mapbox.places/' +
      encodeURIComponent(ENDERECO_GEOCODE) + '.json?access_token=' +
      encodeURIComponent(MAPBOX_TOKEN) + '&limit=1&country=br';
    fetch(url)
      .then(function (resp) { return resp.ok ? resp.json() : null; })
      .then(function (dados) {
        var feature = dados && dados.features && dados.features[0];
        callback(feature && feature.center ? feature.center : COORDS_EXATAS);
      })
      .catch(function () { callback(COORDS_EXATAS); });
  }

  function iniciarMapa3D(centroInicial) {
    if (!document.getElementById('mapa-3d') || !window.mapboxgl) return;
    mapboxgl.accessToken = MAPBOX_TOKEN;

    var mapa = new mapboxgl.Map({
      container: 'mapa-3d',
      style: 'mapbox://styles/mapbox/standard',
      center: centroInicial || COORDS_EXATAS,
      zoom: 13.5,
      pitch: 30,
      bearing: 0,
      antialias: true,
      attributionControl: false
    });

    mapa.addControl(new mapboxgl.NavigationControl({ showZoom: true, showCompass: true, visualizePitch: true }), 'top-right');
    mapa.addControl(new mapboxgl.FullscreenControl(), 'top-right');
    mapa.addControl(new mapboxgl.AttributionControl({ compact: true }), 'bottom-right');

    mapa.on('load', function () {
      try {
        mapa.addSource('mapbox-dem', {
          type: 'raster-dem',
          url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
          tileSize: 512,
          maxzoom: 14
        });
        mapa.setTerrain({ source: 'mapbox-dem', exaggeration: 1.4 });
      } catch (e) {}
      try {
        mapa.setFog({
          color: 'rgb(236, 227, 215)',
          'high-color': 'rgb(24, 38, 62)',
          'horizon-blend': 0.08,
          'space-color': 'rgb(11, 16, 28)',
          'star-intensity': 0.2
        });
        mapa.setConfigProperty('basemap', 'show3dObjects', true);
      } catch (e) {}

      var popup = new mapboxgl.Popup({ offset: 30, maxWidth: '260px', className: 'map-popup' })
        .setHTML(
          '<div class="popup-titulo">Restaurante e Empório Cachoeira do Salto</div>' +
          '<p class="popup-endereco">Estrada Bela Vista — Extrema, MG (37640-000)</p>' +
          '<a class="popup-rota" href="https://www.google.com/maps/dir/?api=1&destination=-22.848289,-46.2699398" target="_blank" rel="noopener noreferrer">Abrir rotas no Google Maps ↗</a>'
        );

      var pino = document.createElement('div');
      pino.className = 'map-pin';
      new mapboxgl.Marker({ element: pino, anchor: 'bottom' })
        .setLngLat(COORDS_EXATAS)
        .setPopup(popup)
        .addTo(mapa);

      window.setTimeout(function () {
        mapa.flyTo({
          center: COORDS_EXATAS,
          zoom: 15.5,
          pitch: 60,
          bearing: -25,
          duration: 4500,
          essential: true
        });
      }, 400);
    });
  }

  // Mapbox só é baixado quando o mapa está prestes a entrar na tela.
  var mapaCarregado = false;
  function carregarMapa() {
    if (mapaCarregado || !document.getElementById('mapa-3d')) return;
    mapaCarregado = true;

    if (!document.querySelector('link[data-mapbox]')) {
      var css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'https://api.mapbox.com/mapbox-gl-js/v3.36.0/mapbox-gl.css';
      css.setAttribute('data-mapbox', '');
      document.head.appendChild(css);
    }

    function configurar() { buscarCentro(iniciarMapa3D); }
    if (window.mapboxgl) { configurar(); return; }

    var script = document.createElement('script');
    script.src = 'https://api.mapbox.com/mapbox-gl-js/v3.36.0/mapbox-gl.js';
    script.async = true;
    script.onload = configurar;
    document.head.appendChild(script);
  }

  var secaoMapa = document.getElementById('chegar');
  if (secaoMapa && window.IntersectionObserver) {
    var obsMapa = new IntersectionObserver(function (entradas) {
      if (entradas[0].isIntersecting) {
        carregarMapa();
        obsMapa.disconnect();
      }
    }, { rootMargin: '400px 0px' });
    obsMapa.observe(secaoMapa);
  } else if (secaoMapa) {
    window.addEventListener('load', carregarMapa, { once: true });
  }
})();
