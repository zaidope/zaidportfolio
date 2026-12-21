// Custom GLSL shaders for ZAID. 3D sculptural core, atmospheric particles, and horizon grid

export const monolithVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform float uScroll;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec2 vUv;
  varying float vDisplacement;

  // Compact 3D hash-based noise for organic metallic surface undulation
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
  }

  void main() {
    vUv = uv;
    float noiseFreq = 1.55 + uScroll * 0.6;
    float amp = 0.11 + uHover * 0.06 + sin(uScroll * 3.14159) * 0.05;
    float n = snoise(position * noiseFreq + vec3(uTime * 0.28, uTime * 0.18, -uTime * 0.22));
    vDisplacement = n;

    vec3 displaced = position + normal * (n * amp);
    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormal = normalize(normalMatrix * normal);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const monolithFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uCrimsonColor;
  uniform vec3 uBaseColor;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec2 vUv;
  varying float vDisplacement;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 normal = normalize(vNormal);

    // Fresnel rim calculation for dramatic obsidian-to-crimson edge glow
    float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 2.8);

    // Specular metallic highlight from overhead studio key light
    vec3 lightDir = normalize(vec3(3.0, 5.0, 4.0));
    vec3 halfDir = normalize(lightDir + viewDir);
    float spec = pow(max(dot(normal, halfDir), 0.0), 48.0);

    // Secondary crimson rim light from below-left
    vec3 crimsonLightDir = normalize(vec3(-4.0, -2.5, 2.5));
    float crimsonDiff = max(dot(normal, crimsonLightDir), 0.0);

    // Subtle energy vein along displacement ridges
    float ridge = smoothstep(0.18, 0.72, abs(vDisplacement));

    vec3 color = uBaseColor;
    color += vec3(0.85, 0.88, 0.95) * spec * 0.65;
    color += uCrimsonColor * (fresnel * 1.45 + crimsonDiff * 0.45 + ridge * 0.35) * uIntensity;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const gridVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const gridFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec2 coord = vWorldPos.xz * 1.25;
    vec2 grid = abs(fract(coord - 0.5) - 0.5) / fwidth(coord);
    float line = min(grid.x, grid.y);
    float mask = 1.0 - min(line, 1.0);

    float dist = length(vWorldPos.xz);
    float radialFade = 1.0 - smoothstep(3.0, 18.0, dist);

    // Dual-tone cyan + crimson scanning wave across obsidian grid
    float wave = 0.5 + 0.5 * sin(dist * 1.1 - uTime * 1.4);
    float wave2 = 0.5 + 0.5 * cos(vWorldPos.x * 0.45 + uTime * 0.9);
    vec3 baseGrid = vec3(0.16, 0.17, 0.22);
    vec3 cyanTint = vec3(0.22, 0.74, 0.97);
    vec3 crimsonTint = vec3(0.93, 0.26, 0.26);
    vec3 lineCol = mix(baseGrid, mix(cyanTint, crimsonTint, wave), 0.35 + wave2 * 0.15);

    gl_FragColor = vec4(lineCol, mask * radialFade * uOpacity);
  }
`;
