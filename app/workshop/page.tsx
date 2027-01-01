"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  JOBS_STORAGE_KEY,
  REPAIR_CATALOG,
  type GarageJobCard,
  type JobStage,
} from "@/lib/garage-data";

const STAGES: JobStage[] = [
  "Quote Requested",
  "Checked In",
  "In Bay",
  "Quality Check",
  "Ready for Collection",
];

const DEMO_SEED_JOBS: GarageJobCard[] = [
  {
    id: "VG-2041",
    createdAt: "09:15 AM",
    customerName: "Thabo Modise",
    phone: "+26771234567",
    vehicleTitle: "VW Polo Vivo 1.4 (2019)",
    plateNumber: "B 719 BKP",
    mileageKm: "62,400",
    mode: "Visual Part Picker",
    serviceType: "Mobile Mechanic Call-Out",
    callOutPaid: true,
    paymentMethod: "Orange Money",
    paymentRef: "OM-88412",
    zones: ["brakes", "engine"],
    repairs: [REPAIR_CATALOG[3], REPAIR_CATALOG[0]],
    notes: "Front pads squealing in traffic; parked in Gaborone CBD.",
    totalBwp: 2090,
    stage: "In Bay",
  },
];

export default function WorkshopOwnerBoard() {
  const [jobs, setJobs] = useState<GarageJobCard[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(JOBS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setJobs(parsed);
          return;
        }
      }
      setJobs(DEMO_SEED_JOBS);
      window.localStorage.setItem(JOBS_STORAGE_KEY, JSON.stringify(DEMO_SEED_JOBS));
    } catch {
      setJobs(DEMO_SEED_JOBS);
    }
  }, []);

  function updateStage(jobId: string, nextStage: JobStage) {
    const updated = jobs.map((j) =>
      j.id === jobId ? { ...j, stage: nextStage } : j
    );
    setJobs(updated);
    try {
      window.localStorage.setItem(JOBS_STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  }

  function buildWhatsAppHref(job: GarageJobCard) {
    const cleanPhone = job.phone.replace(/[^0-9]/g, "") || "26771000000";
    const itemsSummary = job.repairs.map((r) => `• ${r.title} (P ${r.priceBwp})`).join("\n");
    const paymentLine =
      job.serviceType === "Mobile Mechanic Call-Out"
        ? `\nCall-Out Fee: ${job.callOutPaid ? `PAID (${job.paymentMethod || "Instant Transfer"})` : "Pending"}`
        : "";
    const msg = `Dumela ${job.customerName}! Update from VisualGarage BW for your ${job.vehicleTitle} (${job.plateNumber}) [Job #${job.id}]:\n\nStatus: *${job.stage}* (${job.serviceType})${paymentLine}\n${itemsSummary}\n\nEstimated Total: *P ${job.totalBwp.toLocaleString()}*`;
    const slash = String.fromCharCode(47);
    return `https:${slash}${slash}wa.me${slash}${cleanPhone}?text=${encodeURIComponent(msg)}`;
  }

  const totalPipelineBwp = jobs.reduce((sum, j) => sum + j.totalBwp, 0);

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100">
      <header className="border-b border-slate-800 bg-[#0b101d] px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-white">
                VisualGarage<span className="text-amber-400">BW</span> · Workshop Bay Board
              </span>
              <span className="rounded-full border border-amber-400/30 bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                Owner &amp; Mechanic View
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Manage incoming visual car quotes, verify instant call-out payments &amp; send WhatsApp updates
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-right">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Active Bay Value
              </div>
              <div className="text-sm font-extrabold text-amber-300">
                P {totalPipelineBwp.toLocaleString()}
              </div>
            </div>
            <Link
              href="/"
              className="rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300"
            >
              ← Customer Visual Car App
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-4 px-4 py-6 sm:px-6">
        {jobs.map((job) => (
          <article
            key={job.id}
            className="rounded-2xl border border-slate-800 bg-[#101726] p-5 shadow-md"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-xs font-bold text-amber-300">
                    {job.id}
                  </span>
                  <h2 className="text-base font-bold text-white">
                    {job.vehicleTitle} ·{" "}
                    <span className="text-amber-300">{job.plateNumber}</span>
                  </h2>
                  <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-medium text-sky-300">
                    {job.serviceType}
                  </span>
                  {job.callOutPaid && (
                    <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                      ✓ Call-Out Paid ({job.paymentMethod || "Instant Transfer"})
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Driver: <strong className="text-slate-200">{job.customerName}</strong> ({job.phone}) · Mileage: {job.mileageKm} km · Submitted {job.createdAt}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-lg font-extrabold text-amber-300">
                  P {job.totalBwp.toLocaleString()}
                </span>
                <a
                  href={buildWhatsAppHref(job)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
                >
                  Send WhatsApp Update ↗
                </a>
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-12">
              <div className="space-y-2 md:col-span-7">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Selected Car Systems &amp; Parts ({job.zones.join(", ")})
                </div>
                {job.repairs.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-2 text-xs"
                  >
                    <span>{r.title}</span>
                    <span className="font-bold text-amber-300">
                      P {r.priceBwp.toLocaleString()}
                    </span>
                  </div>
                ))}
                {job.notes && (
                  <p className="rounded-xl border border-slate-800 bg-slate-900/50 p-3 text-xs text-slate-300">
                    <strong>Driver Note:</strong> {job.notes}
                  </p>
                )}
              </div>

              <div className="md:col-span-5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Workshop Bay Stage
                </div>
                <div className="mt-2 grid grid-cols-1 gap-1.5">
                  {STAGES.map((st) => {
                    const active = job.stage === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => updateStage(job.id, st)}
                        className={`cursor-pointer rounded-xl px-3.5 py-2 text-left text-xs font-semibold transition ${
                          active
                            ? "bg-amber-400 font-bold text-slate-950"
                            : "border border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-700"
                        }`}
                      >
                        {active ? `● ${st}` : st}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </article>
        ))}
      </main>
    </div>
  );
}
