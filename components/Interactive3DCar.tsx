"use client";

import { useState, useEffect } from "react";
import { CAR_ZONES, type CarZoneId } from "@/lib/garage-data";

export type VehicleBodyStyle = "pickup" | "suv" | "hatchback" | "sedan" | "van";

export function detectBodyStyle(make: string, model: string): VehicleBodyStyle {
  const text = `${make} ${model}`.toLowerCase();
  if (/hilux|ranger|amarok|d-max|kb|np200|np300|hardbody|navara|triton|bt-50|pickup|bakkie/.test(text)) return "pickup";
  if (/fortuner|prado|land cruiser|rav4|everest|tiguan|t-cross|cr-v|hr-v|cx-5|cx-3|x-trail|qashqai|glc|gle|x3|x5|mu-x|tucson|creta|sportage|seltos|pajero|outlander|forester|xv|outback|jimny|vitara|fronx|suv/.test(text)) return "suv";
  if (/quantum|hiace|sprinter|vito|caddy|transporter|ertiga|avanza|rumion|van|bus/.test(text)) return "van";
  if (/polo|golf|vitz|yaris|runx|allex|fit|jazz|demio|mazda2|axela|fiesta|figo|a-class|1 series|i10|i20|picanto|rio|swift|hatch/.test(text)) return "hatchback";
  return "sedan";
}

