/* STL Generator Web Simple Embeddable v0.9.6.7
   Standalone, browser-only widget. No build step, no server required.
*/
(function(){
'use strict';
const sdkBase=typeof document!=='undefined'&&document.currentScript?.src ? new URL('.',document.currentScript.src).href : '';
function loadGeometryScript(name){return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=sdkBase+name;script.onload=resolve;script.onerror=()=>reject(new Error('No se pudo cargar '+name));document.head.appendChild(script);});}

/* ---- pipeline.js ---- */
function clamp(v, a=0, b=1){ return Math.max(a, Math.min(b, v)); }
function lerp(a,b,t){ return a+(b-a)*t; }
function debounce(fn, ms=150){ let t=null; return (...args)=>{ clearTimeout(t); t=setTimeout(()=>fn(...args), ms); }; }
function downloadBlob(blob, filename){
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=filename; document.body.appendChild(a); a.click();
  setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 1200);
}

function makeCanvas(size=512){ const c=document.createElement('canvas'); c.width=size; c.height=size; return c; }

function drawShapeMask(ctx, shape, size, margin=0){
  const c=size/2, r=(size/2)-margin;
  ctx.beginPath();
  if(shape==='free') ctx.rect(0,0,size,size);
  else if(shape==='circle') ctx.arc(c,c,r,0,Math.PI*2);
  else if(shape==='square') ctx.rect(margin,margin,size-margin*2,size-margin*2);
  else if(shape==='rectangle') ctx.rect(margin,size*0.18,size-margin*2,size*0.64);
  else if(shape==='triangle') regularPolygon(ctx,3,c,c,r,-Math.PI/2);
  else if(shape==='hexagon') regularPolygon(ctx,6,c,c,r,Math.PI/6);
  else if(shape==='octagon') regularPolygon(ctx,8,c,c,r,Math.PI/8);
  else if(shape==='pentagon') regularPolygon(ctx,5,c,c,r,-Math.PI/2);
  else if(shape==='diamond') regularPolygon(ctx,4,c,c,r,-Math.PI/4);
  else ctx.arc(c,c,r,0,Math.PI*2);
  ctx.closePath();
}

function regularPolygon(ctx, n, cx, cy, r, rot=0){
  for(let i=0;i<n;i++){
    const a=rot+i*Math.PI*2/n;
    const x=cx+Math.cos(a)*r, y=cy+Math.sin(a)*r;
    if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
  }
}

function createFaceSourceCanvas(face, pieceShape='circle', size=512){
  if(pieceShape&&typeof pieceShape==='object'&&window.TokenGeometry)return window.TokenGeometry.renderSource(face,pieceShape,size);
  const canvas=makeCanvas(size), ctx=canvas.getContext('2d', {willReadFrequently:true});
  ctx.clearRect(0,0,size,size);
  ctx.fillStyle='black'; ctx.fillRect(0,0,size,size);
  ctx.save();
  const isImage=face.sourceType==='image' && face.image;
  // v0.9.6.3: las imágenes pueden ocupar toda la cara. Texto e iconos conservan
  // un margen de seguridad para no tocar aristas ni bordes físicos.
  const clipMargin=isImage ? 0 : Math.round(size*0.045);
  drawShapeMask(ctx, pieceShape, size, clipMargin); ctx.clip();
  ctx.fillStyle='black'; ctx.fillRect(0,0,size,size);
  const cx=size/2, cy=size/2;
  ctx.translate(cx + (face.offsetX||0)*size*0.4, cy + (face.offsetY||0)*size*0.4);
  ctx.rotate((face.rotation||0)*Math.PI/180);
  const sc=face.scale||1;
  const sx=(face.flipX?-1:1)*sc, sy=(face.flipY?-1:1)*sc;
  ctx.scale(sx,sy);
  if(isImage){
    const img=face.image;
    const max=Math.max(img.width,img.height)||1;
    const w=img.width/max*size, h=img.height/max*size;
    ctx.drawImage(img, -w/2, -h/2, w, h);
  }else{
    const content=(face.text||'').trim() || String((face.index??0)+1);
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillStyle='white'; ctx.strokeStyle='white'; ctx.lineJoin='round';
    const fontFamily=face.font || 'system-ui, Arial, sans-serif';
    const len=Math.max(1, content.length);
    const fontSize=Math.min(size*0.56, size*(0.92/Math.sqrt(len)));
    ctx.font=`900 ${fontSize}px ${fontFamily}`;
    if(face.icon && face.sourceType==='icon') drawIcon(ctx, face.icon, size);
    else {
      if(face.textOutline){ ctx.lineWidth=Math.max(2,size*0.025); ctx.strokeText(content,0,0); }
      ctx.fillText(content,0,0);
    }
  }
  ctx.restore();
  return canvas;
}
function drawIcon(ctx, icon, size){
  ctx.fillStyle='white'; ctx.strokeStyle='white'; ctx.lineWidth=size*0.055; ctx.lineCap='round'; ctx.lineJoin='round';
  if(icon==='star'){
    const R=size*0.28,r=size*0.12; ctx.beginPath();
    for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5; const rr=i%2? r:R; const x=Math.cos(a)*rr, y=Math.sin(a)*rr; if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); }
    ctx.closePath(); ctx.fill();
  }else if(icon==='heart'){
    const s=size*0.014; ctx.beginPath();
    ctx.moveTo(0,16*s); ctx.bezierCurveTo(-32*s,-13*s,-48*s,10*s,-48*s,32*s); ctx.bezierCurveTo(-48*s,62*s,-16*s,82*s,0,96*s); ctx.bezierCurveTo(16*s,82*s,48*s,62*s,48*s,32*s); ctx.bezierCurveTo(48*s,10*s,32*s,-13*s,0,16*s); ctx.fill();
  }else if(icon==='shield'){
    const s=size*0.36; ctx.beginPath(); ctx.moveTo(0,-s); ctx.lineTo(s*.72,-s*.62); ctx.lineTo(s*.55,s*.38); ctx.lineTo(0,s); ctx.lineTo(-s*.55,s*.38); ctx.lineTo(-s*.72,-s*.62); ctx.closePath(); ctx.fill();
  }else if(icon==='flame'){
    const s=size*0.007; ctx.beginPath(); ctx.moveTo(0,-48*s); ctx.bezierCurveTo(42*s,-2*s,10*s,12*s,34*s,48*s); ctx.bezierCurveTo(48*s,70*s,26*s,96*s,0,96*s); ctx.bezierCurveTo(-30*s,96*s,-52*s,70*s,-38*s,42*s); ctx.bezierCurveTo(-26*s,16*s,-4*s,2*s,0,-48*s); ctx.fill();
  }else if(icon==='skull'){
    ctx.beginPath(); ctx.arc(0,-size*.04,size*.22,0,Math.PI*2); ctx.fill(); ctx.fillRect(-size*.14,size*.08,size*.28,size*.18); ctx.fillStyle='black'; ctx.beginPath(); ctx.arc(-size*.08,-size*.05,size*.045,0,Math.PI*2); ctx.arc(size*.08,-size*.05,size*.045,0,Math.PI*2); ctx.fill(); ctx.fillRect(-size*.025,size*.02,size*.05,size*.07);
  }else{
    ctx.beginPath(); ctx.arc(0,0,size*.27,0,Math.PI*2); ctx.fill();
  }
}

function processFace(face, shape, opts={}){
  const size=opts.size||512;
  const src=createFaceSourceCanvas(face, shape, size);
  const srcCtx=src.getContext('2d',{willReadFrequently:true});
  const img=srcCtx.getImageData(0,0,size,size);
  const data=img.data;
  const params=face.processing || {};
  const brightness=(params.brightness||0)/100;
  const contrast=(params.contrast ?? 120)/100;
  const gamma=(params.gamma ?? 100)/100;
  const flatten=(params.flatten||0)/100;
  const levels=Math.max(2, params.levels||4);
  const blend=(params.blend||0)/100;
  const threshold=(params.threshold ?? 5)/100;
  let mean=0, n=0;
  const gray=new Float32Array(size*size);
  const alpha=new Float32Array(size*size);
  for(let i=0,p=0;i<data.length;i+=4,p++){
    const a=data[i+3]/255;
    alpha[p]=a;
    let g=(0.2126*data[i]+0.7152*data[i+1]+0.0722*data[i+2])/255;
    if(a<0.01) g=0;
    mean+=g; n++; gray[p]=g;
  }
  mean/=Math.max(1,n);
  for(let p=0;p<gray.length;p++){
    let g=gray[p];
    g=lerp(g, mean, flatten);
    g=Math.pow(clamp(g), 1/Math.max(0.2,gamma));
    g=clamp((g-0.5)*contrast+0.5 + brightness);
    if(params.invert) g=1-g;
    let hard=Math.round(g*(levels-1))/(levels-1);
    // v0.9.1: en modo de 2 niveles sin transición, texto/logos/números se
    // vuelven formas limpias. El antialias del canvas ya no crea bandas ni
    // varios muros alrededor de una letra.
    if(levels===2 && blend<=0.001) hard = g>Math.max(threshold,0.18) ? 1 : 0;
    g=lerp(hard, g, blend);
    gray[p]=clamp(g);
  }
  // cheap denoise: majority blur mix for high noise reduction
  const noise=(params.noise||0)/100;
  if(noise>0.001){
    const copy=new Float32Array(gray);
    const rad=noise>0.55?2:1;
    for(let y=rad;y<size-rad;y++) for(let x=rad;x<size-rad;x++){
      let s=0,c=0;
      for(let yy=-rad;yy<=rad;yy++) for(let xx=-rad;xx<=rad;xx++){ s+=copy[(y+yy)*size+x+xx]; c++; }
      gray[y*size+x]=lerp(copy[y*size+x], s/c, noise*0.8);
    }
  }
  const out=makeCanvas(size), ctx=out.getContext('2d', {willReadFrequently:true});
  const outImg=ctx.createImageData(size,size);
  const od=outImg.data;
  let active=0;
  for(let p=0,i=0;p<gray.length;p++,i+=4){
    const mask=alpha[p]>0.04 && (!params.blackVoid || gray[p]>threshold);
    if(mask) active++;
    const v=Math.round(gray[p]*255);
    od[i]=od[i+1]=od[i+2]=v; od[i+3]=mask?255:params.blackVoid?38:255;
  }
  ctx.putImageData(outImg,0,0);
  return {source:src, processed:out, gray, alpha, size, activeRatio:active/gray.length, threshold};
}

function resizeProcessed(proc, targetSize){
  const temp=makeCanvas(targetSize); const ctx=temp.getContext('2d',{willReadFrequently:true});
  ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality='high';
  ctx.drawImage(proc.processed,0,0,targetSize,targetSize);
  const img=ctx.getImageData(0,0,targetSize,targetSize); const d=img.data;
  const gray=new Float32Array(targetSize*targetSize); const mask=new Uint8Array(targetSize*targetSize); const alpha=new Float32Array(targetSize*targetSize);
  for(let i=0,p=0;i<d.length;i+=4,p++){
    gray[p]=d[i]/255;
    // La imagen procesada usa alpha 38 para zonas borradas. Lo reescalamos a 0..1
    // para conservar bordes subpixel cuando el canvas hace downsample.
    const a=clamp((d[i+3]-38)/(255-38));
    alpha[p]=a; mask[p]=a>0.08?1:0;
  }
  return {gray, mask, alpha, size:targetSize};
}

function smoothstep(edge0, edge1, x){
  const t=clamp((x-edge0)/(edge1-edge0+1e-9));
  return t*t*(3-2*t);
}

function distanceTo(mask, w, h, targetValue){
  // Transformada de distancia euclidiana exacta (Felzenszwalb/Huttenlocher).
  // Los buffers se reutilizan para evitar miles de asignaciones en mapas grandes.
  const INF=1e20,maxN=Math.max(w,h);
  const line=new Float64Array(maxN),lineOut=new Float64Array(maxN),v=new Int32Array(maxN),z=new Float64Array(maxN+1);
  function edt1d(n){
    let k=0; v[0]=0; z[0]=-INF; z[1]=INF;
    for(let q=1;q<n;q++){
      let sep=((line[q]+q*q)-(line[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);
      while(sep<=z[k]&&k>0){ k--; sep=((line[q]+q*q)-(line[v[k]]+v[k]*v[k]))/(2*q-2*v[k]); }
      k++; v[k]=q; z[k]=sep; z[k+1]=INF;
    }
    k=0;
    for(let q=0;q<n;q++){
      while(z[k+1]<q) k++;
      const dx=q-v[k]; lineOut[q]=dx*dx+line[v[k]];
    }
  }
  const tmp=new Float64Array(w*h),out=new Float32Array(w*h);
  for(let x=0;x<w;x++){
    for(let y=0;y<h;y++) line[y]=(mask[y*w+x]===targetValue)?0:INF;
    edt1d(h); for(let y=0;y<h;y++) tmp[y*w+x]=lineOut[y];
  }
  for(let y=0;y<h;y++){
    for(let x=0;x<w;x++) line[x]=tmp[y*w+x];
    edt1d(w); for(let x=0;x<w;x++) out[y*w+x]=Math.sqrt(lineOut[x]);
  }
  return out;
}

function boxBlurFloat(src, w, h, passes=1){
  if(passes<=0) return src;
  let a=new Float32Array(src), b=new Float32Array(src.length);
  for(let pass=0; pass<passes; pass++){
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){
      let sum=0,c=0;
      for(let yy=-1;yy<=1;yy++){ const py=y+yy; if(py<0||py>=h) continue;
        for(let xx=-1;xx<=1;xx++){ const px=x+xx; if(px<0||px>=w) continue; sum+=a[py*w+px]; c++; }
      }
      b[y*w+x]=sum/c;
    }
    const t=a; a=b; b=t;
  }
  return a;
}

function buildVectorReliefFields(sample, poly2d, box, res, options={}){
  // v0.4: capa híbrida raster → máscara suave/SDF → relieve.
  // No es una vectorización SVG perfecta; es una reconstrucción de contornos limpia
  // pensada para reducir dientes y paredes serradas en monedas/medallas/dados.
  const w=res+1, h=res+1;
  const cellX=box.w/res, cellY=box.h/res;
  const threshold=options.threshold ?? 0.05;
  const blackVoid=!!options.blackVoid;
  const reconstruction=options.reconstruction!==false;
  const contourSmooth=clamp(options.contourSmooth||0);
  const preserve=clamp(options.detailPreserve ?? 0.55);
  const binary=new Uint8Array(w*h);
  const rawAlpha=new Float32Array(w*h);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const lx=box.minX+x*cellX, ly=box.maxY-y*cellY, p=y*w+x;
    if(!pointInPoly(lx,ly,poly2d)) continue;
    const g=sample.gray[p];
    const a=blackVoid ? Math.max(sample.alpha[p], smoothstep(threshold, threshold+0.08, g)) : 1;
    rawAlpha[p]=a;
    binary[p]=(!blackVoid || a>0.16) ? 1 : 0;
  }
  let softAlpha=rawAlpha;
  if(reconstruction && contourSmooth>0.01){
    const passes=Math.max(1, Math.min(5, Math.round(contourSmooth*5)));
    const blurred=boxBlurFloat(rawAlpha,w,h,passes);
    // Mezcla conservadora: limpia serrucho, pero no borra detalles finos de texto.
    softAlpha=new Float32Array(rawAlpha.length);
    const mixAmt=contourSmooth*(1-preserve*0.55);
    for(let i=0;i<softAlpha.length;i++) softAlpha[i]=lerp(rawAlpha[i], blurred[i], mixAmt);
  }
  const valid=new Uint8Array(w*h);
  const heights=new Float32Array(w*h);
  if(reconstruction && blackVoid){
    const inside=distanceTo(binary,w,h,0);
    const outside=distanceTo(binary,w,h,1);
    const bevelCells=lerp(0.65, 5.5, clamp(options.bevel||0));
    for(let i=0;i<heights.length;i++){
      if(!rawAlpha[i] && !binary[i]){ /* outside, may still get tiny fade if close */ }
      const sdf=inside[i]-outside[i];
      let edge=smoothstep(-bevelCells, bevelCells, sdf);
      // Mantiene antialias real del canvas, especialmente útil en letras finas.
      edge=Math.max(edge*0.92, softAlpha[i]*0.65);
      if(edge>0.018){
        valid[i]=1;
        heights[i]=sample.gray[i]*edge;
      }
    }
  }else{
    for(let i=0;i<heights.length;i++){
      const a=blackVoid?rawAlpha[i]:1;
      if(a>0.04){ valid[i]=1; heights[i]=sample.gray[i]*a; }
    }
  }
  return {heights, valid, softAlpha, binary};
}

/* ---- mesh.js ---- */
class MeshData{
  constructor(){ this.positions=[]; this.indices=[]; this.normals=[]; }
  addVertex(x,y,z){ this.positions.push(x,y,z); return this.positions.length/3-1; }
  addTri(a,b,c){ this.indices.push(a,b,c); }
  addQuad(a,b,c,d){ this.addTri(a,b,c); this.addTri(a,c,d); }
  merge(other){ const off=this.positions.length/3; this.positions.push(...other.positions); for(const i of other.indices)this.indices.push(i+off); }
  computeNormals(){
    const n=new Float32Array(this.positions.length);
    const p=this.positions, idx=this.indices;
    for(let i=0;i<idx.length;i+=3){
      const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
      const ax=p[a],ay=p[a+1],az=p[a+2], bx=p[b],by=p[b+1],bz=p[b+2], cx=p[c],cy=p[c+1],cz=p[c+2];
      const ux=bx-ax,uy=by-ay,uz=bz-az, vx=cx-ax,vy=cy-ay,vz=cz-az;
      const nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx;
      n[a]+=nx;n[a+1]+=ny;n[a+2]+=nz; n[b]+=nx;n[b+1]+=ny;n[b+2]+=nz; n[c]+=nx;n[c+1]+=ny;n[c+2]+=nz;
    }
    for(let i=0;i<n.length;i+=3){ const l=Math.hypot(n[i],n[i+1],n[i+2])||1; n[i]/=l;n[i+1]/=l;n[i+2]/=l; }
    this.normals=Array.from(n);
  }
  stats(){ return {vertices:this.positions.length/3, triangles:this.indices.length/3}; }
}

function meshQualityReport(mesh){
  const p=mesh.positions, idx=mesh.indices;
  let degenerate=0, invalid=0; const lengths=[]; const edgeInfo=new Map(); const edgeUse=new Map();
  function addEdge(a,b,len,dz){ const x=Math.min(a,b), y=Math.max(a,b), k=x+','+y; edgeUse.set(k,(edgeUse.get(k)||0)+1); if(!edgeInfo.has(k)) edgeInfo.set(k,[len,dz]); }
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i], b=idx[i+1], c=idx[i+2];
    if(a===b||b===c||a===c){ degenerate++; continue; }
    const ai=a*3, bi=b*3, ci=c*3;
    const A=[p[ai],p[ai+1],p[ai+2]], B=[p[bi],p[bi+1],p[bi+2]], C=[p[ci],p[ci+1],p[ci+2]];
    if(!isFinite(A[0]+A[1]+A[2]+B[0]+B[1]+B[2]+C[0]+C[1]+C[2])){ invalid++; continue; }
    const ab=Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]);
    const bc=Math.hypot(B[0]-C[0],B[1]-C[1],B[2]-C[2]);
    const ca=Math.hypot(C[0]-A[0],C[1]-A[1],C[2]-A[2]);
    const area=Math.hypot(...cross(sub(B,A),sub(C,A)))*0.5;
    if(area<1e-9) degenerate++;
    lengths.push(ab,bc,ca); addEdge(a,b,ab,Math.abs(A[2]-B[2])); addEdge(b,c,bc,Math.abs(B[2]-C[2])); addEdge(c,a,ca,Math.abs(C[2]-A[2]));
  }
  lengths.sort((a,b)=>a-b);
  const median=lengths.length?lengths[Math.floor(lengths.length/2)]:0;
  const p95=lengths.length?lengths[Math.floor(lengths.length*0.95)]:0;
  let longEdges=0; if(median>0){ for(const [k,e] of edgeInfo){ const l=e[0]; if(edgeUse.get(k)===2 && l>median*18 && l>1.5) longEdges++; } }
  let boundaryEdges=0, nonManifoldEdges=0;
  for(const v of edgeUse.values()){ if(v===1) boundaryEdges++; else if(v>2) nonManifoldEdges++; }
  const comp=meshFloatingComponentReport({positions:p,indices:idx});
  return {degenerate, invalid, medianEdge:median, p95Edge:p95, longEdges, boundaryEdges, nonManifoldEdges, edges:edgeUse.size, floatingComponents:comp.floatingComponents, floatingTriangles:comp.floatingTriangles, components:comp.components};
}
function meshBlockingIssues(mesh){
  const q=meshQualityReport(mesh), issues=[];
  if(q.invalid>0) issues.push('coordenadas inválidas');
  if(q.degenerate>0) issues.push('triángulos degenerados');
  if(q.boundaryEdges>0) issues.push(`${q.boundaryEdges} bordes abiertos`);
  if(q.nonManifoldEdges>0) issues.push(`${q.nonManifoldEdges} aristas non-manifold`);
  if(q.components>1) issues.push(`${q.components} componentes desconectados`);
  if(q.floatingComponents>0) issues.push(`${q.floatingComponents} componentes flotantes`);
  return {q,issues,ok:issues.length===0};
}

function removeDegenerateTriangles(mesh){
  const p=mesh.positions, out=[];
  for(let i=0;i<mesh.indices.length;i+=3){
    const a=mesh.indices[i], b=mesh.indices[i+1], c=mesh.indices[i+2];
    if(a===b||b===c||a===c) continue;
    const ai=a*3, bi=b*3, ci=c*3;
    const A=[p[ai],p[ai+1],p[ai+2]], B=[p[bi],p[bi+1],p[bi+2]], C=[p[ci],p[ci+1],p[ci+2]];
    const area=Math.hypot(...cross(sub(B,A),sub(C,A)))*0.5;
    if(area<1e-9) continue;
    out.push(a,b,c);
  }
  mesh.indices=out;
  return mesh;
}

function meshFloatingComponentReport(mesh){
  const idx=mesh.indices, p=mesh.positions, triCount=Math.floor(idx.length/3);
  const vToTris=new Map();
  for(let t=0;t<triCount;t++) for(let k=0;k<3;k++){ const v=idx[t*3+k]; let a=vToTris.get(v); if(!a){a=[];vToTris.set(v,a);} a.push(t); }
  const seen=new Uint8Array(triCount); const comps=[];
  for(let t0=0;t0<triCount;t0++) if(!seen[t0]){
    const stack=[t0]; seen[t0]=1; let tris=0,minZ=Infinity,maxZ=-Infinity,minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
    while(stack.length){ const t=stack.pop(); tris++;
      for(let k=0;k<3;k++){ const v=idx[t*3+k], vi=v*3; const x=p[vi],y=p[vi+1],z=p[vi+2]; minZ=Math.min(minZ,z); maxZ=Math.max(maxZ,z); minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
        const arr=vToTris.get(v)||[]; for(const nt of arr) if(!seen[nt]){ seen[nt]=1; stack.push(nt); }
      }
    }
    comps.push({triangles:tris,minZ,maxZ,minX,maxX,minY,maxY});
  }
  const significant=comps.filter(c=>c.triangles>=4);
  function overlap2(a,b){ const ox=Math.min(a.maxX,b.maxX)-Math.max(a.minX,b.minX), oy=Math.min(a.maxY,b.maxY)-Math.max(a.minY,b.minY); return ox>1e-5 && oy>1e-5; }
  const floating=significant.filter(c=>{
    if(c.minZ<=0.001) return false;
    for(const s of significant){ if(s===c) continue; if(s.maxZ<=c.minZ+0.002 && s.maxZ>=c.minZ-0.25 && overlap2(c,s)) return false; }
    return true;
  });
  return {components:comps.length, significant:significant.length, floatingComponents:floating.length, floatingTriangles:floating.reduce((s,c)=>s+c.triangles,0)};
}

const V=(x,y,z)=>[x,y,z];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{ const l=Math.hypot(a[0],a[1],a[2])||1; return [a[0]/l,a[1]/l,a[2]/l]; };
const avg=pts=>mul(pts.reduce((s,p)=>add(s,p),[0,0,0]),1/pts.length);

function regularShapePolygon(shape, opts={}){
  const radius=opts.radius||20, w=opts.width||40, h=opts.height||40;
  const pattern=opts.edgePattern||'smooth', freq=opts.edgeFrequency||80, depth=opts.edgeDepth||0.0;
  if(shape==='free') return [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
  if(shape==='circle'){
    const pts=[]; const n=Math.max(64, Math.min(360, Math.round(freq*2.5)));
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n;
      let r=radius;
      if(pattern==='ribbed') r += Math.sin(a*freq)*depth;
      if(pattern==='knurled') r += Math.sign(Math.sin(a*freq))*depth*0.75;
      if(pattern==='softwave') r += Math.sin(a*freq*0.5)*depth;
      pts.push([Math.cos(a)*r, Math.sin(a)*r]);
    }
    return pts;
  }
  if(shape==='square') return [[-w/2,-w/2],[w/2,-w/2],[w/2,w/2],[-w/2,w/2]];
  if(shape==='rectangle') return [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];
  const sides={triangle:3,pentagon:5,hexagon:6,octagon:8,diamond:4}[shape]||6;
  const rot=shape==='diamond' ? -Math.PI/4 : -Math.PI/2 + (sides%2===0?Math.PI/sides:0);
  const pts=[]; for(let i=0;i<sides;i++){ const a=rot+i*Math.PI*2/sides; pts.push([Math.cos(a)*radius, Math.sin(a)*radius]); }
  return pts;
}

function pointInPoly(x,y, poly){
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const xi=poly[i][0], yi=poly[i][1], xj=poly[j][0], yj=poly[j][1];
    const intersect=((yi>y)!==(yj>y)) && (x < (xj-xi)*(y-yi)/(yj-yi+1e-12)+xi);
    if(intersect) inside=!inside;
  }
  return inside;
}

function bbox2(poly){
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  for(const p of poly){ minX=Math.min(minX,p[0]); minY=Math.min(minY,p[1]); maxX=Math.max(maxX,p[0]); maxY=Math.max(maxY,p[1]); }
  return {minX,minY,maxX,maxY,w:maxX-minX,h:maxY-minY};
}


function cross2(a,b){ return a[0]*b[1]-a[1]*b[0]; }
function clipPolygonConvex(subject,clip){
  let output=subject.slice(); const cp=orientLoop(clip,true),eps=1e-10;
  for(let i=0;i<cp.length&&output.length;i++){
    const A=cp[i],B=cp[(i+1)%cp.length],edge=[B[0]-A[0],B[1]-A[1]],input=output; output=[];
    for(let j=0;j<input.length;j++){
      const S=input[j],E=input[(j+1)%input.length];
      const ds=cross2(edge,[S[0]-A[0],S[1]-A[1]]),de=cross2(edge,[E[0]-A[0],E[1]-A[1]]);
      const inS=ds>=-eps,inE=de>=-eps;
      if(inS&&inE) output.push(E);
      else if(inS&&!inE){
        const dir=[E[0]-S[0],E[1]-S[1]],den=cross2(edge,dir);
        if(Math.abs(den)>1e-14){ const t=cross2(edge,[A[0]-S[0],A[1]-S[1]])/den; output.push([S[0]+dir[0]*t,S[1]+dir[1]*t]); }
      }else if(!inS&&inE){
        const dir=[E[0]-S[0],E[1]-S[1]],den=cross2(edge,dir);
        if(Math.abs(den)>1e-14){ const t=cross2(edge,[A[0]-S[0],A[1]-S[1]])/den; output.push([S[0]+dir[0]*t,S[1]+dir[1]*t]); }
        output.push(E);
      }
    }
  }
  return cleanLoop(output,1e-9);
}
function loopIsConvex(loop){
  if(!loop||loop.length<3) return false; let sign=0;
  for(let i=0;i<loop.length;i++){
    const a=loop[i],b=loop[(i+1)%loop.length],c=loop[(i+2)%loop.length];
    const z=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);
    if(Math.abs(z)<1e-10) continue; const s=z>0?1:-1; if(!sign) sign=s; else if(sign!==s) return false;
  }
  return true;
}
function buildClippedGridTriangulation(poly,resolution){
  const outer=orientLoop(cleanLoop(poly,1e-8),true); if(!loopIsConvex(outer)) throw new Error('La reconstrucción de altura segura requiere una silueta exterior convexa.');
  const box=bbox2(outer),maxDim=Math.max(box.w,box.h)||1;
  const nx=Math.max(12,Math.round(resolution*box.w/maxDim)),ny=Math.max(12,Math.round(resolution*box.h/maxDim));
  const dx=box.w/nx,dy=box.h/ny,points=[],tris=[],map=new Map(),quant=1e8;
  function addPoint(q){
    const x=Math.abs(q[0])<1e-12?0:q[0],y=Math.abs(q[1])<1e-12?0:q[1],k=Math.round(x*quant)+','+Math.round(y*quant);
    let id=map.get(k); if(id===undefined){id=points.length;map.set(k,id);points.push([x,y]);} return id;
  }
  for(let y=0;y<ny;y++) for(let x=0;x<nx;x++){
    const x0=box.minX+x*dx,x1=x===nx-1?box.maxX:x0+dx,y0=box.minY+y*dy,y1=y===ny-1?box.maxY:y0+dy;
    let cell=clipPolygonConvex([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],outer);
    if(cell.length<3||Math.abs(polygonArea(cell))<1e-12) continue;
    cell=orientLoop(cell,true); const ids=cell.map(addPoint);
    for(let i=1;i<ids.length-1;i++) if(ids[0]!==ids[i]&&ids[i]!==ids[i+1]&&ids[i+1]!==ids[0]) tris.push([ids[0],ids[i],ids[i+1]]);
  }
  const boundary=[],tol=Math.max(1e-7,maxDim*2e-7);
  for(let ei=0;ei<outer.length;ei++){
    const A=outer[ei],B=outer[(ei+1)%outer.length],vx=B[0]-A[0],vy=B[1]-A[1],len2=vx*vx+vy*vy;
    const candidates=[];
    for(let id=0;id<points.length;id++){
      const q=points[id],t=((q[0]-A[0])*vx+(q[1]-A[1])*vy)/(len2||1);
      if(t<-1e-8||t>1+1e-8) continue;
      const px=A[0]+vx*t,py=A[1]+vy*t;
      if(Math.hypot(q[0]-px,q[1]-py)<=tol) candidates.push({id,t:clamp(t)});
    }
    candidates.sort((a,b)=>a.t-b.t); const unique=[]; let last=-Infinity;
    for(const c of candidates) if(c.t-last>1e-8){unique.push(c);last=c.t;}
    if(unique.length<2) throw new Error('No se pudo reconstruir el límite exterior de la superficie de altura.');
    for(let i=0;i<unique.length-1;i++) boundary.push(unique[i].id);
  }
  return {points,tris,boundary,box,nx,ny,cellSize:Math.max(dx,dy),outer};
}
function sampleHeightField(sample,box,x,y,face,forceBoundary=false){
  if(!sample||forceBoundary) return 0;
  const n=sample.size||Math.round(Math.sqrt(sample.gray.length)),max=n-1;
  const fx=clamp((x-box.minX)/(box.w||1))*max,fy=clamp((box.maxY-y)/(box.h||1))*max;
  const x0=Math.floor(fx),y0=Math.floor(fy),x1=Math.min(max,x0+1),y1=Math.min(max,y0+1),tx=fx-x0,ty=fy-y0;
  function bil(arr){ const a=arr[y0*n+x0]*(1-tx)+arr[y0*n+x1]*tx,b=arr[y1*n+x0]*(1-tx)+arr[y1*n+x1]*tx; return a*(1-ty)+b*ty; }
  const g=clamp(bil(sample.gray)),a=sample.alpha?clamp(bil(sample.alpha)):1,processing=face?.processing||{},threshold=(processing.threshold??4)/100;
  if(processing.blackVoid!==false&&(a<0.08||g<=threshold)) return 0;
  return g;
}
function pointOnLoopBoundary(q,loop,tolerance){
  for(let i=0;i<loop.length;i++) if(distPointSeg(q,loop[i],loop[(i+1)%loop.length])<=tolerance) return true;
  return false;
}
function buildFlatHeightfieldFromSamples(state,samples,resolution){
  const p=state.params,radius=(p.diameter||40)/2,width=p.width||p.diameter||40,height=p.height||p.diameter||40,thickness=p.thickness||3;
  let poly=regularShapePolygon(state.flatShape,{radius,width,height,edgePattern:p.edgePattern,edgeFrequency:p.edgeFrequency,edgeDepth:p.edgeDepth});
  if(state.flatShape==='free') throw new Error('La silueta libre usa la reconstrucción vectorial; no admite el fallback heightfield.');
  const maxTri=Math.max(12000,p.maxTriangles||180000),budgetRes=Math.floor(Math.sqrt(maxTri/4)*0.92),gridRes=Math.max(32,Math.min(280,Math.floor(resolution),budgetRes));
  const grid=buildClippedGridTriangulation(poly,gridRes),mesh=new MeshData(),frontIds=[],backIds=[];
  const frontFace=state.faces[0],backFace=state.faces[1],frontSample=prepareHeightSample(samples&&samples[0],frontFace,p),backSample=state.flatSides===2?prepareHeightSample(samples&&samples[1],backFace,p):null;
  const frontField=buildAlignedHeightBuffer(frontSample,frontFace,grid,p,false),backField=backSample?buildAlignedHeightBuffer(backSample,backFace,grid,p,true):null;
  const engraved=p.reliefMode==='engraved',relief=safeReliefForFlat(p,state.flatSides||1),border={enabled:p.borderEnabled&&state.flatShape!=='free',height:p.borderHeight||0,width:p.borderWidth||1.1,offset:p.borderOffset||1,radius};
  const borderGroup=raisedRingGroup(poly,border),edgeTol=grid.cellSize*0.04;
  for(const q of grid.points){
    const onBoundary=pointOnLoopBoundary(q,grid.outer,edgeTol);
    const inBorder=!!borderGroup&&groupContainsPoint(borderGroup,q)&&!onBoundary;
    const baseFront=inBorder?Math.max(0,border.height):0;
    const hf=(onBoundary?0:sampleAlignedHeightBuffer(frontField,grid,q[0],q[1]))*relief;
    let zf=baseFront+(engraved?-hf:hf);
    zf=Math.max(-thickness+0.25,zf);
    const hb=(onBoundary||!backField?0:sampleAlignedHeightBuffer(backField,grid,q[0],q[1]))*relief;
    let zb=-thickness+(engraved?hb:-hb);
    zb=Math.min(zf-0.25,zb);
    frontIds.push(mesh.addVertex(q[0],q[1],zf)); backIds.push(mesh.addVertex(q[0],q[1],zb));
  }
  for(const t of grid.tris){ mesh.addTri(frontIds[t[0]],frontIds[t[1]],frontIds[t[2]]); mesh.addTri(backIds[t[2]],backIds[t[1]],backIds[t[0]]); }
  const boundary=grid.boundary;
  for(let i=0;i<boundary.length;i++){
    const a=boundary[i],b=boundary[(i+1)%boundary.length];
    if(a===b) continue; mesh.addQuad(frontIds[b],frontIds[a],backIds[a],backIds[b]);
  }
  centerMesh(mesh); const check=repairMeshForPrinting(mesh,{maxHolePerimeter:Infinity,maxPasses:10,maxHoleLoops:4096,allowVoxelFallback:true});
  mesh._topologyFallback='heightfield-reconstruction'; mesh._heightfieldResolution=gridRes;
  if(!check.ok) throw new Error('La reconstrucción heightfield no pudo cerrarse: '+check.issues.join(' · '));
  return mesh;
}
function buildFlatHeightfield(state,processedFaces,resolution){
  const sampleSize=Math.max(65,Math.min(401,Math.floor(resolution)+1));
  const samples=(processedFaces||[]).map(proc=>proc?resizeProcessed(proc,sampleSize):null);
  return buildFlatHeightfieldFromSamples(state,samples,resolution);
}

function addExtrudedPolygon(mesh, poly, zTop=0, zBottom=-3){
  const top=[], bottom=[]; const center=poly.reduce((s,p)=>[s[0]+p[0],s[1]+p[1]],[0,0]).map(v=>v/poly.length);
  const cTop=mesh.addVertex(center[0],center[1],zTop), cBot=mesh.addVertex(center[0],center[1],zBottom);
  for(const p of poly){ top.push(mesh.addVertex(p[0],p[1],zTop)); bottom.push(mesh.addVertex(p[0],p[1],zBottom)); }
  const n=poly.length;
  for(let i=0;i<n;i++){
    const j=(i+1)%n;
    mesh.addTri(cTop, top[i], top[j]);
    mesh.addTri(cBot, bottom[j], bottom[i]);
    mesh.addQuad(top[j], top[i], bottom[i], bottom[j]);
  }
}

function addExtrudedPolygonSides(mesh, poly, zTop=0, zBottom=-3){
  const top=[], bottom=[]; for(const p of poly){ top.push(mesh.addVertex(p[0],p[1],zTop)); bottom.push(mesh.addVertex(p[0],p[1],zBottom)); }
  const n=poly.length;
  for(let i=0;i<n;i++){
    const j=(i+1)%n;
    mesh.addQuad(top[j], top[i], bottom[i], bottom[j]);
  }
}

function raisedRingGroup(shapePoly, border){
  if(!border.enabled || border.height<=0 || border.width<=0) return null;
  const radius=border.radius||20;
  const outerScale=Math.max(0.05, 1-border.offset/radius);
  const innerScale=Math.max(0.02, 1-(border.offset+border.width)/radius);
  if(innerScale>=outerScale-1e-7) return null;
  const outer=shapePoly.map(p=>[p[0]*outerScale,p[1]*outerScale]);
  const inner=shapePoly.map(p=>[p[0]*innerScale,p[1]*innerScale]);
  return {outer:orientLoop(outer,true),holes:[orientLoop(inner,false)]};
}
function addRaisedRing(mesh, shapePoly, border, preparedGroup=null){
  const group=preparedGroup||raisedRingGroup(shapePoly,border);
  if(!group) return;
  const z=Math.max(0,border.height||0);
  const plane={origin:[0,0,0],u:[1,0,0],v:[0,1,0],n:[0,0,1]};
  // Sin tapa inferior: la tapa base se abre bajo el anillo y estas paredes se
  // sueldan a ella. Así el borde deja de ser una carcasa separada.
  addCapGroup(mesh,group,plane,z,false);
  addWallLoop(mesh,group.outer,plane,0,z);
  for(const h of group.holes||[]) addWallLoop(mesh,h,plane,0,z);
}
function mapLocalTo3D(local, origin, u, v, n, z){
  return add(add(add(origin, mul(u, local[0])), mul(v, local[1])), mul(n, z));
}

function smoothHeightField(heights, valid, w, h, strength=0.0){
  strength=clamp(strength,0,1);
  if(strength<=0.001) return heights;
  let src=new Float32Array(heights), dst=new Float32Array(heights.length);
  const passes = strength>0.66 ? 3 : strength>0.33 ? 2 : 1;
  for(let pass=0; pass<passes; pass++){
    dst.set(src);
    for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++){
      const p=y*w+x; if(!valid[p]) continue;
      let sum=src[p]*4, weight=4;
      const ns=[p-1,p+1,p-w,p+w,p-w-1,p-w+1,p+w-1,p+w+1];
      for(const q of ns){ if(valid[q]){ sum+=src[q]; weight++; } }
      dst[p]=lerp(src[p], sum/weight, strength*0.78);
    }
    const tmp=src; src=dst; dst=tmp;
  }
  return src;
}


