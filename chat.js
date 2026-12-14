// Chat client for /api/chat. Needs #chatLog, #chatForm, #chatInput, #chatSend,
// #chatReset, #chatCount and an optional #chatSuggest holding [data-chip]
// buttons. Model output is untrusted: it's HTML-escaped before the small
// markdown subset below is applied.
(function () {
  "use strict";

  var log = document.getElementById("chatLog");
  var form = document.getElementById("chatForm");
  var input = document.getElementById("chatInput");
  var sendBtn = document.getElementById("chatSend");
  var resetBtn = document.getElementById("chatReset");
  var count = document.getElementById("chatCount");
  var suggest = document.getElementById("chatSuggest");
  if (!log || !form || !input || !sendBtn) return;

  var MAX_CHARS = 500;
  var SIG_MARK = "\u001e"; // server appends this + a signature to each real reply
  var EMAIL = "batra7@wisc.edu";
  var history = []; // [{ role, content, sig? }]
  var controller = null;

  // ---------- safe markdown ----------
  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function inline(s) {
    // s is already escaped.
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, text, url) {
      var raw = url.replace(/&amp;/g, "&");
      if (!/^(https?:\/\/|mailto:|#)/i.test(raw)) return text;
      var ext = /^https?:/i.test(raw) ? ' target="_blank" rel="noopener noreferrer"' : "";
      return '<a href="' + escapeHtml(raw) + '"' + ext + ">" + text + "</a>";
    });
    s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,;:!?])/g,
      '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>');
    s = s.replace(/(^|[\s(])([\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,})/gi, '$1<a href="mailto:$2">$2</a>');
    return s;
  }

  function renderMarkdown(md) {
    var html = "", list = null, para = [];
    function flushPara() { if (para.length) html += "<p>" + inline(para.join(" ")) + "</p>"; para = []; }
    function closeList() { if (list) html += "</" + list + ">"; list = null; }
    escapeHtml(md).split("\n").forEach(function (line) {
      var ul = line.match(/^\s*[-*•]\s+(.*)/);
      var ol = line.match(/^\s*\d+[.)]\s+(.*)/);
      if (ul || ol) {
        flushPara();
        var type = ul ? "ul" : "ol";
        if (list !== type) { closeList(); html += "<" + type + ">"; list = type; }
        html += "<li>" + inline((ul || ol)[1]) + "</li>";
      } else if (!line.trim()) {
        flushPara(); closeList();
      } else {
        closeList();
        para.push(line.replace(/^#+\s*/, ""));
      }
    });
    flushPara(); closeList();
    return html;
  }

  // ---------- view ----------
  function addTurn(role) {
    var el = document.createElement("div");
    el.className = "turn turn--" + role;
    el.innerHTML = '<span class="turn-label">' + (role === "agent" ? "Agent" : "You") + '</span><div class="turn-body"></div>';
    log.hidden = false;
    log.appendChild(el);
    if (suggest) suggest.hidden = true;
    if (resetBtn) resetBtn.hidden = false;
    return el;
  }

  // The thread scrolls inside its own box, so the page never jumps.
  function nearBottom() {
    return log.scrollHeight - log.scrollTop - log.clientHeight < 60;
  }
  function scrollDown() {
    log.scrollTop = log.scrollHeight;
  }

  function setStreaming(on) {
    sendBtn.textContent = on ? "Stop" : "Send";
    sendBtn.setAttribute("aria-label", on ? "Stop the reply" : "Send question");
    sendBtn.classList.toggle("is-stop", on);
    form.classList.toggle("is-busy", on);
    updateState();
  }

  function updateState() {
    var len = input.value.length;
    if (count) {
      count.hidden = len < MAX_CHARS - 100;
      count.textContent = (MAX_CHARS - len) + " characters left";
    }
    sendBtn.disabled = !controller && !input.value.trim();
  }

  function autosize() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 180) + "px";
  }

  // ---------- send ----------
  async function send(text) {
    text = text.trim().slice(0, MAX_CHARS);
    if (!text || controller) return;

    addTurn("user").querySelector(".turn-body").textContent = text;
    history.push({ role: "user", content: text });
    input.value = "";
    autosize();

    var agent = addTurn("agent");
    var body = agent.querySelector(".turn-body");
    body.innerHTML = '<span class="typing" role="status" aria-label="Agent is replying"><i></i><i></i><i></i></span>';
    agent.classList.add("is-streaming");
    scrollDown();

    controller = new AbortController();
    setStreaming(true);

    var raw = "", ok = false, stopped = false;
    try {
      var res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-10) }),
        signal: controller.signal,
      });
      ok = res.ok;
      var reader = res.body.getReader();
      var decoder = new TextDecoder();
      for (;;) {
        var chunk = await reader.read();
        if (chunk.done) break;
        raw += decoder.decode(chunk.value, { stream: true });
        var stick = nearBottom();
        body.innerHTML = renderMarkdown(raw.split(SIG_MARK)[0]);
        if (stick) scrollDown();
      }
    } catch (e) {
      stopped = e && e.name === "AbortError";
    }

    var parts = raw.split(SIG_MARK);
    var reply = parts[0].trim();
    var sig = parts[1];
    agent.classList.remove("is-streaming");

    if (ok && sig && !stopped) {
      history.push({ role: "assistant", content: reply, sig: sig });
      body.innerHTML = renderMarkdown(reply);
    } else {
      // Not a complete, signed reply: drop the question from history so the
      // next one starts clean, and show what happened.
      history.pop();
      if (stopped && reply) {
        body.innerHTML = renderMarkdown(reply);
        body.insertAdjacentHTML("beforeend", '<p class="turn-note">Stopped. This reply won\'t be used as context.</p>');
      } else {
        agent.classList.add("turn--notice");
        body.innerHTML = renderMarkdown(stopped ? "Stopped." :
          reply || "My agent couldn't be reached. Check your connection and try again, or email me at " + EMAIL + ".");
      }
    }

    controller = null;
    setStreaming(false);
    if (nearBottom()) scrollDown();
    if (window.matchMedia("(hover: hover)").matches) input.focus();
  }

  function reset() {
    if (controller) controller.abort();
    history = [];
    log.innerHTML = "";
    log.hidden = true;
    if (suggest) suggest.hidden = false;
    if (resetBtn) resetBtn.hidden = true;
    input.value = "";
    autosize();
    updateState();
    input.focus();
  }

  // ---------- events ----------
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (controller) controller.abort();
    else send(input.value);
  });

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      if (!controller) send(input.value);
    }
  });

  input.addEventListener("input", function () { autosize(); updateState(); });

  if (resetBtn) resetBtn.addEventListener("click", reset);

  document.querySelectorAll("[data-chip]").forEach(function (chip) {
    chip.addEventListener("click", function () { send(chip.textContent); });
  });

  input.setAttribute("maxlength", String(MAX_CHARS));

  // A link like /?ask=...#agent (e.g. from a research article) pre-fills the
  // question. It is not sent automatically: the visitor presses Send.
  var asked = new URLSearchParams(location.search).get("ask");
  if (asked) {
    input.value = asked.slice(0, MAX_CHARS);
    autosize();
    input.focus({ preventScroll: true });
  }
  updateState();
})();
