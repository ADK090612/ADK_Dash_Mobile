(()=>{function rt(o,e,{omega:c,zeta:h},d){let p=o.x-e;if(h>.9995){let T=o.v+c*p,x=Math.exp(-c*d);o.x=e+(p+T*d)*x,o.v=(o.v-c*T*d)*x}else{let T=c*Math.sqrt(1-h*h),x=(o.v+h*c*p)/T,s=Math.exp(-h*c*d),f=Math.cos(T*d),m=Math.sin(T*d),k=(p*f+x*m)*s;o.x=e+k,o.v=s*T*(x*f-p*m)-h*c*k}let E=Math.max(1,Math.abs(e)),S=Math.abs(o.x-e)<5e-4*E&&Math.abs(o.v)<.005*E;return S&&(o.x=e,o.v=0),!S}var at={amount:3.55,stack:3,select:.45,selectReach:1.6,selectSpread:1.2,selectLeave:.5,reach:1.65,spread:3,hold:.2,riseSpeed:60,fadeSpeed:5.5,spreadSpeed:5,cover:.9,coverUntil:.1,coverFadeSpeed:10,halo:.35},U={line:1,band:.7,depth:.58,fall:1,soft:1,gain:1.8,dim:.65,under:.08,underFull:.24,reach:.55,reachMin:24,reachMax:96,near:.25,mid:.35,far:.4,bounce:.6,tint:1},bt={...at,reach:.7,spread:.7,riseSpeed:24,coverUntil:.5},xo={...at,stack:3.5,hold:.5},hn={...bt,stack:xo.stack,hold:xo.hold},le={on:!0,strength:.3,strengthDark:.16,press:1,size:.9,sizeMin:36,sizeMax:180,rise:.24,riseBounce:.2,fade:.42},So={press:{omega:16,zeta:.6},hoverX:{omega:17,zeta:.42},hoverY:{omega:12,zeta:.34},dropletOut:{omega:5,zeta:.72},dropletIn:{omega:13,zeta:.7},budBody:{omega:9,zeta:.6},budOut:{omega:10.8,zeta:.75},budIn:{omega:31.46,zeta:1},slide:{omega:14,zeta:.75},drag:{omega:40,zeta:.999}},te={on:!0,smallUntil:72,smallReach:4,smallReachPerPx:.15,reach:3,reachPerPx:.04,reachMax:10,resistance:.55,follow:.18,followPerPx:5e-4,release:.5,releaseBounce:.42,stretch:.5,stretchPerSpeed:7e-5,stretchPerDrift:5e-5,smallStretchMax:.2,stretchMax:.12,driftIn:12,driftOut:10},Ve={on:!0,reach:1.2,reachMin:2,reachMax:6,light:.07,lightFade:1};function Yo(o){return Ve.on?Math.min(Math.max(Ve.reach*o,Ve.reachMin),Math.max(Ve.reachMin,Ve.reachMax)):0}var jt=new WeakSet;function vo(o,e,c=.55){return e>0?Math.sign(o)*e*(1-1/(Math.abs(o)*c/e+1)):0}var yo=(o,e,c)=>o+(e-o)*c,I=(o,e=0,c=1)=>Math.max(e,Math.min(c,o)),zt=(o,e,c)=>{let h=I((c-o)/(e-o));return h*h*(3-2*h)};var qo=120,Mo=["uDrops[0]","uDrops[1]","uDrops[2]","uDrops[3]"],jo=`#version 300 es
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
uniform float uRefractFront;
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
  vec2 frontUv = gl_FragCoord.xy / uSize;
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
    // Glyphs use a gentler bend so strokes stay inside the moving lens at its edge.
    frontUv = toUv(at + bend * 0.2);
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
  // ADK: glyphs can follow the same bend without being blurred or washed out by frost.
  vec2 glyphUv = uRefractFront > 0.5 ? frontUv : gl_FragCoord.xy / uSize;
  float glyphCover = uRefractFront > 0.5 ? 1.0 : uFrost;
  vec4 fg = texture(uFront, glyphUv) * mask * cover * glyphCover * step(0.5, uTextured);
  outColor = fg + col * (1.0 - fg.a);
}
`;function Jo(){let o=document.createElement("canvas"),e=o.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!e)return null;let c=(t,n)=>{let i=e.createShader(t);return i?(e.shaderSource(i,n),e.compileShader(i),i):null},h=c(e.VERTEX_SHADER,jo),d=c(e.FRAGMENT_SHADER,Ko),p=e.createProgram();if(!h||!d||!p)return null;if(e.attachShader(p,h),e.attachShader(p,d),e.linkProgram(p),!e.getProgramParameter(p,e.LINK_STATUS)){for(let t of[h,d])e.getShaderParameter(t,e.COMPILE_STATUS)||console.warn("[liquid-glass] shader failed to compile",e.getShaderInfoLog(t));return null}e.useProgram(p),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let E=e.getAttribLocation(p,"a");e.enableVertexAttribArray(E),e.vertexAttribPointer(E,2,e.FLOAT,!1,0,0);let S=()=>{let t=document.createElement("canvas");return{canvas:t,ctx:t.getContext("2d")}},T=t=>{e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,t?e.LINEAR_MIPMAP_LINEAR:e.LINEAR)},x=t=>{let n=e.createTexture();return e.bindTexture(e.TEXTURE_2D,n),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4)),T(t),t&&e.generateMipmap(e.TEXTURE_2D),n},s=(t,n,i)=>{let l=n.width,r=n.height;!t.tex||t.w!==l||t.h!==r?(t.tex&&e.deleteTexture(t.tex),t.tex=e.createTexture(),e.bindTexture(e.TEXTURE_2D,t.tex),T(i),e.texStorage2D(e.TEXTURE_2D,i?Math.floor(Math.log2(Math.max(l,r)))+1:1,e.RGBA8,l,r),t.w=l,t.h=r):e.bindTexture(e.TEXTURE_2D,t.tex),e.texSubImage2D(e.TEXTURE_2D,0,0,0,e.RGBA,e.UNSIGNED_BYTE,n),i&&e.generateMipmap(e.TEXTURE_2D)},f=S(),m=S();if(!f.ctx||!m.ctx)return null;let k=12,B=new Map,D=0,q=(t,n)=>{let i=S();return i.canvas.width=t,i.canvas.height=n,i},z=(t,n,i,l)=>{let r=`${t}x${n}|${i}x${l}`,a=B.get(r);if(!a){if(B.size>=k){let u="",y=1/0;for(let[A,g]of B)g.used<y&&([u,y]=[A,g.used]);let R=B.get(u);for(let A of R?[R.back,R.front]:[])A&&(A.canvas.width=A.canvas.height=0);B.delete(u)}B.set(r,a={back:q(t,n),front:null,used:0})}return i&&!a.front&&(a.front=q(i,l)),a.used=++D,a},b={most:2},F=(t,n)=>{let i=t.refraction;if(!i||t.blob?.material||I(i.blurMix??1)<1)return 0;let l=Math.max(0,i.blur??0)*Math.min(1,Math.max(.05,t.tune?.frostEdge??1))*n;return l>0?I(Math.floor(Math.log2(l*.8)-.5),0,b.most):0},Q=new Map,v=S();if(!v.ctx)return null;let Y=[],W=new Map,H=.5,se=400,Le=2e3,oe=!1,$=!1,P={back:x(!0),front:x(!1)};e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,P.front),e.activeTexture(e.TEXTURE0);let O=120;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),e.uniform1i(e.getUniformLocation(p,"uBack"),0),e.uniform1i(e.getUniformLocation(p,"uFront"),1),e.uniform1i(e.getUniformLocation(p,"uAround"),2);let ie={area:15e4,sigma:5,texel:2.5,most:3};e.uniform1i(e.getUniformLocation(p,"uFrostPic"),3);let Se=e.getUniformLocation(p,"uFrostPass"),ve=0,X={tex:null,fbo:null,w:0,h:0,broken:!1},ue=(t,n)=>{if(X.broken)return!1;if(X.tex&&X.w>=t&&X.h>=n)return!0;let i=Math.max(X.w,t),l=Math.max(X.h,n);return X.tex&&e.deleteTexture(X.tex),X.tex=e.createTexture(),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,X.tex),T(!1),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA8,i,l),X.fbo??(X.fbo=e.createFramebuffer()),e.bindFramebuffer(e.FRAMEBUFFER,X.fbo),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,X.tex,0),X.broken=e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE,e.bindFramebuffer(e.FRAMEBUFFER,null),X.w=i,X.h=l,!X.broken},Ze=new Map,vt=t=>(Ze.has(t)||Ze.set(t,e.getUniformLocation(p,t)),Ze.get(t)??null),Be=[],He=[],Ge=[],w=(t,n,i,l,r)=>{He.push(t),Ge.push(i===void 0?1:l===void 0?2:r===void 0?3:4),Be.push(n,i??0,l??0,r??0)},yt=new Map,Mt=()=>{for(let t=0;t<He.length;t++){let n=t*4,i=Be[n],l=Be[n+1],r=Be[n+2],a=Be[n+3],u=yt.get(He[t]);if(u&&u[0]===i&&u[1]===l&&u[2]===r&&u[3]===a)continue;u?[u[0],u[1],u[2],u[3]]=[i,l,r,a]:yt.set(He[t],u=[i,l,r,a]);let y=vt(He[t]);Ge[t]===1?e.uniform1f(y,i):Ge[t]===2?e.uniform2f(y,i,l):Ge[t]===3?e.uniform3f(y,i,l,r):e.uniform4f(y,i,l,r,a)}},qe=new WeakMap,Pe=new Set,et=window.matchMedia("(prefers-reduced-motion: reduce)"),tt=!1,fe=document.createElement("canvas");fe.width=fe.height=1;let Oe=fe.getContext("2d",{willReadFrequently:!0}),St=/^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i,Xe=new Map,kt=t=>{if(!Oe)return[1,1,1,1];let n=St.test(t)&&!/currentcolor/i.test(t),i=n?Xe.get(t):void 0;if(i)return[i[0],i[1],i[2],i[3]];let l=document.createElement("span");l.style.color=t,document.body.appendChild(l);let r=getComputedStyle(l).color;l.remove(),Oe.clearRect(0,0,1,1),Oe.fillStyle=r,Oe.fillRect(0,0,1,1);let[a,u,y,R]=Oe.getImageData(0,0,1,1).data;return n&&(Xe.size>400&&Xe.clear(),Xe.set(t,[a/255,u/255,y/255,R/255])),[a/255,u/255,y/255,R/255]},ee={x:0,y:0,active:!1,moved:!1,mix:0},C={x:0,y:0,over:null,id:-1},j=new Map,_=!1,re=t=>t.canvas.parentElement,Ce=t=>!!t.blob&&Math.abs(C.x-(t.sx-t.bodyX+t.blob.x))<=t.blob.hx&&Math.abs(C.y-(t.sy+t.blob.y))<=t.blob.hy,ce=(t,n)=>{if((Math.abs(C.x-n.sx)>n.hx||Math.abs(C.y-n.sy)>n.hy)&&!Ce(n))return!1;if(n.free)return!0;let i=re(t);return!!i&&C.over instanceof Node&&i.contains(C.over)&&!i.matches(':disabled, [data-disabled], [aria-disabled="true"]')},Fe=t=>{let n=re(t);for(let[i,l]of j){let r=re(i);if(i!==t&&!l.free&&i.visible&&n&&r&&r!==n&&n.contains(r)&&ce(i,l))return!1}return!0},V=(t,n,i)=>{let l=j.get(t);if(!l)return!1;let r=l.press||l.key,a=le.on&&r?le.press:0;if(i){let u=l.glow.x!==a;return l.glow.x=a,l.glow.v=0,u}return rt(l.glow,a,r?{omega:2*Math.PI/Math.max(le.rise,.01),zeta:I(1-le.riseBounce,.05,1)}:{omega:2*Math.PI/Math.max(le.fade,.01),zeta:1},n)},me=":is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])",pe=new Map,ze=t=>{if(t<=0)return at;if(t>=1)return bt;let n={...at};for(let i of Object.keys(n))n[i]=yo(at[i],bt[i],t);return n},ye=(t,n,i,l)=>{let r=re(t);if(!r)return null;let a=pe.get(t);a||pe.set(t,a={glow:{x:0,v:0},spread:{x:0,v:0},x:0,y:0,hold:0,level:0,small:0,height:0,by:-1,key:!1,choice:!1});let u=r.getBoundingClientRect();a.glow.x<.08&&(a.spread.x=a.spread.v=0),a.x=n===void 0?0:I(n-(u.left+u.width/2),-u.width/2,u.width/2),a.y=i===void 0?0:I(i-(u.top+u.height/2),-u.height/2,u.height/2),a.choice=!!l,a.height=(l??r).offsetHeight,a.small=l?0:1-zt(2,2.4,r.offsetWidth/Math.max(a.height,1));let y=ze(a.small);return a.level=Math.min(Math.max(a.glow.x,0)+(l?y.select:1),y.stack),a.hold=y.hold,ae(),a},Et=(t,n,i)=>{let l=pe.get(t);if(!l)return!1;if(i){let A=l.glow.x!==0;return l.glow.x=l.glow.v=l.spread.x=l.spread.v=l.hold=0,A}let r=l.by!==-1||l.key||l.hold>0,a=l.hold>0;l.hold=Math.max(0,l.hold-n);let u=ze(l.small),y=rt(l.glow,r?l.level:0,{omega:r?u.riseSpeed:u.fadeSpeed,zeta:1},n),R=rt(l.spread,r||l.glow.x>.004?1:0,{omega:u.spreadSpeed,zeta:1},n);return a||y||R&&l.glow.x>.004},Re=t=>{let n=pe.get(t);if(!n||n.glow.x<=.004)return;let i=ze(n.small),l=Math.max(.5,t.grow??1),r=I(n.spread.x),a=n.choice?i.selectReach+i.selectSpread*r:i.reach+i.spread*r;return{x:n.x/l,y:n.y/l,r:n.height*a,amount:Math.max(0,n.glow.x)*i.amount,blob:1}},De=new Map,Ie=t=>{let n=De.get(t);return n||De.set(t,n={x:{x:0,v:0},y:{x:0,v:0},by:null,driftX:0,driftY:0,own:null,moved:"",scaled:""}),n},ct=(t,n)=>{let i=t.getBoundingClientRect();return{x:i.left+i.width/2-n.x.x,y:i.top+i.height/2-n.y.x}},to=(t,n)=>{n.by=null,t.held=!1},Io=(t,n,i)=>{let l=De.get(t);if(!l&&t.grow===void 0)return!1;let r=re(t);if(!r)return!1;let a=l??Ie(t);a.by&&(t.pull!==!0||!te.on)&&to(t,a);let u=1,y=1,R=!1;if(i)a.x.x=a.x.v=a.y.x=a.y.v=a.driftX=a.driftY=0;else if(a.by||a.x.x!==0||a.y.x!==0||a.x.v!==0||a.y.v!==0||a.driftX!==0||a.driftY!==0){let We=Math.max(r.offsetWidth,1),Ae=Math.max(r.offsetHeight,1),be=Math.max(We,Ae),je=be<=te.smallUntil,ht=0,Me=0,J=a.by;if(J){let we=ct(r,a),ne=je?J.nowX-J.x-(we.x-J.cx):J.nowX-I(J.nowX,we.x-We/2,we.x+We/2),Ee=je?J.nowY-J.y-(we.y-J.cy):J.nowY-I(J.nowY,we.y-Ae/2,we.y+Ae/2),it=je?te.smallReach+te.smallReachPerPx*be:Math.min(te.reachMax,te.reach+te.reachPerPx*be);ht=vo(ne,it,te.resistance),Me=vo(Ee,it,te.resistance),n>0&&(a.driftX+=((we.x-J.lastX)/n-a.driftX)*Math.min(1,n*te.driftIn),a.driftY+=((we.y-J.lastY)/n-a.driftY)*Math.min(1,n*te.driftIn)),J.lastX=we.x,J.lastY=we.y}else a.driftX=Math.abs(a.driftX)<1?0:a.driftX*Math.exp(-n*te.driftOut),a.driftY=Math.abs(a.driftY)<1?0:a.driftY*Math.exp(-n*te.driftOut);let ft=J?{omega:2*Math.PI/(te.follow+te.followPerPx*J.size),zeta:1}:{omega:2*Math.PI/te.release,zeta:1-te.releaseBounce},ot=rt(a.x,ht,ft,n),At=rt(a.y,Me,ft,n),Nt=je?te.smallStretchMax:te.stretchMax,mt=(we,ne,Ee)=>Math.min(Nt,te.stretch*Math.abs(we.x)/ne+te.stretchPerSpeed*Math.abs(we.v)+te.stretchPerDrift*Math.abs(Ee)),pt=mt(a.x,We,a.driftX),_e=mt(a.y,Ae,a.driftY);u=(1+pt)/Math.sqrt(1+_e),y=(1+_e)/Math.sqrt(1+pt),R=!!J||ot||At||a.driftX!==0||a.driftY!==0}let A=Math.abs(a.x.x)>.01||Math.abs(a.y.x)>.01,g=`${a.x.x.toFixed(3)}px`,G=`${a.y.x.toFixed(3)}px`,N=A?a.own?`calc(${a.own[0]} + ${g}) calc(${a.own[1]??"0px"} + ${G})`:`${g} ${G}`:"",L=t.grow??1,K=Math.abs(u-1)<1e-4&&Math.abs(y-1)<1e-4,ke=K?L===1?"":L.toFixed(4):`${(L*u).toFixed(5)} ${(L*y).toFixed(5)}`;(N!==a.moved||ke!==a.scaled)&&(R=!0),N!==a.moved&&(r.style.translate=a.moved=N),ke!==a.scaled&&(r.style.scale=a.scaled=ke);let ge=t.pulled??(t.pulled={x:0,y:0,sx:1,sy:1});return ge.x=A?a.x.x:0,ge.y=A?a.y.x:0,ge.sx=K?1:u,ge.sy=K?1:y,R},oo=t=>{let n=ee.x-t.screenX,i=ee.y-t.screenY,l=Math.hypot(n,i),r=t.cursorLight?ee.mix:0;return{aim:r>0&&l>.5?Math.round(Math.atan2(i,n)*(360/Math.PI))*Math.PI/360:-Math.PI/2,mix:r}},no=(t,n)=>{let i=le.on&&n.pointerLight!==!1?I(t.glow.x):0;if(i<=0)return null;let l=.2126*n.surface[0]+.7152*n.surface[1]+.0722*n.surface[2],r=t.onBlob&&t.blob?Math.max(t.blob.hx,t.blob.hy):Math.max(n.hx,n.hy),a=I(le.size*2*r,le.sizeMin,Math.max(le.sizeMin,le.sizeMax));return[t.x,t.y,a,i*I(yo(le.strengthDark,le.strength,zt(.25,.6,l)))]},Tt=4,ro=Array.from({length:Tt},(t,n)=>["uNear","uNearShape","uNearTint","uNearLine","uNearLook","uNearShade","uNearMirror","uNearGlow","uNearLight"].map(i=>`${i}[${n}]`)),Oo=Array.from({length:Tt},(t,n)=>`uNearPair[${n}]`),st=ro[0].length*4+2,Ht=t=>t.refraction?t.strength*Math.max(0,t.tune?.mirror??1)*I((1-t.refraction.frost)/.4):0,Uo=t=>{let n=t.reflection?I(t.reflection.height*U.reach,U.reachMin,Math.max(U.reachMin,U.reachMax)):0;return{deep:Math.max(.01,U.depth)*Math.max(1,Math.min(t.hx,t.hy,n||1/0)),reach:Ht(t)>0&&t.reflection?n:0,soft:Math.max(0,U.soft)*n}},Ue=new Map,Xt=new Set,Lt=!1,Wo=(t,n)=>{let i=re(t);if(!i||!n||n.width<2||n.height<2)return null;let l=n.scale&&n.scale>0?n.scale:1,r=Math.max(0,Math.min(n.radius,n.hx-.5,n.hy-.5)),a=n.refraction?(n.band??0)*n.unit:0;return{v:t,m:n,host:i,g:l,sx:n.screenX,sy:n.screenY,x:n.screenX+n.bodyX*l,y:n.screenY,hx:Math.max(n.hx,.5*n.unit)*l,hy:Math.max(n.hy,.5*n.unit)*l,r:r*l,fr:Math.min(Math.max(r,a),Math.max(0,Math.min(n.hx,n.hy)-.5))*l,rest:qo*n.unit*l,du:n.unit*l}},Ho=(t,n,i,l,r)=>{let a=1/t.du,u=n.m,y=u.refraction,R=u.border?Math.max(0,u.borderWidth??1):0,A=u.border??u.color;r.push((n.x-t.sx)*a,(n.y-t.sy)*a,n.hx*a,n.hy*a),r.push(n.r*a,n.fr*a,Math.max(i*a,.001),Math.max(u.bevel,2)*n.du*a),r.push(u.color[0],u.color[1],u.color[2],y?I(y.frost):0),r.push(A[0],A[1],A[2],R>0?I(u.borderAlpha??1):0),r.push((y?.refract??0)*n.du*a,y?1:0,R*n.g*a,oo(u).aim),r.push(u.shadow*u.strength,u.shadowSoftness*n.du*a,u.shadowOffset*n.du*a,n.du*a);let g=Uo(u),G=Ht(t.m);r.push(g.deep*n.g*a,g.reach*n.g*a,g.soft*n.g*a,G>0?Ht(u)/G:0);let N=u.glow??Re(n.v);N?r.push((n.sx+N.x*n.g-t.sx)*a,(n.sy+N.y*n.g-t.sy)*a,N.r*n.g*a,Math.max(0,N.amount)):r.push(0,0,1,0);let L=j.get(n.v),K=L?no(L,u):null;K?r.push((n.sx+K[0]*n.g-t.sx)*a,(n.sy+K[1]*n.g-t.sy)*a,K[2]*n.g*a,K[3]):r.push(0,0,1,0),r.push(t.host.compareDocumentPosition(n.host)&Node.DOCUMENT_POSITION_FOLLOWING?1:0,l)},Xo=t=>{let n=[],i=new Set;for(let u of Pe){if(u.button!==!0||!u.visible)continue;i.add(u);let y=t.get(u);y===void 0&&t.set(u,y=u.lens(!1));let R=Wo(u,y);R&&n.push(R)}Xt=i;let l=new Set,r=new Set,a=new Set;for(let u of n){let y=[];for(let N of n){if(N===u||u.host.contains(N.host)||N.host.contains(u.host))continue;let L=Yo(Math.min(u.rest,N.rest));if(L<=0)continue;let K=Math.max(Math.abs(N.x-u.x)-u.hx-N.hx,Math.abs(N.y-u.y)-u.hy-N.hy),ke=L*(1-zt(.5,1,K/L));ke>.05&&y.push({b:N,gap:K,k:ke,join:(1-zt(L/4,L/2,K))*I(Ve.light)})}y.sort((N,L)=>N.gap-L.gap);let R=[],A=[];for(let{b:N,k:L,join:K}of y.slice(0,Tt))Ho(u,N,L,K,R),A.push(N.host);let g=Ue.get(u.v);((g?.length??0)!==R.length||R.some((N,L)=>N!==g[L]))&&l.add(u.v),R.length?(Ue.set(u.v,R),a.add(u.v)):Ue.delete(u.v);let G=u.v.near??[];(G.length!==A.length||A.some(N=>!G.includes(N)))&&(u.v.near=A.length?A:void 0,r.add(u.v))}for(let u of[...Ue.keys()])a.has(u)||(Ue.delete(u),l.add(u));return{changed:l,regrouped:r}},_t=(t,n,i,l)=>{let r=l!==void 0?l:t.lens(n),a=qe.get(t);if(a||qe.set(t,a={sent:[],box:""}),!r||r.width<2||r.height<2){t.ctx.clearRect(0,0,t.canvas.width,t.canvas.height),a.sent.length=0;return}let u=`${r.left}|${r.top}|${r.width}|${r.height}`;if(u!==a.box){a.box=u;let M=t.canvas.style;M.left=`${r.left}px`,M.top=`${r.top}px`,M.width=`${r.width}px`,M.height=`${r.height}px`}let y=Math.min(window.devicePixelRatio||1,2),R=Math.max(2,Math.round(r.width*y)),A=Math.max(2,Math.round(r.height*y));(t.canvas.width!==R||t.canvas.height!==A)&&(t.canvas.width=R,t.canvas.height=A,a.sent.length=0);let g=r.unit,G=r.refraction,N=!0,L,K,ke=!!G&&G.paint.length>1,ge=F(r,y);if(G){L=Q.get(t),L||Q.set(t,L={back:{tex:null,w:0,h:0},front:{tex:null,w:0,h:0},w:0,h:0,skip:0,at:0});let M=performance.now(),xe=L.w===R&&L.h===A&&L.skip===ge;if(N=!i&&xe&&M-L.at<O,!N){let de=ge?Math.max(2,Math.ceil(R/2**ge)):R,Te=ge?Math.max(2,Math.ceil(A/2**ge)):A,he=z(de,Te,ke?R:0,ke?A:0);he.back.ctx.setTransform(1,0,0,1,0,0),he.back.ctx.clearRect(0,0,de,Te),ge?he.back.ctx.setTransform(de/r.width,0,0,Te/r.height,0,0):he.back.ctx.setTransform(y,0,0,y,0,0),ke&&he.front&&(he.front.ctx.setTransform(1,0,0,1,0,0),he.front.ctx.clearRect(0,0,R,A),he.front.ctx.setTransform(y,0,0,y,0,0)),N=G.paint(he.back.ctx,(he.front??m).ctx)===!1&&xe,N||(K=he,L.w=R,L.h=A,L.skip=ge,L.at=M)}}Be.length=He.length=Ge.length=0;let We=G?I((1-G.frost)/.4):0,Ae=r.strength*Math.max(0,r.tune?.mirror??1)*We,be=Ae>.001?r.reflection:void 0;if(n&&r.reflection&&!be){let M=W.get(t);M&&(M.due=!0)}let je;if(be){let M=W.get(t);M||W.set(t,M={pic:{tex:null,w:0,h:0},w:0,h:0,at:0,left:0,top:0,reach:0,due:!0,timer:0,busy:!1});let xe=M,de=I(be.height*U.reach,U.reachMin,Math.max(U.reachMin,U.reachMax)),Te=Math.max(2,Math.ceil((r.width+2*de)*H)),he=Math.max(2,Math.ceil((r.height+2*de)*H)),Gt=performance.now();if((n||be.live&&i||M.w!==Te||M.h!==he||M.reach!==de)&&(M.due=!0),M.due&&M.w&&oe&&!be.live&&Gt-M.at<Le)M.busy=!0;else if(M.due&&M.w&&Gt-M.at<se)M.timer||(M.timer=window.setTimeout(()=>{xe.timer=0,W.get(t)===xe&&(t.repaint=!0,ae())},se-(Gt-M.at)));else if(M.due){M.due=!1,(v.canvas.width!==Te||v.canvas.height!==he)&&(v.canvas.width=Te,v.canvas.height=he);let Pt=v.ctx;Pt.setTransform(1,0,0,1,0,0),Pt.clearRect(0,0,Te,he),Pt.setTransform(H,0,0,H,de*H,de*H),be.paint(Pt,de),je=M,M.w=Te,M.h=he,M.at=Gt,M.left=r.left,M.top=r.top,M.reach=de,Y.push(M),N=!1}w("uAroundBox",(M.left-r.left-M.reach)/g,(M.top-r.top-M.reach)/g,M.w/H/g,M.h/H/g),w("uAroundScale",H*g),w("uReach",de/g)}else w("uAroundBox",0,0,1,1),w("uAroundScale",1),w("uReach",0);w("uTextured",G?1:0),w("uRefractFront",G?.refractFront?1:0),w("uRefract",G?.refract??0),w("uMag",G?.magnify??0),w("uDisp",G?.dispersion??0),w("uBlurCenter",G?.blurCenter??0),w("uBlurEdge",G?.blurEdge??0),w("uBlurShift",Math.log2(Math.max(g*y/2.27,.001))),w("uFrost",G?.frost??0),w("uBackSkip",ge),w("uFrostBlur",Math.max(0,G?.blur??0)/g),w("uFrostMix",I(G?.blurMix??1));let ht=Math.max(0,G?.radial??0);w("uRadial",ht*window.innerWidth/g,ht*window.innerHeight/g);let Me=G?.bezel&&G.bezel.depth>0?G.bezel:void 0;w("uBezel",Me?Me.depth/g:0,Me?Me.bend/g:0,Me?I(Me.zoom??1,.25,8):1,Me?Math.max(0,Me.split??0):0),w("uBezelShine",Me?I(Me.shine??0):0),w("uCssPx",1/g),w("uSize",R,A),w("uUnit",g*y),w("uDevicePx",1/(g*y)),w("uCenter",r.cx/g,r.cy/g),w("uHalf",Math.max(r.hx/g,.5),Math.max(r.hy/g,.5));let J=Math.max(0,Math.min(r.radius,r.hx-.5,r.hy-.5)/g);w("uRadius",J);let ft=G?Me?Me.depth/g:r.band??0:0;w("uBand",ft);let ot=M=>Math.min(Math.max(M,ft),Math.max(0,(Math.min(r.hx,r.hy)-.5)/g));w("uFieldRadius",ot(J));let[At,Nt,mt,pt]=r.corners?r.corners.map(M=>Math.max(0,Math.min(M,r.hx-.5,r.hy-.5)/g)):[J,J,J,J];w("uCorners",At,Nt,mt,pt),w("uFieldCorners",ot(At),ot(Nt),ot(mt),ot(pt)),w("uBodyX",r.bodyX/g),w("uDrop",(r.droplet?.x??0)/g,(r.droplet?.r??0)/g,(r.droplet?.k??0)/g);let _e=r.droplets,we=_e?Math.min(Mo.length,_e.length):0;w("uDropCount",we);for(let M=0;M<we;M++)w(Mo[M],_e[M].x/g,_e[M].y/g,_e[M].r/g,_e[M].k/g);let ne=r.blob;w("uBlob",(ne?.x??0)/g,(ne?.y??0)/g,(ne?.hx??0)/g,(ne?.hy??0)/g),w("uBlobShape",(ne?.r??0)/g,(ne?.k??0)/g),w("uBlobNeck",(ne?.neck?.x??0)/g,(ne?.neck?.w??0)/g),w("uBlobFade",ne?.fade?.amount??0,ne?.fade?.reach??.5);let Ee=ne?.material;w("uBlobMat",I(Ee?.frost??0),Math.max(0,Ee?.blur??0)/g,Math.max(.05,Ee?.bendCurve??1.6),.35*Math.max(.05,Ee?.bendDepth??1)),w("uBlobLine",Math.max(0,Ee?.borderWidth??0)/g,I(Ee?.borderAlpha??0),Ee?1:0,I(Ee?.borderShade??1));let it=Ee?.color??r.color;w("uBlobLook",it[0],it[1],it[2],Math.max(0,Ee?.saturation??r.tune?.saturation??1)),w("uBevel",Math.max(r.bevel,2));let Ne=r.tune??{};w("uRim",.55*r.strength*(Ne.rim??1)),w("uCaustic",.08*r.strength*(Ne.caustic??1)),w("uInner",.1*r.strength*(Ne.inner??1)),w("uTopRefl",.3*r.strength*(Ne.reflection??1)),w("uTopBase",.02*r.strength*(Ne.reflection??1)),w("uRimWidth",Math.max(.05,Ne.rimWidth??1)),w("uFresnel",.02*(Ne.fresnel??1));let mo=r.reflection?I(r.reflection.height*U.reach,U.reachMin,Math.max(U.reachMin,U.reachMax)):0,$o=Math.max(.01,U.depth)*Math.max(1,Math.min(r.hx,r.hy,mo||1/0))/g;w("uMirror",I(U.line)*Ae,U.band*Ae,$o,I(U.dim)),w("uSoft",Math.max(0,U.soft)*mo/g);let Vt=Math.max(U.near+U.mid+U.far,.001);w("uSeen",U.near/Vt,U.mid/Vt,U.far/Vt,Math.max(0,U.gain)),w("uBounce",Math.max(0,U.bounce),I(U.tint)*We),w("uFall",Math.max(.05,U.fall)),w("uUnder",Math.max(0,U.under),Math.max(U.under+.001,U.underFull)),w("uBendCurve",Math.max(.05,Ne.bendCurve??1.6)),w("uEdgeBand",.35*Math.max(.05,Ne.bendDepth??1)),w("uSaturation",Math.max(0,Ne.saturation??1)),w("uFrostEdge",Math.max(.05,Ne.frostEdge??1)),w("uShadow",r.shadow*r.strength),w("uShadowSoft",r.shadowSoftness),w("uShadowOffset",r.shadowOffset),w("uShadowFlush",r.shadowFlush?1:0),w("uSurface",...r.surface),w("uColor",...r.color),w("uEdgeClear",r.edgeClear),w("uBorder",...r.border??r.color);let Yt=r.outline&&r.outline.alpha>0?Math.max(0,r.outline.width):0;w("uBorderWidth",r.border?(Math.max(0,r.borderWidth??1)+Yt)/g:0),w("uOutline",...r.outline?.color??r.color,Yt?I(r.outline.alpha):0),w("uOutlineWidth",Yt/g),w("uBorderAlpha",I(r.borderAlpha??1));let{aim:po,mix:Vo}=oo(r);w("uLightDir",Math.cos(po),Math.sin(po)),w("uLightMix",Vo);let Ke=r.glow??Re(t);w("uGlow",(Ke?.x??0)/g,(Ke?.y??0)/g,(Ke?.r??0)/g,Math.max(0,Ke?.amount??0)),w("uGlowHalo",Ke?.halo?Ke.halo.around==="blob"&&ne?2:1:0,I(Ke?.halo?.amount??0)),w("uGlowBlob",I(Ke?.blob??1));let Z=j.get(t),nt=r.lightOf&&r.lightOf!==t?j.get(r.lightOf):void 0;if(nt)Z={...nt,x:nt.x+nt.sx-nt.bodyX-r.screenX,y:nt.y+nt.sy-r.screenY};else if(le.on&&r.pointerLight!==!1){if(!Z){let xe=re(t);Z={glow:{x:0,v:0},x:0,y:0,press:!1,key:!1,free:!!xe&&getComputedStyle(xe).pointerEvents==="none",sx:0,sy:0,hx:0,hy:0,bodyX:0,blob:null,onBlob:!1},j.set(t,Z)}Z.sx=r.screenX+r.bodyX,Z.sy=r.screenY,Z.hx=r.hx,Z.hy=r.hy,Z.bodyX=r.bodyX,Z.blob=ne?{x:ne.x,y:ne.y,hx:ne.hx,hy:ne.hy}:null;let M=Z.press||C.id!==-1&&ce(t,Z)&&Fe(t);M!==Z.press&&(_=!0,M&&(Z.x=C.x-r.screenX,Z.y=C.y-r.screenY,Z.onBlob=Ce(Z)&&(Math.abs(C.x-Z.sx)>Z.hx||Math.abs(C.y-Z.sy)>Z.hy))),Z.press=M}let gt=Z?no(Z,r):null;gt?w("uLight",gt[0]/g,gt[1]/g,gt[2]/g,gt[3]):w("uLight",0,0,1,0);let Je=t.button===!0&&Ve.on?Ue.get(t):void 0,qt=Je?Math.min(Tt,Je.length/st):0;w("uNearCount",qt),qt&&w("uNearFade",Math.max(.01,Ve.lightFade));for(let M=0;M<qt;M++){let xe=ro[M];for(let de=0;de<xe.length;de++){let Te=M*st+de*4;w(xe[de],Je[Te],Je[Te+1],Je[Te+2],Je[Te+3])}w(Oo[M],Je[M*st+st-2],Je[M*st+st-1])}if(N&&a.sent.length===Be.length&&Be.every((M,xe)=>M===a.sent[xe]))return;a.sent=Be.slice(),(o.width<R||o.height<A)&&(o.width=Math.max(o.width,R),o.height=Math.max(o.height,A)),e.viewport(0,0,R,A),e.activeTexture(e.TEXTURE0),L&&K?s(L.back,K.back.canvas,!0):e.bindTexture(e.TEXTURE_2D,L?.back.tex??P.back),e.activeTexture(e.TEXTURE1),L&&K?.front&&ke?s(L.front,K.front.canvas,!1):e.bindTexture(e.TEXTURE_2D,ke&&L?.front.tex||P.front),e.activeTexture(e.TEXTURE2),je?s(je.pic,v.canvas,!0):e.bindTexture(e.TEXTURE_2D,be&&W.get(t)?.pic.tex||P.back),Mt();let go=G&&!ne?.material?Math.max(0,G.blur??0)*Math.min(1,Math.max(.05,Ne.frostEdge??1))*y:0,$e=go>=ie.sigma&&4*r.hx*r.hy*y*y>=ie.area?Math.min(ie.most,Math.floor(go/ie.texel)):0,bo=$e>=2?Math.ceil(R/$e)+1:0,wo=$e>=2?Math.ceil(A/$e)+1:0;if($e>=2&&ue(bo,wo)){let M=1/($e*X.w),xe=1/($e*X.h);e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,P.front),e.bindFramebuffer(e.FRAMEBUFFER,X.fbo),e.invalidateFramebuffer(e.FRAMEBUFFER,[e.COLOR_ATTACHMENT0]),e.viewport(0,0,bo,wo),e.uniform4f(Se,1,$e,M,xe),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,R,A),e.bindTexture(e.TEXTURE_2D,X.tex),e.uniform4f(Se,2,$e,M,xe),ve=2}else ve&&(e.uniform4f(Se,0,1,0,0),ve=0);e.drawArrays(e.TRIANGLES,0,3),t.ctx.clearRect(0,0,R,A),t.ctx.drawImage(o,0,o.height-A,R,A,0,0,R,A),t.drawn?.()},dt=new Set,ao=t=>{let n=!1;for(let i of[...dt])i(t)?n=!0:dt.delete(i);return n},Rt=!1,Bt=0,so=t=>{let n=Bt?Math.min((t-Bt)/1e3,.03333333333333333):.016666666666666666;Bt=t,Rt=ao(n),Rt?requestAnimationFrame(so):Bt=0},io=()=>{Rt||!dt.size||(Rt=!0,requestAnimationFrame(so))},Ct=0,Ft=0,_o=t=>{if(Ct=0,tt)return;let n=Ft?Math.min((t-Ft)/1e3,1/30):1/60;Ft=t;let i=et.matches,l=ee.active&&!i?1:0,r=ee.mix;ee.mix+=(l-ee.mix)*Math.min(1,n*6),Math.abs(ee.mix-l)<.002&&(ee.mix=l);let a=ee.moved||ee.mix!==r;ee.moved=!1;let u=ee.mix!==l;oe=$||u,ao(n)&&(u=oe=!0);let y=Ve.on;if(!y&&Ue.size){for(let g of Ue.keys())g.near=void 0,g.dirty=!0;Ue.clear()}let R=[],A=Lt;Lt=!1;for(let g of Pe){let G=g.step(n,i),N=Io(g,n,i),L=G||N,K=V(g,n,i),ke=Et(g,n,i),ge=K||ke;(L||ge)&&(u=oe=!0);let We=y&&g.button===!0;if(We&&g.visible!==Xt.has(g)&&(A=!0),!g.visible)continue;let Ae=g.repaint===!0;if(L||ge||g.dirty||Ae||a){let be=g.dirty;g.dirty=!1,g.repaint=!1,We?R.push({v:g,refresh:be,repaint:L||be||Ae}):_t(g,be,L||be||Ae)}}if(y&&(R.length||A)){let g=new Map;for(let L of R)g.set(L.v,L.v.lens(L.refresh));let{changed:G,regrouped:N}=Xo(g);for(let L of R)_t(L.v,L.refresh,L.repaint||N.has(L.v),g.get(L.v));for(let L of G)L.visible&&!R.some(K=>K.v===L)&&_t(L,!1,N.has(L),g.get(L))}if(_&&(u=!0),_=!1,u)for(let g of Y)g.busy=!0;if(Y.length=0,$=u,u)ae();else{Ct||(Ft=0);let g=!1;for(let[G,N]of W)N.busy&&(N.busy=!1,N.due=!0,N.at=0,G.repaint=!0,g=!0);g&&ae()}},ae=()=>{!Ct&&!tt&&(Ct=requestAnimationFrame(_o))},Dt=()=>{for(let t of Pe)t.dirty=!0;ae()};window.addEventListener("pointermove",t=>{t.pointerType==="mouse"&&(ee.x=t.clientX,ee.y=t.clientY,ee.active=!0,ee.moved=!0,ae())},{passive:!0}),document.documentElement.addEventListener("pointerleave",()=>{ee.active=!1,ee.moved=!0,ae()}),window.addEventListener("pointerdown",t=>{if(!te.on||t.button!==0||et.matches||!(t.target instanceof Node)||jt.has(t))return;let n=null,i=null;for(let a of Pe){let u=re(a);if(!(a.pull!==!0||!u||!u.contains(t.target)||u.matches(':disabled, [data-disabled], [aria-disabled="true"]'))){if(De.get(a)?.by)return;(!i||i.contains(u))&&(n=a,i=u)}}if(!n||!i)return;let l=Ie(n);if(!l.moved){let a=getComputedStyle(i).translate;l.own=!a||a==="none"?null:a.split(" ")}let r=ct(i,l);l.by={id:t.pointerId,x:t.clientX,y:t.clientY,nowX:t.clientX,nowY:t.clientY,cx:r.x,cy:r.y,lastX:r.x,lastY:r.y,size:Math.max(i.offsetWidth,i.offsetHeight)},l.driftX=l.driftY=0,n.held=!0,ae()},{passive:!0,capture:!0}),window.addEventListener("pointermove",t=>{for(let n of De.values())n.by?.id===t.pointerId&&(n.by.nowX=t.clientX,n.by.nowY=t.clientY,ae())},{passive:!0,capture:!0});let lo=t=>{for(let[n,i]of De)i.by?.id===t.pointerId&&(to(n,i),ae())};window.addEventListener("pointerup",lo,{passive:!0,capture:!0}),window.addEventListener("pointercancel",lo,{passive:!0,capture:!0});let $t=()=>{ee.moved=!0,ae()};window.addEventListener("pointermove",t=>{!le.on||t.pointerId!==C.id||(C.x=t.clientX,C.y=t.clientY,C.over=t.target,$t())},{passive:!0,capture:!0}),window.addEventListener("pointerdown",t=>{!le.on||t.button!==0||jt.has(t)||(C.x=t.clientX,C.y=t.clientY,C.over=t.target,C.id=t.pointerId,$t())},{passive:!0,capture:!0});let uo=t=>{if(t.pointerId===C.id){C.id=-1;for(let n of j.values())n.press=!1;$t()}};window.addEventListener("pointerup",uo,{passive:!0,capture:!0}),window.addEventListener("pointercancel",uo,{passive:!0,capture:!0}),window.addEventListener("pointerdown",t=>{if(t.button!==0||jt.has(t)||!(t.target instanceof Node))return;let n=t.target instanceof Element?t.target.closest(me):null,i=n&&!n.matches('[data-disabled], [aria-disabled="true"]')?n:null,l=null,r=null;for(let u of Pe){let y=re(u);!y||y.matches(':disabled, [data-disabled], [aria-disabled="true"]')||(u.button===!0?!(u.pressArea??y).contains(t.target):!i||u.choices===!1||!u.visible||!y.contains(i))||(!r||r.contains(y))&&(l=u,r=y)}let a=l&&ye(l,t.clientX,t.clientY,l.button===!0?void 0:i??void 0);a&&(a.by=t.pointerId)},{passive:!0,capture:!0});let co=t=>{for(let n of pe.values())n.by===t.pointerId&&(n.by=-1,ae())};window.addEventListener("pointerup",co,{passive:!0,capture:!0}),window.addEventListener("pointercancel",co,{passive:!0,capture:!0});let ho=t=>{if(t.key!==" "&&t.key!=="Enter")return;let n=t.type==="keydown";if(n&&t.repeat)return;if(!n){for(let y of pe.values())y.key=!1;return ae()}let i=document.activeElement;if(!i)return;let l=i.closest(me),r=l&&!l.matches('[data-disabled], [aria-disabled="true"]')?l:null,a=null,u=null;for(let y of Pe){let R=re(y);if(!(!R||R.matches(':disabled, [data-disabled], [aria-disabled="true"]')))if(y.button===!0){if(!i.contains(y.canvas))continue;let A=ye(y);A&&(A.key=!0)}else r&&y.choices!==!1&&y.visible&&R.contains(r)&&(!u||u.contains(R))&&(a=y,u=R)}if(a&&r){let y=r.getBoundingClientRect(),R=ye(a,y.left+y.width/2,y.top+y.height/2,r);R&&(R.key=!0)}ae()};window.addEventListener("keydown",ho,!0),window.addEventListener("keyup",ho,!0),window.addEventListener("focusout",()=>{for(let t of pe.values())t.key=!1;ae()},!0);let fo=t=>{if(t.key!==" "&&t.key!=="Enter")return;let n=t.type==="keydown";if(n&&(!le.on||t.repeat))return;let i=document.activeElement;for(let[l,r]of j){let a=n&&!r.free&&!!i&&i.contains(l.canvas);a&&!r.key&&!r.press&&(r.x=r.bodyX,r.y=0),r.key=a}ae()};return window.addEventListener("keydown",fo,!0),window.addEventListener("keyup",fo,!0),window.addEventListener("focusout",()=>{for(let t of j.values())t.key=!1;ae()},!0),new MutationObserver(Dt).observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme","style"]}),new MutationObserver(Dt).observe(document.body,{attributes:!0,attributeFilter:["data-theme"],subtree:!0}),window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",Dt),window.addEventListener("resize",Dt,{passive:!0}),o.addEventListener("webglcontextlost",()=>{tt=!0;for(let t of Pe)t.lost(),t.ctx.clearRect(0,0,t.canvas.width,t.canvas.height);for(let[t,n]of De){let i=re(t);t.held=!1,i&&n.moved&&(i.style.translate=""),i&&n.scaled&&(i.style.scale="")}De.clear(),io(),It=void 0}),{add:t=>{Pe.add(t),Lt=!0,ae()},remove:t=>{Pe.delete(t),j.delete(t),pe.delete(t),t.button===!0&&(Lt=!0,ae()),Ue.delete(t),Xt.delete(t),t.near=void 0;let n=De.get(t);if(n){De.delete(t),t.held=!1;let r=re(t);r&&n.moved&&(r.style.translate=""),r&&n.scaled&&(r.style.scale="")}let i=W.get(t);i&&(W.delete(t),clearTimeout(i.timer),e.deleteTexture(i.pic.tex));let l=Q.get(t);l&&(Q.delete(t),e.deleteTexture(l.back.tex),e.deleteTexture(l.front.tex))},wake:ae,drive:t=>(dt.add(t),tt?io():ae(),()=>void dt.delete(t)),resolveColor:kt}}var It;function ko(){return typeof window>"u"?null:(It===void 0&&(It=Jo()),It)}var wt=o=>!!o&&o!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(o)&&!/\/\s*0\)$/.test(o);function Qe(o,e){let c=[],h=0,d=0;for(let p=0;p<o.length;p++){let E=o[p];E==="("?h++:E===")"?h--:E===e&&h===0&&(c.push(o.slice(d,p)),d=p+1)}return c.push(o.slice(d)),c.map(p=>p.trim()).filter(Boolean)}var xt=(o,e)=>o.endsWith("%")?e*parseFloat(o)/100:parseFloat(o)||0;function lt(o,e){if(!o)return e/2;let c=/^calc\(([-\d.]+)% ([+-]) ([\d.]+)px\)$/.exec(o);return c?e*Number(c[1])/100+(c[2]==="-"?-1:1)*Number(c[3]):/^-?[\d.]/.test(o)?xt(o,e):o==="left"||o==="top"?0:o==="right"||o==="bottom"?e:e/2}function Qt(o,e,c){let[h,d,p,E]=Qe(o," ");return E?[h==="right"?e-lt(d,e):lt(d,e),p==="bottom"?c-lt(E,c):lt(E,c)]:((h==="top"||h==="bottom"||d==="left"||d==="right")&&([h,d]=[d,h]),[lt(h,e),lt(d,c)])}var Eo=new WeakMap;function ut(o,e=""){let c=Eo.get(o);if(c&&c.key===e)return c.ok;let h=!1;try{let d=document.createElement("canvas");d.width=d.height=1;let p=d.getContext("2d",{willReadFrequently:!0});p&&(p.drawImage(o,0,0,1,1),p.getImageData(0,0,1,1),h=!0)}catch{}return Eo.set(o,{key:e,ok:h}),h}var Kt=new WeakMap;function Zt(o,e){if(o.complete)return o.naturalWidth>0;if(!e)return!1;let c=Kt.get(o);if(!c){let h=c=new Set;Kt.set(o,h),o.addEventListener("load",()=>{Kt.delete(o),h.forEach(d=>d())},{once:!0})}return c.add(e),!1}var Qo=o=>{try{let e=new URL(o,location.href);return e.protocol==="data:"||e.protocol==="blob:"||e.origin===location.origin}catch{return!1}},Ot=new Map;function Ao(o){let e=Ot.get(o);return e||(Ot.size>200&&Ot.clear(),e=new Image,Qo(o)||(e.crossOrigin="anonymous"),e.decoding="async",e.src=o,Ot.set(o,e)),e}function To(o,e,c,h,d,p,E){let S=E.objectFit,T=d.w,x=d.h;if(S!=="fill"){let k=Math.min(d.w/c,d.h/h),B=S==="cover"?Math.max(d.w/c,d.h/h):S==="none"?1:S==="scale-down"?Math.min(1,k):k;T=c*B,x=h*B}let[s,f]=Qt(E.objectPosition,d.w-T,d.h-x),m=p>0||T>d.w+.5||x>d.h+.5;m&&(o.save(),o.beginPath(),o.roundRect(d.x,d.y,d.w,d.h,p),o.clip()),o.drawImage(e,d.x+s,d.y+f,T,x),m&&o.restore()}var Lo=new WeakMap,Ro=!1;function Zo(o,e,c,h,d,p){if(Ro)return;let E=`${c}|${p}|${Math.round(h.w)}x${Math.round(h.h)}`,S=Lo.get(e);if(!S||S.key!==E){let T=e.cloneNode(!0),x=[e,...e.querySelectorAll("*")],s=[T,...T.querySelectorAll("*")];x.forEach((m,k)=>{let B=getComputedStyle(m),D=s[k];D.removeAttribute("class"),D.style.fill=B.fill,D.style.stroke=B.stroke,D.style.animation="none"}),T.setAttribute("xmlns","http://www.w3.org/2000/svg"),T.setAttribute("width",String(h.w)),T.setAttribute("height",String(h.h)),T.style.color=c;let f=new Image;f.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(T))}`,S={key:E,image:f},Lo.set(e,S)}Zt(S.image,d)&&(ut(S.image)?o.drawImage(S.image,h.x,h.y,h.w,h.h):Ro=!0)}function Bo(o,e){let c=[];for(let h of o){let d=Qe(h," "),p=[];for(;d.length&&/^-?[\d.]+(%|px)$/.test(d[d.length-1]);)p.unshift(d.pop());if(!d.length)continue;let E=d.join(" ").replace(/currentcolor/gi,e);p.length||c.push({color:E,at:null,px:!1});for(let S of p)c.push({color:E,at:parseFloat(S),px:S.endsWith("px")})}return c.length>1?c:null}function en(o,e){let c=/^url\((['"]?)(.*)\1\)$/.exec(o);if(c)return{kind:"url",src:c[2]};let h=/^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(o);if(!h)return null;let d=!!h[1],p=Qe(h[3],","),E=p[0]??"",S=E.replace(/\bin\s+[\w-]+(\s+\w+\s+hue)?/i,"").trim(),T=S===""&&E!=="";if(h[2]==="linear"){let B=Math.PI,D="",q=T;if(/^to\s/.test(S)){let b=/top/.test(S)?"t":/bottom/.test(S)?"b":"",F=/left/.test(S)?"l":/right/.test(S)?"r":"";b&&F?D=b+F:B={t:0,r:Math.PI/2,b:Math.PI,l:Math.PI*1.5}[b||F]??Math.PI,q=!0}else if(/^-?[\d.]+(deg|grad|rad|turn)$/.test(S)){let b=parseFloat(S);B=S.endsWith("turn")?b*Math.PI*2:S.endsWith("grad")?b*Math.PI/200:S.endsWith("rad")?b:b*Math.PI/180,q=!0}let z=Bo(q?p.slice(1):p,e);return z&&{kind:"linear",repeating:d,stops:z,angle:B,corner:D}}let x=T||/^(circle|ellipse|closest-|farthest-|at\s|-?[\d.]+(px|%))/.test(S),[s="",f="center"]=x?S.split(/\s*\bat\s+/):[],m=s.match(/-?[\d.]+(px|%)/g)??[],k=Bo(x?p.slice(1):p,e);return k&&{kind:"radial",repeating:d,stops:k,circle:/circle/.test(s)||m.length===1,extent:/(closest|farthest)-(side|corner)/.exec(s)?.[0]??"farthest-corner",size:m,at:f}}var Ut=new Map;function tn(o){let e=o.backgroundImage,c=/currentcolor/i.test(e)?`${e}|${o.color}`:e,h=Ut.get(c);return h||(Ut.size>300&&Ut.clear(),h=Qe(e,",").map(d=>en(d,o.color)),Ut.set(c,h)),h}function Co(o){let e=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(o);if(e)return`rgba(${e[1]}, ${e[2]}, ${e[3]}, 0)`;let c=/^([a-z-]+\([^/)]+?)\s*(\/[^)]*)?\)$/.exec(o);return c?`${c[1]} / 0)`:o}function Fo(o,e,c,h=1){let d=o.map(s=>s.at===null?null:s.px?s.at/Math.max(e,1e-6):s.at/100);d[0]===null&&(d[0]=0),d[d.length-1]===null&&(d[d.length-1]=1);for(let s=1;s<d.length;s++){if(d[s]===null){let f=s;for(;d[f]===null;)f++;let m=d[s-1],k=Math.max(d[f],m);for(let B=s;B<f;B++)d[B]=m+(k-m)*(B-s+1)/(f-s+1)}d[s]=Math.max(d[s],d[s-1])}let p=[];o.forEach((s,f)=>{let m=d[f],k=o[f-1],B=o[f+1],D=!wt(s.color),q=D&&!!k&&wt(k.color),z=D&&!!B&&wt(B.color);q&&p.push([m,Co(k.color)]),z&&p.push([m,Co(B.color)]),!q&&!z&&p.push([m,s.color])});let E=p[0][0],S=p[p.length-1][0],T=S-E;if(c&&T>1e-4){let s=Math.floor(-E/T),f=Math.ceil((h-E)/T)-s;if(f>200)return null;let m=p;p=[];for(let k=s;k<s+f;k++)for(let[B,D]of m)p.push([B+k*T,D]);E+=s*T,S=E+f*T}let x=Math.max(S-E,.02/Math.max(e,1e-6));return{from:E,to:E+x,stops:p.map(([s,f])=>[Math.min(1,Math.max(0,(s-E)/x)),f])}}function on(o,e,c,h){if(e.kind==="linear"){let B=e.angle;if(e.corner){let Y=Math.atan2(h,c);B={tr:Y,br:Math.PI-Y,bl:Math.PI+Y,tl:-Y}[e.corner]??Y}let D=Math.sin(B),q=Math.cos(B),z=Math.abs(c*D)+Math.abs(h*q),b=Fo(e.stops,z,e.repeating);if(!b)return;let F=Y=>c/2+D*z*(Y-.5),Q=Y=>h/2-q*z*(Y-.5),v=o.createLinearGradient(F(b.from),Q(b.from),F(b.to),Q(b.to));for(let[Y,W]of b.stops)v.addColorStop(Y,W);o.fillStyle=v,o.fillRect(0,0,c,h);return}let[d,p]=Qt(e.at,c,h),E=[Math.abs(d),Math.abs(c-d)],S=[Math.abs(p),Math.abs(h-p)],T=e.extent.startsWith("closest")?Math.min:Math.max,x=T(...E),s=T(...S);if(e.size.length?(x=xt(e.size[0],c),s=e.size[1]?xt(e.size[1],h):x):e.circle?x=s=e.extent.endsWith("corner")?Math.hypot(x,s):T(x,s):e.extent.endsWith("corner")&&(x*=Math.SQRT2,s*=Math.SQRT2),x<.01||s<.01)return;let f=Fo(e.stops,x,e.repeating,Math.hypot(Math.max(...E)/x,Math.max(...S)/s));if(!f)return;let m=Math.max(0,x*f.from),k=o.createRadialGradient(0,0,m,0,0,Math.max(x*f.to,m+.001));for(let[B,D]of f.stops)k.addColorStop(B,D);o.save(),o.translate(d,p),o.scale(1,s/x),o.fillStyle=k,o.fillRect(-d,-p*x/s,c,h*x/s),o.restore()}function nn(o,e,c,h,d){let p=tn(e),E=Qe(e.backgroundSize,","),S=Qe(e.backgroundPosition,","),T=Qe(e.backgroundRepeat,",");for(let x=p.length-1;x>=0;x--){let s=p[x];if(!s)continue;let f=null,m=c.w,k=c.h;if(s.kind==="url"){if(f=Ao(s.src),!Zt(f,d)||!ut(f))continue;m=f.naturalWidth,k=f.naturalHeight}let B=E[x%E.length]??"auto";if(B==="cover"||B==="contain"){let $=(B==="cover"?Math.max:Math.min)(c.w/m,c.h/k);m*=$,k*=$}else{let[$="auto",P="auto"]=Qe(B," "),O=m/k;$!=="auto"&&(m=xt($,c.w)),P!=="auto"&&(k=xt(P,c.h)),f&&$!=="auto"&&P==="auto"&&(k=m/O),f&&$==="auto"&&P!=="auto"&&(m=k*O)}if(!(m>=.5&&k>=.5))continue;let[D,q]=Qt(S[x%S.length]??"0% 0%",c.w-m,c.h-k),z=T[x%T.length]??"repeat",[b,F=b]=z.split(" "),Q=z!=="repeat-y"&&b!=="no-repeat",v=z!=="repeat-x"&&F!=="no-repeat",Y=c.x+D,W=c.y+q,H=Q?Math.floor((h.x-Y)/m):0,se=Q?Math.floor((h.x+h.w-Y-.01)/m):0,Le=v?Math.floor((h.y-W)/k):0,oe=v?Math.floor((h.y+h.h-W-.01)/k):0;if(!((se-H+1)*(oe-Le+1)>400))try{for(let $=Le;$<=oe;$++)for(let P=H;P<=se;P++)o.save(),o.translate(Y+P*m,W+$*k),f?o.drawImage(f,0,0,m,k):on(o,s,m,k),o.restore()}catch{o.restore()}}}function rn(o,e,c,h,d,p,E,S){let T=e.textContent??"",x=T.replace(/\s+/g," ").trim();if(!x)return;S.selectNodeContents(e);let s=[...S.getClientRects()].filter(F=>F.width>.5);if(!s.some(E))return;let f=c.textTransform;f==="uppercase"?x=x.toLocaleUpperCase(p):f==="lowercase"?x=x.toLocaleLowerCase(p):f==="capitalize"&&(x=x.replace(/(^|\s)(\S)/g,(F,Q,v)=>Q+v.toUpperCase()));let m=c.direction==="rtl";o.font=`${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`,"letterSpacing"in o&&(o.letterSpacing=c.letterSpacing==="normal"?"0px":c.letterSpacing),o.direction=m?"rtl":"ltr",o.textAlign="left",o.fillStyle=c.color,o.textBaseline="alphabetic";let k=o.measureText("Hg\u0130\u015F"),B=k.fontBoundingBoxAscent,D=k.fontBoundingBoxDescent,q=o.measureText(" ").width,z=x.split(" "),b=0;s.forEach((F,Q)=>{let v="";if(Q===s.length-1)v=z.slice(b).join(" ");else for(;b<z.length;){let H=v?`${v} ${z[b]}`:z[b];if(v&&o.measureText(H).width>F.width+1)break;v=H,b++}if(!v||!E(F))return;let Y=Q===0&&!m&&/^\s/.test(T)&&F.width-o.measureText(v).width>q*.5?q:0,W=F.top-d+(F.height-(B+D))/2+B;o.fillText(v,F.left-h+Y,W)})}var Ye;function an(o,e,c,h){let d=o.getTransform(),p=d.a,E=d.d,S=Math.max(0,Math.floor(e.x*p+d.e)),T=Math.max(0,Math.floor(e.y*E+d.f)),x=Math.min(o.canvas.width,Math.ceil((e.x+e.w)*p+d.e))-S,s=Math.min(o.canvas.height,Math.ceil((e.y+e.h)*E+d.f))-T;if(x<1||s<1)return;let f=Math.ceil(h*p*3);Ye??(Ye=document.createElement("canvas")),Ye.width=x+2*f,Ye.height=s+2*f;let m=Ye.getContext("2d");m&&(m.imageSmoothingEnabled=!1,m.drawImage(o.canvas,S,T,x,s,f,f,x,s),m.drawImage(Ye,f,f,1,s,0,f,f,s),m.drawImage(Ye,f+x-1,f,1,s,f+x,f,f,s),m.drawImage(Ye,0,f,x+2*f,1,0,0,x+2*f,f),m.drawImage(Ye,0,f+s-1,x+2*f,1,0,f+s,x+2*f,f),o.save(),o.beginPath(),o.roundRect(e.x,e.y,e.w,e.h,c),o.clip(),o.setTransform(1,0,0,1,0,0),o.globalAlpha=1,o.clearRect(S,T,x,s),o.filter=`blur(${h*p}px)`,o.drawImage(Ye,S-f,T-f),o.restore())}function sn(o,e){let c=o.position!=="static",h=(c||e)&&o.zIndex!=="auto"&&parseInt(o.zIndex,10)||0;return h?[h<0?0:3,h]:[c||o.opacity!=="1"||o.transform!=="none"||o.filter!=="none"||o.isolation==="isolate"||(o.backdropFilter||"none")!=="none"?2:1,0]}function ln(o,e){if(!o||o==="none")return null;let c=/^path\((?:[a-z-]+\s*,\s*)?["'](.*)["']\)$/s.exec(o);if(c){let D=new Path2D;return D.addPath(new Path2D(c[1]),new DOMMatrix().translate(e.x,e.y)),D}let h=/^inset\((.*)\)$/s.exec(o);if(!h)return null;let[d,p=""]=h[1].split(/\s+round\s+/),E=(D,q)=>D.endsWith("%")?parseFloat(D)/100*q:parseFloat(D)||0,S=d.trim().split(/\s+/),T=E(S[0],e.h),x=E(S[1]??S[0],e.w),s=E(S[2]??S[0],e.h),f=E(S[3]??S[1]??S[0],e.w),m=Math.max(0,e.w-f-x),k=Math.max(0,e.h-T-s),B=new Path2D;return B.roundRect(e.x+f,e.y+T,m,k,Math.min(p?E(p.trim().split(/\s+/)[0],Math.min(m,k)):0,m/2,k/2)),B}var Do=o=>o.width<=0||o.height<=0||o.width<=1&&o.height<=1,Jt;function un(o){if(Jt?.of===o)return Jt.is;let e;try{e=Intl.getCanonicalLocales(o)[0]}catch{}return Jt={of:o,is:e},e}function Wt(o,e,c){let{origin:h,region:d,pinnedIn:p,skip:E,onStale:S,cacheKey:T=document.documentElement.className,found:x}=c,s=h.left,f=h.top,m=[],k=b=>!d||b.right>d.left&&b.left<d.right&&b.bottom>d.top&&b.top<d.bottom,B=un(document.documentElement.lang),D=document.createRange(),q=(b,F,Q=!1,v=getComputedStyle(b),Y)=>{if(E?.(b)||v.display==="none"||v.visibility==="hidden")return;let W=F*Number(v.opacity);if(W<.01)return;if(!Q&&b!==e&&(v.position==="fixed"||v.position==="sticky")){m.push({element:b,opacity:F}),x?.pinned.push(b);return}let H=()=>{let $=/flex|grid/.test(v.display),P=[];for(let O of b.childNodes){if(!(O instanceof Element)){P.push({node:O,childStyle:null,layer:1,z:0});continue}let ie=getComputedStyle(O),Se;if(ie.position!=="fixed"&&ie.position!=="sticky"&&ie.display!=="contents"&&(Se=O.getBoundingClientRect(),Do(Se)||!k(Se)))continue;let[ve,X]=sn(ie,$);P.push({node:O,childStyle:ie,layer:ve,z:X,rect:Se})}P.sort((O,ie)=>O.layer-ie.layer||O.z-ie.z);for(let{node:O,childStyle:ie,rect:Se}of P)ie?q(O,W,!1,ie,Se):O.nodeType===Node.TEXT_NODE&&(o.globalAlpha=W,rn(o,O,v,s,f,B,k,D))};if(v.display==="contents"){H();return}let se=Y??b.getBoundingClientRect();if(Do(se)||!k(se))return;if(x){if(Q)x.touched=!0;else if(!x.loose){let $=b.style;x.loose=v.animationName!=="none"||v.backgroundImage!=="none"&&v.backgroundAttachment.includes("fixed")||!!$&&!!($.transform||$.translate||$.rotate||$.scale)}}let Le={x:se.left-s,y:se.top-f,w:se.width,h:se.height},oe=ln(v.clipPath,Le);oe&&(o.save(),o.clip(oe));try{z(b,v,se,Le,W,H)}finally{oe&&o.restore()}},z=(b,F,Q,v,Y,W)=>{let H=Math.min(parseFloat(F.borderTopLeftRadius)||0,Q.width/2,Q.height/2),se=/blur\(([\d.]+)px\)/.exec(F.backdropFilter);se&&an(o,v,H,Number(se[1])),o.globalAlpha=Y;let Le=F.backgroundClip!=="text";if(Le&&wt(F.backgroundColor)&&(o.beginPath(),o.roundRect(v.x,v.y,v.w,v.h,H),o.fillStyle=F.backgroundColor,o.fill()),Le&&F.backgroundImage!=="none"){let P={...v};d&&(P.x=Math.max(v.x,d.left-s),P.y=Math.max(v.y,d.top-f),P.w=Math.min(v.x+v.w,d.right-s)-P.x,P.h=Math.min(v.y+v.h,d.bottom-f)-P.y);let O=F.backgroundAttachment.includes("fixed")?{x:-s,y:-f,w:innerWidth,h:innerHeight}:v;o.save(),o.beginPath(),o.roundRect(v.x,v.y,v.w,v.h,H),o.clip(),nn(o,F,O,P,S),o.restore()}let oe=parseFloat(F.borderTopWidth)||0;if(oe>0&&F.borderTopStyle!=="none"&&wt(F.borderTopColor)&&(o.beginPath(),o.roundRect(v.x+oe/2,v.y+oe/2,v.w-oe,v.h-oe,Math.max(0,H-oe/2)),o.lineWidth=oe,o.strokeStyle=F.borderTopColor,o.setLineDash(F.borderTopStyle==="dashed"?[4,3]:[]),o.stroke(),o.setLineDash([])),b instanceof SVGSVGElement){Zo(o,b,F.color,v,S,T);return}if(b instanceof HTMLCanvasElement){b.width&&b.height&&ut(b)&&o.drawImage(b,v.x,v.y,v.w,v.h);return}if(b instanceof HTMLImageElement){let P=b.currentSrc||b.src;if(!P)return;let O=b.complete&&b.naturalWidth&&ut(b,P)?b:Ao(P);Zt(O,S)&&ut(O,P)&&To(o,O,O.naturalWidth,O.naturalHeight,v,H,F);return}if(b instanceof HTMLVideoElement){b.readyState>=2&&b.videoWidth&&ut(b,b.currentSrc)&&To(o,b,b.videoWidth,b.videoHeight,v,H,F);return}let $=b!==e&&F.overflow!=="visible"&&b!==document.body&&b!==document.documentElement;$&&(o.save(),o.beginPath(),o.roundRect(v.x,v.y,v.w,v.h,H),o.clip()),W(),$&&o.restore()};q(e,1);for(let b=0;b<m.length;b++){if(p){let F=m[b].element.getBoundingClientRect();if(!(F.right>p.left&&F.left<p.right&&F.bottom>p.top&&F.top<p.bottom))continue}q(m[b].element,m[b].opacity,!0)}o.globalAlpha=1}function No(o,e,c,h,d){Wt(o,e,{...d,origin:c,region:{left:c.left-h,top:c.top-h,right:c.left+c.width+h,bottom:c.top+c.height+h}})}var cn="button.action-button:not(.date-stepper-arrow):not(.date-stepper-today),button.home-edit-tool,button#home-edit-toggle,#setup-form button",dn=".bottom-nav,.theme-picker,#nav-indicator,.theme-picker-indicator",Go=`${cn},${dn}`,Po=matchMedia("(prefers-reduced-motion: reduce)"),eo=matchMedia("(prefers-contrast: more)");at.amount=.28;bt.amount=.28;le.strength=.08;le.strengthDark=.035;function zo(){let o=new Map,e=Po.matches||eo.matches?null:ko(),c=!1,h=!1,d=0,p=(s=!1)=>{d++,h||(h=s),!document.hidden&&(!e||c||(c=!0,requestAnimationFrame(()=>{c=!1;let f=h;h=!1;for(let{view:m,active:k}of o.values())m.visible&&k()&&(f&&(m.dirty=!0),m.repaint=!0);e.wake()})))},E=new IntersectionObserver(s=>{for(let f of s){let m=o.get(f.target);m&&(m.view.visible=f.isIntersecting,m.view.dirty=!0,f.isIntersecting||m.release())}e?.wake()},{rootMargin:"32px"}),S=new ResizeObserver(s=>{for(let f of s){let m=o.get(f.target);m&&(m.view.dirty=!0)}e?.wake()});function T(s){if(o.has(s)||s.matches(".nav-item,.theme-choice")||s.closest("#school-search-results"))return;let f=s.matches("button"),m=s.matches("#nav-indicator,.theme-picker-indicator"),k=s.id==="nav-indicator",B=s.matches("#home-edit-toggle,#timetable-action-edit");if(s.classList.add("glass-control"),f&&s.classList.add("glass-button"),s.matches(".bottom-nav,.theme-picker")||(s.classList.add("glass-refractive"),!e))return;if(s.querySelectorAll(":scope > .glass-canvas").forEach(C=>C.remove()),f&&!s.querySelector(":scope > .glass-content")){let C=document.createElement("span");C.className="glass-content",C.append(...s.childNodes),s.append(C)}delete s.dataset.glassReady,delete s.dataset.glassTint;let D=document.createElement("canvas");D.className="glass-canvas",D.setAttribute("aria-hidden","true"),D.dataset.glassSkip="";let q=D.getContext("2d");if(!q)return;s.prepend(D);let z=0,b=0,F=0,Q=[.15,.18,.24],v=[0,0,0],Y=.12,W=!1,H=-1/0,se="",Le=-1,oe={x:0,v:0},$=!1,P=0,O=!1,ie=0,Se=0,ve=document.createElement("canvas"),X=ve.getContext("2d"),ue=null,Ze=-1/0,vt=-1,Be="",He=()=>{ve.width=0,ve.height=0,ue=null},Ge=new Map,w=new WeakMap,yt=16,Mt=()=>m?[...s.parentElement.querySelectorAll(k?".nav-item":".theme-choice")]:[...s.querySelectorAll(":scope > .glass-content")],qe=()=>{for(let[C,j]of Ge)C.style.maskImage=j,C.style.removeProperty("mask-size"),delete C.dataset.glassRefracted;Ge.clear()},Pe=(C,j)=>{let _=Math.max(0,Math.min(1,parseFloat(getComputedStyle(D).opacity)||0));if(_<.001){qe();return}let re=b?C.height/b:1,Ce=C.top-j*re,ce=C.height+2*j*re,Fe=Mt().map(V=>({element:V,rect:V.getBoundingClientRect()}));for(let{element:V,rect:me}of Fe){if(me.width<1||me.height<1)continue;let pe=[me.width,me.height,C.left-me.left,Ce-me.top,C.width,ce,_].map(ye=>ye.toFixed(3)).join(":");if(Ge.has(V)&&w.get(V)===pe)continue;Ge.has(V)||Ge.set(V,V.style.maskImage),w.set(V,pe);let ze=`<svg xmlns="http://www.w3.org/2000/svg" width="${me.width}" height="${me.height}"><mask id="cut" mask-type="luminance"><rect width="100%" height="100%" fill="white"/><rect x="${C.left-me.left}" y="${Ce-me.top}" width="${C.width}" height="${ce}" rx="${Math.min(C.width/2,ce/2)}" fill="black" opacity="${_.toFixed(3)}"/></mask><rect width="100%" height="100%" fill="white" mask="url(#cut)"/></svg>`;V.style.maskImage=`url("data:image/svg+xml,${encodeURIComponent(ze)}")`,V.style.maskSize="100% 100%",V.dataset.glassRefracted="true"}},et=()=>{H=Ze=-1/0,fe.dirty=!0,fe.repaint=!0,e.wake()},tt=C=>C===s||C.hasAttribute("data-glass-skip")||C.matches(".glass-canvas")||m&&C.matches(".nav-item,.theme-choice,#nav-indicator,.theme-picker-indicator")||!!fe.near?.includes(C),fe={canvas:D,ctx:q,dirty:!0,visible:!1,button:f,pull:f&&!s.matches(".date-stepper-arrow"),step(C,j){if(j||eo.matches)return qe(),delete s.dataset.glassReady,D.hidden=!0,!1;let _=k?s.classList.contains("dragging")?1:0:$||fe.held?1:0,re=rt(oe,_,So.press,C),Ce=performance.now(),ce=B||_===1||re||Ce<P;if(D.hidden=!1,ce&&!O)clearTimeout(Se),fe.dirty=!0,H=-1/0;else if(!ce&&O){ie=Ce+200,delete s.dataset.glassReady,Se=window.setTimeout(et,210);let Fe=0;e.drive(V=>(Fe+=V,fe.repaint=!0,Fe<.22))}return O=ce,re},lens(C){if(!s.isConnected||D.hidden||!O&&performance.now()>=ie)return qe(),null;if(C){if(z=s.offsetWidth,b=s.offsetHeight,z<2||b<2)return null;let ce=getComputedStyle(s);F=Math.min(parseFloat(ce.borderTopLeftRadius)||b/2,b/2,z/2),W=document.documentElement.dataset.theme==="light";let Fe=ce.getPropertyValue("--glass-material").trim()||ce.backgroundColor,V=e.resolveColor(Fe);Q=V.slice(0,3),Y=Math.min(.9,Math.max(m?.12:.08,V[3])),v=W?[.929,.945,.969]:[.025,.035,.055]}if(z<2||b<2)return null;let j=s.getBoundingClientRect(),_=yt,re=Math.max(0,Math.min(1.15,oe.x)),Ce=m?re*2.5:0;return Pe(j,Ce),{left:-_-s.clientLeft,top:-_-s.clientTop,width:z+_*2,height:b+_*2,unit:b/120,cx:_+z/2,cy:_+b/2,hx:z/2,hy:b/2+Ce,radius:F+Ce,bodyX:0,bevel:42+re*10,shadow:.045,shadowSoftness:24,shadowOffset:10,strength:1,color:Q,surface:v,edgeClear:.2,borderAlpha:0,borderWidth:0,cursorLight:!0,pointerLight:!0,screenX:j.left+j.width/2,screenY:j.top+j.height/2,tune:{rim:0,rimWidth:0,fresnel:.4,saturation:1.1,mirror:.3},reflection:{height:b,live:!1,paint(ce,Fe){let V=s.getBoundingClientRect();No(ce,document.body,{left:V.left-_,top:V.top-_,width:z+_*2,height:b+_*2},Fe,{skip:tt,onStale:et})}},refraction:{refractFront:!0,refract:m?37:30,magnify:.03,dispersion:.08,blurCenter:.2,blurEdge:.5,frost:Y,blur:m?3:5,blurMix:1,paint(ce,Fe){let V=s.getBoundingClientRect(),me=`${Math.round(V.left)}:${Math.round(V.top)}:${z}:${b}:${W}`,pe=performance.now();if(me===se&&Le===d&&pe-H<90)return!1;se=me,H=pe,Le=d;let ze={left:V.left-_,top:V.top-_},ye={left:ze.left,top:ze.top,right:V.right+_,bottom:V.bottom+_},Et=["main-app","tab-home","tab-timetable","tab-calendar","tab-account"].map(Ie=>document.getElementById(Ie)?.classList.contains("hidden")?"0":"1").join("")+W,Re=Math.min(devicePixelRatio||1,2),De=ue&&ye.left>=ue.left&&ye.top>=ue.top&&ye.right<=ue.right&&ye.bottom<=ue.bottom;if(X&&(!De||vt!==d||Be!==Et||pe-Ze>=90)){let Ie=m?s.parentElement.getBoundingClientRect():V;ue={left:Math.floor(Math.min(Ie.left,ye.left)-24),top:Math.floor(Math.min(Ie.top,ye.top)-24),right:Math.ceil(Math.max(Ie.right,ye.right)+24),bottom:Math.ceil(Math.max(Ie.bottom,ye.bottom)+24)},ve.width=Math.ceil((ue.right-ue.left)*Re),ve.height=Math.ceil((ue.bottom-ue.top)*Re),X.setTransform(Re,0,0,Re,0,0),X.fillStyle=W?"#edf1f7":"#06090e",X.fillRect(0,0,ve.width/Re,ve.height/Re),Wt(X,document.body,{origin:ue,region:ue,skip:tt,onStale:et,cacheKey:W?"light":"dark"}),Ze=pe,vt=d,Be=Et}ue&&ve.width&&ce.drawImage(ve,(ze.left-ue.left)*Re,(ze.top-ue.top)*Re,(z+_*2)*Re,(b+_*2)*Re,0,0,z+_*2,b+_*2);for(let Ie of Mt())Wt(Fe,Ie,{origin:ze,region:ye,onStale:et,cacheKey:W?"light":"dark",skip:ct=>ct.matches(".glass-canvas")||ct.hasAttribute("data-glass-skip")})}}}},drawn(){O&&!D.hidden&&(s.dataset.glassReady="true")},lost(){qe(),delete s.dataset.glassReady,D.hidden=!0}},Oe=m?s.parentElement:s,St=()=>{$=!0,Oe.dataset.glassHeld="",e.wake()},Xe=()=>{$&&($=!1,delete Oe.dataset.glassHeld,e.wake())},kt=C=>{if(C.target!==s||!["left","width","transform","opacity"].includes(C.propertyName))return;P=performance.now()+550;let j=0;e.drive(_=>(j+=_,fe.dirty=!0,j<.55))},ee=new MutationObserver(()=>{fe.dirty=!0,fe.repaint=!0,e.wake()});ee.observe(s,{attributes:!0,attributeFilter:["class","style","aria-pressed"]}),Oe.addEventListener("pointerdown",St,{passive:!0}),window.addEventListener("pointerup",Xe,{passive:!0}),window.addEventListener("pointercancel",Xe,{passive:!0}),s.addEventListener("transitionrun",kt),o.set(s,{view:fe,active:()=>O||B,release:He,dispose(){He(),clearTimeout(Se),qe(),e.remove(fe),ee.disconnect(),E.unobserve(s),S.unobserve(s),Oe.removeEventListener("pointerdown",St),window.removeEventListener("pointerup",Xe),window.removeEventListener("pointercancel",Xe),s.removeEventListener("transitionrun",kt),D.remove(),delete s.dataset.glassReady}}),E.observe(s),S.observe(s),e.add(fe)}let x=s=>{s instanceof HTMLElement&&s.matches(Go)&&T(s),s.querySelectorAll(Go).forEach(T)};x(document),new MutationObserver(s=>{let f=!1;for(let m of s){if(!m.target.isConnected)continue;let k=m.target instanceof HTMLElement?o.get(m.target):void 0;k&&!m.target.contains(k.view.canvas)&&(k.dispose(),o.delete(m.target),T(m.target));for(let B of m.addedNodes)B instanceof Element&&B.isConnected&&!B.matches(".glass-canvas")&&(x(B),f=!0);m.removedNodes.length&&(f=!0)}for(let[m,k]of o)m.isConnected||(k.dispose(),o.delete(m));f&&p()}).observe(document.body,{childList:!0,subtree:!0}),new MutationObserver(()=>{p(!0);let s=0;e?.drive(f=>{s+=f;for(let{view:m,active:k}of o.values())m.visible&&k()&&(m.dirty=!0,m.repaint=!0);return s<.32})}).observe(document.documentElement,{attributes:!0,attributeFilter:["data-theme"]}),document.addEventListener("scroll",()=>p(),{passive:!0,capture:!0}),document.addEventListener("click",()=>p()),window.addEventListener("resize",()=>p(!0),{passive:!0}),document.addEventListener("visibilitychange",()=>{document.hidden||p(!0)}),Po.addEventListener("change",()=>p(!0)),eo.addEventListener("change",()=>p(!0)),document.fonts?.ready.then(()=>p(!0))}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",zo,{once:!0}):zo();})();
