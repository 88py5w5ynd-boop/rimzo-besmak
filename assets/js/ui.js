/* الهيدر والفوتر والكروت */
(function () {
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
