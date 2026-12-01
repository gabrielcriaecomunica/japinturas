/**
 * JA Pinturas - Script Principal
 * Funcionalidades:
 * 0. Configuracao global (SITE_CONFIG) e exibicao condicional
 * 1. Menu mobile em tela cheia com bloqueio de scroll
 * 2. Seletor rapido de obra no Hero (WhatsApp direto)
 * 3. Comparador interativo Antes e Depois com touch/pointer e abas
 * 4. Configurador interativo de orcamento (Lead Capture WhatsApp)
 * 5. Animacoes discretas de scroll
 * 6. Rastreamento delegado de cliques no WhatsApp (Meta Pixel e GA4)
 */

const SITE_CONFIG = {
  anosDeMercado: "",
  obrasEntregues: "",
  depoimentos: [],
  parceiros: [],
  cnpj: "",
  garantia: ""
};

document.addEventListener('DOMContentLoaded', () => {
  const WA_BASE = 'https://wa.me/5547992287236?text=';

  /* ==========================================================================
     0. APLICACAO DA CONFIGURACAO (SITE_CONFIG)
     ========================================================================== */
  function applySiteConfig() {
    const metricAnos = document.getElementById('metric-anos');
    const valAnos = document.getElementById('val-anos');
    const metricObras = document.getElementById('metric-obras');
    const valObras = document.getElementById('val-obras');
    const heroSepExtra = document.getElementById('hero-sep-extra');

    let hasExtraMetric = false;
    if (metricAnos && SITE_CONFIG.anosDeMercado && SITE_CONFIG.anosDeMercado.trim() !== '') {
      if (valAnos) valAnos.textContent = SITE_CONFIG.anosDeMercado;
      metricAnos.style.display = '';
      hasExtraMetric = true;
    }
    if (metricObras && SITE_CONFIG.obrasEntregues && SITE_CONFIG.obrasEntregues.trim() !== '') {
      if (valObras) valObras.textContent = SITE_CONFIG.obrasEntregues;
      metricObras.style.display = '';
      hasExtraMetric = true;
    }
    if (heroSepExtra && hasExtraMetric) {
      heroSepExtra.style.display = '';
    }

    const depoimentosGrid = document.getElementById('depoimentos-grid');
    if (depoimentosGrid && Array.isArray(SITE_CONFIG.depoimentos) && SITE_CONFIG.depoimentos.length > 0) {
      depoimentosGrid.innerHTML = '';
      SITE_CONFIG.depoimentos.forEach(d => {
        const card = document.createElement('div');
        card.className = 'testimonial-card';
        card.innerHTML = `
          <p class="testimonial-quote">"${d.texto || ''}"</p>
          <div class="testimonial-meta">
            <strong class="testimonial-name">${d.nome || ''}</strong>
            <span class="testimonial-role">${d.cargo || ''}</span>
          </div>
        `;
        depoimentosGrid.appendChild(card);
      });
      depoimentosGrid.style.display = '';
    }

    const parceirosBlock = document.getElementById('parceiros-block');
    if (parceirosBlock && Array.isArray(SITE_CONFIG.parceiros) && SITE_CONFIG.parceiros.length > 0) {
      const list = document.getElementById('parceiros-list');
      if (list) {
        list.innerHTML = SITE_CONFIG.parceiros.map((p, idx) => {
          return `<span class="partner-item">${p}</span>${idx < SITE_CONFIG.parceiros.length - 1 ? '<span class="partner-separator">·</span>' : ''}`;
        }).join(' ');
      }
      parceirosBlock.style.display = '';
    }

    const footerCnpj = document.getElementById('footer-cnpj');
    if (footerCnpj && SITE_CONFIG.cnpj && SITE_CONFIG.cnpj.trim() !== '') {
      footerCnpj.textContent = 'CNPJ: ' + SITE_CONFIG.cnpj;
      footerCnpj.style.display = '';
    }

    const confiancaSection = document.getElementById('confianca');
    if (confiancaSection) {
      const hasContent = (Array.isArray(SITE_CONFIG.depoimentos) && SITE_CONFIG.depoimentos.length > 0) ||
                         (Array.isArray(SITE_CONFIG.parceiros) && SITE_CONFIG.parceiros.length > 0);
      confiancaSection.style.display = hasContent ? '' : 'none';
    }
  }

  applySiteConfig();

  /* ==========================================================================
     1. MENU MOBILE
     ========================================================================== */
  const menuBtn = document.getElementById('btn-menu');
  const navMenu = document.getElementById('menu-navegacao');
  const navLinks = document.querySelectorAll('.nav-item, .nav-mobile-footer a');

  function toggleMenu(isOpen) {
    if (!navMenu || !menuBtn) return;
    const shouldOpen = typeof isOpen === 'boolean' ? isOpen : !navMenu.classList.contains('is-open');
    if (shouldOpen) {
      navMenu.classList.add('is-open');
      menuBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    } else {
      navMenu.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  }

  if (menuBtn && navMenu) {
    menuBtn.addEventListener('click', () => toggleMenu());
    navLinks.forEach(link => {
      link.addEventListener('click', () => toggleMenu(false));
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
        toggleMenu(false);
      }
    });
  }

  /* ==========================================================================
     2. SELETOR RAPIDO NO HERO
     ========================================================================== */
  const heroChips = document.querySelectorAll('#hero-type-chips .quick-chip');
  const heroWaBtn = document.getElementById('hero-wa-btn');

  if (heroChips.length > 0 && heroWaBtn) {
    const labelMap = {
      'Condomínio ou Prédio': 'Orçar para Condomínio no WhatsApp',
      'Casa ou Sobrado': 'Orçar para Residência no WhatsApp',
      'Comércio ou Galpão': 'Orçar para Comércio no WhatsApp'
    };

    heroChips.forEach(chip => {
      chip.addEventListener('click', () => {
        heroChips.forEach(c => c.classList.remove('is-selected'));
        chip.classList.add('is-selected');

        const selectedType = chip.getAttribute('data-type') || 'Condomínio ou Prédio';
        const msg = `Olá! Vim pelo site e gostaria de um orçamento para ${selectedType}.`;
        heroWaBtn.href = WA_BASE + encodeURIComponent(msg);
        heroWaBtn.textContent = labelMap[selectedType] || 'Pedir orçamento no WhatsApp';
        heroWaBtn.setAttribute('data-selected-type', selectedType);
      });
    });
  }

  /* ==========================================================================
     3. COMPARADOR INTERATIVO ANTES E DEPOIS
     ========================================================================== */
  const comparisonStage = document.getElementById('comparison-stage');
  const beforeLayer = document.getElementById('before-layer');
  const sliderHandle = document.getElementById('slider-handle');
  const sliderRange = document.getElementById('slider-range-input');
  let isDragging = false;

  function setSliderPosition(percentage) {
    const clamped = Math.max(0, Math.min(100, percentage));
    if (beforeLayer) {
      beforeLayer.style.clipPath = `polygon(0 0, ${clamped}% 0, ${clamped}% 100%, 0 100%)`;
    }
    if (sliderHandle) sliderHandle.style.left = clamped + '%';
    if (sliderRange) sliderRange.value = clamped;
  }

  function handlePointerMove(e) {
    if (!isDragging || !comparisonStage) return;
    const rect = comparisonStage.getBoundingClientRect();
    const clientX = e.clientX || (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
    const x = clientX - rect.left;
    const percentage = (x / rect.width) * 100;
    setSliderPosition(percentage);
  }

  if (comparisonStage) {
    comparisonStage.addEventListener('pointerdown', (e) => {
      isDragging = true;
      comparisonStage.setPointerCapture(e.pointerId);
      handlePointerMove(e);
    });

    comparisonStage.addEventListener('pointermove', handlePointerMove);

    function stopDragging(e) {
      if (isDragging) {
        isDragging = false;
        try {
          comparisonStage.releasePointerCapture(e.pointerId);
        } catch (_) {}
      }
    }

    comparisonStage.addEventListener('pointerup', stopDragging);
    comparisonStage.addEventListener('pointercancel', stopDragging);

    if (sliderRange) {
      sliderRange.addEventListener('input', (e) => {
        setSliderPosition(parseFloat(e.target.value));
      });
    }

    setSliderPosition(50);
  }

  const tabButtons = document.querySelectorAll('.works-tab-nav .tab-btn');
  const compLocation = document.getElementById('comp-location');
  const compWorktype = document.getElementById('comp-worktype');
  const compImgBefore = document.getElementById('comp-img-before');
  const compImgAfter = document.getElementById('comp-img-after');

  const worksData = {
    'work-1': {
      before: 'Fachada com descascamento, fungos e trincas de dilatação',
      after: 'Fachada totalmente restaurada, impermeabilizada e pintada',
      location: 'Edifício residencial em SC',
      worktype: 'Tratamento de trincas, selador acrílico e pintura airless',
      beforeImg: 'assets/fotos/obra-antes.webp?v=3',
      afterImg: 'assets/fotos/obra-depois.webp?v=3'
    },
    'work-2': {
      before: 'Telhado cerâmico desgastado por umidade, fungos e intempéries',
      after: 'Telhado limpo, recuperado e protegido com resina impermeabilizante',
      location: 'Residência no litoral',
      worktype: 'Lavagem técnica de alta pressão e aplicação de resina hidrorrepelente',
      beforeImg: 'assets/fotos/obra-telhado-antes.webp?v=3',
      afterImg: 'assets/fotos/obra-telhado-depois.webp?v=3'
    },
    'work-3': {
      before: 'Parede interna preparada com fita e fundo selador',
      after: 'Parede decorativa finalizada em cimento queimado e efeito corten',
      location: 'Living residencial contemporâneo',
      worktype: 'Aplicação técnica de efeito decorativo artesanal com proteção',
      beforeImg: 'assets/fotos/obra-cimento-antes.webp?v=3',
      afterImg: 'assets/fotos/obra-cimento-depois.webp?v=3'
    }
  };

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-target');
      if (!target || !worksData[target]) return;

      tabButtons.forEach(b => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });

      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      const data = worksData[target];
      if (compLocation) compLocation.textContent = data.location;
      if (compWorktype) compWorktype.textContent = data.worktype;
      if (compImgBefore && data.beforeImg) {
        compImgBefore.src = data.beforeImg;
        compImgBefore.alt = data.before;
      }
      if (compImgAfter && data.afterImg) {
        compImgAfter.src = data.afterImg;
        compImgAfter.alt = data.after;
      }

      setSliderPosition(50);
    });
  });

  /* ==========================================================================
     4. CONFIGURADOR INTERATIVO DE ORCAMENTO
     ========================================================================== */
  const tipoPills = document.querySelectorAll('#lead-tipo-options .option-pill');
  const servicoPills = document.querySelectorAll('#lead-servico-options .option-pill');
  const cidadeSelect = document.getElementById('lead-cidade-select');
  const leadSubmitWa = document.getElementById('lead-submit-wa');

  let leadState = {
    tipo: 'Condomínio / Prédio',
    servico: 'Restauração de fachada',
    cidade: 'Itajaí'
  };

  function updateLeadWaLink() {
    if (!leadSubmitWa) return;
    const msg = `Olá! Vim pelo site da JA Pinturas. Gostaria de um orçamento para ${leadState.tipo} (serviço: ${leadState.servico}) em ${leadState.cidade}.`;
    leadSubmitWa.href = WA_BASE + encodeURIComponent(msg);
    leadSubmitWa.setAttribute('data-service-name', leadState.servico);
  }

  tipoPills.forEach(pill => {
    pill.addEventListener('click', () => {
      tipoPills.forEach(p => p.classList.remove('is-active'));
      pill.classList.add('is-active');
      leadState.tipo = pill.getAttribute('data-value') || leadState.tipo;
      updateLeadWaLink();
    });
  });

  servicoPills.forEach(pill => {
    pill.addEventListener('click', () => {
      servicoPills.forEach(p => p.classList.remove('is-active'));
      pill.classList.add('is-active');
      leadState.servico = pill.getAttribute('data-value') || leadState.servico;
      updateLeadWaLink();
    });
  });

  if (cidadeSelect) {
    cidadeSelect.addEventListener('change', () => {
      leadState.cidade = cidadeSelect.value || 'Itajaí';
      updateLeadWaLink();
    });
  }

  updateLeadWaLink();

  /* ==========================================================================
     5. ANIMACOES DISCRETAS DE SCROLL
     ========================================================================== */
  const revealElements = document.querySelectorAll(
    '.highlight-card, .service-visual-card, .gallery-tile, .testimonial-card'
  );

  revealElements.forEach(el => el.classList.add('reveal-on-scroll'));

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -30px 0px',
      threshold: 0.08
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('is-revealed'));
  }

  /* ==========================================================================
     6. RASTREAMENTO DELEGADO DE CLIQUES NO WHATSAPP (Meta Pixel e GA4)
     ========================================================================== */
  document.addEventListener('click', (e) => {
    const waLink = e.target.closest('a[href*="wa.me"]');
    if (!waLink) return;

    let posicao = 'geral';
    let servico = waLink.getAttribute('data-service-name') || 'Geral';

    if (waLink.closest('.hero-section')) {
      posicao = 'hero';
      const selectedType = waLink.getAttribute('data-selected-type');
      if (selectedType) servico = selectedType;
    } else if (waLink.closest('.services-section')) {
      posicao = 'servico';
    } else if (waLink.closest('.works-section')) {
      posicao = 'comparador';
    } else if (waLink.closest('.lead-capture-section')) {
      posicao = 'configurador';
    } else if (waLink.classList.contains('floating-wa-btn') || waLink.closest('.floating-wa-btn')) {
      posicao = 'flutuante';
    } else if (waLink.closest('.site-footer')) {
      posicao = 'rodape';
    } else if (waLink.closest('.site-header')) {
      posicao = 'header';
    }

    if (typeof window.fbq === 'function') {
      try {
        window.fbq('track', 'Contact', { content_name: servico });
      } catch (_) {}
    }

    if (typeof window.gtag === 'function') {
      try {
        window.gtag('event', 'clique_whatsapp', {
          servico: servico,
          posicao: posicao
        });
      } catch (_) {}
    }
  });
});
