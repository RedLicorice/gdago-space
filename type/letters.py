"""Every glyph as solid geometry. Units 1000/em, y up. glyphs() -> {name: (advance, shape, unicode or None)}"""
import unicodedata
from shapes import V, H, X, ASC, O, box, ring, hook
from shapely.geometry import Polygon, LineString
from shapely.ops import unary_union as U
from shapely import affinity as af

C, CV, CH = 720, 158, 116           # capitals: height, vertical and horizontal stroke

def para(x0, y0, x1, y1, w):
    """A diagonal with horizontal cuts of width w; x is its left edge at each end."""
    return Polygon([(x0, y0), (x0+w, y0), (x1+w, y1), (x1, y1)])
def line(pts, w): return LineString(pts).buffer(w/2, cap_style='flat', join_style='mitre')
def flipx(p, cx): return af.scale(p, -1, 1, origin=(cx, 0))
def turn(p, cx, cy): return af.rotate(p, 180, origin=(cx, cy))
def right(p, x): return p.intersection(box(x, -999, 9999, 1999))
def half(side, x0, y0, x1, y1, v=CV, h=CH):
    """One side of a ring, cut where its horizontals are flat, so straight bars can continue it."""
    c = (x0+x1)/2
    return ring(x0, y0, x1, y1, v, h).intersection(box(x0-9, y0-9, c, y1+9) if side == 'l' else box(c, y0-9, x1+9, y1+9))
def cr(x0, y0, x1, y1, v=CV, h=CH): return ring(x0, y0, x1, y1, v, h)

def capitals():
    g = {}
    st = lambda x=0, y0=0, y1=C, v=CV: box(x, y0, x+v, y1)
    bar = lambda x0, x1, y: box(x0, y, x1, y+CH)
    m = (C-CH)/2
    g['A'] = U([para(0, 0, 290, C, 176), para(580, 0, 290, C, 176), bar(150, 600, 142)])
    g['B'] = U([st(), bar(0, 350, 0), bar(0, 330, m), bar(0, 330, C-CH), right(cr(0, 0, 720, m+CH), 350), right(cr(-20, m, 680, C), 330)])
    wide = cr(0, -O, 900, C+O)
    g['C'] = wide.intersection(box(-9, -99, 680, 999))
    g['D'] = U([st(), bar(0, 350, 0), bar(0, 350, C-CH), right(cr(-60, 0, 750, C), 345)])
    g['E'] = U([st(), bar(0, 610, 0), bar(0, 570, m), bar(0, 610, C-CH)])
    g['F'] = U([st(), bar(0, 560, m-20), bar(0, 600, C-CH)])
    g['G'] = U([wide.intersection(box(-9, 355, 680, 999)), cr(0, -O, 720, C+O).intersection(box(-9, -99, 999, 360)), bar(400, 720, 290)])
    g['H'] = U([st(), st(572), bar(0, 700, m)])
    g['I'] = st()
    g['J'] = U([cr(0, -O, 610, 470).intersection(box(-9, -99, 999, 230)).difference(box(-9, 190, 300, 999)), st(610-CV, 229)])
    g['K'] = U([st(), bar(100, 330, m), para(490, C, 240, m+10, 200), para(530, 0, 240, C-m-10, 200)])
    g['L'] = U([st(), bar(0, 590, 0)])
    g['M'] = U([st(), st(752), para(0, C, 370, 120, 170), para(740, C, 370, 120, 170)])
    g['N'] = U([st(), st(592), para(0, C, 560, 0, 190)])
    g['O'] = cr(0, -O, 780, C+O)
    g['Oslash'] = g['O'].union(para(60, -60, 580, C+60, 140))
    g['P'] = U([st(), bar(0, 340, C-CH), bar(0, 340, 226), right(cr(-20, 226, 690, C), 335)])
    g['Q'] = U([g['O'], para(390, 60, 520, -140, 175)])
    g['R'] = U([st(), bar(0, 340, C-CH), bar(0, 340, 246), right(cr(-20, 246, 690, C), 335), para(300, 300, 520, 0, 182)])
    a = U([half('l', 0, m, 600, C+O), box(299, C+O-CH, 645, C+O), box(299, m, 346, m+CH)])
    g['S'] = U([a, turn(a, 345, C/2)])
    g['T'] = U([bar(0, 680, C-CH), st(261)])
    g['U'] = U([cr(0, -O, 720, 560).intersection(box(-9, -99, 999, 275)), st(0, 274), st(562, 274)])
    g['V'] = U([para(0, C, 285, 0, 180), para(570, C, 285, 0, 180)])
    g['W'] = U([para(0, C, 215, 0, 172), para(450, C, 215, 0, 172), para(450, C, 685, 0, 172), para(900, C, 685, 0, 172)])
    g['X'] = U([para(0, C, 520, 0, 200), para(520, C, 0, 0, 200)])
    g['Y'] = U([para(0, C, 271, 260, 186), para(542, C, 271, 260, 186), box(285, 0, 443, 340)])
    g['Z'] = U([bar(0, 640, 0), bar(0, 640, C-CH), para(0, 60, 440, C-60, 200)])
    return g

