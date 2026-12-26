const noise = /* glsl */ `
float hash(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float vnoise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float fbm(vec3 p, int n){ float a=.5, s=0.; for(int i=0;i<6;i++){ if(i>=n) break; s+=a*vnoise(p); p=p*2.03+17.1; a*=.5; } return s; }
`;

/** Where the inside of the sphere is visible on screen. */
const interior = /* glsl */ `
uniform vec2 uRes; uniform float uTan; uniform vec3 uCenter; uniform float uRadius;
uniform float uInside; uniform float uExit; uniform vec2 uExitAt;
vec3 rayAt(vec2 frag){ vec2 p = (frag*2.-uRes)/uRes.y; return normalize(vec3(p*uTan,-1.)); }
float insideMask(vec2 frag){
  vec3 rd = rayAt(frag);
  float inside = 1.;
  if(uExit <= 0. && length(uCenter) > uRadius){
    float along = dot(rd,uCenter);
    float miss = length(uCenter-rd*along);
    inside = along > 0. ? 1.-smoothstep(uRadius*.965,uRadius,miss) : 0.;
  }
  vec2 p = (frag*2.-uRes)/uRes.y;
  float leave = uExit <= 0. ? 1. : smoothstep(uExit*.97,uExit,length(p-uExitAt));
  return inside*uInside*leave;
}
`;

export const triangleVertex = /* glsl */ `#version 300 es
in vec2 position; void main(){ gl_Position = vec4(position,0.,1.); }`;

