import bpy,json,sys,base64,time,numpy as np,os
frames=sys.argv[1].split(',');SPP=int(sys.argv[2]) if len(sys.argv)>2 else 96
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;S.render.engine='CYCLES';C=S.cycles;C.device='CPU';C.samples=SPP;C.use_adaptive_sampling=True;C.adaptive_threshold=.03;C.max_bounces=6;C.caustics_reflective=C.caustics_refractive=False
C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE'
S.render.film_transparent=True;S.render.resolution_x,S.render.resolution_y=1080,700;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA'
S.view_settings.view_transform='AgX'
try:S.view_settings.look='AgX - Medium High Contrast'
except Exception as e:print(e)
S.view_settings.exposure=.25;S.render.use_persistent_data=True
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=5;co=bpy.data.objects.new('c',cam);co.location=(0,-12,0);co.rotation_euler=(np.pi/2,0,0);S.collection.objects.link(co);S.camera=co
# világ: az elmosott utca tükröződik benne
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;n=w.node_tree.nodes;l=w.node_tree.links
im=n.new('ShaderNodeTexImage');im.image=bpy.data.images.load(os.path.abspath('env.png'));tc=n.new('ShaderNodeTexCoord')
im=n.new('ShaderNodeTexEnvironment');im.image=bpy.data.images.load(os.path.abspath('env.png'),check_existing=True);l.new(tc.outputs['Generated'],im.inputs['Vector']);l.new(im.outputs['Color'],n['Background'].inputs['Color']);n['Background'].inputs['Strength'].default_value=.95
def area(loc,size,power,col,look=(0,0,0)):
    import mathutils
    d=bpy.data.lights.new('a','AREA');d.size=size;d.energy=power;d.color=col;o=bpy.data.objects.new('a',d);o.location=loc;o.rotation_euler=(mathutils.Vector(look)-mathutils.Vector(loc)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)
area((-2.2,-6,5.5),3.2,520,(1,.965,.92));area((3.5,3,5),3,260,(.85,.93,1))
def panel(x,col,z0,z1,y):   # a két ember színe visszaverődik Okóra, és takarják a fényt
    me=bpy.data.meshes.new('p');me.from_pydata([(x,y-1.1,z0),(x,y+1.1,z0),(x,y+1.1,z1),(x,y-1.1,z1)],[],[(0,1,2,3)]);o=bpy.data.objects.new('p',me);S.collection.objects.link(o)
    m=bpy.data.materials.new('p');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*col,1);m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.9;me.materials.append(m);o.visible_camera=False
panel(-2.35,(.12,.06,.03),-4,1.1,-.5);panel(2.6,(.62,.015,.02),-4,.7,-.5)
def mat(name,c,rough,coat=0,sss=0,bump=0,tex=None,alpha=False,emit=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];I=b.inputs
    I['Base Color'].default_value=(*c,1);I['Roughness'].default_value=rough;I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.08
    if sss:I['Subsurface Weight'].default_value=sss;I['Subsurface Radius'].default_value=(.12,.25,.9);I['Subsurface Scale'].default_value=.12
    if emit:I['Emission Color'].default_value=(1,1,1,1);I['Emission Strength'].default_value=emit
    if bump:
        co=t.nodes.new('ShaderNodeNewGeometry')
        for sc,st in ((150,bump),(9,bump*.55)):
            nz=t.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=sc;nz.inputs['Detail'].default_value=3;t.links.new(co.outputs['Position'],nz.inputs['Vector'])
            if sc==150:
                bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=st;bp.inputs['Distance'].default_value=.006;t.links.new(nz.outputs['Fac'],bp.inputs['Height']);t.links.new(bp.outputs['Normal'],I['Normal'])
            else:
                rp=t.nodes.new('ShaderNodeMapRange');rp.inputs['From Min'].default_value=.3;rp.inputs['From Max'].default_value=.7;rp.inputs['To Min'].default_value=rough-.07;rp.inputs['To Max'].default_value=rough+.09;t.links.new(nz.outputs['Fac'],rp.inputs['Value']);t.links.new(rp.outputs['Result'],I['Roughness'])
    if tex:
        ti=t.nodes.new('ShaderNodeTexImage');ti.image=tex;t.links.new(ti.outputs['Color'],I['Base Color'])
        if alpha:t.links.new(ti.outputs['Alpha'],I['Alpha'])
    return m
BLUE=(.022,.105,.56)
objs=[]
for f in frames:
    for o in objs:bpy.data.objects.remove(o,do_unlink=True)
    objs=[];d=json.load(open(f'g{f}.json'));M={}
    for k,o in enumerate(d['out']):
        i=o['id'];P=np.array(o['P'],np.float32).reshape(-1,3);P=np.stack([P[:,0],-P[:,2],P[:,1]],1);F=np.array(o['I'] if o['I'] else range(len(P)),np.int32).reshape(-1,3)
        if o['flip']:F=F[:,::-1]
        a,b,c=P[F[:,0]],P[F[:,1]],P[F[:,2]];F=F[np.linalg.norm(np.cross(b-a,c-a),axis=1)>1e-10]
        me=bpy.data.meshes.new('m');me.from_pydata(P.tolist(),[],F.tolist());me.polygons.foreach_set('use_smooth',[True]*len(F))
        if o['U']:
            U=np.array(o['U'],np.float32).reshape(-1,2);lay=me.uv_layers.new();lay.data.foreach_set('uv',U[F.reshape(-1)].reshape(-1))
        if i not in M:
            tx=None
            if str(i) in d['tex']:
                fn=os.path.abspath(f't{f}_{i}.png');open(fn,'wb').write(base64.b64decode(d['tex'][str(i)].split(',')[1]));tx=bpy.data.images.load(fn)
            if i==0 or o['hand']:M[i]=mat('test',BLUE,.4,.12,.22,.22)
            elif i==6:M[i]=mat('szemhej',(.016,.075,.42),.42,.1,.1,.2)
            elif i==1:M[i]=mat('szem',(1,1,1),.16,.9,.12,tex=tx)
            elif i==5:M[i]=mat('csillanas',(1,1,1),.3,emit=2.2)
            elif i==8:M[i]=mat('szaj',(1,1,1),.35,.2,tex=tx,alpha=True)
            elif i==7:M[i]=mat('szemoldok',(.008,.012,.075),.55,0,0,.3)
            elif i==4:M[i]=mat('pupilla',(.002,.002,.004),.06,1)
            else:M[i]=mat('iris',o['c'],.2,1)
        me.materials.append(M[i])
        if o['hand']:
            me.validate();import bmesh;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
        ob=bpy.data.objects.new('o',me);S.collection.objects.link(ob);objs.append(ob)
        if i==8:ob.visible_shadow=False
    S.render.filepath=os.path.abspath(f'r{f}.png');t=time.time();bpy.ops.render.render(write_still=True);print('KOCKA',f,round(time.time()-t,1),flush=True)
