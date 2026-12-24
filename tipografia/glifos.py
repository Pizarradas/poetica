"""Glifos de la letra de POETICA. Un solo trazo lleno por letra (T); el resto es hilo (M, F).
Todo sale de los parámetros p: T lleno, M hilo que sostiene, F hilo horizontal, a acampanado, g gota."""
import math, os, sys
from pathlib import Path
sys.path.insert(0, str(Path(os.environ.get("SKILL", Path(__file__).resolve().parent.parent / "skill")) / "scripts"))  # skill syx--typography
from motor import G, N, CIRC

C, X, A, DE, OV = 700, 490, 750, -215, 12
class L(G):
    def __init__(s, u, nombre, uni, p, clase="rr"):
        super().__init__(u, nombre, uni, k=p["k"], ki=p["ki"]); s.p = p; s.clase = clase; s.u = u
    # asta acampanada como el cuello de un matraz; x0 y x1 son el centro abajo y arriba (si difieren, diagonal)
    def S(s, x0, y0, y1, w, x1=None, b="lr", t="lr", a=None, h=None, sobre=None):
        x1 = x0 if x1 is None else x1; a = s.p["a"] if a is None else a
        h = min(h or s.p["ah"], (y1 - y0) * .45); m = (x1 - x0) / (y1 - y0); e = w / 2
        q = lambda x, y: (x0 + x + (y - y0) * m, y)
        ab = [a if c in b else 0 for c in "lr"]; at = [a if c in t else 0 for c in "lr"]
        r = [q(-e - ab[0], y0), q(e + ab[1], y0)]
        if ab[1]: r += [(q(e + ab[1] * .25, y0 + h * .22), q(e, y0 + h * .55), q(e, y0 + h))]
        if at[1]: r += [q(e, y1 - h), (q(e, y1 - h * .55), q(e + at[1] * .25, y1 - h * .22), q(e + at[1], y1))]
        elif sobre:  # el corte sigue la diagonal en que se apoya: sobre = (x, y, pendiente dx/dy)
            xa, ya, ma = sobre; r += [(x0 + d + (yc - y0) * m, yc) for d in (e, -e) for yc in [(x0 + d - y0 * m - xa + ya * ma) / (ma - m)]]
        else: r += [q(e, y1)]
        if not sobre: r += [q(-e - at[0], y1)]
        if at[0]: r += [(q(-e - at[0] * .25, y1 - h * .22), q(-e, y1 - h * .55), q(-e, y1 - h))]
        if ab[0]: r += [q(-e, y0 + h), (q(-e, y0 + h * .55), q(-e - ab[0] * .25, y0 + h * .22), q(-e - ab[0], y0))]
        pr = r[0]  # tiradores dentro de la caja del tramo: ninguna diagonal asoma fuera de sus nodos
        for i, c in enumerate(r):
            if i and isinstance(c[0], tuple):
                lo, hi = sorted((pr[0], c[2][0])); r[i] = tuple((min(max(x, lo), hi), y) for x, y in c[:2]) + (c[2],)
            pr = r[i][2] if isinstance(r[i][0], tuple) else r[i]
        s.contorno(r[0], *r[1:])
    # brazo de hilo con pico: y es su borde exterior; pico hacia abajo (-1) o hacia arriba (1); lado 1 derecha
    def brazo(s, x0, x1, y, d, pico=None, lado=1):
        f = s.p["F"]; b = s.p["pico"] if pico is None else pico; bw = b * .62; i = y + d * f
        pts = [(x0, y), (x1, y), (x1 + lado * 12, y + d * (f + b)), (x1 - lado * 8, y + d * (f + b)),
               ((x1 - lado * 14, y + d * (f + b * .45)), (x1 - lado * bw * .5, i), (x1 - lado * bw, i)), (x0, i)]
        if d * lado < 0:  # conserva el sentido antihorario
            pts = [(x0, y), (x0, i), (x1 - lado * bw, i), ((x1 - lado * bw * .5, i), (x1 - lado * 14, y + d * (f + b * .45)), (x1 - lado * 8, y + d * (f + b))), (x1 + lado * 12, y + d * (f + b)), (x1, y)]
        s.contorno(pts[0], *pts[1:])
    def aro(s, xi, xd, yb, yt, ei, ed, eh=None):
        eh = eh or s.p["F"]; k = s.p["k"]
        s.ovalo((xi + xd) / 2, (yb + yt) / 2, (xd - xi) / 2, (yt - yb) / 2, k, k)
        a, b = xi + ei, xd - ed
        s.ovalo((a + b) / 2, (yb + yt) / 2, (b - a) / 2, (yt - yb) / 2 - eh, s.p["ki"], s.p["ki"], horario=True)
    def panza(s, x, xm, xd, yb, yt, w):
        f = s.p["F"] / 2; w /= 2
        s.trazo([N(x, yt - f, 0, f, f), N(xm, yt - f, 0, f, f), N(xd - w, (yb + yt) / 2, -90, w, w), N(xm, yb + f, 180, f, f), N(x, yb + f, 180, f, f)])
    def t(s, *n, **kw): s.trazo([N(a, b, c, w / 2, w / 2) for a, b, c, w in n], **kw)
    def gota(s, x, y, r=None): s.punto(x, y, r or s.p["g"])
    def raja(s, x, y, w):  # la rendija del filtro (solo en el boceto «Filtro»)
        r = s.p.get("raja", 0)
        if r: s.contorno((x - w, y - 14), (x - w, y - 14 + r), (x + w, y + 14 + r), (x + w, y + 14))
    def fin(s, li=None, ld=None):
        LAT = dict(r=s.p["lr"], o=s.p["lo"], d=s.p["ld"], b=s.p["lb"], g=s.p["lg"])
        b = s.g.getBounds(s.u); s.lsb = LAT[s.clase[0]] if li is None else li; s.rsb = LAT[s.clase[1]] if ld is None else ld
        s.g.move((round(s.lsb) - round(b.xMin), 0)); s.g.width = round(s.lsb) + round(b.xMax - b.xMin) + round(s.rsb)

