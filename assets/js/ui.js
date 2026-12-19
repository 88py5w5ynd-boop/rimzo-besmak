/* الهيدر والفوتر والكروت */
(function () {
  var TRUCK_SVG = "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 7h10v8H3z\"/><path d=\"M13 10h4l3 3v2h-7z\"/><circle cx=\"7\" cy=\"17\" r=\"1.6\"/><circle cx=\"17\" cy=\"17\" r=\"1.6\"/></svg>";
  var S = window.BESMAK;

  function money(n) { return S.money(n); }

  function cardHTML(p) {
    var pr = S.price(p);
    var b = S.bogoFor(p);
    var badge = "";
    if (pr.off) badge = '<span class="badge">-' + pr.off.percent + '%</span>';
    else if (b) badge = '<span class="badge gift">' + S.esc(b.title) + "</span>";
    var old = pr.off ? "<s>" + money(pr.base) + "</s>" : "";
    return '<a class="card" href="product.html?id=' + encodeURIComponent(p.id) + '">' +
      '<div class="card-media">' + badge +
      '<img src="' + S.esc(p.image) + '" alt="' + S.esc(p.name) + '" loading="lazy" width="600" height="750">' +
      "</div>" +
      '<div class="card-body">' +
      '<span class="card-cat">' + S.esc(S.catName(p.categoryId)) + "</span>" +
      "<h3>" + S.esc(p.name) + "</h3>" +
      '<div class="price"><b>' + money(pr.final) + "</b>" + old + "</div>" +
      '<span class="card-cta">اكتب الاسم واطلبه</span>' +
      '<span class="card-deliv">' + TRUCK_SVG + ' توصيل المنصورة خلال يوم أو يومين</span>' +
      "</div></a>";
  }

  function renderGrid(el, list) {
    if (!el) return;
    if (!list.length) {
      el.innerHTML = '<div class="empty" style="grid-column:1/-1">مفيش منتجات هنا لسه — جرّب قسم تاني.</div>';
      return;
    }
    el.innerHTML = list.map(cardHTML).join("");
  }

  function toast(msg) {
    var t = document.querySelector(".toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    requestAnimationFrame(function () { t.classList.add("show"); });
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }
  S.toast = toast;

  function bindSettings() {
    var s = S.load().settings;
    document.querySelectorAll("[data-shop-name]").forEach(function (el) { el.textContent = s.shopName; });
    document.querySelectorAll("[data-phone]").forEach(function (el) { el.textContent = s.phone; });
    document.querySelectorAll("[data-address]").forEach(function (el) { el.textContent = s.address; });
    document.querySelectorAll("[data-tagline]").forEach(function (el) { el.textContent = s.tagline; });
    document.querySelectorAll("[data-delivery]").forEach(function (el) { el.textContent = s.delivery; });
    document.querySelectorAll("[data-hours]").forEach(function (el) {
      el.innerHTML = String(s.hours || "").split("\n").map(function (line) {
        var parts = line.split(":");
        if (parts.length < 2) return "<div><span>" + S.esc(line) + "</span></div>";
        var right = parts.slice(1).join(":").trim();
        return "<div><span>" + S.esc(parts[0].trim()) + "</span><b>" + S.esc(right) + "</b></div>";
      }).join("");
    });
    document.querySelectorAll("[data-wa]").forEach(function (el) {
      el.setAttribute("href", S.waLink(el.getAttribute("data-wa") || ""));
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    });
    document.querySelectorAll("[data-tel]").forEach(function (el) {
      if (!s.phone) { el.remove(); return; }
      el.setAttribute("href", "tel:+" + String(s.phone).replace(/[^\d]/g, "").replace(/^0/, "20"));
    });
    document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  function bindNav() {
    var here = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav a, .drawer a").forEach(function (a) {
      var href = (a.getAttribute("href") || "").split("/").pop();
      if (href === here || (here === "" && href === "index.html")) a.setAttribute("aria-current", "page");
    });
    var burger = document.querySelector(".burger");
    var drawer = document.querySelector(".drawer");
    if (burger && drawer) {
      burger.addEventListener("click", function () {
        var open = drawer.classList.toggle("open");
        burger.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    bindSettings();
    bindNav();
    renderShipTable();
  });


  function renderShipTable() {
    var box = document.querySelector('[data-ship-table]');
    if (!box) return;
    var z = S.zones();
    if (!z.length) return;
    box.innerHTML = '<table><thead><tr><th>المحافظة</th><th>الرسوم</th><th>المدة</th></tr></thead><tbody>' +
      z.map(function (x) {
        return '<tr><td><b>' + S.esc(x.name) + '</b>' + (x.note ? '<small>' + S.esc(x.note) + '</small>' : '') + '</td>' +
          '<td>' + S.money(x.price) + '</td><td>' + S.esc(x.eta) + '</td></tr>';
      }).join('') + '</tbody></table>';
  }

  window.UI = { cardHTML: cardHTML, renderGrid: renderGrid, toast: toast, renderShipTable: renderShipTable };
})();

/* تنقل سفلي على الموبايل */
(function () {
  function cartOpen() {
    if (window.lamsaCart && window.lamsaCart.open) return window.lamsaCart.open();
    if (window.BesmakCart && window.BesmakCart.open) return window.BesmakCart.open();
    var b = document.querySelector('#cartBtn, [data-cart-open], .cartBtn, .cart-open');
    if (b) b.click();
  }
  function mount() {
    if (document.querySelector('.bottom-nav')) return;
    var page = (location.pathname.split('/').pop() || 'index.html');
    var nav = document.createElement('nav');
    nav.className = 'bottom-nav';
    nav.setAttribute('aria-label', 'تنقل سريع');
    nav.innerHTML =
      '<a href="index.html" class="' + (page === 'index.html' || page === '' ? 'on' : '') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-6 8 6"/><path d="M6 10v9h12v-9"/></svg><span>الرئيسية</span></a>' +
      '<a href="shop.html" class="' + (/^(shop|product)\.html$/.test(page) ? 'on' : '') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h16l-1.4 11.2a2 2 0 0 1-2 1.8H7.4a2 2 0 0 1-2-1.8L4 8Z"/><path d="M9 8V6.4a3 3 0 0 1 6 0V8"/></svg><span>المتجر</span></a>' +
      '<a href="#" data-bn-cart><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.5L20 7H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg><span>السلة</span><i class="bn-count" hidden>0</i></a>' +
      '<a href="contact.html" class="' + (page === 'contact.html' ? 'on' : '') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg><span>تواصل</span></a>';
    document.body.appendChild(nav);
    nav.addEventListener('click', function (e) {
      var a = e.target.closest('[data-bn-cart]');
      if (a) { e.preventDefault(); cartOpen(); }
    });
    var src = document.querySelector('#cartCount, [data-cart-count], .cart-count, #cartBadge');
    var dst = nav.querySelector('.bn-count');
    if (src && dst) {
      function sync() {
        var n = parseInt((src.textContent || '').trim(), 10);
        if (!isNaN(n) && n > 0) { dst.hidden = false; dst.textContent = n; }
        else { dst.hidden = true; }
      }
      sync();
      new MutationObserver(sync).observe(src, { childList: true, characterData: true, subtree: true });
      document.addEventListener('cart:change', function () { setTimeout(sync, 30); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
