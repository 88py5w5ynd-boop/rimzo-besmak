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
  var occ = S.load().occasions || [];
  var occEl = document.getElementById("occ");
  if (occEl) {
    occEl.innerHTML = occ.map(function (o) {
      var n = S.products().filter(function (p) { return (p.tags || []).indexOf(o.id) >= 0; }).length;
      return '<a href="shop.html?tag=' + encodeURIComponent(o.id) + '"><span style="font-weight:600">' + S.esc(o.name) + '</span><span>' + n + ' منتج</span></a>';
    }).join("");
  }
  var revs = S.load().reviews || [];
  var revEl = document.getElementById("reviews");
  if (revEl) {
    revEl.innerHTML = revs.map(function (r) {
      var st = "";
      for (var i = 0; i < 5; i++) { st += i < r.stars ? "★" : "☆"; }
      return '<div class="review"><div class="stars">' + st + '</div><p>' + S.esc(r.text) + '</p><small>' + S.esc(r.name) + ' — ' + S.esc(r.city) + '</small></div>';
    }).join("");
  }


  /* ---------- هدية في دقيقة ---------- */
  var quizForm = document.getElementById("quizForm");
  if (quizForm) {
    var audSel = document.getElementById("qAud");
    var catSel = document.getElementById("qCat");
    var budSel = document.getElementById("qBud");
    var out = document.getElementById("quizOut");

    audSel.innerHTML = '<option value="">مش مهم</option>' + (S.load().audiences || []).map(function (a) {
      return '<option value="' + S.esc(a.id) + '">' + S.esc(a.name) + '</option>';
    }).join('');
    catSel.innerHTML = '<option value="">أي قسم</option>' + S.categories().map(function (c) {
      return '<option value="' + S.esc(c.id) + '">' + S.esc(c.name) + '</option>';
    }).join('');

    var prices = S.products().map(function (p) { return S.price(p).final; }).sort(function (a, b) { return a - b; });
    var bands = [];
    if (prices.length) {
      if (prices[0] === prices[prices.length - 1]) {
        bands = [{ id: "b1", label: "أي ميزانية" }];
      } else {
        var b1 = Math.round(prices[Math.floor((prices.length - 1) / 3)] / 10) * 10;
        var b2 = Math.round(prices[Math.floor((prices.length - 1) * 2 / 3)] / 10) * 10;
        if (b2 <= b1) b2 = b1 + 10;
        bands = [
          { id: "b1", label: "لحد " + S.money(b1), max: b1 },
          { id: "b2", label: S.money(b1 + 1) + " – " + S.money(b2), min: b1, max: b2 },
          { id: "b3", label: "أكتر من " + S.money(b2), min: b2 }
        ];
      }
    }
    budSel.innerHTML = '<option value="">أي ميزانية</option>' + bands.map(function (b) {
      return '<option value="' + b.id + '">' + S.esc(b.label) + '</option>';
    }).join('');

    function inBand(p, band) {
      if (!band || (band.min == null && band.max == null)) return true;
      var f = S.price(p).final;
      if (band.min != null && f <= band.min) return false;
      if (band.max != null && f > band.max) return false;
      return true;
    }

    function run() {
      var aud = audSel.value, cat = catSel.value;
      var band = bands.filter(function (b) { return b.id === budSel.value; })[0] || null;
      var pool = cat && cat !== "all" ? S.inCategory(cat) : S.products();
      var list = pool.filter(function (p) {
        if (aud && (p.audience || []).indexOf(aud) < 0) return false;
        return inBand(p, band);
      });
      var note = "";
      if (!list.length && aud) {
        list = pool.filter(function (p) { return inBand(p, band); });
        note = "مفيش حاجة مناسبة للمستلم ده في الميزانية دي، فجبنالك أقرب اختيارات.";
      }
      if (!list.length && band) {
        list = pool.filter(function (p) { return !aud || (p.audience || []).indexOf(aud) > -1; });
        note = "الميزانية دي ملهاش اختيار جاهز، فجبنالك أقرب حاجة في نفس القسم.";
      }
      if (!list.length) list = S.products().slice(0, 3);

      list = list.slice().sort(function (a, b) {
        var ab = (a.bundle && a.bundle.length) ? 0 : 1, bb = (b.bundle && b.bundle.length) ? 0 : 1;
        if (ab !== bb) return ab - bb;
        return S.price(a).final - S.price(b).final;
      }).slice(0, 3);

      out.innerHTML = (note ? '<p class="note">' + S.esc(note) + '</p>' : "") +
        '<div class="quiz-list">' + list.map(function (p) {
          var pr = S.price(p);
          var bSum = S.bundleSum(p);
          return '<article class="quiz-card">' +
            '<img src="' + S.esc(p.image) + '" alt="' + S.esc(p.name) + '" loading="lazy">' +
            '<div><b>' + S.esc(p.name) + '</b>' +
              '<small>' + S.esc(S.catName(p.categoryId)) + '</small>' +
              '<span class="price">' + S.money(pr.final) + (bSum > pr.final ? ' <s>' + S.money(bSum) + '</s>' : '') + '</span>' +
            '</div>' +
            '<a class="btn btn-sm btn-primary" href="product.html?id=' + encodeURIComponent(p.id) + '">اطلب</a>' +
          '</article>';
        }).join("") + '</div>';
      out.hidden = false;
    }

    quizForm.addEventListener("submit", function (e) { e.preventDefault(); run(); });
    [audSel, catSel, budSel].forEach(function (el) { el.addEventListener("change", run); });
  }

})();
