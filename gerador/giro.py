# quadros do giro da tampinha (oca -> fechada): python giro.py <pasta> <threads> <cores,...>
import sys,os,math
AQ=os.path.dirname(os.path.abspath(__file__)); PASTA,TH,CORES=sys.argv[1],int(sys.argv[2]),sys.argv[3].split(','); CENA=AQ+'/cena.py'; sys.argv=[CENA,'x','x','1','1','1']; __file__=CENA
exec(open(CENA).read().split('# ---------- folha ----------')[0]); N=11
def area(loc,size,pw,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=pw; l.color=col; o=bpy.data.objects.new('a',l); COL.objects.link(o); o.location=loc; o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
bpy.ops.mesh.primitive_plane_add(size=400); bpy.context.object.is_shadow_catcher=True
area((-13,10,22),7,7000,(1,.985,.96)); area((14,-12,14),12,1900,(.93,.96,1)); area((2,18,16),14,1800)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.68
c=bpy.data.cameras.new('c'); c.lens=128; o=bpy.data.objects.new('c',c); COL.objects.link(o); P,T=(0,-4.6,17.4),(.08,-.02,.55); o.location=P; o.rotation_euler=(Vector(T)-Vector(P)).to_track_quat('-Z','Y').to_euler(); S.camera=o
S.render.engine='CYCLES'; C=S.cycles; C.samples=20; C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=5; C.device='CPU'; S.render.threads_mode='FIXED'; S.render.threads=TH
S.render.film_transparent=True; S.render.resolution_x=280; S.render.resolution_y=300; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.view_settings.view_transform='Khronos PBR Neutral'
FIX=set(COL.objects); os.makedirs(PASTA,exist_ok=True); R=1.4; H=CAPH
pr=[(.01,0),(R*.86,0),(R*.93,.018),(R*.98,.07),(R,.17),(R,H-.3),(R,H-.25),(R*.925,H-.215),(R*.925,H-.19),(R*.955,H-.16),(R*.955,H-.03),(R*.94,H),(R*.885,H),(R*.87,H-.03),(R*.87,H-.3),(R*.835,H-.36),(R*.87,H-.42),(R*.87,H-.56),(R*.835,H-.62),(R*.87,H-.68),(R*.87,.2),(R*.84,.13),(.01,.13)]
def rf(a,i,z):
    if i not in (4,5,6): return 0
    t=.5+.5*math.cos(a*96); return .042*t*t*(3-2*t)
for cor in CORES:
    for x in list(COL.objects):
        if x not in FIX: bpy.data.objects.remove(x,do_unlink=True)
    e=empty((0,0,H/2)); g=empty((0,0,-H/2),parent=e); pp=mat('papel','#ffffff',.7); pt=mat('tinta_p','#0e1014',.5)
    lathe(pr,480,mat('p_'+cor,COLORS[cor],.28,0,.35,.06),g,rf,'t',50)
    lathe([(1.04,.132),(1.04,.15),(.01,.154)],96,pp,g,None,'ad',40)
    k=64; V=[(a*math.cos(q*2*math.pi/k),b*math.sin(q*2*math.pi/k),.158) for a,b in((.27,.44),(.55,.72)) for q in range(k)]; mesh('z',V,[(q,(q+1)%k,k+(q+1)%k,k+q) for q in range(k)],pt,False,g)
    f=empty((0,0,0),(math.pi,0,0),g); lathe([(1.12,.001),(1.12,.018),(.01,.02)],96,pp,f,None,'ad1',40); poly([(x*1.05,y*1.05) for x,y in [(-.06,.56),(.2,.56),(.2,-.56),(-.07,-.56),(-.07,.24),(-.3,.1),(-.4,.31)]],.02,.012,pt,f,.004)
    for n in range(N):
        t=n/(N-1); s=t*t*(3-2*t); e.rotation_euler=(-math.pi*s,0,0); e.location.z=H/2+1.25*math.sin(math.pi*t); S.render.filepath=f'{PASTA}/{cor}{n:02d}.png'; bpy.ops.render.render(write_still=True)
