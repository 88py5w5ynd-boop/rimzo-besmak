(function () {
  var S = window.BESMAK;
  var id = new URLSearchParams(location.search).get("id");
  var p = id ? S.product(id) : null;
  var pd = document.getElementById("pd");

  if (!p || p.active === false) {
    document.title = "المنتج مش موجود — باسمك";
    pd.innerHTML = '<div class="empty" style="grid-column:1/-1">' +
      "<b>المنتج ده مش موجود أو اتشال من المتجر.</b>" +
      '<p style="margin-top:10px"><a class="btn btn-primary" href="shop.html">ارجع للمتجر</a></p></div>';
    document.getElementById("related-wrap").style.display = "none";
    return;
  }

  var pr = S.price(p);
  var bogo = S.bogoFor(p);
  var bItems = S.bundleItems(p);
  var bSum = S.bundleSum(p);
  var bundleBox = bItems.length
    ? '<div class="bundle-box"><b>الباكدج فيه:</b><ul>' + bItems.map(function (it) {
        return '<li><span>' + S.esc(it.product.name) + ' × ' + it.qty + '</span><span>' + S.money(it.product.price * it.qty) + '</span></li>';
      }).join('') + '</ul><p>لو طلبتهم لوحدهم: <s>' + S.money(bSum) + '</s> — مع الباكدج بتوفر ' + S.money(Math.max(0, bSum - pr.final)) + '</p></div>'
    : '';
  var cat = S.catName(p.categoryId);

  document.title = p.name + " — باسمك";
  var md = document.querySelector('meta[name="description"]');
  if (md) md.setAttribute("content", p.name + " من باسمك — " + (p.desc || "").slice(0, 110));

  document.getElementById("crumbs").innerHTML =
    '<a href="index.html">الرئيسية</a><span>/</span><a href="shop.html">المتجر</a><span>/</span>' +
    '<a href="shop.html?cat=' + encodeURIComponent(p.categoryId) + '">' + S.esc(cat) + "</a><span>/</span><span>" + S.esc(p.name) + "</span>";

  var badge = pr.off ? '<span class="badge">-' + pr.off.percent + "%</span>"
    : (bogo ? '<span class="badge gift">' + S.esc(bogo.title) + "</span>" : "");

  var offerNote = "";
  if (pr.off) offerNote = '<p class="note" style="color:var(--clay);font-weight:600">' + S.esc(pr.off.title) + " — السعر بعد الخصم.</p>";
  else if (bogo) offerNote = '<p class="note" style="color:var(--olive);font-weight:600">' + S.esc(bogo.title) + " — اطلب 3 والقطعة التالتة بتتخصم تلقائي.</p>";

  pd.innerHTML =
    '<div class="pd-media">' + badge +
      '<img src="' + S.esc(p.image) + '" alt="' + S.esc(p.name) + '" width="600" height="750">' +
    "</div>" +
    '<div class="pd-info">' +
      '<span class="card-cat">' + S.esc(cat) + "</span>" +
      '<h1 class="display">' + S.esc(p.name) + "</h1>" +
      '<div class="pd-price"><b>' + S.money(pr.final) + "</b>" +
        ((pr.off || bSum > pr.final) ? "<s>" + S.money(bSum > pr.final ? bSum : pr.base) + "</s>" : "") +
      "</div>" +
      offerNote +
      '<p class="pd-desc">' + S.esc(p.desc || "") + "</p>" +
      bundleBox +
      '<form class="order" id="order-form">' +
        '<div class="field"><label for="engrave">الاسم المطلوب حفره</label>' +
          '<input id="engrave" type="text" maxlength="24" placeholder="اكتب الاسم هنا" required></div>' +
        '<div class="field"><label>الكمية</label>' +
          '<div class="qty"><button type="button" id="plus" aria-label="زيادة">+</button><span id="qty">1</span><button type="button" id="minus" aria-label="تقليل">-</button></div>' +
        "</div>" +
        '<div class="gift-opt">' +
          '<div class="row2"><input type="checkbox" id="wrap" checked><label for="wrap" style="margin:0">تغليف هدية مجانًا</label></div>' +
          '<label for="gift-note">رسالة على كارت الإهداء (اختياري)</label>' +
          '<textarea id="gift-note" maxlength="160" placeholder="مثلًا: كل سنة وأنت أحلى — من سارة"></textarea>' +
          '<label for="deliver">تاريخ التسليم المطلوب</label>' +
          '<input type="date" id="deliver">' +
          '<label for="recipient">اسم المستلم</label>' +
          '<input id="recipient" type="text" maxlength="40" placeholder="اسم اللي هتوصله">' +
          '<label for="recipient-phone">تليفون المستلم <span class="note">(اختياري)</span></label>' +
          '<input id="recipient-phone" type="tel" inputmode="tel" maxlength="20" placeholder="01xxxxxxxxx">' +
        "</div>" +
        '<div class="total"><span id="total-note">الإجمالي</span><b id="total">' + S.money(pr.final) + "</b></div>" +
        '<button class="btn btn-wa" type="submit">أضف للسلة وكمّل الطلب</button>' +
        '<p class="note">المنتج بيتضاف للسلة، وبعدها تختار المحافظة وتشوف التوصيل في الإجمالي قبل ما تبعت الطلب على واتساب.</p>' +
      "</form>" +
      '<div class="pd-meta">' +
        "<div><b>الحفر:</b> ليزر، ثابت مع الاستخدام والغسيل.</div>" +
        "<div><b>التغليف:</b> علبة هدية مجانًا مع كل طلب.</div>" +
        '<div><b>التوصيل:</b> <span id="deliv"></span></div>' +
        "<div><b>الدفع:</b> عند الاستلام داخل المنصورة.</div>" +
        "<div><b>الاستبدال:</b> 3 أيام لو الاسم طلع غلط من عندنا.</div>" +
      "</div>" +
    "</div>";

  var deliv = document.getElementById("deliv");
  if (deliv) deliv.textContent = S.load().settings.delivery;

  var qty = 1;
  var qtyEl = document.getElementById("qty");
  var totalEl = document.getElementById("total");
  var noteEl = document.getElementById("total-note");

  function refresh() {
    var t = S.total(p, qty);
    qtyEl.textContent = qty;
    totalEl.textContent = S.money(t.total);
    noteEl.textContent = t.free > 0 ? "الإجمالي (فيه " + t.free + " مجاني)" : "الإجمالي";
  }

  document.getElementById("plus").addEventListener("click", function () { qty = Math.min(20, qty + 1); refresh(); });
  document.getElementById("minus").addEventListener("click", function () { qty = Math.max(1, qty - 1); refresh(); });

  document.getElementById("order-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("engrave").value.trim();
    if (!name) { document.getElementById("engrave").focus(); return; }
    var rec = document.getElementById("recipient");
    var recPhone = document.getElementById("recipient-phone");
    S.gift.set({
      wrap: document.getElementById("wrap").checked,
      note: document.getElementById("gift-note").value.trim(),
      date: document.getElementById("deliver").value,
      recipient: rec ? rec.value.trim() : "",
      recipientPhone: recPhone ? recPhone.value.trim() : ""
    });
    S.cart.add(p.id, qty, name);
    if (window.BesmakCart) window.BesmakCart.open();
  });

  /* تقييمات المنتج */
  var allRevs = S.load().reviews || [];
  var prRevs = allRevs.filter(function (r) { return !r.product || r.product === p.id; });
  if (prRevs.length) {
    var sec = document.createElement('section');
    sec.className = 'section';
    sec.style.paddingTop = '10px';
    sec.innerHTML = '<div class="wrap"><div class="sec-head"><div><span class="eyebrow">تقييمات</span>' +
      '<h2 class="display" style="font-size:1.5rem">اللي طلبوه قالوا إيه</h2></div></div>' +
      '<div class="reviews">' + prRevs.map(function (r) {
        var st = '';
        for (var i = 0; i < 5; i++) st += i < r.stars ? '★' : '☆';
        return '<div class="review"><div class="stars">' + st + '</div><p>' + S.esc(r.text) + '</p>' +
          '<small>' + S.esc(r.name) + ' — ' + S.esc(r.city || '') + (r.date ? ' · ' + S.esc(r.date) : '') + '</small></div>';
      }).join('') + '</div>' +
      '<p class="note">التقييمات دي نصوص تجريبية للعرض — الأسماء والتواريخ مبدئية، وبتتغير من لوحة الإدارة.</p></div>';
    var relWrap = document.getElementById('related-wrap');
    if (relWrap) relWrap.parentNode.insertBefore(sec, relWrap);
  }

  var rel = S.inCategory(p.categoryId).filter(function (x) { return x.id !== p.id; }).slice(0, 4);
  if (!rel.length) {
    document.getElementById("related-wrap").style.display = "none";
  } else {
    UI.renderGrid(document.getElementById("related"), rel);
  }

  (function stickyBar() {
    var bar = document.createElement('div');
    bar.className = 'sticky-buy';
    bar.innerHTML = '<span class="sb-price">' + S.money(pr.final) + '</span><button type="button" class="btn btn-wa">اطلب بالاسم</button>';
    document.body.appendChild(bar);
    bar.querySelector('button').addEventListener('click', function () {
      var f = document.getElementById('engrave');
      if (f) { f.scrollIntoView({ block: 'center', behavior: 'smooth' }); f.focus({ preventScroll: true }); }
    });
    window.addEventListener('scroll', function () { bar.classList.toggle('on', window.scrollY > 280); }, { passive: true });
  })();
})();
