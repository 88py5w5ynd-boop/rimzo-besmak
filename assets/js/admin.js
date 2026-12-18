(function () {
  var S = window.BESMAK;
  var state = S.load();
  var editingId = null;
  var pendingImage = null;

  function $(id) { return document.getElementById(id); }
  function save() { S.save(state); }
  function toast(m) { S.toast(m); }

  /* ===== الدخول ===== */
  var unlocked = sessionStorage.getItem("besmak_admin") === "1";
  function showApp() { $("gate").style.display = "none"; $("app").style.display = "block"; renderAll(); }
  if (unlocked) showApp();

  $("gate-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var v = $("gate-pass").value;
    if (v === state.settings.adminPassword) {
      sessionStorage.setItem("besmak_admin", "1");
      $("gate-err").style.display = "none";
      showApp();
    } else {
      $("gate-err").style.display = "block";
    }
  });

  /* ===== التبويبات ===== */
  document.querySelectorAll(".tabs button").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll(".tabs button").forEach(function (x) { x.setAttribute("aria-selected", "false"); });
      b.setAttribute("aria-selected", "true");
      document.querySelectorAll(".pane").forEach(function (p) { p.classList.remove("on"); });
      $("pane-" + b.getAttribute("data-tab")).classList.add("on");
    });
  });

  /* ===== المنتجات ===== */
  function nextOrder(catId) {
    var list = state.products.filter(function (p) { return p.categoryId === catId; });
    return list.reduce(function (m, p) { return Math.max(m, p.order || 0); }, 0) + 1;
  }

  function renderProducts() {
    var cats = S.categories();
    $("prod-count").textContent = state.products.length + " منتج في " + cats.length + " أقسام";
    var host = $("prod-list");
    if (!state.products.length) {
      host.innerHTML = '<div class="empty">مفيش منتجات لسه. اضغط «+ منتج جديد».</div>';
      return;
    }
    host.innerHTML = cats.map(function (c) {
      var items = state.products.filter(function (p) { return p.categoryId === c.id; })
        .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
      if (!items.length) return "";
      var rows = items.map(function (p, i) {
        var pr = S.price(p);
        return '<div class="row">' +
          '<div class="th"><img src="' + S.esc(p.image) + '" alt=""></div>' +
          '<div><div class="nm">' + S.esc(p.name) + "</div>" +
            '<div class="mt">' + S.money(pr.final) + (pr.off ? " · خصم " + pr.off.percent + "%" : "") +
            " · ترتيب " + (p.order || 0) +
            (p.featured ? ' · <span class="pill">مختار</span>' : "") +
            (p.active === false ? ' · <span class="pill off">مخفي</span>' : "") +
            "</div></div>" +
          '<div class="acts">' +
            '<button class="ico" data-act="up" data-id="' + p.id + '"' + (i === 0 ? " disabled" : "") + ' title="لأعلى">↑</button>' +
            '<button class="ico" data-act="down" data-id="' + p.id + '"' + (i === items.length - 1 ? " disabled" : "") + ' title="لأسفل">↓</button>' +
            '<button class="ico" data-act="edit" data-id="' + p.id + '" title="تعديل">✎</button>' +
            '<button class="ico del" data-act="del" data-id="' + p.id + '" title="مسح">✕</button>' +
          "</div></div>";
      }).join("");
      return '<div class="cat-block"><h3><span>' + S.esc(c.name) + "</span><span>" + items.length + "</span></h3>" + rows + "</div>";
    }).join("") || '<div class="empty">كل المنتجات في أقسام مش موجودة — راجع تبويب الأقسام.</div>';
  }

  $("prod-list").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-act]");
    if (!b) return;
    var id = b.getAttribute("data-id");
    var p = state.products.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var act = b.getAttribute("data-act");
    var sibs = state.products.filter(function (x) { return x.categoryId === p.categoryId; })
      .sort(function (a, b2) { return (a.order || 0) - (b2.order || 0); });
    var idx = sibs.indexOf(p);

    if (act === "up" && idx > 0) {
      var prev = sibs[idx - 1];
      var t = p.order; p.order = prev.order; prev.order = t;
      if (p.order === prev.order) { p.order = idx; prev.order = idx + 1; }
      save(); renderProducts();
    }
    if (act === "down" && idx < sibs.length - 1) {
      var nxt = sibs[idx + 1];
      var t2 = p.order; p.order = nxt.order; nxt.order = t2;
      if (p.order === nxt.order) { p.order = idx + 2; nxt.order = idx + 1; }
      save(); renderProducts();
    }
    if (act === "edit") openModal(p);
    if (act === "del") {
      if (confirm("تمسح «" + p.name + "»؟")) {
        state.products = state.products.filter(function (x) { return x.id !== id; });
        save(); renderProducts(); renderSummary();
        toast("المنتج اتمسح");
      }
    }
  });

  /* ===== نافذة المنتج ===== */
  function fillCatSelect(sel, selected) {
    sel.innerHTML = S.categories().map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === selected ? " selected" : "") + ">" + S.esc(c.name) + "</option>";
    }).join("");
  }

  function openModal(p) {
    editingId = p ? p.id : null;
    pendingImage = null;
    $("modal-title").textContent = p ? "تعديل منتج" : "منتج جديد";
    $("p-name").value = p ? p.name : "";
    $("p-desc").value = p ? (p.desc || "") : "";
    $("p-price").value = p ? p.price : "";
    fillCatSelect($("p-cat"), p ? p.categoryId : (S.categories()[0] || {}).id);
    $("p-order").value = p ? (p.order || 1) : nextOrder(p ? p.categoryId : (S.categories()[0] || {}).id);
    $("p-feat").value = p && p.featured ? "yes" : "no";
    $("p-active").value = p && p.active === false ? "no" : "yes";
    $("p-img").value = "";
    $("p-preview").src = p ? p.image : "assets/products/mug-ceramic.webp";
    $("p-img-hint").textContent = p ? "سيبها فاضية لو مش عايز تغيّر الصورة." : "بتتصغّر تلقائي وتتحفظ مع البيانات.";
    $("modal").classList.add("on");
    $("p-name").focus();
  }

  function closeModal() { $("modal").classList.remove("on"); editingId = null; pendingImage = null; }
  $("modal-cancel").addEventListener("click", closeModal);
  $("modal").addEventListener("click", function (e) { if (e.target === $("modal")) closeModal(); });

  $("add-prod").addEventListener("click", function () { openModal(null); });

  $("p-img").addEventListener("change", function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    shrink(f, 1000, 0.82).then(function (dataUrl) {
      pendingImage = dataUrl;
      $("p-preview").src = dataUrl;
      $("p-img-hint").textContent = "الصورة اتصغّرت وجاهزة للحفظ (" + Math.round(dataUrl.length / 1024) + " ك.ب).";
    }).catch(function () { toast("مش قادر أقرا الصورة دي"); });
  });

  function shrink(file, maxSide, quality) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      var url = URL.createObjectURL(file);
      img.onload = function () {
        var w = img.naturalWidth, h = img.naturalHeight;
        var scale = Math.min(1, maxSide / Math.max(w, h));
        var cw = Math.round(w * scale), ch = Math.round(h * scale);
        var cv = document.createElement("canvas");
        cv.width = cw; cv.height = ch;
        var ctx = cv.getContext("2d");
        ctx.fillStyle = "#FBF6EE";
        ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(img, 0, 0, cw, ch);
        URL.revokeObjectURL(url);
        resolve(cv.toDataURL("image/jpeg", quality));
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("bad image")); };
      img.src = url;
    });
  }

  $("prod-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var catId = $("p-cat").value;
    var data = {
      name: $("p-name").value.trim(),
      desc: $("p-desc").value.trim(),
      price: Number($("p-price").value) || 0,
      categoryId: catId,
      order: Number($("p-order").value) || nextOrder(catId),
      featured: $("p-feat").value === "yes",
      active: $("p-active").value !== "no"
    };
    if (!data.name) return;
    if (editingId) {
      var p = state.products.filter(function (x) { return x.id === editingId; })[0];
      Object.assign(p, data);
      if (pendingImage) p.image = pendingImage;
    } else {
      state.products.push(Object.assign({
        id: "p-" + Date.now().toString(36),
        image: pendingImage || "assets/products/mug-ceramic.webp"
      }, data));
    }
    save(); closeModal(); renderProducts(); renderSummary();
    toast("اتحفظ");
  });

  /* ===== الأقسام ===== */
  function renderCats() {
    var cats = S.categories();
    $("cat-list").innerHTML = cats.map(function (c, i) {
      var n = state.products.filter(function (p) { return p.categoryId === c.id; }).length;
      return '<div class="row" style="grid-template-columns:1fr auto">' +
        "<div><div class=\"nm\">" + S.esc(c.name) + "</div>" +
        '<div class="mt">' + n + " منتج · ترتيب " + (c.order || 0) + "</div></div>" +
        '<div class="acts">' +
          '<button class="ico" data-cat-act="up" data-id="' + c.id + '"' + (i === 0 ? " disabled" : "") + ">↑</button>" +
          '<button class="ico" data-cat-act="down" data-id="' + c.id + '"' + (i === cats.length - 1 ? " disabled" : "") + ">↓</button>" +
          '<button class="ico" data-cat-act="ren" data-id="' + c.id + '">✎</button>' +
          '<button class="ico del" data-cat-act="del" data-id="' + c.id + '">✕</button>' +
        "</div></div>";
    }).join("") || '<div class="empty">مفيش أقسام.</div>';
  }

  $("cat-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("cat-name").value.trim();
    if (!name) return;
    var id = "c-" + Date.now().toString(36);
    var max = state.categories.reduce(function (m, c) { return Math.max(m, c.order || 0); }, 0);
    state.categories.push({ id: id, name: name, order: max + 1 });
    save(); $("cat-name").value = "";
    renderCats(); renderProducts(); renderOfferTargets();
    toast("القسم اتضاف");
  });

  $("cat-list").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-cat-act]");
    if (!b) return;
    var id = b.getAttribute("data-id");
    var cats = S.categories();
    var c = cats.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    var idx = cats.indexOf(c);
    var act = b.getAttribute("data-cat-act");

    if (act === "up" && idx > 0) {
      var prev = cats[idx - 1];
      var t = c.order; c.order = prev.order; prev.order = t;
      if (c.order === prev.order) { c.order = idx; prev.order = idx + 1; }
      save(); renderCats(); renderProducts();
    }
    if (act === "down" && idx < cats.length - 1) {
      var nxt = cats[idx + 1];
      var t2 = c.order; c.order = nxt.order; nxt.order = t2;
      if (c.order === nxt.order) { c.order = idx + 2; nxt.order = idx + 1; }
      save(); renderCats(); renderProducts();
    }
    if (act === "ren") {
      var nn = prompt("اسم القسم الجديد:", c.name);
      if (nn && nn.trim()) { c.name = nn.trim(); save(); renderCats(); renderProducts(); renderOffers(); }
    }
    if (act === "del") {
      var used = state.products.filter(function (p) { return p.categoryId === id; }).length;
      if (used) { alert("القسم فيه " + used + " منتج. انقلهم لقسم تاني الأول."); return; }
      if (confirm("تمسح قسم «" + c.name + "»؟")) {
        state.categories = state.categories.filter(function (x) { return x.id !== id; });
        save(); renderCats(); renderOfferTargets();
      }
    }
  });

  /* ===== العروض ===== */
  function renderOfferTargets() {
    var type = $("o-type").value;
    var sel = $("o-target");
    var opts = [];
    if (type === "product") {
      opts = state.products.map(function (p) { return [p.id, p.name + " — " + S.catName(p.categoryId)]; });
    } else if (type === "category") {
      opts = S.categories().map(function (c) { return [c.id, c.name]; });
    } else {
      opts = [["all", "كل المنتجات"]].concat(S.categories().map(function (c) { return [c.id, "قسم: " + c.name]; }));
    }
    sel.innerHTML = opts.map(function (o) {
      return '<option value="' + o[0] + '">' + S.esc(o[1]) + "</option>";
    }).join("");
    $("o-percent-wrap").style.display = type === "bogo" ? "none" : "grid";
  }

  $("o-type").addEventListener("change", renderOfferTargets);

  $("offer-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var type = $("o-type").value;
    var target = $("o-target").value;
    var percent = type === "bogo" ? 0 : Number($("o-percent").value) || 0;
    var title = $("o-title").value.trim();
    if (!title) {
      title = type === "bogo"
        ? "اشتري 2 والتالت هدية"
        : "خصم " + percent + "% على " + (type === "product" ? ((state.products.filter(function (p) { return p.id === target; })[0] || {}).name || "منتج") : S.catName(target));
    }
    state.offers.push({ id: "o-" + Date.now().toString(36), type: type, target: target, percent: percent, title: title, active: true });
    save(); $("o-title").value = "";
    renderOffers(); renderSummary();
    toast("العرض اتضاف");
  });

  function renderOffers() {
    $("offer-list").innerHTML = state.offers.map(function (o) {
      var what = o.type === "bogo"
        ? (o.target === "all" ? "كل المنتجات" : "قسم: " + S.catName(o.target))
        : (o.type === "product" ? ((state.products.filter(function (p) { return p.id === o.target; })[0] || {}).name || "منتج متمسوح") : "قسم: " + S.catName(o.target));
      var kind = o.type === "bogo" ? "هدية" : "خصم " + o.percent + "%";
      return '<div class="row" style="grid-template-columns:1fr auto">' +
        "<div><div class=\"nm\">" + S.esc(o.title) + "</div>" +
        '<div class="mt">' + kind + " · " + S.esc(what) +
        (o.active === false ? ' · <span class="pill off">موقوف</span>' : ' · <span class="pill">شغال</span>') + "</div></div>" +
        '<div class="acts">' +
          '<button class="ico" data-off-act="tog" data-id="' + o.id + '">' + (o.active === false ? "▶" : "⏸") + "</button>" +
          '<button class="ico del" data-off-act="del" data-id="' + o.id + '">✕</button>' +
        "</div></div>";
    }).join("") || '<div class="empty">مفيش عروض.</div>';
  }

  $("offer-list").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-off-act]");
    if (!b) return;
    var id = b.getAttribute("data-id");
    var o = state.offers.filter(function (x) { return x.id === id; })[0];
    if (!o) return;
    if (b.getAttribute("data-off-act") === "tog") { o.active = o.active === false; save(); renderOffers(); }
    if (b.getAttribute("data-off-act") === "del") {
      state.offers = state.offers.filter(function (x) { return x.id !== id; });
      save(); renderOffers(); renderSummary();
    }
  });

  /* ===== الإعدادات ===== */
  function fillSettings() {
    var s = state.settings;
    $("s-name").value = s.shopName || "";
    $("s-tagline").value = s.tagline || "";
    $("s-phone").value = s.phone || "";
    $("s-wa").value = s.whatsapp || "";
    $("s-addr").value = s.address || "";
    $("s-hours").value = s.hours || "";
    $("s-deliv").value = s.delivery || "";
    $("s-curr").value = s.currency || "ج.م";
    $("s-pass").value = s.adminPassword || "";
  }

  $("set-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var wa = $("s-wa").value.replace(/[^\d]/g, "");
    if (wa && wa.length < 10) { toast("رقم الواتساب لازم يكون بالكود الدولي"); return; }
    state.settings.shopName = $("s-name").value.trim() || "باسمك";
    state.settings.tagline = $("s-tagline").value.trim();
    state.settings.phone = $("s-phone").value.trim();
    state.settings.whatsapp = wa;
    state.settings.address = $("s-addr").value.trim();
    state.settings.hours = $("s-hours").value;
    state.settings.delivery = $("s-deliv").value.trim();
    state.settings.currency = $("s-curr").value.trim() || "ج.م";
    state.settings.adminPassword = $("s-pass").value.trim() || state.settings.adminPassword;
    save();
    document.querySelectorAll("[data-shop-name]").forEach(function (el) { el.textContent = state.settings.shopName; });
    toast("الإعدادات اتحفظت");
  });

  /* ===== النسخ الاحتياطي ===== */
  $("btn-export").addEventListener("click", function () {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    var d = new Date();
    a.href = URL.createObjectURL(blob);
    a.download = "besmak-backup-" + d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") + ".json";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
    toast("الملف نزل");
  });

  $("file-import").addEventListener("change", function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    var fr = new FileReader();
    fr.onload = function () {
      try {
        var data = JSON.parse(fr.result);
        if (!data || !data.products) throw new Error("bad file");
        if (!confirm("الاستيراد هيستبدل كل البيانات الحالية. تكمل؟")) return;
        state = S.save(data);
        renderAll();
        toast("اتستورد بنجاح");
      } catch (err) {
        alert("الملف مش صالح. اختار ملف JSON اللي طلع من «تصدير».");
      }
    };
    fr.readAsText(f);
    e.target.value = "";
  });

  $("btn-reset").addEventListener("click", function () {
    if (!confirm("هترجع لكل حاجة زي الأول (المنتجات والعروض والإعدادات). متأكد؟")) return;
    state = S.reset();
    renderAll();
    toast("رجعت للبيانات الأصلية");
  });

  function renderSummary() {
    var activeOffers = state.offers.filter(function (o) { return o.active !== false; }).length;
    var imgBytes = state.products.reduce(function (n, p) { return n + (p.image || "").length; }, 0);
    $("summary").innerHTML =
      "<tr><th>المنتجات</th><td>" + state.products.length + "</td></tr>" +
      "<tr><th>الأقسام</th><td>" + state.categories.length + "</td></tr>" +
      "<tr><th>عروض شغالة</th><td>" + activeOffers + " من " + state.offers.length + "</td></tr>" +
      "<tr><th>حجم الصور المحفوظة</th><td>" + Math.round(imgBytes / 1024) + " ك.ب</td></tr>";
  }

  function renderAll() {
    renderProducts();
    renderCats();
    renderOfferTargets();
    renderOffers();
    fillSettings();
    renderSummary();
    document.querySelectorAll("[data-shop-name]").forEach(function (el) { el.textContent = state.settings.shopName; });
  }
})();
