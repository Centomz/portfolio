"""Usage: python3 -I tools/extract_anatomy.py <human-atlas>/public/models assets
Extract a few BodyParts3D 4.0 structure groups (CC BY 4.0) from the human-atlas
packed chunks and write one compact binary + manifest for the portfolio prototype."""
import json, sys, struct, numpy as np, fast_simplification as fs

src, out = sys.argv[1], sys.argv[2]
atlas = json.load(open(src + '/atlas.json'))
P = atlas['parts']
chunks = [open(src + '/' + c['url'].split('/')[-1], 'rb').read() for c in atlas['chunks']]

def geom(p):
    b = chunks[p['chunk']]
    pos = np.frombuffer(b, np.float32, p['vertexCount'] * 3, p['positions']).reshape(-1, 3)
    idx = np.frombuffer(b, np.uint32, p['indexCount'], p['indices']).reshape(-1, 3)
    return pos, idx

def lo(p): return p['bounds'][0]
def hi(p): return p['bounds'][1]
name = lambda p: p['name'].lower()
in_box = lambda p, x0, x1, y0, y1: lo(p)[0] >= x0 and hi(p)[0] <= x1 and lo(p)[1] >= y0 and hi(p)[1] <= y1

GEN = ('penis', 'penile', 'testic', 'scrot', 'bulb of', 'urethr', 'cremaster', 'external pudendal')
nogen = lambda p: not any(k in name(p) for k in GEN)
hand_art = lambda p: p['system'] == 'arterial' and in_box(p, -0.4, -0.15, 0.6, 1.16)
GROUPS = {
    'skin': (lambda p: p['name'] == 'Skin', 1.0),
    'skeleton': (lambda p: p['system'] == 'skeletal', 0.12),
    'arteries': (lambda p: p['system'] == 'arterial' and not hand_art(p) and nogen(p), 0.22),
    'hand_arteries': (hand_art, 0.7),
    'forearm_muscles': (lambda p: p['system'] == 'muscular' and in_box(p, -0.4, -0.15, 0.8, 1.2), 0.8),
    'heart': (lambda p: p['system'] == 'cardiac' and ('wall' in name(p) or 'leaflet' in name(p) or 'cusp' in name(p)), 0.5),
    'brain': (lambda p: p['system'] == 'nervous' and lo(p)[1] > 1.45 and 'nerve' not in name(p) and 'ganglion' not in name(p), 0.3),
}
used = set()
meta, blobs, off = {}, [], 0
box_lo = np.array(atlas['parts'][0]['bounds'][0]) * 0 + np.array([-0.4, -0.01, -0.2])
box_hi = np.array([0.4, 1.75, 0.2])
for g, (f, keep) in GROUPS.items():
    sel = [p for p in P if f(p) and p['id'] not in used]
    used.update(p['id'] for p in sel)
    V, F, n = [], [], 0
    for p in sel:
        v, i = geom(p)
        if keep < 1 and len(i) > 60:
            v, i = fs.simplify(v, i.astype(np.int64), target_reduction=1 - keep)
        V.append(v); F.append(i + n); n += len(v)
    V = np.concatenate(V).astype(np.float32); F = np.concatenate(F)
    if g == 'skin':  # cut the external genitals out of the skin, leave the thighs untouched
        c = V[F].mean(1)
        cut = (np.abs(c[:, 0]) < 0.048) & (c[:, 1] > 0.72) & (c[:, 1] < 0.865) & (c[:, 2] > -0.015)
        F = F[~cut]
    q = np.round((V - box_lo) / (box_hi - box_lo) * 65535).clip(0, 65535).astype(np.uint16)
    it = np.uint16 if len(V) < 65536 else np.uint32
    pb, ib = q.tobytes(), F.astype(it).ravel().tobytes()
    pad = lambda b: b + b'\0' * (-len(b) % 4)
    meta[g] = {'parts': len(sel), 'v': len(V), 'i': int(F.size), 'pos': off, 'idx': off + len(pad(pb)), 'u32': it is np.uint32}
    blobs += [pad(pb), pad(ib)]; off += len(pad(pb)) + len(pad(ib))
    print(g, len(sel), 'parts', len(V), 'verts', F.shape[0], 'tris')
man = json.dumps({'source': 'BodyParts3D 4.0, The Database Center for Life Science, CC BY 4.0', 'lo': box_lo.tolist(), 'hi': box_hi.tolist(), 'groups': meta}).encode()
man += b' ' * (-len(man) % 4)
import gzip
# one file: [u32 manifest length][manifest JSON][mesh data]; offsets in the manifest count from the mesh data
data = struct.pack('<I', len(man)) + man + b''.join(blobs)
open(out + '/anatomy.bin.gz', 'wb').write(gzip.compress(data, 9))
print('bytes', len(data))
