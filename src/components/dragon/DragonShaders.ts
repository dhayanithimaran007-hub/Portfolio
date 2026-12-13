export const dragonVertexShader = /* glsl */ `
  attribute vec3 aNormal;
  attribute float aSeed;
  attribute vec4 aDetail; // x: ridge/scale, y: partGlow, z: ao, w: stipple
  attribute vec2 aScaleInfo; // x: per-scale phase, y: defined scale-edge mask

  uniform float uTime;
  uniform float uAssemble;
  uniform float uReducedMotion;
  uniform float uPixelRatio;
  uniform float uPointScale;
  uniform vec3 uPointerLocal;
  uniform vec3 uPointerTrailLocal;
  uniform vec3 uPointerVelLocal;
  uniform float uPointerActive;
  uniform float uPointerSpeed;
  uniform float uBurstProgress;
  uniform vec3 uBurstCenter;

  varying float vHeat;
  varying float vAlpha;
  varying float vCursorGlow;
  varying float vScaleRim;

  vec3 hashVec(float s) {
    return vec3(
      fract(sin(s * 127.1) * 43758.5453) - 0.5,
      fract(sin(s * 269.5) * 23421.6312) - 0.5,
      fract(sin(s * 419.2) * 19283.4123) - 0.5
    );
  }

  void main() {
    float motion = 1.0 - uReducedMotion;
    float ridge = aDetail.x;
    float partGlow = aDetail.y;
    float ao = aDetail.z;
    float stipple = aDetail.w;
    float scalePhase = aScaleInfo.x;
    float scaleEdge = aScaleInfo.y;

    vec3 pos = position;
    vec3 norm = normalize(aNormal);

    // 1. Subtle breathing motion (stronger across chest & shoulders)
    float breathPhase = uTime * 1.15 - pos.y * 0.55;
    float breathZone = smoothstep(0.3, -2.5, pos.y);
    float breath = sin(breathPhase) * 0.025 * breathZone * motion;
    pos += norm * breath;

    // 2. Gentle particle micro-movement around scale edges + subtle surface shimmer
    float phase = uTime * (1.1 + aSeed * 1.35) + aSeed * 6.2831;
    vec3 microDrift = vec3(
      sin(phase + pos.y * 2.0),
      cos(phase * 0.85 + pos.x * 2.2),
      sin(phase * 1.05 + pos.z * 1.8)
    ) * (0.0022 + scaleEdge * 0.0030) * motion;
    pos += microDrift;

    // 3. Initial entrance assembly from scattered embers
    float invAssemble = 1.0 - uAssemble;
    if (invAssemble > 0.001) {
      vec3 scatterDir = normalize(hashVec(aSeed + 0.13) + norm * 0.35);
      float angle = invAssemble * (2.4 + aSeed * 2.8);
      float cs = cos(angle);
      float sn = sin(angle);
      vec3 swirled = vec3(
        scatterDir.x * cs - scatterDir.z * sn,
        scatterDir.y + invAssemble * 0.8 * aSeed,
        scatterDir.x * sn + scatterDir.z * cs
      );
      pos += swirled * (invAssemble * invAssemble * (2.2 + aSeed * 2.5));
    }

    // 4. Subtle electromagnetic field ripple + gentle spring-wake (stable silhouette, no boiling)
    vec3 deltaNow = pos - uPointerLocal;
    float dNow = length(deltaNow);
    float falloffNow = smoothstep(0.52, 0.0, dNow);

    vec3 deltaTrail = pos - uPointerTrailLocal;
    float dTrail = length(deltaTrail);
    float falloffTrail = smoothstep(0.56, 0.0, dTrail);

    float wakeStrength = uPointerActive * motion;
    vec3 radialDir = dNow > 0.0005 ? (deltaNow / dNow) : norm;
    vec3 trailDir = dTrail > 0.0005 ? (deltaTrail / dTrail) : norm;

    float hoverPush = falloffNow * falloffNow * (0.032 + min(1.0, uPointerSpeed) * 0.028) * wakeStrength;
    float trailPush = falloffTrail * falloffTrail * 0.020 * wakeStrength;
    vec3 sweepWake = uPointerVelLocal * (falloffNow * 0.55 + falloffTrail * 0.35) * 0.95 * wakeStrength;

    vec3 gpuOffset =
      (radialDir * 0.52 + norm * 0.48) * hoverPush +
      (trailDir * 0.45 + norm * 0.45) * trailPush +
      sweepWake;

    float cursorInfluence = max(falloffNow, falloffTrail * 0.65) * uPointerActive;
    vec3 toCursor = uPointerLocal - pos;
    vec3 swirlAxis = cross(normalize(toCursor + vec3(0.0001)), vec3(0.0, 0.0, 1.0));
    gpuOffset += swirlAxis * sin(dNow * 4.2 - uTime * 2.5) * 0.006 * cursorInfluence * motion;
    gpuOffset += norm * sin(dNow * 5.2 - uTime * 3.2) * 0.008 * cursorInfluence * (0.55 + uPointerSpeed * 0.45) * motion;

    // 5. Controlled click energy wave across scales
    float burstGlow = 0.0;
    if (uBurstProgress > 0.001 && uBurstProgress < 0.999) {
      float ringRadius = uBurstProgress * 3.6;
      float ringDist = abs(distance(position, uBurstCenter) - ringRadius);
      float ringMask = smoothstep(0.55, 0.0, ringDist) * (1.0 - uBurstProgress);
      vec3 bDelta = position - uBurstCenter;
      float bLen = length(bDelta) + 0.001;
      gpuOffset += ((bDelta / bLen) * 0.42 + norm * 0.58) * ringMask * 0.075 * motion;
      burstGlow = ringMask * 0.65;
    }

    float offsetLen = length(gpuOffset);
    if (offsetLen > 0.085) {
      gpuOffset *= (0.085 / offsetLen);
      offsetLen = 0.085;
    }
    pos += gpuOffset;

    // 6. World/view sculptural lighting & front-facing depth preservation
    vec3 worldNormal = normalize(mat3(modelMatrix) * norm);
    vec3 viewPos = (modelViewMatrix * vec4(pos, 1.0)).xyz;
    vec3 viewDir = normalize(-viewPos);

    float facing = dot(worldNormal, viewDir);
    float frontMask = smoothstep(-0.20, 0.15, facing + offsetLen * 2.2);

    vec3 keyLightDir = normalize(vec3(0.45, 0.72, 0.72));
    vec3 fillLightDir = normalize(vec3(-0.62, 0.25, 0.55));
    vec3 rimLightDir = normalize(vec3(0.0, 0.65, -0.82));

    float keyDiff = max(dot(worldNormal, keyLightDir), 0.0);
    float fillDiff = max(dot(worldNormal, fillLightDir), 0.0) * 0.42;
    float rim = pow(1.0 - max(dot(worldNormal, viewDir), 0.0), 2.1) *
      max(0.28, dot(worldNormal, rimLightDir) * 0.5 + 0.5);

    float lightEnergy = (keyDiff * 0.86 + fillDiff + rim * 0.64) * pow(ao, 1.75);
    lightEnergy = clamp(lightEnergy + ridge * 0.38 * ao + scaleEdge * 0.18 * ao, 0.0, 1.54);

    // Gentle breathing-like glow wave rippling smoothly across dragon scales (no harsh flashing)
    float scaleBreathGlow = (0.91 + 0.11 * sin(uTime * 1.15 - pos.y * 0.72 + scalePhase * 0.65)) * motion +
      (1.0 - motion);
    float flicker = 0.92 + 0.08 * sin(uTime * (2.6 + aSeed * 3.5) + aSeed * 43.0) * motion;
    float visibility = smoothstep(0.05, 0.28, lightEnergy + cursorInfluence * 0.22 + burstGlow * 0.6);
    // Keep armored scale plates & rims cohesive rather than puncturing them with random stipple holes
    float scaleSolid = smoothstep(0.32, 0.72, ao + scaleEdge * 0.65);
    float stippleKeep = mix(step(0.22 - lightEnergy * 0.36, stipple), 1.0, max(scaleSolid, smoothstep(0.22, 0.58, lightEnergy)));
    float assembleFade = smoothstep(0.0, 0.35, uAssemble + aSeed * 0.15);

    vHeat = clamp((lightEnergy * 0.74 + ridge * 0.40 + partGlow * 0.26) * scaleBreathGlow + cursorInfluence * 0.24 + burstGlow * 0.65, 0.0, 1.42);
    vCursorGlow = clamp(cursorInfluence * 0.68 + burstGlow * 0.75 + offsetLen * 2.2, 0.0, 1.0);
    vScaleRim = clamp(scaleEdge * ao, 0.0, 1.0);
    vAlpha = clamp(frontMask * visibility * stippleKeep * flicker * assembleFade * 0.96, 0.0, 1.0);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float baseSize = mix(1.48, 2.74, clamp(ridge * 0.54 + partGlow * 0.28 + scaleEdge * 0.26, 0.0, 1.0));
    baseSize *= max(0.85, uPointScale);
    baseSize += cursorInfluence * 0.35 + burstGlow * 0.55;
    float perspectiveSize = baseSize * (6.2 / max(1.5, -mvPosition.z)) * uPixelRatio;
    gl_PointSize = clamp(perspectiveSize * step(0.08, vAlpha), 0.0, 8.8);
  }
`

