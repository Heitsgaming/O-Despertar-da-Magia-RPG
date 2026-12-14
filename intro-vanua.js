// Intro do site "O Despertar da Magia": a mão que acende o fogo (5 s).
// Pixel art do Heitor, animada em código. Toca ao abrir o site; um toque, clique ou tecla pula.
// Quem pediu ao sistema menos movimento (prefers-reduced-motion) não vê a intro.
(function () {
  "use strict";
  var raiz = document.getElementById("intro-vanua");
  if (!raiz) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { raiz.remove(); return; }

  // ---------- o desenho (1 célula = 1 pixel da arte) ----------
  var MAO = ["...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...666.....................................", "...6666....................................", "...44667...................................", "...333667..................................", "....334477.11..............................", ".....2244771111............................", "......224677711............................", ".......11367777............................", "........1136777777.........................", "........111667777777666666.................", "........111667777777776666666..............", ".........14446777777777777777777...........", "..........444677777777777777777777.1.......", "..........44446777777777777777722.11....776", "..........444467777777777777777776651..7763", "..........224467777777776677777766444.66633", "..........22246666777766666677766644466223.", "..........2224666677766644467776642222222..", "..........222444677766644344776642221222...", "..........22224447666624443474622221112....", "...........111146634622222414422221111.....", ".............11144322222221122222..........", "................1111222222122222...........", "..................1112222111222............", "...................11122...................", "....................111...................."];      // 1..7: tons da mão, do mais escuro ao mais claro
  var FOGO = ["...............................1...........", "...............................11..........", "................................111........", "...........................................", "............................111............", ".....................121...1111111.........", "...........................11111111........", "...........................1111121.1.......", "...........................11111211........", ".........................1111211.211.......", "........................1411221111111......", "...................1....1111222111111......", ".......................111112222.111..1....", ".....................11111114442......2....", "....................11111122244.......1....", "...................11111.222222211.........", "...................11112122242221.......1..", "...................111111224422121......41.", "...................111111444222212.....21..", "..............1.....11441222222222.........", "1............141....24422222222222.........", "...............2...224422245552222.1.......", "...................22544244426622221.......", "...................22244455555664222.......", "...................222544445555644222......", "...................255544444554654422......", "..................2555446666655454442......", "..................2544466666665455442......", "..................244456666666544544.......", "..................244556666656564522.......", "..................246556566565564524.......", "..................2465555666656555.........", "..................22665555666555552........", "..................22465555444455542........", "..................42244444444545442........", "..................1124444444444444.........", "..................1224555454524444.........", "..................2222355545.2244..........", "....................3333322.1.11...........", "......................333222221.1..........", ".......................33332222111.........", "........................3333322111.........", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "...........................................", "..........................................."];    // 1..6: tons do fogo, da fumaça ao miolo branco
  var COR_MAO = ["#26233d", "#404862", "#3d6288", "#3d688f", "#2c95e5", "#83dbe6", "#dff6f8"], COR_FOGO = ["#161130", "#1c2477", "#386ba2", "#198dfa", "#08e4fe", "#e1f6f9"];
  var NEVOA = ["#000000", "#07060e", "#0c0b1b", "#121029"];   // a sombra de onde a mão vem
  var RAMPA = [0, 1, 2, 3, 4, 6, 7];                            // tons da mão para escurecer (pula o azul forte)
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  var MX = 6, MY = 9, AL = MAO.length, LA = MAO[0].length, GW = LA + MX * 2, GH = AL + MY;
  var MIOLO = { x: 27, y: 29 };

  // dedos: 3 falanges ao longo do eixo junta → ponta; polegar: 2
  function cadeia(piv, ponta, dentro, fechado, atraso) {
    var ux = ponta.x - piv.x, uy = ponta.y - piv.y, L = Math.sqrt(ux * ux + uy * uy);
    return { piv: piv, ux: ux / L, uy: uy / L, L: L, dentro: dentro, fechado: fechado, atraso: atraso };
  }
  var DEDOS = cadeia({ x: 12, y: 38 }, { x: 3, y: 29 }, function (x, y) { return x <= 17 && y <= 37; }, [82, 48, 30], [0, 0.07, 0.14]);
  var POLEGAR = cadeia({ x: 37, y: 45 }, { x: 42, y: 42 }, function (x, y) { return x >= 37 && y <= 46; }, [-22, -18], [0.12, 0.2]);

  // ---------- o tempo (segundos) ----------
  var T = { vem: [0, 1.15], abre: 1.0, acende: [1.5, 1.95], impulso: [3.35, 3.6], fecha: 3.6, aperto: [3.62, 4.05], vai: [4.05, 4.6], some: [4.6, 5.0] };

  function rgb(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  var PM = COR_MAO.map(rgb), PF = COR_FOGO.map(rgb), PN = NEVOA.map(rgb);
  function seg(t, a, b) { return Math.max(0, Math.min(1, (t - a) / (b - a))); }
  function eo(x) { return 1 - Math.pow(1 - x, 3); }
  function ei(x) { return x * x * x; }
  function eio(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function eob(x, c) { c = c || 1.4; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
  function hash(x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); }
  function ruido(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
  }
  function celula(mapa, x, y) { if (y < 0 || y >= mapa.length || x < 0 || x >= mapa[0].length) return 0; var c = mapa[y].charAt(x); return c === "." ? 0 : +c; }
  function mistura(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }

  // ---------- telas ----------
  var tela = document.createElement("canvas"), ctx = tela.getContext("2d");
  tela.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  raiz.appendChild(tela);
  var mini = document.createElement("canvas"); mini.width = GW; mini.height = GH;
  var mctx = mini.getContext("2d"), img = mctx.createImageData(GW, GH), px = img.data;
  var neb = document.createElement("canvas"), nctx = neb.getContext("2d"), nimg = null;

  function pinta(x, y, c) {
    if (x < 0 || y < 0 || x >= GW || y >= GH) return;
    var i = (y * GW + x) * 4; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255;
  }
  function tomMao(v, passos) { var p = RAMPA.indexOf(v === 5 ? 6 : v); p = Math.max(1, p - passos); return PM[RAMPA[p] - 1]; }
  function escurece(c, n) { var k = Math.max(0, 1 - n * 0.2); return [c[0] * k, c[1] * k, c[2] * k]; }

  // o quanto cada falange está dobrada no instante t (0 = aberta como no desenho)
  function angulos(ch, t, impulso) {
    return ch.fechado.map(function (a, i) {
      var abre = eob(seg(t, T.abre + ch.atraso[i], T.abre + 0.55 + ch.atraso[i]), 1.25);
      var fecha = eio(seg(t, T.fecha + ch.atraso[i] * 0.8, T.fecha + 0.42 + ch.atraso[i] * 0.8));
      return a * (1 - abre + fecha) - (a > 0 ? 7 : -4) * impulso * (i === 0 ? 1 : 0.6);
    });
  }

  function quadro(t) {
    for (var i = 0; i < px.length; i += 4) px[i + 3] = 0;
    var vem = seg(t, T.vem[0], T.vem[1]), vai = seg(t, T.vai[0], T.vai[1]);
    var impulso = Math.sin(Math.PI * seg(t, T.impulso[0], T.fecha + 0.12));   // abre um pouco mais antes de fechar
    var chama = Math.max(0, eob(seg(t, T.acende[0], T.acende[1]), 1.8) * (1 - eio(seg(t, T.aperto[0], T.aperto[1]))));
    chama *= 1 + 0.18 * impulso;
    var escuro = Math.round((1 - eo(vem)) * 4) + Math.round(ei(vai) * 5);
    var desf = 1 - seg(t, 0, 0.35), sum = seg(t, T.vai[0] + 0.25, T.vai[1]);
    function visivel(x, y) { var b = BAYER[(y & 3) * 4 + (x & 3)] / 16; return b >= desf && b >= sum; }
    function luz(c, gx, gy) {   // o fogo acende a mão de azul
      if (chama <= 0.02) return c;
      var dx = gx - (MIOLO.x + MX), dy = gy - (MIOLO.y + MY), d = Math.sqrt(dx * dx + dy * dy * 0.7);
      var k = 0.32 * Math.min(1, chama) * Math.max(0, 1 - d / 17);
      return k > 0 ? mistura(c, PF[4], k) : c;
    }

    // 1. a palma
    for (var y = 0; y < AL; y++) for (var x = 0; x < LA; x++) {
      var v = celula(MAO, x, y); if (!v || DEDOS.dentro(x, y) || POLEGAR.dentro(x, y)) continue;
      var gx = x + MX, gy = y + MY; if (!visivel(gx, gy)) continue;
      pinta(gx, gy, luz(tomMao(v, escuro), gx, gy));
    }
    // 2. o fogo
    if (chama > 0.02) {
      var resp = 1 + 0.035 * Math.sin(t * 2 * Math.PI * 0.9), desce = 7 * eio(seg(t, T.fecha, T.aperto[1]));
      for (var y2 = -MY; y2 < AL; y2++) for (var x2 = -MX; x2 < LA + MX; x2++) {
        var alto = Math.max(0, Math.min(1, (MIOLO.y - y2) / 28));
        var dx2 = ruido(x2 * 0.28, y2 * 0.2 + t * 2.4) * (0.5 + 2.4 * alto), s = chama * resp;
        var f = celula(FOGO, Math.round(MIOLO.x + (x2 - MIOLO.x) / s + dx2), Math.round(MIOLO.y + (y2 - MIOLO.y - desce) / s + alto * 1.5));
        if (!f) continue;
        f += Math.round(ruido(x2 * 0.5 + 9, y2 * 0.35 + t * 3.1) * 0.9 * alto);
        if (f < 1) continue; if (f > 6) f = 6;
        var gx2 = x2 + MX, gy2 = y2 + MY; if (!visivel(gx2, gy2)) continue;
        pinta(gx2, gy2, escurece(PF[f - 1], escuro * 0.6));
      }
      for (var k = 0; k < 11; k++) {   // fagulhas
        var per = 1.1 + hash(k, 3) * 0.9, ini = T.acende[0] + hash(k, 7) * per; if (t < ini) continue;
        var idade = ((t - ini) % per + per) % per / per;
        var fx = Math.round(MIOLO.x + (hash(k, 11) - 0.5) * 16 + Math.sin(idade * 5 + k) * 1.5);
        var fy = Math.round(MIOLO.y - 10 - idade * 24 * (0.6 + hash(k, 13) * 0.6));
        var nv = idade < 0.3 ? 5 : idade < 0.6 ? 4 : idade < 0.85 ? 2 : 1; if (chama < 0.5 && nv > 2) nv = 2;
        if (visivel(fx + MX, fy + MY)) pinta(fx + MX, fy + MY, escurece(PF[nv - 1], escuro * 0.6));
      }
    }
    // fagulhas que escapam entre os dedos quando a mão aperta
    var esc = seg(t, T.fecha + 0.25, T.fecha + 0.95);
    if (esc > 0 && esc < 1) for (var e = 0; e < 7; e++) {
      var ida = Math.min(1, esc * (1.1 + hash(e, 21) * 0.6)); if (ida >= 1) continue;
      var ex = Math.round(MIOLO.x + 2 + (hash(e, 23) - 0.5) * 10 + (hash(e, 29) - 0.5) * 8 * ida), ey = Math.round(MIOLO.y + 5 - ida * (10 + hash(e, 31) * 10));
      var en = ida < 0.35 ? 5 : ida < 0.7 ? 4 : 2;
      if (visivel(ex + MX, ey + MY)) pinta(ex + MX, ey + MY, PF[en - 1]);
    }
    // 3. dedos e polegar: cada falange gira na sua junta, a ponta com atraso (fica fluido)
    [DEDOS, POLEGAR].forEach(function (ch) {
      var ang = angulos(ch, t, impulso), n = ang.length, Lk = ch.L / n;
      var J = [], Jw = [], A = [], soma = 0;
      for (var s2 = 0; s2 < n; s2++) {
        J[s2] = { x: ch.piv.x + ch.ux * Lk * s2, y: ch.piv.y + ch.uy * Lk * s2 };
        if (s2 === 0) Jw[0] = J[0];
        else {
          var r = A[s2 - 1] * Math.PI / 180, c0 = Math.cos(r), s0 = Math.sin(r), qx = J[s2].x - J[s2 - 1].x, qy = J[s2].y - J[s2 - 1].y;
          Jw[s2] = { x: c0 * qx - s0 * qy + Jw[s2 - 1].x, y: s0 * qx + c0 * qy + Jw[s2 - 1].y };
        }
        soma += ang[s2]; A[s2] = soma;
      }
      for (var s3 = 0; s3 < n; s3++) {
        var ra = -A[s3] * Math.PI / 180, ca = Math.cos(ra), sa = Math.sin(ra);
        var passos = Math.min(2, Math.round(Math.abs(A[s3]) / 60)) + escuro;
        for (var yy = -MY; yy < AL; yy++) for (var xx = -MX; xx < LA + MX; xx++) {
          var tx = xx - Jw[s3].x, ty = yy - Jw[s3].y;
          var sx = Math.round(ca * tx - sa * ty + J[s3].x), sy = Math.round(sa * tx + ca * ty + J[s3].y);
          var v3 = celula(MAO, sx, sy); if (!v3 || !ch.dentro(sx, sy)) continue;
          var d = (sx - ch.piv.x) * ch.ux + (sy - ch.piv.y) * ch.uy, k3 = Math.min(n - 1, Math.max(0, Math.floor(d / Lk)));
          if (k3 !== s3) continue;
          var gx3 = xx + MX, gy3 = yy + MY; if (!visivel(gx3, gy3)) continue;
          pinta(gx3, gy3, luz(tomMao(v3, passos), gx3, gy3));
        }
      }
    });
    mctx.putImageData(img, 0, 0);
    return { chama: chama, vem: vem, vai: vai };
  }

  // a névoa escura, em pixels do mesmo tamanho da arte
  function nevoa(t, cw, ch, abre, chama, cx, cy) {
    if (neb.width !== cw || neb.height !== ch) { neb.width = cw; neb.height = ch; nimg = nctx.createImageData(cw, ch); }
    var d = nimg.data;
    for (var y = 0; y < ch; y++) for (var x = 0; x < cw; x++) {
      var nx = (x - cw / 2) / (cw / 2), ny = (y - ch / 2) / (ch / 2), borda = Math.min(1, Math.sqrt(nx * nx * 0.8 + ny * ny));
      var n = ruido(x * 0.07 + t * 0.25, y * 0.09 - t * 0.12) * 0.6 + ruido(x * 0.16 - t * 0.2, y * 0.2 + 5) * 0.3;
      var dc = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy) * 1.3) / 30;
      var baixo = Math.max(0, Math.min(1, (ny - 0.1) / 0.9));   // a sombra mora embaixo e nas bordas
      var dens = n * 0.35 + baixo * 0.4 + borda * 0.3 - 0.42 + (1 - abre) * Math.max(0, 0.95 - dc * 0.55);
      var lv = Math.floor(dens * 4 + BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.3);
      var i = (y * cw + x) * 4;
      if (lv < 1) { d[i + 3] = 0; continue; }
      if (lv > 3) lv = 3;
      var c = PN[lv];
      if (chama > 0.02) { var g = Math.max(0, 1 - dc * 0.9) * 0.35 * Math.min(1, chama); c = mistura(c, PF[1], g); }
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
    nctx.putImageData(nimg, 0, 0);
  }

  var inicio = null, pular = null, feito = false;
  function desenha(agora) {
    if (feito) return;
    if (inicio === null) inicio = agora;
    var t = (agora - inicio) / 1000, tq = Math.min(t, T.some[0]);
    var dpr = window.devicePixelRatio || 1, w = Math.round(raiz.clientWidth * dpr), h = Math.round(raiz.clientHeight * dpr);
    if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; }
    var est = quadro(tq);
    var k = Math.max(1, Math.floor(Math.min(w * 0.85 / GW, h * 0.82 / GH)));
    // perspectiva: vem de longe e de baixo, flutua, volta para as sombras
    var escala = (0.52 + 0.48 * eo(est.vem)) * (1 - 0.3 * eio(est.vai));
    var flut = Math.sin(tq * 1.7) * 0.45 * eo(est.vem) * (1 - est.vai);
    var desl = (1 - eo(est.vem)) * 10 + eio(est.vai) * 7 + flut;   // em pixels da arte
    var kk = k * escala, cxs = w / 2, cys = h / 2 + desl * k;
    // névoa
    var cw = Math.ceil(w / k) + 1, chh = Math.ceil(h / k) + 1;
    var abre = eo(seg(tq, 0.1, 1.2)) * (1 - eio(seg(tq, 3.9, 4.6)));
    var fcx = (cxs + (MIOLO.x + MX + 0.5 - GW / 2) * kk) / k, fcy = (cys + (MIOLO.y + MY + 0.5 - GH / 2) * kk) / k;
    nevoa(tq, cw, chh, abre, est.chama, fcx, fcy);
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(neb, 0, 0, cw * k, chh * k);
    if (est.chama > 0.02) {   // brilho suave do fogo no escuro
      var r = 24 * kk, gx = fcx * k, gy = fcy * k, a = 0.22 * Math.min(1.2, est.chama) * (1 + 0.08 * Math.sin(tq * 5.3));
      var g = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
      g.addColorStop(0, "rgba(25,141,250," + a.toFixed(3) + ")"); g.addColorStop(1, "rgba(25,141,250,0)");
      ctx.fillStyle = g; ctx.fillRect(gx - r, gy - r, r * 2, r * 2);
    }
    ctx.drawImage(mini, cxs - GW * kk / 2, cys - GH * kk / 2, GW * kk, GH * kk);
    var op = pular !== null ? 1 - seg(t, pular, pular + 0.35) : 1 - seg(t, T.some[0], T.some[1]);
    raiz.style.opacity = op.toFixed(3);
    if (op <= 0) { feito = true; raiz.remove(); return; }
    requestAnimationFrame(desenha);
  }
  function pula() { if (pular === null && inicio !== null) pular = (performance.now() - inicio) / 1000; }
  raiz.addEventListener("pointerdown", pula);
  window.addEventListener("keydown", pula, { once: true });
  requestAnimationFrame(desenha);
})();
