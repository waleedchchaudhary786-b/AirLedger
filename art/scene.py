# the light, the sky he is lit by, and the camera
from bird import *
def setup(res=640,samples=48,scale=3.6,center=(0,1.25)):
    sc=bpy.context.scene; sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=samples; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.max_bounces=6; cy.transparent_max_bounces=24
    sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=res; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Standard'; sc.render.threads_mode='FIXED'; sc.render.threads=2
    cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=scale; co=bpy.data.objects.new('c',cam); co.location=(center[0],-12,center[1]); co.rotation_euler=(math.pi/2,0,0); bpy.context.collection.objects.link(co); sc.camera=co
    W=bpy.data.worlds.new('w'); sc.world=W; W.use_nodes=True; N=W.node_tree.nodes; K=W.node_tree.links; bg=next(n for n in N if n.type=='BACKGROUND'); tc=N.new('ShaderNodeTexCoord'); sx=N.new('ShaderNodeSeparateXYZ'); r=N.new('ShaderNodeValToRGB'); mp=N.new('ShaderNodeMapRange'); mp.inputs[1].default_value=-1; K.new(tc.outputs['Generated'],sx.inputs[0]); K.new(sx.outputs['Z'],mp.inputs[0]); K.new(mp.outputs[0],r.inputs[0]); K.new(r.outputs[0],bg.inputs[0]); e=r.color_ramp.elements; e[0].color=(.70,.62,.62,1); e[0].position=.25; e[1].color=(.55,.75,.82,1); e[1].position=.8; m=e.new(.5); m.color=(.88,.80,.70,1); bg.inputs[1].default_value=.42
    def area(loc,size,power,col):
        l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=power; l.color=col; o=bpy.data.objects.new('l',l); o.location=loc; d=np.array([0,0,1.3])-np.array(loc); from mathutils import Vector; o.rotation_euler=Vector(d).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o)
    area((-2.0,-4.8,5.4),2.0,300,(1,.95,.88)); area((3.8,3.4,3.2),2.0,190,(1,.88,.74)); area((-3.8,2.8,2.6),1.8,230,(.70,.9,1)); area((3.0,-5,.8),4,34,(1,.8,.7))
def root(yaw): o=bpy.data.objects.new('r',None); o.rotation_euler=(0,0,yaw); bpy.context.collection.objects.link(o); return o
