/* Grânulos MCZ: o Z montado com fertilizante. WebGL puro, sem biblioteca. */
(()=>{
const Z=["M0 56C0 25.07 25.07 0 56 0H342.03C273.70 25.75 207.31 62.58 152.96 112.00H0Z","M400 344C400 374.93 374.93 400 344 400H57.97C126.30 374.25 192.69 337.42 247.04 288.00H400Z","M0 400C34 236 168 62 400 0C388 18 372 35 354 50C238 142 110 258 0 400Z","M0 400C126 276 254 158 366 66C381 50 393 26 400 0C366 164 232 338 0 400Z"];
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const ramp=(s,t)=>{for(let i=1;i<s.length;i++)if(t<=s[i][0])return mix(hex(s[i-1][1]),hex(s[i][1]),(t-s[i-1][0])/(s[i][0]-s[i-1][0]));return hex(s[s.length-1][1])};
const AZ=[[0,'#45C0F7'],[.5,'#1690E0'],[1,'#0B5CC4']],AM=[[0,'#FFE524'],[.55,'#FFD60A'],[1,'#C9D61E']],VD=[[0,'#8FD026'],[.4,'#22B43A'],[1,'#00842A']];
const VS=`attribute vec3 aZ,aH,aC;attribute vec4 aS;uniform vec2 uR,uZc,uHc,uHs;uniform vec3 uPt,uA;uniform float uZs,uL,uF,uT,uG,uD,uRot;varying vec3 vC;varying float vS;
void main(){float dl=.5*(1.-aZ.y)+.2*aS.x,l=clamp(uL*1.7-dl,0.,1.);float e=1.-pow(1.-l,3.);
vec2 q=(aZ.xy-.5)*uZs;float z=aZ.z*uZs,c=cos(uRot),s=sin(uRot);float x=q.x*c+z*s;z=-q.x*s+z*c;float p=1.+z/(uZs*2.6);
vec2 P=uZc+vec2(x,q.y)*p;P.y+=sin(uT*1.1+aZ.x*5.)*uZs*.004;
vec2 st=vec2(P.x+(aS.y-.5)*uZs*.9,-uZs*(.1+aS.z*.9));P=vec2(mix(st.x,P.x,e*e),mix(st.y,P.y,e));
vec2 dv=P-uPt.xy;float r=length(dv)+.01;P+=dv/r*uPt.z*exp(-r*r/(uZs*uZs*.022))*uZs*.13*(.5+aS.x);
float t=clamp(uF*1.95-(aS.w*.55+(1.-aZ.y)*.35),0.,1.);vec2 H=uHc+aH.xy*uHs;
P.x=mix(P.x,H.x,smoothstep(0.,1.,t))+sin(t*3.1416)*(aS.y-.5)*uR.x*.18;P.y=mix(P.y,H.y,t*t);
float d=mix(z/uZs,aH.z,t);gl_Position=vec4(P.x/uR.x*2.-1.,1.-P.y/uR.y*2.,-d*.8,1.);
gl_PointSize=uG*mix(p,1.,t)*(.9+.3*aS.z)*uD;vC=mix(aC,uA*(.86+.24*aS.x),smoothstep(.2,.75,t));vS=aS.y;}`;
const FS=`precision mediump float;varying vec3 vC;varying float vS;void main(){vec2 u=gl_PointCoord*2.-1.;float r=dot(u,u);if(r>1.)discard;vec3 n=vec3(u.x,-u.y,sqrt(1.-r));
float k=dot(n,normalize(vec3(-.5,.75,.62)));float a=.3+.85*max(k,0.);a*=1.-.22*smoothstep(.55,1.,r);float am=step(.7,vC.r)*step(vC.b,.45);vec3 so=vC*mix(vec3(.34),vec3(.82,.6,.25),am);vec3 c=mix(so,vC*1.06,clamp(a,0.,1.))*(.93+.14*vS);c+=vec3(1.,.97,.86)*pow(max(k,0.),22.)*.32;gl_FragColor=vec4(c,1.);}`;
window.Grains=function(cv,opt={}){
 const gl=cv.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false});if(!gl)return null;
 const c2=document.createElement('canvas').getContext('2d'),ps=Z.map(d=>new Path2D(d)),D=opt.gap||7.3,R=[];
 for(let k=0;k<3;k++)for(let j=0,y=D/2;y<400;y+=D*.866,j++)for(let x=(j%2?D:D/2)+(k*D/3);x<400;x+=D){
  const i=ps.findIndex(p=>c2.isPointInPath(p,x,y));if(i<0)continue;
  const t=i==0?(x+y*.5)/380:i==1?1-(400-x+(400-y)*.5)/380*.9:1-(x/400+(1-y/400))/2;
  const col=ramp(i<2?AZ:i==2?AM:VD,Math.max(0,Math.min(1,t)));
  R.push([x/400+(Math.random()-.5)*.004,y/400+(Math.random()-.5)*.004,(k-1)*D*.8/400,...col])}
 const n=R.length,f=new Float32Array(n*13);
 R.forEach((r,i)=>{const s=[Math.random(),Math.random(),Math.random(),Math.random()];let hx,hy;
  /* monte: perfil arredondado */
  do{hx=Math.random()*2-1;hy=Math.random()}while(hy>Math.pow(1-Math.pow(Math.abs(hx),1.5),1.15));
  f.set([r[0],r[1],r[2],hx*.5,-hy,(1-hy)*1.1-.55+(Math.random()-.5)*.05,r[3],r[4],r[5],...s],i*13)});
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
 const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null;gl.useProgram(p);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);
 [['aZ',3,0],['aH',3,12],['aC',3,24],['aS',4,36]].forEach(([a,s,o])=>{const l=gl.getAttribLocation(p,a);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,52,o)});
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);const U=k=>gl.getUniformLocation(p,k),u={};'uR uZc uHc uHs uPt uA uZs uL uF uT uG uD uRot'.split(' ').forEach(k=>u[k]=U(k));
 let W=0,H=0,dp=1;
 return{n,draw(o){const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio||1,2);if(w!=W||h!=H||d!=dp){W=w;H=h;dp=d;cv.width=w*d;cv.height=h*d;gl.viewport(0,0,cv.width,cv.height)}
  gl.clear(16640);gl.uniform2f(u.uR,W,H);gl.uniform2f(u.uZc,...o.z);gl.uniform1f(u.uZs,o.s);gl.uniform2f(u.uHc,...(o.hc||[0,0]));gl.uniform2f(u.uHs,...(o.hs||[0,0]));
  gl.uniform3f(u.uPt,...(o.pt||[0,0,0]));gl.uniform3f(u.uA,...(o.cor||[1,.82,.08]));gl.uniform1f(u.uL,o.l);gl.uniform1f(u.uF,o.f||0);gl.uniform1f(u.uT,o.t);gl.uniform1f(u.uG,o.s*D*1.12/400);gl.uniform1f(u.uD,d);gl.uniform1f(u.uRot,o.r||0);gl.drawArrays(gl.POINTS,0,n)}}};
})();
