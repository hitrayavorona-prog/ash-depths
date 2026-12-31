"""Запись движения из .glb Meshy -> маленький файл поз для forge.py: python motion.py анимация.glb src/имя.npz"""
import bpy, sys, numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=sys.argv[1]); S = bpy.context.scene; a = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); f0, f1 = map(int, a.animation_data.action.frame_range); names = [b.name for b in a.data.bones]; Q, P = [], []
for f in range(f0, f1 + 1): S.frame_set(f); M = [a.pose.bones[n].matrix for n in names]; Q.append([m.to_quaternion()[:] for m in M]); P.append([m.translation[:] for m in M])
np.savez_compressed(sys.argv[2], names=np.array([n.split(':')[-1] for n in names]), q=np.array(Q, np.float32), p=np.array(P, np.float32), fps=S.render.fps); Q, P = np.array(Q), np.array(P); I = lambda n: [i for i, x in enumerate(names) if x.endswith(n)][0]
for f in range(0, len(P), max(1, len(P) // 28)): print(f, 'таз', P[f, I('Hips')].round(2), 'голова', P[f, I(':Head')].round(2), 'стопы z', P[f, I('LeftFoot'), 2].round(2), P[f, I('RightFoot'), 2].round(2))
print('кадров', len(P), 'в секунду', S.render.fps)
