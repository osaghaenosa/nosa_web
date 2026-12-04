"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const clamp = (v: number, min: number, max: number) =>
  v < min ? min : v > max ? max : v;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
};
const gauss2D = (
  x: number,
  y: number,
  cx: number,
  cy: number,
  sx: number,
  sy: number
) => {
  const dx = (x - cx) / sx;
  const dy = (y - cy) / sy;
  return Math.exp(-0.5 * (dx * dx + dy * dy));
};
const gauss1D = (x: number, cx: number, sx: number) => {
  const dx = (x - cx) / sx;
  return Math.exp(-0.5 * dx * dx);
};

function hash3(x: number, y: number, z: number) {
  const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return h - Math.floor(h);
}

function valueNoise3D(x: number, y: number, z: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uy = fy * fy * (3.0 - 2.0 * fy);
  const uz = fz * fz * (3.0 - 2.0 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;

  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;

  return nxy0 + (nxy1 - nxy0) * uz;
}

function createSilverMaterials() {
  const unifiedBustSilver = new THREE.MeshStandardMaterial({
    color: 0xdce1e8,
    metalness: 0.78,
    roughness: 0.28,
    vertexColors: true,
  });

  const scleraSilver = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    metalness: 0.52,
    roughness: 0.14,
  });

  const irisSilver = new THREE.MeshStandardMaterial({
    color: 0x1c2026,
    metalness: 0.88,
    roughness: 0.12,
  });

  const catchlightSilver = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe2e8f0,
    emissiveIntensity: 0.65,
    metalness: 0.15,
    roughness: 0.08,
  });

  const teethSilver = new THREE.MeshStandardMaterial({
    color: 0xe8edf3,
    metalness: 0.45,
    roughness: 0.2,
  });

  const oralDarkSilver = new THREE.MeshStandardMaterial({
    color: 0x1e2228,
    metalness: 0.4,
    roughness: 0.68,
  });

  return {
    unifiedBustSilver,
    scleraSilver,
    irisSilver,
    catchlightSilver,
    teethSilver,
    oralDarkSilver,
  };
}

