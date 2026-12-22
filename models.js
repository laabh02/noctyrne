import * as T from './vendor/three.module.js';

// Reference-led sculptures. Each figure has its own anatomy, pose and silhouette.
// Depth is inferred; no photographed texture is used to stand in for geometry.
export function sculpture(type){
 const root=new T.Group(),cells=new Map(),s=.045,cosmic=type==='seraph';
 // Build on a cubic 3D grid, including closed side and rear surfaces. Wings
 // sweep backward; fabric wraps around the body instead of lying on a plane.
 const put=(x,y,z,tone=0)=>{let depth=z*1.65;if(type!=='harbinger'&&y>.55&&Math.abs(x)>.9)depth-=Math.pow((Math.abs(x)-.9)/3.6,1.45)*1.45;if(y<.4&&Math.abs(x)>.75)depth+=Math.sin(y*1.6+Math.abs(x)*.9)*.35;const a=Math.round(x/s),b=Math.round(y/s);for(let c=Math.ceil((depth-s*.825)/s);c<=Math.floor((depth+s*.825)/s);c++){const key=`${a},${b},${c}`;if(!cells.has(key)||tone>cells.get(key)[3])cells.set(key,[a*s,b*s,c*s,tone])}};
 function ell(x,y,z,rx,ry,rz,tone=0){for(let a=Math.ceil((x-rx)/s);a<=Math.floor((x+rx)/s);a++)for(let b=Math.ceil((y-ry)/s);b<=Math.floor((y+ry)/s);b++)for(let c=Math.ceil((z-rz)/s);c<=Math.floor((z+rz)/s);c++)if(((a*s-x)/rx)**2+((b*s-y)/ry)**2+((c*s-z)/rz)**2<=1)put(a*s,b*s,c*s,tone);put(x,y,z,tone)}
 function tube(points,radii,tone=0,depth=1){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),n=Math.ceil(curve.getLength()/(s*.6));for(let i=0;i<=n;i++){const t=i/n,p=curve.getPoint(t),f=t*(radii.length-1),j=Math.min(radii.length-2,Math.floor(f)),r=T.MathUtils.lerp(radii[j],radii[j+1],f-j);ell(p.x,p.y,p.z,r,r,r*depth,tone)}}
 function ribbon(points,w1,w2,thickness=.08,tone=3){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),n=Math.ceil(curve.getLength()/(s*.65));for(let i=0;i<=n;i++){const t=i/n,p=curve.getPoint(t),d=curve.getTangent(t),len=Math.hypot(d.x,d.y)||1,wx=-d.y/len,wy=d.x/len,w=T.MathUtils.lerp(w1,w2,t);for(let u=-w;u<=w;u+=s*.75)for(let z=-thickness;z<=thickness;z+=s)put(p.x+wx*u,p.y+wy*u,p.z+z+Math.sin(u/w*Math.PI)*.045,tone)}}
 // Sections are [height, x center, half width, half depth, z center].
 function loft(sections,folds=0,tone=0){for(let k=0;k<sections.length-1;k++){const a=sections[k],b=sections[k+1],n=Math.ceil(Math.abs(b[0]-a[0])/s);for(let i=0;i<=n;i++){const t=i/n,y=T.MathUtils.lerp(a[0],b[0],t),x0=T.MathUtils.lerp(a[1],b[1],t),w=T.MathUtils.lerp(a[2],b[2],t),d=T.MathUtils.lerp(a[3],b[3],t),z0=T.MathUtils.lerp(a[4],b[4],t);for(let x=-w;x<=w;x+=s)for(let z=-d;z<=d;z+=s){const angle=Math.atan2(z/d,x/w),edge=1+folds*Math.cos(angle*11+y*.8);if((x/w)**2+(z/d)**2<edge*edge)put(x+x0,y,z+z0,tone)}}}}
 function head(y=2.35,scale=1,hair=true){
  ell(0,y,.01,.285*scale,.4*scale,.265*scale,4);ell(0,y-.3,.01,.18*scale,.16*scale,.19*scale,4);
  ell(0,y-.5,0,.16*scale,.23*scale,.17*scale);ell(0,y-.03,.265*scale,.038*scale,.095*scale,.055*scale,4);
  if(hair){ell(0,y+.11,-.1,.34*scale,.4*scale,.28*scale,2);for(const side of [-1,1])for(let j=0;j<8;j++){const u=j/7;tube([[side*(.18+u*.13)*scale,y+.3,-.08],[side*(.28+u*.13)*scale,y-.05,.08-u*.12],[side*(.4+u*.16)*scale,y-.6,.05-u*.15],[side*(.52+u*.23)*scale,y-1.03,-.04-u*.14]], [.065,.08,.06,.025],2,.7)}
   // Side-parted strands frame the face instead of a helmet or a skeletal mask.
   for(const side of [-1,1])tube([[0,y+.36,.1],[side*.2,y+.22,.26],[side*.3,y-.1,.26],[side*.32,y-.35,.18]],[.07,.065,.06,.035],2,.7);
  }
 }
 function body(){loft([[1.94,0,.29,.2,0],[1.73,0,.57,.27,0],[1.48,0,.53,.32,.045],[1.2,0,.44,.28,.035],[.77,.025,.32,.23,.015],[.35,.04,.43,.28,0],[.05,.05,.6,.34,-.02],[-.3,.07,.52,.31,-.03]],.02);for(const side of [-1,1])ell(side*.225,1.49,.2,.275,.25,.17,3);ribbon([[-.47,1.7,.2],[-.3,1.17,.3],[.03,.77,.255],[.31,.16,.3]],.07,.045,.025,3);ribbon([[.47,1.7,.2],[.3,1.17,.3],[.03,.77,.255],[-.31,.16,.3]],.07,.045,.025,3)}
 function hand(position,side=1,up=false){const[x,y,z]=position;ell(x,y,z,.105,.145,.08);for(let j=0;j<4;j++){const xx=x+side*(j-1.5)*.043;tube([[xx,y+(up?.05:-.05),z],[xx+side*.015,y+(up?.16:-.17),z+.04],[xx-side*.025,y+(up?.23:-.25),z+.025]],[.026,.023,.015])}tube([[x-side*.08,y+.03,z],[x-side*.15,y-.04,z+.04],[x-side*.11,y-.12,z+.07]],[.035,.027,.02])}
 function horns(y=2.62){for(const side of [-1,1])tube([[side*.24,y,-.05],[side*.48,y+.2,-.09],[side*.55,y+.6,-.08],[side*.44,y+.9,-.03],[side*.29,y+.99,.02]],[.13,.115,.09,.06,.018],1)}
 function featherWings(){for(const side of [-1,1]){
  tube([[side*.45,1.65,-.37],[side*1.2,2.04,-.45],[side*2.6,2.68,-.55],[side*4.45,3.35,-.65]],[.23,.27,.22,.025],1,.75);
  for(let j=0;j<42;j++){const u=j/41,x=.75+u*3.6,y=1.69+u*1.54;const endX=1.08+u*3.57,endY=.12+u*2.95;ribbon([[side*x,y,-.48],[side*(x+.17),y-.5,-.41],[side*endX,endY,-.27]],.15,.025,.105,j%4===0?1:0)}
  for(let j=0;j<22;j++){const u=j/21;ribbon([[side*(.7+u*3.15),1.69+u*1.35,-.28],[side*(1.02+u*3.05),1.03+u*1.75,-.14]],.11,.025,.065,1)}
 }}
 function batWings(){const outline=[[.53,1.55],[1.55,2.43],[4.4,3.23],[4.15,2.7],[3.9,1.75],[3.57,1.66],[3.25,2.0],[2.91,1.2],[2.6,1.01],[2.29,1.4],[1.98,.68],[1.7,.57],[1.35,1.05],[.85,.85]];
  for(const side of [-1,1]){for(let x=.5;x<4.45;x+=s)for(let y=.5;y<3.3;y+=s){let inside=false;for(let i=0,j=outline.length-1;i<outline.length;j=i++){const a=outline[i],b=outline[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside}if(inside){const z=-.48+Math.sin(x*1.9+y)*.09;for(let zz=-.075;zz<=.075;zz+=s)put(side*x,y,z+zz)}}
   tube([[side*.48,1.5,-.37],[side*1.55,2.43,-.4],[side*2.8,2.85,-.47],[side*4.4,3.23,-.45]],[.15,.18,.13,.025],1);
   for(const end of [[3.9,1.75],[2.6,1.01],[1.7,.57]])tube([[side*1.55,2.43,-.3],[side*(end[0]*.85),1.97,-.28],[side*end[0],end[1],-.25]],[.09,.075,.025],1);
   tube([[side*1.4,2.2,-.4],[side*1.65,2.95,-.44],[side*2.2,3.5,-.4]],[.13,.08,.018],1);
  }
 }

 if(type==='sovereign'){
  body();head();horns();featherWings();
  for(const side of [-1,1]){tube([[side*.5,1.7,0],[side*.9,1.28,.04],[side*1.03,.99,.17]],[.19,.175,.135]);tube([[side*1.03,.99,.17],[side*.85,1.25,.35],[side*.47,1.57,.5]],[.135,.12,.085]);hand([side*.43,1.6,.52],side,true);
   // Broad flowing drapery with curled ends, not monster limbs.
   ribbon([[side*.43,.2,-.13],[side*1.18,-.7,-.08],[side*2.22,-1.22,.04],[side*2.87,-1.58,.15],[side*2.78,-2.1,.25],[side*2.37,-2.25,.29]],.36,.045,.14);
   ribbon([[side*.32,-.15,-.27],[side*.9,-1.13,-.22],[side*1.7,-2.04,-.06],[side*1.5,-2.85,.18],[side*.73,-3.07,.33],[side*.64,-2.78,.35]],.23,.035,.11);
   ribbon([[side*.56,.01,-.36],[side*1.13,-.3,-.47],[side*1.55,-.9,-.45],[side*1.22,-1.14,-.2]],.23,.025,.09);
  }
  loft([[-.14,.08,.56,.3,.01],[-.65,.21,.46,.31,.04],[-1.2,.28,.37,.29,.04],[-1.8,.22,.32,.26,.07],[-2.4,.1,.25,.21,.1],[-2.95,-.02,.14,.15,.18],[-3.28,-.1,.065,.08,.25]],.09,3);
  tube([[-.1,-3.2,.25],[-.22,-3.54,.35],[-.1,-3.73,.43]],[.09,.065,.025],3);
 }else if(type==='sentinel'){
  body();head(2.37,1,true);horns(2.64);batWings();
  tube([[-.5,1.7,0],[-.88,1.02,.15],[-.85,.47,.48]],[.19,.15,.085]);hand([-.84,.43,.49],-1);
  tube([[.5,1.7,0],[.91,1.6,.18],[.43,2.0,.48]],[.19,.145,.085]);hand([.4,2.02,.5],1);
  for(const side of [-1,1]){ell(side*.56,1.78,-.02,.3,.15,.27,1);for(let j=0;j<3;j++)tube([[side*(.48+j*.1),1.8,-.1],[side*(.63+j*.18),2.1+j*.12,-.15]],[.095,.015],1)}
  tube([[.28,-.22,-.05],[.27,-1.13,.02],[.16,-2.16,.11],[.14,-3.08,.22]],[.29,.23,.16,.09]);ell(.12,-3.12,.31,.12,.11,.26);
  tube([[-.26,-.2,0],[-.57,-1.2,.05],[-.81,-2.1,.15],[-.72,-2.73,.35]],[.28,.22,.16,.09]);ell(-.73,-2.77,.46,.12,.12,.23);
  ribbon([[-.37,-.13,.27],[-.57,-.93,.31],[-1.0,-1.79,.2],[-1.3,-2.35,.12]],.29,.09,.12);
  ribbon([[.38,-.12,-.07],[1.12,-.74,-.07],[1.7,-1.38,0],[2.48,-1.31,.18]],.4,.04,.12);
  // One continuous heavy tail sweeps across the ground, as in the reference.
  const tail=[[.38,-.15,-.42],[1.63,-.82,-.55],[3.0,-.48,-.37],[3.61,.03,-.12],[3.52,-1.65,.05],[2.33,-3.04,.36],[.12,-3.65,.57],[-1.91,-3.3,.58],[-2.75,-2.66,.55]];
  tube(tail,[.37,.43,.41,.34,.28,.22,.18,.13,.025],0,.9);
  tube(tail.map(p=>[p[0],p[1]+.2,p[2]-.1]),[.07,.1,.09,.08,.06,.05,.035,.025,.01],1);
  // The weapon crosses the body diagonally. It is not a vertical staff.
  tube([[-2.59,-1.88,.6],[-.9,.37,.6],[.5,2.23,.6],[1.63,3.73,.6]],[.07,.07,.07,.055],1);
  ribbon([[1.47,3.5,.6],[1.78,3.91,.6],[2.13,3.89,.6]],.2,.015,.07,1);tube([[-.97,.28,.6],[-1.17,.42,.6]],[.09,.07],1);
 }else if(type==='harbinger'){
  // Narrow feminine figure beneath an elongated, open hood and full-length veil.
  const hoodSections=[[1.32,0,.46,.35,-.04],[1.72,0,.5,.38,-.05],[2.18,0,.46,.35,-.08],[2.56,0,.32,.28,-.09],[2.75,0,.08,.13,-.1]];
  loft(hoodSections,.02,3);
  // Remove the front of the shell to create a genuine recessed opening.
  for(const[key,p]of cells){if(p[1]>1.53&&p[1]<2.43&&p[2]>.02&&Math.abs(p[0])<.32*Math.sqrt(Math.max(0,1-((p[1]-1.98)/.5)**2)))cells.delete(key)}
  loft([[1.45,0,.5,.28,-.03],[1.23,0,.69,.34,-.04],[.82,0,.55,.31,-.02],[.3,0,.38,.28,0],[-.3,.04,.55,.34,.01],[-1.1,.05,.63,.37,.02],[-1.95,.02,.57,.34,.05],[-2.72,-.04,.44,.27,.12],[-3.22,-.1,.2,.17,.16]],.1,3);
  for(const side of [-1,1]){
   for(let j=0;j<6;j++){const u=j/5;ribbon([[side*(.12+u*.35),1.48,.24],[side*(.45+u*.26),1.08,.29],[side*(.55+u*.28),.72,.22]],.07,.02,.055,1)}
   tube([[side*.58,1.16,-.04],[side*.91,.54,.02],[side*1.26,.08,.14],[side*1.42,-.15,.2]],[.2,.17,.12,.075],3);hand([side*1.44,-.19,.23],side);
   ribbon([[side*.4,.54,-.24],[side*.86,-.25,-.26],[side*1.51,-1.06,-.15],[side*1.79,-1.91,.08],[side*1.46,-2.14,.25],[side*1.12,-1.91,.33]],.27,.04,.11,3);
   ribbon([[side*.35,.26,-.39],[side*.73,-.89,-.31],[side*1.22,-2.22,-.14],[side*.9,-3.12,.12],[side*.23,-3.4,.28]],.24,.035,.11,3);
   tube([[side*.36,1.5,.26],[side*.48,1.99,.31],[side*.31,2.53,.19],[0,2.75,.04]],[.04,.045,.04,.025],1);
  }
 }else{
  // A feminine, long-robed angel made from ivory light, not a humanoid stick frame.
  loft([[1.91,0,.19,.16,0],[1.64,0,.43,.23,0],[1.29,0,.44,.27,.02],[.92,0,.3,.22,.03],[.46,0,.25,.2,.02],[.04,0,.42,.25,0],[-.53,0,.37,.24,0],[-1.23,0,.24,.2,.03],[-1.9,0,.11,.13,.04],[-2.26,0,.04,.06,.05]],.06);
  head(2.24,.86,false);
  for(const side of [-1,1]){tube([[side*.37,1.63,.02],[side*.69,1.16,.13],[side*.34,.91,.31],[side*.12,1.19,.38]],[.13,.12,.085,.05]);
   for(let j=0;j<45;j++){const u=j/44;const outer=1.1+u*2.88;const arch=2.66+Math.sin(u*Math.PI)*.55;const endY=.65-u*3.26;ribbon([[side*.35,1.62,-.22],[side*(.8+u*1.7),arch,-.38],[side*outer,1.5-u*.1,-.29],[side*(outer+.12),endY,-.08]],.071,.015,.07,j%5===0?1:0)}
  }
  // Long vertical crown rays, rather than the invented circular halo.
  for(let j=0;j<17;j++){const x=(j-8)*.085;const top=3.2+Math.sqrt(Math.max(0,1-(x/.8)**2))*.82;tube([[x,2.9,-.15],[x,top,-.15]],[.013,.009],1)}
  // Detached, irregular luminous cloud below the tapered gown.
  ell(0,-3.08,0,.62,.4,.43);ell(-.42,-3.12,.04,.35,.28,.29);ell(.36,-2.99,-.02,.34,.31,.3);ell(.06,-2.81,.02,.38,.2,.28);
 }

 // Full rear detailing remains visible throughout a complete orbit.
 if(type==='sovereign'||type==='sentinel'){
  for(let j=0;j<15;j++){const x=(j-7)*.043;tube([[x,2.65,-.2],[x*1.25,2.1,-.32],[x*1.7+Math.sin(j)*.06,1.45,-.43],[x*2+.07*Math.sin(j),.85,-.38]],[.045,.052,.043,.02],2,.8)}
  for(const side of [-1,1])for(let j=0;j<18;j++){const u=j/17;ribbon([[side*(.55+u*3.25),1.7+u*1.35,-.64],[side*(.9+u*3.1),1.02+u*1.62,-.68]],.09,.02,.07,1)}
  tube([[0,1.65,-.33],[0,1.1,-.4],[.02,.45,-.29]],[.075,.06,.035],1);
 }
 if(type==='harbinger')for(let j=0;j<13;j++){const x=(j-6)*.065;ribbon([[x,1.3,-.27],[x*1.15,.4,-.32],[x*1.6,-.9,-.39],[x*1.25,-2.2,-.29],[x*.55,-3.15,-.08]],.035,.018,.035,1)}
 const fracture={value:0};root.userData.fracture=fracture;
 const occupied=(a,b,c)=>cells.has(`${a},${b},${c}`),all=[...cells.values()];
 const list=all.filter(p=>{const[a,b,c]=p.slice(0,3).map(v=>Math.round(v/s));return !occupied(a+1,b,c)||!occupied(a-1,b,c)||!occupied(a,b+1,c)||!occupied(a,b-1,c)||!occupied(a,b,c+1)||!occupied(a,b,c-1)});
 if(cosmic){
  // Slightly varied vertical threads retain the reference's luminous cascade.
  const out=[];for(const p of list){const random=noise(...p);if(random>.11)out.push([p[0],p[1],p[2]]);if(random>.7)for(let j=1;j<4;j++)out.push([p[0],p[1]-j*.055,p[2]])}
  const positions=new Float32Array(out.length*3),colors=new Float32Array(out.length*3);out.forEach((p,i)=>{positions.set(p,i*3);const color=new T.Color('#fff1e1').lerp(new T.Color('#cab6ee'),noise(...p)*.48);color.multiplyScalar(.9+noise(p[0]+.1,p[1],p[2])*.45);colors.set([color.r,color.g,color.b],i*3)});
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(positions,3));geometry.setAttribute('color',new T.BufferAttribute(colors,3));root.add(new T.Points(geometry,fractureMaterial(new T.PointsMaterial({size:.031,vertexColors:true,transparent:true,opacity:.98,sizeAttenuation:true,depthWrite:false,blending:T.AdditiveBlending}),fracture,false)));
 }else{
  const palette=['#4a5870','#65758d','#2e3d54','#53617a','#627089'];const buckets=[[],[],[],[],[]];list.forEach(p=>buckets[p[3]].push(p));
  for(let tone=0;tone<5;tone++){const pts=buckets[tone];if(!pts.length)continue;const mat=fractureMaterial(new T.MeshStandardMaterial({roughness:.89,metalness:.055}),fracture,true);const mesh=new T.InstancedMesh(new T.BoxGeometry(s*.99,s*.99,s*.99),mat,pts.length),matrix=new T.Matrix4();
   pts.forEach((p,i)=>{matrix.makeTranslation(p[0],p[1],p[2]);mesh.setMatrixAt(i,matrix);const[a,b,c]=p.slice(0,3).map(v=>Math.round(v/s));let occlusion=0;for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)if(occupied(a+x,b+y,c+z))occlusion++;const color=new T.Color(palette[tone]);color.multiplyScalar((.77+noise(...p)*.25)*(1.13-occlusion*.016));if(!occupied(a,b+1,c))color.multiplyScalar(1.09);mesh.setColorAt(i,color)});mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh);
  }
 }
 if(!cosmic){if(type==='harbinger'){const face=new T.Mesh(new T.SphereGeometry(1,12,12),new T.MeshBasicMaterial({color:'#02060b'}));face.scale.set(.29,.43,.19);face.position.set(0,1.99,.025);root.add(face)}const y=type==='harbinger'?2.04:2.39,z=type==='harbinger'?.145:.27;for(const side of [-1,1]){const eye=new T.Mesh(new T.BoxGeometry(.047,.027,.025),new T.MeshBasicMaterial({color:'#d2e4df'}));eye.position.set(side*.11,y,z*1.65+.018);root.add(eye)}}
 root.userData.voxelCount=list.length;root.userData.referenceDesign=type;root.userData.volumetric=true;return root;
}
function noise(x,y,z){return Math.abs(Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453)%1}

// Shared departure/reconstruction effect, preserved from the site's voxel iris.
function fractureMaterial(material,uniform,instanced){material.onBeforeCompile=shader=>{shader.uniforms.uFracture=uniform;shader.vertexShader='uniform float uFracture;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec3 cellOrigin = ${instanced?'instanceMatrix[3].xyz':'position'};
 float cellSeed = fract(sin(dot(cellOrigin,vec3(12.9898,78.233,37.719)))*43758.5453);
 float phase = uFracture*uFracture;
 transformed *= 1.0 - phase*0.48;
 transformed += normalize(cellOrigin+vec3(0.001))*phase*(1.0+cellSeed*3.8);
 transformed.z += phase*(cellSeed-0.3)*2.2;
 `)};material.customProgramCacheKey=()=>instanced?'voxel-fracture-v1':'seraph-fracture-v1';return material}


