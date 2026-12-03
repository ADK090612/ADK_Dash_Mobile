(()=>{function $e(o,e,{omega:d,zeta:f},u){let b=o.x-e;if(f>.9995){let R=o.v+d*b,s=Math.exp(-d*u);o.x=e+(b+R*u)*s,o.v=(o.v-d*R*u)*s}else{let R=d*Math.sqrt(1-f*f),s=(o.v+f*d*b)/R,m=Math.exp(-f*d*u),h=Math.cos(R*u),S=Math.sin(R*u),E=(b*h+s*S)*m;o.x=e+E,o.v=m*R*(s*h-b*S)-f*d*E}let k=Math.max(1,Math.abs(e)),M=Math.abs(o.x-e)<5e-4*k&&Math.abs(o.v)<.005*k;return M&&(o.x=e,o.v=0),!M}var it={amount:3.55,stack:3,select:.45,selectReach:1.6,selectSpread:1.2,selectLeave:.5,reach:1.65,spread:3,hold:.2,riseSpeed:60,fadeSpeed:5.5,spreadSpeed:5,cover:.9,coverUntil:.1,coverFadeSpeed:10,halo:.35},I={line:1,band:.7,depth:.58,fall:1,soft:1,gain:1.8,dim:.65,under:.08,underFull:.24,reach:.55,reachMin:24,reachMax:96,near:.25,mid:.35,far:.4,bounce:.6,tint:1},zt={...it,reach:.7,spread:.7,riseSpeed:24,coverUntil:.5},mo={...it,stack:3.5,hold:.5},hn={...zt,stack:mo.stack,hold:mo.hold},me={on:!0,strength:.3,strengthDark:.16,press:1,size:.9,sizeMin:36,sizeMax:180,rise:.24,riseBounce:.2,fade:.42},wo={press:{omega:16,zeta:.6},hoverX:{omega:17,zeta:.42},hoverY:{omega:12,zeta:.34},dropletOut:{omega:5,zeta:.72},dropletIn:{omega:13,zeta:.7},budBody:{omega:9,zeta:.6},budOut:{omega:10.8,zeta:.75},budIn:{omega:31.46,zeta:1},slide:{omega:14,zeta:.75},drag:{omega:40,zeta:.999}},Q={on:!0,smallUntil:72,smallReach:4,smallReachPerPx:.15,reach:3,reachPerPx:.04,reachMax:10,resistance:.55,follow:.18,followPerPx:5e-4,release:.5,releaseBounce:.42,stretch:.5,stretchPerSpeed:7e-5,stretchPerDrift:5e-5,smallStretchMax:.2,stretchMax:.12,driftIn:12,driftOut:10},Ae={on:!0,reach:1.2,reachMin:2,reachMax:6,light:.07,lightFade:1};function Yo(o){return Ae.on?Math.min(Math.max(Ae.reach*o,Ae.reachMin),Math.max(Ae.reachMin,Ae.reachMax)):0}var Gt=new WeakSet;function po(o,e,d=.55){return e>0?Math.sign(o)*e*(1-1/(Math.abs(o)*d/e+1)):0}var go=(o,e,d)=>o+(e-o)*d,O=(o,e=0,d=1)=>Math.max(e,Math.min(d,o)),Mt=(o,e,d)=>{let f=O((d-o)/(e-o));return f*f*(3-2*f)};var qo=120,bo=["uDrops[0]","uDrops[1]","uDrops[2]","uDrops[3]"],jo=`#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`,Ko=`#version 300 es
precision highp float;
uniform vec2 uSize, uCenter, uHalf, uLightDir;
uniform float uUnit, uDevicePx, uRadius, uBevel, uBodyX, uBand, uFieldRadius;
// The body's four corners, where they differ (GlassLens.corners): top left, top right, bottom
// right, bottom left. uCorners is their radius, uFieldCorners the radius the bend follows at each
// (as uRadius and uFieldRadius, which all four equal on every other glass).
uniform vec4 uCorners, uFieldCorners;
uniform vec3 uDrop;
// More droplets (GlassLens.droplets), four at most: centre, radius, bridge softness.
uniform vec4 uDrops[4];
uniform float uDropCount;
uniform vec4 uBlob;
uniform vec2 uBlobShape, uBlobNeck, uBlobFade;
uniform float uRim, uCaustic, uInner, uTopRefl, uTopBase, uRimWidth, uFresnel;
uniform float uShadow, uShadowSoft, uShadowOffset, uShadowFlush;
uniform float uLightMix, uEdgeClear;
uniform vec3 uSurface, uColor, uBorder;
uniform float uBorderWidth, uBorderAlpha;
// An outline (GlassLens.outline): its colour and opacity, and its width.
uniform vec4 uOutline;
uniform float uOutlineWidth;
uniform sampler2D uBack, uFront;
uniform float uTextured, uRefract, uMag, uDisp, uBlurCenter, uBlurEdge, uBlurShift, uFrost, uFrostBlur, uFrostMix;
uniform float uFrostEdge, uSaturation, uBendCurve, uEdgeBand;
uniform vec2 uRadial;
uniform vec4 uBezel;
uniform float uBezelShine;
uniform vec4 uGlow;
uniform vec2 uGlowHalo;
uniform float uGlowBlob;
uniform vec4 uLight;
uniform vec4 uBlobMat;
uniform vec4 uBlobLine;
uniform vec4 uBlobLook;
// The frost of large glass, worked out beforehand at a fraction of the size (FROST_PASS in the
// engine). uFrostPass.x: 0 = no such picture, the frost is worked out here as ever; 1 = this draw
// is that picture; 2 = this draw reads it. Then how many pixels one of its texels covers each
// way, and 1 / (that x the picture's size), to find a pixel in it.
uniform sampler2D uFrostPic;
uniform vec4 uFrostPass;
// How many halvings smaller the picture of the page was painted (BACK_SKIP in the engine): its
// mip levels are read that many lower.
uniform float uBackSkip;
uniform float uCssPx;
uniform sampler2D uAround;
uniform vec4 uAroundBox;
uniform float uAroundScale, uReach;
uniform vec4 uMirror, uSeen;
uniform vec2 uBounce;
uniform float uFall, uSoft;
uniform vec2 uUnder;
// The glass this one melts into (COHESION), up to four, in this glass's design units. uNear: centre
// (from the lens centre) and half size. uNearShape: corner radius, the radius its bend follows (as
// uFieldRadius), the bridge's softness, bevel. What the two share across the bridge: uNearTint
// (tint colour and how much of it covers clear glass, or the colour of tinted glass), uNearLine
// (rim line colour and opacity), uNearLook (bend, 1 = clear, rim line width, cursor light angle),
// uNearShade (shadow, its softness and offset, its design unit in this glass's), uNearMirror (as
// uMirror.z, uReach and uSoft, and how much it mirrors, \xD7 this glass's) and the light of a press,
// uNearGlow and uNearLight (as uGlow and uLight).
// uNearPair: 1 = that glass's canvas lies over this one's; how joined the two are (0 = apart, 1 =
// the bridge between them has some body: the light of a press on either fills both).
uniform float uNearCount;
uniform vec4 uNear[4], uNearShape[4], uNearTint[4], uNearLine[4], uNearLook[4], uNearShade[4], uNearMirror[4], uNearGlow[4], uNearLight[4];
uniform vec2 uNearPair[4];
// How far the light of a press runs into the glass it reaches before it has faded (\xD7 its half height).
uniform float uNearFade;
out vec4 outColor;

// design units -> texture uv (textures are uploaded flipped: top row at v = 1)
vec2 toUv(vec2 d) {
  vec2 q = d * uUnit;
  return clamp(vec2(q.x / uSize.x, 1.0 - q.y / uSize.y), vec2(0.0005), vec2(0.9995));
}
vec3 backdrop(vec2 st, float lod) {
  vec4 c = textureLod(uBack, st, max(lod - uBackSkip, 0.0));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// What surrounds the glass (GlassLens.reflection), at a point of the canvas in design units and
// blurred over spread. Where the picture is empty, or there is none, it is the surface colour.
vec3 around(vec2 d, float spread) {
  vec2 st = clamp((d - uAroundBox.xy) / uAroundBox.zw, vec2(0.002), vec2(0.998));
  vec4 c = textureLod(uAround, vec2(st.x, 1.0 - st.y), log2(max(spread * uAroundScale, 1.0)));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// Frosted glass: the backdrop under a gaussian blur of deviation sigma (design units),
// gathered from 32 taps on a golden-angle spiral out to 2.5 deviations. Each tap reads a
// mip about as wide as the gap between taps, so the frost stays smooth while the backdrop moves.
vec3 frosted(vec2 p, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    float w = exp(-0.5 * r * r / (sigma * sigma));
    sum += backdrop(toUv(p + r * vec2(cos(a), sin(a))), lod) * w;
    total += w;
  }
  return sum / total;
}
// The sharp bend: the backdrop at p pushed by bend, its colours split slightly.
vec3 bent(vec2 p, vec2 bend, float split, float lod) {
  return vec3(
    backdrop(toUv(p + bend * (1.0 + split)), lod).r,
    backdrop(toUv(p + bend), lod).g,
    backdrop(toUv(p + bend * (1.0 - split)), lod).b);
}
float roundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
// The body: a rounded box with a radius of its own in each corner. (The four distances agree
// where the quadrants meet: away from a corner, a rounded box does not depend on its radius.)
float bodyRect(vec2 p, vec4 r) {
  return roundRect(p, uHalf, p.x < 0.0 ? (p.y < 0.0 ? r.x : r.w) : (p.y < 0.0 ? r.y : r.z));
}
float melt(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
  return mix(a, b, h) - k * h * (1.0 - h);
}
// The glass shape: a pill body, smoothly unioned with a separating droplet.
float bodyShape(vec2 p) {
  float body = bodyRect(p - vec2(uBodyX, 0.0), uCorners);
  if (uDrop.y > 0.0) {
    float d = length(p - vec2(uDrop.x, 0.0)) - uDrop.y;
    float k = max(uDrop.z, 1e-3);
    float h = clamp(0.5 + 0.5 * (d - body) / k, 0.0, 1.0);
    body = mix(d, body, h) - k * h * (1.0 - h);
  }
  // A row of droplets: each melts into the body and the droplets before it, so they leave as a chain.
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uDropCount) break;
    body = melt(length(p - uDrops[i].xy) - uDrops[i].z, body, max(uDrops[i].w, 1e-3));
  }
  return body;
}
// ...and with the optional second box (uBlobShape.y = its bridge softness, 0 = none).
float blobSoft(vec2 p) {
  float k = uBlobShape.y;
  if (uBlobNeck.y > 0.0) {
    float n = (p.x - uBlobNeck.x) / uBlobNeck.y;
    // A peaked falloff: as the softness drops, the bridge thins into a thread before it breaks.
    k *= exp(0.2 - sqrt(n * n + 0.04));
  }
  // On a small body the bridge belongs to the side that faces the second box: towards the far
  // edge the softness fades out (uBlobFade: how much, and how far in), or it raises a ridge there.
  if (uBlobFade.x > 0.0) {
    float back = smoothstep(-uHalf.y, -uHalf.y + 2.0 * uHalf.y * max(uBlobFade.y, 0.01), p.y * sign(uBlob.y));
    k *= mix(1.0, back, uBlobFade.x);
  }
  return max(k, 1e-3);
}
// The glass's own shape: the body, its droplet and its blob.
float selfShape(vec2 p) {
  float s = bodyShape(p);
  if (uBlobShape.y <= 0.0) return s;
  return melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), s, blobSoft(p));
}
// A glass this one melts into (COHESION): a rounded box.
float nearBox(int i, vec2 p) {
  return roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].x);
}
// The shape: its own, melted into every glass within reach.
float shape(vec2 p) {
  float s = selfShape(p);
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    s = melt(nearBox(i, p), s, max(uNearShape[i].z, 1e-3));
  }
  return s;
}
// What casts the drop shadow: the body alone once a blob has a glass of its own.
float caster(vec2 p) {
  return uBlobShape.y > 0.0 && uBlobLine.z > 0.5 ? bodyShape(p) : shape(p);
}
// The body with corners at least as round as the bend is deep (see uBand in main).
float field(vec2 p) {
  float f = bodyRect(p - vec2(uBodyX, 0.0), uFieldCorners);
  if (uBlobShape.y > 0.0) f = melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), f, blobSoft(p));
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    f = melt(roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].y), f, max(uNearShape[i].z, 1e-3));
  }
  return f;
}
// The reference darkens linear colour; on sRGB values the same factor is k^(1/2.2).
float dim(float k) { return pow(clamp(k, 0.0, 1.0), 1.0 / 2.2); }
vec3 dim(vec3 k) { return pow(clamp(k, 0.0, 1.0), vec3(1.0 / 2.2)); }
float height(vec2 p, float bevel) {
  float t = pow(clamp(-shape(p) / bevel, 0.0, 1.0), 1.0 / 1.4);
  return sqrt(1.0 - (1.0 - t) * (1.0 - t));
}
// Radial bend (the SVG card's): towards the centre, strongest at the rim, fading over the
// half size. uRadial is the full bend per axis (design units); uEdgeBand / 0.35 = bendDepth.
float radialRatio(float d) {
  return clamp(1.0 - abs(d) / (min(uHalf.x, uHalf.y) * uEdgeBand / 0.35), 0.0, 1.0);
}
// d = shape(q): the caller has it already.
vec2 radialBend(vec2 q, float d) {
  vec2 c = q - vec2(uBodyX, 0.0);
  float k = pow(radialRatio(d), uBendCurve) * smoothstep(1.5 * uCssPx, -0.5 * uCssPx, d);
  return -c / max(length(c), 1e-4) * k * uRadial;
}
// Frost after the bend: every tap is bent on its own, and taps outside the glass are left
// out (the SVG filter saw nothing beyond the card), so the rim keeps its colour.
vec3 frostedRadial(vec2 q, float dq, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    vec2 t = q + r * vec2(cos(a), sin(a));
    // One shape per tap: it masks the tap and bends it.
    float dt = shape(t);
    float w = exp(-0.5 * r * r / (sigma * sigma)) * step(dt, 0.0);
    sum += backdrop(toUv(uCenter + t + radialBend(t, dt)), lod) * w;
    total += w;
  }
  return total > 1e-4 ? sum / total : backdrop(toUv(uCenter + q + radialBend(q, dq)), lod);
}
// How much of the frost this deep in the glass is read from the picture (0 = worked out here).
// Within four of the picture's texels of the rim it is worked out in full: it changes too fast
// there for a smaller picture. The picture fades in over the inner half of that band.
float frostDeep(float d) {
  if (uFrostPass.x < 1.5) return 0.0;
  float band = 4.0 * uFrostPass.y * uDevicePx;
  return 1.0 - smoothstep(-band, -0.5 * band, d);
}
vec3 frostPicture() {
  return texture(uFrostPic, gl_FragCoord.xy * uFrostPass.zw).rgb;
}

void main() {
  // The frost's own pass draws one texel for every uFrostPass.y pixels each way, and a little
  // past the rim, so that a pixel on the rim finds its neighbours in the picture.
  bool pre = uFrostPass.x > 0.5 && uFrostPass.x < 1.5;
  vec2 fc = pre ? gl_FragCoord.xy * uFrostPass.y : gl_FragCoord.xy;
  float frostReach = pre ? 1.0 + 2.0 * uFrostPass.y * uDevicePx : 1.0;
  vec2 px = vec2(fc.x, uSize.y - fc.y);
  vec2 local = px / uUnit - uCenter;
  float dist = shape(local);

  // Melted into other glass (COHESION), both canvases draw one body: each its own side of the line
  // where the two glasses are as near (side: how much nearer the nearest neighbour is here). What
  // the look depends on is shared across the bridge: a neighbour takes r / (1 + \u03A3 r) of it, none
  // deep in this glass, half on that line, all of it deep in its own glass. Both canvases work out
  // the same values on the line, so it does not show. Without neighbours, each is this glass's own.
  float side = -1.0;
  float share = 1.0;
  float mine = dist;
  float nearTotal = 1.0;
  float nearT[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float nearD[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float scale = 1.0;
  float bevel = uBevel;
  float refract = uRefract;
  float blurShift = uBlurShift;
  float shadowAmount = uShadow;
  float shadowSoft = uShadowSoft;
  float shadowOffset = uShadowOffset;
  float ny = local.y / uHalf.y;
  float nx = (local.x - uBodyX) / uHalf.x;
  float ly = local.y;
  vec2 lightDir = uLightDir;
  vec3 lineColor = uBorder;
  float lineAlpha = step(1e-4, uBorderWidth) * uBorderAlpha;
  float lineWidth = uBorderWidth;
  vec3 mirrorShape = vec3(uMirror.z, uReach, uSoft);
  float glowNear = 0.0;
  float lightNear = 0.0;
  float ownLight = 1.0;
  if (uNearCount > 0.0) {
    mine = selfShape(local);
    float nearest = 1e9;
    float sumScale = 1.0;
    float sumBevel = uBevel;
    float sumRefract = uRefract;
    vec3 sumShadow = vec3(uShadow, uShadowSoft, uShadowOffset);
    vec3 sumPlace = vec3(ny, nx, ly);
    vec2 sumDir = uLightDir;
    vec3 sumLine = uBorder * lineAlpha;
    float sumAlpha = lineAlpha;
    float sumWidth = uBorderWidth * lineAlpha;
    vec3 sumMirror = mirrorShape;
    float apartAll = 0.0;
    float glowJoined = 0.0;
    float lightJoined = 0.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float d = nearBox(i, local);
      nearD[i] = d;
      nearest = min(nearest, d);
      // How far this point has gone over to the neighbour: 0 to 1 across the bridge's softness.
      float t = clamp(0.5 + (mine - d) / max(uNearShape[i].z, 1e-3), 0.0, 1.0);
      nearT[i] = t;
      float r = t / max(1.0 - t, 1e-4);
      nearTotal += r;
      vec4 n = uNear[i];
      sumScale += r * uNearShade[i].w;
      sumBevel += r * uNearShape[i].w;
      sumRefract += r * uNearLook[i].x;
      sumShadow += r * uNearShade[i].xyz;
      sumPlace += r * vec3((local.y - n.y) / n.w, (local.x - n.x) / n.z, local.y - n.y);
      sumDir += r * vec2(cos(uNearLook[i].w), sin(uNearLook[i].w));
      float a = uNearLine[i].w;
      sumLine += r * a * uNearLine[i].rgb;
      sumAlpha += r * a;
      sumWidth += r * a * uNearLook[i].z;
      sumMirror += r * uNearMirror[i].xyz;
      // The light of a press on either glass: shared like the rest while they are apart, and all of
      // it everywhere once they are joined, so it runs on through the whole body.
      // ...fading as it goes deeper into this glass from the line between them, as a reflection would.
      float join = uNearPair[i].y * exp(-max(d - mine, 0.0) / max(uHalf.y * uNearFade, 0.5));
      float apart = r * (1.0 - join);
      apartAll += apart;
      vec2 gd = (local - uNearGlow[i].xy) / max(uNearGlow[i].z, 1.0);
      float glow = uNearGlow[i].w * exp(-dot(gd, gd));
      float light = uNearLight[i].w * max(1.0 - length(local - uNearLight[i].xy) / max(uNearLight[i].z, 1e-3), 0.0);
      glowNear += apart * glow;
      lightNear += apart * light;
      glowJoined += join * glow;
      lightJoined += join * light;
    }
    side = mine - nearest;
    share = clamp(0.5 - side / (4.0 * uDevicePx), 0.0, 1.0);
    // Lengths built into the look (in design units) follow the shared design unit.
    scale = sumScale / nearTotal;
    bevel = sumBevel / nearTotal;
    refract = sumRefract / nearTotal;
    blurShift = uBlurShift + log2(max(scale, 1e-3));
    shadowAmount = sumShadow.x / nearTotal;
    shadowSoft = sumShadow.y / nearTotal;
    shadowOffset = sumShadow.z / nearTotal;
    ny = sumPlace.x / nearTotal;
    nx = sumPlace.y / nearTotal;
    ly = sumPlace.z / nearTotal;
    if (dot(sumDir, sumDir) > 1e-6) lightDir = normalize(sumDir);
    lineAlpha = sumAlpha / nearTotal;
    if (sumAlpha > 1e-4) {
      lineColor = sumLine / sumAlpha;
      lineWidth = sumWidth / sumAlpha;
    }
    mirrorShape = sumMirror / nearTotal;
    glowNear = glowNear / nearTotal + glowJoined;
    lightNear = lightNear / nearTotal + lightJoined;
    ownLight = 1.0 - apartAll / nearTotal;
  }

  // Drop shadow: tight + ambient, kept near the glass, faded before the canvas edge.
  float vFade = smoothstep(-0.1, 0.9, ny) * 0.92 + 0.08;
  // (uShadowFlush: the shadow is whole from the edge on, with no lighter band between it and the glass.)
  float outside = mix(smoothstep(-4.0 * scale, 14.0 * scale, dist), 1.0, uShadowFlush);
  float near = 1.0 - smoothstep(-6.0 * scale, shadowSoft, caster(local - vec2(0.0, shadowOffset)));
  float far = 1.0 - smoothstep(-10.0 * scale, shadowSoft * 1.5, caster(local - vec2(0.0, shadowOffset * 1.6)));
  float border = min(min(px.x, px.y), min(uSize.x - px.x, uSize.y - px.y));
  float sh = clamp((near + far) * shadowAmount * vFade * outside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
  vec4 outsideCol = vec4(0.0, 0.0, 0.0, 1.0 - dim(1.0 - sh));

  // Glow (see below): its strength here. It stays inside the glass unless a halo is asked for
  // (uGlowHalo: 1 = around the body, 2 = around the blob; and how much).
  float glowAt = 0.0;
  if (uGlow.w > 0.0) {
    vec2 gd = (local - uGlow.xy) / max(uGlow.z, 1.0);
    glowAt = uGlow.w * exp(-dot(gd, gd));
    if (uGlowHalo.x > 0.5) {
      // Past that edge it brightens the page the same way: the page's own colour at its
      // brightest, laid over just thick enough to lift the surface colour to L^(1 / (1 + halo)).
      float edgeDist = uGlowHalo.x > 1.5 ? roundRect(local - uBlob.xy, uBlob.zw, uBlobShape.x) : bodyRect(local - vec2(uBodyX, 0.0), uCorners);
      float halo = glowAt * uGlowHalo.y * exp(-max(edgeDist, 0.0) / 28.0) * smoothstep(0.0, 14.0, border);
      float pageL = max(dot(uSurface, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
      float pageMax = max(max(uSurface.r, uSurface.g), uSurface.b);
      float cover = clamp((pow(pageL, 1.0 / (1.0 + halo)) / pageL - 1.0) * pageMax / max(1.0 - pageMax, 1e-3), 0.0, 1.0);
      outsideCol = vec4(uSurface / max(pageMax, 1e-3) * cover, cover + outsideCol.a * (1.0 - cover));
    }
  }

  // Outside the glass the shadow (and the halo) is the whole pixel: about half of every canvas
  // stops here, before the bevel, the bend and the light are worked out.
  float aa = max(fwidth(dist), 1e-4);
  float mask = 1.0 - smoothstep(-aa, aa, dist);
  // Past the line, the neighbour's own canvas draws the body: here only this glass's share of the
  // shadow the two cast together. Along the line the two canvases cross-fade over a few px: the
  // one beneath draws its glass a little past the line, and the one above fades in over it, so
  // what little the two pictures differ by (each blurs its own picture of the page) does not show
  // as a line. cover: how much of the glass this canvas draws here.
  float cover = 1.0;
  if (uNearCount > 0.0) {
    outsideCol *= share;
    float fade = 4.0 * uCssPx;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float s = mine - nearD[i];
      if (uNearPair[i].x > 0.5) cover *= step(s, fade + 2.0 * uDevicePx);
      else cover *= smoothstep(fade, -fade, s);
    }
    if (cover <= 0.0 && !pre) {
      outColor = outsideCol * (1.0 - mask);
      return;
    }
  }
  if (mask <= 0.0 && !pre) {
    outColor = outsideCol;
    return;
  }

  // The lighting belongs to the body. A melted blob takes none of it (no reflection, inner
  // shading, rim light or caustic): its face stays flat, and the light fades out where it begins.
  float lit = 1.0;
  if (uBlobShape.y > 0.0) lit = 1.0 - smoothstep(-2.0, 8.0, bodyRect(local - vec2(uBodyX, 0.0), uCorners));
  // A blob with a glass of its own: its tint, frost and bend take over where the light leaves.
  float own = (1.0 - lit) * uBlobLine.z;
  float frostCover = mix(uFrost, uBlobMat.x, own);
  float frostBlur = mix(uFrostBlur, uBlobMat.y, own);
  float bendCurve = mix(uBendCurve, uBlobMat.z, own);
  float edgeBand = mix(uEdgeBand, uBlobMat.w, own);

  // Surface normal from the bevel height field.
  float e = 1.25 * scale;
  float h = height(local, bevel);
  vec2 grad = vec2(height(local + vec2(e, 0.0), bevel) - h, height(local + vec2(0.0, e), bevel) - h) / e;
  vec3 normal = normalize(vec3(-grad * 42.0 * scale, 1.0));
  float depth = clamp(1.0 - h, 0.0, 1.0);
  float edge = 1.0 - smoothstep(0.0, bevel * edgeBand, -dist);
  vec2 dir = normalize(vec2(shape(local + vec2(e, 0.0)) - dist, shape(local + vec2(0.0, e)) - dist) + 1e-6);

  vec3 glass;
  if (uTextured > 0.5 && uBezel.x > 0.0) {
    // Bezel bend (Glisse's optics, MIT). uBezel: the bevel's width, the pull at the very edge
    // (design units), the zoom, and how far apart the colours are read along the pull.
    // The way in from the rim turns smoothly round each corner: that of a shape whose corners
    // are at least as round as the bevel is wide (the field; see uFieldRadius).
    float fd = field(local);
    vec2 way = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
    float x = clamp(-dist / uBezel.x, 0.0, 1.0);
    float pull = uBezel.y * (1.0 - sqrt((2.0 - x) * x));
    vec2 middle = uCenter + vec2(uBodyX, 0.0);
    vec2 base = middle + (local - vec2(uBodyX, 0.0)) / uBezel.z - way * pull;
    vec2 spread = way * pull * uBezel.w;
    // (Read apart by under a fifth of a device px, the colours are one reading.)
    bool split = dot(spread, spread) * uUnit * uUnit >= 0.04;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted: each colour gathers its own patch, where the weight of its readings lies.
      // (Deep in large glass it is read from the frost's own picture, as on every other bend.)
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) {
        vec3 here = split
          ? vec3(frosted(base + spread * 0.7778, frostBlur).r, frosted(base, frostBlur).g, frosted(base - spread * 0.7778, frostBlur).b)
          : frosted(base, frostBlur);
        frost = mix(here, frost, deep);
      }
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = frost;
    } else if (split) {
      // Seven readings along the bend: red weighted to the far end, blue to the near, green
      // between, each as soft as the readings are apart, so the colours run into each other.
      float wide = max(log2(max(length(spread) * uUnit / 3.0, 1.0)), 0.0);
      vec3 a = backdrop(toUv(base + spread), wide);
      vec3 b = backdrop(toUv(base + spread * 0.6667), wide);
      vec3 c = backdrop(toUv(base + spread * 0.3333), wide);
      vec3 d = backdrop(toUv(base), wide);
      vec3 f = backdrop(toUv(base - spread * 0.3333), wide);
      vec3 g = backdrop(toUv(base - spread * 0.6667), wide);
      vec3 k = backdrop(toUv(base - spread), wide);
      glass = vec3(
        (a.r + b.r * 0.6667 + c.r * 0.3333) * 0.5,
        (b.g * 0.3333 + c.g * 0.6667 + d.g + f.g * 0.6667 + g.g * 0.3333) / 3.0,
        (f.b * 0.3333 + g.b * 0.6667 + k.b) * 0.5);
    } else {
      glass = backdrop(toUv(base), 0.0);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5 && (uRadial.x > 0.0 || uRadial.y > 0.0)) {
    // Radial bend, then frost: the old SVG card's rim.
    float ratio = radialRatio(dist);
    float sharpLod = max(uBlurShift, 0.0);
    if (uFrostBlur > 0.0 && dist < frostReach) {
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frostedRadial(local, dist, uFrostBlur * mix(1.0, uFrostEdge, pow(ratio, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod), frost, uFrostMix) : frost;
    } else {
      glass = bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5) {
    // Refraction: magnify the middle, bend inwards at the rim, split colours slightly.
    // A lens with square corners (uBand > 0) bends deeper than its corner radius. The
    // bend then follows a shape whose corners are at least that round: on the real
    // shape its direction would break along the diagonals. Mask and light keep the real shape.
    float bendEdge = edge;
    vec2 bendDir = dir;
    if (uBand > 0.0) {
      float fd = field(local);
      bendDir = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
      bendEdge = 1.0 - smoothstep(0.0, uBand, -fd);
    }
    vec2 magnified = local / (uMag * h + 1.0);
    vec2 bend = -bendDir * refract * pow(bendEdge, bendCurve);
    float split = uDisp * 0.35 * (1.0 - own);
    float lod = max(mix(uBlurCenter, uBlurEdge, pow(bendEdge, 1.3)) + blurShift, 0.0);
    vec2 at = uCenter + magnified;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted (inside the glass only: outside, nothing of it shows). The frost hides the
      // colour split, so one bent point is enough; uFrostMix lets the sharp bend show through.
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frosted(at + bend, frostBlur * mix(1.0, uFrostEdge, pow(bendEdge, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(at, bend, split, lod), frost, uFrostMix) : frost;
    } else {
      glass = bent(at, bend, split, lod);
    }
    // Vibrancy: what shows through, more (or less) saturated; a blob's own glass has its own.
    float vivid = mix(uSaturation, uBlobLook.w, own);
    if (vivid != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, vivid), 0.0);
  } else {
    // Tinted glass: its own colour in the middle, thinning towards the rim.
    glass = mix(uSurface, uColor, 1.0 - edge * uEdgeClear);
  }

  // (The frost's own pass ends here: where there is no frost, its picture is empty.)
  if (pre) {
    outColor = vec4(0.0);
    return;
  }

  // Top reflection.
  float top = ((1.0 - smoothstep(-0.05, 0.75, ny)) * (1.0 - nx * 0.12) * uTopRefl * 0.6 + uTopBase) * lit;
  vec3 topDim = dim(1.0 - vec3(1.0, 1.0, 0.72) * top);
  glass *= topDim;
  vec3 seenThrough = glass;

  // Frosted resting state: a still lens is the flat highlight colour.
  glass = mix(glass, mix(uColor, uBlobLook.rgb, own), frostCover * step(0.5, uTextured));
  // Melted into a neighbour (COHESION), the glass turns into that one's tint or colour across the
  // bridge. Clear glass beside tinted turns all the way by the line, for the tinted side cannot
  // draw what lies behind: that one keeps its own look, and the clear side meets it there.
  float mirrorShare = 1.0;
  if (uNearCount > 0.0) {
    vec3 sumLook = glass;
    float sumW = 1.0;
    float sumMirrors = 1.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      bool clearNear = uNearLook[i].y > 0.5;
      float t = clearNear == (uTextured > 0.5) ? nearT[i] : (clearNear ? 0.0 : min(1.0, 2.0 * nearT[i]));
      float w = t / max(1.0 - t, 1e-4);
      vec3 look = clearNear ? mix(seenThrough, uNearTint[i].rgb, uNearTint[i].a) : mix(uSurface, uNearTint[i].rgb, 1.0 - edge * uEdgeClear) * topDim;
      sumLook += w * look;
      sumW += w;
      sumMirrors += w * uNearMirror[i].w;
    }
    glass = sumLook / sumW;
    // What it mirrors is shared the same way: towards tinted glass, which mirrors nothing, it fades
    // out. Each canvas mirrors its own picture of the surroundings, so the mirror fades out across
    // the bridge too, to nothing on the line: the middle of one body mirrors nothing anyway.
    mirrorShare = sumMirrors / sumW;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      mirrorShare *= 1.0 - 4.0 * nearT[i] * (1.0 - nearT[i]);
    }
  }

  // Inner shading: just inside the rim, a wide band on the left, a deep ring.
  float up = clamp(-dir.y, 0.0, 1.0);
  float right = clamp(dir.x, 0.0, 1.0);
  float left = clamp(-dir.x, 0.0, 1.0);
  float down = clamp(dir.y, 0.0, 1.0);
  float inner = uInner * lit;
  float innerBand = smoothstep(bevel * -0.19, bevel * -0.024, dist);
  glass *= dim(1.0 - innerBand * (up + left * 0.6 + right * 0.3 + down * 0.15) * inner * 2.2);
  float deepBand = smoothstep(bevel * -0.73, bevel * -0.13, dist);
  glass *= dim(1.0 - deepBand * left * inner * 2.0);
  float hx = (dist + bevel * 0.45) / (bevel * 0.26);
  float ring = exp(-hx * hx);
  glass *= dim(1.0 - ring * (right * 0.9 + up * 0.5 + left * 0.4 + down * 0.3) * inner * 1.5);

  // Rim light + fresnel; leans a little towards the cursor when there is one.
  float fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 6.0);
  float rimW = max(uDevicePx * 1.1, scale) * uRimWidth;
  float rimLine = 1.0 - smoothstep(0.0, rimW * 1.6, abs(dist + rimW * 1.8));
  float fall = exp(-(ly / (30.0 * scale)) * (ly / (30.0 * scale)));
  float studio = right * right * fall * 0.9 + down * down * 0.2 + left * left * 0.55;
  float lightCos = dot(dir, lightDir);
  float facing = clamp(lightCos, 0.0, 1.0);
  float away = clamp(-lightCos, 0.0, 1.0);
  float aimed = facing * facing * 0.9 + away * away * 0.55;
  float lean = uLightMix * 0.4;
  float rimDir = mix(studio, aimed, lean);
  float front = mix(right, facing, lean);
  float back = mix(left, away, lean);
  // What this point of the glass mirrors. The bevel is a curved mirror: its very edge looks far
  // out, the way the rim faces there, and the look shortens with depth, down to nothing at the
  // band's inner end (uMirror.z). So a neighbour's picture is squeezed into the rim, deepest
  // where it is nearest and thinner as the rim turns away from it: a crescent on a round glass,
  // on a pill a band that tapers round the ends. Each point gathers a soft patch of the
  // surroundings (uSoft wide) at three places along its look, so the picture has no hard edge.
  // What the glass lies on is gathered the same way on the rim's inner side, as far in as the
  // look goes out (no further than the glass's shorter half): the mirror shows what differs from
  // that, so a picture the glass lies on is not taken for a neighbour. It counts once it differs
  // from the page's surface by more than a neighbour's colour can reach in through those soft
  // patches (uUnder: from where, and where in full): on a plain page it is the surface itself.
  float into = clamp(-dist / mirrorShape.x, 0.0, 1.0);
  float look = mirrorShape.y * (1.0 - into);
  vec2 rimAt = uCenter + local - dir * dist;
  vec2 across = vec2(-dir.y, dir.x) * mirrorShape.z * 0.7;
  bool mirrors = uMirror.x + uMirror.y > 0.0 && into < 1.0;
  float inside = min(uHalf.x, uHalf.y);
  vec3 seen = vec3(0.0);
  vec3 under = mirrors ? vec3(0.0) : uSurface;
  for (int i = 0; i < 3; i++) {
    float ahead = look * (0.4 + 0.3 * float(i));
    vec2 at = rimAt + dir * ahead;
    seen += (around(at, mirrorShape.z) * 0.4 + around(at + across, mirrorShape.z) * 0.3 + around(at - across, mirrorShape.z) * 0.3) * uSeen[i];
    if (mirrors) {
      vec2 below = rimAt - dir * min(ahead, inside);
      under += (around(below, mirrorShape.z) * 0.4 + around(below + across, mirrorShape.z) * 0.3 + around(below - across, mirrorShape.z) * 0.3) * uSeen[i];
    }
  }
  vec3 lies = abs(under - uSurface);
  under = mix(uSurface, under, smoothstep(uUnder.x, uUnder.y, max(max(lies.r, lies.g), lies.b)));
  // The light is white where it lands; the far side and the bottom are lit by what bounces back
  // from the surroundings, and take their colour (white from anything dark or grey).
  float seenMax = max(max(seen.r, seen.g), seen.b);
  vec3 bounce = mix(vec3(1.0), seen / max(seenMax, 1e-3), smoothstep(0.08, 0.5, seenMax) * uBounce.y);
  vec3 rimCol = mix(vec3(1.0), bounce, down * 0.6);
  rimCol = mix(rimCol, bounce * uBounce.x, back * 0.85);
  glass += rimCol * (rimLine * rimDir * uRim + fresnel * front * uFresnel * step(0.001, uRim)) * lit;

  // Reflection: the rim mirrors what differs from what the glass lies on (the page's surface, or
  // the picture under it). A neighbour of another colour shows on the rim that faces it; a darker
  // one dims it a little. What lies under the glass itself shows through it and is mirrored
  // nowhere: the tint covers the glass to its edge.
  // (uMirror: on the line, in the band inside it, that band's depth, the dimming. uSeen.w: the gain.)
  // much: how far what is seen differs from what is under; hue: that difference at full strength.
  vec3 differs = (seen - under) * uSeen.w;
  float much = max(max(abs(differs.r), abs(differs.g)), abs(differs.b));
  vec3 hue = differs / max(much, 1e-4);
  much = min(much, 1.0);
  // On the rim it is the rim light's own line, no thicker; the band begins inside that line.
  float band = pow(1.0 - into, uFall) * uMirror.y * smoothstep(0.0, rimW * 1.8, -dist);
  float mirror = min(lit * max(rimLine * uMirror.x, band), 1.0) * much * mirrorShare;
  // What it lacks of the colour under the glass is taken out of the glass; then the glass is
  // lifted towards the neighbour's colour: dark glass mirrors it on any page.
  glass *= 1.0 - max(-hue, 0.0) * mirror * uMirror.w;
  glass += max(clamp(under + hue, 0.0, 1.0) - glass, 0.0) * mirror;

  // Glow: light let in at one point, fading smoothly with distance. It brightens whatever glass
  // is near, evenly from the middle to the rim, a melted blob included (the halo is above),
  // unless the light is kept to the body (uGlowBlob: how much of it the blob takes).
  // Melted, the light of a press on a neighbour runs on into this side of the bridge.
  float glassL = max(dot(glass, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
  float glowHere = glowAt * mix(uGlowBlob, 1.0, lit);
  if (uNearCount > 0.0) glowHere = glowHere * ownLight + glowNear;
  glass *= pow(glassL, 1.0 / (1.0 + glowHere)) / glassL;

  // Pointer light (LIGHT): white laid over the glass, strongest where the press landed and falling
  // off evenly to nothing at its radius. (uLight: its centre, its radius, how white.)
  float white = uLight.w > 0.0 ? uLight.w * max(1.0 - length(local - uLight.xy) / max(uLight.z, 1e-3), 0.0) : 0.0;
  if (uNearCount > 0.0) white = white * ownLight + lightNear;
  if (white > 0.0) glass = mix(glass, vec3(1.0), min(white, 1.0));

  // Caustic: warm light gathering inside the bottom edge.
  glass += vec3(1.0, 0.92, 0.86) * smoothstep(0.72, 0.98, depth) * down * uCaustic * lit;

  // Bordered body (outline buttons): a flat line just inside the edge.
  glass = mix(glass, lineColor, smoothstep(-lineWidth - aa, -lineWidth + aa, dist) * lineAlpha);
  // An outline on the very edge, over that line: what is left of the line shows just inside it.
  if (uOutlineWidth > 0.0) glass = mix(glass, uOutline.rgb, smoothstep(-uOutlineWidth - aa, -uOutlineWidth + aa, dist) * uOutline.a);
  // The light on a bezel's rim (Glisse's, as iOS draws it): a line brightest at the very edge
  // and gone 1.22px in, slightly bowed. A light from the upper left lights the left side and the
  // top, its echo the right side and the bottom; it fades out over the corners between and is a
  // little wider on the two it faces.
  if (uBezelShine > 0.0) {
    float toLight = abs(dir.x + dir.y);
    float along = max(-dist, 0.0) / (1.22 * uCssPx * sqrt(max(1.0, toLight)));
    if (along < 1.0) glass = mix(glass, vec3(1.0), uBezelShine * pow(min(1.0, toLight), 1.5) * (1.0 - pow(along, 1.5)));
  }
  // ...and the line of a blob with its own glass, in its own shade.
  glass = mix(glass, vec3(uBlobLine.w), smoothstep(-uBlobLine.x - aa, -uBlobLine.x + aa, dist) * uBlobLine.y * own);
  vec4 col = mix(outsideCol, vec4(clamp(glass, 0.0, 1.0), 1.0), mask * cover);
  // Front layer (selected labels) sits on the frosted pill and fades as the lens clears.
  vec4 fg = texture(uFront, gl_FragCoord.xy / uSize) * mask * cover * uFrost * step(0.5, uTextured);
  outColor = fg + col * (1.0 - fg.a);
}
`;function Jo(){let o=document.createElement("canvas"),e=o.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!e)return null;let d=(t,n)=>{let i=e.createShader(t);return i?(e.shaderSource(i,n),e.compileShader(i),i):null},f=d(e.VERTEX_SHADER,jo),u=d(e.FRAGMENT_SHADER,Ko),b=e.createProgram();if(!f||!u||!b)return null;if(e.attachShader(b,f),e.attachShader(b,u),e.linkProgram(b),!e.getProgramParameter(b,e.LINK_STATUS)){for(let t of[f,u])e.getShaderParameter(t,e.COMPILE_STATUS)||console.warn("[liquid-glass] shader failed to compile",e.getShaderInfoLog(t));return null}e.useProgram(b),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let k=e.getAttribLocation(b,"a");e.enableVertexAttribArray(k),e.vertexAttribPointer(k,2,e.FLOAT,!1,0,0);let M=()=>{let t=document.createElement("canvas");return{canvas:t,ctx:t.getContext("2d")}},R=t=>{e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,t?e.LINEAR_MIPMAP_LINEAR:e.LINEAR)},s=t=>{let n=e.createTexture();return e.bindTexture(e.TEXTURE_2D,n),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4)),R(t),t&&e.generateMipmap(e.TEXTURE_2D),n},m=(t,n,i)=>{let l=n.width,r=n.height;!t.tex||t.w!==l||t.h!==r?(t.tex&&e.deleteTexture(t.tex),t.tex=e.createTexture(),e.bindTexture(e.TEXTURE_2D,t.tex),R(i),e.texStorage2D(e.TEXTURE_2D,i?Math.floor(Math.log2(Math.max(l,r)))+1:1,e.RGBA8,l,r),t.w=l,t.h=r):e.bindTexture(e.TEXTURE_2D,t.tex),e.texSubImage2D(e.TEXTURE_2D,0,0,0,e.RGBA,e.UNSIGNED_BYTE,n),i&&e.generateMipmap(e.TEXTURE_2D)},h=M(),S=M();if(!h.ctx||!S.ctx)return null;let E=12,B=new Map,A=0,N=(t,n)=>{let i=M();return i.canvas.width=t,i.canvas.height=n,i},V=(t,n,i,l)=>{let r=`${t}x${n}|${i}x${l}`,a=B.get(r);if(!a){if(B.size>=E){let c="",v=1/0;for(let[D,g]of B)g.used<v&&([c,v]=[D,g.used]);let L=B.get(c);for(let D of L?[L.back,L.front]:[])D&&(D.canvas.width=D.canvas.height=0);B.delete(c)}B.set(r,a={back:N(t,n),front:null,used:0})}return i&&!a.front&&(a.front=N(i,l)),a.used=++A,a},x={most:2},C=(t,n)=>{let i=t.refraction;if(!i||t.blob?.material||O(i.blurMix??1)<1)return 0;let l=Math.max(0,i.blur??0)*Math.min(1,Math.max(.05,t.tune?.frostEdge??1))*n;return l>0?O(Math.floor(Math.log2(l*.8)-.5),0,x.most):0},j=new Map,w=M();if(!w.ctx)return null;let W=[],_=new Map,X=.5,ae=400,pe=2e3,Z=!1,U=!1,G={back:s(!0),front:s(!1)};e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,G.front),e.activeTexture(e.TEXTURE0);let H=120;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),e.uniform1i(e.getUniformLocation(b,"uBack"),0),e.uniform1i(e.getUniformLocation(b,"uFront"),1),e.uniform1i(e.getUniformLocation(b,"uAround"),2);let se={area:15e4,sigma:5,texel:2.5,most:3};e.uniform1i(e.getUniformLocation(b,"uFrostPic"),3);let ge=e.getUniformLocation(b,"uFrostPass"),Pe=0,z={tex:null,fbo:null,w:0,h:0,broken:!1},Ve=(t,n)=>{if(z.broken)return!1;if(z.tex&&z.w>=t&&z.h>=n)return!0;let i=Math.max(z.w,t),l=Math.max(z.h,n);return z.tex&&e.deleteTexture(z.tex),z.tex=e.createTexture(),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,z.tex),R(!1),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA8,i,l),z.fbo??(z.fbo=e.createFramebuffer()),e.bindFramebuffer(e.FRAMEBUFFER,z.fbo),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,z.tex,0),z.broken=e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE,e.bindFramebuffer(e.FRAMEBUFFER,null),z.w=i,z.h=l,!z.broken},Ye=new Map,qe=t=>(Ye.has(t)||Ye.set(t,e.getUniformLocation(b,t)),Ye.get(t)??null),ye=[],Ce=[],ne=[],p=(t,n,i,l,r)=>{Ce.push(t),ne.push(i===void 0?1:l===void 0?2:r===void 0?3:4),ye.push(n,i??0,l??0,r??0)},$=new Map,Xe=()=>{for(let t=0;t<Ce.length;t++){let n=t*4,i=ye[n],l=ye[n+1],r=ye[n+2],a=ye[n+3],c=$.get(Ce[t]);if(c&&c[0]===i&&c[1]===l&&c[2]===r&&c[3]===a)continue;c?[c[0],c[1],c[2],c[3]]=[i,l,r,a]:$.set(Ce[t],c=[i,l,r,a]);let v=qe(Ce[t]);ne[t]===1?e.uniform1f(v,i):ne[t]===2?e.uniform2f(v,i,l):ne[t]===3?e.uniform3f(v,i,l,r):e.uniform4f(v,i,l,r,a)}},Ge=new WeakMap,J=new Set,ue=window.matchMedia("(prefers-reduced-motion: reduce)"),ke=!1,je=document.createElement("canvas");je.width=je.height=1;let et=je.getContext("2d",{willReadFrequently:!0}),Ao=/^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i,ct=new Map,No=t=>{if(!et)return[1,1,1,1];let n=Ao.test(t)&&!/currentcolor/i.test(t),i=n?ct.get(t):void 0;if(i)return[i[0],i[1],i[2],i[3]];let l=document.createElement("span");l.style.color=t,document.body.appendChild(l);let r=getComputedStyle(l).color;l.remove(),et.clearRect(0,0,1,1),et.fillStyle=r,et.fillRect(0,0,1,1);let[a,c,v,L]=et.getImageData(0,0,1,1).data;return n&&(ct.size>400&&ct.clear(),ct.set(t,[a/255,c/255,v/255,L/255])),[a/255,c/255,v/255,L/255]},re={x:0,y:0,active:!1,moved:!1,mix:0},te={x:0,y:0,over:null,id:-1},Te=new Map,Tt=!1,Me=t=>t.canvas.parentElement,_t=t=>!!t.blob&&Math.abs(te.x-(t.sx-t.bodyX+t.blob.x))<=t.blob.hx&&Math.abs(te.y-(t.sy+t.blob.y))<=t.blob.hy,$t=(t,n)=>{if((Math.abs(te.x-n.sx)>n.hx||Math.abs(te.y-n.sy)>n.hy)&&!_t(n))return!1;if(n.free)return!0;let i=Me(t);return!!i&&te.over instanceof Node&&i.contains(te.over)&&!i.matches(':disabled, [data-disabled], [aria-disabled="true"]')},Po=t=>{let n=Me(t);for(let[i,l]of Te){let r=Me(i);if(i!==t&&!l.free&&i.visible&&n&&r&&r!==n&&n.contains(r)&&$t(i,l))return!1}return!0},Go=(t,n,i)=>{let l=Te.get(t);if(!l)return!1;let r=l.press||l.key,a=me.on&&r?me.press:0;if(i){let c=l.glow.x!==a;return l.glow.x=a,l.glow.v=0,c}return $e(l.glow,a,r?{omega:2*Math.PI/Math.max(me.rise,.01),zeta:O(1-me.riseBounce,.05,1)}:{omega:2*Math.PI/Math.max(me.fade,.01),zeta:1},n)},Vt=":is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])",ze=new Map,Rt=t=>{if(t<=0)return it;if(t>=1)return zt;let n={...it};for(let i of Object.keys(n))n[i]=go(it[i],zt[i],t);return n},Lt=(t,n,i,l)=>{let r=Me(t);if(!r)return null;let a=ze.get(t);a||ze.set(t,a={glow:{x:0,v:0},spread:{x:0,v:0},x:0,y:0,hold:0,level:0,small:0,height:0,by:-1,key:!1,choice:!1});let c=r.getBoundingClientRect();a.glow.x<.08&&(a.spread.x=a.spread.v=0),a.x=n===void 0?0:O(n-(c.left+c.width/2),-c.width/2,c.width/2),a.y=i===void 0?0:O(i-(c.top+c.height/2),-c.height/2,c.height/2),a.choice=!!l,a.height=(l??r).offsetHeight,a.small=l?0:1-Mt(2,2.4,r.offsetWidth/Math.max(a.height,1));let v=Rt(a.small);return a.level=Math.min(Math.max(a.glow.x,0)+(l?v.select:1),v.stack),a.hold=v.hold,oe(),a},zo=(t,n,i)=>{let l=ze.get(t);if(!l)return!1;if(i){let D=l.glow.x!==0;return l.glow.x=l.glow.v=l.spread.x=l.spread.v=l.hold=0,D}let r=l.by!==-1||l.key||l.hold>0,a=l.hold>0;l.hold=Math.max(0,l.hold-n);let c=Rt(l.small),v=$e(l.glow,r?l.level:0,{omega:r?c.riseSpeed:c.fadeSpeed,zeta:1},n),L=$e(l.spread,r||l.glow.x>.004?1:0,{omega:c.spreadSpeed,zeta:1},n);return a||v||L&&l.glow.x>.004},Yt=t=>{let n=ze.get(t);if(!n||n.glow.x<=.004)return;let i=Rt(n.small),l=Math.max(.5,t.grow??1),r=O(n.spread.x),a=n.choice?i.selectReach+i.selectSpread*r:i.reach+i.spread*r;return{x:n.x/l,y:n.y/l,r:n.height*a,amount:Math.max(0,n.glow.x)*i.amount,blob:1}},Re=new Map,qt=t=>{let n=Re.get(t);return n||Re.set(t,n={x:{x:0,v:0},y:{x:0,v:0},by:null,driftX:0,driftY:0,own:null,moved:"",scaled:""}),n},jt=(t,n)=>{let i=t.getBoundingClientRect();return{x:i.left+i.width/2-n.x.x,y:i.top+i.height/2-n.y.x}},Kt=(t,n)=>{n.by=null,t.held=!1},Oo=(t,n,i)=>{let l=Re.get(t);if(!l&&t.grow===void 0)return!1;let r=Me(t);if(!r)return!1;let a=l??qt(t);a.by&&(t.pull!==!0||!Q.on)&&Kt(t,a);let c=1,v=1,L=!1;if(i)a.x.x=a.x.v=a.y.x=a.y.v=a.driftX=a.driftY=0;else if(a.by||a.x.x!==0||a.y.x!==0||a.x.v!==0||a.y.v!==0||a.driftX!==0||a.driftY!==0){let Be=Math.max(r.offsetWidth,1),Se=Math.max(r.offsetHeight,1),de=Math.max(Be,Se),Oe=de<=Q.smallUntil,ot=0,be=0,q=a.by;if(q){let he=jt(r,a),ee=Oe?q.nowX-q.x-(he.x-q.cx):q.nowX-O(q.nowX,he.x-Be/2,he.x+Be/2),xe=Oe?q.nowY-q.y-(he.y-q.cy):q.nowY-O(q.nowY,he.y-Se/2,he.y+Se/2),Je=Oe?Q.smallReach+Q.smallReachPerPx*de:Math.min(Q.reachMax,Q.reach+Q.reachPerPx*de);ot=po(ee,Je,Q.resistance),be=po(xe,Je,Q.resistance),n>0&&(a.driftX+=((he.x-q.lastX)/n-a.driftX)*Math.min(1,n*Q.driftIn),a.driftY+=((he.y-q.lastY)/n-a.driftY)*Math.min(1,n*Q.driftIn)),q.lastX=he.x,q.lastY=he.y}else a.driftX=Math.abs(a.driftX)<1?0:a.driftX*Math.exp(-n*Q.driftOut),a.driftY=Math.abs(a.driftY)<1?0:a.driftY*Math.exp(-n*Q.driftOut);let nt=q?{omega:2*Math.PI/(Q.follow+Q.followPerPx*q.size),zeta:1}:{omega:2*Math.PI/Q.release,zeta:1-Q.releaseBounce},He=$e(a.x,ot,nt,n),wt=$e(a.y,be,nt,n),xt=Oe?Q.smallStretchMax:Q.stretchMax,rt=(he,ee,xe)=>Math.min(xt,Q.stretch*Math.abs(he.x)/ee+Q.stretchPerSpeed*Math.abs(he.v)+Q.stretchPerDrift*Math.abs(xe)),at=rt(a.x,Be,a.driftX),De=rt(a.y,Se,a.driftY);c=(1+at)/Math.sqrt(1+De),v=(1+De)/Math.sqrt(1+at),L=!!q||He||wt||a.driftX!==0||a.driftY!==0}let D=Math.abs(a.x.x)>.01||Math.abs(a.y.x)>.01,g=`${a.x.x.toFixed(3)}px`,P=`${a.y.x.toFixed(3)}px`,F=D?a.own?`calc(${a.own[0]} + ${g}) calc(${a.own[1]??"0px"} + ${P})`:`${g} ${P}`:"",T=t.grow??1,Y=Math.abs(c-1)<1e-4&&Math.abs(v-1)<1e-4,we=Y?T===1?"":T.toFixed(4):`${(T*c).toFixed(5)} ${(T*v).toFixed(5)}`;(F!==a.moved||we!==a.scaled)&&(L=!0),F!==a.moved&&(r.style.translate=a.moved=F),we!==a.scaled&&(r.style.scale=a.scaled=we);let ce=t.pulled??(t.pulled={x:0,y:0,sx:1,sy:1});return ce.x=D?a.x.x:0,ce.y=D?a.y.x:0,ce.sx=Y?1:c,ce.sy=Y?1:v,L},Jt=t=>{let n=re.x-t.screenX,i=re.y-t.screenY,l=Math.hypot(n,i),r=t.cursorLight?re.mix:0;return{aim:r>0&&l>.5?Math.round(Math.atan2(i,n)*(360/Math.PI))*Math.PI/360:-Math.PI/2,mix:r}},Qt=(t,n)=>{let i=me.on&&n.pointerLight!==!1?O(t.glow.x):0;if(i<=0)return null;let l=.2126*n.surface[0]+.7152*n.surface[1]+.0722*n.surface[2],r=t.onBlob&&t.blob?Math.max(t.blob.hx,t.blob.hy):Math.max(n.hx,n.hy),a=O(me.size*2*r,me.sizeMin,Math.max(me.sizeMin,me.sizeMax));return[t.x,t.y,a,i*O(go(me.strengthDark,me.strength,Mt(.25,.6,l)))]},dt=4,Zt=Array.from({length:dt},(t,n)=>["uNear","uNearShape","uNearTint","uNearLine","uNearLook","uNearShade","uNearMirror","uNearGlow","uNearLight"].map(i=>`${i}[${n}]`)),Io=Array.from({length:dt},(t,n)=>`uNearPair[${n}]`),Ke=Zt[0].length*4+2,Bt=t=>t.refraction?t.strength*Math.max(0,t.tune?.mirror??1)*O((1-t.refraction.frost)/.4):0,Uo=t=>{let n=t.reflection?O(t.reflection.height*I.reach,I.reachMin,Math.max(I.reachMin,I.reachMax)):0;return{deep:Math.max(.01,I.depth)*Math.max(1,Math.min(t.hx,t.hy,n||1/0)),reach:Bt(t)>0&&t.reflection?n:0,soft:Math.max(0,I.soft)*n}},Le=new Map,Ct=new Set,ht=!1,Wo=(t,n)=>{let i=Me(t);if(!i||!n||n.width<2||n.height<2)return null;let l=n.scale&&n.scale>0?n.scale:1,r=Math.max(0,Math.min(n.radius,n.hx-.5,n.hy-.5)),a=n.refraction?(n.band??0)*n.unit:0;return{v:t,m:n,host:i,g:l,sx:n.screenX,sy:n.screenY,x:n.screenX+n.bodyX*l,y:n.screenY,hx:Math.max(n.hx,.5*n.unit)*l,hy:Math.max(n.hy,.5*n.unit)*l,r:r*l,fr:Math.min(Math.max(r,a),Math.max(0,Math.min(n.hx,n.hy)-.5))*l,rest:qo*n.unit*l,du:n.unit*l}},Xo=(t,n,i,l,r)=>{let a=1/t.du,c=n.m,v=c.refraction,L=c.border?Math.max(0,c.borderWidth??1):0,D=c.border??c.color;r.push((n.x-t.sx)*a,(n.y-t.sy)*a,n.hx*a,n.hy*a),r.push(n.r*a,n.fr*a,Math.max(i*a,.001),Math.max(c.bevel,2)*n.du*a),r.push(c.color[0],c.color[1],c.color[2],v?O(v.frost):0),r.push(D[0],D[1],D[2],L>0?O(c.borderAlpha??1):0),r.push((v?.refract??0)*n.du*a,v?1:0,L*n.g*a,Jt(c).aim),r.push(c.shadow*c.strength,c.shadowSoftness*n.du*a,c.shadowOffset*n.du*a,n.du*a);let g=Uo(c),P=Bt(t.m);r.push(g.deep*n.g*a,g.reach*n.g*a,g.soft*n.g*a,P>0?Bt(c)/P:0);let F=c.glow??Yt(n.v);F?r.push((n.sx+F.x*n.g-t.sx)*a,(n.sy+F.y*n.g-t.sy)*a,F.r*n.g*a,Math.max(0,F.amount)):r.push(0,0,1,0);let T=Te.get(n.v),Y=T?Qt(T,c):null;Y?r.push((n.sx+Y[0]*n.g-t.sx)*a,(n.sy+Y[1]*n.g-t.sy)*a,Y[2]*n.g*a,Y[3]):r.push(0,0,1,0),r.push(t.host.compareDocumentPosition(n.host)&Node.DOCUMENT_POSITION_FOLLOWING?1:0,l)},Ho=t=>{let n=[],i=new Set;for(let c of J){if(c.button!==!0||!c.visible)continue;i.add(c);let v=t.get(c);v===void 0&&t.set(c,v=c.lens(!1));let L=Wo(c,v);L&&n.push(L)}Ct=i;let l=new Set,r=new Set,a=new Set;for(let c of n){let v=[];for(let F of n){if(F===c||c.host.contains(F.host)||F.host.contains(c.host))continue;let T=Yo(Math.min(c.rest,F.rest));if(T<=0)continue;let Y=Math.max(Math.abs(F.x-c.x)-c.hx-F.hx,Math.abs(F.y-c.y)-c.hy-F.hy),we=T*(1-Mt(.5,1,Y/T));we>.05&&v.push({b:F,gap:Y,k:we,join:(1-Mt(T/4,T/2,Y))*O(Ae.light)})}v.sort((F,T)=>F.gap-T.gap);let L=[],D=[];for(let{b:F,k:T,join:Y}of v.slice(0,dt))Xo(c,F,T,Y,L),D.push(F.host);let g=Le.get(c.v);((g?.length??0)!==L.length||L.some((F,T)=>F!==g[T]))&&l.add(c.v),L.length?(Le.set(c.v,L),a.add(c.v)):Le.delete(c.v);let P=c.v.near??[];(P.length!==D.length||D.some(F=>!P.includes(F)))&&(c.v.near=D.length?D:void 0,r.add(c.v))}for(let c of[...Le.keys()])a.has(c)||(Le.delete(c),l.add(c));return{changed:l,regrouped:r}},Dt=(t,n,i,l)=>{let r=l!==void 0?l:t.lens(n),a=Ge.get(t);if(a||Ge.set(t,a={sent:[],box:""}),!r||r.width<2||r.height<2){t.ctx.clearRect(0,0,t.canvas.width,t.canvas.height),a.sent.length=0;return}let c=`${r.left}|${r.top}|${r.width}|${r.height}`;if(c!==a.box){a.box=c;let y=t.canvas.style;y.left=`${r.left}px`,y.top=`${r.top}px`,y.width=`${r.width}px`,y.height=`${r.height}px`}let v=Math.min(window.devicePixelRatio||1,2),L=Math.max(2,Math.round(r.width*v)),D=Math.max(2,Math.round(r.height*v));(t.canvas.width!==L||t.canvas.height!==D)&&(t.canvas.width=L,t.canvas.height=D,a.sent.length=0);let g=r.unit,P=r.refraction,F=!0,T,Y,we=!!P&&P.paint.length>1,ce=C(r,v);if(P){T=j.get(t),T||j.set(t,T={back:{tex:null,w:0,h:0},front:{tex:null,w:0,h:0},w:0,h:0,skip:0,at:0});let y=performance.now(),fe=T.w===L&&T.h===D&&T.skip===ce;if(F=!i&&fe&&y-T.at<H,!F){let ie=ce?Math.max(2,Math.ceil(L/2**ce)):L,ve=ce?Math.max(2,Math.ceil(D/2**ce)):D,le=V(ie,ve,we?L:0,we?D:0);le.back.ctx.setTransform(1,0,0,1,0,0),le.back.ctx.clearRect(0,0,ie,ve),ce?le.back.ctx.setTransform(ie/r.width,0,0,ve/r.height,0,0):le.back.ctx.setTransform(v,0,0,v,0,0),we&&le.front&&(le.front.ctx.setTransform(1,0,0,1,0,0),le.front.ctx.clearRect(0,0,L,D),le.front.ctx.setTransform(v,0,0,v,0,0)),F=P.paint(le.back.ctx,(le.front??S).ctx)===!1&&fe,F||(Y=le,T.w=L,T.h=D,T.skip=ce,T.at=y)}}ye.length=Ce.length=ne.length=0;let Be=P?O((1-P.frost)/.4):0,Se=r.strength*Math.max(0,r.tune?.mirror??1)*Be,de=Se>.001?r.reflection:void 0;if(n&&r.reflection&&!de){let y=_.get(t);y&&(y.due=!0)}let Oe;if(de){let y=_.get(t);y||_.set(t,y={pic:{tex:null,w:0,h:0},w:0,h:0,at:0,left:0,top:0,reach:0,due:!0,timer:0,busy:!1});let fe=y,ie=O(de.height*I.reach,I.reachMin,Math.max(I.reachMin,I.reachMax)),ve=Math.max(2,Math.ceil((r.width+2*ie)*X)),le=Math.max(2,Math.ceil((r.height+2*ie)*X)),vt=performance.now();if((n||de.live&&i||y.w!==ve||y.h!==le||y.reach!==ie)&&(y.due=!0),y.due&&y.w&&Z&&!de.live&&vt-y.at<pe)y.busy=!0;else if(y.due&&y.w&&vt-y.at<ae)y.timer||(y.timer=window.setTimeout(()=>{fe.timer=0,_.get(t)===fe&&(t.repaint=!0,oe())},ae-(vt-y.at)));else if(y.due){y.due=!1,(w.canvas.width!==ve||w.canvas.height!==le)&&(w.canvas.width=ve,w.canvas.height=le);let yt=w.ctx;yt.setTransform(1,0,0,1,0,0),yt.clearRect(0,0,ve,le),yt.setTransform(X,0,0,X,ie*X,ie*X),de.paint(yt,ie),Oe=y,y.w=ve,y.h=le,y.at=vt,y.left=r.left,y.top=r.top,y.reach=ie,W.push(y),F=!1}p("uAroundBox",(y.left-r.left-y.reach)/g,(y.top-r.top-y.reach)/g,y.w/X/g,y.h/X/g),p("uAroundScale",X*g),p("uReach",ie/g)}else p("uAroundBox",0,0,1,1),p("uAroundScale",1),p("uReach",0);p("uTextured",P?1:0),p("uRefract",P?.refract??0),p("uMag",P?.magnify??0),p("uDisp",P?.dispersion??0),p("uBlurCenter",P?.blurCenter??0),p("uBlurEdge",P?.blurEdge??0),p("uBlurShift",Math.log2(Math.max(g*v/2.27,.001))),p("uFrost",P?.frost??0),p("uBackSkip",ce),p("uFrostBlur",Math.max(0,P?.blur??0)/g),p("uFrostMix",O(P?.blurMix??1));let ot=Math.max(0,P?.radial??0);p("uRadial",ot*window.innerWidth/g,ot*window.innerHeight/g);let be=P?.bezel&&P.bezel.depth>0?P.bezel:void 0;p("uBezel",be?be.depth/g:0,be?be.bend/g:0,be?O(be.zoom??1,.25,8):1,be?Math.max(0,be.split??0):0),p("uBezelShine",be?O(be.shine??0):0),p("uCssPx",1/g),p("uSize",L,D),p("uUnit",g*v),p("uDevicePx",1/(g*v)),p("uCenter",r.cx/g,r.cy/g),p("uHalf",Math.max(r.hx/g,.5),Math.max(r.hy/g,.5));let q=Math.max(0,Math.min(r.radius,r.hx-.5,r.hy-.5)/g);p("uRadius",q);let nt=P?be?be.depth/g:r.band??0:0;p("uBand",nt);let He=y=>Math.min(Math.max(y,nt),Math.max(0,(Math.min(r.hx,r.hy)-.5)/g));p("uFieldRadius",He(q));let[wt,xt,rt,at]=r.corners?r.corners.map(y=>Math.max(0,Math.min(y,r.hx-.5,r.hy-.5)/g)):[q,q,q,q];p("uCorners",wt,xt,rt,at),p("uFieldCorners",He(wt),He(xt),He(rt),He(at)),p("uBodyX",r.bodyX/g),p("uDrop",(r.droplet?.x??0)/g,(r.droplet?.r??0)/g,(r.droplet?.k??0)/g);let De=r.droplets,he=De?Math.min(bo.length,De.length):0;p("uDropCount",he);for(let y=0;y<he;y++)p(bo[y],De[y].x/g,De[y].y/g,De[y].r/g,De[y].k/g);let ee=r.blob;p("uBlob",(ee?.x??0)/g,(ee?.y??0)/g,(ee?.hx??0)/g,(ee?.hy??0)/g),p("uBlobShape",(ee?.r??0)/g,(ee?.k??0)/g),p("uBlobNeck",(ee?.neck?.x??0)/g,(ee?.neck?.w??0)/g),p("uBlobFade",ee?.fade?.amount??0,ee?.fade?.reach??.5);let xe=ee?.material;p("uBlobMat",O(xe?.frost??0),Math.max(0,xe?.blur??0)/g,Math.max(.05,xe?.bendCurve??1.6),.35*Math.max(.05,xe?.bendDepth??1)),p("uBlobLine",Math.max(0,xe?.borderWidth??0)/g,O(xe?.borderAlpha??0),xe?1:0,O(xe?.borderShade??1));let Je=xe?.color??r.color;p("uBlobLook",Je[0],Je[1],Je[2],Math.max(0,xe?.saturation??r.tune?.saturation??1)),p("uBevel",Math.max(r.bevel,2));let Ee=r.tune??{};p("uRim",.55*r.strength*(Ee.rim??1)),p("uCaustic",.08*r.strength*(Ee.caustic??1)),p("uInner",.1*r.strength*(Ee.inner??1)),p("uTopRefl",.3*r.strength*(Ee.reflection??1)),p("uTopBase",.02*r.strength*(Ee.reflection??1)),p("uRimWidth",Math.max(.05,Ee.rimWidth??1)),p("uFresnel",.02*(Ee.fresnel??1));let lo=r.reflection?O(r.reflection.height*I.reach,I.reachMin,Math.max(I.reachMin,I.reachMax)):0,$o=Math.max(.01,I.depth)*Math.max(1,Math.min(r.hx,r.hy,lo||1/0))/g;p("uMirror",O(I.line)*Se,I.band*Se,$o,O(I.dim)),p("uSoft",Math.max(0,I.soft)*lo/g);let At=Math.max(I.near+I.mid+I.far,.001);p("uSeen",I.near/At,I.mid/At,I.far/At,Math.max(0,I.gain)),p("uBounce",Math.max(0,I.bounce),O(I.tint)*Be),p("uFall",Math.max(.05,I.fall)),p("uUnder",Math.max(0,I.under),Math.max(I.under+.001,I.underFull)),p("uBendCurve",Math.max(.05,Ee.bendCurve??1.6)),p("uEdgeBand",.35*Math.max(.05,Ee.bendDepth??1)),p("uSaturation",Math.max(0,Ee.saturation??1)),p("uFrostEdge",Math.max(.05,Ee.frostEdge??1)),p("uShadow",r.shadow*r.strength),p("uShadowSoft",r.shadowSoftness),p("uShadowOffset",r.shadowOffset),p("uShadowFlush",r.shadowFlush?1:0),p("uSurface",...r.surface),p("uColor",...r.color),p("uEdgeClear",r.edgeClear),p("uBorder",...r.border??r.color);let Nt=r.outline&&r.outline.alpha>0?Math.max(0,r.outline.width):0;p("uBorderWidth",r.border?(Math.max(0,r.borderWidth??1)+Nt)/g:0),p("uOutline",...r.outline?.color??r.color,Nt?O(r.outline.alpha):0),p("uOutlineWidth",Nt/g),p("uBorderAlpha",O(r.borderAlpha??1));let{aim:uo,mix:Vo}=Jt(r);p("uLightDir",Math.cos(uo),Math.sin(uo)),p("uLightMix",Vo);let Ie=r.glow??Yt(t);p("uGlow",(Ie?.x??0)/g,(Ie?.y??0)/g,(Ie?.r??0)/g,Math.max(0,Ie?.amount??0)),p("uGlowHalo",Ie?.halo?Ie.halo.around==="blob"&&ee?2:1:0,O(Ie?.halo?.amount??0)),p("uGlowBlob",O(Ie?.blob??1));let K=Te.get(t),_e=r.lightOf&&r.lightOf!==t?Te.get(r.lightOf):void 0;if(_e)K={..._e,x:_e.x+_e.sx-_e.bodyX-r.screenX,y:_e.y+_e.sy-r.screenY};else if(me.on&&r.pointerLight!==!1){if(!K){let fe=Me(t);K={glow:{x:0,v:0},x:0,y:0,press:!1,key:!1,free:!!fe&&getComputedStyle(fe).pointerEvents==="none",sx:0,sy:0,hx:0,hy:0,bodyX:0,blob:null,onBlob:!1},Te.set(t,K)}K.sx=r.screenX+r.bodyX,K.sy=r.screenY,K.hx=r.hx,K.hy=r.hy,K.bodyX=r.bodyX,K.blob=ee?{x:ee.x,y:ee.y,hx:ee.hx,hy:ee.hy}:null;let y=K.press||te.id!==-1&&$t(t,K)&&Po(t);y!==K.press&&(Tt=!0,y&&(K.x=te.x-r.screenX,K.y=te.y-r.screenY,K.onBlob=_t(K)&&(Math.abs(te.x-K.sx)>K.hx||Math.abs(te.y-K.sy)>K.hy))),K.press=y}let st=K?Qt(K,r):null;st?p("uLight",st[0]/g,st[1]/g,st[2]/g,st[3]):p("uLight",0,0,1,0);let Ue=t.button===!0&&Ae.on?Le.get(t):void 0,Pt=Ue?Math.min(dt,Ue.length/Ke):0;p("uNearCount",Pt),Pt&&p("uNearFade",Math.max(.01,Ae.lightFade));for(let y=0;y<Pt;y++){let fe=Zt[y];for(let ie=0;ie<fe.length;ie++){let ve=y*Ke+ie*4;p(fe[ie],Ue[ve],Ue[ve+1],Ue[ve+2],Ue[ve+3])}p(Io[y],Ue[y*Ke+Ke-2],Ue[y*Ke+Ke-1])}if(F&&a.sent.length===ye.length&&ye.every((y,fe)=>y===a.sent[fe]))return;a.sent=ye.slice(),(o.width<L||o.height<D)&&(o.width=Math.max(o.width,L),o.height=Math.max(o.height,D)),e.viewport(0,0,L,D),e.activeTexture(e.TEXTURE0),T&&Y?m(T.back,Y.back.canvas,!0):e.bindTexture(e.TEXTURE_2D,T?.back.tex??G.back),e.activeTexture(e.TEXTURE1),T&&Y?.front&&we?m(T.front,Y.front.canvas,!1):e.bindTexture(e.TEXTURE_2D,we&&T?.front.tex||G.front),e.activeTexture(e.TEXTURE2),Oe?m(Oe.pic,w.canvas,!0):e.bindTexture(e.TEXTURE_2D,de&&_.get(t)?.pic.tex||G.back),Xe();let co=P&&!ee?.material?Math.max(0,P.blur??0)*Math.min(1,Math.max(.05,Ee.frostEdge??1))*v:0,Fe=co>=se.sigma&&4*r.hx*r.hy*v*v>=se.area?Math.min(se.most,Math.floor(co/se.texel)):0,ho=Fe>=2?Math.ceil(L/Fe)+1:0,fo=Fe>=2?Math.ceil(D/Fe)+1:0;if(Fe>=2&&Ve(ho,fo)){let y=1/(Fe*z.w),fe=1/(Fe*z.h);e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,G.front),e.bindFramebuffer(e.FRAMEBUFFER,z.fbo),e.invalidateFramebuffer(e.FRAMEBUFFER,[e.COLOR_ATTACHMENT0]),e.viewport(0,0,ho,fo),e.uniform4f(ge,1,Fe,y,fe),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,L,D),e.bindTexture(e.TEXTURE_2D,z.tex),e.uniform4f(ge,2,Fe,y,fe),Pe=2}else Pe&&(e.uniform4f(ge,0,1,0,0),Pe=0);e.drawArrays(e.TRIANGLES,0,3),t.ctx.clearRect(0,0,L,D),t.ctx.drawImage(o,0,o.height-D,L,D,0,0,L,D),t.drawn?.()},tt=new Set,eo=t=>{let n=!1;for(let i of[...tt])i(t)?n=!0:tt.delete(i);return n},ft=!1,mt=0,to=t=>{let n=mt?Math.min((t-mt)/1e3,.03333333333333333):.016666666666666666;mt=t,ft=eo(n),ft?requestAnimationFrame(to):mt=0},oo=()=>{ft||!tt.size||(ft=!0,requestAnimationFrame(to))},pt=0,gt=0,_o=t=>{if(pt=0,ke)return;let n=gt?Math.min((t-gt)/1e3,1/30):1/60;gt=t;let i=ue.matches,l=re.active&&!i?1:0,r=re.mix;re.mix+=(l-re.mix)*Math.min(1,n*6),Math.abs(re.mix-l)<.002&&(re.mix=l);let a=re.moved||re.mix!==r;re.moved=!1;let c=re.mix!==l;Z=U||c,eo(n)&&(c=Z=!0);let v=Ae.on;if(!v&&Le.size){for(let g of Le.keys())g.near=void 0,g.dirty=!0;Le.clear()}let L=[],D=ht;ht=!1;for(let g of J){let P=g.step(n,i),F=Oo(g,n,i),T=P||F,Y=Go(g,n,i),we=zo(g,n,i),ce=Y||we;(T||ce)&&(c=Z=!0);let Be=v&&g.button===!0;if(Be&&g.visible!==Ct.has(g)&&(D=!0),!g.visible)continue;let Se=g.repaint===!0;if(T||ce||g.dirty||Se||a){let de=g.dirty;g.dirty=!1,g.repaint=!1,Be?L.push({v:g,refresh:de,repaint:T||de||Se}):Dt(g,de,T||de||Se)}}if(v&&(L.length||D)){let g=new Map;for(let T of L)g.set(T.v,T.v.lens(T.refresh));let{changed:P,regrouped:F}=Ho(g);for(let T of L)Dt(T.v,T.refresh,T.repaint||F.has(T.v),g.get(T.v));for(let T of P)T.visible&&!L.some(Y=>Y.v===T)&&Dt(T,!1,F.has(T),g.get(T))}if(Tt&&(c=!0),Tt=!1,c)for(let g of W)g.busy=!0;if(W.length=0,U=c,c)oe();else{pt||(gt=0);let g=!1;for(let[P,F]of _)F.busy&&(F.busy=!1,F.due=!0,F.at=0,P.repaint=!0,g=!0);g&&oe()}},oe=()=>{!pt&&!ke&&(pt=requestAnimationFrame(_o))},bt=()=>{for(let t of J)t.dirty=!0;oe()};window.addEventListener("pointermove",t=>{t.pointerType==="mouse"&&(re.x=t.clientX,re.y=t.clientY,re.active=!0,re.moved=!0,oe())},{passive:!0}),document.documentElement.addEventListener("pointerleave",()=>{re.active=!1,re.moved=!0,oe()}),window.addEventListener("pointerdown",t=>{if(!Q.on||t.button!==0||ue.matches||!(t.target instanceof Node)||Gt.has(t))return;let n=null,i=null;for(let a of J){let c=Me(a);if(!(a.pull!==!0||!c||!c.contains(t.target)||c.matches(':disabled, [data-disabled], [aria-disabled="true"]'))){if(Re.get(a)?.by)return;(!i||i.contains(c))&&(n=a,i=c)}}if(!n||!i)return;let l=qt(n);if(!l.moved){let a=getComputedStyle(i).translate;l.own=!a||a==="none"?null:a.split(" ")}let r=jt(i,l);l.by={id:t.pointerId,x:t.clientX,y:t.clientY,nowX:t.clientX,nowY:t.clientY,cx:r.x,cy:r.y,lastX:r.x,lastY:r.y,size:Math.max(i.offsetWidth,i.offsetHeight)},l.driftX=l.driftY=0,n.held=!0,oe()},{passive:!0,capture:!0}),window.addEventListener("pointermove",t=>{for(let n of Re.values())n.by?.id===t.pointerId&&(n.by.nowX=t.clientX,n.by.nowY=t.clientY,oe())},{passive:!0,capture:!0});let no=t=>{for(let[n,i]of Re)i.by?.id===t.pointerId&&(Kt(n,i),oe())};window.addEventListener("pointerup",no,{passive:!0,capture:!0}),window.addEventListener("pointercancel",no,{passive:!0,capture:!0});let Ft=()=>{re.moved=!0,oe()};window.addEventListener("pointermove",t=>{!me.on||t.pointerId!==te.id||(te.x=t.clientX,te.y=t.clientY,te.over=t.target,Ft())},{passive:!0,capture:!0}),window.addEventListener("pointerdown",t=>{!me.on||t.button!==0||Gt.has(t)||(te.x=t.clientX,te.y=t.clientY,te.over=t.target,te.id=t.pointerId,Ft())},{passive:!0,capture:!0});let ro=t=>{if(t.pointerId===te.id){te.id=-1;for(let n of Te.values())n.press=!1;Ft()}};window.addEventListener("pointerup",ro,{passive:!0,capture:!0}),window.addEventListener("pointercancel",ro,{passive:!0,capture:!0}),window.addEventListener("pointerdown",t=>{if(t.button!==0||Gt.has(t)||!(t.target instanceof Node))return;let n=t.target instanceof Element?t.target.closest(Vt):null,i=n&&!n.matches('[data-disabled], [aria-disabled="true"]')?n:null,l=null,r=null;for(let c of J){let v=Me(c);!v||v.matches(':disabled, [data-disabled], [aria-disabled="true"]')||(c.button===!0?!(c.pressArea??v).contains(t.target):!i||c.choices===!1||!c.visible||!v.contains(i))||(!r||r.contains(v))&&(l=c,r=v)}let a=l&&Lt(l,t.clientX,t.clientY,l.button===!0?void 0:i??void 0);a&&(a.by=t.pointerId)},{passive:!0,capture:!0});let ao=t=>{for(let n of ze.values())n.by===t.pointerId&&(n.by=-1,oe())};window.addEventListener("pointerup",ao,{passive:!0,capture:!0}),window.addEventListener("pointercancel",ao,{passive:!0,capture:!0});let so=t=>{if(t.key!==" "&&t.key!=="Enter")return;let n=t.type==="keydown";if(n&&t.repeat)return;if(!n){for(let v of ze.values())v.key=!1;return oe()}let i=document.activeElement;if(!i)return;let l=i.closest(Vt),r=l&&!l.matches('[data-disabled], [aria-disabled="true"]')?l:null,a=null,c=null;for(let v of J){let L=Me(v);if(!(!L||L.matches(':disabled, [data-disabled], [aria-disabled="true"]')))if(v.button===!0){if(!i.contains(v.canvas))continue;let D=Lt(v);D&&(D.key=!0)}else r&&v.choices!==!1&&v.visible&&L.contains(r)&&(!c||c.contains(L))&&(a=v,c=L)}if(a&&r){let v=r.getBoundingClientRect(),L=Lt(a,v.left+v.width/2,v.top+v.height/2,r);L&&(L.key=!0)}oe()};window.addEventListener("keydown",so,!0),window.addEventListener("keyup",so,!0),window.addEventListener("focusout",()=>{for(let t of ze.values())t.key=!1;oe()},!0);let io=t=>{if(t.key!==" "&&t.key!=="Enter")return;let n=t.type==="keydown";if(n&&(!me.on||t.repeat))return;let i=document.activeElement;for(let[l,r]of Te){let a=n&&!r.free&&!!i&&i.contains(l.canvas);a&&!r.key&&!r.press&&(r.x=r.bodyX,r.y=0),r.key=a}oe()};return window.addEventListener("keydown",io,!0),window.addEventListener("keyup",io,!0),window.addEventListener("focusout",()=>{for(let t of Te.values())t.key=!1;oe()},!0),new MutationObserver(bt).observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme","style"]}),new MutationObserver(bt).observe(document.body,{attributes:!0,attributeFilter:["data-theme"],subtree:!0}),window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",bt),window.addEventListener("resize",bt,{passive:!0}),o.addEventListener("webglcontextlost",()=>{ke=!0;for(let t of J)t.lost(),t.ctx.clearRect(0,0,t.canvas.width,t.canvas.height);for(let[t,n]of Re){let i=Me(t);t.held=!1,i&&n.moved&&(i.style.translate=""),i&&n.scaled&&(i.style.scale="")}Re.clear(),oo(),St=void 0}),{add:t=>{J.add(t),ht=!0,oe()},remove:t=>{J.delete(t),Te.delete(t),ze.delete(t),t.button===!0&&(ht=!0,oe()),Le.delete(t),Ct.delete(t),t.near=void 0;let n=Re.get(t);if(n){Re.delete(t),t.held=!1;let r=Me(t);r&&n.moved&&(r.style.translate=""),r&&n.scaled&&(r.style.scale="")}let i=_.get(t);i&&(_.delete(t),clearTimeout(i.timer),e.deleteTexture(i.pic.tex));let l=j.get(t);l&&(j.delete(t),e.deleteTexture(l.back.tex),e.deleteTexture(l.front.tex))},wake:oe,drive:t=>(tt.add(t),ke?oo():oe(),()=>void tt.delete(t)),resolveColor:No}}var St;function xo(){return typeof window>"u"?null:(St===void 0&&(St=Jo()),St)}var lt=o=>!!o&&o!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(o)&&!/\/\s*0\)$/.test(o);function We(o,e){let d=[],f=0,u=0;for(let b=0;b<o.length;b++){let k=o[b];k==="("?f++:k===")"?f--:k===e&&f===0&&(d.push(o.slice(u,b)),u=b+1)}return d.push(o.slice(u)),d.map(b=>b.trim()).filter(Boolean)}var ut=(o,e)=>o.endsWith("%")?e*parseFloat(o)/100:parseFloat(o)||0;function Qe(o,e){if(!o)return e/2;let d=/^calc\(([-\d.]+)% ([+-]) ([\d.]+)px\)$/.exec(o);return d?e*Number(d[1])/100+(d[2]==="-"?-1:1)*Number(d[3]):/^-?[\d.]/.test(o)?ut(o,e):o==="left"||o==="top"?0:o==="right"||o==="bottom"?e:e/2}function Ut(o,e,d){let[f,u,b,k]=We(o," ");return k?[f==="right"?e-Qe(u,e):Qe(u,e),b==="bottom"?d-Qe(k,d):Qe(k,d)]:((f==="top"||f==="bottom"||u==="left"||u==="right")&&([f,u]=[u,f]),[Qe(f,e),Qe(u,d)])}var vo=new WeakMap;function Ze(o,e=""){let d=vo.get(o);if(d&&d.key===e)return d.ok;let f=!1;try{let u=document.createElement("canvas");u.width=u.height=1;let b=u.getContext("2d",{willReadFrequently:!0});b&&(b.drawImage(o,0,0,1,1),b.getImageData(0,0,1,1),f=!0)}catch{}return vo.set(o,{key:e,ok:f}),f}var Ot=new WeakMap;function Wt(o,e){if(o.complete)return o.naturalWidth>0;if(!e)return!1;let d=Ot.get(o);if(!d){let f=d=new Set;Ot.set(o,f),o.addEventListener("load",()=>{Ot.delete(o),f.forEach(u=>u())},{once:!0})}return d.add(e),!1}var Qo=o=>{try{let e=new URL(o,location.href);return e.protocol==="data:"||e.protocol==="blob:"||e.origin===location.origin}catch{return!1}},Et=new Map;function Lo(o){let e=Et.get(o);return e||(Et.size>200&&Et.clear(),e=new Image,Qo(o)||(e.crossOrigin="anonymous"),e.decoding="async",e.src=o,Et.set(o,e)),e}function yo(o,e,d,f,u,b,k){let M=k.objectFit,R=u.w,s=u.h;if(M!=="fill"){let E=Math.min(u.w/d,u.h/f),B=M==="cover"?Math.max(u.w/d,u.h/f):M==="none"?1:M==="scale-down"?Math.min(1,E):E;R=d*B,s=f*B}let[m,h]=Ut(k.objectPosition,u.w-R,u.h-s),S=b>0||R>u.w+.5||s>u.h+.5;S&&(o.save(),o.beginPath(),o.roundRect(u.x,u.y,u.w,u.h,b),o.clip()),o.drawImage(e,u.x+m,u.y+h,R,s),S&&o.restore()}var Mo=new WeakMap,So=!1;function Zo(o,e,d,f,u,b){if(So)return;let k=`${d}|${b}|${Math.round(f.w)}x${Math.round(f.h)}`,M=Mo.get(e);if(!M||M.key!==k){let R=e.cloneNode(!0),s=[e,...e.querySelectorAll("*")],m=[R,...R.querySelectorAll("*")];s.forEach((S,E)=>{let B=getComputedStyle(S),A=m[E];A.removeAttribute("class"),A.style.fill=B.fill,A.style.stroke=B.stroke,A.style.animation="none"}),R.setAttribute("xmlns","http://www.w3.org/2000/svg"),R.setAttribute("width",String(f.w)),R.setAttribute("height",String(f.h)),R.style.color=d;let h=new Image;h.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(R))}`,M={key:k,image:h},Mo.set(e,M)}Wt(M.image,u)&&(Ze(M.image)?o.drawImage(M.image,f.x,f.y,f.w,f.h):So=!0)}function Eo(o,e){let d=[];for(let f of o){let u=We(f," "),b=[];for(;u.length&&/^-?[\d.]+(%|px)$/.test(u[u.length-1]);)b.unshift(u.pop());if(!u.length)continue;let k=u.join(" ").replace(/currentcolor/gi,e);b.length||d.push({color:k,at:null,px:!1});for(let M of b)d.push({color:k,at:parseFloat(M),px:M.endsWith("px")})}return d.length>1?d:null}function en(o,e){let d=/^url\((['"]?)(.*)\1\)$/.exec(o);if(d)return{kind:"url",src:d[2]};let f=/^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(o);if(!f)return null;let u=!!f[1],b=We(f[3],","),k=b[0]??"",M=k.replace(/\bin\s+[\w-]+(\s+\w+\s+hue)?/i,"").trim(),R=M===""&&k!=="";if(f[2]==="linear"){let B=Math.PI,A="",N=R;if(/^to\s/.test(M)){let x=/top/.test(M)?"t":/bottom/.test(M)?"b":"",C=/left/.test(M)?"l":/right/.test(M)?"r":"";x&&C?A=x+C:B={t:0,r:Math.PI/2,b:Math.PI,l:Math.PI*1.5}[x||C]??Math.PI,N=!0}else if(/^-?[\d.]+(deg|grad|rad|turn)$/.test(M)){let x=parseFloat(M);B=M.endsWith("turn")?x*Math.PI*2:M.endsWith("grad")?x*Math.PI/200:M.endsWith("rad")?x:x*Math.PI/180,N=!0}let V=Eo(N?b.slice(1):b,e);return V&&{kind:"linear",repeating:u,stops:V,angle:B,corner:A}}let s=R||/^(circle|ellipse|closest-|farthest-|at\s|-?[\d.]+(px|%))/.test(M),[m="",h="center"]=s?M.split(/\s*\bat\s+/):[],S=m.match(/-?[\d.]+(px|%)/g)??[],E=Eo(s?b.slice(1):b,e);return E&&{kind:"radial",repeating:u,stops:E,circle:/circle/.test(m)||S.length===1,extent:/(closest|farthest)-(side|corner)/.exec(m)?.[0]??"farthest-corner",size:S,at:h}}var kt=new Map;function tn(o){let e=o.backgroundImage,d=/currentcolor/i.test(e)?`${e}|${o.color}`:e,f=kt.get(d);return f||(kt.size>300&&kt.clear(),f=We(e,",").map(u=>en(u,o.color)),kt.set(d,f)),f}function ko(o){let e=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(o);if(e)return`rgba(${e[1]}, ${e[2]}, ${e[3]}, 0)`;let d=/^([a-z-]+\([^/)]+?)\s*(\/[^)]*)?\)$/.exec(o);return d?`${d[1]} / 0)`:o}function To(o,e,d,f=1){let u=o.map(m=>m.at===null?null:m.px?m.at/Math.max(e,1e-6):m.at/100);u[0]===null&&(u[0]=0),u[u.length-1]===null&&(u[u.length-1]=1);for(let m=1;m<u.length;m++){if(u[m]===null){let h=m;for(;u[h]===null;)h++;let S=u[m-1],E=Math.max(u[h],S);for(let B=m;B<h;B++)u[B]=S+(E-S)*(B-m+1)/(h-m+1)}u[m]=Math.max(u[m],u[m-1])}let b=[];o.forEach((m,h)=>{let S=u[h],E=o[h-1],B=o[h+1],A=!lt(m.color),N=A&&!!E&&lt(E.color),V=A&&!!B&&lt(B.color);N&&b.push([S,ko(E.color)]),V&&b.push([S,ko(B.color)]),!N&&!V&&b.push([S,m.color])});let k=b[0][0],M=b[b.length-1][0],R=M-k;if(d&&R>1e-4){let m=Math.floor(-k/R),h=Math.ceil((f-k)/R)-m;if(h>200)return null;let S=b;b=[];for(let E=m;E<m+h;E++)for(let[B,A]of S)b.push([B+E*R,A]);k+=m*R,M=k+h*R}let s=Math.max(M-k,.02/Math.max(e,1e-6));return{from:k,to:k+s,stops:b.map(([m,h])=>[Math.min(1,Math.max(0,(m-k)/s)),h])}}function on(o,e,d,f){if(e.kind==="linear"){let B=e.angle;if(e.corner){let W=Math.atan2(f,d);B={tr:W,br:Math.PI-W,bl:Math.PI+W,tl:-W}[e.corner]??W}let A=Math.sin(B),N=Math.cos(B),V=Math.abs(d*A)+Math.abs(f*N),x=To(e.stops,V,e.repeating);if(!x)return;let C=W=>d/2+A*V*(W-.5),j=W=>f/2-N*V*(W-.5),w=o.createLinearGradient(C(x.from),j(x.from),C(x.to),j(x.to));for(let[W,_]of x.stops)w.addColorStop(W,_);o.fillStyle=w,o.fillRect(0,0,d,f);return}let[u,b]=Ut(e.at,d,f),k=[Math.abs(u),Math.abs(d-u)],M=[Math.abs(b),Math.abs(f-b)],R=e.extent.startsWith("closest")?Math.min:Math.max,s=R(...k),m=R(...M);if(e.size.length?(s=ut(e.size[0],d),m=e.size[1]?ut(e.size[1],f):s):e.circle?s=m=e.extent.endsWith("corner")?Math.hypot(s,m):R(s,m):e.extent.endsWith("corner")&&(s*=Math.SQRT2,m*=Math.SQRT2),s<.01||m<.01)return;let h=To(e.stops,s,e.repeating,Math.hypot(Math.max(...k)/s,Math.max(...M)/m));if(!h)return;let S=Math.max(0,s*h.from),E=o.createRadialGradient(0,0,S,0,0,Math.max(s*h.to,S+.001));for(let[B,A]of h.stops)E.addColorStop(B,A);o.save(),o.translate(u,b),o.scale(1,m/s),o.fillStyle=E,o.fillRect(-u,-b*s/m,d,f*s/m),o.restore()}function nn(o,e,d,f,u){let b=tn(e),k=We(e.backgroundSize,","),M=We(e.backgroundPosition,","),R=We(e.backgroundRepeat,",");for(let s=b.length-1;s>=0;s--){let m=b[s];if(!m)continue;let h=null,S=d.w,E=d.h;if(m.kind==="url"){if(h=Lo(m.src),!Wt(h,u)||!Ze(h))continue;S=h.naturalWidth,E=h.naturalHeight}let B=k[s%k.length]??"auto";if(B==="cover"||B==="contain"){let U=(B==="cover"?Math.max:Math.min)(d.w/S,d.h/E);S*=U,E*=U}else{let[U="auto",G="auto"]=We(B," "),H=S/E;U!=="auto"&&(S=ut(U,d.w)),G!=="auto"&&(E=ut(G,d.h)),h&&U!=="auto"&&G==="auto"&&(E=S/H),h&&U==="auto"&&G!=="auto"&&(S=E*H)}if(!(S>=.5&&E>=.5))continue;let[A,N]=Ut(M[s%M.length]??"0% 0%",d.w-S,d.h-E),V=R[s%R.length]??"repeat",[x,C=x]=V.split(" "),j=V!=="repeat-y"&&x!=="no-repeat",w=V!=="repeat-x"&&C!=="no-repeat",W=d.x+A,_=d.y+N,X=j?Math.floor((f.x-W)/S):0,ae=j?Math.floor((f.x+f.w-W-.01)/S):0,pe=w?Math.floor((f.y-_)/E):0,Z=w?Math.floor((f.y+f.h-_-.01)/E):0;if(!((ae-X+1)*(Z-pe+1)>400))try{for(let U=pe;U<=Z;U++)for(let G=X;G<=ae;G++)o.save(),o.translate(W+G*S,_+U*E),h?o.drawImage(h,0,0,S,E):on(o,m,S,E),o.restore()}catch{o.restore()}}}function rn(o,e,d,f,u,b,k,M){let R=e.textContent??"",s=R.replace(/\s+/g," ").trim();if(!s)return;M.selectNodeContents(e);let m=[...M.getClientRects()].filter(C=>C.width>.5);if(!m.some(k))return;let h=d.textTransform;h==="uppercase"?s=s.toLocaleUpperCase(b):h==="lowercase"?s=s.toLocaleLowerCase(b):h==="capitalize"&&(s=s.replace(/(^|\s)(\S)/g,(C,j,w)=>j+w.toUpperCase()));let S=d.direction==="rtl";o.font=`${d.fontStyle} ${d.fontWeight} ${d.fontSize} ${d.fontFamily}`,"letterSpacing"in o&&(o.letterSpacing=d.letterSpacing==="normal"?"0px":d.letterSpacing),o.direction=S?"rtl":"ltr",o.textAlign="left",o.fillStyle=d.color,o.textBaseline="alphabetic";let E=o.measureText("Hg\u0130\u015F"),B=E.fontBoundingBoxAscent,A=E.fontBoundingBoxDescent,N=o.measureText(" ").width,V=s.split(" "),x=0;m.forEach((C,j)=>{let w="";if(j===m.length-1)w=V.slice(x).join(" ");else for(;x<V.length;){let X=w?`${w} ${V[x]}`:V[x];if(w&&o.measureText(X).width>C.width+1)break;w=X,x++}if(!w||!k(C))return;let W=j===0&&!S&&/^\s/.test(R)&&C.width-o.measureText(w).width>N*.5?N:0,_=C.top-u+(C.height-(B+A))/2+B;o.fillText(w,C.left-f+W,_)})}var Ne;function an(o,e,d,f){let u=o.getTransform(),b=u.a,k=u.d,M=Math.max(0,Math.floor(e.x*b+u.e)),R=Math.max(0,Math.floor(e.y*k+u.f)),s=Math.min(o.canvas.width,Math.ceil((e.x+e.w)*b+u.e))-M,m=Math.min(o.canvas.height,Math.ceil((e.y+e.h)*k+u.f))-R;if(s<1||m<1)return;let h=Math.ceil(f*b*3);Ne??(Ne=document.createElement("canvas")),Ne.width=s+2*h,Ne.height=m+2*h;let S=Ne.getContext("2d");S&&(S.imageSmoothingEnabled=!1,S.drawImage(o.canvas,M,R,s,m,h,h,s,m),S.drawImage(Ne,h,h,1,m,0,h,h,m),S.drawImage(Ne,h+s-1,h,1,m,h+s,h,h,m),S.drawImage(Ne,0,h,s+2*h,1,0,0,s+2*h,h),S.drawImage(Ne,0,h+m-1,s+2*h,1,0,h+m,s+2*h,h),o.save(),o.beginPath(),o.roundRect(e.x,e.y,e.w,e.h,d),o.clip(),o.setTransform(1,0,0,1,0,0),o.globalAlpha=1,o.clearRect(M,R,s,m),o.filter=`blur(${f*b}px)`,o.drawImage(Ne,M-h,R-h),o.restore())}function sn(o,e){let d=o.position!=="static",f=(d||e)&&o.zIndex!=="auto"&&parseInt(o.zIndex,10)||0;return f?[f<0?0:3,f]:[d||o.opacity!=="1"||o.transform!=="none"||o.filter!=="none"||o.isolation==="isolate"||(o.backdropFilter||"none")!=="none"?2:1,0]}function ln(o,e){if(!o||o==="none")return null;let d=/^path\((?:[a-z-]+\s*,\s*)?["'](.*)["']\)$/s.exec(o);if(d){let A=new Path2D;return A.addPath(new Path2D(d[1]),new DOMMatrix().translate(e.x,e.y)),A}let f=/^inset\((.*)\)$/s.exec(o);if(!f)return null;let[u,b=""]=f[1].split(/\s+round\s+/),k=(A,N)=>A.endsWith("%")?parseFloat(A)/100*N:parseFloat(A)||0,M=u.trim().split(/\s+/),R=k(M[0],e.h),s=k(M[1]??M[0],e.w),m=k(M[2]??M[0],e.h),h=k(M[3]??M[1]??M[0],e.w),S=Math.max(0,e.w-h-s),E=Math.max(0,e.h-R-m),B=new Path2D;return B.roundRect(e.x+h,e.y+R,S,E,Math.min(b?k(b.trim().split(/\s+/)[0],Math.min(S,E)):0,S/2,E/2)),B}var Ro=o=>o.width<=0||o.height<=0||o.width<=1&&o.height<=1,It;function un(o){if(It?.of===o)return It.is;let e;try{e=Intl.getCanonicalLocales(o)[0]}catch{}return It={of:o,is:e},e}function Xt(o,e,d){let{origin:f,region:u,pinnedIn:b,skip:k,onStale:M,cacheKey:R=document.documentElement.className,found:s}=d,m=f.left,h=f.top,S=[],E=x=>!u||x.right>u.left&&x.left<u.right&&x.bottom>u.top&&x.top<u.bottom,B=un(document.documentElement.lang),A=document.createRange(),N=(x,C,j=!1,w=getComputedStyle(x),W)=>{if(k?.(x)||w.display==="none"||w.visibility==="hidden")return;let _=C*Number(w.opacity);if(_<.01)return;if(!j&&x!==e&&(w.position==="fixed"||w.position==="sticky")){S.push({element:x,opacity:C}),s?.pinned.push(x);return}let X=()=>{let U=/flex|grid/.test(w.display),G=[];for(let H of x.childNodes){if(!(H instanceof Element)){G.push({node:H,childStyle:null,layer:1,z:0});continue}let se=getComputedStyle(H),ge;if(se.position!=="fixed"&&se.position!=="sticky"&&se.display!=="contents"&&(ge=H.getBoundingClientRect(),Ro(ge)||!E(ge)))continue;let[Pe,z]=sn(se,U);G.push({node:H,childStyle:se,layer:Pe,z,rect:ge})}G.sort((H,se)=>H.layer-se.layer||H.z-se.z);for(let{node:H,childStyle:se,rect:ge}of G)se?N(H,_,!1,se,ge):H.nodeType===Node.TEXT_NODE&&(o.globalAlpha=_,rn(o,H,w,m,h,B,E,A))};if(w.display==="contents"){X();return}let ae=W??x.getBoundingClientRect();if(Ro(ae)||!E(ae))return;if(s){if(j)s.touched=!0;else if(!s.loose){let U=x.style;s.loose=w.animationName!=="none"||w.backgroundImage!=="none"&&w.backgroundAttachment.includes("fixed")||!!U&&!!(U.transform||U.translate||U.rotate||U.scale)}}let pe={x:ae.left-m,y:ae.top-h,w:ae.width,h:ae.height},Z=ln(w.clipPath,pe);Z&&(o.save(),o.clip(Z));try{V(x,w,ae,pe,_,X)}finally{Z&&o.restore()}},V=(x,C,j,w,W,_)=>{let X=Math.min(parseFloat(C.borderTopLeftRadius)||0,j.width/2,j.height/2),ae=/blur\(([\d.]+)px\)/.exec(C.backdropFilter);ae&&an(o,w,X,Number(ae[1])),o.globalAlpha=W;let pe=C.backgroundClip!=="text";if(pe&&lt(C.backgroundColor)&&(o.beginPath(),o.roundRect(w.x,w.y,w.w,w.h,X),o.fillStyle=C.backgroundColor,o.fill()),pe&&C.backgroundImage!=="none"){let G={...w};u&&(G.x=Math.max(w.x,u.left-m),G.y=Math.max(w.y,u.top-h),G.w=Math.min(w.x+w.w,u.right-m)-G.x,G.h=Math.min(w.y+w.h,u.bottom-h)-G.y);let H=C.backgroundAttachment.includes("fixed")?{x:-m,y:-h,w:innerWidth,h:innerHeight}:w;o.save(),o.beginPath(),o.roundRect(w.x,w.y,w.w,w.h,X),o.clip(),nn(o,C,H,G,M),o.restore()}let Z=parseFloat(C.borderTopWidth)||0;if(Z>0&&C.borderTopStyle!=="none"&&lt(C.borderTopColor)&&(o.beginPath(),o.roundRect(w.x+Z/2,w.y+Z/2,w.w-Z,w.h-Z,Math.max(0,X-Z/2)),o.lineWidth=Z,o.strokeStyle=C.borderTopColor,o.setLineDash(C.borderTopStyle==="dashed"?[4,3]:[]),o.stroke(),o.setLineDash([])),x instanceof SVGSVGElement){Zo(o,x,C.color,w,M,R);return}if(x instanceof HTMLCanvasElement){x.width&&x.height&&Ze(x)&&o.drawImage(x,w.x,w.y,w.w,w.h);return}if(x instanceof HTMLImageElement){let G=x.currentSrc||x.src;if(!G)return;let H=x.complete&&x.naturalWidth&&Ze(x,G)?x:Lo(G);Wt(H,M)&&Ze(H,G)&&yo(o,H,H.naturalWidth,H.naturalHeight,w,X,C);return}if(x instanceof HTMLVideoElement){x.readyState>=2&&x.videoWidth&&Ze(x,x.currentSrc)&&yo(o,x,x.videoWidth,x.videoHeight,w,X,C);return}let U=x!==e&&C.overflow!=="visible"&&x!==document.body&&x!==document.documentElement;U&&(o.save(),o.beginPath(),o.roundRect(w.x,w.y,w.w,w.h,X),o.clip()),_(),U&&o.restore()};N(e,1);for(let x=0;x<S.length;x++){if(b){let C=S[x].element.getBoundingClientRect();if(!(C.right>b.left&&C.left<b.right&&C.bottom>b.top&&C.top<b.bottom))continue}N(S[x].element,S[x].opacity,!0)}o.globalAlpha=1}function Bo(o,e,d,f,u){Xt(o,e,{...u,origin:d,region:{left:d.left-f,top:d.top-f,right:d.left+d.width+f,bottom:d.top+d.height+f}})}var cn="button.action-button:not(.date-stepper-arrow):not(.date-stepper-today),button.home-edit-tool,#setup-form button",dn=".bottom-nav,.theme-picker,#nav-indicator,.theme-picker-indicator",Co=`${cn},${dn}`,Do=matchMedia("(prefers-reduced-motion: reduce)"),Ht=matchMedia("(prefers-contrast: more)");function Fo(){let o=new Map,e=Do.matches||Ht.matches?null:xo(),d=!1,f=0,u=()=>{f++,!(!e||d)&&(d=!0,requestAnimationFrame(()=>{d=!1;for(let{view:s}of o.values())s.visible&&(s.dirty=!0,s.repaint=!0);e.wake()}))},b=new IntersectionObserver(s=>{for(let m of s){let h=o.get(m.target);h&&(h.view.visible=m.isIntersecting,h.view.dirty=!0)}e?.wake()},{rootMargin:"32px"}),k=new ResizeObserver(s=>{for(let m of s){let h=o.get(m.target);h&&(h.view.dirty=!0)}e?.wake()});function M(s){if(o.has(s)||s.matches(".nav-item,.theme-choice")||s.closest("#school-search-results"))return;let m=s.matches("button"),h=s.matches("#nav-indicator,.theme-picker-indicator"),S=s.id==="nav-indicator";if(s.classList.add("glass-control"),m&&s.classList.add("glass-button"),s.matches(".bottom-nav,.theme-picker")||!e)return;s.querySelectorAll(":scope > .glass-canvas").forEach(ne=>ne.remove()),delete s.dataset.glassReady,delete s.dataset.glassTint;let E=document.createElement("canvas");E.className="glass-canvas",E.setAttribute("aria-hidden","true"),E.dataset.glassSkip="";let B=E.getContext("2d");if(!B)return;s.prepend(E);let A=0,N=0,V=0,x=[.15,.18,.24],C=[0,0,0],j=.12,w=!1,W=-1/0,_="",X=-1,ae={x:0,v:0},pe=!1,Z=0,U=!1,G=0,H=0,se=16,ge=()=>{W=-1/0,z.dirty=!0,z.repaint=!0,e.wake()},Pe=ne=>ne===s||ne.hasAttribute("data-glass-skip")||ne.matches(".glass-canvas")||h&&ne.matches(".nav-item,.theme-choice,#nav-indicator,.theme-picker-indicator")||!!z.near?.includes(ne),z={canvas:E,ctx:B,dirty:!0,visible:!1,button:m,pull:m&&!s.matches(".date-stepper-arrow"),step(ne,p){if(p||Ht.matches)return delete s.dataset.glassReady,E.hidden=!0,!1;let $=S?s.classList.contains("dragging")?1:0:pe||z.held?1:0,Xe=$e(ae,$,wo.press,ne),Ge=performance.now(),J=$===1||Xe||Ge<Z;return E.hidden=!1,J&&!U?(clearTimeout(H),z.dirty=!0,W=-1/0):!J&&U&&(G=Ge+200,delete s.dataset.glassReady,H=window.setTimeout(ge,210)),U=J,Xe},lens(ne){if(!s.isConnected||E.hidden||!U&&performance.now()>=G)return null;if(ne){if(A=s.offsetWidth,N=s.offsetHeight,A<2||N<2)return null;let J=getComputedStyle(s);V=Math.min(parseFloat(J.borderTopLeftRadius)||N/2,N/2,A/2),w=document.documentElement.dataset.theme==="light";let ue=e.resolveColor(s.dataset.glassTint||J.backgroundColor);s.dataset.glassTint||(s.dataset.glassTint=J.backgroundColor),x=ue.slice(0,3),j=Math.min(.9,Math.max(h?.12:.08,ue[3])),C=w?[.929,.945,.969]:[.025,.035,.055]}if(A<2||N<2)return null;let p=s.getBoundingClientRect(),$=se,Xe=Math.max(0,Math.min(1.15,ae.x)),Ge=h?Xe*2.5:0;return{left:-$-s.clientLeft,top:-$-s.clientTop,width:A+$*2,height:N+$*2,unit:N/120,cx:$+A/2,cy:$+N/2,hx:A/2,hy:N/2+Ge,radius:V+Ge,bodyX:0,bevel:42+Xe*10,shadow:.045,shadowSoftness:24,shadowOffset:10,strength:1,color:x,surface:C,edgeClear:.2,borderAlpha:0,borderWidth:0,cursorLight:!0,pointerLight:!0,screenX:p.left+p.width/2,screenY:p.top+p.height/2,tune:{rim:0,rimWidth:0,fresnel:.4,saturation:1.1,mirror:.3},reflection:{height:N,live:!1,paint(J,ue){let ke=s.getBoundingClientRect();Bo(J,document.body,{left:ke.left-$,top:ke.top-$,width:A+$*2,height:N+$*2},ue,{skip:Pe,onStale:ge})}},refraction:{refract:h?37:30,magnify:.03,dispersion:.08,blurCenter:.2,blurEdge:.5,frost:j,blur:h?3:5,blurMix:1,paint(J){let ue=s.getBoundingClientRect(),ke=`${Math.round(ue.left)}:${Math.round(ue.top)}:${A}:${N}:${w}`,je=performance.now();if(ke===_&&X===f&&je-W<90)return!1;_=ke,W=je,X=f,J.fillStyle=w?"#edf1f7":"#06090e",J.fillRect(0,0,A+$*2,N+$*2),Xt(J,document.body,{origin:{left:ue.left-$,top:ue.top-$},region:{left:ue.left-$,top:ue.top-$,right:ue.right+$,bottom:ue.bottom+$},skip:Pe,onStale:ge,cacheKey:w?"light":"dark"})}}}},drawn(){U&&!E.hidden&&(s.dataset.glassReady="true")},lost(){delete s.dataset.glassReady,E.hidden=!0}},Ve=h?s.parentElement:s,Ye=()=>{pe=!0,Ve.dataset.glassHeld="",e.wake()},qe=()=>{pe&&(pe=!1,delete Ve.dataset.glassHeld,e.wake())},ye=ne=>{if(ne.target!==s||!["left","width","transform","opacity"].includes(ne.propertyName))return;Z=performance.now()+550;let p=0;e.drive($=>(p+=$,z.dirty=!0,p<.55))},Ce=new MutationObserver(()=>ge());Ce.observe(s,{attributes:!0,attributeFilter:["class","style","aria-pressed"]}),Ve.addEventListener("pointerdown",Ye,{passive:!0}),window.addEventListener("pointerup",qe,{passive:!0}),window.addEventListener("pointercancel",qe,{passive:!0}),s.addEventListener("transitionrun",ye),o.set(s,{view:z,dispose(){clearTimeout(H),e.remove(z),Ce.disconnect(),b.unobserve(s),k.unobserve(s),Ve.removeEventListener("pointerdown",Ye),window.removeEventListener("pointerup",qe),window.removeEventListener("pointercancel",qe),s.removeEventListener("transitionrun",ye),E.remove(),delete s.dataset.glassReady}}),b.observe(s),k.observe(s),e.add(z)}let R=s=>{s instanceof HTMLElement&&s.matches(Co)&&M(s),s.querySelectorAll(Co).forEach(M)};R(document),new MutationObserver(s=>{let m=!1;for(let h of s){for(let S of h.addedNodes)S instanceof Element&&!S.matches(".glass-canvas")&&(R(S),m=!0);h.removedNodes.length&&(m=!0)}for(let[h,S]of o)h.isConnected||(S.dispose(),o.delete(h));m&&u()}).observe(document.body,{childList:!0,subtree:!0}),new MutationObserver(()=>{for(let[s]of o)delete s.dataset.glassTint,delete s.dataset.glassReady;u()}).observe(document.documentElement,{attributes:!0,attributeFilter:["data-theme"]}),document.addEventListener("scroll",u,{passive:!0,capture:!0}),document.addEventListener("click",u),window.addEventListener("resize",u,{passive:!0}),Do.addEventListener("change",u),Ht.addEventListener("change",u),document.fonts?.ready.then(u)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",Fo,{once:!0}):Fo();})();