function buildUnifiedContinuousBustGeometry() {
  const segU = 148;
  const segV = 148;
  const geo = new THREE.SphereGeometry(1.0, segU, segV);
  const pos = geo.attributes.position;
  const count = pos.count;

  const stride = segU + 1;
  const xs = new Float32Array(count);
  const ys = new Float32Array(count);
  const zs = new Float32Array(count);
  const aos = new Float32Array(count);
  const smoothMasks = new Float32Array(count);

  const vNeckBlend = new Float32Array(segV + 1);
  const vTorsoBlend = new Float32Array(segV + 1);
  const vBaseClose = new Float32Array(segV + 1);
  const vBaseY = new Float32Array(segV + 1);
  const vHeadRxBase = new Float32Array(segV + 1);
  const vHeadRzBase = new Float32Array(segV + 1);
  const vNeckRx = new Float32Array(segV + 1);
  const vNeckRz = new Float32Array(segV + 1);
  const vTorsoRx = new Float32Array(segV + 1);
  const vTorsoRz = new Float32Array(segV + 1);
  const vHeadRegionMask = new Float32Array(segV + 1);

  const yAtNeckStart = Math.cos(Math.PI * 0.84) * 1.08;

  for (let iv = 0; iv <= segV; iv++) {
    const vFrac = iv / segV;
    const neckBlend = smoothstep(0.54, 0.64, vFrac);
    const torsoBlend = smoothstep(0.66, 0.76, vFrac);
    const baseCloseBlend = smoothstep(0.955, 1.0, vFrac);

    let baseY: number;
    if (vFrac <= 0.59) {
      const headAngle = (vFrac / 0.59) * (Math.PI * 0.84);
      baseY = Math.cos(headAngle) * 1.08;
    } else {
      const lowerT = (vFrac - 0.59) / 0.41;
      baseY = lerp(yAtNeckStart, -1.76, Math.pow(lowerT, 0.9));
    }

    const headPolar = clamp(vFrac / 0.57, 0.0, 1.0);
    const headSin = Math.sin(headPolar * Math.PI * 0.86);
    let headRx = 0.745 * headSin;
    let headRz = 0.865 * headSin;

    if (baseY < 0.0 && vFrac < 0.61) {
      const jawT = clamp(-baseY / 0.95, 0.0, 1.0);
      headRx *= 1.0 - 0.255 * Math.pow(jawT, 1.42);
      headRz *= 1.0 - 0.145 * Math.pow(jawT, 1.62);
    } else if (baseY >= 0.0) {
      const upperT = clamp(baseY / 1.08, 0.0, 1.0);
      const templeFull = gauss1D(baseY, 0.35, 0.22) * 0.028;
      headRx *= 1.0 + templeFull - 0.045 * Math.pow(upperT, 2.15);
    }

    const shoulderGrow = smoothstep(0.67, 0.81, vFrac);

    vNeckBlend[iv] = neckBlend;
    vTorsoBlend[iv] = torsoBlend;
    vBaseClose[iv] = baseCloseBlend;
    vBaseY[iv] = baseY;
    vHeadRxBase[iv] = headRx;
    vHeadRzBase[iv] = headRz;
    vNeckRx[iv] = 0.405 + 0.055 * smoothstep(-0.88, -1.16, baseY);
    vNeckRz[iv] = 0.435 + 0.05 * smoothstep(-0.88, -1.16, baseY);
    vTorsoRx[iv] =
      lerp(0.46, 1.66, Math.pow(shoulderGrow, 0.66)) *
      (1.0 - 0.025 * baseCloseBlend);
    vTorsoRz[iv] =
      lerp(0.45, 0.74, Math.pow(shoulderGrow, 0.76)) *
      (1.0 - 0.025 * baseCloseBlend);
    vHeadRegionMask[iv] = 1.0 - smoothstep(0.51, 0.61, vFrac);
  }

  const earTiltCos = Math.cos(0.19);
  const earTiltSin = Math.sin(0.19);

  for (let iv = 0; iv <= segV; iv++) {
    const neckBlend = vNeckBlend[iv];
    const torsoBlend = vTorsoBlend[iv];
    const baseCloseBlend = vBaseClose[iv];
    const baseY = vBaseY[iv];
    const headRxBase = vHeadRxBase[iv];
    const headRzBase = vHeadRzBase[iv];
    const neckRx = vNeckRx[iv];
    const neckRz = vNeckRz[iv];
    const torsoRx = vTorsoRx[iv];
    const torsoRz = vTorsoRz[iv];
    const headRegionMask = vHeadRegionMask[iv];
    const occiputBoost =
      baseY >= 0.0 ? 0.075 * gauss1D(baseY, 0.15, 0.44) : 0.0;

    for (let iu = 0; iu <= segU; iu++) {
      const idx = iv * stride + iu;
      const ox = pos.getX(idx);
      const oz = pos.getZ(idx);

      const horizR = Math.sqrt(ox * ox + oz * oz);
      const cosTheta = horizR > 1e-6 ? ox / horizR : 0.0;
      const sinTheta = horizR > 1e-6 ? oz / horizR : 1.0;

      let headRz = headRzBase;
      if (sinTheta < 0.0 && occiputBoost > 0.0) {
        headRz *= 1.0 + occiputBoost;
      }

      let rx = lerp(headRxBase, neckRx, neckBlend);
      rx = lerp(rx, torsoRx, torsoBlend);

      let rz = lerp(headRz, neckRz, neckBlend);
      rz = lerp(rz, torsoRz, torsoBlend);

      let x = cosTheta * rx;
      let y = baseY;
      let z = sinTheta * rz - 0.08 * neckBlend;

      if (torsoBlend > 0.001) {
        const absXNorm = clamp(Math.abs(x) / 1.64, 0.0, 1.25);
        const innerSlope =
          0.13 * Math.pow(clamp(absXNorm / 0.82, 0.0, 1.0), 1.45);
        const deltoidCap = gauss1D(absXNorm, 0.8, 0.14) * 0.085;
        const outerArmDrop = 0.24 * smoothstep(0.76, 1.02, absXNorm);
        y += (deltoidCap - innerSlope - outerArmDrop) * torsoBlend;

        const shoulderFullness =
          gauss1D(absXNorm, 0.8, 0.16) *
          smoothstep(-1.55, -1.24, y) *
          0.055 *
          torsoBlend;
        z += Math.sign(sinTheta) * shoulderFullness;
      }

      if (baseCloseBlend > 0.001) {
        x *= 1.0 - baseCloseBlend;
        z = lerp(z, -0.08, baseCloseBlend);
        y = lerp(y, -1.76, baseCloseBlend);
      }

      const absX = Math.abs(x);
      const frontMask = smoothstep(-0.05, 0.35, sinTheta) * headRegionMask;

      let ao = 1.0;
      let smoothWeight = 0.58;

      if (headRegionMask > 0.01) {
        const hairlineWave =
          Math.sin(x * 36.0) * 0.004 + Math.cos(x * 74.0) * 0.0025;
        const cornerDrop =
          0.125 * Math.pow(clamp(absX / 0.54, 0.0, 1.25), 3.2);
        const frontHairlineY = 0.558 + hairlineWave - cornerDrop;

        const sideburnBand =
          smoothstep(0.51, 0.585, absX) *
          smoothstep(0.16, 0.03, z) *
          smoothstep(-0.22, -0.08, z);
        const sideburnTipY = -0.035 + 0.08 * smoothstep(-0.04, 0.14, z);
        const sideburnMask =
          sideburnBand * smoothstep(sideburnTipY - 0.022, sideburnTipY + 0.022, y);

        let hairMask = 0.0;
        if (z > 0.05) {
          hairMask = Math.max(
            smoothstep(frontHairlineY - 0.016, frontHairlineY + 0.014, y),
            sideburnMask
          );
        } else {
          const backLimitY = lerp(-0.06, -0.44, smoothstep(0.05, -0.45, z));
          hairMask = Math.max(
            smoothstep(backLimitY - 0.022, backLimitY + 0.02, y),
            sideburnMask
          );
        }

        if (hairMask > 0.001) {
          const coilCoarse = valueNoise3D(x * 60.0, y * 60.0, z * 60.0);
          const coilMed = valueNoise3D(
            x * 130.0 + 4.1,
            y * 130.0 - 2.7,
            z * 130.0 + 1.9
          );
          const coilCluster = coilCoarse * 0.58 + coilMed * 0.42;

          const hairLift = hairMask * (0.019 + coilCluster * 0.014);
          x += cosTheta * hairLift;
          y += Math.max(0.0, y / 1.08) * hairLift * 0.78;
          z += sinTheta * hairLift;

          const hairlineEdgeShadow =
            smoothstep(0.0, 0.35, hairMask) *
            (1.0 - smoothstep(0.35, 0.85, hairMask));
          ao = lerp(
            ao,
            0.54 - 0.13 * (1.0 - coilCluster) - 0.06 * hairlineEdgeShadow,
            hairMask
          );
          smoothWeight = lerp(smoothWeight, 0.05, hairMask);
        }
      }

      if (frontMask > 0.0001) {
        const facePlane = gauss2D(x, y, 0.0, -0.05, 0.59, 0.82) * 0.056;
        z -= facePlane * frontMask;

        const foreheadBoss = gauss2D(x, y, 0.0, 0.41, 0.49, 0.21) * 0.044;
        const browArchY =
          0.184 +
          0.016 * Math.sin(clamp(absX / 0.44, 0.0, 1.0) * Math.PI);
        const browBone =
          gauss1D(y, browArchY, 0.048) * smoothstep(0.59, 0.11, absX) * 0.07;
        const glabellaCrease = gauss2D(x, y, 0.0, 0.18, 0.038, 0.05) * 0.015;

        const browHairMask =
          gauss1D(y, browArchY + 0.004, 0.018) *
          smoothstep(0.112, 0.152, absX) *
          smoothstep(0.435, 0.365, absX) *
          frontMask;
        const browHairGrain =
          browHairMask > 0.005
            ? valueNoise3D(x * 145.0, y * 145.0, z * 145.0)
            : 0.5;
        const browHairRelief = browHairMask * (0.009 + browHairGrain * 0.0045);

        z +=
          (foreheadBoss + browBone - glabellaCrease + browHairRelief) *
          frontMask;
        ao = lerp(ao, 0.65, browHairMask * 0.88);
        ao -= glabellaCrease * 2.4 * frontMask;

        const templeDip = gauss2D(absX, y, 0.62, 0.2, 0.1, 0.2) * 0.028;
        x -= Math.sign(x) * templeDip * frontMask;

        const eyeCX = 0.28;
        const eyeCY = 0.088;
        const orbitDepth =
          gauss2D(absX, y, eyeCX, eyeCY + 0.006, 0.142, 0.068) * 0.086;
        const medialDepth =
          gauss2D(absX, y, 0.154, eyeCY + 0.004, 0.06, 0.05) * 0.048;
        z -= (orbitDepth + medialDepth) * frontMask;
        ao -= (orbitDepth * 1.65 + medialDepth * 1.85) * frontMask;

        const eyeDx = (absX - eyeCX) / 0.116;
        if (Math.abs(eyeDx) < 1.18) {
          const horizEnv = Math.cos(clamp(eyeDx, -1.0, 1.0) * Math.PI * 0.5);
          const fissureCenterY = eyeCY + 0.005 * eyeDx;
          const halfAperture = 0.024 * Math.pow(horizEnv, 0.85);

          const upperLidEdgeY = fissureCenterY + halfAperture;
          const upperLidRim =
            gauss1D(y, upperLidEdgeY + 0.006, 0.011) * horizEnv * 0.032;
          const upperCreaseY = upperLidEdgeY + 0.024 * horizEnv + 0.006;
          const upperCrease =
            gauss1D(y, upperCreaseY, 0.008) * horizEnv * 0.019;

          const lowerLidEdgeY = fissureCenterY - halfAperture;
          const lowerLidRim =
            gauss1D(y, lowerLidEdgeY - 0.006, 0.011) * horizEnv * 0.024;
          const infraOrbitalCrease =
            gauss1D(y, lowerLidEdgeY - 0.032, 0.016) * horizEnv * 0.012;

          const apertureMask =
            gauss1D(y, fissureCenterY, Math.max(0.004, halfAperture * 0.72)) *
            smoothstep(1.05, 0.75, Math.abs(eyeDx));
          const eyeSlitRecess = apertureMask * 0.088;

          z +=
            (upperLidRim +
              lowerLidRim -
              upperCrease -
              infraOrbitalCrease -
              eyeSlitRecess) *
            frontMask;
          ao -= (upperCrease * 6.5 + eyeSlitRecess * 4.5) * frontMask;
          smoothWeight = lerp(smoothWeight, 0.1, apertureMask * frontMask);
        }

        const bridgeSpan =
          smoothstep(-0.11, 0.01, y) * smoothstep(0.175, 0.055, y);
        const bridgeSigma = 0.075 - 0.012 * smoothstep(0.0, 0.12, y);
        const nasalDorsum = bridgeSpan * gauss1D(x, 0.0, bridgeSigma) * 0.108;

        const nasalTip = gauss2D(x, y, 0.0, -0.116, 0.085, 0.066) * 0.18;
        const tipLobule = gauss2D(x, y, 0.0, -0.122, 0.056, 0.046) * 0.036;

        const alarWing = gauss2D(absX, y, 0.126, -0.132, 0.063, 0.046) * 0.134;
        const alarGroove =
          gauss2D(absX, y, 0.186, -0.124, 0.024, 0.056) * 0.039;

        const columella = gauss2D(x, y, 0.0, -0.164, 0.025, 0.032) * 0.07;
        const nostrilHole =
          gauss2D(absX, y, 0.079, -0.164, 0.035, 0.022) * 0.094;

        z +=
          (nasalDorsum +
            nasalTip +
            tipLobule +
            alarWing +
            columella -
            alarGroove -
            nostrilHole) *
          frontMask;
        x +=
          Math.sign(x) *
          gauss2D(absX, y, 0.126, -0.134, 0.064, 0.046) *
          0.028 *
          frontMask;
        ao -= (alarGroove * 4.2 + nostrilHole * 6.8) * frontMask;

        const malarCheek =
          gauss2D(absX, y, 0.372, -0.072, 0.162, 0.128) * 0.066;
        const buccalCheek =
          gauss2D(absX, y, 0.33, -0.335, 0.15, 0.175) * 0.03;

        const nlfX = 0.194 + 0.115 * smoothstep(-0.14, -0.44, y);
        const nlfCrease =
          gauss1D(absX, nlfX, 0.024) *
          smoothstep(-0.48, -0.34, y) *
          smoothstep(-0.11, -0.2, y) *
          0.022;
        const nlfMound =
          gauss1D(absX, nlfX + 0.044, 0.044) *
          smoothstep(-0.48, -0.34, y) *
          smoothstep(-0.11, -0.2, y) *
          0.024;

        const upperLipBase = gauss2D(x, y, 0.0, -0.262, 0.215, 0.072) * 0.056;
        const philtrumDimple =
          gauss2D(x, y, 0.0, -0.244, 0.03, 0.046) * 0.02;
        const philtrumColumn =
          gauss2D(absX, y, 0.042, -0.248, 0.02, 0.044) * 0.013;

        const mustacheMask =
          gauss1D(y, -0.268, 0.018) *
          smoothstep(0.22, 0.05, absX) *
          smoothstep(0.012, 0.042, absX) *
          frontMask;
        const mustacheGrain =
          mustacheMask > 0.005
            ? valueNoise3D(x * 165.0, y * 165.0, z * 165.0)
            : 0.5;
        const mustacheRelief = mustacheMask * (0.003 + mustacheGrain * 0.002);

        z +=
          (malarCheek +
            buccalCheek +
            nlfMound -
            nlfCrease +
            upperLipBase -
            philtrumDimple +
            philtrumColumn +
            mustacheRelief) *
          frontMask;
        ao -= nlfCrease * 5.0 * frontMask + mustacheMask * 0.09;

        const mouthSpan = smoothstep(0.275, 0.0, absX);
        const mouthWidthRatio = clamp(absX / 0.245, 0.0, 1.0);
        const smileLineY = -0.374 + 0.028 * mouthWidthRatio * mouthWidthRatio;

        const upperArchY =
          smileLineY +
          0.046 *
            Math.sqrt(clamp(1.0 - Math.pow(absX / 0.252, 2.0), 0.0, 1.0));
        const upperLipBody = gauss1D(y, upperArchY, 0.028) * mouthSpan * 0.098;
        const cupidsBowPeak =
          gauss2D(absX, y, 0.042, upperArchY + 0.008, 0.028, 0.015) * 0.018;
        const upperVermilionRidge =
          gauss1D(y, upperArchY + 0.016, 0.009) *
          smoothstep(0.22, 0.02, absX) *
          0.014;

        const lowerArchY =
          smileLineY -
          0.054 *
            Math.sqrt(clamp(1.0 - Math.pow(absX / 0.245, 2.0), 0.0, 1.0));
        const lowerLipBody =
          gauss1D(y, lowerArchY, 0.038) *
          smoothstep(0.252, 0.0, absX) *
          0.118;
        const lowerLipHighlight =
          gauss2D(x, y, 0.0, lowerArchY - 0.004, 0.11, 0.022) * 0.016;

        const openHeight =
          0.036 *
          Math.sqrt(clamp(1.0 - Math.pow(absX / 0.228, 2.0), 0.0, 1.0));
        const oralApertureMask =
          gauss1D(y, smileLineY - 0.003, Math.max(0.005, openHeight)) *
          smoothstep(0.232, 0.155, absX);
        const oralCavityDepth = oralApertureMask * 0.185;

        const cornerDimple =
          gauss2D(absX, y, 0.252, -0.346, 0.03, 0.03) * 0.04;

        z +=
          (upperLipBody +
            cupidsBowPeak +
            upperVermilionRidge +
            lowerLipBody +
            lowerLipHighlight -
            oralCavityDepth -
            cornerDimple) *
          frontMask;

        ao -= (oralApertureMask * 0.62 + cornerDimple * 4.5) * frontMask;
        smoothWeight = lerp(smoothWeight, 0.08, oralApertureMask * frontMask);

        const labiomentalDip =
          gauss2D(x, y, 0.0, -0.502, 0.14, 0.034) * 0.036;
        const chinBoss = gauss2D(x, y, 0.0, -0.632, 0.148, 0.092) * 0.076;
        const jawCorner =
          gauss2D(absX, y, 0.425, -0.475, 0.11, 0.172) * 0.022;
        z += (chinBoss + jawCorner - labiomentalDip) * frontMask;
        ao -= labiomentalDip * 3.5 * frontMask;
      }

      if (headRegionMask > 0.05 && absX > 0.5) {
        const relY = y - -0.045;
        const relZ = z - -0.072;
        const uEarY = relY * earTiltCos + relZ * earTiltSin;
        const uEarZ = -relY * earTiltSin + relZ * earTiltCos;

        const earNormY = uEarY / 0.275;
        const earNormZ = uEarZ / 0.155;
        const earEllip = Math.sqrt(earNormY * earNormY + earNormZ * earNormZ);

        if (earEllip < 1.38) {
          const posteriorFlare = smoothstep(0.11, -0.14, uEarZ);
          const pinnaBase =
            smoothstep(1.32, 0.72, earEllip) *
            headRegionMask *
            (0.042 + 0.052 * posteriorFlare);

          const helixArcMask =
            smoothstep(-0.78, -0.25, earNormY) *
            smoothstep(0.88, -0.15, earNormZ);
          const helixRim =
            gauss1D(earEllip, 0.86, 0.11) * helixArcMask * 0.054;
          const scaphaGroove =
            gauss1D(earEllip, 0.68, 0.09) * helixArcMask * 0.028;

          const antihelixArch =
            gauss1D(earEllip, 0.5, 0.1) *
            smoothstep(-0.45, 0.15, earNormY) *
            smoothstep(0.45, -0.35, earNormZ) *
            0.036;

          const conchaBowl =
            gauss2D(uEarY, uEarZ, -0.015, -0.018, 0.092, 0.058) * 0.058;
          const earCanalPit =
            gauss2D(uEarY, uEarZ, -0.022, 0.018, 0.032, 0.024) * 0.036;

          const tragus =
            gauss2D(uEarY, uEarZ, -0.028, 0.068, 0.032, 0.026) * 0.034;
          const antitragus =
            gauss2D(uEarY, uEarZ, -0.115, 0.005, 0.03, 0.026) * 0.024;
          const intertragicNotch =
            gauss2D(uEarY, uEarZ, -0.088, 0.042, 0.022, 0.02) * 0.022;
          const lobe =
            gauss2D(uEarY, uEarZ, -0.215, 0.008, 0.064, 0.058) * 0.046;

          const earLatDisp =
            pinnaBase +
            helixRim -
            scaphaGroove +
            antihelixArch -
            conchaBowl -
            earCanalPit +
            tragus +
            antitragus -
            intertragicNotch +
            lobe;

          x += Math.sign(x) * earLatDisp * headRegionMask;
          z -=
            posteriorFlare *
            smoothstep(1.18, 0.72, earEllip) *
            0.024 *
            headRegionMask;

          ao -=
            (conchaBowl * 5.2 +
              scaphaGroove * 4.5 +
              earCanalPit * 6.0 +
              intertragicNotch * 3.5) *
            headRegionMask;
          smoothWeight = lerp(
            smoothWeight,
            0.12,
            smoothstep(1.25, 0.65, earEllip) * headRegionMask
          );
        }
      }

      if (neckBlend > 0.05 && torsoBlend < 0.95) {
        const neckMask = neckBlend * (1.0 - torsoBlend);
        const scmX = 0.24 - 0.12 * smoothstep(-0.75, -1.18, y);
        const scmRidge =
          gauss1D(absX, scmX, 0.06) *
          smoothstep(-0.15, 0.35, sinTheta) *
          0.024 *
          neckMask;
        const jugularNotch =
          gauss2D(x, y, 0.0, -1.16, 0.085, 0.085) *
          smoothstep(0.1, 0.5, sinTheta) *
          0.042 *
          neckMask;
        x += Math.sign(x) * scmRidge * 0.45;
        z += scmRidge - jugularNotch;
        ao -= 0.14 * neckMask + jugularNotch * 2.5;
      }

      if (torsoBlend > 0.01) {
        const frontTorsoMask = smoothstep(-0.1, 0.35, sinTheta) * torsoBlend;

        const vNeckMask =
          smoothstep(0.32, 0.0, absX) *
          smoothstep(-1.42, -1.16, y) *
          smoothstep(-1.02, -1.16, y) *
          frontTorsoMask;
        z -= vNeckMask * 0.078;
        ao -= vNeckMask * 0.28;

        const collarXIn =
          smoothstep(0.025, 0.085, absX) * smoothstep(0.72, 0.56, absX);
        const collarTopEdge =
          -1.11 - 0.15 * Math.pow(clamp(absX / 0.65, 0.0, 1.0), 1.3);
        const lapelPointDip = gauss1D(absX, 0.46, 0.14) * 0.065;
        const collarBotEdge =
          -1.43 -
          lapelPointDip +
          0.09 * Math.pow(clamp(absX / 0.65, 0.0, 1.0), 1.65);
        const collarYIn =
          smoothstep(collarTopEdge + 0.03, collarTopEdge - 0.03, y) *
          smoothstep(collarBotEdge - 0.035, collarBotEdge + 0.03, y);
        const collarFlapMask = collarXIn * collarYIn * frontTorsoMask;

        const underCollarCrease =
          collarXIn * gauss1D(y, collarBotEdge - 0.02, 0.019) * frontTorsoMask;
        const centerCollarSplit =
          gauss1D(x, 0.0, 0.024) *
          smoothstep(-1.44, -1.34, y) *
          smoothstep(-1.14, -1.22, y) *
          frontTorsoMask;

        const chestSeamSpan =
          smoothstep(-1.76, -1.58, y) *
          smoothstep(-1.14, -1.32, y) *
          frontTorsoMask;
        const chestSeamFold = gauss1D(absX, 0.78, 0.032) * chestSeamSpan;
        const chestSeamRidge = gauss1D(absX, 0.84, 0.045) * chestSeamSpan;

        if (
          collarFlapMask > 0.001 ||
          underCollarCrease > 0.001 ||
          chestSeamFold > 0.001
        ) {
          const collarLift =
            collarFlapMask * 0.072 -
            underCollarCrease * 0.026 -
            centerCollarSplit * 0.034;
          z += collarLift + chestSeamRidge * 0.026 - chestSeamFold * 0.022;
          y += collarFlapMask * 0.012;
          ao -=
            underCollarCrease * 0.4 +
            centerCollarSplit * 0.3 +
            chestSeamFold * 0.24;
          smoothWeight = lerp(
            smoothWeight,
            0.15,
            clamp(collarFlapMask + underCollarCrease + chestSeamFold, 0, 1)
          );
        }

        const zipZoneY =
          smoothstep(-1.34, -1.4, y) *
          smoothstep(-1.77, -1.73, y) *
          frontTorsoMask;
        if (zipZoneY > 0.001) {
          const zipPlacket = gauss1D(x, 0.0, 0.034) * zipZoneY;
          const zipGroove = gauss1D(x, 0.0, 0.012) * zipZoneY;
          const toothPhase = y * 165.0;
          const leftTooth =
            gauss1D(x, -0.007, 0.0055) *
            Math.max(0, Math.sin(toothPhase)) *
            zipZoneY;
          const rightTooth =
            gauss1D(x, 0.007, 0.0055) *
            Math.max(0, Math.sin(toothPhase + Math.PI)) *
            zipZoneY;
          const zipSlider = gauss2D(x, y, 0.0, -1.43, 0.018, 0.022) * zipZoneY;
          const zipPull = gauss2D(x, y, 0.0, -1.485, 0.013, 0.034) * zipZoneY;

          z +=
            zipPlacket * 0.014 -
            zipGroove * 0.016 +
            (leftTooth + rightTooth) * 0.012 +
            zipSlider * 0.024 +
            zipPull * 0.018;
          ao -= zipGroove * 0.34;
          ao += (leftTooth + rightTooth + zipSlider) * 0.14;
          smoothWeight = lerp(smoothWeight, 0.1, zipPlacket);
        }

        const quiltRegion =
          torsoBlend *
          (1.0 - collarFlapMask * 0.55) *
          (1.0 - gauss1D(x, 0.0, 0.045) * zipZoneY);
        if (quiltRegion > 0.01) {
          const qScale = 16.5;
          const qA = Math.sin(
            x * qScale + Math.sin(y * qScale * 0.65) * 1.05
          );
          const qB = Math.cos(
            y * qScale + Math.cos(z * qScale * 0.75) * 1.05
          );
          const cellPattern = Math.abs(qA * qB);
          const quiltRelief = quiltRegion * (cellPattern * 0.011 - 0.0035);

          x += cosTheta * quiltRelief;
          z += sinTheta * quiltRelief;
          ao -= (1.0 - cellPattern) * 0.085 * quiltRegion;
        }
      }

      const microGrain =
        (valueNoise3D(x * 20.0, y * 20.0, z * 20.0) - 0.5) * 0.0012;
      x += cosTheta * microGrain;
      z += sinTheta * microGrain;

      xs[idx] = x;
      ys[idx] = y;
      zs[idx] = z;
      aos[idx] = clamp(ao, 0.25, 1.08);
      smoothMasks[idx] = smoothWeight;
    }
  }

  const tmpX = new Float32Array(count);
  const tmpY = new Float32Array(count);
  const tmpZ = new Float32Array(count);

  for (let iv = 1; iv < segV; iv++) {
    for (let iu = 0; iu <= segU; iu++) {
      const idx = iv * stride + iu;
      const w = smoothMasks[idx] * 0.42;
      if (w <= 0.001) {
        tmpX[idx] = xs[idx];
        tmpY[idx] = ys[idx];
        tmpZ[idx] = zs[idx];
        continue;
      }

      const iuLeft = iu === 0 ? segU - 1 : iu - 1;
      const iuRight = iu === segU ? 1 : iu + 1;

      const nTop = (iv - 1) * stride + iu;
      const nBot = (iv + 1) * stride + iu;
      const nLeft = iv * stride + iuLeft;
      const nRight = iv * stride + iuRight;

      const avgX = 0.25 * (xs[nTop] + xs[nBot] + xs[nLeft] + xs[nRight]);
      const avgY = 0.25 * (ys[nTop] + ys[nBot] + ys[nLeft] + ys[nRight]);
      const avgZ = 0.25 * (zs[nTop] + zs[nBot] + zs[nLeft] + zs[nRight]);

      tmpX[idx] = lerp(xs[idx], avgX, w);
      tmpY[idx] = lerp(ys[idx], avgY, w);
      tmpZ[idx] = lerp(zs[idx], avgZ, w);
    }
  }
  for (let iu = 0; iu <= segU; iu++) {
    const topIdx = iu;
    const botIdx = segV * stride + iu;
    tmpX[topIdx] = xs[topIdx];
    tmpY[topIdx] = ys[topIdx];
    tmpZ[topIdx] = zs[topIdx];
    tmpX[botIdx] = xs[botIdx];
    tmpY[botIdx] = ys[botIdx];
    tmpZ[botIdx] = zs[botIdx];
  }
  xs.set(tmpX);
  ys.set(tmpY);
  zs.set(tmpZ);

  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos.setXYZ(i, xs[i], ys[i], zs[i]);
    const c = aos[i];
    colors[i * 3] = c;
    colors[i * 3 + 1] = c;
    colors[i * 3 + 2] = c;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildRecessedEyeballs(
  materials: ReturnType<typeof createSilverMaterials>
) {
  const eyesGroup = new THREE.Group();
  const eyeX = 0.28;
  const eyeY = 0.088;
  const eyeZ = 0.72;

  [-1, 1].forEach((side) => {
    const singleEye = new THREE.Group();
    singleEye.position.set(side * eyeX, eyeY, eyeZ);
    singleEye.rotation.y = side * 0.06;
    singleEye.rotation.x = 0.02;

    const ballGeo = new THREE.SphereGeometry(0.112, 32, 32);
    singleEye.add(new THREE.Mesh(ballGeo, materials.scleraSilver));

    const irisGeo = new THREE.SphereGeometry(
      0.052,
      24,
      18,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.4
    );
    irisGeo.rotateX(Math.PI * 0.5);
    const iris = new THREE.Mesh(irisGeo, materials.irisSilver);
    iris.position.set(-side * 0.004, 0.002, 0.082);
    iris.scale.set(1.0, 1.0, 0.68);
    singleEye.add(iris);

    const pupilGeo = new THREE.SphereGeometry(
      0.022,
      18,
      12,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.34
    );
    pupilGeo.rotateX(Math.PI * 0.5);
    const pupil = new THREE.Mesh(pupilGeo, materials.oralDarkSilver);
    pupil.position.set(-side * 0.004, 0.002, 0.106);
    pupil.scale.set(1.0, 1.0, 0.45);
    singleEye.add(pupil);

    const catchlightGeo = new THREE.SphereGeometry(0.0075, 12, 12);
    const catchlight = new THREE.Mesh(
      catchlightGeo,
      materials.catchlightSilver
    );
    catchlight.position.set(-side * 0.004 - 0.013, 0.011, 0.115);
    singleEye.add(catchlight);

    eyesGroup.add(singleEye);
  });

  return eyesGroup;
}

function buildRecessedDentalArch(
  materials: ReturnType<typeof createSilverMaterials>
) {
  const dentalGroup = new THREE.Group();

  const cavityGeo = new THREE.SphereGeometry(0.21, 24, 18);
  cavityGeo.scale(1.02, 0.36, 0.55);
  const cavity = new THREE.Mesh(cavityGeo, materials.oralDarkSilver);
  cavity.position.set(0.0, -0.374, 0.675);
  dentalGroup.add(cavity);

  function createToothCrown(width: number, height: number, depth: number) {
    const tGeo = new THREE.BoxGeometry(width, height, depth, 5, 6, 5);
    const tPos = tGeo.attributes.position;
    for (let i = 0; i < tPos.count; i++) {
      let tx = tPos.getX(i);
      const ty = tPos.getY(i);
      let tz = tPos.getZ(i);
      const nx = tx / (width * 0.5);
      const ny = ty / (height * 0.5);
      const roundZ =
        Math.cos(nx * Math.PI * 0.38) * Math.cos(ny * Math.PI * 0.35);
      if (tz > 0) {
        tz *= 0.76 + 0.34 * roundZ;
      }
      tx *= 1.0 - 0.14 * Math.pow(Math.abs(ny), 2.5);
      tPos.setXYZ(i, tx, ty, tz);
    }
    tGeo.computeVertexNormals();
    return new THREE.Mesh(tGeo, materials.teethSilver);
  }

  const upperSpecs = [
    { x: -0.0225, y: -0.354, z: 0.774, w: 0.034, h: 0.042, d: 0.022, ry: -0.1 },
    { x: 0.0225, y: -0.354, z: 0.774, w: 0.034, h: 0.042, d: 0.022, ry: 0.1 },
    { x: -0.055, y: -0.353, z: 0.764, w: 0.028, h: 0.038, d: 0.02, ry: -0.28 },
    { x: 0.055, y: -0.353, z: 0.764, w: 0.028, h: 0.038, d: 0.02, ry: 0.28 },
    { x: -0.087, y: -0.352, z: 0.748, w: 0.029, h: 0.04, d: 0.022, ry: -0.48 },
    { x: 0.087, y: -0.352, z: 0.748, w: 0.029, h: 0.04, d: 0.022, ry: 0.48 },
    { x: -0.118, y: -0.35, z: 0.726, w: 0.028, h: 0.036, d: 0.022, ry: -0.68 },
    { x: 0.118, y: -0.35, z: 0.726, w: 0.028, h: 0.036, d: 0.022, ry: 0.68 },
  ];

  upperSpecs.forEach((s) => {
    const tooth = createToothCrown(s.w, s.h, s.d);
    tooth.position.set(s.x, s.y, s.z);
    tooth.rotation.y = s.ry;
    tooth.rotation.x = 0.06;
    dentalGroup.add(tooth);
  });

  const lowerSpecs = [
    { x: -0.014, y: -0.388, z: 0.765, w: 0.024, h: 0.032, d: 0.018, ry: -0.08 },
    { x: 0.014, y: -0.388, z: 0.765, w: 0.024, h: 0.032, d: 0.018, ry: 0.08 },
    { x: -0.041, y: -0.387, z: 0.758, w: 0.025, h: 0.033, d: 0.018, ry: -0.24 },
    { x: 0.041, y: -0.387, z: 0.758, w: 0.025, h: 0.033, d: 0.018, ry: 0.24 },
    { x: -0.07, y: -0.385, z: 0.744, w: 0.026, h: 0.035, d: 0.02, ry: -0.44 },
    { x: 0.07, y: -0.385, z: 0.744, w: 0.026, h: 0.035, d: 0.02, ry: 0.44 },
    { x: -0.098, y: -0.382, z: 0.724, w: 0.026, h: 0.032, d: 0.02, ry: -0.64 },
    { x: 0.098, y: -0.382, z: 0.724, w: 0.026, h: 0.032, d: 0.02, ry: 0.64 },
  ];

  lowerSpecs.forEach((s) => {
    const tooth = createToothCrown(s.w, s.h, s.d);
    tooth.position.set(s.x, s.y, s.z);
    tooth.rotation.y = s.ry;
    tooth.rotation.x = -0.05;
    dentalGroup.add(tooth);
  });

  return dentalGroup;
}

/**
 * Builds 3D Animated Construction Machinery Operating Around the Metallic Bust:
 * 1. Jovoo Aerial Scissor Lift with real articulated X-scissor arms + rising platform + welding sparks
 * 2. Hydraulic Tracked Excavator with rotating house + articulated boom/stick/bucket
 * 3. Overhead Tower Crane with slewing jib + sliding trolley + suspended steel beam
 * 4. Scaffolding Truss + Base Orbital Construction Ring
 */
function build3DConstructionRig() {
  const rig = new THREE.Group();

  const amberMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.45,
    roughness: 0.35,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x181c22,
    metalness: 0.75,
    roughness: 0.4,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.92,
    roughness: 0.14,
  });
  const tealWireMat = new THREE.MeshBasicMaterial({
    color: 0x3de3d0,
    transparent: true,
    opacity: 0.45,
  });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

  // 1. Orbital Base Platform Ring + Scaffolding Frame around Bust Base
  const ringGeo = new THREE.RingGeometry(1.75, 2.02, 72);
  ringGeo.rotateX(-Math.PI * 0.5);
  const ringMesh = new THREE.Mesh(ringGeo, tealWireMat);
  ringMesh.position.y = -1.78;
  rig.add(ringMesh);

  const outerRingGeo = new THREE.TorusGeometry(2.04, 0.015, 8, 96);
  outerRingGeo.rotateX(Math.PI * 0.5);
  const outerRing = new THREE.Mesh(outerRingGeo, darkSteelMat);
  outerRing.position.y = -1.78;
  rig.add(outerRing);

  // Scaffolding tower beside right shoulder
  const scaffGroup = new THREE.Group();
  scaffGroup.position.set(1.58, -1.78, 0.25);
  const poleGeo = new THREE.CylinderGeometry(0.016, 0.016, 2.25, 8);
  const poleCoords = [
    [-0.22, -0.22],
    [0.22, -0.22],
    [-0.22, 0.22],
    [0.22, 0.22],
  ];
  poleCoords.forEach(([px, pz]) => {
    const p = new THREE.Mesh(poleGeo, chromeMat);
    p.position.set(px, 1.125, pz);
    scaffGroup.add(p);
  });
  [0.65, 1.35, 2.05].forEach((py) => {
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.025, 0.5),
      darkSteelMat
    );
    deck.position.y = py;
    scaffGroup.add(deck);
  });
  rig.add(scaffGroup);

  // 2. 3D JOVOO SCISSOR LIFT (Left shoulder side, articulated scissor pantograph!)
  const jovooGroup = new THREE.Group();
  jovooGroup.position.set(-1.55, -1.78, 0.42);
  jovooGroup.rotation.y = 0.38;

  const liftBase = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.09, 0.3),
    amberMat
  );
  liftBase.position.y = 0.07;
  jovooGroup.add(liftBase);

  const wheelGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.05, 14);
  wheelGeo.rotateX(Math.PI * 0.5);
  [
    [-0.17, 0.055, 0.16],
    [0.17, 0.055, 0.16],
    [-0.17, 0.055, -0.16],
    [0.17, 0.055, -0.16],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wheelGeo, darkSteelMat);
    w.position.set(wx, wy, wz);
    jovooGroup.add(w);
  });

  // Articulated 3-stage X-scissor arms
  const scissorStages: { a: THREE.Mesh; b: THREE.Mesh }[] = [];
  const armGeo = new THREE.BoxGeometry(0.36, 0.022, 0.022);
  for (let s = 0; s < 3; s++) {
    const a = new THREE.Mesh(armGeo, chromeMat);
    const b = new THREE.Mesh(armGeo, darkSteelMat);
    a.position.z = 0.09;
    b.position.z = -0.09;
    jovooGroup.add(a, b);
    scissorStages.push({ a, b });
  }

  const liftBasket = new THREE.Group();
  const basketFloor = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.04, 0.34),
    amberMat
  );
  liftBasket.add(basketFloor);
  const railMat = chromeMat;
  const railGeoLong = new THREE.BoxGeometry(0.5, 0.015, 0.015);
  const railGeoShort = new THREE.BoxGeometry(0.015, 0.015, 0.34);
  [
    [0, 0.16, 0.16],
    [0, 0.16, -0.16],
  ].forEach(([rx, ry, rz]) => {
    const r = new THREE.Mesh(railGeoLong, railMat);
    r.position.set(rx, ry, rz);
    liftBasket.add(r);
  });
  [
    [-0.24, 0.16, 0],
    [0.24, 0.16, 0],
  ].forEach(([rx, ry, rz]) => {
    const r = new THREE.Mesh(railGeoShort, railMat);
    r.position.set(rx, ry, rz);
    liftBasket.add(r);
  });
  const liftBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 10, 10),
    beaconMat
  );
  liftBeacon.position.set(0.2, 0.2, 0.14);
  liftBasket.add(liftBeacon);
  jovooGroup.add(liftBasket);
  rig.add(jovooGroup);

  // 3. 3D ARTICULATED EXCAVATOR (Front-right lower deck)
  const excGroup = new THREE.Group();
  excGroup.position.set(1.38, -1.78, 0.95);
  excGroup.rotation.y = -0.75;

  const trackGeo = new THREE.BoxGeometry(0.52, 0.08, 0.11);
  const trackL = new THREE.Mesh(trackGeo, darkSteelMat);
  trackL.position.set(0, 0.04, 0.14);
  const trackR = new THREE.Mesh(trackGeo, darkSteelMat);
  trackR.position.set(0, 0.04, -0.14);
  excGroup.add(trackL, trackR);

  const excHouse = new THREE.Group();
  excHouse.position.y = 0.14;
  const cabBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.16, 0.26),
    amberMat
  );
  cabBody.position.set(-0.04, 0.08, 0);
  const cabGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.14, 0.14),
    tealWireMat
  );
  cabGlass.position.set(0.05, 0.18, 0.05);
  excHouse.add(cabBody, cabGlass);

  const boomPivot = new THREE.Group();
  boomPivot.position.set(0.12, 0.1, 0);
  const boomMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.055, 0.055),
    amberMat
  );
  boomMesh.position.set(0.2, 0, 0);
  boomPivot.add(boomMesh);

  const stickPivot = new THREE.Group();
  stickPivot.position.set(0.4, 0, 0);
  const stickMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.042, 0.042),
    chromeMat
  );
  stickMesh.position.set(0.15, 0, 0);
  stickPivot.add(stickMesh);

  const bucketPivot = new THREE.Group();
  bucketPivot.position.set(0.3, 0, 0);
  const bucketMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.09, 0.11),
    darkSteelMat
  );
  bucketMesh.position.set(0.05, -0.02, 0);
  bucketPivot.add(bucketMesh);

  stickPivot.add(bucketPivot);
  boomPivot.add(stickPivot);
  excHouse.add(boomPivot);
  excGroup.add(excHouse);
  rig.add(excGroup);

  // 4. 3D TOWER CRANE (Overhead behind bust)
  const craneGroup = new THREE.Group();
  craneGroup.position.set(-1.32, -1.78, -0.95);
  const mast = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 3.35, 0.12),
    amberMat
  );
  mast.position.y = 1.675;
  craneGroup.add(mast);

  const jibPivot = new THREE.Group();
  jibPivot.position.y = 3.32;
  const jibBeam = new THREE.Mesh(
    new THREE.BoxGeometry(2.65, 0.08, 0.08),
    amberMat
  );
  jibBeam.position.x = 0.72;
  const counterWeight = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.18, 0.16),
    darkSteelMat
  );
  counterWeight.position.x = -0.45;
  jibPivot.add(jibBeam, counterWeight);

  const trolley = new THREE.Group();
  trolley.position.set(1.2, -0.06, 0);
  const trolleyBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.06, 0.12),
    chromeMat
  );
  const cable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, 0.85, 6),
    chromeMat
  );
  cable.position.y = -0.45;
  const suspendedGirder = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.045, 0.055),
    tealWireMat
  );
  suspendedGirder.position.y = -0.88;
  trolley.add(trolleyBox, cable, suspendedGirder);
  jibPivot.add(trolley);
  craneGroup.add(jibPivot);
  rig.add(craneGroup);

  // 5. Welding Sparks Emitter near Jovoo Lift Basket
  const sparkCount = 48;
  const sparkPos = new Float32Array(sparkCount * 3);
  const sparkVel = Array.from({ length: sparkCount }, () => ({
    vx: (Math.random() - 0.3) * 0.025,
    vy: Math.random() * 0.03,
    vz: (Math.random() - 0.5) * 0.025,
    life: Math.random(),
  }));
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = new THREE.PointsMaterial({
    color: 0xfbbf24,
    size: 0.04,
    transparent: true,
    opacity: 0.9,
  });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  rig.add(sparks);

  return {
    rig,
    update(t: number) {
      // Animate Jovoo Scissor Lift rising & lowering smoothly
      const liftNorm = 0.5 + 0.5 * Math.sin(t * 0.85);
      const stageSpan = 0.18 + liftNorm * 0.24;
      const armAngle = Math.asin(clamp(stageSpan / 0.36, 0.15, 0.92));
      scissorStages.forEach((st, idx) => {
        const yCenter = 0.12 + stageSpan * (idx + 0.5);
        st.a.position.y = yCenter;
        st.b.position.y = yCenter;
        st.a.rotation.z = armAngle;
        st.b.rotation.z = -armAngle;
      });
      const basketY = 0.14 + stageSpan * 3;
      liftBasket.position.y = basketY;
      liftBeacon.visible = Math.sin(t * 9) > 0;

      // Update sparks around Jovoo basket
      const posAttr = sparkGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < sparkCount; i++) {
        const v = sparkVel[i];
        v.life += 0.035;
        if (v.life >= 1) {
          v.life = 0;
          posAttr.setXYZ(
            i,
            -1.42 + (Math.random() - 0.5) * 0.08,
            -1.78 + basketY + 0.18,
            0.35 + (Math.random() - 0.5) * 0.08
          );
          v.vx = (Math.random() - 0.2) * 0.022;
          v.vy = 0.015 + Math.random() * 0.025;
          v.vz = (Math.random() - 0.5) * 0.022;
        } else {
          const cx = posAttr.getX(i) + v.vx;
          const cy = posAttr.getY(i) + v.vy;
          const cz = posAttr.getZ(i) + v.vz;
          v.vy -= 0.0018;
          posAttr.setXYZ(i, cx, cy, cz);
        }
      }
      posAttr.needsUpdate = true;

      // Animate Articulated Excavator digging/swinging
      excHouse.rotation.y = Math.sin(t * 0.55) * 0.55;
      boomPivot.rotation.z = 0.45 + Math.sin(t * 1.1) * 0.34;
      stickPivot.rotation.z = -0.85 - Math.cos(t * 1.1) * 0.42;
      bucketPivot.rotation.z = -0.65 + Math.sin(t * 1.1 + 0.8) * 0.55;

      // Animate Tower Crane slewing & trolley moving
      jibPivot.rotation.y = Math.sin(t * 0.28) * 0.75 + 0.2;
      trolley.position.x = 1.15 + Math.sin(t * 0.5) * 0.48;
      suspendedGirder.rotation.y = Math.sin(t * 0.9) * 0.18;
    },
  };
}

