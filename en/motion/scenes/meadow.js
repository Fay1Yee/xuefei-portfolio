// Each study relights the same valley, the textured ground and the blades.
// Colours are authored in sRGB. The shader returns linear radiance so the
// normal renderer and the pointer's off-screen particle capture agree.
const looks = {
  // zenith, horizon, cloud shadow, light, deep grass, leaf, sunlit grass
  // followed by contour, stepped tones, pixel sampling and starlight.
  momora:       ['bc9fd6','ffdfd5','d29bb6','fff6dd','463c63','729676','f6dc9d', .08,.00,0,0],
  'flowing-ink':['8aa4a5','e3e0cf','95a7a1','fffbea','162225','53716a','d4d6b8', .87,.12,0,0],
  nio:          ['14589e','9edff6','76b4d8','f6fffe','123547','247e74','b9d77f', .11,.03,0,0],
  wondermates:  ['38afe6','ffecaf','89c7d7','fffbe2','20574f','73b953','fce579', .62,.68,0,0],
  wisp:         ['0b1636','448480','224458','b8e0bb','071e2e','125344','8cc162', .18,.10,0,1],
  felo:         ['e7844a','ffda82','d67c52','fff6c6','55372d','a07c34','ffda61', .12,.06,0,0],
  limiplay:     ['3760da','96d9ff','748bdf','fffbde','164354','4fa456','d3ed59', .15,.90,1,0],
  paytag:       ['5659ac','e8cddc','797fb8','f5edff','212c54','447a89','a3c5b0', .25,.14,0,0],
  'emotion-canvas':['8082dc','ffba8e','82bbdb','fff4be','32356a','3e817c','e5c484', .04,.00,0,0]
};
const rgb = hex => [0,2,4].map(i => parseInt(hex.slice(i,i+2),16)/255);
const ramp = Object.fromEntries(Object.entries(looks).map(([key, swatches]) =>
  [key,swatches.flatMap(v=>typeof v==='string'?rgb(v):v)]));
const channels = ['Zenith','Air','Shade','Light','Deep','Leaf','Tip','Style'];

export function meadowLight(){
  const values = new Float32Array([...ramp.momora, 0, 0]);
  const uniforms = Object.fromEntries(channels.map((name,index) =>
    ['uField'+name,{value:values.subarray(index*3,index*3+(index===7?4:3))}]));
  uniforms.uFieldMix={value:values.subarray(25,27)};
  let previous=null, source, target, start, lastSun;
  // Let the sky bounce off the real desk. Only the two scene lights change,
  // so the printed cards, photos and interface retain their original colours.
  function lightDesk({sun,ambient}){
    if(!sun.current||!ambient.current)return;
    lastSun=sun.current;
    const amount=values[25], night=values[24];
    const key=sun.current.color.set(0xfff5e7);
    const fill=ambient.current.color.set(0xffffff);
    const warmth=amount*(.21+.31*night);
    const bounce=amount*(.24+.33*night);
    for(let k=0;k<3;k++){
      const c='rgb'[k];
      key[c]+=(values[3+k]**2.2-key[c])*warmth;
      fill[c]+=(values[6+k]**2.2-fill[c])*bounce;
    }
    sun.current.intensity=1.35*(1-amount*(.06+.37*night));
    ambient.current.intensity=.65*(1-amount*(.09+.22*night));
  }
  function update(slug, reduce, invalidate, captureKey, lamps){
    const now=performance.now();
    if(slug!==previous){
      previous=slug;
      if(!values[25]&&slug)values.set(ramp[slug]);
      source=values.slice();
      target=source.slice();
      if(slug)target.set(ramp[slug]);
      target[25]=slug?1:0;
      target[26]=slug==='emotion-canvas'?1:0;
      start=now;
    }
    if(!target){
      // The renderer replaces the shadow light at the mobile breakpoint.
      if(slug&&lamps.sun.current!==lastSun)lightDesk(lamps);
      return;
    }
    const x=reduce?1:Math.min(1,(now-start)/(slug?720:540));
    const t=x*x*(3-2*x);
    for(let k=0;k<values.length;k++)values[k]=source[k]+(target[k]-source[k])*t;
    lightDesk(lamps);
    captureKey[0]=values[25];
    captureKey[1]=values[0]+values[4]*.5;
    if(x<1)invalidate();
    else target=null;
  }
  return {uniforms,update};
}

