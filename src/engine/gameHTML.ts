import { MATTER_SOURCE_BASE64 } from './matterSource'

const B64 = MATTER_SOURCE_BASE64

export const GAME_HTML = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:100%;height:100%;overflow:hidden;background:#0a0a2e;touch-action:none}
canvas{display:block}
</style>
</head>
<body>
<canvas id="gc"></canvas>
<script>
(function(){
var b='${B64}';
var s=atob(b);
var a=new Uint8Array(s.length);
for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);
var src=new TextDecoder().decode(a);
var sc=document.createElement('script');
sc.textContent=src;
document.head.appendChild(sc);
try{window.ReactNativeWebView.postMessage(JSON.stringify({type:'DECODE_DONE'}));}catch(e){}
})();
<\/script>
<script>
(function(){
'use strict';

function post(d){try{if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(JSON.stringify(d));}catch(e){}}
window.onerror=function(msg,url,line){post({type:'ERR',msg,url,line});};
window.addEventListener('unhandledrejection',function(e){post({type:'ERR',msg:'Promise: '+e.reason});});

try{
post({type:'ENGINE_START'});
const {Engine,World,Bodies,Composite,Events,Runner,Body,Vector} = Matter;

// ─── ELEMENT DATA ───
const ELEMENT_DATA = {
  H:{label:'H',color:'#FFFFFF',radius:14,gColor:'#FFFFFF'},
  He:{label:'He',color:'#FFD700',radius:18,gColor:'#FFD700'},
  C:{label:'C',color:'#555555',radius:22,gColor:'#555555'},
  O:{label:'O',color:'#4488FF',radius:26,gColor:'#4488FF'},
  Ne:{label:'Ne',color:'#FF4444',radius:30,gColor:'#FF4444'},
  Si:{label:'Si',color:'#8888AA',radius:34,gColor:'#8888AA'},
  Fe:{label:'Fe',color:'#CC6633',radius:38,gColor:'#CC6633'},
};
const FUSION_MATRIX = {
  'H-H':'He','He-He':'C','C-He':'O','O-He':'Ne','Ne-He':'Si','Si-Si':'Fe'
};
const KEYS = Object.keys(ELEMENT_DATA);
const SPAWN_WEIGHTS = [40,25,15,10,6,3,0];

// ─── CANVAS ───
const canvas=document.getElementById('gc');
const ctx=canvas.getContext('2d');
const dpr=window.devicePixelRatio||1;
function setBaseSize(){
  const w=window.innerWidth, h=window.innerHeight;
  canvas.width=w*dpr; canvas.height=h*dpr;
  canvas.style.width=w+'px'; canvas.style.height=h+'px';
  ctx.setTransform(dpr,0,0,dpr,0,0);
  W=w; H=h;
  BASE_LEFT=PAD; BASE_RIGHT=W-PAD;
  CONTAINER_TOP=80; CONTAINER_BOTTOM=H-PAD;
  CONTAINER_H=CONTAINER_BOTTOM-CONTAINER_TOP;
  WALL_T=15;
}
let W,H,BASE_LEFT,BASE_RIGHT,PAD=10,CONTAINER_LEFT,CONTAINER_RIGHT,CONTAINER_TOP,CONTAINER_BOTTOM,CONTAINER_W,CONTAINER_H,WALL_T,OVERFLOW_Y,MID_X;

// ─── STATE ───
let score=0, gameOver=false, overflowStart=null, ironCount=0, totalIron=0, shrinkLevel=0;
const OVERFLOW_MS=3000, SHRINK_AT=10, SHRINK_FACTOR=0.85;

function updateContainer(){
  const shrink=Math.pow(SHRINK_FACTOR,shrinkLevel);
  const cw=(BASE_RIGHT-BASE_LEFT)*shrink;
  const cx=(BASE_LEFT+BASE_RIGHT)/2;
  CONTAINER_LEFT=cx-cw/2;
  CONTAINER_RIGHT=cx+cw/2;
  CONTAINER_W=CONTAINER_RIGHT-CONTAINER_LEFT;
  OVERFLOW_Y=CONTAINER_TOP+20;
  MID_X=(CONTAINER_LEFT+CONTAINER_RIGHT)/2;
}

function resize(){
  setBaseSize();
  updateContainer();
}
resize();
window.addEventListener('resize',resize);

// ─── PHYSICS ───
const engine=Engine.create({gravity:{x:0,y:1.5}});
const world=engine.world;

function wall(x,y,w,h){
  return Bodies.rectangle(x,y,w,h,{isStatic:true,friction:0.3,restitution:0.1});
}
function rebuildWalls(){
  Composite.remove(world,window._walls||[],true);
  const ws=[
    wall(MID_X,CONTAINER_TOP-150,CONTAINER_W+WALL_T*2,WALL_T),
    wall(CONTAINER_LEFT-WALL_T/2,(CONTAINER_TOP+CONTAINER_BOTTOM)/2,WALL_T,CONTAINER_H+WALL_T*2),
    wall(CONTAINER_RIGHT+WALL_T/2,(CONTAINER_TOP+CONTAINER_BOTTOM)/2,WALL_T,CONTAINER_H+WALL_T*2),
    wall(MID_X,CONTAINER_BOTTOM+WALL_T/2,CONTAINER_W+WALL_T*2,WALL_T),
  ];
  window._walls=ws;
  Composite.add(world,ws);
}
rebuildWalls();
window.addEventListener('resize',()=>{resize();rebuildWalls();});
function createEl(x,y,id){
  const d=ELEMENT_DATA[id];
  const b=Bodies.circle(x,y,d.radius,{
    restitution:0.15,friction:0.5,density:0.001+d.radius*5e-5,
    render:{fillStyle:d.color},
  });
  b.elId=id; b.elData=d;
  Composite.add(world,b);
  return b;
}

function fuseProduct(a,b){
  const k=a+'-'+b;
  return FUSION_MATRIX[k]||FUSION_MATRIX[b+'-'+a]||null;
}

// ─── SHRINK ───
function triggerShrink(){
  shrinkLevel++;
  ironCount=0;
  updateContainer();
  rebuildWalls();
  post({type:'SHRINK',shrinkLevel});
}

// ─── COLLISIONS ───
Events.on(engine,'collisionStart',function(ev){
  if(gameOver)return;
  for(const pair of ev.pairs){
    const {bodyA:a,bodyB:b}=pair;
    if(!a.elId||!b.elId)continue;
    if(a.elId==='Fe'&&b.elId==='Fe'){
      Composite.remove(world,a); Composite.remove(world,b);
      score+=50;
      post({type:'IRON_ANNIHILATED',score});
      post({type:'IRON_COUNT',count:ironCount,shrinkLevel});
      continue;
    }
    const pid=fuseProduct(a.elId,b.elId);
    if(!pid)continue;
    const mx=(a.position.x+b.position.x)/2;
    const my=(a.position.y+b.position.y)/2;
    Composite.remove(world,a); Composite.remove(world,b);
    const nb=createEl(mx,my,pid);
    Body.setVelocity(nb,{x:0,y:0});
    const bonus=ELEMENT_DATA[pid].radius*10;
    score+=Math.round(bonus);
    post({type:'FUSION',elementId:pid,score});
    if(pid==='Fe'){
      ironCount++; totalIron++;
      post({type:'IRON_COUNT',count:ironCount,shrinkLevel});
      if(ironCount>=SHRINK_AT)triggerShrink();
    }
  }
});

// ─── DROP ───
function randSpawn(){
  const tot=SPAWN_WEIGHTS.reduce((a,b)=>a+b,0);
  let r=Math.random()*tot;
  for(let i=0;i<KEYS.length;i++){r-=SPAWN_WEIGHTS[i];if(r<=0)return KEYS[i];}
  return 'H';
}
function drop(x){
  if(gameOver)return;
  const id=randSpawn();
  x=Math.max(CONTAINER_LEFT+5,Math.min(CONTAINER_RIGHT-5,x));
  createEl(x,CONTAINER_TOP+5,id);
}
function dropSpecific(x,id){
  if(gameOver)return;
  x=Math.max(CONTAINER_LEFT+5,Math.min(CONTAINER_RIGHT-5,x));
  createEl(x,CONTAINER_TOP+5,id);
}

// ─── TOUCH ───
canvas.addEventListener('touchstart',function(e){
  e.preventDefault();
  if(gameOver){restart();return;}
  const t=e.touches[0];
  if(t)drop(t.clientX);
},{passive:false});
canvas.addEventListener('mousedown',function(e){
  if(gameOver){restart();return;}
  drop(e.clientX);
});

// ─── OVERFLOW ───
function checkOverflow(){
  let anyAbove=false;
  for(const b of Composite.allBodies(world)){
    if(b.elId&&b.position.y<OVERFLOW_Y&&Math.abs(b.velocity.y)<0.5){anyAbove=true;break;}
  }
  if(anyAbove&&gameOver)return;
  if(anyAbove){
    if(!overflowStart)overflowStart=Date.now();
    else if(Date.now()-overflowStart>OVERFLOW_MS)triggerGO('overflow');
  }else overflowStart=null;
}

function triggerGO(reason){
  if(gameOver)return;
  gameOver=true;
  post({type:'GAME_OVER',reason,score,ironCount:totalIron});
}

// ─── BRIDGE ───
function post(d){try{if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(JSON.stringify(d));}catch(e){}}
window.__drop=function(x){drop(x);};
window.__dropSpecific=function(x,id){dropSpecific(x,id);};
window.__restart=function(){restart();};

// ─── RESTART ───
function restart(){
  const bs=Composite.allBodies(world).filter(b=>b.elId);
  for(const b of bs)Composite.remove(world,b);
  score=0; gameOver=false; overflowStart=null; ironCount=0; totalIron=0; shrinkLevel=0;
  updateContainer();
  rebuildWalls();
  post({type:'RESTARTED'});
}

// ─── RENDER ───
function render(){
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#0a0a2e'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#1a1a3e';
  ctx.beginPath();
  try{ctx.roundRect(CONTAINER_LEFT,CONTAINER_TOP,CONTAINER_W,CONTAINER_H,8);}catch(e){ctx.rect(CONTAINER_LEFT,CONTAINER_TOP,CONTAINER_W,CONTAINER_H);}
  ctx.fill();
  ctx.strokeStyle='#334'; ctx.lineWidth=2;
  ctx.stroke();
  ctx.strokeStyle='#ff444488'; ctx.lineWidth=2; ctx.setLineDash([5,5]);
  ctx.beginPath(); ctx.moveTo(CONTAINER_LEFT,OVERFLOW_Y); ctx.lineTo(CONTAINER_RIGHT,OVERFLOW_Y); ctx.stroke();
  ctx.setLineDash([]);
  for(const b of Composite.allBodies(world)){
    if(!b.elId)continue;
    const d=b.elData, p=b.position, r=d.radius;
    const grd=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r*1.5);
    grd.addColorStop(0,d.color+'44'); grd.addColorStop(1,d.color+'00');
    ctx.fillStyle=grd;
    ctx.beginPath(); ctx.arc(p.x,p.y,r*1.5,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=d.color;
    ctx.beginPath(); ctx.arc(p.x,p.y,r,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=2;
    ctx.stroke();
    ctx.fillStyle='#000'; ctx.font='bold '+Math.max(10,r*0.8)+'px monospace';
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(d.label,p.x,p.y);
  }
  ctx.fillStyle='#fff'; ctx.font='bold 18px monospace'; ctx.textAlign='left'; ctx.textBaseline='top';
  ctx.fillText('Mass: '+score,10,10);
  ctx.fillStyle='#FFD700'; ctx.font='12px monospace'; ctx.textAlign='right';
  ctx.fillText('Stage '+shrinkLevel,W-10,16);
  if(ironCount>0){
    ctx.fillStyle='#CC6633'; ctx.font='14px monospace';
    ctx.fillText('Fe: '+ironCount+' / '+SHRINK_AT,10,36);
  }
  if(gameOver){
    ctx.fillStyle='rgba(0,0,0,0.8)'; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#ff6644'; ctx.font='bold 36px monospace'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText('SUPERNOVA',W/2,H/2-40);
    ctx.fillStyle='#fff'; ctx.font='18px monospace';
    ctx.fillText('Core Collapse',W/2,H/2+10);
    ctx.fillStyle='#ccc'; ctx.font='14px monospace';
    ctx.fillText('Final Mass: '+score, W/2, H/2+50);
  }
}

// ─── PASSIVE FUSION ───
let passiveFuseTick=0;
function checkPassiveFusion(){
  const bodies=Composite.allBodies(world).filter(b=>b.elId);
  for(let i=0;i<bodies.length;i++){
    const a=bodies[i];
    for(let j=i+1;j<bodies.length;j++){
      const b=bodies[j];
      if(!a.elId||!b.elId||Composite.get(world,a)===null||Composite.get(world,b)===null)continue;
      if(a.elId==='Fe'&&b.elId==='Fe'){
        Composite.remove(world,a); Composite.remove(world,b);
        score+=50;
        post({type:'IRON_ANNIHILATED',score});
        post({type:'IRON_COUNT',count:ironCount,shrinkLevel});
        break;
      }
      const pid=fuseProduct(a.elId,b.elId);
      if(!pid)continue;
      const dx=a.position.x-b.position.x;
      const dy=a.position.y-b.position.y;
      const dist=Math.sqrt(dx*dx+dy*dy);
      if(dist<(a.elData.radius+b.elData.radius)*0.85){
        const mx=(a.position.x+b.position.x)/2;
        const my=(a.position.y+b.position.y)/2;
        Composite.remove(world,a); Composite.remove(world,b);
        const nb=createEl(mx,my,pid);
        Body.setVelocity(nb,{x:0,y:0});
        const bonus=ELEMENT_DATA[pid].radius*10;
        score+=Math.round(bonus);
        post({type:'FUSION',elementId:pid,score});
        if(pid==='Fe'){
          ironCount++; totalIron++;
          post({type:'IRON_COUNT',count:ironCount,shrinkLevel});
          if(ironCount>=SHRINK_AT)triggerShrink();
        }
        break;
      }
    }
  }
}

// ─── LOOP ───
function loop(){
  if(!gameOver){
    checkOverflow();
    passiveFuseTick++;
    if(passiveFuseTick%10===0)checkPassiveFusion();
  }
  Engine.update(engine,1000/60);
  render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Notify ready
post({type:'READY',shrinkLevel});

}catch(e){
post({type:'ERR',msg:e.message,stack:e.stack});
}
})();
<\/script>
</body>
</html>`
