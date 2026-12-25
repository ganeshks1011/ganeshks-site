"""
Friends Versus Monsters - Blender asset builder.

Builds realistic-proportioned, PBR-material game assets and exports GLB files
to ../assets/. Run headless:

    blender -b --python build_assets.py

Art direction references (consulted 2026-12-24, reference only, no assets copied):
- Asian elephant proportions ~2.3-2.6 m shoulder height, wrinkled grey skin,
  broad ears, column legs, curved tusks (Fab/BlendAtlas realistic elephant listings).
- Human canon: adult 1.75 m / 7.5 heads, child ~1.3 m / 6 heads, real-world scale.
- Classical bank halls: marble columns with gilded capitals, coffered ceilings,
  massive circular vault doors (Dime Savings Bank, Bowery Savings Bank records).
- Suburban house: lap siding, shingled gable roof, porch columns, sash windows.
"""
import bpy
import bmesh
import math
import os
import random
from mathutils import Matrix, Vector

random.seed(7)
HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.normpath(os.path.join(HERE, "..", "assets"))
os.makedirs(ASSETS, exist_ok=True)

# ---------------------------------------------------------------- scene reset
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 1.0

# ---------------------------------------------------------------- materials
_MATS = {}

def mat(name, color, roughness=0.85, metallic=0.0, noise_bump=0.0, noise_scale=6.0):
    if name in _MATS:
        return _MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if noise_bump > 0:
        nodes = m.node_tree.nodes
        links = m.node_tree.links
        tex = nodes.new("ShaderNodeTexCoord")
        noise = nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = noise_scale
        noise.inputs["Detail"].default_value = 6.0
        noise.inputs["Roughness"].default_value = 0.8
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = noise_bump
        bump.inputs["Distance"].default_value = 0.04
        links.new(tex.outputs["Object"], noise.inputs["Vector"])
        links.new(noise.outputs["Fac"], bump.inputs["Height"])
        links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    _MATS[name] = m
    return m

SKIN      = mat("skin",      (0.55, 0.36, 0.24), 0.62, noise_bump=0.15, noise_scale=28)
HAIR      = mat("hair",      (0.05, 0.035, 0.025), 0.55, noise_bump=0.3, noise_scale=40)
SHIRT     = mat("shirt",     (0.05, 0.28, 0.45), 0.92, noise_bump=0.2, noise_scale=60)
JEANS     = mat("jeans",     (0.08, 0.13, 0.30), 0.95, noise_bump=0.25, noise_scale=70)
SHOE      = mat("shoe",      (0.55, 0.08, 0.07), 0.6)
SOLE      = mat("sole",      (0.85, 0.84, 0.80), 0.8)
ELE_SKIN  = mat("elephant_skin", (0.32, 0.31, 0.30), 0.94, noise_bump=0.85, noise_scale=9)
ELE_EAR   = mat("elephant_ear",  (0.42, 0.34, 0.31), 0.9, noise_bump=0.5, noise_scale=12)
IVORY     = mat("ivory",     (0.87, 0.82, 0.70), 0.42)
EYE       = mat("eye",       (0.02, 0.015, 0.012), 0.18)
MON_BODY  = mat("monster_hide", (0.30, 0.20, 0.45), 0.88, noise_bump=0.6, noise_scale=7)
MON_BELLY = mat("monster_belly", (0.62, 0.55, 0.72), 0.9, noise_bump=0.4, noise_scale=10)
HORN      = mat("horn",      (0.72, 0.68, 0.60), 0.5, noise_bump=0.3, noise_scale=16)
TEETH     = mat("teeth",     (0.90, 0.88, 0.80), 0.35)
BARK      = mat("bark",      (0.23, 0.15, 0.09), 0.97, noise_bump=0.9, noise_scale=14)
LEAF      = mat("leaf",      (0.10, 0.32, 0.10), 0.92, noise_bump=0.7, noise_scale=22)
LEAF2     = mat("leaf_light", (0.18, 0.45, 0.13), 0.92, noise_bump=0.7, noise_scale=22)
SIDING    = mat("siding",    (0.72, 0.68, 0.58), 0.9, noise_bump=0.25, noise_scale=30)
TRIM      = mat("trim",      (0.88, 0.87, 0.83), 0.75)
SHINGLE   = mat("shingle",   (0.16, 0.14, 0.13), 0.96, noise_bump=0.6, noise_scale=26)
BRICK     = mat("brick",     (0.45, 0.20, 0.14), 0.95, noise_bump=0.5, noise_scale=18)
GLASS     = mat("glass",     (0.35, 0.55, 0.68), 0.08, metallic=0.1)
DOOR_M    = mat("door_red",  (0.42, 0.08, 0.07), 0.55)
STEEL     = mat("vault_steel", (0.42, 0.48, 0.54), 0.34, metallic=0.92, noise_bump=0.18, noise_scale=20)
BRASS     = mat("brass",     (0.62, 0.44, 0.16), 0.3, metallic=1.0)
NAVY      = mat("uniform",   (0.04, 0.07, 0.20), 0.9, noise_bump=0.2, noise_scale=60)
BLACK_L   = mat("black_leather", (0.03, 0.03, 0.035), 0.45)
WOOD      = mat("wood",      (0.36, 0.22, 0.12), 0.8, noise_bump=0.45, noise_scale=10)
WOOD_D    = mat("wood_dark", (0.22, 0.13, 0.07), 0.82, noise_bump=0.45, noise_scale=10)
RED_METAL = mat("toolbox_red", (0.55, 0.06, 0.05), 0.42, metallic=0.55)
CAT_M     = mat("cat_fur",   (0.62, 0.42, 0.24), 0.95, noise_bump=0.5, noise_scale=36)
DOG_M     = mat("dog_fur",   (0.48, 0.32, 0.17), 0.95, noise_bump=0.5, noise_scale=36)
OWL_M     = mat("owl_feather", (0.34, 0.24, 0.15), 0.95, noise_bump=0.6, noise_scale=30)
WHITE_M   = mat("white",     (0.9, 0.89, 0.86), 0.85)
PINK_M    = mat("pink",      (0.78, 0.48, 0.5), 0.8)

