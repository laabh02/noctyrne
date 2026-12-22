const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function createOrbitState(){return {yaw:0,pitch:0,zoom:1,panX:0,panY:0,rotate(x,y){this.yaw+=x;this.pitch=clamp(this.pitch+y,-1.12,1.12)},zoomBy(factor){if(Number.isFinite(factor)&&factor>0)this.zoom=clamp(this.zoom*factor,.6,2.5)},setZoom(value){if(Number.isFinite(value))this.zoom=clamp(value,.6,2.5)},pan(x,y){this.panX=clamp(this.panX+x,-3,3);this.panY=clamp(this.panY+y,-3,3)},reset(){this.yaw=this.pitch=this.panX=this.panY=0;this.zoom=1}}}
export function orbitPosition(state,distance){const radius=distance/state.zoom,c=Math.cos(state.pitch);return{x:Math.sin(state.yaw)*c*radius,y:Math.sin(state.pitch)*radius,z:Math.cos(state.yaw)*c*radius}}
export function handleOrbitKey(event,state,actions={}){
 if(event.ctrlKey||event.metaKey||event.altKey)return false;const key=event.key.toLowerCase();
 const motion={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,1],w:[0,1],arrowdown:[0,-1],s:[0,-1]}[key];
 if(motion){if(event.shiftKey)state.pan(motion[0]*.22,motion[1]*.22);else state.rotate(motion[0]*Math.PI/12,motion[1]*.12);return true}
 switch(key){case'+':case'=':case'e':state.zoomBy(1.15);return true;case'-':case'_':case'q':state.zoomBy(1/1.15);return true;case'home':case'r':state.reset();actions.reset?.();return true;case' ':actions.toggleAuto?.();return true;case'f':actions.fullscreen?.();return true;default:return false}
}
export function bindOrbit(element,state,{signal,onChange=()=>{},onToggleAuto=()=>{},onFullscreen=()=>{},onReset=()=>{}}={}){
 const points=new Map();let previous=null,pinch=null;
 const distance=()=>{const p=[...points.values()];return p.length===2?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0};
 const center=()=>{const p=[...points.values()];return{x:p.reduce((n,v)=>n+v.x,0)/p.length,y:p.reduce((n,v)=>n+v.y,0)/p.length}};
 function down(e){if(e.pointerType==='mouse'&&e.button!==0&&e.button!==2)return;element.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});element.classList.add('dragging');if(e.pointerType==='mouse')element.focus({preventScroll:true});previous={x:e.clientX,y:e.clientY,pan:e.shiftKey||e.button===2};if(points.size===2)pinch={distance:distance(),zoom:state.zoom,center:center()}}
 function move(e){if(!points.has(e.pointerId))return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===2&&pinch){const c=center();state.setZoom(pinch.zoom*distance()/Math.max(1,pinch.distance));state.pan(-(c.x-pinch.center.x)*.009,(c.y-pinch.center.y)*.009);pinch.center=c;onChange();return}if(points.size!==1||!previous)return;const dx=e.clientX-previous.x,dy=e.clientY-previous.y;if(previous.pan||e.shiftKey)state.pan(-dx*.009/state.zoom,dy*.009/state.zoom);else state.rotate(-dx*.008,dy*.006);previous.x=e.clientX;previous.y=e.clientY;onChange()}
 function up(e){points.delete(e.pointerId);pinch=null;const p=[...points.values()][0];previous=p?{...p,pan:false}:null;if(!points.size)element.classList.remove('dragging')}
 element.addEventListener('pointerdown',down,{signal});element.addEventListener('pointermove',move,{signal});element.addEventListener('pointerup',up,{signal});element.addEventListener('pointercancel',up,{signal});element.addEventListener('lostpointercapture',up,{signal});
 element.addEventListener('contextmenu',e=>e.preventDefault(),{signal});
 element.addEventListener('wheel',e=>{e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);state.zoomBy(Math.exp(-Math.max(-200,Math.min(200,delta))*.0018));onChange()},{signal,passive:false});
 const keyboard=e=>{if(handleOrbitKey(e,state,{toggleAuto:onToggleAuto,fullscreen:onFullscreen,reset:onReset})){e.preventDefault();onChange()}};
 element.addEventListener('keydown',keyboard,{signal});
 document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.target?.closest?.('a,button,input,textarea,select,[contenteditable="true"]'))return;if(element.contains(e.target))return;const rect=element.getBoundingClientRect();if(rect.top<innerHeight*.4&&rect.bottom>innerHeight*.6)keyboard(e)},{signal});
 element.addEventListener('dblclick',()=>{state.reset();onReset();onChange()},{signal});
 signal?.addEventListener('abort',()=>{for(const id of points.keys())if(element.hasPointerCapture(id))element.releasePointerCapture(id);points.clear()},{once:true});
}