function gaussianBlurFloat(src,w,h,sigma=0){
  sigma=Math.max(0,Number(sigma)||0);
  if(sigma<0.05) return new Float32Array(src);
  const radius=Math.max(1,Math.min(16,Math.ceil(sigma*3))),kernel=new Float64Array(radius*2+1);
  let sum=0;
  for(let i=-radius;i<=radius;i++){ const v=Math.exp(-(i*i)/(2*sigma*sigma)); kernel[i+radius]=v; sum+=v; }
  for(let i=0;i<kernel.length;i++) kernel[i]/=sum;
  const tmp=new Float32Array(src.length),out=new Float32Array(src.length);
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    let v=0,ws=0;
    for(let k=-radius;k<=radius;k++){ const xx=Math.max(0,Math.min(w-1,x+k)),kw=kernel[k+radius]; v+=src[y*w+xx]*kw; ws+=kw; }
    tmp[y*w+x]=v/(ws||1);
  }
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    let v=0,ws=0;
    for(let k=-radius;k<=radius;k++){ const yy=Math.max(0,Math.min(h-1,y+k)),kw=kernel[k+radius]; v+=tmp[yy*w+x]*kw; ws+=kw; }
    out[y*w+x]=v/(ws||1);
  }
  return out;
}

function binaryHeightWithCurve(isInside,insideDistance,profile='step',bevelCells=1){
  if(!isInside) return 0;
  if(profile==='step') return 1;
  const width=Math.max(0.5,bevelCells),t=clamp((insideDistance-0.5)/width);
  return profile==='bevel' ? t : t*t*(3-2*t);
}

function prepareHeightSample(sample,face,params={}){
  if(!sample) return null;
  if(sample._heightPrepared) return sample;
  const w=sample.size||Math.round(Math.sqrt(sample.gray.length)),h=w;
  const processing=face?.processing||{},levels=Math.max(2,processing.levels||4),blend=(processing.blend||0)/100;
  let gray=new Float32Array(sample.gray),alpha=sample.alpha?new Float32Array(sample.alpha):new Float32Array(gray.length).fill(1);
  if(levels===2 && blend<=0.001){
    // Mantener exactamente el mismo umbral mínimo que processFace(): así la
    // ruta heightfield y la vectorial interpretan una máscara binaria igual.
    const profile=params.binaryProfile||'step',threshold=Math.max(0.18,(processing.threshold??4)/100),mask=new Uint8Array(gray.length);
    for(let i=0;i<mask.length;i++) mask[i]=(alpha[i]>0.08&&gray[i]>threshold)?1:0;
    if(profile==='step'){
      for(let i=0;i<gray.length;i++) gray[i]=mask[i]?1:0;
    }else{
      const distInside=distanceTo(mask,w,h,0),width=Math.max(1,((params.bevelWidth??10)/100)*Math.min(w,h)*0.30);
      for(let i=0;i<gray.length;i++) gray[i]=binaryHeightWithCurve(mask[i]===1,distInside[i],profile,width);
    }
  }else{
    const curve=clamp((params.curve||0)/100),sigma=curve*4;
    if(sigma>0.05){ gray=gaussianBlurFloat(gray,w,h,sigma); alpha=gaussianBlurFloat(alpha,w,h,Math.max(0.35,sigma*0.65)); }
  }
  const mask=new Uint8Array(gray.length); for(let i=0;i<mask.length;i++) mask[i]=alpha[i]>0.08?1:0;
  return {gray,alpha,mask,size:w,_heightPrepared:true};
}

function buildAlignedHeightBuffer(sample,face,grid,params={},mirrorY=false){
  const w=grid.nx+1,h=grid.ny+1,values=new Float32Array(w*h),valid=new Uint8Array(w*h),tol=Math.max(1e-7,grid.cellSize*0.05);
  for(let row=0;row<h;row++) for(let col=0;col<w;col++){
    const x=grid.box.minX+(col/grid.nx)*grid.box.w,y=grid.box.maxY-(row/grid.ny)*grid.box.h,i=row*w+col;
    const onBoundary=pointOnLoopBoundary([x,y],grid.outer,tol),inside=onBoundary||pointInPoly(x,y,grid.outer);
    if(!inside) continue;
    valid[i]=1; values[i]=sampleHeightField(sample,grid.box,x,mirrorY?-y:y,face,onBoundary);
  }
  const binary=(face?.processing?.levels||4)===2&&((face?.processing?.blend||0)/100)<=0.001;
  const strength=binary?0:clamp((params.curve||0)/100);
  return {values:smoothHeightField(values,valid,w,h,strength),valid,w,h};
}

function sampleAlignedHeightBuffer(field,grid,x,y){
  if(!field) return 0;
  const fx=clamp((x-grid.box.minX)/(grid.box.w||1))*grid.nx,fy=clamp((grid.box.maxY-y)/(grid.box.h||1))*grid.ny;
  const x0=Math.floor(fx),y0=Math.floor(fy),x1=Math.min(grid.nx,x0+1),y1=Math.min(grid.ny,y0+1),tx=fx-x0,ty=fy-y0;
  const ids=[y0*field.w+x0,y0*field.w+x1,y1*field.w+x0,y1*field.w+x1],weights=[(1-tx)*(1-ty),tx*(1-ty),(1-tx)*ty,tx*ty];
  let sum=0,ws=0; for(let i=0;i<4;i++) if(field.valid[ids[i]]){sum+=field.values[ids[i]]*weights[i];ws+=weights[i];}
  return ws>1e-9?sum/ws:0;
}

function imageFacesUseBinaryStep(state,processedFaces){
  const faces=(state.faces||[]).filter((f,i)=>f?.sourceType==='image'&&processedFaces?.[i]);
  if(!faces.length||(state.params?.binaryProfile||'step')!=='step') return false;
  return faces.some(f=>(f.processing?.levels||4)===2&&((f.processing?.blend||0)/100)<=0.001);
}


function polygonArea(poly){
  let a=0; for(let i=0,j=poly.length-1;i<poly.length;j=i++) a += poly[j][0]*poly[i][1]-poly[i][0]*poly[j][1]; return a/2;
}
function polygonCentroid(poly){
  let a=0,cx=0,cy=0;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const cross=poly[j][0]*poly[i][1]-poly[i][0]*poly[j][1]; a+=cross; cx+=(poly[j][0]+poly[i][0])*cross; cy+=(poly[j][1]+poly[i][1])*cross;
  }
  if(Math.abs(a)<1e-9){ const s=poly.reduce((p,q)=>[p[0]+q[0],p[1]+q[1]],[0,0]); return [s[0]/Math.max(1,poly.length),s[1]/Math.max(1,poly.length)]; }
  return [cx/(3*a), cy/(3*a)];
}
function distPointSeg(p,a,b){
  const vx=b[0]-a[0], vy=b[1]-a[1], wx=p[0]-a[0], wy=p[1]-a[1];
  const c=clamp((vx*wx+vy*wy)/(vx*vx+vy*vy+1e-12)); const px=a[0]+vx*c, py=a[1]+vy*c; return Math.hypot(p[0]-px,p[1]-py);
}
function cleanLoop(loop, minDist=0.01){
  const out=[]; for(const p of loop){ if(!out.length || Math.hypot(p[0]-out[out.length-1][0],p[1]-out[out.length-1][1])>minDist) out.push(p); }
  if(out.length>2 && Math.hypot(out[0][0]-out[out.length-1][0],out[0][1]-out[out.length-1][1])<minDist) out.pop();
  return out;
}
function normalizeTopologyLoop(loop, tolerance=null){
  let pts=cleanLoop(loop,1e-10);
  if(pts.length<4) return pts;
  const b=bbox2(pts), scale=Math.max(1,b.w,b.h);
  const eps=tolerance==null?scale*1e-9:Math.max(1e-12,tolerance);
  let changed=true,guard=0;
  while(changed&&pts.length>3&&guard++<8){
    changed=false; const out=[],n=pts.length;
    for(let i=0;i<n;i++){
      const a=pts[(i+n-1)%n],q=pts[i],c=pts[(i+1)%n];
      const vx=c[0]-a[0],vy=c[1]-a[1],len=Math.hypot(vx,vy);
      if(len<=eps){ changed=true; continue; }
      const cross=Math.abs(vx*(q[1]-a[1])-vy*(q[0]-a[0]));
      const dotp=(q[0]-a[0])*(q[0]-c[0])+(q[1]-a[1])*(q[1]-c[1]);
      if(cross/len<=eps&&dotp<=eps*eps){ changed=true; continue; }
      out.push(q);
    }
    if(out.length<3) break;
    pts=out;
  }
  return pts;
}
function rdpOpen(points, eps){
  if(points.length<=2) return points.slice();
  let maxD=0, idx=0, a=points[0], b=points[points.length-1];
  for(let i=1;i<points.length-1;i++){ const d=distPointSeg(points[i],a,b); if(d>maxD){maxD=d;idx=i;} }
  if(maxD>eps){ const left=rdpOpen(points.slice(0,idx+1),eps), right=rdpOpen(points.slice(idx),eps); return left.slice(0,-1).concat(right); }
  return [a,b];
}
function simplifyClosed(points, eps){
  points=cleanLoop(points, eps*0.15); if(points.length<4||eps<=0) return points;
  let best=0; for(let i=1;i<points.length;i++) if(points[i][0]<points[best][0] || (points[i][0]===points[best][0]&&points[i][1]<points[best][1])) best=i;
  const rot=points.slice(best).concat(points.slice(0,best),[points[best]]);
  const simp=rdpOpen(rot,eps); if(simp.length>1) simp.pop();
  return cleanLoop(simp, eps*0.1);
}
function isCorner(prev,p,next, preserve){
  const ax=prev[0]-p[0], ay=prev[1]-p[1], bx=next[0]-p[0], by=next[1]-p[1];
  const la=Math.hypot(ax,ay), lb=Math.hypot(bx,by); if(la<1e-9||lb<1e-9) return false;
  const cos=clamp((ax*bx+ay*by)/(la*lb),-1,1); const angle=Math.acos(cos)*180/Math.PI;
  const threshold=lerp(42,112,clamp(preserve));
  return angle<threshold;
}
function smoothClosedContour(points, passes=1, preserve=0.6){
  let pts=points.slice();
  for(let pass=0;pass<passes;pass++){
    if(pts.length<4) break;
    const out=[]; const n=pts.length;
    for(let i=0;i<n;i++){
      const prev=pts[(i+n-1)%n], p=pts[i], next=pts[(i+1)%n];
      if(isCorner(prev,p,next,preserve)){ out.push(p); continue; }
      out.push([p[0]*0.75+next[0]*0.25, p[1]*0.75+next[1]*0.25]);
      out.push([p[0]*0.25+next[0]*0.75, p[1]*0.25+next[1]*0.75]);
    }
    pts=out;
  }
  return pts;
}
function prepareContour(loop, cellSize, options={}){
  let pts=cleanLoop(loop, Math.max(1e-8,cellSize*0.04));
  const contour=clamp(options.contourSmooth||0), preserve=clamp(options.cornerPreserve??0.65), planar=clamp(options.planarOptimize??0.9);
  const tol=cellSize*lerp(0.18,2.6,contour)*(0.45+planar*0.75);
  pts=simplifyClosed(pts,tol);
  // v0.9.6.3: una sola pasada conserva la escalera de la máscara. Cuando el
  // usuario pide suavizado se aplican al menos dos pasadas, manteniendo esquinas
  // explícitas mediante cornerPreserve.
  const passes=contour<=0.001 ? 0 : Math.max(2,Math.round(lerp(1,5,contour)*(1-preserve*0.20)));
  pts=smoothClosedContour(pts,passes,preserve);
  pts=simplifyClosed(pts,tol*0.42);
  return pts.length>=3?pts:loop;
}
function extractBoundaryLoops(mask, res, scalar=null, iso=0.5){
  // Marching Squares interpolado sobre centros de celda. Cuando se entrega un
  // campo escalar, cada cruce se ubica donde el valor realmente alcanza el
  // umbral; con máscara binaria conserva el cruce a media celda.
  const W=res+2,H=res+2;
  const value=(gx,gy)=>{
    const x=gx-1,y=gy-1;
    if(x<0||y<0||x>=res||y>=res) return 0;
    return scalar ? Number(scalar[y*res+x]||0) : (mask[y*res+x]?1:0);
  };
  const pos=(gx,gy)=>[gx-0.5,gy-0.5];
  const interp=(a,b,va,vb)=>{
    const den=vb-va; let t=Math.abs(den)<1e-12?0.5:(iso-va)/den;
    t=clamp(t); return [lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
  };
  const segments=[]; const add=(a,b)=>segments.push([a,b]);
  for(let gy=0;gy<H-1;gy++) for(let gx=0;gx<W-1;gx++){
    const vtl=value(gx,gy),vtr=value(gx+1,gy),vbr=value(gx+1,gy+1),vbl=value(gx,gy+1);
    const tl=vtl>=iso,tr=vtr>=iso,br=vbr>=iso,bl=vbl>=iso;
    const code=(tl?8:0)|(tr?4:0)|(br?2:0)|(bl?1:0); if(code===0||code===15) continue;
    const ptl=pos(gx,gy),ptr=pos(gx+1,gy),pbr=pos(gx+1,gy+1),pbl=pos(gx,gy+1);
    const top=interp(ptl,ptr,vtl,vtr),right=interp(ptr,pbr,vtr,vbr),bottom=interp(pbl,pbr,vbl,vbr),left=interp(ptl,pbl,vtl,vbl);
    if(code===1) add(left,bottom);
    else if(code===2) add(bottom,right);
    else if(code===3) add(left,right);
    else if(code===4) add(right,top);
    else if(code===5){
      // En el empate exacto se preserva conectividad 4 del foreground para no
      // unir islas que solo se tocan diagonalmente.
      const center=(vtl+vtr+vbr+vbl)*0.25;
      if(center>iso){ add(top,left); add(bottom,right); }
      else { add(top,right); add(bottom,left); }
    }
    else if(code===6) add(bottom,top);
    else if(code===7) add(top,left);
    else if(code===8) add(top,left);
    else if(code===9) add(top,bottom);
    else if(code===10){
      const center=(vtl+vtr+vbr+vbl)*0.25;
      if(center>iso){ add(top,right); add(bottom,left); }
      else { add(top,left); add(bottom,right); }
    }
    else if(code===11) add(top,right);
    else if(code===12) add(right,left);
    else if(code===13) add(right,bottom);
    else if(code===14) add(bottom,left);
  }
  const key=p=>Math.round(p[0]*1e8)+','+Math.round(p[1]*1e8);
  const point=new Map(),adj=new Map(),edgeSet=new Set();
  function link(a,b){
    const ka=key(a),kb=key(b),ek=ka<kb?ka+'|'+kb:kb+'|'+ka;
    if(ka===kb||edgeSet.has(ek)) return; edgeSet.add(ek); point.set(ka,a); point.set(kb,b);
    if(!adj.has(ka)) adj.set(ka,[]); if(!adj.has(kb)) adj.set(kb,[]);
    adj.get(ka).push(kb); adj.get(kb).push(ka);
  }
  for(const [a,b] of segments) link(a,b);
  const used=new Set(),loops=[];
  for(const ek of edgeSet){
    if(used.has(ek)) continue;
    const [start,next0]=ek.split('|'); let prev=null,cur=start,next=next0; const loop=[];
    for(let guard=0;guard<edgeSet.size+8;guard++){
      loop.push(point.get(cur)); const e=cur<next?cur+'|'+next:next+'|'+cur; used.add(e);
      prev=cur; cur=next; if(cur===start) break;
      const ns=adj.get(cur)||[]; let candidate=null;
      for(const n of ns){ if(n===prev) continue; const ce=cur<n?cur+'|'+n:n+'|'+cur; if(!used.has(ce)){candidate=n;break;} }
      if(candidate===null) for(const n of ns) if(n!==prev){candidate=n;break;}
      if(candidate===null) break; next=candidate;
    }
    if(loop.length>=3&&cur===start) loops.push(loop);
  }
  return loops;
}
function gridLoopToLocal(loop, box, res){
  return loop.map(p=>[box.minX + (p[0]/res)*box.w, box.maxY - (p[1]/res)*box.h]);
}
function loopBounds(poly){
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity; for(const p of poly){minX=Math.min(minX,p[0]);minY=Math.min(minY,p[1]);maxX=Math.max(maxX,p[0]);maxY=Math.max(maxY,p[1]);} return {minX,minY,maxX,maxY,w:maxX-minX,h:maxY-minY};
}
function regularizeRoundish(poly, options={}){
  const b=loopBounds(poly), area=Math.abs(polygonArea(poly)); if(poly.length<16 || area<1e-6) return poly;
  const ratio=Math.min(b.w,b.h)/(Math.max(b.w,b.h)+1e-9);
  const boxArea=b.w*b.h; const fill=area/(boxArea+1e-9);
  const contour=clamp(options.contourSmooth||0);
  // Círculos/anillos vistos como contornos casi redondos: reconstrucción circular limpia.
  if(ratio>0.72 && fill>0.50 && fill<0.92 && contour>0.25){
    const c=polygonCentroid(poly); let r=0; for(const p of poly) r+=Math.hypot(p[0]-c[0],p[1]-c[1]); r/=poly.length;
    const n=Math.max(40, Math.min(256, Math.round(Math.sqrt(area)*10)));
    const out=[]; for(let i=0;i<n;i++){ const a=i*Math.PI*2/n; out.push([c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r]); }
    return out;
  }
  return poly;
}
function contourConvexityScore(pts){
  if(pts.length<4) return 1;
  let pos=0, neg=0, total=0; const n=pts.length;
  for(let i=0;i<n;i++){
    const a=pts[(i+n-1)%n], b=pts[i], c=pts[(i+1)%n];
    const ux=b[0]-a[0], uy=b[1]-a[1], vx=c[0]-b[0], vy=c[1]-b[1];
    const cr=ux*vy-uy*vx;
    if(Math.abs(cr)>1e-9){ total++; if(cr>0) pos++; else neg++; }
  }
  return total?Math.max(pos,neg)/total:1;
}
function constrainLoopInsideConvexPolygon(loop, container){
  if(!loop||!container||loop.length<3||container.length<3||contourConvexityScore(container)<0.995) return loop;
  const c=polygonCentroid(container);
  if(!pointInPoly(c[0],c[1],container)) return loop;
  let changed=false;
  const out=loop.map(p=>{
    if(pointInPoly(p[0],p[1],container)) return p;
    changed=true;
    let lo=0,hi=1;
    for(let i=0;i<42;i++){
      const t=(lo+hi)*0.5, q=[c[0]+(p[0]-c[0])*t,c[1]+(p[1]-c[1])*t];
      if(pointInPoly(q[0],q[1],container)) lo=t; else hi=t;
    }
    const t=Math.max(0,lo-1e-7);
    return [c[0]+(p[0]-c[0])*t,c[1]+(p[1]-c[1])*t];
  });
  return changed?normalizeTopologyLoop(cleanLoop(out,1e-9)):loop;
}
function offsetContourStable(pts, amount){
  // Offset local por normales de segmento. Solo se usa en contornos casi convexos;
  // en letras/anillos concavos se desactiva para evitar espinas o cables internos.
  const n=pts.length, area=polygonArea(pts), out=[];
  const sign=area>=0 ? 1 : -1;
  for(let i=0;i<n;i++){
    const prev=pts[(i+n-1)%n], p=pts[i], next=pts[(i+1)%n];
    const e1=[p[0]-prev[0], p[1]-prev[1]], e2=[next[0]-p[0], next[1]-p[1]];
    const l1=Math.hypot(e1[0],e1[1])||1, l2=Math.hypot(e2[0],e2[1])||1;
    // normal exterior aproximada. Para CCW el exterior queda a la derecha.
    const n1=[ sign*e1[1]/l1, -sign*e1[0]/l1 ];
    const n2=[ sign*e2[1]/l2, -sign*e2[0]/l2 ];
    let nx=n1[0]+n2[0], ny=n1[1]+n2[1];
    const ln=Math.hypot(nx,ny)||1; nx/=ln; ny/=ln;
    out.push([p[0]+nx*amount, p[1]+ny*amount]);
  }
  return out;
}


const __stlgEarcut = (function(){


function earcut(data, holeIndices, dim) {

    dim = dim || 2;

    var hasHoles = holeIndices && holeIndices.length,
        outerLen = hasHoles ? holeIndices[0] * dim : data.length,
        outerNode = linkedList(data, 0, outerLen, dim, true),
        triangles = [];

    if (!outerNode || outerNode.next === outerNode.prev) return triangles;

    var minX, minY, maxX, maxY, x, y, invSize;

    if (hasHoles) outerNode = eliminateHoles(data, holeIndices, outerNode, dim);

    // if the shape is not too simple, we'll use z-order curve hash later; calculate polygon bbox
    if (data.length > 80 * dim) {
        minX = maxX = data[0];
        minY = maxY = data[1];

        for (var i = dim; i < outerLen; i += dim) {
            x = data[i];
            y = data[i + 1];
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
        }

        // minX, minY and invSize are later used to transform coords into integers for z-order calculation
        invSize = Math.max(maxX - minX, maxY - minY);
        invSize = invSize !== 0 ? 32767 / invSize : 0;
    }

    earcutLinked(outerNode, triangles, dim, minX, minY, invSize, 0);

    return triangles;
}

// create a circular doubly linked list from polygon points in the specified winding order
function linkedList(data, start, end, dim, clockwise) {
    var i, last;

    if (clockwise === (signedArea(data, start, end, dim) > 0)) {
        for (i = start; i < end; i += dim) last = insertNode(i, data[i], data[i + 1], last);
    } else {
        for (i = end - dim; i >= start; i -= dim) last = insertNode(i, data[i], data[i + 1], last);
    }

    if (last && equals(last, last.next)) {
        removeNode(last);
        last = last.next;
    }

    return last;
}

// eliminate colinear or duplicate points
function filterPoints(start, end) {
    if (!start) return start;
    if (!end) end = start;

    var p = start,
        again;
    do {
        again = false;

        if (!p.steiner && (equals(p, p.next) || area(p.prev, p, p.next) === 0)) {
            removeNode(p);
            p = end = p.prev;
            if (p === p.next) break;
            again = true;

        } else {
            p = p.next;
        }
    } while (again || p !== end);

    return end;
}

// main ear slicing loop which triangulates a polygon (given as a linked list)
function earcutLinked(ear, triangles, dim, minX, minY, invSize, pass) {
    if (!ear) return;

    // interlink polygon nodes in z-order
    if (!pass && invSize) indexCurve(ear, minX, minY, invSize);

    var stop = ear,
        prev, next;

    // iterate through ears, slicing them one by one
    while (ear.prev !== ear.next) {
        prev = ear.prev;
        next = ear.next;

        if (invSize ? isEarHashed(ear, minX, minY, invSize) : isEar(ear)) {
            // cut off the triangle
            triangles.push(prev.i / dim | 0);
            triangles.push(ear.i / dim | 0);
            triangles.push(next.i / dim | 0);

            removeNode(ear);

            // skipping the next vertex leads to less sliver triangles
            ear = next.next;
            stop = next.next;

            continue;
        }

        ear = next;

        // if we looped through the whole remaining polygon and can't find any more ears
        if (ear === stop) {
            // try filtering points and slicing again
            if (!pass) {
                earcutLinked(filterPoints(ear), triangles, dim, minX, minY, invSize, 1);

            // if this didn't work, try curing all small self-intersections locally
            } else if (pass === 1) {
                ear = cureLocalIntersections(filterPoints(ear), triangles, dim);
                earcutLinked(ear, triangles, dim, minX, minY, invSize, 2);

            // as a last resort, try splitting the remaining polygon into two
            } else if (pass === 2) {
                splitEarcut(ear, triangles, dim, minX, minY, invSize);
            }

            break;
        }
    }
}

// check whether a polygon node forms a valid ear with adjacent nodes
function isEar(ear) {
    var a = ear.prev,
        b = ear,
        c = ear.next;

    if (area(a, b, c) >= 0) return false; // reflex, can't be an ear

    // now make sure we don't have other points inside the potential ear
    var ax = a.x, bx = b.x, cx = c.x, ay = a.y, by = b.y, cy = c.y;

    // triangle bbox; min & max are calculated like this for speed
    var x0 = ax < bx ? (ax < cx ? ax : cx) : (bx < cx ? bx : cx),
        y0 = ay < by ? (ay < cy ? ay : cy) : (by < cy ? by : cy),
        x1 = ax > bx ? (ax > cx ? ax : cx) : (bx > cx ? bx : cx),
        y1 = ay > by ? (ay > cy ? ay : cy) : (by > cy ? by : cy);

    var p = c.next;
    while (p !== a) {
        if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 &&
            pointInTriangle(ax, ay, bx, by, cx, cy, p.x, p.y) &&
            area(p.prev, p, p.next) >= 0) return false;
        p = p.next;
    }

    return true;
}

function isEarHashed(ear, minX, minY, invSize) {
    var a = ear.prev,
        b = ear,
        c = ear.next;

    if (area(a, b, c) >= 0) return false; // reflex, can't be an ear

    var ax = a.x, bx = b.x, cx = c.x, ay = a.y, by = b.y, cy = c.y;

    // triangle bbox; min & max are calculated like this for speed
    var x0 = ax < bx ? (ax < cx ? ax : cx) : (bx < cx ? bx : cx),
        y0 = ay < by ? (ay < cy ? ay : cy) : (by < cy ? by : cy),
        x1 = ax > bx ? (ax > cx ? ax : cx) : (bx > cx ? bx : cx),
        y1 = ay > by ? (ay > cy ? ay : cy) : (by > cy ? by : cy);

    // z-order range for the current triangle bbox;
    var minZ = zOrder(x0, y0, minX, minY, invSize),
        maxZ = zOrder(x1, y1, minX, minY, invSize);

    var p = ear.prevZ,
        n = ear.nextZ;

    // look for points inside the triangle in both directions
    while (p && p.z >= minZ && n && n.z <= maxZ) {
        if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 && p !== a && p !== c &&
            pointInTriangle(ax, ay, bx, by, cx, cy, p.x, p.y) && area(p.prev, p, p.next) >= 0) return false;
        p = p.prevZ;

        if (n.x >= x0 && n.x <= x1 && n.y >= y0 && n.y <= y1 && n !== a && n !== c &&
            pointInTriangle(ax, ay, bx, by, cx, cy, n.x, n.y) && area(n.prev, n, n.next) >= 0) return false;
        n = n.nextZ;
    }

    // look for remaining points in decreasing z-order
    while (p && p.z >= minZ) {
        if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 && p !== a && p !== c &&
            pointInTriangle(ax, ay, bx, by, cx, cy, p.x, p.y) && area(p.prev, p, p.next) >= 0) return false;
        p = p.prevZ;
    }

    // look for remaining points in increasing z-order
    while (n && n.z <= maxZ) {
        if (n.x >= x0 && n.x <= x1 && n.y >= y0 && n.y <= y1 && n !== a && n !== c &&
            pointInTriangle(ax, ay, bx, by, cx, cy, n.x, n.y) && area(n.prev, n, n.next) >= 0) return false;
        n = n.nextZ;
    }

    return true;
}

// go through all polygon nodes and cure small local self-intersections
function cureLocalIntersections(start, triangles, dim) {
    var p = start;
    do {
        var a = p.prev,
            b = p.next.next;

        if (!equals(a, b) && intersects(a, p, p.next, b) && locallyInside(a, b) && locallyInside(b, a)) {

            triangles.push(a.i / dim | 0);
            triangles.push(p.i / dim | 0);
            triangles.push(b.i / dim | 0);

            // remove two nodes involved
            removeNode(p);
            removeNode(p.next);

            p = start = b;
        }
        p = p.next;
    } while (p !== start);

    return filterPoints(p);
}

// try splitting polygon into two and triangulate them independently
function splitEarcut(start, triangles, dim, minX, minY, invSize) {
    // look for a valid diagonal that divides the polygon into two
    var a = start;
    do {
        var b = a.next.next;
        while (b !== a.prev) {
            if (a.i !== b.i && isValidDiagonal(a, b)) {
                // split the polygon in two by the diagonal
                var c = splitPolygon(a, b);

                // filter colinear points around the cuts
                a = filterPoints(a, a.next);
                c = filterPoints(c, c.next);

                // run earcut on each half
                earcutLinked(a, triangles, dim, minX, minY, invSize, 0);
                earcutLinked(c, triangles, dim, minX, minY, invSize, 0);
                return;
            }
            b = b.next;
        }
        a = a.next;
    } while (a !== start);
}

// link every hole into the outer loop, producing a single-ring polygon without holes
function eliminateHoles(data, holeIndices, outerNode, dim) {
    var queue = [],
        i, len, start, end, list;

    for (i = 0, len = holeIndices.length; i < len; i++) {
        start = holeIndices[i] * dim;
        end = i < len - 1 ? holeIndices[i + 1] * dim : data.length;
        list = linkedList(data, start, end, dim, false);
        if (list === list.next) list.steiner = true;
        queue.push(getLeftmost(list));
    }

    queue.sort(compareX);

    // process holes from left to right
    for (i = 0; i < queue.length; i++) {
        outerNode = eliminateHole(queue[i], outerNode);
    }

    return outerNode;
}

function compareX(a, b) {
    return a.x - b.x;
}

// find a bridge between vertices that connects hole with an outer ring and and link it
function eliminateHole(hole, outerNode) {
    var bridge = findHoleBridge(hole, outerNode);
    if (!bridge) {
        return outerNode;
    }

    var bridgeReverse = splitPolygon(bridge, hole);

    // filter collinear points around the cuts
    filterPoints(bridgeReverse, bridgeReverse.next);
    return filterPoints(bridge, bridge.next);
}

// David Eberly's algorithm for finding a bridge between hole and outer polygon
function findHoleBridge(hole, outerNode) {
    var p = outerNode,
        hx = hole.x,
        hy = hole.y,
        qx = -Infinity,
        m;

    // find a segment intersected by a ray from the hole's leftmost point to the left;
    // segment's endpoint with lesser x will be potential connection point
    do {
        if (hy <= p.y && hy >= p.next.y && p.next.y !== p.y) {
            var x = p.x + (hy - p.y) * (p.next.x - p.x) / (p.next.y - p.y);
            if (x <= hx && x > qx) {
                qx = x;
                m = p.x < p.next.x ? p : p.next;
                if (x === hx) return m; // hole touches outer segment; pick leftmost endpoint
            }
        }
        p = p.next;
    } while (p !== outerNode);

    if (!m) return null;

    // look for points inside the triangle of hole point, segment intersection and endpoint;
    // if there are no points found, we have a valid connection;
    // otherwise choose the point of the minimum angle with the ray as connection point

    var stop = m,
        mx = m.x,
        my = m.y,
        tanMin = Infinity,
        tan;

    p = m;

    do {
        if (hx >= p.x && p.x >= mx && hx !== p.x &&
                pointInTriangle(hy < my ? hx : qx, hy, mx, my, hy < my ? qx : hx, hy, p.x, p.y)) {

            tan = Math.abs(hy - p.y) / (hx - p.x); // tangential

            if (locallyInside(p, hole) &&
                (tan < tanMin || (tan === tanMin && (p.x > m.x || (p.x === m.x && sectorContainsSector(m, p)))))) {
                m = p;
                tanMin = tan;
            }
        }

        p = p.next;
    } while (p !== stop);

    return m;
}

// whether sector in vertex m contains sector in vertex p in the same coordinates
function sectorContainsSector(m, p) {
    return area(m.prev, m, p.prev) < 0 && area(p.next, m, m.next) < 0;
}

// interlink polygon nodes in z-order
function indexCurve(start, minX, minY, invSize) {
    var p = start;
    do {
        if (p.z === 0) p.z = zOrder(p.x, p.y, minX, minY, invSize);
        p.prevZ = p.prev;
        p.nextZ = p.next;
        p = p.next;
    } while (p !== start);

    p.prevZ.nextZ = null;
    p.prevZ = null;

    sortLinked(p);
}

// Simon Tatham's linked list merge sort algorithm
// http://www.chiark.greenend.org.uk/~sgtatham/algorithms/listsort.html
function sortLinked(list) {
    var i, p, q, e, tail, numMerges, pSize, qSize,
        inSize = 1;

    do {
        p = list;
        list = null;
        tail = null;
        numMerges = 0;

        while (p) {
            numMerges++;
            q = p;
            pSize = 0;
            for (i = 0; i < inSize; i++) {
                pSize++;
                q = q.nextZ;
                if (!q) break;
            }
            qSize = inSize;

            while (pSize > 0 || (qSize > 0 && q)) {

                if (pSize !== 0 && (qSize === 0 || !q || p.z <= q.z)) {
                    e = p;
                    p = p.nextZ;
                    pSize--;
                } else {
                    e = q;
                    q = q.nextZ;
                    qSize--;
                }

                if (tail) tail.nextZ = e;
                else list = e;

                e.prevZ = tail;
                tail = e;
            }

            p = q;
        }

        tail.nextZ = null;
        inSize *= 2;

    } while (numMerges > 1);

    return list;
}

// z-order of a point given coords and inverse of the longer side of data bbox
function zOrder(x, y, minX, minY, invSize) {
    // coords are transformed into non-negative 15-bit integer range
    x = (x - minX) * invSize | 0;
    y = (y - minY) * invSize | 0;

    x = (x | (x << 8)) & 0x00FF00FF;
    x = (x | (x << 4)) & 0x0F0F0F0F;
    x = (x | (x << 2)) & 0x33333333;
    x = (x | (x << 1)) & 0x55555555;

    y = (y | (y << 8)) & 0x00FF00FF;
    y = (y | (y << 4)) & 0x0F0F0F0F;
    y = (y | (y << 2)) & 0x33333333;
    y = (y | (y << 1)) & 0x55555555;

    return x | (y << 1);
}

// find the leftmost node of a polygon ring
function getLeftmost(start) {
    var p = start,
        leftmost = start;
    do {
        if (p.x < leftmost.x || (p.x === leftmost.x && p.y < leftmost.y)) leftmost = p;
        p = p.next;
    } while (p !== start);

    return leftmost;
}

// check if a point lies within a convex triangle
function pointInTriangle(ax, ay, bx, by, cx, cy, px, py) {
    return (cx - px) * (ay - py) >= (ax - px) * (cy - py) &&
           (ax - px) * (by - py) >= (bx - px) * (ay - py) &&
           (bx - px) * (cy - py) >= (cx - px) * (by - py);
}

// check if a diagonal between two polygon nodes is valid (lies in polygon interior)
function isValidDiagonal(a, b) {
    return a.next.i !== b.i && a.prev.i !== b.i && !intersectsPolygon(a, b) && // dones't intersect other edges
           (locallyInside(a, b) && locallyInside(b, a) && middleInside(a, b) && // locally visible
            (area(a.prev, a, b.prev) || area(a, b.prev, b)) || // does not create opposite-facing sectors
            equals(a, b) && area(a.prev, a, a.next) > 0 && area(b.prev, b, b.next) > 0); // special zero-length case
}

// signed area of a triangle
function area(p, q, r) {
    return (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y);
}

// check if two points are equal
function equals(p1, p2) {
    return p1.x === p2.x && p1.y === p2.y;
}

// check if two segments intersect
function intersects(p1, q1, p2, q2) {
    var o1 = sign(area(p1, q1, p2));
    var o2 = sign(area(p1, q1, q2));
    var o3 = sign(area(p2, q2, p1));
    var o4 = sign(area(p2, q2, q1));

    if (o1 !== o2 && o3 !== o4) return true; // general case

    if (o1 === 0 && onSegment(p1, p2, q1)) return true; // p1, q1 and p2 are collinear and p2 lies on p1q1
    if (o2 === 0 && onSegment(p1, q2, q1)) return true; // p1, q1 and q2 are collinear and q2 lies on p1q1
    if (o3 === 0 && onSegment(p2, p1, q2)) return true; // p2, q2 and p1 are collinear and p1 lies on p2q2
    if (o4 === 0 && onSegment(p2, q1, q2)) return true; // p2, q2 and q1 are collinear and q1 lies on p2q2

    return false;
}

// for collinear points p, q, r, check if point q lies on segment pr
function onSegment(p, q, r) {
    return q.x <= Math.max(p.x, r.x) && q.x >= Math.min(p.x, r.x) && q.y <= Math.max(p.y, r.y) && q.y >= Math.min(p.y, r.y);
}

function sign(num) {
    return num > 0 ? 1 : num < 0 ? -1 : 0;
}

// check if a polygon diagonal intersects any polygon segments
function intersectsPolygon(a, b) {
    var p = a;
    do {
        if (p.i !== a.i && p.next.i !== a.i && p.i !== b.i && p.next.i !== b.i &&
                intersects(p, p.next, a, b)) return true;
        p = p.next;
    } while (p !== a);

    return false;
}

// check if a polygon diagonal is locally inside the polygon
function locallyInside(a, b) {
    return area(a.prev, a, a.next) < 0 ?
        area(a, b, a.next) >= 0 && area(a, a.prev, b) >= 0 :
        area(a, b, a.prev) < 0 || area(a, a.next, b) < 0;
}

// check if the middle point of a polygon diagonal is inside the polygon
function middleInside(a, b) {
    var p = a,
        inside = false,
        px = (a.x + b.x) / 2,
        py = (a.y + b.y) / 2;
    do {
        if (((p.y > py) !== (p.next.y > py)) && p.next.y !== p.y &&
                (px < (p.next.x - p.x) * (py - p.y) / (p.next.y - p.y) + p.x))
            inside = !inside;
        p = p.next;
    } while (p !== a);

    return inside;
}

// link two polygon vertices with a bridge; if the vertices belong to the same ring, it splits polygon into two;
// if one belongs to the outer ring and another to a hole, it merges it into a single ring
function splitPolygon(a, b) {
    var a2 = new Node(a.i, a.x, a.y),
        b2 = new Node(b.i, b.x, b.y),
        an = a.next,
        bp = b.prev;

    a.next = b;
    b.prev = a;

    a2.next = an;
    an.prev = a2;

    b2.next = a2;
    a2.prev = b2;

    bp.next = b2;
    b2.prev = bp;

    return b2;
}

// create a node and optionally link it with previous one (in a circular doubly linked list)
function insertNode(i, x, y, last) {
    var p = new Node(i, x, y);

    if (!last) {
        p.prev = p;
        p.next = p;

    } else {
        p.next = last.next;
        p.prev = last;
        last.next.prev = p;
        last.next = p;
    }
    return p;
}

function removeNode(p) {
    p.next.prev = p.prev;
    p.prev.next = p.next;

    if (p.prevZ) p.prevZ.nextZ = p.nextZ;
    if (p.nextZ) p.nextZ.prevZ = p.prevZ;
}

function Node(i, x, y) {
    // vertex index in coordinates array
    this.i = i;

    // vertex coordinates
    this.x = x;
    this.y = y;

    // previous and next vertex nodes in a polygon ring
    this.prev = null;
    this.next = null;

    // z-order curve value
    this.z = 0;

    // previous and next nodes in z-order
    this.prevZ = null;
    this.nextZ = null;

    // indicates whether this is a steiner point
    this.steiner = false;
}