# ---------------------------------------------------------------- primitives
COLL = None

def _finish(obj, name, material, smooth=True, bevel=0.0, subdiv=0):
    obj.name = name
    if material:
        obj.data.materials.append(material)
    if smooth:
        for p in obj.data.polygons:
            p.use_smooth = True
    if bevel > 0:
        mod = obj.modifiers.new("bevel", 'BEVEL')
        mod.width = bevel
        mod.segments = 2
    if subdiv > 0:
        mod = obj.modifiers.new("subdiv", 'SUBSURF')
        mod.levels = subdiv
        mod.render_levels = subdiv
    if COLL is not None:
        for c in obj.users_collection:
            c.objects.unlink(obj)
        COLL.objects.link(obj)
    return obj

def box(name, loc, dims, material, bevel=0.01, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.object
    o.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _finish(o, name, material, smooth=False, bevel=bevel)

def sphere(name, loc, scale, material, segments=20, rings=14, subdiv=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, location=loc)
    o = bpy.context.object
    o.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _finish(o, name, material, subdiv=subdiv)

def cyl(name, loc, radius, depth, material, rot=(0, 0, 0), vertices=18, radius2=None):
    if radius2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth,
                                            location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=vertices, radius1=radius, radius2=radius2,
                                        depth=depth, location=loc, rotation=rot)
    return _finish(bpy.context.object, name, material)

def cone(name, loc, r1, r2, depth, material, rot=(0, 0, 0), vertices=20):
    bpy.ops.mesh.primitive_cone_add(vertices=vertices, radius1=r1, radius2=r2, depth=depth,
                                    location=loc, rotation=rot)
    return _finish(bpy.context.object, name, material)

def torus(name, loc, major, minor, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_segments=36, minor_segments=10,
                                     major_radius=major, minor_radius=minor,
                                     location=loc, rotation=rot)
    return _finish(bpy.context.object, name, material)

def limb(name, pivot, length, r_top, r_bottom, material, tilt_z=0.0):
    """Tapered limb whose origin is the joint pivot; extends down -Z."""
    o = cyl(name, (0, 0, 0), r_bottom, length, material, radius2=r_top)
    o.data.transform(Matrix.Translation((0, 0, -length / 2)))
    o.location = pivot
    o.rotation_euler = (0, tilt_z, 0)
    return o

def parent(child, par):
    child.parent = par
    child.matrix_parent_inverse = par.matrix_world.inverted()

