# cena 3D das imagens do site: python cena.py <camera> <saida.png> <largura> <altura> <amostras> [passo do contêiner]
import bpy, sys, math, random, os
from mathutils import Vector, Matrix, Euler
CAM, OUT, RW, RH, SPP = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
STEP = float(sys.argv[6]) if len(sys.argv) > 6 else 0
HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; COL = S.collection

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return [(v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4) for v in c] + [1]
_m = {}
def mat(name, col, rough=.4, metal=0, coat=0, sss=0, emit=0):
    if name in _m: return _m[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(col); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .12
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.12, .1, .08)
    _m[name] = m; return m
def mesh(name, V, F, m, smooth=True, parent=None, ang=35):
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.update(); o = bpy.data.objects.new(name, me); COL.objects.link(o); me.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth = True
        me.set_sharp_from_angle(angle=math.radians(ang))
    if parent: o.parent = parent
    return o
def bevel(o, w, seg=3):
    b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = seg; b.limit_method = 'ANGLE'; b.harden_normals = False; return o
def box(c, s, m, parent=None, bv=.03, name='box'):
    x, y, z = [v/2 for v in s]; V = [(c[0]+a*x, c[1]+b*y, c[2]+d*z) for a in (-1, 1) for b in (-1, 1) for d in (-1, 1)]
    F = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    return bevel(mesh(name, V, F, m, True, parent), bv)
