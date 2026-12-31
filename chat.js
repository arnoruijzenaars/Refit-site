// Refit chatknop. Laadt alleen als ?chat=1 in de url staat (proefstand) of CHAT_OPEN waar is.
(function () {
  var API = "https://refit-chat.arnoruijzenaars.workers.dev"; // invullen na uitrollen
  var q = new URLSearchParams(location.search);
  if (q.get("chat") === "1") sessionStorage.setItem("refitchat", "1");
  if (!sessionStorage.getItem("refitchat") && !window.CHAT_OPEN) return;
  var L = {
    nl: ["Vragen over Refit?", "Stel je vraag", "Verstuur", "Hoi, ik ben Rick, de AI assistent van Refit. Ik ken Refit goed, maar ben nog aan het leren. Weet ik het niet, dan stuur ik je vraag door en antwoordt een collega je per mail.", "Het gesprek wordt bewaard.", "Dat lukt nu even niet. Probeer het later nog eens."],
    en: ["Questions about Refit?", "Ask your question", "Send", "Hi, I am Rick, the AI assistant of Refit. I know Refit well, but I am still learning. If I do not know, I will pass your question on and a colleague will answer you by email.", "The conversation is saved.", "That did not work just now. Please try again later."],
    de: ["Fragen zu Refit?", "Deine Frage", "Senden", "Hallo, ich bin Rick, der KI Assistent von Refit. Ich kenne Refit gut, lerne aber noch. Wenn ich es nicht weiß, leite ich deine Frage weiter und ein Kollege antwortet dir per E-Mail.", "Das Gespräch wird gespeichert.", "Das hat gerade nicht geklappt. Bitte versuche es später noch einmal."],
    fr: ["Des questions sur Refit ?", "Posez votre question", "Envoyer", "Bonjour, je suis Rick, l'assistant IA de Refit. Je connais bien Refit, mais j'apprends encore. Si je ne sais pas, je transmets votre question et un collègue vous répond par e-mail.", "La conversation est enregistrée.", "Cela n'a pas fonctionné. Merci de réessayer plus tard."],
    it: ["Domande su Refit?", "Fai la tua domanda", "Invia", "Ciao, sono Rick, l'assistente IA di Refit. Conosco bene Refit, ma sto ancora imparando. Se non lo so, inoltro la tua domanda e un collega ti risponde via e-mail.", "La conversazione viene salvata.", "Non ha funzionato. Riprova più tardi."],
    es: ["¿Preguntas sobre Refit?", "Haz tu pregunta", "Enviar", "Hola, soy Rick, el asistente de IA de Refit. Conozco bien Refit, pero sigo aprendiendo. Si no lo sé, reenvío tu pregunta y un compañero te responde por correo.", "La conversación se guarda.", "No ha funcionado. Inténtalo de nuevo más tarde."],
    pl: ["Pytania o Refit?", "Zadaj pytanie", "Wyślij", "Cześć, jestem Rick, asystent AI Refit. Dobrze znam Refit, ale wciąż się uczę. Jeśli nie wiem, przekażę pytanie dalej, a kolega odpowie e-mailem.", "Rozmowa jest zapisywana.", "Nie udało się. Spróbuj ponownie później."]
  };
  var lang = (document.documentElement.lang || "nl").slice(0, 2); var t = L[lang] || L.nl;
  var msgs = [], busy = false, sent = false;
  var css = document.createElement("style");
  css.textContent = "#rc-b{position:fixed;right:16px;bottom:16px;z-index:50;background:#fff;color:#111;border:1px solid #111;padding:10px 14px;font:14px inherit;cursor:pointer}" +
    "#rc-o{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.35);display:none;align-items:center;justify-content:center}" +
    "#rc-p{width:min(440px,calc(100vw - 32px));height:min(560px,80vh);background:#fff;color:#111;border:1px solid #111;display:flex;flex-direction:column;font:15px/1.45 inherit}" +
    "#rc-h{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #111;padding:8px 12px}#rc-x{border:0;background:none;color:#111;font:20px inherit;cursor:pointer}" +
    "#rc-m{flex:1;overflow:auto;padding:12px}#rc-m p{margin:0 0 10px}#rc-m .u{text-align:right;color:#555}" +
    "#rc-f{display:flex;border-top:1px solid #111}#rc-f input{flex:1;min-width:0;border:0;padding:12px;font:inherit;font-size:16px;color:#111;background:#fff;border-radius:0}#rc-f button{border:0;border-left:1px solid #111;background:#fff;color:#111;padding:0 14px;font:inherit;cursor:pointer;-webkit-appearance:none;border-radius:0}" +
    "#rc-n{font-size:11px;color:#777;padding:4px 12px}";
  document.head.appendChild(css);
  var b = document.createElement("button"); b.id = "rc-b"; b.textContent = t[0];
  var o = document.createElement("div"); o.id = "rc-o";
  var p = document.createElement("div"); p.id = "rc-p"; o.appendChild(p);
  p.innerHTML = '<div id="rc-h"><span>' + t[0] + '</span><button id="rc-x" type="button" aria-label="Close">×</button></div><div id="rc-m"></div><div id="rc-n"></div><form id="rc-f"><input maxlength="500" autocomplete="off"><button>' + t[2] + '</button></form>';
  document.body.appendChild(b); document.body.appendChild(o);
  var m = p.querySelector("#rc-m"), inp = p.querySelector("input"); p.querySelector("#rc-n").textContent = t[4];
  function add(txt, cls) { var e = document.createElement("p"); e.className = cls; e.textContent = txt; m.appendChild(e); m.scrollTop = m.scrollHeight; }
  b.onclick = function () { b.style.display = "none"; o.style.display = "flex"; if (!m.children.length) add(t[3], "a"); inp.focus(); };
  p.querySelector("#rc-x").onclick = function () { o.style.display = "none"; b.style.display = ""; };
  p.querySelector("form").onsubmit = function (e) {
    e.preventDefault(); var v = inp.value.trim(); if (!v || busy) return; inp.value = ""; busy = true;
    add(v, "u"); msgs.push({ role: "user", content: v });
    fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: msgs }) })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (!d.reply) throw 0; msgs.push({ role: "assistant", content: d.reply }); add(d.reply, "a"); })
      .catch(function () { msgs.pop(); add(t[5], "a"); })
      .then(function () { busy = false; });
  };
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState !== "hidden" || sent || !msgs.length || msgs[msgs.length - 1].role !== "assistant") return;
    sent = true; // transcript naar Arno; de laatste bot reactie wordt weggelaten omdat de server een bezoekerbericht als laatste eist
    var out = msgs.concat([{ role: "user", content: "(einde gesprek)" }]);
    navigator.sendBeacon(API, new Blob([JSON.stringify({ messages: out, done: true })], { type: "text/plain" }));
  });
})();
