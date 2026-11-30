/**
 * JA Pinturas - Script Principal
 * Funcionalidades:
 * 0. Configuracao global (SITE_CONFIG) e ocultacao automatica de dados vazios
 * 1. Menu mobile em tela cheia com bloqueio de scroll
 * 2. Acordeao de servicos no celular e preview dinamico no desktop
 * 3. Comparador interativo de antes e depois com suporte a touch e drag
 * 4. Animacoes de scroll discretas com IntersectionObserver
 * 5. Rastreamento delegado de cliques no WhatsApp (Meta Pixel e GA4)
 */

/**
 * CONFIGURACAO EDITAVEL DO SITE
 * Preencha os campos abaixo conforme os dados oficiais da empresa.
 * Se deixados vazios ("" ou []), os blocos correspondentes serao automaticamente
 * ocultados (display: none), sem deixar espacos vazios na pagina.
 */
const SITE_CONFIG = {
  anosDeMercado: "", // Exemplo: "10"
  obrasEntregues: "", // Exemplo: "200+"
  depoimentos: [], // Lista de depoimentos: [{ nome: "Cliente", cargo: "Sindico", texto: "..." }]
  parceiros: [], // Lista de parceiros: ["Condominio A", "Construtora B"]
  cnpj: "", // Exemplo: "00.000.000/0001-00"
  garantia: "" // Exemplo: "5 anos"
};