def empty(loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    e = bpy.data.objects.new('e', None); COL.objects.link(e); e.location = loc; e.rotation_euler = rot
    if parent: e.parent = parent
    return e
def lathe(prof, n, m, parent=None, rf=None, name='lathe', ang=40):
    V, F = [], []
    for i, (r, z) in enumerate(prof):
        for k in range(n):
            a = 2*math.pi*k/n; rr = r*(1 if rf is None else 1) - (rf(a, i, z) if rf else 0); V.append((rr*math.cos(a), rr*math.sin(a), z))
    for i in range(len(prof)-1):
        for k in range(n): F.append((i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k))
    if prof[-1][0] < 1e-6 or True: V.append((0, 0, prof[-1][1])); c = len(V)-1; F += [((len(prof)-1)*n+k, (len(prof)-1)*n+(k+1) % n, c) for k in range(n)]
    return mesh(name, V, F, m, True, parent, ang)
def poly(pts, z, h, m, parent=None, bv=.012, name='poly'):
    n = len(pts); V = [(x, y, z) for x, y in pts] + [(x, y, z+h) for x, y in pts]
    F = [tuple(range(n))[::-1], tuple(range(n, 2*n))] + [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]
    return bevel(mesh(name, V, F, m, False, parent), bv, 2)
ARROW = [(0, 9.5), (9, 0), (3.5, 0), (3.5, -9.5), (-3.5, -9.5), (-3.5, 0), (-9, 0)]
FONT = bpy.data.fonts.load(os.path.join(HERE, 'fredoka700.ttf'))
def text(t, size, z, m, parent):
    c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.font = FONT; c.size = size; c.extrude = .012; c.bevel_depth = .004; c.align_x = 'CENTER'; c.align_y = 'CENTER'
    o = bpy.data.objects.new('t', c); COL.objects.link(o); c.materials.append(m); o.parent = parent; o.location = (0, .0, z); return o

# ---------- tampinha PET ----------
COLORS = dict(azul='#1266e3', verm='#df2a22', amar='#f7b500', verde='#139a58', branca='#f4f4f1', preta='#17191e', laranja='#f4661b', ceu='#4fb4f0', rosa='#ee6f9d', roxa='#6b4bd6', cinza='#9aa0a8')
CAPH = 1.22
def cap(loc, sym, color, rot=0, tilt=(0, 0), z=0, parent=None):
    R = 1.4; N = 720; T = 96
    prof = [(R*.93, 0), (R*.955, .03), (R*.955, .16), (R*.925, .19), (R*.925, .215), (R, .25), (R, .3), (R, CAPH-.2), (R*.992, CAPH-.11), (R*.965, CAPH-.045), (R*.93, CAPH-.012), (R*.89, CAPH), (R*.868, CAPH-.004), (R*.855, CAPH-.03), (R*.84, CAPH-.034), (R*.45, CAPH-.034), (.02, CAPH-.034)]
    def rf(a, i, zz):
        if i < 5 or i > 10: return 0
        t = .5+.5*math.cos(a*T); t = t*t*(3-2*t); k = {5: .9, 6: 1, 7: 1, 8: .8, 9: .35, 10: .05}[i]; return .042*t*k
    e = empty(loc, (math.radians(tilt[0]), math.radians(tilt[1]), math.radians(rot)), parent); e.location.z += z
    lathe(prof, N, mat('p_'+color, COLORS[color], .3, 0, .25, .06), e, rf, 'cap', 50)
    ink = mat('tinta_p', '#0e1014', .5) if color in ('branca', 'amar', 'ceu', 'laranja', 'rosa', 'cinza', 'verde') and color not in ('verde',) else mat('tinta_b', '#ffffff', .45)
    zt = CAPH-.036
    if not sym: return e
    if sym in 'UDLR' and len(sym) == 1 and sym != 'Q':
        g = empty((0, 0, 0), (0, 0, math.radians({'U': 0, 'L': 90, 'D': 180, 'R': -90}[sym])), e); poly([(x*.082, y*.082) for x, y in ARROW], zt, .022, ink, g, .008)
    else: text('R' if sym == 'Q' else sym, 1.62, zt+.012, ink, e)
    return e

# ---------- contêiner ----------
def container(loc, rotz=0, s=2.62, parent=None, look=(.0, .0), roll=0):
    e0 = empty(loc, (0, 0, 0), parent); h = s/2
    piv = empty((h, 0, 0), (0, roll, 0), e0); e = empty((-h, 0, h), (0, 0, rotz), piv)
    blue, deep, dark = mat('ct', '#1c62dd', .38, 0, .35), mat('ctd', '#154db2', .4, 0, .3), mat('canto', '#1b1f28', .45, 0, .2)
    b = s*.085; box_in = h-b*.55
    def panel(M):  # chapa ondulada de um lado
        n = 6; w = s-2*b; prof = []; p = w/n
        for i in range(n):
            x = -w/2+i*p; prof += [(x+p*.06, 0), (x+p*.2, -.1), (x+p*.62, -.1), (x+p*.76, 0)]
        prof = [(-w/2, 0)]+prof+[(w/2, 0)]; V = []; F = []
        for x, d in prof: V += [(x, d, -w/2), (x, d, w/2)]
        for i in range(len(prof)-1): F.append((2*i, 2*i+2, 2*i+3, 2*i+1))
        o = mesh('chapa', V, F, blue, False, e); o.matrix_local = M; bevel(o, .035, 3)
        for pz in o.data.polygons: pz.use_smooth = True
    d = h-.02
    for k in range(4): panel(Matrix.Rotation(k*math.pi/2, 4, 'Z') @ Matrix.Translation((0, -d+.1, 0)))
    panel(Matrix.Rotation(-math.pi/2, 4, 'X') @ Matrix.Translation((0, -d+.1, 0)))
    for a in (-1, 1):
        for c in (-1, 1):
            q = h-b/2; L = s-b
            box((a*q, c*q, 0), (b, b, L), deep, e, .03); box((0, a*q, c*q), (L, b, b), deep, e, .03); box((a*q, 0, c*q), (b, L, b), deep, e, .03)
            for z in (-1, 1): box((a*(h-b*.62), c*(h-b*.62), z*(h-b*.62)), (b*1.42, b*1.42, b*1.42), dark, e, .035)
    # olhos na frente (lado de baixo da folha)
    wh, nv = mat('olho', '#ffffff', .22, 0, .6), mat('pup', '#0c1738', .18, 0, .8)
    for sx in (-1, 1):
        g = empty((sx*s*.205, -h-.012, s*.075), (math.pi/2, 0, 0), e); R = s*.178
        dome = lambda r, z0, zh, m: lathe([(r, z0)]+[(r*math.cos(t*math.pi/2/8), z0+zh*math.sin(t*math.pi/2/8)) for t in range(1, 8)]+[(.004, z0+zh)], 96, m, g, None, 'olho', 60)
        dome(R*1.13, -.02, .05, nv); dome(R, .012, .1, wh)
        g2 = empty((look[0]*R, look[1]*R, .075), (0, 0, 0), g); q = lathe([(R*.54, 0), (R*.52, .03), (R*.4, .055), (.004, .07)], 72, nv, g2, None, 'pupila', 60)
        g3 = empty((look[0]*R+R*.17, look[1]*R+R*.22, .15), (0, 0, 0), g); lathe([(R*.17, 0), (R*.12, .012), (.003, .016)], 40, mat('brilho', '#ffffff', .3), g3, None, 'brilho', 60)
    # setas em cima
    for k in range(4):
        g = empty((0, 0, h-.005), (0, 0, k*math.pi/2), e); poly([(x*.034, y*.034+s*.225) for x, y in ARROW], 0, .03, mat('seta', '#ffffff', .4), g, .008)
    return e0

# ---------- obstáculos ----------
def tires(loc, n=3, parent=None):
    e = empty(loc, (0, 0, 0), parent); m = mat('borracha', '#1c1e22', .62)
    for i in range(n):
        R, r = 1.16, .3; P = []
        for t in range(28):
            a = 2*math.pi*t/28; c, s_ = math.cos(a), math.sin(a); f = lambda v: math.copysign(abs(v)**.62, v); P.append((R-r*1.15+r*1.25*f(c), .3+r*f(s_)))
        V, F = [], []; N = 240
        for k in range(N):
            a = 2*math.pi*k/N; tr = .035 if (k//4) % 2 else 0
            for (x, z) in P: rr = x-(tr if x > R-.04 else 0); V.append((rr*math.cos(a), rr*math.sin(a), z))
        for k in range(N):
            for t in range(28): F.append((k*28+t, k*28+(t+1) % 28, ((k+1) % N)*28+(t+1) % 28, ((k+1) % N)*28+t))
        o = mesh('pneu', V, F, m, True, e, 50); o.location = (random.uniform(-.06, .06), random.uniform(-.06, .06), i*.6); o.rotation_euler = (0, 0, i*1.3)
def barrel(loc, col='#d9382c', parent=None, rz=0):
    e = empty(loc, (0, 0, rz), parent); R = .98; H = 2.3
    pr = [(R*.97, 0), (R, .04), (R, .1), (R*.96, .16)]
    for z in (.78, 1.52): pr += [(R*.96, z-.12), (R*1.0, z-.04), (R*1.0, z+.04), (R*.96, z+.12)]
    pr += [(R*.96, H-.16), (R, H-.1), (R, H-.03), (R*.97, H), (R*.92, H), (R*.9, H-.06), (.02, H-.06)]
    lathe(pr, 120, mat('barril'+col, col, .36, .1, .4), e, None, 'barril', 32)
    for z in (1.15,): lathe([(R*.963, z-.26), (R*.966, z-.255), (R*.966, z+.255), (R*.963, z+.26)], 120, mat('faixa', '#f6f4ee', .45), e, None, 'faixa', 60)
    g = empty((.42, .3, H-.07), (0, 0, 0), e); lathe([(.17, 0), (.17, .06), (.15, .08), (.01, .08)], 40, mat('metal', '#c9ccd2', .3, .9), g)
def crate(loc, s=2.15, parent=None, rz=0):
    e = empty(loc, (0, 0, rz), parent); a, b = mat('mad', '#d99a52', .6), mat('mad2', '#b87632', .62); h = s/2
    box((0, 0, h), (s*.9, s*.9, s*.9), b, e, .02)
    t = s*.13
    for k in range(4):
        g = empty((0, 0, h), (0, 0, k*math.pi/2), e)
        for x in (-1, 1): box((x*(h-t/2), -h+.05, 0), (t, .12, s), a, g, .025)
        for z in (-1, 1): box((0, -h+.045, z*(h-t/2)), (s-2*t, .1, t), a, g, .025)
        dg = empty((0, -h+.06, 0), (0, math.radians(45), 0), g); box((0, 0, 0), ((s-2*t)*1.3, .07, t*.9), a, dg, .02)
    for i in range(5): box((0, -h+t/2+i*(s-t)/4, s-.03), (s, (s-t)/4-.05, .09), a, e, .02)
def bag(loc, parent, rz=0, m=None, L=1.05, W=.62, H=.42):
    V, F = [], []; n, k = 28, 14
    for i in range(k+1):
        ph = -math.pi/2+math.pi*i/k
        for j in range(n):
            th = 2*math.pi*j/n; f = lambda v, p: math.copysign(abs(v)**p, v); x = f(math.cos(ph), .55)*f(math.cos(th), .6)*L/2; y = f(math.cos(ph), .55)*f(math.sin(th), .75)*W/2; z = f(math.sin(ph), .8)*H/2*(1-.25*(2*x/L)**4)
            V.append((x, y, z))
    for i in range(k):
        for j in range(n): F.append((i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j))
    o = mesh('saco', V, F, m or mat('saco', '#dfc48a', .85), True, parent, 180); o.location = loc; o.rotation_euler = (0, 0, rz); return o
def wall(x0, y0, x1, y1, parent):  # muro de sacos de areia entre duas casas
    a = math.atan2(y1-y0, x1-x0); L = math.hypot(x1-x0, y1-y0); g = empty((x0, y0, .03), (0, 0, a), parent)
    for r in range(3):
        n = 3 if r % 2 == 0 else 2
        for i in range(n): bag(((i+.5+(0 if n == 3 else .5))*L/3, random.uniform(-.03, .03), .2+r*.33), g, random.uniform(-.07, .07))
def flag(loc, parent=None):
    e = empty(loc, (0, 0, 0), parent); lathe([(.05, 0), (.05, 3.6), (.03, 3.63)], 24, mat('mastro', '#e9ebee', .3, .3), e)
    b = lathe([(.42, 0), (.42, .05), (.36, .1), (.06, .13)], 48, mat('canto', '#1b1f28', .45, 0, .2), e)
    nx, ny = 40, 24; W, H = 1.9, 1.25; V = []; F = []; idx = []
    for j in range(ny+1):
        for i in range(nx+1):
            u, v = i/nx, j/ny; V.append((.05+u*W, .16*math.sin(u*5.2+v*.8)*u**.6, 2.3+v*H-.1*u*u))
    for j in range(ny):
        for i in range(nx): F.append((j*(nx+1)+i, j*(nx+1)+i+1, (j+1)*(nx+1)+i+1, (j+1)*(nx+1)+i)); idx.append((i*6//nx+j*4//ny) % 2)
    o = mesh('pano', V, F, mat('pano_b', '#ffffff', .7), True, e, 180); o.data.materials.append(mat('pano_p', '#15171c', .7))
    for p, k in zip(o.data.polygons, idx): p.material_index = k
    so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .02

# ---------- folha ----------
random.seed(4)
SHEET = empty((0, 0, 0), (0, 0, 0))
def sheet():
    nx, ny = 84, 118; W, H = 21, 29.7; V, F = [], []
    for j in range(ny+1):
        for i in range(nx+1):
            x, y = -W/2+W*i/nx, -H/2+H*j/ny; c = max(0, (x+y-15.5))/9.5; c2 = max(0, (-x-y-21.5))/6; V.append((x, y, .012+1.7*c*c+.5*c2*c2))
    for j in range(ny):
        for i in range(nx): F.append((j*(nx+1)+i, j*(nx+1)+i+1, (j+1)*(nx+1)+i+1, (j+1)*(nx+1)+i))
    m = bpy.data.materials.new('folha'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(HERE, 'folha.png')); t.interpolation = 'Cubic'
    nt.links.new(t.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .75; b.inputs['Specular IOR Level'].default_value = .25
    o = mesh('folha', V, F, m, True, SHEET, 180); uv = o.data.uv_layers.new(name='u')
    for p in o.data.polygons:
        for li in p.loop_indices:
            v = o.data.vertices[o.data.loops[li].vertex_index].co; uv.data[li].uv = ((v.x+W/2)/W, (v.y+H/2)/H)
    so = o.modifiers.new('s', 'SOLIDIFY'); so.thickness = .02
SOLO = CAM == 'tampa'; ICO = CAM == 'icone'
if not (SOLO or ICO): sheet()
cx = lambda i: -10.5+1.2+3.1*(i+.5)      # centro da coluna
cy = lambda j: 14.85-6.8-3.1*(j+.5)      # centro da linha (0 em cima)
sx = lambda i: -10.5+2.75+3.1*(i % 6); sy = lambda i: 14.85-22.4-3.1*(i//6)
PATH = [(0, 3), (1, 3), (1, 2), (2, 2), (2, 1), (3, 1), (3, 0), (4, 0)]
k = min(int(STEP), len(PATH)-1); f = STEP-k; px, py = PATH[k]
END = k == len(PATH)-1
def montar_cena():
    container((cx(px), cy(py), .02), 0, 2.62, SHEET, (.0, .22) if END else (.3, .2), roll=math.radians(90)*f)
    tires((cx(2), cy(3), .02), 3, SHEET); barrel((cx(3), cy(2), .02), parent=SHEET); crate((cx(1), cy(1), .02), 2.15, SHEET, math.radians(5))
    if CAM != 'livre': barrel((cx(5), cy(1), .02), '#f3a81c', SHEET)
    wall(cx(4)-1.4, cy(2)-1.55, cx(4)+1.6, cy(2)-1.55, SHEET)
    flag((cx(4)+(1.62 if END else -.1), cy(0)+(1.3 if END else .2), .02), SHEET)
    prog = [('Q', 'preta'), ('3', 'laranja'), ('R', 'branca'), ('U', 'verde'), ('Q', 'verm'), ('R', 'azul')]
    for i, (t, c) in enumerate(prog):
        hover = CAM == 'hero' and i == 5
        cap((sx(i)+random.uniform(-.05, .05), sy(i)+random.uniform(-.05, .05), .02), t, c, random.uniform(-5, 5), (24, -10) if hover else (0, 0), 1.5 if hover else 0, SHEET)
    if CAM == 'hero':
        cap((12.6, -10.2, 0), 'U', 'amar', 28); cap((16.2, -7.2, 0), '5', 'preta', 8); cap((15.4, -3.2, 0), 'L', 'ceu', -8); cap((12.2, -13.6, 0), 'Q', 'rosa', 20)
if SOLO: cap((0, 0, 0), '', os.environ['COR'])
elif ICO: container((0, 0, .02), math.radians(-24), 2.62, None, (.25, .1))
else: montar_cena()

# ---------- chão, luz, câmera ----------
if not SOLO: bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, 0)); g = bpy.context.object; g.is_shadow_catcher = True
def rrect(w, h, r, n=14):
    P = []
    for cx_, cy_, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(n+1): a = math.radians(a0+90*i/n); P.append((cx_+r*math.cos(a), cy_+r*math.sin(a)))
    return P
def phone(loc, rot):
    e = empty(loc, [math.radians(v) for v in rot]); W, H = 7.5, 15.9
    o = poly(rrect(W, H, 1.25), -.42, .84, mat('aco', '#23262d', .28, .85, .3), e, .16); o.modifiers['b'].segments = 6
    poly(rrect(W-.18, H-.18, 1.16), .405, .02, mat('vidro', '#050608', .08, 0, 1), e, .008)
    P = rrect(W-.5, H-.5, 1.0); n = len(P); me = bpy.data.meshes.new('tela'); me.from_pydata([(x, y, .432) for x, y in P], [], [tuple(range(n))]); uv = me.uv_layers.new(name='u')
    for li, l in enumerate(me.loops): x, y = P[l.vertex_index]; uv.data[li].uv = (x/(W-.5)+.5, y/(H-.5)+.5)
    o = bpy.data.objects.new('tela', me); COL.objects.link(o); o.parent = e
    m = bpy.data.materials.new('tela'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(HERE, 'tela.png')); em = nt.nodes.new('ShaderNodeEmission'); ou = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(t.outputs['Color'], em.inputs['Color']); nt.links.new(em.outputs[0], ou.inputs['Surface']); em.inputs['Strength'].default_value = 1; me.materials.append(m)
if CAM == 'fone': phone((3.6, -5.6, 9.5), (24, 6, -9))
def area(loc, tgt, size, pw, col=(1, 1, 1)):
    l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.energy = pw; l.color = col; o = bpy.data.objects.new('a', l); COL.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area((-26, -14, 34), (0, -2, 0), 9, 20000, (1, .985, .96)); area((26, -18, 16), (0, -2, 0), 20, 2600, (.93, .96, 1)); area((4, 34, 22), (0, 0, 0), 22, 3800)
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .62
CAMS = { 'icone': ((0, -15, 9.6), (.1, 0, 1.22), 118, 0), 'tampa': ((0, -5.4, 17), (0, -.06, .5), 172, 0),  # posição, alvo, lente, giro da folha
 'hero': ((-6.4, -36.6, 22.3), (1.35, -2.05, .6), 48, 15), 'fone': ((-3, -33, 27), (1.0, -5.4, 4.2), 60, 9),
 'monta': ((-3.5, -25, 13.5), (-1.3, -7.6, .2), 50, -8), 'topo': ((0, -.6, 52), (0, -.6, 0), 60, 0), 'chega': ((3.2, -8.5, 8.2), (4.7, 5.0, 1.5), 46, -6)}
P, T, LENS, RZ = CAMS[CAM]
if os.environ.get('CAMX'): P, T, LENS, RZ = eval(os.environ['CAMX'])
SHEET.rotation_euler = (0, 0, math.radians(RZ))
c = bpy.data.cameras.new('c'); c.lens = LENS; o = bpy.data.objects.new('c', c); COL.objects.link(o); o.location = P; o.rotation_euler = (Vector(T)-Vector(P)).to_track_quat('-Z', 'Y').to_euler(); S.camera = o
if CAM == 'topo': o.rotation_euler = (0, 0, 0)
c.dof.use_dof = CAM in ('monta', 'chega'); c.dof.focus_distance = (Vector(T)-Vector(P)).length; c.dof.aperture_fstop = 1.1 if CAM == 'monta' else 1.4
S.render.engine = 'CYCLES'; C = S.cycles; C.samples = SPP; C.use_denoising = True; C.denoiser = 'OPENIMAGEDENOISE'; C.use_adaptive_sampling = True; C.adaptive_threshold = .02; C.max_bounces = 6; C.device = 'CPU'
S.render.film_transparent = True; S.render.resolution_x = RW; S.render.resolution_y = RH; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'
S.view_settings.view_transform = 'Khronos PBR Neutral'; S.view_settings.exposure = -.42 if SOLO else 0
S.render.filepath = os.path.abspath(OUT); bpy.ops.render.render(write_still=True)
