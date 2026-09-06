/* TokenMaker solid construction. All face coordinates and dimensions are mm. */
(function(){
'use strict';
const D=window.STLGenerator.__debug;
const add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]);
const mul=(a,s)=>a.map(x=>x*s), dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>mul(a,1/(Math.hypot(...a)||1));
const avg=a=>a.reduce(add,[0,0,0]).map(x=>x/a.length);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function area(poly){return poly.reduce((s,p,i)=>{const q=poly[(i+1)%poly.length];return s+p[0]*q[1]-p[1]*q[0];},0)/2;}
function ccw(poly){return area(poly)<0?poly.slice().reverse():poly.slice();}
function inside(q,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
 const a=poly[i],b=poly[j];if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;
}return yes;}
function inset(poly,d){
 poly=ccw(poly);if(d<=0)return poly;
 const out=[];for(let i=0;i<poly.length;i++){
  const p=poly[(i+poly.length-1)%poly.length],q=poly[i],r=poly[(i+1)%poly.length];
  const a=norm(sub(q,p)),b=norm(sub(r,q)),n1=[-a[1],a[0]],n2=[-b[1],b[0]],den=1+dot(n1,n2);
  if(den<1e-7)throw new Error('El borde contiene un ángulo demasiado cerrado.');
  out.push(add(q,mul(add(n1,n2),d/den)));
 }return out;
}
function frame(pts,kind,index){
 const c=avg(pts),n=norm(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])));
 let v;
 if(kind==='d10'){
  // Every kite uses the pole as its top, independent of vertex-list ordering.
  const pole=pts.reduce((a,b)=>Math.abs(a[2])>Math.abs(b[2])?a:b);
  v=norm(sub(pole,c));
 }else if(pts.length===3||pts.length===5){v=norm(sub(pts[0],c));}
 else {const edge=norm(sub(pts[1],pts[0]));v=norm(cross(n,edge));}
 const u=norm(cross(v,n));v=norm(cross(n,u));
 const polygon=ccw(pts.map(p=>[dot(sub(p,c),u),dot(sub(p,c),v)]));
 return {id:index,c,n,u,v,polygon};
}
function flatPolygon(state){const p=state.params;return ccw(D.regularShapePolygon(state.flatShape,{radius:(p.diameter??40)/2,width:['square','free'].includes(state.flatShape)?(p.diameter??40):(p.width??48),height:state.flatShape==='free'?(p.diameter??40):(p.height??32),edgePattern:p.edgePattern,edgeFrequency:p.edgeFrequency,edgeDepth:p.edgeDepth}));}
function descriptors(state){
 let faces,poly=null;const p=state.params;
 if(state.kind==='dice'){
  poly=D.buildBasePolyhedron(state.pieceType,p.diceSize??32);
  faces=poly.faces.map((f,i)=>frame(f.map(j=>poly.verts[j]),state.pieceType,i));
 }else{
  const polygon=flatPolygon(state);faces=[{id:0,c:[0,0,0],u:[1,0,0],v:[0,1,0],n:[0,0,1],polygon}];
  if(state.flatSides===2)faces.push({id:1,c:[0,0,-(p.thickness??3)],u:[1,0,0],v:[0,-1,0],n:[0,0,-1],polygon:ccw(polygon.map(q=>[q[0],-q[1]]))});
 }
 for(const f of faces){
  const radius=Math.min(...f.polygon.map((q,i)=>{const r=f.polygon[(i+1)%f.polygon.length];return Math.abs(q[0]*r[1]-q[1]*r[0])/Math.hypot(r[0]-q[0],r[1]-q[1]);}));
  f.bevel=clamp(Number(p.shapeBevel)||0,0,Math.max(0,radius*.32));
  if(state.kind!=='dice')f.bevel=Math.min(f.bevel,(p.thickness??3)*.3);
  f.margin=Math.max(.12,radius*.05)+f.bevel;
  const isConvex=f.polygon.every((q,i)=>{const b=f.polygon[(i+1)%f.polygon.length],c=f.polygon[(i+2)%f.polygon.length];return (b[0]-q[0])*(c[1]-b[1])-(b[1]-q[1])*(c[0]-b[0])>=-1e-8;});
  f.safe=isConvex?inset(f.polygon,f.margin):f.polygon;
  f.extent=Math.max(...f.polygon.flat().map(Math.abs))*2*1.06;
  f.box={minX:-f.extent/2,maxX:f.extent/2,minY:-f.extent/2,maxY:f.extent/2,w:f.extent,h:f.extent};
  f.convex=isConvex;
 }
 return {faces,poly};
}
function trace(ctx,polygon,extent,size){ctx.beginPath();polygon.forEach((q,i)=>{const x=(q[0]/extent+.5)*size,y=(.5-q[1]/extent)*size;i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.closePath();}
function renderSource(face,desc,size){
 const canvas=D.makeCanvas(size),ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.clearRect(0,0,size,size);
 if(face.sourceType==='empty'||(face.sourceType==='text'&&!String(face.text??'').trim()))return canvas;
 if(face.sourceType==='image'&&!face.image)return canvas;
 const raw=D.makeCanvas(size),r=raw.getContext('2d',{willReadFrequently:true});
 const isImage=face.sourceType==='image'&&face.image;
 if(isImage){const s=.94*size/Math.max(face.image.width,face.image.height);r.drawImage(face.image,(size-face.image.width*s)/2,(size-face.image.height*s)/2,face.image.width*s,face.image.height*s);}
 else if(face.sourceType==='icon'){r.translate(size/2,size/2);D.drawIcon(r,face.icon,size*.8);}
 else {
  const lines=String(face.text??'').split(/\r?\n/),font=face.font||'Arial, sans-serif';
  let height=size*.56;r.font=`900 ${height}px ${font}`;
  const width=Math.max(1,...lines.map(line=>r.measureText(line).width));
  height*=Math.min(1,size*.86/width,size*.86/(height*1.2*lines.length));
  r.fillStyle='white';r.textAlign='center';r.textBaseline='middle';r.font=`900 ${height}px ${font}`;
  lines.forEach((line,i)=>r.fillText(line,size/2,size/2+(i-(lines.length-1)/2)*height*1.2));
 }
 const pix=r.getImageData(0,0,size,size).data;let minX=size,minY=size,maxX=-1,maxY=-1;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const j=(y*size+x)*4;if(pix[j+3]>20&&(isImage||pix[j]+pix[j+1]+pix[j+2]>60)){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}}
 if(maxX<minX)return canvas;
 const w=maxX-minX+1,h=maxY-minY+1;
 const corners=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
 let lo=0,hi=desc.extent/Math.max(w,h);for(let i=0;i<32;i++){const mid=(lo+hi)/2;if(corners.every(q=>inside(mul(q,mid),desc.safe)))lo=mid;else hi=mid;}
 const fit=lo*.97*size/desc.extent;
 ctx.save();trace(ctx,desc.safe,desc.extent,size);ctx.clip();
 // Black background belongs only to the physical face; transparent pixels never invert into material outside it.
 ctx.fillStyle='black';ctx.fillRect(0,0,size,size);
 ctx.translate(size/2+(face.offsetX??0)*size*.4,size/2+(face.offsetY??0)*size*.4);
 ctx.rotate((face.rotation??0)*Math.PI/180);
 const s=fit*(face.scale??1);ctx.scale(s*(face.flipX?-1:1),s*(face.flipY?-1:1));
 ctx.drawImage(raw,-(minX+maxX+1)/2,-(minY+maxY+1)/2);ctx.restore();return canvas;
}
function sample(proc,n){
 const gray=new Float32Array(n*n),alpha=new Float32Array(n*n),s=proc.size;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const fx=(x+.5)*s/n-.5,fy=(y+.5)*s/n-.5,x0=clamp(Math.floor(fx),0,s-1),y0=clamp(Math.floor(fy),0,s-1),x1=Math.min(s-1,x0+1),y1=Math.min(s-1,y0+1),tx=clamp(fx-x0),ty=clamp(fy-y0);
  const ids=[y0*s+x0,y0*s+x1,y1*s+x0,y1*s+x1],weights=[(1-tx)*(1-ty),tx*(1-ty),(1-tx)*ty,tx*ty];
  for(let j=0;j<4;j++){gray[y*n+x]+=proc.gray[ids[j]]*weights[j];alpha[y*n+x]+=proc.alpha[ids[j]]*weights[j];}
 }return {gray,alpha,size:n};
}
function matrix(f,z=0){const c=add(f.c,mul(f.n,z));return [...f.u,0,...f.v,0,...f.n,0,...c,1];}
function roundedDicePoints(poly,faces,width,segments){
 // Offset the supporting planes inward, then sample the spherical normal cone
 // at each vertex. The convex hull is an inscribed rounded solid with flat faces.
 const distance=Math.min(...faces.map(f=>dot(f.n,f.c))),edges=new Map();let maxTan=0;
 poly.faces.forEach((ids,fi)=>ids.forEach((a,j)=>{const b=ids[(j+1)%ids.length],key=[a,b].sort((x,y)=>x-y).join(',');if(edges.has(key)){const n=faces[edges.get(key)].n;maxTan=Math.max(maxTan,Math.tan(Math.acos(clamp(dot(n,faces[fi].n),-1,1))/2));}else edges.set(key,fi);}));
 const radius=Math.min(width/Math.max(maxTan,1e-6),distance*.45),points=[];
 poly.verts.forEach((vertex,vi)=>{
  const center=mul(vertex,1-radius/distance),ns=poly.faces.flatMap((ids,i)=>ids.includes(vi)?[faces[i].n]:[]),axis=norm(avg(ns));
  const u=norm(sub(ns[0],mul(axis,dot(ns[0],axis)))),v=cross(axis,u);
  ns.sort((a,b)=>Math.atan2(dot(a,v),dot(a,u))-Math.atan2(dot(b,v),dot(b,u)));
  ns.forEach((a,j)=>{const b=ns[(j+1)%ns.length];for(let x=0;x<=segments;x++)for(let y=0;y<=segments-x;y++){
   const direction=norm(add(mul(axis,1-(x+y)/segments),add(mul(a,x/segments),mul(b,y/segments))));points.push(add(center,mul(direction,radius)));
  }});
 });return points;
}
function binarySTL(mesh){
 const count=mesh.indices.length/3,buffer=new ArrayBuffer(84+count*50),v=new DataView(buffer);v.setUint32(80,count,true);
 for(let t=0;t<count;t++){let off=84+t*50;const p=mesh.indices.slice(t*3,t*3+3).map(i=>mesh.positions.slice(i*3,i*3+3));const n=norm(cross(sub(p[1],p[0]),sub(p[2],p[0])));for(const q of [n,...p])for(const x of q){v.setFloat32(off,x,true);off+=4;}}
 return buffer;
}
function inspect(mesh){
 const p=mesh.positions,idx=mesh.indices,edges=new Map(),incident=Array.from({length:p.length/3},()=>[]),issues=[];let volume=0,degenerate=0,invalid=0;
 if(!idx.length||!p.length)issues.push('La malla está vacía');
 if(p.length%3||idx.length%3||p.some(x=>!Number.isFinite(x)))invalid++;
 for(let t=0;t<idx.length;t+=3){const ids=idx.slice(t,t+3);if(ids.some(i=>!Number.isInteger(i)||i<0||i>=p.length/3)){invalid++;continue;}
  const pts=ids.map(i=>p.slice(i*3,i*3+3)),n=cross(sub(pts[1],pts[0]),sub(pts[2],pts[0]));if(Math.hypot(...n)<1e-12)degenerate++;volume+=dot(pts[0],cross(pts[1],pts[2]))/6;
  for(let j=0;j<3;j++){const a=ids[j],b=ids[(j+1)%3],key=a<b?a+','+b:b+','+a;let e=edges.get(key);if(!e){e={count:0,dir:0,tri:[]};edges.set(key,e);}e.count++;e.dir+=a<b?1:-1;e.tri.push(t/3);incident[a].push(t/3);}
 }
 let boundary=0,nonManifold=0,winding=0;const adjacent=Array.from({length:idx.length/3},()=>[]);
 for(const e of edges.values()){if(e.count===1)boundary++;if(e.count>2)nonManifold++;if(e.count===2){if(e.dir)winding++;adjacent[e.tri[0]].push(e.tri[1]);adjacent[e.tri[1]].push(e.tri[0]);}}
 let badVertices=0;for(const ts of incident){if(ts.length<2)continue;const allowed=new Set(ts),seen=new Set([ts[0]]),queue=[ts[0]];while(queue.length){for(const t of adjacent[queue.pop()])if(allowed.has(t)&&!seen.has(t)){seen.add(t);queue.push(t);}}if(seen.size!==allowed.size)badVertices++;}
 let components=0;const seen=new Set();for(let t=0;t<adjacent.length;t++)if(!seen.has(t)){components++;const q=[t];seen.add(t);while(q.length)for(const x of adjacent[q.pop()])if(!seen.has(x)){seen.add(x);q.push(x);}}
 if(invalid)issues.push('Coordenadas o índices inválidos');if(degenerate)issues.push(`${degenerate} triángulos degenerados`);if(boundary)issues.push(`${boundary} aristas abiertas`);if(nonManifold||badVertices)issues.push('Conectividad no manifold');if(winding)issues.push(`${winding} aristas con orientación incorrecta`);if(idx.length&&volume<=0)issues.push('Volumen no positivo');
 return {ok:!issues.length,issues,q:{boundaryEdges:boundary,nonManifoldEdges:nonManifold,inconsistentWindingEdges:winding,nonManifoldVertices:badVertices,degenerate,invalid,components,signedVolume:volume,longEdges:0}};
}
const api={descriptors,renderSource,trace,inspect,binarySTL,version:'solid-1'};
api.renderMesh=function(mesh){
 const out={positions:[],indices:[],normals:[]};
 for(let i=0;i<mesh.indices.length;i+=3){const pts=mesh.indices.slice(i,i+3).map(j=>mesh.positions.slice(j*3,j*3+3)),n=norm(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])));for(const p of pts){out.indices.push(out.positions.length/3);out.positions.push(...p);out.normals.push(...n);}}
 return out;
};
api.WorkerClient=class{
 constructor(){this.worker=null;this.pending=null;this.id=0;}
 cancel(){if(this.worker){this.worker.terminate();this.worker=null;}if(this.pending){this.pending.reject(Object.assign(new Error('Construcción cancelada'),{name:'AbortError'}));this.pending=null;}}
 build(state,processed,resolution){
  this.cancel();const id=++this.id;
  if(!window.Worker||!window.TokenGeometryWorkerSource)return Promise.resolve(api.build(state,processed,resolution));
  const blob=new Blob([window.TokenGeometryWorkerSource],{type:'text/javascript'}),url=URL.createObjectURL(blob);
  try{this.worker=new Worker(url);}finally{URL.revokeObjectURL(url);}
  const snapshot={...state,params:{...state.params},faces:state.faces.map(f=>({...f,image:null,processing:{...f.processing}}))};
  const samples=processed.map(p=>p?{size:p.size,gray:p.gray,alpha:p.alpha,threshold:p.threshold}:null);
  return new Promise((resolve,reject)=>{this.pending={resolve,reject};this.worker.onmessage=({data})=>{if(data.id!==id)return;this.pending=null;this.worker.terminate();this.worker=null;if(data.error)reject(new Error(data.error));else{const mesh=Object.assign(new D.MeshData(),data.mesh);resolve(mesh);}};this.worker.onerror=e=>{this.pending=null;this.worker.terminate();this.worker=null;reject(new Error(e.message||'Error de cálculo en segundo plano'));};this.worker.postMessage({id,state:snapshot,processed:samples,resolution});});
 }
};
window.TokenGeometry=api;
window.TokenGeometryReady=window.TokenManifoldReady.then(M=>{
 api.kernel=M;
 api.build=function(state,processed,wanted){
  const owned=[];const own=x=>{owned.push(x);return x;};const {Manifold:S,CrossSection:C,Mesh}=M;
  const p=state.params,{faces,poly}=descriptors(state),notes=[],info=[];
  const cs=loops=>own(new C(loops,'EvenOdd'));
  const move=(solid,f,z=0)=>own(solid.transform(matrix(f,z)));
  const extrude=(section,h)=>own(section.extrude(h));
  function contour(proc,n,threshold){
   const sam=sample(proc,n),mask=new Uint8Array(n*n),scalar=new Float32Array(n*n);
   for(let i=0;i<mask.length;i++){scalar[i]=sam.alpha[i]>.05?sam.gray[i]:0;mask[i]=scalar[i]>=threshold?1:0;}
   return D.extractBoundaryLoops(mask,n,scalar,threshold);
  }
  function sectionAt(proc,f,n,threshold,settings=p){
   const loops=contour(proc,n,threshold).map(loop=>loop.map(q=>[(q[0]/n-.5)*f.extent,(.5-q[1]/n)*f.extent]));
   if(!loops.length)return null;
   const options={contourSmooth:(settings.contourSmooth??0)/100,cornerPreserve:(settings.cornerPreserve??90)/100,detailPreserve:(settings.detailPreserve??90)/100,planarOptimize:(settings.planarOptimize??62)/100};
   const prepared=loops.map(loop=>D.prepareContour(loop,f.extent/n,options));
   let c=cs(prepared);c=own(c.simplify(f.extent/n*(.02+.1*(settings.planarOptimize??62)/100)));return own(c.intersect(cs([f.safe])));
  }
  try{
   let base;const segments=clamp(Math.round(p.shapeBevelSegments??1),1,12);
   if((p.shapeBevel??0)>faces[0].bevel+1e-6)notes.push(`Chaflán limitado a ${faces[0].bevel.toFixed(2)} mm para conservar las caras.`);
   if(poly){
    if(faces[0].bevel>0){const points=segments>1?roundedDicePoints(poly,faces,faces[0].bevel,segments):[];if(segments===1)for(const f of faces)for(const q of inset(f.polygon,f.bevel))points.push(add(f.c,add(mul(f.u,q[0]),mul(f.v,q[1]))));base=own(S.hull(points));}
    else {const indices=[];for(const f of poly.faces)for(let i=1;i<f.length-1;i++)indices.push(f[0],f[i],f[i+1]);base=own(new S(new Mesh({numProp:3,vertProperties:new Float32Array(poly.verts.flat()),triVerts:new Uint32Array(indices)})));}
   }else{
    let baseSection=cs([faces[0].polygon]);
    if(state.flatShape==='free'&&processed[0]){const f=faces[0],n=Math.min(768,wanted),loops=contour(processed[0],n,Math.max(.015,processed[0].threshold)).map(l=>l.map(q=>[(q[0]/n-.5)*f.extent,(.5-q[1]/n)*f.extent]));if(!loops.length)throw new Error('La silueta está vacía.');baseSection=cs(loops);}
    const thick=p.thickness??3,b=faces[0].bevel;
    if(b>0){if(!faces[0].convex||state.flatShape==='free')throw new Error('El chaflán de base requiere un contorno convexo; usa 0 mm para esta silueta.');
     const outer=faces[0].polygon,pts=[];for(let j=0;j<=segments;j++){const angle=j/segments*Math.PI/2,d=b*(1-Math.sin(angle)),z=-b*(1-Math.cos(angle));for(const q of inset(outer,d))pts.push([...q,z],[...q,-thick-z]);}base=own(S.hull(pts));
    }else base=own(extrude(baseSection,thick).translate([0,0,-thick]));
    if(p.borderEnabled&&state.flatShape!=='free'&&(p.borderHeight??.45)>0){const outer=own(baseSection.offset(-((p.borderOffset??1)+b),'Miter')),inner=own(outer.offset(-(p.borderWidth??1.2),'Miter')),ring=own(outer.subtract(inner));if(!ring.isEmpty())base=own(base.add(own(extrude(ring,(p.borderHeight??.45)+.05).translate([0,0,-.05]))));}
   }
   const rawRelief=Math.max(0,p.relief??1.2),engraved=p.reliefMode==='engraved';
   let relief=rawRelief;
   if(engraved){const limit=poly?Math.min(...faces.map(f=>dot(f.n,f.c)))*.3:Math.max(0,((p.thickness??3)-.25)/(state.flatSides??1));if(relief>limit){relief=limit;notes.push(`Profundidad limitada a ${limit.toFixed(2)} mm para conservar material.`);}}
   const isContinuous=f=>{const opts={...p,...f.reliefOptions};return (f.processing.blend??0)>0||opts.reconstruction===false||((f.processing.levels??2)===2&&((opts.binaryProfile??'step')!=='step'||(opts.bevel??0)>0));};
   const nContinuous=processed.filter((s,i)=>s&&state.faces[i]&&isContinuous(state.faces[i])).length;
   for(let i=0;i<faces.length;i++){
    const f=faces[i],source=state.faces[i],proc=processed[i];if(!proc||!source||source.sourceType==='empty'||relief===0)continue;
    const p={...state.params,...source.reliefOptions};
    const continuous=isContinuous(source);
    const n=Math.max(32,Math.min(source.faceDetailRes||wanted,continuous?Math.min(384,Math.floor(Math.sqrt((p.maxTriangles??180000)*.9/(2*Math.max(1,nContinuous))))):1024));
    let solids=[];
    if(!continuous){
     const bins=Math.max(1,(source.processing.levels??2)-1);
     for(let k=1;k<=bins;k++){
      if(engraved&&p.engraveTopBand&&k<bins)continue;
      const section=sectionAt(proc,f,n,Math.max((k-.5)/bins,proc.threshold??0),p);if(!section||section.isEmpty())continue;
      const depth=relief*k/bins,z=engraved?-depth:-.05;
      solids.push(move(extrude(section,depth+.05),f,z));
     }
    }else{
     // One closed height solid per decorated face. Coplanar background is simplified by the kernel.
     const sam=sample(proc,n+1),profileParams=(p.bevel??0)>0?{...p,binaryProfile:'bevel',bevelWidth:p.bevel}:p,prepared=D.prepareHeightSample(sam,source,profileParams),vertices=[],triangles=[],w=n+1;
     const field=prepared?.gray||sam.gray,al=prepared?.alpha||sam.alpha;
     for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){const j=y*w+x,h=(al[j]>.05&&field[j]>(proc.threshold??0)?field[j]:0)*relief;vertices.push((x/n-.5)*f.extent,(.5-y/n)*f.extent,h+.025);}
     for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=y*w+x,b=a+1,c=a+w,d=c+1;triangles.push(a,c,b,b,c,d);}
     const boundary=[];for(let x=0;x<n;x++)boundary.push(x);for(let y=0;y<n;y++)boundary.push(y*w+n);for(let x=n;x>0;x--)boundary.push(n*w+x);for(let y=n;y>0;y--)boundary.push(y*w);
     const bottom=vertices.length/3;for(const id of boundary)vertices.push(vertices[id*3],vertices[id*3+1],-.05);
     const center=vertices.length/3;vertices.push(0,0,-.05);
     for(let j=0;j<boundary.length;j++){const next=(j+1)%boundary.length,a=boundary[j],b=boundary[next],c=bottom+j,d=bottom+next;triangles.push(a,b,c,b,d,c,center,c,d);}
     let hf=own(new S(new Mesh({numProp:3,vertProperties:new Float32Array(vertices),triVerts:new Uint32Array(triangles)})));
     // Remove the construction skin above zero; it is not part of requested relief.
     hf=own(hf.translate([0,0,-.025]));
     const clip=own(extrude(cs([f.safe]),relief+.2).translate([0,0,-.1]));hf=own(hf.intersect(clip));
     if(engraved)hf=own(hf.mirror([0,0,1]));solids.push(move(hf,f));
    }
    if(solids.length){const combined=own(S.union(solids));base=own(engraved?base.subtract(combined):base.add(combined));}
    info.push({face:i+1,resolution:n,method:continuous?'height-surface':'contours'});
   }
   if(base.status()!=='NoError'||base.isEmpty())throw new Error('No se pudo construir un sólido válido conservando el diseño.');
   // STL stores Float32 coordinates. Round-trip through the kernel at that
   // precision so coincident export vertices collapse with topology intact.
   // Simplifying only the double-precision solid leaves zero-area STL slivers.
   base=own(new S(base.getMesh()));
   base=own(base.simplify(1e-5));
   if(base.status()!=='NoError'||base.isEmpty())throw new Error('La geometría no es representable con la precisión del STL.');
   const raw=base.getMesh(),mesh=new D.MeshData();
   for(let i=0;i<raw.vertProperties.length;i+=raw.numProp)mesh.positions.push(raw.vertProperties[i],raw.vertProperties[i+1],raw.vertProperties[i+2]);
   const parent=Array.from({length:mesh.positions.length/3},(_,i)=>i),find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
   for(let i=0;i<(raw.mergeFromVert?.length||0);i++)parent[find(raw.mergeFromVert[i])]=find(raw.mergeToVert[i]);
   mesh.indices=Array.from(raw.triVerts,i=>find(i));D.compactMeshVertices(mesh);mesh.computeNormals();
   const check=inspect(mesh);if(!check.ok)throw new Error(check.issues.join(' · '));
   if(check.q.components>1){if(state.flatShape==='free')notes.push(`La silueta contiene ${check.q.components} piezas separadas; se conservaron todas.`);else throw new Error('La construcción dejó partes desconectadas.');}
   const limited=info.filter(item=>item.resolution<(state.faces[item.face-1].faceDetailRes||wanted));
   if(limited.length)notes.push(`Resolución geométrica efectiva: ${Math.min(...limited.map(x=>x.resolution))}–${Math.max(...limited.map(x=>x.resolution))} muestras/lado en ${limited.length} cara(s), limitada por presupuesto o máximo del motor.`);
   if(mesh.indices.length/3>(p.maxTriangles??180000))notes.push('El detalle supera el presupuesto de triángulos; se conservó el diseño.');
   mesh._engine='manifold-3.5.1';mesh._usedResolution=wanted;mesh._faceResolution=info;mesh._repairNotes=notes;mesh._validated=check;return mesh;
  }finally{for(let i=owned.length-1;i>=0;i--)try{owned[i].delete();}catch(e){/* all C++ handles are scoped to this build */}}
 };
 return api;
});
})();
