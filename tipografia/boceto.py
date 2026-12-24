import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from glifos import mayus, minus
def glifos(u, p): mayus(u, p); minus(u, p)
B = dict(k=.58, ki=.60, a=26, ah=170, g=38, pico=92, barA=196, barE=250, tilt=0, lr=62, lo=40, ld=10, lb=34, lg=38, esp=235)
VARIANTES = {
 "1 Luna - un solo lleno, hilo y gota": dict(B, T=118, M=40, F=30),
 "2 Columna - dos llenos, contraste clasico": dict(B, T=100, M=84, F=26, a=32, g=34),
 "3 Filtro - lleno partido por la rendija, barra vertida": dict(B, T=140, M=52, F=36, a=10, g=44, raja=26, tilt=46, barE=225),
}
