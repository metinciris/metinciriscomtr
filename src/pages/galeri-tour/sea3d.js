import * as THREE from 'three';

// The scenery is decorative. All case questions, navigation and saved progress
// remain in game.js, so a graphics failure never prevents the same tour.
const PI = Math.PI;
const palette = {
  wood: 0x864923, dark: 0x492b1c, planks: 0xd18a47, trim: 0xf3bd57,
  leaf: 0x26866a, sand: 0xf0ce86, grass: 0x70b56e, rock: 0x738f82,
};
const mat = (color, extra = {}) => new THREE.MeshLambertMaterial({ color, ...extra });
const addMesh = (parent, geometry, material, x=0, y=0, z=0) => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x,y,z); parent.add(mesh); return mesh;
};
const box = (p,m,w,h,d,x,y,z) => addMesh(p,new THREE.BoxGeometry(w,h,d),m,x,y,z);
const cylinder = (p,m,r1,r2,h,x,y,z,n=10) => addMesh(p,new THREE.CylinderGeometry(r1,r2,h,n),m,x,y,z);
const ellipse = (p,m,r,x,y,z,sx=1,sy=1,sz=1) => {
  const o=addMesh(p,new THREE.SphereGeometry(r,10,6),m,x,y,z);
  o.scale.set(sx,sy,sz);return o;
};
function beam(p,m,a,b,r=.045,n=7) {
  const from=new THREE.Vector3(...a), to=new THREE.Vector3(...b);
  const o=addMesh(p,new THREE.CylinderGeometry(r,r,from.distanceTo(to),n),m);
  o.position.copy(from).add(to).multiplyScalar(.5);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),to.sub(from).normalize());return o;
}
function line(p,color,points,opacity=1) {
  const mesh=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(v=>new THREE.Vector3(...v))),
    new THREE.LineBasicMaterial({color,transparent: opacity<1,opacity}));
  p.add(mesh);return mesh;
}
function texture(draw,w=256,h=256) {
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d');draw(ctx,w,h);
  const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function createShip() {
  const ship=new THREE.Group();
  const wood=mat(palette.wood), dark=mat(palette.dark), gold=mat(palette.trim);
  const burgundy=mat(0xa23735), cream=mat(0xf7d79a), glass=mat(0x24535c);
  // Tapered hull, built from five rings: flatter keel, curved sides, deck.
  const hullOutline=[[-2.35,-.72],[-2.03,-1.0],[-.65,-1.12],[.85,-1.06],[1.85,-.72],[2.65,0],
    [1.85,.72],[.85,1.06],[-.65,1.12],[-2.03,1.0],[-2.35,.72]];
  const ringGeometry=(rings,cap=false) => {
    const v=[],ix=[],n=hullOutline.length;
    rings.forEach(([y,sx,sz])=>hullOutline.forEach(([x,z])=>v.push(x*sx,y,z*sz)));
    for(let j=0;j<rings.length-1;j++) for(let i=0;i<n;i++){
      const a=j*n+i,b=j*n+(i+1)%n,c=(j+1)*n+(i+1)%n,d=(j+1)*n+i;ix.push(a,b,d,b,c,d);
    }
    if(cap){const k=v.length/3;v.push(0,rings.at(-1)[0],0);for(let i=0;i<n;i++)ix.push(k,(rings.length-1)*n+(i+1)%n,(rings.length-1)*n+i);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g;
  };
  addMesh(ship,ringGeometry([[-.42,.68,.48],[-.12,.85,.8],[.25,.98,.98],[.67,1,1]],true),mat(palette.wood,{side:THREE.DoubleSide}));
  addMesh(ship,ringGeometry([[.48,.995,1.01],[.56,1.006,1.022]]),mat(0xc3823d,{side:THREE.DoubleSide}));
  addMesh(ship,ringGeometry([[.66,1.015,1.035],[.72,1.017,1.04]],true),mat(0xbd7b3e,{side:THREE.DoubleSide}));
  // Bow, gunwale, deck planks, portholes, rails.
  hullOutline.forEach(([x,z],i)=>{
    const [xx,zz]=hullOutline[(i+1)%hullOutline.length];
    beam(ship,dark,[x,.74,z],[xx,.74,zz],.06);
    beam(ship,gold,[x,.81,z],[xx,.81,zz],.032);
    if(Math.abs(z)>.5) cylinder(ship,dark,.029,.035,.26,x,.87,z);
  });
  for(let z=-.85;z<=.86;z+=.17){
    const maxX=2.05-1.12*Math.abs(z);
    line(ship,0x8c562d,[[-2.15,.738,z],[maxX,.738,z]],.8);
  }
  for(const side of [-1,1]) {
    for(let i=0;i<4;i++) {
      const x=-1.55+i*.69,z=side*(1.065-.045*Math.abs(x));
      const rim=cylinder(ship,gold,.137,.137,.075,x,.26,z,14);rim.rotation.x=PI/2;
      const glassP=cylinder(ship,glass,.088,.088,.08,x,.26,z+side*.035,12);glassP.rotation.x=PI/2;
    }
  }
  beam(ship,dark,[2.15,.64,0],[3.35,1.13,0],.065);
  // A raised captain's cabin, gold trim and little round window.
  box(ship,dark,1.18,.47,1.16,-1.67,.965,0);
  box(ship,wood,1.14,.38,1.12,-1.67,.99,0);
  box(ship,burgundy,1.34,.12,1.27,-1.67,1.25,0);
  box(ship,gold,1.34,.055,1.27,-1.67,1.31,0);
  box(ship,glass,.19,.23,.07,-1.6,1.04,sideWindow());
  box(ship,cream,.13,.17,.08,-1.6,1.04,sideWindow()+.01);
  function sideWindow(){return .57;}
  cylinder(ship,dark,.055,.08,.46,-2.1,1.5,0);
  const wheel=addMesh(ship,new THREE.TorusGeometry(.16,.027,6,14),gold,-2.1,1.72,0);wheel.rotation.y=PI/2;
  for(let i=0;i<6;i++){const a=i*PI/3;beam(ship,wood,[-2.1,1.72,0],[-2.1,1.72+.18*Math.cos(a),.18*Math.sin(a)],.018);}
  for(const z of [-.67,.67]) {
    cylinder(ship,dark,.13,.14,.26,-.48,.87,z,9);
    cylinder(ship,gold,.14,.14,.045,-.48,.81,z,9);
    cylinder(ship,gold,.14,.14,.045,-.48,.99,z,9);
    const lantern=ellipse(ship,mat(0xffe6a0),.105,1.55,.96,z*.8,1,1.3,1);
    cylinder(lantern,dark,.071,.1,.055,0,.16,0);
  }
  const cloth=texture((c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#e4bd79');g.addColorStop(.42,'#fff3cf');g.addColorStop(1,'#d4a766');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.strokeStyle='rgba(95,62,30,.19)';c.lineWidth=2;for(let x=42;x<w;x+=43){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}
    c.strokeStyle='#9f6b32';c.lineWidth=4;c.strokeRect(8,8,w-16,h-16);
    c.strokeStyle='#aa743e';c.lineWidth=3;c.beginPath();c.arc(w/2,h*.49,36,0,2*PI);c.stroke();
    c.fillStyle='#8f5533';c.beginPath();c.moveTo(w/2,h*.49-43);c.lineTo(w/2+11,h*.49);c.lineTo(w/2,h*.49+43);c.lineTo(w/2-11,h*.49);c.fill();c.fillStyle='#c58c43';c.fillRect(w/2-27,h*.49-2,54,4);
  });
  function sail(x,y,wide,tall,yaw=0){
    const g=new THREE.Group();g.position.set(x,y,0);g.rotation.y=yaw;ship.add(g);
    const geo=new THREE.PlaneGeometry(wide,tall,10,7),pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const px=pos.getX(i),py=pos.getY(i);
      pos.setX(i,px*(.86-.1*py/tall));
      pos.setZ(i,.34*Math.cos(px/wide*PI)*Math.cos(py/tall*PI*.9)+.025*Math.sin(py*5));
    }
    geo.computeVertexNormals();addMesh(g,geo,mat(0xffffff,{map:cloth,side:THREE.DoubleSide}));
    beam(g,dark,[-wide*.53,tall/2,0],[wide*.53,tall/2,0],.045);
    beam(g,wood,[-wide*.48,-tall/2,0],[wide*.48,-tall/2,0],.036);
    for(const s of [-1,1])line(g,0x795335,[[wide*.53*s,tall/2,0],[wide*.48*s,-tall/2,0],[0,-tall/2-.22,0]],.8);
  }
  cylinder(ship,dark,.06,.105,3.78,-.57,2.55,0,10);
  cylinder(ship,wood,.045,.07,2.89,1.05,2.13,0,9);
  sail(-.6,2.65,2.35,2.35,-.2);sail(1.13,2.17,1.52,1.77,-.22);
  // Black Jolly Roger with a stylized skull and crossed bones (decorative only).
  const flag=texture((c,w,h)=>{
    c.fillStyle='#263433';c.fillRect(0,0,w,h);
    c.strokeStyle='#f2ddb3';c.lineWidth=12;c.lineCap='round';
    c.beginPath();c.moveTo(51,110);c.lineTo(143,44);c.moveTo(51,44);c.lineTo(143,110);c.stroke();
    c.fillStyle='#f5e7c3';c.beginPath();c.ellipse(96,59,33,29,0,0,PI*2);c.fill();c.fillRect(79,72,34,19);
    c.fillStyle='#263433';c.beginPath();c.arc(85,57,7,0,PI*2);c.arc(107,57,7,0,PI*2);c.fill();c.fillRect(94,68,5,8);
  },192,144);
  const flagGeo=new THREE.PlaneGeometry(1.02,.65,5,3),fp=flagGeo.attributes.position;
  for(let i=0;i<fp.count;i++)fp.setZ(i,.1*Math.sin((fp.getX(i)+.5)*8));
  flagGeo.computeVertexNormals();const f=addMesh(ship,flagGeo,mat(0xffffff,{map:flag,side:THREE.DoubleSide}),-.05,4.21,0);f.rotation.y=-.18;
  const rope=0x614a35;
  line(ship,rope,[[-.57,4.43,0],[-2.25,.83,-.73]],.8);line(ship,rope,[[-.57,4.43,0],[-2.25,.83,.73]],.8);
  line(ship,rope,[[1.05,3.5,0],[3.1,1.1,0]],.8);
  line(ship,rope,[[-.57,4.4,0],[1.05,3.5,0]],.8);
  // Each island contributes a visible, cumulative piece of ship equipment.
  const upgrades=Array.from({length:5},()=>{const g=new THREE.Group();g.visible=false;ship.add(g);return g;});
  const [navigation,repair,microscope,extraSail,knowledge]=upgrades;
  // 1. A brass compass on a pedestal and a real spyglass on the bow rail.
  cylinder(navigation,dark,.17,.21,.28,1.64,.89,.50,10);
  cylinder(navigation,gold,.20,.20,.10,1.64,1.08,.50,14);
  const dial=cylinder(navigation,cream,.16,.16,.045,1.64,1.148,.50,14);
  dial.rotation.y=.2;beam(navigation,burgundy,[1.52,1.176,.50],[1.76,1.176,.50],.018);
  beam(navigation,gold,[1.45,1.13,.82],[2.08,1.5,.82],.09,9);
  beam(navigation,glass,[2.01,1.46,.82],[2.14,1.53,.82],.115,9);
  // 2. Bright teal repair chest beside the captain's cabin.
  box(repair,mat(0x237e78),.56,.42,.43,-1.35,.96,.73);
  box(repair,gold,.61,.07,.48,-1.35,1.2,.73);
  box(repair,dark,.065,.42,.045,-1.55,.96,.96);box(repair,dark,.065,.42,.045,-1.15,.96,.96);
  box(repair,cream,.22,.07,.045,-1.35,.98,.96);box(repair,cream,.07,.22,.045,-1.35,.98,.963);
  // 3. A microscope on a raised lab bench in the stern.
  box(microscope,wood,.73,.095,.53,-1.62,1.42,.13);
  box(microscope,gold,.47,.07,.34,-1.60,1.51,.14);
  beam(microscope,cream,[-1.76,1.54,.14],[-1.85,1.92,.14],.072,8);
  beam(microscope,cream,[-1.85,1.92,.14],[-1.54,2.04,.14],.075,8);
  beam(microscope,glass,[-1.52,1.84,.14],[-1.64,2.18,.14],.095,12);
  beam(microscope,gold,[-1.64,2.18,.14],[-1.68,2.28,.14],.10,12);
  box(microscope,glass,.36,.055,.29,-1.52,1.73,.14);
  // 4. An extra crimson discovery sail, rather than an invisible score bonus.
  const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.Float32BufferAttribute([1.73,2.62,-.04,1.76,1.25,-.04,3.06,1.25,-.04],3));
  tri.computeVertexNormals();addMesh(extraSail,tri,mat(0xc76b42,{side:THREE.DoubleSide}));
  line(extraSail,0xffe1a1,[[1.73,2.62,-.03],[1.76,1.25,-.03],[3.06,1.25,-.03],[1.73,2.62,-.03]]);
  beam(extraSail,wood,[1.75,1.17,0],[1.73,2.68,0],.038,8);
  // 5. The golden knowledge chest boards the ship only after the treasure opens.
  chest(knowledge,-.95,.76,.68);
  ship.userData.upgrades=upgrades;
  ship.userData.flagGeometry=flagGeo;
  return ship;
}
function palm(parent,x,y,z,scale=1,angle=0) {
  const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(scale);g.rotation.y=angle;parent.add(g);
  const trunk=mat(0x936442),green=mat(0x25875f,{side:THREE.DoubleSide}),light=mat(0x4bb875,{side:THREE.DoubleSide});
  const points=[[0,0,0],[.07,.46,.04],[.18,.89,.06],[.29,1.3,.01],[.32,1.72,-.05]];
  for(let i=0;i<points.length-1;i++)beam(g,trunk,points[i],points[i+1],.108-i*.012,6);
  const top=new THREE.Group();top.position.set(.32,1.7,-.05);g.add(top);
  for(let j=0;j<7;j++){
    const angle=j*2*PI/7,pts=[0,0,0,.35,.22,.05,.65,.02,.20,.99,-.26,0,.60,.02,-.2,.34,.22,-.05];
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));geo.setIndex([0,1,5,1,2,4,1,4,5,2,3,4]);geo.computeVertexNormals();
    const leaf=addMesh(top,geo,j%2?light:green);leaf.rotation.y=angle;
  }
  for(let i=0;i<3;i++)ellipse(top,mat(0x795331),.095,.1*Math.cos(i*2.1),-.14,.1*Math.sin(i*2.1));
}
function chest(p,x,y,z) {
  const g=new THREE.Group();g.position.set(x,y,z);p.add(g);
  const wood=mat(0x914d29),gold=mat(0xeebc53),black=mat(0x5b3824);
  box(g,wood,.85,.085,.56,0,.07,0);
  for(const side of [-1,1]){
    box(g,wood,.85,.34,.065,0,.245,side*.25);
    box(g,wood,.065,.34,.5,side*.39,.245,0);
  }
  for(const x of [-.27,.27])box(g,gold,.095,.35,.04,x,.245,.295);
  box(g,gold,.16,.16,.05,0,.31,.31);box(g,black,.025,.06,.065,0,.31,.32);
  for(let j=0;j<8;j++){
    const x=((j*7.2)%8-3.5)*.085,z=((j*3.8)%5-2)*.075;
    const coin=cylinder(g,gold,.095,.095,.025,x,.22+(j%3)*.04,z,11);coin.rotation.z=(j%3)*.2;
  }
  const lid=new THREE.Group();lid.position.set(0,.43,-.28);g.add(lid);
  box(lid,wood,.91,.14,.62,0,.055,.30);
  for(const x of [-.27,.27])box(lid,gold,.1,.15,.64,x,.065,.30);
  return lid;
}
function islandScene() {
  const island=new THREE.Group();const sand=mat(palette.sand,{flatShading:true}),grass=mat(0x6ba468,{flatShading:true}),rock=mat(0x678e81,{flatShading:true});
  const shallow=addMesh(island,new THREE.CircleGeometry(3.18,32),new THREE.MeshBasicMaterial({color:0x67d7bf,transparent:true,opacity:.85}),0,.013,0);shallow.rotation.x=-PI/2;shallow.scale.set(1.13,.82,1);
  const base=cylinder(island,sand,2.7,2.95,.45,0,.14,0,15);base.scale.z=.78;
  const top=cylinder(island,grass,1.92,2.39,.42,.1,.46,.12,13);top.scale.z=.79;
  const hill=ellipse(island,grass,1.45,.55,.59,-.08,1,.47,.65);hill.rotation.y=.38;
  for (const [x,y,z,s] of [[-1.9,.46,-.65,.46],[1.96,.43,.25,.38],[1.44,.44,-1.19,.35],[-.87,.53,1.5,.23]])ellipse(island,rock,s,x,y,z,1.3,.9,.85);
  palm(island,1.48,.69,.74,1.05,.4);palm(island,-1.6,.56,-.25,.88,2);palm(island,1.6,.52,-.95,.72,-.9);
  // Wooden jetty on the nearest shore.
  const wood=mat(0x9c663b),dark=mat(0x664329);
  for(let j=0;j<9;j++)box(island,wood,.15,.11,.77,-2.0-j*.15,.23,.27);
  for(let j=0;j<4;j++)for(const z of [-.08,.61])cylinder(island,dark,.05,.06,.41,-2.03-j*.4,.13,z,7);
  const landmarks=[];let chestLid=null;
  for(let i=0;i<5;i++){
    const g=new THREE.Group();g.position.set(.24,.73,-.16);island.add(g);landmarks.push(g);
    const stone=mat(i===4?0xf4cf91:0xe9d8b4),roof=mat(0xa95139),trim=mat(0xb38143);
    if(i===0 || i===4) {
      const factor=i===4?1.13:.85;g.scale.setScalar(factor);
      box(g,stone,1.7,.16,1.23,0,.06,0);
      for(const x of [-.64,-.22,.22,.64])cylinder(g,stone,.075,.1,.9,x,.57,.48,8);
      box(g,stone,1.8,.13,1.28,0,1.06,0);
      const shape=new THREE.Shape();shape.moveTo(-.98,0);shape.lineTo(0,.48);shape.lineTo(.98,0);shape.closePath();
      const pediment=addMesh(g,new THREE.ExtrudeGeometry(shape,{depth:1.12,bevelEnabled:false}),roof,0,1.09,-.58);
      pediment.rotation.y=0;box(g,trim,1.85,.075,1.24,0,1.13,0);
      if(i===4){chestLid=chest(g,.02,.12,.87);cylinder(g,trim,.035,.045,.72,.04,1.75,0);box(g,mat(0xbf4937),.42,.23,.04,.26,2.03,0);}
    } else if(i===1){
      cylinder(g,stone,.32,.42,1.45,0,.74,0,9);
      cylinder(g,roof,.35,.39,.23,0,.62,0,9);
      cylinder(g,roof,.31,.33,.22,0,1.15,0,9);
      cylinder(g,mat(0xffe7a7),.32,.32,.28,0,1.62,0,9);
      addMesh(g,new THREE.ConeGeometry(.43,.42,8),roof,0,1.95,0);
    } else if(i===2){
      box(g,stone,1.04,.15,.85,0,.08,0);box(g,trim,.8,.12,.64,0,.23,0);
      beam(g,stone,[-.24,.3,0],[-.33,.94,0],.13);
      beam(g,stone,[-.33,.94,0],[.09,1.25,0],.12);
      const scope=cylinder(g,roof,.1,.12,.62,.05,1.16,0);scope.rotation.z=-.48;
      const eye=cylinder(g,trim,.13,.13,.11,-.075,1.49,0);eye.rotation.z=-.48;
      box(g,mat(0x457b72),.45,.095,.46,.15,.55,0);
    } else {
      for(let j=0;j<5;j++){const o=addMesh(g,new THREE.DodecahedronGeometry(.5+j*.06,0),mat([0x607f9b,0x8a769c,0xf0cd7c,0x648e83,0xb88961][j],{flatShading:true}),Math.sin(j*2.4)*.45,.32+j*.10,Math.cos(j*2.4)*.32);o.rotation.set(j*.18,j*.5,j*.4);}
    }
    g.visible=false;
  }
  return {island,landmarks,chestLid};
}