export const worldFragment = /* glsl */ `#version 300 es
precision highp float;
uniform float uTime; uniform float uYaw; uniform float uPitch; uniform float uNebula;
uniform float uPlanet; uniform float uWire; uniform float uSolid; uniform float uLife; uniform float uPlanetYaw;
uniform vec3 uSun; uniform float uSunPower; uniform float uLimb; uniform float uDim; uniform int uOctaves;
out vec4 outColor;
${noise}${interior}

vec3 rotY(vec3 v, float a){ float c=cos(a), s=sin(a); return vec3(c*v.x+s*v.z, v.y, -s*v.x+c*v.z); }
vec3 rotX(vec3 v, float a){ float c=cos(a), s=sin(a); return vec3(v.x, c*v.y-s*v.z, s*v.y+c*v.z); }

float stars(vec3 rd, float scale, float density){
  vec3 p = rd*scale, id = floor(p), f = fract(p)-.5;
  float h = hash(id+3.7);
  vec3 off = (vec3(hash(id+11.),hash(id+23.),hash(id+37.))-.5)*.6;
  float d = length(f-off);
  float tw = .7+.3*sin(uTime*(.6+h*2.)+h*80.);
  return step(1.-density,h)*smoothstep(.11,.0,d)*tw;
}

vec3 space(vec3 rd){
  vec3 col = mix(vec3(.004,.008,.022), vec3(.010,.022,.062), smoothstep(-.5,.5,rd.y));
  float n = fbm(rd*2.6+vec3(0.,uTime*.012,0.),3);
  float m = fbm(rd*5.2-vec3(uTime*.01,0.,3.),3);
  col += vec3(.05,.13,.42)*pow(max(n-.32,0.)*1.9,2.)*uNebula;
  col += vec3(.22,.32,.52)*pow(max(m-.44,0.)*2.2,2.)*.4*uNebula;
  col += vec3(.78,.87,1.)*(stars(rd,34.,.05)*.9+stars(rd,70.,.04)*.4);
  return col;
}

float gridLine(float v, float count, float width){
  float x = v*count; float d = abs(fract(x-.5)-.5)/max(fwidth(x),1e-4);
  return 1.-smoothstep(width-.5,width+.7,d);
}

/* The inside of the sphere: a dark dome, lit only by its own grid and the work on it. */
vec3 room(vec3 rd){
  vec3 d = rotY(rotX(rd,-uPitch),-uYaw);
  float level = exp(-d.y*d.y*9.);
  vec3 col = mix(vec3(.004,.008,.022), vec3(.012,.036,.108), level);
  float haze = fbm(vec3(d.xz*1.8,d.y*3.+uTime*.03),4);
  col += vec3(.04,.12,.38)*smoothstep(.40,.85,haze)*(.18+.4*level);
  float lon = atan(d.x,-d.z)/6.2831853, lat = asin(clamp(d.y,-1.,1.))/3.14159265;
  float poles = 1.-smoothstep(.3,.46,abs(lat));
  float lines = max(gridLine(lon,48.,.5), gridLine(lat,24.,.5));
  float sweep = pow(.5+.5*sin(lon*18.85+lat*9.-uTime*.55),8.);
  col += vec3(.30,.54,1.)*lines*poles*(.13+.34*sweep);
  col += vec3(.78,.87,1.)*stars(d,46.,.035)*.55;
  return col;
}

vec4 planet(vec3 rd, out float miss){
  float along = dot(rd,uCenter);
  miss = length(uCenter-rd*along);
  if(along <= 0. || miss >= uRadius) return vec4(0.);
  float h = along-sqrt(uRadius*uRadius-miss*miss);
  vec3 n = normalize(rd*h-uCenter);
  vec3 o = rotY(rotX(n,-.32),uPlanetYaw);
  float lat = asin(clamp(o.y,-1.,1.))/3.14159265, lon = atan(o.x,o.z)/6.2831853;
  float facing = max(dot(n,-rd),0.);

  float sweep = lat+.5;
  float drawn = smoothstep(sweep-.02,sweep+.02,uWire*1.06-.03);
  float line = max(gridLine(lon,24.,.55), gridLine(lat,12.,.55));
  float wire = line*drawn*(.25+.75*facing);
  vec3 col = vec3(.40,.64,1.)*wire;
  float a = wire*.75;

  float front = sweep+(fbm(o*4.,3)-.45)*.16;
  float solid = smoothstep(front-.006,front+.006,uSolid*1.24-.12);
  float seam = exp(-abs(front-(uSolid*1.24-.12))*46.)*step(.001,uSolid)*step(uSolid,.999);

  if(solid > .001){
    float e = fbm(o*2.3+4.2,uOctaves);
    float land = smoothstep(.485,.505,e);
    float rough = fbm(o*9.,3);
    vec3 sea = mix(vec3(.012,.055,.20),vec3(.03,.17,.44),smoothstep(.30,.50,e));
    vec3 ground = mix(vec3(.085,.15,.235),vec3(.36,.46,.58),smoothstep(.50,.74,e+(rough-.45)*.22));
    ground = mix(ground, vec3(.80,.87,.96), smoothstep(.36,.41,abs(lat)+(rough-.45)*.14));
    /* Relief: slopes that face the sun catch it. */
    vec2 slope = vec2(dFdx(e),dFdy(e))*uRes.y/max(uRadius,1.);
    float light = dot(n,normalize(uSun));
    float relief = 1.+clamp(-dot(slope,normalize(uSun.xy+1e-4))*.2*smoothstep(450.,1250.,uRes.y*uRadius),-.4,.5)*land*step(uRadius,4.);
    float day = smoothstep(-.12,.35,light);
    vec3 surface = mix(sea,ground,land)*(day*1.25*relief+.03);
    vec3 halfway = normalize(normalize(uSun)-rd);
    surface += vec3(.45,.68,1.)*(pow(max(dot(n,halfway),0.),26.)*.10+pow(max(dot(n,halfway),0.),240.)*.28)*(1.-land)*day;
    float c = smoothstep(.49,.68,fbm(o*vec3(2.6,4.4,2.6)+rough*.7+vec3(uTime*.012,0.,uTime*.008),4))*uLife;
    surface = mix(surface, vec3(.80,.87,.97)*(day*1.1+.015), c*.7);
    float cities = pow(vnoise(o*46.),5.)*smoothstep(.42,.62,vnoise(o*7.+3.))*land;
    float spark = pow(vnoise(o*120.),4.);
    cities *= mix(1., pow(vnoise(o*230.),3.)*pow(vnoise(o*410.+9.),2.)*26., smoothstep(3.,8.,uRadius));
    float glow = cities*(2.1+spark*6.);
    /* When the ground dims behind the form, its brightest lights soften the most. */
    glow = mix(log(1.+glow)*.62, glow, smoothstep(.2,1.,uDim));
    surface += vec3(1.,.66,.36)*glow*(1.-day)*uLife*(1.-c*.8)*uDim;
    float rim = pow(1.-facing,3.2);
    surface += vec3(.30,.56,1.)*rim*(.25+day*1.5)*uLife;
    col = mix(col,surface,solid);
    a = max(a,solid);
  }
  col += vec3(.75,.88,1.)*seam*(.3+.7*facing)*1.1;
  a = max(a,min(seam,1.)*.8);
  return vec4(col,a);
}

void main(){
  vec3 rd = rayAt(gl_FragCoord.xy);
  float within = insideMask(gl_FragCoord.xy);
  vec3 col = vec3(0.);
  if(within < 1.){
    col = space(rd);
    if(uPlanet > 0.){
      float miss; vec4 p = planet(rd,miss);
      vec3 sun = normalize(uSun);
      float s = max(dot(rd,sun),0.);
      vec3 warm = vec3(1.,.70,.44);
      float clear = 1.-p.a;
      vec2 q = rd.xy/-rd.z-vec2(sun.x/-min(sun.z,-.05),uLimb);
      float facingSun = step(sun.z,-.05);
      col += (vec3(1.,.95,.88)*smoothstep(.9990,.9997,s)*3.+warm*pow(s,90.)*.9)*clear*uSunPower;
      float outside = max(miss-uRadius,0.)/uRadius;
      float toSun = .5+.5*dot(normalize(rd*dot(rd,uCenter)-uCenter+1e-4),sun);
      vec3 air = mix(vec3(.18,.42,1.),warm,pow(s,14.)*uSunPower*.8);
      col += air*exp(-outside*26.)*clear*uLife*(.12+1.25*toSun*toSun);
      col = mix(col,p.rgb,p.a);
      col += (warm*pow(s,22.)*mix(.08,.34,clear)+vec3(.75,.86,1.)*exp(-abs(q.y)*150.)*exp(-abs(q.x)*2.6)*.75*facingSun)*uSunPower;
    }
  }
  if(within > 0.) col = mix(col,room(rd),within);
  float edge = 0.;
  if(uInside > 0. && uExit <= 0. && length(uCenter) > uRadius){
    float along = dot(rd,uCenter); float miss = length(uCenter-rd*along);
    edge = exp(-abs(miss-uRadius)/uRadius*34.)*step(0.,along);
  }
  if(uExit > 0.) edge = max(edge, exp(-abs(length((gl_FragCoord.xy*2.-uRes)/uRes.y-uExitAt)-uExit)*20.)*min(uExit*4.,1.));
  col += vec3(.62,.80,1.)*edge*.75*uInside;
  col += (hash(vec3(gl_FragCoord.xy,fract(uTime)))-.5)/170.;
  outColor = vec4(col,1.);
}`;

