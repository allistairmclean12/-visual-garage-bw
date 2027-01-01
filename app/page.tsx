"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  CAR_ZONES,
  CAR_MAKES_AND_MODELS,
  REPAIR_CATALOG,
  SYMPTOM_PRESETS,
  CALL_OUT_FEE_BWP,
  PAYMENT_CHANNELS,
  WORKSHOP_WHATSAPP_NUMBER,
  JOBS_STORAGE_KEY,
  PROFILE_STORAGE_KEY,
  type CarZoneId,
  type GarageJobCard,
} from "@/lib/garage-data";

export default function VisualGarageCustomerApp() {
  const [driverName, setDriverName] = useState("");
  const [phone, setPhone] = useState("");
  const [carMake, setCarMake] = useState("Toyota");
  const [carModel, setCarModel] = useState("Hilux 2.4 / 2.8 GD-6");
  const [customModel, setCustomModel] = useState("");
  const [carYear, setCarYear] = useState("2020");
  const [plateNumber, setPlateNumber] = useState("B 482 BWM");
  const [mileageKm, setMileageKm] = useState("84,500");
  const [driverSignedIn, setDriverSignedIn] = useState(false);

  const [mode, setMode] = useState<"parts" | "symptoms">("parts");
  const [serviceType, setServiceType] = useState<
    "Workshop Bay Drop-Off" | "Mobile Mechanic Call-Out"
  >("Workshop Bay Drop-Off");
  const [selectedZone, setSelectedZone] = useState<CarZoneId>("brakes");
  const [selectedRepairIds, setSelectedRepairIds] = useState<string[]>([
    "front-pads",
  ]);
  const [notes, setNotes] = useState("");

  // Instant Money Transfer / Call-Out Payment State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedChannelId, setSelectedChannelId] = useState("orange-money");
  const [payerMobile, setPayerMobile] = useState("");
  const [txReference, setTxReference] = useState("");
  const [callOutPaid, setCallOutPaid] = useState(false);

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
        if (p.phone) {
          setPhone(p.phone);
          setPayerMobile(p.phone);
        }
        if (p.carMake) setCarMake(p.carMake);
        if (p.carModel) setCarModel(p.carModel);
        if (p.customModel) setCustomModel(p.customModel);
        if (p.carYear) setCarYear(p.carYear);
        if (p.plateNumber) setPlateNumber(p.plateNumber);
        if (p.mileageKm) setMileageKm(p.mileageKm);
      }

      const rawJobs = window.localStorage.getItem(JOBS_STORAGE_KEY);
      if (rawJobs) {
        setMyJobs(JSON.parse(rawJobs));
      }
    } catch {}
  }, []);

  const resolvedModelName =
    carMake === "Other / Custom" || carModel === "Specify Custom Model"
      ? customModel.trim() || "Custom Vehicle"
      : carModel;
  const fullVehicleTitle = `${carMake} ${resolvedModelName} (${carYear})`;

  function handleMakeChange(nextMake: string) {
    setCarMake(nextMake);
    const models = CAR_MAKES_AND_MODELS[nextMake] || [];
    setCarModel(models[0] || "Specify Custom Model");
  }

  function saveDriverProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!driverName.trim() || !phone.trim()) return;
    setDriverSignedIn(true);
    if (!payerMobile) setPayerMobile(phone);
    try {
      window.localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify({
          driverName,
          phone,
          carMake,
          carModel,
          customModel,
          carYear,
          plateNumber,
          mileageKm,
        })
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
  const partsAndLaborBwp = chosenRepairs.reduce(
    (sum, item) => sum + item.priceBwp,
    0
  );
  const activeCallOutFee =
    serviceType === "Mobile Mechanic Call-Out" ? CALL_OUT_FEE_BWP : 0;
  const totalBwp = partsAndLaborBwp + activeCallOutFee;
  const totalMinutes = chosenRepairs.reduce(
    (sum, item) => sum + item.estMinutes,
    0
  );

  const selectedChannel =
    PAYMENT_CHANNELS.find((c) => c.id === selectedChannelId) ||
    PAYMENT_CHANNELS[0];

  function buildWhatsAppQuoteUrl(jobIdOverride?: string) {
    const refId = jobIdOverride || submittedJob?.id || "ESTIMATE";
    const lines = chosenRepairs
      .map((r) => `• ${r.title}: *P ${r.priceBwp.toLocaleString()}*`)
      .join("\n");
    const callOutLine =
      activeCallOutFee > 0
        ? `\n• Mobile Call-Out Fee: *P ${activeCallOutFee}* (${
            callOutPaid ? `PAID via ${selectedChannel.name} · Ref: ${txReference}` : "Pending Instant Transfer"
          })`
        : "";
    const msg = `Dumela VisualGarage BW! Here is my visual vehicle quote [${refId}]:\n\n*Vehicle:* ${fullVehicleTitle} (${plateNumber.toUpperCase()})\n*Driver:* ${driverName || "Customer"} (${phone || "N/A"})\n*Service Type:* ${serviceType}\n\n*Selected Repairs:*\n${lines}${callOutLine}\n\n*Estimated Total:* *P ${totalBwp.toLocaleString()}*\n${notes ? `Notes: ${notes}` : ""}`;
    const slash = String.fromCharCode(47);
    return `https:${slash}${slash}wa.me${slash}${WORKSHOP_WHATSAPP_NUMBER}?text=${encodeURIComponent(
      msg
    )}`;
  }

  function submitVisualQuote(paidOverride?: boolean) {
    if (chosenRepairs.length === 0) return;
    const isPaid = paidOverride ?? callOutPaid;

    const newJob: GarageJobCard = {
      id: `VG-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      customerName: driverName.trim() || "Walk-In Driver",
      phone: phone.trim() || "+267 71 000 000",
      vehicleTitle: fullVehicleTitle,
      plateNumber: plateNumber.trim().toUpperCase() || "B 000 AAA",
      mileageKm: mileageKm.trim() || "—",
      mode: mode === "parts" ? "Visual Part Picker" : "Symptom Diagnostic",
      serviceType,
      callOutPaid: isPaid,
      paymentMethod: isPaid ? selectedChannel.name : undefined,
      paymentRef: isPaid ? txReference || "INSTANT-PAID" : undefined,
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
      {/* Top Executive Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0b101d]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/15 text-sm font-extrabold text-amber-300">
              VG
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-white">
                  VisualGarage<span className="text-amber-400">BW</span>
                </span>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  Gaborone · Live Interactive Bay
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Select your make &amp; model, tap car parts, get a WhatsApp quote &amp; pay call-out via instant transfer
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

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Step 1: Driver & Car Make/Model Digital Glovebox */}
        <section className="rounded-2xl border border-slate-800 bg-[#101726] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                Step 1 · Select Your Car Make &amp; Model
              </span>
              <h1 className="text-lg font-bold text-white">
                {driverSignedIn
                  ? `${driverName} · ${fullVehicleTitle} (${plateNumber})`
                  : "Choose your car make & model for an accurate BWP quote"}
              </h1>
            </div>
            {driverSignedIn && (
              <button
                type="button"
                onClick={() => setDriverSignedIn(false)}
                className="cursor-pointer rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Change Car / Details
              </button>
            )}
          </div>

          <form
            onSubmit={saveDriverProfile}
            className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6"
          >
            {/* Car Make Dropdown */}
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Car Make
              </label>
              <select
                value={carMake}
                onChange={(e) => handleMakeChange(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2.5 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
              >
                {Object.keys(CAR_MAKES_AND_MODELS).map((make) => (
                  <option key={make} value={make}>
                    {make}
                  </option>
                ))}
              </select>
            </div>

            {/* Popular Models Dropdown */}
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Popular Model
              </label>
              {carMake === "Other / Custom" ? (
                <input
                  type="text"
                  value={customModel}
                  onChange={(e) => setCustomModel(e.target.value)}
                  placeholder="Enter Make & Model"
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2.5 text-xs text-white focus:border-amber-400 focus:outline-none"
                />
              ) : (
                <select
                  value={carModel}
                  onChange={(e) => setCarModel(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2.5 text-xs font-semibold text-white focus:border-amber-400 focus:outline-none"
                >
                  {(CAR_MAKES_AND_MODELS[carMake] || []).map((mod) => (
                    <option key={mod} value={mod}>
                      {mod}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Year & Plate */}
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Registration Plate
              </label>
              <input
                type="text"
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value)}
                placeholder="B 482 BWM"
                className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2.5 text-xs uppercase text-white focus:border-amber-400 focus:outline-none"
              />
            </div>

            {/* Driver Name */}
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Your Name
              </label>
              <input
                type="text"
                required
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                placeholder="e.g. Kabelo M."
                className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            {/* WhatsApp Number */}
            <div>
              <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                WhatsApp Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+267 71 234 567"
                className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full cursor-pointer rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
              >
                {driverSignedIn ? "✓ Vehicle Saved" : "Lock In Vehicle"}
              </button>
            </div>
          </form>
        </section>

        {/* Main Interactive Visual Car + Live Quote Builder Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left 7 Columns: Interactive Live Vehicle Schematic */}
          <section className="space-y-4 lg:col-span-7">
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
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      mode === "parts"
                        ? "bg-amber-400 text-slate-950"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    I Know the Part
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("symptoms")}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      mode === "symptoms"
                        ? "bg-sky-400 text-slate-950"
                        : "text-slate-300 hover:text-white"
                    }`}
                  >
                    Diagnose by Symptom
                  </button>
                </div>
              </div>

              {/* Interactive Vehicle Blueprint */}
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
                  <svg viewBox="0 0 800 420" className="h-full w-full" fill="none">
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
                    {zoneRepairs.length} services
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

          {/* Right 5 Columns: Live WhatsApp Quote & Instant Mobile Money Call-Out Card */}
          <aside className="space-y-4 lg:col-span-5">
            <div className="sticky top-20 rounded-2xl border border-slate-800 bg-[#101726] p-5 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                    Step 3 · Instant BWP Quote &amp; Call-Out
                  </span>
                  <h2 className="text-base font-bold text-white">
                    {fullVehicleTitle} · {plateNumber}
                  </h2>
                </div>
                <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-slate-200">
                  {chosenRepairs.length} items
                </span>
              </div>

              {/* Service Mode Toggle: Workshop Drop-Off vs Mobile Mechanic Call-Out */}
              <div className="mt-3.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setServiceType("Workshop Bay Drop-Off")}
                  className={`cursor-pointer rounded-xl border p-2.5 text-left text-xs transition ${
                    serviceType === "Workshop Bay Drop-Off"
                      ? "border-amber-400 bg-amber-400/15 text-white"
                      : "border-slate-800 bg-slate-900/70 text-slate-400"
                  }`}
                >
                  <div className="font-bold">Workshop Drop-Off</div>
                  <div className="text-[10.5px] text-slate-400">P 0 Call-Out Fee</div>
                </button>
                <button
                  type="button"
                  onClick={() => setServiceType("Mobile Mechanic Call-Out")}
                  className={`cursor-pointer rounded-xl border p-2.5 text-left text-xs transition ${
                    serviceType === "Mobile Mechanic Call-Out"
                      ? "border-emerald-400 bg-emerald-500/15 text-white"
                      : "border-slate-800 bg-slate-900/70 text-slate-400"
                  }`}
                >
                  <div className="font-bold">Mobile Call-Out</div>
                  <div className="text-[10.5px] text-emerald-300">
                    +P {CALL_OUT_FEE_BWP} Instant Dispatch
                  </div>
                </button>
              </div>

              {chosenRepairs.length === 0 ? (
                <p className="py-8 text-center text-xs text-slate-400">
                  Tap any car zone on the left and check one or more parts/repairs to build your instant quote.
                </p>
              ) : (
                <div className="mt-3.5 space-y-2">
                  {chosenRepairs.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-800/90 bg-slate-900/80 px-3.5 py-2 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-100">
                          {r.title}
                        </div>
                        <div className="text-[10.5px] text-slate-400">
                          {r.partSpec}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-amber-300">
                          P {r.priceBwp.toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleRepair(r.id)}
                          className="cursor-pointer text-slate-500 hover:text-rose-400"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Instant Money Transfer Panel for Call-Out Fee */}
              {serviceType === "Mobile Mechanic Call-Out" && (
                <div className="mt-3.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-emerald-300">
                        Instant Mobile Money / EFT Call-Out (P {CALL_OUT_FEE_BWP})
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-300">
                        {callOutPaid
                          ? `✓ Paid via ${selectedChannel.name} (Ref: ${txReference || "CONFIRMED"})`
                          : "Pay via Orange Money, MyZaka, Smega, or Instant EFT to dispatch mechanic"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowPaymentModal((v) => !v)}
                      className="shrink-0 cursor-pointer rounded-lg bg-emerald-400 px-3 py-1.5 text-[11px] font-extrabold text-slate-950 hover:bg-emerald-300"
                    >
                      {callOutPaid ? "Receipt" : "Pay P 250 Now"}
                    </button>
                  </div>

                  {showPaymentModal && (
                    <div className="mt-3 space-y-2.5 border-t border-emerald-500/25 pt-3">
                      <div className="grid grid-cols-2 gap-1.5">
                        {PAYMENT_CHANNELS.map((ch) => (
                          <button
                            key={ch.id}
                            type="button"
                            onClick={() => setSelectedChannelId(ch.id)}
                            className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-semibold ${
                              selectedChannelId === ch.id
                                ? "border-emerald-300 bg-slate-950 text-emerald-300"
                                : "border-slate-700 bg-slate-900/80 text-slate-300"
                            }`}
                          >
                            {ch.name}
                          </button>
                        ))}
                      </div>

                      <div className="rounded-lg bg-slate-950/90 p-2.5 text-[11px] text-slate-300">
                        <div className="font-bold text-amber-300">
                          {selectedChannel.merchantCode}
                        </div>
                        <div className="mt-0.5 text-slate-400">
                          {selectedChannel.instructions}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="tel"
                          value={payerMobile}
                          onChange={(e) => setPayerMobile(e.target.value)}
                          placeholder="Your Mobile Number"
                          className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] text-white"
                        />
                        <input
                          type="text"
                          value={txReference}
                          onChange={(e) => setTxReference(e.target.value)}
                          placeholder="Tx ID / Ref (e.g. MP2701...)"
                          className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-[11px] text-white"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setCallOutPaid(true);
                          setShowPaymentModal(false);
                          submitVisualQuote(true);
                        }}
                        className="w-full cursor-pointer rounded-lg bg-emerald-400 py-2 text-xs font-extrabold text-slate-950 hover:bg-emerald-300"
                      >
                        ✓ Confirm Instant Transfer (P {CALL_OUT_FEE_BWP}) &amp; Dispatch
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-3.5">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Location / Drop-Off Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Parked at CBD / Phakalane, or dropping off at 08:30 AM..."
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900/90 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                />
              </div>

              {/* Quote Total Summary */}
              <div className="mt-3.5 rounded-xl border border-amber-400/25 bg-amber-400/10 p-4">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>Estimated Workshop Time</span>
                  <span className="font-semibold text-white">
                    ~{Math.max(30, totalMinutes)} mins
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-200">
                    Total Quote (BWP)
                  </span>
                  <span className="text-2xl font-extrabold text-amber-300">
                    P {totalBwp.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Action Buttons: Send to Workshop + Instant WhatsApp Quote */}
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={chosenRepairs.length === 0}
                  onClick={() => submitVisualQuote()}
                  className="cursor-pointer rounded-xl bg-amber-400 px-3.5 py-3 text-xs font-extrabold text-slate-950 shadow-lg transition hover:bg-amber-300 disabled:opacity-40"
                >
                  Book Workshop Bay →
                </button>

                <a
                  href={buildWhatsAppQuoteUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-3 text-xs font-extrabold text-slate-950 shadow-lg transition hover:bg-emerald-400"
                >
                  <span>Get Quote on WhatsApp ↗</span>
                </a>
              </div>

              {submittedJob && (
                <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
                  <div className="font-bold text-emerald-300">
                    ✓ Quote #{submittedJob.id} Logged ({submittedJob.serviceType})
                  </div>
                  <p className="mt-1 text-[11px]">
                    View on{" "}
                    <Link href="/workshop" className="font-bold underline">
                      Workshop Owner Board
                    </Link>{" "}
                    or{" "}
                    <a
                      href={buildWhatsAppQuoteUrl(submittedJob.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold underline"
                    >
                      send this quote via WhatsApp
                    </a>
                    .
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