// return a percentage difference between the polygon area and its triangulation area;
// used to verify correctness of triangulation
earcut.deviation = function (data, holeIndices, dim, triangles) {
    var hasHoles = holeIndices && holeIndices.length;
    var outerLen = hasHoles ? holeIndices[0] * dim : data.length;

    var polygonArea = Math.abs(signedArea(data, 0, outerLen, dim));
    if (hasHoles) {
        for (var i = 0, len = holeIndices.length; i < len; i++) {
            var start = holeIndices[i] * dim;
            var end = i < len - 1 ? holeIndices[i + 1] * dim : data.length;
            polygonArea -= Math.abs(signedArea(data, start, end, dim));
        }
    }

    var trianglesArea = 0;
    for (i = 0; i < triangles.length; i += 3) {
        var a = triangles[i] * dim;
        var b = triangles[i + 1] * dim;
        var c = triangles[i + 2] * dim;
        trianglesArea += Math.abs(
            (data[a] - data[c]) * (data[b + 1] - data[a + 1]) -
            (data[a] - data[b]) * (data[c + 1] - data[a + 1]));
    }

    return polygonArea === 0 && trianglesArea === 0 ? 0 :
        Math.abs((trianglesArea - polygonArea) / polygonArea);
};

function signedArea(data, start, end, dim) {
    var sum = 0;
    for (var i = start, j = end - dim; i < end; i += dim) {
        sum += (data[j] - data[i]) * (data[i + 1] + data[j + 1]);
        j = i;
    }
    return sum;
}

// turn a polygon in a multi-dimensional array form (e.g. as in GeoJSON) into a form Earcut accepts
earcut.flatten = function (data) {
    var dim = data[0][0].length,
        result = {vertices: [], holes: [], dimensions: dim},
        holeIndex = 0;

    for (var i = 0; i < data.length; i++) {
        for (var j = 0; j < data[i].length; j++) {
            for (var d = 0; d < dim; d++) result.vertices.push(data[i][j][d]);
        }
        if (i > 0) {
            holeIndex += data[i - 1].length;
            result.holes.push(holeIndex);
        }
    }
    return result;
};
return earcut;
})();

function orientLoop(poly, ccw=true){
  const a=polygonArea(poly);
  if((ccw && a<0) || (!ccw && a>0)) return poly.slice().reverse();
  return poly.slice();
}
function pointInTriangle2(p,a,b,c){
  const v0=[c[0]-a[0],c[1]-a[1]], v1=[b[0]-a[0],b[1]-a[1]], v2=[p[0]-a[0],p[1]-a[1]];
  const dot00=v0[0]*v0[0]+v0[1]*v0[1], dot01=v0[0]*v1[0]+v0[1]*v1[1], dot02=v0[0]*v2[0]+v0[1]*v2[1], dot11=v1[0]*v1[0]+v1[1]*v1[1], dot12=v1[0]*v2[0]+v1[1]*v2[1];
  const inv=1/(dot00*dot11-dot01*dot01+1e-18); const u=(dot11*dot02-dot01*dot12)*inv, v=(dot00*dot12-dot01*dot02)*inv;
  return u>=-1e-9 && v>=-1e-9 && u+v<=1+1e-9;
}
function pointStrictlyInTriangle2(p,a,b,c){
  const eps=1e-7;
  if(Math.hypot(p[0]-a[0],p[1]-a[1])<eps || Math.hypot(p[0]-b[0],p[1]-b[1])<eps || Math.hypot(p[0]-c[0],p[1]-c[1])<eps) return false;
  const v0=[c[0]-a[0],c[1]-a[1]], v1=[b[0]-a[0],b[1]-a[1]], v2=[p[0]-a[0],p[1]-a[1]];
  const dot00=v0[0]*v0[0]+v0[1]*v0[1], dot01=v0[0]*v1[0]+v0[1]*v1[1], dot02=v0[0]*v2[0]+v0[1]*v2[1], dot11=v1[0]*v1[0]+v1[1]*v1[1], dot12=v1[0]*v2[0]+v1[1]*v2[1];
  const inv=1/(dot00*dot11-dot01*dot01+1e-18); const u=(dot11*dot02-dot01*dot12)*inv, v=(dot00*dot12-dot01*dot02)*inv;
  return u>eps && v>eps && u+v<1-eps;
}
function segIntersects(a,b,c,d){
  function o(p,q,r){ return (q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]); }
  function near(p,q){ return Math.hypot(p[0]-q[0],p[1]-q[1])<1e-8; }
  if(near(a,c)||near(a,d)||near(b,c)||near(b,d)) return false;
  const o1=o(a,b,c), o2=o(a,b,d), o3=o(c,d,a), o4=o(c,d,b);
  return (o1*o2<0 && o3*o4<0);
}
function visibleBridge(a,b, polys){
  for(const poly of polys){
    for(let i=0;i<poly.length;i++){
      const c=poly[i], d=poly[(i+1)%poly.length];
      if(segIntersects(a,b,c,d)) return false;
    }
  }
  return true;
}
function bridgeHole(poly, hole, allPolys){
  if(!hole.length) return poly;
  hole=orientLoop(hole,false); // holes clockwise
  let hi=0; for(let i=1;i<hole.length;i++) if(hole[i][0]>hole[hi][0] || (hole[i][0]===hole[hi][0] && hole[i][1]<hole[hi][1])) hi=i;
  const hp=hole[hi]; let oi=-1, best=Infinity;
  for(let i=0;i<poly.length;i++){
    const op=poly[i]; const d=(op[0]-hp[0])*(op[0]-hp[0])+(op[1]-hp[1])*(op[1]-hp[1]);
    if(d<best && visibleBridge(hp,op,allPolys)){ best=d; oi=i; }
  }
  if(oi<0){ for(let i=0;i<poly.length;i++){ const op=poly[i]; const d=(op[0]-hp[0])*(op[0]-hp[0])+(op[1]-hp[1])*(op[1]-hp[1]); if(d<best){best=d;oi=i;} } }
  const ring=[];
  for(let t=0;t<hole.length;t++) ring.push(hole[(hi+t)%hole.length]);
  ring.push(hole[hi]);
  return poly.slice(0,oi+1).concat([hp], ring.slice(1), [poly[oi]], poly.slice(oi+1));
}
function triangulateSimpleEar(poly){
  poly=cleanLoop(orientLoop(poly,true),1e-8);
  const n=poly.length; if(n<3) return [];
  if(n===3) return [[0,1,2]];
  const idx=[]; for(let i=0;i<n;i++) idx.push(i);
  const tris=[]; let guard=0;
  const eps=Math.max(1e-12, Math.abs(polygonArea(poly))*1e-12);
  while(idx.length>3 && guard++<n*n*8){
    let cut=false;
    for(let ii=0;ii<idx.length;ii++){
      const ia=idx[(ii+idx.length-1)%idx.length], ib=idx[ii], ic=idx[(ii+1)%idx.length];
      const a=poly[ia], b=poly[ib], c=poly[ic];
      const ar=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
      if(ar<=eps) continue;
      let inside=false;
      for(let jj=0;jj<idx.length;jj++){
        const ip=idx[jj]; if(ip===ia||ip===ib||ip===ic) continue;
        if(pointInTriangle2(poly[ip],a,b,c)){ inside=true; break; }
      }
      if(inside) continue;
      tris.push([ia,ib,ic]); idx.splice(ii,1); cut=true; break;
    }
    if(!cut) break;
  }
  if(idx.length===3) tris.push([idx[0],idx[1],idx[2]]);
  if(!tris.length && n>=3){ for(let i=1;i<n-1;i++) tris.push([0,i,i+1]); }
  return tris;
}
function triangulatePolygonWithHoles(outer, holes=[]){
  const ob=bbox2(outer), scale=Math.max(1,ob.w,ob.h);
  const cleanTol=Math.max(1e-8,Math.min(1e-4,scale*2.5e-6));
  outer=orientLoop(normalizeTopologyLoop(cleanLoop(outer,cleanTol)),true);
  const cleanedHoles=[];
  for(const raw of holes||[]){
    const h=orientLoop(normalizeTopologyLoop(cleanLoop(raw,cleanTol)),false);
    if(h.length<3 || Math.abs(polygonArea(h))<cleanTol*cleanTol) continue;
    const c=polygonCentroid(h);
    if(!pointInPoly(c[0],c[1],outer)) continue;
    cleanedHoles.push(h);
  }
  let poly=[]; const data=[]; const holeIndices=[];
  for(const p of outer){ poly.push(p); data.push(p[0],p[1]); }
  for(const h of cleanedHoles){
    holeIndices.push(poly.length);
    for(const p of h){ poly.push(p); data.push(p[0],p[1]); }
  }
  let flat=[];
  try{ flat=__stlgEarcut(data,holeIndices,2)||[]; }catch(e){ flat=[]; }
  let tris=[];
  for(let i=0;i+2<flat.length;i+=3) tris.push([flat[i],flat[i+1],flat[i+2]]);

  // Earcut puede devolver cero o una triangulación parcial ante loops casi
  // degenerados. Se valida el área antes de aceptarla.
  const targetArea=Math.max(0,Math.abs(polygonArea(outer))-cleanedHoles.reduce((a,h)=>a+Math.abs(polygonArea(h)),0));
  let triArea=0;
  for(const t of tris){ const a=poly[t[0]],c=poly[t[1]],d=poly[t[2]]; if(a&&c&&d) triArea+=Math.abs(polygonArea([a,c,d])); }
  const areaOk=targetArea<=cleanTol*cleanTol || Math.abs(triArea-targetArea)<=Math.max(cleanTol*cleanTol,targetArea*0.02);

  if((!tris.length||!areaOk) && outer.length>=3){
    let bridged=outer.slice();
    const all=[outer].concat(cleanedHoles);
    for(const h of cleanedHoles) bridged=bridgeHole(bridged,h,all);
    bridged=cleanLoop(orientLoop(bridged,true),cleanTol*0.25);
    poly=bridged; tris=triangulateSimpleEar(bridged);
  }
  let finalArea=0;
  for(const t of tris){ const a=poly[t[0]],b=poly[t[1]],c=poly[t[2]]; if(a&&b&&c) finalArea+=Math.abs(polygonArea([a,b,c])); }
  const diff=Math.abs(finalArea-targetArea), maxDiff=Math.max(cleanTol*cleanTol,targetArea*0.02);
  const coverage=targetArea>1e-9?finalArea/targetArea:1;
  const finalOk=tris.length>0&&(diff<=maxDiff || coverage>=0.985);
  if(!finalOk) throw new Error('No se pudo triangular una región con huecos sin perder área; simplifica o separa el contorno.');
  return {poly,tris,holes:cleanedHoles};
}
function buildLoopGroupsFromMask(mask, box, res, cellSize, options={}, scalar=null, iso=0.5){
  const raw=extractBoundaryLoops(mask,res,scalar,iso);
  const loops=[];
  for(const loop of raw){
    if(loop.length<4) continue;
    let local=gridLoopToLocal(loop,box,res);
    local=prepareContour(local,cellSize,options);
    local=regularizeRoundish(local,options);
    local=normalizeTopologyLoop(cleanLoop(local,cellSize*0.025),Math.max(1e-10,cellSize*1e-7));
    const area=polygonArea(local); if(Math.abs(area)<cellSize*cellSize*0.18 || local.length<3) continue;
    loops.push({pts:local, area, abs:Math.abs(area), c:polygonCentroid(local), depth:0});
  }
  loops.sort((a,b)=>b.abs-a.abs);
  for(let i=0;i<loops.length;i++){
    let depth=0;
    for(let j=0;j<loops.length;j++) if(i!==j && loops[j].abs>loops[i].abs && pointInPoly(loops[i].c[0],loops[i].c[1],loops[j].pts)) depth++;
    loops[i].depth=depth;
  }
  const groups=[];
  for(const l of loops){
    if(l.depth%2!==0) continue;
    const outer=orientLoop(l.pts,true);
    const holes=[];
    for(const h of loops){
      if(h.depth===l.depth+1 && pointInPoly(h.c[0],h.c[1],outer)) holes.push(orientLoop(h.pts,false));
    }
    groups.push({outer, holes, allLoops:[outer].concat(holes)});
  }
  return groups;
}
function refinePlanarTriangulation(poly,tris,maxEdgeLen,maxPasses=24,preserveBoundary=false){
  const pts=poly.map(p=>[p[0],p[1]]),maxLen=Math.max(0.25,maxEdgeLen||Infinity),edgeKey=(a,b)=>a<b?a+','+b:b+','+a;
  let out=tris.map(t=>[t[0],t[1],t[2]]);
  for(let pass=0;pass<maxPasses;pass++){
    const edges=new Map();
    for(let ti=0;ti<out.length;ti++){
      const t=out[ti];
      for(const [a,b] of [[t[0],t[1]],[t[1],t[2]],[t[2],t[0]]]){const k=edgeKey(a,b);let r=edges.get(k);if(!r){r={a,b,refs:[]};edges.set(k,r);}r.refs.push(ti);}
    }
    const candidates=[];
    for(const [k,r] of edges){
      if(preserveBoundary&&r.refs.length!==2) continue;
      if(r.refs.length>2) continue;
      const A=pts[r.a],B=pts[r.b],len=Math.hypot(A[0]-B[0],A[1]-B[1]);
      if(len>maxLen) candidates.push({k,a:r.a,b:r.b,refs:r.refs,len});
    }
    if(!candidates.length) break;
    candidates.sort((a,b)=>b.len-a.len);
    // Solo una arista por triángulo y por pasada. Así cada operación es una
    // bisección conforme 1→2 y nunca crea las diagonales largas del algoritmo
    // anterior de subdivisión simultánea.
    const usedTri=new Set(),selected=[];
    for(const e of candidates){if(e.refs.some(t=>usedTri.has(t)))continue;selected.push(e);e.refs.forEach(t=>usedTri.add(t));}
    if(!selected.length||out.length+selected.reduce((n,e)=>n+e.refs.length,0)>220000) break;
    const selectedByTri=new Map(),midByEdge=new Map();
    for(const e of selected){const A=pts[e.a],B=pts[e.b],m=pts.length;pts.push([(A[0]+B[0])*.5,(A[1]+B[1])*.5]);midByEdge.set(e.k,m);for(const ti of e.refs)selectedByTri.set(ti,{...e,m});}
    const next=[];
    for(let ti=0;ti<out.length;ti++){
      const t=out[ti],e=selectedByTri.get(ti);if(!e){next.push(t);continue;}
      const [x,y,z]=t,m=e.m,k=e.k;
      if(edgeKey(x,y)===k) next.push([x,m,z],[m,y,z]);
      else if(edgeKey(y,z)===k) next.push([y,m,x],[m,z,x]);
      else if(edgeKey(z,x)===k) next.push([z,m,y],[m,x,y]);
      else next.push(t);
    }
    out=next;
  }
  return {poly:pts,tris:out};
}
function addCapGroup(mesh, group, plane, z, flip=false, refineOptions=null){
  const holes=(group.holes||[]).filter(h=>h&&h.length>=3);
  let tr=triangulatePolygonWithHoles(group.outer,holes);
  const b=bbox2(group.outer),maxDim=Math.max(b.w,b.h);
  // v0.9.6.3: el refinamiento forma parte del pipeline productivo. Solo divide
  // aristas largas de forma conforme, incluidas las del perímetro. El pipeline de
  // reparación subdivide después las paredes colineales para compartir esos puntos.
  // `false` permite desactivarlo en casos especiales.
  const shouldRefine=refineOptions!==false && tr.tris.length>1 && maxDim>3 && (holes.length>0||!!refineOptions);
  if(shouldRefine){
    const requested=refineOptions&&refineOptions.maxEdgeLen;
    const maxEdgeLen=requested||Math.max(1.1,Math.min(3.25,maxDim/12));
    tr=refinePlanarTriangulation(tr.poly,tr.tris,maxEdgeLen,24,false);
  }
  const ids=[];
  for(const p of tr.poly){ const p3=mapLocalTo3D(p,plane.origin,plane.u,plane.v,plane.n,z); ids.push(mesh.addVertex(p3[0],p3[1],p3[2])); }
  for(const t of tr.tris){
    if(t[0]===undefined||t[1]===undefined||t[2]===undefined) continue;
    if(flip) mesh.addTri(ids[t[2]],ids[t[1]],ids[t[0]]); else mesh.addTri(ids[t[0]],ids[t[1]],ids[t[2]]);
  }
}

function topologyCleanTolerance(loop){
  // 0,1 micras: muy por debajo de la resolución de impresión, pero suficiente
  // para que tapas y paredes eliminen exactamente las mismas subdivisiones.
  return 1e-4;
}
function addWallLoop(mesh, loop, plane, zLow, zHigh){
  const cleanTol=topologyCleanTolerance(loop);
  const pts=normalizeTopologyLoop(cleanLoop(loop,cleanTol),cleanTol); const n=pts.length; if(n<3 || zHigh<=zLow+1e-8) return;
  const low=[], high=[];
  for(const p of pts){ let p3=mapLocalTo3D(p,plane.origin,plane.u,plane.v,plane.n,zLow); low.push(mesh.addVertex(p3[0],p3[1],p3[2])); p3=mapLocalTo3D(p,plane.origin,plane.u,plane.v,plane.n,zHigh); high.push(mesh.addVertex(p3[0],p3[1],p3[2])); }
  for(let i=0;i<n;i++){ const j=(i+1)%n; mesh.addQuad(low[i],low[j],high[j],high[i]); }
}
function addExtrudedLoopGroup(mesh, group, plane, zLow, zHigh){
  addCapGroup(mesh, group, plane, zLow, true);
  addCapGroup(mesh, group, plane, zHigh, false);
  addWallLoop(mesh, group.outer, plane, zLow, zHigh);
  for(const h of group.holes||[]) addWallLoop(mesh, h, plane, zLow, zHigh);
}
function weldMeshVertices(mesh, precision=null){
  const p=mesh.positions;
  if(precision===null){
    let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity;
    for(let i=0;i<p.length;i+=3){ minX=Math.min(minX,p[i]);minY=Math.min(minY,p[i+1]);minZ=Math.min(minZ,p[i+2]);maxX=Math.max(maxX,p[i]);maxY=Math.max(maxY,p[i+1]);maxZ=Math.max(maxZ,p[i+2]); }
    const diag=Math.hypot(maxX-minX,maxY-minY,maxZ-minZ)||1;
    const tolerance=Math.max(1e-7,Math.min(1e-4,diag*1e-7));
    precision=1/tolerance;
  }
  const map=new Map(), newPos=[], remap=[];
  for(let i=0;i<p.length;i+=3){
    const k=Math.round(p[i]*precision)+','+Math.round(p[i+1]*precision)+','+Math.round(p[i+2]*precision);
    let id=map.get(k); if(id===undefined){ id=newPos.length/3; map.set(k,id); newPos.push(p[i],p[i+1],p[i+2]); }
    remap[i/3]=id;
  }
  mesh.positions=newPos; mesh.indices=mesh.indices.map(i=>remap[i]); return mesh;
}
function repairCollinearBoundaryTJunctions(mesh, tolerance=1e-4, maxPasses=6){
  let repaired=0;
  for(let pass=0;pass<maxPasses;pass++){
    const idx=mesh.indices,p=mesh.positions,edges=new Map();
    for(let t=0;t<idx.length/3;t++){
      const v=[idx[t*3],idx[t*3+1],idx[t*3+2]];
      for(let e=0;e<3;e++){
        const a=v[e],b=v[(e+1)%3],opp=v[(e+2)%3],k=a<b?a+','+b:b+','+a;
        let rec=edges.get(k); if(!rec){rec={count:0,refs:[]};edges.set(k,rec);} rec.count++; rec.refs.push({tri:t,a,b,opp});
      }
    }
    const boundary=[],verts=new Set();
    for(const rec of edges.values()) if(rec.count===1){ const r=rec.refs[0]; boundary.push(r); verts.add(r.a);verts.add(r.b); }
    if(boundary.length<3||boundary.length>20000) break;

    // Índice espacial 1D + filtro AABB 3D. Evita el producto cartesiano
    // boundary×vertices que hacía inviable reparar miles de T-junctions.
    const candidates=Array.from(verts).sort((a,b)=>p[a*3]-p[b*3]);
    const xs=candidates.map(v=>p[v*3]);
    function lowerBound(x){ let lo=0,hi=xs.length; while(lo<hi){ const m=(lo+hi)>>1; if(xs[m]<x) lo=m+1; else hi=m; } return lo; }
    function upperBound(x){ let lo=0,hi=xs.length; while(lo<hi){ const m=(lo+hi)>>1; if(xs[m]<=x) lo=m+1; else hi=m; } return lo; }

    const splits=new Map();
    for(const edge of boundary){
      if(splits.has(edge.tri)) continue;
      const ai=edge.a*3,bi=edge.b*3;
      const ax=p[ai],ay=p[ai+1],az=p[ai+2],bx=p[bi],by=p[bi+1],bz=p[bi+2];
      const vx=bx-ax,vy=by-ay,vz=bz-az,len2=vx*vx+vy*vy+vz*vz;
      if(len2<=tolerance*tolerance*4) continue;
      const minX=Math.min(ax,bx)-tolerance,maxX=Math.max(ax,bx)+tolerance;
      const minY=Math.min(ay,by)-tolerance,maxY=Math.max(ay,by)+tolerance;
      const minZ=Math.min(az,bz)-tolerance,maxZ=Math.max(az,bz)+tolerance;
      const on=[];
      for(let ci=lowerBound(minX),ce=upperBound(maxX);ci<ce;ci++){
        const c=candidates[ci]; if(c===edge.a||c===edge.b||c===edge.opp) continue;
        const vi=c*3,cx=p[vi],cy=p[vi+1],cz=p[vi+2];
        if(cy<minY||cy>maxY||cz<minZ||cz>maxZ) continue;
        const wx=cx-ax,wy=cy-ay,wz=cz-az,t=(wx*vx+wy*vy+wz*vz)/len2;
        if(t<=1e-7||t>=1-1e-7) continue;
        const qx=ax+vx*t,qy=ay+vy*t,qz=az+vz*t;
        if(Math.hypot(cx-qx,cy-qy,cz-qz)<=tolerance) on.push({c,t});
      }
      if(on.length){
        on.sort((u,v)=>u.t-v.t);
        const unique=[]; let last=-Infinity;
        for(const item of on) if(item.t-last>1e-8){ unique.push(item); last=item.t; }
        splits.set(edge.tri,{edge,points:[edge.a,...unique.map(x=>x.c),edge.b]});
      }
    }
    if(!splits.size) break;
    const next=[];
    for(let t=0;t<idx.length/3;t++){
      const split=splits.get(t);
      if(!split){ next.push(idx[t*3],idx[t*3+1],idx[t*3+2]); continue; }
      const pts=split.points,opp=split.edge.opp;
      for(let i=0;i<pts.length-1;i++) next.push(pts[i],pts[i+1],opp);
      repaired+=pts.length-2;
    }
    mesh.indices=next;
  }
  return repaired;
}


function removeDuplicateTriangles(mesh){
  const idx=mesh.indices,records=new Map(),keep=[];
  function parity(a,b,c){
    const arr=[a,b,c],sorted=[a,b,c].sort((x,y)=>x-y);
    const perm=arr.map(v=>sorted.indexOf(v));
    const inv=(perm[0]>perm[1]?1:0)+(perm[0]>perm[2]?1:0)+(perm[1]>perm[2]?1:0);
    return inv%2? -1:1;
  }
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2],key=[a,b,c].sort((x,y)=>x-y).join(',');
    const sign=parity(a,b,c),rec=records.get(key);
    if(!rec){ records.set(key,{sign,pos:keep.length,removed:false}); keep.push(a,b,c); }
    else if(rec.sign===sign){ /* duplicado idéntico: conservar uno */ }
    else if(!rec.removed){ keep[rec.pos]=keep[rec.pos+1]=keep[rec.pos+2]=-1; rec.removed=true; }
  }
  const out=[]; for(let i=0;i<keep.length;i+=3) if(keep[i]>=0) out.push(keep[i],keep[i+1],keep[i+2]);
  const removed=(idx.length-out.length)/3; mesh.indices=out; return removed;
}

function boundaryEdgeRecords(mesh){
  const idx=mesh.indices,edges=new Map();
  for(let t=0;t<idx.length/3;t++){
    const tri=[idx[t*3],idx[t*3+1],idx[t*3+2]];
    for(let e=0;e<3;e++){
      const a=tri[e],b=tri[(e+1)%3],k=a<b?a+','+b:b+','+a;
      let rec=edges.get(k); if(!rec){rec={count:0,refs:[]};edges.set(k,rec);} rec.count++; rec.refs.push({a,b,tri:t});
    }
  }
  return Array.from(edges.values()).filter(r=>r.count===1).map(r=>r.refs[0]);
}

function fillBoundaryHoles(mesh,maxHolePerimeter=Infinity,planarityTolerance=Infinity,maxLoops=4096){
  const p=mesh.positions,boundary=boundaryEdgeRecords(mesh); if(boundary.length<3) return 0;
  const outgoing=new Map();
  for(const e of boundary){ let a=outgoing.get(e.a); if(!a){a=[];outgoing.set(e.a,a);} a.push(e.b); }
  const used=new Set(),loops=[];
  function edgeKey(a,b){return a+'>'+b;}
  function chooseNext(prev,cur,outs){
    if(outs.length===1) return outs[0];
    const pi=prev*3,ci=cur*3,ix=p[ci]-p[pi],iy=p[ci+1]-p[pi+1],iz=p[ci+2]-p[pi+2],il=Math.hypot(ix,iy,iz)||1;
    let best=outs[0],bestScore=-Infinity;
    for(const n of outs){const ni=n*3,ox=p[ni]-p[ci],oy=p[ni+1]-p[ci+1],oz=p[ni+2]-p[ci+2],ol=Math.hypot(ox,oy,oz)||1;const score=(ix*ox+iy*oy+iz*oz)/(il*ol);if(score>bestScore){bestScore=score;best=n;}}
    return best;
  }
  for(const e0 of boundary){
    if(used.has(edgeKey(e0.a,e0.b))) continue;
    const loop=[e0.a]; let prev=e0.a,cur=e0.b,guard=0,closed=false;
    used.add(edgeKey(prev,cur)); loop.push(cur);
    while(guard++<=boundary.length+4){
      if(cur===loop[0]){closed=true;loop.pop();break;}
      const outs=(outgoing.get(cur)||[]).filter(n=>!used.has(edgeKey(cur,n)));
      if(!outs.length) break;
      const next=chooseNext(prev,cur,outs); used.add(edgeKey(cur,next)); prev=cur;cur=next;loop.push(cur);
    }
    if(closed&&loop.length>=3) loops.push(loop);
    if(loops.length>=maxLoops) break;
  }
  let filled=0;
  for(const original0 of loops){
    const original=[]; for(const id of original0) if(!original.length||original[original.length-1]!==id) original.push(id);
    if(original.length<3) continue;
    let perimeter=0; for(let i=0;i<original.length;i++){const a=original[i]*3,b=original[(i+1)%original.length]*3;perimeter+=Math.hypot(p[a]-p[b],p[a+1]-p[b+1],p[a+2]-p[b+2]);}
    if(Number.isFinite(maxHolePerimeter)&&perimeter>maxHolePerimeter) continue;
    // Newell: normal estable incluso para loops grandes y moderadamente no planares.
    let nx=0,ny=0,nz=0,cx=0,cy=0,cz=0;
    for(let i=0;i<original.length;i++){
      const ai=original[i]*3,bi=original[(i+1)%original.length]*3;
      const ax=p[ai],ay=p[ai+1],az=p[ai+2],bx=p[bi],by=p[bi+1],bz=p[bi+2];
      nx+=(ay-by)*(az+bz); ny+=(az-bz)*(ax+bx); nz+=(ax-bx)*(ay+by); cx+=ax;cy+=ay;cz+=az;
    }
    cx/=original.length;cy/=original.length;cz/=original.length;
    let nl=Math.hypot(nx,ny,nz);
    if(nl<1e-10){
      // Loop casi degenerado: buscar una terna no colineal.
      for(let i=1;i+1<original.length&&nl<1e-10;i++){const A=original[0]*3,B=original[i]*3,C=original[i+1]*3;nx=(p[B+1]-p[A+1])*(p[C+2]-p[A+2])-(p[B+2]-p[A+2])*(p[C+1]-p[A+1]);ny=(p[B+2]-p[A+2])*(p[C]-p[A])-(p[B]-p[A])*(p[C+2]-p[A+2]);nz=(p[B]-p[A])*(p[C+1]-p[A+1])-(p[B+1]-p[A+1])*(p[C]-p[A]);nl=Math.hypot(nx,ny,nz);}
    }
    if(nl<1e-10) continue; nx/=nl;ny/=nl;nz/=nl;
    let maxPlane=0; for(const id of original){const i=id*3;maxPlane=Math.max(maxPlane,Math.abs((p[i]-cx)*nx+(p[i+1]-cy)*ny+(p[i+2]-cz)*nz));}
    if(Number.isFinite(planarityTolerance)&&maxPlane>planarityTolerance) continue;
    // Base ortonormal del plano de mejor ajuste. Los triángulos conservan los
    // vértices 3D originales, de modo que también cierran huecos no planares.
    const ref=Math.abs(nx)<0.8?[1,0,0]:[0,1,0];
    let ux=ny*ref[2]-nz*ref[1],uy=nz*ref[0]-nx*ref[2],uz=nx*ref[1]-ny*ref[0],ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul;
    const vx=ny*uz-nz*uy,vy=nz*ux-nx*uz,vz=nx*uy-ny*ux;
    // Revertir el loop hace que cada arista nueva se oponga a la arista abierta.
    const ids=original.slice().reverse(),data=[];
    for(const id of ids){const i=id*3,dx=p[i]-cx,dy=p[i+1]-cy,dz=p[i+2]-cz;data.push(dx*ux+dy*uy+dz*uz,dx*vx+dy*vy+dz*vz);}
    let tri=[]; try{tri=__stlgEarcut(data,[],2)||[];}catch(e){tri=[];}
    if(tri.length>=3){for(let i=0;i+2<tri.length;i+=3) mesh.addTri(ids[tri[i]],ids[tri[i+1]],ids[tri[i+2]]);filled++;continue;}
    // Último recurso local: abanico 3D. Es menos elegante, pero cierra el loop
    // sin dejar bordes y se usa antes del remallado volumétrico.
    const cId=mesh.addVertex(cx,cy,cz); for(let i=0;i<ids.length;i++) mesh.addTri(ids[i],ids[(i+1)%ids.length],cId); filled++;
  }
  return filled;
}


function meshComponents(mesh){
  const idx=mesh.indices,triCount=Math.floor(idx.length/3),vToTris=new Map();
  for(let t=0;t<triCount;t++) for(let k=0;k<3;k++){ const v=idx[t*3+k]; let a=vToTris.get(v); if(!a){a=[];vToTris.set(v,a);} a.push(t); }
  const seen=new Uint8Array(triCount),components=[];
  for(let t0=0;t0<triCount;t0++) if(!seen[t0]){
    const stack=[t0],tris=[];seen[t0]=1;
    while(stack.length){ const t=stack.pop();tris.push(t); for(let k=0;k<3;k++) for(const nt of vToTris.get(idx[t*3+k])||[]) if(!seen[nt]){seen[nt]=1;stack.push(nt);} }
    components.push(tris);
  }
  return components;
}

function removeFloatingComponents(mesh,maxTriangleFraction=1,maxAbsoluteTriangles=Infinity,removeAllDisconnected=true){
  const comps=meshComponents(mesh); if(comps.length<=1) return 0;
  const idx=mesh.indices,p=mesh.positions,total=Math.max(1,idx.length/3);
  function score(c){
    let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity;
    for(const t of c) for(let k=0;k<3;k++){const i=idx[t*3+k]*3,x=p[i],y=p[i+1],z=p[i+2];minX=Math.min(minX,x);minY=Math.min(minY,y);minZ=Math.min(minZ,z);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);maxZ=Math.max(maxZ,z);}
    const volume=Math.max(1e-12,(maxX-minX)*(maxY-minY)*(maxZ-minZ));
    return volume*1e6+c.length;
  }
  comps.sort((a,b)=>score(b)-score(a)); const keepComp=comps[0],keep=new Uint8Array(total);keepComp.forEach(t=>keep[t]=1);
  let removed=0,removedComponents=0;
  for(let i=1;i<comps.length;i++){
    const c=comps[i],tiny=c.length<=maxAbsoluteTriangles&&c.length/total<=maxTriangleFraction;
    if(removeAllDisconnected||tiny){removed+=c.length;removedComponents++;}else c.forEach(t=>keep[t]=1);
  }
  if(!removed) return 0;
  const out=[];for(let t=0;t<total;t++)if(keep[t])out.push(idx[t*3],idx[t*3+1],idx[t*3+2]);mesh.indices=out;
  mesh._repairRemovedComponents=(mesh._repairRemovedComponents||0)+removedComponents;return removed;
}


function compactMeshVertices(mesh){
  const used=new Set(mesh.indices),map=new Map(),p=mesh.positions,out=[];
  for(const old of Array.from(used).sort((a,b)=>a-b)){ map.set(old,out.length/3); out.push(p[old*3],p[old*3+1],p[old*3+2]); }
  mesh.positions=out; mesh.indices=mesh.indices.map(i=>map.get(i)); return mesh;
}


function repairNonManifoldEdges(mesh){
  const idx=mesh.indices,p=mesh.positions,edgeMap=new Map(),triNormals=[];
  for(let t=0;t<idx.length/3;t++){
    const a=idx[t*3],b=idx[t*3+1],c=idx[t*3+2],A=a*3,B=b*3,C=c*3;
    const ux=p[B]-p[A],uy=p[B+1]-p[A+1],uz=p[B+2]-p[A+2],vx=p[C]-p[A],vy=p[C+1]-p[A+1],vz=p[C+2]-p[A+2];
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,nl=Math.hypot(nx,ny,nz)||1;triNormals[t]=[nx/nl,ny/nl,nz/nl];
    for(const [x,y] of [[a,b],[b,c],[c,a]]){const k=x<y?x+','+y:y+','+x;let r=edgeMap.get(k);if(!r){r=[];edgeMap.set(k,r);}r.push({tri:t,dir:x<y?1:-1});}
  }
  const remove=new Set();let affected=0;
  for(const refs of edgeMap.values()){
    if(refs.length<=2) continue;affected++;
    let best=null,bestScore=-Infinity;
    for(let i=0;i<refs.length;i++)for(let j=i+1;j<refs.length;j++){
      if(refs[i].dir===refs[j].dir) continue;
      const n1=triNormals[refs[i].tri],n2=triNormals[refs[j].tri],dotn=n1[0]*n2[0]+n1[1]*n2[1]+n1[2]*n2[2];
      const score=1-Math.abs(dotn); if(score>bestScore){bestScore=score;best=[refs[i].tri,refs[j].tri];}
    }
    if(!best) best=[refs[0].tri,refs[1].tri];
    for(const r of refs) if(r.tri!==best[0]&&r.tri!==best[1]) remove.add(r.tri);
  }
  if(!remove.size) return 0;
  const out=[];for(let t=0;t<idx.length/3;t++)if(!remove.has(t))out.push(idx[t*3],idx[t*3+1],idx[t*3+2]);mesh.indices=out;return remove.size;
}

function voxelRemeshLargestSolid(source,options={}){
  const p=source.positions,idx=source.indices;if(!p.length||idx.length<3)return null;
  let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity;
  for(let i=0;i<p.length;i+=3){minX=Math.min(minX,p[i]);minY=Math.min(minY,p[i+1]);minZ=Math.min(minZ,p[i+2]);maxX=Math.max(maxX,p[i]);maxY=Math.max(maxY,p[i+1]);maxZ=Math.max(maxZ,p[i+2]);}
  const sx=maxX-minX,sy=maxY-minY,sz=maxZ-minZ,maxDim=Math.max(sx,sy,sz)||1,res=Math.max(28,Math.min(112,Math.round(options.voxelResolution||72))),cell=maxDim/res,pad=cell*1.5;
  minX-=pad;minY-=pad;minZ-=pad;maxX+=pad;maxY+=pad;maxZ+=pad;
  const nx=Math.max(4,Math.ceil((maxX-minX)/cell)),ny=Math.max(4,Math.ceil((maxY-minY)/cell)),nz=Math.max(4,Math.ceil((maxZ-minZ)/cell));
  const rows=new Map(),triCount=Math.floor(idx.length/3);
  function bucketKey(iy,iz){return iz*ny+iy;}
  for(let t=0;t<triCount;t++){
    const ia=idx[t*3]*3,ib=idx[t*3+1]*3,ic=idx[t*3+2]*3;
    const ty0=Math.max(0,Math.floor((Math.min(p[ia+1],p[ib+1],p[ic+1])-minY)/cell)),ty1=Math.min(ny-1,Math.floor((Math.max(p[ia+1],p[ib+1],p[ic+1])-minY)/cell));
    const tz0=Math.max(0,Math.floor((Math.min(p[ia+2],p[ib+2],p[ic+2])-minZ)/cell)),tz1=Math.min(nz-1,Math.floor((Math.max(p[ia+2],p[ib+2],p[ic+2])-minZ)/cell));
    for(let iz=tz0;iz<=tz1;iz++)for(let iy=ty0;iy<=ty1;iy++){const k=bucketKey(iy,iz);let a=rows.get(k);if(!a){a=[];rows.set(k,a);}a.push(t);}
  }
  const occ=new Uint8Array(nx*ny*nz),eps=1e-9;
  const at=(ix,iy,iz)=>ix+nx*(iy+ny*iz);
  for(let iz=0;iz<nz;iz++)for(let iy=0;iy<ny;iy++){
    const y=minY+(iy+.5)*cell,z=minZ+(iz+.5)*cell,list=rows.get(bucketKey(iy,iz))||[],xs=[];
    for(const t of list){
      const ia=idx[t*3]*3,ib=idx[t*3+1]*3,ic=idx[t*3+2]*3;
      const y1=p[ia+1],z1=p[ia+2],y2=p[ib+1],z2=p[ib+2],y3=p[ic+1],z3=p[ic+2];
      const den=(y2-y3)*(z1-z3)+(z3-z2)*(y1-y3);if(Math.abs(den)<eps)continue;
      const a=((y2-y3)*(z-z3)+(z3-z2)*(y-y3))/den,b=((y3-y1)*(z-z3)+(z1-z3)*(y-y3))/den,c=1-a-b;
      if(a>=-1e-8&&b>=-1e-8&&c>=-1e-8)xs.push(a*p[ia]+b*p[ib]+c*p[ic]);
    }
    xs.sort((a,b)=>a-b);const unique=[];for(const x of xs)if(!unique.length||Math.abs(x-unique[unique.length-1])>cell*1e-5)unique.push(x);
    for(let k=0;k+1<unique.length;k+=2){const x0=unique[k],x1=unique[k+1];for(let ix=Math.max(0,Math.floor((x0-minX)/cell));ix<nx;ix++){const x=minX+(ix+.5)*cell;if(x>x1)break;if(x>=x0)occ[at(ix,iy,iz)]=1;}}
  }
  // Resolver configuraciones diagonales ambiguas de la grilla. Dos voxels que
  // se tocan solo por una arista producen una superficie non-manifold; completar
  // el cuadrado local convierte el fallback en un sólido 6-conexo imprimible.
  for(let pass=0;pass<3;pass++){
    const fill=new Set();
    for(let z=0;z<nz;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
      const a=occ[at(x,y,z)],b=occ[at(x+1,y,z)],c=occ[at(x,y+1,z)],d=occ[at(x+1,y+1,z)];
      if(a&&d&&!b&&!c){fill.add(at(x+1,y,z));fill.add(at(x,y+1,z));}else if(b&&c&&!a&&!d){fill.add(at(x,y,z));fill.add(at(x+1,y+1,z));}
    }
    for(let y=0;y<ny;y++)for(let z=0;z<nz-1;z++)for(let x=0;x<nx-1;x++){
      const a=occ[at(x,y,z)],b=occ[at(x+1,y,z)],c=occ[at(x,y,z+1)],d=occ[at(x+1,y,z+1)];
      if(a&&d&&!b&&!c){fill.add(at(x+1,y,z));fill.add(at(x,y,z+1));}else if(b&&c&&!a&&!d){fill.add(at(x,y,z));fill.add(at(x+1,y,z+1));}
    }
    for(let x=0;x<nx;x++)for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++){
      const a=occ[at(x,y,z)],b=occ[at(x,y+1,z)],c=occ[at(x,y,z+1)],d=occ[at(x,y+1,z+1)];
      if(a&&d&&!b&&!c){fill.add(at(x,y+1,z));fill.add(at(x,y,z+1));}else if(b&&c&&!a&&!d){fill.add(at(x,y,z));fill.add(at(x,y+1,z+1));}
    }
    if(!fill.size)break;for(const id of fill)occ[id]=1;
  }
  // Conservar solo el volumen voxel conectado más grande: el programa exporta
  // una pieza, no un conjunto de objetos sueltos.
  const seen=new Uint8Array(occ.length),dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],components=[];
  for(let iz=0;iz<nz;iz++)for(let iy=0;iy<ny;iy++)for(let ix=0;ix<nx;ix++){const root=at(ix,iy,iz);if(!occ[root]||seen[root])continue;const stack=[[ix,iy,iz]],cells=[];seen[root]=1;while(stack.length){const q=stack.pop(),id=at(q[0],q[1],q[2]);cells.push(id);for(const d of dirs){const x=q[0]+d[0],y=q[1]+d[1],z=q[2]+d[2];if(x<0||y<0||z<0||x>=nx||y>=ny||z>=nz)continue;const ni=at(x,y,z);if(occ[ni]&&!seen[ni]){seen[ni]=1;stack.push([x,y,z]);}}}components.push(cells);}
  if(!components.length)return null;components.sort((a,b)=>b.length-a.length);const keep=new Uint8Array(occ.length);for(const id of components[0])keep[id]=1;
  const mesh=new MeshData(),vmap=new Map();
  function vertex(x,y,z){const k=x+','+y+','+z;let id=vmap.get(k);if(id!==undefined)return id;id=mesh.addVertex(minX+x*cell,minY+y*cell,minZ+z*cell);vmap.set(k,id);return id;}
  const faces=[
    {d:[-1,0,0],c:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]},{d:[1,0,0],c:[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]},
    {d:[0,-1,0],c:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]},{d:[0,1,0],c:[[0,1,0],[0,1,1],[1,1,1],[1,1,0]]},
    {d:[0,0,-1],c:[[0,0,0],[0,1,0],[1,1,0],[1,0,0]]},{d:[0,0,1],c:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]}
  ];
  for(let iz=0;iz<nz;iz++)for(let iy=0;iy<ny;iy++)for(let ix=0;ix<nx;ix++){if(!keep[at(ix,iy,iz)])continue;for(const f of faces){const x=ix+f.d[0],y=iy+f.d[1],z=iz+f.d[2];if(x>=0&&y>=0&&z>=0&&x<nx&&y<ny&&z<nz&&keep[at(x,y,z)])continue;const q=f.c.map(c=>vertex(ix+c[0],iy+c[1],iz+c[2]));mesh.addQuad(q[0],q[1],q[2],q[3]);}}
  weldMeshVertices(mesh);removeDegenerateTriangles(mesh);removeDuplicateTriangles(mesh);compactMeshVertices(mesh);mesh.computeNormals();mesh._voxelCellSize=cell;mesh._voxelResolution=res;mesh._voxelDiscardedComponents=Math.max(0,components.length-1);return mesh;
}

