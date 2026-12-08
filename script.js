(function () {
  var root = document.documentElement;
  document.getElementById("year").textContent = new Date().getFullYear();

  // Live Pakistan time, whatever time zone the visitor is in
  var clockTime = document.getElementById("clock-time");
  var clockDate = document.getElementById("clock-date");
  var timeOptions = {
    timeZone: "Asia/Karachi", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true
  };
  var dateOptions = {
    timeZone: "Asia/Karachi", weekday: "long", day: "numeric", month: "long", year: "numeric"
  };
  var timeFormat = new Intl.DateTimeFormat("en-US", timeOptions);
  var dateFormat = new Intl.DateTimeFormat("en-GB", dateOptions);
  var timer;
  function showTime() {
    clearTimeout(timer);
    var now = new Date();
    clockTime.textContent = timeFormat.format(now);
    clockTime.setAttribute("datetime", now.toISOString());
    clockDate.textContent = dateFormat.format(now);
    timer = setTimeout(showTime, 1000 - now.getMilliseconds()); // update as each new second begins
  }
  showTime();
  document.getElementById("clock").hidden = false;

  // Light / dark theme toggle
  document.querySelector(".theme-toggle").addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    paint();
  });

  // Gallery: open a photo in a larger view (without this, the link opens the image file)
  var viewer = document.querySelector(".viewer");
  if (viewer && viewer.showModal) {
    var large = viewer.querySelector("img");
    document.querySelectorAll(".gallery a").forEach(function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        large.src = link.href;
        large.alt = link.querySelector("img").alt;
        viewer.showModal();
      });
    });
    viewer.addEventListener("click", function (event) {
      if (event.target === viewer) viewer.close(); // a click outside the photo closes it
    });
  }

  /* ---------------------------------------------------------------
     River map: a stylised contour drawing of the Neelum and Jhelum
     meeting at Domel. Positions are fractions of the canvas (0 to 1).
  ----------------------------------------------------------------*/
  var canvas = document.getElementById("river-map");
  var ctx = canvas.getContext("2d");
  var land = document.createElement("canvas"); // contours are drawn once per size/theme

  var MEET = [0.47, 0.55];
  var rivers = {
    neelum: curve([[0.76, -0.03], [0.64, 0.12], [0.74, 0.27], [0.58, 0.34]], [[0.58, 0.34], [0.46, 0.40], [0.55, 0.48], MEET]),
    jhelum: curve([[1.03, 0.84], [0.86, 0.78], [0.84, 0.62], [0.70, 0.65]], [[0.70, 0.65], [0.58, 0.68], [0.55, 0.56], MEET]),
    merged: curve([MEET, [0.39, 0.54], [0.33, 0.45], [0.24, 0.53]], [[0.24, 0.53], [0.13, 0.63], [0.27, 0.80], [0.16, 1.03]])
  };
  var allPoints = rivers.neelum.concat(rivers.jhelum, rivers.merged);

  function curve() {
    var points = [];
    for (var s = 0; s < arguments.length; s++) {
      var p = arguments[s];
      for (var i = s ? 1 : 0; i <= 40; i++) {
        var t = i / 40, u = 1 - t;
        points.push([0, 1].map(function (k) {
          return u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k];
        }));
      }
    }
    return points;
  }

  // Smooth, repeatable noise so the terrain looks the same on every visit
  function hash(x, y) {
    var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  function noise(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    var sx = xf * xf * (3 - 2 * xf), sy = yf * yf * (3 - 2 * yf);
    var top = hash(xi, yi) + (hash(xi + 1, yi) - hash(xi, yi)) * sx;
    var bottom = hash(xi, yi + 1) + (hash(xi + 1, yi + 1) - hash(xi, yi + 1)) * sx;
    return top + (bottom - top) * sy;
  }
  // Height rises with distance from the nearest river, which carves the valleys
  function height(x, y) {
    var nearest = 9;
    for (var i = 0; i < allPoints.length; i += 2) {
      var dx = allPoints[i][0] - x, dy = allPoints[i][1] - y;
      nearest = Math.min(nearest, dx * dx + dy * dy);
    }
    var d = Math.sqrt(nearest);
    return d * 2.1 + (noise(x * 4.2, y * 4.2) * 0.65 + noise(x * 9.5 + 7, y * 9.5 + 3) * 0.25) * Math.min(1, d * 4 + 0.15);
  }

  var width = 0, tall = 0, colors = {};

  function readColors() {
    var style = getComputedStyle(root);
    ["surface", "text", "contour", "neelum", "jhelum"].forEach(function (name) {
      colors[name] = style.getPropertyValue("--" + name).trim();
    });
  }

  // Contour lines (marching squares)
  function drawLand(ratio) {
    land.width = canvas.width;
    land.height = canvas.height;
    var g = land.getContext("2d");
    g.scale(ratio, ratio);
    g.fillStyle = colors.surface;
    g.fillRect(0, 0, width, tall);

    var cell = 6, cols = Math.ceil(width / cell), rows = Math.ceil(tall / cell), grid = [];
    for (var r = 0; r <= rows; r++) {
      grid[r] = [];
      for (var c = 0; c <= cols; c++) grid[r][c] = height((c * cell) / width, (r * cell) / tall);
    }

    g.strokeStyle = colors.contour;
    for (var n = 1, level = 0.16; level < 2.1; n++, level += 0.095) {
      g.lineWidth = n % 5 === 0 ? 1.6 : 0.7; // heavier every fifth line, as on survey maps
      g.beginPath();
      for (var y = 0; y < rows; y++) {
        for (var x = 0; x < cols; x++) {
          var corners = [
            [x, y, grid[y][x]], [x + 1, y, grid[y][x + 1]],
            [x + 1, y + 1, grid[y + 1][x + 1]], [x, y + 1, grid[y + 1][x]]
          ];
          var cuts = [];
          for (var e = 0; e < 4; e++) {
            var a = corners[e], b = corners[(e + 1) % 4];
            if ((a[2] < level) !== (b[2] < level)) {
              var t = (level - a[2]) / (b[2] - a[2]);
              cuts.push([(a[0] + (b[0] - a[0]) * t) * cell, (a[1] + (b[1] - a[1]) * t) * cell]);
            }
          }
          for (var k = 0; k + 1 < cuts.length; k += 2) {
            g.moveTo(cuts[k][0], cuts[k][1]);
            g.lineTo(cuts[k + 1][0], cuts[k + 1][1]);
          }
        }
      }
      g.stroke();
    }
  }

  function trace(points, amount) {
    var count = Math.max(2, Math.ceil(points.length * amount));
    ctx.beginPath();
    for (var i = 0; i < count; i++) ctx[i ? "lineTo" : "moveTo"](points[i][0] * width, points[i][1] * tall);
    ctx.stroke();
  }

  function river(points, amount, color, thickness, flow) {
    if (amount <= 0) return;
    ctx.setLineDash([]);
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    trace(points, amount);
    // thin moving highlights that show the direction of the water
    ctx.setLineDash([10, 22]);
    ctx.lineDashOffset = -flow;
    ctx.strokeStyle = colors.surface;
    ctx.lineWidth = 1.5;
    trace(points, amount);
    ctx.setLineDash([]);
  }

  function label(text, x, y, color, align) {
    ctx.font = '600 ' + Math.max(13, width * 0.028) + 'px "Instrument Sans", "Noto Nastaliq Urdu", system-ui, sans-serif';
    ctx.textAlign = align || "left";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.strokeStyle = colors.surface;
    ctx.lineWidth = 6;
    ctx.strokeText(text, x * width, y * tall);
    ctx.fillStyle = color;
    ctx.fillText(text, x * width, y * tall);
  }

  var progress = 0, flow = 0;

  function frame() {
    if (!width) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(land, 0, 0);
    var ratio = canvas.width / width;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    var thick = Math.max(5, width * 0.014);
    var upper = Math.min(1, progress / 0.6);
    var lower = Math.max(0, (progress - 0.6) / 0.4);
    var blend = ctx.createLinearGradient(MEET[0] * width, MEET[1] * tall, 0.16 * width, tall);
    blend.addColorStop(0, colors.neelum);
    blend.addColorStop(1, colors.jhelum);

    river(rivers.neelum, upper, colors.neelum, thick, flow);
    river(rivers.jhelum, upper, colors.jhelum, thick, flow);
    river(rivers.merged, lower, blend, thick * 1.6, flow);

    label(mapName(0, "Neelum"), 0.66, 0.07, colors.neelum, "right");
    label(mapName(1, "Jhelum"), 0.84, 0.82, colors.jhelum, "center");

    if (upper === 1) {
      ctx.beginPath();
      ctx.arc(MEET[0] * width, MEET[1] * tall, thick * 1.15, 0, Math.PI * 2);
      ctx.fillStyle = colors.surface;
      ctx.fill();
      ctx.strokeStyle = colors.text;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      label(mapName(2, "Domel"), MEET[0] - 0.04, MEET[1] + 0.08, colors.text, "center");
    }
  }

  function paint() {
    var box = canvas.getBoundingClientRect();
    if (!box.width) return;
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = box.width;
    tall = box.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(tall * ratio);
    readColors();
    drawLand(ratio);
    frame();
  }

  var still = window.matchMedia("(prefers-reduced-motion: reduce)");
  var onScreen = true, running = false, last = null;

  // Draw the rivers in once, then let the water drift while the map is visible
  function tick(now) {
    if (!onScreen || still.matches) { running = false; return; }
    var step = last === null ? 0 : Math.min(now - last, 50);
    last = now;
    progress = Math.min(1, progress + step / 1800);
    flow = (flow + step * 0.012) % 32;
    frame();
    requestAnimationFrame(tick);
  }
  function start() {
    if (still.matches) { progress = 1; frame(); return; }
    if (!running) { running = true; last = null; requestAnimationFrame(tick); }
  }

  if (document.hidden) progress = 1;
  paint();
  start();
  // Browsers pause animation on background pages, so make sure the finished map still appears
  setTimeout(function () {
    if (progress < 1) { progress = 1; frame(); }
  }, 2600);

  var pending;
  window.addEventListener("resize", function () {
    clearTimeout(pending);
    pending = setTimeout(paint, 150);
  });
  still.addEventListener("change", start);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      if (onScreen) start();
    }).observe(canvas);
  }
  if (document.fonts) document.fonts.ready.then(frame);

  // When the visitor picks a language, redo the clock and the map names
  function mapName(i, fallback) { return window.siteLanguage ? window.siteLanguage.map[i] : fallback; }
  document.addEventListener("site-language", function () {
    var code = window.siteLanguage.code;
    timeFormat = new Intl.DateTimeFormat(code === "en" ? "en-US" : root.lang, timeOptions);
    dateFormat = new Intl.DateTimeFormat(code === "en" ? "en-GB" : root.lang, dateOptions);
    showTime();
    frame();
  });
})();
