"""Optional Blender render tool; run from the project root. Uses exactly the website scene geometry.
Illustrative wall/opening dimensions; no survey implied. Blender 4.x; no external texture assets."""
import bpy, json, math, sys
from pathlib import Path
from mathutils import Matrix, Vector
root=Path(__file__).resolve().parents[1]
scenes=json.loads((root/'assets/scene-data.json').read_text())
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['overview','master','prayer']
def color_lin(v):return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
def material(o):
    key='M_'+str(o['tex'])+'_'+''.join(f'{int(v*255):02x}' for v in o['color'])
    if key in bpy.data.materials: return bpy.data.materials[key]
    m=bpy.data.materials.new(key);m.diffuse_color=(*o['color'],1);m.use_nodes=True
    n=m.node_tree.nodes;links=m.node_tree.links;bs=n.get('Principled BSDF')
    c=[color_lin(v) for v in o['color']];bs.inputs['Base Color'].default_value=(*c,1)
    bs.inputs['Roughness'].default_value=.7
    t=o['tex']
    if t==5:bs.inputs['Metallic'].default_value=.4;bs.inputs['Roughness'].default_value=.30
    if t==6: bs.inputs['Emission Color'].default_value=(1,.65,.25,1);bs.inputs['Emission Strength'].default_value=.5
    if t in (1,2,3,4):
        tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=7 if t in (3,4) else 32;tex.inputs['Detail'].default_value=3
        mapping=n.new('ShaderNodeMapping');mapping.inputs['Scale'].default_value=(8,1,1) if t==1 else (1,1,1)
        uv=n.new('ShaderNodeTexCoord');links.new(uv.outputs['Generated'],mapping.inputs['Vector']);links.new(mapping.outputs['Vector'],tex.inputs['Vector'])
        ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.15;ramp.color_ramp.elements[0].color=(*(min(1,v*.77) for v in c),1);ramp.color_ramp.elements[1].position=.9;ramp.color_ramp.elements[1].color=(*(min(1,v*1.18+.008) for v in c),1)
        links.new(tex.outputs['Fac'],ramp.inputs[0]);links.new(ramp.outputs['Color'],bs.inputs['Base Color'])
        bump=n.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.10;bump.inputs['Distance'].default_value=.045 if t==1 else .018;links.new(tex.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],bs.inputs['Normal'])
    return m
def scene_make(k):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=scenes[k];bb=s['bounds'];cx=(bb[0]+bb[2])/2;cz=(bb[1]+bb[3])/2;ext=max(bb[2]-bb[0],bb[3]-bb[1]);all_=k=='overview'
    # Convert WebGL x,y,z (y up) to Blender x,-z,z (z up).
    conv=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
    inv=conv.inverted()
    az=-.63;el=.88 if all_ else .60;dist=ext*2+20;eye=(cx+math.sin(az)*math.cos(el)*dist,math.sin(el)*dist,cz+math.cos(az)*math.cos(el)*dist)
    for o in s['objects']:
        if 'wall' in o:
            d=o['wall'];c=o['center']
            if (eye[0]-c[0])*d[0]+(eye[2]-c[1])*d[1]>=.25:continue
        sh=o['shape'];m=o['matrix'];xform=Matrix(tuple(tuple(m[c*4+r] for c in range(4)) for r in range(4)))
        # Sphere/cylinder geometry in Blender defaults z-up. Convert local basis for cylinder.
        if sh=='sphere':bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=.5)
        elif sh=='cylinder':bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=.5,depth=1)
        else:bpy.ops.mesh.primitive_cube_add(size=1)
        ob=bpy.context.object
        # Blender primitives use z-up, convert local geometry into website y-up coordinates.
        ob.matrix_world=conv@xform@inv
        ob.data.materials.append(material(o))
        if sh=='round':
            bevel=ob.modifiers.new('Soft upholstery','BEVEL');bevel.width=.12;bevel.segments=3
            ob.modifiers.new('Smooth normals','WEIGHTED_NORMAL')
        elif sh in ('sphere','cylinder'):
            for poly in ob.data.polygons:poly.use_smooth=True
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=False;sc.render.resolution_x=1000;sc.render.resolution_y=760;sc.render.resolution_percentage=100;sc.render.image_settings.file_format='PNG'
    sc.world=bpy.data.worlds.new('Warm studio');sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.66,.70,.67,1);sc.world.node_tree.nodes['Background'].inputs[1].default_value=.55
    bpy.ops.object.camera_add(location=(eye[0],-eye[2],eye[1]));cam=bpy.context.object;target=Vector((cx,-cz,3.1 if not all_ else .4));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=ext*1.58 if all_ else max(14,ext*1.45);sc.camera=cam
    def light(name,loc,power,size,col):
        bpy.ops.object.light_add(type='AREA',location=loc);l=bpy.context.object;l.name=name;l.data.energy=power;l.data.shape='DISK';l.data.size=size;l.data.color=col;l.rotation_euler=(target-l.location).to_track_quat('-Z','Y').to_euler()
    light('Soft daylight',(cx-ext*.45,-cz+ext*.55,ext*.95+9),ext**2*33,ext*.65,(1,.89,.74))
    light('Fill',(cx+ext*.65,-cz-ext*.5,ext*.65+5),ext**2*13,ext*.8,(.81,.90,1))
    sc.view_settings.view_transform='AgX'
    sc.render.filepath=str(root/'assets'/f'render-{k}.png');bpy.ops.render.render(write_still=True)
for key in args:scene_make(key)
