"""Prepara cada poema de src/poemas.json: letras que entran en la máquina, versos ya compuestos y piezas del domo.
Las lenguas latinas usan «Ruido y Verso»; las demás, una fuente libre (OFL) de la carpeta FUENTES.
  FUENTES=/carpeta python idiomas.py [id…]      necesita: fonttools[woff] uharfbuzz skia-pathops"""
import sys, os, json, pathlib, unicodedata, re
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.varLib import instancer
from fontTools import subset
import pathops
RAIZ = pathlib.Path(__file__).resolve().parent.parent; F = pathlib.Path(os.environ["FUENTES"]); TMP = F / "instancias"; TMP.mkdir(exist_ok=True)
AUSENTES, REPETIDAS, DISTINTAS = 22, 32, 14   # letras que sobran: a cada depósito, y cuántas distintas en el primero
class Trazo(BasePen):  # el formato de contornos de three.js: primero el destino y luego los tiradores
    def __init__(s, gs, f): super().__init__(gs); s.o = []; s.f = f
    def n(s, *ps): s.o += [f"{round(v, 1):g}" for p in ps for v in s.f(p)]
    def _moveTo(s, p): s.o.append("m"); s.n(p)
    def _lineTo(s, p): s.o.append("l"); s.n(p)
    def _qCurveToOne(s, c, p): s.o.append("q"); s.n(p, c)
    def _curveToOne(s, a, b, p): s.o.append("b"); s.n(p, a, b)
class Letra:
    def __init__(s, ruta, escala=1):
        s.ruta = ruta; s.tt = TTFont(ruta); s.gs = s.tt.getGlyphSet(); s.k = 1000 / s.tt["head"].unitsPerEm * escala
        s.hb = hb.Font(hb.Face(hb.Blob.from_file_path(str(ruta)))); s.orden = s.tt.getGlyphOrder(); s.cache = {}
    def limpio(s, g):
        if g not in s.cache:
            p = pathops.Path(); s.gs[g].draw(p.getPen(glyphSet=s.gs)); p.simplify(fix_winding=True, keep_starting_points=False, clockwise=True); s.cache[g] = p
        return s.cache[g]
    def trazo(s, piezas):  # [(glifo, x, y)] en milésimas de cuadratín ya escaladas
        o = []
        for g, x, y in piezas:
            t = Trazo(None, lambda p: (p[0] * s.k + x, p[1] * s.k + y)); s.limpio(g).draw(t); o += t.o
        return " ".join(o)
    def compone(s, texto, lang, dir="ltr"):
        b = hb.Buffer(); b.add_str(texto); b.guess_segment_properties(); b.language = lang; b.direction = dir; hb.shape(s.hb, b, {"liga": True, "kern": True}); x, r = 0, []
        for i, p in zip(b.glyph_infos, b.glyph_positions):
            assert i.codepoint, f"falta un signo en {texto!r}"
            r.append((s.orden[i.codepoint], x + p.x_offset * s.k, p.y_offset * s.k, p.x_advance * s.k, i.cluster)); x += p.x_advance * s.k
        return r, x
def caja(o):
    t = o.split(); x, y, i = [], [], 0
    while i < len(t):
        n = dict(m=1, l=1, q=2, b=3)[t[i]]; v = list(map(float, t[i + 1:i + 1 + 2 * n])); x += v[::2]; y += v[1::2]; i += 1 + 2 * n
    return (min(x), min(y), max(x), max(y)) if x else (0, 0, 0, 0)
def fuente(p):
    if "fuente" not in p: return Letra(RAIZ / "src/fonts/ruido.ttf")
    f = F / (p["fuente"] + ".ttf")
    if "peso" in p:
        d = TMP / f"{p['fuente']}-{p['peso']}.ttf"
        if not d.exists():
            tt = TTFont(f)
            if p["fuente"] == "notosc":  # solo los signos de este poema: la fuente entera pesa 25 MB
                s = subset.Subsetter(); s.populate(text="".join(p["versos"]) + p["alfabeto"] + p["nombre"] + p["autor"] + p["titulo"]); s.subset(tt)
            instancer.instantiateVariableFont(tt, {"wght": p["peso"]}).save(d)
        f = d
    return Letra(f, p.get("escala", 1))
def silabas(t):  # sílabas devanagari: consonante con sus signos y conjuntos
    return re.findall(r"(?:[\u0915-\u0939\u0958-\u095f]\u093c?\u094d)*[\u0904-\u0939\u0958-\u095f]\u093c?[\u093e-\u094c\u0900-\u0903]*", unicodedata.normalize("NFD", t))