document.addEventListener('DOMContentLoaded', () => {
  /* ==========================================================================
     0. APLICACAO DA CONFIGURACAO (SITE_CONFIG)
     ========================================================================== */
  function applySiteConfig() {
    // 1. Anos de mercado no hero
    const metricAnos = document.getElementById('metric-anos');
    const valAnos = document.getElementById('val-anos');
    if (metricAnos) {
      if (SITE_CONFIG.anosDeMercado && SITE_CONFIG.anosDeMercado.trim() !== '') {
        if (valAnos) valAnos.textContent = SITE_CONFIG.anosDeMercado;
        metricAnos.style.display = '';
      } else {
        metricAnos.style.display = 'none';
      }
    }

    // 2. Obras entregues no hero
    const metricObras = document.getElementById('metric-obras');
    const valObras = document.getElementById('val-obras');
    if (metricObras) {
      if (SITE_CONFIG.obrasEntregues && SITE_CONFIG.obrasEntregues.trim() !== '') {
        if (valObras) valObras.textContent = SITE_CONFIG.obrasEntregues;
        metricObras.style.display = '';
      } else {
        metricObras.style.display = 'none';
      }
    }

    // 3. Depoimentos na secao Confianca
    const depoimentosGrid = document.getElementById('depoimentos-grid');
    const trustIntro = document.getElementById('trust-intro');
    if (depoimentosGrid) {
      if (Array.isArray(SITE_CONFIG.depoimentos) && SITE_CONFIG.depoimentos.length > 0) {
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
        if (trustIntro) {
          trustIntro.textContent = 'Avaliações de quem acompanhou nossas entregas e atestou nosso respeito a prazos e ambientes.';
        }
      } else {
        depoimentosGrid.style.display = 'none';
        if (trustIntro) {
          trustIntro.textContent = 'Empresa estruturada para obras de qualquer porte, com segurança e compromisso formal.';
        }
      }
    }

    // 4. Faixa de parceiros e condominios atendidos
    const parceirosBlock = document.getElementById('parceiros-block');
    if (parceirosBlock) {
      if (Array.isArray(SITE_CONFIG.parceiros) && SITE_CONFIG.parceiros.length > 0) {
        const list = document.getElementById('parceiros-list');
        if (list) {
          list.innerHTML = SITE_CONFIG.parceiros.map((p, idx) => {
            return `<span class="partner-item">${p}</span>${idx < SITE_CONFIG.parceiros.length - 1 ? '<span class="partner-separator">·</span>' : ''}`;
          }).join(' ');
        }
        parceirosBlock.style.display = '';
      } else {
        parceirosBlock.style.display = 'none';
      }
    }

    // 5. Regularidade fiscal (CNPJ)
    const complianceCnpj = document.getElementById('compliance-cnpj');
    const complianceCnpjVal = document.getElementById('compliance-cnpj-val');
    const complianceDivider1 = document.getElementById('compliance-divider-1');
    const footerCnpj = document.getElementById('footer-cnpj');
    if (SITE_CONFIG.cnpj && SITE_CONFIG.cnpj.trim() !== '') {
      if (complianceCnpjVal) complianceCnpjVal.textContent = 'CNPJ ' + SITE_CONFIG.cnpj;
      if (complianceCnpj) complianceCnpj.style.display = '';
      if (complianceDivider1) complianceDivider1.style.display = '';
      if (footerCnpj) {
        footerCnpj.textContent = 'CNPJ: ' + SITE_CONFIG.cnpj;
        footerCnpj.style.display = '';
      }
    } else {
      if (complianceCnpj) complianceCnpj.style.display = 'none';
      if (complianceDivider1) complianceDivider1.style.display = 'none';
      if (footerCnpj) footerCnpj.style.display = 'none';
    }

    // 6. Termo formal (Garantia)
    const complianceGarantia = document.getElementById('compliance-garantia');
    const complianceGarantiaVal = document.getElementById('compliance-garantia-val');
    const complianceDivider2 = document.getElementById('compliance-divider-2');
    if (SITE_CONFIG.garantia && SITE_CONFIG.garantia.trim() !== '') {
      if (complianceGarantiaVal) complianceGarantiaVal.textContent = 'Garantia de ' + SITE_CONFIG.garantia;
      if (complianceGarantia) complianceGarantia.style.display = '';
      if (complianceDivider2) complianceDivider2.style.display = '';
    } else {
      if (complianceGarantia) complianceGarantia.style.display = 'none';
      if (complianceDivider2) complianceDivider2.style.display = 'none';
    }

    // 7. Visibilidade da secao Confianca (exibe somente se houver dados reais preenchidos)
    const confiancaSection = document.getElementById('confianca');
    if (confiancaSection) {
      const hasContent = (Array.isArray(SITE_CONFIG.depoimentos) && SITE_CONFIG.depoimentos.length > 0) ||
                         (Array.isArray(SITE_CONFIG.parceiros) && SITE_CONFIG.parceiros.length > 0) ||
                         (SITE_CONFIG.cnpj && SITE_CONFIG.cnpj.trim() !== '') ||
                         (SITE_CONFIG.garantia && SITE_CONFIG.garantia.trim() !== '');
      confiancaSection.style.display = hasContent ? '' : 'none';
    }
  }

  applySiteConfig();

  /* ==========================================================================
     1. MENU MOBILE (Tela cheia com fundo azul profundo)
     ========================================================================== */
  const menuBtn = document.getElementById('btn-menu');
  const navMenu = document.getElementById('menu-navegacao');
  const navLinks = document.querySelectorAll('.nav-item, .nav-mobile-footer a');

  function toggleMenu(isOpen) {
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

    // Fecha o menu ao clicar em qualquer link interno
    navLinks.forEach(link => {
      link.addEventListener('click', () => toggleMenu(false));
    });

    // Fecha o menu com a tecla Escape
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
        toggleMenu(false);
      }
    });
  }

  /* ==========================================================================
     2. SERVICOS: ACORDEAO NO CELULAR E PREVIEW NO DESKTOP
     ========================================================================== */
  const serviceRows = document.querySelectorAll('.service-row');
  const previewFigure = document.getElementById('preview-figure');
  const previewImg = document.getElementById('preview-img');
  const previewPlaceholder = document.getElementById('preview-placeholder');
  const previewCode = document.getElementById('preview-code');
  const placeholderCode = document.getElementById('placeholder-code');
  const previewNote = document.getElementById('preview-note');

  function updateDesktopPreview(row) {
    if (!row) return;
    const num = row.getAttribute('data-service') || '01';
    const photo = row.getAttribute('data-photo') || '';
    const detail = row.getAttribute('data-detail') || '';
    const imgSrc = row.getAttribute('data-img') || '';

    if (previewNote) previewNote.textContent = detail;

    if (imgSrc) {
      if (previewImg) {
        previewImg.src = imgSrc;
        previewImg.alt = photo;
        previewImg.removeAttribute('data-provisoria');
      }
      if (previewCode) previewCode.textContent = num.padStart(2, '0');
      if (previewFigure) previewFigure.style.display = 'block';
      if (previewPlaceholder) previewPlaceholder.style.display = 'none';
    } else {
      if (previewFigure) previewFigure.style.display = 'none';
      if (previewPlaceholder) {
        previewPlaceholder.style.display = 'flex';
        if (placeholderCode) placeholderCode.textContent = num.padStart(2, '0');
      }
    }

    serviceRows.forEach(r => r.classList.remove('is-active'));
    row.classList.add('is-active');
  }

  serviceRows.forEach(row => {
    const summary = row.querySelector('.service-row-summary');

    if (summary) {
      summary.addEventListener('click', () => {
        const isMobile = window.innerWidth < 1024;
        if (isMobile) {
          const wasOpen = row.classList.contains('is-open');
          // Fecha os outros para manter foco editorial
          serviceRows.forEach(r => {
            r.classList.remove('is-open');
            const btn = r.querySelector('.service-row-summary');
            if (btn) btn.setAttribute('aria-expanded', 'false');
          });

          if (!wasOpen) {
            row.classList.add('is-open');
            summary.setAttribute('aria-expanded', 'true');
          }
        } else {
          updateDesktopPreview(row);
        }
      });

      // Suporte a teclado no summary
      summary.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          summary.click();
        }
      });
    }

    // Hover no desktop atualiza o preview lateral
    row.addEventListener('mouseenter', () => {
      if (window.innerWidth >= 1024) {
        updateDesktopPreview(row);
      }
    });
  });

  // Inicializa o primeiro servico como ativo
  if (serviceRows.length > 0 && window.innerWidth < 1024) {
    serviceRows[0].classList.add('is-open');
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

    // Suporte ao input acessivel por teclado
    if (sliderRange) {
      sliderRange.addEventListener('input', (e) => {
        setSliderPosition(parseFloat(e.target.value));
      });
    }

    // Inicializa posicao em 50%
    setSliderPosition(50);
  }

  /* Abas do Comparador de Obras */
  const tabButtons = document.querySelectorAll('.works-tab-nav .tab-btn');
  const afterCaption = document.getElementById('after-caption');
  const beforeCaption = document.getElementById('before-caption');
  const compLocation = document.getElementById('comp-location');
  const compWorktype = document.getElementById('comp-worktype');

  const worksData = {
    'work-1': {
      before: 'Fachada com descascamento, fungos e trincas de dilatação',
      after: 'Fachada totalmente restaurada, impermeabilizada e pintada',
      location: 'Obra 01: Edifício residencial em SC',
      worktype: 'Tratamento de trincas, selador acrílico e pintura airless',
      beforeImg: 'assets/fotos/obra-antes.webp?v=3',
      afterImg: 'assets/fotos/obra-depois.webp?v=3'
    },
    'work-2': {
      before: 'Telhado cerâmico desgastado por umidade, fungos e intempéries',
      after: 'Telhado limpo, recuperado e protegido com resina impermeabilizante',
      location: 'Obra 02: Residência no litoral',
      worktype: 'Lavagem técnica de alta pressão e aplicação de resina hidrorrepelente',
      beforeImg: 'assets/fotos/obra-telhado-antes.webp?v=3',
      afterImg: 'assets/fotos/obra-telhado-depois.webp?v=3'
    },
    'work-3': {
      before: 'Parede interna preparada com fita e fundo selador',
      after: 'Parede decorativa finalizada em cimento queimado e efeito corten',
      location: 'Obra 03: Living residencial contemporâneo',
      worktype: 'Aplicação técnica de efeito decorativo artesanal com proteção',
      beforeImg: 'assets/fotos/obra-cimento-antes.webp?v=3',
      afterImg: 'assets/fotos/obra-cimento-depois.webp?v=3'
    }
  };

  const compImgBefore = document.getElementById('comp-img-before');
  const compImgAfter = document.getElementById('comp-img-after');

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
      if (beforeCaption) beforeCaption.textContent = data.before;
      if (afterCaption) afterCaption.textContent = data.after;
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

      // Reseta para 50% para permitir comparacao imediata
      setSliderPosition(50);
    });
  });

  /* ==========================================================================
     4. ANIMACOES DISCRETAS DE SCROLL (Fade com 8px de deslocamento)
     ========================================================================== */
  const revealElements = document.querySelectorAll(
    '.section-heading-block, .service-row, .tech-card, .audience-col, .process-step, .testimonial-card, .gallery-item'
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
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.1
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('is-revealed'));
  }

  /* ==========================================================================
     5. RASTREAMENTO DELEGADO DE CLIQUES NO WHATSAPP (Meta Pixel e GA4)
     ========================================================================== */
  document.addEventListener('click', (e) => {
    const waLink = e.target.closest('a[href*="wa.me"]');
    if (!waLink) return;

    let posicao = 'geral';
    let servico = 'Geral';

    if (waLink.closest('.hero-section')) {
      posicao = 'hero';
    } else if (waLink.closest('.service-row') || waLink.closest('.services-section')) {
      posicao = 'servico';
      const serviceRow = waLink.closest('.service-row');
      if (serviceRow) {
        const nameEl = serviceRow.querySelector('.service-name');
        if (nameEl && nameEl.textContent) {
          servico = nameEl.textContent.trim();
        }
      }
    } else if (waLink.closest('.final-cta-section')) {
      posicao = 'cta_final';
    } else if (waLink.classList.contains('floating-wa-btn') || waLink.closest('.floating-wa-btn')) {
      posicao = 'flutuante';
    } else if (waLink.closest('.site-footer')) {
      posicao = 'rodape';
    } else if (waLink.closest('.site-header')) {
      posicao = 'header';
    }

    // Disparo Meta Pixel (fbq)
    if (typeof window.fbq === 'function') {
      try {
        window.fbq('track', 'Contact', { content_name: servico });
      } catch (_) {}
    }

    // Disparo Google Analytics 4 (gtag)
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
