"""Escribe las fuentes de Ruido y Verso. Todo el estilo está en PARAMS.  python generar.py"""
import sys, pathlib; AQUI = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(AQUI))
import ufoLib2
from glifos import glifos
from reglas import alinear_tiradores
PARAMS = dict(
    T=118, M=42, F=31,        # el único lleno, el hilo que sostiene y el hilo horizontal
    k=.58, ki=.60,            # tensión de las curvas, fuera y dentro
    a=26, ah=170, g=42,       # acampanado del asta y su altura; radio de la gota
    pico=92, tilt=38,         # pico de los brazos; cuánto se vierte la barra de A, H y e
    barA=186, barE=228,       # altura de la barra
    lr=60, lo=40, ld=10, lb=34, lg=38, esp=230)  # laterales por clase de borde y espacio
if __name__ == "__main__":
    ruta = next((AQUI / "sources" / "masters").glob("*.ufo")); u = ufoLib2.Font.open(ruta)
    for n in list(u.keys()): del u[n]
    glifos(u, PARAMS)
    for g in u:
        for c in g.contours: alinear_tiradores(c)
    orden = [".notdef", "space"]; u.lib["public.glyphOrder"] = orden + sorted((n for n in u.keys() if n not in orden), key=lambda n: (u[n].unicode or 0xFFFF))
    u.save(overwrite=True); print(len(u), "glifos", sum(len(g.unicodes) for g in u), "caracteres")