export const particleVertex = /* glsl */ `#version 300 es
precision highp float;
in vec3 s0; in vec3 s1; in vec3 s2; in vec3 s3; in vec3 s4; in vec3 s5; in vec3 s6; in vec4 rnd;
uniform mat4 projectionMatrix;
uniform float uTime; uniform int uFrom; uniform int uTo; uniform float uMix; uniform float uBirth;
uniform float uYaw; uniform float uTilt; uniform float uScale; uniform vec3 uCenter; uniform float uJitter;
uniform vec2 uMouse; uniform float uPull; uniform float uAspect; uniform float uSize; uniform float uDpr;
uniform float uExit; uniform vec2 uExitAt;
uniform float uAlpha; uniform float uHide; uniform float uSignal; uniform float uStream; uniform float uDepth;
out vec4 vColor;

vec3 shape(int i){ return i==0?s0:i==1?s1:i==2?s2:i==3?s3:i==4?s4:i==5?s5:s6; }

void main(){
  float k = clamp((uMix*1.55-rnd.x*.55),0.,1.); k = k*k*(3.-2.*k);
  vec3 a = shape(uFrom), b = shape(uTo);
  vec3 p = mix(a,b,k);
  float mid = 1.-abs(2.*k-1.);
  float spin = mid*(rnd.y-.2)*1.5;
  p.xz = mat2(cos(spin),-sin(spin),sin(spin),cos(spin))*p.xz;
  p += (rnd.yzw-.5)*mid*.55;
  vec3 drift = sin(uTime*(.3+rnd.xyz*.5)+rnd.zwx*40.);
  p += drift*.012;
  p += ((rnd.wzy-.5)*1.7+drift*.2)*uJitter*(.35+rnd.x);

  float stream = uStream*step(p.y,-.1);
  p.y = mix(p.y, -.12-fract((-p.y-.12)/1.15+uTime*.16)*1.15, stream);

  float swept = asin(clamp(p.y/max(length(p),1e-4),-1.,1.))/3.14159265+.5;

  float born = clamp(uBirth*1.7-rnd.w*.7,0.,1.); born = 1.-pow(1.-born,4.);
  p *= born;

  float c=cos(uYaw), s=sin(uYaw); p = vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);
  c=cos(uTilt); s=sin(uTilt); p = vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);
  vec3 n = normalize(p+1e-5);
  vec3 v = p*uScale+uCenter;

  vec4 clip = projectionMatrix*vec4(v,1.);
  vec2 ndc = clip.xy/max(clip.w,.001);
  vec2 d = (uMouse-ndc)*vec2(uAspect,1.);
  float f = exp(-dot(d,d)*7.)*uPull;
  clip.xy += (d*.42+vec2(-d.y,d.x)*.5)*f/vec2(uAspect,1.)*clip.w;
  gl_Position = clip;

  float depth = max(-v.z,.2);
  float big = pow(rnd.z,9.);
  gl_PointSize = clamp(uSize*uDpr*(.75+big*2.6)*(6./depth),1.1*uDpr,20.*uDpr);

  float back = smoothstep(-.05,.12,dot(n,normalize(-v)));
  float hidden = mix(1.,back,uHide);
  float tw = .72+.28*sin(uTime*(.8+rnd.y*2.)+rnd.x*60.);
  float pulse = pow(.5+.5*sin(p.x*3.2-uTime*2.6+rnd.w*.5),10.)*uSignal;
  vec3 ice = vec3(.66,.80,.98), silver = vec3(.93,.96,1.), cobalt = vec3(.20,.42,.98);
  vec3 col = mix(mix(cobalt,ice,smoothstep(0.,.42,rnd.y)),silver,smoothstep(.55,1.,rnd.y));
  col += pulse*vec3(.6,.75,1.)*1.6;
  float nearFade = smoothstep(.25,1.4,depth);
  float alpha = uAlpha*hidden*tw*(.42+big*.6+pulse*.5)*nearFade*smoothstep(0.,.15,uBirth);
  /* The ground forms out of the dust: each grain goes as the surface reaches it. */
  if(uHide > 0.) alpha *= 1.-smoothstep(-.10,-.045,uHide*1.24-.12-swept);
  /* Structures fade with depth so near edges read first. */
  alpha *= mix(1., .3+.95*smoothstep(-.9,.9,p.z), uDepth);
  /* While leaving the sphere, only what is seen through the opening exists. */
  if(uExit > 0.) alpha *= 1.-smoothstep(uExit*.94,uExit,length(ndc*vec2(uAspect,1.)-uExitAt));
  vColor = vec4(col*alpha, 0.);
}`;

