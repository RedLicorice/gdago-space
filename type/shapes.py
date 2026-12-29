"""Building blocks for the letters, as solid geometry. Units: 1000/em, y up."""
from shapely.geometry import Polygon, box as _box

# lowercase: vertical stroke, horizontal stroke, x-height, ascender, overshoot of the round letters
V, H, X, ASC, O = 150, 108, 540, 760, 10
K = 0.74  # cubic handle length: 0.55 is a circle, 1 a rectangle

def box(a, b, c, d): return _box(min(a, c), min(b, d), max(a, c), max(b, d))
def squircle(x0, y0, x1, y1, k=K, n=14):
    cx, cy, rx, ry = (x0+x1)/2, (y0+y1)/2, (x1-x0)/2, (y1-y0)/2
    pts = []
    corners = [((1,0),(1,k),(k,1),(0,1)), ((0,1),(-k,1),(-1,k),(-1,0)), ((-1,0),(-1,-k),(-k,-1),(0,-1)), ((0,-1),(k,-1),(1,-k),(1,0))]
    for p0, p1, p2, p3 in corners:
        for i in range(n):
            t = i/n; u = 1-t
            f = lambda j: u**3*p0[j]+3*u*u*t*p1[j]+3*u*t*t*p2[j]+t**3*p3[j]
            pts.append((cx+rx*f(0), cy+ry*f(1)))
    return Polygon(pts)
def ring(x0, y0, x1, y1, v=None, h=None, k=K):
    v = V if v is None else v; h = H if h is None else h
    return squircle(x0, y0, x1, y1, k).difference(squircle(x0+v, y0+h, x1-v, y1-h, k))
def hook(x0, x1, top, rad=250, h=None, cut=None, foot=0):
    """A bar at `top` that bends down into a leg on the right, straight below the bend."""
    r = ring(x0, top-2*rad, x1, top, h=h).intersection(box(x0+V if cut is None else cut, top-rad, x1+9, top+9))
    c = (x0+x1)/2; left = x0+V if cut is None else cut
    if left < c: r = r.difference(box(left-9, -999, c, 1999)).union(box(left, top-(H if h is None else h), c+1, top))
    return r.union(box(x1-V, foot, x1, top-rad+1))