export function BustConstructionScene() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [wireframe, setWireframe] = useState(false);
  const [paused, setPaused] = useState(false);
  const controlsRef = useRef<{
    setWireframe: (v: boolean) => void;
    setPaused: (v: boolean) => void;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "default",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    container.appendChild(renderer.domElement);

    // 5-Light Monochromatic Studio Rig + subtle cyber rim tint
    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x16242b, 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(-2.2, 3.0, 3.8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xbefcf5, 0.95);
    fillLight.position.set(2.8, 1.0, 3.0);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x3de3d0, 1.65);
    rimLight.position.set(0.6, 2.4, -3.5);
    scene.add(rimLight);

    const bounceLight = new THREE.DirectionalLight(0xe6ebf0, 0.72);
    bounceLight.position.set(0.0, -2.4, 2.5);
    scene.add(bounceLight);

    const specPoint = new THREE.PointLight(0xffffff, 0.85, 14);
    specPoint.position.set(-0.7, 0.65, 2.75);
    scene.add(specPoint);

    // Build Unified Metallic Silver Portrait Bust + Construction Rig
    const materials = createSilverMaterials();
    const stageGroup = new THREE.Group();

    const bustMaster = new THREE.Group();
    const bustGeo = buildUnifiedContinuousBustGeometry();
    const unifiedBustMesh = new THREE.Mesh(
      bustGeo,
      materials.unifiedBustSilver
    );
    bustMaster.add(unifiedBustMesh);
    bustMaster.add(buildRecessedEyeballs(materials));
    bustMaster.add(buildRecessedDentalArch(materials));
    stageGroup.add(bustMaster);

    const construction = build3DConstructionRig();
    stageGroup.add(construction.rig);

    scene.add(stageGroup);

    // Ambient cyber/construction particles
    const partCount = 200;
    const pPos = new Float32Array(partCount * 3);
    const pCol = new Float32Array(partCount * 3);
    const palette = [
      new THREE.Color("#3de3d0"),
      new THREE.Color("#7dff9a"),
      new THREE.Color("#8a5bff"),
      new THREE.Color("#f59e0b"),
    ];
    for (let i = 0; i < partCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 9.5;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 6.5 - 1.0;
      const c = palette[i % palette.length];
      pCol[i * 3] = c.r;
      pCol[i * 3 + 1] = c.g;
      pCol[i * 3 + 2] = c.b;
    }
    const partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    partGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
    const partMesh = new THREE.Points(
      partGeo,
      new THREE.PointsMaterial({
        size: 0.035,
        vertexColors: true,
        transparent: true,
        opacity: 0.75,
      })
    );
    scene.add(partMesh);

    let scrollFrac = 0;
    let targetScrollFrac = 0;
    let ptrX = 0;
    let ptrY = 0;
    let isPaused = false;
    let baseAngle = 0;

    const updateCamera = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      // Fit comfortably on narrow mobile screens (320px-480px) as well as desktop
      const isMobile = w < 640;
      const radius = isMobile ? 6.45 : w < 1024 ? 5.45 : 4.85;
      camera.position.set(0, isMobile ? 0.15 : -0.1, radius);
      camera.lookAt(0, isMobile ? -0.38 : -0.28, 0);
    };
    updateCamera();

    const onScroll = () => {
      const docH = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      targetScrollFrac = window.scrollY / docH;
    };

    const onPointerMove = (e: PointerEvent) => {
      ptrX = e.clientX / window.innerWidth - 0.5;
      ptrY = e.clientY / window.innerHeight - 0.5;
    };

    window.addEventListener("resize", updateCamera);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    controlsRef.current = {
      setWireframe: (v: boolean) => {
        Object.values(materials).forEach((m) => {
          m.wireframe = v;
        });
      },
      setPaused: (v: boolean) => {
        isPaused = v;
      },
    };

    let rafId = 0;
    let last = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - last) * 0.001, 0.05);
      last = now;
      const t = now * 0.001;

      scrollFrac += (targetScrollFrac - scrollFrac) * 0.08;
      if (!isPaused) {
        baseAngle += dt * 0.36;
      }

      // Rotate the entire 3D silver portrait bust + attached construction rig smoothly
      stageGroup.rotation.y = baseAngle + scrollFrac * Math.PI * 2.4 + ptrX * 0.45;
      stageGroup.rotation.x = 0.06 + ptrY * 0.22;
      stageGroup.position.y = Math.sin(t * 0.9) * 0.04;

      construction.update(t);
      partMesh.rotation.y = t * 0.04;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateCamera);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      bustGeo.dispose();
      partGeo.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleToggleWireframe = () => {
    const next = !wireframe;
    setWireframe(next);
    controlsRef.current?.setWireframe(next);
  };

  const handleTogglePause = () => {
    const next = !paused;
    setPaused(next);
    controlsRef.current?.setPaused(next);
  };

  return (
    <>
      <div
        ref={containerRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full z-0 pointer-events-none"
      />
      <div className="veil" aria-hidden="true" />

      {/* Subtle Bottom-Right 3D Bust Controls (matching silver bust HUD) */}
      <div className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-20 flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleToggleWireframe}
          className={`px-2.5 py-1.5 rounded-full text-[9px] sm:text-[10px] tracking-[0.12em] uppercase border transition-colors cursor-pointer backdrop-blur-md ${
            wireframe
              ? "bg-[#3de3d0]/20 border-[#3de3d0] text-[#7dff9a]"
              : "bg-[#0a181a]/65 border-[#a0fff0]/25 text-[#e9fffb]/80 hover:border-[#3de3d0]"
          }`}
        >
          {wireframe ? "Solid" : "Wire"}
        </button>
        <button
          type="button"
          onClick={handleTogglePause}
          className={`px-2.5 py-1.5 rounded-full text-[9px] sm:text-[10px] tracking-[0.12em] uppercase border transition-colors cursor-pointer backdrop-blur-md ${
            paused
              ? "bg-[#f59e0b]/20 border-[#f59e0b] text-[#f59e0b]"
              : "bg-[#0a181a]/65 border-[#a0fff0]/25 text-[#e9fffb]/80 hover:border-[#3de3d0]"
          }`}
        >
          {paused ? "Resume 3D" : "Hold 3D"}
        </button>
      </div>
    </>
  );
}
