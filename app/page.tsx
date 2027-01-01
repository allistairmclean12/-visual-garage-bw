"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  CAR_ZONES,
  REPAIR_CATALOG,
  SYMPTOM_PRESETS,
  JOBS_STORAGE_KEY,
  PROFILE_STORAGE_KEY,
  type CarZoneId,
  type GarageJobCard,
} from "@/lib/garage-data";

export default function VisualGarageCustomerApp() {
  const [driverName, setDriverName] = useState("");
  const [phone, setPhone] = useState("");
  const [vehicleTitle, setVehicleTitle] = useState("Toyota Hilux 2.8 GD-6 (2020)");
  const [plateNumber, setPlateNumber] = useState("B 482 BWM");
  const [mileageKm, setMileageKm] = useState("84,500");
  const [driverSignedIn, setDriverSignedIn] = useState(false);

  const [mode, setMode] = useState<"parts" | "symptoms">("parts");
  const [selectedZone, setSelectedZone] = useState<CarZoneId>("brakes");
  const [selectedRepairIds, setSelectedRepairIds] = useState<string[]>(["front-pads"]);
  const [notes, setNotes] = useState("");
  const [submittedJob, setSubmittedJob] = useState<GarageJobCard | null>(null);
  const [myJobs, setMyJobs] = useState<GarageJobCard[]>([]);

  useEffect(() => {
    try {
      const savedProfile = window.localStorage.getItem(PROFILE_STORAGE_KEY);
      if (savedProfile) {
        const p = JSON.parse(savedProfile);
        if (p.driverName) {
          setDriverName(p.driverName);
          setDriverSignedIn(true);
        }
        if (p.phone) setPhone(p.phone);
        if (p.vehicleTitle) setVehicleTitle(p.vehicleTitle);
        if (p.plateNumber) setPlateNumber(p.plateNumber);
        if (p.mileageKm) setMileageKm(p.mileageKm);
      }

      const rawJobs = window.localStorage.getItem(JOBS_STORAGE_KEY);
      if (rawJobs) {
        setMyJobs(JSON.parse(rawJobs));
      }
    } catch {}
  }, []);

  function saveDriverProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!driverName.trim() || !phone.trim()) return;
    setDriverSignedIn(true);
    try {
      window.localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify({ driverName, phone, vehicleTitle, plateNumber, mileageKm })
      );
    } catch {}
  }

  function toggleRepair(id: string) {
    setSelectedRepairIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function applySymptom(symptomId: string) {
    const found = SYMPTOM_PRESETS.find((s) => s.id === symptomId);
    if (!found) return;
    setSelectedZone(found.zone);
    setSelectedRepairIds((prev) =>
      Array.from(new Set([...prev, ...found.recommendedRepairIds]))
    );
  }

  const activeZoneObj =
    CAR_ZONES.find((z) => z.id === selectedZone) || CAR_ZONES[0];
  const zoneRepairs = REPAIR_CATALOG.filter((r) => r.zone === selectedZone);
  const chosenRepairs = REPAIR_CATALOG.filter((r) =>
    selectedRepairIds.includes(r.id)
  );
  const totalBwp = chosenRepairs.reduce((sum, item) => sum + item.priceBwp, 0);
  const totalMinutes = chosenRepairs.reduce(
    (sum, item) => sum + item.estMinutes,
    0
  );

  function submitVisualQuote() {
    if (chosenRepairs.length === 0) return;

    const newJob: GarageJobCard = {
      id: `VG-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      customerName: driverName.trim() || "Walk-In Driver",
      phone: phone.trim() || "+267 71 000 000",
      vehicleTitle: vehicleTitle.trim() || "Customer Vehicle",
      plateNumber: plateNumber.trim().toUpperCase() || "B 000 AAA",
      mileageKm: mileageKm.trim() || "—",
      mode: mode === "parts" ? "Visual Part Picker" : "Symptom Diagnostic",
      zones: Array.from(new Set(chosenRepairs.map((r) => r.zone))),
      repairs: chosenRepairs,
      notes: notes.trim(),
      totalBwp,
      stage: "Quote Requested",
    };

    const updated = [newJob, ...myJobs];
    setMyJobs(updated);
    setSubmittedJob(newJob);
    try {
      window.localStorage.setItem(JOBS_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  }

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0b101d]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300 border border-amber-400/30 font-extrabold text-sm">
              VG
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-white">
                  VisualGarage<span className="text-amber-400">BW</span>
                </span>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 border border-emerald-500/30">
                  Gaborone · Live Interactive Bay
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Tap any car system to inspect parts, diagnose symptoms &amp; get an instant BWP quote
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/workshop"
              className="rounded-xl border border-amber-400/35 bg-amber-400/10 px-3.5 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/20"
            >
              Workshop Owner Board ({myJobs.length}) →
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
        <section className="rounded-2xl border border-slate-800 bg-[#101726] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                Step 1 · Your Digital Glovebox
              </span>
              <h1 className="text-lg font-bold text-white">
                {driverSignedIn
                  ? `Welcome back, ${driverName} · ${vehicleTitle} (${plateNumber})`
                  : "Sign in with your vehicle details for instant BWP quotes"}
              </h1>
            </div>
            {driverSignedIn && (
              <button
                type="button"
                onClick={() => setDriverSignedIn(false)}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Edit Vehicle / Driver
              </button>
            )}
          </div>

          {!driverSignedIn && (
            <form
              onSubmit={saveDriverProfile}
              className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
            >
              <input
                type="text"
                required
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                placeholder="Your Full Name (e.g. Kabelo M.)"
                className="rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-xs text-white placeholder-slate-400 focus:border-amber-400 focus:outline-none"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="WhatsApp / Mobile (+267 7...)"
                className="rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-xs text-white placeholder-slate-400 focus:border-amber-400 focus:outline-none"
              />
              <input
                type="text"
                value={vehicleTitle}
                onChange={(e) => setVehicleTitle(e.target.value)}
                placeholder="Make, Model & Year"
                className="rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-xs text-white placeholder-slate-400 focus:border-amber-400 focus:outline-none"
              />
              <input
                type="text"
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value)}
                placeholder="Plate (e.g. B 482 BWM)"
                className="rounded-xl border border-slate-700 bg-slate-900/90 px-3.5 py-2.5 text-xs uppercase text-white placeholder-slate-400 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
              >
                Save Vehicle &amp; Start
              </button>
            </form>
          )}
        </section>

        <div className="grid gap-6 lg:grid-cols-12">
          <section className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-[#101726] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
                    Step 2 · Interactive Visual Vehicle Explorer
                  </span>
                  <h2 className="text-base font-bold text-white">
                    Tap a glowing zone on the car or choose a symptom
                  </h2>
                </div>

                <div className="inline-flex rounded-xl border border-slate-700 bg-slate-900 p-1">
                  <button
                    type="button"
                    onClick={() => setMode("parts")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      mode === "parts"
                        ? "bg-amber-400 text-slate-950"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    I Know the Part / System
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("symptoms")}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      mode === "symptoms"
                        ? "bg-sky-400 text-slate-950"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Diagnose by Symptom
                  </button>
                </div>
              </div>

              <div className="relative mt-5 overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-b from-[#0b1220] to-[#080c15] p-4">
                <div
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, #1e293b 1px, transparent 1px), linear-gradient(to bottom, #1e293b 1px, transparent 1px)",
                    backgroundSize: "28px 28px",
                  }}
                />

                <div className="relative mx-auto aspect-[16/9] w-full max-w-2xl">
                  <svg
                    viewBox="0 0 800 420"
                    className="h-full w-full"
                    fill="none"
                  >
                    <ellipse cx="400" cy="342" rx="340" ry="18" fill="rgba(15, 23, 42, 0.9)" />
                    <path
                      d="M72 268C72 232 94 206 142 196L238 176L334 114C364 96 404 92 456 92H576C626 92 664 114 694 166L726 206C744 218 752 238 752 268V292C752 304 742 312 728 312H676C676 266 640 232 596 232C552 232 516 266 516 312H284C284 266 248 232 204 232C160 232 124 266 124 312H88C78 312 72 304 72 292V268Z"
                      fill="rgba(30, 41, 59, 0.55)"
                      stroke="#64748b"
                      strokeWidth="2.5"
                    />
                    <path
                      d="M262 178L344 124C368 110 402 108 448 108H564C604 108 634 126 658 178H262Z"
                      fill="rgba(56, 189, 248, 0.08)"
                      stroke="#475569"
                      strokeWidth="1.8"
                    />
                    <line x1="448" y1="108" x2="448" y2="178" stroke="#475569" strokeWidth="2" />

                    <rect
                      x="130"
                      y="196"
                      width="102"
                      height="62"
                      rx="10"
                      fill={selectedZone === "engine" ? "rgba(251, 191, 36, 0.25)" : "rgba(51, 65, 85, 0.35)"}
                      stroke={selectedZone === "engine" ? "#fbbf24" : "#475569"}
                      strokeWidth="2"
                    />
                    <rect
                      x="92"
                      y="206"
                      width="26"
                      height="56"
                      rx="5"
                      fill={selectedZone === "cooling" ? "rgba(56, 189, 248, 0.28)" : "rgba(51, 65, 85, 0.35)"}
                      stroke={selectedZone === "cooling" ? "#38bdf8" : "#475569"}
                      strokeWidth="2"
                    />
                    <rect
                      x="252"
                      y="252"
                      width="245"
                      height="24"
                      rx="8"
                      fill={selectedZone === "transmission" ? "rgba(251, 191, 36, 0.25)" : "rgba(51, 65, 85, 0.3)"}
                      stroke={selectedZone === "transmission" ? "#fbbf24" : "#475569"}
                      strokeWidth="1.8"
                    />
                    <path
                      d="M498 268H698L724 282"
                      stroke={selectedZone === "exhaust" ? "#fbbf24" : "#475569"}
                      strokeWidth="5"
                      strokeLinecap="round"
                    />

                    <circle cx="204" cy="312" r="56" fill="#090d16" stroke="#94a3b8" strokeWidth="3" />
                    <circle
                      cx="204"
                      cy="312"
                      r="32"
                      fill={selectedZone === "brakes" ? "rgba(251, 191, 36, 0.3)" : "rgba(30, 41, 59, 0.8)"}
                      stroke={selectedZone === "brakes" ? "#fbbf24" : "#64748b"}
                      strokeWidth="2.5"
                    />

                    <circle cx="596" cy="312" r="56" fill="#090d16" stroke="#94a3b8" strokeWidth="3" />
                    <circle
                      cx="596"
                      cy="312"
                      r="32"
                      fill={selectedZone === "suspension" ? "rgba(56, 189, 248, 0.3)" : "rgba(30, 41, 59, 0.8)"}
                      stroke={selectedZone === "suspension" ? "#38bdf8" : "#64748b"}
                      strokeWidth="2.5"
                    />
                  </svg>

                  {CAR_ZONES.map((zone) => {
                    const isSelected = selectedZone === zone.id;
                    const hasChosenRepairs = chosenRepairs.some(
                      (r) => r.zone === zone.id
                    );

                    return (
                      <button
                        key={zone.id}
                        type="button"
                        onClick={() => setSelectedZone(zone.id)}
                        style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
                        className={`-translate-x-1/2 -translate-y-1/2 absolute flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-lg transition-all cursor-pointer ${
                          isSelected
                            ? "scale-110 bg-amber-400 text-slate-950 ring-4 ring-amber-400/30 z-20"
                            : hasChosenRepairs
                            ? "bg-emerald-500 text-slate-950 z-10"
                            : "border border-slate-600 bg-slate-900/90 text-slate-100 hover:border-amber-400 hover:text-amber-300 z-10"
                        }`}
                      >
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isSelected ? "bg-slate-950 animate-ping" : "bg-amber-400"
                          }`}
                        />
                        <span>{zone.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/90 px-4 py-2.5">
                  <div>
                    <span className="text-xs font-bold text-amber-300">
                      Selected System: {activeZoneObj.name}
                    </span>
                    <p className="text-[11.5px] text-slate-400">
                      {activeZoneObj.summary}
                    </p>
                  </div>
                  <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-300">
                    {zoneRepairs.length} services available
                  </span>
                </div>
              </div>

              {mode === "symptoms" && (
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {SYMPTOM_PRESETS.map((sym) => (
                    <button
                      key={sym.id}
                      type="button"
                      onClick={() => applySymptom(sym.id)}
                      className="cursor-pointer rounded-xl border border-slate-800 bg-slate-900/80 p-3 text-left transition hover:border-sky-400/60 hover:bg-slate-900"
                    >
                      <div className="text-xs font-bold text-sky-300">
                        {sym.label}
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {sym.description}
                      </p>
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-4 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Available Parts &amp; Repairs · {activeZoneObj.name}
                </h3>
                {zoneRepairs.map((item) => {
                  const checked = selectedRepairIds.includes(item.id);
                  return (
                    <label
                      key={item.id}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 transition ${
                        checked
                          ? "border-amber-400/70 bg-amber-400/10"
                          : "border-slate-800 bg-slate-900/70 hover:border-slate-700"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleRepair(item.id)}
                          className="mt-1 h-4 w-4 rounded border-slate-600 text-amber-400 focus:ring-amber-400"
                        />
                        <div>
                          <div className="text-xs font-bold text-white">
                            {item.title}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {item.partSpec} · Est. {item.estMinutes} mins
                          </div>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="text-sm font-extrabold text-amber-300">
                          P {item.priceBwp.toLocaleString()}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          </section>

          <aside className="lg:col-span-5 space-y-4">
            <div className="sticky top-20 rounded-2xl border border-slate-800 bg-[#101726] p-5 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    Step 3 · Instant BWP Estimate
                  </span>
                  <h2 className="text-base font-bold text-white">
                    {vehicleTitle} ({plateNumber})
                  </h2>
                </div>
                <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-200">
                  {chosenRepairs.length} selected
                </span>
              </div>

              {chosenRepairs.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">
                  Tap any car zone on the left and check one or more parts/repairs to build your instant quote.
                </p>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {chosenRepairs.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-800/90 bg-slate-900/80 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-100">
                          {r.title}
                        </div>
                        <div className="text-[10.5px] text-slate-400">
                          {r.partSpec}
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-amber-300">
                          P {r.priceBwp.toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleRepair(r.id)}
                          className="text-slate-500 hover:text-rose-400"
                          title="Remove item"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Extra Notes / Sounds / Preferred Drop-Off Time
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Noise happens mostly in the morning; dropping off at 08:30 AM..."
                  className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="mt-4 rounded-xl border border-amber-400/25 bg-amber-400/10 p-4">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>Estimated Workshop Bay Time</span>
                  <span className="font-semibold text-white">
                    ~{Math.max(30, totalMinutes)} mins
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-200">
                    Estimated Total (Parts + Labour)
                  </span>
                  <span className="text-2xl font-extrabold text-amber-300">
                    P {totalBwp.toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={chosenRepairs.length === 0}
                onClick={submitVisualQuote}
                className="mt-4 w-full cursor-pointer rounded-xl bg-amber-400 px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-slate-950 shadow-lg transition hover:bg-amber-300 disabled:opacity-40"
              >
                Send Visual Quote to Workshop Bay →
              </button>

              {submittedJob && (
                <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
                  <div className="font-bold text-emerald-300">
                    ✓ Quote #{submittedJob.id} Sent to Workshop!
                  </div>
                  <p className="mt-1 text-[11px]">
                    Open the{" "}
                    <Link href="/workshop" className="underline font-bold">
                      Workshop Owner Board
                    </Link>{" "}
                    to manage this bay card and send a WhatsApp confirmation.
                  </p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
