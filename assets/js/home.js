(function () {
  var S = window.BESMAK;

  var cats = S.categories();
  document.getElementById("cats").innerHTML = cats.map(function (c) {
    var n = S.inCategory(c.id).length;
    return '<a class="cat" href="shop.html?cat=' + encodeURIComponent(c.id) + '">' +
      "<b>" + S.esc(c.name) + "</b><span>" + n + " منتج</span><i class=\"arrow\">←</i></a>";
  }).join("");

  var feat = S.products().filter(function (p) { return p.featured; }).slice(0, 4);
  if (!feat.length) feat = S.products().slice(0, 4);
  UI.renderGrid(document.getElementById("featured"), feat);

  var offs = S.activeOffers();
  document.getElementById("offers").innerHTML = offs.length ? offs.map(function (o) {
    var what = o.type === "bogo"
      ? (o.target === "all" ? "كل المنتجات" : S.catName(o.target))
      : (o.type === "product" ? ((S.product(o.target) || {}).name || "منتج") : S.catName(o.target));
    var body = o.type === "bogo"
      ? "القطعة التالتة ببلاش — على " + S.esc(what)
      : "خصم " + o.percent + "% على " + S.esc(what);
    return '<div class="offer"><span class="dot">%</span><div><b>' + S.esc(o.title) + "</b><span>" + body + "</span></div></div>";
  }).join("") : '<div class="empty">مفيش عروض شغالة دلوقتي.</div>';

  var stage = document.getElementById("stage");
  var input = document.getElementById("engrave-input");
  var fb = document.getElementById("fb-name");
  var timer = null;

  function applyName(v) {
    if (window.BESMAK3D) window.BESMAK3D.setName(v);
    if (fb) fb.textContent = (v || "").trim() || "اسمك";
  }

  input.addEventListener("input", function () {
    clearTimeout(timer);
    var v = input.value;
    timer = setTimeout(function () { applyName(v); }, 90);
  });

  document.getElementById("engrave-form").addEventListener("submit", function (e) {
    e.preventDefault();
    applyName(input.value);
    if (stage) stage.scrollIntoView({ behavior: "smooth", block: "center" });
    input.blur();
  });

  document.querySelectorAll(".seg button").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll(".seg button").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
      b.setAttribute("aria-pressed", "true");
      if (window.BESMAK3D) window.BESMAK3D.setMode(b.getAttribute("data-mode"));
    });
  });

  setTimeout(function () {
    if (!window.__besmak3d && stage) stage.classList.add("no-webgl");
  }, 5000);
})();
