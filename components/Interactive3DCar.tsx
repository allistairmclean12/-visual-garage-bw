"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { CAR_ZONES, type CarZoneId } from "@/lib/garage-data";

export type VehicleBodyStyle = "pickup" | "suv" | "hatchback" | "sedan" | "van";

export function detectBodyStyle(make: string, model: string): VehicleBodyStyle {
  const text = `${make} ${model}`.toLowerCase();
  if (
    /hilux|ranger|amarok|d-max|kb|np200|np300|hardbody|navara|triton|bt-50|pickup|bakkie/.test(
      text
    )
  ) {
    return "pickup";
  }
  if (
    /fortuner|prado|land cruiser|rav4|everest|tiguan|t-cross|cr-v|hr-v|cx-5|cx-3|x-trail|qashqai|glc|gle|x3|x5|mu-x|tucson|creta|sportage|seltos|pajero|outlander|forester|xv|outback|jimny|vitara|fronx|suv/.test(
      text
    )
  ) {
    return "suv";
  }
  if (/quantum|hiace|sprinter|vito|caddy|transporter|ertiga|avanza|rumion|van|bus/.test(text)) {
    return "van";
  }
  if (
    /polo|golf|vitz|yaris|runx|allex|fit|jazz|demio|mazda2|axela|fiesta|figo|a-class|1 series|i10|i20|picanto|rio|swift|hatch/.test(
      text
    )
  ) {
    return "hatchback";
  }
  return "sedan";
}

type Props = {
  vehicleTitle: string;
  carMake: string;
  carModel: string;
  selectedZone: CarZoneId;
  chosenZones: CarZoneId[];
  onSelectZone: (zone: CarZoneId) => void;
};

