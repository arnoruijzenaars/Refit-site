// Refit chatknop, zichtbaar voor iedereen. ?chat=0 in de url verbergt hem.
(function () {
  if (document.getElementById("rc-b")) return; // nooit twee keer laden
  var API = "https://refit-chat.arnoruijzenaars.workers.dev"; // invullen na uitrollen
  var q = new URLSearchParams(location.search);
  if (q.get("chat") === "0") return; // ?chat=0 verbergt de chat (voor proeven)
  var L = {
    nl: ["Vragen over Refit?", "Stel je vraag", "Verstuur", "Hoi, ik ben Rick, de AI assistent van Refit. Ik ken Refit goed, maar ben nog aan het leren. Weet ik het niet, dan stuur ik je vraag door en antwoordt een collega je per mail.", "Het gesprek wordt bewaard.", "Er ging iets mis. Probeer het zo nog eens.", "Er zijn veel berichten verstuurd vanaf jouw verbinding. Probeer het over een uur nog eens."],
    en: ["Questions about Refit?", "Ask your question", "Send", "Hi, I am Rick, the AI assistant of Refit. I know Refit well, but I am still learning. If I do not know, I will pass your question on and a colleague will answer you by email.", "The conversation is saved.", "Something went wrong. Please try again in a moment.", "Many messages were sent from your connection. Please try again in an hour."],
    de: ["Fragen zu Refit?", "Deine Frage", "Senden", "Hallo, ich bin Rick, der KI Assistent von Refit. Ich kenne Refit gut, lerne aber noch. Wenn ich es nicht weiß, leite ich deine Frage weiter und ein Kollege antwortet dir per E-Mail.", "Das Gespräch wird gespeichert.", "Da ist etwas schiefgelaufen. Bitte versuche es gleich noch einmal.", "Von deiner Verbindung wurden viele Nachrichten gesendet. Bitte versuche es in einer Stunde noch einmal."],
    fr: ["Des questions sur Refit ?", "Posez votre question", "Envoyer", "Bonjour, je suis Rick, l'assistant IA de Refit. Je connais bien Refit, mais j'apprends encore. Si je ne sais pas, je transmets votre question et un collègue vous répond par e-mail.", "La conversation est enregistrée.", "Une erreur s'est produite. Merci de réessayer dans un instant.", "Beaucoup de messages ont été envoyés depuis votre connexion. Merci de réessayer dans une heure."],
    it: ["Domande su Refit?", "Fai la tua domanda", "Invia", "Ciao, sono Rick, l'assistente IA di Refit. Conosco bene Refit, ma sto ancora imparando. Se non lo so, inoltro la tua domanda e un collega ti risponde via e-mail.", "La conversazione viene salvata.", "Qualcosa è andato storto. Riprova tra un attimo.", "Da questa connessione sono stati inviati molti messaggi. Riprova tra un'ora."],
    es: ["¿Preguntas sobre Refit?", "Haz tu pregunta", "Enviar", "Hola, soy Rick, el asistente de IA de Refit. Conozco bien Refit, pero sigo aprendiendo. Si no lo sé, reenvío tu pregunta y un compañero te responde por correo.", "La conversación se guarda.", "Algo ha ido mal. Inténtalo de nuevo en un momento.", "Se han enviado muchos mensajes desde tu conexión. Inténtalo de nuevo dentro de una hora."],
    pl: ["Pytania o Refit?", "Zadaj pytanie", "Wyślij", "Cześć, jestem Rick, asystent AI Refit. Dobrze znam Refit, ale wciąż się uczę. Jeśli nie wiem, przekażę pytanie dalej, a kolega odpowie e-mailem.", "Rozmowa jest zapisywana.", "Coś poszło nie tak. Spróbuj za chwilę.", "Z Twojego połączenia wysłano wiele wiadomości. Spróbuj za godzinę."]
  };
  var lang = (document.documentElement.lang || "nl").slice(0, 2); var t = L[lang] || L.nl;
  var CH = { nl: "Chat", en: "Chat", de: "Chat", fr: "Chat", it: "Chat", es: "Chat", pl: "Czat" };
  var ASK = { nl: "Vraag het Rick, onze AI assistent.", en: "Ask Rick, our AI assistant.", de: "Frag Rick, unseren KI Assistenten.", fr: "Demandez à Rick, notre assistant IA.", it: "Chiedi a Rick, il nostro assistente IA.", es: "Pregúntale a Rick, nuestro asistente de IA.", pl: "Zapytaj Ricka, naszego asystenta AI." };
  var SUB = { nl: "AI assistent van Refit", en: "AI assistant of Refit", de: "KI Assistent von Refit", fr: "assistant IA de Refit", it: "assistente IA di Refit", es: "asistente de IA de Refit", pl: "asystent AI Refit" };
  var msgs = [], busy = false, sent = false, greet = null;
  var css = document.createElement("style");
  css.id = "rc-s"; css.textContent =
    "#rc-b,#rc-o,#rc-o *{box-sizing:border-box;font-family:Inter,'Helvetica Neue',Helvetica,Arial,sans-serif}" +
    "#rc-b{position:fixed;right:16px;bottom:16px;z-index:50;background:#fff;color:#0a0a0a;border:1px solid #0a0a0a;border-radius:0;padding:11px 16px;font-size:14px;cursor:pointer;-webkit-appearance:none}" +
    "#rc-o{position:fixed;inset:0;z-index:60;background:rgba(10,10,10,.28);display:none;align-items:center;justify-content:center;padding:12px}" +
    "#rc-p{width:min(440px,100%);height:min(600px,86vh);background:#fff;color:#0a0a0a;border:1px solid #e3e3e3;box-shadow:0 20px 60px rgba(0,0,0,.22);display:flex;flex-direction:column;font-size:15px;line-height:1.5}" +
    "#rc-h{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-bottom:1px solid #e3e3e3}" +
    "#rc-h b{display:block;font-weight:600;font-size:16px;line-height:1.2}#rc-h span{display:block;color:#6f6f6f;font-size:12.5px}" +
    "#rc-x{border:0;background:none;color:#0a0a0a;font-size:26px;line-height:1;width:36px;height:36px;cursor:pointer;padding:0;-webkit-appearance:none}" +
    "#rc-m{flex:1;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:10px}" +
    "#rc-m p{margin:0;padding:10px 13px;max-width:86%;white-space:pre-wrap;overflow-wrap:anywhere}" +
    "#rc-m .a{background:#f4f2ee;align-self:flex-start}#rc-m .u{border:1px solid #0a0a0a;align-self:flex-end;background:#fff}#rc-m .w{color:#6f6f6f}" +
    "#rc-f{display:flex;align-items:center;gap:8px;border-top:1px solid #e3e3e3;padding:6px 8px 6px 16px;margin:0}" +
    "#rc-f input{flex:1;min-width:0;border:0;outline:0;box-shadow:none;background:transparent;padding:12px 0;font:inherit;font-size:16px;color:#0a0a0a;border-radius:0;-webkit-appearance:none}" +
    "#rc-f input::placeholder{color:#9a9a9a}" +
    "#rc-f button{border:0;outline:0;background:none;color:#0a0a0a;font:inherit;font-weight:600;padding:12px;cursor:pointer;-webkit-appearance:none}" +
    "#rc-f button:after{content:' \\2192';color:#B9871A}" +
    "#rc-o button:focus-visible{outline:2px solid #B9871A;outline-offset:-2px}" +
    "#rc-b{display:inline-block}@media(max-width:900px){#rc-b{display:none!important}}" +
    ".rc-t{display:none;align-items:center;gap:6px;border:0;background:none;color:inherit;font:inherit;font-size:14px;cursor:pointer;padding:6px 4px;-webkit-appearance:none}@media(max-width:900px){.rc-t{display:inline-flex}}" +
    ".rc-l{margin:18px 0 0;grid-column:1/-1}.rc-l button{border:0;background:none;color:inherit;font:inherit;cursor:pointer;padding:0;text-decoration:underline;text-decoration-color:#B9871A;text-decoration-thickness:1.5px;text-underline-offset:4px;-webkit-appearance:none}" +
    "#rc-n{font-size:11.5px;color:#9a9a9a;text-align:center;padding:0 16px 10px}";
  document.head.appendChild(css);
  var b = document.createElement("button"); b.id = "rc-b"; b.type = "button"; b.textContent = t[0];
  var o = document.createElement("div"); o.id = "rc-o";
  var p = document.createElement("div"); p.id = "rc-p"; o.appendChild(p);
  p.setAttribute("role", "dialog");
  p.innerHTML = '<div id="rc-h"><div><b>Rick</b><span>' + (SUB[lang] || SUB.nl) + '</span></div><button id="rc-x" type="button" aria-label="Close">\u00d7</button></div><div id="rc-m"></div><form id="rc-f"><input maxlength="500" autocomplete="off" enterkeyhint="send"><button>' + t[2] + '</button></form><div id="rc-n"></div>';
  document.body.appendChild(b); document.body.appendChild(o);
  var m = p.querySelector("#rc-m"), inp = p.querySelector("input"); inp.placeholder = t[1]; p.querySelector("#rc-n").textContent = t[4];
  var BUBBLE = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2.5h12v8H6.5L3.5 13.5v-3H2z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>';
  var trig = [];
  (function () {
    var lg = document.getElementById("lang");
    if (lg && lg.parentNode) { var h = document.createElement("button"); h.type = "button"; h.className = "rc-t"; h.setAttribute("data-rc", "1"); h.innerHTML = BUBBLE + '<span></span>'; lg.parentNode.insertBefore(h, lg); trig.push(["t", h]); }
    [document.querySelector("#vragen .w"), document.querySelector("#contact .quote > div")].forEach(function (host) {
      if (!host) return; var d = document.createElement("p"); d.className = "rc-l"; d.setAttribute("data-rc", "1"); d.innerHTML = '<button type="button"></button>'; host.appendChild(d); trig.push(["l", d.firstChild]);
    });
    trig.forEach(function (x) { x[1].onclick = function () { open(); }; });
  })();
  function apply() {
    lang = (document.documentElement.lang || "nl").slice(0, 2); t = L[lang] || L.nl;
    b.textContent = t[0]; inp.placeholder = t[1]; p.querySelector("#rc-f button").textContent = t[2]; p.querySelector("#rc-n").textContent = t[4];
    p.querySelector("#rc-h span").textContent = SUB[lang] || SUB.nl;
    trig.forEach(function (x) { if (x[0] === "t") x[1].lastChild.textContent = CH[lang] || CH.nl; else x[1].textContent = ASK[lang] || ASK.nl; });
    if (greet && !msgs.length) greet.textContent = t[3]; // begroeting volgt de taal zolang er nog niet gepraat is
  }
  apply();
  new MutationObserver(apply).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  function add(txt, cls) { var e = document.createElement("p"); e.className = cls; e.textContent = txt; m.appendChild(e); m.scrollTop = m.scrollHeight; return e; }
  function open() { b.style.display = "none"; o.style.display = "flex"; if (!m.children.length) greet = add(t[3], "a"); setTimeout(function () { inp.focus(); }, 50); }
  function close() { o.style.display = "none"; b.style.display = ""; }
  b.onclick = open;
  p.querySelector("#rc-x").onclick = close;
  o.onclick = function (e) { if (e.target === o) close(); };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && o.style.display === "flex") close(); });
  p.querySelector("form").onsubmit = function (e) {
    e.preventDefault(); var v = inp.value.trim(); if (!v || busy) return; inp.value = ""; busy = true;
    add(v, "u"); msgs.push({ role: "user", content: v });
    var w = add("\u2026", "a w");
    fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: msgs, lang: lang }) })
      .then(function (r) { if (r.status === 429) { var e = new Error("limit"); e.limit = 1; throw e; } return r.json(); })
      .then(function (d) { if (!d.reply) throw 0; msgs.push({ role: "assistant", content: d.reply }); w.className = "a"; w.textContent = d.reply; })
      .catch(function (err) { msgs.pop(); w.className = "a"; w.textContent = err && err.limit ? t[6] : t[5]; })
      .then(function () { busy = false; m.scrollTop = m.scrollHeight; inp.focus(); });
  };
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState !== "hidden" || sent || !msgs.length || msgs[msgs.length - 1].role !== "assistant") return;
    sent = true;
    var out = msgs.concat([{ role: "user", content: "(einde gesprek)" }]);
    navigator.sendBeacon(API, new Blob([JSON.stringify({ messages: out, done: true })], { type: "text/plain" }));
  });
})();