export const dragonFragmentShader = /* glsl */ `
  varying float vHeat;
  varying float vAlpha;
  varying float vCursorGlow;
  varying float vScaleRim;

  void main() {
    if (vAlpha < 0.16) discard;

    vec2 uv = gl_PointCoord - 0.5;
    float sqDist = max(abs(uv.x), abs(uv.y)) * 2.0;
    float radDist = length(uv) * 2.0;
    float shapeDist = mix(radDist, sqDist, 0.44);
    if (shapeDist > 1.0) discard;

    float core = smoothstep(1.0, 0.30, shapeDist);

    vec3 deepCrevice = vec3(0.043, 0.025, 0.080);     // #0B0B12 / #10091B obsidian-violet crevices
    vec3 shadowViolet = vec3(0.188, 0.125, 0.267);    // #302044 deep plum-violet shadow base
    vec3 primaryPurple = vec3(0.471, 0.000, 1.000);   // #7800FF primary neon-purple armor
    vec3 secondaryViolet = vec3(0.714, 0.416, 1.000); // #B66AFF secondary violet ridge glow
    vec3 lightPurple = vec3(0.839, 0.710, 1.000);     // #D6B5FF soft lavender rim highlight

    vec3 color = mix(deepCrevice, shadowViolet, smoothstep(0.04, 0.28, vHeat));
    color = mix(color, primaryPurple, smoothstep(0.24, 0.64, vHeat));
    color = mix(color, secondaryViolet, smoothstep(0.60, 1.06, vHeat));
    color = mix(
      color,
      lightPurple,
      clamp(vCursorGlow * 0.42 + vScaleRim * 0.26 + smoothstep(1.10, 1.42, vHeat) * 0.36, 0.0, 0.68)
    );

    float alpha = vAlpha * core;
    if (alpha < 0.14) discard;
    gl_FragColor = vec4(color, alpha);
  }
`