export default function Interactive3DCar({
  vehicleTitle,
  carMake,
  carModel,
  selectedZone,
  chosenZones,
  onSelectZone,
}: Props) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [cameraPreset, setCameraPreset] = useState<"hero" | "side" | "wheel" | "top">("hero");
  const [xrayMode, setXrayMode] = useState(true);

  const bodyStyle = detectBodyStyle(carMake, carModel);

  const bodyLabels: Record<VehicleBodyStyle, string> = {
    pickup: "3D Double-Cab Bakkie",
    suv: "3D Full-Size SUV",
    hatchback: "3D Compact Hatchback",
    sedan: "3D Executive Sedan",
    van: "3D Commercial Minibus",
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    if (cameraPreset === "hero") camera.position.set(-4.3, 2.05, 4.4);
    if (cameraPreset === "side") camera.position.set(0, 1.25, 5.8);
    if (cameraPreset === "wheel") camera.position.set(-2.35, 0.95, 2.55);
    if (cameraPreset === "top") camera.position.set(-0.6, 5.4, 2.2);
    camera.lookAt(0, 0.72, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // Three-point automotive showroom lighting
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.9));

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.8);
    keyLight.position.set(4, 7, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 2.1);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    const warmAccent = new THREE.PointLight(0xfbbf24, 1.8, 10);
    warmAccent.position.set(-1.5, 1.6, 1.5);
    scene.add(warmAccent);

    // Showroom Turntable Platform & Grid Ring
    const floorRing = new THREE.Mesh(
      new THREE.RingGeometry(2.65, 2.74, 64),
      new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.45,
      })
    );
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = 0.01;
    scene.add(floorRing);

    const innerDisc = new THREE.Mesh(
      new THREE.CircleGeometry(2.65, 64),
      new THREE.MeshStandardMaterial({
        color: 0x0b1220,
        metalness: 0.6,
        roughness: 0.35,
        transparent: true,
        opacity: 0.75,
      })
    );
    innerDisc.rotation.x = -Math.PI / 2;
    scene.add(innerDisc);

    // Car Root Group (supports drag-to-rotate)
    const carGroup = new THREE.Group();
    scene.add(carGroup);

    // Metallic Automotive Paint & Translucent X-Ray Shell
    const bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      metalness: 0.82,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: xrayMode ? 0.38 : 0.92,
    });

    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      metalness: 0.1,
      roughness: 0.1,
      transparent: true,
      opacity: xrayMode ? 0.22 : 0.52,
    });

    const trimMaterial = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.5,
      roughness: 0.5,
    });

    // Body dimensions dynamically adapted to detected car body style
    const isPickup = bodyStyle === "pickup";
    const isSuv = bodyStyle === "suv";
    const isHatch = bodyStyle === "hatchback";
    const isVan = bodyStyle === "van";

    const rideHeight = isPickup || isSuv ? 0.54 : 0.42;
    const totalLength = isPickup ? 4.45 : isVan ? 4.35 : isHatch ? 3.55 : 4.05;
    const bodyWidth = isPickup || isSuv || isVan ? 1.72 : 1.58;
    const lowerHeight = isPickup || isSuv ? 0.54 : 0.44;

    // Lower Chassis Body
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(totalLength, lowerHeight, bodyWidth),
      bodyMaterial
    );
    chassis.position.set(0, rideHeight + lowerHeight / 2, 0);
    carGroup.add(chassis);

    // Front Bumper & Grille Accent
    const grille = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, lowerHeight * 0.62, bodyWidth * 0.72),
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        metalness: 0.85,
        roughness: 0.25,
      })
    );
    grille.position.set(-totalLength / 2 - 0.02, rideHeight + lowerHeight * 0.45, 0);
    carGroup.add(grille);

    // Headlights
    [-bodyWidth * 0.35, bodyWidth * 0.35].forEach((zPos) => {
      const lamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.11, 0.28),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
      );
      lamp.position.set(-totalLength / 2 - 0.01, rideHeight + lowerHeight * 0.68, zPos);
      carGroup.add(lamp);
    });

    // Upper Cabin Geometry (Morphs cleanly between Pickup, SUV, Hatchback, Sedan, Van)
    const cabinLength = isPickup
      ? 1.75
      : isVan
      ? 3.35
      : isSuv
      ? 2.55
      : isHatch
      ? 2.15
      : 1.95;
    const cabinHeight = isVan ? 0.76 : isSuv || isPickup ? 0.62 : 0.52;
    const cabinOffsetX = isPickup
      ? -0.15
      : isVan
      ? 0.25
      : isSuv
      ? 0.42
      : isHatch
      ? 0.38
      : 0.22;

    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(cabinLength, cabinHeight, bodyWidth * 0.86),
      glassMaterial
    );
    cabin.position.set(
      cabinOffsetX,
      rideHeight + lowerHeight + cabinHeight / 2 - 0.02,
      0
    );
    carGroup.add(cabin);

    // Roof Panel
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(cabinLength * 0.92, 0.06, bodyWidth * 0.84),
      bodyMaterial
    );
    roof.position.set(
      cabinOffsetX,
      rideHeight + lowerHeight + cabinHeight,
      0
    );
    carGroup.add(roof);

    // Pickup Roll-Bar & Load Bed Rails
    if (isPickup) {
      const rollBar = new THREE.Mesh(
        new THREE.TorusGeometry(bodyWidth * 0.4, 0.035, 12, 24, Math.PI),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2 })
      );
      rollBar.rotation.y = Math.PI / 2;
      rollBar.position.set(0.78, rideHeight + lowerHeight, 0);
      carGroup.add(rollBar);
    }

    // 4 Wheels + Glowing 3D Brake Rotors & Suspension Struts
    const wheelX = totalLength * 0.32;
    const wheelZ = bodyWidth * 0.5;
    const wheelRadius = isPickup || isSuv ? 0.42 : 0.34;

    const brakesActive = selectedZone === "brakes" || chosenZones.includes("brakes");
    const suspActive =
      selectedZone === "suspension" || chosenZones.includes("suspension");

    const rotorMat = new THREE.MeshStandardMaterial({
      color: brakesActive ? 0xfbbf24 : 0x64748b,
      emissive: brakesActive ? 0xd97706 : 0x000000,
      emissiveIntensity: brakesActive ? 1.2 : 0,
      metalness: 0.9,
      roughness: 0.2,
    });

    const strutMat = new THREE.MeshStandardMaterial({
      color: suspActive ? 0x38bdf8 : 0x475569,
      emissive: suspActive ? 0x0284c7 : 0x000000,
      emissiveIntensity: suspActive ? 1.2 : 0,
      metalness: 0.8,
      roughness: 0.25,
    });

    [
      [-wheelX, wheelZ],
      [-wheelX, -wheelZ],
      [wheelX, wheelZ],
      [wheelX, -wheelZ],
    ].forEach(([wx, wz]) => {
      // Tire
      const tire = new THREE.Mesh(
        new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.26, 28),
        trimMaterial
      );
      tire.rotation.x = Math.PI / 2;
      tire.position.set(wx, wheelRadius, wz);
      carGroup.add(tire);

      // Alloy Rim
      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(wheelRadius * 0.62, wheelRadius * 0.62, 0.27, 20),
        new THREE.MeshStandardMaterial({
          color: 0xe2e8f0,
          metalness: 0.9,
          roughness: 0.18,
        })
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.set(wx, wheelRadius, wz);
      carGroup.add(rim);

      // Highlightable Brake Rotor Inside Wheel
      const rotor = new THREE.Mesh(
        new THREE.CylinderGeometry(wheelRadius * 0.48, wheelRadius * 0.48, 0.29, 20),
        rotorMat
      );
      rotor.rotation.x = Math.PI / 2;
      rotor.position.set(wx, wheelRadius, wz);
      carGroup.add(rotor);

      // Highlightable Suspension Coilover Strut
      const strut = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.48, 12),
        strutMat
      );
      strut.position.set(wx, wheelRadius + 0.26, wz * 0.82);
      carGroup.add(strut);
    });

    // Internal X-Ray Mechanical Subsystems (Highlight dynamically on selection)
    const makeHighlightMat = (zone: CarZoneId, hex: number) => {
      const active = selectedZone === zone || chosenZones.includes(zone);
      return new THREE.MeshStandardMaterial({
        color: active ? hex : 0x475569,
        emissive: active ? hex : 0x000000,
        emissiveIntensity: active ? 0.95 : 0,
        metalness: 0.75,
        roughness: 0.28,
      });
    };

    // Engine Block
    const engineBlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.42, 0.65),
      makeHighlightMat("engine", 0xfbbf24)
    );
    engineBlock.position.set(-totalLength * 0.31, rideHeight + 0.25, 0);
    carGroup.add(engineBlock);

    // Radiator & AC Condenser
    const radiator = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.38, 0.78),
      makeHighlightMat("cooling", 0x38bdf8)
    );
    radiator.position.set(-totalLength * 0.46, rideHeight + 0.24, 0);
    carGroup.add(radiator);

    // 12V Battery & Alternator Unit
    const battery = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.22, 0.24),
      makeHighlightMat("electrical", 0xf59e0b)
    );
    battery.position.set(-totalLength * 0.26, rideHeight + 0.34, bodyWidth * 0.28);
    carGroup.add(battery);

    // Gearbox & Driveshaft
    const gearbox = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.11, 1.45, 16),
      makeHighlightMat("transmission", 0xfbbf24)
    );
    gearbox.rotation.z = Math.PI / 2;
    gearbox.position.set(0.05, rideHeight + 0.08, 0);
    carGroup.add(gearbox);

    // Exhaust System
    const exhaust = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, totalLength * 0.62, 12),
      makeHighlightMat("exhaust", 0xf97316)
    );
    exhaust.rotation.z = Math.PI / 2;
    exhaust.position.set(0.58, rideHeight - 0.02, bodyWidth * 0.22);
    carGroup.add(exhaust);

    // Drag-to-Orbit Interaction
    let isDragging = false;
    let prevX = 0;
    let userYaw = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      userYaw += dx * 0.012;
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 640;
      const nh = container.clientHeight || 360;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", handleResize);

    let frameId = 0;
    const clock = new THREE.Clock();

    function animate() {
      const elapsed = clock.getElapsedTime();
      if (!isDragging) {
        userYaw += 0.0032; // Gentle showroom turntable rotation
      }
      carGroup.rotation.y = userYaw;
      carGroup.position.y = Math.sin(elapsed * 1.4) * 0.012;

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    }
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [bodyStyle, cameraPreset, xrayMode, selectedZone, chosenZones]);

  return (
    <div className="relative mt-4 overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-b from-[#0b1324] via-[#090f1d] to-[#070b14]">
      {/* Top 3D Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-950/70 px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-amber-400/15 px-2 py-0.5 text-[10.5px] font-bold text-amber-300 border border-amber-400/30">
            {bodyLabels[bodyStyle]}
          </span>
          <span className="truncate font-semibold text-slate-200">
            {vehicleTitle}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ["hero", "3D 3/4"],
              ["side", "Side"],
              ["wheel", "Brakes"],
              ["top", "Top"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setCameraPreset(id)}
              className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                cameraPreset === id
                  ? "bg-amber-400 text-slate-950"
                  : "bg-slate-900 text-slate-300 hover:bg-slate-800"
              }`}
            >
              {label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setXrayMode((v) => !v)}
            className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
              xrayMode
                ? "border-sky-400/40 bg-sky-500/15 text-sky-300"
                : "border-slate-700 bg-slate-900 text-slate-400"
            }`}
          >
            {xrayMode ? "X-Ray ON" : "Solid Body"}
          </button>
        </div>
      </div>

      {/* Interactive 3D WebGL Canvas */}
      <div
        ref={mountRef}
        className="h-[310px] w-full cursor-grab active:cursor-grabbing sm:h-[360px]"
        title="Drag left or right to rotate your 3D car 360°"
      />

      {/* Interactive System Selector Pills Along Bottom of 3D Stage */}
      <div className="border-t border-slate-800/80 bg-slate-950/85 px-3 py-3">
        <div className="mb-1.5 flex items-center justify-between px-1 text-[10.5px] text-slate-400">
          <span>Drag 3D model to spin 360° · Tap any system below to highlight in 3D:</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CAR_ZONES.map((zone) => {
            const isSelected = selectedZone === zone.id;
            const hasRepairs = chosenZones.includes(zone.id);
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => onSelectZone(zone.id)}
                className={`cursor-pointer flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                  isSelected
                    ? "bg-amber-400 text-slate-950 shadow-md ring-2 ring-amber-400/40"
                    : hasRepairs
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    : "border border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400/60 hover:text-amber-300"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isSelected ? "bg-slate-950" : hasRepairs ? "bg-emerald-400" : "bg-amber-400"
                  }`}
                />
                <span>{zone.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
