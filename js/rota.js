(function() {
  "use strict";
  var d = document, HERR = d.documentElement.dataset.herr;
  function T(s) {
    return window.TR ? window.TR(s) : s;
  }
  function azar(n) {
    var a = new Uint32Array(1), lim = Math.floor(4294967296 / n) * n, x;
    do {
      crypto.getRandomValues(a);
      x = a[0];
    } while (x >= lim);
    return x % n;
  }
  function mezclar(l) {
    l = l.slice();
    for (var i = l.length - 1; i > 0; i--) {
      var j = azar(i + 1), t = l[i];
      l[i] = l[j];
      l[j] = t;
    }
    return l;
  }
  function renglones(t) {
    return t.split(/\r?\n/).map(function(x) {
      return x.trim();
    }).filter(Boolean).slice(0, 500);
  }
  var op = {
    sale: "si",
    cantidad: 1,
    duracion: 5,
    sonido: "si",
    festejo: "si",
    misterio: "no",
    equipos: 2,
    modo: "equipos",
    cats: "no",
    ganadores: 1,
    suplentes: 0,
    repetidos: "uno"
  };
  d.querySelectorAll(".desp").forEach(function(dp) {
    if (!dp.querySelector(".desp-boton")) return;
    Signo.desp(dp, function(v) {
      op[dp.dataset.op] = isNaN(v) ? v : Number(v);
      if (window.alCambiarOpcion) alCambiarOpcion();
    });
  });
  var qrLib = null;
  window.RotaQR = function(caja, texto, rotulo) {
    qrLib = qrLib || new Promise(function(ok) {
      var s = d.createElement("script");
      s.src = "/vendor/qrcode.js";
      s.onload = ok;
      d.head.appendChild(s);
    });
    return qrLib.then(function() {
      var q = window.qrcode(0, "H");
      q.addData(unescape(encodeURIComponent(texto)));
      q.make();
      var C = 6, M = 3, n = q.getModuleCount(), t = n * C + 2 * M, P = n * C * .22 * 1.24, g = .35 * C, cx = t / 2;
      caja.innerHTML = q.createSvgTag({
        cellSize: C,
        margin: M,
        scalable: true
      });
      var svg = caja.querySelector("svg");
      if (svg) {
        svg.setAttribute("role", "img");
        svg.setAttribute("aria-label", rotulo || T("Código QR"));
        svg.insertAdjacentHTML("beforeend", '<circle cx="' + cx + '" cy="' + cx + '" r="' + (P / 2 - g / 2) + '" fill="#FFFFFF" stroke="#000000" stroke-width="' + g + '"/>' + '<clipPath id="' + caja.id + '-logo"><circle cx="' + cx + '" cy="' + cx + '" r="' + (P / 2 - g) + '"/></clipPath>' + '<image href="/img/thormakk-qr.png" x="' + (cx - (P / 2 - g)) + '" y="' + (cx - (P / 2 - g)) + '" width="' + (P - 2 * g) + '" height="' + (P - 2 * g) + '" preserveAspectRatio="xMidYMid meet" clip-path="url(#' + caja.id + '-logo)"/>');
      }
    });
  };
  function confeti(colores) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var c = d.createElement("canvas"), x = c.getContext("2d"), W = innerWidth, H = innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
    c.width = W * dpr;
    c.height = H * dpr;
    c.className = "confeti";
    x.scale(dpr, dpr);
    (d.fullscreenElement || d.body).appendChild(c);
    var ps = [];
    for (var i = 0; i < 140; i++) ps.push({
      x: W / 2 + (Math.random() - .5) * W * .3,
      y: H * .35,
      vx: (Math.random() - .5) * 14,
      vy: -Math.random() * 14 - 4,
      r: Math.random() * Math.PI,
      vr: (Math.random() - .5) * .3,
      w: 6 + Math.random() * 6,
      h: 3 + Math.random() * 4,
      col: colores[i % colores.length]
    });
    var t0 = performance.now();
    (function cuadro(t) {
      var e = (t - t0) / 1e3;
      x.clearRect(0, 0, W, H);
      ps.forEach(function(p) {
        p.vy += .35;
        p.vx *= .99;
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        x.save();
        x.globalAlpha = Math.max(0, 1 - e / 2.6);
        x.translate(p.x, p.y);
        x.rotate(p.r);
        x.fillStyle = p.col;
        x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        x.restore();
      });
      if (e < 2.6) requestAnimationFrame(cuadro); else c.remove();
    })(t0);
  }
  var cv = d.getElementById("r-canvas");
  if (cv) {
    var g = cv.getContext("2d"), ta = d.getElementById("r-opciones"), bGirar = d.getElementById("r-girar"), res = d.getElementById("r-resultado"), gan = d.getElementById("r-ganador"), cuenta = d.getElementById("r-cuenta");
    var PALETAS = [ [ "Tinta y ámbar", [ "#2A2723", "#C98A2E", "#4A433A", "#E2B676", "#6B4A1F", "#9C6B2E" ] ], [ "Colores vivos", [ "#D62828", "#F77F00", "#1D70B8", "#FCBF49", "#2A9D8F", "#7B2CBF" ] ], [ "Colores sobrios", [ "#1F3A5F", "#C98A2E", "#25503A", "#B8A27A", "#6E1E2B", "#4E5D6C" ] ], [ "Pastel", [ "#D9E6F2", "#F2E2C4", "#D8EBDD", "#F1D9DE", "#E3DCF0", "#F5E7CC" ] ] ];
    var paleta = PALETAS[1][1], pi = 1, giro = 0, girando = false, items = [], gana = null, extra = [];
    var NOMBRES = !!cv.closest("[data-nombres]"), todos = [], pendientes = [];
    var tipo = d.getElementById("r-tipo"), bReponer = d.getElementById("r-reponer");
    function quedan() {
      var l = renglones(ta.value);
      pendientes.forEach(function(p) {
        var i = l.indexOf(p);
        if (i >= 0) l.splice(i, 1);
      });
      return l;
    }
    function aplicarPendientes() {
      if (!pendientes.length) return;
      ta.value = quedan().join("\n");
      pendientes = [];
    }
    var puntero = d.getElementById("r-puntero"), tilt = 0, tiltVel = 0, tiltAnim = 0;
    function tarta(l) {
      return "conic-gradient(" + l.map(function(c, i) {
        return c + " " + i * 60 + "deg " + (i + 1) * 60 + "deg";
      }).join(",") + ")";
    }
    var caja = d.querySelector('[data-color="paleta"]');
    if (caja) Signo.muestras(caja, PALETAS.map(function(p) {
      return [ T(p[0]), tarta(p[1]) ];
    }), tarta(PALETAS[1][1]), function(c) {
      PALETAS.forEach(function(p, i) {
        if (tarta(p[1]) === c) {
          paleta = p[1];
          pi = i;
        }
      });
      dibujar();
    });
    function claro(hex) {
      var n = parseInt(hex.slice(1), 16), r = n >> 16, gg = n >> 8 & 255, b = n & 255;
      return (r * 299 + gg * 587 + b * 114) / 1e3 > 150;
    }
    function oscuro() {
      return d.documentElement.dataset.tema === "tinta";
    }
    function dibujar() {
      items = renglones(ta.value);
      if (!items.length) items = [ T("Escribí opciones") ];
      var n = items.length, W = cv.width, c = W / 2, Rout = W * .478, aro = W * .029, R = Rout - aro, paso = 2 * Math.PI / n, osc = oscuro();
      g.clearRect(0, 0, W, W);
      g.save();
      g.shadowColor = osc ? "rgba(0,0,0,.55)" : "rgba(42,39,35,.28)";
      g.shadowBlur = W * .055;
      g.shadowOffsetY = W * .024;
      g.beginPath();
      g.arc(c, c, Rout, 0, 7);
      g.fillStyle = osc ? "#151310" : "#2A2723";
      g.fill();
      g.restore();
      var ga = g.createLinearGradient(0, c - Rout, 0, c + Rout);
      ga.addColorStop(0, osc ? "#4D463D" : "#3D3730");
      ga.addColorStop(1, osc ? "#26221D" : "#1A1815");
      g.beginPath();
      g.arc(c, c, Rout, 0, 7);
      g.fillStyle = ga;
      g.fill();
      g.beginPath();
      g.arc(c, c, Rout - 2, 0, 7);
      g.strokeStyle = "rgba(232,184,120,.35)";
      g.lineWidth = 2;
      g.stroke();
      for (var i = 0; i < n; i++) {
        var a0 = giro - Math.PI / 2 + i * paso, col = paleta[i % paleta.length];
        if (n % paleta.length === 1 && i === n - 1) col = paleta[1];
        g.beginPath();
        g.moveTo(c, c);
        g.arc(c, c, R, a0, a0 + paso);
        g.closePath();
        g.fillStyle = col;
        g.fill();
        if (gana !== null && i !== gana && extra.indexOf(i) < 0) {
          g.fillStyle = osc ? "rgba(20,18,15,.55)" : "rgba(242,239,232,.55)";
          g.fill();
        }
        g.strokeStyle = osc ? "rgba(0,0,0,.35)" : "rgba(255,253,248,.7)";
        g.lineWidth = 2.5;
        g.stroke();
        var tc = claro(col) ? "#2A2723" : "#FFFDF8";
        if (op.misterio === "si") {
          var am = a0 + paso / 2, rr = R * .66;
          g.font = "400 " + Math.max(24, Math.min(66, paso * R * .5)) + "px 'Instrument Serif', serif";
          g.fillStyle = tc;
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText("?", c + Math.cos(am) * rr, c + Math.sin(am) * rr);
          continue;
        }
        g.save();
        g.translate(c, c);
        g.rotate(a0 + paso / 2);
        var fs = Math.max(16, Math.min(56, paso * R * .42));
        g.font = "400 " + fs + "px 'Instrument Serif', serif";
        g.fillStyle = tc;
        g.textBaseline = "middle";
        var t = items[i], max = R - W * .14;
        while (t.length > 1 && g.measureText(t).width > max) t = t.slice(0, -2) + "…";
        var medio = ((a0 + paso / 2) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
        if (medio > Math.PI / 2 && medio < 3 * Math.PI / 2) {
          g.rotate(Math.PI);
          g.textAlign = "left";
          g.fillText(t, -(R - 30), 2);
        } else {
          g.textAlign = "right";
          g.fillText(t, R - 30, 2);
        }
        g.restore();
      }
      if (gana !== null) [ gana ].concat(extra).forEach(function(q) {
        if (q >= n) return;
        var g0 = giro - Math.PI / 2 + q * paso;
        g.beginPath();
        g.moveTo(c, c);
        g.arc(c, c, R, g0, g0 + paso);
        g.closePath();
        g.strokeStyle = "#E8B878";
        g.lineWidth = 7;
        g.stroke();
      });
      var lz = g.createRadialGradient(c - R * .29, c - R * .49, R * .1, c, c, R);
      lz.addColorStop(0, "rgba(255,255,255,.22)");
      lz.addColorStop(.55, "rgba(255,255,255,0)");
      lz.addColorStop(1, "rgba(0,0,0,.16)");
      g.beginPath();
      g.arc(c, c, R, 0, 7);
      g.fillStyle = lz;
      g.fill();
      g.beginPath();
      g.arc(c, c, R, 0, 7);
      g.strokeStyle = "rgba(0,0,0,.25)";
      g.lineWidth = 3;
      g.stroke();
      if (n > 1) for (var k = 0; k < n; k++) {
        var a = giro - Math.PI / 2 + k * paso, x = c + Math.cos(a) * (R + aro / 2), y = c + Math.sin(a) * (R + aro / 2), rp = Math.max(4, Math.min(8.5, aro * .33));
        var pg = g.createRadialGradient(x - rp * .35, y - rp * .35, 1, x, y, rp + 1);
        pg.addColorStop(0, "#FFF1D6");
        pg.addColorStop(.45, "#E2B676");
        pg.addColorStop(1, "#8A5A1C");
        g.beginPath();
        g.arc(x, y, rp, 0, 7);
        g.fillStyle = pg;
        g.fill();
      }
      if (cuenta) cuenta.textContent = n === 1 && !renglones(ta.value).length ? "" : n === 1 ? T("1 opción") : T("{0} opciones").replace("{0}", n);
      if (NOMBRES) {
        var q = quedan().length, faltan = todos.length && q < todos.length;
        if (faltan && cuenta) cuenta.textContent = T("Quedan {0} de {1}").replace("{0}", q).replace("{1}", todos.length);
        if (bReponer) bReponer.hidden = !faltan;
      }
    }
    new MutationObserver(dibujar).observe(d.documentElement, {
      attributes: true,
      attributeFilter: [ "data-tema" ]
    });
    function golpe(fuerza) {
      if (!puntero) return;
      tiltVel -= fuerza;
      if (!tiltAnim) tiltAnim = requestAnimationFrame(function mover() {
        tiltVel += -tilt * .28;
        tiltVel *= .62;
        tilt += tiltVel;
        tilt = Math.max(-28, Math.min(6, tilt));
        puntero.style.transform = "rotate(" + tilt.toFixed(2) + "deg)";
        if (Math.abs(tilt) > .05 || Math.abs(tiltVel) > .05) tiltAnim = requestAnimationFrame(mover); else {
          tiltAnim = 0;
          tilt = 0;
          puntero.style.transform = "";
        }
      });
    }
    var audio = null;
    function clic() {
      if (op.sonido !== "si") return;
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext);
        var o = audio.createOscillator(), v = audio.createGain();
        o.frequency.value = 1400;
        v.gain.setValueAtTime(.08, audio.currentTime);
        v.gain.exponentialRampToValueAtTime(1e-4, audio.currentTime + .04);
        o.connect(v);
        v.connect(audio.destination);
        o.start();
        o.stop(audio.currentTime + .05);
      } catch (e) {}
    }
    function mostrarSalidos(l, sinSorteo) {
      if (tipo) tipo.textContent = l.length > 1 ? T("Salieron") : T("Salió");
      gan.textContent = l.join("\n");
      res.hidden = false;
      l.forEach(historial);
      if (NOMBRES && op.sale === "si") pendientes = l.slice();
      ajustarOtra();
    }
    var bOtra = d.getElementById("r-otra"), otraTxt = bOtra ? bOtra.textContent : "", otraRepone = false;
    function ajustarOtra() {
      otraRepone = !!(NOMBRES && bReponer && todos.length && op.sale === "si" && !quedan().length);
      if (bOtra) bOtra.textContent = otraRepone ? bReponer.textContent : otraTxt;
    }
    function reponer() {
      ta.value = todos.join("\n");
      pendientes = [];
      res.hidden = true;
      gana = null;
      extra = [];
      dibujar();
      ajustarOtra();
    }
    function girar() {
      if (girando) return;
      if (NOMBRES) {
        aplicarPendientes();
        items = renglones(ta.value);
        if (!items.length && todos.length) {
          gana = null;
          extra = [];
          dibujar();
          if (tipo) tipo.textContent = T("Ya salieron todos.");
          gan.textContent = "";
          res.hidden = false;
          return;
        }
        var pide = op.cantidad | 0 || 1;
        if (items.length && items.length <= pide && (items.length > 1 || todos.length > 1)) {
          gana = 0;
          extra = items.map(function(_, i) {
            return i;
          }).slice(1);
          mostrarSalidos(items.slice(), true);
          dibujar();
          return;
        }
      }
      items = renglones(ta.value);
      if (items.length < 2) {
        ta.focus();
        return;
      }
      girando = true;
      bGirar.disabled = true;
      bGirar.classList.add("girando");
      res.hidden = true;
      gana = null;
      extra = [];
      var n = items.length, paso = 2 * Math.PI / n, elegido = azar(n);
      var dentro = (.2 + Math.random() * .6) * paso;
      var objetivo = -(elegido * paso + dentro), vueltas = 2 * Math.PI * (op.duracion + 2);
      var desde = giro, hasta = desde - vueltas - ((desde - objetivo) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
      var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
      var dur = (quieto ? 1.2 : op.duracion) * 1e3, t0 = performance.now(), ult = Math.floor(desde / paso), antes = desde;
      (function paso1(t) {
        var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
        giro = desde + (hasta - desde) * e;
        dibujar();
        var k = Math.floor(giro / paso);
        if (k !== ult) {
          ult = k;
          clic();
          if (!quieto) golpe(Math.min(22, 6 + Math.abs(giro - antes) * 60));
        }
        antes = giro;
        if (p < 1) return requestAnimationFrame(paso1);
        var t1 = performance.now(), amp = quieto ? 0 : paso * .06;
        (function asentar(t2) {
          var s2 = t2 - t1;
          giro = hasta + amp * Math.exp(-s2 / 130) * Math.sin(s2 / 55);
          dibujar();
          if (s2 < 520 && amp) return requestAnimationFrame(asentar);
          giro = hasta;
          gana = elegido;
          dibujar();
          girando = false;
          bGirar.disabled = false;
          bGirar.classList.remove("girando");
          var cant = NOMBRES ? Math.min(op.cantidad | 0 || 1, items.length) : 1;
          var punta = elegido * paso + dentro, vuelta = 2 * Math.PI;
          extra = items.map(function(_, i) {
            var dd = ((i + .5) * paso - punta) % vuelta;
            if (dd < 0) dd += vuelta;
            return {
              i: i,
              d: Math.min(dd, vuelta - dd)
            };
          }).filter(function(o) {
            return o.i !== elegido;
          }).sort(function(x, y) {
            return x.d - y.d;
          }).slice(0, cant - 1).map(function(o) {
            return o.i;
          });
          gan.dataset.i = elegido;
          dibujar();
          gan.animate && !quieto && gan.animate([ {
            opacity: 0,
            transform: "translateY(8px) scale(.96)"
          }, {
            opacity: 1,
            transform: "none"
          } ], {
            duration: 460,
            easing: "cubic-bezier(.22,.8,.25,1)"
          });
          mostrarSalidos([ elegido ].concat(extra).map(function(i) {
            return items[i];
          }));
          dibujar();
          if (op.festejo === "si") confeti(paleta.concat([ "#B8741A", "#E8B878" ]));
          if (!d.fullscreenElement) res.scrollIntoView({
            block: "nearest",
            behavior: "smooth"
          });
        })(t1);
      })(t0);
    }
    bGirar.addEventListener("click", girar);
    if (bOtra) bOtra.addEventListener("click", function() {
      if (otraRepone) reponer(); else girar();
    });
    var bQuitar = d.getElementById("r-quitar");
    if (bQuitar) bQuitar.addEventListener("click", function() {
      var l = renglones(ta.value), i = l.indexOf(gan.textContent);
      if (i >= 0) l.splice(i, 1);
      ta.value = l.join("\n");
      gana = null;
      dibujar();
      girar();
    });
    ta.addEventListener("input", function() {
      res.hidden = true;
      gana = null;
      extra = [];
      if (NOMBRES) {
        todos = renglones(ta.value);
        pendientes = [];
      }
      dibujar();
      guardarLista();
    });
    function bot(id, f) {
      var b = d.getElementById(id);
      if (b) b.addEventListener("click", function() {
        aplicarPendientes();
        ta.value = f(renglones(ta.value)).join("\n");
        if (NOMBRES && id === "r-vaciar") todos = [];
        res.hidden = true;
        gana = null;
        extra = [];
        dibujar();
        guardarLista();
      });
    }
    if (bReponer) bReponer.addEventListener("click", reponer);
    var bOrden = d.getElementById("r-orden"), oCaja = d.getElementById("r-orden-caja"), oLista = d.getElementById("r-orden-lista");
    if (bOrden && oCaja) {
      bOrden.addEventListener("click", function() {
        var l = quedan();
        if (!l.length) {
          ta.focus();
          return;
        }
        oLista.innerHTML = "";
        mezclar(l).forEach(function(t) {
          var li = d.createElement("li");
          li.textContent = t;
          oLista.appendChild(li);
        });
        oCaja.hidden = false;
        oCaja.scrollIntoView({
          block: "nearest",
          behavior: "smooth"
        });
      });
      d.getElementById("r-orden-copiar").addEventListener("click", function() {
        var b = this, t = b.textContent, txt = Array.prototype.map.call(oLista.children, function(li, i) {
          return i + 1 + ". " + li.textContent;
        }).join("\n");
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function() {
          b.textContent = T("Copiado");
          setTimeout(function() {
            b.textContent = t;
          }, 2200);
        }, function() {});
      });
    }
    bot("r-mezclar", mezclar);
    bot("r-ordenar", function(l) {
      return l.slice().sort(function(a, b) {
        return a.localeCompare(b);
      });
    });
    bot("r-vaciar", function() {
      return [];
    });
    window.alCambiarOpcion = dibujar;
    var hCaja = d.getElementById("r-hist-caja"), hLista = d.getElementById("r-historial");
    function historial(t) {
      if (!hLista) return;
      var li = d.createElement("li");
      li.textContent = t;
      li.setAttribute("data-no-traducir", "");
      li.value = hLista.children.length + 1;
      hLista.insertBefore(li, hLista.firstChild);
      hCaja.hidden = false;
    }
    var hb = d.getElementById("r-hist-borrar");
    if (hb) hb.addEventListener("click", function() {
      hLista.innerHTML = "";
      hCaja.hidden = true;
    });
    var bPant = d.getElementById("r-pantalla"), rueda = cv.closest(".rr-rueda");
    if (bPant && !(rueda.requestFullscreen || rueda.webkitRequestFullscreen)) bPant.hidden = true;
    if (bPant) bPant.addEventListener("click", function() {
      if (d.fullscreenElement) d.exitFullscreen(); else (rueda.requestFullscreen || rueda.webkitRequestFullscreen).call(rueda);
    });
    function b64(t) {
      return btoa(unescape(encodeURIComponent(t))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }
    function deB64(t) {
      t = t.replace(/-/g, "+").replace(/_/g, "/");
      while (t.length % 4) t += "=";
      return decodeURIComponent(escape(atob(t)));
    }
    function enlaceRuleta() {
      return location.origin + location.pathname + "#r=" + b64(JSON.stringify({
        o: renglones(ta.value),
        p: pi
      }));
    }
    var cCaja = d.getElementById("r-compartir-caja"), bComp = d.getElementById("r-compartir");
    if (bComp && cCaja) {
      bComp.addEventListener("click", function() {
        if (renglones(ta.value).length < 2) {
          ta.focus();
          return;
        }
        var url = enlaceRuleta(), largo = url.length > 1250;
        d.getElementById("r-qr").hidden = largo;
        d.getElementById("r-qr-largo").hidden = !largo;
        if (!largo) RotaQR(d.getElementById("r-qr"), url, T("Código QR de la ruleta"));
        cCaja.hidden = false;
        cCaja.scrollIntoView({
          block: "nearest",
          behavior: "smooth"
        });
      });
      d.getElementById("r-cerrar-compartir").addEventListener("click", function() {
        cCaja.hidden = true;
      });
      d.getElementById("r-copiar").addEventListener("click", function() {
        var b = this, t = b.textContent;
        (navigator.clipboard ? navigator.clipboard.writeText(enlaceRuleta()) : Promise.reject()).then(function() {
          b.textContent = T("Enlace copiado");
          setTimeout(function() {
            b.textContent = t;
          }, 2200);
        }, function() {});
      });
      d.getElementById("r-enviar").addEventListener("click", function() {
        if (navigator.share) navigator.share({
          title: d.title,
          url: enlaceRuleta()
        }).catch(function() {}); else d.getElementById("r-copiar").click();
      });
      ta.addEventListener("input", function() {
        cCaja.hidden = true;
      });
    }
    if (ta.hidden) {
      var SINO = {
        en: [ "Yes", "No" ],
        es: [ "Sí", "No" ],
        de: [ "Ja", "Nein" ],
        fr: [ "Oui", "Non" ],
        it: [ "Sì", "No" ],
        pt: [ "Sim", "Não" ],
        nl: [ "Ja", "Nee" ],
        sv: [ "Ja", "Nej" ],
        pl: [ "Tak", "Nie" ],
        cs: [ "Ano", "Ne" ],
        sk: [ "Áno", "Nie" ],
        ru: [ "Да", "Нет" ],
        uk: [ "Так", "Ні" ],
        tr: [ "Evet", "Hayır" ],
        ja: [ "はい", "いいえ" ],
        ko: [ "예", "아니요" ],
        zh: [ "是", "否" ],
        hi: [ "हाँ", "नहीं" ],
        id: [ "Ya", "Tidak" ]
      };
      var sn = SINO[(d.documentElement.lang || "en").slice(0, 2)] || SINO.en;
      ta.value = [ sn[0], sn[1], sn[0], sn[1], sn[0], sn[1] ].join("\n");
    }
    var CLAVE = ta.hidden ? "" : "rotamakk-lista-" + (NOMBRES ? "nombres" : "ruleta");
    function guardarLista() {
      if (!CLAVE) return;
      try {
        localStorage.setItem(CLAVE, NOMBRES ? todos.join("\n") : ta.value);
      } catch (e) {}
    }
    var hm = location.hash.match(/^#r=([A-Za-z0-9_-]+)$/);
    if (!hm && CLAVE) {
      try {
        var guardada = localStorage.getItem(CLAVE);
        if (guardada) ta.value = guardada;
      } catch (e) {}
    }
    if (hm) {
      try {
        var dato = JSON.parse(deB64(hm[1]));
        if (Array.isArray(dato.o)) ta.value = dato.o.map(String).slice(0, 500).join("\n");
        var bp = caja && caja.querySelectorAll(".muestras button")[dato.p | 0];
        if (bp) bp.click();
      } catch (e) {}
    }
    if (NOMBRES) todos = renglones(ta.value);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(dibujar);
    dibujar();
  }
  var eArmar = d.getElementById("e-armar");
  if (eArmar) {
    var eTa = d.getElementById("e-nombres"), eLista = d.getElementById("e-equipos"), eCuenta = d.getElementById("e-cuenta"), eCats = d.getElementById("e-cats-lista"), MAX_CATS = 6;
    function categorias() {
      if (op.cats !== "si") return [ {
        nombre: "",
        lista: renglones(eTa.value)
      } ];
      return Array.prototype.map.call(eCats.querySelectorAll(".eq-cat"), function(c, i) {
        return {
          nombre: c.querySelector(".eq-cat-nombre").value.trim() || T("Categoría {0}").replace("{0}", i + 1),
          lista: renglones(c.querySelector(".eq-cat-lista").value)
        };
      }).filter(function(c) {
        return c.lista.length;
      });
    }
    function cuentaE() {
      var n = categorias().reduce(function(a, c) {
        return a + c.lista.length;
      }, 0);
      eCuenta.textContent = n === 1 ? T("1 participante") : T("{0} participantes").replace("{0}", n);
    }
    function botonesCat() {
      var cs = eCats.querySelectorAll(".eq-cat");
      cs.forEach(function(c) {
        c.querySelector(".eq-cat-quitar").hidden = cs.length <= 2;
      });
      d.getElementById("e-cat-agregar").hidden = cs.length >= MAX_CATS;
    }
    function conectarCat(c) {
      c.querySelectorAll("input,textarea").forEach(function(x) {
        x.addEventListener("input", cuentaE);
      });
      c.querySelector(".eq-cat-quitar").addEventListener("click", function() {
        c.remove();
        botonesCat();
        cuentaE();
      });
    }
    eCats.querySelectorAll(".eq-cat").forEach(conectarCat);
    d.getElementById("e-cat-agregar").addEventListener("click", function() {
      var n = eCats.querySelectorAll(".eq-cat").length, c = eCats.querySelector(".eq-cat").cloneNode(true);
      c.querySelector(".eq-cat-nombre").value = "";
      c.querySelector(".eq-cat-nombre").placeholder = T("Categoría {0}").replace("{0}", n + 1);
      c.querySelector(".eq-cat-lista").value = "";
      eCats.appendChild(c);
      conectarCat(c);
      botonesCat();
      c.querySelector(".eq-cat-nombre").focus();
      cuentaE();
    });
    botonesCat();
    eTa.addEventListener("input", cuentaE);
    var rotEq = d.querySelector('[data-op="equipos"] .desp-rotulo');
    function rotulos() {
      if (rotEq) rotEq.textContent = op.modo === "personas" ? T("Personas por equipo") : T("Equipos");
      d.getElementById("e-simple").hidden = op.cats === "si";
      d.getElementById("e-cats").hidden = op.cats !== "si";
      eArmar.textContent = eLista.hidden ? T("Armar equipos") : T("Armar de nuevo");
      cuentaE();
    }
    var antesE = window.alCambiarOpcion;
    window.alCambiarOpcion = function() {
      if (antesE) antesE();
      rotulos();
    };
    rotulos();
    eArmar.addEventListener("click", function() {
      var cats = categorias(), total = cats.reduce(function(a, c) {
        return a + c.lista.length;
      }, 0);
      if (total < 2) return;
      var k = op.modo === "personas" ? Math.max(1, Math.ceil(total / op.equipos)) : Math.min(op.equipos, total), eqs = [], pos = azar(k);
      for (var i = 0; i < k; i++) eqs.push([]);
      cats.forEach(function(c, ci) {
        mezclar(c.lista).forEach(function(x) {
          eqs[pos % k].push({
            n: x,
            c: ci
          });
          pos++;
        });
      });
      eqs = mezclar(eqs);
      eLista.innerHTML = "";
      eqs.forEach(function(eq, i) {
        var li = d.createElement("li"), h = d.createElement("p");
        h.className = "leido-tipo";
        h.textContent = T("Equipo {0}").replace("{0}", i + 1);
        li.appendChild(h);
        if (cats.length > 1) {
          var res = d.createElement("p");
          res.className = "eq-resumen";
          cats.forEach(function(c, ci) {
            var b = d.createElement("span");
            b.className = "eq-c" + ci % 6;
            b.textContent = eq.filter(function(x) {
              return x.c === ci;
            }).length + " " + c.nombre;
            res.appendChild(b);
          });
          li.appendChild(res);
        }
        eq.sort(function(a, b) {
          return a.c - b.c;
        }).forEach(function(x) {
          var s = d.createElement("span");
          s.textContent = x.n;
          s.setAttribute("data-no-traducir", "");
          if (cats.length > 1) s.className = "eq-c" + x.c % 6;
          li.appendChild(s);
        });
        eLista.appendChild(li);
      });
      eLista.hidden = false;
      eArmar.textContent = T("Armar de nuevo");
      eLista.scrollIntoView({
        block: "nearest",
        behavior: "smooth"
      });
    });
  }
  var gBtn = d.getElementById("g-sortear");
  if (gBtn) {
    var gTa = d.getElementById("g-lista"), gCuenta = d.getElementById("g-cuenta"), gRes = d.getElementById("g-res");
    function participantes() {
      var l = renglones(gTa.value);
      if (op.repetidos === "uno") {
        var visto = {};
        l = l.filter(function(x) {
          var k = x.toLocaleLowerCase();
          if (visto[k]) return false;
          visto[k] = 1;
          return true;
        });
      }
      return l;
    }
    function cuentaG() {
      var total = renglones(gTa.value).length, n = participantes().length;
      gCuenta.textContent = (n === 1 ? T("1 participante") : T("{0} participantes").replace("{0}", n)) + (total - n === 1 ? " · " + T("1 repetido") : total > n ? " · " + T("{0} repetidos").replace("{0}", total - n) : "");
    }
    gTa.addEventListener("input", function() {
      cuentaG();
    });
    var antes = window.alCambiarOpcion;
    window.alCambiarOpcion = function() {
      if (antes) antes();
      cuentaG();
    };
    cuentaG();
    var ultimoTexto = "", ultimo = null;
    function b64(t) {
      return btoa(unescape(encodeURIComponent(t))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }
    function deB64(t) {
      t = t.replace(/-/g, "+").replace(/_/g, "/");
      while (t.length % 4) t += "=";
      return decodeURIComponent(escape(atob(t)));
    }
    function mostrarResultado(r, compartido) {
      var cuando = new Date(r.f).toLocaleString(d.documentElement.lang || undefined, {
        dateStyle: "long",
        timeStyle: "short"
      });
      d.getElementById("g-meta").textContent = T("Sorteo del {0} · {1} participantes").replace("{0}", cuando).replace("{1}", r.n);
      function llenar(id, arr, rot) {
        var ol = d.getElementById(id);
        ol.innerHTML = "";
        arr.forEach(function(x, i) {
          var li = d.createElement("li"), b = d.createElement("span"), n = d.createElement("b");
          b.className = "leido-tipo";
          b.textContent = rot.replace("{0}", i + 1);
          n.textContent = x;
          n.setAttribute("data-no-traducir", "");
          li.appendChild(b);
          li.appendChild(n);
          ol.appendChild(li);
        });
      }
      var gan = r.g, sup = r.s || [];
      llenar("g-ganadores", gan, gan.length === 1 ? T("Ganador") : T("Ganador {0}"));
      llenar("g-suplentes", sup, T("Suplente {0}"));
      d.getElementById("g-sup-caja").hidden = !sup.length;
      ultimoTexto = d.getElementById("g-meta").textContent + "\n" + gan.map(function(x, i) {
        return (gan.length === 1 ? T("Ganador") : T("Ganador {0}").replace("{0}", i + 1)) + ": " + x;
      }).join("\n") + (sup.length ? "\n" + sup.map(function(x, i) {
        return T("Suplente {0}").replace("{0}", i + 1) + ": " + x;
      }).join("\n") : "") + "\nrota.thormakk.dev";
      ultimo = r;
      d.getElementById("g-propio").hidden = !compartido;
      d.getElementById("g-titulo").hidden = !compartido;
      gRes.classList.toggle("g-compartido", !!compartido);
      d.getElementById("g-compartir").hidden = !!compartido;
      d.getElementById("g-compartir-caja").hidden = true;
      gRes.hidden = false;
    }
    gBtn.addEventListener("click", function() {
      var l = participantes(), ng = Math.min(op.ganadores, l.length), ns = Math.min(op.suplentes, l.length - ng);
      if (!l.length) {
        gTa.focus();
        return;
      }
      var urna = l.slice(), elegidos = [], ya = {};
      while (elegidos.length < ng + ns && urna.length) {
        var i = azar(urna.length), x = urna[i], k = x.toLocaleLowerCase();
        urna.splice(i, 1);
        if (ya[k]) continue;
        ya[k] = 1;
        elegidos.push(x);
      }
      var unicos = Object.keys(l.reduce(function(o, x) {
        o[x.toLocaleLowerCase()] = 1;
        return o;
      }, {})).length;
      mostrarResultado({
        f: (new Date).toISOString(),
        n: unicos,
        g: elegidos.slice(0, ng),
        s: elegidos.slice(ng)
      }, false);
      history.replaceState(null, "", location.pathname + location.search);
      gBtn.textContent = T("Sortear de nuevo");
      if (op.festejo !== "no") confeti([ "#D62828", "#F77F00", "#1D70B8", "#FCBF49", "#2A9D8F", "#7B2CBF" ]);
      gRes.scrollIntoView({
        block: "nearest",
        behavior: "smooth"
      });
    });
    d.getElementById("g-copiar").addEventListener("click", function() {
      var b = this, t = b.textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(ultimoTexto) : Promise.reject()).then(function() {
        b.textContent = T("Copiado");
        setTimeout(function() {
          b.textContent = t;
        }, 2200);
      }, function() {});
    });
    function enlaceRes() {
      return location.origin + location.pathname + "#g=" + b64(JSON.stringify(ultimo));
    }
    var gCaja = d.getElementById("g-compartir-caja");
    d.getElementById("g-compartir").addEventListener("click", function() {
      if (!ultimo) return;
      var url = enlaceRes(), largo = url.length > 1250;
      d.getElementById("g-qr").hidden = largo;
      d.getElementById("g-qr-largo").hidden = !largo;
      if (!largo) RotaQR(d.getElementById("g-qr"), url, T("Código QR del resultado"));
      gCaja.hidden = false;
      gCaja.scrollIntoView({
        block: "nearest",
        behavior: "smooth"
      });
    });
    d.getElementById("g-cerrar").addEventListener("click", function() {
      gCaja.hidden = true;
    });
    d.getElementById("g-copiar-enlace").addEventListener("click", function() {
      var b = this, t = b.textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(enlaceRes()) : Promise.reject()).then(function() {
        b.textContent = T("Enlace copiado");
        setTimeout(function() {
          b.textContent = t;
        }, 2200);
      }, function() {});
    });
    d.getElementById("g-enviar").addEventListener("click", function() {
      if (navigator.share) navigator.share({
        title: T("Resultado del sorteo"),
        url: enlaceRes()
      }).catch(function() {}); else d.getElementById("g-copiar-enlace").click();
    });
    d.getElementById("g-propio").addEventListener("click", function() {
      history.replaceState(null, "", location.pathname + location.search);
      gRes.hidden = true;
      this.hidden = true;
      gRes.classList.remove("g-compartido");
      d.getElementById("g-compartir").hidden = false;
      gTa.focus();
    });
    var hg = location.hash.match(/^#g=([A-Za-z0-9_-]+)$/);
    if (hg) {
      try {
        var r = JSON.parse(deB64(hg[1]));
        if (r && Array.isArray(r.g) && r.f) {
          r.g = r.g.map(String).slice(0, 50);
          r.s = (Array.isArray(r.s) ? r.s : []).map(String).slice(0, 5);
          r.n = +r.n || r.g.length;
          mostrarResultado(r, true);
          gRes.parentNode.insertBefore(gRes, gRes.parentNode.firstChild);
        }
      } catch (e) {}
    }
  }
})();

