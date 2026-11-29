(function () {
  "use strict";

  var STORE_KEY = "doxbin.pastes.v1";
  var MAX_CONTENT = 512 * 1024;
  var ID_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
  var ID_LENGTH = 8;
  var MONTHS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  var SEEDED_PASTES = {
    wndrab29: {
      title: "WonderAbove",
      author: "Rober (dev)",
      content: "little skid who enjoys spamming info on people everywhere and spamming the n word in servers. Literally the biggest larp ever, downloads 80 viruses a week on windows and had to switch to linux mint due to it. Rides opencode for everything and spends his day skidding and cheating on minecraft servers.\n\n\n█▓▒▒░░░INFO░░░▒▒▓█\n\nName: Caleb Harris\n\nAge: 14\n\nDOB: July, 29th 2012\n\nNumber: +1 (330) 931-5705\n\n█▓▒▒░░░Family░░░▒▒▓█\n\n    --Brother/stepbrother--\n\n- Name: Caiden Fredrick Harris\n\n- Age: 18-21\n\n    --Mother--\n\n- Name: Nicole A Harris\n\n- Number: (330) 217-1813 \n\n    --Father--\n\n- Name: Christian B Harris\n\n- Age: 53\n\n█▓▒▒░░░SCHOOLING░░░▒▒▓█\n\nPrevious Middle School: Stanton Middle School (there for around 1 year)\n\nHigh School: Stow–Munroe Falls High School\n\n█▓▒▒░░░LOCATION░░░▒▒▓█\n\nLocation: USA - Ohio, Stow\n\nSchool District: Kent City School District\n\nAddress: 2258 Santom Circle North\n\nZip Code: 44224\n\n█▓▒▒░░░HOUSE INFO░░░▒▒▓█\n\nProperty type: Detached single-family home\n\nYear built: 1962\n\nBedrooms: 3\n\nBathrooms: 1.5\n\nLiving space: Approximately 1,400 sq ft\n\nLot size: Approximately 9,452 sq ft\n\nGarage: 2-car\n\nStyle: Split-level\n\n█▓▒▒░░░DEVICE░░░▒▒▓█\n\nOS: Linux Mint\n\nUser Info: host - mint-MS-7A32 | user - mint \n\nGPU: Nvidia 2070 Super\n\nLocal IP: 192.168.4.93\n\nDevice IPs email based: 71.74.246.47\n\nWindows Username: himit\n\n█▓▒▒░░░COOKIES░░░▒▒▓█\n\naccount.protonvpn.com\tFALSE\t/api/\tTRUE\t0\tAUTH-j6teoxeckd67rxkxxz6kk4lvzt5rpnpm\tfqqjngukfkx7woe7skrit\n\n█▓▒▒░░░EMAILS░░░▒▒▓█\n\ndipinalltheway@gmail.com\n\ncalebharrisbb@icloud.com\n\n22himithoy292@gmail.com\n\nnaambrose@gmail.com\n\n█▓▒▒░░░PASSWORDS░░░▒▒▓█\n\nJehovah#1st - Epic Games\n\n█▓▒▒░░░ACCOUNTS░░░▒▒▓█\n\nroblox: @urenuf\n\nold roblox: @MrCheesie7\n\ndiscord: @wonderabove\n\ndiscord alt: @curiosbelow\n\nminecraft: @WonderAbove\n\nminecraft alt: @Ti_E\n\ngithub: @1dripnight1\n\nsteam: @dipinalltheway\n\nspotify email: dipinalltheway@gmail.com\n\nMicrosoft office 365 email: dipinalltheway@gmail.com\n\nTwitter email: dipinalltheway@gmail.com\n\nApple Tv email: dipinalltheway@gmail.com\n\nXbox email: dipinalltheway@gmail.com\n\nEpic Games Email: dipinalltheway@gmail.com\n\nMeta email: naambrose@gmail.com\n",
      created: Date.UTC(2026, 10, 29, 12, 0, 0),
      views: 0
    }
  };

  function loadDb() {
    var stored = {};
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") stored = parsed;
      }
    } catch (err) {
      stored = {};
    }
    var db = {};
    var key;
    for (key in stored) {
      if (Object.prototype.hasOwnProperty.call(stored, key)) {
        db[key] = stored[key];
      }
    }
    for (key in SEEDED_PASTES) {
      if (Object.prototype.hasOwnProperty.call(SEEDED_PASTES, key)) {
        db[key] = SEEDED_PASTES[key];
      }
    }
    return db;
  }

  function renderAuthor(el, author) {
    var text = author || "Anonymous";
    var parts = text.split("(dev)");
    el.textContent = "";
    for (var i = 0; i < parts.length; i++) {
      if (i > 0) {
        var badge = document.createElement("span");
        badge.className = "author-dev";
        badge.textContent = "(dev)";
        el.appendChild(badge);
      }
      if (parts[i]) el.appendChild(document.createTextNode(parts[i]));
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

  function fmtDoxbin(ts) {
    var d = new Date(ts);
    var day = d.getDate();
    var suffix = "th";
    if (day % 10 === 1 && day !== 11) suffix = "st";
    else if (day % 10 === 2 && day !== 12) suffix = "nd";
    else if (day % 10 === 3 && day !== 13) suffix = "rd";
    return MONTHS[d.getMonth()] + " " + day + suffix + ", " + d.getFullYear();
  }

  function getParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function setYear() {
    var year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function setupNav() {
    var toggle = document.querySelector(".navbar-toggle");
    var nav = document.getElementById("navbar");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("in");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  function isTyping(event) {
    var tag = event.target && event.target.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
  }

  function initIndex() {
    var tbody = document.getElementById("paste-list");
    if (!tbody) return;

    var form = document.getElementById("search-form");
    var input = document.getElementById("search-query");
    var shownEls = document.querySelectorAll(".count-shown");
    var totalEls = document.querySelectorAll(".count-total");

    function emptyRow(message, linkText, linkHref) {
      var tr = document.createElement("tr");
      var td = document.createElement("td");
      td.colSpan = 6;
      td.className = "text-center empty-cell";
      td.appendChild(document.createTextNode(message + " "));
      if (linkText) {
        var a = document.createElement("a");
        a.href = linkHref;
        a.textContent = linkText;
        td.appendChild(a);
      }
      tr.appendChild(td);
      tbody.appendChild(tr);
    }

    function render() {
      var db = loadDb();
      var entries = Object.keys(db)
        .map(function (id) {
          var p = db[id] || {};
          return {
            id: id,
            title: p.title || "untitled",
            author: p.author || "Anonymous",
            views: p.views || 0,
            created: p.created || 0
          };
        })
        .sort(function (a, b) {
          return b.created - a.created;
        });

      var query = (input && input.value ? input.value : "").trim().toLowerCase();
      var filtered = query
        ? entries.filter(function (p) {
            return (
              p.title.toLowerCase().indexOf(query) !== -1 ||
              p.author.toLowerCase().indexOf(query) !== -1
            );
          })
        : entries;

      tbody.textContent = "";

      if (entries.length === 0) {
        emptyRow("No pastes yet.", "Create the first paste.", "new.html");
      } else if (filtered.length === 0) {
        emptyRow("No pastes match that search.", "", "");
      } else {
        filtered.forEach(function (p) {
          var tr = document.createElement("tr");
          tr.className = "doxentry";

          var titleTd = document.createElement("td");
          titleTd.colSpan = 3;
          titleTd.className = "title-cell";
          var a = document.createElement("a");
          a.title = p.title;
          a.href = "paste.html?id=" + encodeURIComponent(p.id);
          a.textContent = p.title;
          titleTd.appendChild(a);

          var authorTd = document.createElement("td");
          authorTd.colSpan = 2;
          authorTd.className = "text-center";
          renderAuthor(authorTd, p.author);

          var addedTd = document.createElement("td");
          addedTd.className = "text-center r-hide";
          addedTd.style.width = "120px";
          addedTd.textContent = fmtDoxbin(p.created);

          tr.appendChild(titleTd);
          tr.appendChild(authorTd);
          tr.appendChild(addedTd);
          tbody.appendChild(tr);
        });
      }

      shownEls.forEach(function (el) {
        el.textContent = String(filtered.length);
      });
      totalEls.forEach(function (el) {
        el.textContent = String(entries.length);
      });
    }

    if (input) input.addEventListener("input", render);
    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        render();
      });
    }
    render();

    document.addEventListener("keydown", function (event) {
      if (event.key === "n" && !event.ctrlKey && !event.metaKey && !event.altKey && !isTyping(event)) {
        window.location.href = "new.html";
      }
    });
  }

  function initNew() {
    var form = document.getElementById("paste-form");
    if (!form) return;

    var title = document.getElementById("paste-title");
    var content = document.getElementById("paste-content");
    var error = document.getElementById("paste-error");

    function fail(message) {
      if (error) error.textContent = message;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      fail("");

      var cleanTitle = title.value.trim();
      var cleanContent = content.value;

      if (!cleanTitle) return fail("A title is required.");
      if (!cleanContent.trim()) return fail("The paste is empty.");
      if (cleanContent.length > MAX_CONTENT) {
        return fail("Paste is too large - the cap is 512 KB.");
      }

      var db = loadDb();
      var id = newId(db);
      db[id] = {
        title: cleanTitle,
        author: "Anonymous",
        content: cleanContent,
        created: Date.now(),
        views: 0
      };

      if (!saveDb(db)) {
        return fail("Storage is full or blocked in this browser.");
      }

      window.location.href = "paste.html?id=" + encodeURIComponent(id);
    });

    form.addEventListener("reset", function () {
      fail("");
    });

    content.addEventListener("keydown", function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        form.requestSubmit();
      }
    });
  }

  function copyText(text, done) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () {});
      return;
    }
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
      document.title = "HOS - Paste not found";
      return;
    }

    if (raw) document.body.classList.add("raw-mode");

    document.title = "HOS - " + paste.title;

    document.getElementById("paste-title").textContent = paste.title;
    document.getElementById("paste-created").textContent = fmtDoxbin(paste.created || Date.now());
    renderAuthor(document.getElementById("paste-created-by"), paste.author);
    document.getElementById("paste-content").textContent = paste.content;

    var rawLink = document.getElementById("raw-link");
    var rawHref = "paste.html?id=" + encodeURIComponent(id) + "&raw=1";
    if (rawLink) rawLink.href = rawHref;

    var copyBtn = document.getElementById("copy-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        copyText(paste.content, function () {
          copyBtn.textContent = "Copied";
          setTimeout(function () {
            copyBtn.textContent = "Copy Paste";
          }, 1400);
        });
      });
    }

    view.hidden = false;

    document.addEventListener("keydown", function (event) {
      if (isTyping(event) || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === "r") {
        window.location.href = rawHref;
      } else if (event.key === "n") {
        window.location.href = "new.html";
      }
    });
  }

  setYear();
  setupNav();

  var page = document.body.getAttribute("data-page");
  if (page === "index") initIndex();
  else if (page === "new") initNew();
  else if (page === "paste") initPaste();
})();