# ---------------------------------------------------------------- hero (child, 1.32 m, ~6 heads)
def build_hero():
    root = bpy.data.objects.new("hero_root", None)
    COLL.objects.link(root)
    parts = []
    # legs: hip at 0.66 m
    for side, sx in (("L", -0.085), ("R", 0.085)):
        leg = limb("leg" + side, (sx, 0, 0.66), 0.58, 0.062, 0.045, JEANS)
        shoe = box("shoe" + side, (0, -0.045, -0.60), (0.085, 0.21, 0.07), SHOE, bevel=0.025)
        sole = box("sole" + side, (0, -0.045, -0.645), (0.09, 0.22, 0.025), SOLE, bevel=0.01)
        parent(shoe, leg); parent(sole, leg)
        parts.append(leg)
    # torso: tapered shirt, slight belly
    torso = sphere("torso", (0, 0, 0.88), (0.165, 0.115, 0.24), SHIRT, subdiv=0)
    pelvis = sphere("pelvis", (0, 0, 0.68), (0.14, 0.10, 0.10), JEANS)
    parts += [torso, pelvis]
    # arms: shoulder at 1.06 m
    for side, sx in (("L", -0.20), ("R", 0.20)):
        arm = limb("arm" + side, (sx, 0, 1.06), 0.52, 0.048, 0.034, SKIN,
                   tilt_z=math.radians(7 if sx < 0 else -7))
        sleeve = cyl("sleeve" + side, (0, 0, -0.07), 0.058, 0.16, SHIRT, radius2=0.064)
        hand = sphere("hand" + side, (0, 0, -0.55), (0.038, 0.045, 0.06), SKIN)
        parent(sleeve, arm); parent(hand, arm)
        parts.append(arm)
    # neck + head (head height ~0.22 m)
    neck = cyl("neck", (0, 0, 1.13), 0.045, 0.09, SKIN)
    head = sphere("head", (0, 0, 1.245), (0.098, 0.104, 0.112), SKIN, subdiv=0)
    jaw = sphere("jaw", (0, -0.018, 1.185), (0.082, 0.088, 0.07), SKIN)
    nose = sphere("nose", (0, -0.104, 1.235), (0.02, 0.024, 0.03), SKIN)
    parts += [neck, head, jaw, nose]
    for side, sx in (("L", -0.037), ("R", 0.037)):
        eye = sphere("eye" + side, (sx, -0.096, 1.27), (0.013, 0.008, 0.016), EYE)
        brow = box("brow" + side, (sx, -0.098, 1.305), (0.04, 0.01, 0.009), HAIR, bevel=0.004)
        ear = sphere("ear" + side, (sx * 2.62, 0, 1.245), (0.016, 0.026, 0.034), SKIN)
        parts += [eye, brow, ear]
    mouth = box("mouth", (0, -0.098, 1.185), (0.045, 0.008, 0.01),
                mat("lips", (0.45, 0.22, 0.18), 0.6), bevel=0.004)
    parts.append(mouth)
    # hair cap with fringe
    hair = sphere("hair", (0, 0.016, 1.275), (0.104, 0.11, 0.115), HAIR, subdiv=0)
    fringe = sphere("fringe", (0, -0.062, 1.315), (0.095, 0.05, 0.05), HAIR)
    parts += [hair, fringe]
    for p in parts:
        parent(p, root)
    return root

# ---------------------------------------------------------------- elephant (juvenile, 2.15 m at shoulder)
def build_elephant():
    root = bpy.data.objects.new("elephant_root", None)
    COLL.objects.link(root)
    parts = []
    body = sphere("body", (0, 0.1, 1.42), (0.72, 1.05, 0.68), ELE_SKIN, subdiv=0)
    shoulder = sphere("shoulder", (0, -0.72, 1.52), (0.62, 0.55, 0.62), ELE_SKIN, subdiv=0)
    rump = sphere("rump", (0, 0.88, 1.48), (0.60, 0.5, 0.58), ELE_SKIN, subdiv=0)
    belly = sphere("belly", (0, 0.08, 1.12), (0.64, 0.92, 0.5), ELE_SKIN, subdiv=0)
    parts += [body, shoulder, rump, belly]
    head = sphere("head", (0, -1.28, 1.62), (0.46, 0.44, 0.5), ELE_SKIN, subdiv=0)
    forehead = sphere("forehead", (0, -1.34, 1.95), (0.38, 0.36, 0.3), ELE_SKIN)
    parts += [head, forehead]
    for side, sx in (("L", -0.46), ("R", 0.46)):
        ear = sphere("ear" + side, (sx, -1.12, 1.66), (0.09, 0.42, 0.46), ELE_EAR, subdiv=0)
        ear.rotation_euler = (0, math.radians(14 if sx < 0 else -14), 0)
        eye = sphere("eye" + side, (sx * 0.72, -1.62, 1.72), (0.035, 0.03, 0.035), EYE)
        tusk = cone("tusk" + side, (sx * 0.45, -1.78, 1.18), 0.045, 0.008, 0.62, IVORY,
                    rot=(math.radians(58), 0, math.radians(6 if sx < 0 else -6)))
        parts += [ear, eye, tusk]
    # trunk: chained tapered segments, pivots for sway animation
    trunk_parent = None
    pos = Vector((0, -1.62, 1.55))
    radii = [0.155, 0.125, 0.10, 0.078, 0.058]
    for i in range(5):
        seg = limb("trunk%d" % i, tuple(pos), 0.34, radii[i], radii[i] * 0.82, ELE_SKIN)
        seg.rotation_euler = (math.radians(-14 - i * 5), 0, 0)
        if trunk_parent is not None:
            parent(seg, trunk_parent)
            seg.location = (0, -0.085, -0.30)
            seg.rotation_euler = (math.radians(-9), 0, 0)
        else:
            parts.append(seg)
        trunk_parent = seg
    # column legs with toenails
    for name, x, y in (("legFL", -0.42, -0.68), ("legFR", 0.42, -0.68),
                       ("legBL", -0.44, 0.78), ("legBR", 0.44, 0.78)):
        leg = limb(name, (x, y, 1.18), 1.18, 0.21, 0.175, ELE_SKIN)
        foot = cyl("foot" + name[-2:], (0, 0, -1.13), 0.20, 0.12, ELE_SKIN)
        parent(foot, leg)
        for t in range(3):
            nail = sphere("nail", ((t - 1) * 0.11, -0.185, -1.16), (0.045, 0.03, 0.035), IVORY)
            parent(nail, leg)
        parts.append(leg)
    tail = limb("tail", (0, 1.32, 1.72), 0.85, 0.045, 0.02, ELE_SKIN)
    tail.rotation_euler = (math.radians(16), 0, 0)
    tuft = cone("tail_tuft", (0, 0.10, -0.88), 0.05, 0.01, 0.22, HAIR)
    parent(tuft, tail)
    parts.append(tail)
    for p in parts:
        parent(p, root)
    return root

