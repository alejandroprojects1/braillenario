import sys, os, math
AQUI=os.path.dirname(os.path.abspath(__file__)); CENA=os.path.join(AQUI,'cena.py'); CORES=sys.argv[1].split(','); sys.argv=[CENA,'x','x','300','320','40']; __file__=CENA
exec(open(CENA).read().split('# ---------- folha ----------')[0])
def lado(cor, bit):
    pt=mat('tinta_p','#0e1014',.5); pp=mat('papel','#ffffff',.7)
    if bit:
        e=cap((0,0,0),'',cor); zt=CAPH-.034; lathe([(1.12,zt),(1.12,zt+.018),(1.115,zt+.022),(.01,zt+.022)],96,pp,e,None,'ad',40); poly([(x*1.02,y*1.02) for x,y in [(-.06,.56),(.2,.56),(.2,-.56),(-.07,-.56),(-.07,.24),(-.3,.1),(-.4,.31)]],zt+.02,.012,pt,e,.004); return
    R=1.4; H=CAPH; e=empty((0,0,0)); T=96
    pr=[(.01,0),(R*.89,0),(R*.965,.045),(R,.2),(R,H-.3),(R,H-.25),(R*.925,H-.215),(R*.925,H-.19),(R*.955,H-.16),(R*.955,H-.03),(R*.94,H),(R*.885,H),(R*.87,H-.03),(R*.87,H-.3),(R*.835,H-.36),(R*.87,H-.42),(R*.87,H-.56),(R*.835,H-.62),(R*.87,H-.68),(R*.87,.2),(R*.84,.13),(.01,.13)]
    def rf(a,i,zz):
        if i not in (3,4,5): return 0
        t=.5+.5*math.cos(a*T); return .042*t*t*(3-2*t)
    lathe(pr,720,mat('p_'+cor,COLORS[cor],.3,0,.25,.06),e,rf,'oca',50)
    lathe([(1.02,.132),(1.02,.15),(1.015,.154),(.01,.154)],96,pp,e,None,'ad',40); text('0',1.5,.158,pt,e)
bpy.ops.mesh.primitive_plane_add(size=400,location=(0,0,0)); bpy.context.object.is_shadow_catcher=True
def area(loc,tgt,size,pw,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=pw; l.color=col; o=bpy.data.objects.new('a',l); COL.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-14,-8,24),(0,0,0),7,8200,(1,.985,.96)); area((16,-10,14),(0,0,0),12,1500,(.93,.96,1)); area((2,18,16),(0,0,0),14,2200)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.62
c=bpy.data.cameras.new('c'); c.lens=172; o=bpy.data.objects.new('c',c); COL.objects.link(o); P,T=(0,-5.4,17),(.05,-.1,.5); o.location=P; o.rotation_euler=(Vector(T)-Vector(P)).to_track_quat('-Z','Y').to_euler(); S.camera=o
S.render.engine='CYCLES'; C=S.cycles; C.samples=40; C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=6; C.device='CPU'
S.render.threads_mode='FIXED'; S.render.threads=2
S.render.film_transparent=True; S.render.resolution_x=300; S.render.resolution_y=320; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.view_settings.view_transform='Khronos PBR Neutral'
FIX=set(COL.objects); os.makedirs(os.path.join(AQUI,'bit'),exist_ok=True)
for cor in CORES:
    for bit in (1,0):
        for x in list(COL.objects):
            if x not in FIX: bpy.data.objects.remove(x,do_unlink=True)
        lado(cor,bit); S.render.filepath=os.path.join(AQUI,'bit',f'{cor}{bit}.png'); bpy.ops.render.render(write_still=True)