export const eyeVertexShader = /* glsl */ `
  attribute float aSlit;
  attribute float aSeed;

  uniform float uTime;
  uniform float uAssemble;
  uniform float uReducedMotion;
  uniform float uPixelRatio;

  varying float vSlit;
  varying float vAlpha;
  varying float vPulse;

  void main() {
    float motion = 1.0 - uReducedMotion;
    float pulse = 0.85 + 0.15 * sin(uTime * 2.4) * motion;
    float flicker = 0.92 + 0.08 * sin(uTime * (4.0 + aSeed * 5.0) + aSeed * 19.0) * motion;

    vSlit = aSlit;
    vPulse = pulse;
    vAlpha = smoothstep(0.25, 0.85, uAssemble) * flicker;

    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((2.3 + aSlit * 1.4) * (6.2 / max(1.5, -mvPos.z)) * uPixelRatio, 1.8, 8.5);
  }
`

export const eyeFragmentShader = /* glsl */ `
  varying float vSlit;
  varying float vAlpha;
  varying float vPulse;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv) * 2.0;
    if (d > 1.0) discard;

    float core = smoothstep(1.0, 0.15, d);
    // Razor-sharp black vertical pupil + luminous neon-purple / violet iris
    vec3 pupilBlack = vec3(0.008, 0.004, 0.015);
    vec3 purpleIris = vec3(0.471, 0.000, 1.000);   // #7800FF
    vec3 lavenderRim = vec3(0.839, 0.710, 1.000);  // #D6B5FF

    vec3 col = mix(pupilBlack, purpleIris, smoothstep(0.18, 0.55, vSlit));
    col = mix(col, lavenderRim, smoothstep(0.55, 0.98, vSlit) * 0.72 * vPulse);

    float alpha = vAlpha * core;
    if (alpha < 0.12) discard;
    gl_FragColor = vec4(col, alpha);
  }
`