# ---------------------------------------------------------------- monster (believable creature, kid-friendly)
def build_monster():
    root = bpy.data.objects.new("monster_root", None)
    COLL.objects.link(root)
    parts = []
    body = sphere("body", (0, 0, 1.25), (0.58, 0.46, 0.72), MON_BODY, subdiv=0)
    belly = sphere("belly", (0, -0.30, 1.12), (0.40, 0.24, 0.52), MON_BELLY, subdiv=0)
    chest = sphere("chest", (0, -0.08, 1.72), (0.52, 0.42, 0.42), MON_BODY, subdiv=0)
    parts += [body, belly, chest]
    head = sphere("head", (0, -0.05, 2.18), (0.40, 0.38, 0.36), MON_BODY, subdiv=0)
    snout = sphere("snout", (0, -0.36, 2.06), (0.27, 0.20, 0.19), MON_BELLY)
    jaw = sphere("jaw", (0, -0.30, 1.90), (0.24, 0.18, 0.12), MON_BODY)
    parts += [head, snout, jaw]
    for side, sx in (("L", -0.16), ("R", 0.16)):
        white = sphere("eyewhite" + side, (sx, -0.34, 2.30), (0.085, 0.05, 0.095), WHITE_M)
        pupil = sphere("pupil" + side, (sx, -0.39, 2.30), (0.04, 0.025, 0.045), EYE)
        brow = box("brow" + side, (sx, -0.36, 2.42), (0.17, 0.05, 0.045), MON_BODY,
                   bevel=0.02, rot=(0, 0, math.radians(-12 if sx < 0 else 12)))
        horn = cone("horn" + side, (sx * 1.9, 0.02, 2.52), 0.09, 0.012, 0.52, HORN,
                    rot=(math.radians(-18), 0, math.radians(26 if sx < 0 else -26)))
        ear = cone("ear" + side, (sx * 2.5, 0, 2.22), 0.09, 0.01, 0.3, MON_BODY,
                   rot=(0, math.radians(72 if sx < 0 else -72), 0))
        parts += [white, pupil, brow, horn, ear]
    for i in range(5):
        x = (i - 2) * 0.09
        tooth = cone("tooth", (x, -0.50, 1.99), 0.028, 0.004, 0.11, TEETH,
                     rot=(math.radians(180), 0, 0))
        parts.append(tooth)
    for side, sx in (("L", -0.62), ("R", 0.62)):
        arm = limb("arm" + side, (sx, 0, 1.78), 1.05, 0.14, 0.095, MON_BODY,
                   tilt_z=math.radians(13 if sx < 0 else -13))
        hand = sphere("hand" + side, (0, 0, -1.08), (0.13, 0.11, 0.15), MON_BODY)
        parent(hand, arm)
        for f in range(3):
            claw = cone("claw", ((f - 1) * 0.075, -0.05, -1.24), 0.03, 0.004, 0.16, HORN,
                        rot=(math.radians(160), 0, 0))
            parent(claw, arm)
        parts.append(arm)
    for side, sx in (("L", -0.30), ("R", 0.30)):
        leg = limb("leg" + side, (sx, 0, 0.72), 0.66, 0.17, 0.13, MON_BODY)
        foot = sphere("foot" + side, (0, -0.09, -0.68), (0.16, 0.24, 0.09), MON_BODY)
        parent(foot, leg)
        parts.append(leg)
    for i in range(4):  # back spines
        spine = cone("spine", (0, 0.40 - i * 0.02, 2.05 - i * 0.34), 0.07, 0.008, 0.3, HORN,
                     rot=(math.radians(38), 0, 0))
        parts.append(spine)
    for p in parts:
        parent(p, root)
    return root

# ---------------------------------------------------------------- tree
def build_tree():
    root = bpy.data.objects.new("tree_root", None)
    COLL.objects.link(root)
    parts = []
    trunk = cyl("trunk", (0, 0, 1.5), 0.30, 3.0, BARK, radius2=0.17, vertices=14)
    parts.append(trunk)
    for i in range(5):
        ang = i * 1.256 + 0.4
        bx, by = math.cos(ang) * 0.75, math.sin(ang) * 0.75
        branch = cyl("branch", (bx * 0.5, by * 0.5, 3.35), 0.09, 1.7, BARK, radius2=0.035,
                     rot=(math.radians(52) * math.sin(ang), math.radians(-52) * math.cos(ang), 0),
                     vertices=10)
        parts.append(branch)
    # displaced foliage lobes
    lobes = [(0, 0, 4.6, 1.55), (-1.05, 0.3, 4.0, 1.05), (1.05, -0.25, 4.1, 1.1),
             (0.25, 0.95, 4.25, 1.0), (-0.3, -0.95, 4.2, 1.02), (0, 0, 5.45, 1.12)]
    for i, (x, y, z, r) in enumerate(lobes):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r, location=(x, y, z))
        o = bpy.context.object
        for v in o.data.vertices:
            n = v.co.normalized()
            v.co += n * (random.uniform(-0.16, 0.16) * r)
        o.data.update()
        parts.append(_finish(o, "foliage%d" % i, LEAF if i % 2 == 0 else LEAF2))
    for p in parts:
        parent(p, root)
    return root