def lowercase():
    g = {}
    # letters that join a stem stay flat; o, c, e and s overshoot a little
    bowl = U([half('l', 0, 0, 760, X, V, H), box(379, 0, 520, H), box(379, X-H, 520, X)])
    stem = lambda h: box(0, 0, V, h)
    leg = lambda w: hook(-130, w, X, 255, cut=140)
    g['d'] = U([bowl, box(510, 0, 660, ASC)])
    g['g'] = U([bowl, box(510, -20, 660, X), ring(-140, -220, 660, 190).intersection(box(50, -400, 700, -14))])
    g['a'] = U([hook(-190, 640, X, 225, h=100, cut=50), half('l', 0, 0, 760, 336, V, 98), box(379, 0, 500, 98), box(379, 238, 500, 336)])
    g['n'] = U([stem(X), leg(640)])
    g['h'] = U([stem(ASC), leg(640)])
    g['m'] = U([stem(X), leg(950), box(400, 0, 550, X-20)])
    g['u'] = turn(g['n'], 320, X/2)
    g['r'] = U([stem(X), hook(-130, 760, X, 255, cut=140).intersection(box(0, 400, 440, 999))])
    g['t'] = U([box(100, 230, 250, 710), box(0, X-H, 440, X), turn(hook(-240, 380, X, 230, cut=40, foot=280), 240, X/2)])
    g['l'] = stem(ASC)
    g['i'] = U([stem(X), box(0, 624, V, ASC)])
    g['f'] = U([flipx(hook(-240, 380, ASC, 230, cut=40), 240), box(0, X-H, 440, X)])
    g['o'] = ring(0, -O, 690, X+O)
    g['c'] = ring(0, -O, 780, X+O).intersection(box(-9, -99, 580, 999))
    r = ring(0, -O, 680, X+O)
    g['e'] = U([r.intersection(box(-9, 214, 999, 999)), half('l', 0, -O, 680, X+O, V, H), box(339, -O, 610, H-O), box(120, 214, 560, 310)])
    a = U([half('l', 0, 217, 520, X+O, V, 103), box(259, X+O-103, 555, X+O), box(259, 217, 296, 320)])
    g['s'] = U([a, turn(a, 295, (217+320)/2)])
    g['oslash'] = g['o'].union(para(50, -55, 510, X+55, 130))
    g['b'] = flipx(g['d'], 330)
    g['p'] = turn(g['d'], 330, X/2)
    g['q'] = flipx(g['p'], 330)
    g['dotlessi'] = box(0, 0, V, X)
    tail = ring(-300, -220, V, 190).intersection(box(-120, -400, 400, -14))
    g['dotlessj'] = U([box(0, -20, V, X), tail])
    g['j'] = U([g['dotlessj'], box(0, 624, V, ASC)])
    g['k'] = U([box(0, 0, V, ASC), box(100, 216, 300, 324), para(400, X, 200, 225, 190), para(430, 0, 200, 315, 190)])
    g['v'] = U([para(0, X, 220, 0, 168), para(440, X, 220, 0, 168)])
    g['w'] = U([para(0, X, 170, 0, 158), para(355, X, 170, 0, 158), para(355, X, 540, 0, 158), para(710, X, 540, 0, 158)])
    g['x'] = U([para(0, X, 410, 0, 186), para(410, X, 0, 0, 186)])
    gt = ring(-160, -220, 640, 190).intersection(box(30, -400, 700, -14))
    g['y'] = U([g['u'], box(490, -20, 640, 100), gt])
    g['z'] = U([box(0, 0, 520, H), box(0, X-H, 520, X), para(0, 50, 330, X-50, 190)])
    return g

