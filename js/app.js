(function () {
  "use strict";

  var STORE_KEY = "doxbin.pastes.v1";
  var MAX_CONTENT = 512 * 1024;
  var ID_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
  var ID_LENGTH = 8;

  function loadDb() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (err) {
      return {};
    }
  }

  function saveDb(db) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(db));
      return true;
    } catch (err) {
      return false;
    }
  }

  function newId(db) {
    var id;
    do {
      id = "";
      if (window.crypto && window.crypto.getRandomValues) {
        var bytes = new Uint8Array(ID_LENGTH);
        window.crypto.getRandomValues(bytes);
        for (var i = 0; i < bytes.length; i++) {
          id += ID_ALPHABET[bytes[i] % ID_ALPHABET.length];
        }
      } else {
        for (var j = 0; j < ID_LENGTH; j++) {
          id += ID_ALPHABET[Math.floor(Math.random() * ID_ALPHABET.length)];
        }
      }
    } while (db[id]);
    return id;
  }

  function fmtAge(ts) {
    var diff = Math.max(0, Date.now() - ts) / 1000;
    if (diff < 60) return "just now";
    if (diff < 3600) return Math.floor(diff / 60) + "m ago";
    if (diff < 86400) return Math.floor(diff / 3600) + "h ago";
    if (diff < 604800) return Math.floor(diff / 86400) + "d ago";
    if (diff < 2592000) return Math.floor(diff / 604800) + "w ago";
    return new Date(ts).toLocaleDateString();
  }

  function fmtDate(ts) {
    return new Date(ts).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short"
    });
  }

  function getParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function setYear() {
    var year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function makeCell(tag, className, text, role) {
    var el = document.createElement(tag);
    el.className = className;
    el.textContent = text;
    if (role) el.setAttribute("role", role);
    return el;
  }

  function initIndex() {
    var list = document.getElementById("paste-list");
    var count = document.getElementById("paste-count");
    var empty = document.getElementById("empty-state");
    var noResults = document.getElementById("no-results");
    var search = document.getElementById("search");
    if (!list) return;

    function render() {
      var db = loadDb();
      var entries = Object.keys(db)
        .map(function (id) {
          var p = db[id] || {};
          return {
            id: id,
            title: p.title || "untitled",
            author: p.author || "anonymous",
            views: p.views || 0,
            created: p.created || 0
          };
        })
        .sort(function (a, b) {
          return b.created - a.created;
        });

      var query = (search && search.value ? search.value : "").trim().toLowerCase();
      var filtered = query
        ? entries.filter(function (p) {
            return (
              p.title.toLowerCase().indexOf(query) !== -1 ||
              p.author.toLowerCase().indexOf(query) !== -1
            );
          })
        : entries;

      list.textContent = "";

      filtered.forEach(function (p) {
        var row = document.createElement("a");
        row.className = "paste-row";
        row.href = "paste.html?id=" + encodeURIComponent(p.id);
        row.setAttribute("role", "row");
        row.appendChild(makeCell("span", "title", p.title, "cell"));
        row.appendChild(makeCell("span", "author", "by " + p.author, "cell"));
        row.appendChild(makeCell("span", "views", String(p.views), "cell"));
        row.appendChild(makeCell("span", "age", fmtAge(p.created), "cell"));
        list.appendChild(row);
      });

      if (count) {
        count.textContent =
          entries.length === 1 ? "1 paste" : entries.length + " pastes";
      }

      if (empty) empty.hidden = entries.length !== 0;
      if (noResults) noResults.hidden = !(entries.length > 0 && filtered.length === 0);
    }

    if (search) search.addEventListener("input", render);
    render();
  }

  function initNew() {
    var form = document.getElementById("paste-form");
    if (!form) return;

    var title = document.getElementById("title");
    var author = document.getElementById("author");
    var content = document.getElementById("content");
    var charCount = document.getElementById("char-count");
    var error = document.getElementById("form-error");

    function updateCount() {
      if (charCount) {
        charCount.textContent = String(content.value.length) + " / " + String(MAX_CONTENT);
      }
    }

    function fail(message) {
      if (error) {
        error.textContent = message;
        error.hidden = false;
      }
    }

    content.addEventListener("input", updateCount);
    updateCount();

    content.addEventListener("keydown", function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        form.requestSubmit();
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (error) error.hidden = true;

      var cleanTitle = title.value.trim();
      var cleanContent = content.value;

      if (!cleanTitle) return fail("a title is required.");
      if (!cleanContent.trim()) return fail("the paste is empty.");
      if (cleanContent.length > MAX_CONTENT) {
        return fail("paste is too large — the cap is 512 KB.");
      }

      var db = loadDb();
      var id = newId(db);
      db[id] = {
        title: cleanTitle,
        author: author.value.trim() || "anonymous",
        content: cleanContent,
        created: Date.now(),
        views: 0
      };

      if (!saveDb(db)) {
        return fail("storage is full or blocked in this browser.");
      }

      window.location.href = "paste.html?id=" + encodeURIComponent(id);
    });
  }

  function initPaste() {
    var view = document.getElementById("paste-view");
    if (!view) return;

    var id = getParam("id");
    var raw = getParam("raw") === "1";
    var db = loadDb();
    var paste = id ? db[id] : null;

    if (!paste) {
      var missing = document.getElementById("missing");
      if (missing) missing.hidden = false;
      document.title = "paste not found — doxbin";
      return;
    }

    paste.views = (paste.views || 0) + 1;
    saveDb(db);

    if (raw) document.body.classList.add("raw-mode");

    document.title = paste.title + " — doxbin";

    var titleEl = document.getElementById("paste-title");
    var metaEl = document.getElementById("paste-meta");
    var contentEl = document.getElementById("paste-content");
    var rawLink = document.getElementById("raw-link");
    var copyBtn = document.getElementById("copy-btn");

    titleEl.textContent = paste.title;
    contentEl.textContent = paste.content;

    metaEl.textContent =
      "by " +
      (paste.author || "anonymous") +
      " · " +
      fmtDate(paste.created || Date.now()) +
      " · " +
      paste.views +
      (paste.views === 1 ? " view" : " views");

    if (rawLink) {
      rawLink.href = "paste.html?id=" + encodeURIComponent(id) + "&raw=1";
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var text = paste.content;
        var done = function () {
          copyBtn.textContent = "copied";
          setTimeout(function () {
            copyBtn.textContent = "copy";
          }, 1400);
        };

        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(text).then(done, function () {});
        } else {
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try {
            document.execCommand("copy");
            done();
          } catch (err) {
            /* clipboard unavailable */
          }
          ta.remove();
        }
      });
    }

    view.hidden = false;
  }

  setYear();

  var page = document.body.getAttribute("data-page");
  if (page === "index") initIndex();
  else if (page === "new") initNew();
  else if (page === "paste") initPaste();
})();