const BODY_PATHS: Record<VehicleBodyStyle, { outer: string; glass: string; label: string }> = {
  pickup: {
    label: "Double-Cab Bakkie · 3D Studio Cutaway",
    outer: "M68 268C68 232 90 206 138 196L236 176L324 114C352 96 386 92 436 92H496V184H734C746 196 752 218 752 268V292C752 304 742 312 728 312H676C676 266 640 232 596 232C552 232 516 266 516 312H284C284 266 248 232 204 232C160 232 124 266 124 312H84C74 312 68 304 68 292V268Z",
    glass: "M258 178L334 122C356 110 386 108 428 108H480V178H258Z",
  },
  suv: {
    label: "Full-Size SUV · 3D Studio Cutaway",
    outer: "M72 268C72 232 94 206 142 196L238 176L334 114C364 96 404 92 456 92H618C662 92 694 114 716 168L736 206C748 220 752 240 752 268V292C752 304 742 312 728 312H676C676 266 640 232 596 232C552 232 516 266 516 312H284C284 266 248 232 204 232C160 232 124 266 124 312H88C78 312 72 304 72 292V268Z",
    glass: "M262 178L344 124C368 110 402 108 448 108H604C642 108 668 126 688 178H262Z",
  },
  hatchback: {
    label: "Compact Hatchback · 3D Studio Cutaway",
    outer: "M84 272C84 236 106 210 152 200L244 180L334 122C362 106 398 102 448 102H568C612 102 648 124 676 178L702 214C716 226 722 244 722 272V294C722 305 712 312 698 312H664C664 268 630 234 588 234C546 234 512 268 512 312H288C288 268 254 234 212 234C170 234 136 268 136 312H100C90 312 84 305 84 294V272Z",
    glass: "M266 182L344 130C368 118 398 116 442 116H556C592 116 622 134 644 182H266Z",
  },
  sedan: {
    label: "Executive Sedan · 3D Studio Cutaway",
    outer: "M72 272C72 238 94 212 142 202L244 182L342 122C372 106 408 102 458 102H542C584 102 616 122 648 178L724 196C744 206 752 228 752 268V292C752 304 742 312 728 312H676C676 266 640 232 596 232C552 232 516 266 516 312H284C284 266 248 232 204 232C160 232 124 266 124 312H88C78 312 72 304 72 292V272Z",
    glass: "M268 184L352 130C376 118 408 116 452 116H532C568 116 596 134 622 184H268Z",
  },
  van: {
    label: "Commercial Minibus · 3D Studio Cutaway",
    outer: "M76 268C76 226 94 188 136 168L204 108C228 92 258 88 298 88H676C716 88 742 112 746 156L750 268V292C750 304 740 312 726 312H676C676 266 640 232 596 232C552 232 516 266 516 312H284C284 266 248 232 204 232C160 232 124 266 124 312H92C82 312 76 304 76 292V268Z",
    glass: "M164 172L218 118C238 106 264 104 298 104H672C702 104 720 120 724 172H164Z",
  },
};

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
  const bodyStyle = detectBodyStyle(carMake, carModel);
  const shape = BODY_PATHS[bodyStyle];

  const [yaw, setYaw] = useState(-14);
  const [pitch, setPitch] = useState(4);
  const [autoSpin, setAutoSpin] = useState(true);
  const [wheelAngle, setWheelAngle] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [lastX, setLastX] = useState(0);

  useEffect(() => {
    if (!autoSpin || dragging) return;
    let raf = 0;
    let start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      setYaw(Math.sin(t * 0.65) * 24);
      setPitch(4 + Math.cos(t * 0.5) * 2.5);
      setWheelAngle((prev) => (prev + 1.4) % 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoSpin, dragging]);

  return (
    <div className="relative mt-5 overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-b from-[#0b1220] to-[#080c15] p-4">
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, #1e293b 1px, transparent 1px), linear-gradient(to bottom, #1e293b 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Top Vehicle Badge + Rotation View Controls */}
      <div className="relative z-10 mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span className="rounded-md border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-300">
            {shape.label}
          </span>
          <span className="hidden text-xs font-semibold text-slate-300 sm:inline">
            {vehicleTitle}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { label: "Front 3/4", y: -22, p: 5 },
            { label: "Side", y: 0, p: 0 },
            { label: "Rear 3/4", y: 22, p: 5 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setAutoSpin(false);
                setYaw(preset.y);
                setPitch(preset.p);
              }}
              className="cursor-pointer rounded-lg border border-slate-700 bg-slate-900/90 px-2.5 py-1 text-[10.5px] font-semibold text-slate-200 hover:border-amber-400 hover:text-amber-300"
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAutoSpin((v) => !v)}
            className={`cursor-pointer rounded-lg px-2.5 py-1 text-[10.5px] font-bold transition ${
              autoSpin
                ? "bg-amber-400 text-slate-950"
                : "border border-slate-700 bg-slate-900 text-slate-300"
            }`}
          >
            {autoSpin ? "⟳ Rotating" : "⟳ Auto-Rotate"}
          </button>
        </div>
      </div>

      {/* Interactive 3D Perspective Stage (Drag Left/Right to Rotate) */}
      <div
        onPointerDown={(e) => {
          setDragging(true);
          setAutoSpin(false);
          setLastX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!dragging) return;
          const dx = e.clientX - lastX;
          setLastX(e.clientX);
          setYaw((prev) => Math.max(-36, Math.min(36, prev + dx * 0.35)));
          setWheelAngle((prev) => (prev + dx * 1.6) % 360);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerLeave={() => setDragging(false)}
        style={{ perspective: "1100px" }}
        className="relative mx-auto aspect-[16/9] w-full max-w-2xl cursor-grab select-none active:cursor-grabbing"
        title="Drag left or right to rotate vehicle"
      >
        <div
          style={{
            transform: `rotateX(${pitch}deg) rotateY(${yaw}deg)`,
            transformStyle: "preserve-3d",
            transition: dragging ? "none" : "transform 120ms ease-out",
          }}
          className="relative h-full w-full"
        >
          <svg viewBox="0 0 800 420" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id="vgBodyGrad" x1="100" y1="90" x2="700" y2="320" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#334155" stopOpacity="0.9" />
                <stop offset="50%" stopColor="#0f172a" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#334155" stopOpacity="0.9" />
              </linearGradient>
            </defs>

            {/* Showroom Turntable Ring & Ground Shadow */}
            <ellipse cx="400" cy="348" rx="355" ry="22" fill="rgba(2, 6, 23, 0.92)" stroke="rgba(251, 191, 36, 0.25)" strokeWidth="1.5" />

            {/* Outer Vehicle Silhouette */}
            <path
              d={shape.outer}
              fill="url(#vgBodyGrad)"
              stroke="#94a3b8"
              strokeWidth="2.6"
              strokeLinejoin="round"
              filter="drop-shadow(0px 10px 18px rgba(0,0,0,0.75))"
            />

            {/* Cabin Glass & Pillar */}
            <path
              d={shape.glass}
              fill="rgba(56, 189, 248, 0.14)"
              stroke="#7dd3fc"
              strokeOpacity="0.45"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <line x1="432" y1="106" x2="432" y2="178" stroke="#475569" strokeWidth="2.5" />

            {/* Engine Block */}
            <rect
              x="130"
              y="196"
              width="102"
              height="62"
              rx="10"
              fill={selectedZone === "engine" ? "rgba(251, 191, 36, 0.3)" : "rgba(51, 65, 85, 0.38)"}
              stroke={selectedZone === "engine" ? "#fbbf24" : "#475569"}
              strokeWidth="2.2"
            />
            {/* Cooling & Radiator */}
            <rect
              x="92"
              y="206"
              width="26"
              height="56"
              rx="5"
              fill={selectedZone === "cooling" ? "rgba(56, 189, 248, 0.32)" : "rgba(51, 65, 85, 0.38)"}
              stroke={selectedZone === "cooling" ? "#38bdf8" : "#475569"}
              strokeWidth="2.2"
            />
            {/* Electrical & Battery */}
            <rect
              x="212"
              y="182"
              width="36"
              height="24"
              rx="4"
              fill={selectedZone === "electrical" ? "rgba(251, 191, 36, 0.34)" : "rgba(51, 65, 85, 0.38)"}
              stroke={selectedZone === "electrical" ? "#fbbf24" : "#475569"}
              strokeWidth="2"
            />
            {/* Gearbox & Drivetrain */}
            <rect
              x="252"
              y="252"
              width="245"
              height="24"
              rx="8"
              fill={selectedZone === "transmission" ? "rgba(251, 191, 36, 0.3)" : "rgba(51, 65, 85, 0.32)"}
              stroke={selectedZone === "transmission" ? "#fbbf24" : "#475569"}
              strokeWidth="2"
            />
            {/* Exhaust Pipe */}
            <path
              d="M498 268H698L724 282"
              stroke={selectedZone === "exhaust" ? "#f97316" : "#475569"}
              strokeWidth="5"
              strokeLinecap="round"
            />

            {/* Front Alloy Wheel + Spinning Spokes + Brake Rotor & Caliper */}
            <g>
              <circle cx="204" cy="312" r="56" fill="#090d16" stroke="#cbd5e1" strokeWidth="3.5" />
              <circle cx="204" cy="312" r="44" fill="none" stroke="#334155" strokeWidth="2" />
              <circle
                cx="204"
                cy="312"
                r="32"
                fill={selectedZone === "brakes" ? "rgba(251, 191, 36, 0.34)" : "rgba(30, 41, 59, 0.85)"}
                stroke={selectedZone === "brakes" ? "#fbbf24" : "#64748b"}
                strokeWidth="2.5"
              />
              <path d="M222 288A30 30 0 0 1 232 308" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
              <g style={{ transform: `rotate(${wheelAngle}deg)`, transformOrigin: "204px 312px" }}>
                <line x1="204" y1="274" x2="204" y2="350" stroke="#cbd5e1" strokeWidth="3" />
                <line x1="166" y1="312" x2="242" y2="312" stroke="#cbd5e1" strokeWidth="3" />
                <line x1="177" y1="285" x2="231" y2="339" stroke="#94a3b8" strokeWidth="2.5" />
                <line x1="231" y1="285" x2="177" y2="339" stroke="#94a3b8" strokeWidth="2.5" />
              </g>
            </g>

            {/* Rear Alloy Wheel + Spinning Spokes + Suspension Highlight */}
            <g>
              <circle cx="596" cy="312" r="56" fill="#090d16" stroke="#cbd5e1" strokeWidth="3.5" />
              <circle cx="596" cy="312" r="44" fill="none" stroke="#334155" strokeWidth="2" />
              <circle
                cx="596"
                cy="312"
                r="32"
                fill={selectedZone === "suspension" ? "rgba(56, 189, 248, 0.34)" : "rgba(30, 41, 59, 0.85)"}
                stroke={selectedZone === "suspension" ? "#38bdf8" : "#64748b"}
                strokeWidth="2.5"
              />
              <path d="M614 288A30 30 0 0 1 624 308" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
              <g style={{ transform: `rotate(${wheelAngle}deg)`, transformOrigin: "596px 312px" }}>
                <line x1="596" y1="274" x2="596" y2="350" stroke="#cbd5e1" strokeWidth="3" />
                <line x1="558" y1="312" x2="634" y2="312" stroke="#cbd5e1" strokeWidth="3" />
                <line x1="569" y1="285" x2="623" y2="339" stroke="#94a3b8" strokeWidth="2.5" />
                <line x1="623" y1="285" x2="569" y2="339" stroke="#94a3b8" strokeWidth="2.5" />
              </g>
            </g>
          </svg>

          {/* Interactive Clickable Hotspots Moving With the 3D Stage */}
          {CAR_ZONES.map((zone) => {
            const isSelected = selectedZone === zone.id;
            const hasChosenRepairs = chosenZones.includes(zone.id);

            return (
              <button
                key={zone.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectZone(zone.id);
                }}
                style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
                className={`-translate-x-1/2 -translate-y-1/2 absolute flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-lg transition-all ${
                  isSelected
                    ? "z-20 scale-110 bg-amber-400 text-slate-950 ring-4 ring-amber-400/35"
                    : hasChosenRepairs
                    ? "z-10 bg-emerald-500 text-slate-950"
                    : "z-10 border border-slate-600 bg-slate-900/90 text-slate-100 hover:border-amber-400 hover:text-amber-300"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isSelected ? "animate-ping bg-slate-950" : "bg-amber-400"
                  }`}
                />
                <span>{zone.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-1 text-center text-[10.5px] text-slate-400">
        Drag vehicle left or right to rotate angle · Tap any glowing system hotspot to inspect parts
      </p>
    </div>
  );
}