export const emberVertexShader = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uReducedMotion;
  uniform float uPixelRatio;
  uniform float uAssemble;
  uniform vec3 uPointerRoot;
  uniform float uPointerGlow;

  varying float vAlpha;
  varying float vWarmth;

  void main() {
    float motion = 1.0 - uReducedMotion;
    vec3 pos = position;
    if (motion > 0.01) {
      pos.x += sin(uTime * (0.6 + aSeed) + aSeed * 12.0) * 0.18;
      pos.y = mod(position.y + 2.4 + uTime * (0.16 + aSeed * 0.22), 4.4) - 2.4;
      pos.z += cos(uTime * (0.5 + aSeed) + aSeed * 9.0) * 0.14;

      if (uPointerGlow > 0.02) {
        vec2 dXY = pos.xy - uPointerRoot.xy;
        float dzScaled = (pos.z - uPointerRoot.z) * 0.45;
        float dSq = dot(dXY, dXY) + dzScaled * dzScaled;
        if (dSq < 0.7225) {
          float d = sqrt(dSq) + 0.001;
          float push = (1.0 - d / 0.85) * 0.14 * uPointerGlow;
          pos.xy += (dXY / d) * push;
        }
      }
    }

    float twinkle = 0.48 + 0.52 * sin(uTime * (2.6 + aSeed * 4.2) + aSeed * 31.0) * motion;
    vAlpha = twinkle * 0.80 * smoothstep(0.05, 0.7, uAssemble);
    vWarmth = aSeed;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((1.6 + aSeed * 2.4) * (5.6 / max(1.5, -mvPos.z)) * uPixelRatio, 1.0, 7.5);
  }
`

export const emberFragmentShader = /* glsl */ `
  varying float vAlpha;
  varying float vWarmth;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv) * 2.0;
    if (d > 1.0) discard;

    float glow = pow(1.0 - d, 1.85);
    vec3 primaryPurple = vec3(0.471, 0.000, 1.000);   // #7800FF
    vec3 secondaryViolet = vec3(0.714, 0.416, 1.000); // #B66AFF
    vec3 lightPurple = vec3(0.839, 0.710, 1.000);     // #D6B5FF
    vec3 col = mix(primaryPurple, secondaryViolet, smoothstep(0.0, 0.7, vWarmth));
    col = mix(col, lightPurple, smoothstep(0.7, 1.0, vWarmth));
    gl_FragColor = vec4(col, vAlpha * 0.74 * glow);
  }
`

export const cursorGlowVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const cursorGlowFragmentShader = /* glsl */ `
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    float d = distance(vUv, vec2(0.5)) * 2.0;
    if (d > 1.0) discard;

    float radial = pow(1.0 - d, 2.5);
    vec3 primaryPurple = vec3(0.471, 0.000, 1.000);   // #7800FF
    vec3 lightPurple = vec3(0.839, 0.710, 1.000);     // #D6B5FF
    vec3 col = mix(primaryPurple, lightPurple, pow(1.0 - d, 3.8));
    gl_FragColor = vec4(col, radial * 0.24 * uIntensity);
  }