(function() {
  "use strict";
  var d = document, raiz = d.getElementById("ai-online");
  if (!raiz) return;
  function T(s) {
    return window.TR ? window.TR(s) : s;
  }
  function $(id) {
    return d.getElementById(id);
  }
  var LOCAL = location.protocol === "file:";
  var codigo = "", vista = "inicio", estado = null;
  function guardado(c) {
    try {
      return JSON.parse(localStorage.getItem("rotamakk-sorteo-" + c) || "{}");
    } catch (e) {
      return {};
    }
  }
  function guardar(c, o) {
    try {
      localStorage.setItem("rotamakk-sorteo-" + c, JSON.stringify(Object.assign(guardado(c), o)));
      localStorage.setItem("rotamakk-sorteo-ultimo", c);
    } catch (e) {}
  }
  function olvidar(c) {
    try {
      localStorage.removeItem("rotamakk-sorteo-" + c);
      if (localStorage.getItem("rotamakk-sorteo-ultimo") === c) localStorage.removeItem("rotamakk-sorteo-ultimo");
    } catch (e) {}
  }
  function lindo(c) {
    return c.slice(0, 3) + "-" + c.slice(3);
  }
  function limpio(c) {
    return (c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  }
  function enlace(c) {
    return location.origin + location.pathname + "?s=" + c;
  }
  function mostrar(v) {
    vista = v;
    raiz.querySelectorAll(".on-vista").forEach(function(x) {
      x.hidden = x.dataset.vista !== v;
    });
    if (BOTON_DE[v]) preparar($(BOTON_DE[v]));
    raiz.querySelectorAll(".on-cod2").forEach(function(x) {
      x.textContent = codigo ? lindo(codigo) : "";
    });
  }
  function error(id, t) {
    var e = $(id);
    e.textContent = t;
    e.hidden = !t;
  }
  var cfg = null, tsListo = null, pre = null;
  var BOTON_DE = {
    inicio: "on-crear",
    anotar: "on-anotar"
  };
  (function() {
    var b = $("on-crear");
    if (!b || $("on-nota-servidor")) return;
    var n = d.createElement("p");
    n.id = "on-nota-servidor";
    n.className = "gen-ayuda";
    n.textContent = T("El sorteo se guarda en nuestro servidor para que cada uno vea su resultado en su celular, y se borra a los 60 días.");
    b.parentNode.insertBefore(n, b);
  })();
  function cargarTs() {
    if (LOCAL || /^(localhost|127\.)/.test(location.hostname)) return Promise.resolve(null);
    cfg = cfg || fetch("/api/config").then(function(r) {
      return r.ok ? r.json() : {};
    }).catch(function() {
      return {};
    });
    return cfg.then(function(c) {
      if (!c.turnstile) return null;
      tsListo = tsListo || new Promise(function(ok, mal) {
        var s = d.createElement("script");
        s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        s.async = true;
        s.onload = function() {
          ok();
        };
        s.onerror = function() {
          tsListo = null;
          mal();
        };
        d.head.appendChild(s);
      });
      return tsListo.then(function() {
        return c;
      });
    });
  }
  function descartar(p) {
    if (!p) return;
    p.usado = true;
    if (p.id != null) {
      try {
        window.turnstile.remove(p.id);
      } catch (e) {}
    }
    if (p.caja) p.caja.remove();
    if (pre === p) pre = null;
  }
  function preparar(boton) {
    if (pre && pre.boton === boton && !pre.usado) return pre;
    descartar(pre);
    var p = {
      boton: boton,
      usado: false,
      id: null,
      caja: null
    };
    p.prom = cargarTs().then(function(c) {
      if (!c || p.usado) return null;
      return new Promise(function(ok) {
        var caja = d.createElement("div");
        caja.className = "verificacion";
        p.caja = caja;
        boton.parentNode.insertBefore(caja, boton.nextSibling);
        p.id = window.turnstile.render(caja, {
          sitekey: c.turnstile,
          appearance: "interaction-only",
          language: d.documentElement.lang || "es",
          callback: function(tk) {
            ok(tk);
          },
          "error-callback": function() {
            ok("");
            return true;
          },
          "timeout-callback": function() {
            ok("");
          },
          "expired-callback": function() {
            if (!p.usado) descartar(p);
          }
        });
      });
    }, function() {
      return "";
    });
    pre = p;
    return p;
  }
  function verificacion(boton) {
    var p = preparar(boton);
    return p.prom.then(function(tk) {
      descartar(p);
      return tk;
    });
  }
  function api(accion, datos) {
    return fetch("/api/sorteo/" + accion, {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify(datos)
    }).then(function(r) {
      return r.json().catch(function() {
        return {
          ok: false,
          error: "servidor"
        };
      });
    }, function() {
      return {
        ok: false,
        error: "red"
      };
    });
  }
  var MSJ = {
    red: "No hay conexión. Probá de nuevo.",
    servidor: "Algo falló. Probá de nuevo en un rato.",
    verificacion: "No se pudo comprobar que no sos un robot. Probá de nuevo.",
    codigo: "Ese sorteo no existe o ya se borró.",
    cerrado: "La inscripción ya está cerrada.",
    repetido: "Ya hay alguien anotado con ese nombre. Agregale el apellido o una inicial.",
    ocupado: "Ya hay alguien anotado con ese nombre. Agregale el apellido o una inicial.",
    lleno: "El sorteo ya tiene 50 participantes, el máximo.",
    nombre: "Escribí tu nombre.",
    pin: "El PIN tiene que ser de 4 números.",
    "no-coincide": "El nombre o el PIN no coinciden.",
    bloqueado: "Hubo demasiados intentos con ese nombre y ese lugar quedó bloqueado. Si seguís teniendo el teléfono con el que te anotaste, ahí todavía ves tu resultado.",
    pocos: "Hacen falta al menos 3 participantes.",
    imposible: "Con esas exclusiones no hay forma de sortear. Sacá alguna y probá de nuevo.",
    muchos: "Hoy se crearon demasiados sorteos. Probá mañana.",
    permiso: "Este navegador no organiza este sorteo."
  };
  function msj(r) {
    return T(MSJ[r && r.error] || MSJ.servidor);
  }
  function ocupado(b, si) {
    b.disabled = si;
    b.classList.toggle("ocupado", si);
  }
  function qr(caja, texto) {
    window.RotaQR(caja, texto, T("Código QR del sorteo"));
  }
  function abrirAdmin(c) {
    codigo = c;
    mostrar("admin");
    $("on-cod").textContent = lindo(c);
    qr($("on-qr"), enlace(c));
    history.replaceState(null, "", "?s=" + c);
    refrescarAdmin();
  }
  function refrescarAdmin() {
    var g = guardado(codigo);
    if (!g.admin) return;
    return api("estado", {
      codigo: codigo,
      admin: g.admin
    }).then(function(r) {
      if (!r.ok) {
        if (r.error === "codigo") {
          olvidar(codigo);
          aviso("Este sorteo ya no existe", "Se borró, o pasaron los 60 días.");
        }
        return;
      }
      estado = r;
      pintarAdmin(r);
    });
  }
  function pintarAdmin(r) {
    var abierto = r.estado === "abierto", nombres = {};
    if (d.activeElement !== $("on-presu")) $("on-presu").value = r.presupuesto || "";
    if (d.activeElement !== $("on-fecha")) $("on-fecha").value = r.fecha || "";
    r.participantes.forEach(function(p) {
      nombres[p.id] = p.nombre;
    });
    raiz.querySelector(".on-abierto").hidden = !abierto;
    raiz.querySelector(".on-hecho").hidden = abierto;
    $("on-n").textContent = "(" + r.participantes.length + ")";
    $("on-vacio").hidden = r.participantes.length > 0;
    var ul = $("on-lista");
    ul.innerHTML = "";
    r.participantes.forEach(function(p) {
      var li = d.createElement("li"), s = d.createElement("span"), x = d.createElement("button");
      s.textContent = p.nombre;
      s.setAttribute("data-no-traducir", "");
      x.type = "button";
      x.className = "on-quitar";
      x.setAttribute("aria-label", T("Quitar a {0}").replace("{0}", p.nombre));
      x.textContent = "×";
      x.addEventListener("click", function() {
        x.disabled = true;
        api("quitar", {
          codigo: codigo,
          admin: guardado(codigo).admin,
          id: p.id
        }).then(refrescarAdmin);
      });
      li.appendChild(s);
      li.appendChild(x);
      ul.appendChild(li);
    });
    var ex = $("on-exl");
    ex.innerHTML = "";
    r.exclusiones.forEach(function(e) {
      var li = d.createElement("li"), s = d.createElement("span"), x = d.createElement("button");
      s.textContent = (nombres[e[0]] || "?") + "  ↔  " + (nombres[e[1]] || "?");
      s.setAttribute("data-no-traducir", "");
      x.type = "button";
      x.className = "on-quitar";
      x.setAttribute("aria-label", T("Quitar"));
      x.textContent = "×";
      x.addEventListener("click", function() {
        x.disabled = true;
        api("excluir", {
          codigo: codigo,
          admin: guardado(codigo).admin,
          a: e[0],
          b: e[1],
          quitar: true
        }).then(refrescarAdmin);
      });
      li.appendChild(s);
      li.appendChild(x);
      ex.appendChild(li);
    });
    listaExcl("on-ea", r.participantes);
    listaExcl("on-eb", r.participantes);
    if (!abierto) $("on-hecho").textContent = T("Sorteo hecho: {0} participantes").replace("{0}", r.participantes.length);
    $("on-tarde-abrir").hidden = !!r.tarde;
    $("on-tarde-caja").hidden = !r.tarde;
    var g = guardado(codigo);
    $("on-yo-tambien").hidden = !abierto && !g.llave;
    $("on-yo-tambien").textContent = g.llave ? T("Ver mi resultado") : T("Anotarme yo también");
  }
  var elegido = {
    "on-ea": null,
    "on-eb": null
  };
  function listaExcl(id, ps) {
    var dp = $(id), previo = elegido[id];
    if (!ps.some(function(p) {
      return p.id === previo;
    })) previo = null;
    elegido[id] = previo;
    var li = ps.map(function(p) {
      return '<li role="option" aria-selected="' + (p.id === previo) + '" data-v="' + p.id + '" data-no-traducir></li>';
    }).join("");
    dp.innerHTML = '<button type="button" class="desp-boton" aria-expanded="false"><span class="desp-texto"><span class="desp-valor"></span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></button><ul class="desp-lista" role="listbox" hidden>' + li + "</ul>";
    dp.querySelectorAll("li").forEach(function(x, i) {
      x.textContent = ps[i].nombre;
    });
    var val = dp.querySelector(".desp-valor"), p0 = ps.filter(function(p) {
      return p.id === previo;
    })[0];
    val.textContent = p0 ? p0.nombre : T("Elegí a alguien");
    val.classList.toggle("vacio", !p0);
    Signo.desp(dp, function(v) {
      elegido[id] = Number(v);
      val.classList.remove("vacio");
    });
  }
  $("on-crear").addEventListener("click", function() {
    var b = this;
    ocupado(b, true);
    verificacion(b).then(function(tk) {
      return api("crear", {
        token: tk
      });
    }, function() {
      return {
        ok: false,
        error: "verificacion"
      };
    }).then(function(r) {
      ocupado(b, false);
      if (!r.ok) {
        aviso("No se pudo crear el sorteo", msj(r));
        return;
      }
      guardar(r.codigo, {
        admin: r.admin
      });
      abrirAdmin(r.codigo);
      if (Signo.contar) Signo.contar({
        accion: "procesar",
        resultado: "ok",
        opciones: "Modo: crear"
      });
    });
  });
  function tarde(abrir, b) {
    ocupado(b, true);
    api("tarde", {
      codigo: codigo,
      admin: guardado(codigo).admin,
      abrir: abrir
    }).then(function() {
      ocupado(b, false);
      refrescarAdmin();
    });
  }
  $("on-tarde-abrir").addEventListener("click", function() {
    tarde(true, this);
  });
  $("on-tarde-cerrar").addEventListener("click", function() {
    tarde(false, this);
  });
  $("on-guardar-datos").addEventListener("click", function() {
    var b = this, t = b.textContent;
    ocupado(b, true);
    api("datos", {
      codigo: codigo,
      admin: guardado(codigo).admin,
      presupuesto: $("on-presu").value,
      fecha: $("on-fecha").value
    }).then(function(r) {
      ocupado(b, false);
      b.textContent = r.ok ? T("Guardado") : T("No se pudo guardar");
      setTimeout(function() {
        b.textContent = t;
      }, 2200);
    });
  });
  $("on-actualizar").addEventListener("click", function() {
    var b = this;
    ocupado(b, true);
    (refrescarAdmin() || Promise.resolve()).then(function() {
      ocupado(b, false);
    });
  });
  $("on-excluir").addEventListener("click", function() {
    var a = elegido["on-ea"], c = elegido["on-eb"];
    if (!a || !c || a === c) return;
    var b = this;
    ocupado(b, true);
    api("excluir", {
      codigo: codigo,
      admin: guardado(codigo).admin,
      a: a,
      b: c
    }).then(function() {
      ocupado(b, false);
      elegido["on-ea"] = elegido["on-eb"] = null;
      refrescarAdmin();
    });
  });
  $("on-sortear").addEventListener("click", function() {
    var b = this;
    error("on-err", "");
    ocupado(b, true);
    api("sortear", {
      codigo: codigo,
      admin: guardado(codigo).admin
    }).then(function(r) {
      ocupado(b, false);
      if (!r.ok) {
        error("on-err", msj(r));
        return;
      }
      refrescarAdmin();
      if (Signo.contar) Signo.contar({
        accion: "procesar",
        resultado: "ok",
        n: r.n,
        opciones: "Modo: sortear en el servidor"
      });
    });
  });
  function compartir() {
    var url = enlace(codigo), texto = T("Anotate en el amigo invisible desde tu celular:") + " ";
    if (navigator.share) navigator.share({
      title: T("Amigo invisible"),
      text: texto,
      url: url
    }).catch(function() {}); else copiar();
  }
  function copiar() {
    var b = $("on-copiar"), t = b.textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(enlace(codigo)) : Promise.reject()).then(function() {
      b.textContent = T("Enlace copiado");
      setTimeout(function() {
        b.textContent = t;
      }, 2200);
    }, function() {});
  }
  $("on-compartir").addEventListener("click", compartir);
  $("on-copiar").addEventListener("click", copiar);
  $("on-borrar").addEventListener("click", function() {
    var b = this;
    if (!b.dataset.seguro) {
      b.dataset.seguro = "1";
      b.textContent = T("Tocá de nuevo para borrarlo");
      setTimeout(function() {
        delete b.dataset.seguro;
        b.textContent = T("Borrar el sorteo");
      }, 4e3);
      return;
    }
    api("borrar", {
      codigo: codigo,
      admin: guardado(codigo).admin
    }).then(function() {
      olvidar(codigo);
      codigo = "";
      history.replaceState(null, "", location.pathname);
      mostrar("inicio");
    });
  });
  $("on-nuevo").addEventListener("click", function() {
    codigo = "";
    history.replaceState(null, "", location.pathname);
    mostrar("inicio");
  });
  $("on-yo-tambien").addEventListener("click", function() {
    if (guardado(codigo).llave) abrirYo(); else mostrar("anotar");
  });
  function entrar(c) {
    codigo = c;
    var g = guardado(c);
    if (g.llave) return abrirYo();
    if (g.admin) return abrirAdmin(c);
    api("estado", {
      codigo: c
    }).then(function(r) {
      if (!r.ok) {
        aviso("Ese sorteo no existe", "Revisá el código. Puede que se haya borrado o que hayan pasado los 60 días.");
        return;
      }
      history.replaceState(null, "", "?s=" + c);
      if (r.estado !== "abierto" && !r.tarde) {
        mostrar("recuperar");
        error("on-err3", T("La inscripción ya está cerrada. Si ya te habías anotado, recuperá tu lugar con tu nombre y tu PIN."));
        return;
      }
      mostrar("anotar");
    });
  }
  function abrirYo() {
    mostrar("yo");
    history.replaceState(null, "", "?s=" + codigo);
    var g = guardado(codigo);
    $("on-a-admin").hidden = !g.admin;
    $("on-hola").textContent = T("Hola, {0}").replace("{0}", g.nombre || "");
    verResultado();
  }
  function verResultado() {
    var g = guardado(codigo), b = $("on-ver");
    ocupado(b, true);
    return api("estado", {
      codigo: codigo,
      llave: g.llave
    }).then(function(r) {
      ocupado(b, false);
      if (!r.ok) {
        aviso("Este sorteo ya no existe", "Se borró, o pasaron los 60 días.");
        return;
      }
      if (r.rol !== "participante") {
        guardar(codigo, {
          llave: null
        });
        aviso("Tu lugar se abrió desde otro teléfono", "Alguien recuperó tu lugar con tu nombre y tu PIN. Si fuiste vos, mirá tu resultado en ese teléfono. Si no, recuperalo vos con tu nombre y tu PIN.");
        return;
      }
      var listo = r.estado === "sorteado" && r.para;
      raiz.querySelector(".on-espera").hidden = !!listo;
      raiz.querySelector(".on-resultado").hidden = !listo;
      raiz.querySelectorAll(".on-tras").forEach(function(x) {
        x.hidden = !listo;
      });
      var datos = [ r.presupuesto && T("Presupuesto: {0}").replace("{0}", r.presupuesto), r.fecha && T("Fecha: {0}").replace("{0}", r.fecha) ].filter(Boolean);
      $("on-datos").textContent = datos.join("  ·  ");
      $("on-datos").hidden = !datos.length;
      if (!deseoCargado) {
        $("on-deseo").value = r.deseo || "";
        deseoCargado = true;
      }
      if (listo) {
        $("on-para").textContent = r.para;
        if (r.cambio) $("on-cambio").hidden = false;
        raiz.querySelectorAll(".on-para2").forEach(function(x) {
          x.textContent = r.para;
        });
        $("on-deseo-otro").textContent = r.paraDeseo || T("Todavía no escribió su lista de deseos.");
        $("on-deseo-otro").classList.toggle("vacio", !r.paraDeseo);
        charla("on-charla-regalo", r.conQuienRegalo, T("Todavía no le escribiste."));
        charla("on-charla-santa", r.conMiAmigo, T("Todavía no te escribió."));
      }
    });
  }
  var deseoCargado = false;
  function charla(id, lista, vacio) {
    var ul = $(id);
    ul.innerHTML = "";
    if (!lista || !lista.length) {
      var v = d.createElement("li");
      v.className = "vacio";
      v.textContent = vacio;
      ul.appendChild(v);
      return;
    }
    lista.forEach(function(m) {
      var li = d.createElement("li");
      li.className = m.mio ? "mio" : "otro";
      li.setAttribute("data-no-traducir", "");
      li.textContent = m.texto;
      ul.appendChild(li);
    });
    ul.scrollTop = ul.scrollHeight;
  }
  $("on-guardar-deseo").addEventListener("click", function() {
    var b = this, t = b.textContent;
    ocupado(b, true);
    api("deseo", {
      codigo: codigo,
      llave: guardado(codigo).llave,
      texto: $("on-deseo").value
    }).then(function(r) {
      ocupado(b, false);
      b.textContent = r.ok ? T("Guardado") : T("No se pudo guardar");
      setTimeout(function() {
        b.textContent = t;
      }, 2200);
    });
  });
  raiz.querySelectorAll("[data-charla]").forEach(function(b) {
    var campo = $(b.dataset.charla === "regalo" ? "on-msj-regalo" : "on-msj-santa");
    function enviar() {
      var t = campo.value.trim();
      if (!t || b.disabled) return;
      ocupado(b, true);
      api("mensaje", {
        codigo: codigo,
        llave: guardado(codigo).llave,
        a: b.dataset.charla,
        texto: t
      }).then(function(r) {
        ocupado(b, false);
        if (r.ok) {
          campo.value = "";
          verResultado();
        } else {
          var x = b.textContent;
          b.textContent = r.error === "charla-llena" ? T("Se llegó al máximo de mensajes") : T("No se pudo enviar");
          setTimeout(function() {
            b.textContent = x;
          }, 2600);
        }
      });
    }
    b.addEventListener("click", enviar);
    campo.addEventListener("keydown", function(ev) {
      if (ev.key === "Enter") enviar();
    });
  });
  function anotarse(recuperar) {
    var n = $(recuperar ? "on-rnombre" : "on-nombre").value.trim(), p = $(recuperar ? "on-rpin" : "on-pin").value.trim(), e = recuperar ? "on-err3" : "on-err2";
    error(e, "");
    if (!n) return error(e, msj({
      error: "nombre"
    }));
    if (!/^\d{4}$/.test(p)) return error(e, msj({
      error: "pin"
    }));
    var b = $(recuperar ? "on-recuperar" : "on-anotar");
    ocupado(b, true);
    (recuperar ? Promise.resolve(null) : verificacion(b)).then(function(tk) {
      return api(recuperar ? "recuperar" : "anotar", {
        codigo: codigo,
        nombre: n,
        pin: p,
        token: tk
      });
    }, function() {
      return {
        ok: false,
        error: "verificacion"
      };
    }).then(function(r) {
      ocupado(b, false);
      if (!r.ok) {
        var t = msj(r);
        if (r.quedan) t += " " + T("Te quedan {0} intentos.").replace("{0}", r.quedan);
        error(e, t);
        return;
      }
      guardar(codigo, {
        llave: r.llave,
        nombre: r.nombre
      });
      deseoCargado = false;
      abrirYo();
    });
  }
  $("on-anotar").addEventListener("click", function() {
    anotarse(false);
  });
  $("on-recuperar").addEventListener("click", function() {
    anotarse(true);
  });
  $("on-ir-recuperar").addEventListener("click", function() {
    mostrar("recuperar");
  });
  $("on-ir-anotar").addEventListener("click", function() {
    entrar(codigo);
  });
  $("on-ver").addEventListener("click", verResultado);
  $("on-a-admin").addEventListener("click", function() {
    abrirAdmin(codigo);
  });
  $("on-unirme").addEventListener("click", function() {
    var c = limpio($("on-codigo").value);
    if (c.length !== 6) {
      aviso("Ese código no es válido", "Tiene 6 letras y números, por ejemplo K7M-42P.");
      return;
    }
    entrar(c);
  });
  $("on-codigo").addEventListener("keydown", function(ev) {
    if (ev.key === "Enter") $("on-unirme").click();
  });
  [ "on-pin", "on-rpin" ].forEach(function(id) {
    $(id).addEventListener("input", function() {
      this.value = this.value.replace(/\D/g, "").slice(0, 4);
    });
  });
  function aviso(t, s) {
    $("on-aviso-t").textContent = T(t);
    $("on-aviso").textContent = T(s);
    mostrar("aviso");
  }
  $("on-aviso-volver").addEventListener("click", function() {
    codigo = "";
    history.replaceState(null, "", location.pathname);
    mostrar("inicio");
  });
  d.addEventListener("visibilitychange", function() {
    if (d.hidden || !codigo) return;
    if (vista === "yo") verResultado();
  });
  var q = limpio(new URLSearchParams(location.search).get("s"));
  var ultimo = "";
  try {
    ultimo = localStorage.getItem("rotamakk-sorteo-ultimo") || "";
  } catch (e) {}
  if (q.length === 6) entrar(q); else if (ultimo && (guardado(ultimo).admin || guardado(ultimo).llave)) entrar(ultimo); else preparar($("on-crear"));
})();

