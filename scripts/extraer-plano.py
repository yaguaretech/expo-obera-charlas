# Uso: python3 scripts/extraer-plano.py <catálogo.pdf> public/planos <salida.json> <carpeta temporal>
# Necesita pdftoppm/pdftotext (poppler), cwebp y Pillow. Después, lib/plano.ts se arma con el JSON.
# Extrae del catálogo de la Expo: imágenes de cada plano y posición de cada stand (número, categoría, caja de la etiqueta).
import sys, re, subprocess, json, os
from PIL import Image
pdf, out_img, out_json, tmp = sys.argv[1:5]
DPI = 170
K = DPI / 72
PLANOS = {
  # zona: (página, recorte en pt (x0,y0,x1,y1), rotar CCW, rango de números)
  "internos": (7, (84, 88, 508, 770), True, range(1, 83)),
  "zona1": (8, (106, 84, 457, 762), False, range(101, 139)),
  "zona2": (9, (100, 122, 496, 696), False, list(range(138, 153))),
  "zona3": (10, (58, 90, 538, 704), False, range(153, 170)),
  "general": (6, (32, 94, 566, 754), False, []),
}
stands = {}
planos = {}
for zona, (pag, (x0, y0, x1, y1), rot, rango) in PLANOS.items():
    base = os.path.join(tmp, f"p{pag}")
    subprocess.run(["pdftoppm", "-r", str(DPI), "-f", str(pag), "-l", str(pag), "-png", "-singlefile", pdf, base], check=True)
    im = Image.open(base + ".png").convert("RGB")
    im = im.crop((round(x0*K), round(y0*K), round(x1*K), round(y1*K)))
    W, H = x1 - x0, y1 - y0
    if rot:
        im = im.transpose(Image.Transpose.ROTATE_90)  # antihorario
    im.save(os.path.join(tmp, f"{zona}.png"))
    subprocess.run(["cwebp", "-quiet", "-q", "80", os.path.join(tmp, f"{zona}.png"), "-o", os.path.join(out_img, f"plano-{zona}.webp")], check=True)
    ancho, alto = (H, W) if rot else (W, H)
    planos[zona] = {"ancho": round(ancho * K), "alto": round(alto * K)}
    if not rango:
        continue
    xml = subprocess.run(["pdftotext", "-bbox", "-f", str(pag), "-l", str(pag), pdf, "-"], capture_output=True, text=True).stdout
    words = [(t, float(a), float(b), float(c), float(d)) for (a, b, c, d, t) in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', xml)]
    words = [w for w in words if y0 < w[2] < y1 - 5 and x0 < w[1] < x1]
    cen = lambda w: ((w[1] + w[3]) / 2, (w[2] + w[4]) / 2)
    usados = set()
    for i, w in enumerate(words):
        m = re.fullmatch(r"(\d{2,3})/?", w[0])
        if not m or int(m[1]) not in rango:
            continue
        n = int(m[1])
        cx, cy = cen(w)
        cerca = [(j, v) for j, v in enumerate(words) if j != i and re.fullmatch(r"/?[A-G]?/?", v[0]) and v[0] and ((cen(v)[0]-cx)**2 + (cen(v)[1]-cy)**2) ** .5 < 24]
        letra = [v for _, v in cerca if re.search(r"[A-G]", v[0])]
        if not letra:
            print("sin categoría", zona, n, file=sys.stderr); continue
        letra = min(letra, key=lambda v: (cen(v)[0]-cx)**2 + (cen(v)[1]-cy)**2)
        caja = [w, letra] + [v for _, v in cerca if v[0] == "/"]
        bx0, by0 = min(v[1] for v in caja), min(v[2] for v in caja)
        bx1, by1 = max(v[3] for v in caja), max(v[4] for v in caja)
        pad = 2.5
        bx0, by0, bx1, by1 = bx0 - pad - x0, by0 - pad - y0, bx1 + pad - x0, by1 + pad - y0
        if rot:  # (x,y) -> (y, W-x)
            bx0, by0, bx1, by1 = by0, W - bx1, by1, W - bx0
        id_ = f"{n:02d}"
        pos = {"x": round(bx0 / ancho * 100, 2), "y": round(by0 / alto * 100, 2), "w": round((bx1 - bx0) / ancho * 100, 2), "h": round((by1 - by0) / alto * 100, 2)}
        if id_ in stands:
            stands[id_]["pos"][zona] = pos
            continue
        stands[id_] = {"id": id_, "zona": zona, "categoria": re.search(r"[A-G]", letra[0])[0], "pos": {zona: pos}}
faltan = {z: [n for n in r if f"{n:02d}" not in stands] for z, (_, _, _, r) in PLANOS.items() if r}
print("faltan", faltan, file=sys.stderr)
print(len(stands), "stands", file=sys.stderr)
json.dump({"planos": planos, "stands": sorted(stands.values(), key=lambda s: int(s["id"]))}, open(out_json, "w"), ensure_ascii=False, indent=0)
