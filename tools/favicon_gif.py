"""Favicon animata: cerchietto pieno (come il centro del cursore) che passa da un colore all'altro
della palette Cursor (verde, rosso, blu, pavone) con una breve dissolvenza. GIF 64x64, sfondo trasparente.
Uso: python3 favicon_gif.py <file di uscita .gif>"""
import struct, sys

SIZE = 64
DIAMETER = 0.84          # rispetto al lato
COLORS = ['#61b326', '#ff6f61', '#4da3ff', '#00d4c8']
HOLD_CS = 90             # centesimi di secondo fermo su ogni colore
FADE_STEPS, FADE_CS = 6, 5

def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

# Maschera del cerchio (sovracampionata 4x4, bordo netto: la GIF ha trasparenza a un bit)
r, c0 = SIZE * DIAMETER / 2, SIZE / 2
mask = []
for y in range(SIZE):
    for x in range(SIZE):
        hits = sum(((x + (i + .5) / 4 - c0) ** 2 + (y + (j + .5) / 4 - c0) ** 2) <= r * r for i in range(4) for j in range(4))
        mask.append(1 if hits >= 8 else 0)  # indice 1 = colore, 0 = trasparente

def lzw(indices, min_size=2):
    clear, end = 1 << min_size, (1 << min_size) + 1
    table = {(i,): i for i in range(clear)}
    size, nxt = min_size + 1, end + 1
    out, bits, nbits = bytearray(), 0, 0
    def emit(code):
        nonlocal bits, nbits
        bits |= code << nbits; nbits += size
        while nbits >= 8:
            out.append(bits & 0xff); bits >>= 8; nbits -= 8
    emit(clear)
    w = (indices[0],)
    for k in indices[1:]:
        wk = w + (k,)
        if wk in table: w = wk; continue
        emit(table[w])
        if nxt < 4096:
            table[wk] = nxt; nxt += 1
            if nxt > (1 << size) and size < 12: size += 1
        else:
            emit(clear); table = {(i,): i for i in range(clear)}; size, nxt = min_size + 1, end + 1
        w = (k,)
    emit(table[w]); emit(end)
    if nbits: out.append(bits & 0xff)
    return bytes(out)

data = lzw(mask)
def frame(color, delay_cs):
    gce = b'\x21\xf9\x04' + bytes([0b00001001]) + struct.pack('<H', delay_cs) + b'\x00\x00'  # dispose=2, trasparenza su indice 0
    table = bytes([0, 0, 0]) + bytes(color) + bytes(6)  # 4 voci: trasparente, colore, riempimento
    desc = b'\x2c' + struct.pack('<HHHH', 0, 0, SIZE, SIZE) + bytes([0b10000001])  # tabella locale da 4 colori
    blocks = b''.join(bytes([len(data[i:i + 255])]) + data[i:i + 255] for i in range(0, len(data), 255))
    return gce + desc + table + bytes([2]) + blocks + b'\x00'

frames = []
cols = [rgb(h) for h in COLORS]
for i, a in enumerate(cols):
    b = cols[(i + 1) % len(cols)]
    frames.append(frame(a, HOLD_CS))
    for s in range(1, FADE_STEPS + 1):
        t = s / (FADE_STEPS + 1)
        frames.append(frame(tuple(round(a[k] + (b[k] - a[k]) * t) for k in range(3)), FADE_CS))

gif = (b'GIF89a' + struct.pack('<HH', SIZE, SIZE) + bytes([0b00000000, 0, 0])
       + b'\x21\xff\x0bNETSCAPE2.0\x03\x01\x00\x00\x00'  # ripetizione infinita
       + b''.join(frames) + b'\x3b')
open(sys.argv[1], 'wb').write(gif)
print(len(gif), 'byte,', len(frames), 'fotogrammi')