def figures():
    g = {}; W = 640; m = (C-CH)/2
    g['zero'] = cr(0, -O, W, C+O)
    g['one'] = U([box(210, 0, 210+CV, C), Polygon([(210, C), (0, C-150), (0, C-290), (230, C-140)])])
    a = U([half('r', 40, m, W, C+O), box(30, C+O-CH, 341, C+O)])
    g['two'] = U([a, box(299, m, 341, m+CH), half('l', 0, CH-m, 600, m+CH).intersection(box(-9, CH-1, 999, 999)), box(0, 0, W, CH)])
    up = U([a, box(170, m, 341, m+CH)])
    g['three'] = U([up, af.scale(up, 1, -1, origin=(0, C/2))])
    g['four'] = U([box(400, 0, 400+CV, C), box(0, 142, 680, 142+CH), para(0, 200, 330, C, 170)])
    b = U([half('r', 40, -O, W, m+CH+20), box(0, -O, 341, CH-O)])
    g['five'] = U([box(0, C-CH, 600, C), box(0, m+20, 150, C), box(0, m+20, 341, m+CH+20), b])
    bowl = m+CH+20; mid = (bowl-O)/2
    g['six'] = U([cr(0, -O, W, bowl), half('l', 0, 2*mid-C-O, W, C+O).intersection(box(-9, mid, 999, 999)), box(319, C+O-CH, 595, C+O)])
    g['nine'] = turn(g['six'], W/2, C/2)
    g['seven'] = U([box(0, C-CH, W, C), para(130, 0, W-190, C-60, 178)])
    g['eight'] = U([cr(0, -O, W, m+CH), cr(20, m, W-20, C+O)])
    return g