export function mountSea3D(container) {
  let renderer;
  try { renderer=new THREE.WebGLRenderer({alpha:false,antialias:true,powerPreference:'low-power'}); }
  catch { return null; }
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x9bdad5);
  scene.fog=new THREE.Fog(0xa9dcd0,20,44);
  const camera=new THREE.OrthographicCamera(-9,9,4.6,-4.6,.1,130);
  let yaw=.52;
  const cameraCenter=new THREE.Vector3(.35,1.28,0);
  const positionCamera=()=>{
    camera.position.set(cameraCenter.x+16.7*Math.sin(yaw),8.1,16.7*Math.cos(yaw));
    camera.lookAt(cameraCenter);
  };
  positionCamera();
  scene.add(new THREE.HemisphereLight(0xfff2ce,0x56879b,2.25));
  const sun=new THREE.DirectionalLight(0xffe4ac,2.8);sun.position.set(-9,13,8);scene.add(sun);
  const fill=new THREE.DirectionalLight(0x93e3ee,.65);fill.position.set(9,5,-8);scene.add(fill);
  const waterGeo=new THREE.PlaneGeometry(66,66,30,30);waterGeo.rotateX(-PI/2);
  const waterMaterial=mat(0x27aaa9,{flatShading:true});
  addMesh(scene,waterGeo,waterMaterial,0,-.1,0);
  const wavePos=waterGeo.attributes.position;
  const ripples=new THREE.Group();scene.add(ripples);
  for(let i=0;i<39;i++){
    const x=((i*7.73)%21)-10.5,z=((i*4.17)%18)-9;
    const width=.4+((i*2.13)%1.1),pts=[];
    for(let j=0;j<6;j++)pts.push([x+j*width/5,.018,z+Math.sin(j*PI/5)*.046]);
    line(ripples,0xc6fcdf,pts,.48);
  }
  const ship=createShip();scene.add(ship);ship.position.set(-2.5,.02,.43);ship.rotation.y=-.08;
  const wake=new THREE.Group();scene.add(wake);
  for(const side of [-1,1]){
    const pts=[];for(let j=0;j<15;j++){const a=j/14*PI;pts.push([-2.25-1.4*Math.sin(a),.045,side*(.68+.43*j/14)]);}
    line(wake,0xf1fbe5,pts,.73);
    line(wake,0xc2fae6,pts.map(([x,y,z])=>[x-.3,y,z+side*.3]),.48);
  }
  const {island,landmarks,chestLid}=islandScene();island.position.set(3.3,-.04,-1.5);scene.add(island);
  // Distant, unnamed islets and clouds add depth without exposing future stops.
  const distance=new THREE.Group();scene.add(distance);
  for(const [x,z,s] of [[-10.4,-9,.9],[5,-10,1.0],[10.25,-8,1.35]]) {
    const o=ellipse(distance,mat(0x7bbfa8),s,x,-.04,z,1.8,.19,1.0);o.rotation.y=x/8;
  }
  const cloud=mat(0xfff5d5);
  for(const [x,y,z,s] of [[-7,3.15,-8,.55],[3,4.5,-10,.56],[9,3.8,-11,.48]])for(let k=0;k<3;k++)
    ellipse(distance,cloud,s,x+k*s*.6,y+(k===1?.12:0),z,1.6,.53,.66);

  renderer.setClearColor(0x9bdad5);renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.domElement.className='sea-three-canvas';renderer.domElement.setAttribute('aria-hidden','true');container.appendChild(renderer.domElement);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let state={mode:'intro',stage:0,earned:0,sailing:false,dock:false},visible=true,contextLost=false,disposed=false,frame=0,last=0,w=0,h=0;
  let currentX=ship.position.x,currentZ=ship.position.z;
  const tides=[0x299fa5,0x399eb5,0x349e98,0x278eaa,0x229e99];
  function resize(){
    const width=container.clientWidth,height=container.clientHeight;if(width<2||height<2)return;
    w=width;h=height;
    // Fixed pixel budget; no high-DPI rendering burden on small phones.
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.45,Math.sqrt(680000/(w*h))));
    renderer.setSize(w,h,false);
    const aspect=w/h,halfH=aspect<1.65?4.8:4.0;
    camera.left=-halfH*aspect;camera.right=halfH*aspect;camera.top=halfH;camera.bottom=-halfH;
    camera.updateProjectionMatrix();paint(performance.now(),true);
  }
  function paint(now,instant=false){
    if(disposed||contextLost||!w||!h)return;
    const t=motion.matches?0:now*.001, docking=state.dock||state.mode==='port'||state.mode==='treasure';
    const x=state.mode==='treasure'?-0.52:docking?-.65:state.sailing?-1.65:state.mode==='intro'?-2.55:-2.05;
    const z=docking ? .57 : .6;
    const rate=motion.matches||instant?1:.105;
    currentX+=(x-currentX)*rate;currentZ+=(z-currentZ)*rate;
    ship.position.set(currentX,.06+Math.sin(t*2.1)*.13,currentZ);
    ship.rotation.z=Math.sin(t*1.5)*.042;ship.rotation.x=Math.sin(t*2.0)*.033;
    ship.rotation.y=docking?-.22:-.10+Math.sin(t*.7)*.018;
    wake.position.set(currentX,.01,currentZ);wake.rotation.y=ship.rotation.y;wake.visible=!docking;
    ship.userData.upgrades.forEach((o,i)=>{o.visible=i<state.earned;});
    const flagGeo=ship.userData.flagGeometry,flagPos=flagGeo.attributes.position;
    for(let i=0;i<flagPos.count;i++)flagPos.setZ(i,.13*Math.sin((flagPos.getX(i)+.5)*8-t*2.9));
    flagPos.needsUpdate=true;flagGeo.computeVertexNormals();
    island.visible=docking||state.mode==='intro';
    island.scale.setScalar(docking?1: .63);
    island.position.set(docking?3.25:4.35,-.04,docking?-1.5:-3.3);
    landmarks.forEach((l,i)=>{l.visible=docking&&i===Math.max(0,Math.min(4,state.stage));});
    if(chestLid){const target=state.mode==='treasure'?-1.25:0;chestLid.rotation.x+=(target-chestLid.rotation.x)*rate;}
    for(let i=0;i<wavePos.count;i++){const px=wavePos.getX(i),pz=wavePos.getZ(i);wavePos.setY(i,.035*Math.sin(px*.94+pz*.57+t*1.6)+.035*Math.sin(pz*1.3-t*.9));}
    wavePos.needsUpdate=true;waterGeo.computeVertexNormals();ripples.position.y=.012;waterMaterial.color.setHex(tides[Math.max(0,Math.min(4,state.stage))]);
    renderer.render(scene,camera);
  }
  function schedule(){
    if(disposed||contextLost||!visible||document.hidden||motion.matches||frame)return;
    frame=requestAnimationFrame(function animate(now){
      frame=0;if(disposed||contextLost||!visible||document.hidden||motion.matches)return;
      // ~30fps for calm scenery; stop entirely when the game is offscreen.
      if(now-last>=32){last=now;paint(now);}
      schedule();
    });
  }
  function visibility(){if(document.hidden){cancelAnimationFrame(frame);frame=0;}else schedule();}
  function motionChanged(){cancelAnimationFrame(frame);frame=0;paint(performance.now(),true);schedule();}
  const resizeObserver=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
  resizeObserver?.observe(container);
  const intersection=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
    visible=entries[0]?.isIntersecting??true;
    if(!visible){cancelAnimationFrame(frame);frame=0;}else{paint(performance.now(),true);schedule();}
  }):null;
  intersection?.observe(container);
  if(!resizeObserver)window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',visibility);
  motion.addEventListener?.('change',motionChanged);
  // Optional horizontal look-around. Vertical touch scrolling is not blocked.
  let drag=null;
  const canvas=renderer.domElement;
  const down=e=>{if(e.button!==0)return;drag={id:e.pointerId,x:e.clientX,yaw};canvas.setPointerCapture?.(e.pointerId);canvas.classList.add('is-dragging');};
  const move=e=>{if(!drag||e.pointerId!==drag.id)return;yaw=THREE.MathUtils.clamp(drag.yaw-(e.clientX-drag.x)*.005,.23,.84);positionCamera();paint(performance.now());};
  const up=e=>{if(!drag||e.pointerId!==drag.id)return;drag=null;canvas.classList.remove('is-dragging');};
  canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('lostpointercapture',up);
  const lost=e=>{e.preventDefault();contextLost=true;cancelAnimationFrame(frame);frame=0;container.classList.remove('has-three');};
  const restored=()=>{contextLost=false;container.classList.add('has-three');resize();schedule();};
  renderer.domElement.addEventListener('webglcontextlost',lost);renderer.domElement.addEventListener('webglcontextrestored',restored);
  try { resize();container.classList.add('has-three');schedule(); }
  catch {renderer.dispose();renderer.domElement.remove();resizeObserver?.disconnect();intersection?.disconnect();document.removeEventListener('visibilitychange',visibility);motion.removeEventListener?.('change',motionChanged);if(!resizeObserver)window.removeEventListener('resize',resize);return null;}
  return {
    update(next){state={...state,...next};if(visible)paint(performance.now(),motion.matches);schedule();},
    dispose(){
      disposed=true;cancelAnimationFrame(frame);resizeObserver?.disconnect();intersection?.disconnect();
      if(!resizeObserver)window.removeEventListener('resize',resize);
      document.removeEventListener('visibilitychange',visibility);motion.removeEventListener?.('change',motionChanged);
      renderer.domElement.removeEventListener('webglcontextlost',lost);renderer.domElement.removeEventListener('webglcontextrestored',restored);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',up);canvas.removeEventListener('lostpointercapture',up);
      const geometries=new Set(),materials=new Set(),textures=new Set();
      scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material]){materials.add(m);if(m.map)textures.add(m.map);}});
      geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());
      renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();container.classList.remove('has-three');
    },
  };
}
