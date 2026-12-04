import type { CourseBannerVariant } from "@/lib/data";

export function CourseBanner({
  variant,
  code,
}: {
  variant: CourseBannerVariant;
  code: string;
}) {
  if (variant === "fullstack") {
    return (
      <div className="relative h-44 w-full bg-[#09090B] border-b border-zinc-200 overflow-hidden select-none">
        <svg
          viewBox="0 0 400 180"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          {/* Architectural grid */}
          <defs>
            <pattern
              id="grid-fullstack"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="#27272A"
                strokeWidth="0.75"
              />
            </pattern>
          </defs>
          <rect width="400" height="180" fill="url(#grid-fullstack)" />
          {/* Royal blue modular blocks */}
          <rect x="28" y="32" width="136" height="52" fill="#061A5C" />
          <rect
            x="28"
            y="96"
            width="216"
            height="52"
            fill="none"
            stroke="#3F3F46"
            strokeWidth="1"
          />
          <rect
            x="176"
            y="32"
            width="196"
            height="52"
            fill="none"
            stroke="#52525B"
            strokeWidth="1"
          />
          <rect x="256" y="96" width="116" height="52" fill="#FFFFFF" />
          {/* Crimson surgical indicator */}
          <rect x="28" y="32" width="6" height="52" fill="#D90429" />
          <circle cx="356" cy="48" r="4" fill="#D90429" />
          {/* Monospace architectural marks */}
          <text
            x="44"
            y="63"
            fill="#FFFFFF"
            fontSize="11"
            fontFamily="monospace"
            letterSpacing="2"
          >
            APP // SAAS_CORE
          </text>
          <text
            x="270"
            y="126"
            fill="#09090B"
            fontSize="11"
            fontFamily="monospace"
            fontWeight="600"
            letterSpacing="1.5"
          >
            TSX / API
          </text>
        </svg>
        <span className="absolute top-3 right-3 font-mono text-[10px] tracking-widest text-zinc-400">
          {code}
        </span>
      </div>
    );
  }

  if (variant === "editing") {
    return (
      <div className="relative h-44 w-full bg-[#061A5C] border-b border-zinc-200 overflow-hidden select-none">
        <svg
          viewBox="0 0 400 180"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          {/* Timeline tracks */}
          <line
            x1="0"
            y1="45"
            x2="400"
            y2="45"
            stroke="#1E3A8A"
            strokeWidth="1"
          />
          <line
            x1="0"
            y1="90"
            x2="400"
            y2="90"
            stroke="#1E3A8A"
            strokeWidth="1"
          />
          <line
            x1="0"
            y1="135"
            x2="400"
            y2="135"
            stroke="#1E3A8A"
            strokeWidth="1"
          />
          {/* Cut blocks */}
          <rect x="24" y="54" width="92" height="26" fill="#09090B" />
          <rect x="124" y="54" width="144" height="26" fill="#FFFFFF" />
          <rect x="276" y="54" width="96" height="26" fill="#04113D" stroke="#FFFFFF" strokeWidth="0.75" />

          <rect x="64" y="99" width="118" height="26" fill="#04113D" stroke="#FFFFFF" strokeWidth="0.75" />
          <rect x="190" y="99" width="152" height="26" fill="#09090B" />

          {/* Crimson playhead */}
          <line
            x1="158"
            y1="16"
            x2="158"
            y2="164"
            stroke="#D90429"
            strokeWidth="2"
          />
          <polygon points="152,16 164,16 158,26" fill="#D90429" />

          <text
            x="24"
            y="34"
            fill="#93C5FD"
            fontSize="10"
            fontFamily="monospace"
            letterSpacing="2"
          >
            00:00:03:00 // HOOK_CUT
          </text>
        </svg>
        <span className="absolute top-3 right-3 font-mono text-[10px] tracking-widest text-white/75">
          {code}
        </span>
      </div>
    );
  }

  return (
    <div className="relative h-44 w-full bg-zinc-50 border-b border-zinc-200 overflow-hidden select-none">
      <svg
        viewBox="0 0 400 180"
        className="w-full h-full"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {/* Anamorphic cinema frame & crosshairs */}
        <rect
          x="32"
          y="26"
          width="336"
          height="128"
          fill="#FFFFFF"
          stroke="#09090B"
          strokeWidth="1.25"
        />
        <rect x="32" y="26" width="336" height="18" fill="#09090B" />
        <rect x="32" y="136" width="336" height="18" fill="#09090B" />

        {/* Geometric composition */}
        <rect x="54" y="60" width="96" height="60" fill="#061A5C" />
        <circle
          cx="224"
          cy="90"
          r="30"
          fill="none"
          stroke="#09090B"
          strokeWidth="1.25"
        />
        <circle cx="224" cy="90" r="6" fill="#D90429" />
        <line
          x1="278"
          y1="60"
          x2="346"
          y2="120"
          stroke="#061A5C"
          strokeWidth="1.5"
        />
        <line
          x1="346"
          y1="60"
          x2="278"
          y2="120"
          stroke="#D90429"
          strokeWidth="1"
        />
        <text
          x="42"
          y="38"
          fill="#FFFFFF"
          fontSize="9"
          fontFamily="monospace"
          letterSpacing="2"
        >
          2.39:1 // SEQUENCE_03
        </text>
      </svg>
      <span className="absolute bottom-2.5 right-3 font-mono text-[10px] tracking-widest text-zinc-400">
        {code}
      </span>
    </div>
  );
}
