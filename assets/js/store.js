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
    s.shipping = Array.isArray(s.shipping) ? s.shipping : clone(D.shipping || []);
    s.audiences = Array.isArray(s.audiences) ? s.audiences : clone(D.audiences || []);
    s.categories.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    s.products.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    return s;
  }

  function load() {
    if (state) return state;
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; }
    if (raw) raw = raw.replace(/assets\/products\/([\w-]+)\.jpg/g, 'assets/products/$1.webp');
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


  /* ---------- السلة والهدية والشحن ---------- */
  var CART_KEY = "besmak_cart_v1";
  var GIFT_KEY = "besmak_gift_v1";

  function cartRead() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (l) { return l && l.id && Number(l.qty) > 0; })
        .map(function (l) {
          return { id: String(l.id), qty: Math.max(1, Math.min(99, Number(l.qty) || 1)), engrave: String(l.engrave || "") };
        });
    } catch (e) { return []; }
  }
  function cartWrite(arr) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(arr)); } catch (e) {}
    try { document.dispatchEvent(new CustomEvent("cart:change")); } catch (e) {}
  }
  function addToCart(id, qty, engrave) {
    var arr = cartRead();
    var found = arr.filter(function (l) { return l.id === id && (l.engrave || "") === (engrave || ""); })[0];
    if (found) found.qty = Math.min(99, found.qty + Math.max(1, Number(qty) || 1));
    else arr.push({ id: id, qty: Math.max(1, Number(qty) || 1), engrave: engrave || "" });
    cartWrite(arr);
  }
  function setQty(id, qty, engrave) {
    var arr = cartRead().map(function (l) {
      if (l.id === id && (l.engrave || "") === (engrave || "")) l.qty = Math.max(0, Math.min(99, Number(qty) || 0));
      return l;
    }).filter(function (l) { return l.qty > 0; });
    cartWrite(arr);
  }
  function removeLine(id, engrave) {
    cartWrite(cartRead().filter(function (l) { return !(l.id === id && (l.engrave || "") === (engrave || "")); }));
  }
  function clearCart() { cartWrite([]); }
  function cartCount() { return cartRead().reduce(function (s, l) { return s + l.qty; }, 0); }

  function giftGet() {
    var g = {};
    try { g = JSON.parse(localStorage.getItem(GIFT_KEY) || "{}") || {}; } catch (e) { g = {}; }
    return {
      sender: g.sender || "", recipient: g.recipient || "", recipientPhone: g.recipientPhone || "",
      zone: g.zone || "", note: g.note || "", date: g.date || "", wrap: g.wrap !== false
    };
  }
  function giftSet(patch) {
    var g = giftGet();
    Object.keys(patch || {}).forEach(function (k) { g[k] = patch[k]; });
    try { localStorage.setItem(GIFT_KEY, JSON.stringify(g)); } catch (e) {}
    return g;
  }

  function zones() { return load().shipping || []; }
  function zone(id) { return id ? zones().filter(function (z) { return z.id === id; })[0] || null : null; }

  function bundleItems(p) {
    if (!p || !Array.isArray(p.bundle) || !p.bundle.length) return [];
    return p.bundle.map(function (b) {
      var it = product(b.id);
      return it ? { product: it, qty: Math.max(1, Number(b.qty) || 1) } : null;
    }).filter(Boolean);
  }
  function bundleSum(p) {
    return bundleItems(p).reduce(function (s, it) { return s + it.product.price * it.qty; }, 0);
  }

  function cartLines() {
    return cartRead().map(function (l) {
      var p = product(l.id);
      if (!p) return null;
      var t = total(p, l.qty);
      return { p: p, qty: l.qty, unit: t.unit, free: t.free, total: t.total, engrave: l.engrave || "", listTotal: t.base * l.qty };
    }).filter(Boolean);
  }
  function cartTotals() {
    var lines = cartLines();
    var subtotal = 0, count = 0;
    lines.forEach(function (l) { subtotal += l.total; count += l.qty; });
    var g = giftGet();
    var z = zone(g.zone);
    var shipping = z ? Number(z.price) || 0 : 0;
    return { lines: lines, subtotal: subtotal, count: count, shipping: shipping, zone: z, total: subtotal + shipping };
  }

  function cartMessage() {
    var t = cartTotals();
    if (!t.lines.length) return "";
    var s = load().settings;
    var g = giftGet();
    var rows = t.lines.map(function (l) {
      var line = "• " + l.p.name + " × " + l.qty + (l.free ? " (+" + l.free + " هدية)" : "") + " = " + money(l.total);
      if (l.engrave) line += "\n   الاسم المطلوب حفره: " + l.engrave;
      return line;
    });
    var out = ["السلام عليكم " + s.shopName + " 👋", "عايز أطلب:", rows.join("\n"),
      "\nالإجمالي قبل التوصيل: " + money(t.subtotal),
      "التوصيل" + (t.zone ? " (" + t.zone.name + " · " + t.zone.eta + ")" : " (المحافظة لسه مش محددة)") + ": " + (t.zone ? money(t.shipping) : "—"),
      "الإجمالي: " + money(t.total)];
    var gift = [];
    if (g.sender) gift.push("المرسل: " + g.sender);
    if (g.recipient) gift.push("المستلم: " + g.recipient);
    if (g.recipientPhone) gift.push("تليفون المستلم: " + g.recipientPhone);
    gift.push(g.wrap ? "التغليف: علبة هدية" : "التغليف: من غير تغليف هدية");
    if (g.date) gift.push("تاريخ التسليم المطلوب: " + g.date);
    if (g.note) gift.push("رسالة الكارت: " + g.note);
    out.push("\n— تفاصيل الهدية —\n" + gift.join("\n"));
    return out.join("\n");
  }

  window.BESMAK = {
    KEY: KEY, load: load, save: save, reset: reset, defaults: function () { return clone(D); },
    money: money, esc: esc, categories: categories, catName: catName, products: products,
    inCategory: inCategory, product: product, activeOffers: activeOffers, discountFor: discountFor,
    bogoFor: bogoFor, price: price, total: total, waLink: waLink, orderText: orderText,
    toast: function () {},
    cart: { read: cartRead, add: addToCart, setQty: setQty, remove: removeLine, clear: clearCart, count: cartCount, lines: cartLines, totals: cartTotals, message: cartMessage },
    gift: { get: giftGet, set: giftSet },
    zones: zones, zone: zone, bundleItems: bundleItems, bundleSum: bundleSum
  };
})();
