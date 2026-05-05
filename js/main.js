(function () {
  'use strict';

  // ─── Toast ────────────────────────────────────────────────────────────────
  var toastEl = document.getElementById('toast');
  var toastTimer;

  function showToast(msg, type) {
    if (!toastEl) return;
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.className = 'toast toast--' + (type || 'neutral');
    // force reflow so re-showing the same type also re-animates
    void toastEl.offsetWidth;
    toastEl.classList.add('is-visible');
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2200);
  }

  // ─── Offcanvas menu ───────────────────────────────────────────────────────
  var menuOpenBtn  = document.getElementById('menuOpen');
  var menuCloseBtn = document.getElementById('menuClose');
  var menuOverlay  = document.getElementById('menuOverlay');
  var menu         = document.getElementById('offcanvasMenu');

  function openMenu() {
    if (!menu) return;
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    menu.removeAttribute('inert');
    if (menuOverlay) {
      menuOverlay.classList.add('is-open');
      menuOverlay.setAttribute('aria-hidden', 'false');
    }
    document.body.classList.add('menu-open');
    if (menuOpenBtn) menuOpenBtn.setAttribute('aria-expanded', 'true');
    if (menuCloseBtn) menuCloseBtn.focus();
  }

  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    menu.setAttribute('inert', '');
    if (menuOverlay) {
      menuOverlay.classList.remove('is-open');
      menuOverlay.setAttribute('aria-hidden', 'true');
    }
    document.body.classList.remove('menu-open');
    if (menuOpenBtn) {
      menuOpenBtn.setAttribute('aria-expanded', 'false');
      menuOpenBtn.focus();
    }
  }

  if (menuOpenBtn)  menuOpenBtn.addEventListener('click', openMenu);
  if (menuCloseBtn) menuCloseBtn.addEventListener('click', closeMenu);
  if (menuOverlay)  menuOverlay.addEventListener('click', closeMenu);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu && menu.classList.contains('is-open')) {
      closeMenu();
    }
  });

  // ─── Filter chips (mobile) ────────────────────────────────────────────────
  var filterChips = document.querySelectorAll('.filter-chip');
  filterChips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      filterChips.forEach(function (c) { c.classList.remove('is-active'); });
      chip.classList.add('is-active');
    });
  });

  // ─── Sidebar filters (desktop) ────────────────────────────────────────────
  var sidebarFilters = document.querySelectorAll('.sidebar-filter');
  sidebarFilters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      sidebarFilters.forEach(function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');
    });
  });

  // ─── Date tabs ────────────────────────────────────────────────────────────
  var tabs = document.querySelectorAll('.tickets-tab');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
    });
  });

  // ─── Ticket quantity & pricing ────────────────────────────────────────────
  var PRICES       = { adult: 25, senior: 18, student: 12, child: 0 };
  var BOOKING_RATE = 0.05;
  var quantities   = { adult: 0, senior: 0, student: 0, child: 0 };

  function updateSummary() {
    var subtotal = 0;
    Object.keys(quantities).forEach(function (k) {
      subtotal += quantities[k] * PRICES[k];
    });

    var fee   = subtotal > 0 ? Math.round(subtotal * BOOKING_RATE * 100) / 100 : 0;
    var total = subtotal + fee;

    var setEl = function (id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = '$' + val.toFixed(2);
    };

    setEl('subtotal', subtotal);
    setEl('booking-fee', fee);
    setEl('total', total);

    var btn = document.getElementById('checkoutBtn');
    if (btn) {
      btn.disabled = subtotal === 0;
      btn.setAttribute('aria-disabled', subtotal === 0 ? 'true' : 'false');
    }
  }

  function updateDecreaseBtn(target) {
    var btn = document.querySelector('[data-action="decrease"][data-target="' + target + '"]');
    if (btn) btn.disabled = quantities[target] <= 0;
  }

  function flashQty(target) {
    var el = document.getElementById('qty-' + target);
    if (!el) return;
    el.classList.remove('is-changed');
    // force reflow to restart animation
    void el.offsetWidth;
    el.classList.add('is-changed');
    setTimeout(function () { el.classList.remove('is-changed'); }, 500);
  }

  var qtyBtns = document.querySelectorAll('.qty-btn');
  qtyBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var action = btn.dataset.action;
      var target = btn.dataset.target;
      if (!target || !(target in quantities)) return;

      var prev = quantities[target];

      if (action === 'increase') {
        quantities[target] = Math.min(quantities[target] + 1, 20);
        if (quantities[target] !== prev) {
          showToast(capitalize(target) + ' ticket added', 'success');
        }
      } else if (action === 'decrease') {
        quantities[target] = Math.max(quantities[target] - 1, 0);
        if (quantities[target] !== prev) {
          showToast(capitalize(target) + ' ticket removed', 'remove');
        }
      }

      var el = document.getElementById('qty-' + target);
      if (el) el.textContent = quantities[target];
      flashQty(target);
      updateDecreaseBtn(target);
      updateSummary();
    });
  });

  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  // Init decrease buttons
  Object.keys(quantities).forEach(updateDecreaseBtn);
  updateSummary();

  // ─── Image error fallback ─────────────────────────────────────────────────
  document.querySelectorAll('.collection-card__image').forEach(function (img) {
    img.addEventListener('error', function () {
      var wrap = img.closest('.collection-card__image-wrap');
      if (wrap) wrap.classList.add('img-error');
      img.style.opacity = '0';
    });
  });

})();
