(function () {
  var S = window.BESMAK;
  var params = new URLSearchParams(location.search);
  var active = params.get("cat") || "all";
  var sort = "default";
  var tag = params.get("tag") || "";
  var cats = S.categories();

  if (active !== "all" && !cats.some(function (c) { return c.id === active; })) active = "all";

  var filters = document.getElementById("filters");
  filters.innerHTML =
    '<button type="button" data-cat="all">كل المنتجات</button>' +
    cats.map(function (c) {
      return '<button type="button" data-cat="' + encodeURIComponent(c.id) + '">' + S.esc(c.name) + "</button>";
    }).join("");

  function setActive(cat) {
    active = cat;
    filters.querySelectorAll("button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-cat") === cat ? "true" : "false");
    });
    var url = new URL(location.href);
    if (cat === "all") url.searchParams.delete("cat"); else url.searchParams.set("cat", cat);
    history.replaceState(null, "", url.pathname + (url.search ? url.search : ""));
    document.title = (cat === "all" ? "المتجر" : S.catName(cat)) + " — باسمك";
    render();
  }

  function render() {
    var list = active === "all" ? S.products() : S.inCategory(active);
    if (tag) list = list.filter(function (p) { return (p.tags || []).indexOf(tag) >= 0; });
    if (sort === "low") list = list.slice().sort(function (a, b) { return S.price(a).final - S.price(b).final; });
    if (sort === "high") list = list.slice().sort(function (a, b) { return S.price(b).final - S.price(a).final; });
    UI.renderGrid(document.getElementById("grid"), list);
    var tagName = "";
    (S.load().occasions || []).forEach(function (o) { if (o.id === tag) tagName = o.name; });
    document.getElementById("count").textContent = list.length + " منتج" + (tagName ? " في " + tagName : (active === "all" ? " في المتجر" : " في " + S.catName(active)));
  }

  filters.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-cat]");
    if (b) setActive(b.getAttribute("data-cat"));
  });
  document.getElementById("sort").addEventListener("change", function (e) {
    sort = e.target.value;
    render();
  });

  setActive(active);
})();
