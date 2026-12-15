import { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { random } from './seeds';

const SNOWFLAKE_COUNT = 300;

const vertexShader = /* glsl */ `
precision highp float;
in vec3 position;
in vec4 aSeed;
uniform float uTime;
uniform vec2 uDevice;
out vec2 vUv;
out float vAlpha;
out float vDepth;

void main() {
  float layer = aSeed.w;
  float speed = mix(0.028, 0.085, layer);
  float y = 1.12 - fract(aSeed.y + uTime * speed) * 2.24;
  float sway = sin(uTime * mix(0.45, 1.1, aSeed.z) + aSeed.z * 6.2831853) * mix(0.015, 0.045, layer);
  float x = (aSeed.x * 2.0 - 1.0) + sway;

  float pixels = min(uDevice.x, uDevice.y);
  float radius = mix(1.4, 4.2, layer * layer) * clamp(pixels / 820.0, 0.78, 1.6);
  vec2 offset = (position.xy * 2.0 * radius) / max(uDevice, vec2(1.0));

  gl_Position = vec4(vec2(x, y) + offset, 0.0, 1.0);
  vUv = position.xy;
  vDepth = layer;
  vAlpha = mix(0.14, 0.36, layer) * (0.82 + 0.18 * sin(uTime * 1.8 + aSeed.x * 12.0));
}
`;

const fragmentShader = /* glsl */ `
precision highp float;
in vec2 vUv;
in float vAlpha;
in float vDepth;
out vec4 outColor;

void main() {
  float r = length(vUv);
  if (r > 1.0) discard;
  float soft = exp(-r * r * 4.2) * (1.0 - smoothstep(0.65, 1.0, r));
  vec3 tint = mix(vec3(0.55, 0.78, 0.94), vec3(0.92, 0.97, 1.0), vDepth);
  outColor = vec4(tint, soft * vAlpha);
}
`;

export default function FallingSnow() {
  const gl = useThree(state => state.gl);
  const reduced = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)'), []);

  const snow = useMemo(() => {
    const geom = new THREE.InstancedBufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    geom.setIndex([0, 1, 2, 0, 2, 3]);
    geom.instanceCount = SNOWFLAKE_COUNT;

    const next = random(0x5a0ff1a);
    const seeds = new Float32Array(SNOWFLAKE_COUNT * 4);
    for (let i = 0; i < SNOWFLAKE_COUNT; i++) {
      const k = i * 4;
      seeds[k] = next();
      seeds[k + 1] = next();
      seeds[k + 2] = next();
      seeds[k + 3] = next();
    }
    geom.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 4));

    const material = new THREE.RawShaderMaterial({
      vertexShader,
      fragmentShader,
      glslVersion: THREE.GLSL3,
      uniforms: {
        uTime: { value: 0 },
        uDevice: { value: new THREE.Vector2(1, 1) },
      },
      blending: THREE.AdditiveBlending,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      toneMapped: false,
    });

    return { geom, material };
  }, []);

  useEffect(() => () => {
    snow.geom.dispose();
    snow.material.dispose();
  }, [snow]);

  useFrame((_, elapsed) => {
    const dt = Math.min(0.1, elapsed) * (reduced.matches ? 0.45 : 1);
    snow.material.uniforms.uTime.value += dt;
    gl.getDrawingBufferSize(snow.material.uniforms.uDevice.value);
  });

  return <mesh geometry={snow.geom} material={snow.material} frustumCulled={false} renderOrder={-1} dispose={null} />;
}
