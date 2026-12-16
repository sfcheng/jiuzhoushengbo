"""Build the shoulder fittings in Blender and bake the evaluated meshes for Three.js.
blender -b --factory-startup --python-exit-code 1 -P tools/hero_armor.py
To export edits, open the saved .blend in place of --factory-startup and append -- export.
"""
import base64
import json
import struct
import sys
from math import sin, cos, pi, tau
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[1]
PALETTE = dict(Lacquer=(.065,.09,.13), Hem=(.37,.23,.075), Gold=(.91,.59,.22),
               Binding=(.32,.025,.019), Silk=(.35,.09,.15), Jade=(.68,.024,.014),
               Shadow=(.041,.022,.018), Pearl=(.95,.79,.54))
STYLES = ['Lotus', 'Cloud', 'Swallow', 'Peony', 'Dragon', 'Night']


def design(style):
    # Shoulder-local space. The origin is the humeral joint. Blender Z points up.
    metal = style in (2, 4, 5)
    count = (6, 4, 6, 7, 5, 8)[style]
    verts, faces, slots = [], [], []

    def surface(fn, n, rows, colors, loop=True):
        base = len(verts)
        stride = n if loop else n + 1
        for v in rows:
            for i in range(stride):
                x, y, z = fn(i/n, v)
                verts.append((x, -z, y))
        for j, color in enumerate(colors):
            for i in range(n):
                a = base + j*stride + i
                b = base + j*stride + (i+1) % stride
                faces.append((a, b, b+stride, a+stride))
                slots.append(color)

    # Rounded cap flows into a scalloped mantle. The outer rim sits below
    # the clavicle to keep a clean line from the throat to the elbow.
    def cap(turn, t):
        a = turn*tau
        c, s = cos(a), sin(a)
        scallop = .5 + .5*cos(count*a)
        drape = .106 if metal else .129
        petal = (.013 if metal else .038)*scallop*t**3
        ridge = (.003 if metal else .006)*scallop*sin(t*pi)
        r = sin(t*1.68)
        w = (.094 if metal else .091)*r + ridge
        h = .074 - drape*(1-cos(1.57*t)) - petal - .025*s*r
        if style == 4:
            h += .011*max(s,0)**6*r
        return (.012*t + w*s, h, .006*t + (.105*r + ridge)*c)

    # Closely spaced support loops hold the gilt and recessed edges under subdivision.
    surface(cap, 48, [0,.13,.26,.4,.52,.63,.734,.75,.775,.837,.862,.91,.921,.953,.991,1,1.01],
            [0 if metal else 4]*6 + [1,2,3,1,3,6,2,1,6,3])
    if metal:
        for layer in range(2):
            def lame(turn, t):
                a = turn*tau
                lobes = .5+.5*cos(count*a)
                width = .085-.004*layer+.006*t
                return (.017+.01*layer+.008*t+width*sin(a),
                        -.012-.043*layer-.066*t-.022*sin(a)-.013*lobes,
                        .011+.004*layer+(.103-.004*layer+.005*t)*cos(a))
            surface(lame, 48, [0,.14,.46,.56,.59,.67,.756,.807,.83,.91,.955,1],
                    [6,0,0,0,1,0,0,2,1,3,6])

    shell_size = len(verts)

    def cord(path, radius, color, steps=14):
        # A tapered wire with a transported frame, kept on the fabric.
        frames = []
        side = Vector((0, 1, 0))
        for j in range(steps+1):
            u = j/steps
            p = Vector(path(u))
            axis = (Vector(path(min(1,u+.002))) - Vector(path(max(0,u-.002)))).normalized()
            normal = axis.cross(side).normalized()
            side = normal.cross(axis).normalized()
            frames.append((p,side,normal))
        def section(turn,j):
            p,x,y = frames[j]
            return p + (x*sin(turn*tau)+y*cos(turn*tau))*radius*(.25+.75*sin(pi*j/steps)**.52)
        surface(section,5,range(steps+1),[color]*steps)

    def on_cap(a,t,depth=.001):
        x,y,z = cap(a/tau,t)
        return x+depth*sin(a),y+depth*(1-t),z+depth*cos(a)

    for k in range(count):
        center = tau*k/count
        for sign in [-1,1]:
            def petal(t):
                f = (sin(pi*t)**1.2 if 0 <= t <= 1 else 0)
                offset = (2.61 if metal else 2.28)*f*(.55+.7*t)/count
                return on_cap(center+sign*offset, .21+.527*t)
            cord(petal,.00195 if metal else .00165,2)
            cord(lambda t: on_cap(center+sign*.82*sin(t*pi)/count,.44+.27*t),.00115,1,9)

    def stud(p, a, size, color):
        def sphere(turn,t):
            x,y,z = size
            u,v,d = x*sin(t*pi)*cos(turn*tau), y*cos(t*pi), z*sin(t*pi)*sin(turn*tau)
            return p[0]+u*cos(a)+d*sin(a),p[1]+v,p[2]-u*sin(a)+d*cos(a)
        surface(sphere,10,[0,.18,.36,.5,.64,.82,1],[color]*6)

    for k in range(count):
        a = tau*k/count
        p = on_cap(a,.62)
        stud(p,a,(.007,.008,.005),2)
        if style == 3:
            x,y,z = on_cap(a,1)
            cord(lambda t:(x+.008*t*sin(a),y-.027*t,z+.008*t*cos(a)),.0021,2,7)
            stud((x+.008*sin(a),y-.03,z+.008*cos(a)),a,(.0045,.008,.0045),5)
    if metal:
        # Raised gold veins follow the shell all the way to its outer edge.
        for j in range(-2,3):
            def crest(t):
                return on_cap(pi*.5+j*(.04+.093*t),.027+.82*t,.002)
            cord(crest,.0023,2 if j%2==0 else 1,16)
    for i,(w,h,d,col) in enumerate([(.018,.023,.009,6),(.015,.019,.008,2),(.009,.013,.006,5)]):
        stud((.012,.002,.105+i*.004),0,(w,h,d),col)

    mesh=bpy.data.meshes.new(STYLES[style])
    mesh.from_pydata(verts,[],faces)
    for key in PALETTE:
        mesh.materials.append(bpy.data.materials[key])
    for poly,slot in zip(mesh.polygons,slots):
        poly.material_index = slot
        poly.use_smooth = True
    obj=bpy.data.objects.new(mesh.name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.location=((style%3-1)*.31,0,.2-(style//3)*.36)
    sub=obj.modifiers.new('Polish','SUBSURF')
    sub.levels=1
    sub.render_levels=1
    budget=obj.modifiers.new("Game mesh","DECIMATE")
    # Keep all the support loops along the lacquer and gilded piping.
    details=obj.vertex_groups.new(name="Filigree")
    details.add(list(range(shell_size,len(verts))),1.0,'REPLACE')
    budget.vertex_group=details.name
    budget.vertex_group_factor=1000
    budget.ratio=.68


def export():
    # One shared index buffer and one material index per triangle. Positions
    # use 1/100 mm units relative to the shoulder, independent of scene layout.
    result=[]
    graph=bpy.context.evaluated_depsgraph_get()
    for name in STYLES:
        obj=bpy.data.objects[name].evaluated_get(graph)
        mesh=obj.to_mesh()
        mesh.calc_loop_triangles()
        data=bytearray()
        for v in mesh.vertices:
            x,y,z=v.co
            data.extend(struct.pack('<hhh',*(round(c*100000) for c in (x,z,-y))))
        for tri in mesh.loop_triangles:
            data.extend(struct.pack('<HHHB',*tri.vertices,tri.material_index))
        result.append([len(mesh.vertices),base64.b64encode(data).decode('ascii')])
        print(name,len(mesh.vertices),len(mesh.loop_triangles))
        obj.to_mesh_clear()
    (ROOT/'assets'/'shoulders.js').write_text(
        '// Blender source: tools/hero_armor.py\nconst shoulderForms='+json.dumps(result)+';\n',
        encoding='utf8')


if sys.argv[-1] != 'export':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for key, color in PALETTE.items():
        mat=bpy.data.materials.new(key)
        mat.diffuse_color=(*color,1)
        mat.metallic=.67 if key in ('Hem','Gold') else .17
    for i in range(6):
        design(i)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'tools'/'hero_armor.blend'),compress=True)
export()