def mayus(u, p):
    T, M, F, g = p["T"] * 1.1, p["M"], p["F"], p["g"]; e = T / 2; a = p["a"]
    def n(c, cl, uni=None, nombre=None): return L(u, nombre or c, uni or ord(c), p, cl)
    q = n("A", "dd"); q.S(42, 0, C + OV, M, 318, t="", b="lr"); q.S(600, 0, C + OV, T, 318 + (T - M) / 2 - 10, t="", b="lr")
    y = p["barA"]; tl = p['tilt']; q.poli((42 + 276 * y / C, y), (590 - 240 * y / C, y + tl), (590 - 240 * y / C, y + tl + F), (42 + 276 * y / C, y + F)); q.fin()
    q = n("B", "ro"); q.S(e, 0, C, T, b="l", t="l"); q.panza(e, 250, 432, C / 2 + 5 - F / 2, C, M * 1.05); q.panza(e, 275, 492, 0, C / 2 + 5 + F / 2, M * 1.15); q.fin()
    def ce(q, xd=590, cola=None):
        q.t((xd - 62, C - 150, 105, F), (330, C + OV - F / 2, 180, F), (e, C / 2, -90, T), (345, -OV + F / 2, 0, F), cola or (xd, 142, 62, F * .8)); q.gota(xd - 62 - g + F / 2, C - 150)
    q = n("C", "og"); ce(q); q.raja(e, C / 2, T * .8); q.fin()
    q = n("D", "ro"); q.S(e, 0, C, T, b="l", t="l"); q.panza(e, 300, 640, 0, C, M * 1.2); q.raja(e, C / 2, T * .8); q.fin()
    def efe(q, w, baja):
        q.S(e, 0, C, T, b="l" if baja else "lr", t="l"); q.brazo(e, w, C, -1)
        q.rect(e, C / 2 + 8, w * .72, C / 2 + 8 + F); q.gota(w * .72, C / 2 + 8 + F / 2, g * .62)
        if baja: q.brazo(e, w + 28, 0, 1)
        q.raja(e, C / 2 - 70, T * .8)
    q = n("E", "rb"); efe(q, 440, 1); q.fin()
    q = n("F", "rb"); efe(q, 430, 0); q.fin()
    q = n("G", "or"); ce(q, 588, (588 - M / 2, 190, 90, M * 1.15)); q.S(588 - M / 2, 180, 330, M * 1.15, b="", t="lr"); q.fin()
    q = n("H", "rr"); q.S(e, 0, C, T); q.S(560, 0, C, M); q.poli((e, C / 2 - 10), (560, C / 2 - 10 + p['tilt'] * 1.35), (560, C / 2 - 10 + p['tilt'] * 1.35 + F), (e, C / 2 - 10 + F)); q.raja(e, C / 2 - 80, T * .8); q.fin()
    q = n("I", "rr"); q.S(e, 0, C, T); q.raja(e, C / 2, T * .8); q.fin()
    q = n("J", "gr"); q.S(300, 200, C, T, b=""); q.t((300, 230, -90, T), (300, 190, -90, T), (165, -OV + F / 2, 180, F), (62, 100, 95, F)); q.gota(62 + g - F / 2, 112); q.fin()
    q = n("K", "rd"); q.S(e, 0, C, T); q.S(e + 60, 300, C, M, 500, b=""); q.S(545, 0, 420, M * 1.7, 235, t="", sobre=(e + 60, 300, (440 - e) / 400)); q.fin()
    q = n("L", "rb"); q.S(e, 0, C, T, b="l"); q.brazo(e, 450, 0, 1); q.raja(e, C / 2, T * .8); q.fin()
    q = n("M", "rr"); q.S(60, 0, C, M, 80, t="l"); q.S(370, 0, C, T * 1.02, 80 + (T - M) / 2, t="", b=""); q.S(370, 0, C, M, 640, b="", t="r"); q.S(660, 0, C, M * 1.15, 640, t="r"); q.fin()
    q = n("N", "rr"); q.S(M / 2, 0, C, M, t="l"); q.S(560, 0, C, T * 1.12, T * .56, t="l", b=""); q.S(560 + T * .56 - M / 2, 0, C, M, b=""); q.fin()
    def O(q): q.aro(0, 690, -OV, C + OV, T * 1.12, M * 1.05); q.raja(T * .56, C / 2, T * .9)
    q = n("O", "oo"); O(q); q.fin()
    q = n("P", "ro"); q.S(e, 0, C, T, t="l"); q.panza(e, 270, 486, C * .44, C, M * 1.15); q.raja(e, C / 2 - 100, T * .8); q.fin()
    q = n("Q", "oo"); O(q); q.t((330, 120, -30, F), (470, 0, -48, T * .5), (655, -130, -12, F * .8)); q.fin()
    q = n("R", "rd"); q.S(e, 0, C, T, t="l"); q.panza(e, 260, 474, C * .47, C, M * 1.15); q.S(548, 0, C * .5, M * 1.7, 268, t=""); q.fin()
    def ese(q, H, w, T, g, Y=0.0):
        m = H * .52
        q.t((w - 46, H - 128 * H / 700, 100, F), (w * .52, H + OV - F / 2, 180, F), (T * .32 + 6, H * .775, -90, T * .58), (w * .5, m, -26, T * .98), (w - T * .32, H * .236, -90, T * .62), (w * .46, -OV + F / 2, 180, F), (20, 138 * H / 700, 98, F))
        q.gota(w - 46 - g + F / 2, H - 128 * H / 700, g); q.gota(20 + g - F / 2, 138 * H / 700, g)
    q = n("S", "gg"); ese(q, C, 490, T, g); q.fin()
    q = n("T", "bb"); q.S(290, 0, C, T, t=""); q.brazo(290, 580, C, -1); q.brazo(290, 0, C, -1, lado=-1); q.raja(290, C / 2, T * .8); q.fin()
    q = n("U", "rr"); q.S(e, 230, C, T, b=""); q.S(560, 230, C, M, b=""); q.t((e, 250, -90, T), (e, 215, -90, T), (320, -OV + F / 2, 0, F), (560, 215, 90, M), (560, 250, 90, M)); q.fin()
    q = n("V", "dd"); q.S(322, -OV, C, T, 62, b=""); q.S(322 - (T - M) / 2 + 12, -OV, C, M, 590, b=""); q.fin()
    q = n("W", "dd"); q.S(272, -OV, C, T, 62, b=""); q.S(272 - (T - M) / 2 + 12, -OV, C, M, 455, b="", t=""); q.S(640, -OV, C, T * .9, 455 - 12 + (T - M) / 2 - 20, b="", t=""); q.S(640 - (T - M) / 2 + 16, -OV, C, M, 850, b=""); q.fin()
    q = n("X", "dd"); q.S(540, 0, C, T, 75); q.S(50, 0, C, M, 545); q.fin()
    q = n("Y", "dd"); q.S(295, 0, 340, T, t=""); q.S(295, 300, C, T, 58, b=""); q.S(295 + (T - M) / 2 - 8, 300, C, M, 556, b=""); q.fin()
    q = n("Z", "bb"); q.S(T * .5, 0, C, T * 1.12, 465, b="", t=""); q.brazo(520, 0 + 14, C, -1, lado=-1); q.brazo(0, 545, 0, 1); q.fin()

