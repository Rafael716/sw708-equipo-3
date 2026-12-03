"""
Genera docs/deuda/puntos-calientes.csv cruzando:
  - frecuencia de cambio (git log --since="2026-09-01") 
  - complejidad ciclomatica maxima por archivo (eslint-complexity-por-archivo.txt)

Producto = cambios × max_cc  →  punto caliente
"""
import subprocess, re, csv, os

REPO   = os.path.dirname(os.path.abspath(__file__)) + "\\.."   # semana-13/..  → raiz
SINCE  = "2026-09-01"
CC_FILE = os.path.join(REPO, "semana-13", "docs", "deuda", "analisis",
                        "eslint-complexity-por-archivo.txt")
OUT_DIR = os.path.join(REPO, "docs", "deuda")
OUT_CSV = os.path.join(OUT_DIR, "puntos-calientes.csv")

# ── 1. Frecuencia de cambio ───────────────────────────────────────────────────
result = subprocess.run(
    ["git", "-C", REPO, "log", f"--since={SINCE}", "--name-only", "--pretty=format:"],
    capture_output=True, text=True, encoding="utf-8", errors="replace"
)
freq = {}
for line in result.stdout.splitlines():
    line = line.strip()
    if re.search(r"\.(ts|js|py|tsx)$", line) and line:
        freq[line] = freq.get(line, 0) + 1

# ── 2. Complejidad ciclomática por archivo ────────────────────────────────────
complexity = {}
with open(CC_FILE, encoding="utf-8", errors="replace") as f:
    for line in f:
        line = line.strip()
        if not line or line.startswith("#") or line.startswith("max"):
            continue
        parts = line.split()
        if len(parts) >= 4:
            try:
                max_cc  = int(parts[0])
                archivo = parts[3]
                complexity[archivo] = max_cc
            except ValueError:
                continue

# ── 3. Cruce ──────────────────────────────────────────────────────────────────
all_files = set(freq.keys()) | set(complexity.keys())
rows = []
for archivo in all_files:
    cambios    = freq.get(archivo, 0)
    complejidad = complexity.get(archivo, 0)
    producto   = cambios * complejidad
    if producto > 0:
        rows.append((archivo, cambios, complejidad, producto))

rows.sort(key=lambda x: -x[3])
top30 = rows[:30]

# ── 4. Escribir CSV ───────────────────────────────────────────────────────────
os.makedirs(OUT_DIR, exist_ok=True)
with open(OUT_CSV, "w", newline="", encoding="utf-8") as fout:
    writer = csv.writer(fout)
    writer.writerow(["archivo", "cambios", "complejidad", "producto"])
    for archivo, cambios, complejidad, producto in top30:
        writer.writerow([archivo, cambios, complejidad, producto])

print(f"Escrito: {OUT_CSV}")
print(f"Total archivos con datos en ambas dimensiones: {len(rows)}")
print(f"\n{'rango':<6} {'prod':>5}  {'cc':>4}  {'cambios':>7}  archivo")
print("-" * 90)
for i, (archivo, cambios, complejidad, producto) in enumerate(top30, 1):
    etiq = "🔥 BACKLOG" if i <= 10 else ""
    print(f"#{i:<5} {producto:>5}  {complejidad:>4}  {cambios:>7}  {archivo}  {etiq}")
