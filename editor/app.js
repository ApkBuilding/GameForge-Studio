import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const host=document.getElementById('viewport');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x202634);
const camera=new THREE.PerspectiveCamera(55,1,0.1,1000); camera.position.set(7,6,9);
const renderer=new THREE.WebGLRenderer({antialias:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.shadowMap.enabled=true; host.appendChild(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement); controls.enableDamping=true;
scene.add(new THREE.HemisphereLight(0xc7dcff,0x39404d,2));
const sun=new THREE.DirectionalLight(0xffffff,2.2); sun.position.set(5,10,7); sun.castShadow=true; scene.add(sun);
const grid=new THREE.GridHelper(30,30,0x64728c,0x3d4658); scene.add(grid);
const objects=[]; let selected=null, playing=false, activeTool='select';
const list=document.getElementById('objects'), inspector=document.getElementById('inspectorContent');
function addObject(type='Box'){
 let geo=type==='Sphere'?new THREE.SphereGeometry(.7,32,20):type==='Cylinder'?new THREE.CylinderGeometry(.6,.6,1.2,32):type==='Plane'?new THREE.BoxGeometry(3,.08,3):new THREE.BoxGeometry(1.2,1.2,1.2);
 const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:type==='Plane'?0x52637e:0x8a78ff,roughness:.65}));
 mesh.name=type+' '+(objects.length+1); mesh.position.y=type==='Plane'?-0.08:0.65; mesh.castShadow=true; mesh.receiveShadow=true; scene.add(mesh); objects.push(mesh); select(mesh); renderList();
}
function select(obj){selected=obj;renderList();renderInspector();document.getElementById('selectionLabel').textContent=obj?obj.name:'No selection';}
function renderList(){list.innerHTML='';objects.forEach(o=>{const el=document.createElement('div');el.className='object-item'+(o===selected?' selected':'');el.textContent='◇ '+o.name;el.onclick=()=>select(o);list.appendChild(el);});}
function numberField(label,vec,key){return '<div class="field"><label>'+label+'</label><div class="triple">'+['x','y','z'].map(axis=>'<input type="number" step="0.1" data-axis="'+axis+'" data-key="'+key+'" value="'+vec[axis].toFixed(2)+'">').join('')+'</div></div>';}
function renderInspector(){if(!selected){inspector.innerHTML='<p class="muted">Select an object to edit its transform.</p>';return;}inspector.innerHTML='<div class="section-title">'+selected.name+'</div>'+numberField('Position',selected.position,'position')+numberField('Rotation (degrees)',{x:THREE.MathUtils.radToDeg(selected.rotation.x),y:THREE.MathUtils.radToDeg(selected.rotation.y),z:THREE.MathUtils.radToDeg(selected.rotation.z)},'rotation')+numberField('Scale',selected.scale,'scale')+'<div class="field"><label>Object color</label><input id="colorInput" type="color" value="#'+selected.material.color.getHexString()+'"></div><button id="deleteObject">Delete Object</button>';
inspector.querySelectorAll('input[data-axis]').forEach(input=>input.addEventListener('change',()=>{if(!selected)return;const v=Number(input.value);if(!Number.isFinite(v))return;const axis=input.dataset.axis,key=input.dataset.key;if(key==='rotation')selected.rotation[axis]=THREE.MathUtils.degToRad(v);else selected[key][axis]=v;}));
document.getElementById('colorInput').addEventListener('input',e=>selected.material.color.set(e.target.value));
document.getElementById('deleteObject').onclick=()=>{scene.remove(selected);objects.splice(objects.indexOf(selected),1);selected=null;renderList();renderInspector();document.getElementById('selectionLabel').textContent='No selection';};
}
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{activeTool=b.dataset.tool;document.querySelectorAll('[data-tool]').forEach(x=>x.classList.toggle('active',x===b));});
document.getElementById('addCube').onclick=()=>addObject('Box');
document.getElementById('playBtn').onclick=()=>{playing=!playing;document.getElementById('playBtn').textContent=playing?'■ Stop':'▶ Play';document.getElementById('status').textContent=playing?'PLAY MODE':'EDIT MODE';};
document.getElementById('saveBtn').onclick=()=>{const data={version:1,objects:objects.map(o=>({name:o.name,geometry:o.geometry.type,position:o.position.toArray(),rotation:o.rotation.toArray(),scale:o.scale.toArray(),color:o.material.color.getHexString()}))};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='gameforge-scene.json';a.click();URL.revokeObjectURL(a.href);};
document.getElementById('loadBtn').onclick=()=>document.getElementById('fileInput').click();
document.getElementById('fileInput').onchange=async e=>{const f=e.target.files?.[0];if(!f)return;try{const data=JSON.parse(await f.text());objects.slice().forEach(o=>scene.remove(o));objects.length=0;for(const item of data.objects||[]){addObject(item.geometry==='SphereGeometry'?'Sphere':item.geometry==='CylinderGeometry'?'Cylinder':'Box');const o=objects[objects.length-1];o.name=item.name||o.name;o.position.fromArray(item.position||[0,0,0]);o.rotation.fromArray(item.rotation||[0,0,0]);o.scale.fromArray(item.scale||[1,1,1]);o.material.color.set('#'+(item.color||'8a78ff'));}select(objects.at(-1)||null);}catch(err){alert('Could not open scene: '+err.message);}e.target.value='';};
function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
new ResizeObserver(resize).observe(host);resize();addObject('Box');
function animate(){requestAnimationFrame(animate);controls.update();renderer.render(scene,camera);}animate();
