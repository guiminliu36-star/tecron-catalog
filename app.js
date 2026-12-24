(function () {
  'use strict';

  const DATA = window.TECRON_CATALOG;
  if (!DATA) {
    document.body.innerHTML = '<p style="padding:24px;font-family:sans-serif">Catalog data missing. Please run <code>npm run build</code> first.</p>';
    return;
  }

  const I18N = {
    zh: {
      catalogTitle: '电子画册中心',
      heroTitle: '特种防护装备产品画册库',
      qrBtn: '二维码',
      statProducts: '产品系列',
      statPages: '高清内页',
      statBilingual: '中英双语',
      searchPlaceholder: '搜索画册、型号或认证标准（如 EN 469、50cal、EMS）',
      emptyText: '未找到匹配的画册，请尝试更换关键词。',
      resetFilter: '查看全部画册',
      badgeBilingual: '中英双版',
      badgeTranslatedZh: '原版 + 中文译文',
      badgeTranslatedEn: '中文 + 英文译文',
      pagesUnit: '页',
      openBook: '仿真翻阅',
      backShelf: '书架',
      zoomLabel: '放大',
      zoomResetLabel: '还原',
      prevPage: '上一页',
      nextPage: '下一页',
      thumbsLabel: '目录',
      editionZh: '切换英文版',
      editionEn: '切换中文版',
      specBtnZh: '中文译文与参数',
      specBtnEn: 'English Specs',
      flipHintMobile: '← 左右滑翻页 · 双指捏合或双击屏幕放大 →',
      flipHintDesktop: '← 拖页角或按方向键翻页 · 双击/滚轮可放大 →',
      singlePageHint: '双指捏合或双击画面直接放大查看参数细节',
      copiedEmail: '已复制邮箱：',
      copiedUrl: '已复制扫码链接',
      qrTitle: '微信扫码二维码工坊',
      qrSub: '生成总书架或单本画册高清扫码海报，可用于名片、易拉宝与样品吊牌',
      qrBaseUrlLabel: '在线访问地址（GitHub Pages 网址）',
      qrTargetLabel: '扫码直达目标',
      qrLangLabel: '默认打开语言',
      qrAllCatalog: '全部画册总书架（推荐）',
      qrPosterHintZh: '微信扫一扫 · 翻阅高清电子画册',
      qrPosterHintEn: 'Scan QR · Browse Digital Catalog',
      qrCopyUrl: '复制链接',
      qrDownloadOnly: '下载纯二维码 PNG',
      qrDownloadPoster: '下载高清扫码海报 PNG',
      qrOfflineWarn: '当前为纯离线演示模式（本地打开，无需联网）。如需让客户用微信扫码，请先将项目推送至 GitHub 并开启 GitHub Pages，然后在下方填入您的在线网址即可生成正式二维码。',
      qrDownloaded: '二维码图片已开始下载',
      langModeAuto: '自动识别 / Auto',
      langModeZh: '中文优先 / Chinese',
      langModeEn: '英文优先 / English'
    },
    en: {
      catalogTitle: 'Digital Catalog',
      heroTitle: 'Protective Equipment Brochure Library',
      qrBtn: 'QR Code',
      statProducts: 'Brochures',
      statPages: 'HD Pages',
      statBilingual: 'Bilingual',
      searchPlaceholder: 'Search brochure, model, or standard (e.g. EN 469, 50cal, EMS)',
      emptyText: 'No matching brochures found. Try another keyword.',
      resetFilter: 'Show All Brochures',
      badgeBilingual: 'CN / EN',
      badgeTranslatedZh: 'EN + CN Specs',
      badgeTranslatedEn: 'CN + EN Specs',
      pagesUnit: 'P',
      openBook: 'Flip Catalog',
      backShelf: 'Shelf',
      zoomLabel: 'Zoom',
      zoomResetLabel: 'Reset',
      prevPage: 'Prev',
      nextPage: 'Next',
      thumbsLabel: 'Pages',
      editionZh: 'View English Ed.',
      editionEn: 'View Chinese Ed.',
      specBtnZh: '中文译文与参数',
      specBtnEn: 'English Translation & Specs',
      flipHintMobile: '← Swipe to flip · Pinch or double-tap to zoom →',
      flipHintDesktop: '← Drag corners or ←/→ to flip · Double-click / scroll to zoom →',
      singlePageHint: 'Pinch or double-tap anywhere to zoom in on specs',
      copiedEmail: 'Email copied: ',
      copiedUrl: 'QR link copied to clipboard',
      qrTitle: 'QR Code & Print Poster Studio',
      qrSub: 'Generate print-ready QR posters for the full catalog or any individual brochure',
      qrBaseUrlLabel: 'Published Online URL (GitHub Pages)',
      qrTargetLabel: 'QR Destination',
      qrLangLabel: 'Default Language',
      qrAllCatalog: 'Full Catalog Bookshelf (Recommended)',
      qrPosterHintZh: '微信扫一扫 · 翻阅高清电子画册',
      qrPosterHintEn: 'Scan QR · Browse Digital Catalog',
      qrCopyUrl: 'Copy Link',
      qrDownloadOnly: 'Download QR Only PNG',
      qrDownloadPoster: 'Download Print Poster PNG',
      qrOfflineWarn: 'Running in Offline Demo Mode (no internet required). To let customers scan via WeChat/phone, enable GitHub Pages and enter your published HTTPS URL below.',
      qrDownloaded: 'QR image downloaded',
      langModeAuto: 'Auto Detect',
      langModeZh: 'Chinese First (中文)',
      langModeEn: 'English First (EN)'
    }
  };

  const ASSET_VER = '7';
  function assetUrl(relPath) {
    if (window.location.protocol === 'file:') return `./${relPath}`;
    return `./${relPath}?v=${ASSET_VER}`;
  }

  const state = {
    lang: detectInitialLang(),
    category: 'all',
    search: '',
    activeBookId: null,
    activeEditionLang: null,
    currentPage: 0,
    pageFlip: null,
    isPortraitFlip: true,
    basePageW: 360,
    basePageH: 510,
    thumbsOpen: false,
    hasFlippedOnce: false,
    stageZoom: 1,
    stageTx: 0,
    stageTy: 0,
    hdCommittedZoom: 1,
    hdRenderedKey: '',
    resizeTimer: null
  };

  // Safe localStorage wrapper (never fails in restricted file:// contexts)
  function lsGet(key, fallback) {
    try {
      const val = window.localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch {
      return fallback;
    }
  }

  function lsSet(key, val) {
    try {
      window.localStorage.setItem(key, val);
    } catch {
      // ignore
    }
  }

  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const qLang = params.get('lang');
    if (qLang === 'zh' || qLang === 'en') return qLang;
    const saved = lsGet('tecron_lang', null);
    if (saved === 'zh' || saved === 'en') return saved;
    const navLang = (navigator.language || 'zh').toLowerCase();
    return navLang.startsWith('zh') ? 'zh' : 'en';
  }

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.zh[key] || key;
  }

  function getBookById(id) {
    return DATA.brochures.find((b) => b.id === id) || null;
  }

  function pickEditionLang(book, preferredLang) {
    if (book.editions[preferredLang]) return preferredLang;
    if (book.editions.zh) return 'zh';
    if (book.editions.en) return 'en';
    return Object.keys(book.editions)[0];
  }

  function getDisplayEdition(book) {
    const edLang = pickEditionLang(book, state.lang);
    return { edLang, edition: book.editions[edLang] };
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      showToast(successMsg);
    } catch {
      showToast(text);
    }
  }

  function syncUrlParams() {
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('lang', state.lang);
      if (state.activeBookId) {
        url.searchParams.set('book', state.activeBookId);
      } else {
        url.searchParams.delete('book');
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore
    }
  }

  /* ==================== Render Home Bookshelf ==================== */
  function renderChrome() {
    const c = DATA.company;
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    document.title =
      state.lang === 'zh'
        ? `${c.brand} 德安泰 · ${t('catalogTitle')}`
        : `${c.brand} · ${t('catalogTitle')}`;

    document.getElementById('hdrCatalogTitle').textContent = t('catalogTitle');
    document.getElementById('hdrCompanyName').textContent = c.name[state.lang];
    document.getElementById('hdrQrLabel').textContent = t('qrBtn');

    document.getElementById('heroSlogan').textContent = c.slogan[state.lang];
    document.getElementById('heroTitle').textContent = t('heroTitle');
    document.getElementById('heroDesc').textContent = c.catalogIntro[state.lang];

    const totalPages = DATA.brochures.reduce((acc, b) => {
      const ed = getDisplayEdition(b).edition;
      return acc + (ed ? ed.pageCount : 0);
    }, 0);

    document.getElementById('heroStats').innerHTML = `
      <div class="stat-card"><span class="stat-num">${DATA.brochures.length}</span><span class="stat-lbl">${t('statProducts')}</span></div>
      <div class="stat-card"><span class="stat-num">${totalPages}</span><span class="stat-lbl">${t('statPages')}</span></div>
      <div class="stat-card"><span class="stat-num">CN/EN</span><span class="stat-lbl">${t('statBilingual')}</span></div>
    `;

    document.getElementById('searchInput').placeholder = t('searchPlaceholder');
    document.getElementById('emptyStateText').textContent = t('emptyText');
    document.getElementById('resetFilterBtn').textContent = t('resetFilter');

    document.getElementById('ftrCompanyName').textContent = c.name[state.lang];
    document.getElementById('ftrAddress').textContent = c.address[state.lang];
    document.getElementById('ftrPhoneText').textContent = c.phoneDisplay;
    document.getElementById('ftrPhoneLink').href = `tel:${c.phoneHref}`;
    document.getElementById('ftrEmailText').textContent = c.email;

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === state.lang);
    });
  }

  function renderCategories() {
    const wrap = document.getElementById('categoryTabs');
    wrap.innerHTML = DATA.categories
      .map((cat) => {
        const count =
          cat.id === 'all'
            ? DATA.brochures.length
            : DATA.brochures.filter((b) => b.category === cat.id).length;
        const active = state.category === cat.id ? 'active' : '';
        return `<button type="button" class="cat-tab ${active}" role="tab" aria-selected="${active ? 'true' : 'false'}" data-cat="${cat.id}">
          <span>${cat.label[state.lang]}</span>
          <span class="cat-count">${count}</span>
        </button>`;
      })
      .join('');
  }

  function getStdText(std, lang) {
    if (std && typeof std === 'object') {
      return std[lang] || std.zh || std.en || '';
    }
    return String(std || '');
  }

  function getFilteredBrochures() {
    const q = state.search.trim().toLowerCase();
    return DATA.brochures.filter((book) => {
      if (state.category !== 'all' && book.category !== state.category) return false;
      if (!q) return true;
      const stdTexts = (book.standards || []).flatMap((s) =>
        typeof s === 'object' ? [s.zh, s.en] : [s]
      );
      const haystack = [
        book.title.zh,
        book.title.en,
        book.subtitle.zh,
        book.subtitle.en,
        ...stdTexts,
        ...(book.keywords || [])
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  function renderCatalogGrid() {
    const list = getFilteredBrochures();
    const grid = document.getElementById('catalogGrid');
    const empty = document.getElementById('emptyState');

    if (list.length === 0) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }

    empty.classList.add('hidden');
    grid.innerHTML = list
      .map((book) => {
        const { edition } = getDisplayEdition(book);
        const hasBoth = Boolean(book.editions.zh && book.editions.en);
        const sup = book.translationSupplement;

        let pillText = t('badgeBilingual');
        let pillClass = 'pill-bilingual';
        if (!hasBoth && sup) {
          pillClass = 'pill-translated';
          pillText = sup.targetLang === 'zh' ? t('badgeTranslatedZh') : t('badgeTranslatedEn');
        }

        const stdHtml = (book.standards || [])
          .slice(0, 3)
          .map((s) => `<span class="std-tag">${escapeHtml(getStdText(s, state.lang))}</span>`)
          .join('');

        return `
          <article class="book-card" data-book-id="${book.id}">
            <div class="book-cover-stage" data-action="open" data-book-id="${book.id}">
              <span class="cover-pill-tl ${pillClass}">${escapeHtml(pillText)}</span>
              <span class="cover-pill-tr">${edition.pageCount} ${t('pagesUnit')}</span>
              <div class="book-cover-frame">
                <img src="${assetUrl(edition.cover)}" alt="${escapeHtml(book.title[state.lang])}" loading="lazy" />
              </div>
            </div>
            <div class="book-body">
              <h3 class="book-title" data-action="open" data-book-id="${book.id}">${escapeHtml(book.title[state.lang])}</h3>
              <p class="book-subtitle">${escapeHtml(book.subtitle[state.lang])}</p>
              <div class="std-tags">${stdHtml}</div>
              <div class="book-actions">
                <button type="button" class="btn-open-book" data-action="open" data-book-id="${book.id}">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                  <span>${t('openBook')}</span>
                </button>
                <button type="button" class="btn-book-qr" data-action="qr" data-book-id="${book.id}" title="${t('qrBtn')}">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3h-1M14 20h3M20 20h1"/></svg>
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ==================== Realistic Flipbook Reader ==================== */
  function openBook(bookId, forcedEditionLang, startPageIdx = 0) {
    const book = getBookById(bookId);
    if (!book) return;

    state.activeBookId = bookId;
    state.activeEditionLang = forcedEditionLang
      ? pickEditionLang(book, forcedEditionLang)
      : pickEditionLang(book, state.lang);
    state.currentPage = startPageIdx;
    state.thumbsOpen = false;
    state.hasFlippedOnce = false;

    const modal = document.getElementById('readerModal');
    modal.classList.remove('hidden');
    document.body.classList.add('modal-open');
    document.getElementById('thumbDrawer').classList.add('hidden');
    document.getElementById('toggleThumbsBtn').classList.remove('active');
    closeSpecDrawer();

    updateReaderHeader(book);
    renderThumbnails(book);
    syncUrlParams();

    // Wait one layout frame so stage clientWidth / clientHeight are measured accurately
    requestAnimationFrame(() => {
      mountFlipbook(book, startPageIdx);
    });
  }

  function updateReaderHeader(book) {
    const edition = book.editions[state.activeEditionLang];
    document.getElementById('rdrBackLabel').textContent = t('backShelf');
    document.getElementById('rdrZoomLabel').textContent = state.stageZoom > 1.05 ? t('zoomResetLabel') : t('zoomLabel');
    document.getElementById('hudZoomResetBtn').textContent = t('zoomResetLabel');
    document.getElementById('dockPrevLabel').textContent = t('prevPage');
    document.getElementById('dockNextLabel').textContent = t('nextPage');
    document.getElementById('dockThumbsLabel').textContent = t('thumbsLabel');

    document.getElementById('readerTitle').textContent = book.title[state.lang];
    const edTag =
      state.activeEditionLang === 'zh'
        ? state.lang === 'zh' ? '中文版' : 'Chinese Edition'
        : state.lang === 'zh' ? '英文原版' : 'English Edition';
    document.getElementById('readerSubBadge').textContent = `${edTag} · ${edition.pageCount} ${t('pagesUnit')}`;

    // Language edition switch inside reader (for bilingual PDF pairs)
    const edBtn = document.getElementById('readerEditionToggleBtn');
    if (book.editions.zh && book.editions.en) {
      edBtn.classList.remove('hidden');
      edBtn.textContent = state.activeEditionLang === 'zh' ? t('editionZh') : t('editionEn');
    } else {
      edBtn.classList.add('hidden');
    }

    // Bilingual translation & spec sheet button (for the 4 single-language brochures)
    const specBtn = document.getElementById('openSpecDrawerBtn');
    const specLbl = document.getElementById('openSpecDrawerLabel');
    if (book.translationSupplement) {
      const sup = book.translationSupplement;
      specBtn.classList.remove('hidden');
      specLbl.textContent = sup.targetLang === 'zh' ? t('specBtnZh') : t('specBtnEn');
      const needsHighlight = state.lang === sup.targetLang;
      specBtn.classList.toggle('pulse', needsHighlight);
    } else {
      specBtn.classList.add('hidden');
    }
  }

  function destroyPageFlip() {
    if (state.pageFlip) {
      try {
        state.pageFlip.destroy();
      } catch {
        // ignore
      }
      state.pageFlip = null;
    }
    const mount = document.getElementById('flipbookMount');
    mount.innerHTML = '';
    mount.style.width = '';
    mount.style.height = '';
  }

  function mountFlipbook(book, startPageIdx = 0) {
    destroyPageFlip();
    resetStageZoom(false);
    const edition = book.editions[state.activeEditionLang];
    const stageWrap = document.getElementById('readerStageWrap');
    const mount = document.getElementById('flipbookMount');
    const hintEl = document.getElementById('flipHint');

    const viewportW = Math.min(window.innerWidth || 9999, document.documentElement.clientWidth || 9999, stageWrap.clientWidth || 9999);
    const viewportH = stageWrap.clientHeight || Math.max(360, window.innerHeight - 120);
    const isMobile = viewportW < 780;
    const padX = isMobile ? 20 : 124;
    const padY = isMobile ? 20 : 36;
    const availW = Math.max(220, viewportW - padX);
    const availH = Math.max(280, viewportH - padY);
    const aspect = (edition.pageWidth || 1130) / (edition.pageHeight || 1600);

    // Special clean studio display for 1-page flyers
    if (edition.pageCount === 1) {
      state.isPortraitFlip = true;
      let w = availW;
      let h = w / aspect;
      if (h > availH) {
        h = availH;
        w = h * aspect;
      }
      const frame = document.createElement('div');
      frame.className = 'single-sheet-frame';
      frame.style.width = `${Math.floor(w)}px`;
      frame.style.height = `${Math.floor(h)}px`;
      frame.innerHTML = `<img src="${assetUrl(edition.pages[0].src)}" alt="${escapeHtml(book.title[state.lang])}" />`;
      state.basePageW = Math.floor(w);
      state.basePageH = Math.floor(h);
      mount.style.width = `${Math.floor(w)}px`;
      mount.style.height = `${Math.floor(h)}px`;
      mount.appendChild(frame);

      state.currentPage = 0;
      updateReaderPagination(edition);
      hintEl.textContent = t('singlePageHint');
      hintEl.classList.remove('hidden');
      return;
    }

    // Decide single-page portrait flip (mobile/WeChat) vs 2-page spread flip (desktop/tablet landscape)
    const usePortrait = isMobile || availW < 700;
    state.isPortraitFlip = usePortrait;

    let pageW;
    let pageH;
    if (usePortrait) {
      pageW = availW;
      pageH = pageW / aspect;
      if (pageH > availH) {
        pageH = availH;
        pageW = pageH * aspect;
      }
    } else {
      pageW = availW / 2;
      pageH = pageW / aspect;
      if (pageH > availH) {
        pageH = availH;
        pageW = pageH * aspect;
      }
    }

    pageW = Math.max(180, Math.floor(pageW));
    pageH = Math.max(240, Math.floor(pageH));
    state.basePageW = pageW;
    state.basePageH = pageH;

    // Lock container width strictly so StPageFlip enters exact portrait (1x) or landscape (2x) geometry
    const stageBookW = usePortrait ? pageW : pageW * 2;
    mount.style.width = `${stageBookW}px`;
    mount.style.height = `${pageH}px`;

    const bookEl = document.createElement('div');
    bookEl.className = 'flipbook-book';
    bookEl.style.width = `${stageBookW}px`;
    bookEl.style.height = `${pageH}px`;
    mount.appendChild(bookEl);

    const pageElements = edition.pages.map((p, idx) => {
      const el = document.createElement('div');
      el.className = 'flip-page';
      if (idx === 0 || idx === edition.pages.length - 1) {
        el.dataset.density = 'hard';
      } else {
        el.dataset.density = 'soft';
      }
      const img = document.createElement('img');
      img.src = assetUrl(p.src);
      img.alt = `${book.title[state.lang]} - ${idx + 1}`;
      img.loading = idx <= startPageIdx + 2 ? 'eager' : 'lazy';
      el.appendChild(img);
      return el;
    });

    const clampedStart = Math.max(0, Math.min(startPageIdx, edition.pages.length - 1));
    const pf = new window.St.PageFlip(bookEl, {
      width: pageW,
      height: pageH,
      size: 'fixed',
      autoSize: false,
      startPage: clampedStart,
      showCover: true,
      usePortrait: usePortrait,
      drawShadow: true,
      maxShadowOpacity: 0.45,
      flippingTime: 620,
      swipeDistance: 24,
      mobileScrollSupport: false,
      showPageCorners: true,
      disableFlipByClick: true,
      clickEventForward: true
    });

    pf.loadFromHTML(pageElements);
    pf.on('flip', (ev) => {
      state.currentPage = ev.data;
      state.hasFlippedOnce = true;
      hintEl.classList.add('hidden');
      updateReaderPagination(edition);
    });

    state.pageFlip = pf;
    state.currentPage = clampedStart;
    updateReaderPagination(edition);

    if (!state.hasFlippedOnce) {
      hintEl.textContent = usePortrait ? t('flipHintMobile') : t('flipHintDesktop');
      hintEl.classList.remove('hidden');
      clearTimeout(mountFlipbook._hintTimer);
      mountFlipbook._hintTimer = setTimeout(() => hintEl.classList.add('hidden'), 4200);
    }
  }

  function updateReaderPagination(edition) {
    const total = edition.pageCount;
    const cur = state.currentPage;

    const slider = document.getElementById('pageSlider');
    slider.min = 1;
    slider.max = total;
    slider.value = cur + 1;
    slider.disabled = total <= 1;

    // Show spread label like "2–3 / 10" on desktop landscape spreads
    let label = `${cur + 1} / ${total}`;
    if (!state.isPortraitFlip && total > 1 && cur > 0 && cur < total - 1) {
      label = `${cur + 1}–${Math.min(cur + 2, total)} / ${total}`;
    }
    document.getElementById('pageCounter').textContent = label;

    const atStart = cur <= 0;
    const atEnd =
      total <= 1 ||
      (state.isPortraitFlip ? cur >= total - 1 : cur >= total - 1 || (cur > 0 && cur + 1 >= total - 1 && total % 2 === 1));

    document.getElementById('dockPrevBtn').disabled = atStart;
    document.getElementById('stagePrevBtn').disabled = atStart;
    document.getElementById('dockNextBtn').disabled = atEnd;
    document.getElementById('stageNextBtn').disabled = atEnd;

    document.querySelectorAll('.thumb-item').forEach((btn, idx) => {
      const isVisible =
        idx === cur || (!state.isPortraitFlip && cur > 0 && cur < total - 1 && idx === cur + 1);
      btn.classList.toggle('active', isVisible);
    });
  }

  function renderThumbnails(book) {
    const edition = book.editions[state.activeEditionLang];
    const strip = document.getElementById('thumbStrip');
    strip.innerHTML = edition.pages
      .map(
        (p, idx) => `
        <button type="button" class="thumb-item" data-page-idx="${idx}">
          <img src="${assetUrl(p.thumb)}" alt="P${idx + 1}" loading="lazy" />
          <span>${idx + 1}</span>
        </button>
      `
      )
      .join('');
  }

  function closeReader() {
    resetStageZoom(false);
    destroyPageFlip();
    closeSpecDrawer();
    document.getElementById('readerModal').classList.add('hidden');
    document.body.classList.remove('modal-open');
    state.activeBookId = null;
    syncUrlParams();
  }

  /* ==================== Translation & Spec Sheet Drawer ==================== */
  function openSpecDrawer() {
    const book = getBookById(state.activeBookId);
    if (!book || !book.translationSupplement) return;
    const sup = book.translationSupplement;

    document.getElementById('specBadge').textContent = sup.badge[state.lang];
    document.getElementById('specTitle').textContent = sup.title;

    const sectionsHtml = (sup.sections || [])
      .map(
        (sec) => `
        <section class="spec-section">
          <h4>${escapeHtml(sec.heading)}</h4>
          <ul>
            ${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
          </ul>
        </section>
      `
      )
      .join('');

    const tablesHtml = (sup.tables || [])
      .map(
        (tbl) => `
        <div class="spec-table-block">
          <h4>${escapeHtml(tbl.title)}</h4>
          <div class="spec-table-wrap">
            <table class="spec-table">
              <thead>
                <tr>${tbl.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
              </thead>
              <tbody>
                ${tbl.rows
                  .map((r) => `<tr>${r.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      `
      )
      .join('');

    document.getElementById('specDrawerBody').innerHTML = `
      <p class="spec-summary">${escapeHtml(sup.summary)}</p>
      ${sectionsHtml}
      ${tablesHtml}
    `;

    document.getElementById('specDrawer').classList.remove('hidden');
  }

  function closeSpecDrawer() {
    document.getElementById('specDrawer').classList.add('hidden');
  }

  /* ==================== Direct Stage True-Pixel Pinch-to-Zoom, Double-Tap & Pan ==================== */
  const ZOOM_MIN = 1;
  const ZOOM_MAX = 3.8;

  function getVisiblePagesForZoom() {
    const book = getBookById(state.activeBookId);
    if (!book) return [];
    const edition = book.editions[state.activeEditionLang];
    const cur = state.currentPage;
    if (!state.isPortraitFlip && edition.pageCount > 1 && cur > 0 && cur < edition.pageCount - 1) {
      return [edition.pages[cur], edition.pages[cur + 1]];
    }
    return [edition.pages[cur]];
  }

  function clampStagePan(tx, ty, scale) {
    if (scale <= 1.02) return { tx: 0, ty: 0 };
    const stageWrap = document.getElementById('readerStageWrap');
    const pages = getVisiblePagesForZoom();
    const stageW = stageWrap.clientWidth || 390;
    const stageH = stageWrap.clientHeight || 600;
    const baseW = state.basePageW * Math.max(1, pages.length);
    const baseH = state.basePageH;
    const maxX = Math.max(0, (baseW * scale - stageW) / 2 + 28);
    const maxY = Math.max(0, (baseH * scale - stageH) / 2 + 28);
    return {
      tx: Math.max(-maxX, Math.min(maxX, tx)),
      ty: Math.max(-maxY, Math.min(maxY, ty))
    };
  }

  function ensureHdZoomContent() {
    const hdStage = document.getElementById('hdZoomStage');
    const pages = getVisiblePagesForZoom();
    const key = `${state.activeBookId}:${state.activeEditionLang}:${pages.map((p) => p.index).join(',')}`;
    if (state.hdRenderedKey === key && hdStage.firstElementChild) {
      return hdStage.firstElementChild;
    }
    state.hdRenderedKey = key;
    const wrap = document.createElement('div');
    wrap.className = `hd-zoom-pages${pages.length === 2 ? ' is-spread' : ''}`;
    for (const p of pages) {
      const img = document.createElement('img');
      img.src = assetUrl(p.src);
      img.alt = `Page ${p.index}`;
      img.decoding = 'sync';
      wrap.appendChild(img);
    }
    hdStage.innerHTML = '';
    hdStage.appendChild(wrap);
    return wrap;
  }

  /**
   * Renders the zoomed brochure at TRUE CSS pixel dimensions (width = baseW * zoom, scale = 1)
   * so mobile WeChat / Safari / Chrome never upscale a blurry 1x GPU texture!
   * During active finger pinch (livePinch=true), scales smoothly via GPU ratio, then commits crisp pixels on release.
   */
  function applyStageZoom(livePinch = false) {
    const layer = document.getElementById('flipbookZoomLayer');
    const hdStage = document.getElementById('hdZoomStage');
    const stageWrap = document.getElementById('readerStageWrap');
    const pill = document.getElementById('stageZoomPill');
    const valEl = document.getElementById('hudZoomVal');
    const rdrZoomLbl = document.getElementById('rdrZoomLabel');
    const hintEl = document.getElementById('flipHint');

    const clamped = clampStagePan(state.stageTx, state.stageTy, state.stageZoom);
    state.stageTx = clamped.tx;
    state.stageTy = clamped.ty;

    const zoomed = state.stageZoom > 1.03;

    if (!zoomed) {
      state.stageZoom = 1;
      state.stageTx = 0;
      state.stageTy = 0;
      state.hdCommittedZoom = 1;
      layer.style.transform = '';
      layer.classList.remove('is-hd-covered');
      hdStage.classList.add('hidden');
      stageWrap.classList.remove('is-zoomed');
      pill.classList.add('hidden');
      if (rdrZoomLbl) rdrZoomLbl.textContent = t('zoomLabel');
      return;
    }

    const pagesWrap = ensureHdZoomContent();
    const pages = getVisiblePagesForZoom();
    const imgs = pagesWrap.querySelectorAll('img');
    const setTrueProportionalSizes = (scaleVal) => {
      const ch = Math.round(state.basePageH * scaleVal);
      imgs.forEach((img, idx) => {
        const p = pages[idx];
        const ratio = p && p.width && p.height ? p.width / p.height : state.basePageW / state.basePageH;
        const cw = Math.round(ch * ratio);
        img.style.width = `${cw}px`;
        img.style.height = `${ch}px`;
      });
    };

    if (livePinch) {
      // Smooth 60fps tracking during live 2-finger gesture relative to committed crisp size
      if (state.hdCommittedZoom <= 1.01) {
        state.hdCommittedZoom = Math.max(1.8, Math.min(2.6, state.stageZoom));
        setTrueProportionalSizes(state.hdCommittedZoom);
      }
      const ratio = state.stageZoom / state.hdCommittedZoom;
      pagesWrap.style.transform = `translate3d(${state.stageTx.toFixed(1)}px, ${state.stageTy.toFixed(1)}px, 0) scale(${ratio.toFixed(4)})`;
    } else {
      // Commit TRUE 1:1 full-resolution proportional size with scale(1) -> ZERO BLUR & ZERO DISTORTION!
      state.hdCommittedZoom = state.stageZoom;
      setTrueProportionalSizes(state.stageZoom);
      pagesWrap.style.transform = `translate3d(${state.stageTx.toFixed(1)}px, ${state.stageTy.toFixed(1)}px, 0)`;
    }

    hdStage.classList.remove('hidden');
    layer.classList.add('is-hd-covered');
    stageWrap.classList.add('is-zoomed');
    pill.classList.remove('hidden');
    hintEl.classList.add('hidden');
    valEl.textContent = `${Math.round(state.stageZoom * 100)}%`;
    if (rdrZoomLbl) rdrZoomLbl.textContent = t('zoomResetLabel');
  }

  function setStageZoomAt(targetScale, clientX, clientY, livePinch = false) {
    const stageWrap = document.getElementById('readerStageWrap');
    const rect = stageWrap.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const fx = typeof clientX === 'number' ? clientX - cx : 0;
    const fy = typeof clientY === 'number' ? clientY - cy : 0;

    const oldScale = state.stageZoom;
    const newScale = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, targetScale));

    if (newScale <= 1.03) {
      state.stageZoom = 1;
      state.stageTx = 0;
      state.stageTy = 0;
    } else {
      const contentX = (fx - state.stageTx) / oldScale;
      const contentY = (fy - state.stageTy) / oldScale;
      state.stageZoom = newScale;
      state.stageTx = fx - contentX * newScale;
      state.stageTy = fy - contentY * newScale;
    }
    applyStageZoom(livePinch);
  }

  function resetStageZoom() {
    state.stageZoom = 1;
    state.stageTx = 0;
    state.stageTy = 0;
    state.hdRenderedKey = '';
    applyStageZoom(false);
  }

  function toggleQuickZoom(clientX, clientY) {
    if (state.stageZoom > 1.06) {
      resetStageZoom();
    } else {
      setStageZoomAt(2.25, clientX, clientY, false);
    }
  }

  function cancelPageFlipGesture() {
    if (state.pageFlip) {
      try {
        state.pageFlip.userStop({ x: 0, y: 0 }, true);
      } catch {
        // ignore
      }
    }
  }

  function bindStageTouchAndMouseZoom() {
    const stageWrap = document.getElementById('readerStageWrap');
    let mode = 'idle'; // 'idle' | 'pinch' | 'pan' | 'pinch-cooldown'
    let pinchStartDist = 0;
    let pinchStartScale = 1;
    let pinchContentX = 0;
    let pinchContentY = 0;

    let panStartX = 0;
    let panStartY = 0;
    let panBaseTx = 0;
    let panBaseTy = 0;
    let panMoved = false;
    let panStartTime = 0;

    let tapStartX = 0;
    let tapStartY = 0;
    let tapStartTime = 0;
    let tapMoved = false;
    let lastTapTime = 0;
    let lastTapX = 0;
    let lastTapY = 0;

    let mousePanning = false;
    let mouseStartX = 0;
    let mouseStartY = 0;
    let mouseBaseTx = 0;
    let mouseBaseTy = 0;

    const isStageControl = (target) =>
      Boolean(target && target.closest && target.closest('.stage-nav-arrow, .stage-zoom-pill'));

    const getStageCenter = () => {
      const r = stageWrap.getBoundingClientRect();
      return { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    };

    const getPinchMetrics = (t1, t2) => {
      const dx = t2.clientX - t1.clientX;
      const dy = t2.clientY - t1.clientY;
      return {
        dist: Math.hypot(dx, dy),
        midX: (t1.clientX + t2.clientX) / 2,
        midY: (t1.clientY + t2.clientY) / 2
      };
    };

    // CAPTURE PHASE interception guarantees zero conflict with StPageFlip!
    stageWrap.addEventListener(
      'touchstart',
      (e) => {
        if (!state.activeBookId || isStageControl(e.target)) return;

        if (e.touches.length >= 2) {
          e.preventDefault();
          e.stopImmediatePropagation();
          cancelPageFlipGesture();
          mode = 'pinch';
          lastTapTime = 0;
          const m = getPinchMetrics(e.touches[0], e.touches[1]);
          const { cx, cy } = getStageCenter();
          pinchStartDist = Math.max(10, m.dist);
          pinchStartScale = state.stageZoom;
          pinchContentX = (m.midX - cx - state.stageTx) / state.stageZoom;
          pinchContentY = (m.midY - cy - state.stageTy) / state.stageZoom;
          return;
        }

        if (e.touches.length === 1) {
          const touch = e.touches[0];
          if (state.stageZoom > 1.04) {
            e.preventDefault();
            e.stopImmediatePropagation();
            mode = 'pan';
            panStartX = touch.clientX;
            panStartY = touch.clientY;
            panBaseTx = state.stageTx;
            panBaseTy = state.stageTy;
            panMoved = false;
            panStartTime = Date.now();
          } else {
            // 1x mode: allow normal swipe-to-flip into StPageFlip while tracking double-tap
            mode = 'idle';
            tapStartX = touch.clientX;
            tapStartY = touch.clientY;
            tapStartTime = Date.now();
            tapMoved = false;
          }
        }
      },
      { capture: true, passive: false }
    );

    stageWrap.addEventListener(
      'touchmove',
      (e) => {
        if (!state.activeBookId) return;

        if (mode === 'pinch' && e.touches.length >= 2) {
          e.preventDefault();
          e.stopImmediatePropagation();
          const m = getPinchMetrics(e.touches[0], e.touches[1]);
          const { cx, cy } = getStageCenter();
          const nextScale = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, pinchStartScale * (m.dist / pinchStartDist)));
          state.stageZoom = nextScale;
          state.stageTx = m.midX - cx - pinchContentX * nextScale;
          state.stageTy = m.midY - cy - pinchContentY * nextScale;
          applyStageZoom(true);
          return;
        }

        if (mode === 'pan' && e.touches.length === 1) {
          e.preventDefault();
          e.stopImmediatePropagation();
          const touch = e.touches[0];
          const dx = touch.clientX - panStartX;
          const dy = touch.clientY - panStartY;
          if (Math.hypot(dx, dy) > 8) panMoved = true;
          state.stageTx = panBaseTx + dx;
          state.stageTy = panBaseTy + dy;
          applyStageZoom(false);
          return;
        }

        if (mode === 'pinch-cooldown') {
          e.preventDefault();
          e.stopImmediatePropagation();
          return;
        }

        if (e.touches.length === 1 && !tapMoved) {
          const touch = e.touches[0];
          if (Math.hypot(touch.clientX - tapStartX, touch.clientY - tapStartY) > 14) {
            tapMoved = true;
          }
        }
      },
      { capture: true, passive: false }
    );

    const onTouchFinish = (e) => {
      if (!state.activeBookId) return;

      if (mode === 'pinch') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (e.touches.length === 0) {
          mode = 'idle';
          if (state.stageZoom < 1.08) {
            resetStageZoom();
          } else {
            // Commit crisp 1:1 full-resolution pixels immediately upon lifting fingers!
            applyStageZoom(false);
          }
        } else if (e.touches.length === 1) {
          if (state.stageZoom > 1.08) {
            applyStageZoom(false);
            mode = 'pan';
            panStartX = e.touches[0].clientX;
            panStartY = e.touches[0].clientY;
            panBaseTx = state.stageTx;
            panBaseTy = state.stageTy;
            panMoved = true;
          } else {
            mode = 'pinch-cooldown';
            resetStageZoom();
          }
        }
        return;
      }

      if (mode === 'pinch-cooldown') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (e.touches.length === 0) mode = 'idle';
        return;
      }

      if (mode === 'pan') {
        e.preventDefault();
        e.stopImmediatePropagation();
        const now = Date.now();
        if (!panMoved && now - panStartTime < 260 && e.changedTouches.length > 0) {
          const ct = e.changedTouches[0];
          if (now - lastTapTime < 300 && Math.hypot(ct.clientX - lastTapX, ct.clientY - lastTapY) < 34) {
            lastTapTime = 0;
            resetStageZoom(true);
          } else {
            lastTapTime = now;
            lastTapX = ct.clientX;
            lastTapY = ct.clientY;
          }
        }
        if (e.touches.length === 0) mode = 'idle';
        return;
      }

      // 1x double-tap to zoom in
      if (!tapMoved && e.changedTouches.length > 0 && Date.now() - tapStartTime < 260) {
        const ct = e.changedTouches[0];
        const now = Date.now();
        if (now - lastTapTime < 300 && Math.hypot(ct.clientX - lastTapX, ct.clientY - lastTapY) < 34) {
          e.preventDefault();
          e.stopImmediatePropagation();
          cancelPageFlipGesture();
          lastTapTime = 0;
          setStageZoomAt(2.25, ct.clientX, ct.clientY, false);
        } else {
          lastTapTime = now;
          lastTapX = ct.clientX;
          lastTapY = ct.clientY;
        }
      }
    };

    stageWrap.addEventListener('touchend', onTouchFinish, { capture: true, passive: false });
    stageWrap.addEventListener('touchcancel', onTouchFinish, { capture: true, passive: false });

    // Desktop mouse wheel & laptop trackpad pinch zoom
    stageWrap.addEventListener(
      'wheel',
      (e) => {
        if (!state.activeBookId || isStageControl(e.target)) return;
        e.preventDefault();
        const step = e.ctrlKey ? -e.deltaY * 0.012 : e.deltaY < 0 ? 0.24 : -0.24;
        setStageZoomAt(state.stageZoom + step, e.clientX, e.clientY, false);
      },
      { passive: false }
    );

    // Desktop double-click anywhere on brochure to toggle zoom
    stageWrap.addEventListener('dblclick', (e) => {
      if (!state.activeBookId || isStageControl(e.target)) return;
      e.preventDefault();
      toggleQuickZoom(e.clientX, e.clientY);
    });

    // Desktop mouse drag panning ONLY when zoomed > 1x (never interferes with StPageFlip at 1x)
    stageWrap.addEventListener(
      'mousedown',
      (e) => {
        if (!state.activeBookId || state.stageZoom <= 1.04 || e.button !== 0 || isStageControl(e.target)) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        mousePanning = true;
        mouseStartX = e.clientX;
        mouseStartY = e.clientY;
        mouseBaseTx = state.stageTx;
        mouseBaseTy = state.stageTy;
        stageWrap.classList.add('is-panning');
      },
      { capture: true }
    );

    window.addEventListener('mousemove', (e) => {
      if (!mousePanning) return;
      state.stageTx = mouseBaseTx + (e.clientX - mouseStartX);
      state.stageTy = mouseBaseTy + (e.clientY - mouseStartY);
      applyStageZoom(false);
    });

    window.addEventListener('mouseup', () => {
      if (!mousePanning) return;
      mousePanning = false;
      stageWrap.classList.remove('is-panning');
    });
  }

  /* ==================== Offline-Capable QR Code Studio ==================== */
  function getDefaultBaseUrl() {
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      return `${window.location.origin}${window.location.pathname}`;
    }
    return lsGet('tecron_qr_base_url', 'https://your-username.github.io/tecron-catalog/');
  }

  function openQrModal(preselectedBookId = 'all') {
    const isOffline = window.location.protocol === 'file:';
    const notice = document.getElementById('qrOfflineNotice');
    if (isOffline) {
      notice.textContent = t('qrOfflineWarn');
      notice.classList.remove('hidden');
    } else {
      notice.classList.add('hidden');
    }

    document.getElementById('qrModalTitle').textContent = t('qrTitle');
    document.getElementById('qrModalSub').textContent = t('qrSub');
    document.getElementById('qrBaseUrlLabel').textContent = t('qrBaseUrlLabel');
    document.getElementById('qrTargetLabel').textContent = t('qrTargetLabel');
    document.getElementById('qrLangLabel').textContent = t('qrLangLabel');
    document.getElementById('copyQrUrlBtn').textContent = t('qrCopyUrl');
    document.getElementById('downloadQrOnlyBtn').textContent = t('qrDownloadOnly');
    document.getElementById('downloadQrPosterBtn').textContent = t('qrDownloadPoster');

    const baseInput = document.getElementById('qrBaseUrlInput');
    baseInput.value = getDefaultBaseUrl();

    const targetSelect = document.getElementById('qrTargetSelect');
    targetSelect.innerHTML = [
      `<option value="all">${escapeHtml(t('qrAllCatalog'))}</option>`,
      ...DATA.brochures.map(
        (b) => `<option value="${b.id}">${escapeHtml(b.title[state.lang])}</option>`
      )
    ].join('');
    targetSelect.value = preselectedBookId || 'all';

    const langSelect = document.getElementById('qrLangSelect');
    langSelect.options[0].textContent = t('langModeAuto');
    langSelect.options[1].textContent = t('langModeZh');
    langSelect.options[2].textContent = t('langModeEn');
    langSelect.value = preselectedBookId && preselectedBookId !== 'all' ? state.lang : 'auto';

    document.getElementById('qrModal').classList.remove('hidden');
    updateQrPreview();
  }

  function buildTargetQrInfo() {
    let base = document.getElementById('qrBaseUrlInput').value.trim();
    if (!base) base = 'https://your-username.github.io/tecron-catalog/';
    if (!/^https?:\/\//i.test(base)) base = `https://${base}`;
    lsSet('tecron_qr_base_url', base);

    const targetId = document.getElementById('qrTargetSelect').value;
    const qrLang = document.getElementById('qrLangSelect').value;

    let finalUrl = base;
    try {
      const u = new URL(base);
      u.search = '';
      if (qrLang === 'zh' || qrLang === 'en') u.searchParams.set('lang', qrLang);
      if (targetId && targetId !== 'all') u.searchParams.set('book', targetId);
      finalUrl = u.toString();
    } catch {
      finalUrl = base;
    }

    const displayLang = qrLang === 'en' ? 'en' : qrLang === 'zh' ? 'zh' : state.lang;
    const book = targetId !== 'all' ? getBookById(targetId) : null;
    const caption = book
      ? book.title[displayLang]
      : `${DATA.company.brand} ${displayLang === 'zh' ? '德安泰电子画册中心' : 'Digital Product Catalog'}`;
    const hint = displayLang === 'zh' ? t('qrPosterHintZh') : t('qrPosterHintEn');

    return { finalUrl, caption, hint, targetId, displayLang };
  }

  function drawQrOnCanvas(canvas, text, size, marginModules = 2) {
    const qr = window.qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    const count = qr.getModuleCount();
    const totalMods = count + marginModules * 2;
    const cell = Math.floor(size / totalMods);
    const actualSize = cell * totalMods;
    canvas.width = actualSize;
    canvas.height = actualSize;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, actualSize, actualSize);
    ctx.fillStyle = '#14181F';
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect((c + marginModules) * cell, (r + marginModules) * cell, cell, cell);
        }
      }
    }
  }

  function updateQrPreview() {
    const info = buildTargetQrInfo();
    const wrap = document.getElementById('qrCanvasWrap');
    wrap.innerHTML = '';
    const canvas = document.createElement('canvas');
    drawQrOnCanvas(canvas, info.finalUrl, 360, 2);
    wrap.appendChild(canvas);

    document.getElementById('qrPosterCaption').textContent = info.caption;
    document.getElementById('qrPosterHint').textContent = info.hint;
    document.getElementById('qrFinalUrl').textContent = info.finalUrl;
  }

  function downloadQrPng(withPoster) {
    const info = buildTargetQrInfo();
    const outCanvas = document.createElement('canvas');

    const finishDownload = () => {
      const link = document.createElement('a');
      link.download = `TECRON-QR-${info.targetId}${withPoster ? '-poster' : ''}.png`;
      link.href = outCanvas.toDataURL('image/png');
      link.click();
      showToast(t('qrDownloaded'));
    };

    if (!withPoster) {
      drawQrOnCanvas(outCanvas, info.finalUrl, 1000, 3);
      finishDownload();
      return;
    }

    const drawPosterWithOptionalLogo = (logoImg) => {
      const W = 1200;
      const H = 1520;
      outCanvas.width = W;
      outCanvas.height = H;
      const ctx = outCanvas.getContext('2d');

      // White card background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, W, H);

      // Top dark slate header with official TECRON logo & orange accent stripe
      ctx.fillStyle = '#171D27';
      ctx.fillRect(0, 0, W, 214);
      ctx.fillStyle = '#E8531E';
      ctx.fillRect(0, 214, W, 10);

      if (logoImg) {
        const logoBox = 112;
        const logoX = 130;
        const logoY = 50;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.roundRect(logoX, logoY, logoBox, logoBox, 22);
        ctx.fill();
        ctx.drawImage(logoImg, logoX + 10, logoY + 10, logoBox - 20, logoBox - 20);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 66px "Microsoft YaHei", "PingFang SC", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('TECRON®', logoX + logoBox + 34, 114);
        ctx.font = '600 28px "Microsoft YaHei", "PingFang SC", sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.fillText(DATA.company.name[info.displayLang], logoX + logoBox + 34, 166);
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 72px "Microsoft YaHei", "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('TECRON®', W / 2, 118);
        ctx.font = '600 30px "Microsoft YaHei", "PingFang SC", sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.fillText(DATA.company.name[info.displayLang], W / 2, 174);
      }

      // High-res QR block centered
      const qrTmp = document.createElement('canvas');
      drawQrOnCanvas(qrTmp, info.finalUrl, 760, 3);
      const qrSize = 760;
      const qrX = (W - qrSize) / 2;
      const qrY = 286;
      ctx.strokeStyle = '#E5E3DC';
      ctx.lineWidth = 4;
      ctx.strokeRect(qrX - 18, qrY - 18, qrSize + 36, qrSize + 36);
      ctx.drawImage(qrTmp, qrX, qrY, qrSize, qrSize);

      // Caption (wrapped to 2 lines max)
      ctx.textAlign = 'center';
      ctx.fillStyle = '#171B22';
      ctx.font = '800 44px "Microsoft YaHei", "PingFang SC", sans-serif';
      const lines = wrapCanvasText(ctx, info.caption, W - 140, 2);
      lines.forEach((line, i) => {
        ctx.fillText(line, W / 2, 1154 + i * 58);
      });

      // Scan prompt
      ctx.fillStyle = '#E8531E';
      ctx.font = '700 32px "Microsoft YaHei", "PingFang SC", sans-serif';
      ctx.fillText(info.hint, W / 2, 1306);

      // Contact footer (phone + email, no old website)
      ctx.fillStyle = '#6B7280';
      ctx.font = '500 26px "Microsoft YaHei", "PingFang SC", sans-serif';
      ctx.fillText(
        `Tel: ${DATA.company.phoneDisplay}   |   Email: ${DATA.company.email}`,
        W / 2,
        1434
      );
      finishDownload();
    };

    const logoImg = new Image();
    logoImg.onload = () => drawPosterWithOptionalLogo(logoImg);
    logoImg.onerror = () => drawPosterWithOptionalLogo(null);
    logoImg.src = assetUrl('logo.png');
  }

  function wrapCanvasText(ctx, text, maxWidth, maxLines) {
    const chars = Array.from(text);
    const lines = [];
    let current = '';
    for (const ch of chars) {
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = ch;
        if (lines.length >= maxLines - 1) break;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines.slice(0, maxLines);
  }

  function closeQrModal() {
    document.getElementById('qrModal').classList.add('hidden');
  }

  /* ==================== Event Wiring ==================== */
  function bindEvents() {
    // Language toggle
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.dataset.lang;
        if (nextLang === state.lang) return;
        state.lang = nextLang;
        lsSet('tecron_lang', nextLang);
        renderChrome();
        renderCategories();
        renderCatalogGrid();
        syncUrlParams();
      });
    });

    // Brand click resets filters
    document.getElementById('brandHomeBtn').addEventListener('click', () => {
      state.category = 'all';
      state.search = '';
      document.getElementById('searchInput').value = '';
      document.getElementById('clearSearchBtn').classList.add('hidden');
      renderCategories();
      renderCatalogGrid();
    });

    // Category tabs
    document.getElementById('categoryTabs').addEventListener('click', (e) => {
      const tab = e.target.closest('.cat-tab');
      if (!tab) return;
      state.category = tab.dataset.cat;
      renderCategories();
      renderCatalogGrid();
    });

    // Search input
    const searchInput = document.getElementById('searchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    searchInput.addEventListener('input', () => {
      state.search = searchInput.value;
      clearSearchBtn.classList.toggle('hidden', !state.search);
      renderCatalogGrid();
    });
    clearSearchBtn.addEventListener('click', () => {
      searchInput.value = '';
      state.search = '';
      clearSearchBtn.classList.add('hidden');
      renderCatalogGrid();
    });
    document.getElementById('resetFilterBtn').addEventListener('click', () => {
      state.category = 'all';
      state.search = '';
      searchInput.value = '';
      clearSearchBtn.classList.add('hidden');
      renderCategories();
      renderCatalogGrid();
    });

    // Catalog grid card clicks
    document.getElementById('catalogGrid').addEventListener('click', (e) => {
      const actionEl = e.target.closest('[data-action]');
      if (!actionEl) return;
      const bookId = actionEl.dataset.bookId;
      if (actionEl.dataset.action === 'open') {
        openBook(bookId);
      } else if (actionEl.dataset.action === 'qr') {
        openQrModal(bookId);
      }
    });

    // Footer email copy
    document.getElementById('ftrCopyEmailBtn').addEventListener('click', () => {
      copyText(DATA.company.email, `${t('copiedEmail')}${DATA.company.email}`);
    });

    // Reader controls
    document.getElementById('closeReaderBtn').addEventListener('click', closeReader);
    document.getElementById('readerEditionToggleBtn').addEventListener('click', () => {
      const book = getBookById(state.activeBookId);
      if (!book) return;
      const otherLang = state.activeEditionLang === 'zh' ? 'en' : 'zh';
      if (book.editions[otherLang]) {
        const curPage = state.currentPage;
        state.activeEditionLang = otherLang;
        updateReaderHeader(book);
        renderThumbnails(book);
        mountFlipbook(book, curPage);
      }
    });

    document.getElementById('openSpecDrawerBtn').addEventListener('click', openSpecDrawer);
    document.getElementById('closeSpecDrawerBtn').addEventListener('click', closeSpecDrawer);
    document.getElementById('specDrawerBackdrop').addEventListener('click', closeSpecDrawer);

    document.getElementById('openZoomBtn').addEventListener('click', () => {
      toggleQuickZoom();
    });
    document.getElementById('hudZoomInBtn').addEventListener('click', () => {
      setStageZoomAt(state.stageZoom + 0.45, undefined, undefined, false);
    });
    document.getElementById('hudZoomOutBtn').addEventListener('click', () => {
      setStageZoomAt(state.stageZoom - 0.45, undefined, undefined, false);
    });
    document.getElementById('hudZoomResetBtn').addEventListener('click', () => {
      resetStageZoom();
    });
    document.getElementById('readerQrBtn').addEventListener('click', () => {
      openQrModal(state.activeBookId || 'all');
    });

    const goPrev = () => {
      if (state.stageZoom > 1.04) resetStageZoom(false);
      if (state.pageFlip) state.pageFlip.flipPrev();
    };
    const goNext = () => {
      if (state.stageZoom > 1.04) resetStageZoom(false);
      if (state.pageFlip) state.pageFlip.flipNext();
    };
    document.getElementById('dockPrevBtn').addEventListener('click', goPrev);
    document.getElementById('stagePrevBtn').addEventListener('click', goPrev);
    document.getElementById('dockNextBtn').addEventListener('click', goNext);
    document.getElementById('stageNextBtn').addEventListener('click', goNext);

    document.getElementById('pageSlider').addEventListener('input', (e) => {
      const targetIdx = Number(e.target.value) - 1;
      if (state.stageZoom > 1.04) resetStageZoom(false);
      if (state.pageFlip) {
        state.pageFlip.turnToPage(targetIdx);
      }
    });

    document.getElementById('toggleThumbsBtn').addEventListener('click', () => {
      state.thumbsOpen = !state.thumbsOpen;
      document.getElementById('thumbDrawer').classList.toggle('hidden', !state.thumbsOpen);
      document.getElementById('toggleThumbsBtn').classList.toggle('active', state.thumbsOpen);
      const book = getBookById(state.activeBookId);
      if (book) {
        requestAnimationFrame(() => mountFlipbook(book, state.currentPage));
      }
    });

    document.getElementById('thumbStrip').addEventListener('click', (e) => {
      const btn = e.target.closest('.thumb-item');
      if (!btn || !state.pageFlip) return;
      if (state.stageZoom > 1.04) resetStageZoom(false);
      state.pageFlip.turnToPage(Number(btn.dataset.pageIdx));
    });

    bindStageTouchAndMouseZoom();

    // QR Studio controls
    document.getElementById('openQrStudioBtn').addEventListener('click', () => openQrModal('all'));
    document.getElementById('closeQrModalBtn').addEventListener('click', closeQrModal);
    document.getElementById('qrModalBackdrop').addEventListener('click', closeQrModal);
    document.getElementById('qrBaseUrlInput').addEventListener('input', updateQrPreview);
    document.getElementById('qrTargetSelect').addEventListener('change', updateQrPreview);
    document.getElementById('qrLangSelect').addEventListener('change', updateQrPreview);
    document.getElementById('copyQrUrlBtn').addEventListener('click', () => {
      const info = buildTargetQrInfo();
      copyText(info.finalUrl, t('copiedUrl'));
    });
    document.getElementById('downloadQrOnlyBtn').addEventListener('click', () => downloadQrPng(false));
    document.getElementById('downloadQrPosterBtn').addEventListener('click', () => downloadQrPng(true));

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (!document.getElementById('qrModal').classList.contains('hidden')) {
        if (e.key === 'Escape') closeQrModal();
        return;
      }
      if (!state.activeBookId) return;
      if (e.key === 'Escape') {
        if (!document.getElementById('specDrawer').classList.contains('hidden')) {
          closeSpecDrawer();
        } else if (state.stageZoom > 1.04) {
          resetStageZoom(true);
        } else {
          closeReader();
        }
      } else if (e.key === 'ArrowRight') {
        goNext();
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      }
    });

    // Debounced resize refit for flipbook
    window.addEventListener('resize', () => {
      if (!state.activeBookId) return;
      clearTimeout(state.resizeTimer);
      state.resizeTimer = setTimeout(() => {
        const book = getBookById(state.activeBookId);
        if (book) mountFlipbook(book, state.currentPage);
      }, 220);
    });
  }

  /* ==================== Boot ==================== */
  function init() {
    renderChrome();
    renderCategories();
    renderCatalogGrid();
    bindEvents();

    // Support direct deep-link QR code: ?book=arc-cat4-kit&lang=en
    const params = new URLSearchParams(window.location.search);
    const initialBook = params.get('book');
    if (initialBook && getBookById(initialBook)) {
      openBook(initialBook);
    }
  }

  init();
})();
