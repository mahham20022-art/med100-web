// Final image: bloom, a little depth of field behind the fighters, filmic tone curve, grade, vignette, grain.
import * as T from '../../vendor/three.js';
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function makePost(r, quality) {
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)), sc = new T.Scene(); sc.add(quad); quad.frustumCulled = false;
  const rt = (depth, samples = 0) => { const t = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples, depthBuffer: !!depth }); if (depth && quality > 0) { t.depthTexture = new T.DepthTexture(4, 4); } t.texture.minFilter = t.texture.magFilter = T.LinearFilter; return t; };
  const main = rt(true, quality > 0 ? 4 : 0), d1 = rt(), d2 = rt(), b1 = rt(), b2 = rt(), c1 = rt(), c2 = rt(), dofA = rt(), dofB = rt();
  const mk = (fs, uniforms) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
  const down = mk('varying vec2 u;uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,u+p*vec2(-.5,-.5)).rgb+texture2D(t,u+p*vec2(.5,-.5)).rgb+texture2D(t,u+p*vec2(-.5,.5)).rgb+texture2D(t,u+p*vec2(.5,.5)).rgb;gl_FragColor=vec4(min(c*.25,vec3(24.)),1.);}', { t: { value: null }, p: { value: new T.Vector2() } });
  const bright = mk('varying vec2 u;uniform sampler2D t;void main(){vec3 c=texture2D(t,u).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,2.2,l),1.);}', { t: { value: null } });
  const dofIn = mk('varying vec2 u;uniform sampler2D t,z;uniform float near,far,focus;void main(){float d=near*far/(far-texture2D(z,u).r*(far-near));float k=smoothstep(focus+.9,focus+1.6,d)+.002;gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(24.))*k,k);}', { t: { value: null }, z: { value: null }, near: { value: 0.1 }, far: { value: 120 }, focus: { value: 4.6 } });
  const blur = mk('varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture2D(t,u)*.196;c+=(texture2D(t,u+d*1.41)+texture2D(t,u-d*1.41))*.297;c+=(texture2D(t,u+d*3.29)+texture2D(t,u-d*3.29))*.0945;c+=(texture2D(t,u+d*5.18)+texture2D(t,u-d*5.18))*.0104;gl_FragColor=c;}', { t: { value: null }, d: { value: new T.Vector2() } });
  const U = { t: { value: null }, dof: { value: null }, b1: { value: null }, b2: { value: null }, z: { value: null }, near: { value: 0.1 }, far: { value: 120 }, focus: { value: 4.6 }, time: { value: 0 }, exp: { value: 1 }, grade: { value: new T.Vector3(1, 1, 1) }, ca: { value: 0 }, flash: { value: 0 }, dofAmt: { value: quality > 0 ? 1 : 0 }, sat: { value: 1.08 }, asp: { value: 1.6 }, bar: { value: 0 }, dim: { value: 0 }, gl: { value: 0 }, xr: { value: 0 }, fx: { value: 0 }, ct1: { value: new T.Vector4(0, 1, 0, 0) }, ct2: { value: new T.Vector4(0, 1, 0, 0) }, crt: { value: 0 }, hit: { value: new T.Vector2(0.5, 0.5) } };
  const fin = mk(`varying vec2 u;uniform sampler2D t,dof,b1,b2,z;uniform float near,far,focus,time,exp,ca,flash,dofAmt,sat,asp,bar,dim,gl,xr,fx,crt;uniform vec4 ct1,ct2;uniform vec3 grade;uniform vec2 hit;
    float dist(vec2 q){float d=texture2D(z,q).r;return near*far/(far-d*(far-near));}
    vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    vec2 slice(vec2 q,vec4 k,inout float e){if(abs(k.w)<.0002)return q;vec2 p=(q-.5)*vec2(asp,1.);float s=dot(p,k.xy)-k.z;e+=smoothstep(.012,0.,abs(s))*min(1.,abs(k.w)*30.);return q+vec2(-k.y,k.x)*sign(s)*k.w/vec2(asp,1.);}
    void main(){vec2 q=u,c=q-.5;float ce=0.,cv=1.;q=slice(slice(q,ct2,ce),ct1,ce);
      if(crt>.001){float sy=mix(1.,.006,smoothstep(0.,.55,crt)),sx=mix(1.,.0,smoothstep(.6,1.,crt));vec2 e=(q-.5)/vec2(max(sx,.0001),sy);cv=step(abs(e.x),.5)*step(abs(e.y),.5);q=clamp(e+.5,0.,1.);ce+=cv*smoothstep(.25,.6,crt)*.8;}
      if(gl>.01){float rw=floor(q.y*26.),tk=floor(time*2.);float k=step(1.-gl*.3,h(vec2(rw,tk)));q.x+=k*(h(vec2(rw,tk+3.))-.5)*.12*gl;q=mix(q,(floor(q*vec2(90.,70.))+.5)/vec2(90.,70.),step(1.-gl*.22,h(floor(q*vec2(9.,7.))+tk)));}vec2 o=(q-hit)*ca;
      vec3 col;
      if(ca>.0005){col=vec3(0.);for(int i=0;i<6;i++){float k=float(i)/5.;col+=vec3(texture2D(t,q-o*(k+.35)).r,texture2D(t,q-o*k).g,texture2D(t,q-o*max(k-.35,0.)).b);}col/=6.;}else col=texture2D(t,q).rgb;
      if(dofAmt>0.&&xr<.5){float d=dist(q),hot=1.-fx*smoothstep(.35,1.5,max(col.r,max(col.g,col.b)));if(dim>0.)col*=1.-dim*.8*smoothstep(focus+.7,focus+2.6,d)*hot;float k=smoothstep(focus+1.3,focus+5.,d)*.85*dofAmt*hot;vec4 bg=texture2D(dof,q);col=mix(col,bg.rgb/max(bg.a,.002),k);}
      col+=texture2D(b1,q).rgb*.34+texture2D(b2,q).rgb*.26;
      col*=mix(exp*grade,vec3(1.),xr);col=aces(col*.82);
      float l=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l),col,sat);
      col=mix(col,col*col*(3.-2.*col),.42);
      if(xr>.5){float s=clamp(dot(col,vec3(.3,.5,.4)),0.,1.);col=mix(vec3(.006,.018,.038),vec3(.80,.93,1.),pow(s,.9))+vec3(0.,.012,.03)*(1.-length(c));col*=.97+.03*sin(q.y*900.);}
      vec2 v=c*vec2(asp>1.?1.:asp,asp>1.?1./asp*1.25:1.)*1.15;col*=1.-smoothstep(.32,.95,length(v))*.62;
      col=pow(col,vec3(1./2.2));col+=(h(q*vec2(917.,613.)+time)-.5)*.022;col=mix(col,vec3(1.),flash);col=mix(col,vec3(1.),clamp(ce,0.,1.))*cv;
      float b=bar*.03;if(q.y<b||q.y>1.-b)col=vec3(0.);
      gl_FragColor=vec4(col,1.);}`, U);
  const pass = (m, to) => { quad.material = m; r.setRenderTarget(to); r.render(sc, cam); };
  let W = 0, H = 0;
  return { main, U,
    size(w, h) { if (w === W && h === H) return; W = w; H = h; main.setSize(w, h); const s = (t, k) => t.setSize(Math.max(2, w / k | 0), Math.max(2, h / k | 0)); s(d1, 2); s(d2, 4); s(b1, 4); s(b2, 4); s(c1, 8); s(c2, 8); s(dofA, 4); s(dofB, 4); U.asp.value = w / h; },
    draw(out = null) {
      const ds = (a, b) => { down.uniforms.t.value = a.texture; down.uniforms.p.value.set(1 / b.width, 1 / b.height); pass(down, b); };
      const bl = (a, b, k = 1) => { blur.uniforms.t.value = a.texture; blur.uniforms.d.value.set(k / a.width, 0); pass(blur, b); blur.uniforms.t.value = b.texture; blur.uniforms.d.value.set(0, k / a.height); pass(blur, a); };
      ds(main, d1); ds(d1, d2);
      if (U.dofAmt.value > 0) { const D = dofIn.uniforms; D.t.value = d1.texture; D.z.value = main.depthTexture; for (const n of ['near', 'far', 'focus']) D[n].value = U[n].value; pass(dofIn, dofA); bl(dofA, dofB, 1); }
      bright.uniforms.t.value = d2.texture; pass(bright, b1); bl(b1, b2); ds(b1, c1); bl(c1, c2); bl(c1, c2, 1.8);
      U.t.value = main.texture; U.z.value = main.depthTexture; U.dof.value = dofA.texture; U.b1.value = b1.texture; U.b2.value = c1.texture; pass(fin, out); r.setRenderTarget(null);
    },
    dispose() { for (const t of [main, d1, d2, b1, b2, c1, c2, dofA, dofB]) t.dispose(); for (const m of [down, bright, blur, dofIn, fin]) m.dispose(); quad.geometry.dispose(); } };
}
