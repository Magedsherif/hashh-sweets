(function () {
  'use strict';

  var DATA = window.HASHH_DATA;
  if (!DATA) return;

  var state = {
    lang: localStorage.getItem('hashh_lang') === 'en' ? 'en' : 'ar',
    activeCategory: 'donuts',
    activeFlavor: 'pinkVelvet',
    cart: loadCart(),
    carouselIndex: 0,
    carouselTimer: null
  };

  function loadCart() {
    try {
      var parsed = JSON.parse(localStorage.getItem('hashh_cart') || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem('hashh_cart', JSON.stringify(state.cart));
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  function t() {
    return DATA.I18N[state.lang];
  }

  function formatPrice(amount) {
    return state.lang === 'ar'
      ? amount + ' ' + t().currency
      : t().currency + ' ' + amount;
  }

  function createPastrySVG(type, flavorId, boxStyle) {
    var flavor = DATA.FLAVORS[flavorId] || DATA.FLAVORS.kinderBliss;

    if (type === 'box') {
      var accentA = '#f4a6c0';
      var accentB = '#c8894a';
      var accentC = '#a8c47a';
      if (boxStyle === 'mini') {
        accentA = '#f2efe8';
        accentB = '#6b3b1f';
      }
      return (
        '<svg viewBox="0 0 120 120" width="106" height="106" aria-hidden="true">' +
          '<rect x="14" y="42" width="92" height="58" rx="12" fill="#4e1812"/>' +
          '<rect x="18" y="46" width="84" height="46" rx="9" fill="#f4ebe1"/>' +
          '<path d="M12 44 L24 22 L96 22 L108 44 Z" fill="#bd8c75" stroke="#4e1812" stroke-width="2.5"/>' +
          '<circle cx="40" cy="66" r="14" fill="#d9a066"/>' +
          '<circle cx="40" cy="65" r="12" fill="' + accentA + '"/>' +
          '<circle cx="40" cy="65" r="4" fill="#f4ebe1"/>' +
          '<circle cx="62" cy="68" r="14" fill="#d9a066"/>' +
          '<circle cx="62" cy="66" r="11" fill="' + accentB + '"/>' +
          '<circle cx="82" cy="66" r="14" fill="#d9a066"/>' +
          '<circle cx="82" cy="65" r="12" fill="' + accentC + '"/>' +
          '<circle cx="82" cy="65" r="4" fill="#f4ebe1"/>' +
        '</svg>'
      );
    }

    var isMini = type === 'mini-donut' || type === 'mini-bambolini';
    var isBambolini = type === 'bambolini' || type === 'mini-bambolini';
    var scale = isMini ? 0.78 : 1;
    var wrapStart = '<svg viewBox="0 0 120 120" width="106" height="106" aria-hidden="true">' +
      '<g transform="translate(60 60) scale(' + scale + ') translate(-60 -60)">';
    var wrapEnd = '</g></svg>';

    if (isBambolini) {
      return (
        wrapStart +
          '<ellipse cx="60" cy="96" rx="34" ry="8" fill="rgba(78,24,18,0.12)"/>' +
          '<circle cx="60" cy="60" r="38" fill="#d9a066" stroke="#b97b42" stroke-width="2"/>' +
          '<path d="M26 52 C32 24, 88 24, 94 52 C88 64, 78 58, 70 64 C62 70, 56 58, 48 64 C38 70, 32 58, 26 52 Z" fill="' + flavor.icing + '" stroke="rgba(0,0,0,0.08)" stroke-width="1.5"/>' +
          '<path d="M38 42 Q60 34 82 44" fill="none" stroke="' + flavor.topping + '" stroke-width="4" stroke-linecap="round"/>' +
          '<path d="M44 50 Q60 44 76 52" fill="none" stroke="' + flavor.topping + '" stroke-width="3" stroke-linecap="round"/>' +
          '<circle cx="52" cy="36" r="3" fill="' + flavor.topping + '"/>' +
          '<circle cx="68" cy="38" r="2.6" fill="' + flavor.topping + '"/>' +
        wrapEnd
      );
    }

    return (
      wrapStart +
        '<ellipse cx="60" cy="98" rx="36" ry="8" fill="rgba(78,24,18,0.12)"/>' +
        '<circle cx="60" cy="58" r="40" fill="#d9a066" stroke="#b97b42" stroke-width="2"/>' +
        '<path d="M22 54 C24 28, 96 28, 98 54 C96 76, 86 72, 78 82 C70 92, 54 88, 46 80 C38 72, 24 76, 22 54 Z" fill="' + flavor.icing + '" stroke="rgba(0,0,0,0.08)" stroke-width="1.5"/>' +
        '<circle cx="60" cy="58" r="14" fill="#f4ebe1" stroke="#b97b42" stroke-width="2"/>' +
        '<rect x="34" y="34" width="10" height="3.5" rx="1.7" transform="rotate(24 34 34)" fill="' + flavor.topping + '"/>' +
        '<rect x="74" y="33" width="10" height="3.5" rx="1.7" transform="rotate(-22 74 33)" fill="' + flavor.topping + '"/>' +
        '<rect x="80" y="58" width="9" height="3.5" rx="1.7" transform="rotate(62 80 58)" fill="' + flavor.topping + '"/>' +
        '<rect x="32" y="62" width="9" height="3.5" rx="1.7" transform="rotate(-55 32 62)" fill="' + flavor.topping + '"/>' +
        '<circle cx="56" cy="31" r="2.6" fill="' + flavor.topping + '"/>' +
        '<circle cx="64" cy="83" r="2.6" fill="' + flavor.topping + '"/>' +
      wrapEnd
    );
  }

  function attachTilt(el) {
    if (!el) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    el.addEventListener('pointermove', function (e) {
      var rect = el.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width;
      var py = (e.clientY - rect.top) / rect.height;
      var rx = (0.5 - py) * 12;
      var ry = (px - 0.5) * 12;
      el.style.transform = 'perspective(800px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-4px)';

      var glare = el.querySelector('.tilt-glare');
      if (glare) {
        glare.style.opacity = '1';
        glare.style.background = 'radial-gradient(circle at ' + (px * 100).toFixed(0) + '% ' + (py * 100).toFixed(0) + '%, rgba(255,255,255,0.55), transparent 65%)';
      }
    });

    el.addEventListener('pointerleave', function () {
      el.style.transform = '';
      var glare = el.querySelector('.tilt-glare');
      if (glare) glare.style.opacity = '0';
    });
  }

  function renderHeroFlavors() {
    var container = document.getElementById('hero-flavor-chips');
    if (!container) return;

    var featuredIds = [
      'pinkVelvet',
      'kinderBliss',
      'royalPistachio',
      'chocoTornado',
      'ferreroRoyal',
      'goldenLotus',
      'whiteVelvet',
      'twistToot'
    ];

    container.innerHTML = '';
    featuredIds.forEach(function (id) {
      var flavor = DATA.FLAVORS[id];
      if (!flavor) return;

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'flavor-chip' + (state.activeFlavor === id ? ' is-active' : '');
      btn.innerHTML =
        '<span class="flavor-dot" style="background:' + flavor.icing + '"></span>' +
        '<span>' + flavor[state.lang] + '</span>';

      btn.addEventListener('click', function () {
        state.activeFlavor = id;
        var allChips = container.querySelectorAll('.flavor-chip');
        for (var i = 0; i < allChips.length; i++) {
          allChips[i].classList.remove('is-active');
        }
        btn.classList.add('is-active');
        if (window.Hashh3D && window.Hashh3D.setFlavor) {
          window.Hashh3D.setFlavor(id);
        }
      });
      container.appendChild(btn);
    });
  }

  function renderMarquee() {
    var track = document.getElementById('marquee-track');
    if (!track) return;
    var items = t().marqueeItems;
    var html = '';
    for (var rep = 0; rep < 2; rep++) {
      for (var i = 0; i < items.length; i++) {
        html += '<span class="marquee-item"><span>' + items[i] + '</span><span class="marquee-sep">✦</span></span>';
      }
    }
    track.innerHTML = html;
  }

  function renderWhyCards() {
    var grid = document.getElementById('why-grid');
    if (!grid) return;
    grid.innerHTML = '';

    t().whyCards.forEach(function (card) {
      var el = document.createElement('article');
      el.className = 'tilt-card why-card';
      el.innerHTML =
        '<div class="tilt-glare"></div>' +
        '<div class="why-icon">' + card.icon + '</div>' +
        '<h3>' + card.title + '</h3>' +
        '<p>' + card.desc + '</p>';
      attachTilt(el);
      grid.appendChild(el);
    });
  }

  function getItemImage(cat, item) {
    if (!item || item.comingSoon) return null;
    if (cat.type === 'box') {
      return 'assets/products/' + item.id + '.webp';
    }
    if (cat.type === 'donut' || cat.type === 'mini-donut') {
      return 'assets/products/donut-' + item.flavor + '.webp';
    }
    if (cat.type === 'bambolini' || cat.type === 'mini-bambolini') {
      return 'assets/products/bamb-' + item.flavor + '.webp';
    }
    return null;
  }

  function isMiniCategory(cat) {
    return cat.type === 'mini-donut' || cat.type === 'mini-bambolini';
  }

  function buildProductMedia(cat, item, title) {
    var imgSrc = getItemImage(cat, item);
    if (!imgSrc) {
      return createPastrySVG(cat.type, item.flavor, item.boxStyle);
    }
    var miniBadge = isMiniCategory(cat)
      ? '<span class="mini-tag">' + t().miniTag + '</span>'
      : '';
    return (
      miniBadge +
      '<img class="product-photo" src="' + imgSrc + '" alt="' + title + '" loading="lazy" decoding="async" width="480" height="480">'
    );
  }

  function buildCartProduct(cat, item) {
    return {
      id: item.id,
      categoryId: cat.id,
      categoryAr: cat.ar,
      categoryEn: cat.en,
      flavor: item.flavor || null,
      ar: item.flavor ? DATA.FLAVORS[item.flavor].ar : item.ar,
      en: item.flavor ? DATA.FLAVORS[item.flavor].en : item.en,
      price: item.price,
      img: getItemImage(cat, item)
    };
  }

  function attachMediaBehavior(illusEl, cat, item) {
    if (!illusEl) return;
    var photo = illusEl.querySelector('.product-photo');
    if (photo) {
      photo.addEventListener('error', function () {
        illusEl.innerHTML = createPastrySVG(cat.type, item.flavor, item.boxStyle);
      });
    }
    illusEl.addEventListener('click', function (e) {
      e.stopPropagation();
      openLightbox(cat, item);
    });
  }

  function getItemTitle(cat, item) {
    if (item.comingSoon) return t().comingSoonTitle;
    if (item.flavor && DATA.FLAVORS[item.flavor]) {
      return DATA.FLAVORS[item.flavor][state.lang];
    }
    return item[state.lang] || item.ar;
  }

  function getItemSecondaryName(cat, item) {
    if (item.comingSoon) return '';
    var otherLang = state.lang === 'ar' ? 'en' : 'ar';
    if (item.flavor && DATA.FLAVORS[item.flavor]) {
      return DATA.FLAVORS[item.flavor][otherLang];
    }
    return item[otherLang] || '';
  }

  function renderMenuTabs() {
    var tabsEl = document.getElementById('menu-tabs');
    if (!tabsEl) return;
    tabsEl.innerHTML = '';

    DATA.CATEGORIES.forEach(function (cat) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.className = 'menu-tab' + (cat.id === state.activeCategory ? ' is-active' : '');
      btn.setAttribute('aria-selected', cat.id === state.activeCategory ? 'true' : 'false');
      btn.textContent = cat[state.lang];
      btn.addEventListener('click', function () {
        state.activeCategory = cat.id;
        renderMenuTabs();
        renderMenuGrid();
      });
      tabsEl.appendChild(btn);
    });
  }

  function renderMenuGrid() {
    var grid = document.getElementById('menu-grid');
    var noteEl = document.getElementById('menu-category-note');
    if (!grid) return;

    var cat = DATA.CATEGORIES.find(function (c) { return c.id === state.activeCategory; }) || DATA.CATEGORIES[0];

    if (noteEl) {
      var noteText = state.lang === 'ar' ? cat.noteAr : cat.noteEn;
      if (noteText) {
        noteEl.textContent = '✨ ' + noteText;
        noteEl.hidden = false;
      } else {
        noteEl.hidden = true;
      }
    }

    grid.innerHTML = '';
    cat.items.forEach(function (item) {
      var card = document.createElement('article');
      if (item.comingSoon) {
        card.className = 'menu-card menu-card-coming';
        card.innerHTML =
          '<div class="why-icon">✨</div>' +
          '<h3 class="menu-card-title">' + t().comingSoonTitle + '</h3>' +
          '<p class="menu-card-sub">' + t().comingSoonDesc + '</p>';
        grid.appendChild(card);
        return;
      }

      card.className = 'menu-card';
      var title = getItemTitle(cat, item);
      var subTitle = getItemSecondaryName(cat, item);
      var newBadge = item.isNew ? '<span class="badge-new">' + t().newBadge + '</span>' : '';
      var illus = buildProductMedia(cat, item, title);
      var illusClass = 'menu-illustration' + (isMiniCategory(cat) ? ' menu-illustration--mini' : '');

      card.innerHTML =
        newBadge +
        '<div class="' + illusClass + '">' + illus + '</div>' +
        '<h3 class="menu-card-title">' + title + '</h3>' +
        '<div class="menu-card-sub">' + subTitle + '</div>' +
        '<div class="menu-card-footer">' +
          '<span class="menu-price">' + formatPrice(item.price) + '</span>' +
          '<button type="button" class="btn-add-cart">' + t().addBtn + '</button>' +
        '</div>';

      attachMediaBehavior(card.querySelector('.menu-illustration'), cat, item);

      card.querySelector('.btn-add-cart').addEventListener('click', function () {
        addToCart(buildCartProduct(cat, item));
      });

      attachTilt(card);
      grid.appendChild(card);
    });

    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion && typeof gsap !== 'undefined') {
      gsap.fromTo(
        grid.querySelectorAll('.menu-card'),
        { opacity: 0, y: 22, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.42, stagger: 0.04, ease: 'power2.out', clearProps: 'transform' }
      );
    }
  }

  function resolveBestSeller(entry) {
    var cat = DATA.CATEGORIES.find(function (c) { return c.id === entry.categoryId; });
    if (!cat) return null;
    var item = cat.items.find(function (it) { return it.id === entry.itemId; });
    if (!item) return null;
    return { cat: cat, item: item };
  }

  function updateCarouselTransform() {
    var ring = document.getElementById('carousel-3d-ring');
    if (!ring) return;
    var total = DATA.BEST_SELLERS.length;
    var angleStep = 360 / total;
    var angle = -state.carouselIndex * angleStep;
    ring.style.transform = 'rotateY(' + angle + 'deg)';
  }

  function renderBestSellers() {
    var ring = document.getElementById('carousel-3d-ring');
    if (!ring) return;
    ring.innerHTML = '';

    var total = DATA.BEST_SELLERS.length;
    var angleStep = 360 / total;
    var radius = window.innerWidth < 600 ? 225 : 290;

    DATA.BEST_SELLERS.forEach(function (entry, idx) {
      var resolved = resolveBestSeller(entry);
      if (!resolved) return;
      var cat = resolved.cat;
      var item = resolved.item;

      var card = document.createElement('div');
      card.className = 'carousel-3d-item';
      card.style.transform = 'rotateY(' + (idx * angleStep) + 'deg) translateZ(' + radius + 'px)';

      var title = getItemTitle(cat, item);
      var catBadge = cat[state.lang];
      var illus = buildProductMedia(cat, item, title);
      var illusClass = 'menu-illustration' + (isMiniCategory(cat) ? ' menu-illustration--mini' : '');

      card.innerHTML =
        '<span class="menu-card-sub">' + catBadge + '</span>' +
        '<div class="' + illusClass + '">' + illus + '</div>' +
        '<h3>' + title + '</h3>' +
        '<div class="menu-card-footer">' +
          '<span class="menu-price">' + formatPrice(item.price) + '</span>' +
          '<button type="button" class="btn-add-cart">' + t().addBtn + '</button>' +
        '</div>';

      attachMediaBehavior(card.querySelector('.menu-illustration'), cat, item);

      card.querySelector('.btn-add-cart').addEventListener('click', function () {
        addToCart(buildCartProduct(cat, item));
      });

      ring.appendChild(card);
    });

    updateCarouselTransform();
  }

  function initCarouselControls() {
    var prevBtn = document.getElementById('carousel-prev');
    var nextBtn = document.getElementById('carousel-next');
    var stage = document.getElementById('carousel-3d-stage');

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        state.carouselIndex -= 1;
        updateCarouselTransform();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        state.carouselIndex += 1;
        updateCarouselTransform();
      });
    }

    if (stage) {
      var startX = null;
      stage.addEventListener('pointerdown', function (e) {
        startX = e.clientX;
        stopCarouselAuto();
      });
      window.addEventListener('pointerup', function (e) {
        if (startX === null) return;
        var dx = e.clientX - startX;
        startX = null;
        if (Math.abs(dx) > 35) {
          state.carouselIndex += dx > 0 ? -1 : 1;
          updateCarouselTransform();
        }
        startCarouselAuto();
      });
      stage.addEventListener('mouseenter', stopCarouselAuto);
      stage.addEventListener('mouseleave', startCarouselAuto);
    }

    window.addEventListener('resize', renderBestSellers);
    startCarouselAuto();
  }

  function startCarouselAuto() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    stopCarouselAuto();
    state.carouselTimer = window.setInterval(function () {
      state.carouselIndex += 1;
      updateCarouselTransform();
    }, 3400);
  }

  function stopCarouselAuto() {
    if (state.carouselTimer) {
      window.clearInterval(state.carouselTimer);
      state.carouselTimer = null;
    }
  }

  function addToCart(product) {
    var existing = state.cart.find(function (c) {
      return c.id === product.id && !c.sauce;
    });
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({
        id: product.id,
        categoryAr: product.categoryAr,
        categoryEn: product.categoryEn,
        ar: product.ar,
        en: product.en,
        price: product.price,
        img: product.img || null,
        qty: 1,
        sauce: false
      });
    }
    saveCart();
    renderCart();
    showToast(t().addedToast + ': ' + product[state.lang]);
  }

  function getCartCount() {
    return state.cart.reduce(function (sum, item) {
      return sum + item.qty;
    }, 0);
  }

  function getCartTotal() {
    var saucePrice = t().saucePrice;
    return state.cart.reduce(function (sum, item) {
      var unit = item.price + (item.sauce ? saucePrice : 0);
      return sum + unit * item.qty;
    }, 0);
  }

  function buildWhatsAppUrl() {
    var nameEl = document.getElementById('cust-name');
    var phoneEl = document.getElementById('cust-phone');
    var addrEl = document.getElementById('cust-address');
    var notesEl = document.getElementById('cust-notes');

    var name = nameEl ? nameEl.value.trim() : '';
    var phone = phoneEl ? phoneEl.value.trim() : '';
    var addr = addrEl ? addrEl.value.trim() : '';
    var notes = notesEl ? notesEl.value.trim() : '';

    var lines = ['أهلاً هَشّ 🍩 عايز أطلب:'];
    state.cart.forEach(function (item) {
      var label = item.ar;
      if (item.categoryAr && item.id.indexOf('box-') !== 0) {
        label = item.categoryAr + ' - ' + item.ar;
      }
      var sauceText = item.sauce ? ' + صوص (+10 ج.م)' : '';
      var linePrice = (item.price + (item.sauce ? 10 : 0)) * item.qty;
      lines.push('• ' + item.qty + ' × ' + label + sauceText + ' = ' + linePrice + ' ج.م');
    });

    lines.push('الإجمالي: ' + getCartTotal() + ' ج.م');
    if (name) lines.push('الاسم: ' + name);
    if (phone) lines.push('الموبايل: ' + phone);
    if (addr) lines.push('العنوان (دمياط): ' + addr);
    if (notes) lines.push('ملاحظات: ' + notes);

    return 'https://wa.me/' + DATA.CONTACT.whatsappNumber + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  function renderCart() {
    var badge = document.getElementById('cart-badge');
    var listEl = document.getElementById('cart-items');
    var totalEl = document.getElementById('cart-total');
    var waBtn = document.getElementById('cart-whatsapp-btn');

    if (badge) badge.textContent = String(getCartCount());
    if (totalEl) totalEl.textContent = formatPrice(getCartTotal());
    if (waBtn) waBtn.href = buildWhatsAppUrl();

    if (!listEl) return;
    listEl.innerHTML = '';

    if (state.cart.length === 0) {
      listEl.innerHTML = '<div class="cart-empty">' + t().cartEmpty + '</div>';
      return;
    }

    state.cart.forEach(function (item, idx) {
      var row = document.createElement('div');
      row.className = 'cart-item';

      var title = state.lang === 'ar'
        ? (item.id.indexOf('box-') === 0 ? item.ar : item.categoryAr + ' — ' + item.ar)
        : (item.id.indexOf('box-') === 0 ? item.en : item.categoryEn + ' — ' + item.en);

      var unitPrice = item.price + (item.sauce ? t().saucePrice : 0);
      var lineTotal = unitPrice * item.qty;
      var thumbHtml = item.img
        ? '<img class="cart-thumb" src="' + item.img + '" alt="' + title + '">'
        : '';

      row.innerHTML =
        '<div class="cart-item-top">' +
          '<div class="cart-item-lead">' +
            thumbHtml +
            '<span class="cart-item-title">' + title + '</span>' +
          '</div>' +
          '<span class="cart-item-price">' + formatPrice(lineTotal) + '</span>' +
        '</div>' +
        '<div class="cart-item-controls">' +
          '<div class="qty-stepper">' +
            '<button type="button" class="qty-btn qty-dec" aria-label="Decrease">-</button>' +
            '<span class="qty-count">' + item.qty + '</span>' +
            '<button type="button" class="qty-btn qty-inc" aria-label="Increase">+</button>' +
          '</div>' +
          '<label class="sauce-check">' +
            '<input type="checkbox" class="sauce-checkbox" ' + (item.sauce ? 'checked' : '') + '>' +
            '<span>' + t().cartSauceLabel + '</span>' +
          '</label>' +
        '</div>';

      row.querySelector('.qty-dec').addEventListener('click', function () {
        if (item.qty > 1) {
          item.qty -= 1;
        } else {
          state.cart.splice(idx, 1);
        }
        saveCart();
        renderCart();
      });

      row.querySelector('.qty-inc').addEventListener('click', function () {
        item.qty += 1;
        saveCart();
        renderCart();
      });

      row.querySelector('.sauce-checkbox').addEventListener('change', function (e) {
        item.sauce = e.target.checked;
        saveCart();
        renderCart();
      });

      listEl.appendChild(row);
    });
  }

  var toastTimer = null;
  function showToast(msg) {
    var toastEl = document.getElementById('toast');
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  function openCart() {
    var drawer = document.getElementById('cart-drawer');
    var backdrop = document.getElementById('cart-backdrop');
    if (drawer) {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
    }
    if (backdrop) {
      backdrop.classList.add('is-open');
      backdrop.setAttribute('aria-hidden', 'false');
    }
  }

  var activeLightboxProduct = null;

  function openLightbox(cat, item) {
    var modal = document.getElementById('product-lightbox');
    if (!modal || !item || item.comingSoon) return;

    var imgEl = document.getElementById('lightbox-img');
    var catEl = document.getElementById('lightbox-cat');
    var titleEl = document.getElementById('lightbox-title');
    var subEl = document.getElementById('lightbox-sub');
    var priceEl = document.getElementById('lightbox-price');
    var addBtn = document.getElementById('lightbox-add');

    var title = getItemTitle(cat, item);
    var sub = getItemSecondaryName(cat, item);
    var imgSrc = getItemImage(cat, item);

    activeLightboxProduct = buildCartProduct(cat, item);

    if (imgEl) {
      imgEl.src = imgSrc || '';
      imgEl.alt = title;
    }
    if (catEl) catEl.textContent = cat[state.lang];
    if (titleEl) titleEl.textContent = title;
    if (subEl) subEl.textContent = sub;
    if (priceEl) priceEl.textContent = formatPrice(item.price);
    if (addBtn) addBtn.textContent = t().addBtn;

    modal.hidden = false;
  }

  function closeLightbox() {
    var modal = document.getElementById('product-lightbox');
    if (modal) {
      modal.hidden = true;
    }
    activeLightboxProduct = null;
  }

  function closeCart() {
    var drawer = document.getElementById('cart-drawer');
    var backdrop = document.getElementById('cart-backdrop');
    if (drawer) {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
    }
    if (backdrop) {
      backdrop.classList.remove('is-open');
      backdrop.setAttribute('aria-hidden', 'true');
    }
  }

  function applyLanguage(lang) {
    state.lang = lang === 'en' ? 'en' : 'ar';
    try {
      localStorage.setItem('hashh_lang', state.lang);
    } catch (e) {
      // Ignore storage error
    }

    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';

    var langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.textContent = state.lang === 'ar' ? 'EN' : 'عربي';
    }

    var strings = t();
    var textEls = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < textEls.length; i++) {
      var key = textEls[i].getAttribute('data-i18n');
      if (strings[key] !== undefined) {
        if (key === 'heroTitle') {
          textEls[i].innerHTML = strings[key].replace('😉', '<span class="hero-emoji">😉</span>');
        } else {
          textEls[i].textContent = strings[key];
        }
      }
    }

    var phEls = document.querySelectorAll('[data-i18n-placeholder]');
    for (var j = 0; j < phEls.length; j++) {
      var pKey = phEls[j].getAttribute('data-i18n-placeholder');
      if (strings[pKey] !== undefined) {
        phEls[j].setAttribute('placeholder', strings[pKey]);
      }
    }

    renderHeroFlavors();
    renderMarquee();
    renderWhyCards();
    renderMenuTabs();
    renderMenuGrid();
    renderBestSellers();
    renderCart();

    if (window.Hashh3D && window.Hashh3D.updateLayout) {
      window.Hashh3D.updateLayout();
    }
  }

  function animateStats() {
    var statEls = document.querySelectorAll('.stat-value[data-stat-target]');
    if (!statEls.length) return;

    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    statEls.forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-stat-target'));
      var fmt = el.getAttribute('data-stat-format');
      var counter = { val: 0 };

      gsap.to(counter, {
        val: target,
        duration: 1.5,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '#stats',
          start: 'top 80%',
          once: true
        },
        onUpdate: function () {
          if (fmt === 'kplus') {
            el.textContent = Math.round(counter.val / 1000) + 'K+';
          } else {
            el.textContent = counter.val.toFixed(1) + 'K+';
          }
        }
      });
    });
  }

  function setupEvents() {
    var langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.addEventListener('click', function () {
        applyLanguage(state.lang === 'ar' ? 'en' : 'ar');
      });
    }

    var cartToggle = document.getElementById('cart-toggle');
    var cartClose = document.getElementById('cart-close');
    var cartBackdrop = document.getElementById('cart-backdrop');
    if (cartToggle) cartToggle.addEventListener('click', openCart);
    if (cartClose) cartClose.addEventListener('click', closeCart);
    if (cartBackdrop) cartBackdrop.addEventListener('click', closeCart);

    var lightboxModal = document.getElementById('product-lightbox');
    var lightboxClose = document.getElementById('lightbox-close');
    var lightboxAdd = document.getElementById('lightbox-add');
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxModal) {
      var lbBackdrop = lightboxModal.querySelector('.lightbox-backdrop');
      if (lbBackdrop) lbBackdrop.addEventListener('click', closeLightbox);
    }
    if (lightboxAdd) {
      lightboxAdd.addEventListener('click', function () {
        if (activeLightboxProduct) {
          addToCart(activeLightboxProduct);
          closeLightbox();
        }
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeLightbox();
      }
    });

    var clearBtn = document.getElementById('cart-clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        state.cart = [];
        saveCart();
        renderCart();
      });
    }

    var formIds = ['cust-name', 'cust-phone', 'cust-address', 'cust-notes'];
    formIds.forEach(function (id) {
      var input = document.getElementById(id);
      if (input) {
        input.addEventListener('input', function () {
          var errEl = document.getElementById('cart-error');
          if (errEl) errEl.hidden = true;
          var waBtn = document.getElementById('cart-whatsapp-btn');
          if (waBtn) waBtn.href = buildWhatsAppUrl();
        });
      }
    });

    var waSubmit = document.getElementById('cart-whatsapp-btn');
    if (waSubmit) {
      waSubmit.addEventListener('click', function (e) {
        var name = (document.getElementById('cust-name').value || '').trim();
        var phone = (document.getElementById('cust-phone').value || '').trim();
        var errEl = document.getElementById('cart-error');

        if (state.cart.length === 0 || !name || !phone) {
          e.preventDefault();
          if (errEl) {
            errEl.textContent = t().cartValidationError;
            errEl.hidden = false;
          }
          return;
        }
        waSubmit.href = buildWhatsAppUrl();
      });
    }

    // Mobile hamburger & nav links
    var burger = document.getElementById('mobile-menu-toggle');
    var navLinks = document.getElementById('nav-links');
    if (burger && navLinks) {
      burger.addEventListener('click', function () {
        var open = navLinks.classList.toggle('is-open');
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    var linkItems = document.querySelectorAll('.nav-link');
    for (var i = 0; i < linkItems.length; i++) {
      linkItems[i].addEventListener('click', function () {
        if (navLinks) navLinks.classList.remove('is-open');
        if (burger) burger.setAttribute('aria-expanded', 'false');
        var openTab = this.getAttribute('data-open-tab');
        if (openTab) {
          state.activeCategory = openTab;
          renderMenuTabs();
          renderMenuGrid();
        }
      });
    }
  }

  function hideLoader() {
    var loader = document.getElementById('loader');
    if (loader) {
      loader.classList.add('is-hidden');
    }
  }

  function bootstrap() {
    var loaderTimer = window.setTimeout(hideLoader, 4000);

    var canvas = document.getElementById('hero-canvas');
    var fallback = document.getElementById('hero-fallback');
    var ok3d = false;
    if (window.Hashh3D && window.Hashh3D.init) {
      ok3d = window.Hashh3D.init(canvas);
    }

    if (!ok3d) {
      if (canvas) canvas.style.display = 'none';
      if (fallback) fallback.hidden = false;
    }

    setupEvents();
    applyLanguage(state.lang);
    initCarouselControls();
    animateStats();

    window.clearTimeout(loaderTimer);
    window.setTimeout(hideLoader, 250);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