def marks():
    g = {}
    dot = box(0, 0, V, 150)
    comma = Polygon([(0, 150), (V, 150), (V, 20), (80, -130), (0, -130), (40, 0), (0, 0)])
    g['period'] = dot; g['comma'] = comma
    g['colon'] = U([dot, af.translate(dot, 0, X-150)]); g['semicolon'] = U([comma, af.translate(dot, 0, X-150)])
    g['ellipsis'] = U([af.translate(dot, i*250) for i in range(3)])
    g['periodcentered'] = af.translate(dot, 0, 250)
    g['exclam'] = U([dot, Polygon([(0, C), (V, C), (132, 220), (18, 220)])]); g['exclamdown'] = turn(g['exclam'], V/2, X/2)
    g['question'] = U([half('r', 0, 280, 590, C+O), box(0, C+O-CH, 296, C+O), box(216, 280, 296, 396), box(216, 205, 216+V, 396), box(216, 0, 216+V, 145)]); g['questiondown'] = turn(g['question'], 295, X/2)
    g['quotesingle'] = Polygon([(0, C), (130, C), (112, 470), (18, 470)]); g['quotedbl'] = U([g['quotesingle'], af.translate(g['quotesingle'], 200)])
    up = af.translate(comma, 0, C-150)
    g['quoteright'] = up; g['quotedblright'] = U([up, af.translate(up, 220)])
    g['quoteleft'] = turn(up, V/2, C-140); g['quotedblleft'] = U([g['quoteleft'], af.translate(g['quoteleft'], 220)])
    g['quotesinglbase'] = comma; g['quotedblbase'] = U([comma, af.translate(comma, 220)])
    g['hyphen'] = box(0, 216, 330, 324); g['endash'] = box(0, 216, 500, 324); g['emdash'] = box(0, 216, 900, 324)
    g['underscore'] = box(0, -190, 600, -90)
    p = ring(0, -140, 560, 860, 145, 110).intersection(box(-9, -200, 260, 999))
    g['parenleft'] = p; g['parenright'] = flipx(p, 130)
    b = U([box(0, -140, 140, 860), box(0, 755, 270, 860), box(0, -140, 270, -35)])
    g['bracketleft'] = b; g['bracketright'] = flipx(b, 135)
    c = U([box(100, -140, 240, 860), box(100, 755, 330, 860), box(100, -140, 330, -35), Polygon([(100, 460), (0, 400), (0, 320), (100, 260)])])
    g['braceleft'] = c; g['braceright'] = flipx(c, 165)
    g['slash'] = para(0, -110, 300, 830, 150); g['backslash'] = flipx(g['slash'], 225); g['bar'] = box(0, -160, 120, 860)
    g['plus'] = U([box(0, 306, 540, 414), box(205, 90, 335, 630)]); g['minus'] = box(0, 306, 540, 414)
    g['multiply'] = af.rotate(g['plus'], 45, origin=(270, 360)); g['divide'] = U([g['minus'], box(200, 500, 340, 630), box(200, 90, 340, 220)])
    g['equal'] = U([box(0, 210, 540, 318), box(0, 402, 540, 510)])
    gt = line([(20, 620), (400, 360), (20, 100)], 125).intersection(box(0, 60, 999, 660)); g['greater'] = gt; g['less'] = flipx(gt, 260)
    g['asciitilde'] = line([(0, 300), (150, 410), (390, 310), (540, 420)], 105)
    g['asciicircum'] = line([(20, 460), (240, 690), (460, 460)], 110).intersection(box(-99, 440, 999, C))
    g['numbersign'] = U([para(100, 0, 190, C, 120), para(400, 0, 490, C, 120), box(0, 180, 680, 280), box(30, 440, 710, 540)])
    r = cr(0, 380, 330, C+O, 105, 85)
    g['percent'] = U([r, af.translate(r, 520, -390), para(260, 0, 440, C, 130)])
    g['asterisk'] = U([af.rotate(box(-50, -170, 50, 170), a, origin=(0, 0)) for a in (0, 60, 120)]); g['asterisk'] = af.translate(g['asterisk'], 160, 550)
    g['degree'] = ring(0, 420, 300, C+O, 95, 85)
    f = capitals()
    g['dollar'] = U([f['S'], box(285, -110, 405, 60), box(285, 660, 405, 830)])
    g['Euro'] = U([af.translate(f['C'], 60), box(0, 375, 500, 455), box(0, 262, 470, 342)])
    g['sterling'] = U([cr(110, 100, 900, C+O).intersection(U([box(0, C-CH-30, 620, 999), box(0, 300, 270, 999)])), box(110, 50, 268, 420), box(0, 300, 520, 400), box(0, 0, 640, CH)])
    g['ampersand'] = U([cr(75, 325, 555, C+O, 145, 105), half('l', 0, 0, 600, 430), box(299, 0, 470, CH), para(180, 430, 520, 0, 195), para(430, 0, 610, 330, 160)])
    o = ring(0, -190, 1000, 760, 105, 90)
    inner = ring(230, 90, 690, 500, 120, 90)
    g['at'] = U([o.difference(box(560, -110, 1100, 90)).difference(box(700, -200, 1100, 90)), inner, box(570, 90, 690, 500), box(570, 90, 960, 180)])
    o = ring(0, -O, 820, C+O, 85, 75)
    g['copyright'] = U([o, ring(210, 165, 740, 555, 105, 85).intersection(box(0, 0, 590, 999))])
    g['guillemotleft'] = U([af.translate(line([(260, 490), (60, 280), (260, 70)], 110).intersection(box(-99, 90, 270, 470)), dx) for dx in (0, 220)]); g['guillemotright'] = flipx(g['guillemotleft'], 250)
    g['guilsinglleft'] = line([(260, 490), (60, 280), (260, 70)], 110).intersection(box(-99, 90, 270, 470)); g['guilsinglright'] = flipx(g['guilsinglleft'], 140)
    ar = U([box(0, 306, 560, 414), line([(400, 640), (680, 360), (400, 80)], 150).intersection(box(330, 100, 999, 620))]); g['arrowright'] = ar
    g['arrowleft'] = flipx(ar, 380); g['arrowup'] = af.rotate(ar, 90, origin=(380, 360)); g['arrowdown'] = af.rotate(ar, -90, origin=(380, 360))
    return g

# accents sit on y=0 and are centred on x=0
ACC = dict(
    grave=Polygon([(-150, 150), (10, 150), (100, 0), (-20, 0)]), acute=Polygon([(150, 150), (-10, 150), (-100, 0), (20, 0)]),
    circumflex=Polygon([(-80, 150), (80, 150), (190, 0), (60, 0), (0, 65), (-60, 0), (-190, 0)]),
    caron=Polygon([(-80, 0), (80, 0), (190, 150), (60, 150), (0, 85), (-60, 150), (-190, 150)]),
    dieresis=U([box(-175, 5, -45, 135), box(45, 5, 175, 135)]), tilde=line([(-190, 25), (-80, 100), (80, 40), (190, 115)], 88),
    ring=af.translate(ring(0, 0, 220, 190, 66, 55), -110), macron=box(-170, 20, 170, 115),
    cedilla=Polygon([(-40, 10), (60, 10), (40, -50), (130, -90), (110, -200), (-90, -200), (-90, -130), (10, -125), (-50, -70)]))