`

export const hybridEyeVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  void main() {
    vUv = uv;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const hybridEyeFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uAssemble;
  uniform float uReducedMotion;
  uniform vec2 uEyeGaze;
  uniform float uBlink;
  uniform float uPupilDilate;

  varying vec2 vUv;
  varying vec3 vNormalView;

  void main() {
    float fade = smoothstep(0.30, 0.90, uAssemble);
    if (fade < 0.02) discard;

    vec3 n = normalize(vNormalView);

    // Normalized almond eye surface coords: p in [-1, 1]
    vec2 p = vUv * 2.0 - 1.0;

    // Synchronized upper & lower eyelid blink closure on the eyeball dome
    float upperEdge = mix(0.96, -0.18, uBlink);
    float lowerEdge = mix(-0.98, -0.22, uBlink);
    if (p.y > upperEdge + 0.06 || p.y < lowerEdge - 0.06) discard;
    float lidMarginShadow = smoothstep(upperEdge + 0.03, upperEdge - 0.30, p.y) *
      smoothstep(lowerEdge - 0.03, lowerEdge + 0.18, p.y);

    // Isotropic scaling so iris is anatomically circular & vertical slit pupil is sharp
    vec2 iso = vec2(p.x * 1.95, p.y);
    // Optical cornea refraction parallax so iris & pupil sit recessed behind wet dome
    vec2 refractShift = n.xy * -0.15;
    vec2 gazeP = iso - vec2(uEyeGaze.x * 1.12, uEyeGaze.y * 0.62) + refractShift;

    float motion = 1.0 - uReducedMotion;
    float shimmer = 0.94 + 0.06 * sin(uTime * 1.9) * motion;

    // 1. Sharp, vertically elongated black reptilian slit pupil with subtle natural dilation
    float dilateScale = mix(0.82, 1.18, clamp(uPupilDilate, 0.0, 1.0));
    float slitWidth = 0.192 * dilateScale * (1.0 - pow(clamp(abs(gazeP.y), 0.0, 1.0), 1.32) * 0.91);
    float slitMask = smoothstep(slitWidth * 0.78, slitWidth * 1.08, abs(gazeP.x));
    float collaretteGlow = exp(-pow((abs(gazeP.x) - slitWidth * 1.18) * 6.5, 2.0)) *
      smoothstep(0.96, 0.10, abs(gazeP.y));

    // 2. Bright molten-gold iris with orange inner gradients & multi-octave radial fibers
    float r = length(gazeP);
    float angle = atan(gazeP.y, gazeP.x);
    float fibers1 = 0.5 + 0.5 * sin(angle * 38.0 + sin(r * 15.0 + angle * 3.0) * 1.85);
    float fibers2 = 0.5 + 0.5 * cos(angle * 74.0 - r * 11.0 + sin(angle * 7.0) * 1.2);
    float crypts = 0.5 + 0.5 * sin(angle * 19.0 - r * 7.5);
    float fiberTex = 0.76 + 0.22 * fibers1 + 0.10 * fibers2 + 0.06 * crypts;

    vec3 pupilBlack = vec3(0.006, 0.003, 0.012);
    vec3 innerLightPurple = vec3(0.839, 0.710, 1.000); // #D6B5FF luminous inner ring
    vec3 irisLavender = vec3(0.714, 0.416, 1.000);     // #B66AFF radiant violet fibers
    vec3 primaryPurpleOuter = vec3(0.471, 0.000, 1.000); // #7800FF neon purple outer ring
    vec3 limbalDark = vec3(0.063, 0.035, 0.106);       // #10091B obsidian-violet orbital edge

    // Luminous #D6B5FF collarette glow -> #B66AFF violet fibers -> #7800FF outer ring -> #10091B limbus
    vec3 irisCol = mix(innerLightPurple, irisLavender, smoothstep(0.16, 0.44, r));
    irisCol = mix(irisCol, primaryPurpleOuter, smoothstep(0.56, 0.86, r));
    irisCol = mix(irisCol, limbalDark, smoothstep(0.86, 1.18, r));
    irisCol *= fiberTex;
    // Controlled lavender highlight along slit edge
    irisCol += vec3(0.839, 0.710, 1.000) * collaretteGlow * 0.34 * shimmer;

    // Realistic orbital socket corner shadow + upper eyelid cast shadow
    float irisBounds = 1.0 - smoothstep(0.92, 1.28, r);
    float upperCast = smoothstep(0.96, 0.24, p.y);
    float cornerVignette = smoothstep(1.02, 0.54, abs(p.x));

    irisCol *= (0.22 + 0.78 * irisBounds) *
      (0.54 + 0.46 * upperCast) *
      (0.44 + 0.56 * cornerVignette) *
      (0.28 + 0.72 * lidMarginShadow) *
      shimmer;

    vec3 finalCol = mix(pupilBlack, irisCol, slitMask);

    // 3. Small realistic wet cornea reflections anchored to dome normal & surface p
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    float fresnel = pow(1.0 - max(0.0, dot(n, viewDir)), 3.0);
    float specMain = exp(-distance(p, vec2(-0.20, 0.27)) * 13.5) * 0.85;
    float specSecondary = exp(-distance(p, vec2(0.26, -0.18)) * 18.0) * 0.24;
    float specFade = smoothstep(0.05, 0.35, lidMarginShadow);
    finalCol += vec3(0.961, 0.949, 1.0) * (specMain + specSecondary) * specFade;
    finalCol += vec3(0.471, 0.000, 1.0) * fresnel * 0.24 * lidMarginShadow;

    gl_FragColor = vec4(finalCol, fade);
  }
`

