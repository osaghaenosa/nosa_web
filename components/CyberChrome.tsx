"use client";

import { useEffect, useState } from "react";

export function CyberChrome() {
  const [pct, setPct] = useState(0);
  const [done, setDone] = useState(false);
  const [dotPos, setDotPos] = useState({ x: -60, y: -60 });

  // Fast /00 -> /100 turbine loader + reveal animation trigger (.go)
  useEffect(() => {
    let n = 0;
    let timer = 0;

    const step = () => {
      n = Math.min(100, n + Math.max(4, (100 - n) * 0.28));
      setPct(Math.floor(n));
      if (n < 100) {
        timer = window.setTimeout(step, 26);
      } else {
        setDone(true);
        document.body.classList.add("go");
      }
    };
    step();

    return () => window.clearTimeout(timer);
  }, []);

  // Desktop custom pointer dot & scroll-reveal observer for .row
  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      setDotPos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll(".row").forEach((r) => io.observe(r));

    return () => {
      window.removeEventListener("pointermove", onPointer);
      io.disconnect();
    };
  }, []);

  return (
    <>
      <div className={`load ${done ? "done" : ""}`} aria-hidden={done}>
        <div className="core">
          <div className="hatch" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => (
            <div
              key={deg}
              className="blade"
              style={
                {
                  "--r": `${deg}deg`,
                  animationDelay: `${(i % 4) * -0.4}s`,
                } as React.CSSProperties
              }
            />
          ))}
          <b>/{String(pct).padStart(2, "0")}</b>
        </div>
      </div>

      <div
        className="dot"
        aria-hidden="true"
        style={{ transform: `translate(${dotPos.x}px, ${dotPos.y}px)` }}
      />
    </>
  );
}