export const particleFragment = /* glsl */ `#version 300 es
precision highp float;
in vec4 vColor; out vec4 outColor;
void main(){
  float d = length(gl_PointCoord-.5)*2.;
  float a = smoothstep(1.,.15,d); a *= a;
  outColor = vColor*a;
}`;

export const panelVertex = /* glsl */ `#version 300 es
precision highp float;
in vec2 position; uniform mat4 projectionMatrix;
uniform vec2 uSpan; uniform float uAngle; uniform float uPitch; uniform float uGrow;
out vec2 vUv;
/* The mesh is larger than the picture, to leave room for the light it throws. */
const float MARGIN = 1.7;
void main(){
  vec2 p = position*MARGIN;
  vUv = p*.5+.5;
  float lon = uAngle+p.x*uSpan.x*.5*uGrow, lat = p.y*uSpan.y*.5*uGrow;
  vec3 d = vec3(sin(lon)*cos(lat),sin(lat),-cos(lon)*cos(lat));
  float c=cos(uPitch), s=sin(uPitch);
  d = vec3(d.x,c*d.y-s*d.z,s*d.y+c*d.z);
  gl_Position = projectionMatrix*vec4(d*5.,1.);
}`;

export const panelFragment = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv; uniform sampler2D tMap; uniform float uLoaded; uniform float uActive; uniform float uHover;
uniform vec2 uPointer; uniform vec2 uSpan; uniform float uTime;
out vec4 outColor;
${interior}
void main(){
  float aspect = uSpan.x/uSpan.y;
  vec2 q = abs((vUv-.5)*vec2(aspect,1.))-vec2(aspect,1.)*.5+.035;
  float sd = length(max(q,0.))+min(max(q.x,q.y),0.)-.035;
  float w = max(fwidth(sd),1e-4);
  float shape = 1.-smoothstep(-w,w,sd);
  vec2 away = (vUv-uPointer)*vec2(aspect,1.);
  float r = length(away);
  float ripple = sin(r*26.-uTime*5.)*exp(-r*6.)*uHover*.006;
  vec2 uv = (vUv-.5)*(1.-.035*uHover)+.5+normalize(away+1e-4)*ripple;
  vec3 col = mix(vec3(.02,.05,.13),texture(tMap,uv).rgb,uLoaded);
  col = mix(mix(col,vec3(.012,.026,.07),.62),col,uActive);
  float rim = smoothstep(-.010,-.002,sd);
  col = mix(col,vec3(.55,.74,1.),rim*(.22+.38*uActive));
  /* Each picture lights the wall around it with its own colours. */
  vec2 near = clamp(vUv,.04,.96);
  vec3 light = textureLod(tMap,near,6.).rgb*.5+textureLod(tMap,near,7.).rgb*.5;
  float fall = pow(1.-smoothstep(0.,.34,sd),2.4);
  vec3 glow = light*fall*uLoaded*(.10+.62*uActive+.2*uHover);
  float seen = insideMask(gl_FragCoord.xy);
  outColor = vec4((col*shape+glow*(1.-shape))*seen,shape*seen);
}`;
