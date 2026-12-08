"use client";

import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Float, Environment } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

export default function Shapes() {
    return (
        <div className='row-span-1 row-start-1 -mt-9 aspect-square  md:col-span-1 md:col-start-2 md:mt-0'>
            <Canvas
                className='z-0'
                shadows
                gl={{ antialias: false }}
                dpr={[1, 1.5]}
                camera={{ position: [0, 0, 25], fov: 30, near: 1, far: 40 }}
            >
                <Suspense fallback={null}>
                    <Geometries />
                    <ContactShadows
                        position={[0, -3.5, 0]}
                        opacity={0.65}
                        scale={40}
                        blur={1}
                        far={9}
                    />
                    <Environment preset='sunset' />
                </Suspense>
            </Canvas>
        </div>
    );
}

const GEOMETRIES_CONFIG = [
    {
        position: [0, 0, 0],
        r: 0.3,
        geometryType: "icosahedron",
        args: [3],
    },
    {
        position: [1.3, -0.75, 4],
        r: 0.6,
        geometryType: "torusKnot",
        args: [1, 0.4, 64, 8],
    },
    {
        position: [-1.4, 2, -4],
        r: 0.6,
        geometryType: "dodecahedron",
        args: [1.5],
    },
    {
        position: [-2, 0.4, 2],
        r: 0.3,
        geometryType: "sphere",
        args: [1.5, 32, 16],
    },
    {
        position: [-0.8, -0.75, 5],
        r: 0.5,
        geometryType: "torus",
        args: [0.6, 0.25, 16, 32],
    },
    {
        position: [1.6, 1.6, -4],
        r: 0.7,
        geometryType: "octahedron",
        args: [1.5],
    },
];

const MATERIAL_CONFIGS = [
    { type: "normal" },
    { type: "standard", color: 0x2ecc71, roughness: 0 },
    { type: "standard", color: 0xf1c40f, roughness: 0.4 },
    { type: "standard", color: 0xe74c3c, roughness: 0.1 },
    { type: "standard", color: 0xff7f50, roughness: 0.1, metalness: 0.2 },
    { type: "standard", color: 0x8e44ad, roughness: 0.1 },
    { type: "standard", color: 0x1abc9c, roughness: 0.1 },
    { type: "standard", roughness: 0, metalness: 0.5, color: 0x2980b9 },
    { type: "standard", color: 0x2c3e50, roughness: 0.1, metalness: 0.5 },
];

function createGeometry(type, args) {
    switch (type) {
        case "icosahedron":
            return new THREE.IcosahedronGeometry(...args);
        case "torusKnot":
            return new THREE.TorusKnotGeometry(...args);
        case "dodecahedron":
            return new THREE.DodecahedronGeometry(...args);
        case "sphere":
            return new THREE.SphereGeometry(...args);
        case "torus":
            return new THREE.TorusGeometry(...args);
        case "octahedron":
            return new THREE.OctahedronGeometry(...args);
        default:
            return new THREE.IcosahedronGeometry(3);
    }
}

function createMaterial(config) {
    if (config.type === "normal") {
        return new THREE.MeshNormalMaterial();
    }
    const { type, ...materialProps } = config;
    return new THREE.MeshStandardMaterial(materialProps);
}

function Geometries() {
    return GEOMETRIES_CONFIG.map(({ position, r, geometryType, args }, index) => (
        <Geometry
            key={index}
            position={position.map((p) => p * 2)}
            geometryType={geometryType}
            geometryArgs={args}
            materialConfigs={MATERIAL_CONFIGS}
            soundPath="/sounds"
            r={r}
        />
    ));
}

function Geometry({
    position,
    r,
    geometryType,
    geometryArgs,
    materialConfigs,
    soundPath,
}) {
    const meshRef = useRef();
    const [visible, setVisible] = useState(false);
    const geometryRef = useRef(null);
    const materialsRef = useRef(null);
    const soundEffectsRef = useRef(null);
    const startingMaterialRef = useRef(null);

    // Initialize Three.js objects safely
    if (!geometryRef.current) {
        geometryRef.current = createGeometry(geometryType, geometryArgs);
    }
    if (!materialsRef.current) {
        materialsRef.current = materialConfigs.map(createMaterial);
    }
    if (!soundEffectsRef.current) {
        soundEffectsRef.current = [
            new Audio(`${soundPath}/knock1.ogg`),
            new Audio(`${soundPath}/knock2.ogg`),
            new Audio(`${soundPath}/knock3.ogg`),
            new Audio(`${soundPath}/knock4.ogg`),
            new Audio(`${soundPath}/knock5.ogg`),
        ];
    }
    if (!startingMaterialRef.current) {
        startingMaterialRef.current = gsap.utils.random(materialsRef.current);
    }

    function getRandomMaterial() {
        return gsap.utils.random(materialsRef.current);
    }

    function handleClick(e) {
        const mesh = e.object;

        gsap.utils.random(soundEffectsRef.current).play();

        gsap.to(mesh.rotation, {
            x: `+=${gsap.utils.random(0, 2)}`,
            y: `+=${gsap.utils.random(0, 2)}`,
            z: `+=${gsap.utils.random(0, 2)}`,
            duration: 1.3,
            ease: "elastic.out(1,0.3)",
            yoyo: true,
        });

        mesh.material = getRandomMaterial();
    }

    const handlePointerOver = () => {
        document.body.style.cursor = "pointer";
    };

    const handlePointerOut = () => {
        document.body.style.cursor = "default";
    };

    useEffect(() => {
        let ctx = gsap.context(() => {
            setVisible(true);
            if (meshRef.current) {
                gsap.from(meshRef.current.scale, {
                    x: 0,
                    y: 0,
                    z: 0,
                    duration: gsap.utils.random(0.8, 1.2),
                    ease: "elastic.out(1,0.3)",
                    delay: gsap.utils.random(0, 0.5),
                });
            }
        });
        return () => ctx.revert();
    }, []);

    useEffect(() => {
        return () => {
            if (geometryRef.current) {
                geometryRef.current.dispose();
            }
            if (materialsRef.current) {
                materialsRef.current.forEach((mat) => mat.dispose());
            }
        };
    }, []);

    return (
        <group position={position} ref={meshRef}>
            <Float
                speed={5 * r}
                rotationIntensity={6 * r}
                floatIntensity={5 * r}
            >
                <mesh
                    geometry={geometryRef.current}
                    onClick={handleClick}
                    onPointerOver={handlePointerOver}
                    onPointerOut={handlePointerOut}
                    visible={visible}
                    material={startingMaterialRef.current}
                />
            </Float>
        </group>
    );
}
