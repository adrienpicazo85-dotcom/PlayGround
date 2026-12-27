import * as THREE from 'three';

const canvas = document.querySelector('#world');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#a9d8d1');
scene.fog = new THREE.Fog('#b9ded5', 48, 125);
const camera = new THREE.PerspectiveCamera(54, innerWidth / innerHeight, .1, 180);
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

scene.add(new THREE.HemisphereLight('#e9fff0','#71896b',2.1));
const sun = new THREE.DirectionalLight('#fff4d8',3.3);
sun.position.set(-25,40,20); sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-55; sun.shadow.camera.right=55; sun.shadow.camera.top=55; sun.shadow.camera.bottom=-55;
sun.shadow.bias=-.0002; scene.add(sun);
const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const M={grass:mat('#8acb84'),road:mat('#667c76'),sidewalk:mat('#e6d7b4'),white:mat('#fff5df'),cream:mat('#ead4aa'),dark:mat('#31473f'),wood:mat('#a76d49'),leaf:mat('#5f9a63'),leaf2:mat('#82b66c'),red:mat('#ef7759'),blue:mat('#60a9bc'),yellow:mat('#efc85e'),pink:mat('#ef9a9c'),window:mat('#a6d9d5'),metal:mat('#677b74',.5)};
function box(parent,x,y,z,w,h,d,material,opts={}){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=opts.cast!==false;o.receiveShadow=true;parent.add(o);return o}
function sphere(parent,x,y,z,r,material,sx=1,sy=1,sz=1){const o=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;parent.add(o);return o}
function cyl(parent,x,y,z,rt,rb,h,material,segments=12){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function group(parent=scene){const g=new THREE.Group();parent.add(g);return g}
const ground=box(scene,0,-.35,0,100,.65,100,M.grass,{cast:false});
// Roads, painted markings, walkable pavements
box(scene,0,.005,0,9,.04,100,M.road,{cast:false}); box(scene,0,.008,0,100,.045,9,M.road,{cast:false});
for(let z=-46;z<48;z+=7) box(scene,0,.034,z, .13,.015,3.2,mat('#e9d8a4'),{cast:false});
for(let x=-46;x<48;x+=7) box(scene,x,.036,0,3.2,.015,.13,mat('#e9d8a4'),{cast:false});
// sidewalks line the main roads
for(const x of [-6.4,6.4])box(scene,x,.09,0,3.6,.18,100,M.sidewalk,{cast:false});
for(const z of [-6.4,6.4])box(scene,0,.09,z,100,.18,3.6,M.sidewalk,{cast:false});
// colorful little-town architecture
const buildings=[];
function house(x,z,color,kind='home',rot=0){
 const g=group();g.position.set(x,0,z);g.rotation.y=rot;
 const width=kind==='shop'?9:8, depth=kind==='shop'?7:8, height=kind==='shop'?5.2:5.7;
 box(g,0,height/2,0,width,height,depth,mat(color));
 // gabled roof
 const roof=new THREE.Mesh(new THREE.ConeGeometry(width*.77,2.7,4),mat(kind==='shop'?'#d77654':'#b96c57'));
 roof.position.set(0,height+1.15,0);roof.rotation.y=Math.PI/4;roof.scale.z=depth/width;roof.castShadow=true;g.add(roof);
 const front=depth/2+.035;
 box(g,0,1.35,front,.95,2.7,.15,mat('#765748'));
 for(const wx of [-width*.29,width*.29]){
  box(g,wx,3.15,front,.19,1.55,.14,M.white);box(g,wx,3.15,front+.09,1.55,1.35,M.window);
  box(g,wx,3.15,front+.18,.08,1.35,M.white);box(g,wx,3.15,front+.18,1.55,.08,M.white);
  box(g,wx,2.31,front+.12,1.8,.12,1.1,mat('#fff4df'));
 }
 if(kind==='shop'){
  box(g,0,4.52,front+.08,3.6,.72,.18,mat('#f8df88'));
  const sign=box(g,0,4.52,front+.19,3.25,.48,.06,mat('#f8df88'));
  // awning
  for(let i=-2;i<=2;i++)box(g,i*.74,3.95,front+.55,.73,.22,.85,i%2?mat('#f2f0d7'):mat('#e87358'));
  buildings.push({x,z,r:7,label:'RUE DES BOUTIQUES'});
 }else buildings.push({x,z,r:7,label:'QUARTIER DES JARDINS'});
 // garden hedge edging and a neat doorstep
 box(g,0,.25,depth/2+1.1,2.4,.45,.5,mat('#d9c49b'));
 scene.add(g);return g;
}
house(-16,-16,'#f3c877');house(15,-17,'#90c8be','home',.08);house(-17,16,'#ed9a83','shop',Math.PI);house(17,16,'#9badd3','shop',Math.PI);house(-35,-12,'#c6d28a');house(34,-14,'#f4bca1');house(-35,14,'#9cc9d7');house(34,15,'#edce7b');

// Puffy lollipop trees and tidy neighborhood decorations
const treePositions=[[-28,-27],[-8,-24],[27,-26],[39,-27],[-28,27],[-8,25],[27,27],[39,25],[-39,-27],[-39,27],[9,-28],[9,28]];
for(let i=0;i<treePositions.length;i++){
 const [x,z]=treePositions[i],g=group();g.position.set(x,0,z);
 cyl(g,0,1.6,0,.38,.55,3.2,M.wood);
 const crown= i%3===0?M.leaf2:M.leaf;
 sphere(g,0,4,0,2.15,crown,1.03,1.05,1);sphere(g,-1.15,3.6,.15,1.35,crown);sphere(g,1.1,3.7,-.15,1.4,crown);
 scene.add(g);
}
// cloud islands, soft stylized sky details
for(let i=0;i<11;i++){const c=group();c.position.set((i*23%100)-50,16+(i%3)*3,(i*31%100)-50);sphere(c,0,0,0,2.3,mat('#ffffff',1),2.3,.55,1);sphere(c,1.8,.15,.1,1.4,mat('#ffffff',1),1.8,.6,1);scene.add(c)}

// Props use simple custom physics: tip, bounce, tumble and tongue-drag.
const props=[];
function prop(kind,x,z,color,scale=1){
 const g=group();g.position.set(x,.12,z);g.scale.setScalar(scale);let radius=.6,height=.75,mesh;
 if(kind==='crate'){mesh=box(g,0,.5,0,.9,1,.9,mat(color));box(g,0,.5,.47,.58,.08,.04,mat('#d2a66c'));radius=.72;height=1}
 else if(kind==='bin'){cyl(g,0,.56,0,.48,.44,1.12,mat(color));cyl(g,0,1.16,0,.5,.5,.13,mat('#4b655b'));radius=.55;height=1.3}
 else if(kind==='ball'){sphere(g,0,.55,0,.57,mat(color));radius=.57;height=1.15}
 else if(kind==='cone'){mesh=new THREE.Mesh(new THREE.ConeGeometry(.48,1.15,12),mat(color));mesh.position.y=.6;mesh.castShadow=true;g.add(mesh);cyl(g,0,.06,0,.51,.51,.12,M.white);radius=.55;height=1.2}
 else if(kind==='flower'){cyl(g,0,.42,0,.12,.17,.8,mat('#4d8b54'));sphere(g,0,.9,0,.33,mat(color));radius=.4;height=1.1}
 else if(kind==='chair'){box(g,0,.6,0,.9,.13,.8,mat(color));box(g,0,1.2,-.34,.9,1,.14,mat(color));for(const xx of [-.35,.35])for(const zz of [-.28,.28])box(g,xx,.25,zz,.12,.6,.12,mat(color));radius=.8;height=1.7}
 else if(kind==='mailbox'){cyl(g,0,.75,0,.38,.42,.76,mat(color));box(g,0,1.2,0,.92,.16,.66,mat('#f6d875'));radius=.65;height=1.4}
 else if(kind==='pumpkin'){sphere(g,0,.45,0,.58,mat(color),1,.8,1);cyl(g,0,1,0,.1,.09,.2,M.leaf);radius=.58;height=1}
 else{box(g,0,.45,0,.8,.9,.8,mat(color));radius=.65;height=.9}
 scene.add(g);
 const p={mesh:g,kind,x,z,vx:0,vz:0,vy:0,radius,height,active:true,originalY:.12,spin:0};props.push(p);return p;
}
prop('crate',-11,-2,'#d99d57');prop('bin',-7,-11,'#81a99b');prop('ball',-3,-8,'#ed775c');prop('chair',-21,0,'#83adc2');prop('flower',-8,11,'#ee82a0');prop('cone',3,10,'#ee7957');prop('mailbox',12,7,'#609d91');prop('crate',23,6,'#daa764');prop('pumpkin',-22,9,'#e18a4d');prop('bin',22,-8,'#5e8295');prop('chair',5,-18,'#d88b73');prop('ball',29,2,'#e8c657');prop('flower',-28,2,'#ec77a0');prop('crate',10,22,'#bb895a');prop('pumpkin',-4,20,'#ef8b50');prop('mailbox',-31,0,'#75a8bd');prop('bin',31,7,'#4e8581');prop('chair',-5,-28,'#b27cb1');prop('ball',15,-3,'#e97778');prop('crate',-24,-7,'#cf9b61');

// A handful of distracted neighbors; their arms and feet wobble when chaos finds them.
const people=[];
const skinMats=['#efc5a4','#d99773','#c98662','#f0d2b5'].map(c=>mat(c));
function person(x,z,shirt){
 const g=group();g.position.set(x,0,z);const skin=skinMats[Math.floor(Math.random()*skinMats.length)],clothes=mat(shirt);
 sphere(g,0,1.48,0,.32,skin,.8,1, .8);sphere(g,0,2.1,0,.42,clothes,.78,1.25,.78);
 sphere(g,0,2.58,0,.28,skin,.9,1,.9);sphere(g,-.06,2.78,0,.29,mat(['#523f35','#c5814e','#403b39'][Math.floor(Math.random()*3)]),1,.55,1);
 for(const x2 of [-.11,.11]){sphere(g,x2,2.6,-.245,.04,M.dark);}
 const arms=[];for(const x2 of [-.39,.39]){const a=box(g,x2,2.1,0,.15,.68,.15,clothes);a.rotation.z=x2<0?-.2:.2;arms.push(a)}
 for(const x2 of [-.14,.14]){const leg=box(g,x2,.75,0,.18,.72,.2,mat('#647d8b'));leg.position.y=.6}
 scene.add(g);people.push({mesh:g,x,z,vx:0,vz:0,walk:Math.random()*6,arms,down:0,shout:0});return g;
}
person(-10,1,'#e2a04f');person(12,-2,'#759dce');person(20,11,'#ca7680');person(-19,-8,'#7ab69b');person(1,-15,'#af87b9');person(-28,6,'#d7ad60');person(25,-12,'#e3a06a');
// A tiny toy-sized traffic loop; bumping it sends it skidding away.
const cars=[];
function car(z,color,speed){const g=group();g.position.set(-5,.08,z);box(g,0,.46,0,2.15,.72,3.8,mat(color));box(g,0,1.02,-.12,1.65,.68,1.9,mat('#b4d8d4'));box(g,0,1.02,.58,1.68,.64,1.1,mat('#a4d5d0'));for(const x of [-1.12,1.12])for(const zz of [-1.15,1.15]){const w=cyl(g,x,.32,zz,.28,.28,.18,M.dark,12);w.rotation.z=Math.PI/2}for(const x of [-.7,.7])box(g,x,.56,-1.92,.34,.25,.08,mat('#fff0bc'));scene.add(g);cars.push({mesh:g,x:-5,z,vx:speed,hit:0,speed})}
car(-3,'#ed795c',3.3);car(3,'#79b8a7',-2.5);
// Benches, lamp posts and a little fountain give the square somewhere to cause trouble.
for(const [x,z] of [[-11,4],[11,-4],[4,12],[-4,-12]]){
 const g=group();g.position.set(x,0,z);box(g,0,.62,0,2.1,.18,.62,M.wood);box(g,0,1.08,-.24,2.1,1,.16,M.wood);for(const dx of [-.8,.8])box(g,dx,.3,0,.12,.55,.12,M.dark);scene.add(g);
}
const fountain=group();fountain.position.set(13,0,-12);cyl(fountain,0,.27,0,2.3,2.4,.48,mat('#d7c6a5'));cyl(fountain,0,.52,0,1.75,1.8,.15,M.window);cyl(fountain,0,1,0,.62,.75,.9,mat('#c5b493'));sphere(fountain,0,1.65,0,.37,M.window,1,1.15,1);scene.add(fountain);
for(const [x,z] of [[-24,-4],[24,4],[-3,26],[4,-25]]){
 const l=group();l.position.set(x,0,z);cyl(l,0,2.3,0,.09,.13,4.6,M.dark);sphere(l,0,4.65,0,.35,mat('#f9e3a0'),1,1,1);scene.add(l);
}
// The fabled golden sheep is a tiny off-route secret beside the old orchard.
const secret=group();secret.position.set(37,.12,0);cyl(secret,0,.18,0,.8,1,.32,mat('#776d63'));sphere(secret,0,.82,0,.53,mat('#f7ce61'),1.1,.9,.9);sphere(secret,0,1.34,-.03,.31,mat('#f7ce61'),.85,1,.8);for(const x of [-.2,.2])cyl(secret,x,1.75,-.02,.08,.13,.45,mat('#f7ce61'));scene.add(secret);

// Goat, assembled from soft shapes with an intentionally expressive face.
const goat=group();
const fur=mat('#f3eee1'),furShade=mat('#ddd4c3'),horn=mat('#dfbd7d'),innerEar=mat('#e99b88'),eyeWhite=mat('#fffefa'),pupil=mat('#26352c'),hoof=mat('#635b50');
const body=sphere(goat,0,.96,0,.68,fur,1.15,.82,1.5);
sphere(goat,0,1.05,-.65,.52,fur,.95,1.08,.82);
const head=group(goat);head.position.set(0,1.57,-1.03);
sphere(head,0,0,-.12,.47,fur,.8,1.05,.78);
sphere(head,0,-.23,-.48,.29,furShade,.87,.62,.9);
sphere(head,0,-.2,-.68,.2,mat('#edb4a3'),.9,.55,.5);
for(const side of [-1,1]){
 sphere(head,side*.3,.1,-.38,.115,eyeWhite,.76,1,1);
 sphere(head,side*.335,.095,-.475,.055,pupil,.9,1,1);
 // curved tapered horns
 const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(side*.27,.34,.02),new THREE.Vector3(side*.52,.84,.12),new THREE.Vector3(side*.35,1.04,-.04));
 const hm=new THREE.Mesh(new THREE.TubeGeometry(curve,10,.095,7,false),horn);hm.castShadow=true;head.add(hm);
 const ear=sphere(head,side*.57,.23,.06,.32,fur,1.5,.4,.65);ear.rotation.z=side*-.3;
 const pink=sphere(head,side*.6,.24,-.015,.22,innerEar,1.3,.32,.5);pink.rotation.z=side*-.3;
}
const beard=sphere(head,0,-.58,-.34,.23,fur,.65,1.2,.65);
const legs=[];
for(const x of [-.4,.4])for(const z of [-.69,.55]){const l=group(goat);l.position.set(x,.62,z);box(l,0,-.24,0,.19,.68,.2,fur);box(l,0,-.58,-.015,.23,.2,.3,hoof);legs.push(l)}
const tail=group(goat);tail.position.set(0,1.12,.91);const tailMesh=box(tail,0,.2,.12,.17,.48,.16,fur);tail.rotation.x=-.5;
scene.add(goat);goat.position.set(-3,0,7);goat.rotation.y=0;
const tongueMat=new THREE.MeshStandardMaterial({color:'#ed7c88',roughness:.5});
const tongue=new THREE.Mesh(new THREE.CylinderGeometry(.085,.12,1,8),tongueMat);tongue.visible=false;tongue.castShadow=true;scene.add(tongue);

