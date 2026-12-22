import * as T from './vendor/three.module.js';
const palette={sovereign:0xb9403e,sentinel:0xff6328,harbinger:0x79ae9f,seraph:0xb99be6};
const noise=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};

export function createRealm(type){
 const world=new T.Group(),animated=[],fogs=[],cosmic=type==='seraph',haunted=type==='harbinger',accent=palette[type];
 const stone=new T.MeshStandardMaterial({color:haunted?0x263a37:0x302c35,roughness:.92,metalness:.12});
 const basalt=new T.MeshStandardMaterial({color:0x201d25,roughness:.95,flatShading:true});
 const light=new T.MeshBasicMaterial({color:accent});
 const add=(geo,material,x=0,y=0,z=0,parent=world)=>{const m=new T.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m};
 const box=(x,y,z,w,h,d,material=stone,parent=world)=>add(new T.BoxGeometry(w,h,d),material,x,y,z,parent);
 world.add(sky(type));
 if(!cosmic){
  const ground=add(new T.CircleGeometry(110,96),new T.MeshStandardMaterial({color:haunted?0x152722:type==='sentinel'?0x23171b:0x19141d,roughness:haunted?.31:.88,metalness:haunted?.55:.17}),0,-4.2,0);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;
  const base=add(new T.CylinderGeometry(3.05,3.45,.35,12),stone,0,-4.0,0);base.receiveShadow=true;
  const top=add(new T.CylinderGeometry(2.82,3.05,.28,12),stone,0,-3.72,0);top.receiveShadow=true;
  for(let i=0;i<2;i++){const ring=add(new T.TorusGeometry(3.6+i*.35,.018,4,100),light,0,-4.17,0);ring.rotation.x=Math.PI/2}
 }
 if(type==='sovereign'){
  // A complete ring of ruined cathedral bays, visible from every camera angle.
  for(let i=0;i<12;i++){
   const a=i/12*Math.PI*2,bay=new T.Group();bay.position.set(Math.cos(a)*19,0,Math.sin(a)*19);bay.rotation.y=-a-Math.PI/2;world.add(bay);
   for(const side of [-1,1]){box(side*3.1,.4,0,.8,9.2,1,stone,bay);box(side*3.1,-3.8,0,1.5,.7,1.6,stone,bay);box(side*3.1,4.9,0,1.3,.5,1.4,stone,bay);for(let j=0;j<3;j++)box(side*3.1,1+j*1.7,-.1,.95,.15,1.15,stone,bay)}
   const arch=add(new T.TorusGeometry(3.1,.24,6,26,Math.PI),stone,0,5.12,0,bay);arch.rotation.z=i%4===0?.08:0;
   const inner=add(new T.TorusGeometry(2.77,.07,4,24,Math.PI),stone,0,5.12,.12,bay);
   box(0,8.3,0,.35,1.2,.8,stone,bay);
   if(i%3===0){const hanging=box(1,2.3,-.2,.11,4.5,.2,light,bay);hanging.rotation.z=.12}
  }
  for(let i=0;i<45;i++){const a=i*2.399,r=4.5+noise(i)*11;const rubble=add(new T.DodecahedronGeometry(.25+noise(i+30)*.8,0),stone,Math.cos(a)*r,-3.95,Math.sin(a)*r);rubble.scale.y=.3+noise(i+8)*.8;rubble.rotation.set(i,.3*i,i*.2)}
  for(let i=0;i<20;i++){const a=i*Math.PI*2/20,tile=box(Math.cos(a)*7,-4.12,Math.sin(a)*7,2.2,.14,2.2);tile.rotation.y=a+.1}
  const portal=new T.Group();portal.position.set(0,7,-32);world.add(portal);
  for(let i=0;i<3;i++)add(new T.TorusGeometry(6.8+i*.28,.026,5,120),light,0,0,0,portal);
  for(let i=0;i<32;i++){const a=i/32*Math.PI*2,mark=box(Math.cos(a)*6.1,Math.sin(a)*6.1,0,.055,.35,.04,light,portal);mark.rotation.z=a-Math.PI/2}
  const moon=add(new T.SphereGeometry(5.7,32,24),new T.MeshBasicMaterial({color:0x3b101b}),0,15,-61);const crescent=add(new T.TorusGeometry(5.76,.065,6,100),light,0,15,-60.8);
 }else if(type==='sentinel'){
  // Jagged terrain, with winding rivers placed away from the viewing platform.
  const terrain=new T.PlaneGeometry(130,130,55,55);terrain.rotateX(-Math.PI/2);const vertices=terrain.attributes.position,colors=[];
  for(let i=0;i<vertices.count;i++){const x=vertices.getX(i),z=vertices.getZ(i),r=Math.hypot(x,z);const h=r<6?0:Math.max(0,(Math.sin(x*.27)*Math.cos(z*.19)+Math.sin(x*.09+z*.12))*.85+(r-12)*.035);vertices.setY(i,-4.12+h);const c=new T.Color(0x30222a).multiplyScalar(.62+noise(i)*.65);colors.push(c.r,c.g,c.b)}terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));terrain.computeVertexNormals();add(terrain,new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true}));
  function river(offset){const vertices=[];for(let i=0;i<90;i++){const z=-65+i*1.45,x=offset+Math.sin(z*.1)*2.1+Math.sin(z*.29)*.6,w=.6+noise(i)*.8;vertices.push(x-w,-3.99,z,x+w,-3.99,z)}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));const idx=[];for(let i=0;i<89;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}geo.setIndex(idx);geo.computeVertexNormals();const mat=new T.MeshBasicMaterial({color:0xff4c16,side:T.DoubleSide});add(geo,mat);animated.push(t=>mat.color.setRGB(1,.16+Math.sin(t*.7)*.025,.025))}river(-8);river(10);
  for(let i=0;i<18;i++){const a=i*2.399,r=16+noise(i)*35,h=4+noise(i+20)*14;const mountain=add(new T.CylinderGeometry(.7+noise(i)*1.3,4+noise(i+9)*6,h,7,3,true),basalt,Math.cos(a)*r,h*.5-4,Math.sin(a)*r);mountain.rotation.y=i;const lava=add(new T.CircleGeometry(.7+noise(i)*1.3,12),light,mountain.position.x,h-3.97,mountain.position.z);lava.rotation.x=-Math.PI/2;const smoke=haze(0x4d3439,9,14,.16);smoke.position.set(mountain.position.x,h+2,mountain.position.z);world.add(smoke);fogs.push(smoke)}
  for(let i=0;i<65;i++){const a=i*2.399,r=5+noise(i)*27;const rock=add(new T.IcosahedronGeometry(.3+noise(i+9)*1.5,0),basalt,Math.cos(a)*r,-3.7,Math.sin(a)*r);rock.scale.set(1,.5+noise(i+5)*2.7,.8);rock.rotation.y=i}
  for(const x of [-5,5]){const fire=new T.PointLight(0xff5825,12,16,1.5);fire.position.set(x,-2,-2);world.add(fire)}
 }else if(haunted){
  for(let i=0;i<30;i++){const a=i*2.399,r=9+noise(i)*28,h=2.2+noise(i+8)*5;const grave=new T.Group();grave.position.set(Math.cos(a)*r,-4.1,Math.sin(a)*r);grave.rotation.y=a+noise(i);grave.rotation.z=(noise(i+20)-.5)*.15;world.add(grave);box(0,h/2,0,1.1,h,.55,stone,grave);const arch=add(new T.TorusGeometry(.55,.16,5,16,Math.PI),stone,0,h,0,grave);box(0,h*.62,.3,.085,.8,.05,new T.MeshBasicMaterial({color:0x507e72}),grave);box(0,h*.68,.3,.45,.07,.05,new T.MeshBasicMaterial({color:0x507e72}),grave)}
  function branch(a,b,r){const start=new T.Vector3(...a),end=new T.Vector3(...b),direction=end.clone().sub(start),m=add(new T.CylinderGeometry(r*.6,r,direction.length(),5),basalt);m.position.copy(start.add(end).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),direction.normalize())}
  for(let i=0;i<14;i++){const a=i*2.399,r=14+noise(i)*24,x=Math.cos(a)*r,z=Math.sin(a)*r,h=5+noise(i+4)*5;branch([x,-4,z],[x+.4,h-4,z],.22);for(let j=0;j<4;j++){const yy=-1+j*h*.2,side=j%2?1:-1;branch([x+.2,yy,z],[x+side*(1+j*.4),yy+1.5,z+.8],.09);branch([x+side*(1+j*.4),yy+1.5,z+.8],[x+side*(1.3+j*.4),yy+2.3,z+.2],.055)}}
  for(let i=0;i<9;i++){const mist=haze(0x739e90,42,4,.1);const a=i*2.399;mist.position.set(Math.cos(a)*9,-2.7+(i%3)*.6,Math.sin(a)*9);world.add(mist);fogs.push(mist);animated.push(t=>{mist.position.y=-2.7+(i%3)*.6+Math.sin(t*.12+i)*.18})}
  const moon=add(new T.SphereGeometry(3.4,32,24),new T.MeshBasicMaterial({color:0x839b98}),-17,17,-55);const moonlight=new T.PointLight(0xaed9d0,40,70,1);moonlight.position.set(-12,12,-25);world.add(moonlight);
 }else{
  planet(world,8,[23,12,-65],0x4c2c77,true);
  planet(world,5,[-32,-2,-75],0x335678,false);
  planet(world,4.7,[7,13,42],0x6b4569,false);
  // A full orbital belt, rather than a single foreground prop.
  const count=160,mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),basalt,count),matrix=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),scale=new T.Vector3();
  for(let i=0;i<count;i++){const a=i/count*Math.PI*2,r=25+noise(i)*13;v.set(Math.cos(a)*r,(noise(i+90)-.5)*8-2,Math.sin(a)*r);q.setFromEuler(new T.Euler(i*.3,i*.7,i));const s=.15+noise(i+45)*.7;scale.set(s,s*.7,s*1.3);matrix.compose(v,q,scale);mesh.setMatrixAt(i,matrix)}mesh.instanceMatrix.needsUpdate=true;world.add(mesh);animated.push(t=>mesh.rotation.y=t*.006);
  for(let i=0;i<4;i++){const mist=haze(i%2?0x683478:0x3a447b,50,26,.18);const a=i*Math.PI/2;mist.position.set(Math.cos(a)*48,8+Math.sin(i)*9,Math.sin(a)*48);world.add(mist);fogs.push(mist)}
 }
 const count=cosmic?3500:haunted?220:360,positions=new Float32Array(count*3);for(let i=0;i<count;i++){const a=noise(i)*Math.PI*2,r=(cosmic?20:4)+noise(i+90)*(cosmic?72:35);positions.set([Math.cos(a)*r,cosmic?(noise(i+300)-.5)*90:-3+noise(i+300)*20,Math.sin(a)*r],i*3)}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions,3));const particles=new T.Points(geo,new T.PointsMaterial({color:cosmic?0xeadcff:haunted?0xa6d4b2:0xff9c58,size:cosmic?.07:.04,transparent:true,opacity:cosmic?.85:.6,depthWrite:false,blending:T.AdditiveBlending}));world.add(particles);
 world.userData.update=(t,camera,reduced)=>{for(const mist of fogs)mist.quaternion.copy(camera.quaternion);if(!reduced){for(const fn of animated)fn(t);particles.rotation.y=t*(cosmic?.0015:.004)}};
 return world;
}