def minus(u, p):
    T, M, F, g = p["T"], p["M"], p["F"], p["g"]; e = T / 2
    def n(c, cl, uni=None, nombre=None): return L(u, nombre or c, uni or ord(c), p, cl)
    def arco(q, x, xr, w=M):  # hombro: nace del asta, sube como hilo y baja como hilo que sostiene
        q.t((x, X - 170, 72, F * .8), ((x + xr) / 2 + 24, X + OV - F / 2, 0, F), (xr, X - 170, -90, w), (xr, X - 200, -90, w)); q.S(xr, 0, X - 180, w, t="")
    q = n("a", "or"); xr = 365
    q.S(xr, 0, X - 170, M * 1.1, t="", b="r"); q.t((66, X - 118, 78, F), (205, X + OV - F / 2, 0, F), (xr, X - 160, -90, M * 1.1), (xr, X - 190, -90, M * 1.1)); q.gota(66 + g - F / 2, X - 122)
    q.t((xr, 300, 188, F * .9), (190, 268, 193, F), (T * .52, 135, -90, T * 1.04), (165, -OV + F / 2, 0, F), (xr, 92, 52, F * .8)); q.fin()
    q = n("b", "ro"); q.S(e, 0, A, T, b=""); q.aro(T * .3, 440, -OV, X + OV, F, M * 1.1); q.fin()
    def ce(q, xd=390): q.t((xd - 46, X - 112, 105, F), (232, X + OV - F / 2, 180, F), (T * .54, X / 2, -90, T * 1.08), (240, -OV + F / 2, 0, F), (xd, 104, 60, F * .8))
    q = n("c", "og"); ce(q); q.gota(390 - 46 - g + F / 2, X - 114); q.fin()
    q = n("d", "or"); q.aro(0, 440, -OV, X + OV, T * 1.08, F); q.S(440 - M / 2, 0, A, M * 1.1, t="l", b="r"); q.fin()
    q = n("e", "og"); y = p["barE"]; tl = p["tilt"]
    q.t((408 - M / 2, y + tl, 90, M), (408 - M / 2, y + tl + 8, 90, M), (220, X + OV - F / 2, 180, F), (T * .54, X / 2, -90, T * 1.08), (236, -OV + F / 2, 0, F), (400, 108, 60, F * .8))
    q.poli((T * .6, y), (408, y + tl), (408, y + tl + F), (T * .6, y + F)); q.fin()
    q = n("f", "bg"); q.S(110, 0, X, T, t=""); q.t((110, X - 20, 90, T), (110, X + 40, 90, T), (235, A + OV - F / 2, 0, F), (312, A - 74, -82, F)); q.gota(312 - g + F / 2, A - 82, g * .95); q.rect(0, X - F, 262, X); q.fin()
    def cola(q, x, w): q.t((x, 40, -90, w), (x, -40, -90, w), (x - 165, DE + F / 2, 180, F), (x - 300, DE + 92, 98, F)); q.gota(x - 300 + g - F / 2, DE + 100)
    q = n("g", "or"); q.aro(0, 440, -OV, X + OV, T * 1.08, F); q.S(440 - M / 2, 20, X, M * 1.1, b="", t="r"); cola(q, 440 - M / 2, M * 1.1); q.fin()
    q = n("h", "rr"); q.S(e, 0, A, T); arco(q, e, 405); q.fin()
    q = n("i", "rr"); q.S(e, 0, X, T); q.gota(e, C - g * 1.12, g * 1.12); q.fin()
    q = n("dotlessi", "rr", 0x131); q.S(e, 0, X, T); q.fin()
    q = n("j", "gr"); q.S(200, 20, X, T, b=""); q.t((200, 40, -90, T), (200, -30, -90, T), (85, DE + F / 2, 180, F), (0, DE + 82, 98, F)); q.gota(g - F / 2, DE + 88, g * .9); q.gota(200, C - g * 1.12, g * 1.12); q.fin()
    q = n("k", "rd"); q.S(e, 0, A, T); q.S(e + 40, 200, X, M, 372, b=""); q.S(412, 0, 300, M * 1.7, 190, t="", sobre=(e + 40, 200, (332 - e) / (X - 200))); q.fin()
    q = n("l", "rr"); q.S(e, 0, A, T); q.fin()
    q = n("m", "rr"); q.S(e, 0, X, T, t="l"); arco(q, e, 385); arco(q, 385, 700); q.fin()
    def ene(q): q.S(e, 0, X, T, t="l"); arco(q, e, 405)
    q = n("n", "rr"); ene(q); q.fin()
    q = n("o", "oo"); q.aro(0, 450, -OV, X + OV, T * 1.1, M); q.fin()
    q = n("p", "ro"); q.S(e, DE, X, T, t="l"); q.aro(T * .3, 440, -OV, X + OV, F, M * 1.1); q.fin()
    q = n("q", "or"); q.aro(0, 440, -OV, X + OV, T * 1.08, F); q.S(440 - M / 2, DE, X, M * 1.1, t="r"); q.fin()
    q = n("r", "rg"); q.S(e, 0, X, T, t="l"); q.t((e, X - 180, 72, F * .8), (T + 118, X + OV - F / 2, 0, F), (T + 186, X - 72, -84, F)); q.gota(T + 186 - g + F / 2, X - 80); q.fin()
    q = n("s", "gg"); w = 345; H = X
    q.t((w - 40, H - 100, 100, F), (w * .52, H + OV - F / 2, 180, F), (T * .30 + 6, H * .775, -90, T * .54), (w * .5, H * .515, -25, T * .9), (w - T * .30, H * .238, -90, T * .58), (w * .46, -OV + F / 2, 180, F), (14, 104, 98, F)); q.gota(w - 40 - g * .9 + F / 2, H - 100, g * .9); q.gota(14 + g * .9 - F / 2, 104, g * .9); q.fin()
    q = n("t", "bg"); q.S(110, 120, X + 140, T, b="", t="l"); q.t((110, 150, -90, T), (110, 115, -90, T), (218, -OV + F / 2, 0, F), (306, 88, 66, F * .8)); q.rect(0, X - F, 272, X); q.fin()
    q = n("u", "rr"); q.S(e, 170, X, T, b="", t="l"); q.t((e, 190, -90, T), (e, 160, -90, T), (205, -OV + F / 2, 0, F), (405, 160, 68, F * .8)); q.S(405, 0, X, M * 1.1, b="r", t="l"); q.fin()
    q = n("v", "dd"); q.S(222, -OV, X, T, 52, b=""); q.S(222 - (T - M) / 2 + 12, -OV, X, M, 408, b=""); q.fin()
    q = n("w", "dd"); q.S(206, -OV, X, T, 52, b=""); q.S(206 - (T - M) / 2 + 12, -OV, X, M, 342, b="", t=""); q.S(478, -OV, X, T * .9, 342 + (T - M) / 2 - 30, b="", t=""); q.S(478 - (T - M) / 2 + 16, -OV, X, M, 640, b=""); q.fin()
    q = n("x", "dd"); q.S(385, 0, X, T, 62); q.S(40, 0, X, M, 392); q.fin()
    q = n("y", "dd"); q.S(172, 8, X, T, 48, b="", t="l"); q.S(222 - 46, -60, X, M, 408, b=""); q.t((198, 0, 247, M), (178, -47, 247, M), (82, DE + F / 2, 180, F), (10, DE + 82, 98, F)); q.gota(10 + g - F / 2, DE + 88, g * .95); q.fin()
    q = n("z", "bb"); q.S(T * .5, 0, X, T * 1.1, 330, b="", t=""); q.brazo(370, 14, X, -1, p["pico"] * .75, lado=-1); q.brazo(0, 392, 0, 1, p["pico"] * .75); q.fin()
    s = u.newGlyph("space"); s.unicodes = [32]; s.width = p["esp"]

