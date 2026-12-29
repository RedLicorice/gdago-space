"""Gdamasco: solid letters whose layers come out along the ETCH axis, like acid on pattern-welded steel.

python build.py <folder>   writes Gdamasco.ttf, Gdamasco.woff2 (variable) and Gdamasco-Polished.woff2 (ETCH 0, small)
"""
import os, sys, zlib
import numpy as np
from shapely import affinity as af
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphComponent, GlyphCoordinates
from fontTools.ttLib.tables.ttProgram import Program
from fontTools.ttLib.tables.TupleVariation import TupleVariation
from fontTools.varLib import instancer
import letters as Lt
from shapes import ring
from steel import closed_position, layers, signed, solid_contours, spline

STEMS = 'mnr'   # after an r these would read as one wider letter
VARIANTS = 3   # drawings per letter: neighbours never repeat the same one

def tt(contours):
    g = Glyph(); g.numberOfContours = len(contours)
    pts = [p for c in contours for p in c]
    g.coordinates = GlyphCoordinates([(round(x), round(y)) for x, y, _ in pts])
    g.flags = bytearray(1 if on else 0 for *_, on in pts)
    g.endPtsOfContours = list(np.cumsum([len(c) for c in contours])-1)
    g.program = Program(); g.program.fromBytecode(b'')
    if not contours: g = TTGlyphPen(None).glyph()
    return g

def etched(shape, name):
    """(glyph fully etched, deltas that close every layer)"""
    base = solid_contours(shape); contours, deltas = list(base), [(0, 0)]*sum(map(len, base))
    for rings in layers(shape, zlib.crc32(name.encode())):
        rs = []
        for k, r in enumerate(rings):
            r = np.array(r)
            if (signed(r) > 0) != (k == 0): r = r[::-1]
            r = spline(r)
            if len(r) >= 3: rs.append(r)
            elif k == 0: break
        if not rs: continue
        to = closed_position(rs); i = 0
        for r in rs:
            t = to[i:i+len(r)]; i += len(r)
            contours.append([(x, y, False) for x, y in r])
            deltas += [(round(b[0])-round(a[0]), round(b[1])-round(a[1])) for a, b in zip(r, t)]
    return tt(contours), deltas+[(0, 0)]*4

# ---- spacing between pairs: bring the white between two shapes towards the average
def profile(shape, side, adv):
    ys = np.arange(-200, 780, 20); x0, _, x1, _ = shape.bounds; o = []
    for y in ys:
        s = shape.intersection(Lt.box(x0-1, y, x1+1, y+18))
        o.append(400 if s.is_empty else (s.bounds[0] if side == 'l' else adv-s.bounds[2]))
    return np.array(o)
def kerning(G, names):
    cap = 150; prof = {n: (profile(G[n][1], 'l', G[n][0]), profile(G[n][1], 'r', G[n][0])) for n in names}
    ys = np.arange(-200, 780, 20); out = {}
    for a in names:
        for b in names:
            gap = prof[a][1]+prof[b][0]
            top = 760 if (a.isupper() or b.isupper()) and not (a.islower() and b.islower()) else 560
            zone = (ys >= 0) & (ys < (top if not (a.islower() or b.islower()) else 560))
            white = np.minimum(gap[zone], cap+90).mean(); near = gap.min()
            k = (112-white)*.75
            k = max(k, 56-near)                                    # never closer than this: titles are set tight
            k = max(-120, min(20, k))
            if a == 'r' and b in STEMS: k = max(k, 34)             # rn must not read as m
            if abs(k) >= 9: out[a, b] = round(k)
    return out