function repairMeshForPrinting(mesh,options={}){
  const notes=[];
  weldMeshVertices(mesh);removeDegenerateTriangles(mesh);
  let dup=removeDuplicateTriangles(mesh);if(dup)notes.push(`${dup} triángulos duplicados eliminados`);
  let nm=repairNonManifoldEdges(mesh);if(nm)notes.push(`${nm} triángulos non-manifold eliminados`);
  let tj=repairCollinearBoundaryTJunctions(mesh,options.tolerance||1e-4,options.maxPasses||10);if(tj)notes.push(`${tj} T-junctions reparadas`);
  weldMeshVertices(mesh);removeDegenerateTriangles(mesh);removeDuplicateTriangles(mesh);
  const filled=fillBoundaryHoles(mesh,options.maxHolePerimeter??Infinity,options.planarityTolerance??Infinity,options.maxHoleLoops??4096);if(filled)notes.push(`${filled} huecos cerrados`);
  weldMeshVertices(mesh);removeDegenerateTriangles(mesh);dup=removeDuplicateTriangles(mesh);if(dup)notes.push(`${dup} triángulos redundantes eliminados`);
  nm=repairNonManifoldEdges(mesh);if(nm)notes.push(`${nm} triángulos non-manifold residuales eliminados`);
  tj=repairCollinearBoundaryTJunctions(mesh,options.tolerance||1e-4,4);if(tj)notes.push(`${tj} T-junctions residuales reparadas`);
  const removed=removeFloatingComponents(mesh,options.maxFloatingFraction??1,options.maxFloatingTriangles??Infinity,options.removeAllDisconnected!==false);if(removed)notes.push(`${removed} triángulos flotantes/desconectados eliminados`);
  compactMeshVertices(mesh);weldMeshVertices(mesh);removeDegenerateTriangles(mesh);removeDuplicateTriangles(mesh);compactMeshVertices(mesh);mesh.computeNormals();
  let check=meshBlockingIssues(mesh);
  if(!check.ok&&options.allowVoxelFallback!==false){
    const voxel=voxelRemeshLargestSolid(mesh,{voxelResolution:options.voxelResolution||72});
    if(voxel){
      const vcheck=meshBlockingIssues(voxel);
      if(vcheck.ok){mesh.positions=voxel.positions;mesh.indices=voxel.indices;mesh.normals=voxel.normals;mesh._voxelCellSize=voxel._voxelCellSize;mesh._voxelResolution=voxel._voxelResolution;notes.push(`remallado volumétrico aplicado (${voxel._voxelCellSize.toFixed(3)} mm/celda)`);check=vcheck;}
    }
  }
  mesh.computeNormals();mesh._repairNotes=notes;mesh._repairResult=check;return check;
}

function addContourBridge(mesh, outerLoop, innerLoop, plane, zLow, zHigh){
  // Puente inclinado seguro entre dos contornos anidados. Conserva exactamente
  // los vértices de ambos límites, por lo que puede soldarse con las paredes de
  // los niveles adyacentes sin T-junctions.
  if(!outerLoop||!innerLoop||outerLoop.length<3||innerLoop.length<3||zHigh<=zLow+1e-8) return false;
  const outerTol=topologyCleanTolerance(outerLoop),innerTol=topologyCleanTolerance(innerLoop);
  const outer=orientLoop(normalizeTopologyLoop(cleanLoop(outerLoop,outerTol),outerTol),true);
  const inner=orientLoop(normalizeTopologyLoop(cleanLoop(innerLoop,innerTol),innerTol),false);
  const c=polygonCentroid(inner);
  if(!pointInPoly(c[0],c[1],outer)) return false;
  for(const p of inner) if(!pointInPoly(p[0],p[1],outer)) return false;
  const tr=triangulatePolygonWithHoles(outer,[inner]);
  if(tr.poly.length!==outer.length+inner.length) return false;
  const ids=[];
  for(let i=0;i<tr.poly.length;i++){
    const z=i<outer.length?zLow:zHigh;
    const p3=mapLocalTo3D(tr.poly[i],plane.origin,plane.u,plane.v,plane.n,z);
    ids.push(mesh.addVertex(p3[0],p3[1],p3[2]));
  }
  for(const t of tr.tris) mesh.addTri(ids[t[0]],ids[t[1]],ids[t[2]]);
  return true;
}
function largestFreeShapePoly(processed, resolution, diameter){
  const res=Math.max(32, Math.min(360, Math.floor(resolution||160)));
  const sample=resizeProcessed(processed,res+1), mask=new Uint8Array(res*res);
  for(let y=0;y<res;y++) for(let x=0;x<res;x++){
    const p=y*(res+1)+x; const g=sample.gray[p], a=sample.alpha[p]; mask[y*res+x]=(a>0.12 && g>0.04)?1:0;
  }
  const loops=extractBoundaryLoops(mask,res); if(!loops.length) return regularShapePolygon('circle',{radius:diameter/2,width:diameter,height:diameter});
  const box={minX:-diameter/2,minY:-diameter/2,maxX:diameter/2,maxY:diameter/2,w:diameter,h:diameter};
  let best=null,bArea=0;
  for(const l of loops){ let poly=gridLoopToLocal(l,box,res); poly=prepareContour(poly,diameter/res,{contourSmooth:0.72,cornerPreserve:0.72,planarOptimize:0.94}); const a=Math.abs(polygonArea(poly)); if(a>bArea){best=poly;bArea=a;} }
  return best&&best.length>=3?best:regularShapePolygon('circle',{radius:diameter/2,width:diameter,height:diameter});
}
function addCapWithMaskGroups(mesh, outerPoly, maskGroups, plane, z=0, flip=false){
  const groups=(maskGroups||[]).filter(g=>g&&g.outer&&g.outer.length>=3);
  if(!groups.length){ addCapGroup(mesh,{outer:orientLoop(outerPoly,true),holes:[]},plane,z,flip); return; }

  // Los footprints pueden estar anidados. El caso común es un borde elevado
  // (anillo) y un símbolo dentro de su hueco. Tratarlos como huecos hermanos
  // produce un polígono inválido; se triangula por regiones de paridad.
  const rep=g=>groupRepresentativePoint(g);
  function emitRegion(regionOuter,candidates,depth=0){
    if(depth>24) return;
    const inside=(candidates||[]).filter(g=>{
      const q=rep(g); return pointInPoly(q[0],q[1],regionOuter);
    });
    const top=[],ringZoneHoles=[];
    for(const g of inside){
      const q=rep(g); let nested=false,redundant=false,inRingZone=false;
      for(const other of inside){
        if(other===g||!pointInPoly(q[0],q[1],other.outer)) continue;
        let inHole=false;
        for(const h of other.holes||[]) if(pointInPoly(q[0],q[1],h)){ inHole=true; break; }
        if(inHole){ nested=true; break; }
        // Un marco/anillo no debe borrar silenciosamente un detalle que cae
        // sobre su zona sólida. Ese detalle sigue siendo una abertura real de
        // la tapa y se integra posteriormente con sus propias paredes.
        if((other.holes||[]).length>0){ inRingZone=true; break; }
        redundant=true; break;
      }
      if(!nested&&!redundant&&!inRingZone) top.push(g);
      else if(inRingZone) ringZoneHoles.push(g);
    }
    const capHoles=top.concat(ringZoneHoles).map(g=>orientLoop(g.outer,false));
    addCapGroup(mesh,{outer:orientLoop(regionOuter,true),holes:capHoles},plane,z,flip);
    for(const g of top){
      for(const h of g.holes||[]){
        if(!h||h.length<3) continue;
        const nested=inside.filter(child=>child!==g&&pointInPoly(rep(child)[0],rep(child)[1],h));
        emitRegion(orientLoop(h,true),nested,depth+1);
      }
    }
  }
  emitRegion(outerPoly,groups,0);
}

function addEngravedLoopGroups(mesh, groups, plane, reliefHeight){
  const safeGroups=(groups||[]).filter(g=>g && g.outer && g.outer.length>=3);
  if(!safeGroups.length) return;
  const zTop=0, zBottom=-Math.max(0.001, reliefHeight);
  for(const g of safeGroups){
    addWallLoop(mesh, g.outer, plane, zBottom, zTop);
    for(const h of (g.holes||[])) if(h && h.length>=3) addWallLoop(mesh, h, plane, zBottom, zTop);
    // Reusar el mismo grupo evita discrepancias entre paredes y fondo.
    addCapGroup(mesh, g, plane, zBottom, false);
  }
}

function planarReliefClassData(sample, poly2d, res, options={}){
  res=Math.max(24, Math.floor(res));
  const box=bbox2(poly2d), cellX=box.w/res, cellY=box.h/res, cellSize=Math.max(cellX,cellY);
  const w=res+1;
  const levelCount=Math.max(2, Math.min(32, Math.round(options.heightLevels||4)));
  const blend=clamp((options.transitionBlend||0)/100);
  const gradientMode=blend>0.48;
  const bins=gradientMode ? Math.max(levelCount-1, Math.min(16, Math.round(lerp(levelCount-1, 16, blend)))) : levelCount-1;
  const classes=new Int32Array(res*res), values=new Float32Array(res*res);
  let active=0;
  for(let y=0;y<res;y++) for(let x=0;x<res;x++){
    const cx=box.minX+(x+0.5)*cellX, cy=box.maxY-(y+0.5)*cellY, ci=y*res+x;
    if(!pointInPoly(cx,cy,poly2d)) continue;
    const p00=y*w+x, p10=y*w+x+1, p11=(y+1)*w+x+1, p01=(y+1)*w+x;
    const g=(sample.gray[p00]+sample.gray[p10]+sample.gray[p11]+sample.gray[p01])*0.25;
    const a=(sample.alpha[p00]+sample.alpha[p10]+sample.alpha[p11]+sample.alpha[p01])*0.25;
    if(options.blackVoid && (a<0.10 || g<(options.threshold??0.04))) continue;
    const q=gradientMode ? clamp(g) : Math.floor(clamp(g)*(levelCount-1)+0.5-1e-7)/(levelCount-1);
    const levelValue=q*bins;
    const cls=Math.max(0,Math.min(bins,Math.floor(levelValue+0.5-1e-7)));
    if(cls<=0) continue;
    classes[ci]=cls; values[ci]=levelValue; active++;
  }
  return {classes, values, active, box, cellSize, bins, res, poly2d};
}

function classGroups(data, options, predicate, isoLevel=null){
  const mask=new Uint8Array(data.res*data.res); let any=0;
  for(let i=0;i<data.classes.length;i++){ if(predicate(data.classes[i])){ mask[i]=1; any++; } }
  if(!any) return [];
  const iso=isoLevel!==null?Math.max(0.5,isoLevel-0.5):0.5;
  const finish=groups=>{
    let prepared=groups.map(g=>{
      let outer=constrainLoopInsideConvexPolygon(g.outer,data.poly2d);
      const holes=(g.holes||[]).map(h=>constrainLoopInsideConvexPolygon(h,outer));
      outer=orientLoop(normalizeTopologyLoop(cleanLoop(outer,Math.max(1e-10,data.cellSize*1e-7))),true);
      const cleanHoles=holes.map(h=>orientLoop(normalizeTopologyLoop(cleanLoop(h,Math.max(1e-10,data.cellSize*1e-7))),false)).filter(h=>h.length>=3);
      return {outer,holes:cleanHoles,allLoops:[outer].concat(cleanHoles)};
    }).filter(g=>Math.abs(polygonArea(g.outer))>=data.cellSize*data.cellSize*0.3);
    // Earcut puede crear puentes degenerados cuando varias islas pequeñas
    // comparten exactamente las mismas rectas de la rejilla. Un inset submicrón
    // por isla rompe esa colinealidad sin cambio visible ni dimensional útil.
    if(prepared.length>1){
      const inset=Math.max(1e-6,Math.min(1e-4,data.cellSize*1e-4));
      prepared=prepared.map((g,index)=>{
        const b=bbox2(g.outer),r=Math.max(1e-6,Math.max(b.w,b.h)*0.5),factor=Math.max(0.999,1-inset/r);
        const c=polygonCentroid(g.outer),angle=(index+1)*2.5e-5,ca=Math.cos(angle),sa=Math.sin(angle);
        const transform=loop=>loop.map(p=>{ const x=(p[0]-c[0])*factor,y=(p[1]-c[1])*factor; return [c[0]+x*ca-y*sa,c[1]+x*sa+y*ca]; });
        let outer=constrainLoopInsideConvexPolygon(transform(g.outer),data.poly2d);
        outer=orientLoop(outer,true);
        const holes=g.holes.map(h=>orientLoop(constrainLoopInsideConvexPolygon(transform(h),outer),false));
        return {outer,holes,allLoops:[outer].concat(holes)};
      });
    }
    return prepared;
  };
  const binary=finish(buildLoopGroupsFromMask(mask,data.box,data.res,data.cellSize,options,null,0.5));
  if(isoLevel===null||!data.values||options.subpixelContours===false) return binary;
  let smooth;
  try{ smooth=finish(buildLoopGroupsFromMask(mask,data.box,data.res,data.cellSize,options,data.values,iso)); }
  catch(e){ return binary; }
  const complexity=smooth.reduce((n,g)=>n+1+(g.holes||[]).length,0);
  if(complexity!==1||smooth.length!==binary.length) return binary;
  const sig=gs=>gs.map(g=>(g.holes||[]).length).sort((a,b)=>a-b).join(',');
  if(sig(smooth)!==sig(binary)) return binary;
  try{
    for(const g of smooth) triangulatePolygonWithHoles(g.outer,g.holes||[]);
    if(data.poly2d&&smooth.length===1) triangulatePolygonWithHoles(data.poly2d,[smooth[0].outer]);
  }catch(e){ return binary; }
  return smooth;
}

function planarAdaptiveHighlightGroupsFromSample(sample, poly2d, res, options={}){
  res=Math.max(24, Math.floor(res));
  const box=bbox2(poly2d), cellX=box.w/res, cellY=box.h/res, cellSize=Math.max(cellX,cellY), w=res+1;
  const vals=[];
  for(let y=0;y<res;y++) for(let x=0;x<res;x++){
    const cx=box.minX+(x+0.5)*cellX, cy=box.maxY-(y+0.5)*cellY;
    if(!pointInPoly(cx,cy,poly2d)) continue;
    const p00=y*w+x, p10=y*w+x+1, p11=(y+1)*w+x+1, p01=(y+1)*w+x;
    const g=(sample.gray[p00]+sample.gray[p10]+sample.gray[p11]+sample.gray[p01])*0.25;
    const a=(sample.alpha[p00]+sample.alpha[p10]+sample.alpha[p11]+sample.alpha[p01])*0.25;
    if(options.blackVoid && (a<0.10 || g<(options.threshold??0.04))) continue;
    vals.push(g);
  }
  if(!vals.length) return [];
  vals.sort((a,b)=>a-b);
  const at=q=>vals[Math.max(0, Math.min(vals.length-1, Math.floor((vals.length-1)*q)))];
  const q55=at(0.55), q80=at(0.80), q92=at(0.92), q97=at(0.97);
  let adaptive=Math.max(options.threshold??0.04, (q55+q92)*0.5, q80*0.98);
  if(q97-q55>0.08) adaptive=Math.max(adaptive, q55 + (q97-q55)*0.55);
  adaptive=clamp(adaptive, 0.08, 0.96);
  const mask=new Uint8Array(res*res), scalar=new Float32Array(res*res); let any=0;
  for(let y=0;y<res;y++) for(let x=0;x<res;x++){
    const cx=box.minX+(x+0.5)*cellX, cy=box.maxY-(y+0.5)*cellY, ci=y*res+x;
    if(!pointInPoly(cx,cy,poly2d)) continue;
    const p00=y*w+x, p10=y*w+x+1, p11=(y+1)*w+x+1, p01=(y+1)*w+x;
    const g=(sample.gray[p00]+sample.gray[p10]+sample.gray[p11]+sample.gray[p01])*0.25;
    const a=(sample.alpha[p00]+sample.alpha[p10]+sample.alpha[p11]+sample.alpha[p01])*0.25;
    if(options.blackVoid && (a<0.10 || g<(options.threshold??0.04))) continue;
    scalar[ci]=g;
    if(g+1e-6 < adaptive) continue;
    mask[ci]=1; any++;
  }
  if(!any) return [];
  return buildLoopGroupsFromMask(mask,box,res,cellSize,options,scalar,adaptive)
    .filter(g=>Math.abs(polygonArea(g.outer))>=cellSize*cellSize*0.3);
}

function topologyOptionsForData(data,options={}){
  // Suavizar cada nivel de forma independiente puede hacer que un contorno
  // interior cruce al exterior. En relieves multinivel se conserva la anidación
  // exacta de las máscaras; Marching Squares ya evita la escalera ortogonal.
  return data.bins>1 ? Object.assign({},options,{contourSmooth:0.08,cornerPreserve:Math.max(0.88,options.cornerPreserve??0.65)}) : options;
}
function planarFootprintGroupsFromSample(sample, poly2d, res, options={}){
  const data=planarReliefClassData(sample,poly2d,res,options);
  if(!data.active) return [];
  return classGroups(data,topologyOptionsForData(data,options),c=>c>=1,1);
}
function planarFootprintGroups(processed, poly2d, res, options={}){
  const sample=resizeProcessed(processed,Math.max(24,Math.floor(res))+1);
  return planarFootprintGroupsFromSample(sample,poly2d,res,options);
}
function groupContainsPoint(group,p){
  if(!pointInPoly(p[0],p[1],group.outer)) return false;
  for(const h of group.holes||[]) if(pointInPoly(p[0],p[1],h)) return false;
  return true;
}
function groupRepresentativePoint(group){
  const c=polygonCentroid(group.outer);
  if(groupContainsPoint(group,c)) return c;
  for(const p of group.outer){
    for(const t of [0.03,0.08,0.16,0.28]){
      const q=[p[0]*(1-t)+c[0]*t,p[1]*(1-t)+c[1]*t];
      if(groupContainsPoint(group,q)) return q;
    }
  }
  return group.outer[0];
}
function groupsNearlyEqual(a,b){
  if(!a||!b) return false;
  const aa=Math.abs(polygonArea(a.outer)),ba=Math.abs(polygonArea(b.outer));
  const scale=Math.max(1,Math.sqrt(Math.max(aa,ba)));
  if(Math.abs(aa-ba)>Math.max(1e-8,Math.max(aa,ba)*1e-6)) return false;
  const ac=polygonCentroid(a.outer),bc=polygonCentroid(b.outer);
  if(Math.hypot(ac[0]-bc[0],ac[1]-bc[1])>scale*1e-6) return false;
  const ah=a.holes||[],bh=b.holes||[]; if(ah.length!==bh.length) return false;
  const sig=hs=>hs.map(h=>{const c=polygonCentroid(h);return [Math.abs(polygonArea(h)),c[0],c[1]];}).sort((x,y)=>x[0]-y[0]||x[1]-y[1]||x[2]-y[2]);
  const as=sig(ah),bs=sig(bh);
  for(let i=0;i<as.length;i++) if(Math.abs(as[i][0]-bs[i][0])>Math.max(1e-8,Math.max(as[i][0],bs[i][0])*1e-6)||Math.hypot(as[i][1]-bs[i][1],as[i][2]-bs[i][2])>scale*1e-6) return false;
  return true;
}
function addLevelCapDifference(mesh,groups,nextGroups,plane,z){
  for(const g of groups){
    const equivalent=(nextGroups||[]).find(ng=>groupsNearlyEqual(g,ng));
    if(equivalent) continue;
    const contained=[];
    for(const ng of nextGroups||[]){
      const c=groupRepresentativePoint(ng);
      if(groupContainsPoint(g,c)) contained.push(ng);
    }
    const holes=(g.holes||[]).map(h=>orientLoop(h,false));
    for(const ng of contained) holes.push(orientLoop(ng.outer,false));
    addCapGroup(mesh,{outer:orientLoop(g.outer,true),holes},plane,z,false);
    // Una isla dentro del hueco del siguiente nivel sigue perteneciendo a la
    // meseta actual y debe recuperar su tapa.
    for(const ng of contained){
      for(const h of ng.holes||[]){
        const c=polygonCentroid(h);
        if(groupContainsPoint(g,c)) addCapGroup(mesh,{outer:orientLoop(h,true),holes:[]},plane,z,false);
      }
    }
  }
}

function planarActiveGroupsFromSample(sample, poly2d, res, options={}){
  if(options.engraveTopBand) return planarAdaptiveHighlightGroupsFromSample(sample, poly2d, res, options);
  // La abertura del cap debe corresponder a la huella del primer nivel real,
  // no a una binarización artificial al 50 %. Así los grises medios siguen
  // presentes y las paredes de todos los niveles comparten la misma entrada.
  const data=planarReliefClassData(sample, poly2d, res, options);
  if(!data.active) return [];
  return classGroups(data, topologyOptionsForData(data,options), c=>c>=1, 1);
}
function planarActiveGroups(processed, poly2d, res, options={}){
  const sample=resizeProcessed(processed, Math.max(24,Math.floor(res))+1);
  return planarActiveGroupsFromSample(sample, poly2d, res, options);
}

function addEngravedPlanarHeightColumnsFromSample(mesh, poly2d, plane, sample, res, reliefHeight, options={}){
  // Grabado multinivel real. El primer nivel conecta con la abertura de z=0;
  // cada gris superior añade profundidad y una meseta exclusiva, sin tapas
  // internas duplicadas. Se construye transaccionalmente para no dejar media
  // cavidad cuando una triangulación compleja falla.
  if(options.engraveTopBand){
    const groups=planarAdaptiveHighlightGroupsFromSample(sample,poly2d,res,options);
    addEngravedLoopGroups(mesh,groups,plane,reliefHeight);
    return;
  }
  const data=planarReliefClassData(sample,poly2d,res,options);
  if(!data.active) return;
  const staged=new MeshData();
  try{
    const topologyOptions=topologyOptionsForData(data,options),levels=[];
    for(let k=1;k<=data.bins;k++) levels.push(classGroups(data,topologyOptions,c=>c>=k,k));
    for(let k=1;k<=data.bins;k++){
      const groups=levels[k-1]; if(!groups.length) continue;
      const next=k<data.bins?levels[k]:[];
      const zTop=-((k-1)/data.bins)*reliefHeight;
      const zBottom=-(k/data.bins)*reliefHeight;
      for(const g of groups){
        addWallLoop(staged,g.outer,plane,zBottom,zTop);
        for(const h of g.holes||[]) addWallLoop(staged,h,plane,zBottom,zTop);
      }
      addLevelCapDifference(staged,groups,next,plane,zBottom);
    }
    mesh.merge(staged);
  }catch(err){
    const groups=classGroups(data,topologyOptionsForData(data,Object.assign({},options,{heightLevels:2,transitionBlend:0})),c=>c>=1,1);
    const fallback=new MeshData();
    addEngravedLoopGroups(fallback,groups,plane,reliefHeight);
    mesh.merge(fallback);
    mesh._topologyFallback='single-level-engraved';
    mesh._topologyFallbackReason=String(err&&err.message||err);
  }
}

function addSingleLevelPlanarRelief(mesh,data,plane,reliefHeight,options={}){
  const groups=classGroups(data,topologyOptionsForData(data,Object.assign({},options,{heightLevels:2,transitionBlend:0})),c=>c>=1,1);
  for(const g of groups){
    addWallLoop(mesh,g.outer,plane,0,reliefHeight);
    for(const h of g.holes||[]) addWallLoop(mesh,h,plane,0,reliefHeight);
    addCapGroup(mesh,g,plane,reliefHeight,false);
  }
  return groups;
}
function addPlanarHeightColumnsFromSample(mesh, poly2d, plane, sample, res, reliefHeight, options={}){
  if(options.engraved) return addEngravedPlanarHeightColumnsFromSample(mesh,poly2d,plane,sample,res,reliefHeight,options);
  const data=planarReliefClassData(sample,poly2d,res,options);
  if(!data.active) return;

  // Construir el relieve en una malla transaccional. Si una topología
  // multinivel compleja no puede triangularse sin perder área, descartamos
  // el intento completo y reconstruimos la misma huella en un solo nivel.
  // Así nunca quedan triángulos parciales ni caras internas en la malla final.
  const staged=new MeshData();
  try{
    const levels=[],topologyOptions=topologyOptionsForData(data,options);
    for(let k=1;k<=data.bins;k++) levels.push(classGroups(data,topologyOptions,c=>c>=k,k));
    for(let k=1;k<=data.bins;k++){
      const groups=levels[k-1]; if(!groups.length) continue;
      const next=k<data.bins?levels[k]:[];
      const zLow=((k-1)/data.bins)*reliefHeight, zHigh=(k/data.bins)*reliefHeight;
      if(zHigh<=zLow+1e-7) continue;
      // La tapa base ya está abierta bajo la huella del relieve. En el caso
      // seguro de un único contorno convexo/anidado se usa un puente inclinado;
      // para topologías complejas se conservan mesetas discretas watertight.
      const blend=clamp((options.transitionBlend||0)/100);
      const canBridge=blend>0.01&&groups.length===1&&next.length===1&&
        !(groups[0].holes||[]).length&&!(next[0].holes||[]).length&&
        Math.abs(polygonArea(next[0].outer))<Math.abs(polygonArea(groups[0].outer))*0.999&&
        contourConvexityScore(groups[0].outer)>0.92&&contourConvexityScore(next[0].outer)>0.92;
      let bridged=false;
      if(canBridge){
        const bridgeStart=zHigh-(zHigh-zLow)*Math.min(0.78,0.18+blend*0.60);
        if(bridgeStart>zLow+1e-7) addWallLoop(staged,groups[0].outer,plane,zLow,bridgeStart);
        bridged=addContourBridge(staged,groups[0].outer,next[0].outer,plane,bridgeStart,zHigh);
      }
      if(!bridged){
        for(const g of groups){
          addWallLoop(staged,g.outer,plane,zLow,zHigh);
          for(const h of g.holes||[]) addWallLoop(staged,h,plane,zLow,zHigh);
        }
        addLevelCapDifference(staged,groups,next,plane,zHigh);
      }
    }
    mesh.merge(staged);
  }catch(err){
    const fallback=new MeshData();
    addSingleLevelPlanarRelief(fallback,data,plane,reliefHeight,options);
    mesh.merge(fallback);
    mesh._topologyFallback='single-level';
    mesh._topologyFallbackReason=String(err&&err.message||err);
  }
}
function addPlanarHeightColumns(mesh, poly2d, plane, processed, res, reliefHeight, options={}){
  res=Math.max(24, Math.floor(res));
  const sample=resizeProcessed(processed, res+1);
  return addPlanarHeightColumnsFromSample(mesh, poly2d, plane, sample, res, reliefHeight, options);
}


function addHeightColumns(mesh, poly2d, plane, processed, res, reliefHeight, options={}){
  return addPlanarHeightColumns(mesh,poly2d,plane,processed,res,reliefHeight,options);
}

function reliefOptionsForFace(state, face, extra={}){
  const p=state.params;
  return Object.assign({
    blackVoid:face?.processing?.blackVoid??true,
    threshold:(face?.processing?.threshold??4)/100,
    minRelief:0.008,
    curve:(p.curve||0)/100,
    binaryProfile:p.binaryProfile||'step',
    bevelWidth:(p.bevelWidth??10)/100,
    reconstruction:p.reconstruction,
    contourSmooth:(p.contourSmooth||0)/100,
    bevel:(p.bevel||0)/100,
    detailPreserve:(p.detailPreserve||55)/100,
    planarOptimize:(p.planarOptimize??85)/100,
    cornerPreserve:(p.cornerPreserve??50)/100,
    heightLevels:face?.processing?.levels??8,
    transitionBlend:face?.processing?.blend??0,
    engraveTopBand:!!p.engraveTopBand,
    engraved:p.reliefMode==='engraved'
  }, extra||{});
}
function safeReliefForFlat(params, sides=1){
  const r=params.relief??1.2;
  if(params.reliefMode!=='engraved') return r;
  const thickness=params.thickness||3, residual=0.25;
  const available=Math.max(0.01,thickness-residual);
  return Math.min(r, sides>=2 ? available/2 : available);
}
function safeReliefForDice(params, size){
  const r=params.relief??0.9;
  if(params.reliefMode!=='engraved') return r;
  return Math.min(r, Math.max(0.05, size*0.12));
}
function scaleLoopAroundCentroid(loop,scale=1){
  if(Math.abs(scale-1)<1e-9) return loop.slice();
  const c=polygonCentroid(loop);
  return loop.map(p=>[c[0]+(p[0]-c[0])*scale,c[1]+(p[1]-c[1])*scale]);
}
function mirrorLoopY(loop){ return loop.map(p=>[p[0],-p[1]]); }

function addFlatBaseWithOptionalEngraving(mesh, poly, thickness, frontGroups=null, backPoly=null, backGroups=null){
  addExtrudedPolygonSides(mesh,poly,0,-thickness);
  const frontPlane={origin:[0,0,0],u:[1,0,0],v:[0,1,0],n:[0,0,1]};
  const backPlane={origin:[0,0,-thickness],u:[1,0,0],v:[0,-1,0],n:[0,0,-1]};
  if(frontGroups&&frontGroups.length) addCapWithMaskGroups(mesh,poly,frontGroups,frontPlane,0,false);
  else addCapGroup(mesh,{outer:orientLoop(poly,true),holes:[]},frontPlane,0,false);
  const bp=backPoly||mirrorLoopY(poly);
  if(backGroups&&backGroups.length) addCapWithMaskGroups(mesh,bp,backGroups,backPlane,0,false);
  else addCapGroup(mesh,{outer:orientLoop(bp,true),holes:[]},backPlane,0,false);
}
function segmentsIntersect2(a,b,c,d,eps=1e-9){
  const ab=[b[0]-a[0],b[1]-a[1]],ac=[c[0]-a[0],c[1]-a[1]],ad=[d[0]-a[0],d[1]-a[1]],cd=[d[0]-c[0],d[1]-c[1]],ca=[a[0]-c[0],a[1]-c[1]],cb=[b[0]-c[0],b[1]-c[1]];
  const o1=cross2(ab,ac),o2=cross2(ab,ad),o3=cross2(cd,ca),o4=cross2(cd,cb);
  return ((o1>eps&&o2<-eps)||(o1<-eps&&o2>eps))&&((o3>eps&&o4<-eps)||(o3<-eps&&o4>eps));
}
function loopsCross(a,b){
  for(let i=0;i<a.length;i++) for(let j=0;j<b.length;j++) if(segmentsIntersect2(a[i],a[(i+1)%a.length],b[j],b[(j+1)%b.length])) return true;
  return false;
}
function groupsOverlapSolid(a,b){
  if(!a||!b) return false;
  for(const p of a.outer) if(groupContainsPoint(b,p)) return true;
  for(const p of b.outer) if(groupContainsPoint(a,p)) return true;
  if(loopsCross(a.outer,b.outer)) return true;
  for(const h of b.holes||[]) if(loopsCross(a.outer,h)) return true;
  for(const h of a.holes||[]) if(loopsCross(h,b.outer)) return true;
  return false;
}

function buildFlatPiece(state, processedFaces, resolution, forceSingleLevel=false){
  const p=state.params;
  // Las imágenes y fotografías se generan como una única superficie de altura.
  // Esto une físicamente borde, grises y carving y elimina la dependencia de
  // booleanos 2D frágiles entre cientos de islas.
  const hasImage=(state.faces||[]).some((f,i)=>f?.sourceType==='image'&&processedFaces?.[i]);
  const binaryVector=imageFacesUseBinaryStep(state,processedFaces);
  if(hasImage&&!forceSingleLevel&&!binaryVector&&state.flatShape!=='free'){
    try{return buildFlatHeightfield(state,processedFaces,resolution);}catch(e){ /* fallback vectorial y reparación posterior */ }
  }
  const mesh=new MeshData();
  const radius=(p.diameter||40)/2;
  const width=p.width||p.diameter||40, height=p.height||p.diameter||40;
  const thickness=p.thickness||3;
  const engraved=p.reliefMode==='engraved';
  const relief=safeReliefForFlat(p,state.flatSides||1);
  let poly=regularShapePolygon(state.flatShape,{radius,width,height,edgePattern:p.edgePattern,edgeFrequency:p.edgeFrequency,edgeDepth:p.edgeDepth});
  if(state.flatShape==='free'&&processedFaces[0]) poly=largestFreeShapePoly(processedFaces[0],Math.min(resolution,360),p.diameter||40);
  const frontSource=state.faces[0],backSource=state.faces[1];
  // Las imágenes usan la cara completa. Los contornos suavizados se restringen
  // geométricamente al polígono físico para no atravesar la pared lateral.
  const frontReliefPoly=frontSource?.sourceType==='image'?scaleLoopAroundCentroid(poly,1.0):poly;
  const backPhysicalPoly=backSource?.sourceType==='image'?scaleLoopAroundCentroid(poly,1.0):poly;
  const backPoly=mirrorLoopY(poly),backReliefPoly=mirrorLoopY(backPhysicalPoly);
  const override=forceSingleLevel?{heightLevels:2,transitionBlend:0}:{};
  const frontOptions=reliefOptionsForFace(state,frontSource,override);
  const backOptions=backSource?reliefOptionsForFace(state,backSource,override):null;
  const frontGroups=processedFaces[0] ? (engraved ? planarActiveGroups(processedFaces[0],frontReliefPoly,resolution,frontOptions) : planarFootprintGroups(processedFaces[0],frontReliefPoly,resolution,frontOptions)) : null;
  const backGroups=(state.flatSides===2&&processedFaces[1]) ? (engraved ? planarActiveGroups(processedFaces[1],backReliefPoly,resolution,backOptions) : planarFootprintGroups(processedFaces[1],backReliefPoly,resolution,backOptions)) : null;
  const border={enabled:p.borderEnabled&&state.flatShape!=='free',height:p.borderHeight||0.45,width:p.borderWidth||1.1,offset:p.borderOffset||1.0,radius};
  const borderGroup=raisedRingGroup(poly,border);
  // Si el contenido toca la zona sólida del borde, la unión vectorial requeriría
  // un booleano 2D completo. La superficie de altura produce esa unión de forma
  // determinista y conserva el detalle en lugar de descartar grupos.
  if(!binaryVector&&borderGroup&&frontGroups?.some(g=>groupsOverlapSolid(g,borderGroup))&&state.flatShape!=='free'){
    try{return buildFlatHeightfield(state,processedFaces,resolution);}catch(e){ /* continuar: el repair decidirá */ }
  }
  const frontOpenings=[];
  if(frontGroups) frontOpenings.push(...frontGroups);
  if(borderGroup) frontOpenings.push(borderGroup);
  addFlatBaseWithOptionalEngraving(mesh,poly,thickness,frontOpenings,backPoly,backGroups);
  addRaisedRing(mesh,poly,border,borderGroup);
  const plane={origin:[0,0,0],u:[1,0,0],v:[0,1,0],n:[0,0,1]};
  if(processedFaces[0]) addHeightColumns(mesh,frontReliefPoly,plane,processedFaces[0],resolution,relief,frontOptions);
  if(state.flatSides===2&&processedFaces[1]){
    const backPlane={origin:[0,0,-thickness],u:[1,0,0],v:[0,-1,0],n:[0,0,-1]};
    addHeightColumns(mesh,backReliefPoly,backPlane,processedFaces[1],resolution,relief,backOptions);
  }
  centerMesh(mesh);
  const repaired=repairMeshForPrinting(mesh,{maxHolePerimeter:Infinity,maxPasses:10,maxHoleLoops:4096,allowVoxelFallback:true});
  if(!repaired.ok){
    if(!forceSingleLevel && binaryVector){
      try{
        const fallback=buildFlatPiece(state,processedFaces,Math.max(48,Math.floor(resolution*0.88)),true);
        fallback._topologyFallback=engraved?'single-level-engraved':'single-level';
        fallback._topologyFallbackReason=repaired.issues.join(' · ');
        fallback._preservedVectorContours=true;
        return fallback;
      }catch(e){ mesh._vectorFallbackError=String(e&&e.message||e); }
    }
    if(state.flatShape!=='free' && !binaryVector){
      try{
        const fallback=buildFlatHeightfield(state,processedFaces,resolution);
        fallback._topologyFallbackReason=repaired.issues.join(' · ');
        return fallback;
      }catch(e){ mesh._heightfieldFallbackError=String(e&&e.message||e); }
    }
    if(!forceSingleLevel){
      const fallback=buildFlatPiece(state,processedFaces,Math.max(48,Math.floor(resolution*0.88)),true);
      fallback._topologyFallback=engraved?'single-level-engraved':'single-level';
      fallback._topologyFallbackReason=repaired.issues.join(' · ');
      if(binaryVector) fallback._preservedVectorContours=true;
      return fallback;
    }
  }
  return mesh;
}
function centerMesh(mesh){
  const p=mesh.positions; if(!p.length) return;
  let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity;
  for(let i=0;i<p.length;i+=3){ minX=Math.min(minX,p[i]);minY=Math.min(minY,p[i+1]);minZ=Math.min(minZ,p[i+2]);maxX=Math.max(maxX,p[i]);maxY=Math.max(maxY,p[i+1]);maxZ=Math.max(maxZ,p[i+2]); }
  const cx=(minX+maxX)/2, cy=(minY+maxY)/2, cz=(minZ+maxZ)/2;
  for(let i=0;i<p.length;i+=3){ p[i]-=cx; p[i+1]-=cy; p[i+2]-=cz; }
}