// Input and state
const keys=new Set(), touchMove=new Set();let playing=false,paused=false,score=0,combo=0,lastHit=0,held=null,camYaw=0,camPitch=.22,lickTimer=0,goatVelY=0,wasAir=false,toastTimer=0,shake=0;
const missionDeck=[
 {title:'Le grand ménage',desc:'Renverse 3 objets du quotidien',count:3,reward:250},
 {title:'Petite balade',desc:'Fais un tour près des jardins',count:4,reward:180},
 {title:'Tête chercheuse',desc:'Fais valser 2 objets avec tes cornes',count:2,reward:300},
 {title:'Sauve qui peut !',desc:'Fais paniquer les habitants',count:2,reward:220}
];let mission=missionDeck[0],missionProgress=0,targetsHit=0,peopleScared=0,walkProgress=0,secretFound=false;
const scoreEl=document.querySelector('#score'),toast=document.querySelector('#toast');
function notify(title,text,icon='💥') {document.querySelector('.toast-icon').textContent=icon;document.querySelector('#toast-title').textContent=title;document.querySelector('#toast-text').textContent=text;toast.classList.add('show');toastTimer=2.2}
function addScore(n,reason){score+=n;scoreEl.textContent=String(score).padStart(6,'0');notify(reason,`+${n} points`,n>100?'🌟':'💥');if(performance.now()-lastHit<1800)combo++;else combo=1;lastHit=performance.now();if(combo>1){document.querySelector('#combo-count').textContent=`x${combo}`;document.querySelector('#combo').classList.add('active')} }
function updateMission(amount=1){missionProgress=Math.min(mission.count,missionProgress+amount);document.querySelector('#mission-count').textContent=`${missionProgress} / ${mission.count}`;document.querySelector('#mission-progress').style.width=`${missionProgress/mission.count*100}%`;if(missionProgress>=mission.count){addScore(mission.reward,`DÉFI TERMINÉ : ${mission.title.toUpperCase()} !`);setTimeout(()=>{mission=missionDeck[(missionDeck.indexOf(mission)+1)%missionDeck.length];missionProgress=0;document.querySelector('#mission-title').textContent=mission.title;document.querySelector('#mission-desc').textContent=mission.desc;document.querySelector('#mission-count').textContent=`0 / ${mission.count}`;document.querySelector('#mission-progress').style.width='0%';document.querySelector('#mission-reward').textContent=`+${mission.reward}`},1500)}}
let audioOn=true,audioCtx=null;
function bleat(freq=190,duration=.13){if(!audioOn)return;try{audioCtx ||= new AudioContext();const o=audioCtx.createOscillator(),gain=audioCtx.createGain();o.type='triangle';o.frequency.setValueAtTime(freq,audioCtx.currentTime);o.frequency.exponentialRampToValueAtTime(freq*.55,audioCtx.currentTime+duration);gain.gain.setValueAtTime(.055,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(gain);gain.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration)}catch{}}
function forward(){return new THREE.Vector3(Math.sin(goat.rotation.y),0,-Math.cos(goat.rotation.y))}
function nearestTarget(maxDist=3.1){const f=forward(),origin=goat.position.clone();origin.y+=1;let best=null,bestD=maxDist;for(const p of props){if(!p.active||p===held)continue;const q=p.mesh.position.clone();q.y+=.6;const d=origin.distanceTo(q),dot=f.dot(new THREE.Vector3(q.x-origin.x,0,q.z-origin.z).normalize());if(d<bestD&&dot>.12){best=p;bestD=d}}
 for(const c of cars){const q=c.mesh.position.clone();q.y+=.6;const d=origin.distanceTo(q);if(d<bestD&&f.dot(new THREE.Vector3(q.x-origin.x,0,q.z-origin.z).normalize())>.2){best={vehicle:c};bestD=d}}
 for(const p of people){if(p.down>0)continue;const q=p.mesh.position.clone();q.y+=1;const d=origin.distanceTo(q);if(d<bestD&&f.dot(new THREE.Vector3(q.x-origin.x,0,q.z-origin.z).normalize())>.1){best={person:p};bestD=d}}
 return best}
