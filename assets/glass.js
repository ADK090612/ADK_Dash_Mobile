(()=>{function nt(n,e,{omega:c,zeta:h},d){let p=n.x-e;if(h>.9995){let R=n.v+c*p,x=Math.exp(-c*d);n.x=e+(p+R*d)*x,n.v=(n.v-c*R*d)*x}else{let R=c*Math.sqrt(1-h*h),x=(n.v+h*c*p)/R,s=Math.exp(-h*c*d),f=Math.cos(R*d),m=Math.sin(R*d),k=(p*f+x*m)*s;n.x=e+k,n.v=s*R*(x*f-p*m)-h*c*k}let T=Math.max(1,Math.abs(e)),S=Math.abs(n.x-e)<5e-4*T&&Math.abs(n.v)<.005*T;return S&&(n.x=e,n.v=0),!S}var ot={amount:3.55,stack:3,select:.45,selectReach:1.6,selectSpread:1.2,selectLeave:.5,reach:1.65,spread:3,hold:.2,riseSpeed:60,fadeSpeed:5.5,spreadSpeed:5,cover:.9,coverUntil:.1,coverFadeSpeed:10,halo:.35},H={line:1,band:.7,depth:.58,fall:1,soft:1,gain:1.8,dim:.65,under:.08,underFull:.24,reach:.55,reachMin:24,reachMax:96,near:.25,mid:.35,far:.4,bounce:.6,tint:1},yt={...ot,reach:.7,spread:.7,riseSpeed:24,coverUntil:.5},vn={...ot,stack:3.5,hold:.5},ho={...yt,stack:vn.stack,hold:vn.hold},de={on:!0,strength:.3,strengthDark:.16,press:1,size:.9,sizeMin:36,sizeMax:180,rise:.24,riseBounce:.2,fade:.42},kn={press:{omega:16,zeta:.6},hoverX:{omega:17,zeta:.42},hoverY:{omega:12,zeta:.34},dropletOut:{omega:5,zeta:.72},dropletIn:{omega:13,zeta:.7},budBody:{omega:9,zeta:.6},budOut:{omega:10.8,zeta:.75},budIn:{omega:31.46,zeta:1},slide:{omega:14,zeta:.75},drag:{omega:40,zeta:.999}},te={on:!0,smallUntil:72,smallReach:4,smallReachPerPx:.15,reach:3,reachPerPx:.04,reachMax:10,resistance:.55,follow:.18,followPerPx:5e-4,release:.5,releaseBounce:.42,stretch:.5,stretchPerSpeed:7e-5,stretchPerDrift:5e-5,smallStretchMax:.2,stretchMax:.12,driftIn:12,driftOut:10},Ve={on:!0,reach:1.2,reachMin:2,reachMax:6,light:.07,lightFade:1};function Yn(n){return Ve.on?Math.min(Math.max(Ve.reach*n,Ve.reachMin),Math.max(Ve.reachMin,Ve.reachMax)):0}var Jt=new WeakSet;function yn(n,e,c=.55){return e>0?Math.sign(n)*e*(1-1/(Math.abs(n)*c/e+1)):0}var Mn=(n,e,c)=>n+(e-n)*c,U=(n,e=0,c=1)=>Math.max(e,Math.min(c,n)),It=(n,e,c)=>{let h=U((c-n)/(e-n));return h*h*(3-2*h)};var qn=120,Sn=["uDrops[0]","uDrops[1]","uDrops[2]","uDrops[3]"],jn=`#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`,Kn=`#version 300 es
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
`;function Jn(){let n=document.createElement("canvas"),e=n.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!e)return null;let c=(t,o)=>{let i=e.createShader(t);return i?(e.shaderSource(i,o),e.compileShader(i),i):null},h=c(e.VERTEX_SHADER,jn),d=c(e.FRAGMENT_SHADER,Kn),p=e.createProgram();if(!h||!d||!p)return null;if(e.attachShader(p,h),e.attachShader(p,d),e.linkProgram(p),!e.getProgramParameter(p,e.LINK_STATUS)){for(let t of[h,d])e.getShaderParameter(t,e.COMPILE_STATUS)||console.warn("[liquid-glass] shader failed to compile",e.getShaderInfoLog(t));return null}e.useProgram(p),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let T=e.getAttribLocation(p,"a");e.enableVertexAttribArray(T),e.vertexAttribPointer(T,2,e.FLOAT,!1,0,0);let S=(t=!1)=>{let o=document.createElement("canvas");return{canvas:o,ctx:o.getContext("2d",{willReadFrequently:t})}},R=t=>{e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,t?e.LINEAR_MIPMAP_LINEAR:e.LINEAR)},x=t=>{let o=e.createTexture();return e.bindTexture(e.TEXTURE_2D,o),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(4)),R(t),t&&e.generateMipmap(e.TEXTURE_2D),o},s=(t,o,i)=>{let l=o.width,r=o.height;!t.tex||t.w!==l||t.h!==r?(t.tex&&e.deleteTexture(t.tex),t.tex=e.createTexture(),e.bindTexture(e.TEXTURE_2D,t.tex),R(i),e.texStorage2D(e.TEXTURE_2D,i?Math.floor(Math.log2(Math.max(l,r)))+1:1,e.RGBA8,l,r),t.w=l,t.h=r):e.bindTexture(e.TEXTURE_2D,t.tex),e.texSubImage2D(e.TEXTURE_2D,0,0,0,e.RGBA,e.UNSIGNED_BYTE,o),i&&e.generateMipmap(e.TEXTURE_2D)},f=S(),m=S();if(!f.ctx||!m.ctx)return null;let k=12,E=new Map,F=0,q=(t,o)=>{let i=S();return i.canvas.width=t,i.canvas.height=o,i},O=(t,o,i,l)=>{let r=`${t}x${o}|${i}x${l}`,a=E.get(r);if(!a){if(E.size>=k){let u="",y=1/0;for(let[D,g]of E)g.used<y&&([u,y]=[D,g.used]);let B=E.get(u);for(let D of B?[B.back,B.front]:[])D&&(D.canvas.width=D.canvas.height=0);E.delete(u)}E.set(r,a={back:q(t,o),front:null,used:0})}return i&&!a.front&&(a.front=q(i,l)),a.used=++F,a},b={most:2},C=(t,o)=>{let i=t.refraction;if(!i||t.blob?.material||U(i.blurMix??1)<1)return 0;let l=Math.max(0,i.blur??0)*Math.min(1,Math.max(.05,t.tune?.frostEdge??1))*o;return l>0?U(Math.floor(Math.log2(l*.8)-.5),0,b.most):0},J=new Map,v=S(!0);if(!v.ctx)return null;let Y=[],X=new Map,_=.5,le=400,Te=2e3,ne=!1,V=!1,I={back:x(!0),front:x(!1)};e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,I.front),e.activeTexture(e.TEXTURE0);let W=120;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!0),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),e.uniform1i(e.getUniformLocation(p,"uBack"),0),e.uniform1i(e.getUniformLocation(p,"uFront"),1),e.uniform1i(e.getUniformLocation(p,"uAround"),2);let ue={area:15e4,sigma:5,texel:2.5,most:3};e.uniform1i(e.getUniformLocation(p,"uFrostPic"),3);let Me=e.getUniformLocation(p,"uFrostPass"),Ue=0,P={tex:null,fbo:null,w:0,h:0,broken:!1},We=(t,o)=>{if(P.broken)return!1;if(P.tex&&P.w>=t&&P.h>=o)return!0;let i=Math.max(P.w,t),l=Math.max(P.h,o);return P.tex&&e.deleteTexture(P.tex),P.tex=e.createTexture(),e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,P.tex),R(!1),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA8,i,l),P.fbo??(P.fbo=e.createFramebuffer()),e.bindFramebuffer(e.FRAMEBUFFER,P.fbo),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,P.tex,0),P.broken=e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE,e.bindFramebuffer(e.FRAMEBUFFER,null),P.w=i,P.h=l,!P.broken},ie=new Map,dt=t=>(ie.has(t)||ie.set(t,e.getUniformLocation(p,t)),ie.get(t)??null),Le=[],He=[],Ye=[],w=(t,o,i,l,r)=>{He.push(t),Ye.push(i===void 0?1:l===void 0?2:r===void 0?3:4),Le.push(o,i??0,l??0,r??0)},ht=new Map,Xt=()=>{for(let t=0;t<He.length;t++){let o=t*4,i=Le[o],l=Le[o+1],r=Le[o+2],a=Le[o+3],u=ht.get(He[t]);if(u&&u[0]===i&&u[1]===l&&u[2]===r&&u[3]===a)continue;u?[u[0],u[1],u[2],u[3]]=[i,l,r,a]:ht.set(He[t],u=[i,l,r,a]);let y=dt(He[t]);Ye[t]===1?e.uniform1f(y,i):Ye[t]===2?e.uniform2f(y,i,l):Ye[t]===3?e.uniform3f(y,i,l,r):e.uniform4f(y,i,l,r,a)}},ft=new WeakMap,ve=new Set,kt=window.matchMedia("(prefers-reduced-motion: reduce)"),Xe=!1,rt=document.createElement("canvas");rt.width=rt.height=1;let he=rt.getContext("2d",{willReadFrequently:!0}),at=/^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i,Ze=new Map,st=t=>{if(!he)return[1,1,1,1];let o=at.test(t)&&!/currentcolor/i.test(t),i=o?Ze.get(t):void 0;if(i)return[i[0],i[1],i[2],i[3]];let l=document.createElement("span");l.style.color=t,document.body.appendChild(l);let r=getComputedStyle(l).color;l.remove(),he.clearRect(0,0,1,1),he.fillStyle=r,he.fillRect(0,0,1,1);let[a,u,y,B]=he.getImageData(0,0,1,1).data;return o&&(Ze.size>400&&Ze.clear(),Ze.set(t,[a/255,u/255,y/255,B/255])),[a/255,u/255,y/255,B/255]},ee={x:0,y:0,active:!1,moved:!1,mix:0},Q={x:0,y:0,over:null,id:-1},N=new Map,ce=!1,G=t=>t.canvas.parentElement,Ae=t=>!!t.blob&&Math.abs(Q.x-(t.sx-t.bodyX+t.blob.x))<=t.blob.hx&&Math.abs(Q.y-(t.sy+t.blob.y))<=t.blob.hy,Be=(t,o)=>{if((Math.abs(Q.x-o.sx)>o.hx||Math.abs(Q.y-o.sy)>o.hy)&&!Ae(o))return!1;if(o.free)return!0;let i=G(t);return!!i&&Q.over instanceof Node&&i.contains(Q.over)&&!i.matches(':disabled, [data-disabled], [aria-disabled="true"]')},fe=t=>{let o=G(t);for(let[i,l]of N){let r=G(i);if(i!==t&&!l.free&&i.visible&&o&&r&&r!==o&&o.contains(r)&&Be(i,l))return!1}return!0},Ce=(t,o,i)=>{let l=N.get(t);if(!l)return!1;let r=l.press||l.key,a=de.on&&r?de.press:0;if(i){let u=l.glow.x!==a;return l.glow.x=a,l.glow.v=0,u}return nt(l.glow,a,r?{omega:2*Math.PI/Math.max(de.rise,.01),zeta:U(1-de.riseBounce,.05,1)}:{omega:2*Math.PI/Math.max(de.fade,.01),zeta:1},o)},$=":is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])",oe=new Map,Ne=t=>{if(t<=0)return ot;if(t>=1)return yt;let o={...ot};for(let i of Object.keys(o))o[i]=Mn(ot[i],yt[i],t);return o},Ge=(t,o,i,l)=>{let r=G(t);if(!r)return null;let a=oe.get(t);a||oe.set(t,a={glow:{x:0,v:0},spread:{x:0,v:0},x:0,y:0,hold:0,level:0,small:0,height:0,by:-1,key:!1,choice:!1});let u=r.getBoundingClientRect();a.glow.x<.08&&(a.spread.x=a.spread.v=0),a.x=o===void 0?0:U(o-(u.left+u.width/2),-u.width/2,u.width/2),a.y=i===void 0?0:U(i-(u.top+u.height/2),-u.height/2,u.height/2),a.choice=!!l,a.height=(l??r).offsetHeight,a.small=l?0:1-It(2,2.4,r.offsetWidth/Math.max(a.height,1));let y=Ne(a.small);return a.level=Math.min(Math.max(a.glow.x,0)+(l?y.select:1),y.stack),a.hold=y.hold,se(),a},Re=(t,o,i)=>{let l=oe.get(t);if(!l)return!1;if(i){let D=l.glow.x!==0;return l.glow.x=l.glow.v=l.spread.x=l.spread.v=l.hold=0,D}let r=l.by!==-1||l.key||l.hold>0,a=l.hold>0;l.hold=Math.max(0,l.hold-o);let u=Ne(l.small),y=nt(l.glow,r?l.level:0,{omega:r?u.riseSpeed:u.fadeSpeed,zeta:1},o),B=nt(l.spread,r||l.glow.x>.004?1:0,{omega:u.spreadSpeed,zeta:1},o);return a||y||B&&l.glow.x>.004},mt=t=>{let o=oe.get(t);if(!o||o.glow.x<=.004)return;let i=Ne(o.small),l=Math.max(.5,t.grow??1),r=U(o.spread.x),a=o.choice?i.selectReach+i.selectSpread*r:i.reach+i.spread*r;return{x:o.x/l,y:o.y/l,r:o.height*a,amount:Math.max(0,o.glow.x)*i.amount,blob:1}},ae=new Map,Et=t=>{let o=ae.get(t);return o||ae.set(t,o={x:{x:0,v:0},y:{x:0,v:0},by:null,driftX:0,driftY:0,own:null,moved:"",scaled:""}),o},Pe=(t,o)=>{let i=t.getBoundingClientRect();return{x:i.left+i.width/2-o.x.x,y:i.top+i.height/2-o.y.x}},qe=(t,o)=>{o.by=null,t.held=!1},Tt=(t,o,i)=>{let l=ae.get(t);if(!l&&t.grow===void 0)return!1;let r=G(t);if(!r)return!1;let a=l??Et(t);a.by&&(t.pull!==!0||!te.on)&&qe(t,a);let u=1,y=1,B=!1;if(i)a.x.x=a.x.v=a.y.x=a.y.v=a.driftX=a.driftY=0;else if(a.by||a.x.x!==0||a.y.x!==0||a.x.v!==0||a.y.v!==0||a.driftX!==0||a.driftY!==0){let Oe=Math.max(r.offsetWidth,1),Fe=Math.max(r.offsetHeight,1),be=Math.max(Oe,Fe),je=be<=te.smallUntil,gt=0,ye=0,K=a.by;if(K){let we=Pe(r,a),re=je?K.nowX-K.x-(we.x-K.cx):K.nowX-U(K.nowX,we.x-Oe/2,we.x+Oe/2),ke=je?K.nowY-K.y-(we.y-K.cy):K.nowY-U(K.nowY,we.y-Fe/2,we.y+Fe/2),lt=je?te.smallReach+te.smallReachPerPx*be:Math.min(te.reachMax,te.reach+te.reachPerPx*be);gt=yn(re,lt,te.resistance),ye=yn(ke,lt,te.resistance),o>0&&(a.driftX+=((we.x-K.lastX)/o-a.driftX)*Math.min(1,o*te.driftIn),a.driftY+=((we.y-K.lastY)/o-a.driftY)*Math.min(1,o*te.driftIn)),K.lastX=we.x,K.lastY=we.y}else a.driftX=Math.abs(a.driftX)<1?0:a.driftX*Math.exp(-o*te.driftOut),a.driftY=Math.abs(a.driftY)<1?0:a.driftY*Math.exp(-o*te.driftOut);let bt=K?{omega:2*Math.PI/(te.follow+te.followPerPx*K.size),zeta:1}:{omega:2*Math.PI/te.release,zeta:1-te.releaseBounce},et=nt(a.x,gt,bt,o),Nt=nt(a.y,ye,bt,o),Gt=je?te.smallStretchMax:te.stretchMax,wt=(we,re,ke)=>Math.min(Gt,te.stretch*Math.abs(we.x)/re+te.stretchPerSpeed*Math.abs(we.v)+te.stretchPerDrift*Math.abs(ke)),xt=wt(a.x,Oe,a.driftX),_e=wt(a.y,Fe,a.driftY);u=(1+xt)/Math.sqrt(1+_e),y=(1+_e)/Math.sqrt(1+xt),B=!!K||et||Nt||a.driftX!==0||a.driftY!==0}let D=Math.abs(a.x.x)>.01||Math.abs(a.y.x)>.01,g=`${a.x.x.toFixed(3)}px`,z=`${a.y.x.toFixed(3)}px`,A=D?a.own?`calc(${a.own[0]} + ${g}) calc(${a.own[1]??"0px"} + ${z})`:`${g} ${z}`:"",L=t.grow??1,j=Math.abs(u-1)<1e-4&&Math.abs(y-1)<1e-4,Se=j?L===1?"":L.toFixed(4):`${(L*u).toFixed(5)} ${(L*y).toFixed(5)}`;(A!==a.moved||Se!==a.scaled)&&(B=!0),A!==a.moved&&(r.style.translate=a.moved=A),Se!==a.scaled&&(r.style.scale=a.scaled=Se);let ge=t.pulled??(t.pulled={x:0,y:0,sx:1,sy:1});return ge.x=D?a.x.x:0,ge.y=D?a.y.x:0,ge.sx=j?1:u,ge.sy=j?1:y,B},on=t=>{let o=ee.x-t.screenX,i=ee.y-t.screenY,l=Math.hypot(o,i),r=t.cursorLight?ee.mix:0;return{aim:r>0&&l>.5?Math.round(Math.atan2(i,o)*(360/Math.PI))*Math.PI/360:-Math.PI/2,mix:r}},rn=(t,o)=>{let i=de.on&&o.pointerLight!==!1?U(t.glow.x):0;if(i<=0)return null;let l=.2126*o.surface[0]+.7152*o.surface[1]+.0722*o.surface[2],r=t.onBlob&&t.blob?Math.max(t.blob.hx,t.blob.hy):Math.max(o.hx,o.hy),a=U(de.size*2*r,de.sizeMin,Math.max(de.sizeMin,de.sizeMax));return[t.x,t.y,a,i*U(Mn(de.strengthDark,de.strength,It(.25,.6,l)))]},Rt=4,an=Array.from({length:Rt},(t,o)=>["uNear","uNearShape","uNearTint","uNearLine","uNearLook","uNearShade","uNearMirror","uNearGlow","uNearLight"].map(i=>`${i}[${o}]`)),On=Array.from({length:Rt},(t,o)=>`uNearPair[${o}]`),it=an[0].length*4+2,_t=t=>t.refraction?t.strength*Math.max(0,t.tune?.mirror??1)*U((1-t.refraction.frost)/.4):0,Un=t=>{let o=t.reflection?U(t.reflection.height*H.reach,H.reachMin,Math.max(H.reachMin,H.reachMax)):0;return{deep:Math.max(.01,H.depth)*Math.max(1,Math.min(t.hx,t.hy,o||1/0)),reach:_t(t)>0&&t.reflection?o:0,soft:Math.max(0,H.soft)*o}},Ie=new Map,$t=new Set,Lt=!1,Wn=(t,o)=>{let i=G(t);if(!i||!o||o.width<2||o.height<2)return null;let l=o.scale&&o.scale>0?o.scale:1,r=Math.max(0,Math.min(o.radius,o.hx-.5,o.hy-.5)),a=o.refraction?(o.band??0)*o.unit:0;return{v:t,m:o,host:i,g:l,sx:o.screenX,sy:o.screenY,x:o.screenX+o.bodyX*l,y:o.screenY,hx:Math.max(o.hx,.5*o.unit)*l,hy:Math.max(o.hy,.5*o.unit)*l,r:r*l,fr:Math.min(Math.max(r,a),Math.max(0,Math.min(o.hx,o.hy)-.5))*l,rest:qn*o.unit*l,du:o.unit*l}},Hn=(t,o,i,l,r)=>{let a=1/t.du,u=o.m,y=u.refraction,B=u.border?Math.max(0,u.borderWidth??1):0,D=u.border??u.color;r.push((o.x-t.sx)*a,(o.y-t.sy)*a,o.hx*a,o.hy*a),r.push(o.r*a,o.fr*a,Math.max(i*a,.001),Math.max(u.bevel,2)*o.du*a),r.push(u.color[0],u.color[1],u.color[2],y?U(y.frost):0),r.push(D[0],D[1],D[2],B>0?U(u.borderAlpha??1):0),r.push((y?.refract??0)*o.du*a,y?1:0,B*o.g*a,on(u).aim),r.push(u.shadow*u.strength,u.shadowSoftness*o.du*a,u.shadowOffset*o.du*a,o.du*a);let g=Un(u),z=_t(t.m);r.push(g.deep*o.g*a,g.reach*o.g*a,g.soft*o.g*a,z>0?_t(u)/z:0);let A=u.glow??mt(o.v);A?r.push((o.sx+A.x*o.g-t.sx)*a,(o.sy+A.y*o.g-t.sy)*a,A.r*o.g*a,Math.max(0,A.amount)):r.push(0,0,1,0);let L=N.get(o.v),j=L?rn(L,u):null;j?r.push((o.sx+j[0]*o.g-t.sx)*a,(o.sy+j[1]*o.g-t.sy)*a,j[2]*o.g*a,j[3]):r.push(0,0,1,0),r.push(t.host.compareDocumentPosition(o.host)&Node.DOCUMENT_POSITION_FOLLOWING?1:0,l)},Xn=t=>{let o=[],i=new Set;for(let u of ve){if(u.button!==!0||!u.visible)continue;i.add(u);let y=t.get(u);y===void 0&&t.set(u,y=u.lens(!1));let B=Wn(u,y);B&&o.push(B)}$t=i;let l=new Set,r=new Set,a=new Set;for(let u of o){let y=[];for(let A of o){if(A===u||u.host.contains(A.host)||A.host.contains(u.host))continue;let L=Yn(Math.min(u.rest,A.rest));if(L<=0)continue;let j=Math.max(Math.abs(A.x-u.x)-u.hx-A.hx,Math.abs(A.y-u.y)-u.hy-A.hy),Se=L*(1-It(.5,1,j/L));Se>.05&&y.push({b:A,gap:j,k:Se,join:(1-It(L/4,L/2,j))*U(Ve.light)})}y.sort((A,L)=>A.gap-L.gap);let B=[],D=[];for(let{b:A,k:L,join:j}of y.slice(0,Rt))Hn(u,A,L,j,B),D.push(A.host);let g=Ie.get(u.v);((g?.length??0)!==B.length||B.some((A,L)=>A!==g[L]))&&l.add(u.v),B.length?(Ie.set(u.v,B),a.add(u.v)):Ie.delete(u.v);let z=u.v.near??[];(z.length!==D.length||D.some(A=>!z.includes(A)))&&(u.v.near=D.length?D:void 0,r.add(u.v))}for(let u of[...Ie.keys()])a.has(u)||(Ie.delete(u),l.add(u));return{changed:l,regrouped:r}},Vt=(t,o,i,l)=>{let r=l!==void 0?l:t.lens(o),a=ft.get(t);if(a||ft.set(t,a={sent:[],box:""}),!r||r.width<2||r.height<2){t.ctx.clearRect(0,0,t.canvas.width,t.canvas.height),a.sent.length=0;return}let u=`${r.left}|${r.top}|${r.width}|${r.height}`;if(u!==a.box){a.box=u;let M=t.canvas.style;M.left=`${r.left}px`,M.top=`${r.top}px`,M.width=`${r.width}px`,M.height=`${r.height}px`}let y=Math.min(window.devicePixelRatio||1,2),B=Math.max(2,Math.round(r.width*y)),D=Math.max(2,Math.round(r.height*y));(t.canvas.width!==B||t.canvas.height!==D)&&(t.canvas.width=B,t.canvas.height=D,a.sent.length=0);let g=r.unit,z=r.refraction,A=!0,L,j,Se=!!z&&z.paint.length>1,ge=C(r,y);if(z){L=J.get(t),L||J.set(t,L={back:{tex:null,w:0,h:0},front:{tex:null,w:0,h:0},w:0,h:0,skip:0,at:0});let M=performance.now(),xe=L.w===B&&L.h===D&&L.skip===ge;if(A=!i&&xe&&M-L.at<W,!A){let me=ge?Math.max(2,Math.ceil(B/2**ge)):B,Ee=ge?Math.max(2,Math.ceil(D/2**ge)):D,pe=O(me,Ee,Se?B:0,Se?D:0);pe.back.ctx.setTransform(1,0,0,1,0,0),pe.back.ctx.clearRect(0,0,me,Ee),ge?pe.back.ctx.setTransform(me/r.width,0,0,Ee/r.height,0,0):pe.back.ctx.setTransform(y,0,0,y,0,0),Se&&pe.front&&(pe.front.ctx.setTransform(1,0,0,1,0,0),pe.front.ctx.clearRect(0,0,B,D),pe.front.ctx.setTransform(y,0,0,y,0,0)),A=z.paint(pe.back.ctx,(pe.front??m).ctx)===!1&&xe,A||(j=pe,L.w=B,L.h=D,L.skip=ge,L.at=M)}}Le.length=He.length=Ye.length=0;let Oe=z?U((1-z.frost)/.4):0,Fe=r.strength*Math.max(0,r.tune?.mirror??1)*Oe,be=Fe>.001?r.reflection:void 0;if(o&&r.reflection&&!be){let M=X.get(t);M&&(M.due=!0)}let je;if(be){let M=X.get(t);M||X.set(t,M={pic:{tex:null,w:0,h:0},w:0,h:0,at:0,left:0,top:0,reach:0,due:!0,timer:0,busy:!1});let xe=M,me=U(be.height*H.reach,H.reachMin,Math.max(H.reachMin,H.reachMax)),Ee=Math.max(2,Math.ceil((r.width+2*me)*_)),pe=Math.max(2,Math.ceil((r.height+2*me)*_)),Pt=performance.now();if((o||be.live&&i||M.w!==Ee||M.h!==pe||M.reach!==me)&&(M.due=!0),M.due&&M.w&&ne&&!be.live&&Pt-M.at<Te)M.busy=!0;else if(M.due&&M.w&&Pt-M.at<le)M.timer||(M.timer=window.setTimeout(()=>{xe.timer=0,X.get(t)===xe&&(t.repaint=!0,se())},le-(Pt-M.at)));else if(M.due){M.due=!1,(v.canvas.width!==Ee||v.canvas.height!==pe)&&(v.canvas.width=Ee,v.canvas.height=pe);let zt=v.ctx;zt.setTransform(1,0,0,1,0,0),zt.clearRect(0,0,Ee,pe),zt.setTransform(_,0,0,_,me*_,me*_),be.paint(zt,me),je=M,M.w=Ee,M.h=pe,M.at=Pt,M.left=r.left,M.top=r.top,M.reach=me,Y.push(M),A=!1}w("uAroundBox",(M.left-r.left-M.reach)/g,(M.top-r.top-M.reach)/g,M.w/_/g,M.h/_/g),w("uAroundScale",_*g),w("uReach",me/g)}else w("uAroundBox",0,0,1,1),w("uAroundScale",1),w("uReach",0);w("uTextured",z?1:0),w("uRefractFront",z?.refractFront?1:0),w("uRefract",z?.refract??0),w("uMag",z?.magnify??0),w("uDisp",z?.dispersion??0),w("uBlurCenter",z?.blurCenter??0),w("uBlurEdge",z?.blurEdge??0),w("uBlurShift",Math.log2(Math.max(g*y/2.27,.001))),w("uFrost",z?.frost??0),w("uBackSkip",ge),w("uFrostBlur",Math.max(0,z?.blur??0)/g),w("uFrostMix",U(z?.blurMix??1));let gt=Math.max(0,z?.radial??0);w("uRadial",gt*window.innerWidth/g,gt*window.innerHeight/g);let ye=z?.bezel&&z.bezel.depth>0?z.bezel:void 0;w("uBezel",ye?ye.depth/g:0,ye?ye.bend/g:0,ye?U(ye.zoom??1,.25,8):1,ye?Math.max(0,ye.split??0):0),w("uBezelShine",ye?U(ye.shine??0):0),w("uCssPx",1/g),w("uSize",B,D),w("uUnit",g*y),w("uDevicePx",1/(g*y)),w("uCenter",r.cx/g,r.cy/g),w("uHalf",Math.max(r.hx/g,.5),Math.max(r.hy/g,.5));let K=Math.max(0,Math.min(r.radius,r.hx-.5,r.hy-.5)/g);w("uRadius",K);let bt=z?ye?ye.depth/g:r.band??0:0;w("uBand",bt);let et=M=>Math.min(Math.max(M,bt),Math.max(0,(Math.min(r.hx,r.hy)-.5)/g));w("uFieldRadius",et(K));let[Nt,Gt,wt,xt]=r.corners?r.corners.map(M=>Math.max(0,Math.min(M,r.hx-.5,r.hy-.5)/g)):[K,K,K,K];w("uCorners",Nt,Gt,wt,xt),w("uFieldCorners",et(Nt),et(Gt),et(wt),et(xt)),w("uBodyX",r.bodyX/g),w("uDrop",(r.droplet?.x??0)/g,(r.droplet?.r??0)/g,(r.droplet?.k??0)/g);let _e=r.droplets,we=_e?Math.min(Sn.length,_e.length):0;w("uDropCount",we);for(let M=0;M<we;M++)w(Sn[M],_e[M].x/g,_e[M].y/g,_e[M].r/g,_e[M].k/g);let re=r.blob;w("uBlob",(re?.x??0)/g,(re?.y??0)/g,(re?.hx??0)/g,(re?.hy??0)/g),w("uBlobShape",(re?.r??0)/g,(re?.k??0)/g),w("uBlobNeck",(re?.neck?.x??0)/g,(re?.neck?.w??0)/g),w("uBlobFade",re?.fade?.amount??0,re?.fade?.reach??.5);let ke=re?.material;w("uBlobMat",U(ke?.frost??0),Math.max(0,ke?.blur??0)/g,Math.max(.05,ke?.bendCurve??1.6),.35*Math.max(.05,ke?.bendDepth??1)),w("uBlobLine",Math.max(0,ke?.borderWidth??0)/g,U(ke?.borderAlpha??0),ke?1:0,U(ke?.borderShade??1));let lt=ke?.color??r.color;w("uBlobLook",lt[0],lt[1],lt[2],Math.max(0,ke?.saturation??r.tune?.saturation??1)),w("uBevel",Math.max(r.bevel,2));let De=r.tune??{};w("uRim",.55*r.strength*(De.rim??1)),w("uCaustic",.08*r.strength*(De.caustic??1)),w("uInner",.1*r.strength*(De.inner??1)),w("uTopRefl",.3*r.strength*(De.reflection??1)),w("uTopBase",.02*r.strength*(De.reflection??1)),w("uRimWidth",Math.max(.05,De.rimWidth??1)),w("uFresnel",.02*(De.fresnel??1));let pn=r.reflection?U(r.reflection.height*H.reach,H.reachMin,Math.max(H.reachMin,H.reachMax)):0,$n=Math.max(.01,H.depth)*Math.max(1,Math.min(r.hx,r.hy,pn||1/0))/g;w("uMirror",U(H.line)*Fe,H.band*Fe,$n,U(H.dim)),w("uSoft",Math.max(0,H.soft)*pn/g);let qt=Math.max(H.near+H.mid+H.far,.001);w("uSeen",H.near/qt,H.mid/qt,H.far/qt,Math.max(0,H.gain)),w("uBounce",Math.max(0,H.bounce),U(H.tint)*Oe),w("uFall",Math.max(.05,H.fall)),w("uUnder",Math.max(0,H.under),Math.max(H.under+.001,H.underFull)),w("uBendCurve",Math.max(.05,De.bendCurve??1.6)),w("uEdgeBand",.35*Math.max(.05,De.bendDepth??1)),w("uSaturation",Math.max(0,De.saturation??1)),w("uFrostEdge",Math.max(.05,De.frostEdge??1)),w("uShadow",r.shadow*r.strength),w("uShadowSoft",r.shadowSoftness),w("uShadowOffset",r.shadowOffset),w("uShadowFlush",r.shadowFlush?1:0),w("uSurface",...r.surface),w("uColor",...r.color),w("uEdgeClear",r.edgeClear),w("uBorder",...r.border??r.color);let jt=r.outline&&r.outline.alpha>0?Math.max(0,r.outline.width):0;w("uBorderWidth",r.border?(Math.max(0,r.borderWidth??1)+jt)/g:0),w("uOutline",...r.outline?.color??r.color,jt?U(r.outline.alpha):0),w("uOutlineWidth",jt/g),w("uBorderAlpha",U(r.borderAlpha??1));let{aim:gn,mix:Vn}=on(r);w("uLightDir",Math.cos(gn),Math.sin(gn)),w("uLightMix",Vn);let Ke=r.glow??mt(t);w("uGlow",(Ke?.x??0)/g,(Ke?.y??0)/g,(Ke?.r??0)/g,Math.max(0,Ke?.amount??0)),w("uGlowHalo",Ke?.halo?Ke.halo.around==="blob"&&re?2:1:0,U(Ke?.halo?.amount??0)),w("uGlowBlob",U(Ke?.blob??1));let Z=N.get(t),tt=r.lightOf&&r.lightOf!==t?N.get(r.lightOf):void 0;if(tt)Z={...tt,x:tt.x+tt.sx-tt.bodyX-r.screenX,y:tt.y+tt.sy-r.screenY};else if(de.on&&r.pointerLight!==!1){if(!Z){let xe=G(t);Z={glow:{x:0,v:0},x:0,y:0,press:!1,key:!1,free:!!xe&&getComputedStyle(xe).pointerEvents==="none",sx:0,sy:0,hx:0,hy:0,bodyX:0,blob:null,onBlob:!1},N.set(t,Z)}Z.sx=r.screenX+r.bodyX,Z.sy=r.screenY,Z.hx=r.hx,Z.hy=r.hy,Z.bodyX=r.bodyX,Z.blob=re?{x:re.x,y:re.y,hx:re.hx,hy:re.hy}:null;let M=Z.press||Q.id!==-1&&Be(t,Z)&&fe(t);M!==Z.press&&(ce=!0,M&&(Z.x=Q.x-r.screenX,Z.y=Q.y-r.screenY,Z.onBlob=Ae(Z)&&(Math.abs(Q.x-Z.sx)>Z.hx||Math.abs(Q.y-Z.sy)>Z.hy))),Z.press=M}let vt=Z?rn(Z,r):null;vt?w("uLight",vt[0]/g,vt[1]/g,vt[2]/g,vt[3]):w("uLight",0,0,1,0);let Je=t.button===!0&&Ve.on?Ie.get(t):void 0,Kt=Je?Math.min(Rt,Je.length/it):0;w("uNearCount",Kt),Kt&&w("uNearFade",Math.max(.01,Ve.lightFade));for(let M=0;M<Kt;M++){let xe=an[M];for(let me=0;me<xe.length;me++){let Ee=M*it+me*4;w(xe[me],Je[Ee],Je[Ee+1],Je[Ee+2],Je[Ee+3])}w(On[M],Je[M*it+it-2],Je[M*it+it-1])}if(A&&a.sent.length===Le.length&&Le.every((M,xe)=>M===a.sent[xe]))return;a.sent=Le.slice(),(n.width<B||n.height<D)&&(n.width=Math.max(n.width,B),n.height=Math.max(n.height,D)),e.viewport(0,0,B,D),e.activeTexture(e.TEXTURE0),L&&j?s(L.back,j.back.canvas,!0):e.bindTexture(e.TEXTURE_2D,L?.back.tex??I.back),e.activeTexture(e.TEXTURE1),L&&j?.front&&Se?s(L.front,j.front.canvas,!1):e.bindTexture(e.TEXTURE_2D,Se&&L?.front.tex||I.front),e.activeTexture(e.TEXTURE2),je?s(je.pic,v.canvas,!0):e.bindTexture(e.TEXTURE_2D,be&&X.get(t)?.pic.tex||I.back),Xt();let bn=z&&!re?.material?Math.max(0,z.blur??0)*Math.min(1,Math.max(.05,De.frostEdge??1))*y:0,$e=bn>=ue.sigma&&4*r.hx*r.hy*y*y>=ue.area?Math.min(ue.most,Math.floor(bn/ue.texel)):0,wn=$e>=2?Math.ceil(B/$e)+1:0,xn=$e>=2?Math.ceil(D/$e)+1:0;if($e>=2&&We(wn,xn)){let M=1/($e*P.w),xe=1/($e*P.h);e.activeTexture(e.TEXTURE3),e.bindTexture(e.TEXTURE_2D,I.front),e.bindFramebuffer(e.FRAMEBUFFER,P.fbo),e.invalidateFramebuffer(e.FRAMEBUFFER,[e.COLOR_ATTACHMENT0]),e.viewport(0,0,wn,xn),e.uniform4f(Me,1,$e,M,xe),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,B,D),e.bindTexture(e.TEXTURE_2D,P.tex),e.uniform4f(Me,2,$e,M,xe),Ue=2}else Ue&&(e.uniform4f(Me,0,1,0,0),Ue=0);e.drawArrays(e.TRIANGLES,0,3),t.ctx.clearRect(0,0,B,D),t.ctx.drawImage(n,0,n.height-D,B,D,0,0,B,D),t.drawn?.()},pt=new Set,sn=t=>{let o=!1;for(let i of[...pt])i(t)?o=!0:pt.delete(i);return o},Bt=!1,Ct=0,ln=t=>{let o=Ct?Math.min((t-Ct)/1e3,.03333333333333333):.016666666666666666;Ct=t,Bt=sn(o),Bt?requestAnimationFrame(ln):Ct=0},un=()=>{Bt||!pt.size||(Bt=!0,requestAnimationFrame(ln))},Ft=0,Dt=0,_n=t=>{if(Ft=0,Xe)return;let o=Dt?Math.min((t-Dt)/1e3,1/30):1/60;Dt=t;let i=kt.matches,l=ee.active&&!i?1:0,r=ee.mix;ee.mix+=(l-ee.mix)*Math.min(1,o*6),Math.abs(ee.mix-l)<.002&&(ee.mix=l);let a=ee.moved||ee.mix!==r;ee.moved=!1;let u=ee.mix!==l;ne=V||u,sn(o)&&(u=ne=!0);let y=Ve.on;if(!y&&Ie.size){for(let g of Ie.keys())g.near=void 0,g.dirty=!0;Ie.clear()}let B=[],D=Lt;Lt=!1;for(let g of ve){let z=g.step(o,i),A=Tt(g,o,i),L=z||A,j=Ce(g,o,i),Se=Re(g,o,i),ge=j||Se;(L||ge)&&(u=ne=!0);let Oe=y&&g.button===!0;if(Oe&&g.visible!==$t.has(g)&&(D=!0),!g.visible)continue;let Fe=g.repaint===!0;if(L||ge||g.dirty||Fe||a){let be=g.dirty;g.dirty=!1,g.repaint=!1,Oe?B.push({v:g,refresh:be,repaint:L||be||Fe}):Vt(g,be,L||be||Fe)}}if(y&&(B.length||D)){let g=new Map;for(let L of B)g.set(L.v,L.v.lens(L.refresh));let{changed:z,regrouped:A}=Xn(g);for(let L of B)Vt(L.v,L.refresh,L.repaint||A.has(L.v),g.get(L.v));for(let L of z)L.visible&&!B.some(j=>j.v===L)&&Vt(L,!1,A.has(L),g.get(L))}if(ce&&(u=!0),ce=!1,u)for(let g of Y)g.busy=!0;if(Y.length=0,V=u,u)se();else{Ft||(Dt=0);let g=!1;for(let[z,A]of X)A.busy&&(A.busy=!1,A.due=!0,A.at=0,z.repaint=!0,g=!0);g&&se()}},se=()=>{!Ft&&!Xe&&(Ft=requestAnimationFrame(_n))},At=()=>{for(let t of ve)t.dirty=!0;se()};window.addEventListener("pointermove",t=>{t.pointerType==="mouse"&&(ee.x=t.clientX,ee.y=t.clientY,ee.active=!0,ee.moved=!0,se())},{passive:!0}),document.documentElement.addEventListener("pointerleave",()=>{ee.active=!1,ee.moved=!0,se()}),window.addEventListener("pointerdown",t=>{if(!te.on||t.button!==0||kt.matches||!(t.target instanceof Node)||Jt.has(t))return;let o=null,i=null;for(let a of ve){let u=G(a);if(!(a.pull!==!0||!u||!u.contains(t.target)||u.matches(':disabled, [data-disabled], [aria-disabled="true"]'))){if(ae.get(a)?.by)return;(!i||i.contains(u))&&(o=a,i=u)}}if(!o||!i)return;let l=Et(o);if(!l.moved){let a=getComputedStyle(i).translate;l.own=!a||a==="none"?null:a.split(" ")}let r=Pe(i,l);l.by={id:t.pointerId,x:t.clientX,y:t.clientY,nowX:t.clientX,nowY:t.clientY,cx:r.x,cy:r.y,lastX:r.x,lastY:r.y,size:Math.max(i.offsetWidth,i.offsetHeight)},l.driftX=l.driftY=0,o.held=!0,se()},{passive:!0,capture:!0}),window.addEventListener("pointermove",t=>{for(let o of ae.values())o.by?.id===t.pointerId&&(o.by.nowX=t.clientX,o.by.nowY=t.clientY,se())},{passive:!0,capture:!0});let cn=t=>{for(let[o,i]of ae)i.by?.id===t.pointerId&&(qe(o,i),se())};window.addEventListener("pointerup",cn,{passive:!0,capture:!0}),window.addEventListener("pointercancel",cn,{passive:!0,capture:!0});let Yt=()=>{ee.moved=!0,se()};window.addEventListener("pointermove",t=>{!de.on||t.pointerId!==Q.id||(Q.x=t.clientX,Q.y=t.clientY,Q.over=t.target,Yt())},{passive:!0,capture:!0}),window.addEventListener("pointerdown",t=>{!de.on||t.button!==0||Jt.has(t)||(Q.x=t.clientX,Q.y=t.clientY,Q.over=t.target,Q.id=t.pointerId,Yt())},{passive:!0,capture:!0});let dn=t=>{if(t.pointerId===Q.id){Q.id=-1;for(let o of N.values())o.press=!1;Yt()}};window.addEventListener("pointerup",dn,{passive:!0,capture:!0}),window.addEventListener("pointercancel",dn,{passive:!0,capture:!0}),window.addEventListener("pointerdown",t=>{if(t.button!==0||Jt.has(t)||!(t.target instanceof Node))return;let o=t.target instanceof Element?t.target.closest($):null,i=o&&!o.matches('[data-disabled], [aria-disabled="true"]')?o:null,l=null,r=null;for(let u of ve){let y=G(u);!y||y.matches(':disabled, [data-disabled], [aria-disabled="true"]')||(u.button===!0?!(u.pressArea??y).contains(t.target):!i||u.choices===!1||!u.visible||!y.contains(i))||(!r||r.contains(y))&&(l=u,r=y)}let a=l&&Ge(l,t.clientX,t.clientY,l.button===!0?void 0:i??void 0);a&&(a.by=t.pointerId)},{passive:!0,capture:!0});let hn=t=>{for(let o of oe.values())o.by===t.pointerId&&(o.by=-1,se())};window.addEventListener("pointerup",hn,{passive:!0,capture:!0}),window.addEventListener("pointercancel",hn,{passive:!0,capture:!0});let fn=t=>{if(t.key!==" "&&t.key!=="Enter")return;let o=t.type==="keydown";if(o&&t.repeat)return;if(!o){for(let y of oe.values())y.key=!1;return se()}let i=document.activeElement;if(!i)return;let l=i.closest($),r=l&&!l.matches('[data-disabled], [aria-disabled="true"]')?l:null,a=null,u=null;for(let y of ve){let B=G(y);if(!(!B||B.matches(':disabled, [data-disabled], [aria-disabled="true"]')))if(y.button===!0){if(!i.contains(y.canvas))continue;let D=Ge(y);D&&(D.key=!0)}else r&&y.choices!==!1&&y.visible&&B.contains(r)&&(!u||u.contains(B))&&(a=y,u=B)}if(a&&r){let y=r.getBoundingClientRect(),B=Ge(a,y.left+y.width/2,y.top+y.height/2,r);B&&(B.key=!0)}se()};window.addEventListener("keydown",fn,!0),window.addEventListener("keyup",fn,!0),window.addEventListener("focusout",()=>{for(let t of oe.values())t.key=!1;se()},!0);let mn=t=>{if(t.key!==" "&&t.key!=="Enter")return;let o=t.type==="keydown";if(o&&(!de.on||t.repeat))return;let i=document.activeElement;for(let[l,r]of N){let a=o&&!r.free&&!!i&&i.contains(l.canvas);a&&!r.key&&!r.press&&(r.x=r.bodyX,r.y=0),r.key=a}se()};return window.addEventListener("keydown",mn,!0),window.addEventListener("keyup",mn,!0),window.addEventListener("focusout",()=>{for(let t of N.values())t.key=!1;se()},!0),new MutationObserver(At).observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme","style"]}),new MutationObserver(At).observe(document.body,{attributes:!0,attributeFilter:["data-theme"],subtree:!0}),window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",At),window.addEventListener("resize",At,{passive:!0}),n.addEventListener("webglcontextlost",()=>{Xe=!0;for(let t of ve)t.lost(),t.ctx.clearRect(0,0,t.canvas.width,t.canvas.height);for(let[t,o]of ae){let i=G(t);t.held=!1,i&&o.moved&&(i.style.translate=""),i&&o.scaled&&(i.style.scale="")}ae.clear(),un(),Ot=void 0}),{add:t=>{ve.add(t),Lt=!0,se()},remove:t=>{ve.delete(t),N.delete(t),oe.delete(t),t.button===!0&&(Lt=!0,se()),Ie.delete(t),$t.delete(t),t.near=void 0;let o=ae.get(t);if(o){ae.delete(t),t.held=!1;let r=G(t);r&&o.moved&&(r.style.translate=""),r&&o.scaled&&(r.style.scale="")}let i=X.get(t);i&&(X.delete(t),clearTimeout(i.timer),e.deleteTexture(i.pic.tex));let l=J.get(t);l&&(J.delete(t),e.deleteTexture(l.back.tex),e.deleteTexture(l.front.tex))},wake:se,drive:t=>(pt.add(t),Xe?un():se(),()=>void pt.delete(t)),resolveColor:st}}var Ot;function En(){return typeof window>"u"?null:(Ot===void 0&&(Ot=Jn()),Ot)}var Mt=n=>!!n&&n!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(n)&&!/\/\s*0\)$/.test(n);function Qe(n,e){let c=[],h=0,d=0;for(let p=0;p<n.length;p++){let T=n[p];T==="("?h++:T===")"?h--:T===e&&h===0&&(c.push(n.slice(d,p)),d=p+1)}return c.push(n.slice(d)),c.map(p=>p.trim()).filter(Boolean)}var St=(n,e)=>n.endsWith("%")?e*parseFloat(n)/100:parseFloat(n)||0;function ut(n,e){if(!n)return e/2;let c=/^calc\(([-\d.]+)% ([+-]) ([\d.]+)px\)$/.exec(n);return c?e*Number(c[1])/100+(c[2]==="-"?-1:1)*Number(c[3]):/^-?[\d.]/.test(n)?St(n,e):n==="left"||n==="top"?0:n==="right"||n==="bottom"?e:e/2}function en(n,e,c){let[h,d,p,T]=Qe(n," ");return T?[h==="right"?e-ut(d,e):ut(d,e),p==="bottom"?c-ut(T,c):ut(T,c)]:((h==="top"||h==="bottom"||d==="left"||d==="right")&&([h,d]=[d,h]),[ut(h,e),ut(d,c)])}var Tn=new WeakMap;function ct(n,e=""){let c=Tn.get(n);if(c&&c.key===e)return c.ok;let h=!1;try{let d=document.createElement("canvas");d.width=d.height=1;let p=d.getContext("2d",{willReadFrequently:!0});p&&(p.drawImage(n,0,0,1,1),p.getImageData(0,0,1,1),h=!0)}catch{}return Tn.set(n,{key:e,ok:h}),h}var Qt=new WeakMap;function tn(n,e){if(n.complete)return n.naturalWidth>0;if(!e)return!1;let c=Qt.get(n);if(!c){let h=c=new Set;Qt.set(n,h),n.addEventListener("load",()=>{Qt.delete(n),h.forEach(d=>d())},{once:!0})}return c.add(e),!1}var Qn=n=>{try{let e=new URL(n,location.href);return e.protocol==="data:"||e.protocol==="blob:"||e.origin===location.origin}catch{return!1}},Ut=new Map;function Nn(n){let e=Ut.get(n);return e||(Ut.size>200&&Ut.clear(),e=new Image,Qn(n)||(e.crossOrigin="anonymous"),e.decoding="async",e.src=n,Ut.set(n,e)),e}function Rn(n,e,c,h,d,p,T){let S=T.objectFit,R=d.w,x=d.h;if(S!=="fill"){let k=Math.min(d.w/c,d.h/h),E=S==="cover"?Math.max(d.w/c,d.h/h):S==="none"?1:S==="scale-down"?Math.min(1,k):k;R=c*E,x=h*E}let[s,f]=en(T.objectPosition,d.w-R,d.h-x),m=p>0||R>d.w+.5||x>d.h+.5;m&&(n.save(),n.beginPath(),n.roundRect(d.x,d.y,d.w,d.h,p),n.clip()),n.drawImage(e,d.x+s,d.y+f,R,x),m&&n.restore()}var Ln=new WeakMap,Bn=!1;function Zn(n,e,c,h,d,p){if(Bn)return;let T=`${c}|${p}|${Math.round(h.w)}x${Math.round(h.h)}`,S=Ln.get(e);if(!S||S.key!==T){let R=e.cloneNode(!0),x=[e,...e.querySelectorAll("*")],s=[R,...R.querySelectorAll("*")];x.forEach((m,k)=>{let E=getComputedStyle(m),F=s[k];F.removeAttribute("class"),F.style.fill=E.fill,F.style.stroke=E.stroke,F.style.animation="none"}),R.setAttribute("xmlns","http://www.w3.org/2000/svg"),R.setAttribute("width",String(h.w)),R.setAttribute("height",String(h.h)),R.style.color=c;let f=new Image;f.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(R))}`,S={key:T,image:f},Ln.set(e,S)}tn(S.image,d)&&(ct(S.image)?n.drawImage(S.image,h.x,h.y,h.w,h.h):Bn=!0)}function Cn(n,e){let c=[];for(let h of n){let d=Qe(h," "),p=[];for(;d.length&&/^-?[\d.]+(%|px)$/.test(d[d.length-1]);)p.unshift(d.pop());if(!d.length)continue;let T=d.join(" ").replace(/currentcolor/gi,e);p.length||c.push({color:T,at:null,px:!1});for(let S of p)c.push({color:T,at:parseFloat(S),px:S.endsWith("px")})}return c.length>1?c:null}function eo(n,e){let c=/^url\((['"]?)(.*)\1\)$/.exec(n);if(c)return{kind:"url",src:c[2]};let h=/^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(n);if(!h)return null;let d=!!h[1],p=Qe(h[3],","),T=p[0]??"",S=T.replace(/\bin\s+[\w-]+(\s+\w+\s+hue)?/i,"").trim(),R=S===""&&T!=="";if(h[2]==="linear"){let E=Math.PI,F="",q=R;if(/^to\s/.test(S)){let b=/top/.test(S)?"t":/bottom/.test(S)?"b":"",C=/left/.test(S)?"l":/right/.test(S)?"r":"";b&&C?F=b+C:E={t:0,r:Math.PI/2,b:Math.PI,l:Math.PI*1.5}[b||C]??Math.PI,q=!0}else if(/^-?[\d.]+(deg|grad|rad|turn)$/.test(S)){let b=parseFloat(S);E=S.endsWith("turn")?b*Math.PI*2:S.endsWith("grad")?b*Math.PI/200:S.endsWith("rad")?b:b*Math.PI/180,q=!0}let O=Cn(q?p.slice(1):p,e);return O&&{kind:"linear",repeating:d,stops:O,angle:E,corner:F}}let x=R||/^(circle|ellipse|closest-|farthest-|at\s|-?[\d.]+(px|%))/.test(S),[s="",f="center"]=x?S.split(/\s*\bat\s+/):[],m=s.match(/-?[\d.]+(px|%)/g)??[],k=Cn(x?p.slice(1):p,e);return k&&{kind:"radial",repeating:d,stops:k,circle:/circle/.test(s)||m.length===1,extent:/(closest|farthest)-(side|corner)/.exec(s)?.[0]??"farthest-corner",size:m,at:f}}var Wt=new Map;function to(n){let e=n.backgroundImage,c=/currentcolor/i.test(e)?`${e}|${n.color}`:e,h=Wt.get(c);return h||(Wt.size>300&&Wt.clear(),h=Qe(e,",").map(d=>eo(d,n.color)),Wt.set(c,h)),h}function Fn(n){let e=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(n);if(e)return`rgba(${e[1]}, ${e[2]}, ${e[3]}, 0)`;let c=/^([a-z-]+\([^/)]+?)\s*(\/[^)]*)?\)$/.exec(n);return c?`${c[1]} / 0)`:n}function Dn(n,e,c,h=1){let d=n.map(s=>s.at===null?null:s.px?s.at/Math.max(e,1e-6):s.at/100);d[0]===null&&(d[0]=0),d[d.length-1]===null&&(d[d.length-1]=1);for(let s=1;s<d.length;s++){if(d[s]===null){let f=s;for(;d[f]===null;)f++;let m=d[s-1],k=Math.max(d[f],m);for(let E=s;E<f;E++)d[E]=m+(k-m)*(E-s+1)/(f-s+1)}d[s]=Math.max(d[s],d[s-1])}let p=[];n.forEach((s,f)=>{let m=d[f],k=n[f-1],E=n[f+1],F=!Mt(s.color),q=F&&!!k&&Mt(k.color),O=F&&!!E&&Mt(E.color);q&&p.push([m,Fn(k.color)]),O&&p.push([m,Fn(E.color)]),!q&&!O&&p.push([m,s.color])});let T=p[0][0],S=p[p.length-1][0],R=S-T;if(c&&R>1e-4){let s=Math.floor(-T/R),f=Math.ceil((h-T)/R)-s;if(f>200)return null;let m=p;p=[];for(let k=s;k<s+f;k++)for(let[E,F]of m)p.push([E+k*R,F]);T+=s*R,S=T+f*R}let x=Math.max(S-T,.02/Math.max(e,1e-6));return{from:T,to:T+x,stops:p.map(([s,f])=>[Math.min(1,Math.max(0,(s-T)/x)),f])}}function no(n,e,c,h){if(e.kind==="linear"){let E=e.angle;if(e.corner){let Y=Math.atan2(h,c);E={tr:Y,br:Math.PI-Y,bl:Math.PI+Y,tl:-Y}[e.corner]??Y}let F=Math.sin(E),q=Math.cos(E),O=Math.abs(c*F)+Math.abs(h*q),b=Dn(e.stops,O,e.repeating);if(!b)return;let C=Y=>c/2+F*O*(Y-.5),J=Y=>h/2-q*O*(Y-.5),v=n.createLinearGradient(C(b.from),J(b.from),C(b.to),J(b.to));for(let[Y,X]of b.stops)v.addColorStop(Y,X);n.fillStyle=v,n.fillRect(0,0,c,h);return}let[d,p]=en(e.at,c,h),T=[Math.abs(d),Math.abs(c-d)],S=[Math.abs(p),Math.abs(h-p)],R=e.extent.startsWith("closest")?Math.min:Math.max,x=R(...T),s=R(...S);if(e.size.length?(x=St(e.size[0],c),s=e.size[1]?St(e.size[1],h):x):e.circle?x=s=e.extent.endsWith("corner")?Math.hypot(x,s):R(x,s):e.extent.endsWith("corner")&&(x*=Math.SQRT2,s*=Math.SQRT2),x<.01||s<.01)return;let f=Dn(e.stops,x,e.repeating,Math.hypot(Math.max(...T)/x,Math.max(...S)/s));if(!f)return;let m=Math.max(0,x*f.from),k=n.createRadialGradient(0,0,m,0,0,Math.max(x*f.to,m+.001));for(let[E,F]of f.stops)k.addColorStop(E,F);n.save(),n.translate(d,p),n.scale(1,s/x),n.fillStyle=k,n.fillRect(-d,-p*x/s,c,h*x/s),n.restore()}function oo(n,e,c,h,d){let p=to(e),T=Qe(e.backgroundSize,","),S=Qe(e.backgroundPosition,","),R=Qe(e.backgroundRepeat,",");for(let x=p.length-1;x>=0;x--){let s=p[x];if(!s)continue;let f=null,m=c.w,k=c.h;if(s.kind==="url"){if(f=Nn(s.src),!tn(f,d)||!ct(f))continue;m=f.naturalWidth,k=f.naturalHeight}let E=T[x%T.length]??"auto";if(E==="cover"||E==="contain"){let V=(E==="cover"?Math.max:Math.min)(c.w/m,c.h/k);m*=V,k*=V}else{let[V="auto",I="auto"]=Qe(E," "),W=m/k;V!=="auto"&&(m=St(V,c.w)),I!=="auto"&&(k=St(I,c.h)),f&&V!=="auto"&&I==="auto"&&(k=m/W),f&&V==="auto"&&I!=="auto"&&(m=k*W)}if(!(m>=.5&&k>=.5))continue;let[F,q]=en(S[x%S.length]??"0% 0%",c.w-m,c.h-k),O=R[x%R.length]??"repeat",[b,C=b]=O.split(" "),J=O!=="repeat-y"&&b!=="no-repeat",v=O!=="repeat-x"&&C!=="no-repeat",Y=c.x+F,X=c.y+q,_=J?Math.floor((h.x-Y)/m):0,le=J?Math.floor((h.x+h.w-Y-.01)/m):0,Te=v?Math.floor((h.y-X)/k):0,ne=v?Math.floor((h.y+h.h-X-.01)/k):0;if(!((le-_+1)*(ne-Te+1)>400))try{for(let V=Te;V<=ne;V++)for(let I=_;I<=le;I++)n.save(),n.translate(Y+I*m,X+V*k),f?n.drawImage(f,0,0,m,k):no(n,s,m,k),n.restore()}catch{n.restore()}}}function ro(n,e,c,h,d,p,T,S){let R=e.textContent??"",x=R.replace(/\s+/g," ").trim();if(!x)return;S.selectNodeContents(e);let s=[...S.getClientRects()].filter(C=>C.width>.5);if(!s.some(T))return;let f=c.textTransform;f==="uppercase"?x=x.toLocaleUpperCase(p):f==="lowercase"?x=x.toLocaleLowerCase(p):f==="capitalize"&&(x=x.replace(/(^|\s)(\S)/g,(C,J,v)=>J+v.toUpperCase()));let m=c.direction==="rtl";n.font=`${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`,"letterSpacing"in n&&(n.letterSpacing=c.letterSpacing==="normal"?"0px":c.letterSpacing),n.direction=m?"rtl":"ltr",n.textAlign="left",n.fillStyle=c.color,n.textBaseline="alphabetic";let k=n.measureText("Hg\u0130\u015F"),E=k.fontBoundingBoxAscent,F=k.fontBoundingBoxDescent,q=n.measureText(" ").width,O=x.split(" "),b=0;s.forEach((C,J)=>{let v="";if(J===s.length-1)v=O.slice(b).join(" ");else for(;b<O.length;){let _=v?`${v} ${O[b]}`:O[b];if(v&&n.measureText(_).width>C.width+1)break;v=_,b++}if(!v||!T(C))return;let Y=J===0&&!m&&/^\s/.test(R)&&C.width-n.measureText(v).width>q*.5?q:0,X=C.top-d+(C.height-(E+F))/2+E;n.fillText(v,C.left-h+Y,X)})}var ze;function ao(n,e,c,h){let d=n.getTransform(),p=d.a,T=d.d,S=Math.max(0,Math.floor(e.x*p+d.e)),R=Math.max(0,Math.floor(e.y*T+d.f)),x=Math.min(n.canvas.width,Math.ceil((e.x+e.w)*p+d.e))-S,s=Math.min(n.canvas.height,Math.ceil((e.y+e.h)*T+d.f))-R;if(x<1||s<1)return;let f=Math.ceil(h*p*3);ze??(ze=document.createElement("canvas"));let m=x+2*f,k=s+2*f;(ze.width!==m||ze.height!==k)&&(ze.width=m,ze.height=k);let E=ze.getContext("2d",{willReadFrequently:!0});E&&(E.clearRect(0,0,m,k),E.imageSmoothingEnabled=!1,E.drawImage(n.canvas,S,R,x,s,f,f,x,s),E.drawImage(ze,f,f,1,s,0,f,f,s),E.drawImage(ze,f+x-1,f,1,s,f+x,f,f,s),E.drawImage(ze,0,f,x+2*f,1,0,0,x+2*f,f),E.drawImage(ze,0,f+s-1,x+2*f,1,0,f+s,x+2*f,f),n.save(),n.beginPath(),n.roundRect(e.x,e.y,e.w,e.h,c),n.clip(),n.setTransform(1,0,0,1,0,0),n.globalAlpha=1,n.clearRect(S,R,x,s),n.filter=`blur(${h*p}px)`,n.drawImage(ze,S-f,R-f),n.restore())}function so(n,e){let c=n.position!=="static",h=(c||e)&&n.zIndex!=="auto"&&parseInt(n.zIndex,10)||0;return h?[h<0?0:3,h]:[c||n.opacity!=="1"||n.transform!=="none"||n.filter!=="none"||n.isolation==="isolate"||(n.backdropFilter||"none")!=="none"?2:1,0]}function io(n,e){if(!n||n==="none")return null;let c=/^path\((?:[a-z-]+\s*,\s*)?["'](.*)["']\)$/s.exec(n);if(c){let F=new Path2D;return F.addPath(new Path2D(c[1]),new DOMMatrix().translate(e.x,e.y)),F}let h=/^inset\((.*)\)$/s.exec(n);if(!h)return null;let[d,p=""]=h[1].split(/\s+round\s+/),T=(F,q)=>F.endsWith("%")?parseFloat(F)/100*q:parseFloat(F)||0,S=d.trim().split(/\s+/),R=T(S[0],e.h),x=T(S[1]??S[0],e.w),s=T(S[2]??S[0],e.h),f=T(S[3]??S[1]??S[0],e.w),m=Math.max(0,e.w-f-x),k=Math.max(0,e.h-R-s),E=new Path2D;return E.roundRect(e.x+f,e.y+R,m,k,Math.min(p?T(p.trim().split(/\s+/)[0],Math.min(m,k)):0,m/2,k/2)),E}var An=n=>n.width<=0||n.height<=0||n.width<=1&&n.height<=1,Zt;function lo(n){if(Zt?.of===n)return Zt.is;let e;try{e=Intl.getCanonicalLocales(n)[0]}catch{}return Zt={of:n,is:e},e}function Ht(n,e,c){let{origin:h,region:d,pinnedIn:p,skip:T,onStale:S,cacheKey:R=document.documentElement.className,found:x}=c,s=h.left,f=h.top,m=[],k=b=>!d||b.right>d.left&&b.left<d.right&&b.bottom>d.top&&b.top<d.bottom,E=lo(document.documentElement.lang),F=document.createRange(),q=(b,C,J=!1,v=getComputedStyle(b),Y)=>{if(T?.(b)||v.display==="none"||v.visibility==="hidden")return;let X=C*Number(v.opacity);if(X<.01)return;if(!J&&b!==e&&(v.position==="fixed"||v.position==="sticky")){m.push({element:b,opacity:C}),x?.pinned.push(b);return}let _=()=>{let V=/flex|grid/.test(v.display),I=[];for(let W of b.childNodes){if(!(W instanceof Element)){I.push({node:W,childStyle:null,layer:1,z:0});continue}let ue=getComputedStyle(W),Me;if(ue.position!=="fixed"&&ue.position!=="sticky"&&ue.display!=="contents"&&(Me=W.getBoundingClientRect(),An(Me)||!k(Me)))continue;let[Ue,P]=so(ue,V);I.push({node:W,childStyle:ue,layer:Ue,z:P,rect:Me})}I.sort((W,ue)=>W.layer-ue.layer||W.z-ue.z);for(let{node:W,childStyle:ue,rect:Me}of I)ue?q(W,X,!1,ue,Me):W.nodeType===Node.TEXT_NODE&&(n.globalAlpha=X,ro(n,W,v,s,f,E,k,F))};if(v.display==="contents"){_();return}let le=Y??b.getBoundingClientRect();if(An(le)||!k(le))return;if(x){if(J)x.touched=!0;else if(!x.loose){let V=b.style;x.loose=v.animationName!=="none"||v.backgroundImage!=="none"&&v.backgroundAttachment.includes("fixed")||!!V&&!!(V.transform||V.translate||V.rotate||V.scale)}}let Te={x:le.left-s,y:le.top-f,w:le.width,h:le.height},ne=io(v.clipPath,Te);ne&&(n.save(),n.clip(ne));try{O(b,v,le,Te,X,_)}finally{ne&&n.restore()}},O=(b,C,J,v,Y,X)=>{let _=Math.min(parseFloat(C.borderTopLeftRadius)||0,J.width/2,J.height/2),le=/blur\(([\d.]+)px\)/.exec(C.backdropFilter);le&&ao(n,v,_,Number(le[1])),n.globalAlpha=Y;let Te=C.backgroundClip!=="text";if(Te&&Mt(C.backgroundColor)&&(n.beginPath(),n.roundRect(v.x,v.y,v.w,v.h,_),n.fillStyle=C.backgroundColor,n.fill()),Te&&C.backgroundImage!=="none"){let I={...v};d&&(I.x=Math.max(v.x,d.left-s),I.y=Math.max(v.y,d.top-f),I.w=Math.min(v.x+v.w,d.right-s)-I.x,I.h=Math.min(v.y+v.h,d.bottom-f)-I.y);let W=C.backgroundAttachment.includes("fixed")?{x:-s,y:-f,w:innerWidth,h:innerHeight}:v;n.save(),n.beginPath(),n.roundRect(v.x,v.y,v.w,v.h,_),n.clip(),oo(n,C,W,I,S),n.restore()}let ne=parseFloat(C.borderTopWidth)||0;if(ne>0&&C.borderTopStyle!=="none"&&Mt(C.borderTopColor)&&(n.beginPath(),n.roundRect(v.x+ne/2,v.y+ne/2,v.w-ne,v.h-ne,Math.max(0,_-ne/2)),n.lineWidth=ne,n.strokeStyle=C.borderTopColor,n.setLineDash(C.borderTopStyle==="dashed"?[4,3]:[]),n.stroke(),n.setLineDash([])),b instanceof SVGSVGElement){Zn(n,b,C.color,v,S,R);return}if(b instanceof HTMLCanvasElement){b.width&&b.height&&ct(b)&&n.drawImage(b,v.x,v.y,v.w,v.h);return}if(b instanceof HTMLImageElement){let I=b.currentSrc||b.src;if(!I)return;let W=b.complete&&b.naturalWidth&&ct(b,I)?b:Nn(I);tn(W,S)&&ct(W,I)&&Rn(n,W,W.naturalWidth,W.naturalHeight,v,_,C);return}if(b instanceof HTMLVideoElement){b.readyState>=2&&b.videoWidth&&ct(b,b.currentSrc)&&Rn(n,b,b.videoWidth,b.videoHeight,v,_,C);return}let V=b!==e&&C.overflow!=="visible"&&b!==document.body&&b!==document.documentElement;V&&(n.save(),n.beginPath(),n.roundRect(v.x,v.y,v.w,v.h,_),n.clip()),X(),V&&n.restore()};q(e,1);for(let b=0;b<m.length;b++){if(p){let C=m[b].element.getBoundingClientRect();if(!(C.right>p.left&&C.left<p.right&&C.bottom>p.top&&C.top<p.bottom))continue}q(m[b].element,m[b].opacity,!0)}n.globalAlpha=1}function Gn(n,e,c,h,d){Ht(n,e,{...d,origin:c,region:{left:c.left-h,top:c.top-h,right:c.left+c.width+h,bottom:c.top+c.height+h}})}var uo="button.action-button:not(.date-stepper-arrow):not(.date-stepper-today),button.home-edit-tool,button#home-edit-toggle,#setup-form button",co=".bottom-nav,.theme-picker,#nav-indicator,.theme-picker-indicator",Pn=`${uo},${co}`,zn=matchMedia("(prefers-reduced-motion: reduce)"),nn=matchMedia("(prefers-contrast: more)");ot.amount=.28;yt.amount=.28;de.strength=.08;de.strengthDark=.035;function In(){let n=new Map,e=zn.matches||nn.matches?null:En(),c=!1,h=!1,d=0,p=(s=!1)=>{d++,h||(h=s),!document.hidden&&(!e||c||(c=!0,requestAnimationFrame(()=>{c=!1;let f=h;h=!1;for(let{view:m,active:k}of n.values())m.visible&&k()&&(f&&(m.dirty=!0),m.repaint=!0);e.wake()})))},T=new IntersectionObserver(s=>{for(let f of s){let m=n.get(f.target);m&&(m.view.visible=f.isIntersecting,m.view.dirty=!0,f.isIntersecting||m.release())}e?.wake()},{rootMargin:"32px"}),S=new ResizeObserver(s=>{for(let f of s){let m=n.get(f.target);m&&(m.view.dirty=!0)}e?.wake()});function R(s){if(n.has(s)||s.matches(".nav-item,.theme-choice")||s.closest("#school-search-results"))return;let f=s.matches("button"),m=s.matches("#nav-indicator,.theme-picker-indicator"),k=s.id==="nav-indicator",E=s.matches("#home-edit-toggle,#timetable-action-edit");if(s.classList.add("glass-control"),f&&s.classList.add("glass-button"),s.matches(".bottom-nav,.theme-picker")||(s.classList.add("glass-refractive"),!e))return;if(s.querySelectorAll(":scope > .glass-canvas").forEach(N=>N.remove()),f&&!s.querySelector(":scope > .glass-content")){let N=document.createElement("span");N.className="glass-content",N.append(...s.childNodes),s.append(N)}delete s.dataset.glassReady,delete s.dataset.glassTint;let F=document.createElement("canvas");F.className="glass-canvas",F.setAttribute("aria-hidden","true"),F.dataset.glassSkip="";let q=F.getContext("2d");if(!q)return;s.prepend(F);let O=0,b=0,C=0,J=[.15,.18,.24],v=[0,0,0],Y=.12,X=!1,_=-1/0,le="",Te=-1,ne={x:0,v:0},V=!1,I=0,W=!1,ue=0,Me=0,Ue,P=document.createElement("canvas"),We=P.getContext("2d",{willReadFrequently:!0}),ie=null,dt=-1/0,Le=-1,He="",Ye=()=>{P.width=0,P.height=0,ie=null},w=new Map,ht=new WeakMap,Xt=16,ft=()=>m?[...s.parentElement.querySelectorAll(k?".nav-item":".theme-choice")]:[...s.querySelectorAll(":scope > .glass-content")],ve=()=>{for(let[N,ce]of w)N.style.maskImage=ce,N.style.removeProperty("mask-size"),delete N.dataset.glassRefracted;w.clear()},kt=(N,ce)=>{let G=Math.max(0,Math.min(1,parseFloat(getComputedStyle(F).opacity)||0));if(G<.001){ve();return}let Ae=b?N.height/b:1,Be=N.top-ce*Ae,fe=N.height+2*ce*Ae,Ce=ft().map($=>({element:$,rect:$.getBoundingClientRect()}));for(let{element:$,rect:oe}of Ce){if(oe.width<1||oe.height<1)continue;let Ne=[oe.width,oe.height,N.left-oe.left,Be-oe.top,N.width,fe,G].map(Re=>Re.toFixed(3)).join(":");if(w.has($)&&ht.get($)===Ne)continue;w.has($)||w.set($,$.style.maskImage),ht.set($,Ne);let Ge=`<svg xmlns="http://www.w3.org/2000/svg" width="${oe.width}" height="${oe.height}"><mask id="cut" mask-type="luminance"><rect width="100%" height="100%" fill="white"/><rect x="${N.left-oe.left}" y="${Be-oe.top}" width="${N.width}" height="${fe}" rx="${Math.min(N.width/2,fe/2)}" fill="black" opacity="${G.toFixed(3)}"/></mask><rect width="100%" height="100%" fill="white" mask="url(#cut)"/></svg>`;$.style.maskImage=`url("data:image/svg+xml,${encodeURIComponent(Ge)}")`,$.style.maskSize="100% 100%",$.dataset.glassRefracted="true"}},Xe=()=>{_=dt=-1/0,he.dirty=!0,he.repaint=!0,e.wake()},rt=N=>N===s||N.hasAttribute("data-glass-skip")||N.matches(".glass-canvas")||m&&N.matches(".nav-item,.theme-choice,#nav-indicator,.theme-picker-indicator")||!!he.near?.includes(N),he={canvas:F,ctx:q,dirty:!0,visible:!1,button:f,pull:f&&!s.matches(".date-stepper-arrow"),step(N,ce){if(ce||nn.matches)return ve(),delete s.dataset.glassReady,F.hidden=!0,!1;let G=k?s.classList.contains("dragging")?1:0:V||he.held?1:0,Ae=nt(ne,G,kn.press,N),Be=performance.now(),fe=E||G===1||Ae||Be<I;if(F.hidden=!1,fe&&!W)clearTimeout(Me),he.dirty=!0,_=-1/0;else if(!fe&&W){ue=Be+200,delete s.dataset.glassReady,Me=window.setTimeout(Xe,210);let Ce=0;e.drive($=>(Ce+=$,he.repaint=!0,Ce<.22))}return W=fe,Ae},lens(N){if(!s.isConnected||F.hidden||!W&&performance.now()>=ue)return ve(),null;if(N){if(O=s.offsetWidth,b=s.offsetHeight,O<2||b<2)return null;let fe=getComputedStyle(s);C=Math.min(parseFloat(fe.borderTopLeftRadius)||b/2,b/2,O/2),X=document.documentElement.dataset.theme==="light";let Ce=fe.getPropertyValue("--glass-material").trim()||fe.backgroundColor,$=e.resolveColor(Ce);J=$.slice(0,3),Y=Math.min(.9,Math.max(m?.12:.08,$[3])),v=X?[.929,.945,.969]:[.025,.035,.055]}if(O<2||b<2)return null;let ce=s.getBoundingClientRect(),G=Xt,Ae=Math.max(0,Math.min(1.15,ne.x)),Be=m?Ae*2.5:0;return kt(ce,Be),{left:-G-s.clientLeft,top:-G-s.clientTop,width:O+G*2,height:b+G*2,unit:b/120,cx:G+O/2,cy:G+b/2,hx:O/2,hy:b/2+Be,radius:C+Be,bodyX:0,bevel:42+Ae*10,shadow:.045,shadowSoftness:24,shadowOffset:10,strength:1,color:J,surface:v,edgeClear:.2,borderAlpha:0,borderWidth:0,cursorLight:!0,pointerLight:!0,screenX:ce.left+ce.width/2,screenY:ce.top+ce.height/2,tune:{rim:0,rimWidth:0,fresnel:.4,saturation:1.1,mirror:.3},reflection:{height:b,live:!1,paint(fe,Ce){let $=s.getBoundingClientRect();Gn(fe,document.body,{left:$.left-G,top:$.top-G,width:O+G*2,height:b+G*2},Ce,{skip:rt,onStale:Xe})}},refraction:{refractFront:!0,refract:m?37:30,magnify:.03,dispersion:.08,blurCenter:.2,blurEdge:.5,frost:Y,blur:m?3:5,blurMix:1,paint(fe,Ce){let $=s.getBoundingClientRect(),oe=`${Math.round($.left)}:${Math.round($.top)}:${O}:${b}:${X}`,Ne=performance.now();if(oe===le&&Te===d&&Ne-_<90)return!1;le=oe,_=Ne,Te=d;let Ge={left:$.left-G,top:$.top-G},Re={left:Ge.left,top:Ge.top,right:$.right+G,bottom:$.bottom+G},mt=["main-app","tab-home","tab-timetable","tab-calendar","tab-account"].map(Pe=>document.getElementById(Pe)?.classList.contains("hidden")?"0":"1").join("")+X,ae=Math.min(devicePixelRatio||1,2),Et=ie&&Re.left>=ie.left&&Re.top>=ie.top&&Re.right<=ie.right&&Re.bottom<=ie.bottom;if(We&&(!Et||Le!==d||He!==mt||Ne-dt>=90)){let Pe=m?s.parentElement.getBoundingClientRect():$;ie={left:Math.floor(Math.min(Pe.left,Re.left)-24),top:Math.floor(Math.min(Pe.top,Re.top)-24),right:Math.ceil(Math.max(Pe.right,Re.right)+24),bottom:Math.ceil(Math.max(Pe.bottom,Re.bottom)+24)};let qe=Math.ceil((ie.right-ie.left)*ae),Tt=Math.ceil((ie.bottom-ie.top)*ae);(P.width!==qe||P.height!==Tt)&&(P.width=qe,P.height=Tt),We.setTransform(1,0,0,1,0,0),We.clearRect(0,0,P.width,P.height),We.setTransform(ae,0,0,ae,0,0),We.fillStyle=X?"#edf1f7":"#06090e",We.fillRect(0,0,P.width/ae,P.height/ae),Ht(We,document.body,{origin:ie,region:ie,skip:rt,onStale:Xe,cacheKey:X?"light":"dark"}),dt=Ne,Le=d,He=mt}ie&&P.width&&fe.drawImage(P,(Ge.left-ie.left)*ae,(Ge.top-ie.top)*ae,(O+G*2)*ae,(b+G*2)*ae,0,0,O+G*2,b+G*2);for(let Pe of ft())Ht(Ce,Pe,{origin:Ge,region:Re,onStale:Xe,cacheKey:X?"light":"dark",skip:qe=>qe.matches(".glass-canvas")||qe.hasAttribute("data-glass-skip")})}}}},drawn(){W&&!F.hidden&&(s.dataset.glassReady="true")},lost(){ve(),delete s.dataset.glassReady,F.hidden=!0}},at=m?s.parentElement:s,Ze=()=>{V=!0,at.dataset.glassHeld="",e.wake()},st=()=>{V&&(V=!1,delete at.dataset.glassHeld,e.wake())},ee=N=>{if(!m||N.target!==s||!["left","width","transform","opacity"].includes(N.propertyName))return;I=performance.now()+550;let ce=0;Ue?.(),Ue=e.drive(G=>(ce+=G,he.dirty=!0,ce<.55))},Q=new MutationObserver(()=>{he.dirty=!0,he.repaint=!0,e.wake()});Q.observe(s,{attributes:!0,attributeFilter:["class","style","aria-pressed"]}),at.addEventListener("pointerdown",Ze,{passive:!0}),window.addEventListener("pointerup",st,{passive:!0}),window.addEventListener("pointercancel",st,{passive:!0}),s.addEventListener("transitionrun",ee),n.set(s,{view:he,active:()=>W||E,release:Ye,dispose(){Ye(),Ue?.(),clearTimeout(Me),ve(),e.remove(he),Q.disconnect(),T.unobserve(s),S.unobserve(s),at.removeEventListener("pointerdown",Ze),window.removeEventListener("pointerup",st),window.removeEventListener("pointercancel",st),s.removeEventListener("transitionrun",ee),F.remove(),delete s.dataset.glassReady}}),T.observe(s),S.observe(s),e.add(he)}let x=s=>{s instanceof HTMLElement&&s.matches(Pn)&&R(s),s.querySelectorAll(Pn).forEach(R)};x(document),new MutationObserver(s=>{let f=!1;for(let m of s){if(!m.target.isConnected)continue;let k=m.target instanceof HTMLElement?n.get(m.target):void 0;k&&!m.target.contains(k.view.canvas)&&(k.dispose(),n.delete(m.target),R(m.target));for(let E of m.addedNodes)E instanceof Element&&E.isConnected&&!E.matches(".glass-canvas")&&(x(E),f=!0);m.removedNodes.length&&(f=!0)}for(let[m,k]of n)m.isConnected||(k.dispose(),n.delete(m));f&&p()}).observe(document.body,{childList:!0,subtree:!0}),new MutationObserver(()=>{p(!0);let s=0;e?.drive(f=>{s+=f;for(let{view:m,active:k}of n.values())m.visible&&k()&&(m.dirty=!0,m.repaint=!0);return s<.32})}).observe(document.documentElement,{attributes:!0,attributeFilter:["data-theme"]}),document.addEventListener("scroll",()=>p(),{passive:!0,capture:!0}),document.addEventListener("click",()=>p()),window.addEventListener("resize",()=>p(!0),{passive:!0}),document.addEventListener("visibilitychange",()=>{document.hidden||p(!0)}),zn.addEventListener("change",()=>p(!0)),nn.addEventListener("change",()=>p(!0)),document.fonts?.ready.then(()=>p(!0))}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",In,{once:!0}):In();})();