def build(out):
    G = Lt.glyphs(); heavy = [n for n in G if len(n) == 1 or n in Lt.UNI and isinstance(Lt.UNI[n], int)]
    glyf, adv, cmap, var = {}, {}, {}, {}
    empty = TTGlyphPen(None).glyph()
    order = ['.notdef', 'space', 'uni00A0']
    glyf['.notdef'] = tt(solid_contours(ring(60, 0, 560, 720, 60, 60))); adv['.notdef'] = 620
    for n, u in (('space', 32), ('uni00A0', 160)): glyf[n] = empty; adv[n] = 250; cmap[u] = n
    solids, sets = {}, [[] for _ in range(VARIANTS)]
    def add(n, w, shape, etch):
        g, d = etched(shape, etch) if etch else (tt(solid_contours(shape)), None)
        glyf[n] = g; adv[n] = w; order.append(n)
        if d: var[n] = [TupleVariation({'ETCH': (-1., -1., 0.)}, d)]
    acc = {a: Lt.weld(s) for a, s in Lt.ACC.items()}
    for n, (w, s, u) in G.items():
        cmap[u] = n; k = VARIANTS if n in heavy else 1
        names = [n]+[f'{n}.alt{i}' for i in range(1, k)]
        for i, m in enumerate(names): add(m, w, s, m); solids[m] = n+'.solid'; (sets[i].append(m) if k > 1 else None)
        add(n+'.solid', w, s, None)
    for a, s in acc.items():
        x0, _, x1, _ = s.bounds; w = round(x1-x0+60); sh = af.translate(s, 30-x0, 0 if a == 'cedilla' else 600)
        add(a, w, sh, a); add(a+'.solid', w, sh, None); solids[a] = a+'.solid'; cmap[Lt.ACC_UNI[a]] = a
    def comp(n, base, a, solid):
        c, _, _ = Lt.COMPOSED[n]; x0, _, x1, _ = G[c][1].bounds if c not in 'i' else G['dotlessi'][1].bounds
        ax0, _, ax1, _ = acc[a].bounds; cx = (x0+x1)/2
        dy = 0 if a == 'cedilla' else (Lt.C+40 if c.isupper() else Lt.X+60)-600
        g = Glyph(); g.numberOfContours = -1; g.components = []
        for m, x, y in ((base, 0, 0), (a+('.solid' if solid else ''), cx-(30-ax0), dy)):
            k = GlyphComponent(); k.glyphName = m; k.x, k.y = round(x), round(y); k.flags = 0x4|0x2; g.components.append(k)
        g.components[0].flags |= 0x200
        return g
    for n, (c, a, u) in Lt.COMPOSED.items():
        b = 'dotlessi' if c == 'i' else c; k = VARIANTS if b in heavy else 1; w = adv[b]
        for i in range(k):
            m = n+(f'.alt{i}' if i else ''); glyf[m] = comp(n, b+(f'.alt{i}' if i else ''), a, False); adv[m] = w; order.append(m); solids[m] = n+'.solid'
            if k > 1: sets[i].append(m)
        glyf[n+'.solid'] = comp(n, b+'.solid', a, True); adv[n+'.solid'] = w; order.append(n+'.solid'); cmap[u] = n
    fb = FontBuilder(1000, isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyf)
    gt = fb.font['glyf']
    fb.setupHorizontalMetrics({n: (adv[n], getattr(gt[n], 'xMin', 0) or 0) for n in order})
    fb.setupHorizontalHeader(ascent=960, descent=-260)
    copy = 'Copyright 2026 RedLicorice'
    fb.setupNameTable(dict(familyName='Gdamasco', styleName='Regular', uniqueFontIdentifier='1.000;Gdamasco-Regular', fullName='Gdamasco Regular', version='Version 1.000', psName='Gdamasco-Regular', copyright=copy, designer='gdago', vendorURL='https://gdago.space', description='Letters forged like Damascus steel. The ETCH axis is the acid: 0 is polished metal, 100 brings out the layers.'))
    fb.setupOS2(version=4, sTypoAscender=960, sTypoDescender=-260, sTypoLineGap=0, usWinAscent=1000, usWinDescent=300, sxHeight=Lt.X, sCapHeight=Lt.C, usWeightClass=700, usWidthClass=7, fsSelection=0xC0, achVendID='GDGO')
    fb.setupPost(underlinePosition=-120, underlineThickness=70)
    fb.setupFvar([('ETCH', 0, 100, 100, 'Etch')], [dict(location=dict(ETCH=0), stylename='Polished'), dict(location=dict(ETCH=45), stylename='Light etch'), dict(location=dict(ETCH=100), stylename='Etched')])
    fb.setupStat([dict(tag='ETCH', name='Etch', values=[dict(value=0, name='Polished'), dict(value=45, name='Light etch'), dict(value=100, name='Etched', flags=2)])])
    fb.setupGvar(var)
    kn = kerning(G, [n for n in G if len(n) == 1]+['period', 'comma', 'hyphen', 'quoteright', 'quotesingle'])
    fam = {}
    for n in order:
        r = n.split('.')[0]
        if n[0] == '.': continue
        c = Lt.COMPOSED.get(r, (r,))[0]
        if c in G and not (r in Lt.COMPOSED and c == 'i'): fam.setdefault(c, []).append(n)
    grp = lambda c: '['+' '.join(fam[c])+']'
    fea = 'languagesystem DFLT dflt;\nlanguagesystem latn dflt;\n'
    fea += 'conditionset POLISHED { ETCH 0 2; } POLISHED;\nvariation rvrn POLISHED {\n'+''.join(f' sub {a} by {b};\n' for a, b in solids.items())+'} rvrn;\n'
    fea += ''.join(f'@S{i} = [{" ".join(s)}];\n' for i, s in enumerate(sets))
    fea += 'feature calt {\n'+''.join(f" sub @S{i} @S0' by @S{(i+1)%VARIANTS};\n" for i in range(VARIANTS-1))+'} calt;\n'
    fea += 'feature kern {\n'
    used = sorted({x for p in kn for x in p})
    fea += ''.join(f' @L_{c} = {grp(c)};\n @R_{c} = {grp(c)};\n' for c in used)
    fea += ''.join(f' pos @L_{a} @R_{b} {v};\n' for (a, b), v in sorted(kn.items()))+'} kern;\n'
    fb.addOpenTypeFeatures(fea)
    fb.font['head'].fontRevision = 1.0
    os.makedirs(out, exist_ok=True); ttf = os.path.join(out, 'Gdamasco.ttf'); fb.save(ttf)
    f = TTFont(ttf); f.flavor = 'woff2'; f.save(os.path.join(out, 'Gdamasco.woff2'))
    # the polished letters alone, for small text and for the time the etched file takes to arrive
    f = TTFont(ttf); f = instancer.instantiateVariableFont(f, {'ETCH': 0}); remap = f.getBestCmap()
    for table in f['cmap'].tables:
        for u, n in list(table.cmap.items()): table.cmap[u] = solids.get(n, n)
    del f['GSUB']
    o = Options(); o.layout_features = ['kern']; o.flavor = 'woff2'
    sub = Subsetter(o); sub.populate(unicodes=list(remap)); sub.subset(f)
    f.flavor = 'woff2'; f.save(os.path.join(out, 'Gdamasco-Polished.woff2'))
    for n in sorted(os.listdir(out)):
        if n.startswith('Gdamasco'): print(n, os.path.getsize(os.path.join(out, n))//1024, 'KB')
    print(len(cmap), 'characters,', len(order), 'glyphs,', len(kn), 'kerning pairs')


if __name__ == '__main__': build(sys.argv[1])
