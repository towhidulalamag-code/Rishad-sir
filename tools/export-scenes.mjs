import fs from 'node:fs';import {sceneFor} from '../src/scene.js';import {rooms} from '../src/data.js';
const out={};for(let r of [null,...rooms]){let s=sceneFor(r);out[r?.id||'overview']={...s,objects:s.objects.map(o=>({...o,matrix:Array.from(o.matrix)}))}}
fs.writeFileSync(new URL('../assets/scene-data.json',import.meta.url),JSON.stringify(out));
