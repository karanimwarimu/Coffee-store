(function () {
  "use strict";

  var WA_NUMBER = "254705197378";
  var MPESA_NUMBER = "0705197378";

  var SIZES = {
    big: { name: "Big Pack", grams: "300g", price: 1100 },
    small: { name: "Small Pack", grams: "50g", price: 200 }
  };
  var ROASTS = { medium: "Medium Roast", dark: "Dark Roast" };
  var FORMATS = { ground: "Ground", beans: "Roast Beans" };

  var state = { size: "big", roast: "medium", format: "ground", qty: 1, cart: [] };

  var $ = function (id) { return document.getElementById(id); };

  function ksh(n) {
    return "Ksh " + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  /* ---------- Theme ---------- */
  var root = document.documentElement;
  var toggle = $("themeToggle");
  var topWhatsApp = $("topWhatsApp");
  var chatButton = $("chatBtn");

  function updateProductPhotos(theme) {
    var dark = theme === "dark";
    var pouch = $("heroPouch");
    var heroSrc = dark
      ? (state.size === "big" ? "assets/white-300g.jpg" : "assets/white-50g.jpg")
      : (state.size === "big" ? "assets/black-300g.webp" : "assets/black-50g.jpg");
    if (pouch && pouch.getAttribute("src") !== heroSrc) {
      pouch.classList.add("is-changing");
      pouch.setAttribute("src", heroSrc);
      requestAnimationFrame(function () { pouch.classList.remove("is-changing"); });
    }
    document.querySelectorAll(".size-photo").forEach(function (photo) {
      var size = photo.getAttribute("data-size");
      var photoSrc = dark
        ? (size === "big" ? "assets/white-300g.jpg" : "assets/white-50g.jpg")
        : (size === "big" ? "assets/black-300g.webp" : "assets/black-50g.jpg");
      if (photo.getAttribute("src") !== photoSrc) {
        photo.classList.remove("photo-change");
        void photo.offsetWidth;
        photo.setAttribute("src", photoSrc);
        photo.classList.add("photo-change");
      }
    });
  }

  function applyTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    var dark = theme === "dark";
    toggle.setAttribute("aria-checked", dark ? "true" : "false");
    toggle.setAttribute("aria-label", dark ? "Dark theme" : "Light theme");
    $("themeBadge").textContent = dark ? "Dark Theme \u2022 White Edition Pouch" : "Light Theme \u2022 Black Edition Pouch";
    updateProductPhotos(theme);
    if (persist) {
      try { localStorage.setItem("gibbs-theme", theme); } catch (e) {}
    }
  }

  toggle.addEventListener("click", function () {
    applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
  });
  applyTheme(root.getAttribute("data-theme") || "dark", false);

  /* ---------- Selection ---------- */
  ["size", "roast", "format"].forEach(function (name) {
    document.querySelectorAll('input[name="' + name + '"]').forEach(function (input) {
      input.addEventListener("change", function () {
        state[name] = input.value;
        render();
      });
    });
  });

  function setQty(n) {
    state.qty = Math.max(1, Math.min(99, n));
    render();
  }
  $("qtyMinus").addEventListener("click", function () { setQty(state.qty - 1); });
  $("qtyPlus").addEventListener("click", function () { setQty(state.qty + 1); });

  function currentLine() {
    return { size: state.size, roast: state.roast, format: state.format, qty: state.qty };
  }
  function lineKey(l) { return l.size + "|" + l.roast + "|" + l.format; }
  function lineLabel(l) { return SIZES[l.size].grams + " " + SIZES[l.size].name; }
  function lineMeta(l) { return ROASTS[l.roast] + ", " + FORMATS[l.format]; }
  function lineTotal(l) { return SIZES[l.size].price * l.qty; }

  // With an empty list the current selection is ordered directly.
  function orderLines() {
    return state.cart.length ? state.cart : [currentLine()];
  }
  function orderTotal() {
    return orderLines().reduce(function (sum, l) { return sum + lineTotal(l); }, 0);
  }

  $("addBtn").addEventListener("click", function () {
    var line = currentLine();
    var existing = state.cart.filter(function (l) { return lineKey(l) === lineKey(line); })[0];
    if (existing) existing.qty = Math.min(99, existing.qty + line.qty);
    else state.cart.push(line);
    $("addStatus").textContent = "Added " + line.qty + " \u00d7 " + lineLabel(line) + ", " + lineMeta(line) + " to your order.";
    state.qty = 1;
    render();
  });

  function changeCartQty(index, delta) {
    var l = state.cart[index];
    if (!l) return;
    l.qty += delta;
    if (l.qty < 1) state.cart.splice(index, 1);
    render();
  }

  /* ---------- Render ---------- */
  function render() {
    updateProductPhotos(root.getAttribute("data-theme") || "dark");
    $("qtyOut").textContent = state.qty;

    var list = $("cartList");
    list.textContent = "";
    state.cart.forEach(function (l, i) {
      var li = document.createElement("li");
      li.className = "cart-item";
      li.innerHTML =
        '<span class="cart-name"></span><span class="cart-price"></span>' +
        '<span class="cart-meta"></span>' +
        '<div class="cart-controls">' +
        '<button type="button" class="mini" data-act="dec"></button>' +
        '<span class="cart-qty"></span>' +
        '<button type="button" class="mini" data-act="inc"></button>' +
        '<button type="button" class="mini remove" data-act="rm">Remove</button></div>';
      li.querySelector(".cart-name").textContent = lineLabel(l);
      li.querySelector(".cart-price").textContent = ksh(lineTotal(l));
      li.querySelector(".cart-meta").textContent = lineMeta(l);
      li.querySelector(".cart-qty").textContent = l.qty;
      var dec = li.querySelector('[data-act="dec"]');
      var inc = li.querySelector('[data-act="inc"]');
      var rm = li.querySelector('[data-act="rm"]');
      dec.textContent = "\u2212"; dec.setAttribute("aria-label", "Decrease quantity of " + lineLabel(l) + ", " + lineMeta(l));
      inc.textContent = "+"; inc.setAttribute("aria-label", "Increase quantity of " + lineLabel(l) + ", " + lineMeta(l));
      rm.setAttribute("aria-label", "Remove " + lineLabel(l) + ", " + lineMeta(l));
      dec.addEventListener("click", function () { changeCartQty(i, -1); });
      inc.addEventListener("click", function () { changeCartQty(i, 1); });
      rm.addEventListener("click", function () { state.cart.splice(i, 1); render(); });
      list.appendChild(li);
    });

    var empty = state.cart.length === 0;
    $("cartEmpty").hidden = !empty;

    var pick = $("livePick");
    var cur = currentLine();
    pick.innerHTML = "";
    var label = document.createElement("span");
    label.textContent = empty ? "Ordering now: " : "Current selection (not added yet): ";
    var strong = document.createElement("strong");
    strong.textContent = cur.qty + " \u00d7 " + lineLabel(cur) + ", " + lineMeta(cur) + " (" + ksh(lineTotal(cur)) + ")";
    pick.appendChild(label);
    pick.appendChild(strong);

    var total = ksh(orderTotal());
    $("totalOut").textContent = total;
    $("payTotal").textContent = total;
    topWhatsApp.href = state.cart.length
      ? "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(buildMessage())
      : "https://wa.me/" + WA_NUMBER;
  }

  /* ---------- M-Pesa copy ---------- */
  var copyTimer;
  function showCopied() {
    var btn = $("copyBtn");
    btn.classList.add("copied");
    $("copyLabel").textContent = "Copied!";
    btn.querySelector(".ico").innerHTML = '<path d="M5 12.5l4.5 4.5L19 7.5"/>';
    clearTimeout(copyTimer);
    copyTimer = setTimeout(function () {
      btn.classList.remove("copied");
      $("copyLabel").textContent = "Copy Number";
      btn.querySelector(".ico").innerHTML = '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>';
    }, 2200);
  }
  function fallbackCopy() {
    var ta = document.createElement("textarea");
    ta.value = MPESA_NUMBER;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
    showCopied();
  }
  $("copyBtn").addEventListener("click", function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(MPESA_NUMBER).then(showCopied, fallbackCopy);
    } else {
      fallbackCopy();
    }
  });

  /* ---------- WhatsApp order ---------- */
  function buildMessage() {
    var lines = ["Hello Gibbs Coffee, I would like to order:", ""];
    orderLines().forEach(function (l) {
      lines.push("\u2022 " + l.qty + " \u00d7 " + lineLabel(l) + " @ " + ksh(SIZES[l.size].price) + " \u2014 " + lineMeta(l) + " = " + ksh(lineTotal(l)));
    });
    lines.push("", "*Total: " + ksh(orderTotal()) + "*", "");
    var name = $("custName").value.trim();
    var town = $("custTown").value.trim();
    var note = $("custNote").value.trim();
    if (name) lines.push("Name: " + name);
    if (town) lines.push("Delivery: " + town);
    if (note) lines.push("Note: " + note);
    lines.push("M-Pesa Send Money: " + MPESA_NUMBER);
    return lines.join("\n");
  }

  function openWhatsAppOrder() {
    var url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(buildMessage());
    window.open(url, "_blank", "noopener");
  }

  $("orderBtn").addEventListener("click", openWhatsAppOrder);
  chatButton.addEventListener("click", function (event) {
    event.preventDefault();
    openWhatsAppOrder();
  });
  topWhatsApp.addEventListener("click", function (event) {
    if (state.cart.length) {
      event.preventDefault();
      openWhatsAppOrder();
    }
  });

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".section").forEach(function (section) {
      revealObserver.observe(section);
    });
  } else {
    document.querySelectorAll(".section").forEach(function (section) {
      section.classList.add("reveal");
    });
  }

  render();
})();
