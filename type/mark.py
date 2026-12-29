"""The mark: a G whose bar is the caret of a prompt. python mark.py <folder>"""
import os, sys
import numpy as np
from shapely.geometry import LineString
from shapes import box, ring
from steel import layers, signed, solid_contours, spline

def path(contours):
    o = ''
    for c in contours:
        n = len(c); on = [p[2] for p in c]; P = [np.array(p[:2]) for p in c]; q = []
        for i in range(n):
            q.append((P[i], on[i]))
            if not on[i] and not on[(i+1) % n]: q.append(((P[i]+P[(i+1) % n])/2, True))
        s = next(i for i, x in enumerate(q) if x[1]); q = q[s:]+q[:s]
        f = lambda p: f'{p[0]:.0f} {1000-p[1]:.0f}'
        o += 'M'+f(q[0][0]); i = 1
        while i < len(q):
            if q[i][1]: o += 'L'+f(q[i][0]); i += 1
            else: o += 'Q'+f(q[i][0])+' '+f(q[(i+1) % len(q)][0]); i += 2
        o += 'Z'
    return o
c = ring(0, 0, 1000, 1000, 200, 170, k=.76).difference(box(640, 330, 1100, 670))
chev = LineString([(330, 640), (480, 500), (330, 360)]).buffer(52, cap_style='square', join_style='mitre')
bar = box(600, 360, 1000, 490)
def svg(etch, fg, ac, bg=None, pad=60, style=''):
    def p(s, col, seed):
        k = solid_contours(s)
        if etch:
            for rs in layers(s, seed):
                for i, r in enumerate(rs):
                    r = np.array(r); r = r[::-1] if (signed(r) > 0) != (i == 0) else r
                    r = spline(r); k = k+[[(x, y, False) for x, y in r]] if len(r) > 2 else k
        return f'<path fill="{col}" d="{path(k)}"/>'
    b = f'<rect x="{-pad}" y="{-pad}" width="{1000+2*pad}" height="{1000+2*pad}" rx="{bg[1]}" fill="{bg[0]}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-pad} {-pad} {1000+2*pad} {1000+2*pad}">{style}{b}{p(c, fg, 21)}{p(chev, fg, 5)}{p(bar, ac, 9)}</svg>'


def bar_layers(w=640, h=170):
    """The outlines of the layers of a bar of steel, up to its very edge: a CSS mask for the hero's button."""
    o = ''
    for rs in layers(box(-40, -40, w+40, h+40), 9):
        for r in rs:
            r = spline(np.array(r))
            if len(r) > 2: o += path([[(x, y+1000-h, False) for x, y in r]])
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="xMidYMid slice"><path fill="none" stroke="#000" stroke-width="2.4" d="{o}"/></svg>'

if __name__ == '__main__':
    out = sys.argv[1]
    files = {
        # used through <use href="/img/mark-etched.svg#mark">, or #steel and #caret alone, so it takes the colours of where it stands
        'mark-etched': svg(True, 'currentColor', 'var(--ember, #e5322d)').replace('<path', '<g id="mark"><g id="steel"><path', 1).replace('<path fill="var(', '</g><path id="caret" fill="var(').replace('</svg>', '</g></svg>'),
        'bar-etched': bar_layers(),
        'favicon': svg(False, '#e8eaed', '#ff4b4b', bg=('#141519', 270), pad=220),
    }
    for n, s in files.items(): open(os.path.join(out, n+'.svg'), 'w').write(s)
