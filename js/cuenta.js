// CelestAr · cuenta única (principal). Mismo proyecto Supabase y misma storageKey que Hackatones:
// la sesión vive en localStorage de celestarargentina.github.io, así que ingresar acá = ingresar allá.
// Solo claves públicas (anon). NUNCA pegar la service_role.
(function () {
  "use strict";
  var CFG = {
    URL: "https://gmzngscudijulzodsjcy.supabase.co",
    KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdtem5nc2N1ZGlqdWx6b2RzamN5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4MzcxMTgsImV4cCI6MjExMjQxMzExOH0.b2WXvdI2QzkBDYF09CgnHADfEKjHV2KOtbxnQnb8AdI",
    STORAGE_KEY: "celestar-auth"
  };
  // Para sumar futuras webs: agregar una línea acá (y usar la misma STORAGE_KEY en esa web).
  var SITIOS = [{ nombre: "Hackatones", url: "https://celestarargentina.github.io/celestar-hackatones/" }];
  var TERMINOS = "terminos.html", PRIVACIDAD = "privacidad.html";

  var sb = null, modo = "in";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  var css = "\
.ca-btn{background:#9edbf2;color:#031735;border:0;border-radius:99px;padding:9px 18px;font:inherit;font-weight:700;cursor:pointer;white-space:nowrap}\
.ca-btn:hover{box-shadow:0 4px 14px rgba(158,219,242,.35)}.ca-btn.sec{background:transparent;color:#fff;border:2px solid #9edbf2}\
.ca-user{display:flex;align-items:center;gap:.6rem;color:#fff;font-weight:600;flex-wrap:wrap}.ca-user a{color:#9edbf2}\
.ca-ov{position:fixed;inset:0;background:rgba(3,23,53,.72);display:none;align-items:center;justify-content:center;z-index:200;padding:16px}.ca-ov.on{display:flex}\
.ca-box{background:#fff;color:#09264f;border-radius:20px;padding:24px;max-width:400px;width:100%;max-height:92vh;overflow:auto}\
.ca-box h2{margin:0 0 6px;font-size:1.4rem}.ca-box label{display:block;font-weight:700;margin-top:12px;font-size:.92rem}\
.ca-box input[type=text],.ca-box input[type=email],.ca-box input[type=password]{width:100%;box-sizing:border-box;padding:11px 12px;border:1.5px solid #c8dfeb;border-radius:12px;font:inherit;margin-top:4px}\
.ca-box .chk{display:flex;gap:8px;align-items:flex-start;font-weight:400;font-size:.85rem;margin-top:12px}.ca-box .chk input{margin-top:3px}\
.ca-box .ca-go{background:#062451;color:#fff;border:0;border-radius:99px;padding:12px 22px;font:inherit;font-weight:700;cursor:pointer;margin:16px 8px 0 0;min-height:46px}\
.ca-box .ca-x{background:#fff;color:#062451;border:2px solid #062451;border-radius:99px;padding:10px 20px;font:inherit;font-weight:700;cursor:pointer;margin-top:16px}\
.ca-msg{margin-top:12px;font-size:.9rem;padding:9px 12px;border-radius:10px;display:none}.ca-msg.err{display:block;background:#fde8e8;color:#8a1c1c}.ca-msg.ok{display:block;background:#e3f6ec;color:#14633a}\
.ca-small{font-size:.85rem;margin-top:12px}.ca-small a{color:#0d3f84}";

  function ui() {
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var nav = $("main-nav");
    var slot = document.createElement("div"); slot.id = "ca-slot"; slot.className = "ca-user";
    nav.appendChild(slot);
    var ov = document.createElement("div"); ov.id = "ca-ov"; ov.className = "ca-ov";
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = '<div class="ca-box" id="ca-box"></div>';
    ov.addEventListener("click", function (e) { if (e.target === ov) cerrar(); });
    document.body.appendChild(ov);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") cerrar(); });
  }
  function cerrar() { $("ca-ov").classList.remove("on"); }
  function msg(t, tipo) { var m = $("ca-msg"); if (m) { m.className = "ca-msg " + tipo; m.textContent = t; } }

  function abrir(m) {
    modo = m;
    var up = m === "up", rec = m === "rec", rst = m === "rst";
    var h = rec ? "Nueva contraseña" : rst ? "Recuperar contraseña" : up ? "Crear cuenta CelestAr" : "Ingresar a CelestAr";
    var sub = rec || rst ? "" : '<p class="ca-small" style="margin-top:0">Una sola cuenta para toda la web de CelestAr, incluida Hackatones.</p>';
    var f = "";
    if (up) f += '<label for="ca-n">Nombre</label><input id="ca-n" type="text" maxlength="80" autocomplete="name">';
    if (!rec) f += '<label for="ca-e">Mail</label><input id="ca-e" type="email" autocomplete="email">';
    if (!rst) f += '<label for="ca-p">' + (rec ? "Nueva contraseña" : "Contraseña") + '</label><input id="ca-p" type="password" minlength="8" autocomplete="' + (up || rec ? "new-password" : "current-password") + '">';
    if (up) f += '<label class="chk"><input id="ca-t" type="checkbox"> <span>Leí y acepto los <a href="' + TERMINOS + '" target="_blank" rel="noopener">términos</a> y la <a href="' + PRIVACIDAD + '" target="_blank" rel="noopener">política de privacidad</a>. Si sos menor de 18, registrate con permiso de tu madre, padre o tutor.</span></label>';
    var go = rec ? "Guardar contraseña" : rst ? "Enviar link" : up ? "Crear cuenta" : "Ingresar";
    var pie = rec ? "" : rst ? '<p class="ca-small"><a href="#" data-m="in">Volver a ingresar</a></p>'
      : up ? '<p class="ca-small">¿Ya tenés cuenta? <a href="#" data-m="in">Ingresá</a></p>'
      : '<p class="ca-small">¿No tenés cuenta? <a href="#" data-m="up">Creala acá</a> · <a href="#" data-m="rst">Olvidé mi contraseña</a></p>';
    $("ca-box").innerHTML = "<h2>" + h + "</h2>" + sub + f + '<div id="ca-msg" class="ca-msg" role="status"></div><button class="ca-go" id="ca-go" type="button">' + go + '</button><button class="ca-x" type="button" id="ca-x">Cancelar</button>' + pie;
    $("ca-x").onclick = cerrar; $("ca-go").onclick = enviar;
    Array.prototype.forEach.call($("ca-box").querySelectorAll("[data-m]"), function (a) { a.onclick = function (e) { e.preventDefault(); abrir(a.getAttribute("data-m")); }; });
    $("ca-box").onkeydown = function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT" && e.target.type !== "checkbox") enviar(); };
    $("ca-ov").classList.add("on");
  }

  function enviar() {
    var e = $("ca-e") && $("ca-e").value.trim(), p = $("ca-p") && $("ca-p").value;
    var volver = location.origin + location.pathname;
    var btn = $("ca-go"); btn.disabled = true;
    var fin = function () { btn.disabled = false; };
    var err = function (x) { fin(); msg(x.message === "Invalid login credentials" ? "Mail o contraseña incorrectos" : x.message, "err"); };
    if (modo === "in") {
      if (!e || !p) { fin(); return msg("Completá mail y contraseña", "err"); }
      sb.auth.signInWithPassword({ email: e, password: p }).then(function (r) { if (r.error) throw r.error; fin(); cerrar(); }).catch(err);
    } else if (modo === "up") {
      var n = $("ca-n").value.trim();
      if (!n || !e || !p) { fin(); return msg("Completá nombre, mail y contraseña", "err"); }
      if (p.length < 8) { fin(); return msg("La contraseña debe tener al menos 8 caracteres", "err"); }
      if (!$("ca-t").checked) { fin(); return msg("Tenés que aceptar los términos y la política de privacidad", "err"); }
      sb.auth.signUp({ email: e, password: p, options: { emailRedirectTo: volver, data: { nombre: n, acepto_terminos: true, origen: "principal" } } })
        .then(function (r) { if (r.error) throw r.error; fin(); if (r.data.session) cerrar(); else msg("Listo. Te mandamos un mail para confirmar la cuenta.", "ok"); }).catch(err);
    } else if (modo === "rst") {
      if (!e) { fin(); return msg("Escribí tu mail", "err"); }
      sb.auth.resetPasswordForEmail(e, { redirectTo: volver }).then(function (r) { if (r.error) throw r.error; fin(); msg("Si el mail existe, te mandamos un link.", "ok"); }).catch(err);
    } else if (modo === "rec") {
      if (!p || p.length < 8) { fin(); return msg("La contraseña debe tener al menos 8 caracteres", "err"); }
      sb.auth.updateUser({ password: p }).then(function (r) { if (r.error) throw r.error; fin(); msg("Contraseña actualizada.", "ok"); }).catch(err);
    }
  }

  function pintar(session) {
    var s = $("ca-slot"), u = session && session.user;
    if (!u) { s.innerHTML = '<button class="ca-btn sec" id="ca-in" type="button">Ingresar</button><button class="ca-btn" id="ca-up" type="button">Crear cuenta</button>';
      $("ca-in").onclick = function () { abrir("in"); }; $("ca-up").onclick = function () { abrir("up"); }; return; }
    var nom = (u.user_metadata && u.user_metadata.nombre) || u.email;
    s.innerHTML = "<span>Hola, " + esc(nom) + "</span>" + SITIOS.map(function (x) { return '<a href="' + esc(x.url) + '">' + esc(x.nombre) + "</a>"; }).join(" · ") + '<button class="ca-btn sec" id="ca-out" type="button">Salir</button>';
    $("ca-out").onclick = function () { sb.auth.signOut(); };
  }

  function init() {
    ui();
    var s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
    s.onerror = function () { $("ca-slot").innerHTML = ""; }; // sin librería, la web sigue andando sin login
    s.onload = function () {
      sb = window.supabase.createClient(CFG.URL, CFG.KEY, { auth: { storageKey: CFG.STORAGE_KEY, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
      sb.auth.onAuthStateChange(function (ev, session) { pintar(session); if (ev === "PASSWORD_RECOVERY") abrir("rec"); });
      sb.auth.getSession().then(function (r) { pintar(r.data.session); });
    };
    document.head.appendChild(s);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