def prepara(p):
    L = fuente(p); lang, dir = p["lang"], p.get("dir", "ltr"); es = lambda c: unicodedata.category(c)[0] in "LM"
    propias = {}; latina = "fuente" not in p
    texto = [v.upper() if latina or lang == "ru" else v for v in p["versos"]]
    if p.get("silabas"):
        mapa = {}; pua = lambda x: mapa.setdefault(x, chr(0xE000 + len(mapa)) if len(x) > 1 else x)
        letras = [pua(x) for v in texto for x in silabas(v)]; alfa = [pua(x) for x in p["alfabeto"]]
    else: letras = [c for v in texto for c in v if es(c)]; alfa = list(p["alfabeto"]); mapa = {}
    if p["id"] == "casa": sobran = alfa * 2
    else:
        aus = [c for c in alfa if c not in letras]; paso = max(1, len(aus) // DISTINTAS); aus = aus[::paso][:DISTINTAS]
        unicas = list(dict.fromkeys(letras)); sobran = [aus[i % len(aus)] for i in range(AUSENTES)] + [unicas[(i * 7 + i // len(unicas)) % len(unicas)] for i in range(p.get("repetidas", REPETIDAS))]
    d = dict(id=p["id"], letras="".join(letras), sobrantes="".join(sobran), alfabeto="".join(alfa if p["id"] == "casa" else sorted(set(letras + sobran))))
    if not latina:
        rev = {v: k for k, v in mapa.items()}
        for c in d["alfabeto"]:
            r, w = L.compone(rev.get(c, c), lang, dir); o = L.trazo([(g, x, y) for g, x, y, *_ in r]); b = caja(o); propias[c] = dict(ha=round(w), x_min=round(b[0]), x_max=round(b[2]), o=o)
        d["fuente"] = dict(glyphs=propias, resolution=1000, familyName=p["fuente"], ascender=900, descender=-300, underlinePosition=-100, underlineThickness=50, boundingBox=dict(yMin=-300, yMax=1000, xMin=0, xMax=1000))
    # Versos compuestos para el papel. La inicial va aparte: es la única letra que se queda en oro.
    d["versos"] = []
    for n, v in enumerate(p["versos"]):
        r, w = L.compone(v, lang, dir); una = r if dir == "ltr" else r[::-1]; cl = next(c for g, x, y, a, c in una if es(v[c])) if n == 0 else -1
        ini = [q[:3] for q in r if q[4] == cl]; resto = [q[:3] for q in r if q[4] != cl]; d["versos"].append(dict(w=round(w), ini=L.trazo(ini), resto=L.trazo(resto)))
    if p["autor"]:
        r, w = L.compone(p["autor"], lang, dir); d["firma"] = dict(w=round(w), resto=L.trazo([q[:3] for q in r]))
    # Domo: cada verso, como piezas sueltas con su sitio; así se separan y vuelven a unirse también las escrituras ligadas.
    piezas, orden = {}, []
    def pieza(g, y, a):
        k = (g, round(y))
        if k not in piezas: piezas[k] = len(orden); orden.append(dict(a=round(a), o=L.trazo([(g, 0, y)])))
        return piezas[k]
    mar = []
    for v in texto:
        r, w = L.compone(v, lang, dir); palabras, act = [], None
        for g, x, y, a, c in r:
            if v[c].isspace(): act = None; continue
            if es(v[c]):
                if act is None: act = []; palabras.append(act)
                act.append([pieza(g, y, a), round(x + a / 2), round(a)])
            else:
                if not p.get("unido"): act = None if act is None else act
        mar.append(dict(w=round(w), p=[q for q in palabras if q]))
    d["mar"] = dict(piezas=orden, versos=mar, sueltas=[pieza(L.compone(c, lang)[0][0][0], 0, L.compone(c, lang)[1]) for c in alfa[:26] if c not in mapa.values() or len(mapa) == 0 or ord(c) < 0xE000])
    (RAIZ / "src/idiomas" / (p["id"] + ".json")).write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    anchos = [c for c in d["alfabeto"] if c in propias and max(propias[c]["x_max"] - propias[c]["x_min"], caja(propias[c]["o"])[3] - caja(propias[c]["o"])[1]) > 1500]
    print(p["id"], len(letras), "letras +", len(sobran), "sobrantes;", len(d["alfabeto"]), "distintas;", len(orden), "piezas en el domo;", "ANCHAS" if anchos else "")
    return L
if __name__ == "__main__":
    P = json.loads((RAIZ / "src/poemas.json").read_text(encoding="utf-8")); solo = sys.argv[1:]
    for p in P:
        if solo and p["id"] not in solo: continue
        L = prepara(p)
        if "fuente" in p:  # recorte para el selector: solo el nombre de la lengua, el autor y el título
            o = subset.Options(flavor="woff2", layout_features=["*"], name_IDs=[], notdef_outline=True); s = subset.Subsetter(o); s.populate(text=p["nombre"] + p["autor"] + p["titulo"] + " "); tt = TTFont(L.ruta); s.subset(tt)
            tt.flavor = "woff2"; tt.save(RAIZ / "src/fonts" / f"poetica-{p['id']}.woff2")
