/* باسمك — سلة الطلب: زر في الهيدر، درج السلة، بيانات المستلم، وشحن المحافظات */
(function () {
  var S = window.BESMAK;
  if (!S || !S.cart) return;

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.4 8h13.2l-1.3 11.1a2 2 0 0 1-2 1.8H8.7a2 2 0 0 1-2-1.8L5.4 8Z"/><path d="M9.2 8V6.4a2.8 2.8 0 0 1 5.6 0V8"/></svg>';

  var head = document.querySelector('.topbar-in');
  var burger = head && head.querySelector('.burger');
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'cart-btn';
  btn.setAttribute('data-cart-open', '');
  btn.setAttribute('aria-label', 'سلة الطلب');
  btn.innerHTML = ICON + '<span class="cart-n" data-cart-n>0</span>';
  if (head) {
    if (burger) head.insertBefore(btn, burger); else head.appendChild(btn);
  }

  var overlay = document.createElement('div');
  overlay.className = 'cart-overlay';
  overlay.setAttribute('data-cart-close', '');
  var drawer = document.createElement('aside');
  drawer.className = 'cart-drawer';
  drawer.setAttribute('aria-hidden', 'true');
  drawer.setAttribute('aria-label', 'سلة الطلب');
  drawer.innerHTML =
    '<div class="cart-head"><b>سلة الطلب</b>' +
      '<button type="button" class="cart-x" data-cart-close aria-label="قفل السلة">✕</button></div>' +
    '<div class="cart-body" data-cart-body></div>' +
    '<div class="cart-foot" data-cart-foot></div>';
  document.body.appendChild(overlay);
  document.body.appendChild(drawer);

  var body = drawer.querySelector('[data-cart-body]');
  var foot = drawer.querySelector('[data-cart-foot]');

  function money(n) { return S.money(n); }
  function esc(s) { return S.esc(s); }

  function count() {
    var n = S.cart.count();
    document.querySelectorAll('[data-cart-n]').forEach(function (el) {
      el.textContent = n;
      el.classList.toggle('on', n > 0);
    });
  }

  function open() {
    render();
    drawer.classList.add('on');
    overlay.classList.add('on');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('cart-locked');
  }
  function close() {
    drawer.classList.remove('on');
    overlay.classList.remove('on');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('cart-locked');
  }

  function render() {
    count();
    var t = S.cart.totals();
    var g = S.gift.get();
    if (!t.lines.length) {
      body.innerHTML = '<div class="cart-empty">السلة فاضية لسه.<br>اختار هدية من <a href="shop.html">المتجر</a> وابدأ الطلب.</div>';
      foot.innerHTML = '';
      return;
    }
    body.innerHTML = t.lines.map(function (l) {
      var key = esc(l.p.id) + '|' + esc(l.engrave);
      return '<div class="cart-line">' +
        '<img src="' + esc(l.p.image) + '" alt="' + esc(l.p.name) + '" loading="lazy">' +
        '<div class="cart-line-in">' +
          '<b>' + esc(l.p.name) + '</b>' +
          (l.engrave ? '<small>الاسم: ' + esc(l.engrave) + '</small>' : '') +
          '<small>' + money(l.unit) + ' × ' + l.qty + (l.free ? ' (+' + l.free + ' هدية)' : '') + '</small>' +
          '<div class="cart-qty">' +
            '<button type="button" data-cart-dec="' + key + '" aria-label="تقليل">−</button>' +
            '<span>' + l.qty + '</span>' +
            '<button type="button" data-cart-inc="' + key + '" aria-label="زيادة">+</button>' +
          '</div>' +
        '</div>' +
        '<div class="cart-line-end"><span class="price">' + money(l.total) + '</span>' +
          '<button type="button" class="cart-del" data-cart-del="' + key + '">امسح</button></div>' +
      '</div>';
    }).join('');

    var zoneOpts = '<option value="">اختار المحافظة</option>' + S.zones().map(function (z) {
      return '<option value="' + esc(z.id) + '"' + (g.zone === z.id ? ' selected' : '') + '>' + esc(z.name) + ' — ' + money(z.price) + '</option>';
    }).join('');

    foot.innerHTML =
      '<div class="cart-zone"><label>محافظة التوصيل<select id="cZone">' + zoneOpts + '</select></label>' +
        '<span class="cart-note">' + (t.zone
          ? 'التوصيل لـ' + esc(t.zone.name) + ' (' + esc(t.zone.eta) + ') بيتحسب في الإجمالي.'
          : 'اختار المحافظة عشان رسوم التوصيل تتحسب في الإجمالي وفي رسالة الواتساب.') + '</span></div>' +
      '<details class="cart-gift"' + (g.recipient || g.sender || g.note ? ' open' : '') + '>' +
        '<summary>بيانات الهدية: المرسل والمستلم <span>(اختياري)</span></summary>' +
        '<div class="cart-gift-grid">' +
          '<label>اسمك (المرسل)<input class="c-gift" data-g="sender" type="text" maxlength="40" value="' + esc(g.sender) + '" placeholder="اسمك"></label>' +
          '<label>اسم المستلم<input class="c-gift" data-g="recipient" type="text" maxlength="40" value="' + esc(g.recipient) + '" placeholder="اسم اللي هتوصله"></label>' +
          '<label>تليفون المستلم <span>(اختياري)</span><input class="c-gift" data-g="recipientPhone" type="tel" inputmode="tel" maxlength="20" value="' + esc(g.recipientPhone) + '" placeholder="01xxxxxxxxx"></label>' +
          '<label>تاريخ التسليم<input class="c-gift" data-g="date" type="date" value="' + esc(g.date) + '"></label>' +
          '<label class="c-full">رسالة كارت الإهداء<textarea class="c-gift" data-g="note" maxlength="160" placeholder="الرسالة اللي تتكتب على الكارت">' + esc(g.note) + '</textarea></label>' +
        '</div>' +
      '</details>' +
      '<div class="cart-sum"><span>الإجمالي قبل التوصيل</span><span>' + money(t.subtotal) + '</span></div>' +
      '<div class="cart-sum"><span>التوصيل' + (t.zone ? ' · ' + esc(t.zone.name) : '') + '</span><span>' + (t.zone ? money(t.shipping) : 'بيتحسب بعد اختيار المحافظة') + '</span></div>' +
      '<div class="cart-sum cart-sum-total"><span>الإجمالي</span><span>' + money(t.total) + '</span></div>' +
      '<a class="btn btn-wa btn-block" href="' + S.waLink(S.cart.message()) + '" target="_blank" rel="noopener">ابعت الطلب على واتساب</a>' +
      '<button type="button" class="btn btn-ghost btn-sm btn-block" data-cart-clear>تفضي السلة</button>' +
      '<p class="cart-note">الطلب بيتبعت رسالة واتساب فيها المنتجات والتوصيل والإجمالي، وبنأكد معاك الاسم والتغليف قبل الحفر.</p>';
  }

  function keyParts(k) { var a = String(k).split('|'); return { id: a[0], engrave: a.slice(1).join('|') }; }

  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-cart-open],[data-cart-close],[data-cart-inc],[data-cart-dec],[data-cart-del],[data-cart-clear]');
    if (!t) return;
    if (t.hasAttribute('data-cart-open')) { e.preventDefault(); open(); return; }
    if (t.hasAttribute('data-cart-close')) { e.preventDefault(); close(); return; }
    if (t.hasAttribute('data-cart-inc')) {
      var k1 = keyParts(t.getAttribute('data-cart-inc'));
      var cur = S.cart.read().filter(function (l) { return l.id === k1.id && (l.engrave || '') === k1.engrave; })[0];
      S.cart.setQty(k1.id, (cur ? cur.qty : 0) + 1, k1.engrave); render(); return;
    }
    if (t.hasAttribute('data-cart-dec')) {
      var k2 = keyParts(t.getAttribute('data-cart-dec'));
      var cur2 = S.cart.read().filter(function (l) { return l.id === k2.id && (l.engrave || '') === k2.engrave; })[0];
      S.cart.setQty(k2.id, (cur2 ? cur2.qty : 0) - 1, k2.engrave); render(); return;
    }
    if (t.hasAttribute('data-cart-del')) {
      var k3 = keyParts(t.getAttribute('data-cart-del'));
      S.cart.remove(k3.id, k3.engrave); render(); return;
    }
    if (t.hasAttribute('data-cart-clear')) { S.cart.clear(); render(); return; }
  });

  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el) return;
    if (el.id === 'cZone') { S.gift.set({ zone: el.value }); render(); return; }
    if (el.hasAttribute && el.hasAttribute('data-g')) {
      var patch = {}; patch[el.getAttribute('data-g')] = el.value;
      S.gift.set(patch);
      var a = drawer.querySelector('.cart-foot a.btn-wa');
      if (a) a.href = S.waLink(S.cart.message());
    }
  });

  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  document.addEventListener('cart:change', function () { count(); if (drawer.classList.contains('on')) render(); });

  count();
  window.BesmakCart = { open: open, close: close, render: render };
})();