function buildBasePolyhedron(type, size){
  if(type==='d6') return cube(size);
  if(type==='d4') return tetra(size);
  if(type==='d8') return octa(size);
  if(type==='d10') return d10(size);
  if(type==='d12') return dodeca(size);
  return icosa(size);
}
function scaleVerts(verts, size){
  let max=0; for(const v of verts) max=Math.max(max, Math.hypot(v[0],v[1],v[2]));
  const s=(size/2)/(max||1); return verts.map(v=>mul(v,s));
}
function tetra(size){ const verts=scaleVerts([[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]], size); const faces=[[0,1,2],[0,3,1],[0,2,3],[1,3,2]]; return orientPoly({verts,faces}); }
function cube(size){ const s=size/2; const verts=[[-s,-s,-s],[s,-s,-s],[s,s,-s],[-s,s,-s],[-s,-s,s],[s,-s,s],[s,s,s],[-s,s,s]]; const faces=[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]; return orientPoly({verts,faces}); }
function octa(size){ const verts=scaleVerts([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]], size); const faces=[[4,0,2],[4,2,1],[4,1,3],[4,3,0],[5,2,0],[5,1,2],[5,3,1],[5,0,3]]; return orientPoly({verts,faces}); }
function d10(size){
  // D10 como dual de un antiprisma pentagonal regular. La construcción dual
  // garantiza 10 caras cometa estrictamente planas y aristas compartidas.
  const h=0.85, antiVerts=[];
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5;
    antiVerts.push([Math.cos(a),Math.sin(a),h]);
  }
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5+Math.PI/5;
    antiVerts.push([Math.cos(a),Math.sin(a),-h]);
  }
  const antiFaces=[];
  antiFaces.push([0,1,2,3,4]);
  antiFaces.push([9,8,7,6,5]);
  for(let i=0;i<5;i++){
    const ni=(i+1)%5;
    antiFaces.push([i,5+i,ni]);
    antiFaces.push([ni,5+i,5+ni]);
  }
  const anti=orientPoly({verts:antiVerts,faces:antiFaces});
  const dualVerts=anti.faces.map(f=>{
    const pts=f.map(i=>anti.verts[i]);
    const n=norm(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])));
    const c=avg(pts); const outward=dot(n,c)<0?mul(n,-1):n;
    const d=Math.max(1e-6,dot(outward,pts[0]));
    return mul(outward,1/d);
  });
  const faces=[];
  for(let vi=0;vi<anti.verts.length;vi++){
    const adj=[]; for(let fi=0;fi<anti.faces.length;fi++) if(anti.faces[fi].includes(vi)) adj.push(fi);
    const axis=norm(anti.verts[vi]);
    let u=null;
    for(const fi of adj){
      const q=sub(dualVerts[fi],mul(axis,dot(dualVerts[fi],axis)));
      if(Math.hypot(q[0],q[1],q[2])>1e-8){ u=norm(q); break; }
    }
    if(!u) u=norm(cross(axis,Math.abs(axis[2])<0.9?[0,0,1]:[0,1,0]));
    const v=cross(axis,u);
    adj.sort((a,b)=>Math.atan2(dot(dualVerts[a],v),dot(dualVerts[a],u))-Math.atan2(dot(dualVerts[b],v),dot(dualVerts[b],u)));
    faces.push(adj);
  }
  return orientPoly({verts:scaleVerts(dualVerts,size),faces});
}
function icosa(size){
  const t=(1+Math.sqrt(5))/2;
  const verts=scaleVerts([[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]], size);
  const faces=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  return orientPoly({verts,faces});
}
function dodeca(size){
  const ico=icosa(2);
  const centers=ico.faces.map(f=>norm(avg(f.map(i=>ico.verts[i]))));
  const faces=[];
  for(let vi=0;vi<ico.verts.length;vi++){
    const adj=[]; for(let fi=0;fi<ico.faces.length;fi++) if(ico.faces[fi].includes(vi)) adj.push(fi);
    const n=norm(ico.verts[vi]);
    let u=norm(sub(centers[adj[0]], mul(n,dot(centers[adj[0]],n))));
    let v=cross(n,u);
    adj.sort((a,b)=>Math.atan2(dot(centers[a],v),dot(centers[a],u))-Math.atan2(dot(centers[b],v),dot(centers[b],u)));
    faces.push(adj);
  }
  return orientPoly({verts:scaleVerts(centers,size),faces});
}
function orientPoly(poly){
  const verts=poly.verts.map(v=>[v[0],v[1],v[2]]); const faces=poly.faces.map(f=>f.slice());
  for(const f of faces){
    const pts=f.map(i=>verts[i]); const c=avg(pts); const n=cross(sub(pts[1],pts[0]),sub(pts[2],pts[0]));
    if(dot(n,c)<0) f.reverse();
  }
  return {verts,faces};
}

function addPolyhedronSolid(mesh, poly){
  for(const face of poly.faces){
    const pts=face.map(i=>poly.verts[i]); const c=avg(pts); const ci=mesh.addVertex(c[0],c[1],c[2]); const ids=pts.map(p=>mesh.addVertex(p[0],p[1],p[2]));
    for(let i=0;i<ids.length;i++) mesh.addTri(ci, ids[i], ids[(i+1)%ids.length]);
  }
}


function buildDiceHeightfieldFromSamples(state,samples,resolution){
  const p=state.params,type=state.pieceType,size=p.diceSize||32,relief=safeReliefForDice(p,size),engraved=p.reliefMode==='engraved';
  const poly=buildBasePolyhedron(type,size),mesh=new MeshData(),faceCount=poly.faces.length,maxTri=Math.max(12000,p.maxTriangles||180000);
  const budgetRes=Math.floor(Math.sqrt(maxTri/(Math.max(1,faceCount)*2))*0.88),gridRes=Math.max(18,Math.min(120,Math.floor(resolution),budgetRes));
  for(let fi=0;fi<poly.faces.length;fi++){
    const face=poly.faces[fi],pts=face.map(i=>poly.verts[i]),c=avg(pts),n0=norm(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0]))),outward=dot(n0,c)<0?mul(n0,-1):n0;
    const u=norm(sub(pts[0],c)),v=norm(cross(outward,u)),local=pts.map(q=>[dot(sub(q,c),u),dot(sub(q,c),v)]),grid=buildClippedGridTriangulation(local,gridRes);
    const ids=[],source=state.faces[fi],sample=prepareHeightSample(samples&&samples[fi],source,p),field=buildAlignedHeightBuffer(sample,source,grid,p,false),edgeTol=grid.cellSize*0.04;
    for(const q of grid.points){
      const onBoundary=pointOnLoopBoundary(q,grid.outer,edgeTol),h=(onBoundary?0:sampleAlignedHeightBuffer(field,grid,q[0],q[1]))*relief,offset=engraved?-h:h;
      const p3=mapLocalTo3D(q,c,u,v,outward,offset); ids.push(mesh.addVertex(p3[0],p3[1],p3[2]));
    }
    for(const t of grid.tris) mesh.addTri(ids[t[0]],ids[t[1]],ids[t[2]]);
  }
  centerMesh(mesh); const check=repairMeshForPrinting(mesh,{maxHolePerimeter:Infinity,maxPasses:12,maxHoleLoops:4096,allowVoxelFallback:true});
  mesh._topologyFallback='heightfield-reconstruction';mesh._heightfieldResolution=gridRes;
  if(!check.ok) throw new Error('La reconstrucción heightfield del dado no pudo cerrarse: '+check.issues.join(' · '));
  return mesh;
}
function buildDiceHeightfield(state,processedFaces,resolution){
  const sampleSize=Math.max(49,Math.min(241,Math.floor(resolution)+1));
  const samples=(processedFaces||[]).map(proc=>proc?resizeProcessed(proc,sampleSize):null);
  return buildDiceHeightfieldFromSamples(state,samples,resolution);
}

function buildDice(state, processedFaces, resolution, forceSingleLevel=false){
  const type=state.pieceType; const size=state.params.diceSize||32; const relief=safeReliefForDice(state.params,size);
  const hasImage=(state.faces||[]).some((f,i)=>f?.sourceType==='image'&&processedFaces?.[i]);
  const binaryVector=imageFacesUseBinaryStep(state,processedFaces);
  if(hasImage&&!forceSingleLevel&&!binaryVector){ try{return buildDiceHeightfield(state,processedFaces,resolution);}catch(e){ /* continuar con ruta vectorial reparable */ } }
  const mesh=new MeshData();
  const engraved=state.params.reliefMode==='engraved';
  const poly=buildBasePolyhedron(type,size);
  const facePlans=[];
  for(let fi=0;fi<poly.faces.length;fi++){
    const face=poly.faces[fi]; const pts=face.map(i=>poly.verts[i]); const c=avg(pts); const n=norm(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])));
    const outward=dot(n,c)<0?mul(n,-1):n;
    const u=norm(sub(pts[0],c)); const v=norm(cross(outward,u));
    const fullLocal=pts.map(p=>[dot(sub(p,c),u),dot(sub(p,c),v)]);
    const source=state.faces[fi];
    const shrink=source?.sourceType==='image'?1.0:0.88;
    const reliefLocal=fullLocal.map(q=>[q[0]*shrink,q[1]*shrink]);
    const faceRes=Math.max(64,Math.min(resolution,engraved?260:240));
    const opts=reliefOptionsForFace(state,source,Object.assign({minRelief:0.008},forceSingleLevel?{heightLevels:2,transitionBlend:0}:{}));
    let groups=null;
    if(processedFaces[fi]) groups=engraved ? planarActiveGroups(processedFaces[fi],reliefLocal,faceRes,opts) : planarFootprintGroups(processedFaces[fi],reliefLocal,faceRes,opts);
    const facePlane={origin:c,u,v,n:outward};
    if(groups&&groups.length) addCapWithMaskGroups(mesh,fullLocal,groups,facePlane,0,false);
    else addCapGroup(mesh,{outer:orientLoop(fullLocal,true),holes:[]},facePlane,0,false);
    facePlans.push({fi,c,outward,u,v,reliefLocal,faceRes,opts,groups});
  }
  for(const fp of facePlans){
    if(!processedFaces[fp.fi]) continue;
    const facePlane={origin:fp.c,u:fp.u,v:fp.v,n:fp.outward};
    addHeightColumns(mesh,fp.reliefLocal,facePlane,processedFaces[fp.fi],fp.faceRes,relief,fp.opts);
  }
  centerMesh(mesh);
  const repaired=repairMeshForPrinting(mesh,{maxHolePerimeter:Infinity,maxPasses:12,maxHoleLoops:4096,allowVoxelFallback:true});
  if(!repaired.ok){
    try{
      const fallback=buildDiceHeightfield(state,processedFaces,resolution);
      fallback._topologyFallbackReason=repaired.issues.join(' · ');
      return fallback;
    }catch(e){ mesh._heightfieldFallbackError=String(e&&e.message||e); }
    if(!forceSingleLevel){
      const fallback=buildDice(state,processedFaces,resolution,true);
      fallback._topologyFallback=engraved?'single-level-engraved':'single-level';
      fallback._topologyFallbackReason=repaired.issues.join(' · ');
      return fallback;
    }
  }
  return mesh;
}
function buildMesh(state, processedFaces, resolution){
  const isDice=['d4','d6','d8','d10','d12','d20'].includes(state.pieceType);
  if(isDice){
    try{ return buildDice(state, processedFaces, resolution); }
    catch(primaryErr){
      try{
        const mesh=buildDiceHeightfield(state, processedFaces, Math.max(48, Math.floor(resolution*0.9)));
        mesh._emergencyFallback='dice-heightfield';
        mesh._emergencyFallbackReason=String(primaryErr&&primaryErr.message||primaryErr);
        return mesh;
      }catch(fallbackErr){
        throw new Error(`No se pudo generar el dado de forma estable. Intento 1: ${String(primaryErr&&primaryErr.message||primaryErr)} · Intento 2: ${String(fallbackErr&&fallbackErr.message||fallbackErr)}`);
      }
    }
  }
  try{ return buildFlatPiece(state, processedFaces, resolution); }
  catch(primaryErr){
    const errs=[String(primaryErr&&primaryErr.message||primaryErr)];
    const binaryVector=imageFacesUseBinaryStep(state,processedFaces);
    if(binaryVector){
      try{
        const mesh=buildFlatPiece(state, processedFaces, Math.max(48, Math.floor(resolution*0.88)), true);
        mesh._emergencyFallback='flat-single-level-vector';
        mesh._emergencyFallbackReason=errs[0];
        mesh._preservedVectorContours=true;
        return mesh;
      }catch(vectorErr){ errs.push(String(vectorErr&&vectorErr.message||vectorErr)); }
      throw new Error('No se pudo generar la pieza vectorial de forma estable: '+errs.join(' · '));
    }
    try{
      const mesh=buildFlatPiece(state, processedFaces, Math.max(48, Math.floor(resolution*0.84)), true);
      mesh._emergencyFallback='flat-single-level';
      mesh._emergencyFallbackReason=errs[0];
      return mesh;
    }catch(vectorFallbackErr){ errs.push(String(vectorFallbackErr&&vectorFallbackErr.message||vectorFallbackErr)); }
    if(state.flatShape!=='free'){
      try{
        const mesh=buildFlatHeightfield(state, processedFaces, Math.max(48, Math.floor(resolution*0.92)));
        mesh._emergencyFallback='flat-heightfield';
        mesh._emergencyFallbackReason=errs.join(' · ');
        return mesh;
      }catch(fallbackErr){ errs.push(String(fallbackErr&&fallbackErr.message||fallbackErr)); }
    }
    throw new Error('No se pudo generar la pieza de forma estable: '+errs.join(' · '));
  }
}

function effectiveResolution(wanted, params={}){
  const minR=Math.max(24, Math.floor(params.minRes || 80));
  const maxR=Math.max(minR, Math.floor(params.maxRes || 960));
  return Math.max(minR, Math.min(maxR, Math.floor(wanted||minR)));
}
function buildMeshWithinBudget(state, processedFaces, wantedResolution){
  if(window.TokenGeometry?.build)return window.TokenGeometry.build(state,processedFaces,effectiveResolution(wantedResolution,state.params));
  const p=state.params||{};
  const minR=Math.max(24, Math.floor(p.minRes||80));
  const maxTri=Math.max(1000, Math.floor(p.maxTriangles||120000));
  let res=effectiveResolution(wantedResolution, p), mesh=null, st=null, lastErr=null;
  for(let tries=0; tries<6; tries++){
    try{
      mesh=buildMesh(state, processedFaces, res); st=mesh.stats(); mesh._usedResolution=res;
      if(st.triangles<=maxTri || res<=minR) break;
    }catch(err){
      lastErr=err;
      if(res<=minR) break;
    }
    res=Math.max(minR, Math.floor(res*0.72));
  }
  if(!mesh){ throw lastErr || new Error('No se pudo construir una malla válida.'); }
  return mesh;
}

function buildPreviewMeshWithinViewerBudget(app, state, processedFaces, wantedResolution){
  const p=state.params||{};
  const viewer=app&&app.viewer;
  const vertexCap=(viewer && !viewer.uint32Supported) ? 65535 : Infinity;
  const minR=Math.max(24, Math.floor(p.minRes||80));
  let res=effectiveResolution(wantedResolution, p), mesh=null, note='';
  for(let tries=0; tries<7; tries++){
    mesh=buildMesh(state, processedFaces, res); mesh._usedResolution=res;
    const st=mesh.stats();
    if(st.vertices<=vertexCap || res<=minR) break;
    note=`preview reducido automáticamente por límite de vértices del navegador (${st.vertices.toLocaleString('es-CL')} → ≤ ${vertexCap.toLocaleString('es-CL')})`;
    res=Math.max(minR, Math.floor(res*0.78));
  }
  if(note) mesh._previewReductionNote=note;
  return mesh;
}

function meshToAsciiSTL(mesh, name='stl_generator_model'){
  const p=mesh.positions, idx=mesh.indices; const lines=[`solid ${name}`];
  for(let i=0;i<idx.length;i+=3){
    const ai=idx[i]*3, bi=idx[i+1]*3, ci=idx[i+2]*3;
    const a=[p[ai],p[ai+1],p[ai+2]], b=[p[bi],p[bi+1],p[bi+2]], c=[p[ci],p[ci+1],p[ci+2]];
    let n=norm(cross(sub(b,a),sub(c,a)));
    if(!isFinite(n[0])) n=[0,0,1];
    lines.push(`  facet normal ${n[0].toExponential(6)} ${n[1].toExponential(6)} ${n[2].toExponential(6)}`);
    lines.push('    outer loop');
    lines.push(`      vertex ${a[0].toFixed(6)} ${a[1].toFixed(6)} ${a[2].toFixed(6)}`);
    lines.push(`      vertex ${b[0].toFixed(6)} ${b[1].toFixed(6)} ${b[2].toFixed(6)}`);
    lines.push(`      vertex ${c[0].toFixed(6)} ${c[1].toFixed(6)} ${c[2].toFixed(6)}`);
    lines.push('    endloop'); lines.push('  endfacet');
  }
  lines.push(`endsolid ${name}`); return lines.join('\n');
}

/* ---- viewer.js ---- */
function mat4Identity(){ return [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]; }
function mat4Mul(a,b){
  const o=new Array(16).fill(0);
  for(let r=0;r<4;r++) for(let c=0;c<4;c++) for(let k=0;k<4;k++) o[c*4+r]+=a[k*4+r]*b[c*4+k];
  return o;
}
function mat4Perspective(fovy, aspect, near, far){
  const f=1/Math.tan(fovy/2), nf=1/(near-far);
  return [f/aspect,0,0,0, 0,f,0,0, 0,0,(far+near)*nf,-1, 0,0,(2*far*near)*nf,0];
}
function mat4Translate(x,y,z){ const m=mat4Identity(); m[12]=x;m[13]=y;m[14]=z; return m; }
function mat4RotX(a){ const c=Math.cos(a),s=Math.sin(a); return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]; }
function mat4RotY(a){ const c=Math.cos(a),s=Math.sin(a); return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]; }
function mat4RotZ(a){ const c=Math.cos(a),s=Math.sin(a); return [c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]; }
function compile(gl, type, src){ const sh=gl.createShader(type); gl.shaderSource(sh,src); gl.compileShader(sh); if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); return sh; }
function program(gl, vs, fs){ const p=gl.createProgram(); gl.attachShader(p,compile(gl,gl.VERTEX_SHADER,vs)); gl.attachShader(p,compile(gl,gl.FRAGMENT_SHADER,fs)); gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; }

const VS=`
attribute vec3 aPos; attribute vec3 aNormal;
uniform mat4 uMVP; uniform mat4 uModel; uniform vec3 uFaceOrigin; uniform vec3 uFaceNormal;
varying vec3 vN; varying vec3 vP; varying float vH;
void main(){ vec4 wp=uModel*vec4(aPos,1.0); vP=wp.xyz; vN=mat3(uModel)*aNormal; vH=dot(aPos-uFaceOrigin,uFaceNormal); gl_Position=uMVP*vec4(aPos,1.0); }
`;
const FS=`
precision mediump float; varying vec3 vN; varying vec3 vP; varying float vH;
uniform int uMode; uniform float uMinH; uniform float uMaxH;
void main(){
  vec3 n=normalize(vN); vec3 light=normalize(vec3(0.45,0.7,0.95)); float d=max(dot(n,light),0.0);
  vec3 base=vec3(0.68,0.68,0.66)*(0.28+d*0.86)+pow(max(dot(reflect(-light,n),normalize(vec3(0.0,0.0,1.0))),0.0),20.0)*0.15;
  if(uMode==1){ float t=clamp((vH-uMinH)/(uMaxH-uMinH+0.0001),0.0,1.0); base=mix(vec3(0.16,0.16,0.15),vec3(1.0,0.84,0.30),t); }
  if(uMode==2){ base=n*0.5+0.5; }
  gl_FragColor=vec4(base,1.0);
}`;
const LineVS=`attribute vec3 aPos; uniform mat4 uMVP; void main(){ gl_Position=uMVP*vec4(aPos,1.0); }`;
const LineFS=`precision mediump float; void main(){ gl_FragColor=vec4(0.96,0.86,0.48,0.32); }`;

class Viewer3D{
  constructor(canvas){
    this.canvas=canvas; this.gl=canvas.getContext('webgl2',{antialias:true,alpha:false})||canvas.getContext('webgl',{antialias:true,alpha:false});
    if(!this.gl) throw new Error('WebGL no está disponible');
    const gl=this.gl; this.uint32Supported=(typeof WebGL2RenderingContext!=='undefined'&&gl instanceof WebGL2RenderingContext)||!!gl.getExtension('OES_element_index_uint'); this.indexType=gl.UNSIGNED_SHORT; this.prog=program(gl,VS,FS); this.lineProg=program(gl,LineVS,LineFS);
    this.posBuf=gl.createBuffer(); this.nBuf=gl.createBuffer(); this.idxBuf=gl.createBuffer(); this.lineBuf=gl.createBuffer();
    this.mesh=null; this.mode=0; this.wire=false; this.auto=true; this.rx=-0.62; this.ry=0.72; this.rz=0; this.zoom=92; this.pan=[0,0]; this.minH=-1; this.maxH=1; this.hasFit=false;
    this.abort=new AbortController();this.pointer();this.animation=requestAnimationFrame(()=>this.loop());
  }
  pointer(){
    let down=false,last=[0,0],button=0;
    this.canvas.addEventListener('pointerdown',e=>{ this.faceView=false;down=true; button=e.button; last=[e.clientX,e.clientY]; this.canvas.setPointerCapture(e.pointerId); });
    this.canvas.addEventListener('pointerup',()=>down=false); this.canvas.addEventListener('pointercancel',()=>down=false);
    this.canvas.addEventListener('pointermove',e=>{ if(!down)return; const dx=e.clientX-last[0],dy=e.clientY-last[1]; last=[e.clientX,e.clientY];
      if(button===1 || e.shiftKey){ this.pan[0]+=dx*0.04; this.pan[1]-=dy*0.04; }
      else { this.ry+=dx*0.01; this.rx+=dy*0.01; }
      this.auto=false;
    });
    this.canvas.addEventListener('wheel',e=>{ e.preventDefault(); this.zoom*=Math.exp(e.deltaY*0.0012); this.zoom=Math.max(8,Math.min(900,this.zoom)); this.auto=false; }, {passive:false});
    this.canvas.addEventListener('dblclick',()=>this.center());
  }
  setMesh(mesh){
    if(mesh._engine&&window.TokenGeometry)mesh=window.TokenGeometry.renderMesh(mesh);
    this.mesh=mesh; const gl=this.gl;
    const pos=new Float32Array(mesh.positions), nor=new Float32Array(mesh.normals);
    let maxIndex=0; for(const i of mesh.indices) if(i>maxIndex) maxIndex=i;
    if(!this.uint32Supported&&maxIndex>65535) throw new Error('El preview WebGL de este navegador no admite más de 65.535 vértices. Reduce la resolución; el STL no fue exportado.');
    const IndexArray=this.uint32Supported?Uint32Array:Uint16Array;
    this.indexType=this.uint32Supported?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT;
    const idx=new IndexArray(mesh.indices);
    gl.bindBuffer(gl.ARRAY_BUFFER,this.posBuf); gl.bufferData(gl.ARRAY_BUFFER,pos,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER,this.nBuf); gl.bufferData(gl.ARRAY_BUFFER,nor,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.idxBuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
    const lines=[]; for(let i=0;i<mesh.indices.length;i+=3){ const a=mesh.indices[i],b=mesh.indices[i+1],c=mesh.indices[i+2]; lines.push(a,b,b,c,c,a); }
    this.lineCount=lines.length; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.lineBuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new IndexArray(lines),gl.STATIC_DRAW);
    let min=Infinity,max=-Infinity; for(let i=2;i<mesh.positions.length;i+=3){ min=Math.min(min,mesh.positions[i]); max=Math.max(max,mesh.positions[i]); }
    this.minH=min; this.maxH=max; if(!this.hasFit){ this.fit(true); this.hasFit=true; }
  }
  fit(resetPan=true){ if(!this.mesh)return; const p=this.mesh.positions; let max=1; for(let i=0;i<p.length;i+=3) max=Math.max(max, Math.hypot(p[i],p[i+1],p[i+2])); this.zoom=Math.max(18, max*4.35); if(resetPan) this.pan=[0,0]; }
  center(){ this.fit(true); }
  setFaceView(face){if(!face)return;this.activeFace=face;this.auto=false;this.faceView=true;this.ry=Math.asin(Math.max(-1,Math.min(1,-face.n[0])));if(Math.abs(Math.cos(this.ry))>1e-6){this.rx=Math.atan2(face.n[1],face.n[2]);this.rz=Math.atan2(face.v[0],face.u[0]);}else{this.rx=0;this.rz=Math.atan2(-face.u[1],face.v[1]);}this.fit(true);}
  setView(name){ this.faceView=false;this.auto=false; if(name==='front'){this.rx=0;this.ry=0;this.rz=0;} if(name==='back'){this.rx=0;this.ry=Math.PI;this.rz=0;} if(name==='side'){this.rx=0;this.ry=Math.PI/2;this.rz=0;} if(name==='top'){this.rx=-Math.PI/2;this.ry=0;this.rz=0;} if(name==='iso'){this.rx=-0.62;this.ry=0.72;this.rz=0;} }
  loop(){if(this.destroyed)return;this.draw();this.animation=requestAnimationFrame(()=>this.loop()); }
  destroy(){this.destroyed=true;cancelAnimationFrame(this.animation);this.abort.abort();const gl=this.gl;for(const b of [this.posBuf,this.nBuf,this.idxBuf,this.lineBuf])gl.deleteBuffer(b);gl.deleteProgram(this.prog);gl.deleteProgram(this.lineProg);this.mesh=null;}
  resize(){ const c=this.canvas; const r=window.devicePixelRatio||1; const w=Math.max(1,Math.floor(c.clientWidth*r)), h=Math.max(1,Math.floor(c.clientHeight*r)); if(c.width!==w||c.height!==h){ c.width=w;c.height=h; } }
  draw(){
    const gl=this.gl; this.resize(); gl.viewport(0,0,this.canvas.width,this.canvas.height); gl.clearColor(.12,.12,.115,1); gl.enable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if(!this.mesh) return; if(this.auto) this.ry+=0.003;
    const aspect=this.canvas.width/this.canvas.height; const proj=mat4Perspective(45*Math.PI/180,aspect,0.1,1000);
    const view=mat4Translate(this.pan[0],this.pan[1],-this.zoom);
    const model=mat4Mul(mat4RotZ(this.rz), mat4Mul(mat4RotY(this.ry), mat4RotX(this.rx)));
    const mvp=mat4Mul(proj, mat4Mul(view, model));
    gl.useProgram(this.prog);
    const locPos=gl.getAttribLocation(this.prog,'aPos'), locNor=gl.getAttribLocation(this.prog,'aNormal');
    gl.bindBuffer(gl.ARRAY_BUFFER,this.posBuf); gl.enableVertexAttribArray(locPos); gl.vertexAttribPointer(locPos,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,this.nBuf); gl.enableVertexAttribArray(locNor); gl.vertexAttribPointer(locNor,3,gl.FLOAT,false,0,0);
    gl.uniformMatrix4fv(gl.getUniformLocation(this.prog,'uMVP'),false,new Float32Array(mvp));
    gl.uniformMatrix4fv(gl.getUniformLocation(this.prog,'uModel'),false,new Float32Array(model));
    gl.uniform3fv(gl.getUniformLocation(this.prog,'uFaceOrigin'),this.activeFace?.c||[0,0,0]);gl.uniform3fv(gl.getUniformLocation(this.prog,'uFaceNormal'),this.activeFace?.n||[0,0,1]);
    gl.uniform1i(gl.getUniformLocation(this.prog,'uMode'),this.mode);
    gl.uniform1f(gl.getUniformLocation(this.prog,'uMinH'),this.activeFace?-this.reliefRange:this.minH); gl.uniform1f(gl.getUniformLocation(this.prog,'uMaxH'),this.activeFace?this.reliefRange:this.maxH);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.idxBuf); gl.drawElements(gl.TRIANGLES,this.mesh.indices.length,this.indexType,0);
    if(this.wire){
      gl.useProgram(this.lineProg); const lp=gl.getAttribLocation(this.lineProg,'aPos'); gl.bindBuffer(gl.ARRAY_BUFFER,this.posBuf); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp,3,gl.FLOAT,false,0,0); gl.uniformMatrix4fv(gl.getUniformLocation(this.lineProg,'uMVP'),false,new Float32Array(mvp)); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.lineBuf); gl.drawElements(gl.LINES,this.lineCount,this.indexType,0);
    }
  }
}


