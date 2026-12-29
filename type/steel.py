"""Pattern-welded steel: the layers inside a letter, and outlines as few well placed points."""
import math
import numpy as np, contourpy, shapely
from shapely.geometry import LineString, Polygon

RIM, PITCH, SHARE, STEP = 15, 50., .38, 5   # solid edge, layer height, share of dark steel, grid

rng = np.random.default_rng(11)
PERM = rng.permutation(512)
GRAD = rng.normal(size=(512, 2)); GRAD /= np.linalg.norm(GRAD, axis=1)[:, None]
def noise(x, y):
    xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
    xf, yf = x-xi, y-yi
    s = lambda t: t*t*t*(t*(t*6-15)+10)
    def g(i, j):
        v = GRAD[PERM[(PERM[(xi+i) % 512]+yi+j) % 512]]
        return v[..., 0]*(xf-i)+v[..., 1]*(yf-j)
    u, v = s(xf), s(yf)
    return ((g(0, 0)*(1-u)+g(1, 0)*u)*(1-v)+(g(0, 1)*(1-u)+g(1, 1)*u)*v)*1.5

def field(X, Y):
    """Ladder pattern: grooves cut across the bar make the layers rise and fall; the hammer does the rest."""
    warp = X+60*noise(X/420+5, Y/300)
    return Y/PITCH*.86+1.75*np.cos(warp/128*math.pi)+1.7*noise(X/330+7, Y/250)+.5*noise(X/140, Y/120+30)

def layers(shape, seed):
    """Dark steel inside `shape`, never closer than RIM to its edge."""
    r = np.random.default_rng(seed); ox, oy = r.uniform(0, 9000, 2)
    x0, y0, x1, y1 = shape.bounds
    xs, ys = np.arange(x0-STEP, x1+2*STEP, STEP), np.arange(y0-STEP, y1+2*STEP, STEP)
    X, Y = np.meshgrid(xs, ys)
    pts = shapely.points(X, Y); shapely.prepare(shape)
    inside = shapely.contains(shape, pts)
    dist = np.where(inside, shapely.distance(pts, shape.boundary), -STEP)
    share = np.clip(SHARE*(1+.75*noise((X+ox)/170+50, (Y+oy)/90+4)), .12, .62)
    g = np.cos(2*np.pi*field(X+ox, Y+oy))-np.cos(np.pi*share)
    g = np.minimum(g, (dist-RIM)/9)
    polys, offs = contourpy.contour_generator(xs, ys, g, fill_type=contourpy.FillType.OuterOffset).filled(0, 99)
    out = []
    for p, o in zip(polys, offs):
        rings = [p[a:b-1] for a, b in zip(o[:-1], o[1:])]
        q = Polygon(rings[0], rings[1:])
        if q.area < 420: continue
        out.append([q.exterior.coords[:-1]]+[h.coords[:-1] for h in q.interiors if Polygon(h).area > 120])
    return out

def signed(a): x, y = a[:, 0], a[:, 1]; return .5*np.sum(x*np.roll(y, -1)-np.roll(x, -1)*y)
def spline(ring, tol=1.3, longest=46):
    """Few points, used as the control polygon of a quadratic B-spline (all off-curve)."""
    a = np.array(ring); n = len(a)
    k = np.argmax(np.hypot(*(a-a[0]).T))
    def simp(part): return np.array(LineString(part).simplify(tol).coords)
    a = np.vstack([simp(a[:k+1])[:-1], simp(np.vstack([a[k:], a[:1]]))[:-1]])
    out = []
    for p, q in zip(a, np.roll(a, -1, 0)):
        m = max(1, math.ceil(np.hypot(*(q-p))/longest))
        out += [p+(q-p)*i/m for i in range(m)]
    return np.array(out)

def closed_position(rings):
    """Where each point goes when its layer closes: the centre of the largest ball tangent to it inside."""
    P = np.vstack(rings); N = []
    for r in rings:
        t = np.roll(r, -1, 0)-np.roll(r, 1, 0); t /= np.maximum(np.hypot(*t.T), 1e-6)[:, None]
        N.append(np.column_stack([-t[:, 1], t[:, 0]]))          # left of travel: outer ccw, holes cw
    N = np.vstack(N)
    dense = np.vstack([np.vstack([r*(1-f)+np.roll(r, -1, 0)*f for f in (0, .25, .5, .75)]) for r in rings])
    d = dense[None]-P[:, None]; dot = np.einsum('ijk,ik->ij', d, N); sq = (d**2).sum(-1)
    rad = np.where((dot > 1e-3) & (sq > 4), sq/(2*np.maximum(dot, 1e-3)), 1e9).min(1)
    rad = np.minimum(rad, 40)
    out, i = [], 0
    for r in rings:                                              # neighbours close at the same pace
        n = len(r); q = rad[i:i+n]; q = np.minimum(q, (np.roll(q, 1)+np.roll(q, -1))/2+9)
        out.append(r+N[i:i+n]*q[:, None]); i += n
    return np.vstack(out)

def solid_contours(shape):
    """Outline: corners and line ends on-curve, everything else control points."""
    out = []
    for poly in (shape.geoms if hasattr(shape, 'geoms') else [shape]):
        for k, rg in enumerate((poly.exterior, *poly.interiors)):
            a = np.array(rg.simplify(.01).coords)[:-1]
            if (signed(a) > 0) == (k == 0): a = a[::-1]          # TrueType: outer clockwise
            keep = [i for i in range(len(a)) if np.hypot(*(a[i]-a[i-1])) > 5]; a = a[keep]
            v = np.roll(a, -1, 0)-a; L = np.hypot(*v.T); u = v/L[:, None]
            ang = np.degrees(np.abs(np.arctan2(np.roll(u, 1, 0)[:, 0]*u[:, 1]-np.roll(u, 1, 0)[:, 1]*u[:, 0], (np.roll(u, 1, 0)*u).sum(1))))
            corner = ang > 30
            pts = []
            for i in range(len(a)):
                j = (i+1) % len(a); pts.append((*a[i], bool(corner[i])))
                if L[i] > 60:                                     # keep long lines straight
                    if not corner[i]: pts.append((*(a[i]+u[i]*24), True))
                    if not corner[j]: pts.append((*(a[j]-u[i]*24), True))
            out.append(pts)
    return out

