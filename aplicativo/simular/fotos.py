# fotos simuladas: python fotos.py <inicio> <fim>
import sys,os,math,json,random
AQ=os.path.dirname(os.path.abspath(__file__)); I0,I1=int(sys.argv[1]),int(sys.argv[2]); TH=int(sys.argv[3]); CENA=AQ+'/../../gerador/cena.py'; sys.argv=[CENA,'x','x','1','1','1']; __file__=CENA
exec(open(CENA).read().split('# ---------- folha ----------')[0])
AL=json.load(open(AQ+'/../../gerador/fases.json')); FS=[f for f in AL['fases'] if f['id']>32]; AL={**AL['alfabeto'],**AL['acentos']}
UM=[(-1.2,7.2),(-4.6,4.8),(-4.6,1.1),(-1.2,2.6),(-1.2,-7.2),(3,-7.2),(3,7.2)]
def tampa(cor,bit,loc,rot):
    pt=mat('tinta_p','#0e1014',.5); pp=mat('papel','#ffffff',.7); e=empty(loc,(0,0,math.radians(rot))); e.scale=(1.09,1.09,1.09)
    if bit:
        c=cap((0,0,0),'',cor,parent=e); zt=CAPH-.034; lathe([(1.1,zt),(1.1,zt+.02),(.01,zt+.02)],64,pp,c,None,'ad',40)
        poly([(x/10,y/10) for x,y in UM][::-1],zt+.021,.004,pt,c,.001); return
    R=1.4; H=CAPH; T=96
    pr=[(.01,0),(R*.89,0),(R*.965,.045),(R,.2),(R,H-.3),(R,H-.25),(R*.925,H-.215),(R*.925,H-.19),(R*.955,H-.16),(R*.955,H-.03),(R*.94,H),(R*.885,H),(R*.87,H-.03),(R*.87,H-.3),(R*.835,H-.36),(R*.87,H-.42),(R*.87,H-.56),(R*.835,H-.62),(R*.87,H-.68),(R*.87,.2),(R*.84,.13),(.01,.13)]
    lathe(pr,360,mat('p_'+cor,COLORS[cor],.3,0,.25,.06),e,None,'oca',50); lathe([(1,.132),(1,.15),(.01,.152)],64,pp,e,None,'ad',40)
    n=64; V=[(a*math.cos(k*2*math.pi/n),b*math.sin(k*2*math.pi/n),.157) for a,b in((.31,.47),(.61,.77)) for k in range(n)]
    mesh('z',V,[(k,(k+1)%n,n+(k+1)%n,n+k) for k in range(n)][::1],pt,False,e)
def tex(p):
    m=bpy.data.materials.new('f'); m.use_nodes=True; t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(p); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.6; m.node_tree.links.new(t.outputs[0],b.inputs['Base Color']); return m
S.render.engine='CYCLES'; C=S.cycles; C.samples=5; C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=3; C.device='CPU'; S.render.threads_mode='FIXED'; S.render.threads=TH
S.render.resolution_x=1280; S.render.resolution_y=960; S.render.image_settings.file_format='JPEG'; S.render.image_settings.quality=90; S.view_settings.view_transform='Standard'
os.makedirs(AQ+'/fotos2',exist_ok=True)
for n in range(I0,I1):
    random.seed(1000+n); U=random.uniform
    for x in list(COL.objects): bpy.data.objects.remove(x,do_unlink=True)
    idx=(n%4)*10+(n*7+3)%10; f=FS[idx]; modo=['certo','flip','aleat','falta'][(n//4)%4]
    if n%4==3 and modo=='flip': estado=[[int(str(k+1) in AL[l]) for k in range(6)] for l in f['montada']]
    else: estado=[[int(str(k+1) in AL[l]) for k in range(6)] for l in f['palavra']]
    if modo=='aleat': estado=[[random.randint(0,1) for _ in range(6)] for _ in estado]
    elif modo=='flip' and n%4!=3: c=random.randrange(len(estado)); estado[c][random.randrange(6)]^=1
    elif modo=='falta':
        for _ in range(3): estado[random.randrange(len(estado))][random.randrange(6)]=None
    g=.0; bpy.ops.mesh.primitive_plane_add(size=300,location=(0,0,-.03)); bpy.context.object.data.materials.append(mat(f'mesa{n}',random.choice(['#8a5a33','#c9b28f','#dddddd','#3c4450','#6f8f7a']),.5))
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,0,0)); o=bpy.context.object; o.scale=(29.7,21,1); o.data.materials.append(tex(f'{AQ}/tex2/f-{idx+1:02d}.png'))
    for i,c in enumerate(estado):
        for k,b in enumerate(c):
            if b is None: continue
            x=27+70*i+(k//3)*33; y=65+(k%3)*37.5
            tampa(random.choice(list(COLORS)),b,(x/10-14.85+U(-.12,.12),10.5-y/10+U(-.12,.12),0),U(-180,180) if n%2 else U(-20,20))
    def area(loc,size,pw,col):
        l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=pw; l.color=col; q=bpy.data.objects.new('a',l); COL.objects.link(q); q.location=loc; q.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    a=U(0,6.28); el=U(.5,1.25); q=U(.8,1); area((120*math.cos(a)*math.cos(el),120*math.sin(a)*math.cos(el),120*math.sin(el)),random.choice([8,20,50]),U(90000,200000),(1,q,q*q))
    w=bpy.data.worlds.get('w') or bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=U(.25,.7); w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1)
    cd=bpy.data.cameras.new('c'); cd.angle=math.radians(66); o=bpy.data.objects.new('c',cd); COL.objects.link(o); d=U(32,46); t=math.radians(U(0,24)); az=U(0,6.28); T=Vector((U(-1,1),U(-1,1),0))
    o.location=T+Vector((d*math.sin(t)*math.cos(az),d*math.sin(t)*math.sin(az),d*math.cos(t))); fwd=(T-o.location).normalized(); rol=math.radians([0,180,0,8,-12,180][n%6]+U(-6,6)); up=Vector((math.sin(rol),math.cos(rol),0)); r=fwd.cross(up).normalized(); up=r.cross(fwd)
    o.rotation_euler=Matrix((r,up,-fwd)).transposed().to_euler(); S.camera=o
    S.render.filepath=f'{AQ}/fotos2/s{n:03d}.jpg'; bpy.ops.render.render(write_still=True); json.dump({'id':f['id'],'modo':modo,'estado':estado,'d':d,'incl':math.degrees(t)},open(f'{AQ}/fotos2/s{n:03d}.json','w'))
