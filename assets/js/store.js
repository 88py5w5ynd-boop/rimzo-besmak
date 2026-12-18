/* التخزين والمنطق المشترك */
(function () {
  var KEY = "besmak_store_v1";
  var D = window.BESMAK_DEFAULTS;
  var state = null;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function normalize(s) {
    s = s || {};
    s.settings = Object.assign(clone(D.settings), s.settings || {});
    s.categories = Array.isArray(s.categories) ? s.categories : clone(D.categories);
    s.products = Array.isArray(s.products) ? s.products : clone(D.products);
    s.offers = Array.isArray(s.offers) ? s.offers : clone(D.offers);
    s.occasions = Array.isArray(s.occasions) ? s.occasions : clone(D.occasions || []);
    s.reviews = Array.isArray(s.reviews) ? s.reviews : clone(D.reviews || []);
    s.categories.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    s.products.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    return s;
  }

  function load() {
    if (state) return state;
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (raw) {
      try { state = normalize(JSON.parse(raw)); }
      catch (e) { state = normalize(null); }
    } else {
      state = normalize(null);
    }
    return state;
  }

  function save(s) {
    state = normalize(s || state);
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {
      if (window.BESMAK && window.BESMAK.toast) window.BESMAK.toast("المساحة اتملت — قلل حجم الصور");
      throw e;
    }
    return state;
  }

  function reset() {
    try { localStorage.removeItem(KEY); } catch (e) {}
    state = null;
    return load();
  }

  function money(n) {
    var v = Number(n) || 0;
    var s = (Math.round(v * 100) / 100).toString();
    return s + " " + (load().settings.currency || "ج.م");
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function categories() {
    return load().categories.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  }

  function catName(id) {
    var c = categories().filter(function (x) { return x.id === id; })[0];
    return c ? c.name : "بدون قسم";
  }

  function products(onlyActive) {
    return load().products
      .filter(function (p) { return onlyActive === false ? true : p.active !== false; })
      .slice()
      .sort(function (a, b) {
        if ((a.categoryId || "") !== (b.categoryId || "")) return 0;
        return (a.order || 0) - (b.order || 0);
      });
  }

  function inCategory(catId, onlyActive) {
    return products(onlyActive).filter(function (p) { return p.categoryId === catId; });
  }

  function product(id) {
    return load().products.filter(function (p) { return p.id === id; })[0] || null;
  }

  function activeOffers() {
    return load().offers.filter(function (o) { return o.active !== false; });
  }

  function discountFor(p) {
    var best = null;
    activeOffers().forEach(function (o) {
      if (o.type === "bogo" || !(o.percent > 0)) return;
      if (o.type === "product" && o.target === p.id) {
        if (!best || o.percent > best.percent) best = { percent: o.percent, title: o.title, type: "product" };
      }
      if (o.type === "category" && o.target === p.categoryId) {
        if (!best || o.percent > best.percent) best = { percent: o.percent, title: o.title, type: "category" };
      }
    });
    return best;
  }

  function bogoFor(p) {
    return activeOffers().filter(function (o) {
      return o.type === "bogo" && (o.target === "all" || o.target === p.categoryId);
    })[0] || null;
  }

  function price(p) {
    var base = Number(p.price) || 0;
    var off = discountFor(p);
    var final = off ? Math.round(base * (100 - off.percent) / 100) : base;
    return { base: base, final: final, off: off };
  }

  function total(p, qty) {
    qty = Math.max(1, parseInt(qty, 10) || 1);
    var pr = price(p);
    var b = bogoFor(p);
    var free = 0;
    if (b && qty >= 3) free = Math.floor(qty / 3);
    return { unit: pr.final, qty: qty, free: free, total: pr.final * (qty - free), bogo: b, off: pr.off, base: pr.base };
  }

  function waLink(text) {
    var num = String(load().settings.whatsapp || "").replace(/[^\d]/g, "");
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(text || "");
  }

  function orderText(p, name, qty, ex) {
    var t = total(p, qty);
    var s = load().settings;
    var lines = [
      "السلام عليكم " + s.shopName + " 👋",
      "عايز أطلب: " + p.name,
      "الاسم المطلوب حفره: " + (name || "—"),
      "الكمية: " + t.qty
    ];
    if (t.free > 0) lines.push("عرض: " + t.bogo.title + " (مجاني: " + t.free + ")");
    ex = ex || {};
    if (ex.date) lines.push("تاريخ التسليم المطلوب: " + ex.date);
    lines.push(ex.wrap === false ? "التغليف: من غير تغليف هدية" : "التغليف: علبة هدية");
    if (ex.note) lines.push("رسالة الكارت: " + ex.note);
    lines.push("السعر: " + money(t.total) + (t.off ? " (بعد خصم " + t.off.percent + "%)" : ""));
    lines.push("الرابط: " + new URL("product.html?id=" + encodeURIComponent(p.id), location.href).href);
    return lines.join("\n");
  }

  window.BESMAK = {
    KEY: KEY, load: load, save: save, reset: reset, defaults: function () { return clone(D); },
    money: money, esc: esc, categories: categories, catName: catName, products: products,
    inCategory: inCategory, product: product, activeOffers: activeOffers, discountFor: discountFor,
    bogoFor: bogoFor, price: price, total: total, waLink: waLink, orderText: orderText,
    toast: function () {}
  };
})();