(function() {
  "use strict";
  var d = document;
  function T(s) {
    return window.TR ? window.TR(s) : s;
  }
  var lib = null;
  function fflate() {
    return lib || (lib = new Promise(function(ok, mal) {
      var s = d.createElement("script");
      s.src = "/vendor/fflate.min.js";
      s.onload = function() {
        ok(window.fflate);
      };
      s.onerror = function() {
        lib = null;
        mal();
      };
      d.head.appendChild(s);
    }));
  }
  function xml(t) {
    return (new DOMParser).parseFromString(t, "application/xml");
  }
  function hijos(n, nombre) {
    return Array.prototype.filter.call(n.childNodes, function(c) {
      return c.localName === nombre;
    });
  }
  function texto(n) {
    return (n.textContent || "").replace(/\s+/g, " ").trim();
  }
  function deXlsx(buf, F) {
    var z = F.unzipSync(new Uint8Array(buf)), s = function(p) {
      return z[p] ? F.strFromU8(z[p]) : "";
    };
    var comp = [];
    var ss = s("xl/sharedStrings.xml");
    if (ss) Array.prototype.forEach.call(xml(ss).getElementsByTagNameNS("*", "si"), function(si) {
      comp.push(Array.prototype.map.call(si.getElementsByTagNameNS("*", "t"), function(t) {
        return t.textContent;
      }).join(""));
    });
    var hoja = "xl/worksheets/sheet1.xml", wb = s("xl/workbook.xml"), rels = s("xl/_rels/workbook.xml.rels");
    if (wb && rels) {
      var sh = xml(wb).getElementsByTagNameNS("*", "sheet")[0], id = sh && (sh.getAttribute("r:id") || sh.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id"));
      Array.prototype.forEach.call(xml(rels).getElementsByTagNameNS("*", "Relationship"), function(r) {
        if (r.getAttribute("Id") === id) {
          var t = r.getAttribute("Target").replace(/^\/?(xl\/)?/, "");
          hoja = "xl/" + t;
        }
      });
    }
    var out = [];
    Array.prototype.forEach.call(xml(s(hoja)).getElementsByTagNameNS("*", "c"), function(c) {
      var ref = c.getAttribute("r") || "";
      if (!/^A\d+$/.test(ref)) return;
      var t = c.getAttribute("t"), v = c.getElementsByTagNameNS("*", "v")[0], val = "";
      if (t === "s") val = comp[+(v && v.textContent)] || ""; else if (t === "inlineStr") val = texto(c); else val = v ? v.textContent : "";
      out.push(val);
    });
    return out;
  }
  function deOds(buf, F) {
    var z = F.unzipSync(new Uint8Array(buf)), doc = xml(F.strFromU8(z["content.xml"])), tabla = doc.getElementsByTagNameNS("*", "table")[0], out = [];
    if (!tabla) return out;
    Array.prototype.forEach.call(tabla.getElementsByTagNameNS("*", "table-row"), function(f) {
      var c = hijos(f, "table-cell")[0] || hijos(f, "covered-table-cell")[0], rep = +(f.getAttribute("table:number-rows-repeated") || 1);
      var v = c ? Array.prototype.map.call(c.getElementsByTagNameNS("*", "p"), texto).join(" ") : "";
      if (v) for (var i = 0; i < Math.min(rep, 1e3); i++) out.push(v);
    });
    return out;
  }
  function deCsv(t, csv) {
    var lineas = t.replace(/^﻿/, "").split(/\r?\n/);
    if (!csv) return lineas;
    var m = lineas.slice(0, 20).join("\n"), sep = [ ";", "\t", "," ].sort(function(a, b) {
      return m.split(b).length - m.split(a).length;
    })[0];
    return lineas.map(function(l) {
      if (l[0] === '"') {
        var r = l.match(/^"((?:[^"]|"")*)"/);
        return r ? r[1].replace(/""/g, '"') : l;
      }
      return l.split(sep)[0];
    });
  }
  function leer(file) {
    var n = (file.name || "").toLowerCase();
    if (/\.(xlsx|xlsm|ods)$/.test(n)) return Promise.all([ file.arrayBuffer(), fflate() ]).then(function(r) {
      return /\.ods$/.test(n) ? deOds(r[0], r[1]) : deXlsx(r[0], r[1]);
    });
    if (/\.(csv|tsv|txt)$/.test(n) || /^text\//.test(file.type)) return file.text().then(function(t) {
      return deCsv(t, !/\.txt$/.test(n));
    });
    return Promise.reject("formato");
  }
  function aviso(ta, msj) {
    var campo = ta.closest(".campo") || ta, p = campo.parentNode.querySelector(".rr-aviso-archivo");
    if (!msj) {
      if (p) p.remove();
      return;
    }
    if (!p) {
      p = d.createElement("p");
      p.className = "gen-aviso rr-aviso-archivo";
      p.setAttribute("role", "alert");
      campo.insertAdjacentElement("afterend", p);
    }
    p.textContent = msj;
  }
  function cargar(ta, file) {
    aviso(ta, "");
    leer(file).then(function(l) {
      l = l.map(function(x) {
        return String(x).replace(/\s+/g, " ").trim();
      }).filter(Boolean).slice(0, 500);
      if (!l.length) {
        aviso(ta, T("La primera columna del archivo está vacía."));
        return;
      }
      ta.value = l.join("\n");
      ta.dispatchEvent(new Event("input", {
        bubbles: true
      }));
      if (window.Signo && Signo.contar) Signo.contar({
        accion: "procesar",
        resultado: "ok",
        n: l.length,
        opciones: "Lista desde archivo: " + (file.name.split(".").pop() || "").toLowerCase()
      });
    }, function(e) {
      aviso(ta, e === "formato" ? T("Ese formato no se puede leer. Guardalo como .xlsx o .csv y probá de nuevo.") : T("No se pudo abrir el archivo"));
    });
  }
  var ACEPTA = ".xlsx,.xlsm,.ods,.csv,.tsv,.txt";
  function preparar(ta, lugarBoton) {
    ta.addEventListener("dragover", function(e) {
      if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types, "Files") >= 0) {
        e.preventDefault();
        ta.classList.add("rr-soltar");
      }
    });
    ta.addEventListener("dragleave", function() {
      ta.classList.remove("rr-soltar");
    });
    ta.addEventListener("drop", function(e) {
      if (!e.dataTransfer || !e.dataTransfer.files.length) return;
      e.preventDefault();
      ta.classList.remove("rr-soltar");
      cargar(ta, e.dataTransfer.files[0]);
    });
    if (!lugarBoton) return;
    var b = d.createElement("button");
    b.type = "button";
    b.className = "rr-archivo boton-borde";
    b.textContent = T("Seleccionar archivo");
    var inp = d.createElement("input");
    inp.type = "file";
    inp.accept = ACEPTA;
    inp.hidden = true;
    b.addEventListener("click", function() {
      inp.value = "";
      inp.click();
    });
    inp.addEventListener("change", function() {
      if (inp.files[0]) cargar(ta, inp.files[0]);
    });
    lugarBoton(b);
    b.insertAdjacentElement("afterend", inp);
  }
  var r = d.getElementById("r-opciones");
  if (r && !r.hidden) {
    var acc = r.closest(".rr-lista").querySelector(".rr-acciones");
    preparar(r, function(b) {
      acc.insertBefore(b, acc.querySelector("#r-vaciar"));
    });
  }
  [ "e-nombres", "g-lista" ].forEach(function(id) {
    var ta = d.getElementById(id);
    if (!ta) return;
    preparar(ta, function(b) {
      var ay = ta.closest(".campo").nextElementSibling;
      var fila = d.createElement("div");
      fila.className = "rr-acciones";
      fila.appendChild(b);
      (ay || ta).insertAdjacentElement("afterend", fila);
    });
  });
  d.addEventListener("dragover", function(e) {
    var ta = e.target.closest && e.target.closest(".eq-cat-lista");
    if (ta && e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types, "Files") >= 0) {
      e.preventDefault();
      ta.classList.add("rr-soltar");
    }
  });
  d.addEventListener("dragleave", function(e) {
    var ta = e.target.closest && e.target.closest(".eq-cat-lista");
    if (ta) ta.classList.remove("rr-soltar");
  });
  d.addEventListener("drop", function(e) {
    var ta = e.target.closest && e.target.closest(".eq-cat-lista");
    if (!ta || !e.dataTransfer || !e.dataTransfer.files.length) return;
    e.preventDefault();
    ta.classList.remove("rr-soltar");
    cargar(ta, e.dataTransfer.files[0]);
  });
})();