def copia(u, de, nombre, uni, f, li, ld):
    """Copia girada o escalada de un glifo propio: f(x, y) -> (x, y)."""
    g = u.newGlyph(nombre); g.unicodes = [uni]
    for c in u[de].contours:
        d = type(c)([type(pt)(*f(pt.x, pt.y), pt.type, pt.smooth) for pt in c.points]); g.appendContour(d)
    ajusta(u, g, li, ld)
def ajusta(u, g, li, ld):
    b = g.getBounds(u); g.move((round(li) - round(b.xMin), 0)); g.width = round(li + ld) + round(b.xMax - b.xMin)
    for c in g.contours:
        for pt in c.points: pt.x, pt.y = round(pt.x), round(pt.y)

def cifras(u, p):
    T, M, F, g = p["T"] * 1.04, p["M"], p["F"], p["g"]; e = T / 2; lo = p["lo"]
    NOM = "zero one two three four five six seven eight nine".split()
    def n(i): return L(u, NOM[i], 48 + i, p, "gg")
    q = n(0); q.aro(0, 470, -OV, C + OV, T * 1.08, M); q.fin(lo, lo)
    q = n(1); q.S(200, 0, C, T, t="r"); q.t((22, C - 170, 28, F), (160, C - 14, 66, F)); q.fin()
    q = n(2); q.t((48, C - 150, 82, F), (212, C + OV - F / 2, 0, F), (404 - e, C * .735, -90, T), (235, 285, 232, T * .55), (45, 16, 226, F)); q.gota(48 + g - F / 2, C - 152); q.brazo(18, 440, 0, 1); q.fin()
    q = n(3); q.t((56, C - 120, 78, F), (200, C + OV - F / 2, 0, F), (372 - e * .75, C * .765, -90, T * .75), (190, C / 2 + 18, 180, F)); q.t((160, C / 2 + 18, 0, F), (210, C / 2 + 18, 0, F), (425 - e, 192, -90, T), (205, -OV + F / 2, 180, F), (28, 128, 98, F)); q.gota(56 + g - F / 2, C - 122); q.gota(28 + g - F / 2, 128); q.fin()
    q = n(4); q.S(345, 0, C, T, t=""); q.S(M / 2, 170, C, M, 345 - e + M / 2, b="", t=""); q.rect(M * .4, 170, 490, 170 + F); q.fin()
    q = n(5); q.S(78, 340, C, M * .9, b="", t="l"); q.brazo(70, 400, C, -1); q.t((78, 352, 48, F), (230, 440 - F / 2, 0, F), (425 - e, 210, -90, T), (205, -OV + F / 2, 180, F), (28, 122, 98, F)); q.gota(28 + g - F / 2, 124); q.fin()
    q = n(6); q.aro(0, 440, -OV, 430, T * 1.06, M); q.t((e * 1.06, 200, 90, T * 1.06), (e * 1.06, 250, 90, T * 1.06), (285, C + OV - F / 2, 0, F), (402, C - 100, -78, F)); q.gota(402 - g + F / 2, C - 108); q.fin(lo, lo)
    q = n(7); q.S(140, 0, C, T, 384, t=""); q.brazo(384 + e - 11, 0, C, -1, lado=-1); q.fin()
    q = n(8); q.aro(35, 395, C / 2 + 8 - F / 2, C + OV, T * .72, M); q.aro(0, 435, -OV, C / 2 + 8 + F / 2, T, M); q.fin(lo, lo)
    u.newGlyph("temporal"); copia(u, "six", "nine", 57, lambda x, y: (-x, C - y), lo, lo); del u["temporal"]