# ---------------------------------------------------------------- house (suburban, real scale)
def prism(name, loc, w, d, h, material):
    """Gable prism, ridge along Y."""
    x, y, z = loc
    hw, hd = w / 2, d / 2
    verts = [(-hw, -hd, 0), (hw, -hd, 0), (0, -hd, h),
             (-hw, hd, 0), (hw, hd, 0), (0, hd, h)]
    faces = [(0, 1, 2), (5, 4, 3), (0, 2, 5, 3), (2, 1, 4, 5), (1, 0, 3, 4)]
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    o = bpy.data.objects.new(name, mesh)
    COLL.objects.link(o)
    o.location = (x, y, z)
    o.data.materials.append(material)
    # simple UVs so procedural siding/shingle textures have something to map
    bm = bmesh.new()
    bm.from_mesh(mesh)
    uv = bm.loops.layers.uv.verify()
    for face in bm.faces:
        for loop in face.loops:
            loop[uv].uv = (loop.vert.co.x * 0.25 + 0.5, loop.vert.co.z * 0.25)
    bm.to_mesh(mesh)
    bm.free()
    return o

def window_unit(x, y, z, w=0.9, h=1.3, rot_y=0.0):
    g = []
    frame = box("win_frame", (x, y, z), (w + 0.14, 0.09, h + 0.14), TRIM, bevel=0.015,
                rot=(0, rot_y, 0))
    glass = box("win_glass", (x, y, z), (w, 0.05, h), GLASS, bevel=0.005, rot=(0, rot_y, 0))
    mull_v = box("win_mull", (x, y, z), (0.045, 0.07, h), TRIM, bevel=0.005, rot=(0, rot_y, 0))
    mull_h = box("win_mull", (x, y, z), (w, 0.07, 0.045), TRIM, bevel=0.005, rot=(0, rot_y, 0))
    sill = box("win_sill", (x, y - 0.03, z - h / 2 - 0.1), (w + 0.24, 0.16, 0.07), TRIM,
               bevel=0.015, rot=(0, rot_y, 0))
    return [frame, glass, mull_v, mull_h, sill]

def build_house():
    root = bpy.data.objects.new("house_root", None)
    COLL.objects.link(root)
    parts = []
    parts.append(box("foundation", (0, 0, 0.25), (8.4, 7.4, 0.5), BRICK, bevel=0.02))
    parts.append(box("walls", (0, 0, 2.05), (8.0, 7.0, 3.1), SIDING, bevel=0.02))
    parts.append(prism("gable", (0, 0, 3.6), 8.0, 7.0, 2.1, SIDING))
    roof = prism("roof", (0, 0, 3.62), 8.9, 7.9, 2.35, SHINGLE)
    parts.append(roof)
    parts.append(box("ridge", (0, 0, 6.0), (0.24, 7.9, 0.12), SHINGLE, bevel=0.03))
    parts.append(box("chimney", (2.5, 1.4, 5.6), (0.7, 0.7, 2.2), BRICK, bevel=0.02))
    parts.append(box("chimney_cap", (2.5, 1.4, 6.74), (0.86, 0.86, 0.1), TRIM, bevel=0.02))
    # porch (front = -Y)
    parts.append(box("porch_floor", (0, -4.35, 0.32), (5.6, 1.9, 0.28), WOOD, bevel=0.02))
    parts.append(box("porch_roof", (0, -4.4, 3.05), (5.9, 2.1, 0.14), SHINGLE, bevel=0.02,
                     rot=(math.radians(9), 0, 0)))
    for sx in (-2.55, -0.85, 0.85, 2.55):
        parts.append(cyl("porch_column", (sx, -5.05, 1.72), 0.085, 2.6, TRIM, vertices=14))
        parts.append(box("column_base", (sx, -5.05, 0.52), (0.26, 0.26, 0.18), TRIM, bevel=0.02))
    parts.append(box("steps", (0, -5.55, 0.14), (1.7, 0.55, 0.28), TRIM, bevel=0.02))
    # door + windows
    parts.append(box("door_frame", (0, -3.52, 1.55), (1.14, 0.1, 2.24), TRIM, bevel=0.02))
    parts.append(box("door", (0, -3.56, 1.53), (0.98, 0.08, 2.1), DOOR_M, bevel=0.015))
    parts.append(box("door_glass", (0, -3.61, 1.95), (0.6, 0.03, 0.72), GLASS, bevel=0.01))
    parts.append(sphere("doorknob", (0.38, -3.64, 1.5), (0.045, 0.045, 0.045), BRASS))
    for wx in (-2.7, 2.7):
        parts += window_unit(wx, -3.53, 1.95)
    for wx in (-2.2, 2.2):
        parts += window_unit(wx, 3.53, 1.95)
    for wy in (-1.8, 1.8):
        parts += window_unit(-4.03, wy, 1.95, rot_y=math.radians(90))
        parts += window_unit(4.03, wy, 1.95, rot_y=math.radians(90))
    # round attic window
    parts.append(torus("attic_ring", (0, -3.56, 4.55), 0.34, 0.055, TRIM,
                       rot=(math.radians(90), 0, 0)))
    parts.append(cyl("attic_glass", (0, -3.54, 4.55), 0.34, 0.05, GLASS,
                     rot=(math.radians(90), 0, 0)))
    for p in parts:
        parent(p, root)
    return root

