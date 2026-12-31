// Refit chatknop. Laadt alleen als ?chat=1 in de url staat (proefstand) of CHAT_OPEN waar is.
(function () {
  var API = "https://refit-chat.arnoruijzenaars.workers.dev"; // invullen na uitrollen
  var q = new URLSearchParams(location.search);
  if (q.get("chat") === "1") sessionStorage.setItem("refitchat", "1");
  if (!sessionStorage.getItem("refitchat") && !window.CHAT_OPEN) return;
  var L = {
    nl: ["Vragen over Refit?", "Stel je vraag", "Verstuur", "Hoi, waarmee kan ik helpen? Voor prijs en levertijd verwijs ik je naar het contactformulier.", "Het gesprek wordt bewaard.", "Dat lukt nu even niet. Gebruik het contactformulier."],
    en: ["Questions about Refit?", "Ask your question", "Send", "Hi, how can I help? For price and delivery time I will point you to the contact form.", "The conversation is saved.", "That did not work just now. Please use the contact form."],
    de: ["Fragen zu Refit?", "Deine Frage", "Senden", "Hallo, wie kann ich helfen? Für Preis und Lieferzeit verweise ich dich auf das Kontaktformular.", "Das Gespräch wird gespeichert.", "Das hat gerade nicht geklappt. Bitte nutze das Kontaktformular."],
    fr: ["Des questions sur Refit ?", "Posez votre question", "Envoyer", "Bonjour, comment puis-je vous aider ? Pour le prix et le délai, je vous renvoie au formulaire de contact.", "La conversation est enregistrée.", "Cela n'a pas fonctionné. Merci d'utiliser le formulaire de contact."],
    it: ["Domande su Refit?", "Fai la tua domanda", "Invia", "Ciao, come posso aiutarti? Per prezzo e consegna ti indico il modulo di contatto.", "La conversazione viene salvata.", "Non ha funzionato. Usa il modulo di contatto."],
    es: ["¿Preguntas sobre Refit?", "Haz tu pregunta", "Enviar", "Hola, ¿en qué puedo ayudarte? Para precio y plazo de entrega te remito al formulario de contacto.", "La conversación se guarda.", "No ha funcionado. Usa el formulario de contacto."],
    pl: ["Pytania o Refit?", "Zadaj pytanie", "Wyślij", "Cześć, w czym mogę pomóc? W sprawie ceny i terminu dostawy odsyłam do formularza kontaktowego.", "Rozmowa jest zapisywana.", "Nie udało się. Skorzystaj z formularza kontaktowego."]
  };
  var lang = (document.documentElement.lang || "nl").slice(0, 2); var t = L[lang] || L.nl;
  var msgs = [], busy = false, sent = false;
  var css = document.createElement("style");
  css.textContent = "#rc-b{position:fixed;right:16px;bottom:16px;z-index:50;background:#fff;color:#111;border:1px solid #111;padding:10px 14px;font:14px inherit;cursor:pointer}" +
    "#rc-p{position:fixed;right:16px;bottom:16px;z-index:50;width:min(360px,calc(100vw - 32px));height:min(480px,70vh);background:#fff;border:1px solid #111;display:none;flex-direction:column;font:14px/1.4 inherit}" +
    "#rc-m{flex:1;overflow:auto;padding:12px}#rc-m p{margin:0 0 10px}#rc-m .u{text-align:right;color:#555}" +
    "#rc-f{display:flex;border-top:1px solid #111}#rc-f input{flex:1;border:0;padding:10px;font:inherit}#rc-f button{border:0;border-left:1px solid #111;background:#fff;padding:0 12px;font:inherit;cursor:pointer}" +
    "#rc-n{font-size:11px;color:#777;padding:4px 12px}";
  document.head.appendChild(css);
  var b = document.createElement("button"); b.id = "rc-b"; b.textContent = t[0];
  var p = document.createElement("div"); p.id = "rc-p";
  p.innerHTML = '<div id="rc-m"></div><div id="rc-n"></div><form id="rc-f"><input maxlength="500" autocomplete="off"><button>' + t[2] + '</button></form>';
  document.body.appendChild(b); document.body.appendChild(p);
  var m = p.querySelector("#rc-m"), inp = p.querySelector("input"); p.querySelector("#rc-n").textContent = t[4];
  function add(txt, cls) { var e = document.createElement("p"); e.className = cls; e.textContent = txt; m.appendChild(e); m.scrollTop = m.scrollHeight; }
  b.onclick = function () { b.style.display = "none"; p.style.display = "flex"; if (!m.children.length) add(t[3], "a"); inp.focus(); };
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
