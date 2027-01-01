"use client";

import { useState, useEffect } from "react";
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

const BODY_PATHS: Record<VehicleBodyStyle, { outer: string; glass: string; label: string }> = {
  pickup: {
    label: "Double-Cab Bakkie · 3D Studio Cutaway",
    outer:
      "M68 268C68 232 90 206 138 196L236 176L324 114C352 96 386 92 436 92H496V184H734C746 196 752 218 752 268V292C752 304 742 312 728 312H676C676 266 640 232 596 232C552 232 516 266 516 312H284C284 266 248 232 204 232C160 232 124 266 124 312H84C74 312 68 304 68 292V268Z",
    glass: "M258 178L334 122C356 110 386 108 428 108H480V178H258Z",
  },
  suv: {
    label: "Full-Size SUV · 3D Studio Cutaway",
    outer:
      "M72 268C72 232 94 206 142 196L238 176L334 114C364 96 404 92 456 92H618C662 92 694 114 716 168L736 206C748 220 752 240 752 268V292C752 304 742 312 728 312H676C676 266 640 232 596 232C552 232 516 266 516 312H284C284 266 248 232 204 232C160 232 124 266 124 312H88C78 312 72 304 72 292V268Z",
    glass: "M262 178L344 124C368 110 402 108 448 108H604C642 108 668 126 688 178H262Z",
  },
  hatchback: {
    label: "Compact Hatchback · 3D Studio Cutaway",
    outer:
      "M84 272C84 236 106 210 152 200L244 180L334 122C362 106 398 102 448 102H568C612 102 648 124 676 178L702 214C716 226 722 244 722 272V294C722 305 712 312 698 312H664C664 268 630 234 588 234C546 234 512 268 512 312H288C288 268 254 234 212 234C170 234 136 268 136 312H100C90 312 84 305 84 294V272Z",
    glass: "M266 182L344 130C368 118 398 116 442 116H556C592 116 622 134 644 182H266Z",
  },
  sedan: {
    label: "Executive Sedan · 3D Studio Cutaway",
    outer:
      "M72 272C72 238 94 212 142 202L244 182L342 122C372 106 408 102 458 102H542C584 102 616 122 648 178L724 196C744 206 752 228 752 268V292C752 304 742 312 728 312H676C676 266 640 232 596 232C552 232 516 266 516 312H284C284 266 248 232 204 232C160 232 124 266 124 312H88C78 312 72 304 72 292V272Z",
    glass: "M268 184L352 130C376 118 408 116 452 116H532C568 116 596 134 622 184H268Z",
  },
  van: {
    label: "Commercial Minibus · 3D Studio Cutaway",
    outer:
      "M76 268C76 226 94 188 136 168L204 108C228 92 258 88 298 88H676C716 88 742 112 746 156L750 268V292C750 304 740 312 726 312H676C676 266 640 232 596 232C552 232 516 266 516 312H284C284 266 248 232 204 232C160 232 124 266 124 312H92C82 312 76 304 76 292V268Z",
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
  const [hasPhoto, setHasPhoto] = useState(true);

  useEffect(() => {
    setHasPhoto(true);
  }, [bodyStyle]);

  return (
    <div className="relative mt-5 overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-b from-[#0b1220] to-[#080c15] p-4">
      {/* Subtle Engineering Grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, #1e293b 1px, transparent 1px), linear-gradient(to bottom, #1e293b 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Top Vehicle Badge */}
      <div className="relative z-10 mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="rounded-md border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-300">
          {shape.label}
        </span>
        <span className="text-xs font-semibold text-slate-300">
          {vehicleTitle}
        </span>
      </div>

      <div className="relative mx-auto aspect-[16/9] w-full max-w-2xl">
        {hasPhoto ? (
          <img
            src={`/vehicles/${bodyStyle}.png`}
            alt={vehicleTitle}
            onError={() => setHasPhoto(false)}
            className="h-full w-full rounded-xl object-contain"
          />
        ) : (
          <svg viewBox="0 0 800 420" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id="vgBodyGrad" x1="100" y1="90" x2="700" y2="320" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#1e293b" stopOpacity="0.82" />
                <stop offset="50%" stopColor="#0f172a" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#1e293b" stopOpacity="0.82" />
              </linearGradient>
            </defs>

            <ellipse cx="400" cy="342" rx="340" ry="18" fill="rgba(2, 6, 23, 0.92)" />
            <path
              d={shape.outer}
              fill="url(#vgBodyGrad)"
              stroke="#94a3b8"
              strokeWidth="2.6" filter="drop-shadow(0px 10px 18px rgba(0,0,0,0.75))"
              strokeLinejoin="round"
            />
            <path
              d={shape.glass}
              fill="rgba(56, 189, 248, 0.1)"
              stroke="#64748b"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <line x1="432" y1="106" x2="432" y2="178" stroke="#475569" strokeWidth="2" />

            <rect
              x="130"
              y="196"
              width="102"
              height="62"
              rx="10"
              fill={selectedZone === "engine" ? "rgba(251, 191, 36, 0.28)" : "rgba(51, 65, 85, 0.35)"}
              stroke={selectedZone === "engine" ? "#fbbf24" : "#475569"}
              strokeWidth="2"
            />
            <rect
              x="92"
              y="206"
              width="26"
              height="56"
              rx="5"
              fill={selectedZone === "cooling" ? "rgba(56, 189, 248, 0.3)" : "rgba(51, 65, 85, 0.35)"}
              stroke={selectedZone === "cooling" ? "#38bdf8" : "#475569"}
              strokeWidth="2"
            />
            <rect
              x="212"
              y="182"
              width="36"
              height="24"
              rx="4"
              fill={selectedZone === "electrical" ? "rgba(251, 191, 36, 0.32)" : "rgba(51, 65, 85, 0.35)"}
              stroke={selectedZone === "electrical" ? "#fbbf24" : "#475569"}
              strokeWidth="1.8"
            />
            <rect
              x="252"
              y="252"
              width="245"
              height="24"
              rx="8"
              fill={selectedZone === "transmission" ? "rgba(251, 191, 36, 0.28)" : "rgba(51, 65, 85, 0.3)"}
              stroke={selectedZone === "transmission" ? "#fbbf24" : "#475569"}
              strokeWidth="1.8"
            />
            <path
              d="M498 268H698L724 282"
              stroke={selectedZone === "exhaust" ? "#fbbf24" : "#475569"}
              strokeWidth="5"
              strokeLinecap="round"
            />

            <circle cx="204" cy="312" r="56" fill="#090d16" stroke="#cbd5e1" strokeWidth="3.5" /><circle cx="204" cy="312" r="44" fill="none" stroke="#334155" strokeWidth="2" /><line x1="204" y1="276" x2="204" y2="348" stroke="#94a3b8" strokeWidth="3" /><line x1="168" y1="312" x2="240" y2="312" stroke="#94a3b8" strokeWidth="3" /><path d="M222 288A30 30 0 0 1 232 308" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
            <circle
              cx="204"
              cy="312"
              r="32"
              fill={selectedZone === "brakes" ? "rgba(251, 191, 36, 0.34)" : "rgba(30, 41, 59, 0.85)"}
              stroke={selectedZone === "brakes" ? "#fbbf24" : "#64748b"}
              strokeWidth="2.5"
            />

            <circle cx="596" cy="312" r="56" fill="#090d16" stroke="#cbd5e1" strokeWidth="3.5" /><circle cx="596" cy="312" r="44" fill="none" stroke="#334155" strokeWidth="2" /><line x1="596" y1="276" x2="596" y2="348" stroke="#94a3b8" strokeWidth="3" /><line x1="560" y1="312" x2="632" y2="312" stroke="#94a3b8" strokeWidth="3" /><path d="M614 288A30 30 0 0 1 624 308" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" />
            <circle
              cx="596"
              cy="312"
              r="32"
              fill={selectedZone === "suspension" ? "rgba(56, 189, 248, 0.34)" : "rgba(30, 41, 59, 0.85)"}
              stroke={selectedZone === "suspension" ? "#38bdf8" : "#64748b"}
              strokeWidth="2.5"
            />
          </svg>
        )}

        {/* Interactive Clickable Hotspots Over Vehicle */}
        {CAR_ZONES.map((zone) => {
          const isSelected = selectedZone === zone.id;
          const hasChosenRepairs = chosenZones.includes(zone.id);

          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => onSelectZone(zone.id)}
              style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
              className={`-translate-x-1/2 -translate-y-1/2 absolute flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-lg transition-all ${
                isSelected
                  ? "z-20 scale-110 bg-amber-400 text-slate-950 ring-4 ring-amber-400/30"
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
  );
}