export const eyelidVertexShader = /* glsl */ `
  attribute float aPart;
  attribute float aLidWeight;
  uniform float uBlink;

  varying vec3 vNormalView;
  varying float vPart;
  varying vec3 vLocalPos;
  varying vec2 vLidUv;

  void main() {
    vPart = aPart;
    vLidUv = uv;
    vLocalPos = position;

    // Anatomically wrap upper & lower eyelid folds over the cornea dome during a blink
    vec3 pos = position;
    pos.y -= aLidWeight * uBlink * 0.056;
    pos.z += abs(aLidWeight) * uBlink * 0.012;

    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

export const eyelidFragmentShader = /* glsl */ `
  uniform float uAssemble;
  varying vec3 vNormalView;
  varying float vPart;
  varying vec3 vLocalPos;
  varying vec2 vLidUv;

  void main() {
    float fade = smoothstep(0.30, 0.90, uAssemble);
    if (fade < 0.02) discard;

    // Deep obsidian-violet orbital socket cup behind & framing eye corners
    if (vPart < 0.5) {
      gl_FragColor = vec4(0.020, 0.012, 0.038, fade);
      return;
    }

    vec3 n = normalize(vNormalView);
    float rim = pow(1.0 - max(0.0, abs(n.z)), 1.9);
    float key = max(0.0, dot(n, normalize(vec3(0.26, 0.74, 0.65))));

    // Beaded overlapping periorbital scales along the eyelid fold (u along eye, v across fold)
    float scaleU = vLidUv.x * 16.0 + floor(vLidUv.y * 4.5) * 0.5;
    float scaleV = vLidUv.y * 4.5;
    vec2 cell = vec2(fract(scaleU) - 0.5, fract(scaleV) - 0.5);
    float cellDist = length(vec2(cell.x, cell.y * 1.15));
    float beadDome = smoothstep(0.56, 0.14, cellDist);
    float creaseShadow = smoothstep(0.0, 0.24, vLidUv.y);

    vec3 deepSocketEdge = vec3(0.063, 0.035, 0.106); // #10091B
    vec3 darkPlumLid = vec3(0.188, 0.125, 0.267);    // #302044
    vec3 purpleLid = vec3(0.471, 0.000, 1.000);      // #7800FF
    vec3 lavenderScaleLip = vec3(0.714, 0.416, 1.0); // #B66AFF

    float lit = clamp((key * 0.58 + rim * 0.52) * (0.45 + 0.55 * beadDome) * (0.45 + 0.55 * creaseShadow), 0.0, 1.0);
    vec3 col = mix(deepSocketEdge, darkPlumLid, smoothstep(0.04, 0.26, lit));
    col = mix(col, purpleLid, smoothstep(0.26, 0.72, lit));
    col = mix(col, lavenderScaleLip, smoothstep(0.72, 1.0, lit) * 0.40);
    gl_FragColor = vec4(col, fade);
  }
