// Site-wide keyword search over the generated index.json (one per language).
// No dependencies. Terms are ANDed across title, description, text, docid and division names.
(function () {
  var form = document.querySelector("form.find");
  if (!form) return;
  var input = document.getElementById("find-q");
  var panel = document.getElementById("find-results");
  var list = document.getElementById("find-list");
  var meta = panel.querySelector(".find-meta");
  var body = document.getElementById("page-body");
  var none = form.getAttribute("data-none") || "";
  var index = null;
  var loading = null;

  function load() {
    if (index) return Promise.resolve(index);
    if (!loading) {
      loading = fetch(form.getAttribute("data-index"))
        .then(function (r) { return r.json(); })
        .then(function (j) { index = j; return j; });
    }
    return loading;
  }

  function haystack(item) {
    return [item.title, item.description, item.text, item.docid]
      .concat(item.division_names || [], item.codes || [])
      .join(" ")
      .toLowerCase();
  }

  function show(items, terms) {
    list.textContent = "";
    items.slice(0, 30).forEach(function (item) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = item.url;
      a.textContent = item.title;
      li.appendChild(a);
      if (item.docid) {
        var id = document.createElement("span");
        id.className = "docid";
        id.textContent = " " + item.docid;
        li.appendChild(id);
      }
      list.appendChild(li);
    });
    meta.textContent = items.length ? String(items.length) : none;
    panel.hidden = false;
    body.hidden = true;
  }

  function run() {
    var terms = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) { clear(); return; }
    load().then(function (all) {
      var hits = all.filter(function (item) {
        var h = haystack(item);
        return terms.every(function (t) { return h.indexOf(t) !== -1; });
      });
      show(hits, terms);
    });
  }

  function clear() {
    panel.hidden = true;
    body.hidden = false;
    list.textContent = "";
    meta.textContent = "";
  }

  form.addEventListener("submit", function (e) { e.preventDefault(); run(); });
  input.addEventListener("keydown", function (e) { if (e.key === "Escape") { input.value = ""; clear(); } });
  input.addEventListener("search", function () { if (!input.value) clear(); });
})();