ACC_UNI = dict(grave=0x60, acute=0xB4, circumflex=0x2C6, caron=0x2C7, dieresis=0xA8, tilde=0x2DC, ring=0x2DA, macron=0xAF, cedilla=0xB8)
COMPOSED = {}
for a, cs in dict(grave='AEIOUaeiou', acute='AEIOUYaeiouyCcNnSsZz', circumflex='AEIOUaeiou', dieresis='AEIOUYaeiouy', tilde='ANOano', ring='Aa', cedilla='Cc', caron='CcSsZzRr', macron='AEIOUaeiou').items():
    comb = dict(grave=0x300, acute=0x301, circumflex=0x302, dieresis=0x308, tilde=0x303, ring=0x30A, cedilla=0x327, caron=0x30C, macron=0x304)[a]
    for c in cs: COMPOSED[c+a] = (c, a, ord(unicodedata.normalize('NFC', c+chr(comb))))

UNI = dict(zip('zero one two three four five six seven eight nine'.split(), range(48, 58)))
UNI |= dict(period='.', comma=',', colon=':', semicolon=';', ellipsis='…', periodcentered='·', exclam='!', exclamdown='¡', question='?', questiondown='¿', quotesingle="'", quotedbl='"', quoteright='’', quoteleft='‘', quotedblright='”', quotedblleft='“', quotesinglbase='‚', quotedblbase='„', hyphen='-', endash='–', emdash='—', underscore='_', parenleft='(', parenright=')', bracketleft='[', bracketright=']', braceleft='{', braceright='}', slash='/', backslash='\\', bar='|', plus='+', minus='−', multiply='×', divide='÷', equal='=', greater='>', less='<', asciitilde='~', asciicircum='^', numbersign='#', percent='%', asterisk='*', degree='°', dollar='$', Euro='€', sterling='£', ampersand='&', at='@', copyright='©', guillemotleft='«', guillemotright='»', guilsinglleft='‹', guilsinglright='›', arrowright='→', arrowleft='←', arrowup='↑', arrowdown='↓', Oslash='Ø', oslash='ø', dotlessi='ı', dotlessj='ȷ')

def bearings(name):
    """left, right space: straight sides need most, round ones less, open and diagonal ones least"""
    L = 62 if name in 'BDEFHIKLMNPRUbhijklmnpru' or len(name) > 1 else 38
    R = 62 if name in 'HIJMNUadghijlmnquy' or len(name) > 1 else 38
    if name in set('AVWXYTvwxzZ') : L = R = 16
    if name in ('J', 'y', 'z', 'Z'): L = 30
    if name in 'KRkrLEFft' and len(name) == 1: R = 18
    if name in 'ft': L = 14
    if name in ('Oslash', 'oslash'): L = R = 38
    if name in ('dotlessj', 'j'): L = 62
    if len(name) == 1 and name.isupper(): L += 8; R += 8
    return L, R

def weld(s):
    """Close hairline seams and pinholes left by the joints."""
    s = s.buffer(5, join_style='mitre').buffer(-5, join_style='mitre')
    ps = s.geoms if hasattr(s, 'geoms') else [s]
    return U([Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area > 1500]) for p in ps])

def glyphs():
    out = {}
    raw = {**capitals(), **lowercase(), **figures(), **marks()}
    for n, s in raw.items():
        s = weld(s)
        x0, _, x1, _ = s.bounds
        if n in ('j', 'dotlessj'): x0 = 0
        L, R = bearings(n)
        if n in UNI and isinstance(UNI[n], int):          # figures share one width
            w = 730; L = (w-(x1-x0))/2; adv = w
        else: adv = L+(x1-x0)+R
        u = UNI.get(n); u = ord(n) if u is None else u if isinstance(u, int) else ord(u)
        out[n] = (round(adv), af.translate(s, L-x0), u)
    return out