# ---------------------------------------------------------------- vault door
def build_vault():
    root = bpy.data.objects.new("vault_root", None)
    COLL.objects.link(root)
    parts = []
    parts.append(box("vault_frame", (0, 0.16, 1.55), (3.1, 0.5, 3.1), STEEL, bevel=0.05))
    parts.append(cyl("vault_ring", (0, -0.05, 1.55), 1.32, 0.34, BRASS,
                     rot=(math.radians(90), 0, 0), vertices=48))
    door = cyl("vault_door", (0, -0.14, 1.55), 1.18, 0.3, STEEL,
               rot=(math.radians(90), 0, 0), vertices=48)
    parts.append(door)
    parts.append(torus("vault_rim", (0, -0.30, 1.55), 1.02, 0.07, BRASS,
                       rot=(math.radians(90), 0, 0)))
    parts.append(cyl("vault_hub", (0, -0.36, 1.55), 0.20, 0.22, BRASS,
                     rot=(math.radians(90), 0, 0), vertices=28))
    for i in range(6):
        ang = i * math.pi / 3
        spoke = cyl("vault_spoke", (math.cos(ang) * 0.52, -0.36, 1.55 + math.sin(ang) * 0.52),
                    0.045, 0.92, BRASS, rot=(0, math.radians(90) - ang, 0), vertices=12)
        knob = sphere("vault_knob", (math.cos(ang) * 0.95, -0.36, 1.55 + math.sin(ang) * 0.95),
                      (0.075, 0.075, 0.075), BRASS)
        parts += [spoke, knob]
    for i in range(14):
        ang = i * 2 * math.pi / 14
        bolt = cyl("vault_bolt", (math.cos(ang) * 1.32, -0.24, 1.55 + math.sin(ang) * 1.32),
                   0.055, 0.09, STEEL, rot=(math.radians(90), 0, 0), vertices=6)
        parts.append(bolt)
    for p in parts:
        parent(p, root)
    return root

# ---------------------------------------------------------------- police officer (adult 1.78 m)
def build_police():
    root = bpy.data.objects.new("police_root", None)
    COLL.objects.link(root)
    parts = []
    for side, sx in (("L", -0.11), ("R", 0.11)):
        leg = limb("leg" + side, (sx, 0, 0.92), 0.84, 0.082, 0.058, NAVY)
        shoe = box("shoe" + side, (0, -0.05, -0.87), (0.11, 0.27, 0.09), BLACK_L, bevel=0.03)
        parent(shoe, leg)
        parts.append(leg)
    torso = sphere("torso", (0, 0, 1.24), (0.21, 0.14, 0.33), NAVY, subdiv=0)
    pelvis = sphere("pelvis", (0, 0, 0.95), (0.18, 0.125, 0.13), NAVY)
    belt = cyl("belt", (0, 0, 1.02), 0.185, 0.09, BLACK_L)
    belt.scale = (1.0, 0.72, 1.0)
    badge = cyl("badge", (-0.11, -0.145, 1.40), 0.035, 0.015, BRASS,
                rot=(math.radians(90), 0, 0), vertices=6)
    parts += [torso, pelvis, belt, badge]
    for side, sx in (("L", -0.26), ("R", 0.26)):
        arm = limb("arm" + side, (sx, 0, 1.47), 0.68, 0.062, 0.044, NAVY,
                   tilt_z=math.radians(6 if sx < 0 else -6))
        hand = sphere("hand" + side, (0, 0, -0.72), (0.047, 0.055, 0.075), SKIN)
        parent(hand, arm)
        parts.append(arm)
    neck = cyl("neck", (0, 0, 1.56), 0.055, 0.1, SKIN)
    head = sphere("head", (0, 0, 1.685), (0.105, 0.112, 0.125), SKIN, subdiv=0)
    nose = sphere("nose", (0, -0.112, 1.67), (0.022, 0.026, 0.034), SKIN)
    parts += [neck, head, nose]
    for side, sx in (("L", -0.04), ("R", 0.04)):
        parts.append(sphere("eye" + side, (sx, -0.104, 1.70), (0.014, 0.009, 0.017), EYE))
    # peaked cap
    cap_top = cyl("cap_top", (0, 0.005, 1.80), 0.125, 0.09, NAVY, radius2=0.135)
    cap_band = cyl("cap_band", (0, 0.005, 1.755), 0.128, 0.035, BLACK_L)
    brim = box("cap_brim", (0, -0.155, 1.745), (0.19, 0.13, 0.018), BLACK_L, bevel=0.008)
    cap_badge = cyl("cap_badge", (0, -0.128, 1.80), 0.03, 0.014, BRASS,
                    rot=(math.radians(90), 0, 0), vertices=6)
    parts += [cap_top, cap_band, brim, cap_badge]
    for p in parts:
        parent(p, root)
    return root

