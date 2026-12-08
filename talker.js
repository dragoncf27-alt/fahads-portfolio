// Talking photo: click part of the page and it is read aloud, in a recording of Fahad where there is one.
(function () {
  var box = document.querySelector(".talker");
  var synth = window.speechSynthesis;
  if (!box || !synth || !window.SpeechSynthesisUtterance) return; // stays hidden if the browser cannot speak

  var face = box.querySelector(".talker-face");
  var bubble = box.querySelector(".talker-bubble");
  var jaw = box.querySelector(".talker-jaw");
  var mouth = box.querySelector(".talker-mouth");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Each of these counts as one "line"
  var LINES = "h1, h2, h3, p, figcaption, .clock, .stats > div, .result-score";

  var on = true, current = null, reading = null, mouthTimer = 0, bubbleTimer = 0;

  box.hidden = false;
  synth.getVoices(); // some browsers load the voice list only after the first request

  function say(text) {
    bubble.textContent = text;
    bubble.classList.add("show");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { bubble.classList.remove("show"); }, 5000);
  }
  // The chosen language (set by i18n.js); English until another one is picked
  function language() { return window.siteLanguage ? window.siteLanguage.code : "en"; }
  function message(name) {
    var english = { hint: "Click any line and I’ll read it.", on: "Voice on. Click any line.", off: "Voice off." };
    return window.siteLanguage ? window.siteLanguage.talker[name] : english[name];
  }
  say(message("hint"));

  // The device's voices for the chosen language, preferring a male one
  function voices() {
    var code = language();
    var wanted = code === "zh" ? /^(zh[-_](CN|SG)|cmn)/i : new RegExp("^" + code + "([-_]|$)", "i");
    return synth.getVoices().filter(function (v) { return wanted.test(v.lang); });
  }
  function voice() {
    var matching = voices();
    return matching.filter(function (v) {
      return /\bmale\b|david|mark|guy|ryan|george|daniel/i.test(v.name);
    })[0] || matching[0] || null;
  }

  // Turn what is on screen into something that sounds right
  function spoken(element) {
    var joiner = element.matches(".clock, .stats > div, .stats") ? ", " : " ";
    var text = element.innerText
      .trim()
      .replace(/\s*\n+\s*/g, joiner)
      .replace(/(\d+:\d\d):\d\d/g, "$1");
    if (language() !== "en") {
      return text
        .replace(/\d′\d+″/g, "") // the height in centimetres follows
        .replace(/(\d+)\s*\/\s*(\d+)/g, window.siteLanguage.talker.outOf);
    }
    return text
      .replace(/(\d)′(\d+)″/g, "$1 foot $2,")
      .replace(/(\d+)\s*\/\s*(\d+)/g, "$1 out of $2")
      .replace(/\bcm\b/g, "centimetres")
      .replace(/\bkg\b/g, "kilograms")
      .replace(/©/g, "Copyright");
  }

  function setMouth(open) { // open: 0 (closed) to 8, in photo pixels
    jaw.setAttribute("transform", "translate(0 " + open + ")");
    mouth.setAttribute("cy", 326 + open / 2);
    mouth.setAttribute("ry", open / 2);
  }

  // Fahad's own voice: one recording, with the start and end (in seconds) of each part.
  // The numbers match data-voice="..." in index.html. Re-recording means updating these.
  var RECORDING = "voice/fahad.m4a";
  var CLIPS = {
    1: [0, 7.55], 2: [7.9, 11.35], 3: [11.8, 17.3], 4: [17.5, 23.75], 5: [24.1, 32.25],
    6: [32.5, 36], 7: [36.2, 39.6], 8: [39.82, 40.48], 9: [40.5, 41.7], 10: [42.15, 46.6],
    11: [46.68, 51.95], 12: [52.4, 67.4], 13: [67.48, 74.7], 14: [74.78, 81.45]
  };
  var Audio = window.AudioContext || window.webkitAudioContext;
  var audio = null, loaded = {}, source = null, turn = 0;

  function load(url) {
    if (!loaded[url]) {
      loaded[url] = fetch(url)
        .then(function (response) {
          if (!response.ok) throw new Error("Recording not found");
          return response.arrayBuffer();
        })
        .then(function (data) {
          return new Promise(function (done, failed) { audio.decodeAudioData(data, done, failed); });
        });
      loaded[url].catch(function () { delete loaded[url]; }); // try again on the next click
    }
    return loaded[url];
  }

  // English plays part of Fahad's recording. Other languages play an AI-generated clip,
  // voice/<language>/<part>.m4a, made from the words in voice/lines.tsv.
  function play(element) {
    var part = element.getAttribute("data-voice");
    var code = language();
    var clip = CLIPS[part];
    if (!clip || !Audio) return read(element);
    var url = code === "en" ? RECORDING : "voice/" + code + "/" + part + ".m4a";
    stop();
    var mine = turn;
    reading = element;
    element.classList.add("being-read");
    audio = audio || new Audio();
    audio.resume(); // must happen during the click, or phones stay silent
    load(url).then(function (buffer) {
      if (mine !== turn) return; // something else was clicked while this was loading
      var meter = audio.createAnalyser();
      meter.fftSize = 1024;
      source = audio.createBufferSource();
      source.buffer = buffer;
      source.connect(meter);
      meter.connect(audio.destination);
      source.onended = function () { if (mine === turn) stop(); };
      if (code === "en") source.start(0, clip[0], clip[1] - clip[0]);
      else source.start();
      startTalking(meter);
    }, function () {
      if (mine === turn) read(element); // fall back to the device's own voice
    });
  }

  // How wide to open the mouth, from how loud the recording is right now
  function loudness(meter) {
    var wave = new Uint8Array(meter.fftSize), sum = 0;
    meter.getByteTimeDomainData(wave);
    for (var i = 0; i < wave.length; i++) sum += Math.pow((wave[i] - 128) / 128, 2);
    return Math.min(8, Math.sqrt(sum / wave.length) * 60);
  }

  function startTalking(meter) {
    box.classList.add("talking");
    bubble.classList.remove("show");
    clearInterval(mouthTimer);
    if (still.matches) return;
    var closed = false;
    mouthTimer = setInterval(function () {
      closed = !closed;
      setMouth(meter ? loudness(meter) : closed ? 1 : 3 + Math.random() * 5);
    }, meter ? 60 : 110);
  }

  function stop() {
    turn++;
    current = null;
    synth.cancel();
    if (source) { source.onended = null; source.stop(); source = null; }
    clearInterval(mouthTimer);
    setMouth(0);
    box.classList.remove("talking");
    if (reading) reading.classList.remove("being-read");
    reading = null;
  }

  function read(element) {
    var text = spoken(element);
    if (!text) return;
    stop();
    var chosen = voice();
    if (!chosen && language() !== "en" && synth.getVoices().length) return say(message("noVoice"));
    var line = new SpeechSynthesisUtterance(text);
    if (chosen) line.voice = chosen;
    line.lang = chosen ? chosen.lang : document.documentElement.lang;
    line.onstart = function () { if (current === line) startTalking(); };
    line.onend = line.onerror = function () { if (current === line) stop(); };
    current = line;
    reading = element;
    element.classList.add("being-read");
    synth.speak(line);
  }

  document.addEventListener("click", function (event) {
    if (!on || event.target.closest("a, button, dialog, .talker")) return; // links and buttons keep their own job
    if (String(window.getSelection())) return; // the visitor is selecting text
    var element = event.target.closest("[data-voice]") || event.target.closest(LINES);
    if (element) play(element);
  });

  face.addEventListener("click", function () {
    on = !on;
    face.setAttribute("aria-pressed", on);
    if (!on) stop();
    say(message(on ? "on" : "off"));
  });

  var heard = "en";
  document.addEventListener("site-language", function () {
    if (language() === heard) return; // sent again when a font arrives; keep talking
    heard = language();
    stop();
    say(message("hint"));
  });

  window.addEventListener("pagehide", stop);
})();
