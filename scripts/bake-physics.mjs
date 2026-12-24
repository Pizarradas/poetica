import RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';
import {font,horno,id,datos} from './poema-node.mjs';
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js';
import {writeFileSync} from 'node:fs';
import {createMachinePath,radius,letterStream,glyphSize,glyphDepth,glyphBevel,releaseTime,selection,createBranches,branchStart,travelTime,approachTime,clipDuration} from '../src/machine-path.js';
await RAPIER.init();
const path=createMachinePath(),fps=30,stepsPerFrame=4,dt=1/(fps*stepsPerFrame),duration=clipDuration,frames=duration*fps+1;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),q=new THREE.Quaternion();
const start=path.getPointAt(0),tangent=path.getTangentAt(0),end=path.getPointAt(1);
const baseSide=V(0,0,1).cross(tangent).normalize(),baseOther=tangent.clone().cross(baseSide).normalize();
const branches=createBranches(path);const routes=[path,...branches];
const wallMeshes=routes.map((r,i)=>new THREE.TubeGeometry(r,i?90:220,radius,32,false));
const groups=(membership,filter)=>(membership<<16)|filter;
const letterGroup=g=>groups(1,1|(2<<g));
{const family=id;
 const world=new RAPIER.World({x:0,y:-9.81,z:0});world.timestep=dt;
 const events=new RAPIER.EventQueue(true);
 const walls=wallMeshes.map((g,i)=>world.createCollider(RAPIER.ColliderDesc.trimesh(new Float32Array(g.attributes.position.array),new Uint32Array(g.index.array)).setCollisionGroups(groups(2<<i,1)).setFriction(.14).setRestitution(.10).setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS)));
 const wallHandles=new Set(walls.map(w=>w.handle));
 const letters=letterStream.map((ch,i)=>{
  const geometry=new TextGeometry(ch,{font,size:glyphSize,depth:glyphDepth,curveSegments:5,bevelEnabled:true,bevelSegments:1,bevelSize:glyphBevel,bevelThickness:glyphBevel});geometry.computeBoundingBox();const b=geometry.boundingBox,center=b.getCenter(V());
  geometry.translate(-center.x,-center.y,-center.z+.0);
  const pts=geometry.attributes.position.array;
  const desc=RAPIER.ColliderDesc.convexHull(new Float32Array(pts));
  if(!desc)throw Error('Missing hull '+ch);
  // A staggered three-dimensional cloud converges to the mouth.
  const a=i*2.39996,rr=.10+(i%5)*.057;
  const startPos=start.clone().addScaledVector(tangent,-(.58+(i%5)*.047)).addScaledVector(baseSide,Math.cos(a)*rr).addScaledVector(baseOther,Math.sin(a)*rr);
  const rot=new THREE.Quaternion().setFromEuler(new THREE.Euler((i%5-2)*.22,(i%7-3)*.35,i*.37));
  return {ch,i,gate:selection[i].gate,route:0,geometry,desc,startPos,rot,release:releaseTime(i),body:null,collider:null,finished:false,arrived:false,exitFrame:-1,gateFrame:-1};
 });
 const data=[],stats={wallContacts:0,letterContacts:0,arrivals:0,discarded:[0,0]};
 function targetFor(l,age){
  const approach=approachTime,travel=travelTime;
  if(age<approach)return l.startPos.clone().lerp(start,Math.max(0,age/approach));
  const s=(age-approach)/travel;
  let route=path,u=s;
  if(l.gate&&s>=branchStart[l.gate-1]){
   route=branches[l.gate-1];u=(s-branchStart[l.gate-1])*path.getLength()/route.getLength();
  }
  if(u>1)return route.getPointAt(1).addScaledVector(route.getTangentAt(1),Math.min(u-1,.30)*route.getLength());
  // A modest lane offset spreads the moving stream without prescribing poses.
  const point=route.getPointAt(u),t=route.getTangentAt(u),side=V(0,0,1).cross(t).normalize(),other=t.clone().cross(side);
  const a=l.i*2.39996+Math.sin(s*9+l.i)*.4, r=.13*Math.sin(Math.PI*u);
  return point.addScaledVector(side,Math.cos(a)*r).addScaledVector(other,Math.sin(a)*r);
 }
 for(let frame=-Math.ceil(.65*fps);frame<frames;frame++){
  // store each pose before stepping, fixed timestep.
  if(frame>=0)for(const l of letters){
   const b=l.body,pos=b?b.translation():l.startPos,rot=b?b.rotation():l.rot;
   data.push(+pos.x.toFixed(4),+pos.y.toFixed(4),+pos.z.toFixed(4),+rot.x.toFixed(4),+rot.y.toFixed(4),+rot.z.toFixed(4),+rot.w.toFixed(4),b&&!l.finished?1:0);
  }
  for(let sub=0;sub<stepsPerFrame;sub++){
   const now=(frame*stepsPerFrame+sub)*dt;
   for(const l of letters){
    const age=now-l.release;if(age<0||l.finished)continue;
    if(!l.body){
     l.body=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(l.startPos.x,l.startPos.y,l.startPos.z).setRotation(l.rot).setLinearDamping(.28).setAngularDamping(.95).setCcdEnabled(true).setLinvel(tangent.x*1.25,tangent.y*1.25,tangent.z*1.25).setAngvel({x:((l.i%3)-1)*1.1,y:.3+(l.i%7)*.18,z:((l.i%5)-2)*.65}));
     l.collider=world.createCollider(l.desc.setCollisionGroups(letterGroup(0)).setDensity(1.0).setFriction(.23).setRestitution(.12).setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS),l.body);
    }
    const b=l.body,pos=V(b.translation().x,b.translation().y,b.translation().z),vel=V(b.linvel().x,b.linvel().y,b.linvel().z);
    const s=(age-approachTime)/travelTime;
    if(l.gate&&!l.route&&s>=branchStart[l.gate-1]){l.route=l.gate;l.gateFrame=Math.max(0,frame);l.collider.setCollisionGroups(letterGroup(l.route));}
    const target=targetFor(l,age),ahead=targetFor(l,age+dt),desired=ahead.sub(target).divideScalar(dt);
    // Powered flow guides the letters along the tube. Contact dynamics remain Rapier's.
    const acceleration=target.clone().sub(pos).multiplyScalar(22).add(desired.sub(vel).multiplyScalar(8)).add(V(0,.7,0)).clampLength(0,48);
    const force=acceleration.multiplyScalar(b.mass());
    b.resetForces(true);b.addForce(force,true);
    const route=routes[l.route],tip=route.getPointAt(1),tangentEnd=route.getTangentAt(1);
    const expected=l.route?approachTime+travelTime*(branchStart[l.route-1]+route.getLength()/path.getLength()):approachTime+travelTime;
    if(age>expected-.38&&pos.clone().sub(tip).dot(tangentEnd)>.13&&pos.distanceTo(tip)<.85){
     l.arrived=true;if(l.route)stats.discarded[l.route-1]++;else stats.arrivals++;
     l.exitFrame=Math.max(0,frame);l.finished=true;world.removeRigidBody(b);l.body=null;
    }else if(age>expected+1.4){l.finished=true;world.removeRigidBody(b);l.body=null;}
   }
   world.step(events);
   // Limit extreme impact-induced tumbling while retaining collisional rotation.
   for(const l of letters)if(l.body){const a=l.body.angvel(),speed=Math.hypot(a.x,a.y,a.z);
    if(speed>10){const k=10/speed;l.body.setAngvel({x:a.x*k,y:a.y*k,z:a.z*k},true);}
   }
   events.drainCollisionEvents((h1,h2,started)=>{if(!started)return;if(wallHandles.has(h1)||wallHandles.has(h2))stats.wallContacts++;else stats.letterContacts++;});
  }
 }
 if(stats.arrivals!==selection.filter(x=>!x.gate).length||stats.discarded[0]!==selection.filter(x=>x.gate===1).length||stats.discarded[1]!==selection.filter(x=>x.gate===2).length)throw Error(family+' arrival count '+JSON.stringify(stats));
 const result={family,semilla:datos.semilla,fps,frames,count:letterStream.length,duration,stats,exits:letters.map(l=>({frame:l.exitFrame,gateFrame:l.gateFrame,gate:l.gate})),data};
 writeFileSync(horno+'tubo.json',JSON.stringify(result));console.log(family,stats);
 world.free();events.free();
}