# ---------------------------------------------------------------- small pets
def build_cat():
    root = bpy.data.objects.new("cat_root", None)
    COLL.objects.link(root)
    parts = [sphere("body", (0, 0, 0.30), (0.13, 0.24, 0.14), CAT_M, subdiv=0),
             sphere("head", (0, -0.26, 0.42), (0.115, 0.11, 0.105), CAT_M, subdiv=0),
             sphere("muzzle", (0, -0.35, 0.38), (0.06, 0.05, 0.05), WHITE_M),
             sphere("nose", (0, -0.40, 0.41), (0.018, 0.012, 0.014), PINK_M)]
    for side, sx in (("L", -0.07), ("R", 0.07)):
        parts.append(cone("ear" + side, (sx, -0.24, 0.55), 0.045, 0.004, 0.11, CAT_M,
                          rot=(0, math.radians(12 if sx < 0 else -12), 0)))
        parts.append(sphere("eye" + side, (sx * 0.72, -0.355, 0.455), (0.016, 0.01, 0.022), EYE))
    for name, x, y in (("legFL", -0.08, -0.15), ("legFR", 0.08, -0.15),
                       ("legBL", -0.08, 0.16), ("legBR", 0.08, 0.16)):
        parts.append(limb(name, (x, y, 0.24), 0.24, 0.035, 0.028, CAT_M))
    tail = limb("tail", (0, 0.24, 0.38), 0.42, 0.028, 0.016, CAT_M)
    tail.rotation_euler = (math.radians(52), 0, 0)
    parts.append(tail)
    for p in parts:
        parent(p, root)
    return root

def build_dog():
    root = bpy.data.objects.new("dog_root", None)
    COLL.objects.link(root)
    parts = [sphere("body", (0, 0, 0.42), (0.17, 0.32, 0.19), DOG_M, subdiv=0),
             sphere("head", (0, -0.36, 0.58), (0.14, 0.14, 0.13), DOG_M, subdiv=0),
             sphere("snout", (0, -0.50, 0.52), (0.085, 0.10, 0.075), WHITE_M),
             sphere("nose", (0, -0.59, 0.56), (0.035, 0.025, 0.03), EYE)]
    for side, sx in (("L", -0.13), ("R", 0.13)):
        ear = sphere("ear" + side, (sx, -0.32, 0.56), (0.045, 0.07, 0.13), WOOD_D)
        ear.rotation_euler = (0, math.radians(16 if sx < 0 else -16), 0)
        parts.append(ear)
        parts.append(sphere("eye" + side, (sx * 0.55, -0.475, 0.63), (0.02, 0.012, 0.024), EYE))
    collar = torus("collar", (0, -0.30, 0.52), 0.135, 0.022,
                   mat("collar_red", (0.5, 0.07, 0.07), 0.6), rot=(math.radians(72), 0, 0))
    parts.append(collar)
    for name, x, y in (("legFL", -0.11, -0.20), ("legFR", 0.11, -0.20),
                       ("legBL", -0.11, 0.22), ("legBR", 0.11, 0.22)):
        parts.append(limb(name, (x, y, 0.34), 0.34, 0.05, 0.04, DOG_M))
    tail = limb("tail", (0, 0.32, 0.52), 0.36, 0.035, 0.018, DOG_M)
    tail.rotation_euler = (math.radians(64), 0, 0)
    parts.append(tail)
    for p in parts:
        parent(p, root)
    return root

def build_owl():
    root = bpy.data.objects.new("owl_root", None)
    COLL.objects.link(root)
    parts = [sphere("body", (0, 0, 0.30), (0.17, 0.15, 0.24), OWL_M, subdiv=0),
             sphere("belly", (0, -0.09, 0.26), (0.12, 0.08, 0.17), WHITE_M),
             sphere("face", (0, -0.10, 0.50), (0.14, 0.07, 0.12), WHITE_M)]
    for side, sx in (("L", -0.065), ("R", 0.065)):
        parts.append(sphere("eye" + side, (sx, -0.16, 0.52), (0.032, 0.02, 0.036), EYE))
        parts.append(cone("tuft" + side, (sx * 1.5, 0, 0.66), 0.035, 0.004, 0.12, OWL_M,
                          rot=(0, math.radians(18 if sx < 0 else -18), 0)))
        wing = sphere("wing" + side, (sx * 2.6, 0.01, 0.32), (0.05, 0.12, 0.20), OWL_M)
        wing.rotation_euler = (0, math.radians(10 if sx < 0 else -10), 0)
        parts.append(wing)
    parts.append(cone("beak", (0, -0.175, 0.46), 0.03, 0.004, 0.07,
                      mat("beak", (0.75, 0.5, 0.12), 0.5), rot=(math.radians(-96), 0, 0)))
    for side, sx in (("L", -0.07), ("R", 0.07)):
        parts.append(cyl("foot" + side, (sx, -0.02, 0.035), 0.028, 0.07,
                         mat("beak", (0.75, 0.5, 0.12), 0.5)))
    for p in parts:
        parent(p, root)
    return root

