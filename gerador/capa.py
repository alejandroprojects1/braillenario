# imagens 3D da capa e das aberturas: python capa.py <nome> <palavra> <larg> <alt> <amostras> <threads> [cor]
import sys,os,math,random,json
AQ=os.path.dirname(os.path.abspath(__file__)); NOME,PAL,RW_,RH_,SP,TH=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:7]); COR=sys.argv[7] if len(sys.argv)>7 else ''
CENA=AQ+'/cena.py'; sys.argv=[CENA,'x','x','1','1','1']; __file__=CENA
exec(open(CENA).read().split('# ---------- folha ----------')[0]); random.seed(5)
AL=json.load(open(AQ+'/fases.json'))['alfabeto']
def oca(cor,loc,rot=(0,0,0)):
    R=1.4; H=CAPH; e=empty(loc,rot); T=96
    pr=[(.01,0),(R*.89,0),(R*.965,.045),(R,.2),(R,H-.3),(R,H-.25),(R*.925,H-.215),(R*.925,H-.19),(R*.955,H-.16),(R*.955,H-.03),(R*.94,H),(R*.885,H),(R*.87,H-.03),(R*.87,H-.3),(R*.835,H-.36),(R*.87,H-.42),(R*.87,H-.56),(R*.835,H-.62),(R*.87,H-.68),(R*.87,.2),(R*.84,.13),(.01,.13)]
    def rf(a,i,z):
        if i not in (3,4,5): return 0
        t=.5+.5*math.cos(a*T); return .042*t*t*(3-2*t)
    lathe(pr,720,mat('p_'+cor,COLORS[cor],.3,0,.25,.06),e,rf,'oca',50); return e
CO=['azul','amar','verm','verde']; n=0; PX,PY,PC=3.15,3.15,7.6; W=(len(PAL)-1)*PC+PX
for i,l in enumerate(PAL):
    for k in range(6):
        x=i*PC+(k//3)*PX-W/2; y=(1-k%3)*PY; on=str(k+1) in AL[l]; r=random.uniform(0,360)
        if on: cap((x,y,0),'',COR or CO[n%4],r); n+=1
        elif NOME=='capa' and i==len(PAL)-1 and k==5: oca('branca',(x+.15,y-.1,1.5),(math.radians(34),math.radians(-20),0))
        else: oca('branca',(x,y,0),(0,0,math.radians(r)))
bpy.ops.mesh.primitive_plane_add(size=600,location=(0,0,0)); bpy.context.object.is_shadow_catcher=True
def area(loc,size,pw,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=pw; l.color=col; o=bpy.data.objects.new('a',l); COL.objects.link(o); o.location=loc; o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-30,20,36),15,30000,(1,.97,.92)); area((30,-26,26),26,7000,(.92,.96,1)); area((0,40,18),30,9000)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.7
c=bpy.data.cameras.new('c'); c.lens=95; o=bpy.data.objects.new('c',c); COL.objects.link(o); larg=W+(6.4 if NOME=='capa' else 6.5); d=larg*95/36*max(1,1)
T=Vector((.35 if NOME!='capa' else .75,-.25,.3)); a=math.radians(50 if NOME=='capa' else 56); az=math.radians(0 if NOME=='capa' else 20)
if NOME!='capa': d=13.5*95/36
o.location=T+Vector((-d*math.cos(a)*math.sin(az),-d*math.cos(a)*math.cos(az),d*math.sin(a))); o.rotation_euler=(T-o.location).to_track_quat('-Z','Y').to_euler(); S.camera=o
S.render.engine='CYCLES'; C=S.cycles; C.samples=SP; C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=6; C.device='CPU'; S.render.threads_mode='FIXED'; S.render.threads=TH
S.render.film_transparent=True; S.render.resolution_x=RW_; S.render.resolution_y=RH_; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.view_settings.view_transform='Khronos PBR Neutral'
S.render.filepath=f'{AQ}/k_{NOME}.png'; bpy.ops.render.render(write_still=True)