def signos(u, p):
    T, M, F, g = p["T"], p["M"], p["F"], p["g"]; e = T / 2; r = g * 1.22
    def n(nombre, uni): return L(u, nombre, uni, p, "gg")
    def coma(q, x, y): q.gota(x, y, r); q.t((x + r - F * .8, y, -88, F * 1.6), (x - r * .35, y - r * 2.7, 226, F * .8))
    q = n("period", 46); q.gota(r, r, r); q.fin(46, 46)
    q = n("comma", 44); coma(q, r, r); q.fin(40, 46)
    q = n("colon", 58); q.gota(r, r, r); q.gota(r, X - r, r); q.fin(52, 52)
    q = n("semicolon", 59); coma(q, r, r); q.gota(r, X - r, r); q.fin(46, 52)
    q = n("periodcentered", 183); q.gota(r, 270, r); q.fin(46, 46)
    q = n("ellipsis", 0x2026); [q.gota(r + k * 190, r, r) for k in range(3)]; q.fin(46, 46)
    q = n("exclam", 33); q.S(e, 190, C, T, b=""); q.gota(e, r, r); q.fin(60, 60)
    q = n("question", 63); q.t((38, C - 140, 84, F), (190, C + OV - F / 2, 0, F), (372 - e, C * .735, -90, T), (262, C * .47, 222, T * .5), (188, 195, -90, F)); q.gota(38 + g - F / 2, C - 142); q.gota(188, r, r); q.fin(40, 40)
    gira = lambda x, y: (-x, X - y * (X - DE) / C)
    copia(u, "exclam", "exclamdown", 0xA1, gira, 60, 60); copia(u, "question", "questiondown", 0xBF, gira, 40, 40)
    def comilla(q, x, s):
        w = M * 1.25; pts = [(x, 245), (x + 130, 90), (x + 130 + w, 90), (x + w * 1.05, 245), (x + 130 + w, 400), (x + 130, 400)]
        q.poli(*(pts if s > 0 else [(-a, b) for a, b in reversed(pts)]))
    for nom, un, ks, s in (("guillemotleft", 0xAB, 2, 1), ("guillemotright", 0xBB, 2, -1), ("guilsinglleft", 0x2039, 1, 1), ("guilsinglright", 0x203A, 1, -1)):
        q = n(nom, un); [comilla(q, k * 150, s) for k in range(ks)]; q.fin(44, 44)
    for nom, un, w in (("hyphen", 45, 230), ("endash", 0x2013, 460), ("emdash", 0x2014, 820)): q = n(nom, un); q.rect(0, 245, w, 245 + F * 1.25); q.fin(46, 46)
    def recta(q, x): q.poli((x + 20, X), (x + 44, X), (x + 64, C + OV), (x, C + OV))
    q = n("quotesingle", 39); recta(q, 0); q.fin(50, 50)
    q = n("quotedbl", 34); recta(q, 0); recta(q, 130); q.fin(50, 50)
    q = n("quoteright", 0x2019); coma(q, r, C + OV - r); q.fin(40, 40)
    q = n("quotedblright", 0x201D); coma(q, r, C + OV - r); coma(q, r + 160, C + OV - r); q.fin(40, 40)
    ar = lambda x, y: (-x, C + OV + 514 - y)
    copia(u, "quoteright", "quoteleft", 0x2018, ar, 40, 40); copia(u, "quotedblright", "quotedblleft", 0x201C, ar, 40, 40)
    q = n("parenleft", 40); q.t((170, A - 10, 226, F), (T * .4, 268, -90, T * .8), (170, DE + 10, -46, F)); q.fin(50, 30)
    copia(u, "parenleft", "parenright", 41, lambda x, y: (-x, 536 - y), 30, 50)
    q = n("slash", 47); q.S(20, DE + 60, A, M, 330, b="", t=""); q.fin(20, 20)
    q = n("ampersand", 38); q.t((560, 34, 130, T * .92), (178, 555, 90, T * .5), (262, C + OV - F / 2, 0, F), (356, 575, -90, M)); q.t((356, 585, -90, M), (356, 575, -90, M), (240, 392, 220, F), (e, 178, -90, T * 1.02), (232, -OV + F / 2, 0, F), (520, 318, 82, F)); q.gota(520 - g + F / 2, 322, g * .95); q.fin(40, 20)
    q = n("percent", 37); q.aro(0, 270, 350, C + OV, T * .62, F); q.aro(420, 690, -OV, 350, T * .62, F); q.S(150, 0, C, F, 540, b="", t=""); q.fin(40, 40)
    q = n("Euro", 0x20AC); T2 = T * 1.05; q.t((560, C - 140, 105, F), (350, C + OV - F / 2, 180, F), (60 + T2 / 2, C / 2, -90, T2), (360, -OV + F / 2, 0, F), (590, 135, 62, F * .8)); q.gota(560 - g + F / 2, C - 142); q.rect(0, 385, 400, 385 + F); q.rect(0, 275, 380, 275 + F); q.fin(24, 38)
    # ordinales: la a y la o propias, dibujadas con el hilo más grueso para que resistan la reducción
    import ufoLib2; v = ufoLib2.Font(); z = .60; minus(v, dict(p, F=F / z * .92, M=M / z * .85, T=T, g=g * 1.12))
    for nom, un, b in (("ordfeminine", 0xAA, "a"), ("ordmasculine", 0xBA, "o")):
        u.addGlyph(v[b].copy()) if False else None
        gg = u.newGlyph(nom); gg.unicodes = [un]
        for c in v[b].contours: gg.appendContour(type(c)([type(pt)(pt.x * z, pt.y * z + C - X * z, pt.type, pt.smooth) for pt in c.points]))
        ajusta(u, gg, 34, 34); q = L.__new__(L)

