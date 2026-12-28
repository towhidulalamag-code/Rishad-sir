import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const body=f=>read('src/'+f).replace(/^import .*?;(?=import |\s|$)/gm,'').replace(/\bexport\s+/g,'');
// app.js contains three import statements on its first line. Remove that entire import-only line.
let app=read('src/app.js').split('\n').slice(1).join('\n');
let code='(()=>{\n"use strict";\nconst Data=(()=>{'+body('data.js')+'\nreturn {rooms,overview,byId,areaSchedule};})();\nconst Render=(()=>{'+body('renderer.js')+'\nreturn {Renderer,makeObj,materials};})();\nconst Scene=(()=>{const {rooms}=Data; const {makeObj}=Render;\n'+read('src/scene.js').split('\n').slice(2).join('\n').replace(/\bexport\s+/g,'')+'\nreturn {sceneFor};})();\nconst {rooms,overview,byId,areaSchedule}=Data; const {Renderer}=Render; const {sceneFor}=Scene;\n'+app+'\n})();';
const html=read('index.html').replace('<link rel="stylesheet" href="./src/styles.css">','<style>'+read('src/styles.css')+'</style>').replace('<script type="module" src="./src/app.js"></script>','<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>');
fs.writeFileSync(path.join(root,'offline.html'),html);
fs.writeFileSync('/tmp/rishad-offline-check.js',code);