function interact(action){if(!playing||paused)return;const target=nearestTarget(action==='grab'?3.8:3.2);const f=forward();
 if(action==='bonk'){
  goat.userData.bonk=.34;shake=.22;bleat(125,.18);
  if(target?.person){const p=target.person;p.vx+=f.x*7;p.vz+=f.z*7;p.down=2.4;p.mesh.rotation.x=.8;peopleScared++;updateMission(mission===missionDeck[3]?1:0);addScore(95,'HABITANT EN MODE TORTUE !');}
  else if(target?.vehicle){const c=target.vehicle;c.vx+=f.x*8;c.mesh.rotation.y+=f.x*.4;c.hit=1.5;addScore(65,'PARE-CHOCS CHATOUILLÉ !')}
  else if(target){const p=target;p.vx+=f.x*(4.4+Math.random()*2.2);p.vz+=f.z*(4.4+Math.random()*2.2);p.vy=2.4+Math.random()*2;p.spin=(Math.random()-.5)*8;p.mesh.rotation.x+=(Math.random()-.5)*1.3;p.mesh.rotation.z+=(Math.random()-.5)*1.3;targetsHit++;if(mission===missionDeck[0]||mission===missionDeck[2])updateMission(1);addScore(55+Math.floor(Math.random()*60),'COUP DE BOUC !')}
  else {addScore(10,'COUP DANS LE VIDE !');}
  return;
 }
 if(action==='lick'){
  lickTimer=.65;bleat(390,.09);
  if(target?.person){target.person.shout=1.1;addScore(25,'LÉCHOUILLE NON SOLLICITÉE !')}
  else if(target?.vehicle){addScore(10,'LÉCHOUILLE SUR CARROSSERIE !')}
  else if(target){target.vx+=f.x*1.1;target.vz+=f.z*1.1;target.vy=.6;addScore(15,'LÉCHOUILLE !')}
  else notify('BÊÊÊ !','Une langue bien entraînée.','👅');return;
 }
 if(action==='grab'){
  if(held){held.vx=goatVelY*0;held.vx=f.x*4;held.vz=f.z*4;held.vy=1.5;held=null;addScore(20,'LANCER DE LANGUE !');}
  else if(target&&!target.person&&!target.vehicle){held=target;notify('COLLÉ À LA LANGUE','Appuie sur E pour lancer !','👅');bleat(280,.1)}
  else if(target?.person){target.person.shout=1;notify('BEURK !','Le voisinage n’apprécie pas.','😵')}
  else notify('LANGUE AU VENT','Approche-toi d’un objet !','👅');return;
 }
}
function setPaused(value){paused=value;document.querySelector('#pause-overlay').classList.toggle('show',paused);if(paused&&document.pointerLockElement)document.exitPointerLock()}
document.querySelector('#play-button').addEventListener('click',()=>{playing=true;document.querySelector('#intro').classList.add('gone');document.querySelector('#controls-hint').classList.add('show');canvas.focus();bleat(240,.18)});
document.querySelector('#resume-button').addEventListener('click',()=>setPaused(false));
document.querySelector('#sound-toggle').addEventListener('click',e=>{audioOn=!audioOn;e.currentTarget.innerHTML=`♫ <span>SON ${audioOn?'ON':'OFF'}</span>`;if(audioOn)bleat(240,.1)});
canvas.addEventListener('click',()=>{if(!playing)return;if(!paused){interact('bonk');if(innerWidth>720&&canvas.requestPointerLock&&!document.pointerLockElement)canvas.requestPointerLock()}});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&playing&&innerWidth>720)setPaused(true)});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas){camYaw-=e.movementX*.0022;camPitch=THREE.MathUtils.clamp(camPitch+e.movementY*.0018,-.12,.72)}});
document.addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.repeat)return;keys.add(e.code);if(e.code==='KeyQ')interact('lick');if(e.code==='KeyE')interact('grab');if(e.code==='Escape'&&playing)setPaused(!paused);if(e.code==='Space'&&playing&&!paused&&goat.position.y<.05){goatVelY=7.6;bleat(300,.11)}});
document.addEventListener('keyup',e=>keys.delete(e.code));
for(const btn of document.querySelectorAll('[data-move]')){btn.addEventListener('pointerdown',e=>{e.preventDefault();touchMove.add(btn.dataset.move);btn.setPointerCapture(e.pointerId)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(ev,()=>touchMove.delete(btn.dataset.move))}
document.querySelector('#touch-jump').addEventListener('pointerdown',e=>{e.preventDefault();if(goat.position.y<.05)goatVelY=7.6});document.querySelector('#touch-lick').addEventListener('pointerdown',e=>{e.preventDefault();interact('lick')});document.querySelector('#touch-bonk').addEventListener('pointerdown',e=>{e.preventDefault();interact('bonk')});

let prev=performance.now(),walkMeters=0,ambienceClock=0;
function movePlayer(dt){
 let forwardInput=(keys.has('KeyW')||keys.has('ArrowUp')||touchMove.has('forward')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')||touchMove.has('back')?1:0);
 let sideInput=(keys.has('KeyD')||keys.has('ArrowRight')||touchMove.has('right')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')||touchMove.has('left')?1:0);
 let direction=new THREE.Vector3(Math.sin(camYaw)*forwardInput+Math.cos(camYaw)*sideInput,0,-Math.cos(camYaw)*forwardInput+Math.sin(camYaw)*sideInput);
 if(direction.lengthSq()>0){direction.normalize();const speed=(keys.has('ShiftLeft')||keys.has('ShiftRight')?8.2:4.7);const old=goat.position.clone();goat.position.addScaledVector(direction,speed*dt);
  goat.position.x=THREE.MathUtils.clamp(goat.position.x,-46,46);goat.position.z=THREE.MathUtils.clamp(goat.position.z,-46,46);
  // Stay outside house walls while preserving the player's ability to skim around corners.
  for(const b of buildings){if(Math.abs(goat.position.x-b.x)<5.4&&Math.abs(goat.position.z-b.z)<5.4){if(Math.abs(goat.position.x-old.x)>0)goat.position.x=old.x;if(Math.abs(goat.position.z-old.z)>0)goat.position.z=old.z}}
  const moved=old.distanceTo(goat.position);walkMeters+=moved;if(walkMeters>5){walkMeters=0;if(mission===missionDeck[1])updateMission(1)}
  const targetYaw=Math.atan2(direction.x,-direction.z);goat.rotation.y=targetYaw;goat.userData.walk=(goat.userData.walk||0)+dt*speed*1.75;
 }else goat.userData.walk=(goat.userData.walk||0)*.92;
 if(goat.position.y>0||goatVelY>0){goat.position.y+=goatVelY*dt;goatVelY-=18*dt;if(goat.position.y<=0){goat.position.y=0;goatVelY=0;if(wasAir){goat.userData.land=.2;wasAir=false}}else wasAir=true}
 const t=goat.userData.walk||0;legs.forEach((l,i)=>{l.rotation.x=Math.sin(t+(i%2)*Math.PI+(i>1?Math.PI:0))*(direction.lengthSq()?0.45:0.035)});
 body.position.y=.96+(direction.lengthSq()?Math.abs(Math.sin(t*2))*.055:Math.sin(performance.now()*.002)*.018);
 head.rotation.x=(goat.userData.bonk||0)>0?-.75*Math.sin((goat.userData.bonk/.34)*Math.PI):Math.sin(performance.now()*.0015)*.035;
 if(goat.userData.bonk>0)goat.userData.bonk=Math.max(0,goat.userData.bonk-dt);
 tail.rotation.z=Math.sin(performance.now()*.009)*.22;
}
function updateProps(dt){
 for(const p of props){if(!p.active)continue;
  if(p===held){const back=forward().multiplyScalar(-1);const wanted=goat.position.clone().addScaledVector(back,1.35);wanted.y=.8+goat.position.y; p.mesh.position.lerp(wanted,Math.min(1,dt*9));p.mesh.rotation.x*=.88;p.mesh.rotation.z*=.88;continue}
  const moving=Math.abs(p.vx)+Math.abs(p.vz)+Math.abs(p.vy)>.045||p.mesh.position.y>p.originalY+.02;
  if(moving){p.vy-=17*dt;p.mesh.position.y+=p.vy*dt;p.mesh.position.x+=p.vx*dt;p.mesh.position.z+=p.vz*dt;p.mesh.rotation.x+=p.vz*dt*1.8;p.mesh.rotation.z-=p.vx*dt*1.8;
   if(p.mesh.position.y<p.originalY){p.mesh.position.y=p.originalY;p.vy=Math.abs(p.vy)*.38;if(p.vy<.45)p.vy=0;p.vx*=.83;p.vz*=.83;p.mesh.rotation.x*=.83;p.mesh.rotation.z*=.83}
   for(const other of props){if(other===p||other===held)continue;const dx=p.mesh.position.x-other.mesh.position.x,dz=p.mesh.position.z-other.mesh.position.z,d=Math.hypot(dx,dz);if(d<p.radius+other.radius&&d>.01){const impulse=.25+(Math.abs(p.vx)+Math.abs(p.vz))*.12;p.vx+=dx/d*impulse;p.vz+=dz/d*impulse;other.vx-=dx/d*impulse;other.vz-=dz/d*impulse;if(impulse>1.1){addScore(12,'RÉACTION EN CHAÎNE !');p.vy=Math.max(p.vy,1.1)}}}
  }
  const d=Math.hypot(goat.position.x-p.mesh.position.x,goat.position.z-p.mesh.position.z);if(d<p.radius+.48&&goat.position.y<.5){const dx=p.mesh.position.x-goat.position.x,dz=p.mesh.position.z-goat.position.z,den=Math.max(d,.01);p.vx+=dx/den*1.2*dt;p.vz+=dz/den*1.2*dt;goat.position.x-=dx/den*.5*dt;goat.position.z-=dz/den*.5*dt}
 }
}
function updatePeople(dt){
 for(const p of people){const g=p.mesh;p.walk+=dt*2.4;
  if(p.down>0){p.down-=dt;if(p.down<=0){p.down=0;g.rotation.x=0;notify('OUF, ÇA VA !','Le voisin se remet debout.','😵‍💫')}else {g.rotation.x=THREE.MathUtils.lerp(g.rotation.x,1.15,dt*2);g.position.x+=p.vx*dt;g.position.z+=p.vz*dt;p.vx*=.94;p.vz*=.94;continue}}
  if(p.shout>0){p.shout-=dt;g.rotation.z=Math.sin(p.shout*23)*.14;}
  else {g.rotation.z=Math.sin(p.walk*1.7)*.035;}
  if(!p.target||Math.hypot(p.target.x-g.position.x,p.target.z-g.position.z)<1.2||Math.random()<.006){p.target={x:THREE.MathUtils.clamp(g.position.x+(Math.random()-.5)*13,-40,40),z:THREE.MathUtils.clamp(g.position.z+(Math.random()-.5)*13,-40,40)}}
  const dx=p.target.x-g.position.x,dz=p.target.z-g.position.z,dist=Math.hypot(dx,dz);if(dist>.1){const speed=p.shout>0?3.2:.68;g.position.x+=dx/dist*speed*dt;g.position.z+=dz/dist*speed*dt;g.rotation.y=Math.atan2(dx,dz);p.arms[0].rotation.x=Math.sin(p.walk)*.3;p.arms[1].rotation.x=-Math.sin(p.walk)*.3}
  for(const q of people){if(q===p)continue;const sep=Math.hypot(g.position.x-q.mesh.position.x,g.position.z-q.mesh.position.z);if(sep<.65){g.position.x+=(g.position.x-q.mesh.position.x)*dt;g.position.z+=(g.position.z-q.mesh.position.z)*dt}}
 }
}
function updateCars(dt){for(const c of cars){const m=c.mesh;if(c.hit>0)c.hit-=dt;
  m.position.x+=c.vx*dt;if(m.position.x>50)m.position.x=-50;if(m.position.x< -50)m.position.x=50;
  if(c.hit<=0)c.vx+=(c.speed-c.vx)*dt*.6;
  const dx=goat.position.x-m.position.x,dz=goat.position.z-m.position.z,d=Math.hypot(dx,dz);if(d<1.6){const n=Math.max(.01,d);c.vx-=dx/n*dt*5;goat.position.x+=dx/n*.8*dt;goat.position.z+=dz/n*.8*dt;if(c.hit<=0){c.hit=1;addScore(30,'BÊÊÊ, ATTENTION !')}}
  for(const p of props){const pd=Math.hypot(p.mesh.position.x-m.position.x,p.mesh.position.z-m.position.z);if(pd<1.8){p.vx+=(p.mesh.position.x-m.position.x)*.9*dt;p.vz+=(p.mesh.position.z-m.position.z)*.9*dt}}
 }}
function updateTongue(dt){if(lickTimer>0)lickTimer=Math.max(0,lickTimer-dt);const show=lickTimer>0||!!held;tongue.visible=show;if(!show)return;
 let start=goat.position.clone().add(new THREE.Vector3(0,1.48,0)).add(forward().multiplyScalar(.45));let end;
 if(held)end=held.mesh.position.clone().add(new THREE.Vector3(0,.35,0));else end=start.clone().addScaledVector(forward(),2.6*(1-lickTimer/.65));
 const delta=end.clone().sub(start);tongue.position.copy(start).addScaledVector(delta,.5);tongue.scale.set(1,Math.max(.05,delta.length()),1);tongue.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
}
function updateSecret(){if(secretFound)return;const d=goat.position.distanceTo(secret.position);secret.rotation.y+=.007;secret.position.y=.12+Math.sin(performance.now()*.003)*.08;if(d<2.5){secretFound=true;addScore(500,'LE MOUTON D’OR !');notify('SECRET DÉCOUVERT','La légende était donc vraie…','👑');secret.scale.setScalar(1.35);}}
function updateCamera(dt){const target=goat.position.clone().add(new THREE.Vector3(0,1.35,0));const distance=innerWidth<720?10.3:8.6;const cp=Math.cos(camPitch),sp=Math.sin(camPitch);const desired=target.clone().add(new THREE.Vector3(Math.sin(camYaw)*cp*distance,sp*distance+1.25,Math.cos(camYaw)*cp*distance));camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(target);
 const hit=nearestTarget(3.2);document.querySelector('#crosshair').classList.toggle('show',playing&&!paused&&!!hit&&innerWidth>720);
 const x=goat.position.x,z=goat.position.z;let name='PLACE DU BOUC';if(Math.abs(x)>25||Math.abs(z)>25)name='LES JARDINS';else if(z<-8)name='RUE DES TILLEULS';else if(z>8)name='RUE DES BOUTIQUES';document.querySelector('#location-name').textContent=name;
}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.04,(now-prev)/1000||.016);prev=now;if(playing&&!paused){movePlayer(dt);updateProps(dt);updatePeople(dt);updateCars(dt);updateTongue(dt);updateSecret();updateCamera(dt);if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)toast.classList.remove('show')}if(performance.now()-lastHit>2400)document.querySelector('#combo').classList.remove('active');ambienceClock+=dt;if(ambienceClock>14){ambienceClock=0;document.querySelector('#weather').textContent=Math.random()>.5?'☀ 21° · VENT DE BÊÊ':'☁ 21° · RISQUE DE BÊÊ'}}else{updateCamera(dt)}
 renderer.render(scene,camera)}
requestAnimationFrame(frame);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight)});
