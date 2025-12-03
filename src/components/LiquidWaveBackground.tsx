import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'
import './LiquidWaveBackground.css'

const LiquidWaveBackground = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<{
    camera: THREE.Camera | null
    scene: THREE.Scene | null
    renderer: THREE.WebGLRenderer | null
    uniforms: any
    animationId: number | null
  }>({
    camera: null,
    scene: null,
    renderer: null,
    uniforms: null,
    animationId: null
  })

  useEffect(() => {
    if (!containerRef.current) return

    const container = containerRef.current
    const camera = new THREE.Camera()
    camera.position.z = 1

    const scene = new THREE.Scene()
    const geometry = new THREE.PlaneGeometry(2, 2)

    const uniforms = {
      time: { value: 1.0 },
      resolution: { value: new THREE.Vector2() },
      mosaicScale: { value: new THREE.Vector2(4.0, 2.0) },
      colorIntensity: { value: 1.5 },
      colorA: { value: new THREE.Color('#00ff88') },
      colorB: { value: new THREE.Color('#00aa55') },
      bgColor: { value: new THREE.Color('#000000') }
    }

    const vertexShader = `
      void main() {
        gl_Position = vec4(position, 1.0);
      }
    `

    const fragmentShader = `
      #define PI 3.14159265359
      precision highp float;

      uniform vec2 resolution;
      uniform float time;
      uniform vec2 mosaicScale;
      uniform float colorIntensity;
      uniform vec3 colorA;
      uniform vec3 colorB;
      uniform vec3 bgColor;

      float random (in float x) { return fract(sin(x)*1e4); }
      float random (vec2 st) { return fract(sin(dot(st.xy, vec2(12.9898,78.233)))* 43758.5453123); }

      void main(void) {
        vec2 uv = (gl_FragCoord.xy * 2.0 - resolution.xy) / min(resolution.x, resolution.y);

        vec2 fMosaicScal = mosaicScale;
        vec2 vScreenSize = vec2(256.0,256.0);

        uv.x = floor(uv.x * vScreenSize.x / fMosaicScal.x) / (vScreenSize.x / fMosaicScal.x);
        uv.y = floor(uv.y * vScreenSize.y / fMosaicScal.y) / (vScreenSize.y / fMosaicScal.y);

        float t = time * 0.06 + random(uv.x) * 0.4;
        float lineWidth = 0.0008;

        float intensity = 0.0;
        for(int j = 0; j < 3; j++) {
          for(int i = 0; i < 5; i++) {
            intensity += lineWidth * float(i*i) / abs(fract(t - 0.01*float(j) + float(i)*0.01) - length(uv));
          }
        }

        vec3 lineColor = mix(colorA, colorB, 0.5 + 0.5*sin(time*0.5 + uv.x * 3.1415));
        vec3 finalColor = bgColor + intensity * lineColor * colorIntensity;

        gl_FragColor = vec4(finalColor, 1.0);
      }
    `

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader
    })

    const mesh = new THREE.Mesh(geometry, material)
    scene.add(mesh)

    const renderer = new THREE.WebGLRenderer({ alpha: true })
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setClearColor(0x000000, 1)
    container.appendChild(renderer.domElement)

    sceneRef.current = { camera, scene, renderer, uniforms, animationId: null }

    const onWindowResize = () => {
      const rect = container.getBoundingClientRect()
      renderer.setSize(rect.width, rect.height)
      uniforms.resolution.value.x = renderer.domElement.width
      uniforms.resolution.value.y = renderer.domElement.height
    }

    onWindowResize()
    window.addEventListener('resize', onWindowResize, false)

    const animate = () => {
      sceneRef.current.animationId = requestAnimationFrame(animate)
      uniforms.time.value += 0.035
      renderer.render(scene, camera)
    }

    animate()

    return () => {
      window.removeEventListener('resize', onWindowResize)
      if (sceneRef.current.animationId) {
        cancelAnimationFrame(sceneRef.current.animationId)
      }
      if (sceneRef.current.renderer) {
        sceneRef.current.renderer.dispose()
        if (container.contains(sceneRef.current.renderer.domElement)) {
          container.removeChild(sceneRef.current.renderer.domElement)
        }
      }
    }
  }, [])

  return (
    <div className="liquid-wave-background">
      <div
        ref={containerRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: 1
        }}
      />
      <div className="background-overlay" />
    </div>
  )
}

export default LiquidWaveBackground
