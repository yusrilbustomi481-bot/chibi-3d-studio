import React, { useRef } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";

export interface SceneItem {
  id: string;
  text: string;
  emotion: string;
  camera: string;
  audioFile: string;
  startTime: number;
  duration: number;
}

const ChibiCharacter: React.FC<{ frame: number; fps: number; emotion: string }> = ({ frame, fps, emotion }) => {
  // Efek Bobblehead (kepala membal ritmis saat berbicara)
  const bobble = Math.sin(frame * 0.35) * 0.14;
  const bounce = Math.abs(Math.sin(frame * 0.18)) * 0.15;

  const headColor = emotion === "shock" ? "#ffccd5" : emotion === "amazed" ? "#ffe5b4" : "#ffddb3";

  return (
    <group position={[0, -0.4 + bounce, 0]}>
      {/* Badan Chibi */}
      <mesh position={[0, -0.65, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.48, 0.85, 32]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.3} />
      </mesh>
      {/* Syal/Kerah Emas */}
      <mesh position={[0, -0.22, 0]}>
        <torusGeometry args={[0.36, 0.08, 16, 32]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.4} roughness={0.3} />
      </mesh>
      {/* Kepala Bobblehead Besar */}
      <group position={[0, 0.45, 0]} rotation={[bobble, Math.sin(frame * 0.08) * 0.2, bobble * 0.5]}>
        <mesh castShadow>
          <sphereGeometry args={[0.72, 32, 32]} />
          <meshStandardMaterial color={headColor} roughness={0.4} />
        </mesh>
        {/* Topi Kapten */}
        <mesh position={[0, 0.62, 0]} rotation={[-0.1, 0, 0]}>
          <cylinderGeometry args={[0.68, 0.55, 0.25, 32]} />
          <meshStandardMaterial color="#ffffff" roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.5, 0.42]} rotation={[0.2, 0, 0]}>
          <boxGeometry args={[0.7, 0.06, 0.4]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Mata Kiri & Kanan Ekspresif */}
        <mesh position={[-0.24, 0.05, 0.64]} scale={emotion === "shock" ? [1.3, 1.3, 1] : [1, 1, 1]}>
          <sphereGeometry args={[0.11, 16, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.1} />
        </mesh>
        <mesh position={[0.24, 0.05, 0.64]} scale={emotion === "shock" ? [1.3, 1.3, 1] : [1, 1, 1]}>
          <sphereGeometry args={[0.11, 16, 16]} />
          <meshStandardMaterial color="#0f172a" roughness={0.1} />
        </mesh>
      </group>
    </group>
  );
};

export const Main3DVideo: React.FC<{ scenes: SceneItem[] }> = ({ scenes }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const currentTime = frame / fps;

  const activeScene =
    scenes.find((s) => currentTime >= s.startTime && currentTime < s.startTime + s.duration + 0.25) ||
    scenes[scenes.length - 1];

  // Gerakan kamera sinematik berdasarkan adegan
  const camZ = activeScene?.camera === "dolly_zoom"
    ? interpolate(frame % 90, [0, 90], [4.5, 2.9], { extrapolateRight: "clamp" })
    : 3.6;
  const camY = activeScene?.camera === "underwater_cut" ? -0.8 : 0.4;

  // Efek ombak laut miring
  const seaTilt = Math.sin(frame * 0.08) * 0.18;

  return (
    <AbsoluteFill style={{ backgroundColor: "#061326" }}>
      {/* Audio per adegan */}
      {scenes.map((scene) => (
        <React.Fragment key={scene.id}>
          <Audio src={staticFile(scene.audioFile)} startFrom={0} />
        </React.Fragment>
      ))}

      {/* Panggung 3D Sinematik */}
      <ThreeCanvas width={width} height={height} camera={{ position: [0, camY, camZ], fov: 45 }}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[4, 6, 5]} intensity={1.8} color="#fff7ed" />
        <pointLight position={[-4, -2, 3]} intensity={1.2} color="#38bdf8" />

        {/* Karakter Chibi Bobblehead */}
        <ChibiCharacter frame={frame} fps={fps} emotion={activeScene?.emotion || "happy"} />

        {/* Permukaan Laut 3D */}
        <mesh position={[0, -1.5, -1]} rotation={[-Math.PI / 2.3, 0, seaTilt]}>
          <planeGeometry args={[14, 14, 24, 24]} />
          <meshStandardMaterial color="#0284c7" roughness={0.2} metalness={0.3} wireframe={false} />
        </mesh>
      </ThreeCanvas>

      {/* Vignette Sinematik */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle, rgba(0,0,0,0) 55%, rgba(2,6,23,0.85) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Subtitle Dinamis di Tengah Bawah */}
      <AbsoluteFill
        style={{
          justifyContent: "flex-end",
          alignItems: "center",
          paddingBottom: 220,
          paddingLeft: 60,
          paddingRight: 60,
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(15, 23, 42, 0.82)",
            color: "#ffffff",
            fontFamily: "sans-serif",
            fontWeight: 800,
            fontSize: 46,
            textAlign: "center",
            padding: "22px 32px",
            borderRadius: 24,
            border: "3px solid #38bdf8",
            boxShadow: "0 12px 30px rgba(0,0,0,0.6)",
            lineHeight: 1.3,
          }}
        >
          {activeScene?.text}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