# ---------------------------------------------------------------- bank props
def build_props():
    root = bpy.data.objects.new("props_root", None)
    COLL.objects.link(root)
    parts = []
    # potted plant (key hiding spot) at x=-3
    pot = cyl("plant_pot", (-3, 0, 0.28), 0.30, 0.56,
              mat("terracotta", (0.5, 0.24, 0.15), 0.9), radius2=0.38)
    parts.append(pot)
    parts.append(cyl("plant_soil", (-3, 0, 0.57), 0.35, 0.04,
                     mat("soil", (0.12, 0.08, 0.05), 1.0)))
    for i in range(9):
        ang = i * 0.7
        leaf = sphere("plant_leaf", (-3 + math.cos(ang) * 0.30, math.sin(ang) * 0.30,
                                     0.95 + (i % 3) * 0.16), (0.09, 0.30, 0.16), LEAF)
        leaf.rotation_euler = (math.radians(38) * math.sin(ang),
                               math.radians(-38) * math.cos(ang), ang)
        parts.append(leaf)
    # cabinet (box hiding spot) at x=0
    parts.append(box("cabinet_body", (0, 0, 0.85), (1.1, 0.55, 1.7), WOOD, bevel=0.02))
    for i in range(4):
        z = 0.28 + i * 0.4
        parts.append(box("cabinet_drawer", (0, -0.29, z), (0.94, 0.04, 0.32), WOOD_D, bevel=0.012))
        parts.append(cyl("cabinet_handle", (0, -0.33, z), 0.018, 0.3, BRASS,
                         rot=(0, math.radians(90), 0), vertices=10))
    parts.append(box("cabinet_top", (0, 0, 1.73), (1.18, 0.62, 0.06), WOOD_D, bevel=0.015))
    # toolbox at x=3
    parts.append(box("toolbox_body", (3, 0, 0.20), (0.72, 0.36, 0.34), RED_METAL, bevel=0.03))
    parts.append(box("toolbox_lid", (3, 0, 0.40), (0.74, 0.38, 0.09), RED_METAL, bevel=0.03))
    parts.append(torus("toolbox_handle", (3, 0, 0.52), 0.17, 0.025, STEEL,
                       rot=(0, math.radians(90), 0)))
    parts.append(box("toolbox_latch", (3, -0.20, 0.36), (0.1, 0.03, 0.12), STEEL, bevel=0.01))
    # closet / wardrobe at x=6
    parts.append(box("closet_body", (6, 0.1, 1.15), (1.5, 0.7, 2.3), WOOD_D, bevel=0.02))
    parts.append(box("closet_doorL", (5.63, -0.27, 1.15), (0.68, 0.05, 2.14), WOOD, bevel=0.012))
    parts.append(box("closet_doorR", (6.37, -0.27, 1.15), (0.68, 0.05, 2.14), WOOD, bevel=0.012))
    parts.append(box("closet_cornice", (6, 0.08, 2.36), (1.62, 0.8, 0.12), WOOD_D, bevel=0.02))
    for sx in (5.92, 6.08):
        parts.append(sphere("closet_knob", (sx, -0.33, 1.15), (0.032, 0.032, 0.032), BRASS))
    for p in parts:
        parent(p, root)
    return root

# ---------------------------------------------------------------- build + export
BUILDERS = [
    ("hero", build_hero),
    ("elephant", build_elephant),
    ("monster", build_monster),
    ("tree", build_tree),
    ("house", build_house),
    ("vault", build_vault),
    ("police", build_police),
    ("cat", build_cat),
    ("dog", build_dog),
    ("owl", build_owl),
    ("props", build_props),
]

roots = {}
for i, (name, fn) in enumerate(BUILDERS):
    COLL = bpy.data.collections.new(name)
    scene.collection.children.link(COLL)
    root = fn()
    root.location = (i * 14.0, 0, 0)  # spread out in the .blend for inspection
    roots[name] = (COLL, root)

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "friends_vs_monsters.blend"))

for name, (coll, root) in roots.items():
    bpy.ops.object.select_all(action='DESELECT')
    for obj in coll.objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = root
    # export at origin regardless of blend layout position
    saved = root.location.copy()
    root.location = (0, 0, 0)
    bpy.context.view_layer.update()
    out = os.path.join(ASSETS, name + ".glb")
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True,
                              export_apply=True, export_yup=True)
    root.location = saved
    print("EXPORTED", out, os.path.getsize(out))
print("DONE")
