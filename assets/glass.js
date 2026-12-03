(()=>{function Ve(o,e,{omega:d,zeta:m},u){let b=o.x-e;if(m>.9995){let T=o.v+d*b,s=Math.exp(-d*u);o.x=e+(b+T*u)*s,o.v=(o.v-d*T*u)*s}else{let T=d*Math.sqrt(1-m*m),s=(o.v+m*d*b)/T,p=Math.exp(-m*d*u),f=Math.cos(T*u),w=Math.sin(T*u),B=(b*f+s*w)*p;o.x=e+B,o.v=p*T*(s*f-b*w)-m*d*B}let E=Math.max(1,Math.abs(e)),S=Math.abs(o.x-e)<5e-4*E&&Math.abs(o.v)<.005*E;return S&&(o.x=e,o.v=0),!S}var rt={amount:3.55,stack:3,select:.45,selectReach:1.6,selectSpread:1.2,selectLeave:.5,reach:1.65,spread:3,hold:.2,riseSpeed:60,fadeSpeed:5.5,spreadSpeed:5,cover:.9,coverUntil:.1,coverFadeSpeed:10,halo:.35},z={line:1,band:.7,depth:.58,fall:1,soft:1,gain:1.8,dim:.65,under:.08,underFull:.24,reach:.55,reachMin:24,reachMax:96,near:.25,mid:.35,far:.4,bounce:.6,tint:1},zt={...rt,reach:.7,spread:.7,riseSpeed:24,coverUntil:.5},mo={...rt,stack:3.5,hold:.5},hn={...zt,stack:mo.stack,hold:mo.hold},fe={on:!0,strength:.3,strengthDark:.16,press:1,size:.9,sizeMin:36,sizeMax:180,rise:.24,riseBounce:.2,fade:.42},wo={press:{omega:16,zeta:.6},hoverX:{omega:17,zeta:.42},hoverY:{omega:12,zeta:.34},dropletOut:{omega:5,zeta:.72},dropletIn:{omega:13,zeta:.7},budBody:{omega:9,zeta:.6},budOut:{omega:10.8,zeta:.75},budIn:{omega:31.46,zeta:1},slide:{omega:14,zeta:.75},drag:{omega:40,zeta:.999}},Q={on:!0,smallUntil:72,smallReach:4,smallReachPerPx:.15,reach:3,reachPerPx:.04,reachMax:10,resistance:.55,follow:.18,followPerPx:5e-4,release:.5,releaseBounce:.42,stretch:.5,stretchPerSpeed:7e-5,stretchPerDrift:5e-5,smallStretchMax:.2,stretchMax:.12,driftIn:12,driftOut:10},Fe={on:!0,reach:1.2,reachMin:2,reachMax:6,light:.07,lightFade:1};function Yo(o){return Fe.on?Math.min(Math.max(Fe.reach*o,Fe.reachMin),Math.max(Fe.reachMin,Fe.reachMax)):0}var Gt=new WeakSet;function po(o,e,d=.55){return e>0?Math.sign(o)*e*(1-1/(Math.abs(o)*d/e+1)):0}var go=(o,e,d)=>o+(e-o)*d,G=(o,e=0,d=1)=>Math.max(e,Math.min(d,o)),yt=(o,e,d)=>{let m=G((d-o)/(e-o));return m*m*(3-2*m)};var qo=120,bo=["uDrops[0]","uDrops[1]","uDrops[2]","uDrops[3]"],jo=`#version 300 es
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
`;function Jo(){let o=document.createElement("canvas"),e=o.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!e)return null;let d=(t,n)=>{let i=e.createShader(t);return i?(e.shaderSource(i,n),e.compileShader(i),i):null},m=d(e.VERTEX_SHADER,jo),u=d(e.FRAGMENT_SHADER,Ko),b=e.createProgram();if(!m||!u||!b)return null;if(e.attachShader(b,m),e.attachShader(b,u),e.linkProgram(b),!e.getProgramParameter(b,e.LINK_STATUS)){for(let t of[m,u])e.getShaderParameter(t,e.COMPILE_STATUS)||console.warn("[liquid-glass] shader failed to compile",e.getShaderInfoLog(t));return null}e.useProgram(b),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let E=e.getAttribLocation(b,"a");e.enableVertexAttribArray(E),e.vertexAttribPointer(E,2,e.FLOAT,!1,0,0);let S=()=>{let t=document.createElement("canvas");return{canvas:t,ctx:t.getContext("2d")}},T=t=>{e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,t?e.LINEAR_MIPMAP_LINEAR:e.LINEAR)},s=t=>{let n=e.createTexture();return e.bindTexture(e.TEXTURE_2D,n),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4)),T(t),t&&e.generateMipmap(e.TEXTURE_2D),n},p=(t,n,i)=>{let l=n.width,r=n.height;!t.tex||t.w!==l||t.h!==r?(t.tex&&e.deleteTexture(t.tex),t.tex=e.createTexture(),e.bindTexture(e.TEXTURE_2D,t.tex),T(i),e.texStorage2D(e.TEXTURE_2D,i?Math.floor(Math.log2(Math.max(l,r)))+1:1,e.RGBA8,l,r),t.w=l,t.h=r):e.bindTexture(e.TEXTURE_2D,t.tex),e.texSubImage2D(e.TEXTURE_2D,0,0,0,e.RGBA,e.UNSIGNED_BYTE,n),i&&e.generateMipmap(e.TEXTURE_2D)},f=S(),w=S();if(!f.ctx||!w.ctx)return null;let B=12,R=new Map,D=0,_=(t,n)=>{let i=S();return i.canvas.width=t,i.canvas.height=n,i},V=(t,n,i,l)=>{let r=`${t}x${n}|${i}x${l}`,a=R.get(r);if(!a){if(R.size>=B){let c="",y=1/0;for(let[F,g]of R)g.used<y&&([c,y]=[F,g.used]);let L=R.get(c);for(let F of L?[L.back,L.front]:[])F&&(F.canvas.width=F.canvas.height=0);R.delete(c)}R.set(r,a={back:_(t,n),front:null,used:0})}return i&&!a.front&&(a.front=_(i,l)),a.used=++D,a},x={most:2},C=(t,n)=>{let i=t.refraction;if(!i||t.blob?.material||G(i.blurMix??1)<1)return 0;let l=Math.max(0,i.blur??0)*Math.min(1,Math.max(.05,t.tune?.frostEdge??1))*n;return l>0?G(Math.floor(Math.log2(l*.8)-.5),0,x.most):0},X=new Map,v=S();if(!v.ctx)return null;let U=[],$=new Map,I=.5,ee=400,ve=2e3,Y=!1,W=!1,P={back:s(!0),front:s(!1)};e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,P.front),e.activeTexture(e.TEXTURE0);let H=120;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),e.uniform1i(e.getUniformLocation(b,"uBack"),0),e.uniform1i(e.getUniformLocation(b,"uFront"),1),e.uniform1i(e.getUniformLocation(b,"uAround"),2);let te={area:15e4,sigma:5,texel:2.5,most:3};e.uniform1i(e.getUniformLocation(b,"uFrostPic"),3);let ye=e.getUniformLocation(b,"uFrostPass"),me=0,O={tex:null,fbo:null,w:0,h:0,broken:!1},it=(t,n)=>{if(O.broken)return!1;if(O.tex&&O.w>=t&&O.h>=n)return!0;let i=Math.max(O.w,t),l=Math.max(O.h,n);return O.tex&&e.deleteTexture(O.tex),O.tex=e.createTexture(),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,O.tex),T(!1),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA8,i,l),O.fbo??(O.fbo=e.createFramebuffer()),e.bindFramebuffer(e.FRAMEBUFFER,O.fbo),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,O.tex,0),O.broken=e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE,e.bindFramebuffer(e.FRAMEBUFFER,null),O.w=i,O.h=l,!O.broken},Ne=new Map,lt=t=>(Ne.has(t)||Ne.set(t,e.getUniformLocation(b,t)),Ne.get(t)??null),Me=[],oe=[],pe=[],h=(t,n,i,l,r)=>{oe.push(t),pe.push(i===void 0?1:l===void 0?2:r===void 0?3:4),Me.push(n,i??0,l??0,r??0)},Pe=new Map,Xe=()=>{for(let t=0;t<oe.length;t++){let n=t*4,i=Me[n],l=Me[n+1],r=Me[n+2],a=Me[n+3],c=Pe.get(oe[t]);if(c&&c[0]===i&&c[1]===l&&c[2]===r&&c[3]===a)continue;c?[c[0],c[1],c[2],c[3]]=[i,l,r,a]:Pe.set(oe[t],c=[i,l,r,a]);let y=lt(oe[t]);pe[t]===1?e.uniform1f(y,i):pe[t]===2?e.uniform2f(y,i,l):pe[t]===3?e.uniform3f(y,i,l,r):e.uniform4f(y,i,l,r,a)}},le=new WeakMap,J=new Set,Ge=window.matchMedia("(prefers-reduced-motion: reduce)"),He=!1,kt=document.createElement("canvas");kt.width=kt.height=1;let Je=kt.getContext("2d",{willReadFrequently:!0}),Ao=/^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i,ut=new Map,No=t=>{if(!Je)return[1,1,1,1];let n=Ao.test(t)&&!/currentcolor/i.test(t),i=n?ut.get(t):void 0;if(i)return[i[0],i[1],i[2],i[3]];let l=document.createElement("span");l.style.color=t,document.body.appendChild(l);let r=getComputedStyle(l).color;l.remove(),Je.clearRect(0,0,1,1),Je.fillStyle=r,Je.fillRect(0,0,1,1);let[a,c,y,L]=Je.getImageData(0,0,1,1).data;return n&&(ut.size>400&&ut.clear(),ut.set(t,[a/255,c/255,y/255,L/255])),[a/255,c/255,y/255,L/255]},ae={x:0,y:0,active:!1,moved:!1,mix:0},ne={x:0,y:0,over:null,id:-1},Te=new Map,Tt=!1,Se=t=>t.canvas.parentElement,_t=t=>!!t.blob&&Math.abs(ne.x-(t.sx-t.bodyX+t.blob.x))<=t.blob.hx&&Math.abs(ne.y-(t.sy+t.blob.y))<=t.blob.hy,$t=(t,n)=>{if((Math.abs(ne.x-n.sx)>n.hx||Math.abs(ne.y-n.sy)>n.hy)&&!_t(n))return!1;if(n.free)return!0;let i=Se(t);return!!i&&ne.over instanceof Node&&i.contains(ne.over)&&!i.matches(':disabled, [data-disabled], [aria-disabled="true"]')},Po=t=>{let n=Se(t);for(let[i,l]of Te){let r=Se(i);if(i!==t&&!l.free&&i.visible&&n&&r&&r!==n&&n.contains(r)&&$t(i,l))return!1}return!0},Go=(t,n,i)=>{let l=Te.get(t);if(!l)return!1;let r=l.press||l.key,a=fe.on&&r?fe.press:0;if(i){let c=l.glow.x!==a;return l.glow.x=a,l.glow.v=0,c}return Ve(l.glow,a,r?{omega:2*Math.PI/Math.max(fe.rise,.01),zeta:G(1-fe.riseBounce,.05,1)}:{omega:2*Math.PI/Math.max(fe.fade,.01),zeta:1},n)},Vt=":is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])",ze=new Map,Rt=t=>{if(t<=0)return rt;if(t>=1)return zt;let n={...rt};for(let i of Object.keys(n))n[i]=go(rt[i],zt[i],t);return n},Lt=(t,n,i,l)=>{let r=Se(t);if(!r)return null;let a=ze.get(t);a||ze.set(t,a={glow:{x:0,v:0},spread:{x:0,v:0},x:0,y:0,hold:0,level:0,small:0,height:0,by:-1,key:!1,choice:!1});let c=r.getBoundingClientRect();a.glow.x<.08&&(a.spread.x=a.spread.v=0),a.x=n===void 0?0:G(n-(c.left+c.width/2),-c.width/2,c.width/2),a.y=i===void 0?0:G(i-(c.top+c.height/2),-c.height/2,c.height/2),a.choice=!!l,a.height=(l??r).offsetHeight,a.small=l?0:1-yt(2,2.4,r.offsetWidth/Math.max(a.height,1));let y=Rt(a.small);return a.level=Math.min(Math.max(a.glow.x,0)+(l?y.select:1),y.stack),a.hold=y.hold,re(),a},zo=(t,n,i)=>{let l=ze.get(t);if(!l)return!1;if(i){let F=l.glow.x!==0;return l.glow.x=l.glow.v=l.spread.x=l.spread.v=l.hold=0,F}let r=l.by!==-1||l.key||l.hold>0,a=l.hold>0;l.hold=Math.max(0,l.hold-n);let c=Rt(l.small),y=Ve(l.glow,r?l.level:0,{omega:r?c.riseSpeed:c.fadeSpeed,zeta:1},n),L=Ve(l.spread,r||l.glow.x>.004?1:0,{omega:c.spreadSpeed,zeta:1},n);return a||y||L&&l.glow.x>.004},Yt=t=>{let n=ze.get(t);if(!n||n.glow.x<=.004)return;let i=Rt(n.small),l=Math.max(.5,t.grow??1),r=G(n.spread.x),a=n.choice?i.selectReach+i.selectSpread*r:i.reach+i.spread*r;return{x:n.x/l,y:n.y/l,r:n.height*a,amount:Math.max(0,n.glow.x)*i.amount,blob:1}},Re=new Map,qt=t=>{let n=Re.get(t);return n||Re.set(t,n={x:{x:0,v:0},y:{x:0,v:0},by:null,driftX:0,driftY:0,own:null,moved:"",scaled:""}),n},jt=(t,n)=>{let i=t.getBoundingClientRect();return{x:i.left+i.width/2-n.x.x,y:i.top+i.height/2-n.y.x}},Kt=(t,n)=>{n.by=null,t.held=!1},Oo=(t,n,i)=>{let l=Re.get(t);if(!l&&t.grow===void 0)return!1;let r=Se(t);if(!r)return!1;let a=l??qt(t);a.by&&(t.pull!==!0||!Q.on)&&Kt(t,a);let c=1,y=1,L=!1;if(i)a.x.x=a.x.v=a.y.x=a.y.v=a.driftX=a.driftY=0;else if(a.by||a.x.x!==0||a.y.x!==0||a.x.v!==0||a.y.v!==0||a.driftX!==0||a.driftY!==0){let Be=Math.max(r.offsetWidth,1),Ee=Math.max(r.offsetHeight,1),ce=Math.max(Be,Ee),Oe=ce<=Q.smallUntil,Ze=0,ge=0,j=a.by;if(j){let de=jt(r,a),Z=Oe?j.nowX-j.x-(de.x-j.cx):j.nowX-G(j.nowX,de.x-Be/2,de.x+Be/2),we=Oe?j.nowY-j.y-(de.y-j.cy):j.nowY-G(j.nowY,de.y-Ee/2,de.y+Ee/2),qe=Oe?Q.smallReach+Q.smallReachPerPx*ce:Math.min(Q.reachMax,Q.reach+Q.reachPerPx*ce);Ze=po(Z,qe,Q.resistance),ge=po(we,qe,Q.resistance),n>0&&(a.driftX+=((de.x-j.lastX)/n-a.driftX)*Math.min(1,n*Q.driftIn),a.driftY+=((de.y-j.lastY)/n-a.driftY)*Math.min(1,n*Q.driftIn)),j.lastX=de.x,j.lastY=de.y}else a.driftX=Math.abs(a.driftX)<1?0:a.driftX*Math.exp(-n*Q.driftOut),a.driftY=Math.abs(a.driftY)<1?0:a.driftY*Math.exp(-n*Q.driftOut);let et=j?{omega:2*Math.PI/(Q.follow+Q.followPerPx*j.size),zeta:1}:{omega:2*Math.PI/Q.release,zeta:1-Q.releaseBounce},_e=Ve(a.x,Ze,et,n),bt=Ve(a.y,ge,et,n),wt=Oe?Q.smallStretchMax:Q.stretchMax,tt=(de,Z,we)=>Math.min(wt,Q.stretch*Math.abs(de.x)/Z+Q.stretchPerSpeed*Math.abs(de.v)+Q.stretchPerDrift*Math.abs(we)),ot=tt(a.x,Be,a.driftX),Ce=tt(a.y,Ee,a.driftY);c=(1+ot)/Math.sqrt(1+Ce),y=(1+Ce)/Math.sqrt(1+ot),L=!!j||_e||bt||a.driftX!==0||a.driftY!==0}let F=Math.abs(a.x.x)>.01||Math.abs(a.y.x)>.01,g=`${a.x.x.toFixed(3)}px`,N=`${a.y.x.toFixed(3)}px`,A=F?a.own?`calc(${a.own[0]} + ${g}) calc(${a.own[1]??"0px"} + ${N})`:`${g} ${N}`:"",k=t.grow??1,q=Math.abs(c-1)<1e-4&&Math.abs(y-1)<1e-4,be=q?k===1?"":k.toFixed(4):`${(k*c).toFixed(5)} ${(k*y).toFixed(5)}`;(A!==a.moved||be!==a.scaled)&&(L=!0),A!==a.moved&&(r.style.translate=a.moved=A),be!==a.scaled&&(r.style.scale=a.scaled=be);let ue=t.pulled??(t.pulled={x:0,y:0,sx:1,sy:1});return ue.x=F?a.x.x:0,ue.y=F?a.y.x:0,ue.sx=q?1:c,ue.sy=q?1:y,L},Jt=t=>{let n=ae.x-t.screenX,i=ae.y-t.screenY,l=Math.hypot(n,i),r=t.cursorLight?ae.mix:0;return{aim:r>0&&l>.5?Math.round(Math.atan2(i,n)*(360/Math.PI))*Math.PI/360:-Math.PI/2,mix:r}},Qt=(t,n)=>{let i=fe.on&&n.pointerLight!==!1?G(t.glow.x):0;if(i<=0)return null;let l=.2126*n.surface[0]+.7152*n.surface[1]+.0722*n.surface[2],r=t.onBlob&&t.blob?Math.max(t.blob.hx,t.blob.hy):Math.max(n.hx,n.hy),a=G(fe.size*2*r,fe.sizeMin,Math.max(fe.sizeMin,fe.sizeMax));return[t.x,t.y,a,i*G(go(fe.strengthDark,fe.strength,yt(.25,.6,l)))]},ct=4,Zt=Array.from({length:ct},(t,n)=>["uNear","uNearShape","uNearTint","uNearLine","uNearLook","uNearShade","uNearMirror","uNearGlow","uNearLight"].map(i=>`${i}[${n}]`)),Io=Array.from({length:ct},(t,n)=>`uNearPair[${n}]`),Ye=Zt[0].length*4+2,Bt=t=>t.refraction?t.strength*Math.max(0,t.tune?.mirror??1)*G((1-t.refraction.frost)/.4):0,Uo=t=>{let n=t.reflection?G(t.reflection.height*z.reach,z.reachMin,Math.max(z.reachMin,z.reachMax)):0;return{deep:Math.max(.01,z.depth)*Math.max(1,Math.min(t.hx,t.hy,n||1/0)),reach:Bt(t)>0&&t.reflection?n:0,soft:Math.max(0,z.soft)*n}},Le=new Map,Ct=new Set,dt=!1,Wo=(t,n)=>{let i=Se(t);if(!i||!n||n.width<2||n.height<2)return null;let l=n.scale&&n.scale>0?n.scale:1,r=Math.max(0,Math.min(n.radius,n.hx-.5,n.hy-.5)),a=n.refraction?(n.band??0)*n.unit:0;return{v:t,m:n,host:i,g:l,sx:n.screenX,sy:n.screenY,x:n.screenX+n.bodyX*l,y:n.screenY,hx:Math.max(n.hx,.5*n.unit)*l,hy:Math.max(n.hy,.5*n.unit)*l,r:r*l,fr:Math.min(Math.max(r,a),Math.max(0,Math.min(n.hx,n.hy)-.5))*l,rest:qo*n.unit*l,du:n.unit*l}},Xo=(t,n,i,l,r)=>{let a=1/t.du,c=n.m,y=c.refraction,L=c.border?Math.max(0,c.borderWidth??1):0,F=c.border??c.color;r.push((n.x-t.sx)*a,(n.y-t.sy)*a,n.hx*a,n.hy*a),r.push(n.r*a,n.fr*a,Math.max(i*a,.001),Math.max(c.bevel,2)*n.du*a),r.push(c.color[0],c.color[1],c.color[2],y?G(y.frost):0),r.push(F[0],F[1],F[2],L>0?G(c.borderAlpha??1):0),r.push((y?.refract??0)*n.du*a,y?1:0,L*n.g*a,Jt(c).aim),r.push(c.shadow*c.strength,c.shadowSoftness*n.du*a,c.shadowOffset*n.du*a,n.du*a);let g=Uo(c),N=Bt(t.m);r.push(g.deep*n.g*a,g.reach*n.g*a,g.soft*n.g*a,N>0?Bt(c)/N:0);let A=c.glow??Yt(n.v);A?r.push((n.sx+A.x*n.g-t.sx)*a,(n.sy+A.y*n.g-t.sy)*a,A.r*n.g*a,Math.max(0,A.amount)):r.push(0,0,1,0);let k=Te.get(n.v),q=k?Qt(k,c):null;q?r.push((n.sx+q[0]*n.g-t.sx)*a,(n.sy+q[1]*n.g-t.sy)*a,q[2]*n.g*a,q[3]):r.push(0,0,1,0),r.push(t.host.compareDocumentPosition(n.host)&Node.DOCUMENT_POSITION_FOLLOWING?1:0,l)},Ho=t=>{let n=[],i=new Set;for(let c of J){if(c.button!==!0||!c.visible)continue;i.add(c);let y=t.get(c);y===void 0&&t.set(c,y=c.lens(!1));let L=Wo(c,y);L&&n.push(L)}Ct=i;let l=new Set,r=new Set,a=new Set;for(let c of n){let y=[];for(let A of n){if(A===c||c.host.contains(A.host)||A.host.contains(c.host))continue;let k=Yo(Math.min(c.rest,A.rest));if(k<=0)continue;let q=Math.max(Math.abs(A.x-c.x)-c.hx-A.hx,Math.abs(A.y-c.y)-c.hy-A.hy),be=k*(1-yt(.5,1,q/k));be>.05&&y.push({b:A,gap:q,k:be,join:(1-yt(k/4,k/2,q))*G(Fe.light)})}y.sort((A,k)=>A.gap-k.gap);let L=[],F=[];for(let{b:A,k,join:q}of y.slice(0,ct))Xo(c,A,k,q,L),F.push(A.host);let g=Le.get(c.v);((g?.length??0)!==L.length||L.some((A,k)=>A!==g[k]))&&l.add(c.v),L.length?(Le.set(c.v,L),a.add(c.v)):Le.delete(c.v);let N=c.v.near??[];(N.length!==F.length||F.some(A=>!N.includes(A)))&&(c.v.near=F.length?F:void 0,r.add(c.v))}for(let c of[...Le.keys()])a.has(c)||(Le.delete(c),l.add(c));return{changed:l,regrouped:r}},Dt=(t,n,i,l)=>{let r=l!==void 0?l:t.lens(n),a=le.get(t);if(a||le.set(t,a={sent:[],box:""}),!r||r.width<2||r.height<2){t.ctx.clearRect(0,0,t.canvas.width,t.canvas.height),a.sent.length=0;return}let c=`${r.left}|${r.top}|${r.width}|${r.height}`;if(c!==a.box){a.box=c;let M=t.canvas.style;M.left=`${r.left}px`,M.top=`${r.top}px`,M.width=`${r.width}px`,M.height=`${r.height}px`}let y=Math.min(window.devicePixelRatio||1,2),L=Math.max(2,Math.round(r.width*y)),F=Math.max(2,Math.round(r.height*y));(t.canvas.width!==L||t.canvas.height!==F)&&(t.canvas.width=L,t.canvas.height=F,a.sent.length=0);let g=r.unit,N=r.refraction,A=!0,k,q,be=!!N&&N.paint.length>1,ue=C(r,y);if(N){k=X.get(t),k||X.set(t,k={back:{tex:null,w:0,h:0},front:{tex:null,w:0,h:0},w:0,h:0,skip:0,at:0});let M=performance.now(),he=k.w===L&&k.h===F&&k.skip===ue;if(A=!i&&he&&M-k.at<H,!A){let se=ue?Math.max(2,Math.ceil(L/2**ue)):L,xe=ue?Math.max(2,Math.ceil(F/2**ue)):F,ie=V(se,xe,be?L:0,be?F:0);ie.back.ctx.setTransform(1,0,0,1,0,0),ie.back.ctx.clearRect(0,0,se,xe),ue?ie.back.ctx.setTransform(se/r.width,0,0,xe/r.height,0,0):ie.back.ctx.setTransform(y,0,0,y,0,0),be&&ie.front&&(ie.front.ctx.setTransform(1,0,0,1,0,0),ie.front.ctx.clearRect(0,0,L,F),ie.front.ctx.setTransform(y,0,0,y,0,0)),A=N.paint(ie.back.ctx,(ie.front??w).ctx)===!1&&he,A||(q=ie,k.w=L,k.h=F,k.skip=ue,k.at=M)}}Me.length=oe.length=pe.length=0;let Be=N?G((1-N.frost)/.4):0,Ee=r.strength*Math.max(0,r.tune?.mirror??1)*Be,ce=Ee>.001?r.reflection:void 0;if(n&&r.reflection&&!ce){let M=$.get(t);M&&(M.due=!0)}let Oe;if(ce){let M=$.get(t);M||$.set(t,M={pic:{tex:null,w:0,h:0},w:0,h:0,at:0,left:0,top:0,reach:0,due:!0,timer:0,busy:!1});let he=M,se=G(ce.height*z.reach,z.reachMin,Math.max(z.reachMin,z.reachMax)),xe=Math.max(2,Math.ceil((r.width+2*se)*I)),ie=Math.max(2,Math.ceil((r.height+2*se)*I)),xt=performance.now();if((n||ce.live&&i||M.w!==xe||M.h!==ie||M.reach!==se)&&(M.due=!0),M.due&&M.w&&Y&&!ce.live&&xt-M.at<ve)M.busy=!0;else if(M.due&&M.w&&xt-M.at<ee)M.timer||(M.timer=window.setTimeout(()=>{he.timer=0,$.get(t)===he&&(t.repaint=!0,re())},ee-(xt-M.at)));else if(M.due){M.due=!1,(v.canvas.width!==xe||v.canvas.height!==ie)&&(v.canvas.width=xe,v.canvas.height=ie);let vt=v.ctx;vt.setTransform(1,0,0,1,0,0),vt.clearRect(0,0,xe,ie),vt.setTransform(I,0,0,I,se*I,se*I),ce.paint(vt,se),Oe=M,M.w=xe,M.h=ie,M.at=xt,M.left=r.left,M.top=r.top,M.reach=se,U.push(M),A=!1}h("uAroundBox",(M.left-r.left-M.reach)/g,(M.top-r.top-M.reach)/g,M.w/I/g,M.h/I/g),h("uAroundScale",I*g),h("uReach",se/g)}else h("uAroundBox",0,0,1,1),h("uAroundScale",1),h("uReach",0);h("uTextured",N?1:0),h("uRefract",N?.refract??0),h("uMag",N?.magnify??0),h("uDisp",N?.dispersion??0),h("uBlurCenter",N?.blurCenter??0),h("uBlurEdge",N?.blurEdge??0),h("uBlurShift",Math.log2(Math.max(g*y/2.27,.001))),h("uFrost",N?.frost??0),h("uBackSkip",ue),h("uFrostBlur",Math.max(0,N?.blur??0)/g),h("uFrostMix",G(N?.blurMix??1));let Ze=Math.max(0,N?.radial??0);h("uRadial",Ze*window.innerWidth/g,Ze*window.innerHeight/g);let ge=N?.bezel&&N.bezel.depth>0?N.bezel:void 0;h("uBezel",ge?ge.depth/g:0,ge?ge.bend/g:0,ge?G(ge.zoom??1,.25,8):1,ge?Math.max(0,ge.split??0):0),h("uBezelShine",ge?G(ge.shine??0):0),h("uCssPx",1/g),h("uSize",L,F),h("uUnit",g*y),h("uDevicePx",1/(g*y)),h("uCenter",r.cx/g,r.cy/g),h("uHalf",Math.max(r.hx/g,.5),Math.max(r.hy/g,.5));let j=Math.max(0,Math.min(r.radius,r.hx-.5,r.hy-.5)/g);h("uRadius",j);let et=N?ge?ge.depth/g:r.band??0:0;h("uBand",et);let _e=M=>Math.min(Math.max(M,et),Math.max(0,(Math.min(r.hx,r.hy)-.5)/g));h("uFieldRadius",_e(j));let[bt,wt,tt,ot]=r.corners?r.corners.map(M=>Math.max(0,Math.min(M,r.hx-.5,r.hy-.5)/g)):[j,j,j,j];h("uCorners",bt,wt,tt,ot),h("uFieldCorners",_e(bt),_e(wt),_e(tt),_e(ot)),h("uBodyX",r.bodyX/g),h("uDrop",(r.droplet?.x??0)/g,(r.droplet?.r??0)/g,(r.droplet?.k??0)/g);let Ce=r.droplets,de=Ce?Math.min(bo.length,Ce.length):0;h("uDropCount",de);for(let M=0;M<de;M++)h(bo[M],Ce[M].x/g,Ce[M].y/g,Ce[M].r/g,Ce[M].k/g);let Z=r.blob;h("uBlob",(Z?.x??0)/g,(Z?.y??0)/g,(Z?.hx??0)/g,(Z?.hy??0)/g),h("uBlobShape",(Z?.r??0)/g,(Z?.k??0)/g),h("uBlobNeck",(Z?.neck?.x??0)/g,(Z?.neck?.w??0)/g),h("uBlobFade",Z?.fade?.amount??0,Z?.fade?.reach??.5);let we=Z?.material;h("uBlobMat",G(we?.frost??0),Math.max(0,we?.blur??0)/g,Math.max(.05,we?.bendCurve??1.6),.35*Math.max(.05,we?.bendDepth??1)),h("uBlobLine",Math.max(0,we?.borderWidth??0)/g,G(we?.borderAlpha??0),we?1:0,G(we?.borderShade??1));let qe=we?.color??r.color;h("uBlobLook",qe[0],qe[1],qe[2],Math.max(0,we?.saturation??r.tune?.saturation??1)),h("uBevel",Math.max(r.bevel,2));let ke=r.tune??{};h("uRim",.55*r.strength*(ke.rim??1)),h("uCaustic",.08*r.strength*(ke.caustic??1)),h("uInner",.1*r.strength*(ke.inner??1)),h("uTopRefl",.3*r.strength*(ke.reflection??1)),h("uTopBase",.02*r.strength*(ke.reflection??1)),h("uRimWidth",Math.max(.05,ke.rimWidth??1)),h("uFresnel",.02*(ke.fresnel??1));let lo=r.reflection?G(r.reflection.height*z.reach,z.reachMin,Math.max(z.reachMin,z.reachMax)):0,$o=Math.max(.01,z.depth)*Math.max(1,Math.min(r.hx,r.hy,lo||1/0))/g;h("uMirror",G(z.line)*Ee,z.band*Ee,$o,G(z.dim)),h("uSoft",Math.max(0,z.soft)*lo/g);let At=Math.max(z.near+z.mid+z.far,.001);h("uSeen",z.near/At,z.mid/At,z.far/At,Math.max(0,z.gain)),h("uBounce",Math.max(0,z.bounce),G(z.tint)*Be),h("uFall",Math.max(.05,z.fall)),h("uUnder",Math.max(0,z.under),Math.max(z.under+.001,z.underFull)),h("uBendCurve",Math.max(.05,ke.bendCurve??1.6)),h("uEdgeBand",.35*Math.max(.05,ke.bendDepth??1)),h("uSaturation",Math.max(0,ke.saturation??1)),h("uFrostEdge",Math.max(.05,ke.frostEdge??1)),h("uShadow",r.shadow*r.strength),h("uShadowSoft",r.shadowSoftness),h("uShadowOffset",r.shadowOffset),h("uShadowFlush",r.shadowFlush?1:0),h("uSurface",...r.surface),h("uColor",...r.color),h("uEdgeClear",r.edgeClear),h("uBorder",...r.border??r.color);let Nt=r.outline&&r.outline.alpha>0?Math.max(0,r.outline.width):0;h("uBorderWidth",r.border?(Math.max(0,r.borderWidth??1)+Nt)/g:0),h("uOutline",...r.outline?.color??r.color,Nt?G(r.outline.alpha):0),h("uOutlineWidth",Nt/g),h("uBorderAlpha",G(r.borderAlpha??1));let{aim:uo,mix:Vo}=Jt(r);h("uLightDir",Math.cos(uo),Math.sin(uo)),h("uLightMix",Vo);let Ie=r.glow??Yt(t);h("uGlow",(Ie?.x??0)/g,(Ie?.y??0)/g,(Ie?.r??0)/g,Math.max(0,Ie?.amount??0)),h("uGlowHalo",Ie?.halo?Ie.halo.around==="blob"&&Z?2:1:0,G(Ie?.halo?.amount??0)),h("uGlowBlob",G(Ie?.blob??1));let K=Te.get(t),$e=r.lightOf&&r.lightOf!==t?Te.get(r.lightOf):void 0;if($e)K={...$e,x:$e.x+$e.sx-$e.bodyX-r.screenX,y:$e.y+$e.sy-r.screenY};else if(fe.on&&r.pointerLight!==!1){if(!K){let he=Se(t);K={glow:{x:0,v:0},x:0,y:0,press:!1,key:!1,free:!!he&&getComputedStyle(he).pointerEvents==="none",sx:0,sy:0,hx:0,hy:0,bodyX:0,blob:null,onBlob:!1},Te.set(t,K)}K.sx=r.screenX+r.bodyX,K.sy=r.screenY,K.hx=r.hx,K.hy=r.hy,K.bodyX=r.bodyX,K.blob=Z?{x:Z.x,y:Z.y,hx:Z.hx,hy:Z.hy}:null;let M=K.press||ne.id!==-1&&$t(t,K)&&Po(t);M!==K.press&&(Tt=!0,M&&(K.x=ne.x-r.screenX,K.y=ne.y-r.screenY,K.onBlob=_t(K)&&(Math.abs(ne.x-K.sx)>K.hx||Math.abs(ne.y-K.sy)>K.hy))),K.press=M}let nt=K?Qt(K,r):null;nt?h("uLight",nt[0]/g,nt[1]/g,nt[2]/g,nt[3]):h("uLight",0,0,1,0);let Ue=t.button===!0&&Fe.on?Le.get(t):void 0,Pt=Ue?Math.min(ct,Ue.length/Ye):0;h("uNearCount",Pt),Pt&&h("uNearFade",Math.max(.01,Fe.lightFade));for(let M=0;M<Pt;M++){let he=Zt[M];for(let se=0;se<he.length;se++){let xe=M*Ye+se*4;h(he[se],Ue[xe],Ue[xe+1],Ue[xe+2],Ue[xe+3])}h(Io[M],Ue[M*Ye+Ye-2],Ue[M*Ye+Ye-1])}if(A&&a.sent.length===Me.length&&Me.every((M,he)=>M===a.sent[he]))return;a.sent=Me.slice(),(o.width<L||o.height<F)&&(o.width=Math.max(o.width,L),o.height=Math.max(o.height,F)),e.viewport(0,0,L,F),e.activeTexture(e.TEXTURE0),k&&q?p(k.back,q.back.canvas,!0):e.bindTexture(e.TEXTURE_2D,k?.back.tex??P.back),e.activeTexture(e.TEXTURE1),k&&q?.front&&be?p(k.front,q.front.canvas,!1):e.bindTexture(e.TEXTURE_2D,be&&k?.front.tex||P.front),e.activeTexture(e.TEXTURE2),Oe?p(Oe.pic,v.canvas,!0):e.bindTexture(e.TEXTURE_2D,ce&&$.get(t)?.pic.tex||P.back),Xe();let co=N&&!Z?.material?Math.max(0,N.blur??0)*Math.min(1,Math.max(.05,ke.frostEdge??1))*y:0,De=co>=te.sigma&&4*r.hx*r.hy*y*y>=te.area?Math.min(te.most,Math.floor(co/te.texel)):0,ho=De>=2?Math.ceil(L/De)+1:0,fo=De>=2?Math.ceil(F/De)+1:0;if(De>=2&&it(ho,fo)){let M=1/(De*O.w),he=1/(De*O.h);e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,P.front),e.bindFramebuffer(e.FRAMEBUFFER,O.fbo),e.invalidateFramebuffer(e.FRAMEBUFFER,[e.COLOR_ATTACHMENT0]),e.viewport(0,0,ho,fo),e.uniform4f(ye,1,De,M,he),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,L,F),e.bindTexture(e.TEXTURE_2D,O.tex),e.uniform4f(ye,2,De,M,he),me=2}else me&&(e.uniform4f(ye,0,1,0,0),me=0);e.drawArrays(e.TRIANGLES,0,3),t.ctx.clearRect(0,0,L,F),t.ctx.drawImage(o,0,o.height-F,L,F,0,0,L,F),t.drawn?.()},Qe=new Set,eo=t=>{let n=!1;for(let i of[...Qe])i(t)?n=!0:Qe.delete(i);return n},ht=!1,ft=0,to=t=>{let n=ft?Math.min((t-ft)/1e3,.03333333333333333):.016666666666666666;ft=t,ht=eo(n),ht?requestAnimationFrame(to):ft=0},oo=()=>{ht||!Qe.size||(ht=!0,requestAnimationFrame(to))},mt=0,pt=0,_o=t=>{if(mt=0,He)return;let n=pt?Math.min((t-pt)/1e3,1/30):1/60;pt=t;let i=Ge.matches,l=ae.active&&!i?1:0,r=ae.mix;ae.mix+=(l-ae.mix)*Math.min(1,n*6),Math.abs(ae.mix-l)<.002&&(ae.mix=l);let a=ae.moved||ae.mix!==r;ae.moved=!1;let c=ae.mix!==l;Y=W||c,eo(n)&&(c=Y=!0);let y=Fe.on;if(!y&&Le.size){for(let g of Le.keys())g.near=void 0,g.dirty=!0;Le.clear()}let L=[],F=dt;dt=!1;for(let g of J){let N=g.step(n,i),A=Oo(g,n,i),k=N||A,q=Go(g,n,i),be=zo(g,n,i),ue=q||be;(k||ue)&&(c=Y=!0);let Be=y&&g.button===!0;if(Be&&g.visible!==Ct.has(g)&&(F=!0),!g.visible)continue;let Ee=g.repaint===!0;if(k||ue||g.dirty||Ee||a){let ce=g.dirty;g.dirty=!1,g.repaint=!1,Be?L.push({v:g,refresh:ce,repaint:k||ce||Ee}):Dt(g,ce,k||ce||Ee)}}if(y&&(L.length||F)){let g=new Map;for(let k of L)g.set(k.v,k.v.lens(k.refresh));let{changed:N,regrouped:A}=Ho(g);for(let k of L)Dt(k.v,k.refresh,k.repaint||A.has(k.v),g.get(k.v));for(let k of N)k.visible&&!L.some(q=>q.v===k)&&Dt(k,!1,A.has(k),g.get(k))}if(Tt&&(c=!0),Tt=!1,c)for(let g of U)g.busy=!0;if(U.length=0,W=c,c)re();else{mt||(pt=0);let g=!1;for(let[N,A]of $)A.busy&&(A.busy=!1,A.due=!0,A.at=0,N.repaint=!0,g=!0);g&&re()}},re=()=>{!mt&&!He&&(mt=requestAnimationFrame(_o))},gt=()=>{for(let t of J)t.dirty=!0;re()};window.addEventListener("pointermove",t=>{t.pointerType==="mouse"&&(ae.x=t.clientX,ae.y=t.clientY,ae.active=!0,ae.moved=!0,re())},{passive:!0}),document.documentElement.addEventListener("pointerleave",()=>{ae.active=!1,ae.moved=!0,re()}),window.addEventListener("pointerdown",t=>{if(!Q.on||t.button!==0||Ge.matches||!(t.target instanceof Node)||Gt.has(t))return;let n=null,i=null;for(let a of J){let c=Se(a);if(!(a.pull!==!0||!c||!c.contains(t.target)||c.matches(':disabled, [data-disabled], [aria-disabled="true"]'))){if(Re.get(a)?.by)return;(!i||i.contains(c))&&(n=a,i=c)}}if(!n||!i)return;let l=qt(n);if(!l.moved){let a=getComputedStyle(i).translate;l.own=!a||a==="none"?null:a.split(" ")}let r=jt(i,l);l.by={id:t.pointerId,x:t.clientX,y:t.clientY,nowX:t.clientX,nowY:t.clientY,cx:r.x,cy:r.y,lastX:r.x,lastY:r.y,size:Math.max(i.offsetWidth,i.offsetHeight)},l.driftX=l.driftY=0,n.held=!0,re()},{passive:!0,capture:!0}),window.addEventListener("pointermove",t=>{for(let n of Re.values())n.by?.id===t.pointerId&&(n.by.nowX=t.clientX,n.by.nowY=t.clientY,re())},{passive:!0,capture:!0});let no=t=>{for(let[n,i]of Re)i.by?.id===t.pointerId&&(Kt(n,i),re())};window.addEventListener("pointerup",no,{passive:!0,capture:!0}),window.addEventListener("pointercancel",no,{passive:!0,capture:!0});let Ft=()=>{ae.moved=!0,re()};window.addEventListener("pointermove",t=>{!fe.on||t.pointerId!==ne.id||(ne.x=t.clientX,ne.y=t.clientY,ne.over=t.target,Ft())},{passive:!0,capture:!0}),window.addEventListener("pointerdown",t=>{!fe.on||t.button!==0||Gt.has(t)||(ne.x=t.clientX,ne.y=t.clientY,ne.over=t.target,ne.id=t.pointerId,Ft())},{passive:!0,capture:!0});let ro=t=>{if(t.pointerId===ne.id){ne.id=-1;for(let n of Te.values())n.press=!1;Ft()}};window.addEventListener("pointerup",ro,{passive:!0,capture:!0}),window.addEventListener("pointercancel",ro,{passive:!0,capture:!0}),window.addEventListener("pointerdown",t=>{if(t.button!==0||Gt.has(t)||!(t.target instanceof Node))return;let n=t.target instanceof Element?t.target.closest(Vt):null,i=n&&!n.matches('[data-disabled], [aria-disabled="true"]')?n:null,l=null,r=null;for(let c of J){let y=Se(c);!y||y.matches(':disabled, [data-disabled], [aria-disabled="true"]')||(c.button===!0?!(c.pressArea??y).contains(t.target):!i||c.choices===!1||!c.visible||!y.contains(i))||(!r||r.contains(y))&&(l=c,r=y)}let a=l&&Lt(l,t.clientX,t.clientY,l.button===!0?void 0:i??void 0);a&&(a.by=t.pointerId)},{passive:!0,capture:!0});let ao=t=>{for(let n of ze.values())n.by===t.pointerId&&(n.by=-1,re())};window.addEventListener("pointerup",ao,{passive:!0,capture:!0}),window.addEventListener("pointercancel",ao,{passive:!0,capture:!0});let so=t=>{if(t.key!==" "&&t.key!=="Enter")return;let n=t.type==="keydown";if(n&&t.repeat)return;if(!n){for(let y of ze.values())y.key=!1;return re()}let i=document.activeElement;if(!i)return;let l=i.closest(Vt),r=l&&!l.matches('[data-disabled], [aria-disabled="true"]')?l:null,a=null,c=null;for(let y of J){let L=Se(y);if(!(!L||L.matches(':disabled, [data-disabled], [aria-disabled="true"]')))if(y.button===!0){if(!i.contains(y.canvas))continue;let F=Lt(y);F&&(F.key=!0)}else r&&y.choices!==!1&&y.visible&&L.contains(r)&&(!c||c.contains(L))&&(a=y,c=L)}if(a&&r){let y=r.getBoundingClientRect(),L=Lt(a,y.left+y.width/2,y.top+y.height/2,r);L&&(L.key=!0)}re()};window.addEventListener("keydown",so,!0),window.addEventListener("keyup",so,!0),window.addEventListener("focusout",()=>{for(let t of ze.values())t.key=!1;re()},!0);let io=t=>{if(t.key!==" "&&t.key!=="Enter")return;let n=t.type==="keydown";if(n&&(!fe.on||t.repeat))return;let i=document.activeElement;for(let[l,r]of Te){let a=n&&!r.free&&!!i&&i.contains(l.canvas);a&&!r.key&&!r.press&&(r.x=r.bodyX,r.y=0),r.key=a}re()};return window.addEventListener("keydown",io,!0),window.addEventListener("keyup",io,!0),window.addEventListener("focusout",()=>{for(let t of Te.values())t.key=!1;re()},!0),new MutationObserver(gt).observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme","style"]}),new MutationObserver(gt).observe(document.body,{attributes:!0,attributeFilter:["data-theme"],subtree:!0}),window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",gt),window.addEventListener("resize",gt,{passive:!0}),o.addEventListener("webglcontextlost",()=>{He=!0;for(let t of J)t.lost(),t.ctx.clearRect(0,0,t.canvas.width,t.canvas.height);for(let[t,n]of Re){let i=Se(t);t.held=!1,i&&n.moved&&(i.style.translate=""),i&&n.scaled&&(i.style.scale="")}Re.clear(),oo(),Mt=void 0}),{add:t=>{J.add(t),dt=!0,re()},remove:t=>{J.delete(t),Te.delete(t),ze.delete(t),t.button===!0&&(dt=!0,re()),Le.delete(t),Ct.delete(t),t.near=void 0;let n=Re.get(t);if(n){Re.delete(t),t.held=!1;let r=Se(t);r&&n.moved&&(r.style.translate=""),r&&n.scaled&&(r.style.scale="")}let i=$.get(t);i&&($.delete(t),clearTimeout(i.timer),e.deleteTexture(i.pic.tex));let l=X.get(t);l&&(X.delete(t),e.deleteTexture(l.back.tex),e.deleteTexture(l.front.tex))},wake:re,drive:t=>(Qe.add(t),He?oo():re(),()=>void Qe.delete(t)),resolveColor:No}}var Mt;function xo(){return typeof window>"u"?null:(Mt===void 0&&(Mt=Jo()),Mt)}var at=o=>!!o&&o!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(o)&&!/\/\s*0\)$/.test(o);function We(o,e){let d=[],m=0,u=0;for(let b=0;b<o.length;b++){let E=o[b];E==="("?m++:E===")"?m--:E===e&&m===0&&(d.push(o.slice(u,b)),u=b+1)}return d.push(o.slice(u)),d.map(b=>b.trim()).filter(Boolean)}var st=(o,e)=>o.endsWith("%")?e*parseFloat(o)/100:parseFloat(o)||0;function je(o,e){if(!o)return e/2;let d=/^calc\(([-\d.]+)% ([+-]) ([\d.]+)px\)$/.exec(o);return d?e*Number(d[1])/100+(d[2]==="-"?-1:1)*Number(d[3]):/^-?[\d.]/.test(o)?st(o,e):o==="left"||o==="top"?0:o==="right"||o==="bottom"?e:e/2}function Ut(o,e,d){let[m,u,b,E]=We(o," ");return E?[m==="right"?e-je(u,e):je(u,e),b==="bottom"?d-je(E,d):je(E,d)]:((m==="top"||m==="bottom"||u==="left"||u==="right")&&([m,u]=[u,m]),[je(m,e),je(u,d)])}var vo=new WeakMap;function Ke(o,e=""){let d=vo.get(o);if(d&&d.key===e)return d.ok;let m=!1;try{let u=document.createElement("canvas");u.width=u.height=1;let b=u.getContext("2d",{willReadFrequently:!0});b&&(b.drawImage(o,0,0,1,1),b.getImageData(0,0,1,1),m=!0)}catch{}return vo.set(o,{key:e,ok:m}),m}var Ot=new WeakMap;function Wt(o,e){if(o.complete)return o.naturalWidth>0;if(!e)return!1;let d=Ot.get(o);if(!d){let m=d=new Set;Ot.set(o,m),o.addEventListener("load",()=>{Ot.delete(o),m.forEach(u=>u())},{once:!0})}return d.add(e),!1}var Qo=o=>{try{let e=new URL(o,location.href);return e.protocol==="data:"||e.protocol==="blob:"||e.origin===location.origin}catch{return!1}},St=new Map;function Lo(o){let e=St.get(o);return e||(St.size>200&&St.clear(),e=new Image,Qo(o)||(e.crossOrigin="anonymous"),e.decoding="async",e.src=o,St.set(o,e)),e}function yo(o,e,d,m,u,b,E){let S=E.objectFit,T=u.w,s=u.h;if(S!=="fill"){let B=Math.min(u.w/d,u.h/m),R=S==="cover"?Math.max(u.w/d,u.h/m):S==="none"?1:S==="scale-down"?Math.min(1,B):B;T=d*R,s=m*R}let[p,f]=Ut(E.objectPosition,u.w-T,u.h-s),w=b>0||T>u.w+.5||s>u.h+.5;w&&(o.save(),o.beginPath(),o.roundRect(u.x,u.y,u.w,u.h,b),o.clip()),o.drawImage(e,u.x+p,u.y+f,T,s),w&&o.restore()}var Mo=new WeakMap,So=!1;function Zo(o,e,d,m,u,b){if(So)return;let E=`${d}|${b}|${Math.round(m.w)}x${Math.round(m.h)}`,S=Mo.get(e);if(!S||S.key!==E){let T=e.cloneNode(!0),s=[e,...e.querySelectorAll("*")],p=[T,...T.querySelectorAll("*")];s.forEach((w,B)=>{let R=getComputedStyle(w),D=p[B];D.removeAttribute("class"),D.style.fill=R.fill,D.style.stroke=R.stroke,D.style.animation="none"}),T.setAttribute("xmlns","http://www.w3.org/2000/svg"),T.setAttribute("width",String(m.w)),T.setAttribute("height",String(m.h)),T.style.color=d;let f=new Image;f.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(T))}`,S={key:E,image:f},Mo.set(e,S)}Wt(S.image,u)&&(Ke(S.image)?o.drawImage(S.image,m.x,m.y,m.w,m.h):So=!0)}function Eo(o,e){let d=[];for(let m of o){let u=We(m," "),b=[];for(;u.length&&/^-?[\d.]+(%|px)$/.test(u[u.length-1]);)b.unshift(u.pop());if(!u.length)continue;let E=u.join(" ").replace(/currentcolor/gi,e);b.length||d.push({color:E,at:null,px:!1});for(let S of b)d.push({color:E,at:parseFloat(S),px:S.endsWith("px")})}return d.length>1?d:null}function en(o,e){let d=/^url\((['"]?)(.*)\1\)$/.exec(o);if(d)return{kind:"url",src:d[2]};let m=/^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(o);if(!m)return null;let u=!!m[1],b=We(m[3],","),E=b[0]??"",S=E.replace(/\bin\s+[\w-]+(\s+\w+\s+hue)?/i,"").trim(),T=S===""&&E!=="";if(m[2]==="linear"){let R=Math.PI,D="",_=T;if(/^to\s/.test(S)){let x=/top/.test(S)?"t":/bottom/.test(S)?"b":"",C=/left/.test(S)?"l":/right/.test(S)?"r":"";x&&C?D=x+C:R={t:0,r:Math.PI/2,b:Math.PI,l:Math.PI*1.5}[x||C]??Math.PI,_=!0}else if(/^-?[\d.]+(deg|grad|rad|turn)$/.test(S)){let x=parseFloat(S);R=S.endsWith("turn")?x*Math.PI*2:S.endsWith("grad")?x*Math.PI/200:S.endsWith("rad")?x:x*Math.PI/180,_=!0}let V=Eo(_?b.slice(1):b,e);return V&&{kind:"linear",repeating:u,stops:V,angle:R,corner:D}}let s=T||/^(circle|ellipse|closest-|farthest-|at\s|-?[\d.]+(px|%))/.test(S),[p="",f="center"]=s?S.split(/\s*\bat\s+/):[],w=p.match(/-?[\d.]+(px|%)/g)??[],B=Eo(s?b.slice(1):b,e);return B&&{kind:"radial",repeating:u,stops:B,circle:/circle/.test(p)||w.length===1,extent:/(closest|farthest)-(side|corner)/.exec(p)?.[0]??"farthest-corner",size:w,at:f}}var Et=new Map;function tn(o){let e=o.backgroundImage,d=/currentcolor/i.test(e)?`${e}|${o.color}`:e,m=Et.get(d);return m||(Et.size>300&&Et.clear(),m=We(e,",").map(u=>en(u,o.color)),Et.set(d,m)),m}function ko(o){let e=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(o);if(e)return`rgba(${e[1]}, ${e[2]}, ${e[3]}, 0)`;let d=/^([a-z-]+\([^/)]+?)\s*(\/[^)]*)?\)$/.exec(o);return d?`${d[1]} / 0)`:o}function To(o,e,d,m=1){let u=o.map(p=>p.at===null?null:p.px?p.at/Math.max(e,1e-6):p.at/100);u[0]===null&&(u[0]=0),u[u.length-1]===null&&(u[u.length-1]=1);for(let p=1;p<u.length;p++){if(u[p]===null){let f=p;for(;u[f]===null;)f++;let w=u[p-1],B=Math.max(u[f],w);for(let R=p;R<f;R++)u[R]=w+(B-w)*(R-p+1)/(f-p+1)}u[p]=Math.max(u[p],u[p-1])}let b=[];o.forEach((p,f)=>{let w=u[f],B=o[f-1],R=o[f+1],D=!at(p.color),_=D&&!!B&&at(B.color),V=D&&!!R&&at(R.color);_&&b.push([w,ko(B.color)]),V&&b.push([w,ko(R.color)]),!_&&!V&&b.push([w,p.color])});let E=b[0][0],S=b[b.length-1][0],T=S-E;if(d&&T>1e-4){let p=Math.floor(-E/T),f=Math.ceil((m-E)/T)-p;if(f>200)return null;let w=b;b=[];for(let B=p;B<p+f;B++)for(let[R,D]of w)b.push([R+B*T,D]);E+=p*T,S=E+f*T}let s=Math.max(S-E,.02/Math.max(e,1e-6));return{from:E,to:E+s,stops:b.map(([p,f])=>[Math.min(1,Math.max(0,(p-E)/s)),f])}}function on(o,e,d,m){if(e.kind==="linear"){let R=e.angle;if(e.corner){let U=Math.atan2(m,d);R={tr:U,br:Math.PI-U,bl:Math.PI+U,tl:-U}[e.corner]??U}let D=Math.sin(R),_=Math.cos(R),V=Math.abs(d*D)+Math.abs(m*_),x=To(e.stops,V,e.repeating);if(!x)return;let C=U=>d/2+D*V*(U-.5),X=U=>m/2-_*V*(U-.5),v=o.createLinearGradient(C(x.from),X(x.from),C(x.to),X(x.to));for(let[U,$]of x.stops)v.addColorStop(U,$);o.fillStyle=v,o.fillRect(0,0,d,m);return}let[u,b]=Ut(e.at,d,m),E=[Math.abs(u),Math.abs(d-u)],S=[Math.abs(b),Math.abs(m-b)],T=e.extent.startsWith("closest")?Math.min:Math.max,s=T(...E),p=T(...S);if(e.size.length?(s=st(e.size[0],d),p=e.size[1]?st(e.size[1],m):s):e.circle?s=p=e.extent.endsWith("corner")?Math.hypot(s,p):T(s,p):e.extent.endsWith("corner")&&(s*=Math.SQRT2,p*=Math.SQRT2),s<.01||p<.01)return;let f=To(e.stops,s,e.repeating,Math.hypot(Math.max(...E)/s,Math.max(...S)/p));if(!f)return;let w=Math.max(0,s*f.from),B=o.createRadialGradient(0,0,w,0,0,Math.max(s*f.to,w+.001));for(let[R,D]of f.stops)B.addColorStop(R,D);o.save(),o.translate(u,b),o.scale(1,p/s),o.fillStyle=B,o.fillRect(-u,-b*s/p,d,m*s/p),o.restore()}function nn(o,e,d,m,u){let b=tn(e),E=We(e.backgroundSize,","),S=We(e.backgroundPosition,","),T=We(e.backgroundRepeat,",");for(let s=b.length-1;s>=0;s--){let p=b[s];if(!p)continue;let f=null,w=d.w,B=d.h;if(p.kind==="url"){if(f=Lo(p.src),!Wt(f,u)||!Ke(f))continue;w=f.naturalWidth,B=f.naturalHeight}let R=E[s%E.length]??"auto";if(R==="cover"||R==="contain"){let W=(R==="cover"?Math.max:Math.min)(d.w/w,d.h/B);w*=W,B*=W}else{let[W="auto",P="auto"]=We(R," "),H=w/B;W!=="auto"&&(w=st(W,d.w)),P!=="auto"&&(B=st(P,d.h)),f&&W!=="auto"&&P==="auto"&&(B=w/H),f&&W==="auto"&&P!=="auto"&&(w=B*H)}if(!(w>=.5&&B>=.5))continue;let[D,_]=Ut(S[s%S.length]??"0% 0%",d.w-w,d.h-B),V=T[s%T.length]??"repeat",[x,C=x]=V.split(" "),X=V!=="repeat-y"&&x!=="no-repeat",v=V!=="repeat-x"&&C!=="no-repeat",U=d.x+D,$=d.y+_,I=X?Math.floor((m.x-U)/w):0,ee=X?Math.floor((m.x+m.w-U-.01)/w):0,ve=v?Math.floor((m.y-$)/B):0,Y=v?Math.floor((m.y+m.h-$-.01)/B):0;if(!((ee-I+1)*(Y-ve+1)>400))try{for(let W=ve;W<=Y;W++)for(let P=I;P<=ee;P++)o.save(),o.translate(U+P*w,$+W*B),f?o.drawImage(f,0,0,w,B):on(o,p,w,B),o.restore()}catch{o.restore()}}}function rn(o,e,d,m,u,b,E,S){let T=e.textContent??"",s=T.replace(/\s+/g," ").trim();if(!s)return;S.selectNodeContents(e);let p=[...S.getClientRects()].filter(C=>C.width>.5);if(!p.some(E))return;let f=d.textTransform;f==="uppercase"?s=s.toLocaleUpperCase(b):f==="lowercase"?s=s.toLocaleLowerCase(b):f==="capitalize"&&(s=s.replace(/(^|\s)(\S)/g,(C,X,v)=>X+v.toUpperCase()));let w=d.direction==="rtl";o.font=`${d.fontStyle} ${d.fontWeight} ${d.fontSize} ${d.fontFamily}`,"letterSpacing"in o&&(o.letterSpacing=d.letterSpacing==="normal"?"0px":d.letterSpacing),o.direction=w?"rtl":"ltr",o.textAlign="left",o.fillStyle=d.color,o.textBaseline="alphabetic";let B=o.measureText("Hg\u0130\u015F"),R=B.fontBoundingBoxAscent,D=B.fontBoundingBoxDescent,_=o.measureText(" ").width,V=s.split(" "),x=0;p.forEach((C,X)=>{let v="";if(X===p.length-1)v=V.slice(x).join(" ");else for(;x<V.length;){let I=v?`${v} ${V[x]}`:V[x];if(v&&o.measureText(I).width>C.width+1)break;v=I,x++}if(!v||!E(C))return;let U=X===0&&!w&&/^\s/.test(T)&&C.width-o.measureText(v).width>_*.5?_:0,$=C.top-u+(C.height-(R+D))/2+R;o.fillText(v,C.left-m+U,$)})}var Ae;function an(o,e,d,m){let u=o.getTransform(),b=u.a,E=u.d,S=Math.max(0,Math.floor(e.x*b+u.e)),T=Math.max(0,Math.floor(e.y*E+u.f)),s=Math.min(o.canvas.width,Math.ceil((e.x+e.w)*b+u.e))-S,p=Math.min(o.canvas.height,Math.ceil((e.y+e.h)*E+u.f))-T;if(s<1||p<1)return;let f=Math.ceil(m*b*3);Ae??(Ae=document.createElement("canvas")),Ae.width=s+2*f,Ae.height=p+2*f;let w=Ae.getContext("2d");w&&(w.imageSmoothingEnabled=!1,w.drawImage(o.canvas,S,T,s,p,f,f,s,p),w.drawImage(Ae,f,f,1,p,0,f,f,p),w.drawImage(Ae,f+s-1,f,1,p,f+s,f,f,p),w.drawImage(Ae,0,f,s+2*f,1,0,0,s+2*f,f),w.drawImage(Ae,0,f+p-1,s+2*f,1,0,f+p,s+2*f,f),o.save(),o.beginPath(),o.roundRect(e.x,e.y,e.w,e.h,d),o.clip(),o.setTransform(1,0,0,1,0,0),o.globalAlpha=1,o.clearRect(S,T,s,p),o.filter=`blur(${m*b}px)`,o.drawImage(Ae,S-f,T-f),o.restore())}function sn(o,e){let d=o.position!=="static",m=(d||e)&&o.zIndex!=="auto"&&parseInt(o.zIndex,10)||0;return m?[m<0?0:3,m]:[d||o.opacity!=="1"||o.transform!=="none"||o.filter!=="none"||o.isolation==="isolate"||(o.backdropFilter||"none")!=="none"?2:1,0]}function ln(o,e){if(!o||o==="none")return null;let d=/^path\((?:[a-z-]+\s*,\s*)?["'](.*)["']\)$/s.exec(o);if(d){let D=new Path2D;return D.addPath(new Path2D(d[1]),new DOMMatrix().translate(e.x,e.y)),D}let m=/^inset\((.*)\)$/s.exec(o);if(!m)return null;let[u,b=""]=m[1].split(/\s+round\s+/),E=(D,_)=>D.endsWith("%")?parseFloat(D)/100*_:parseFloat(D)||0,S=u.trim().split(/\s+/),T=E(S[0],e.h),s=E(S[1]??S[0],e.w),p=E(S[2]??S[0],e.h),f=E(S[3]??S[1]??S[0],e.w),w=Math.max(0,e.w-f-s),B=Math.max(0,e.h-T-p),R=new Path2D;return R.roundRect(e.x+f,e.y+T,w,B,Math.min(b?E(b.trim().split(/\s+/)[0],Math.min(w,B)):0,w/2,B/2)),R}var Ro=o=>o.width<=0||o.height<=0||o.width<=1&&o.height<=1,It;function un(o){if(It?.of===o)return It.is;let e;try{e=Intl.getCanonicalLocales(o)[0]}catch{}return It={of:o,is:e},e}function Xt(o,e,d){let{origin:m,region:u,pinnedIn:b,skip:E,onStale:S,cacheKey:T=document.documentElement.className,found:s}=d,p=m.left,f=m.top,w=[],B=x=>!u||x.right>u.left&&x.left<u.right&&x.bottom>u.top&&x.top<u.bottom,R=un(document.documentElement.lang),D=document.createRange(),_=(x,C,X=!1,v=getComputedStyle(x),U)=>{if(E?.(x)||v.display==="none"||v.visibility==="hidden")return;let $=C*Number(v.opacity);if($<.01)return;if(!X&&x!==e&&(v.position==="fixed"||v.position==="sticky")){w.push({element:x,opacity:C}),s?.pinned.push(x);return}let I=()=>{let W=/flex|grid/.test(v.display),P=[];for(let H of x.childNodes){if(!(H instanceof Element)){P.push({node:H,childStyle:null,layer:1,z:0});continue}let te=getComputedStyle(H),ye;if(te.position!=="fixed"&&te.position!=="sticky"&&te.display!=="contents"&&(ye=H.getBoundingClientRect(),Ro(ye)||!B(ye)))continue;let[me,O]=sn(te,W);P.push({node:H,childStyle:te,layer:me,z:O,rect:ye})}P.sort((H,te)=>H.layer-te.layer||H.z-te.z);for(let{node:H,childStyle:te,rect:ye}of P)te?_(H,$,!1,te,ye):H.nodeType===Node.TEXT_NODE&&(o.globalAlpha=$,rn(o,H,v,p,f,R,B,D))};if(v.display==="contents"){I();return}let ee=U??x.getBoundingClientRect();if(Ro(ee)||!B(ee))return;if(s){if(X)s.touched=!0;else if(!s.loose){let W=x.style;s.loose=v.animationName!=="none"||v.backgroundImage!=="none"&&v.backgroundAttachment.includes("fixed")||!!W&&!!(W.transform||W.translate||W.rotate||W.scale)}}let ve={x:ee.left-p,y:ee.top-f,w:ee.width,h:ee.height},Y=ln(v.clipPath,ve);Y&&(o.save(),o.clip(Y));try{V(x,v,ee,ve,$,I)}finally{Y&&o.restore()}},V=(x,C,X,v,U,$)=>{let I=Math.min(parseFloat(C.borderTopLeftRadius)||0,X.width/2,X.height/2),ee=/blur\(([\d.]+)px\)/.exec(C.backdropFilter);ee&&an(o,v,I,Number(ee[1])),o.globalAlpha=U;let ve=C.backgroundClip!=="text";if(ve&&at(C.backgroundColor)&&(o.beginPath(),o.roundRect(v.x,v.y,v.w,v.h,I),o.fillStyle=C.backgroundColor,o.fill()),ve&&C.backgroundImage!=="none"){let P={...v};u&&(P.x=Math.max(v.x,u.left-p),P.y=Math.max(v.y,u.top-f),P.w=Math.min(v.x+v.w,u.right-p)-P.x,P.h=Math.min(v.y+v.h,u.bottom-f)-P.y);let H=C.backgroundAttachment.includes("fixed")?{x:-p,y:-f,w:innerWidth,h:innerHeight}:v;o.save(),o.beginPath(),o.roundRect(v.x,v.y,v.w,v.h,I),o.clip(),nn(o,C,H,P,S),o.restore()}let Y=parseFloat(C.borderTopWidth)||0;if(Y>0&&C.borderTopStyle!=="none"&&at(C.borderTopColor)&&(o.beginPath(),o.roundRect(v.x+Y/2,v.y+Y/2,v.w-Y,v.h-Y,Math.max(0,I-Y/2)),o.lineWidth=Y,o.strokeStyle=C.borderTopColor,o.setLineDash(C.borderTopStyle==="dashed"?[4,3]:[]),o.stroke(),o.setLineDash([])),x instanceof SVGSVGElement){Zo(o,x,C.color,v,S,T);return}if(x instanceof HTMLCanvasElement){x.width&&x.height&&Ke(x)&&o.drawImage(x,v.x,v.y,v.w,v.h);return}if(x instanceof HTMLImageElement){let P=x.currentSrc||x.src;if(!P)return;let H=x.complete&&x.naturalWidth&&Ke(x,P)?x:Lo(P);Wt(H,S)&&Ke(H,P)&&yo(o,H,H.naturalWidth,H.naturalHeight,v,I,C);return}if(x instanceof HTMLVideoElement){x.readyState>=2&&x.videoWidth&&Ke(x,x.currentSrc)&&yo(o,x,x.videoWidth,x.videoHeight,v,I,C);return}let W=x!==e&&C.overflow!=="visible"&&x!==document.body&&x!==document.documentElement;W&&(o.save(),o.beginPath(),o.roundRect(v.x,v.y,v.w,v.h,I),o.clip()),$(),W&&o.restore()};_(e,1);for(let x=0;x<w.length;x++){if(b){let C=w[x].element.getBoundingClientRect();if(!(C.right>b.left&&C.left<b.right&&C.bottom>b.top&&C.top<b.bottom))continue}_(w[x].element,w[x].opacity,!0)}o.globalAlpha=1}function Bo(o,e,d,m,u){Xt(o,e,{...u,origin:d,region:{left:d.left-m,top:d.top-m,right:d.left+d.width+m,bottom:d.top+d.height+m}})}var cn="button.action-button:not(.date-stepper-arrow):not(.date-stepper-today),button.home-edit-tool,#setup-form button",dn=".bottom-nav,.theme-picker,#nav-indicator,.theme-picker-indicator",Co=`${cn},${dn}`,Do=matchMedia("(prefers-reduced-motion: reduce)"),Ht=matchMedia("(prefers-contrast: more)");function Fo(){let o=new Map,e=Do.matches||Ht.matches?null:xo(),d=!1,m=0,u=()=>{m++,!(!e||d)&&(d=!0,requestAnimationFrame(()=>{d=!1;for(let{view:s}of o.values())s.visible&&(s.dirty=!0,s.repaint=!0);e.wake()}))},b=new IntersectionObserver(s=>{for(let p of s){let f=o.get(p.target);f&&(f.view.visible=p.isIntersecting,f.view.dirty=!0)}e?.wake()},{rootMargin:"32px"}),E=new ResizeObserver(s=>{for(let p of s){let f=o.get(p.target);f&&(f.view.dirty=!0)}e?.wake()});function S(s){if(o.has(s)||s.matches(".nav-item,.theme-choice")||s.closest("#school-search-results"))return;let p=s.matches("button"),f=s.matches("#nav-indicator,.theme-picker-indicator");if(s.classList.add("glass-control"),p&&s.classList.add("glass-button"),s.matches(".theme-picker")||!e)return;s.querySelectorAll(":scope > .glass-canvas").forEach(oe=>oe.remove()),delete s.dataset.glassReady,delete s.dataset.glassTint;let w=document.createElement("canvas");w.className="glass-canvas",w.setAttribute("aria-hidden","true"),w.dataset.glassSkip="";let B=w.getContext("2d");if(!B)return;s.prepend(w);let R=0,D=0,_=0,V=[.15,.18,.24],x=[0,0,0],C=.12,X=!1,v=-1/0,U="",$=-1,I={x:0,v:0},ee=!1,ve=0,Y=!1,W=0,P=0,H=16,te=()=>{v=-1/0,me.dirty=!0,me.repaint=!0,e.wake()},ye=oe=>oe===s||oe.hasAttribute("data-glass-skip")||oe.matches(".glass-canvas")||f&&oe.matches(".nav-item,.theme-choice,#nav-indicator,.theme-picker-indicator")||!!me.near?.includes(oe),me={canvas:w,ctx:B,dirty:!0,visible:!1,button:p,pull:p&&!s.matches(".date-stepper-arrow"),step(oe,pe){if(pe||Ht.matches)return delete s.dataset.glassReady,w.hidden=!0,!1;let h=ee||me.held?1:0,Pe=Ve(I,h,wo.press,oe),Xe=performance.now(),le=h===1||Pe||Xe<ve;return w.hidden=!1,le&&!Y?(clearTimeout(P),me.dirty=!0,v=-1/0):!le&&Y&&(W=Xe+200,delete s.dataset.glassReady,P=window.setTimeout(te,210)),Y=le,Pe},lens(oe){if(!s.isConnected||w.hidden||!Y&&performance.now()>=W)return null;if(oe){if(R=s.offsetWidth,D=s.offsetHeight,R<2||D<2)return null;let le=getComputedStyle(s);_=Math.min(parseFloat(le.borderTopLeftRadius)||D/2,D/2,R/2),X=document.documentElement.dataset.theme==="light";let J=e.resolveColor(s.dataset.glassTint||le.backgroundColor);s.dataset.glassTint||(s.dataset.glassTint=le.backgroundColor),V=J.slice(0,3),C=Math.min(.9,Math.max(f?.12:.08,J[3])),x=X?[.929,.945,.969]:[.025,.035,.055]}if(R<2||D<2)return null;let pe=s.getBoundingClientRect(),h=H,Pe=Math.max(0,Math.min(1.15,I.x)),Xe=f?Pe*2.5:0;return{left:-h-s.clientLeft,top:-h-s.clientTop,width:R+h*2,height:D+h*2,unit:D/120,cx:h+R/2,cy:h+D/2,hx:R/2,hy:D/2+Xe,radius:_+Xe,bodyX:0,bevel:42+Pe*10,shadow:.045,shadowSoftness:24,shadowOffset:10,strength:1,color:V,surface:x,edgeClear:.2,borderAlpha:0,borderWidth:0,cursorLight:!0,pointerLight:!0,screenX:pe.left+pe.width/2,screenY:pe.top+pe.height/2,tune:{rim:0,rimWidth:0,fresnel:.4,saturation:1.1,mirror:.3},reflection:{height:D,live:!1,paint(le,J){let Ge=s.getBoundingClientRect();Bo(le,document.body,{left:Ge.left-h,top:Ge.top-h,width:R+h*2,height:D+h*2},J,{skip:ye,onStale:te})}},refraction:{refract:f?37:30,magnify:.03,dispersion:.08,blurCenter:.2,blurEdge:.5,frost:C,blur:s.matches(".bottom-nav")?16:f?3:5,blurMix:1,paint(le){let J=s.getBoundingClientRect(),Ge=`${Math.round(J.left)}:${Math.round(J.top)}:${R}:${D}:${X}`,He=performance.now();if(Ge===U&&$===m&&He-v<90)return!1;U=Ge,v=He,$=m,le.fillStyle=X?"#edf1f7":"#06090e",le.fillRect(0,0,R+h*2,D+h*2),Xt(le,document.body,{origin:{left:J.left-h,top:J.top-h},region:{left:J.left-h,top:J.top-h,right:J.right+h,bottom:J.bottom+h},skip:ye,onStale:te,cacheKey:X?"light":"dark"})}}}},drawn(){Y&&!w.hidden&&(s.dataset.glassReady="true")},lost(){delete s.dataset.glassReady,w.hidden=!0}},O=f?s.parentElement:s,it=()=>{ee=!0,O.dataset.glassHeld="",e.wake()},Ne=()=>{ee&&(ee=!1,delete O.dataset.glassHeld,e.wake())},lt=oe=>{if(oe.target!==s||!["left","width","transform","opacity"].includes(oe.propertyName))return;ve=performance.now()+550;let pe=0;e.drive(h=>(pe+=h,me.dirty=!0,pe<.55))},Me=new MutationObserver(()=>te());Me.observe(s,{attributes:!0,attributeFilter:["class","style","aria-pressed"]}),O.addEventListener("pointerdown",it,{passive:!0}),window.addEventListener("pointerup",Ne,{passive:!0}),window.addEventListener("pointercancel",Ne,{passive:!0}),s.addEventListener("transitionrun",lt),o.set(s,{view:me,dispose(){clearTimeout(P),e.remove(me),Me.disconnect(),b.unobserve(s),E.unobserve(s),O.removeEventListener("pointerdown",it),window.removeEventListener("pointerup",Ne),window.removeEventListener("pointercancel",Ne),s.removeEventListener("transitionrun",lt),w.remove(),delete s.dataset.glassReady}}),b.observe(s),E.observe(s),e.add(me)}let T=s=>{s instanceof HTMLElement&&s.matches(Co)&&S(s),s.querySelectorAll(Co).forEach(S)};T(document),new MutationObserver(s=>{let p=!1;for(let f of s){for(let w of f.addedNodes)w instanceof Element&&!w.matches(".glass-canvas")&&(T(w),p=!0);f.removedNodes.length&&(p=!0)}for(let[f,w]of o)f.isConnected||(w.dispose(),o.delete(f));p&&u()}).observe(document.body,{childList:!0,subtree:!0}),new MutationObserver(()=>{for(let[s]of o)delete s.dataset.glassTint,delete s.dataset.glassReady;u()}).observe(document.documentElement,{attributes:!0,attributeFilter:["data-theme"]}),document.addEventListener("scroll",u,{passive:!0,capture:!0}),document.addEventListener("click",u),window.addEventListener("resize",u,{passive:!0}),Do.addEventListener("change",u),Ht.addEventListener("change",u),document.fonts?.ready.then(u)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",Fo,{once:!0}):Fo();})();