function haze(color,width,height,opacity){return new T.Mesh(new T.PlaneGeometry(width,height),new T.ShaderMaterial({uniforms:{uColor:{value:new T.Color(color)},uOpacity:{value:opacity}},transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'varying vec2 vUv;uniform vec3 uColor;uniform float uOpacity;void main(){vec2 p=(vUv-.5)*2.0;float d=dot(p,p);float a=pow(max(0.0,1.0-d),2.0)*uOpacity;gl_FragColor=vec4(uColor,a);}' }));}
function planet(parent,radius,position,color,rings){const geo=new T.SphereGeometry(radius,48,32),colors=[],p=geo.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/radius,n=Math.sin(y*27+Math.sin(p.getX(i)*1.3)*.5)*.5+.5,c=new T.Color(color);c.multiplyScalar(.55+n*.65);colors.push(c.r,c.g,c.b)}geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.93,metalness:.03}));m.position.set(...position);m.rotation.z=.25;parent.add(m);if(rings){const ring=new T.Mesh(new T.RingGeometry(radius*1.35,radius*2.05,128,5),new T.MeshBasicMaterial({color:0xb497c5,transparent:true,opacity:.28,side:T.DoubleSide}));ring.position.copy(m.position);ring.rotation.set(1.1,.2,.25);parent.add(ring);for(let i=0;i<3;i++){const line=new T.Mesh(new T.TorusGeometry(radius*(1.4+i*.25),.018,4,128),new T.MeshBasicMaterial({color:0xd9bddf,transparent:true,opacity:.4}));line.position.copy(m.position);line.rotation.copy(ring.rotation);parent.add(line)}}}
function sky(type){const cosmic=type==='seraph',fog=type==='harbinger';return new T.Mesh(new T.SphereGeometry(130,36,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{base:{value:new T.Color(cosmic?0x090714:fog?0x050b0d:0x08050a)},glow:{value:new T.Color(cosmic?0x4f276c:fog?0x315249:type==='sentinel'?0x87321f:0x4f1826)},space:{value:cosmic?1:0}},vertexShader:'varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:`varying vec3 vDir;uniform vec3 base;uniform vec3 glow;uniform float space;
 float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
 float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 void main(){vec3 d=normalize(vDir);float cloud=n3(d*4.0)*.6+n3(d*9.0)*.3+n3(d*19.0)*.1;float horizon=pow(1.0-abs(d.y),4.0);float nebula=pow(max(0.0,cloud-.2),2.0)*1.7;vec3 c=base+glow*(space>.5?nebula:horizon*(.3+cloud*.7));gl_FragColor=vec4(c,1.0);}` }));}

