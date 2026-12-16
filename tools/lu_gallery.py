"""Rig the standing Tripo model for the local gallery and the campaign saddle.
blender -b --factory-startup --python-exit-code 1 -P tools/lu_gallery.py
"""
from math import pi
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

folder = Path(__file__).resolve().parents[1] / "assets" / "lu"
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(folder / "tripo.glb"))
hero, = [o for o in bpy.context.scene.objects if o.type == "MESH"]
hero.name = "Lu Jinghong"
mesh = hero.data
mesh.name = "Lu Jinghong - standing"
# Align Tripo +X forward to Blender -Y (Three.js +Z). Center rotation on
# the torso instead of the asymmetric bounding box of the boots.
transform = Matrix.Rotation(-pi/2, 4, 'Z') @ hero.matrix_world
mesh.transform(transform)
hero.matrix_world = Matrix.Identity(4)
feet = min(v.co.z for v in mesh.vertices)
height = max(v.co.z for v in mesh.vertices) - feet
mesh.transform(Matrix.Scale(1.86 / height, 4) @ Matrix.Translation(Vector((0, -.014, -feet))))
mesh.update()
print("Triangles", len(mesh.loop_triangles))
for mat in mesh.materials:
    mat.name = "Black lacquer, silk and gilt"
    for node in mat.node_tree.nodes:
        if node.type != 'TEX_IMAGE':
            continue
        img = node.image
        print(img.name, tuple(img.size))
        if img.name.startswith("Color"):
            continue
        # Preserve the original full-resolution portrait and silk details.
        # Smaller linear maps reduce graphics memory on the gallery canvas.
        if img.size[0] > 2048:
            img.scale(2048, 2048)
            img.pack()
# Author the skin in the same Y-up coordinates as the saddle in riding.js.
# Blender's +Z bone direction becomes +Y in glTF, with identity rest rotations.
def point(x, y, z):
    return Vector((x, -z, y))


def smooth(a, b, v):
    t = min(1, max(0, (v-a)/(b-a)))
    return t*t*(3-2*t)


def riding_shape(x, y, z):
    """Saddle fit for a closed robe. Pin each boot to the stirrup and drape
    the brocade over the outside of the bent knee, bridging the pommel."""
    side = 1 if x > 0 else -1
    w = abs(x)
    if w > .255 and .735 < y < .93:
        # Curl the fingers around the leather. Keep the thumb over the grip.
        curl = smooth(.855, .764, y) * smooth(.289, .316, w)
        return point(x-side*.059*curl, y+.087*curl, z-.012*curl)
    if y >= 1.075 or (y > .735 and w > .255):
        return point(x, y, z)
    leg = point(x+side*smooth(0,.07,w)*(.215+.04*smooth(.09,.49,y)),
                .185 + .83*y, z+.092+.195*smooth(.06,.56,y))
    if y <= .407:
        return leg
    fall = min(1, max(0, (1.075-y)/.56))
    spread = smooth(.02,.96,fall)
    bridge = 1-smooth(.025,.146,w)
    front = smooth(-.085,.12,z)
    robe = point(x+side*spread*(.242*(1-bridge)+.024*w),
                 y+.084*fall+(.236+.103*front)*bridge*spread-.042*spread*(1-front),
                 z+spread*(.083+.142*front-.163*bridge*(1-front)))
    # The hem and trousers overlap at the knees. Blend only across the seam.
    return leg.lerp(robe, smooth(.407,.572,y))


hero.shape_key_add(name="Basis")
seat = hero.shape_key_add(name="Saddle")
armature = bpy.data.armatures.new("Riding rig")
rig = bpy.data.objects.new("Rider", armature)
bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="EDIT")
joints = {"Pelvis": (None, 0, .96, 0), "Spine": ("Pelvis", 0, 1.055, 0),
          "Head": ("Spine", 0, 1.526, .007)}
for side, suffix in [(-1, "R"), (1, "L")]:
    joints["Arm"+suffix] = ("Spine", .186*side, 1.404, 0)
    joints["Elbow"+suffix] = ("Arm"+suffix, .28*side, 1.107, .004)
    joints["Hand"+suffix] = ("Elbow"+suffix, .324*side, .913, .05)
    joints["Knee"+suffix] = ("Pelvis", .39*side, .60, .28)
for name, (parent,x,y,z) in joints.items():
    bone = armature.edit_bones.new(name)
    bone.head = point(x,y,z)
    bone.tail = point(x,y+.085,z)
    if parent:
        bone.parent = armature.edit_bones[parent]
bpy.ops.object.mode_set(mode="OBJECT")
groups = {name:hero.vertex_groups.new(name=name) for name in joints}
for v in mesh.vertices:
    x, depth, y = v.co
    z = -depth
    seat.data[v.index].co = riding_shape(x,y,z)
    suffix = "R" if x < 0 else "L"
    w = abs(x)
    if y < .735 or (y < 1.11 and w < (.246 if y < 1.05 else .19)):
        knee = (1-smooth(.51,.91,y))*smooth(.018,.119,w)
        spine = smooth(1.005,1.11,y)
        weights = {"Knee"+suffix:knee, "Pelvis":1-knee-spine, "Spine":spine}
    elif y > 1.46:
        head = smooth(1.51,1.59,y)
        weights = {"Spine":1-head, "Head":head}
    else:
        arm = smooth(.155,.211,w)*(1-smooth(1.32,1.46,y))
        elbow = 1-smooth(1.045,1.171,y)
        hand = 1-smooth(.88,.94,y)
        weights = {"Spine":1-arm, "Arm"+suffix:arm*(1-elbow),
                   "Elbow"+suffix:arm*(elbow-hand), "Hand"+suffix:arm*hand}
    for name, weight in weights.items():
        if weight > 0:
            groups[name].add([v.index],weight,"REPLACE")
hero.parent = rig
hero.modifiers.new(name="Riding rig",type='ARMATURE').object = rig

bpy.ops.export_scene.gltf(filepath=str(folder / 'gallery.glb'), export_format='GLB',
    export_image_format='JPEG', export_jpeg_quality=94, export_tangents=True,
    export_morph_normal=True, export_animations=False, export_cameras=False, export_lights=False)