`

export const mouthCavityVertexShader = /* glsl */ `
  attribute float aGum;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying float vGum;
  void main() {
    vUv = uv;
    vGum = aGum;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const mouthCavityFragmentShader = /* glsl */ `
  uniform float uAssemble;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying float vGum;

  void main() {
    float fade = smoothstep(0.30, 0.90, uAssemble);
    if (fade < 0.02) discard;

    // Deep obsidian throat fading softly into dark violet reptilian gum arches
    float depth = smoothstep(0.0, 0.95, vUv.y);
    float keyLight = max(0.0, dot(normalize(vNormalView), normalize(vec3(0.2, 0.65, 0.78))));
    vec3 cavityCol = mix(vec3(0.010, 0.006, 0.018), vec3(0.052, 0.028, 0.092), depth * 0.55);
    vec3 gumCol = vec3(0.088, 0.044, 0.148) * (0.68 + keyLight * 0.45);
    vec3 col = mix(cavityCol, gumCol, vGum);
    gl_FragColor = vec4(col, fade);
  }
`

export const toothVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vLocalPos;
  void main() {
    vUv = uv;
    vLocalPos = position;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const toothFragmentShader = /* glsl */ `
  uniform float uAssemble;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vLocalPos;

  void main() {
    float fade = smoothstep(0.30, 0.90, uAssemble);
    if (fade < 0.02) discard;

    // Root blends seamlessly into sculpted gum sockets without a hard pasted collar
    float gumEdge = smoothstep(0.01, 0.12, vUv.y);
    if (gumEdge < 0.02) discard;

    vec3 n = normalize(vNormalView);
    float key = max(0.0, dot(n, normalize(vec3(0.32, 0.70, 0.75))));
    float rim = pow(1.0 - max(0.0, abs(n.z)), 2.2);
    float spec = pow(max(0.0, dot(n, normalize(vec3(0.20, 0.55, 0.86)))), 22.0) * 0.20;

    // Natural oral depth + softer overhang shadow under upper jaw lip
    float depthFade = mix(0.64, 1.0, smoothstep(0.76, 1.14, vLocalPos.z));
    float lipShadow = mix(0.42, 1.0, smoothstep(0.08, 0.42, vUv.y));
    float lowerSubtle = mix(1.0, 0.90, smoothstep(-0.19, -0.26, vLocalPos.y));
    float lit = (0.46 + key * 0.56) * lipShadow * depthFade * lowerSubtle;

    // Restrained ivory enamel rooted inside dark plum gum socket (#0E0718 -> #F5F2FF)
    float crownGrad = smoothstep(0.06, 0.36, vUv.y);
    float tipBlend = smoothstep(0.42, 0.95, vUv.y);
    vec3 gumShadow = vec3(0.088, 0.044, 0.148);
    vec3 paleBone = vec3(0.86, 0.82, 0.93);
    vec3 ivoryText = vec3(0.961, 0.949, 1.0); // #F5F2FF

    vec3 baseCol = mix(gumShadow, paleBone, crownGrad);
    baseCol = mix(baseCol, ivoryText, tipBlend * 0.68);

    vec3 col = baseCol * lit + vec3(0.961, 0.949, 1.0) * spec * depthFade;

    // Subtle purple ambient bounce from surrounding jaw particles
    float violetBounce = rim * 0.24 + (1.0 - crownGrad) * 0.12;
    col += vec3(0.714, 0.416, 1.0) * violetBounce * 0.22 * depthFade;

    gl_FragColor = vec4(col, fade * gumEdge);
  }
`
