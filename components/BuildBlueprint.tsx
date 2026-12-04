"use client";

import Link from "next/link";
import { useState } from "react";
import { BLUEPRINT_LAYERS, type BlueprintStatus } from "@/lib/data";

function StatusBadge({ status }: { status: BlueprintStatus }) {
  if (status === "LIVE") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-mono text-[10px] font-medium tracking-wider border border-[#061A5C]/25 bg-[#061A5C]/5 text-[#061A5C]">
        <span className="w-1.5 h-1.5 rounded-full bg-[#061A5C]" />
        LIVE
      </span>
    );
  }

  if (status === "BUILDING") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-mono text-[10px] font-medium tracking-wider border border-[#D90429]/30 bg-[#D90429]/5 text-[#D90429]">
        <span className="relative flex h-1.5 w-1.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D90429] opacity-75" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#D90429]" />
        </span>
        BUILDING
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-mono text-[10px] font-medium tracking-wider border border-zinc-200 bg-zinc-50 text-zinc-500">
      <span className="w-1.5 h-1.5 rounded-full bg-zinc-300" />
      QUEUED
    </span>
  );
}

export function BuildBlueprint() {
  const [selectedId, setSelectedId] = useState<string>(BLUEPRINT_LAYERS[2].id);
  const selectedLayer =
    BLUEPRINT_LAYERS.find((layer) => layer.id === selectedId) ??
    BLUEPRINT_LAYERS[0];

  return (
    <aside
      aria-label="Build Blueprint"
      className="border border-zinc-200 rounded-xl bg-white overflow-hidden"
    >
      {/* Blueprint Header */}
      <div className="px-4 py-3 border-b border-zinc-200 bg-zinc-50/70 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-xs bg-[#061A5C]" />
          <span className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-zinc-950">
            Build Blueprint
          </span>
        </div>
        <span className="font-mono text-[11px] text-zinc-500">REV 2026.12</span>
      </div>

      {/* Interactive Layer Rows */}
      <div className="divide-y divide-zinc-200">
        {BLUEPRINT_LAYERS.map((layer) => {
          const isSelected = layer.id === selectedLayer.id;
          return (
            <button
              key={layer.id}
              type="button"
              onClick={() => setSelectedId(layer.id)}
              aria-pressed={isSelected}
              className={`w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 transition-colors duration-150 cursor-pointer ${
                isSelected
                  ? "bg-[#061A5C]/[0.035]"
                  : "bg-white hover:bg-zinc-50"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`font-mono text-xs shrink-0 ${
                    isSelected ? "text-[#061A5C] font-semibold" : "text-zinc-400"
                  }`}
                >
                  {layer.code} /
                </span>
                <span
                  className={`text-sm truncate ${
                    isSelected
                      ? "font-semibold text-zinc-950"
                      : "font-medium text-zinc-800"
                  }`}
                >
                  {layer.label}
                </span>
              </div>
              <StatusBadge status={layer.status} />
            </button>
          );
        })}
      </div>

      {/* Selected Layer Spec Readout */}
      <div className="px-4 py-4 border-t border-zinc-200 bg-zinc-950 text-white">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-mono text-[10px] tracking-[0.14em] text-zinc-400 uppercase">
            {selectedLayer.module}
          </span>
          <span className="font-mono text-[10px] text-zinc-400">
            LAYER {selectedLayer.code}
          </span>
        </div>
        <p className="text-xs leading-relaxed text-zinc-300">
          {selectedLayer.summary}
        </p>
        {selectedLayer.href ? (
          <div className="mt-3 pt-3 border-t border-zinc-800 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
              Route Active
            </span>
            <Link
              href={selectedLayer.href}
              className="font-mono text-xs text-white hover:text-zinc-300 transition-colors inline-flex items-center gap-1"
            >
              Open {selectedLayer.href}
              <span aria-hidden="true">-&gt;</span>
            </Link>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
