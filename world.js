import * as T from './vendor/three.module.js';
import { sculpture } from './models.js';

import { createOrbitState, orbitPosition, bindOrbit } from './orbit-controls.js';
import { createRealm } from './realms.js';
const colors={sovereign:0xb73735,sentinel:0xe75a23,harbinger:0x7aafa0,seraph:0xa67ae7};
export function makeWorld(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.setClearColor(0x000000,0);
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;renderer.autoClear=false;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 let views=[],controller,auto=false,zooming=null,arriving=null,disposed=false,last=0,lastUI=0;
 const state=createOrbitState(),display=createOrbitState(),reduced=matchMedia('(prefers-reduced-motion: reduce)'),cache=new Map();
 let ui={};
 function syncUI(){const degrees=Math.round(((state.yaw*180/Math.PI)%360+360)%360),zoom=Math.round(state.zoom*100);if(ui.zoom)ui.zoom.value=`${zoom}%`;if(ui.range)ui.range.value=String(zoom);if(ui.angle)ui.angle.value=`${degrees}°`;if(ui.rotate)ui.rotate.setAttribute('aria-pressed',String(auto));for(const v of views)if(v.detail){v.el.dataset.yaw=String(state.yaw);v.el.dataset.zoom=String(state.zoom)}}
 function build(type){
  if(cache.has(type))return cache.get(type);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.1,320);camera.position.set(0,.15,13);
  const model=type==='globe'?globe():sculpture(type);scene.add(model);
  scene.add(new T.HemisphereLight(0xbed6f5,0x090b14,.42));
  const key=new T.DirectionalLight(0xe3edff,4.8);key.position.set(-5.5,6.5,2.8);scene.add(key);
  key.castShadow=type!=='globe'&&type!=='seraph';key.shadow.mapSize.set(innerWidth<600?512:1024,innerWidth<600?512:1024);
  Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:26});key.shadow.bias=-.00025;key.shadow.normalBias=.025;key.shadow.autoUpdate=false;
  const rim=new T.DirectionalLight(colors[type]||0x9b212b,2.6);rim.position.set(4,1.5,-3.5);scene.add(rim);
  const edge=new T.DirectionalLight(type==='harbinger'?0xa4d7c6:0x829dc9,2.5);edge.position.set(-4,1,-2);scene.add(edge);
  const fill=new T.PointLight(colors[type]||0x9b212b,5,25,1.6);fill.position.set(2,-2,3);scene.add(fill);
  const beam=new T.SpotLight(type==='harbinger'?0xc8ede6:0xf0e6dc,65,30,.48,.65,1.4);beam.position.set(-2.5,5.5,5);beam.target.position.set(0,.3,0);scene.add(beam,beam.target);
  const headlight=new T.DirectionalLight(0xb9c8e2,.8);scene.add(headlight);
  const environment=type==='globe'?new T.Group():createRealm(type);environment.traverse(o=>{if(o.isMesh&&o.material?.type!=='ShaderMaterial')o.receiveShadow=true});scene.add(environment);
  const fog=type!=='globe'&&type!=='seraph'?new T.FogExp2(type==='harbinger'?0x0a1613:0x140809,.018):null;
  const size=new T.Box3().setFromObject(model).getSize(new T.Vector3());const data={scene,camera,model,environment,type,key,fog,size,headlight,px:0,py:0};cache.set(type,data);return data;
 }
 function mount(){
  controller?.abort();controller=new AbortController();auto=false;state.reset();display.reset();zooming=null;arriving=null;
  views=[...document.querySelectorAll('[data-scene]')].map(el=>({el,...build(el.dataset.scene),detail:el.dataset.detail==='true',shadowDrawn:false}));
  ui={zoom:document.querySelector('[data-zoom-output]'),range:document.querySelector('[data-zoom-range]'),angle:document.querySelector('[data-angle-output]'),rotate:document.querySelector('.rotate')};
  views.forEach(v=>{v.px=0;v.py=0;v.model.rotation.set(0,0,0);if(v.model.userData.fracture)v.model.userData.fracture.value=0;
   const signal=controller.signal;
   v.el.addEventListener('pointermove',e=>{if(reduced.matches)return;const r=v.el.getBoundingClientRect();v.px=((e.clientX-r.left)/r.width-.5)*2;v.py=((e.clientY-r.top)/r.height-.5)*2},{signal});
   v.el.addEventListener('pointerleave',()=>{v.px=0;v.py=0},{signal});
   if(v.detail)bindOrbit(v.el,state,{signal,onChange:syncUI,onToggleAuto:()=>{auto=!auto},onReset:()=>{auto=false},onFullscreen:async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.fullscreenEnabled)await document.documentElement.requestFullscreen()}catch{}}});
  });syncUI();document.body.classList.add('webgl-ready');
 }
 function tick(ms){
  if(disposed)return;requestAnimationFrame(tick);if(document.hidden||ms-last<1000/(innerWidth<600?30:40))return;
  const dt=Math.min((ms-last)/1000,.06);last=ms;const t=ms*.001;
  if(auto)state.rotate(dt*.24,0);
  const damping=reduced.matches?1:1-Math.exp(-dt*13);for(const key of ['yaw','pitch','zoom','panX','panY'])display[key]+= (state[key]-display[key])*damping;
  if(ms-lastUI>100){syncUI();lastUI=ms}
  renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);
  for(const v of views){
   const r=v.el.getBoundingClientRect();if(r.bottom<=0||r.top>=innerHeight||r.width===0)continue;
   const left=Math.max(0,r.left),bottom=Math.max(0,innerHeight-r.bottom),width=Math.min(innerWidth,r.right)-left,height=Math.min(innerHeight,r.bottom)-Math.max(0,r.top);if(width<=0||height<=0)continue;
   renderer.setViewport(r.left,innerHeight-r.bottom,r.width,r.height);renderer.setScissor(left,bottom,width,height);
   v.camera.aspect=r.width/r.height;const globeView=v.type==='globe';const fit=globeView?8.6:Math.max(v.size.y,v.size.x/v.camera.aspect)*.5/Math.tan(T.MathUtils.degToRad(39/2))*1.13+v.size.z*.8;
   let approach=0,reconstruct=0;
   if(zooming?.el===v.el){const p=Math.min(1,(ms-zooming.start)/850);approach=p*p*(3-2*p);if(p===1&&!zooming.done){zooming.done=true;zooming.resolve()}}
   if(arriving&&!reduced.matches){const p=Math.min(1,(ms-arriving)/1000);reconstruct=(1-p)**3}
   if(v.model.userData.fracture)v.model.userData.fracture.value=approach*.88+reconstruct*.65;
   const distance=fit*(1-approach*.38-reconstruct*.08);
   if(v.detail){const p=orbitPosition(display,distance),target=new T.Vector3(Math.cos(display.yaw)*display.panX,display.panY-.1,-Math.sin(display.yaw)*display.panX);v.camera.position.set(p.x+target.x,p.y+target.y,p.z+target.z);v.camera.lookAt(target);v.model.rotation.set(0,0,0)}
   else{v.camera.position.set(reduced.matches?0:v.px*.4,.1+(reduced.matches?0:-v.py*.25),distance);v.camera.lookAt(0,-.1,0);const yaw=reduced.matches?-.12:v.px*.25+(globeView?t*.025:-.12);v.model.rotation.y=reduced.matches?yaw:T.MathUtils.lerp(v.model.rotation.y,yaw,.065);v.model.rotation.x=reduced.matches?0:T.MathUtils.lerp(v.model.rotation.x,v.py*.04,.06)}
   v.camera.updateProjectionMatrix();v.model.position.y=reduced.matches?0:Math.sin(t*.75+(globeView?0:2))*.085;
   v.environment.visible=v.detail;v.scene.fog=v.detail?v.fog:null;
   v.key.position.x=-5.5+(reduced.matches?0:v.px*.9);v.key.shadow.needsUpdate=!v.shadowDrawn||(v.detail&&!reduced.matches);v.shadowDrawn=true;
   v.headlight.position.copy(v.camera.position);
   if(v.detail)v.environment.userData.update?.(t,v.camera,reduced.matches);
   renderer.render(v.scene,v.camera);
  }
 }
 requestAnimationFrame(tick);
 addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();document.body.classList.remove('webgl-ready');document.body.classList.add('no-webgl')});canvas.addEventListener('webglcontextrestored',()=>location.reload());
 return {mount,setAuto:on=>{auto=on;syncUI()},zoomBy:factor=>{state.zoomBy(factor);syncUI()},setZoom:value=>{state.setZoom(value);syncUI()},rotateBy:angle=>{state.rotate(angle,0);syncUI()},arrive:()=>{arriving=performance.now()},reset:()=>{state.reset();auto=false;syncUI();if(ui.rotate){ui.rotate.querySelector('span').textContent='off'}views.forEach(v=>{v.px=v.py=0;v.key.shadow.needsUpdate=true})},approach:el=>new Promise(resolve=>{if(reduced.matches||!views.some(v=>v.el===el)){resolve();return}zooming={el,start:performance.now(),resolve,done:false};setTimeout(()=>{if(zooming?.resolve===resolve&&!zooming.done){zooming.done=true;resolve()}},1050)}),dispose:()=>{disposed=true;controller?.abort();renderer.dispose()}};
}

function globe(){const g=new T.Group();const sphere=new T.Mesh(new T.IcosahedronGeometry(2.2,3),new T.MeshStandardMaterial({color:0x100b0d,roughness:.88,metalness:.45,flatShading:true}));g.add(sphere);const grid=new T.Mesh(new T.IcosahedronGeometry(2.21,2),new T.MeshBasicMaterial({color:0x9c3b40,wireframe:true,transparent:true,opacity:.2}));g.add(grid);for(let i=0;i<3;i++){const ring=new T.Mesh(new T.TorusGeometry(2.8+i*.17,.008,4,180),new T.MeshBasicMaterial({color:0xb3474e,transparent:true,opacity:.5-i*.12}));ring.rotation.set(1.1+i*.22,.25+i*.3,.4);g.add(ring)}return g}




