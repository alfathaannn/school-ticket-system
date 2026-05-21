import React from "react";

/**
 * PriorityBadge Component
 *
 * Menampilkan label prioritas dengan warna background dan border yang sesuai.
 * - high: merah cerah
 * - medium: kuning/orange hangat
 * - low: hijau segar
 */
export function PriorityBadge({ priority }) {
  const p = priority?.toLowerCase();

  let classes = "";
  let label = "";

  switch (p) {
    case "high":
      classes = "bg-red-500/10 text-red-400 border-red-500/20";
      label = "🔴 High";
      break;
    case "medium":
      classes = "bg-amber-500/10 text-amber-400 border-amber-500/20";
      label = "🟡 Medium";
      break;
    case "low":
    default:
      classes = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      label = "🟢 Low";
      break;
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${classes}`}>
      {label}
    </span>
  );
}

/**
 * StatusBadge Component
 *
 * Menampilkan label status tiket saat ini.
 * - submitted: biru (baru diajukan)
 * - ongoing: kuning (sedang dikerjakan)
 * - done: hijau (selesai)
 */
export function StatusBadge({ status }) {
  const s = status?.toLowerCase();

  let classes = "";
  let label = "";

  switch (s) {
    case "done":
      classes = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      label = "Done";
      break;
    case "ongoing":
      classes = "bg-amber-500/10 text-amber-400 border-amber-500/20";
      label = "Ongoing";
      break;
    case "submitted":
    default:
      classes = "bg-blue-500/10 text-blue-400 border-blue-500/20";
      label = "Submitted";
      break;
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border uppercase tracking-wider ${classes}`}>
      {label}
    </span>
  );
}