function safeSVGReference(value){
  const v=String(value||'').trim();
  return !v||v[0]==='#'||/^data:image\/(?:png|jpe?g|webp|gif);base64,/i.test(v);
}
function svgValueHasUnsafeReference(value){
  const v=String(value||'').trim();
  if(/javascript\s*:|vbscript\s*:|data\s*:\s*(?!image\/(?:png|jpe?g|webp|gif);base64,)|(?:^|[\s(,'"])(?:https?:|ftp:|file:|\/\/)/i.test(v)) return true;
  const refs=Array.from(v.matchAll(/url\s*\(\s*(['"]?)(.*?)\1\s*\)/gi),m=>m[2]);
  return refs.some(ref=>!safeSVGReference(ref));
}
function sanitizeSVGStyle(value){
  const source=String(value||'')
    .replace(/@import[\s\S]*?(?:;|$)/gi,'')
    .replace(/@font-face\s*\{[\s\S]*?\}/gi,'');
  return source.split(';').map(part=>part.trim()).filter(Boolean).filter(part=>{
    if(/javascript\s*:|vbscript\s*:|expression\s*\(|behavior\s*:|-moz-binding\s*:|(?:https?:|ftp:|file:|\/\/|data:text)/i.test(part)) return false;
    return !svgValueHasUnsafeReference(part);
  }).join(';');
}
function sanitizeSVG(svgText){
  // El SVG se usa como una imagen estática. Quitamos DTD/entidades, scripting,
  // contenido HTML embebido, animación SMIL y cualquier recurso externo antes
  // de entregarlo al rasterizador nativo del navegador.
  const raw=String(svgText||'')
    .replace(/<\?xml-stylesheet[\s\S]*?\?>/gi,'')
    // Primero DTD con subconjunto interno; después declaraciones simples.
    .replace(/<!DOCTYPE[\s\S]*?\]\s*>/gi,'')
    .replace(/<!DOCTYPE[^>]*>/gi,'')
    .replace(/<!ENTITY[^>]*>/gi,'');
  const blocked='script|foreignObject|iframe|object|embed|audio|video|canvas|base|link|animate|animateMotion|animateTransform|set|discard';
  if(typeof DOMParser==='undefined'){
    return raw.replace(new RegExp('<\\s*('+blocked+')\\b[\\s\\S]*?<\\s*\\/\\s*\\1\\s*>','gi'),'')
      .replace(new RegExp('<\\s*('+blocked+')\\b[^>]*\\/?\\s*>','gi'),'')
      .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi,'')
      .replace(/\s(?:href|xlink:href|src)\s*=\s*(["'])(.*?)\1/gi,(m,q,url)=>safeSVGReference(url)?m:'')
      .replace(/\sstyle\s*=\s*(["'])(.*?)\1/gi,(m,q,style)=>` style=${q}${sanitizeSVGStyle(style)}${q}`)
      .replace(/\s(?:fill|stroke|filter|mask|clip-path|cursor|marker-start|marker-mid|marker-end|color-profile)\s*=\s*(["'])(.*?)\1/gi,(m,q,value)=>svgValueHasUnsafeReference(value)?'':m)
      .replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi,(m,css)=>`<style>${sanitizeSVGStyle(css)}</style>`)
      .replace(/(?:javascript|vbscript)\s*:/gi,'');
  }
  const doc=new DOMParser().parseFromString(raw,'image/svg+xml');
  if(doc.querySelector('parsererror')) throw new Error('El SVG no es válido o está incompleto.');
  const root=doc.documentElement;
  if(!root||String(root.localName||root.nodeName).toLowerCase()!=='svg') throw new Error('El archivo no contiene un elemento SVG raíz válido.');
  doc.querySelectorAll('script,foreignObject,iframe,object,embed,audio,video,canvas,base,link,animate,animateMotion,animateTransform,set,discard').forEach(n=>n.remove());
  doc.querySelectorAll('*').forEach(el=>{
    for(const attr of Array.from(el.attributes||[])){
      const name=attr.name.toLowerCase(),value=attr.value||'';
      if(name.startsWith('on')) el.removeAttribute(attr.name);
      else if(name==='href'||name==='xlink:href'||name==='src'){
        if(!safeSVGReference(value)) el.removeAttribute(attr.name);
      }else if(name==='style'){
        const clean=sanitizeSVGStyle(value); if(clean) el.setAttribute(attr.name,clean); else el.removeAttribute(attr.name);
      }else if(svgValueHasUnsafeReference(value)){
        // Incluye fill/stroke/filter/mask/clip-path/markers/cursor y atributos
        // menos comunes que puedan contener url(...), javascript: o rutas externas.
        el.removeAttribute(attr.name);
      }
    }
  });
  doc.querySelectorAll('style').forEach(el=>{
    const clean=sanitizeSVGStyle(el.textContent||'');
    if(clean) el.textContent=clean; else el.remove();
  });
  return new XMLSerializer().serializeToString(root);
}
function svgRenderGeometry(svgText,size){
  const root=String(svgText||'').match(/<svg\b([^>]*)>/i),attrs=root?root[1]:'';
  const view=attrs.match(/\bviewBox\s*=\s*["']\s*[-+\d.eE]+[ ,]+[-+\d.eE]+[ ,]+([-+\d.eE]+)[ ,]+([-+\d.eE]+)\s*["']/i);
  const width=attrs.match(/\bwidth\s*=\s*["']\s*([-+\d.eE]+)/i),height=attrs.match(/\bheight\s*=\s*["']\s*([-+\d.eE]+)/i);
  let aspect=1;
  if(view&&Number(view[1])>0&&Number(view[2])>0) aspect=Number(view[1])/Number(view[2]);
  else if(width&&height&&Number(width[1])>0&&Number(height[1])>0) aspect=Number(width[1])/Number(height[1]);
  aspect=Math.max(1/32,Math.min(32,aspect));
  const renderW=aspect>=1?size:Math.max(1,Math.round(size*aspect)),renderH=aspect>=1?Math.max(1,Math.round(size/aspect)):size;
  // Preserve the SVG's native viewport. Changing width/height without a viewBox
  // changes the drawing's coordinate system instead of scaling its contents.
  // drawImage performs the vector-to-canvas scaling into renderW/renderH.
  return {svg:String(svgText||''),width:renderW,height:renderH};
}
function isSVGFile(file){ return !!file && (file.type==='image/svg+xml'||/\.svg$/i.test(file.name||'')); }
function readFileText(file){
  if(file&&typeof file.text==='function') return file.text();
  return new Promise((resolve,reject)=>{ const r=new FileReader(); r.onload=()=>resolve(String(r.result||'')); r.onerror=()=>reject(r.error||new Error('No se pudo leer el SVG.')); r.readAsText(file); });
}
function loadSVGToCanvas(file,size=1024){
  return readFileText(file).then(text=>new Promise((resolve,reject)=>{
    let clean,geometry; try{clean=sanitizeSVG(text);geometry=svgRenderGeometry(clean,size);}catch(e){reject(e);return;}
    const blob=new Blob([geometry.svg],{type:'image/svg+xml'}),url=URL.createObjectURL(blob),img=new Image();
    img.onload=()=>{
      try{
        const canvas=makeCanvas(size),ctx=canvas.getContext('2d',{willReadFrequently:true});
        ctx.fillStyle='black';ctx.fillRect(0,0,size,size);
        ctx.drawImage(img,(size-geometry.width)/2,(size-geometry.height)/2,geometry.width,geometry.height); URL.revokeObjectURL(url); resolve(canvas);
      }catch(e){URL.revokeObjectURL(url);reject(e);}
    };
    img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('El navegador no pudo rasterizar el SVG.'));};
    img.src=url;
  }));
}

/* ---- simple embeddable app ---- */
const SUPPORTED_DICE = {4:'d4', 6:'d6', 8:'d8', 10:'d10', 12:'d12', 20:'d20'};
const DICE_FACE_COUNT = {d4:4,d6:6,d8:8,d10:10,d12:12,d20:20};
const DICE_LABELS = {d4:'D4',d6:'D6',d8:'D8',d10:'D10',d12:'D12',d20:'D20'};
const SHAPE_LABELS = {circle:'Circular',free:'Sin forma',square:'Cuadrada',rectangle:'Rectangular',triangle:'Triangular',hexagon:'Hexagonal',octagon:'Octagonal'};
const ICONS = {star:'★',heart:'♥',shield:'Escudo',flame:'Llama',circle:'Círculo'};
const STYLE_ID = 'stl-generator-widget-style-v03';

function injectStyle(){
  if(document.getElementById(STYLE_ID)) return;
  const css = `.stlg-widget [data-role=file]{display:none}.stlg-widget{
  --g:#c8861a;--g2:#e0a83a;--g3:#f0c058;
  --gd:rgba(200,134,26,.14);--gg:rgba(200,134,26,.30);--gl:rgba(200,134,26,.45);
  --bg:#1c2840;
  --p0:rgba(52,68,98,.92);--p1:rgba(38,52,80,.88);
  --gs:rgba(255,255,255,.07);--gs2:rgba(255,255,255,.11);--gs3:rgba(255,255,255,.16);
  --ln:rgba(255,255,255,.13);--ln2:rgba(255,255,255,.20);--ln3:rgba(255,255,255,.28);
  --co:#8fb4d8;--co2:#cce2f4;--co3:#5c7ea2;
  --cd:rgba(143,180,216,.18);--cg:rgba(143,180,216,.28);
  --tx:#e2eefa;--mu:#7e98b8;--so:#aecbe8;
  --gr:#4ec08a;--grd:rgba(78,192,138,.16);
  --re:#e07070;--red:rgba(224,112,112,.16);
  --wa:#dca438;--wad:rgba(220,164,56,.16);
  --bl:blur(18px);--bls:blur(8px);--bll:blur(28px);
  --ra:20px;--rs:11px;--rx:7px;
  font:13px/1.5 'SF Pro Display',-apple-system,'Segoe UI',system-ui,sans-serif;
  color:var(--tx);
  background:
    radial-gradient(ellipse 130% 70% at 12% -8%,rgba(110,150,230,.14) 0%,transparent 55%),
    radial-gradient(ellipse 100% 80% at 88% 108%,rgba(90,130,210,.10) 0%,transparent 55%),
    var(--bg);
  border:1px solid var(--ln2);
  border-radius:var(--ra);
  overflow:hidden;
  box-shadow:0 20px 80px rgba(0,0,0,.45),0 0 0 1px rgba(200,134,26,.06),inset 0 1px 0 rgba(255,255,255,.08);
  height:var(--stlg-height,min(860px,calc(100vh - 60px)));
  min-height:560px;max-height:calc(100vh - 28px);
  display:grid;grid-template-rows:auto minmax(0,1fr);
  position:relative;
}
.stlg-widget *{box-sizing:border-box}
.stlg-widget button,.stlg-widget input,.stlg-widget select,.stlg-widget textarea{font:inherit}
/* ── BUTTONS ─────────────────────────────────── */
.stlg-widget button{background:var(--gs);border:1px solid var(--ln2);border-radius:8px;padding:7px 12px;color:var(--so);cursor:pointer;font-size:12px;font-weight:600;transition:background .14s,border-color .14s,transform .11s,box-shadow .14s;line-height:1.25;white-space:nowrap}
.stlg-widget button:hover:not(:disabled){background:var(--gs2);border-color:var(--ln3);color:var(--co2);transform:translateY(-1px)}
.stlg-widget button:disabled{opacity:.3;cursor:not-allowed;transform:none}
.stlg-widget button.primary{background:linear-gradient(135deg,rgba(44,30,8,.96),rgba(68,46,10,.96));border-color:var(--gl);color:var(--g2);font-weight:700;box-shadow:0 0 16px rgba(200,134,26,.08),inset 0 1px 0 rgba(255,255,255,.07)}
.stlg-widget button.primary:hover:not(:disabled){border-color:rgba(200,134,26,.65);box-shadow:0 0 26px var(--gg)}
.stlg-widget button.good{background:linear-gradient(135deg,rgba(16,44,26,.96),rgba(20,56,32,.96));border-color:rgba(62,168,112,.5);color:#a0e4bc;font-weight:700}
.stlg-exp-badge{display:inline-flex;align-items:center;margin-left:5px;padding:2px 6px;border-radius:999px;background:rgba(224,168,58,.14);border:1px solid rgba(224,168,58,.42);color:#f0c86a;font-size:9px;font-weight:800;letter-spacing:.35px;text-transform:uppercase;vertical-align:middle}
.stlg-exp-note{margin:0 0 9px;padding:9px 10px;border-radius:8px;background:rgba(224,168,58,.09);border:1px solid rgba(224,168,58,.3);color:#e8d19a;font-size:11px;line-height:1.45}
.stlg-exp-note b{color:#f0c86a}
.stlg-widget button.ghost{background:transparent;border-color:transparent;color:var(--mu)}
.stlg-widget button.ghost:hover:not(:disabled){background:var(--gs);border-color:var(--ln);color:var(--so);transform:none}
.stlg-widget button.danger{background:var(--red);border-color:rgba(192,72,72,.4);color:#e09090}
.stlg-widget button.danger:hover:not(:disabled){background:rgba(192,72,72,.22);border-color:rgba(192,72,72,.65);box-shadow:0 0 14px rgba(192,72,72,.18)}
.stlg-widget button.active{background:var(--cd);border-color:rgba(106,144,180,.38);color:var(--co2)}
.stlg-widget button.active-gold{background:var(--gd);border-color:var(--gl);color:var(--g2)}
/* ── RANGE ───────────────────────────────────── */
.stlg-widget input[type=range]{-webkit-appearance:none;width:100%;height:3px;border:none;border-radius:2px;background:linear-gradient(90deg,var(--co) var(--pct,0%),rgba(255,255,255,.08) var(--pct,0%));cursor:pointer;margin:5px 0;outline:none}
.stlg-widget input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:13px;height:13px;border-radius:50%;background:radial-gradient(circle at 38% 33%,var(--g3),var(--g));border:1px solid rgba(0,0,0,.28);box-shadow:0 0 8px rgba(200,134,26,.45),0 1px 3px rgba(0,0,0,.5);transition:box-shadow .14s;cursor:pointer}
.stlg-widget input[type=range]:hover::-webkit-slider-thumb{box-shadow:0 0 16px var(--gg),0 1px 3px rgba(0,0,0,.5)}
.stlg-widget input[type=range]::-moz-range-thumb{width:13px;height:13px;border-radius:50%;background:radial-gradient(circle at 38% 33%,var(--g3),var(--g));border:1px solid rgba(0,0,0,.28);box-shadow:0 0 8px rgba(200,134,26,.45);cursor:pointer}
/* ── FORM ────────────────────────────────────── */
.stlg-widget select,.stlg-widget input[type=text]{width:100%;background:rgba(10,16,28,.55);border:1px solid var(--ln2);border-radius:var(--rx);padding:7px 10px;outline:none;color:var(--tx);-webkit-appearance:none;appearance:none;transition:border-color .14s}
.stlg-widget select{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%23506070'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 10px center;padding-right:28px}
.stlg-widget select:focus,.stlg-widget input[type=text]:focus{border-color:var(--ln3)}
.stlg-widget textarea{width:100%;background:rgba(10,16,28,.55);border:1px solid var(--ln2);border-radius:var(--rx);padding:8px 10px;outline:none;color:var(--tx);resize:vertical;min-height:54px;transition:border-color .14s}
.stlg-widget textarea:focus{border-color:var(--ln3)}
/* ── HEADER ──────────────────────────────────── */
.stlg-head{display:flex;align-items:center;gap:10px;padding:10px 16px;background:linear-gradient(180deg,rgba(58,76,112,.95),rgba(34,46,72,.92));border-bottom:1px solid var(--ln);position:relative;overflow:hidden;flex-wrap:wrap}
.stlg-head::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,var(--gl) 30%,rgba(200,134,26,.6) 50%,var(--gl) 70%,transparent)}
.stlg-head::before{content:'⬡';position:absolute;right:-6px;top:50%;transform:translateY(-50%);font-size:110px;color:rgba(200,134,26,.025);pointer-events:none;line-height:1}
.stlg-brand-title{font-size:15px;font-weight:800;letter-spacing:-.3px;color:#cce0f4}
.stlg-brand-title b{color:var(--g2);font-weight:400;font-size:13px;margin-left:5px;opacity:.85}
.stlg-brand-sub{font-size:10.5px;color:var(--mu);margin-top:1px}
.stlg-head-badges{display:flex;gap:5px;flex-wrap:wrap;align-items:center}
.stlg-spacer{flex:1}
.stlg-head-actions{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.stlg-export-row{display:flex;align-items:center;gap:6px}
.stlg-export-name{width:128px;font-size:11.5px;padding:6px 9px}
/* ── Kinsei signature ───────────────────────── */
.stlg-kinsei-sig{position:absolute;bottom:42px;right:10px;display:flex;align-items:center;gap:5px;opacity:.2;pointer-events:none;z-index:5;transition:opacity .25s}
.stlg-kinsei-sig:hover{opacity:.55}
.stlg-kinsei-sig img{width:18px;height:18px;object-fit:contain;border-radius:4px;filter:saturate(.6)}
.stlg-kinsei-sig span{font-size:9.5px;font-weight:700;color:var(--g2);letter-spacing:.06em}
/* ── PILLS ───────────────────────────────────── */
.stlg-pill{display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid var(--ln2);color:var(--mu);font-size:10.5px;font-weight:700;white-space:nowrap}
.stlg-pill::before{content:'';width:5px;height:5px;border-radius:50%;background:currentColor;opacity:.5}
.stlg-pill.ok{color:var(--gr);border-color:rgba(62,168,112,.28);background:var(--grd)}.stlg-pill.ok::before{opacity:.9}
.stlg-pill.warn{color:var(--wa);border-color:rgba(192,128,32,.28);background:var(--wad)}
.stlg-pill.bad{color:var(--re);border-color:rgba(192,72,72,.28);background:var(--red)}
/* ── GRID ────────────────────────────────────── */
.stlg-grid{display:grid;grid-template-columns:minmax(272px,306px) minmax(316px,.76fr) minmax(380px,1.4fr);min-height:0;height:100%;overflow:hidden}
.stlg-panel{min-height:0;overflow-y:auto;overflow-x:hidden;border-right:1px solid var(--ln);background:linear-gradient(158deg,var(--p0),var(--p1));backdrop-filter:var(--bl);scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.08) transparent}
.stlg-panel::-webkit-scrollbar{width:3px}.stlg-panel::-webkit-scrollbar-thumb{background:rgba(255,255,255,.09);border-radius:2px}
.stlg-view{min-height:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;position:relative;background:#0c1322}
/* ── SECTIONS ────────────────────────────────── */
.stlg-sec{border-bottom:1px solid var(--ln)}
.stlg-sec-head{display:flex;align-items:center;gap:9px;width:100%;padding:11px 14px 11px 12px;background:transparent;border:none;border-radius:0;cursor:pointer;text-align:left;color:var(--so);font-size:12px;font-weight:700;transition:background .14s;position:relative}
.stlg-sec-head::after{content:'';position:absolute;left:0;top:0;bottom:0;width:2px;background:linear-gradient(180deg,transparent,var(--g),transparent);opacity:0;transition:opacity .28s}
.stlg-sec-head:hover{background:linear-gradient(90deg,rgba(106,144,180,.05),transparent);transform:none;border:none}
.stlg-sec:not(.collapsed) .stlg-sec-head::after{opacity:.75}
.stlg-sec-head:hover::after{opacity:.35}
.stlg-hex-num{display:inline-flex;align-items:center;justify-content:center;width:20px;height:22px;flex-shrink:0;clip-path:polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%);background:var(--gd);color:var(--g2);font-size:9px;font-weight:900}
.stlg-sec-title{flex:1;letter-spacing:.01em}
.stlg-chev{color:var(--mu);font-size:9px;transition:transform .2s;opacity:.7}
.stlg-sec.collapsed .stlg-chev{transform:rotate(-90deg)}
.stlg-sec-body{padding:11px 13px}
.stlg-sec.collapsed .stlg-sec-body{display:none}
/* ── DROP ZONE ───────────────────────────────── */
.stlg-drop{border:1.5px dashed rgba(255,255,255,.18);border-radius:13px;background:rgba(255,255,255,.045);padding:14px;display:grid;gap:8px;text-align:center;cursor:pointer;transition:all .2s}
.stlg-drop:hover,.stlg-drop.drag{border-color:var(--gl);background:var(--gd);box-shadow:0 0 20px rgba(200,134,26,.1),inset 0 0 18px rgba(200,134,26,.04)}
.stlg-drop-icon{font-size:20px;opacity:.32;letter-spacing:-2px}
.stlg-drop strong{font-size:12.5px;color:var(--co2)}
.stlg-drop small{color:var(--mu);font-size:10.5px}
.stlg-filethumbs{display:flex;gap:5px;flex-wrap:wrap;justify-content:center}
.stlg-thumb{width:30px;height:30px;border-radius:7px;border:1px solid var(--ln2);object-fit:cover;background:var(--bg)}
/* ── SUGGESTION ──────────────────────────────── */
.stlg-suggestion{display:none;background:var(--wad);border:1px solid rgba(192,128,32,.32);border-radius:11px;padding:10px;color:#d4a048;margin-top:8px;font-size:11.5px}
.stlg-suggestion.open{display:block}
/* ── CONTROLS ────────────────────────────────── */
.stlg-ctrl{margin:7px 0}
.stlg-compact .stlg-ctrl{margin:5px 0}
.stlg-lr{display:flex;align-items:center;gap:5px;margin-bottom:4px}
.stlg-lbl{color:var(--so);font-size:11.5px;font-weight:600;flex:1;letter-spacing:.01em}
.stlg-ci{display:grid;grid-template-columns:1fr auto;gap:5px;align-items:center}
.stlg-ci input[type=range]{grid-column:1/-1}
.stlg-out{font:500 11px/1 'SF Mono','Fira Mono',Consolas,monospace;color:var(--g2);min-width:42px;text-align:right;letter-spacing:-.02em}
/* legacy .stlg-control for original code paths */
.stlg-control{display:grid;grid-template-columns:1fr auto;gap:7px;align-items:center;margin:8px 0}.stlg-control label{color:var(--so);font-weight:600;font-size:11.5px}.stlg-control output{font-size:11px;color:var(--g2);font-variant-numeric:tabular-nums;min-width:38px;text-align:right}.stlg-control input[type=range]{grid-column:1/-1}
/* ── INFO BTN + TOOLTIP ──────────────────────── */
.stlg-info-btn{width:15px;height:15px;border-radius:50%;background:transparent;border:1px solid rgba(255,255,255,.13);color:var(--mu);font-size:8.5px;font-style:italic;font-weight:900;padding:0;cursor:help;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;transition:all .13s}
.stlg-info-btn:hover{border-color:var(--gl);color:var(--g);background:var(--gd);transform:none}
.stlg-tooltip{position:fixed;z-index:100000;max-width:210px;background:rgba(36,48,74,.98);border:1px solid var(--ln3);border-radius:10px;padding:9px 11px;font-size:11.5px;color:var(--so);line-height:1.45;box-shadow:0 8px 36px rgba(0,0,0,.5);pointer-events:none;opacity:0;transition:opacity .14s;backdrop-filter:var(--bls)}
.stlg-tooltip.visible{opacity:1}
/* ── TOGGLE ──────────────────────────────────── */
.stlg-tog{display:flex;align-items:center;gap:7px;margin:6px 0;color:var(--so);font-size:11.5px;cursor:pointer}
.stlg-tog input[type=checkbox]{width:14px;height:14px;cursor:pointer;accent-color:var(--g);flex-shrink:0}
/* legacy stlg-toggle */
.stlg-toggle{display:flex;align-items:center;gap:7px;margin:7px 0;color:var(--so);font-size:13px}.stlg-toggle input{accent-color:var(--g)}
/* ── SOFTBOX / KINDGRID (legacy) ─────────────── */
.stlg-kindgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}
.stlg-softbox{background:rgba(255,255,255,.045);border:1px solid var(--ln);border-radius:10px;padding:10px;margin:8px 0}
.stlg-softbox h3{font-size:11px;text-transform:uppercase;letter-spacing:.07em;color:var(--mu);font-weight:700;margin:0 0 8px}
/* ── SOURCE TABS ─────────────────────────────── */
.stlg-src-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:9px}
/* ── FACE BAR ────────────────────────────────── */
.stlg-facebar{display:flex;gap:4px;flex-wrap:wrap}
.stlg-face,.stlg-face-btn{min-width:34px;height:30px;padding:0 7px;border-radius:7px;background:rgba(255,255,255,.06);color:var(--mu);font-size:11.5px;font-weight:800;border:1px solid var(--ln);transition:all .13s}
.stlg-face.active,.stlg-face-btn.active{border-color:var(--gl);color:var(--g2);background:var(--gd)}
.stlg-face.ready::after,.stlg-face-btn.ready::after{content:'·';color:var(--gr);margin-left:2px;font-size:16px;vertical-align:-2px}
.stlg-facehint,.stlg-face-hint{color:var(--mu);font-size:10.5px;margin:6px 0 0}
/* ── DETAILS ACCORDION ───────────────────────── */
.stlg-disc{border:1px solid var(--ln);border-radius:9px;overflow:hidden;margin:7px 0;background:rgba(255,255,255,.035)}
.stlg-disc-sum{display:flex;align-items:center;gap:7px;padding:8px 11px;cursor:pointer;color:var(--mu);font-size:10.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;list-style:none;transition:background .13s}
.stlg-disc-sum:hover{background:var(--gs);color:var(--so)}
.stlg-disc-sum::-webkit-details-marker{display:none}
.stlg-disc-dot{width:5px;height:5px;border-radius:1px;transform:rotate(45deg);background:var(--co3);flex-shrink:0}
.stlg-disc-body{padding:9px 11px;background:rgba(255,255,255,.025)}
/* legacy stlg-details */
.stlg-details summary{cursor:pointer;color:var(--co2);font-weight:700;font-size:11.5px;padding:7px 0;list-style:none}.stlg-details summary::-webkit-details-marker{display:none}.stlg-details{margin-top:8px;border-top:1px solid var(--ln);padding-top:2px}
/* ── LIVE TOGGLE ─────────────────────────────── */
.stlg-live-tog{display:flex;align-items:center;gap:6px;padding:5px 10px;border-radius:8px;background:var(--gs);border:1px solid var(--ln2);cursor:pointer;transition:all .14s;user-select:none}
.stlg-live-tog.on{border-color:rgba(62,168,112,.38);background:var(--grd)}
.stlg-live-tog.off{border-color:var(--ln);background:transparent}
.stlg-live-dot{width:7px;height:7px;border-radius:50%;background:var(--gr);transition:background .2s;flex-shrink:0}
.stlg-live-tog.off .stlg-live-dot{background:var(--mu)}
.stlg-live-lbl{font-size:11px;font-weight:700;color:var(--gr)}
.stlg-live-tog.off .stlg-live-lbl{color:var(--mu)}
/* ── 2D PREVIEW ──────────────────────────────── */
.stlg-preview2d{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.stlg-card{background:rgba(44,58,88,.55);border:1px solid var(--ln);border-radius:13px;padding:8px;min-width:0;position:relative;overflow:hidden;backdrop-filter:var(--bls)}
.stlg-card::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.07) 50%,transparent)}
.stlg-card h3{display:flex;justify-content:space-between;gap:5px;margin:0 0 7px;color:var(--mu);font-size:10px;text-transform:uppercase;letter-spacing:.07em}
.stlg-card canvas{display:block;width:100%;aspect-ratio:1/1;border-radius:9px;background:linear-gradient(45deg,rgba(255,255,255,.04) 25%,transparent 25%),linear-gradient(-45deg,rgba(255,255,255,.04) 25%,transparent 25%),linear-gradient(45deg,transparent 75%,rgba(255,255,255,.04) 75%),linear-gradient(-45deg,transparent 75%,rgba(255,255,255,.04) 75%);background-size:20px 20px;background-position:0 0,0 10px,10px -10px,-10px 0;background-color:#0c1322}
/* ── VIEW TABS ───────────────────────────────── */
.stlg-tabs{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px}
.stlg-tab{padding:4px 9px;background:transparent;border:1px solid var(--ln);border-radius:6px;color:var(--mu);font-size:10.5px;font-weight:700;cursor:pointer;transition:all .13s;white-space:nowrap}
.stlg-tab:hover:not(.active){border-color:var(--ln2);color:var(--so)}
.stlg-tab.active{background:var(--cd);border-color:rgba(106,144,180,.32);color:var(--co2)}
/* ── 3D TOOLBAR ──────────────────────────────── */
.stlg-viewbar{display:flex;gap:5px;padding:8px 12px;align-items:center;flex-wrap:wrap;background:rgba(28,38,58,.92);border-bottom:1px solid var(--ln);backdrop-filter:var(--bls)}
.stlg-viewbar button{padding:5px 9px;font-size:11px;border-radius:7px}
.stlg-vsep{width:1px;height:16px;background:var(--ln2);flex-shrink:0}
/* ── CANVAS / VIEWER ─────────────────────────── */
.stlg-canvaswrap{position:relative;min-height:0;height:100%;overflow:hidden;background:#0c1322}
.stlg-canvaswrap canvas{width:100%;height:100%;display:block;background:radial-gradient(circle at 50% 40%,#243454,#10182a 55%,#0a1018)}
.stlg-empty3d{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;background:radial-gradient(ellipse 80% 60% at 50% 40%,rgba(60,90,160,.22),transparent)}
.stlg-empty3d .box{max-width:240px;text-align:center;background:rgba(40,54,82,.72);border:1px solid var(--ln2);border-radius:18px;padding:20px;color:var(--mu);font-size:12px;backdrop-filter:var(--bls)}
.stlg-overlay{position:absolute;left:10px;right:10px;bottom:10px;display:flex;justify-content:space-between;align-items:flex-end;gap:8px;pointer-events:none}
.stlg-stat{background:rgba(32,44,68,.82);border:1px solid var(--ln2);border-radius:11px;padding:7px 10px;font-size:11px;color:var(--so);backdrop-filter:var(--bls)}
.stlg-stat b{color:var(--g2);font-weight:700}
.stlg-viewfooter{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 12px;background:rgba(28,38,58,.92);border-top:1px solid var(--ln);font-size:10.5px;color:var(--mu);flex-wrap:wrap;backdrop-filter:var(--bls)}
.stlg-status-line,.stlg-viewfooter>span:first-child{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* ── MISC ────────────────────────────────────── */
.stlg-block{padding:12px 14px;border-bottom:1px solid var(--ln)}
.stlg-block h2{margin:0 0 10px;color:var(--co2);font-size:10.5px;text-transform:uppercase;letter-spacing:.09em;font-weight:800}
.stlg-block h3{margin:0 0 8px;color:var(--co2);font-size:12px}
.stlg-help{color:var(--mu);font-size:11.5px;margin:6px 0 0;line-height:1.45}
.stlg-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.stlg-sep{height:1px;background:linear-gradient(90deg,transparent,var(--ln2) 50%,transparent);margin:8px 0}
.stlg-compact .stlg-control{margin:5px 0}
.stlg-label{display:block;color:var(--so);font-weight:600;margin-bottom:5px;font-size:11.5px}
.stlg-quickhelp{background:rgba(255,255,255,.04);border:1px solid var(--ln);border-radius:12px;padding:10px}
.stlg-step{display:flex;gap:8px;align-items:flex-start;color:var(--so);font-size:11.5px;margin:5px 0}
.stlg-step b{display:grid;place-items:center;flex:0 0 auto;width:20px;height:20px;border-radius:4px;background:var(--gd);border:1px solid var(--gl);color:var(--g2);font-size:9px}
/* ── CONFIRM DIALOG ──────────────────────────── */
.stlg-confirm{position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:100001;display:none;align-items:center;justify-content:center;padding:20px;backdrop-filter:var(--bll)}
.stlg-confirm.open{display:flex}
.stlg-confirm-card{background:rgba(40,54,82,.97);border:1px solid rgba(224,112,112,.5);border-radius:16px;padding:20px;max-width:320px;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.stlg-confirm-card h3{margin:0 0 10px;font-size:13px;color:var(--co2)}
.stlg-confirm-card p{margin:0 0 14px;font-size:12px;color:var(--so);line-height:1.5}
.stlg-confirm-btns{display:flex;gap:7px;justify-content:flex-end}
/* ── PER-FACE RES ────────────────────────────── */
.stlg-pfr{display:grid;grid-template-columns:auto 1fr auto;gap:6px;align-items:center;margin-top:4px}
/* ── MODAL ───────────────────────────────────── */
.stlg-modal{position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:99999;display:none;align-items:center;justify-content:center;padding:22px;backdrop-filter:var(--bll)}
.stlg-modal.open{display:flex}
.stlg-modalcard,.stlg-modal-card{max-width:720px;width:100%;max-height:88vh;overflow:auto;background:rgba(42,56,84,.97);border:1px solid var(--ln2);border-radius:20px;box-shadow:0 30px 100px rgba(0,0,0,.55);padding:20px;backdrop-filter:var(--bl)}
.stlg-modalcard h2,.stlg-modal-card h2{margin-top:0;color:var(--co2);font-size:15px}
.stlg-modalcard li,.stlg-modal-card li{color:var(--so);font-size:12.5px;line-height:1.6;margin:6px 0}
.stlg-modalcard p,.stlg-modal-card p{color:var(--so);font-size:12.5px;line-height:1.6}
.stlg-modalcard code,.stlg-modal-card code{background:rgba(0,0,0,.5);border:1px solid var(--ln2);border-radius:5px;padding:1px 5px;font-size:11.5px;color:var(--co)}
/* ── STATUS CLASSES ──────────────────────────── */
.stlg-ok{color:var(--gr)}.stlg-warn{color:var(--wa)}.stlg-bad{color:var(--re)}
.stlg-hidden{display:none!important}
/* ── VISIBILITY ──────────────────────────────── */
.stlg-widget .only-dice,.stlg-widget .only-flat,.stlg-widget .only-two,.stlg-widget .only-many{display:block}
.stlg-widget[data-kind="dice"] .only-flat{display:none}
.stlg-widget[data-kind="flat"] .only-dice{display:none}
.stlg-widget[data-faces="1"] .only-many,.stlg-widget[data-faces="1"] .only-two{display:none}
.stlg-widget[data-faces="2"] .only-many{display:none}
.stlg-widget:not([data-faces="2"]) .only-two{display:none}
/* ── RESPONSIVE ──────────────────────────────── */
@media(max-width:1100px){.stlg-widget [data-role=file]{display:none}.stlg-widget{height:auto;max-height:none}.stlg-grid{grid-template-columns:1fr;height:auto;overflow:visible}.stlg-panel{border-right:none;border-bottom:1px solid var(--ln)}.stlg-canvaswrap{height:420px}.stlg-spacer{display:none}.stlg-kinsei-sig{bottom:48px}}
@media(max-width:560px){.stlg-preview2d{grid-template-columns:1fr}.stlg-export-row{flex-direction:column;align-items:stretch}.stlg-2{grid-template-columns:1fr}}
`;
  const s=document.createElement('style'); s.id=STYLE_ID; s.textContent=css; document.head.appendChild(s);
  const theme=document.createElement('link');theme.rel='stylesheet';theme.href=sdkBase+'workbench.css';document.head.appendChild(theme);
}

function $(a, b){ return (typeof a === 'string' ? (b || document) : a).querySelector(typeof a === 'string' ? a : b); }
function $all(a, b){ return Array.from((typeof a === 'string' ? (b || document) : a).querySelectorAll(typeof a === 'string' ? a : b)); }
function friendlyFaceName(i, total, isDice){
  if(!isDice && total===2) return i===0?'Cara A':'Cara B';
  return 'Cara '+(i+1);
}
function formatVal(id, val){
  if(id==='brightness') return (val>0?'+':'')+val;
  if(id==='contrast') return (val/100).toFixed(2);
  if(id==='gamma') return (val/100).toFixed(2);
  if(id==='levels') return String(val);
  if(id==='threshold') return val+'%';
  if(id==='scale') return (val/100).toFixed(2)+'×';
  if(id==='offsetX' || id==='offsetY') return (val/100).toFixed(2);
  if(id==='rotation') return val+'°';
  if(id==='diameter' || id==='width' || id==='height' || id==='diceSize') return val+' mm';
  if(id==='thickness') return (val/10).toFixed(1)+' mm';
  if(id==='relief') return (val/100).toFixed(2)+' mm';
  if(id==='borderWidth') return (val/10).toFixed(1)+' mm';
  if(id==='borderHeight') return (val/100).toFixed(2)+' mm';
  if(id==='detailRes' || id==='previewRes' || id==='exportRes' || id==='minRes' || id==='maxRes') return val;
  if(id==='maxTriangles') return Number(val).toLocaleString('es-CL');
  if(id==='curve' || id==='bevelWidth' || id==='contourSmooth' || id==='bevel' || id==='detailPreserve' || id==='planarOptimize' || id==='cornerPreserve') return val+'%';
  return String(val);
}
function newFace(i){ return {index:i, sourceType:'text', text:String(i+1), icon:'star', font:'', image:null, imageLabel:'', scale:1, offsetX:0, offsetY:0, rotation:0, flipX:false, flipY:false, faceDetailRes:0, processing:{brightness:0,contrast:100,gamma:100,flatten:0,levels:2,blend:0,threshold:6,noise:0,invert:false,blackVoid:true}}; }
function faceShapeForPiece(state){
  if(state.kind==='dice'){
    if(['d4','d8','d20'].includes(state.pieceType)) return 'triangle';
    if(state.pieceType==='d6') return 'square';
    if(state.pieceType==='d10') return 'diamond';
    if(state.pieceType==='d12') return 'pentagon';
  }
  return state.flatShape;
}
function faceCountForState(state){ return state.kind==='dice' ? DICE_FACE_COUNT[state.pieceType] : state.flatSides; }
function supportedDiceFromImageCount(n){ return SUPPORTED_DICE[n] || null; }
function applyImageProcessingDefaults(face){
  // v0.9.6.7: al cargar una imagen del usuario NO la destruimos ni la binarizamos
  // agresivamente. Partimos cerca del comportamiento original del archivo base,
  // y desde ahí cada slider sí responde en tiempo real cuando el usuario edita.
  if(!face || !face.processing) return face;
  Object.assign(face.processing,{brightness:0,contrast:100,gamma:100,flatten:0,levels:4,blend:0,threshold:4,noise:0,invert:false,blackVoid:true});
  return face;
}
function defaultDiceTypeForCount(n){ return supportedDiceFromImageCount(n) || 'd6'; }


/* ── v2 Helpers ─────────────────────────────────────────────────── */
const CONFIRM_CLEAR_MSG = "\u00bfLimpiar esta cara? Se eliminar\u00e1 todo el contenido (texto, icono o imagen). Esta acci\u00f3n no se puede deshacer.";
function updateRangeTrack(inp){
  const mn=+inp.min||0, mx=+inp.max||100, v=+inp.value||0;
  inp.style.setProperty('--pct',((v-mn)/(mx-mn)*100).toFixed(1)+'%');
}

function bevelSharpEdges(mesh, bevelMM){
  if(!bevelMM||bevelMM<=0||!mesh) return;
  const pos=mesh.positions, idx=mesh.indices;
  if(!pos||!idx||pos.length<12) return;
  const vCount=pos.length/3;
  let minZ=pos[2]; for(let i=5;i<pos.length;i+=3) if(pos[i]<minZ) minZ=pos[i];
  const bedEps=Math.max(0.12,bevelMM*0.22);
  const vnx=new Float32Array(vCount), vny=new Float32Array(vCount), vnz=new Float32Array(vCount), vc=new Uint32Array(vCount);
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2]; if(a===b||b===c||a===c) continue;
    const ax=pos[a*3],ay=pos[a*3+1],az=pos[a*3+2],bx=pos[b*3],by=pos[b*3+1],bz=pos[b*3+2],cx=pos[c*3],cy=pos[c*3+1],cz=pos[c*3+2];
    const ux=bx-ax,uy=by-ay,uz=bz-az,vx=cx-ax,vy=cy-ay,vz=cz-az;
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
    const l=Math.hypot(nx,ny,nz); if(l<1e-10) continue;
    const fnx=nx/l,fny=ny/l,fnz=nz/l;
    for(const v of [a,b,c]){ vnx[v]+=fnx; vny[v]+=fny; vnz[v]+=fnz; vc[v]++; }
  }
  for(let v=0;v<vCount;v++){
    if(!vc[v]) continue;
    if(pos[v*3+2]<=minZ+bedEps) continue;
    const nx=vnx[v]/vc[v],ny=vny[v]/vc[v],nz=vnz[v]/vc[v];
    const mag=Math.hypot(nx,ny,nz);
    const curv=Math.max(0,1-mag); if(curv<0.04) continue;
    const nnx=mag>1e-8?nx/mag:0,nny=mag>1e-8?ny/mag:0,nnz=mag>1e-8?nz/mag:0;
    const d=bevelMM*Math.min(curv*2.2,1.15);
    pos[v*3]-=nnx*d; pos[v*3+1]-=nny*d; pos[v*3+2]-=nnz*d;
  }
  if(typeof mesh.computeNormals==='function') mesh.computeNormals();
}

const FACE_RELIEF_DEFAULTS={curve:0,binaryProfile:'step',bevelWidth:10,reconstruction:true,contourSmooth:0,bevel:0,detailPreserve:90,planarOptimize:62,cornerPreserve:90,engraveTopBand:false};
const FACE_PLACEMENT_KEYS=['scale','offsetX','offsetY','rotation','flipX','flipY','faceDetailRes','font'];
class STLGeneratorApp{
  constructor(root, config={}){
    this.root=root; this.config=config; this.view='processed'; this.loadedImages=[]; this.viewer=null; this.buildScheduled=null; this.replaceTarget=null; this.livePreview=true; this._pendingConfirm=null; this._tooltipEl=null;
    this.state={kind:'flat', pieceType:'coin', flatShape:'circle', flatSides:1, selectedFace:0, params:{diameter:40,width:48,height:32,diceSize:32,thickness:3,relief:1.2,borderEnabled:true,borderWidth:1.2,borderHeight:.45,detailRes:520,previewRes:520,exportRes:520,minRes:128,maxRes:1200,maxTriangles:180000,curve:30,binaryProfile:'step',bevelWidth:10,reconstruction:true,contourSmooth:20,bevel:0,detailPreserve:90,planarOptimize:62,cornerPreserve:90,edgePattern:'smooth',edgeFrequency:80,edgeDepth:0,reliefMode:'raised',engraveTopBand:false, shapeBevel:0}, faces:[newFace(0)]};
    this.state.params.shapeBevelSegments=1;this.faceSelection=new Set([0]);this.workspace='faces';this.facePage=0;
    this.revision=0;this.history=[];this.historyIndex=-1;this.imageIds=new WeakMap();this.nextImageId=1;this.render(); this.bind(); this.syncAll(); this.buildPreviewSoon(80);
  }
  render(){
    injectStyle();
    this.root.classList.add('stlg-widget');
    this.root.innerHTML = `
      <div class="stlg-head">
        <div>
          <div class="stlg-brand-title">Token Maker<b>&nbsp;&middot;&nbsp;STL Generator</b></div>
          <div class="stlg-brand-sub">3D print-ready &middot; sin servidor &middot; en el navegador</div>
        </div>
        <div class="stlg-head-badges">
          <span class="stlg-pill ok" data-role="status">Listo</span>
          <span class="stlg-pill" data-role="mode-pill"></span>
          <span class="stlg-pill" data-role="face-pill"></span>
        </div>
        <div class="stlg-spacer"></div>
        <div class="stlg-head-actions">
          <button class="ghost" data-action="project-save">Guardar proyecto</button>
          <button class="ghost" data-action="project-open">Abrir proyecto</button>
          <input type="file" data-role="project-file" accept=".json,.tokenmaker" hidden>
          <button class="ghost" data-action="undo" title="Deshacer">↶</button>
          <button class="ghost" data-action="redo" title="Rehacer">↷</button>
          <button class="ghost" data-action="help">? Ayuda</button>
          <div class="stlg-export-row">
            <input type="text" class="stlg-export-name" data-role="export-name" placeholder="nombre_stl">
            <button class="primary" data-action="export" disabled>&#x2193; Exportar STL</button>
          </div>
        </div>
      </div>
      <div class="stlg-grid">
        <aside class="stlg-panel">
          <div class="stlg-sec" id="sec-upload"><button class="stlg-sec-head" data-collapse="sec-upload"><span class="stlg-hex-num">1</span><span class="stlg-sec-title">Imagen de entrada</span><span class="stlg-chev">&#x25BE;</span></button><div class="stlg-sec-body">
<label class="stlg-drop" data-role="drop">
  <input data-role="file" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg" multiple>
  <div class="stlg-drop-icon">&#x2B21; &#x2B21; &#x2B21;</div>
  <strong style="font-size:12.5px;color:var(--co2)">Arrastra o selecciona im&aacute;genes</strong>
  <small>PNG &middot; JPG &middot; WEBP &middot; SVG &middot; hasta 20 archivos</small>
  <button class="active-gold" data-action="pick-files" type="button" style="align-self:center;padding:6px 16px">+ Elegir archivos</button>
  <div class="stlg-filethumbs" data-role="thumbs"></div>
</label>
<div class="stlg-suggestion" data-role="dice-suggestion">
  <strong data-role="dice-suggest-title"></strong>
  <p class="stlg-help" data-role="dice-suggest-text"></p>
  <button class="good" data-action="accept-dice" style="margin-top:7px">&#x2713; Usar como dado</button>
</div></div></div>
          <div class="stlg-sec" id="sec-type"><button class="stlg-sec-head" data-collapse="sec-type"><span class="stlg-hex-num">2</span><span class="stlg-sec-title">Tipo de pieza</span><span class="stlg-chev">&#x25BE;</span></button><div class="stlg-sec-body">
<div class="stlg-kindgrid">
  <button data-action="kind-flat" class="active">&#x1FA99; Ficha / Token</button>
  <button data-action="kind-dice">&#x1F3B2; Dado</button>
</div>
<p class="stlg-help" data-role="mode-help">Elige ficha o dado. Las im&aacute;genes se asignan en orden a sus caras; puedes editar cada una por separado.</p>
<div class="stlg-softbox only-flat">
  <h3>Forma de la pieza</h3>
  <select data-role="shape-select">
    <option value="circle">&#x25CF; Circular</option>
    <option value="free">&#x2736; Silueta libre (de la imagen)</option>
    <option value="square">&#x25A0; Cuadrada</option>
    <option value="rectangle">&#x25AC; Rectangular</option>
    <option value="triangle">&#x25B2; Triangular</option>
    <option value="hexagon">&#x2B21; Hexagonal</option>
    <option value="octagon">&#x2B22; Octagonal</option>
  </select>
</div>
<div class="stlg-softbox only-dice">
  <div class="stlg-exp-note">Cada cara tiene contenido independiente. La gu&iacute;a interior muestra el espacio disponible y reserva un margen para las aristas.</div>
  <h3>Tipo de dado</h3>
  <div data-role="dice-locked" class="stlg-help"></div>
  <select data-role="dice-select">
    <option value="d4">D4 &middot; 4 caras</option>
    <option value="d6">D6 &middot; 6 caras</option>
    <option value="d8">D8 &middot; 8 caras</option>
    <option value="d10">D10 &middot; 10 caras</option>
    <option value="d12">D12 &middot; 12 caras</option>
    <option value="d20">D20 &middot; 20 caras</option>
  </select>
</div></div></div>
          <div class="only-many"><div class="stlg-sec" id="sec-face"><button class="stlg-sec-head" data-collapse="sec-face"><span class="stlg-hex-num">3</span><span class="stlg-sec-title">Cara activa</span><span class="stlg-chev">&#x25BE;</span></button><div class="stlg-sec-body">
<div class="stlg-facebar" data-role="faces"></div>
<p class="stlg-facehint" data-role="face-hint"></p></div></div></div>
          <div class="stlg-sec" id="sec-content"><button class="stlg-sec-head" data-collapse="sec-content"><span class="stlg-hex-num">4</span><span class="stlg-sec-title">Contenido de la cara</span><span class="stlg-chev">&#x25BE;</span></button><div class="stlg-sec-body">
<div class="stlg-src-tabs">
  <button data-action="source-text" class="active">&#x270F; Texto</button>
  <button data-action="source-icon">&#x2605; Icono</button>
  <button data-action="source-image">&#x1F5BC; Imagen</button>
  <button data-action="source-empty">Vacía</button>
</div>
<div data-role="text-box">
  <div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Texto / n&uacute;mero</span></div><div class="stlg-ci"><textarea data-role="face-text" class="stlg-textarea" placeholder="Ej: 1, A, &#x2665;..."></textarea></div></div>
  <button data-action="number-all" class="ghost" style="margin-top:5px;width:100%;font-size:11.5px">&#x21BB; Numerar todas las caras autom&aacute;ticamente</button>
</div>
<div data-role="icon-box" class="stlg-hidden">
  <div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Icono predefinido</span></div><div class="stlg-ci"><select data-role="icon-select">
    <option value="star">&#x2605; Estrella</option>
    <option value="heart">&#x2665; Coraz&#xF3;n</option>
    <option value="shield">Escudo</option>
    <option value="flame">Llama</option>
    <option value="circle">&#x25CF; C&#xED;rculo</option>
  </select></div></div>
</div>
<div data-role="image-box" class="stlg-hidden">
  <p class="stlg-help">Esta cara usa la imagen cargada como relieve 3D.</p>
  <div style="display:flex;gap:6px;margin-top:8px">
    <button data-action="replace-one" style="flex:1">&#x21A9; Reemplazar</button>
    <button data-action="clear-face" class="danger" style="flex:1">&#x2715; Limpiar cara</button>
  </div>
</div></div></div>
          <div class="stlg-sec" id="sec-process"><button class="stlg-sec-head" data-collapse="sec-process"><span class="stlg-hex-num">5</span><span class="stlg-sec-title">Procesado de imagen</span><span class="stlg-chev">&#x25BE;</span></button><div class="stlg-sec-body"><div class="stlg-compact">
<div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Brillo</span><button class="stlg-info-btn" data-info="brightness" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-param="brightness" type="range" min="-100" max="100" value="0"><output class="stlg-out" data-out="brightness"></output></div></div>
<div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Contraste</span><button class="stlg-info-btn" data-info="contrast" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-param="contrast" type="range" min="50" max="300" value="100"><output class="stlg-out" data-out="contrast"></output></div></div>
<div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Gamma</span><button class="stlg-info-btn" data-info="gamma" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-param="gamma" type="range" min="30" max="240" value="100"><output class="stlg-out" data-out="gamma"></output></div></div>
<div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Capas de altura</span><button class="stlg-info-btn" data-info="levels" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-param="levels" type="range" min="2" max="24" value="4"><output class="stlg-out" data-out="levels"></output></div></div>
<div class="stlg-sep"></div>
<label class="stlg-tog"><input data-param="blackVoid" type="checkbox" checked><span>Borrar fondo negro</span><button class="stlg-info-btn" data-info="blackVoid" tabindex="-1" type="button">i</button></label>
<label class="stlg-tog"><input data-param="invert" type="checkbox"><span>Invertir alto/bajo</span><button class="stlg-info-btn" data-info="invert" tabindex="-1" type="button">i</button></label>
<div class="stlg-sep"></div>
<div class="stlg-lr"><span class="stlg-lbl">Resoluci&oacute;n por cara</span><button class="stlg-info-btn" data-info="faceDetailRes" tabindex="-1" type="button">i</button></div>
<label class="stlg-tog"><input data-role="face-res-toggle" type="checkbox"><span>Sobrescribir resoluci&oacute;n global</span></label>
<div class="stlg-pfr stlg-hidden" data-role="face-res-ctrl">
  <span style="font-size:10px;color:var(--mu)">px</span>
  <input data-role="face-res-slider" type="range" min="512" max="2800" value="1024" step='64'>
  <output class="stlg-out" data-role="face-res-out">1024px</output>
</div>
</div>
<details class="stlg-disc"><summary class="stlg-disc-sum"><span class="stlg-disc-dot"></span>Ajustes avanzados</summary><div class="stlg-disc-body"><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Aplanar tonos medios</span><button class="stlg-info-btn" data-info="flatten" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-param="flatten" type="range" min="0" max="100" value="0"><output class="stlg-out" data-out="flatten"></output></div></div><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Transici&oacute;n suave</span><button class="stlg-info-btn" data-info="blend" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-param="blend" type="range" min="0" max="100" value="0"><output class="stlg-out" data-out="blend"></output></div></div><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Reducir ruido</span><button class="stlg-info-btn" data-info="noise" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-param="noise" type="range" min="0" max="100" value="0"><output class="stlg-out" data-out="noise"></output></div></div><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Umbral de negro</span><button class="stlg-info-btn" data-info="threshold" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-param="threshold" type="range" min="0" max="60" value="6"><output class="stlg-out" data-out="threshold"></output></div></div><label class="stlg-tog"><input data-model="engraveTopBand" type="checkbox"><span>Solo grabar luces m&aacute;ximas</span><button class="stlg-info-btn" data-info="engraveTopBand" tabindex="-1" type="button">i</button></label></div></details>
<div class="stlg-hidden" data-role="binary-profile-box">
  <div class="stlg-disc" id="disc-binary">
    <details class="stlg-details"><summary>Perfil de relieve binario</summary>
      <select data-model="binaryProfile" style="margin:6px 0">
        <option value="step">Paso recto &mdash; pared vertical</option>
        <option value="bevel">Biselado &mdash; pendiente lineal</option>
        <option value="smooth">Curva suave &mdash; smoothstep</option>
      </select>
      <div class="stlg-control" data-role="bevel-width-ctrl">
        <label>Ancho de transici&oacute;n</label><output data-out="bevelWidth"></output>
        <input data-model="bevelWidth" type="range" min="1" max="50" value="10">
      </div>
    </details>
  </div>
</div></div></div>
          <div class="stlg-sec" id="sec-shape3d"><button class="stlg-sec-head" data-collapse="sec-shape3d"><span class="stlg-hex-num">6</span><span class="stlg-sec-title">Dimensiones y relieve 3D</span><span class="stlg-chev">&#x25BE;</span></button><div class="stlg-sec-body"><div class="stlg-compact">
<div class="only-flat">
<div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Tama&ntilde;o exterior (mm)</span><button class="stlg-info-btn" data-info="diameter" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-model="diameter" type="range" min="10" max="160" value="40"><output class="stlg-out" data-out="diameter"></output></div></div>
<div class="stlg-hidden" data-role="rect-width"><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Ancho</span></div><div class="stlg-ci"><input data-model="width" type="range" min="10" max="180" value="48"><output class="stlg-out" data-out="width"></output></div></div></div>
<div class="stlg-hidden" data-role="rect-height"><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Alto</span></div><div class="stlg-ci"><input data-model="height" type="range" min="10" max="160" value="32"><output class="stlg-out" data-out="height"></output></div></div></div>
</div>
<div class="only-dice"><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Tama&ntilde;o del dado</span><button class="stlg-info-btn" data-info="diameter" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-model="diceSize" type="range" min="18" max="60" value="32"><output class="stlg-out" data-out="diceSize"></output></div></div></div>
<div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Grosor base</span><button class="stlg-info-btn" data-info="thickness" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-model="thickness" type="range" min="2" max="240" value="30"><output class="stlg-out" data-out="thickness"></output></div></div>
<div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Altura del relieve</span><button class="stlg-info-btn" data-info="relief" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-model="relief" type="range" min="0" max="900" value="120"><output class="stlg-out" data-out="relief"></output></div></div>
<div class="stlg-lr" style="margin-top:6px"><div class="stlg-lr"><span class="stlg-lbl">Modo del relieve</span><button class="stlg-info-btn" data-info="reliefMode" tabindex="-1" type="button">i</button></div></div>
<select data-model="reliefMode" style="margin:4px 0 7px">
  <option value="raised">&#x2191; Elevado &mdash; sobresale</option>
  <option value="engraved">&#x2193; Enterrado &mdash; cavidad</option>
</select>
<div data-role="curve-control"><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Curvatura</span><button class="stlg-info-btn" data-info="curve" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-model="curve" type="range" min="0" max="100" value="30"><output class="stlg-out" data-out="curve"></output></div></div></div>
</div>
<details class="stlg-disc" open><summary class="stlg-disc-sum"><span class="stlg-disc-dot"></span>Chaflán de la base</summary><div class="stlg-disc-body"><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Anchura del chaflán (mm)</span><button class="stlg-info-btn" data-info="shapeBevel" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-model="shapeBevel" type="range" min="0" max="40" value="0"><output class="stlg-out" data-out="shapeBevel"></output></div></div><p class="stlg-help" style="margin-top:4px">Recorta las aristas con caras nuevas y conserva planas las caras principales. 0 = sin chaflán.</p></div></details>
<details class="stlg-disc" open><summary class="stlg-disc-sum"><span class="stlg-disc-dot"></span>Borde exterior decorativo</summary><div class="stlg-disc-body"><label class="stlg-tog"><input data-model="borderEnabled" type="checkbox" checked><span>Activar borde</span><button class="stlg-info-btn" data-info="borderEnabled" tabindex="-1" type="button">i</button></label><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Ancho del borde</span><button class="stlg-info-btn" data-info="borderWidth" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-model="borderWidth" type="range" min="2" max="60" value="12"><output class="stlg-out" data-out="borderWidth"></output></div></div><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Altura del borde</span><button class="stlg-info-btn" data-info="borderHeight" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-model="borderHeight" type="range" min="0" max="180" value="45"><output class="stlg-out" data-out="borderHeight"></output></div></div></div></details>
<details class="stlg-disc"><summary class="stlg-disc-sum"><span class="stlg-disc-dot"></span>Reconstrucci&oacute;n anti-dientes</summary><div class="stlg-disc-body"><label class="stlg-tog"><input data-model="reconstruction" type="checkbox" checked><span>Activar reconstrucci&oacute;n</span><button class="stlg-info-btn" data-info="reconstruction" tabindex="-1" type="button">i</button></label><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Suavidad contorno</span><button class="stlg-info-btn" data-info="contourSmooth" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-model="contourSmooth" type="range" min="0" max="100" value="28"><output class="stlg-out" data-out="contourSmooth"></output></div></div><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Bisel / redondeo</span><button class="stlg-info-btn" data-info="bevel" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-model="bevel" type="range" min="0" max="100" value="0"><output class="stlg-out" data-out="bevel"></output></div></div><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Proteger detalles</span><button class="stlg-info-btn" data-info="detailPreserve" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-model="detailPreserve" type="range" min="0" max="100" value="88"><output class="stlg-out" data-out="detailPreserve"></output></div></div><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Reducir planos</span><button class="stlg-info-btn" data-info="planarOptimize" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-model="planarOptimize" type="range" min="0" max="100" value="58"><output class="stlg-out" data-out="planarOptimize"></output></div></div><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Conservar esquinas</span><button class="stlg-info-btn" data-info="cornerPreserve" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-model="cornerPreserve" type="range" min="0" max="100" value="88"><output class="stlg-out" data-out="cornerPreserve"></output></div></div></div></details>
<details class="stlg-disc"><summary class="stlg-disc-sum"><span class="stlg-disc-dot"></span>Calidad y resoluci&oacute;n (global)</summary><div class="stlg-disc-body"><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Resoluci&oacute;n base (muestras/lado)</span><button class="stlg-info-btn" data-info="detailRes" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-model="detailRes" type="range" min="80" max="1200" value="560"><output class="stlg-out" data-out="detailRes"></output></div></div><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Resoluci&oacute;n m&iacute;nima</span><button class="stlg-info-btn" data-info="minRes" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-model="minRes" type="range" min="48" max="360" value="160"><output class="stlg-out" data-out="minRes"></output></div></div><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Resoluci&oacute;n m&aacute;xima</span><button class="stlg-info-btn" data-info="maxRes" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-model="maxRes" type="range" min="220" max="1400" value="960"><output class="stlg-out" data-out="maxRes"></output></div></div><div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">L&iacute;mite tri&aacute;ngulos</span><button class="stlg-info-btn" data-info="maxTriangles" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-model="maxTriangles" type="range" min="10000" max="260000" value="180000" step='5000'><output class="stlg-out" data-out="maxTriangles"></output></div></div></div></details></div></div>
        </aside>
        <section class="stlg-panel">
          <div class="stlg-block">
            <h2>Preview 2D: as&iacute; entiende la imagen</h2>
            <div class="stlg-tabs">
              <span class="stlg-tab active" data-view="processed">Procesada</span>
              <span class="stlg-tab" data-view="mask">Fondo borrado</span>
              <span class="stlg-tab" data-view="height">Alturas</span>
              <span class="stlg-tab" data-view="contour">Bordes</span>
              <span class="stlg-tab" data-view="reconstructed">Reconstruida</span>
            </div>
            <div class="stlg-preview2d">
              <div class="stlg-card"><h3>Original <span data-role="original-label">texto</span></h3><canvas data-role="original" width="384" height="384"></canvas></div>
              <div class="stlg-card"><h3>Resultado <span data-role="mask-label">activo</span></h3><canvas data-role="processed" width="384" height="384"></canvas></div>
            </div>
          </div>
          <div class="stlg-block stlg-compact">
            <h2>Acomodar en la cara</h2>
            <div class="stlg-2 stlg-compact">
<div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Escala</span><button class="stlg-info-btn" data-info="scale" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-face="scale" type="range" min="30" max="220" value="100"><output class="stlg-out" data-out="scale"></output></div></div>
<div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Rotaci&oacute;n</span><button class="stlg-info-btn" data-info="rotation" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-face="rotation" type="range" min="-180" max="180" value="0"><output class="stlg-out" data-out="rotation"></output></div></div>
<div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Mover X</span><button class="stlg-info-btn" data-info="offsetX" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-face="offsetX" type="range" min="-100" max="100" value="0"><output class="stlg-out" data-out="offsetX"></output></div></div>
<div class="stlg-ctrl"><div class="stlg-lr"><span class="stlg-lbl">Mover Y</span><button class="stlg-info-btn" data-info="offsetY" tabindex="-1" type="button">i</button></div><div class="stlg-ci"><input data-face="offsetY" type="range" min="-100" max="100" value="0"><output class="stlg-out" data-out="offsetY"></output></div></div>
</div>
<div class="stlg-2" style="margin-top:6px">
<label class="stlg-toggle"><input data-facecheck="flipX" type="checkbox"> Espejar horizontal</label>
<label class="stlg-toggle"><input data-facecheck="flipY" type="checkbox"> Espejar vertical</label>
</div>
          </div>
          <div class="stlg-block">
            <h2>Gu&iacute;a r&aacute;pida</h2>
            <div class="stlg-quickhelp">
              <div class="stlg-step"><b>1</b><span>Sube imagen(es) &rarr; el modelo 3D aparece solo.</span></div>
              <div class="stlg-step"><b>2</b><span>2 im&aacute;genes = moneda doble cara autom&aacute;tica.</span></div>
              <div class="stlg-step"><b>3</b><span>Desactiva <em>Live 3D</em> para ajustar sliders con precisi&oacute;n.</span></div>
              <div class="stlg-step"><b>4</b><span>Cada cara puede tener su propia resoluci&oacute;n (secci&oacute;n 5).</span></div>
            </div>
          </div>
        </section>
        <section class="stlg-view">
          <div class="stlg-viewbar">
            <button data-action="view-iso" class="active">&#x2B21; ISO</button>
            <button data-action="view-front">Frente</button>
            <button data-action="view-face">Cara activa</button>
            <button data-action="view-back" class="only-two">Reverso</button>
            <button data-action="view-side">Lado</button>
            <button data-action="view-center">&#x2295;</button>
            <div class="stlg-vsep"></div>
            <button data-action="wire">&#x2B21; Malla</button>
            <button data-action="auto" class="active">&#x21BB; Girar</button>
            <button data-action="mode-material" class="active">&#x25C9;</button>
            <button data-action="mode-height">&#x25C8;</button>
            <div class="stlg-vsep"></div>
            <div class="stlg-live-tog on" data-role="preview-toggle" title="Preview 3D en tiempo real">
              <span class="stlg-live-dot"></span>
              <span class="stlg-live-lbl">Live 3D</span>
            </div>
            <button class="ghost stlg-hidden" data-role="rebuild-btn">&#x21BA; Actualizar</button>
          </div>
          <div class="stlg-canvaswrap">
            <canvas data-role="gl"></canvas>
            <div class="stlg-empty3d" data-role="empty3d">
              <div class="box">Preview 3D. Arrastra para rotar &middot; rueda para zoom.</div>
            </div>
            <div class="stlg-overlay">
              <div class="stlg-stat"><b data-role="poly">0</b> tri&aacute;ngulos<br><b data-role="verts">0</b> v&eacute;rtices</div>
              <div class="stlg-stat">Arrastrar: rotar<br>Rueda: zoom</div>
            </div>
          </div>
          <div class="stlg-viewfooter">
            <span data-role="status-line">Preparando preview&hellip;</span>
            <span data-role="warning-line">sin advertencias</span>
          </div>
        </section>
      </div>
      <div class="stlg-modal" data-role="modal">
        <div class="stlg-modalcard">
          <h2>Token Maker &middot; STL Generator</h2>
          <ol>
            <li>Elige ficha o dado y carga sus im&aacute;genes. En modo ficha, dos im&aacute;genes crean frente y reverso.</li>
            <li>Im&aacute;genes de alto contraste (blanco sobre negro) dan el mejor relieve.</li>
            <li><b>Capas de altura</b> (secc. 5): 2 = logo limpio, 8-16 = fotorrelieve.</li>
            <li><b>Resoluci&oacute;n por cara</b>: m&aacute;s detalle en caras complejas sin subir el peso.</li>
            <li><b>Suavizar aristas</b> (secc. 6): bordes menos agresivos en dados.</li>
            <li>Desactiva <b>Live 3D</b> para ajustar sliders con precisi&oacute;n.</li>
            <li>Ponle nombre al archivo y pulsa <b>Exportar STL</b>.</li>
          </ol>
          <p><b>Integraci&oacute;n:</b><br><code>&lt;script src="sdk/stl-generator-widget.js"&gt;&lt;/script&gt;</code><br><code>STLGenerator.mount('#contenedor');</code></p>
          <p style="font-size:11px;color:var(--mu);margin-top:12px"><strong style="color:var(--g2)">金星</strong> &amp; QN.Portfolio</p>
          <button class="primary" data-action="close-help" style="margin-top:8px">&#x2715; Cerrar</button>
        </div>
      </div>
      <div class="stlg-confirm" data-role="confirm">
        <div class="stlg-confirm-card">
          <h3>&#x26A0; Confirmar acci&oacute;n</h3>
          <p data-role="confirm-msg"></p>
          <div class="stlg-confirm-btns">
            <button class="ghost" data-action="confirm-cancel">Cancelar</button>
            <button class="danger" data-action="confirm-ok">Continuar</button>
          </div>
        </div>
      </div>
      <div class="stlg-tooltip" data-role="tooltip"></div>`;
    this.root.dataset.kind='flat'; this.root.dataset.faces='1';
    this.organizeWorkbench();
  }
  organizeWorkbench(){
    const r=this.root,grid=$('.stlg-grid',r),aside=$('aside.stlg-panel',r),editor=$('section.stlg-panel',r);
    const bench=document.createElement('section');bench.className='stlg-workbench';
    bench.innerHTML=`<aside class="stlg-control-dock"><nav class="stlg-worktabs" aria-label="Controles"><button data-workspace="faces">Editar cara</button><button data-workspace="piece">Pieza y bordes</button></nav><div class="stlg-piece-work" data-workpanel="piece"></div><div class="stlg-face-controls" data-workpanel="faces" data-role="face-controls"><div class="stlg-image-actions"><button data-action="replace-current">＋ Imagen de esta cara</button><small data-role="active-image-name">Texto / número</small></div></div></aside><section class="stlg-face-work" aria-label="Vista 2D y selección de caras"><div class="stlg-gallery-head"><div><h2>Cara activa</h2><p data-role="selection-hint"></p></div><div class="stlg-gallery-pages"><button data-action="faces-prev" aria-label="Seis caras anteriores">←</button><span data-role="page-label"></span><button data-action="faces-next" aria-label="Seis caras siguientes">→</button></div></div><div class="stlg-face-gallery" data-role="face-gallery"></div><details class="stlg-group-tools"><summary>Edición en grupo · <span data-role="group-count">1 cara</span></summary><div class="stlg-batchbar"><button data-action="select-page">Seleccionar estas caras</button><button data-action="select-one">Solo la activa</button><button data-action="copy-face" title="Copia posición, procesamiento y resolución; conserva el contenido de cada cara">Copiar ajustes al resto</button></div><p class="stlg-batch-note"></p></details><div class="stlg-face-editor"><div data-role="face-visual"></div></div><p class="stlg-drop-hint">Arrastra una imagen para esta cara, o varias para cargar el conjunto.</p></section>`;
    grid.insertBefore(bench,aside);
    const piece=$('[data-workpanel="piece"]',r),controls=$('[data-role="face-controls"]',r),visual=$('[data-role="face-visual"]',r);
    piece.append($('#sec-type',r),$('#sec-shape3d',r));
    const preview=editor.children[0],placement=editor.children[1];
    $('[data-role="face-text"]',r).setAttribute('aria-label','Texto o número de la cara activa');
    visual.append(preview);
    controls.append($('#sec-content',r),placement,$('#sec-process',r));
    placement.classList.add('stlg-placement');placement.querySelector('h2').textContent='Posición y escala';
    const upload=$('#sec-upload',r);upload.hidden=true;bench.append(upload);
    $('.stlg-image-actions',r).append($('[data-role="dice-suggestion"]',r));
    const importButton=$('[data-action="pick-files"]',r);importButton.textContent='＋ Importar imágenes';importButton.title='Carga varias caras en orden. Para una sola cara, usa Imagen de esta cara.';$('.stlg-head-actions',r).prepend(importButton);
    const processBody=$('#sec-process .stlg-sec-body',r);processBody.insertAdjacentHTML('afterbegin','<button class="stlg-reset" data-action="reset-processing" title="Reinicia filtros y acabado; conserva imagen, posición y resolución">↺ Reiniciar procesamiento</button>');
    const compare=document.createElement('label');compare.className='stlg-compare-toggle';compare.innerHTML='<input type="checkbox" data-role="compare-original"> Comparar con original';preview.querySelector('h2').textContent='Resultado de la cara';preview.insertBefore(compare,preview.querySelector('.stlg-preview2d'));
    compare.querySelector('input').onchange=e=>preview.classList.toggle('show-original',e.target.checked);
    $('#sec-face',r).parentElement.classList.add('stlg-hidden');
    // Keep legacy face navigation mounted for integrations, but out of the layout.
    bench.append($('#sec-face',r).parentElement);aside.remove();editor.remove();
    const geometry=$('[data-model="reconstruction"]',r).closest('details');controls.append(geometry);
    const curve=$('[data-role="curve-control"]',r);geometry.querySelector('.stlg-disc-body').prepend(curve);
    const rounded=$('[data-model="shapeBevel"]',r).closest('details');
    rounded.querySelector('summary').lastChild.textContent=' Bordes de la pieza';
    rounded.querySelector('.stlg-disc-body').insertAdjacentHTML('beforeend',`<div class="stlg-ctrl"><div class="stlg-lr"><label for="${this.root.id||'stlg'}-segments">Segmentos de curva</label><output data-out="shapeBevelSegments">1</output></div><input id="${this.root.id||'stlg'}-segments" data-model="shapeBevelSegments" type="range" min="1" max="12" step="1" value="1"></div><p class="stlg-help">1 = chaflán plano. De 2 a 12 = borde curvado con más segmentos reales en el STL.</p>`);
    $('[data-model="shapeBevel"]',r).step='0.1';
    $('[data-model="thickness"]',r).closest('.stlg-ctrl').classList.add('only-flat');
    $('[data-model="borderEnabled"]',r).closest('details').classList.add('only-flat');
    $all(r,'[data-workspace]').forEach(b=>b.addEventListener('click',()=>{this.workspace=b.dataset.workspace;this.syncWorkspace();}));
    $('[data-action="faces-prev"]',r).onclick=()=>this.changeFacePage(-1);
    $('[data-action="faces-next"]',r).onclick=()=>this.changeFacePage(1);
    $('[data-action="select-page"]',r).onclick=()=>{this.faceSelection=new Set(this.visibleFaceIndices());if(!this.faceSelection.has(this.state.selectedFace))this.state.selectedFace=this.visibleFaceIndices()[0];this.syncAll();};
    $('[data-action="select-one"]',r).onclick=()=>{this.faceSelection=new Set([this.state.selectedFace]);this.facePage=Math.floor(this.state.selectedFace/6);this.syncAll();};
    $('[data-action="copy-face"]',r).onclick=()=>this.copyFaceSettings();
    $('[data-action="reset-processing"]',r).onclick=()=>this.resetFaceProcessing();
    $('[data-action="replace-current"]',r).onclick=()=>{this.replaceTarget=this.state.selectedFace;$('[data-role="file"]',r).click();};
    this.workbenchEvents=new AbortController();
    r.addEventListener('dragover',e=>{if(Array.from(e.dataTransfer?.types||[]).includes('Files')){e.preventDefault();r.classList.add('stlg-file-over');}},{signal:this.workbenchEvents.signal});
    r.addEventListener('dragleave',e=>{if(!r.contains(e.relatedTarget))r.classList.remove('stlg-file-over');},{signal:this.workbenchEvents.signal});
    r.addEventListener('drop',e=>{const files=Array.from(e.dataTransfer?.files||[]).filter(f=>/^image\//.test(f.type)||/\.(png|jpe?g|webp|svg)$/i.test(f.name));if(!files.length)return;e.preventDefault();r.classList.remove('stlg-file-over');this.replaceTarget=files.length===1?this.state.selectedFace:null;this.loadFiles(files);},{signal:this.workbenchEvents.signal});
  }
  syncWorkspace(){
    $all(this.root,'[data-workpanel]').forEach(el=>el.hidden=el.dataset.workpanel!==this.workspace);
    $all(this.root,'[data-workspace]').forEach(el=>{el.classList.toggle('active',el.dataset.workspace===this.workspace);el.setAttribute('aria-pressed',String(el.dataset.workspace===this.workspace));});
  }
  editingFaces(){
    this.faceSelection=new Set([...this.faceSelection].filter(i=>i>=0&&i<this.state.faces.length));
    if(!this.faceSelection.has(this.state.selectedFace))this.faceSelection=new Set([this.state.selectedFace]);
    return [...this.faceSelection].map(i=>this.state.faces[i]);
  }
  visibleFaceIndices(){return Array.from({length:Math.min(6,this.state.faces.length-this.facePage*6)},(_,i)=>this.facePage*6+i);}
  changeFacePage(delta){this.facePage=Math.max(0,Math.min(Math.ceil(this.state.faces.length/6)-1,this.facePage+delta));this.renderFaceGallery();}
  renderFaceGallery(){
    const r=this.root,box=$('[data-role="face-gallery"]',r);if(!box)return;
    const selected=this.editingFaces();this.facePage=Math.max(0,Math.min(Math.ceil(this.state.faces.length/6)-1,this.facePage));
    const ids=this.visibleFaceIndices();box.replaceChildren();
    $('[data-role="page-label"]',r).textContent=`${ids[0]+1}–${ids.at(-1)+1} / ${this.state.faces.length}`;
    $('[data-action="faces-prev"]',r).disabled=this.facePage===0;$('[data-action="faces-next"]',r).disabled=ids.at(-1)===this.state.faces.length-1;
    $('[data-role="selection-hint"]',r).textContent=`${selected.length===1?'Cara '+(this.state.selectedFace+1):selected.length+' seleccionadas · activa '+(this.state.selectedFace+1)}`;
    $('[data-role="group-count"]',r).textContent=selected.length+' cara'+(selected.length>1?'s':'');
    $('[data-role="active-image-name"]',r).textContent=this.face().sourceType==='image'?(this.face().imageLabel||'Imagen cargada'):'Texto, icono o imagen · cara '+(this.state.selectedFace+1);
    $('.stlg-batch-note',r).textContent=selected.length>1?'Se muestran los valores de la cara activa. Cada ajuste que cambies se aplica a las caras marcadas; el contenido se edita solo en la activa.':'Marca hasta 6 caras para ajustar juntas. Copiar conserva el contenido; reiniciar conserva la posición.';
    $('#sec-content .stlg-sec-title',r).textContent=`Contenido · cara ${this.state.selectedFace+1}`;
    $('#sec-process .stlg-sec-title',r).textContent=`Procesamiento · ${selected.length===1?'cara '+(this.state.selectedFace+1):selected.length+' caras'}`;
    $('[data-action="copy-face"]',r).disabled=this.state.faces.length<2;
    for(const i of ids){const f=this.state.faces[i],card=document.createElement('article');card.className='stlg-face-tile';card.classList.toggle('selected',this.faceSelection.has(i));card.classList.toggle('current',i===this.state.selectedFace);
     const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=this.faceSelection.has(i);check.setAttribute('aria-label',`Editar cara ${i+1} en grupo`);label.append(check,document.createTextNode(` Cara ${i+1}`));
     check.onchange=()=>{if(check.checked){if(this.faceSelection.size>=6){check.checked=false;this.setStatus('Selecciona hasta 6 caras','warn');return;}this.faceSelection.add(i);}else{this.faceSelection.delete(i);if(!this.faceSelection.size)this.faceSelection.add(i);if(!this.faceSelection.has(this.state.selectedFace))this.state.selectedFace=[...this.faceSelection][0];}this.syncAll();};
     const button=document.createElement('button');button.className='stlg-face-open';button.setAttribute('aria-label',`Abrir cara ${i+1}`);button.setAttribute('aria-pressed',String(i===this.state.selectedFace));button.textContent=String(i+1);button.title=f.sourceType==='image'?(f.imageLabel||'Imagen'):f.text||f.icon||'Sin diseño';button.onclick=()=>{this.state.selectedFace=i;if(!this.faceSelection.has(i))this.faceSelection=new Set([i]);this.workspace='faces';this.syncAll();};
     label.replaceChildren(check);card.append(button,label);box.append(card);
    }
    this.syncWorkspace();
  }
  copyFaceSettings(){
    const source=this.face(),processing={...source.processing},effective=this.faceOptions(source),options=Object.fromEntries(Object.keys(FACE_RELIEF_DEFAULTS).map(k=>[k,effective[k]]));
    for(const f of this.state.faces){if(f===source)continue;for(const key of FACE_PLACEMENT_KEYS)f[key]=source[key];f.processing={...processing};f.reliefOptions={...options};}
    this.syncAll();this.buildPreviewSoon();this.setStatus('Ajustes copiados a las demás caras','ok');
  }
  resetFaceProcessing(){
    for(const f of this.editingFaces()){f.processing={...newFace(0).processing};if(f.sourceType==='image')applyImageProcessingDefaults(f);f.reliefOptions={...FACE_RELIEF_DEFAULTS};}
    this.syncAll();this.buildPreviewSoon();this.setStatus('Procesamiento reiniciado','ok');
  }
  faceOptions(face=this.face()){return {...this.state.params,...face.reliefOptions};}
  bind(){
    const r=this.root;
    try{ this.viewer = new Viewer3D($(r,'[data-role="gl"]')); }catch(e){ this.setStatus('WebGL no disponible','bad'); }
    $(r,'[data-action="pick-files"]').addEventListener('click', e=>{ e.preventDefault();this.replaceTarget=null; $(r,'[data-role="file"]').click(); });
    $(r,'[data-role="file"]').addEventListener('change', e=>this.loadFiles(Array.from(e.target.files||[])));
    $(r,'[data-action="replace-one"]').addEventListener('click',()=>{ this.replaceTarget=this.state.selectedFace; $(r,'[data-role="file"]').click(); });
    const drop=$(r,'[data-role="drop"]');
    ['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('drag');}));
    ['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('drag');}));
    drop.addEventListener('drop',e=>this.loadFiles(Array.from(e.dataTransfer.files||[]).filter(f=>/^image\//.test(f.type)||/\.(png|jpe?g|webp|svg)$/i.test(f.name||''))));
    $(r,'[data-action="kind-flat"]').addEventListener('click',()=>this.setKind('flat'));
    $(r,'[data-action="kind-dice"]').addEventListener('click',()=>this.setKind('dice'));
    $(r,'[data-action="accept-dice"]').addEventListener('click',()=>{this.setKind('dice');this.applyImagesToFlow(this.loadedImages);this.syncAll();this.buildPreviewSoon();});
    $(r,'[data-role="dice-select"]').addEventListener('change',e=>{ this.state.pieceType=e.target.value; this.ensureFaceCount(); this.syncAll(); this.buildPreviewSoon(); });
    $(r,'[data-role="shape-select"]').addEventListener('change',e=>{ this.state.flatShape=e.target.value; this.syncAll(); this.buildPreviewSoon(); });
    $all(r,'[data-action^="source-"]').forEach(b=>b.addEventListener('click',()=>this.setSource(b.dataset.action.replace('source-',''))));
    $(r,'[data-role="face-text"]').addEventListener('input',e=>{ const f=this.face(); f.text=e.target.value; f.sourceType='text'; this.syncSourceButtons(); this.draw2D(); this.buildPreviewSoon(); });
    $(r,'[data-role="icon-select"]').addEventListener('change',e=>{ const f=this.face(); f.icon=e.target.value; f.sourceType='icon'; this.syncSourceButtons(); this.draw2D(); this.buildPreviewSoon(); });
    $(r,'[data-action="number-all"]').addEventListener('click',()=>{ this.state.faces.forEach((f,i)=>{f.sourceType='text';f.text=String(i+1);}); this.syncAll(); this.buildPreviewSoon(); });
    $(r,'[data-action="clear-face"]').addEventListener('click',()=>{ const idx=this.state.selectedFace; this.state.faces[idx]=Object.assign(newFace(idx),{sourceType:'empty',text:''}); this.syncAll(); this.buildPreviewSoon(); });
    $all(r,'[data-param]').forEach(inp=>inp.addEventListener('input',()=>{const k=inp.dataset.param;for(const f of this.editingFaces())f.processing[k]=inp.type==='checkbox'?inp.checked:Number(inp.value);this.syncOutputs();this.syncVisibility();this.draw2D();this.buildPreviewSoon();}));
    $all(r,'[data-face]').forEach(inp=>inp.addEventListener('input',()=>{const k=inp.dataset.face;for(const f of this.editingFaces())f[k]=Number(inp.value)/(['scale','offsetX','offsetY'].includes(k)?100:1);this.syncOutputs();this.draw2D();this.buildPreviewSoon();}));
    $all(r,'[data-facecheck]').forEach(inp=>inp.addEventListener('input',()=>{for(const f of this.editingFaces())f[inp.dataset.facecheck]=inp.checked;this.syncCurrentFaceControls();this.draw2D();this.buildPreviewSoon();}));
    $all(r,'[data-model]').forEach(inp=>inp.addEventListener('input',()=>{ const k=inp.dataset.model; const v=inp.type==='checkbox'?inp.checked:(inp.tagName==='SELECT'?inp.value:Number(inp.value)); if(k in FACE_RELIEF_DEFAULTS){for(const f of this.editingFaces())f.reliefOptions={...f.reliefOptions,[k]:v};}else if(k==='thickness'||k==='borderWidth') this.state.params[k]=v/10; else if(k==='relief'||k==='borderHeight') this.state.params[k]=v/100; else this.state.params[k]=v; if(k==='detailRes'){ this.state.params.previewRes=v; this.state.params.exportRes=v; }
      if(k==='binaryProfile'){
        for(const f of this.editingFaces()){f.processing.levels=2;f.processing.blend=0;}
      }
      this.syncOutputs(); this.syncVisibility(); this.syncCurrentFaceControls(); this.draw2D(); this.buildPreviewSoon(); }));
    $all(r,'[data-view]').forEach(t=>t.addEventListener('click',()=>{ this.view=t.dataset.view; $all(r,'[data-view]').forEach(x=>x.classList.toggle('active',x===t)); this.draw2D(); }));
    $(r,'[data-action="export"]').addEventListener('click',()=>this.exportSTL());
    $('[data-action="project-save"]',r).addEventListener('click',()=>this.saveProject());
    $('[data-action="project-open"]',r).addEventListener('click',()=>$('[data-role="project-file"]',r).click());
    $('[data-role="project-file"]',r).addEventListener('change',async e=>{const file=e.target.files[0];if(file)try{await this.openProject(JSON.parse(await file.text()));}catch(error){this.setStatus('Proyecto no válido','bad');$('[data-role="status-line"]',r).textContent=error.message;}e.target.value='';});
    $('[data-action="undo"]',r).addEventListener('click',()=>this.travelHistory(-1));$('[data-action="redo"]',r).addEventListener('click',()=>this.travelHistory(1));
    $(r,'[data-action="help"]').addEventListener('click',()=>$(r,'[data-role="modal"]').classList.add('open'));
    $(r,'[data-action="close-help"]').addEventListener('click',()=>$(r,'[data-role="modal"]').classList.remove('open'));
    $(r,'[data-role="modal"]').addEventListener('click',e=>{ if(e.target.dataset.role==='modal') e.currentTarget.classList.remove('open'); });

    // ── New features (v2) ──────────────────────────────
    // Tooltip
    this._tooltipEl=$(r,'[data-role="tooltip"]');
    r.addEventListener('mouseenter',e=>{
      const b=e.target.closest('.stlg-info-btn'); if(!b||!this._tooltipEl) return;
      const tips={"brightness": "Aclara (+) u oscurece (\u2212) toda la imagen. Ajusta esto primero si el relieve se ve plano.", "contrast": "Amplifica la diferencia entre tonos. M\u00e1s contraste = bordes m\u00e1s n\u00edtidos en el 3D.", "gamma": "Curva de luz media. Menos de 1.0 oscurece medios tonos; m\u00e1s de 1.0 los aclara.", "levels": "Capas de altura: 2 = logo limpio, 8-16 = fotorrelieve detallado.", "blackVoid": "Los p\u00edxeles negros se eliminan del modelo. Ideal para logos con fondo negro.", "invert": "Intercambia qu\u00e9 queda elevado y qu\u00e9 hundido. Ideal para sellos o moldes.", "flatten": "Comprime los tonos medios. Reduce variedad de alturas en im\u00e1genes contrastadas.", "blend": "Mezcla las capas discretas con un gradiente suave entre alturas.", "noise": "Promedia p\u00edxeles vecinos. \u00datil en fotograf\u00edas con ruido o JPG comprimidos.", "threshold": "Umbral de negro: cu\u00e1nta oscuridad es 'suficiente vac\u00edo'. Sube si quedan manchas.", "scale": "Escala el contenido dentro de la cara. No altera el tama\u00f1o f\u00edsico de la pieza.", "rotation": "Rota el contenido dentro de la cara, en grados.", "offsetX": "Desplaza horizontalmente. -1 = extremo izquierdo, +1 = extremo derecho.", "offsetY": "Desplaza verticalmente dentro de la cara.", "diameter": "Tama\u00f1o exterior de la pieza en mil\u00edmetros.", "thickness": "Grosor total de la base de la pieza en mil\u00edmetros.", "relief": "Altura m\u00e1xima del relieve sobre la base en mm. En modo enterrado: profundidad.", "reliefMode": "Elevado: el dise\u00f1o sobresale. Enterrado: crea una cavidad en la base.", "curve": "Suaviza las variaciones de altura en superficies con degradados.", "contourSmooth": "Suaviza los bordes del contorno vectorial. Menos dientes de sierra.", "detailPreserve": "Protege detalles peque\u00f1os durante la simplificaci\u00f3n de contornos.", "cornerPreserve": "Mantiene esquinas afiladas durante el suavizado. 0% = todo redondeado.", "planarOptimize": "Reduce pol\u00edgonos en zonas planas. M\u00e1s alto = malla m\u00e1s ligera.", "bevel": "Bisel suave en el borde del relieve. 0% arista viva, 100% bisel completo.", "detailRes": "Muestras solicitadas por lado para reconstruir contornos o alturas. La resolución efectiva se informa al construir.", "minRes": "M\u00ednimo solicitado para la resoluci\u00f3n global. El presupuesto de superficies continuas puede limitarlo.", "maxRes": "M\u00e1ximo solicitado para la resoluci\u00f3n global; una cara puede usar su propio ajuste.", "maxTriangles": "Presupuesto para superficies continuas. Los contornos pueden superarlo; se informa sin borrar detalles.", "borderWidth": "Ancho del borde decorativo exterior en mil\u00edmetros.", "borderHeight": "Altura del borde exterior sobre la base en mil\u00edmetros.", "binaryProfile": "Perfil en modo 2 niveles: Paso = pared vertical; Biselado/Curva = transici\u00f3n suave.", "bevelWidth": "Ancho de la zona de transici\u00f3n en modos Biselado y Curva suave.", "engraveTopBand": "Solo graba las luces m\u00e1s intensas. Modo avanzado para fotograf\u00edas.", "reconstruction": "Vectoriza los contornos antes de extruir. Elimina dientes de sierra.", "borderEnabled": "A\u00f1ade un reborde decorativo elevado alrededor del per\u00edmetro.", "shapeBevel": "Construye un chaflán geométrico en la base. La anchura se limita al espacio disponible.", "faceDetailRes": "Resolución solicitada para esta cara; la superficie continua también respeta el presupuesto geométrico."};
      const tip=tips[b.dataset.info]; if(!tip) return;
      this._tooltipEl.textContent=tip; this._tooltipEl.classList.add('visible');
      const rc=b.getBoundingClientRect();
      let left=rc.right+9, top=rc.top-4;
      if(left+220>window.innerWidth) left=rc.left-228;
      if(top+120>window.innerHeight) top=window.innerHeight-132;
      this._tooltipEl.style.cssText='left:'+left+'px;top:'+top+'px';
    },true);
    r.addEventListener('mouseleave',e=>{ if(e.target.closest('.stlg-info-btn')&&this._tooltipEl) this._tooltipEl.classList.remove('visible'); },true);

    // Confirm dialog
    const _cfCancelEl=$(r,'[data-action="confirm-cancel"]');
    const _cfOkEl=$(r,'[data-action="confirm-ok"]');
    if(_cfCancelEl) _cfCancelEl.addEventListener('click',()=>this.closeConfirm(false));
    if(_cfOkEl) _cfOkEl.addEventListener('click',()=>this.closeConfirm(true));

    // Section collapse
    $all(r,'[data-collapse]').forEach(btn=>btn.addEventListener('click',()=>{ const s=r.querySelector('#'+CSS.escape(btn.dataset.collapse)); if(s) s.classList.toggle('collapsed'); }));

    // Live 3D toggle
    const _liveTog=$(r,'[data-role="preview-toggle"]');
    const _rebuildBtn=$(r,'[data-role="rebuild-btn"]');
    if(_liveTog) _liveTog.addEventListener('click',()=>{
      this.livePreview=!this.livePreview;
      _liveTog.classList.toggle('on',this.livePreview);
      _liveTog.classList.toggle('off',!this.livePreview);
      const _lbl=_liveTog.querySelector('.stlg-live-lbl');
      if(_lbl) _lbl.textContent=this.livePreview?'Live 3D':'Live OFF';
      if(_rebuildBtn) _rebuildBtn.classList.toggle('stlg-hidden',this.livePreview);
      if(this.livePreview) this.buildPreviewSoon(60);
    });
    if(_rebuildBtn) _rebuildBtn.addEventListener('click',()=>{ clearTimeout(this.buildScheduled); this.buildPreview(); });

    // Export filename
    const _expName=$(r,'[data-role="export-name"]');
    this._exportName=_expName;

    // Per-face resolution
    const _frToggle=$(r,'[data-role="face-res-toggle"]');
    const _frCtrl=$(r,'[data-role="face-res-ctrl"]');
    const _frSlider=$(r,'[data-role="face-res-slider"]');
    const _frOut=$(r,'[data-role="face-res-out"]');
    if(_frToggle) _frToggle.addEventListener('change',()=>{
      const f=this.face();
      if(_frToggle.checked){ f.faceDetailRes=_frSlider?Number(_frSlider.value):1024; if(_frCtrl) _frCtrl.classList.remove('stlg-hidden'); }
      else { f.faceDetailRes=0; if(_frCtrl) _frCtrl.classList.add('stlg-hidden'); }
      if(_frOut) _frOut.textContent=f.faceDetailRes?f.faceDetailRes+'px':'global';
      for(const target of this.editingFaces())target.faceDetailRes=f.faceDetailRes;
      this.draw2D();this.buildPreviewSoon();
    });
    if(_frSlider) _frSlider.addEventListener('input',()=>{
      const f=this.face(); f.faceDetailRes=Number(_frSlider.value);
      if(_frOut) _frOut.textContent=f.faceDetailRes+'px';
      for(const target of this.editingFaces())target.faceDetailRes=f.faceDetailRes;
      this.draw2D();this.buildPreviewSoon();
      updateRangeTrack(_frSlider);
    });

    // Range track fill (progress visual)
    $all(r,'input[type=range]').forEach(updateRangeTrack);
    $all(r,'input[type=range]').forEach(inp=>inp.addEventListener('input',()=>updateRangeTrack(inp)));
    this.bindViewButtons();
  }

  showConfirm(msg, onConfirm){
    const r=this.root; const el=$(r,'[data-role="confirm"]'); if(!el) { if(onConfirm) onConfirm(); return; }
    $(r,'[data-role="confirm-msg"]').textContent=msg;
    el.classList.add('open'); this._pendingConfirm=onConfirm;
  }
  closeConfirm(confirmed){
    const r=this.root; const el=$(r,'[data-role="confirm"]'); if(el) el.classList.remove('open');
    if(confirmed&&this._pendingConfirm) this._pendingConfirm();
    this._pendingConfirm=null;
  }
  bindViewButtons(){
    const r=this.root;
    const actions={
      'view-iso':()=>this.viewer?.setView('iso'),'view-front':()=>this.viewer?.setView('front'),'view-back':()=>this.viewer?.setView('back'),'view-side':()=>this.viewer?.setView('side'),'view-center':()=>this.viewer?.center(),
      'view-face':()=>this.viewer?.setFaceView(window.TokenGeometry?.descriptors(this.state).faces[this.state.selectedFace]),
      'wire':(b)=>{ if(this.viewer){this.viewer.wire=!this.viewer.wire;b.classList.toggle('active',this.viewer.wire);}},
      'auto':(b)=>{ if(this.viewer){this.viewer.auto=!this.viewer.auto;b.classList.toggle('active',this.viewer.auto);}},
      'mode-material':(b)=>{ if(this.viewer)this.viewer.mode=0; this.toggleModeButton(b);},
      'mode-height':(b)=>{ if(this.viewer)this.viewer.mode=1; this.toggleModeButton(b);}
    };
    Object.keys(actions).forEach(a=>{ const b=$(r,`[data-action="${a}"]`); if(b) b.addEventListener('click',()=>actions[a](b)); });
  }
  toggleModeButton(btn){
    $all(this.root,'[data-action="mode-material"],[data-action="mode-height"]').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
  }
  async loadFiles(files){
    files = files.filter(f=>/^image\/(png|jpeg|webp|svg\+xml)/.test(f.type) || /\.(png|jpe?g|webp|svg)$/i.test(f.name)).slice(0,20);
    if(!files.length) return;
    this.setStatus('Cargando imágenes…','warn');
    const images=[],errors=[];
    for(const file of files){
      try{ const img=isSVGFile(file)?await loadSVGToCanvas(file,1024):await this.loadImage(file); images.push({file,img,name:file.name}); }
      catch(e){ errors.push(`${file.name||'archivo'}: ${String(e&&e.message||e)}`); }
    }
    if(!images.length){ this.setStatus('No se pudo cargar la imagen','bad'); const line=$(this.root,'[data-role="status-line"]'); if(line) line.textContent=errors.join(' · ')||'Formato de imagen no compatible.'; const inp=$(this.root,'[data-role="file"]'); if(inp) inp.value=''; return; }
    if(this.replaceTarget !== null){
      const idx=this.replaceTarget; const f=this.state.faces[idx]; const item=images[0];
      f.sourceType='image'; f.image=item.img; f.imageLabel=item.name; f.text=item.name.replace(/\.[^.]+$/,'').slice(0,18); applyImageProcessingDefaults(f);
      this.replaceTarget=null;
    }else{
      this.loadedImages=images;
      this.applyImagesToFlow(images);
      this.renderThumbs();
    }
    this.workspace='faces';this.syncAll(); this.buildPreviewSoon(60); this.setStatus(errors.length?'Imágenes cargadas con advertencias':'Imágenes cargadas',errors.length?'warn':'ok');
    if(errors.length){ const line=$(this.root,'[data-role="status-line"]'); if(line) line.textContent='Archivos omitidos: '+errors.join(' · '); }
    const inp=$(this.root,'[data-role="file"]'); if(inp) inp.value='';
  }
  loadImage(file){ return new Promise((resolve,reject)=>{ const url=URL.createObjectURL(file); const img=new Image(); img.onload=()=>{ URL.revokeObjectURL(url); resolve(img); }; img.onerror=e=>{URL.revokeObjectURL(url);reject(e);}; img.src=url; }); }
  applyImagesToFlow(images){
    const n=images.length;
    if(this.state.kind!=='dice'){ this.state.flatSides = n>=2 ? 2 : 1; this.state.pieceType='coin'; }
    this.ensureFaceCount();
    const max=this.state.kind==='dice' ? this.state.faces.length : Math.min(this.state.faces.length, 2);
    for(let i=0;i<max;i++){
      const f=this.state.faces[i];
      if(images[i]){ f.sourceType='image'; f.image=images[i].img; f.imageLabel=images[i].name; f.text=images[i].name.replace(/\.[^.]+$/,'').slice(0,18); applyImageProcessingDefaults(f); }
    }
    this.state.selectedFace=0;
  }
  renderThumbs(){
    const box=$(this.root,'[data-role="thumbs"]'); box.innerHTML='';
    this.loadedImages.slice(0,20).forEach(item=>{ const im=document.createElement('img'); im.className='stlg-thumb'; im.src=item.img.src || ''; try{ const c=document.createElement('canvas'); c.width=c.height=48; c.getContext('2d').drawImage(item.img,0,0,48,48); im.src=c.toDataURL('image/png'); }catch(e){} box.appendChild(im); });
  }
  setKind(kind){
    this.state.kind=kind;
    if(kind==='dice'){
      this.state.pieceType=defaultDiceTypeForCount(this.loadedImages.length || faceCountForState(this.state));
    }else{
      this.state.pieceType='coin'; this.state.flatSides=this.loadedImages.length>=2?2:1;
    }
    this.syncAll(); this.buildPreviewSoon();
  }
  ensureFaceCount(){
    const target=faceCountForState(this.state);
    const current=this.state.faces;
    while(current.length<target) current.push(this.faceReserve?.[current.length]||newFace(current.length));
    if(current.length>target){this.faceReserve=(this.faceReserve||[]);for(let i=target;i<current.length;i++)this.faceReserve[i]=current[i];current.length=target;}
    current.forEach((f,i)=>{ f.index=i; });
    this.state.selectedFace=Math.min(this.state.selectedFace,target-1);
  }
  face(){ return this.state.faces[this.state.selectedFace] || this.state.faces[0]; }
  setSource(source){
    const f=this.face(); f.sourceType=source;
    if(source==='text' && !f.text) f.text=String(this.state.selectedFace+1);
    this.syncAll(); this.buildPreviewSoon();
  }
  syncAll(){ this.ensureFaceCount(); this.syncVisibility(); this.syncFaceList(); this.syncCurrentFaceControls(); this.syncSourceButtons(); this.syncOutputs(); this.draw2D(); this.updateBadges(); }
  syncVisibility(){
    const s=this.state, r=this.root;
    r.dataset.kind=s.kind; r.dataset.faces=String(faceCountForState(s));
    $('[data-action="kind-flat"]',r).classList.toggle('active',s.kind==='flat'); $('[data-action="kind-dice"]',r).classList.toggle('active',s.kind==='dice');
    const rect=s.flatShape==='rectangle';
    const rw=$('[data-role="rect-width"]',r), rh=$('[data-role="rect-height"]',r);
    if(rw) rw.classList.toggle('stlg-hidden',!rect); if(rh) rh.classList.toggle('stlg-hidden',!rect);
    $('[data-role="shape-select"]',r).value=s.flatShape; $('[data-role="dice-select"]',r).value=s.pieceType;
    const locked=$('[data-role="dice-locked"]',r); const ds=$('[data-role="dice-select"]',r);
    locked.textContent='Elige el dado; cada cara admite su propio contenido.'; ds.classList.remove('stlg-hidden');
    const face=this.face(), binary=(face?.processing?.levels||4)===2, profile=this.faceOptions().binaryProfile||'step';
    const binaryEligible=!!face && face.sourceType==='image';
    const binaryBox=$('[data-role="binary-profile-box"]',r),curveControl=$('[data-role="curve-control"]',r),bevelCtrl=$('[data-role="bevel-width-ctrl"]',r);
    if(binaryBox) binaryBox.classList.toggle('stlg-hidden',!binaryEligible);
    if(curveControl) curveControl.classList.toggle('stlg-hidden',binaryEligible&&binary&&profile!=='step'?true:binary);
    if(bevelCtrl) bevelCtrl.classList.toggle('stlg-hidden',!binaryEligible||profile==='step');
    const reliefBevel=$('[data-model="bevel"]',r);reliefBevel.disabled=!binary;reliefBevel.title=binary?'Bisel del relieve de dos niveles':'Selecciona 2 capas de altura para usar este bisel';
    this.syncDiceSuggestion();
  }
  syncDiceSuggestion(){
    const n=this.loadedImages.length, d=supportedDiceFromImageCount(n), box=$('[data-role="dice-suggestion"]',this.root);
    if(d && this.state.kind!=='dice' && n>2){ box.classList.add('open'); $('[data-role="dice-suggest-title"]',this.root).textContent=`Detecté ${n} imágenes: puede ser un ${DICE_LABELS[d]}.`; $('[data-role="dice-suggest-text"]',this.root).textContent='No muestro opciones de dado hasta que confirmes que quieres trabajar como dado.'; }
    else box.classList.remove('open');
  }
  syncFaceList(){
    this.editingFaces();this.renderFaceGallery();
    const box=$('[data-role="faces"]',this.root); box.innerHTML='';
    const total=faceCountForState(this.state), isDice=this.state.kind==='dice';
    this.state.faces.forEach((f,i)=>{ const b=document.createElement('button'); b.className='stlg-face'; b.textContent=isDice?String(i+1):(total===2?(i===0?'A':'B'):String(i+1)); b.title=friendlyFaceName(i,total,isDice); b.classList.toggle('active',i===this.state.selectedFace); b.classList.toggle('ready',f.sourceType!=='empty'&&!!(f.image||f.text||f.icon)); b.addEventListener('click',()=>{ this.state.selectedFace=i; this.syncAll(); }); box.appendChild(b); });
    $('[data-role="face-hint"]',this.root).textContent=isDice?`Editando ${DICE_LABELS[this.state.pieceType]}: ${total} caras.`:`Editando ${total===2?'frente y reverso':'una cara'}.`;
  }
  syncCurrentFaceControls(){
    const f=this.face(), r=this.root;
    const toggle=$('[data-role="face-res-toggle"]',r),slider=$('[data-role="face-res-slider"]',r),output=$('[data-role="face-res-out"]',r),control=$('[data-role="face-res-ctrl"]',r);
    if(toggle)toggle.checked=!!f.faceDetailRes;if(slider)slider.value=f.faceDetailRes||1024;if(output)output.textContent=f.faceDetailRes?f.faceDetailRes+'px':'global';if(control)control.classList.toggle('stlg-hidden',!f.faceDetailRes);
    $('[data-role="face-text"]',r).value=f.text||''; $('[data-role="icon-select"]',r).value=f.icon||'star';
    const p=f.processing;
    $all(r,'[data-param]').forEach(inp=>{ const k=inp.dataset.param; if(inp.type==='checkbox') inp.checked=!!p[k]; else inp.value=p[k]; });
    $all(r,'[data-face]').forEach(inp=>{ const k=inp.dataset.face; if(k==='scale') inp.value=Math.round((f.scale||1)*100); else if(k==='offsetX'||k==='offsetY') inp.value=Math.round((f[k]||0)*100); else inp.value=f[k]||0; });
    $all(r,'[data-facecheck]').forEach(inp=>{ inp.checked=!!f[inp.dataset.facecheck]; });
    $all(r,'[data-model]').forEach(inp=>{ const k=inp.dataset.model, v=this.faceOptions()[k]; if(inp.type==='checkbox') inp.checked=!!v; else if(inp.tagName==='SELECT') inp.value=v; else if(k==='thickness'||k==='borderWidth') inp.value=Math.round(v*10); else if(k==='relief'||k==='borderHeight') inp.value=Math.round(v*100); else inp.value=v; });
  }
  syncSourceButtons(){
    const f=this.face(), r=this.root;
    ['text','icon','image','empty'].forEach(s=>{ const b=$(`[data-action="source-${s}"]`,r); if(b) b.classList.toggle('active',f.sourceType===s || (s==='text'&&f.sourceType==='number')); });
    $('[data-role="text-box"]',r).classList.toggle('stlg-hidden',!(f.sourceType==='text'||f.sourceType==='number'));
    $('[data-role="icon-box"]',r).classList.toggle('stlg-hidden',f.sourceType!=='icon');
    $('[data-role="image-box"]',r).classList.toggle('stlg-hidden',f.sourceType!=='image');
  }
  syncOutputs(){
    const r=this.root, f=this.face();
    $all(r,'[data-out]').forEach(out=>{
      const id=out.dataset.out; let val=null;
      if(id in f.processing) val=f.processing[id];
      else if(id==='scale') val=Math.round((f.scale||1)*100);
      else if(id==='offsetX'||id==='offsetY') val=Math.round((f[id]||0)*100);
      else if(id==='rotation') val=f.rotation||0;
      else if(id in this.state.params){ val=this.faceOptions()[id]; if(id==='thickness'||id==='borderWidth') val=Math.round(val*10); if(id==='relief'||id==='borderHeight') val=Math.round(val*100); }
      if(val!==null) out.textContent=formatVal(id, val);
    });
  }
  updateBadges(){
    const s=this.state, total=faceCountForState(s);
    $('[data-role="mode-pill"]',this.root).textContent=s.kind==='dice'?DICE_LABELS[s.pieceType]:(total===2?'Moneda doble':`${SHAPE_LABELS[s.flatShape]} · 1 cara`);
    $('[data-role="face-pill"]',this.root).textContent=total+' cara'+(total>1?'s':'');
  }
  draw2D(){
    const r=this.root, f=this.face(); if(!f) return;
    const desc=window.TokenGeometry?.descriptors(this.state).faces[this.state.selectedFace];
    if(this.viewer&&desc){this.viewer.activeFace=desc;this.viewer.reliefRange=Math.max(.1,this.state.params.relief??1.2);if(this.viewer.faceView)this.viewer.setFaceView(desc);}
    const proc=processFace(f, desc||faceShapeForPiece(this.state), {size:384});
    const oc=$('[data-role="original"]',r), pc=$('[data-role="processed"]',r);
    const octx=oc.getContext('2d'), pctx=pc.getContext('2d');
    octx.clearRect(0,0,oc.width,oc.height); pctx.clearRect(0,0,pc.width,pc.height); octx.drawImage(proc.source,0,0,oc.width,oc.height);
    if(this.view==='mask') this.drawMask(pctx,proc,pc.width); else if(this.view==='contour') this.drawContour(pctx,proc,pc.width); else if(this.view==='reconstructed') this.drawReconstructed(pctx,proc,pc.width); else pctx.drawImage(proc.processed,0,0,pc.width,pc.height);
    this.drawGuide(octx,oc.width); this.drawGuide(pctx,pc.width);
    $('[data-role="original-label"]',r).textContent=f.sourceType==='image'?(f.imageLabel||'imagen'):f.sourceType;
    $('[data-role="mask-label"]',r).textContent='visible '+(proc.activeRatio*100).toFixed(0)+'%';
  }
  drawGuide(ctx, size){
    if(window.TokenGeometry){const f=window.TokenGeometry.descriptors(this.state).faces[this.state.selectedFace];ctx.save();ctx.setLineDash([6,4]);ctx.strokeStyle='rgba(243,205,54,.95)';ctx.lineWidth=1.5;window.TokenGeometry.trace(ctx,f.polygon,f.extent,size);ctx.stroke();ctx.setLineDash([2,4]);ctx.strokeStyle='rgba(255,255,255,.6)';window.TokenGeometry.trace(ctx,f.safe,f.extent,size);ctx.stroke();ctx.restore();return;}
    const shape=faceShapeForPiece(this.state); if(shape==='free') return;
    ctx.save(); ctx.setLineDash([8,6]); ctx.lineWidth=2; ctx.strokeStyle='rgba(117,203,255,.95)';
    drawShapeMask(ctx, shape, size, Math.round(size*0.045)); ctx.stroke();
    ctx.setLineDash([3,5]); ctx.lineWidth=1; ctx.strokeStyle='rgba(255,255,255,.45)';
    drawShapeMask(ctx, shape, size, Math.round(size*0.105)); ctx.stroke();
    ctx.restore();
  }
  drawMask(ctx, proc, size){
    const img=ctx.createImageData(size,size), d=img.data, s=proc.size;
    for(let y=0;y<size;y++) for(let x=0;x<size;x++){ const sx=Math.floor(x/size*s), sy=Math.floor(y/size*s), p=sy*s+sx, i=(y*size+x)*4; const on=proc.gray[p]>proc.threshold && proc.alpha[p]>0.04; d[i]=on?245:0; d[i+1]=on?210:0; d[i+2]=on?65:0; d[i+3]=255; }
    ctx.putImageData(img,0,0);
  }
  drawContour(ctx, proc, size){
    ctx.drawImage(proc.processed,0,0,size,size); const img=ctx.getImageData(0,0,size,size), d=img.data, s=size;
    for(let y=1;y<s-1;y++) for(let x=1;x<s-1;x++){ const i=(y*s+x)*4, v=d[i]; const e=Math.abs(v-d[(y*s+x+1)*4])+Math.abs(v-d[(y*s+x-1)*4])+Math.abs(v-d[((y+1)*s+x)*4])+Math.abs(v-d[((y-1)*s+x)*4]); if(e>90){ d[i]=245; d[i+1]=210; d[i+2]=65; d[i+3]=255; } }
    ctx.putImageData(img,0,0);
  }
  drawReconstructed(ctx, proc, size){
    const f=this.face();
    const sample=resizeProcessed(proc, size);
    const img=ctx.createImageData(size,size), d=img.data;
    const levels=Math.max(2,f.processing.levels||4), blend=(f.processing.blend||0)/100;
    const gradientMode=blend>0.48;
    const bins=gradientMode?Math.max(levels-1, Math.min(16, Math.round(lerp(levels-1,16,blend)))):levels-1;
    for(let p=0,i=0;p<sample.gray.length;p++,i+=4){
      const g=sample.gray[p], a=sample.alpha[p];
      if(f.processing.blackVoid && (a<0.10 || g<proc.threshold)){ d[i]=d[i+1]=d[i+2]=24; d[i+3]=120; continue; }
      const q=gradientMode?clamp(g):Math.round(clamp(g)*(levels-1))/(levels-1);
      const cls=Math.round(q*bins), v=Math.round((cls/bins)*255);
      d[i]=d[i+1]=d[i+2]=v; d[i+3]=cls>0?255:90;
    }
    ctx.putImageData(img,0,0);
    this.drawGuide(ctx,size);
  }
  processAll(size=384){ const desc=window.TokenGeometry?.descriptors(this.state);return this.state.faces.map((f,i)=>f.sourceType==='empty'?null:processFace(f,desc?.faces[i]||faceShapeForPiece(this.state),{size:Math.min(2048,f.faceDetailRes||size)})); }
  buildPreviewSoon(ms=170){this.remember();this.revision++;this.workerClient?.cancel();clearTimeout(this.galleryScheduled);this.galleryScheduled=setTimeout(()=>{if(!this.destroyed)this.renderFaceGallery();},100);$('[data-action="export"]',this.root).disabled=true;if(!this.livePreview){ this.draw2D(); return; } clearTimeout(this.buildScheduled); this.buildScheduled=setTimeout(()=>this.buildPreview(),ms); }
  async buildPreview(){
    const revision=this.revision;
    try{
      await window.STLGenerator.ready;if(revision!==this.revision)return;
      this.draw2D();
      this.setStatus('Actualizando preview…','warn');
      const res=effectiveResolution(this.state.params.detailRes||this.state.params.previewRes, this.state.params);
      const processed=this.processAll(Math.max(512,Math.min(1536,res*2)));
      if(!this.workerClient)this.workerClient=new window.TokenGeometry.WorkerClient();
      const mesh=await this.workerClient.build(this.state,processed,res);
      if(this.destroyed||revision!==this.revision)return;
      this.currentMesh=mesh;this.currentMeshRevision=revision;
      let previewMesh=mesh;
      if(this.viewer){
        try{ this.viewer.setMesh(previewMesh); }
        catch(viewErr){throw new Error('No se puede mostrar la malla final en este navegador: '+viewErr.message);}
      }
      const st=mesh.stats();
      $('[data-role="poly"]',this.root).textContent=st.triangles.toLocaleString('es-CL');
      $('[data-role="verts"]',this.root).textContent=st.vertices.toLocaleString('es-CL');
      $('[data-role="empty3d"]',this.root).classList.add('stlg-hidden');
      $('[data-action="export"]',this.root).disabled=false;
      const line=$('[data-role="status-line"]',this.root);
      line.textContent=previewMesh&&previewMesh._previewReductionNote ? `Preview 3D listo. ${previewMesh._previewReductionNote}. El STL usará la geometría completa.` : 'Preview 3D listo. Puedes exportar STL.';
      this.validateStats(st);
      this.setStatus('Preview listo','ok');
    }catch(e){if(this.destroyed||revision!==this.revision||e.name==='AbortError')return;console.error(e);this.currentMesh=null;$('[data-action="export"]',this.root).disabled=true; const msg=String(e&&e.message||e||'Error desconocido en preview'); $('[data-role="status-line"]',this.root).textContent=msg; this.setStatus('Error en preview','bad'); }
  }
  validateStats(st){
    if(this.currentMesh?._engine){const check=window.TokenGeometry.inspect(this.currentMesh);const line=$('[data-role="warning-line"]',this.root);line.textContent=check.ok?((this.currentMesh._repairNotes||[]).join(' · ')||'Sólido cerrado y orientado; diseño conservado.') : check.issues.join(' · ');line.className=check.ok?'stlg-warn':'stlg-bad';$('[data-action="export"]',this.root).disabled=!check.ok;return check.ok;}
    const warn=[]; let critical=false;
    if(st.triangles>(this.state.params.maxTriangles||120000)) warn.push('malla sobre el límite elegido');
    if(st.triangles>160000) warn.push('malla pesada');
    if(this.currentMesh){
      let check=meshBlockingIssues(this.currentMesh);
      if(!check.ok){
        check=repairMeshForPrinting(this.currentMesh,{maxHolePerimeter:Infinity,maxPasses:12,maxHoleLoops:4096,allowVoxelFallback:true});
        if(check.ok){
          if(this.viewer) this.viewer.setMesh(this.currentMesh);
          const fixed=this.currentMesh.stats();
          const poly=$('[data-role="poly"]',this.root),verts=$('[data-role="verts"]',this.root);
          if(poly) poly.textContent=fixed.triangles.toLocaleString('es-CL');
          if(verts) verts.textContent=fixed.vertices.toLocaleString('es-CL');
        }
      }
      const q=check.q;
      if(q.longEdges>0) warn.push('revisa vista lateral: hay aristas largas');
      if(check.issues.length){ warn.push(...check.issues); critical=true; }
    }
    if(this.currentMesh?._repairNotes?.length) warn.push('reparación automática: '+this.currentMesh._repairNotes.join(', '));
    if(this.currentMesh?._topologyFallback) warn.push('relieve reconstruido automáticamente a un nivel para conservar una malla imprimible');
    if(this.currentMesh?._emergencyFallback) warn.push('fallback automático aplicado: '+this.currentMesh._emergencyFallback);
    if(this.currentMesh?._preservedVectorContours) warn.push('contornos vectoriales conservados para evitar pixelado');
    if(this.currentMesh?._usedResolution&&this.currentMesh._usedResolution<effectiveResolution(this.state.params.detailRes||this.state.params.previewRes,this.state.params)) warn.push('resolución bajada para respetar límite');
    if(this.state.kind==='dice'&&(this.state.params.detailRes||this.state.params.exportRes)>620) warn.push('dado con calidad alta: revisa peso del STL');
    const line=$('[data-role="warning-line"]',this.root); line.textContent=warn.length?warn.join(' · '):'malla watertight validada'; line.className=critical?'stlg-bad':warn.length?'stlg-warn':'stlg-ok';
    const exportButton=$('[data-action="export"]',this.root); exportButton.disabled=critical;
    if(critical) $('[data-role="status-line"]',this.root).textContent='La exportación está bloqueada: corrige la geometría indicada.';
    return !critical;
  }
  async exportSTL(){
    try{
      await window.STLGenerator.ready;
      if(window.TokenGeometry){
        if(!this.currentMesh||this.currentMeshRevision!==this.revision)await this.buildPreview();
        const mesh=this.currentMesh;if(!mesh||this.currentMeshRevision!==this.revision)throw new Error('Espera a que termine la construcción actual.');
        const check=window.TokenGeometry.inspect(mesh);if(!check.ok)throw new Error(check.issues.join(' · '));
        const name=(this._exportName?.value||'tokenmaker').trim().replace(/[^a-zA-Z0-9_-]/g,'_')||'tokenmaker';
        downloadBlob(new Blob([window.TokenGeometry.binarySTL(mesh)],{type:'model/stl'}),name+'.stl');
        $('[data-role="status-line"]',this.root).textContent=`STL exportado: ${mesh.stats().triangles.toLocaleString('es-CL')} triángulos. Misma geometría que la vista final.`;this.setStatus('STL exportado','ok');return;
      }
      this.setStatus('Generando STL…','warn');
      const res=effectiveResolution(this.state.params.detailRes||this.state.params.exportRes,this.state.params); const processed=this.processAll(Math.max(1024,Math.min(2800,res*3))); const mesh=buildMeshWithinBudget(this.state,processed,res);
      let check=meshBlockingIssues(mesh);
      if(!check.ok) check=repairMeshForPrinting(mesh,{maxHolePerimeter:Infinity,maxPasses:12,maxHoleLoops:4096,allowVoxelFallback:true});
      if(!check.ok) throw new Error('No fue posible reparar la malla sin alterar el modelo: '+check.issues.join(' · '));
      const _bvEx=this.state.params.shapeBevel||0; if(_bvEx>0) bevelSharpEdges(mesh,_bvEx);
      const _rawName=this._exportName&&this._exportName.value?this._exportName.value.trim().replace(/[^a-zA-Z0-9_\-]/g,'_'):''; const name=_rawName||`stl_generator_${this.state.kind==='dice'?this.state.pieceType:'pieza'}_${new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')}`;
      const stl=meshToAsciiSTL(mesh,name); downloadBlob(new Blob([stl],{type:'model/stl'}),`${name}.stl`);
      const st=mesh.stats(); $('[data-role="poly"]',this.root).textContent=st.triangles.toLocaleString('es-CL'); $('[data-role="verts"]',this.root).textContent=st.vertices.toLocaleString('es-CL'); $('[data-role="status-line"]',this.root).textContent=`STL exportado: ${st.triangles.toLocaleString('es-CL')} triángulos; malla watertight validada.`; this.setStatus('STL exportado','ok');
    }catch(e){ console.error(e); this.setStatus('Error exportando','bad'); $('[data-role="status-line"]',this.root).textContent=e.message; }
  }
  setStatus(text, kind='ok'){
    const b=$('[data-role="status"]',this.root); b.textContent=text; b.className='stlg-pill '+kind;
  }
  copyState(state=this.state){return {...state,params:{...state.params},faces:state.faces.map(f=>({...f,processing:{...f.processing},...(f.reliefOptions?{reliefOptions:{...f.reliefOptions}}:{})}))};}
  remember(){
    if(this.restoring)return;
    const state=this.copyState(),key=JSON.stringify(state,(k,v)=>{if(k!=='image'||!v)return v;if(!this.imageIds.has(v))this.imageIds.set(v,this.nextImageId++);return this.imageIds.get(v);});
    if(this.history[this.historyIndex]?.key===key)return;
    this.history.length=this.historyIndex+1;this.history.push({state,key});if(this.history.length>40)this.history.shift();this.historyIndex=this.history.length-1;this.historyButtons();
  }
  historyButtons(){const a=$('[data-action="undo"]',this.root),b=$('[data-action="redo"]',this.root);if(a)a.disabled=this.historyIndex<=0;if(b)b.disabled=this.historyIndex>=this.history.length-1;}
  travelHistory(delta){const next=this.historyIndex+delta;if(next<0||next>=this.history.length)return;this.historyIndex=next;this.restoring=true;this.state=this.copyState(this.history[next].state);this.syncAll();this.buildPreviewSoon();this.restoring=false;this.historyButtons();}
  projectData(){
    const state=this.copyState();state.faces=state.faces.map(f=>{let image=null;if(f.image){const c=makeCanvas(1);c.width=f.image.width;c.height=f.image.height;c.getContext('2d').drawImage(f.image,0,0);image=c.toDataURL('image/png');}return {...f,image};});
    return {format:'tokenmaker-project',version:1,engine:window.TokenGeometry?.version,state};
  }
  saveProject(){try{downloadBlob(new Blob([JSON.stringify(this.projectData())],{type:'application/json'}),'proyecto.tokenmaker.json');this.setStatus('Proyecto guardado','ok');}catch(e){this.setStatus('Error al guardar','bad');$('[data-role="status-line"]',this.root).textContent=e.message;}}
  async openProject(project){
    if(project?.format!=='tokenmaker-project'||project.version!==1||!project.state)throw new Error('Formato de proyecto no compatible.');
    const s=project.state;if(!['dice','flat'].includes(s.kind)||!Array.isArray(s.faces)||s.faces.length>20||s.faces.length<1)throw new Error('Estructura de proyecto incorrecta.');
    if(s.kind==='dice'&&!['d4','d6','d8','d10','d12','d20'].includes(s.pieceType))throw new Error('Tipo de dado desconocido.');
    if(!['circle','square','rectangle','triangle','pentagon','hexagon','octagon','diamond','free'].includes(s.flatShape))throw new Error('Forma desconocida.');
    const params={...this.state.params};for(const k of Object.keys(params)){const v=s.params?.[k];if(v!==undefined&&typeof v===typeof params[k]&&(typeof v!=='number'||Number.isFinite(v)))params[k]=v;}
    params.shapeBevelSegments=Math.max(1,Math.min(12,Math.round(s.params?.shapeBevelSegments||1)));
    for(const k of ['diameter','width','height','diceSize','thickness'])if(params[k]<=0||params[k]>1000)throw new Error('Dimensión fuera del intervalo admitido.');
    params.relief=Math.max(0,Math.min(100,params.relief));params.detailRes=Math.max(32,Math.min(1200,params.detailRes));params.maxTriangles=Math.max(1000,Math.min(2000000,params.maxTriangles));
    const faces=await Promise.all(s.faces.map(async(raw,i)=>{const f=newFace(i);for(const k of ['sourceType','text','icon','font','imageLabel'])if(typeof raw[k]==='string')f[k]=raw[k];
      if(!['text','number','image','icon','empty'].includes(f.sourceType))throw new Error('Contenido de cara desconocido.');
      for(const k of ['scale','offsetX','offsetY','rotation','faceDetailRes'])if(Number.isFinite(raw[k]))f[k]=raw[k];f.scale=Math.max(.05,Math.min(8,f.scale));f.faceDetailRes=Math.max(0,Math.min(2048,f.faceDetailRes));
      f.flipX=!!raw.flipX;f.flipY=!!raw.flipY;for(const k of Object.keys(f.processing)){const v=raw.processing?.[k];if(typeof v===typeof f.processing[k]&&(typeof v!=='number'||Number.isFinite(v)))f.processing[k]=v;}
      f.processing.levels=Math.max(2,Math.min(32,f.processing.levels));
      if(raw.reliefOptions){f.reliefOptions={};for(const key of Object.keys(FACE_RELIEF_DEFAULTS)){const value=raw.reliefOptions[key];if(typeof value===typeof FACE_RELIEF_DEFAULTS[key]&&(typeof value!=='number'||Number.isFinite(value)))f.reliefOptions[key]=value;}}
      if(raw.image){if(typeof raw.image!=='string'||!raw.image.startsWith('data:image/png;base64,'))throw new Error('Imagen de proyecto no válida.');f.image=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('Imagen dañada'));img.src=raw.image;});}return f;}));
    this.state={kind:s.kind,pieceType:s.kind==='dice'?s.pieceType:'coin',flatShape:s.flatShape,flatSides:s.flatSides===2?2:1,selectedFace:Math.max(0,Math.min(faces.length-1,s.selectedFace||0)),params,faces};this.faceReserve=[];this.syncAll();this.buildPreviewSoon();
  }
  destroy(){this.destroyed=true;this.revision++;clearTimeout(this.buildScheduled);clearTimeout(this.galleryScheduled);this.workbenchEvents?.abort();this.workerClient?.cancel();this.viewer?.destroy();this.viewer=null;this._tooltipEl?.remove();this.root.replaceChildren();this.currentMesh=null;this.state.faces=[];this.loadedImages=[];this.history=[];this.faceReserve=[];delete this.root.tokenMaker;}
}

window.STLGenerator = {
  mount(target, config={}){
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if(!el) throw new Error('No se encontró el contenedor para STLGenerator.mount');
    const app=new STLGeneratorApp(el, config);el.tokenMaker=app;return app;
  },
  __debug:{
    buildBasePolyhedron,drawIcon,createFaceSourceCanvas,resizeProcessed,prepareContour,
    newFace, processFace, buildMesh, buildMeshWithinBudget, effectiveResolution,
    meshToAsciiSTL, makeCanvas, faceShapeForPiece, MeshData, meshQualityReport, meshBlockingIssues, removeDegenerateTriangles, removeDuplicateTriangles, fillBoundaryHoles, removeFloatingComponents, repairNonManifoldEdges, voxelRemeshLargestSolid, repairMeshForPrinting, compactMeshVertices, buildClippedGridTriangulation, buildFlatHeightfieldFromSamples, buildDiceHeightfieldFromSamples, regularShapePolygon, distanceTo, addPlanarHeightColumnsFromSample, extractBoundaryLoops, buildLoopGroupsFromMask, triangulatePolygonWithHoles, refinePlanarTriangulation, weldMeshVertices, repairCollinearBoundaryTJunctions, meshFloatingComponentReport, largestFreeShapePoly, planarActiveGroupsFromSample, planarFootprintGroupsFromSample, planarFootprintGroups, planarReliefClassData, classGroups, addCapWithMaskGroups, addExtrudedPolygonSides, safeReliefForFlat, safeReliefForDice, addEngravedPlanarHeightColumnsFromSample, addEngravedLoopGroups, planarAdaptiveHighlightGroupsFromSample, raisedRingGroup, addRaisedRing, scaleLoopAroundCentroid, addCapGroup, addWallLoop, addContourBridge, applyImageProcessingDefaults, smoothHeightField, gaussianBlurFloat, binaryHeightWithCurve, prepareHeightSample, buildAlignedHeightBuffer, sampleAlignedHeightBuffer, imageFacesUseBinaryStep, safeSVGReference, sanitizeSVGStyle, sanitizeSVG, svgRenderGeometry, isSVGFile, loadSVGToCanvas, buildFlatPiece, buildDice
  }
};
window.STLGenerator.ready=typeof document==='undefined'?Promise.resolve():loadGeometryScript('vendor/manifold-offline.js').then(()=>loadGeometryScript('geometry-engine.js')).then(()=>window.TokenGeometryReady).then(()=>loadGeometryScript('geometry-worker-source.js'));
})();