def marcas(u, p):
    T, M, F, g = p["T"], p["M"], p["F"], p["g"]
    def m(nom, un, y): q = L(u, nom, un, p); q.g.width = 0; q.ancla("_top", 0, X); return q
    q = m("acutecomb", 0x301, X); q.poli((-46, X + 92), (-14, X + 92), (96, X + 250), (10, X + 250))
    q = m("dieresiscomb", 0x308, X); q.gota(-95, X + 150, g * 1.05); q.gota(95, X + 150, g * 1.05)
    q = m("tildecomb", 0x303, X); q.t((-152, X + 112, 68, F), (-72, X + 178, 0, M * 1.25), (62, X + 128, 0, M * 1.25), (150, X + 196, 68, F))
    for base, xs in (("A", .5), ("E", .52), ("I", .5), ("O", .5), ("U", .52), ("N", .5), ("a", .52), ("e", .53), ("dotlessi", .5), ("o", .5), ("u", .5), ("n", .55)):
        L.ancla.__get__(type("Q", (), {"g": u[base]})())("top", u[base].width * xs, C - 34 if base.isupper() else X)
    pares = [("Aacute", 0xC1, "A", "acutecomb"), ("Eacute", 0xC9, "E", "acutecomb"), ("Iacute", 0xCD, "I", "acutecomb"), ("Oacute", 0xD3, "O", "acutecomb"), ("Uacute", 0xDA, "U", "acutecomb"), ("Udieresis", 0xDC, "U", "dieresiscomb"), ("Ntilde", 0xD1, "N", "tildecomb"),
             ("aacute", 0xE1, "a", "acutecomb"), ("eacute", 0xE9, "e", "acutecomb"), ("iacute", 0xED, "dotlessi", "acutecomb"), ("oacute", 0xF3, "o", "acutecomb"), ("uacute", 0xFA, "u", "acutecomb"), ("udieresis", 0xFC, "u", "dieresiscomb"), ("ntilde", 0xF1, "n", "tildecomb")]
    # Resto de lenguas latinas del selector: francés, alemán, italiano y portugués.
    q = m("gravecomb", 0x300, X); q.poli((46, X + 92), (-10, X + 250), (-96, X + 250), (14, X + 92))
    q = m("circumflexcomb", 0x302, X); q.poli((-128, X + 100), (-96, X + 100), (0, X + 196), (96, X + 100), (128, X + 100), (22, X + 246), (-22, X + 246))
    q = m("cedillacomb", 0x327, X); q.t((0, 8, -90, F), (0, -30, -90, F), (44, -92, -90, M * 1.5), (-20, DE + 62 + F / 2, 180, F), (-66, DE + 84, 130, F))
    for base in "Cc": L.ancla.__get__(type("Q", (), {"g": u[base]})())("bottom", u[base].width * .53, 0)
    for mk, nomb, letras in (("gravecomb", "grave", "AEIOUaeiou"), ("circumflexcomb", "circumflex", "AEIOUaeiou"), ("tildecomb", "tilde", "AOao"), ("dieresiscomb", "dieresis", "AEIOaeio")):
        for b in letras:
            un = ord(__import__("unicodedata").normalize("NFC", b + chr(u[mk].unicode))); pares.append((b + nomb, un, "dotlessi" if b == "i" else b, mk))
    for b in "Cc":
        q = L(u, b + "cedilla", ord("Ç" if b == "C" else "ç"), p); q.componente(b); q.componente("cedillacomb", u[b].width * .53, 0); q.g.width = u[b].width
    e = T * 1.1 / 2; q = L(u, "OE", 0x152, p, "ob"); q.aro(0, 640, -OV, C + OV, T * 1.12, M); x = 560
    q.S(x, 0, C, T * 1.1, b="", t=""); q.brazo(x, x + 380, C, -1); q.rect(x, C / 2 + 8, x + 258, C / 2 + 8 + F); q.gota(x + 258, C / 2 + 8 + F / 2, g * .62); q.brazo(x, x + 408, 0, 1); q.fin()
    q = L(u, "oe", 0x153, p, "og"); q.aro(0, 432, -OV, X + OV, T * 1.08, M); x = 392; y = p["barE"]; tl = p["tilt"]
    q.t((x + 346, y + tl, 90, M), (x + 346, y + tl + 8, 90, M), (x + 180, X + OV - F / 2, 180, F), (x + T * .3, X / 2, -90, T * .72), (x + 196, -OV + F / 2, 0, F), (x + 352, 108, 60, F * .8))
    q.poli((x + T * .3, y), (x + 360, y + tl), (x + 360, y + tl + F), (x + T * .3, y + F)); q.fin()
    q = L(u, "germandbls", 0xDF, p, "rg"); q.S(T / 2, 0, X + 60, T, t="")
    q.t((T / 2, X + 40, 90, T), (T / 2, X + 90, 90, T), (212, A + OV - F / 2, 0, F), (330, A - 118, -90, M * 1.5), (214, X - 78, -112, F), (300, 262, -48, T * .62), (392, 142, -90, T * .72), (262, -OV + F / 2, 180, F), (176, 66, 100, F)); q.gota(176 + g * .9 - F / 2, 74, g * .9); q.fin()
    for nom, un, b, mk in pares:
        q = L(u, nom, un, p); a = u[b].anchors[0]; q.componente(b); q.componente(mk, a.x, a.y - X); q.g.width = u[b].width

def glifos(u, p):
    q = L(u, ".notdef", None, p); q.rect(0, 0, 400, C); q.contorno((M0, M0), (M0, C - M0), (400 - M0, C - M0), (400 - M0, M0)); q.fin(50, 50)
    mayus(u, p); minus(u, p); cifras(u, p); signos(u, p); marcas(u, p)
M0 = 40
