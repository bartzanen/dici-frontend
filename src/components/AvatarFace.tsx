"use client";

import { useRef, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Group } from "three";

const pointer = { x: 0, y: 0 };

function BlowfishModel() {
  const { scene } = useGLTF("/blowfish.glb");
  const ref = useRef<Group>(null);

  useFrame(() => {
    if (!ref.current) return;
    const targetX = -(pointer.y * Math.PI) / 10;
    const targetY = (pointer.x * Math.PI) / 8;
    ref.current.rotation.x += (targetX - ref.current.rotation.x) * 0.03;
    ref.current.rotation.y += (targetY - ref.current.rotation.y) * 0.03;
  });

  return <primitive ref={ref} object={scene} position={[0, -5, 0]} />;
}

export default function AvatarFace({ isActive }: { isActive: boolean }) {
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
      }}
      className={`${isActive ? "w-60 h-60" : "w-160 h-160"}`}
    >
      <Canvas camera={{ position: [0, 2, 20], fov: 50 }}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[2, 2, 2]} intensity={1} />
        <BlowfishModel />
      </Canvas>
    </div>
  );
}