export const meadowGLSL = `
uniform vec3 uFieldZenith,uFieldAir,uFieldShade,uFieldLight;
uniform vec3 uFieldDeep,uFieldLeaf,uFieldTip;
uniform vec4 uFieldStyle;
uniform vec2 uFieldMix;
float fieldHash(vec2 p){
  vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
}
float fieldTones(float n){
  float x=clamp(n,0.,1.)*7.;
  return mix(n,(floor(x)+smoothstep(.40,.60,fract(x)))/7.,uFieldStyle.y);
}
vec3 meadowLight(vec3 raw,vec2 uv,float ground){
  if(uFieldMix.x<=0.)return raw;
  vec3 paint=clamp(raw,0.,1.);
  // The panorama is an untagged colour texture. Mesh lighting is linear.
  if(ground>.5)paint=pow(paint,vec3(.45455));
  float value=dot(paint,vec3(.26,.62,.12));
  float height=clamp((uv.y-.245)*2.5,0.,1.);
  float sky=smoothstep(.242,.309,uv.y+.15*(paint.b-paint.g));
  float clouds=clamp((paint.r-.46+.5*height)*1.27,0.,1.);
  float silver=smoothstep(.41,1.,paint.r);
  vec3 zenith=mix(uFieldAir,uFieldZenith,pow(height,.77));
  vec3 billow=mix(uFieldShade,uFieldLight,fieldTones(silver));
  vec3 air=mix(zenith,billow,fieldTones(smoothstep(.02,.88,clouds)));
  air+=.22*(paint-vec3(value))*vec3(.3,.5,.35);
  air+=uFieldMix.y*.095*cos(uv.x*8.+height*4.+vec3(.4,2.5,4.4));
  if(uFieldStyle.w>.01&&sky>.5){
    vec2 p=uv*vec2(116.,65.);
    float star=smoothstep(.976,1.,fieldHash(floor(p)));
    float core=length((fract(p)-.5)*vec2(1.,.85));
    air+=uFieldStyle.w*star*(1.-smoothstep(.015,.112,core))*(1.-clouds)*height;
  }
  float grass=fieldTones(smoothstep(.12,.88,value-.065*ground));
  vec3 slope=mix(uFieldDeep,uFieldLeaf,smoothstep(.02,.59,grass));
  slope=mix(slope,uFieldTip,smoothstep(.53,1.05,grass));
  // Restore the distant, blue-green folds of the hills and the grass texture.
  float distanceTint=(1.-ground)*smoothstep(.12,.26,uv.y)*smoothstep(-.20,.12,paint.b-paint.g);
  slope=mix(slope,uFieldAir,.52*distanceTint);
  slope+=.27*(paint-vec3(value))*vec3(.38,.47,.31);
  vec3 colour=mix(slope,air,sky);
  float edge=min(.42,1.65*fwidth(value));
  colour*=1.-uFieldStyle.x*edge;
  float grain=fieldHash(floor(gl_FragCoord.xy))-.5;
  colour+=grain*(.018+.037*uFieldStyle.x);
  return mix(raw,pow(clamp(colour,0.,1.),vec3(2.2)),uFieldMix.x);
}
`;

export function lightGrass(shader, uniforms) {
  Object.assign(shader.uniforms,uniforms);
  shader.fragmentShader=meadowGLSL+shader.fragmentShader.replace('#include <opaque_fragment>',
    'outgoingLight=meadowLight(outgoingLight,vec2(0.),1.);\n#include <opaque_fragment>');
}
