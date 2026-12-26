import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const d=await io.read(process.argv[2]);
const r=d.getRoot();
console.log('ext',r.listExtensionsUsed().map(e=>e.extensionName).join(','));
for(const e of r.listExtensionsUsed())if(e.extensionName==='EXT_meshopt_compression'||e.extensionName==='KHR_mesh_quantization')e.dispose();
let tri=0;for(const m of r.listMeshes())for(const p of m.listPrimitives()){const i=p.getIndices();tri+=(i?i.getCount():p.getAttribute('POSITION').getCount())/3}
console.log('meshes',r.listMeshes().length,'tris',tri,'tex',r.listTextures().map(t=>t.getMimeType()+' '+(t.getSize()||[]).join('x')).join('; '),'skins',r.listSkins().length,'anims',r.listAnimations().length);
await io.write(process.argv[3],d);
