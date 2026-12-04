"use client";

import { useEffect, useRef, useState } from "react";

type MachineFocus = "all" | "jovoo" | "excavator" | "bulldozer" | "loader";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface DirtParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
}

interface SmokePuff {
  x: number;
  y: number;
  r: number;
  vy: number;
  life: number;
}

function drawHydraulicRam(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  barrelWidth = 5
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const ang = Math.atan2(dy, dx);

  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(ang);

  // Dark steel cylinder barrel (56% of length)
  const barrelLen = len * 0.56;
  ctx.fillStyle = "#182026";
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 1;
  ctx.fillRect(0, -barrelWidth / 2, barrelLen, barrelWidth);
  ctx.strokeRect(0, -barrelWidth / 2, barrelLen, barrelWidth);

  // Chrome piston rod extending from barrel to pin 2
  const rodW = Math.max(2, barrelWidth * 0.52);
  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(barrelLen - 2, -rodW / 2, len - barrelLen + 2, rodW);

  // End clevis pins
  ctx.fillStyle = "#3de3d0";
  ctx.beginPath();
  ctx.arc(0, 0, barrelWidth * 0.48, 0, Math.PI * 2);
  ctx.arc(len, 0, barrelWidth * 0.44, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTracks(
  ctx: CanvasRenderingContext2D,
  cx: number,
  groundY: number,
  width: number,
  height: number,
  treadOffset: number
) {
  const left = cx - width / 2;
  const r = height / 2;
  const yCenter = groundY - r;

  ctx.save();
  // Outer track belt
  ctx.fillStyle = "#0e1318";
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(left, groundY - height, width, height, r);
  ctx.fill();
  ctx.stroke();

  // Animated tread cleats along top & bottom
  ctx.fillStyle = "#64748b";
  const span = width - height;
  const step = 10;
  for (let d = ((treadOffset % step) + step) % step; d < span; d += step) {
    ctx.fillRect(left + r + d - 1.5, groundY - height - 1.5, 3, 2.5);
    ctx.fillRect(left + r + (span - d) - 1.5, groundY - 1, 3, 2.5);
  }

  // Inner track beam
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(left + r, yCenter - 4, span, 8);

  // Drive sprocket + front idler + bogie rollers
  const wheels = [
    { x: left + r, rad: r * 0.72 },
    { x: left + width - r, rad: r * 0.72 },
    { x: cx - span * 0.22, rad: r * 0.44 },
    { x: cx, rad: r * 0.44 },
    { x: cx + span * 0.22, rad: r * 0.44 },
  ];
  wheels.forEach((w, i) => {
    ctx.fillStyle = i < 2 ? "#334155" : "#475569";
    ctx.beginPath();
    ctx.arc(w.x, yCenter, w.rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.arc(w.x, yCenter, w.rad * 0.32, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawLugWheel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rot: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  // Tire casing
  ctx.fillStyle = "#0b0f13";
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  // Tire lugs
  ctx.fillStyle = "#334155";
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillRect(radius - 3.5, -2, 3.5, 4);
    ctx.restore();
  }

  // Steel wheel rim
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.56, 0, Math.PI * 2);
  ctx.fill();

  // Lug nuts & hub
  ctx.fillStyle = "#182026";
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawBeacon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  phase = 0
) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 9 + phase);
  ctx.save();
  if (pulse > 0.35) {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, 16);
    grad.addColorStop(0, `rgba(245, 158, 11, ${pulse * 0.65})`);
    grad.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = pulse > 0.5 ? "#fbbf24" : "#b45309";
  ctx.fillRect(x - 3, y - 4, 6, 5);
  ctx.restore();
}

export function ConstructionYard() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [focus, setFocus] = useState<MachineFocus>("all");
  const focusRef = useRef<MachineFocus>("all");
  const [telemetry, setTelemetry] = useState({
    unit: "ALL 4 UNITS ACTIVE",
    metricA: "HYD: 3,240 PSI",
    metricB: "PHASE: LIVE BUILD",
  });

  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sparks: Spark[] = [];
    const dirt: DirtParticle[] = [];
    const smokes: SmokePuff[] = [];

    let width = 800;
    let height = 380;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(280, rect.width);
      height = Math.max(240, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };
    resize();

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(resize)
        : null;
    ro?.observe(canvas);
    window.addEventListener("resize", resize);

    let zoomScale = 1;
    let camX = 450;
    let camY = 190;
    let lastTelemetryTick = 0;

    let raf = 0;
    const render = (now: number) => {
      raf = requestAnimationFrame(render);
      const t = now * 0.001;

      // Virtual world coordinates: 900 x 360
      const W = 900;
      const H = 360;
      const groundY = 304;

      // Camera focus target
      const activeFocus = focusRef.current;
      let targetZoom = 1;
      let targetCamX = W / 2;
      let targetCamY = H / 2;

      if (activeFocus === "jovoo") {
        targetZoom = 1.95;
        targetCamX = 145;
        targetCamY = 185;
      } else if (activeFocus === "excavator") {
        targetZoom = 1.85;
        targetCamX = 360;
        targetCamY = 215;
      } else if (activeFocus === "bulldozer") {
        targetZoom = 1.95;
        targetCamX = 565;
        targetCamY = 235;
      } else if (activeFocus === "loader") {
        targetZoom = 1.9;
        targetCamX = 765;
        targetCamY = 230;
      }

      zoomScale += (targetZoom - zoomScale) * 0.08;
      camX += (targetCamX - camX) * 0.08;
      camY += (targetCamY - camY) * 0.08;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Fit 900x360 cleanly inside canvas aspect ratio
      const baseScale = Math.min(width / W, height / H);
      const totalScale = baseScale * zoomScale;

      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.scale(totalScale, totalScale);
      ctx.translate(-camX, -camY);

      // 1. Blueprint Engineering Grid & Overhead Steel Gantry
      ctx.strokeStyle = "rgba(61, 227, 208, 0.09)";
      ctx.lineWidth = 1;
      for (let gx = -200; gx <= 1100; gx += 36) {
        ctx.beginPath();
        ctx.moveTo(gx, -80);
        ctx.lineTo(gx, groundY);
        ctx.stroke();
      }
      for (let gy = -40; gy <= groundY; gy += 36) {
        ctx.beginPath();
        ctx.moveTo(-200, gy);
        ctx.lineTo(1100, gy);
        ctx.stroke();
      }

      // Overhead under-construction steel girder structure
      ctx.fillStyle = "#0e1820";
      ctx.strokeStyle = "rgba(61, 227, 208, 0.35)";
      ctx.lineWidth = 1.4;
      ctx.fillRect(55, 42, 790, 22);
      ctx.strokeRect(55, 42, 790, 22);
      for (let tx = 70; tx < 835; tx += 36) {
        ctx.beginPath();
        ctx.moveTo(tx, 42);
        ctx.lineTo(tx + 18, 64);
        ctx.lineTo(tx + 36, 42);
        ctx.stroke();
      }
      // Vertical steel columns
      ctx.fillStyle = "#12202a";
      ctx.fillRect(62, 64, 14, groundY - 64);
      ctx.fillRect(824, 64, 14, groundY - 64);

      // Site sign on girder
      ctx.save();
      ctx.fillStyle = "rgba(125, 255, 154, 0.88)";
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "center";
      ctx.fillText("NOSA_OSAGHAE // SITE IN CONSTRUCTION", 450, 31);
      ctx.restore();

      // Ground plane & earth strata
      ctx.fillStyle = "#081217";
      ctx.fillRect(-200, groundY, 1300, 140);
      ctx.strokeStyle = "rgba(61, 227, 208, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-200, groundY);
      ctx.lineTo(1100, groundY);
      ctx.stroke();

      // ================================================================
      // UNIT 1: JOVOO AERIAL SCISSOR LIFT (Left Zone, x ~ 135)
      // ================================================================
      const liftX = 135;
      const liftCycle = 0.5 + 0.5 * Math.sin(t * 0.9);
      const liftHeight = 56 + liftCycle * 116; // 56px to 172px platform lift
      const baseDeckY = groundY - 26;
      const platY = baseDeckY - liftHeight;

      // Wheels & chassis
      drawLugWheel(ctx, liftX - 34, groundY - 12, 12, t * 0.2);
      drawLugWheel(ctx, liftX + 34, groundY - 12, 12, t * 0.2);
      ctx.fillStyle = "#f59e0b";
      ctx.strokeStyle = "#181c22";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(liftX - 48, baseDeckY - 10, 96, 18, 3);
      ctx.fill();
      ctx.stroke();

      // Hazard stripe bar
      ctx.fillStyle = "#09090b";
      for (let hx = liftX - 42; hx < liftX + 38; hx += 12) {
        ctx.fillRect(hx, baseDeckY - 3, 6, 4);
      }

      // 3-Stage Pantograph Scissor Arms
      const stages = 3;
      const stageH = liftHeight / stages;
      const armSpanX = 36;
      for (let s = 0; s < stages; s++) {
        const yBot = baseDeckY - 10 - s * stageH;
        const yTop = yBot - stageH;
        const xL = liftX - armSpanX;
        const xR = liftX + armSpanX;

        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(xL, yBot);
        ctx.lineTo(xR, yTop);
        ctx.stroke();

        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(xR, yBot);
        ctx.lineTo(xL, yTop);
        ctx.stroke();

        // Center & edge pivot pins
        ctx.fillStyle = "#09090b";
        [
          [liftX, (yBot + yTop) / 2],
          [xL, yBot],
          [xR, yBot],
          [xL, yTop],
          [xR, yTop],
        ].forEach(([px, py]) => {
          ctx.beginPath();
          ctx.arc(px, py, 2.8, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Hydraulic lift cylinder inside scissor stack
      drawHydraulicRam(
        ctx,
        liftX - 10,
        baseDeckY - 10,
        liftX + 8,
        baseDeckY - 10 - stageH * 1.45,
        5
      );

      // Guardrailed Jovoo Platform Basket
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(liftX - 52, platY - 8, 104, 8);
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2;
      ctx.strokeRect(liftX - 50, platY - 36, 100, 28);
      ctx.beginPath();
      ctx.moveTo(liftX - 50, platY - 22);
      ctx.lineTo(liftX + 50, platY - 22);
      ctx.stroke();

      // Operator with welding helmet + welding torch sparks
      ctx.fillStyle = "#3de3d0";
      ctx.fillRect(liftX + 4, platY - 34, 10, 22); // torso
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath();
      ctx.arc(liftX + 9, platY - 40, 5.5, 0, Math.PI * 2); // helmet
      ctx.fill();
      // Torch arm reaching toward girder
      ctx.strokeStyle = "#3de3d0";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(liftX + 12, platY - 28);
      ctx.lineTo(liftX + 28, platY - 40);
      ctx.stroke();

      // Emit real-time sparks from Jovoo Lift torch
      if (liftCycle > 0.55 && sparks.length < 40) {
        for (let k = 0; k < 2; k++) {
          sparks.push({
            x: liftX + 29,
            y: platY - 41,
            vx: (Math.random() - 0.35) * 3.4,
            vy: -Math.random() * 3.2,
            life: 1,
            color: Math.random() > 0.4 ? "#fbbf24" : "#3de3d0",
          });
        }
      }

      drawBeacon(ctx, liftX - 44, platY - 40, t, 0);

      // ================================================================
      // UNIT 2: HYDRAULIC TRACKED EXCAVATOR (Center-Left, x ~ 345)
      // ================================================================
      const excX = 335;
      const excPhase = (t * 0.95) % (Math.PI * 2);
      // 4-phase dig kinematics: boom, stick, bucket angles
      const boomAng = -0.68 + Math.sin(excPhase) * 0.36;
      const stickAng = 1.15 - Math.cos(excPhase) * 0.48;
      const bucketAng = 0.72 + Math.sin(excPhase + 0.9) * 0.78;
      const houseShiftX = Math.sin(excPhase * 0.5) * 4;

      // Earth stockpile ahead of excavator
      ctx.fillStyle = "#1c1917";
      ctx.strokeStyle = "#44403c";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(410, groundY);
      ctx.quadraticCurveTo(445, groundY - 42, 482, groundY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Crawler tracks
      drawTracks(ctx, excX, groundY, 96, 24, Math.sin(excPhase) * 8);

      // Turret ring & Upper House
      const houseY = groundY - 26;
      ctx.fillStyle = "#334155";
      ctx.fillRect(excX - 24, houseY - 4, 48, 6);

      ctx.save();
      ctx.translate(excX + houseShiftX, houseY - 4);

      // Rear counterweight & engine body
      ctx.fillStyle = "#f59e0b";
      ctx.strokeStyle = "#09090b";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-48, -32, 76, 30, [6, 4, 2, 4]);
      ctx.fill();
      ctx.stroke();

      // Counterweight dark trim
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(-48, -18, 20, 16);

      // Exhaust stack + smoke puffs
      ctx.fillStyle = "#334155";
      ctx.fillRect(-30, -44, 5, 13);
      if (Math.random() < 0.12 && smokes.length < 25) {
        smokes.push({
          x: excX + houseShiftX - 28,
          y: houseY - 48,
          r: 3.5,
          vy: -0.7 - Math.random() * 0.4,
          life: 1,
        });
      }

      // Glazed operator cab
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = "#3de3d0";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-6, -54, 34, 26, [5, 6, 0, 0]);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(61, 227, 208, 0.22)";
      ctx.fillRect(0, -50, 22, 18);

      // Boom & Stick Kinematics
      const boomPivotX = 24;
      const boomPivotY = -20;
      const boomLen = 84;
      const boomMidX = boomPivotX + Math.cos(boomAng) * (boomLen * 0.55);
      const boomMidY = boomPivotY + Math.sin(boomAng) * (boomLen * 0.55);
      const boomTipX = boomPivotX + Math.cos(boomAng) * boomLen;
      const boomTipY = boomPivotY + Math.sin(boomAng) * boomLen;

      // Main Boom
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 11;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(boomPivotX, boomPivotY);
      ctx.lineTo(boomMidX, boomMidY - 7);
      ctx.lineTo(boomTipX, boomTipY);
      ctx.stroke();

      // Boom Lift Hydraulic Ram
      drawHydraulicRam(
        ctx,
        boomPivotX + 4,
        boomPivotY + 11,
        boomMidX + 2,
        boomMidY - 2,
        5.5
      );

      // Dipper Stick
      const stickAbsAng = boomAng + stickAng;
      const stickLen = 68;
      const stickTipX = boomTipX + Math.cos(stickAbsAng) * stickLen;
      const stickTipY = boomTipY + Math.sin(stickAbsAng) * stickLen;

      ctx.strokeStyle = "#d97706";
      ctx.lineWidth = 8.5;
      ctx.beginPath();
      ctx.moveTo(boomTipX, boomTipY);
      ctx.lineTo(stickTipX, stickTipY);
      ctx.stroke();

      // Stick Crowd Hydraulic Ram
      drawHydraulicRam(
        ctx,
        boomMidX,
        boomMidY - 14,
        boomTipX - Math.cos(stickAbsAng) * 14,
        boomTipY - Math.sin(stickAbsAng) * 14,
        4.5
      );

      // Bucket Curl Hydraulic Ram
      drawHydraulicRam(
        ctx,
        boomTipX + Math.cos(stickAbsAng) * 18,
        boomTipY + Math.sin(stickAbsAng) * 18 - 6,
        stickTipX - Math.cos(stickAbsAng + bucketAng) * 8,
        stickTipY - Math.sin(stickAbsAng + bucketAng) * 8,
        4
      );

      // Articulated Toothed Bucket
      ctx.save();
      ctx.translate(stickTipX, stickTipY);
      ctx.rotate(stickAbsAng + bucketAng);
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(22, -4);
      ctx.quadraticCurveTo(28, 12, 14, 22);
      ctx.lineTo(-4, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Bucket teeth
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(20, -4, 6, 3);
      ctx.fillRect(22, 4, 6, 3);
      ctx.restore();

      // Dump dirt particles when bucket opens near peak/dump
      if (Math.sin(excPhase) > 0.65 && dirt.length < 45) {
        dirt.push({
          x: excX + houseShiftX + stickTipX + 8,
          y: houseY - 4 + stickTipY + 12,
          vx: (Math.random() - 0.5) * 1.4,
          vy: Math.random() * 1.2,
          size: 2 + Math.random() * 2.5,
          life: 1,
        });
      }

      drawBeacon(ctx, 10, -58, t, 1.4);
      ctx.restore();

      // ================================================================
      // UNIT 3: HEAVY BULLDOZER (Center-Right, x ~ 545..585)
      // ================================================================
      const dozerTravel = Math.sin(t * 0.72) * 32;
      const dozerX = 562 + dozerTravel;
      const dozerForward = Math.cos(t * 0.72) > 0;
      const bladeDrop = dozerForward ? 0 : -8;

      drawTracks(ctx, dozerX, groundY, 84, 22, dozerTravel * 1.6);

      // Engine Hood & ROPS Cab
      ctx.fillStyle = "#f59e0b";
      ctx.strokeStyle = "#09090b";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(dozerX - 34, groundY - 50, 68, 28, 4);
      ctx.fill();
      ctx.stroke();

      // Cab
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = "#3de3d0";
      ctx.lineWidth = 1.3;
      ctx.fillRect(dozerX - 28, groundY - 74, 30, 24);
      ctx.strokeRect(dozerX - 28, groundY - 74, 30, 24);
      ctx.fillStyle = "rgba(61, 227, 208, 0.2)";
      ctx.fillRect(dozerX - 23, groundY - 70, 20, 15);

      // Exhaust stack
      ctx.fillStyle = "#334155";
      ctx.fillRect(dozerX + 16, groundY - 64, 5, 14);

      // Push Arm + Hydraulic Blade Lift Ram
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(dozerX - 4, groundY - 22);
      ctx.lineTo(dozerX + 48, groundY - 12 + bladeDrop);
      ctx.stroke();

      drawHydraulicRam(
        ctx,
        dozerX + 26,
        groundY - 46,
        dozerX + 46,
        groundY - 24 + bladeDrop,
        4.2
      );

      // Curved Heavy Dozer Blade
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(dozerX + 46, groundY - 34 + bladeDrop);
      ctx.quadraticCurveTo(
        dozerX + 57,
        groundY - 16 + bladeDrop,
        dozerX + 52,
        groundY - 2 + bladeDrop
      );
      ctx.lineTo(dozerX + 44, groundY - 2 + bladeDrop);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Earth wave pushed in front of blade while pushing forward
      if (dozerForward && dirt.length < 45 && Math.random() < 0.35) {
        dirt.push({
          x: dozerX + 56,
          y: groundY - 3,
          vx: 0.8 + Math.random() * 1.4,
          vy: -0.9 - Math.random() * 1.1,
          size: 2.2 + Math.random() * 2,
          life: 0.75,
        });
      }

      drawBeacon(ctx, dozerX - 13, groundY - 78, t, 2.7);

      // ================================================================
      // UNIT 4: ARTICULATED WHEEL LOADER (Right Zone, x ~ 725..785)
      // ================================================================
      const ldrCycle = (t * 0.85) % (Math.PI * 2);
      const ldrTravel = -Math.sin(ldrCycle) * 26;
      const ldrX = 758 + ldrTravel;
      const wheelRot = ldrTravel * 0.14;
      const armAng = -0.35 - Math.max(0, Math.sin(ldrCycle - 0.8)) * 0.85;
      const scoopTilt = 0.25 + Math.max(0, Math.cos(ldrCycle - 1.4)) * 0.85;

      // Rear & Front Chassis
      ctx.fillStyle = "#f59e0b";
      ctx.strokeStyle = "#09090b";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(ldrX - 38, groundY - 46, 76, 26, 5);
      ctx.fill();
      ctx.stroke();

      // Glazed Cab
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = "#3de3d0";
      ctx.lineWidth = 1.3;
      ctx.fillRect(ldrX - 10, groundY - 74, 32, 28);
      ctx.strokeRect(ldrX - 10, groundY - 74, 32, 28);
      ctx.fillStyle = "rgba(61, 227, 208, 0.22)";
      ctx.fillRect(ldrX - 5, groundY - 70, 22, 18);

      // Loader Wheels (facing left toward stockpile/dozer)
      drawLugWheel(ctx, ldrX - 24, groundY - 18, 18, wheelRot);
      drawLugWheel(ctx, ldrX + 26, groundY - 18, 18, wheelRot);

      // Z-Bar Loader Arm facing left
      const armPivX = ldrX - 24;
      const armPivY = groundY - 40;
      const armLen = 58;
      const armTipX = armPivX - Math.cos(armAng) * armLen;
      const armTipY = armPivY + Math.sin(armAng) * armLen;

      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(armPivX, armPivY);
      ctx.lineTo(armTipX, armTipY);
      ctx.stroke();

      drawHydraulicRam(
        ctx,
        ldrX - 6,
        groundY - 44,
        (armPivX + armTipX) * 0.5,
        (armPivY + armTipY) * 0.5,
        4.5
      );

      // Front Loader Bucket
      ctx.save();
      ctx.translate(armTipX, armTipY);
      ctx.rotate(-armAng - scoopTilt);
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(-26, -6);
      ctx.lineTo(-28, 14);
      ctx.lineTo(4, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      drawBeacon(ctx, ldrX + 6, groundY - 78, t, 4.1);

      // ================================================================
      // UPDATE & RENDER REAL-TIME PARTICLES (Sparks, Dirt, Exhaust Smoke)
      // ================================================================
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.16;
        s.life -= 0.032;
        if (s.life <= 0 || s.y > groundY) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = s.life;
        ctx.fillStyle = s.color;
        ctx.fillRect(s.x, s.y, 2.5, 2.5);
      }

      for (let i = dirt.length - 1; i >= 0; i--) {
        const d = dirt[i];
        d.x += d.vx;
        d.y += d.vy;
        d.vy += 0.18;
        d.life -= 0.028;
        if (d.life <= 0 || d.y > groundY) {
          dirt.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = d.life;
        ctx.fillStyle = "#78716c";
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = smokes.length - 1; i >= 0; i--) {
        const sm = smokes[i];
        sm.y += sm.vy;
        sm.x -= 0.35;
        sm.r += 0.16;
        sm.life -= 0.018;
        if (sm.life <= 0) {
          smokes.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = sm.life * 0.28;
        ctx.fillStyle = "#94a3b8";
        ctx.beginPath();
        ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.restore();

      // Update live HUD telemetry ~6 times per second
      if (now - lastTelemetryTick > 180) {
        lastTelemetryTick = now;
        if (activeFocus === "jovoo") {
          setTelemetry({
            unit: "UNIT 01 // JOVOO SCISSOR LIFT",
            metricA: `ELEV: ${(1.8 + liftCycle * 4.2).toFixed(1)}M`,
            metricB: liftCycle > 0.55 ? "WELDING ACTIVE" : "SCISSOR TRAVERSE",
          });
        } else if (activeFocus === "excavator") {
          setTelemetry({
            unit: "UNIT 02 // HYDRAULIC EXCAVATOR",
            metricA: `BOOM: ${Math.round(Math.abs(boomAng) * 57)}°`,
            metricB: Math.sin(excPhase) > 0.5 ? "DUMPING LOAD" : "DIGGING GRADE",
          });
        } else if (activeFocus === "bulldozer") {
          setTelemetry({
            unit: "UNIT 03 // HEAVY BULLDOZER",
            metricA: `BLADE: ${dozerForward ? "DOWN / PUSH" : "LIFT / REV"}`,
            metricB: "TRACK RPM: 42",
          });
        } else if (activeFocus === "loader") {
          setTelemetry({
            unit: "UNIT 04 // WHEEL LOADER",
            metricA: `Z-BAR: ${Math.round(Math.abs(armAng) * 57)}°`,
            metricB: "HAUL CYCLE ACTIVE",
          });
        } else {
          setTelemetry({
            unit: "ALL 4 UNITS ACTIVE",
            metricA: `ELEV: ${(1.8 + liftCycle * 4.2).toFixed(1)}M`,
            metricB: "SITE IN CONSTRUCTION",
          });
        }
      }
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  const tabs: { id: MachineFocus; label: string }[] = [
    { id: "all", label: "All Units" },
    { id: "jovoo", label: "Jovoo Lift" },
    { id: "excavator", label: "Excavator" },
    { id: "bulldozer", label: "Bulldozer" },
    { id: "loader", label: "Loader" },
  ];

  return (
    <div className="w-full max-w-[780px] rounded-2xl border border-[#a0fff0]/25 bg-[#02090d]/85 backdrop-blur-md overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
      {/* Top Telemetry Bar */}
      <div className="px-3 sm:px-4 py-2.5 border-b border-[#a0fff0]/15 flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-[0.12em]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-[#f59e0b] animate-pulse shrink-0" />
          <span className="text-[#7dff9a] truncate">{telemetry.unit}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[#3de3d0]/90">
          <span>{telemetry.metricA}</span>
          <span className="text-white/30">|</span>
          <span className="text-[#f59e0b]">{telemetry.metricB}</span>
        </div>
      </div>

      {/* Real-time Canvas */}
      <div className="relative w-full h-[250px] sm:h-[320px] md:h-[360px]">
        <canvas
          ref={canvasRef}
          aria-label="Animated construction machinery yard showing Jovoo scissor lift, excavator, bulldozer, and wheel loader operating in real time"
          className="block w-full h-full"
        />
      </div>

      {/* Machine Filter Controls (Mobile-friendly wrap) */}
      <div className="px-3 sm:px-4 py-2.5 border-t border-[#a0fff0]/15 flex flex-wrap items-center gap-1.5 sm:gap-2 bg-[#041016]/80">
        {tabs.map((tab) => {
          const active = focus === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFocus(tab.id)}
              className={`px-2.5 py-1.5 rounded-full text-[9px] sm:text-[10px] tracking-[0.12em] uppercase border transition-colors cursor-pointer ${
                active
                  ? "bg-[#3de3d0]/20 border-[#3de3d0] text-[#7dff9a]"
                  : "bg-transparent border-white/15 text-[#e9fffb]/70 hover:border-[#3de3d0]/60 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
