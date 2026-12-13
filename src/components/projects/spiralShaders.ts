export const spiralBgVertexShader = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

export const spiralBgFragmentShader = /* glsl */ `
  uniform vec2 uRes;
  uniform vec2 uCore;
  uniform vec3 uStage;
  uniform vec3 uAccent;
  uniform float uTime;
  uniform float uSpin;
  uniform float uDisp;
  uniform float uTravel;
  uniform float uOpen;
  uniform float uEffectLevel;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    float h = max(1.0, uRes.y);
    vec2 p = (gl_FragCoord.xy - uCore) / h;
    vec2 uv = gl_FragCoord.xy / max(vec2(1.0), uRes);
    float aspect = uRes.x / h;

    float r = length(p);
    float a = atan(p.y, p.x);

    float vig = smoothstep(1.3, 0.15, length((uv - 0.5) * vec2(aspect, 1.0)));

    float rays = 0.0;
    float rings = 0.0;
    if (uEffectLevel >= 0.7) {
      float S = uSpin * 2.0 + uDisp * 0.15;
      float rayA = 0.5 + 0.5 * sin(9.0 * a + 2.0 * S);
      float rayB = 0.5 + 0.5 * sin(23.0 * a - 3.0 * S + 1.7);
      rays = pow(rayA * rayB, 3.0) * exp(-2.4 * r) * smoothstep(0.0, 0.14, r);

      float ringWave = 1.0 - abs(fract(log(r + 0.001) * 2.4 - uTravel) - 0.5) * 2.0;
      rings = pow(max(0.0, ringWave), 22.0) * smoothstep(0.06, 0.35, r) * exp(-1.1 * r);
    } else {
      float S = uSpin * 2.0 + uDisp * 0.15;
      float rayA = 0.5 + 0.5 * sin(9.0 * a + 2.0 * S);
      rays = rayA * rayA * exp(-2.8 * r) * smoothstep(0.0, 0.14, r) * 0.65;
    }

    float halo = exp(-5.2 * r);
    float core = exp(-260.0 * r * r);

    vec3 tint = mix(vec3(0.839, 0.710, 1.0), uAccent, 0.56); // #D6B5FF + purple accent
    vec3 col = uStage * mix(0.54, 1.0, vig);
    col += vec3(0.043, 0.025, 0.075) * vig; // subtle obsidian-violet depth
    col += tint * (halo * 0.28 + rays * 0.16);
    col += vec3(0.714, 0.416, 1.0) * rings * 0.045;
    col += vec3(0.961, 0.949, 1.0) * core * 0.72; // bright #F5F2FF core source
    col *= (1.0 - uOpen * 0.62);

    float grain = uEffectLevel >= 0.7
      ? (hash12(gl_FragCoord.xy + fract(uTime) * 197.0) - 0.5) * 0.036
      : 0.0;
    gl_FragColor = vec4(max(vec3(0.0), col + grain), 1.0);
  }
`

export const spiralCardVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vec4 mvPosition = viewMatrix * worldPosition;
    vViewPos = mvPosition.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPosition;
  }
`

export const spiralCardFragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform vec3 uColor;
  uniform vec3 uStage;
  uniform vec3 uCoreWorld;
  uniform float uAlpha;
  uniform float uFog;
  uniform float uHover;
  uniform float uGlint;
  uniform float uEffectLevel;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec3 vWorldPos;

  float sdRoundRect16x10(vec2 uv) {
    vec2 p = (uv - 0.5) * vec2(1.6, 1.0);
    float radius = 0.078;
    vec2 halfBox = vec2(0.8, 0.5) - radius;
    vec2 q = abs(p) - halfBox;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  }

  void main() {
    float sd = sdRoundRect16x10(vUv);
    float aa = max(0.002, fwidth(sd) * 1.2);
    float coverage = smoothstep(aa, -aa, sd);
    if (coverage * uAlpha < 0.002) discard;

    vec3 n = normalize(vNormalView);
    if (!gl_FrontFacing) n = -n;
    vec3 v = normalize(-vViewPos);
    float facing = clamp(dot(n, v), 0.0, 1.0);

    vec2 texUv = (vUv - 0.5) / (1.0 + uHover * 0.028) + 0.5;
    vec3 frontCol = uHasMap > 0.5 ? texture2D(uMap, texUv).rgb : uColor;
    vec3 col = gl_FrontFacing ? frontCol : (uColor * 0.52);

    col *= (0.86 + 0.14 * facing);

    // Subtle illumination from central purple core + glass rim sheen
    vec3 toCore = normalize(uCoreWorld - vWorldPos);
    float lambert = clamp(abs(dot(n, toCore)), 0.0, 1.0);
    float edgeGlow = smoothstep(-0.045, 0.0, sd);
    float fresnel = pow(1.0 - facing, 3.0);
    vec3 litColor = vec3(0.839, 0.710, 1.0); // #D6B5FF Cyber City light purple rim

    col += litColor * (edgeGlow * (0.28 + uHover * 0.14) + fresnel * 0.24) * (0.38 + lambert * 0.62);

    // Sweeping specular glass reflection band when hovered or revealed
    if (uEffectLevel >= 0.4) {
      float g = vUv.x * 0.85 + vUv.y * 0.4 - uGlint;
      float glintActive = step(-0.4, uGlint) * step(uGlint, 1.6);
      col += litColor * (0.24 * uEffectLevel) * exp(-60.0 * g * g) * glintActive;
    }

    col += uHover * 0.045;
    col = mix(col, uStage, clamp(uFog, 0.0, 1.0));

    gl_FragColor = vec4(col, coverage * uAlpha);
  }
`
