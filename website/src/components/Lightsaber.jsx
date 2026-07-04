import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * A procedural retractable lightsaber:
 *  - A machined metal hilt (the "cane handle" of the V4 build)
 *  - A glowing blade that extends/retracts based on the `ignition` value (0..1)
 *
 * `ignition` is driven from React state so the UI ignite/retract button and
 * scroll both animate the same blade.
 */
export default function Lightsaber({ ignition, color = '#34c3ff' }) {
  const group = useRef()
  const bladeRef = useRef()
  const glowRef = useRef()
  const haloRef = useRef()
  const tipRef = useRef()
  const flickerBase = useRef(Math.random() * 100)

  // Smoothed ignition so state changes ease instead of snapping.
  const eased = useRef(0)

  const bladeColor = useMemo(() => new THREE.Color(color), [color])
  const bladeMax = 3.1 // full blade length in world units

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime

    // ease current ignition toward target
    eased.current += (ignition - eased.current) * Math.min(1, delta * 4.5)
    const ig = eased.current

    if (group.current) {
      // gentle idle float + slow auto-rotate
      group.current.rotation.y += delta * 0.15
      group.current.position.y = Math.sin(t * 0.8) * 0.06
    }

    if (bladeRef.current) {
      const len = Math.max(0.0001, ig * bladeMax)
      bladeRef.current.scale.y = len
      // scale grows from the emitter end, so shift up by half the length
      bladeRef.current.position.y = 0.62 + len / 2
      bladeRef.current.visible = ig > 0.01

      // subtle plasma flicker on emissive intensity
      const flicker =
        1 + Math.sin(t * 40 + flickerBase.current) * 0.04 +
        Math.sin(t * 13.3) * 0.03
      bladeRef.current.material.emissiveIntensity = 2.4 * flicker * ig
      bladeRef.current.material.opacity = Math.min(1, ig * 1.4)
    }

    if (glowRef.current) {
      const len = ig * bladeMax
      glowRef.current.scale.set(1, Math.max(0.0001, len), 1)
      glowRef.current.position.y = 0.62 + len / 2
      glowRef.current.visible = ig > 0.01
      glowRef.current.material.opacity = 0.55 * ig
    }

    if (haloRef.current) {
      const len = ig * bladeMax
      const breathe = 1 + Math.sin(t * 3) * 0.06
      haloRef.current.scale.set(breathe, Math.max(0.0001, len), breathe)
      haloRef.current.position.y = 0.62 + len / 2
      haloRef.current.visible = ig > 0.01
      haloRef.current.material.opacity = 0.22 * ig
    }

    if (tipRef.current) {
      const len = ig * bladeMax
      tipRef.current.position.y = 0.62 + len
      tipRef.current.visible = ig > 0.02
      const pulse = 1 + Math.sin(t * 6) * 0.15
      tipRef.current.scale.setScalar(pulse * (0.5 + ig * 0.5))
    }
  })

  return (
    <group ref={group} rotation={[0.18, 0, 0.42]} position={[1.9, -0.7, 0]}>
      {/* ---------------- HILT ---------------- */}
      <group>
        {/* pommel */}
        <mesh position={[0, -1.15, 0]} castShadow>
          <cylinderGeometry args={[0.17, 0.14, 0.22, 48]} />
          <meshStandardMaterial color="#20242c" metalness={0.95} roughness={0.35} />
        </mesh>

        {/* main grip body */}
        <mesh position={[0, -0.55, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 1.0, 48]} />
          <meshStandardMaterial color="#3a3f48" metalness={1} roughness={0.28} />
        </mesh>

        {/* grip ridges */}
        {Array.from({ length: 7 }).map((_, i) => (
          <mesh key={i} position={[0, -0.9 + i * 0.1, 0]}>
            <torusGeometry args={[0.163, 0.012, 12, 48]} />
            <meshStandardMaterial color="#15181d" metalness={0.9} roughness={0.5} />
          </mesh>
        ))}

        {/* activation button */}
        <mesh position={[0.16, -0.35, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.028, 0.028, 0.04, 24]} />
          <meshStandardMaterial
            color={bladeColor}
            emissive={bladeColor}
            emissiveIntensity={1.6}
          />
        </mesh>

        {/* control box / greeblies */}
        <mesh position={[0, 0.05, 0]} castShadow>
          <cylinderGeometry args={[0.185, 0.16, 0.28, 48]} />
          <meshStandardMaterial color="#2b2f37" metalness={1} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <torusGeometry args={[0.17, 0.02, 16, 48]} />
          <meshStandardMaterial color="#0f1216" metalness={0.9} roughness={0.5} />
        </mesh>

        {/* neck */}
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.185, 0.32, 48]} />
          <meshStandardMaterial color="#4a505a" metalness={1} roughness={0.2} />
        </mesh>

        {/* emitter shroud */}
        <mesh position={[0, 0.6, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.14, 0.12, 48]} />
          <meshStandardMaterial color="#c9ccd2" metalness={1} roughness={0.15} />
        </mesh>
        {/* emitter glow ring */}
        <mesh position={[0, 0.63, 0]}>
          <torusGeometry args={[0.09, 0.02, 16, 48]} />
          <meshStandardMaterial
            color={bladeColor}
            emissive={bladeColor}
            emissiveIntensity={2}
          />
        </mesh>
      </group>

      {/* ---------------- BLADE ---------------- */}
      {/* solid inner core */}
      <mesh ref={bladeRef} position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 1, 32, 1, true]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive={bladeColor}
          emissiveIntensity={2.4}
          transparent
          opacity={0}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* inner additive glow sheath */}
      <mesh ref={glowRef} position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 1, 24, 1, true]} />
        <meshBasicMaterial
          color={bladeColor}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* wide outer halo sheath */}
      <mesh ref={haloRef} position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 1, 24, 1, true]} />
        <meshBasicMaterial
          color={bladeColor}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* glowing tip cap */}
      <mesh ref={tipRef} position={[0, 0.62, 0]}>
        <sphereGeometry args={[0.075, 24, 24]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} transparent opacity={0.95} />
      </mesh>

      {/* point light that rides up the blade to light the scene */}
      <BladeLight ignition={ignition} color={bladeColor} bladeMax={bladeMax} />
    </group>
  )
}

function BladeLight({ ignition, color, bladeMax }) {
  const light = useRef()
  const eased = useRef(0)
  useFrame((state, delta) => {
    eased.current += (ignition - eased.current) * Math.min(1, delta * 4.5)
    if (light.current) {
      light.current.intensity = eased.current * 6
      light.current.position.y = 0.62 + (eased.current * bladeMax) / 2
    }
  })
  return (
    <pointLight
      ref={light}
      color={color}
      position={[0, 0.62, 0]}
      distance={6}
      intensity={0}
    />
  )
}
