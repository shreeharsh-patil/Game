/* Rishi's special attack: "Daddy's Special".
   Phase 1 (charge):  Super Saiyan transformation, golden aura, wind-up pose.
   Phase 2 (fire):    High-energy blue lightning beam ("Kamehameha") with multi-tick hitbox.
   Phase 3 (recover): Smoothly fade beam/aura and revert Rishi back to normal. */
const RISHI_DADDYS_SPECIAL = Object.freeze({
  // Phase durations (seconds)
  chargeDuration: 0.72,    // 0.6s - 0.8s Super Saiyan transformation & charge-up
  beamDuration: 1.25,      // 1.0s - 1.4s Blue lightning beam firing
  recoveryDuration: 0.43,  // 0.3s - 0.5s Fade out & revert to normal
  get duration() { return this.chargeDuration + this.beamDuration + this.recoveryDuration; },
  get beamStart() { return this.chargeDuration; },
  get beamEnd() { return this.chargeDuration + this.beamDuration; },

  // Parry window (seconds before first beam tick lands)
  parryLead: 0.16,
  firstTickDelay: 0.04,
  tickWindowEndPadding: 0.09,

  // Combat & hitbox tuning
  totalDamage: 30,         // Matches the game's standard super damage (100 * 0.30 = 30)
  tickCount: 5,            // Continuous multi-tick hits distributed across the beam window
  beamMaxRange: 9.2,       // Maximum horizontal beam length (world units)
  beamWidth: 0.42,         // Outer electric-blue sheath radius
  beamMidWidth: 0.27,      // Mid cyan-blue sheath radius
  beamCoreWidth: 0.14,     // Inner white-cyan core radius
  beamHitRadius: 0.62,     // Hitbox half-height around the beam centerline
  arenaHalfWidth: 6.5,     // Matches engine arena boundary (j = 6.5)
  finalKnockbackX: 3.45,   // Knockback X on final beam tick
  finalKnockbackY: 4.45,   // Knockback Y on final beam tick
  // This game gates specials with the SUPER CHARGE meter (0..100%) instead of a
  // timed cooldown. Keep this constant exposed for easy tuning if changed later.
  cooldownSeconds: 0,

  // Aura & lightning geometry counts
  auraShardCount: 12,
  lightningArcCount: 4,
  lightningSegments: 16,

  // Palette constants
  colors: Object.freeze({
    auraGold: 0xffd53b,
    auraHot: 0xfff5a8,
    auraAmber: 0xff9a00,
    hairGold: 0xffe042,
    hairTip: 0xfff6b8,
    hairEmissive: 0xffb300,
    bodyEmissive: 0xffc633,
    beamCore: 0xf4ffff,
    beamMid: 0x4ce0ff,
    beamOuter: 0x0b6cff,
    lightningBright: 0xe6fbff,
    lightningBlue: 0x35b4ff,
    impactWhite: 0xffffff,
    impactCyan: 0x52dcff,
    impactBlue: 0x0f75ff
  }),

  // Camera polish
  chargeShake: 0.08,
  fireShake: 0.14,
  impactShake: 0.22,
  chargeZoomBias: 0.6
});

const rishiDSClamp = value => Math.max(0, Math.min(1, value));
function rishiDSEase(t, start, end) {
  if (end <= start) return t >= end ? 1 : 0;
  const u = rishiDSClamp((t - start) / (end - start));
  return u * u * (3 - 2 * u);
}
const rishiDSHash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};

function rishiDSProps() {
  const cfg = RISHI_DADDYS_SPECIAL;
  const col = cfg.colors;
  const geometries = [];
  const materials = [];
  const textures = [];
  const trackGeo = g => (geometries.push(g), g);
  const trackMat = m => (materials.push(m), m);
  const trackTex = tex => (textures.push(tex), tex);

  // Soft vertical plasma/energy streak texture for beam sheath & golden aura cones.
  const plasmaTex = trackTex(Xt(256, 128, ctx => {
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0.0, "rgba(255,255,255,0.05)");
    grad.addColorStop(0.2, "rgba(255,255,255,0.65)");
    grad.addColorStop(0.5, "rgba(255,255,255,1.0)");
    grad.addColorStop(0.8, "rgba(255,255,255,0.65)");
    grad.addColorStop(1.0, "rgba(255,255,255,0.05)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 128);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 24; i++) {
      const y = (i * 5.7) % 128;
      const h = 4 + (i % 5) * 3;
      const x0 = (i * 37) % 256;
      const len = 60 + (i % 4) * 38;
      ctx.fillStyle = `rgba(255,255,255,${0.25 + (i % 3) * 0.16})`;
      ctx.fillRect(x0, y, len, h);
      ctx.fillRect(x0 - 256, y, len, h);
    }
  }));
  plasmaTex.wrapS = plasmaTex.wrapT = 1000; // THREE.RepeatWrapping

  // Soft upward flame gradient texture for Super Saiyan aura layers.
  const auraTex = trackTex(Xt(128, 256, ctx => {
    const grad = ctx.createLinearGradient(0, 256, 0, 0);
    grad.addColorStop(0.0, "rgba(255,245,168,0.95)");
    grad.addColorStop(0.35, "rgba(255,213,59,0.85)");
    grad.addColorStop(0.75, "rgba(255,154,0,0.45)");
    grad.addColorStop(1.0, "rgba(255,120,0,0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 16; i++) {
      const cx = (i * 19 + 11) % 128;
      ctx.fillStyle = "rgba(255,255,220,0.34)";
      ctx.beginPath();
      ctx.ellipse(cx, 170 - (i % 4) * 28, 5 + (i % 3) * 3, 62 + (i % 3) * 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }));

  // Radial glow texture for ground aura disc and muzzle/impact flare.
  const glowTex = trackTex(Xt(128, 128, ctx => {
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0.0, "rgba(255,255,255,1.0)");
    g.addColorStop(0.28, "rgba(255,255,255,0.72)");
    g.addColorStop(0.65, "rgba(255,255,255,0.18)");
    g.addColorStop(1.0, "rgba(255,255,255,0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }));

  // Shared geometries
  const auraConeGeo = trackGeo(new D(0.22, 0.72, 2.15, 18, 1, true));
  const auraInnerGeo = trackGeo(new D(0.14, 0.48, 1.85, 16, 1, true));
  const shardGeo = trackGeo(new D(0.0, 0.085, 0.52, 5));
  const spikeGeo = trackGeo(new D(0.0, 0.055, 0.21, 5));
  const ringGeo = trackGeo(new pe(1, 0.045, 8, 32));
  const discGeo = trackGeo(new D(1, 1, 0.02, 28));
  const orbGeo = trackGeo(new w(1, 18, 14));
  // Horizontal cylinder unit-length 1 along +Y (rotated onto +X/-X when placed).
  const beamCylGeo = trackGeo(new D(1, 1, 1, 20, 1, true));

  // Super Saiyan spiky golden hair crown group
  const hairCrown = new x();
  hairCrown.name = "rishi-ssj-hair";
  const hairMat = trackMat(new E({
    color: col.hairGold,
    emissive: col.hairEmissive,
    emissiveIntensity: 0.9,
    roughness: 0.28,
    metalness: 0.12
  }));
  const hairTipMat = trackMat(new h({
    color: col.hairTip,
    transparent: true,
    opacity: 0.85,
    blending: 2,
    depthWrite: false
  }));
  const spikeSpecs = [
    // [x, y, z, rx, rz, sx, sy]
    [0.0, 0.14, 0.0, -0.22, 0.0, 1.25, 1.35],
    [-0.08, 0.12, 0.02, -0.28, 0.42, 1.05, 1.2],
    [0.08, 0.12, 0.02, -0.28, -0.42, 1.05, 1.2],
    [-0.13, 0.08, -0.02, -0.45, 0.88, 0.95, 1.1],
    [0.13, 0.08, -0.02, -0.45, -0.88, 0.95, 1.1],
    [0.0, 0.11, -0.09, -0.78, 0.0, 1.15, 1.25],
    [-0.07, 0.09, -0.08, -0.72, 0.45, 0.95, 1.08],
    [0.07, 0.09, -0.08, -0.72, -0.45, 0.95, 1.08],
    [0.0, 0.08, 0.10, 0.45, 0.0, 0.72, 0.78],
    [-0.07, 0.07, 0.09, 0.38, 0.32, 0.65, 0.72],
    [0.07, 0.07, 0.09, 0.38, -0.32, 0.65, 0.72]
  ];
  for (let i = 0; i < spikeSpecs.length; i++) {
    const [px, py, pz, rx, rz, sx, sy] = spikeSpecs[i];
    const spike = new C(spikeGeo, i < 3 ? hairTipMat : hairMat);
    spike.position.set(px, py, pz);
    spike.rotation.set(rx, 0, rz);
    spike.scale.set(sx, sy, sx);
    hairCrown.add(spike);
  }
  const hairGlowMat = trackMat(new h({
    map: glowTex,
    color: col.auraGold,
    transparent: true,
    opacity: 0.45,
    blending: 2,
    depthWrite: false,
    side: 2
  }));
  const hairHalo = new C(discGeo, hairGlowMat);
  hairHalo.rotation.x = Math.PI / 2;
  hairHalo.position.set(0, 0.11, 0);
  hairHalo.scale.set(0.36, 0.36, 0.36);
  hairCrown.add(hairHalo);

  // Golden Super Saiyan aura group
  const auraGroup = new x();
  auraGroup.name = "rishi-ssj-aura";

  const auraOuterMat = trackMat(new h({
    map: auraTex,
    color: col.auraAmber,
    transparent: true,
    opacity: 0,
    blending: 2,
    depthWrite: false,
    side: 2
  }));
  const auraMidMat = trackMat(new h({
    map: auraTex,
    color: col.auraGold,
    transparent: true,
    opacity: 0,
    blending: 2,
    depthWrite: false,
    side: 2
  }));
  const auraInnerMat = trackMat(new h({
    map: auraTex,
    color: col.auraHot,
    transparent: true,
    opacity: 0,
    blending: 2,
    depthWrite: false,
    side: 2
  }));

  const auraOuter = new C(auraConeGeo, auraOuterMat);
  auraOuter.position.y = 1.08;
  const auraMid = new C(auraConeGeo, auraMidMat);
  auraMid.position.y = 1.05;
  auraMid.scale.set(0.84, 0.94, 0.84);
  const auraInner = new C(auraInnerGeo, auraInnerMat);
  auraInner.position.y = 0.98;
  auraGroup.add(auraOuter, auraMid, auraInner);

  // Rising golden aura flame shards
  const shardMat = trackMat(new h({
    color: col.auraHot,
    transparent: true,
    opacity: 0,
    blending: 2,
    depthWrite: false,
    side: 2
  }));
  const shards = [];
  for (let i = 0; i < cfg.auraShardCount; i++) {
    const m = new C(shardGeo, shardMat);
    auraGroup.add(m);
    shards.push({
      mesh: m,
      angle: (i / cfg.auraShardCount) * Math.PI * 2,
      radius: 0.34 + (i % 3) * 0.14,
      speed: 1.55 + (i % 4) * 0.36,
      phase: i / cfg.auraShardCount
    });
  }

  // Ground glow disc + pulsing shockwave rings under Rishi
  const groundDiscMat = trackMat(new h({
    map: glowTex,
    color: col.auraGold,
    transparent: true,
    opacity: 0,
    blending: 2,
    depthWrite: false,
    side: 2
  }));
  const groundDisc = new C(discGeo, groundDiscMat);
  groundDisc.position.y = 0.03;
  auraGroup.add(groundDisc);

  const auraRingMat = trackMat(new h({
    color: col.auraHot,
    transparent: true,
    opacity: 0,
    blending: 2,
    depthWrite: false,
    side: 2
  }));
  const auraRings = [0, 1].map(() => {
    const r = new C(ringGeo, auraRingMat);
    r.rotation.x = -Math.PI / 2;
    r.position.y = 0.05;
    auraGroup.add(r);
    return r;
  });

  // Kamehameha beam group (muzzle + layered beam + lightning arcs + impact burst)
  const beamGroup = new x();
  beamGroup.name = "rishi-blue-beam";

  const muzzleCoreMat = trackMat(new h({
    color: col.beamCore,
    transparent: true,
    opacity: 0,
    blending: 2,
    depthWrite: false
  }));
  const muzzleGlowMat = trackMat(new h({
    color: col.beamOuter,
    transparent: true,
    opacity: 0,
    blending: 2,
    depthWrite: false
  }));
  const muzzleRingMat = trackMat(new h({
    color: col.beamMid,
    transparent: true,
    opacity: 0,
    blending: 2,
    depthWrite: false,
    side: 2
  }));
  const muzzleOrb = new C(orbGeo, muzzleCoreMat);
  const muzzleHalo = new C(orbGeo, muzzleGlowMat);
  const muzzleRings = [0, 1].map(() => {
    const r = new C(ringGeo, muzzleRingMat);
    r.rotation.y = Math.PI / 2;
    return r;
  });
  beamGroup.add(muzzleOrb, muzzleHalo, ...muzzleRings);

  const beamOuterMat = trackMat(new h({
    map: plasmaTex,
    color: col.beamOuter,
    transparent: true,
    opacity: 0,
    blending: 2,
    depthWrite: false,
    side: 2
  }));
  const beamMidMat = trackMat(new h({
    map: plasmaTex,
    color: col.beamMid,
    transparent: true,
    opacity: 0,
    blending: 2,
    depthWrite: false,
    side: 2
  }));
  const beamCoreMat = trackMat(new h({
    color: col.beamCore,
    transparent: true,
    opacity: 0,
    blending: 2,
    depthWrite: false,
    side: 2
  }));
  const beamOuter = new C(beamCylGeo, beamOuterMat);
  const beamMid = new C(beamCylGeo, beamMidMat);
  const beamCore = new C(beamCylGeo, beamCoreMat);
  beamOuter.rotation.z = -Math.PI / 2;
  beamMid.rotation.z = -Math.PI / 2;
  beamCore.rotation.z = -Math.PI / 2;
  beamGroup.add(beamOuter, beamMid, beamCore);

  // Dynamic jagged crackling blue lightning ribbon arcs along the beam length.
  const arcBrightMat = trackMat(new h({
    color: col.lightningBright,
    transparent: true,
    opacity: 0,
    blending: 2,
    depthWrite: false,
    side: 2
  }));
  const arcBlueMat = trackMat(new h({
    color: col.lightningBlue,
    transparent: true,
    opacity: 0,
    blending: 2,
    depthWrite: false,
    side: 2
  }));
  const lightningArcs = [];
  const segs = cfg.lightningSegments;
  for (let a = 0; a < cfg.lightningArcCount; a++) {
    const geo = trackGeo(new we());
    const verts = new Float32Array((segs + 1) * 2 * 3);
    const indices = [];
    for (let s = 0; s < segs; s++) {
      const i0 = s * 2;
      indices.push(i0, i0 + 1, i0 + 2, i0 + 1, i0 + 3, i0 + 2);
    }
    const attr = new Ee(verts, 3);
    geo.setAttribute("position", attr);
    geo.setIndex(indices);
    const mesh = new C(geo, a % 2 === 0 ? arcBrightMat : arcBlueMat);
    mesh.frustumCulled = false;
    beamGroup.add(mesh);
    lightningArcs.push({
      mesh,
      geo,
      attr,
      verts,
      phaseOffset: a * 1.5707963,
      width: a % 2 === 0 ? 0.032 : 0.048
    });
  }

  // Impact burst / explosion group at target or arena boundary
  const impactGroup = new x();
  impactGroup.name = "rishi-beam-impact";
  const impactCoreMat = trackMat(new h({
    color: col.impactWhite,
    transparent: true,
    opacity: 0,
    blending: 2,
    depthWrite: false
  }));
  const impactMidMat = trackMat(new h({
    color: col.impactCyan,
    transparent: true,
    opacity: 0,
    blending: 2,
    depthWrite: false
  }));
  const impactOuterMat = trackMat(new h({
    color: col.impactBlue,
    transparent: true,
    opacity: 0,
    blending: 2,
    depthWrite: false
  }));
  const impactRingMat = trackMat(new h({
    color: col.lightningBright,
    transparent: true,
    opacity: 0,
    blending: 2,
    depthWrite: false,
    side: 2
  }));
  const impactCore = new C(orbGeo, impactCoreMat);
  const impactMid = new C(orbGeo, impactMidMat);
  const impactOuter = new C(orbGeo, impactOuterMat);
  const impactRing = new C(ringGeo, impactRingMat);
  impactRing.rotation.y = Math.PI / 2;
  impactGroup.add(impactCore, impactMid, impactOuter, impactRing);

  return {
    hairCrown,
    hairMat,
    hairTipMat,
    hairGlowMat,
    auraGroup,
    auraOuter,
    auraMid,
    auraInner,
    auraOuterMat,
    auraMidMat,
    auraInnerMat,
    shards,
    shardMat,
    groundDisc,
    groundDiscMat,
    auraRings,
    auraRingMat,
    beamGroup,
    muzzleOrb,
    muzzleHalo,
    muzzleCoreMat,
    muzzleGlowMat,
    muzzleRings,
    muzzleRingMat,
    beamOuter,
    beamMid,
    beamCore,
    beamOuterMat,
    beamMidMat,
    beamCoreMat,
    lightningArcs,
    arcBrightMat,
    arcBlueMat,
    impactGroup,
    impactCore,
    impactMid,
    impactOuter,
    impactRing,
    impactCoreMat,
    impactMidMat,
    impactOuterMat,
    impactRingMat,
    plasmaTex,
    geometries,
    materials,
    textures
  };
}

class RishiDaddysSpecial extends ou {
  constructor(d) {
    super(d);
    this.root = new x();
    this.root.name = "rishi-daddys-special";
    Object.assign(this, rishiDSProps());
    this.root.add(this.auraGroup, this.hairCrown, this.beamGroup, this.impactGroup);
    this.root.visible = false;
    d.scene.add(this.root);

    this.dir = d.caster.facing || 1;
    this.home = d.caster.x;
    this.targetX = d.target.x;

    // Pre-compute multi-tick timestamps distributed across Phase 2 firing window.
    const cfg = RISHI_DADDYS_SPECIAL;
    const firstTick = cfg.beamStart + cfg.firstTickDelay;
    const lastTick = cfg.beamEnd - cfg.tickWindowEndPadding;
    this.tickTimes = [];
    for (let i = 0; i < cfg.tickCount; i++) {
      const u = cfg.tickCount === 1 ? 1 : i / (cfg.tickCount - 1);
      this.tickTimes.push(firstTick + (lastTick - firstTick) * u);
    }
    this.ticksApplied = 0;
    this.totalDamageDealt = 0;
    this.beamActiveLength = 0;
    this.hittingTarget = false;
    this.lastSparkAt = -1;
    this.chargeBurstDone = false;
    this.beamFired = false;
    this.reverted = false;
    this.auraIntensity = 0;
    this.beamIntensity = 0;
    this.hairScale = 0;

    // Clone Rishi's mesh materials once so emissive golden glow never mutates shared assets.
    this.savedMaterials = [];
    this.clonedMaterials = [];
    this.captureCasterMaterials();

    // Scratch math objects (zero allocations per frame)
    this.eye = new O();
    this.look = new O();
    this.handL = new O();
    this.handR = new O();
    this.muzzle = new O();
    this.targetPos = new O();
    this.headPos = new O();
    this.impactPos = new O();
    this.sparkSpot = new O();

    this.casterTf = { x: this.home, y: 0, z: 0, yaw: this.dir * (Math.PI / 2 - 0.14) };
  }

  captureCasterMaterials() {
    const model = this.d.casterRig?.model;
    if (!model || typeof model.traverse !== "function") return;
    model.traverse(obj => {
      if (!obj?.isMesh || !obj.material) return;
      const orig = obj.material;
      if (Array.isArray(orig)) {
        const clones = orig.map(m => (typeof m?.clone === "function" ? m.clone() : m));
        obj.material = clones;
        this.savedMaterials.push({ mesh: obj, original: orig });
        for (const c of clones) {
          if (c && c.emissive && typeof c.emissive.setHex === "function") {
            this.clonedMaterials.push({
              mat: c,
              baseIntensity: c.emissiveIntensity ?? 0,
              baseHex: typeof c.emissive.getHex === "function" ? c.emissive.getHex() : 0
            });
          }
        }
      } else if (typeof orig.clone === "function") {
        const clone = orig.clone();
        obj.material = clone;
        this.savedMaterials.push({ mesh: obj, original: orig });
        if (clone && clone.emissive && typeof clone.emissive.setHex === "function") {
          this.clonedMaterials.push({
            mat: clone,
            baseIntensity: clone.emissiveIntensity ?? 0,
            baseHex: typeof clone.emissive.getHex === "function" ? clone.emissive.getHex() : 0
          });
        }
      }
    });
  }

  applySuperSaiyanGlow(strength) {
    const col = RISHI_DADDYS_SPECIAL.colors;
    for (let i = 0; i < this.clonedMaterials.length; i++) {
      const entry = this.clonedMaterials[i];
      if (strength <= 0.001) {
        entry.mat.emissive.setHex(entry.baseHex);
        entry.mat.emissiveIntensity = entry.baseIntensity;
      } else {
        entry.mat.emissive.setHex(col.bodyEmissive);
        entry.mat.emissiveIntensity = entry.baseIntensity + strength * 0.62;
      }
    }
  }

  restoreMaterials() {
    if (this.reverted) return;
    this.reverted = true;
    for (let i = 0; i < this.savedMaterials.length; i++) {
      const entry = this.savedMaterials[i];
      entry.mesh.material = entry.original;
    }
    for (let i = 0; i < this.clonedMaterials.length; i++) {
      this.clonedMaterials[i].mat.dispose?.();
    }
    this.savedMaterials.length = 0;
    this.clonedMaterials.length = 0;
  }

  parryOpen() {
    const firstTick = this.tickTimes[0];
    return this.t >= Math.max(0, firstTick - RISHI_DADDYS_SPECIAL.parryLead) && this.t < firstTick;
  }

  computeBeamGeometry() {
    const cfg = RISHI_DADDYS_SPECIAL;
    const dir = this.dir;
    const muzzleX = this.muzzle.x;
    const muzzleY = this.muzzle.y;

    this.targetChest(this.targetPos);
    const boundaryDist = Math.max(
      0.5,
      dir > 0 ? cfg.arenaHalfWidth - muzzleX : muzzleX + cfg.arenaHalfWidth
    );
    const maxLen = Math.min(cfg.beamMaxRange, boundaryDist);

    const dx = (this.targetPos.x - muzzleX) * dir;
    const dy = Math.abs(this.targetPos.y - muzzleY);
    const hits = dx >= 0.05 && dx <= maxLen && dy <= cfg.beamHitRadius;

    this.hittingTarget = hits;
    this.beamActiveLength = hits ? Math.max(0.35, dx - 0.1) : maxLen;
    this.impactPos.set(muzzleX + dir * this.beamActiveLength, muzzleY, this.muzzle.z);
  }

  updateLightningArcs(time, length, alpha) {
    if (alpha <= 0.01 || length <= 0.05) return;
    const segs = RISHI_DADDYS_SPECIAL.lightningSegments;
    const dir = this.dir;
    const baseRadius = RISHI_DADDYS_SPECIAL.beamWidth * 0.92;
    const flickerFrame = Math.floor(time * 28);

    for (let a = 0; a < this.lightningArcs.length; a++) {
      const arc = this.lightningArcs[a];
      const verts = arc.verts;
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const xPos = dir * (u * length);
        const envelope = Math.sin(u * Math.PI);
        const spiralAngle = u * Math.PI * 5.5 + time * 14 + arc.phaseOffset;
        const jitterA = (rishiDSHash(flickerFrame * 17.3 + a * 31.1 + s * 7.7) - 0.5) * 0.34;
        const jitterB = (rishiDSHash(flickerFrame * 23.9 + a * 19.4 + s * 11.3) - 0.5) * 0.34;
        const r = baseRadius * (0.68 + 0.55 * envelope) + jitterA * 0.4;
        const yOff = Math.sin(spiralAngle) * r + jitterB * 0.28;
        const zOff = Math.cos(spiralAngle) * r * 0.72 + jitterA * 0.18;
        const halfW = arc.width * (0.65 + 0.55 * envelope);

        const idx = s * 6;
        verts[idx] = xPos;
        verts[idx + 1] = yOff + halfW;
        verts[idx + 2] = zOff;
        verts[idx + 3] = xPos;
        verts[idx + 4] = yOff - halfW;
        verts[idx + 5] = zOff;
      }
      arc.attr.needsUpdate = true;
    }
  }

  step(dt) {
    if (this.parried) {
      this.root.visible = false;
      this.applySuperSaiyanGlow(0);
      this.restoreMaterials();
      this.parryBurst();
      this.done = true;
      return;
    }

    const cfg = RISHI_DADDYS_SPECIAL;
    const before = this.t;
    const t = (this.t = Math.min(cfg.duration, before + dt + 1e-10));
    const d = this.d;
    const s = d.caster;
    const o = d.target;
    const dir = this.dir;
    const cross = at => before < at && t >= at;

    this.root.visible = t > 0 && t < cfg.duration;

    // Phase progress envelopes
    const chargeIn = rishiDSEase(t, 0.0, 0.28);
    const chargeBuild = rishiDSEase(t, 0.05, cfg.beamStart);
    const beamIn = rishiDSEase(t, cfg.beamStart, cfg.beamStart + 0.08);
    const beamOut = rishiDSEase(t, cfg.beamEnd, cfg.beamEnd + cfg.recoveryDuration * 0.62);
    const auraOut = rishiDSEase(t, cfg.beamEnd + cfg.recoveryDuration * 0.18, cfg.duration);

    const isCharging = t < cfg.beamStart;
    const isFiring = t >= cfg.beamStart && t < cfg.beamEnd;
    const isRecovering = t >= cfg.beamEnd;

    const pulse = 0.88 + 0.12 * Math.sin(t * 34) + 0.06 * Math.sin(t * 53);
    const auraStrength = rishiDSClamp(chargeIn * (1 - auraOut));
    const beamStrength = rishiDSClamp(beamIn * (1 - beamOut));
    this.auraIntensity = auraStrength;
    this.beamIntensity = beamStrength;
    this.hairScale = auraStrength;

    // Phase 1 transformation burst, speech, camera shake & shockwave
    if (cross(0.08) && !this.chargeBurstDone) {
      this.chargeBurstDone = true;
      d.speech?.("caster", "Daddy's Special!");
      d.fx?.shockwave?.(this.sparkSpot.set(this.home, 0.05, 0), cfg.colors.auraGold, 0.45, 2.2);
      d.fx?.particles?.emit?.(this.sparkSpot.set(this.home, 1.0, 0), {
        count: 26,
        speed: 4.5,
        color: cfg.colors.auraGold,
        life: 0.48,
        size: 0.13,
        gravity: -2.2,
        drag: 1.5
      });
      d.cam?.shake?.(cfg.chargeShake, 0.25);
      d.audio?.sfx?.("shimmer", 0.65, 1.0);
    }
    if (isCharging && t > 0.25) {
      d.cam?.shake?.(cfg.chargeShake * 0.35 * chargeBuild, 0.08);
    }

    // Phase 2 beam fire ignition
    if (cross(cfg.beamStart) && !this.beamFired) {
      this.beamFired = true;
      d.speech?.("caster", "HAAA!");
      d.audio?.whoosh?.();
      d.cam?.shake?.(cfg.fireShake, 0.32);
      d.fx?.shockwave?.(this.sparkSpot.set(this.home + dir * 0.65, 1.28, 0.06), cfg.colors.beamMid, 0.36, 1.7, true);
    }

    // Update caster pose: wind-up cupped hands back -> double-palm thrust -> smooth idle return
    const neutral = V(t, s.char.id);
    const chargePose = F(neutral, {
      rootY: -0.10 * chargeBuild,
      headF: 0.06,
      headT: dir * 0.16,
      spineF: 0.16 * chargeBuild,
      spineT: -dir * 0.56 * chargeBuild,
      rShF: -0.45 * chargeBuild,
      rShO: -0.35 * chargeBuild,
      rShT: 0.32 * chargeBuild,
      rEl: 1.65,
      rWf: -0.38,
      rHand: 0.25,
      lShF: 0.12 * chargeBuild,
      lShO: 0.48 * chargeBuild,
      lShT: -0.45 * chargeBuild,
      lEl: 1.72,
      lWf: -0.35,
      lHand: 0.22
    });
    const firePose = F(neutral, {
      rootY: -0.12,
      headF: 0.05,
      headT: 0.0,
      spineF: 0.24,
      spineT: 0.0,
      rShF: 1.52,
      rShO: -0.06,
      rShT: 0.0,
      rEl: 0.18,
      rWf: -0.78,
      rHand: 0.08,
      lShF: 1.52,
      lShO: 0.06,
      lShT: 0.0,
      lEl: 0.18,
      lWf: -0.78,
      lHand: 0.08
    });

    if (isCharging) {
      this.casterPose = I(neutral, chargePose, chargeIn);
      this.casterTf.x = this.home - dir * 0.12 * chargeBuild;
      this.casterTf.yaw = dir * (Math.PI / 2 - 0.14 - 0.42 * chargeBuild);
    } else if (isFiring) {
      const thrust = rishiDSEase(t, cfg.beamStart, cfg.beamStart + 0.10);
      this.casterPose = I(chargePose, firePose, thrust);
      // Slight recoil pushback while blasting the Kamehameha beam
      this.casterTf.x = this.home - dir * (0.12 + 0.14 * thrust);
      this.casterTf.yaw = dir * (Math.PI / 2 - 0.08);
    } else {
      const revert = rishiDSEase(t, cfg.beamEnd, cfg.duration - 0.04);
      this.casterPose = I(firePose, neutral, revert);
      this.casterTf.x = this.home - dir * 0.26 * (1 - revert);
      this.casterTf.yaw = dir * (Math.PI / 2 - 0.08 - 0.06 * revert);
    }

    // Update golden Super Saiyan body glow
    this.applySuperSaiyanGlow(auraStrength * pulse);

    // Update aura visuals around Rishi's grounded position
    const auraX = this.casterTf.x;
    this.auraGroup.visible = auraStrength > 0.01;
    this.auraGroup.position.set(auraX, 0, 0);
    const flareScale = 0.72 + 0.42 * auraStrength * pulse;
    this.auraOuter.scale.set(flareScale * 1.12, 0.85 + 0.28 * pulse, flareScale * 1.12);
    this.auraOuter.rotation.y = t * 5.2;
    this.auraMid.scale.set(flareScale * 0.92, 0.82 + 0.30 * pulse, flareScale * 0.92);
    this.auraMid.rotation.y = -t * 7.1;
    this.auraInner.scale.set(flareScale * 0.72, 0.86 + 0.25 * pulse, flareScale * 0.72);
    this.auraInner.rotation.y = t * 9.3;

    this.auraOuterMat.opacity = auraStrength * 0.36 * pulse;
    this.auraMidMat.opacity = auraStrength * 0.48 * pulse;
    this.auraInnerMat.opacity = auraStrength * 0.56 * pulse;
    this.shardMat.opacity = auraStrength * 0.82;
    this.groundDiscMat.opacity = auraStrength * 0.58 * pulse;
    this.groundDisc.scale.setScalar(0.85 + 0.65 * auraStrength * pulse);

    for (let i = 0; i < this.shards.length; i++) {
      const sh = this.shards[i];
      const u = (t * sh.speed + sh.phase) % 1;
      const ang = sh.angle + t * 2.1;
      sh.mesh.position.set(
        Math.cos(ang) * sh.radius * (0.85 + 0.35 * (1 - u)),
        0.15 + u * 2.25,
        Math.sin(ang) * sh.radius * 0.65
      );
      const sz = Math.sin(u * Math.PI) * auraStrength;
      sh.mesh.scale.set(0.75 * sz, 1.3 * sz, 0.75 * sz);
      sh.mesh.visible = sz > 0.04;
    }

    for (let i = 0; i < this.auraRings.length; i++) {
      const u = (t * 2.1 + i * 0.5) % 1;
      const ring = this.auraRings[i];
      ring.scale.setScalar(0.38 + u * 1.45);
      ring.position.y = 0.05 + u * 0.14;
      ring.visible = auraStrength > 0.05;
    }
    this.auraRingMat.opacity = auraStrength * 0.52;

    // Fallback head position for hair crown (afterVisuals refines this via headWorld).
    this.hairCrown.visible = auraStrength > 0.02;
    this.hairCrown.position.set(auraX, 1.66, 0.0);
    this.hairCrown.rotation.y = dir > 0 ? Math.PI / 2 - 0.12 : -(Math.PI / 2 - 0.12);
    this.hairCrown.scale.setScalar(0.7 + 0.45 * auraStrength * (0.95 + 0.08 * pulse));
    this.hairMat.emissiveIntensity = 0.8 + 0.65 * auraStrength * pulse;
    this.hairTipMat.opacity = rishiDSClamp(auraStrength * 0.92);
    this.hairGlowMat.opacity = auraStrength * 0.48 * pulse;

    // Default muzzle position before afterVisuals() reads actual handWorld bones.
    if (isCharging) {
      this.muzzle.set(auraX - dir * (0.28 * chargeBuild), 1.15 - 0.08 * chargeBuild, 0.14);
    } else {
      this.muzzle.set(auraX + dir * 0.62, 1.28, 0.06);
    }

    // Update beam, lightning arcs & impact burst
    const muzzleCharge = isCharging ? chargeBuild : 0;
    const beamVis = beamStrength;
    this.beamGroup.visible = muzzleCharge > 0.05 || beamVis > 0.01;
    this.beamGroup.position.copy(this.muzzle);

    // Muzzle glowing flare orb (grows during charge-up, blazes during firing, fades during recovery)
    const orbScale = isCharging
      ? 0.08 + 0.24 * chargeBuild * pulse
      : (0.34 + 0.08 * pulse) * beamVis;
    this.muzzleOrb.scale.setScalar(Math.max(0.001, orbScale));
    this.muzzleHalo.scale.setScalar(Math.max(0.001, orbScale * 1.95));
    this.muzzleCoreMat.opacity = isCharging ? 0.65 + 0.35 * chargeBuild : beamVis * 0.95;
    this.muzzleGlowMat.opacity = isCharging ? 0.32 + 0.32 * chargeBuild : beamVis * 0.56;

    for (let i = 0; i < this.muzzleRings.length; i++) {
      const u = (t * 4.5 + i * 0.5) % 1;
      const ring = this.muzzleRings[i];
      ring.visible = beamVis > 0.05;
      ring.position.set(dir * (0.12 + u * 0.95), 0, 0);
      ring.scale.setScalar(0.28 + u * 0.62);
    }
    this.muzzleRingMat.opacity = beamVis * 0.68;

    // Beam cylinders
    this.computeBeamGeometry();
    const len = Math.max(0.001, this.beamActiveLength);
    const beamShown = beamVis > 0.01 && !isCharging;
    const wOuter = cfg.beamWidth * (0.9 + 0.18 * pulse) * beamVis;
    const wMid = cfg.beamMidWidth * (0.92 + 0.14 * pulse) * beamVis;
    const wCore = cfg.beamCoreWidth * (0.94 + 0.12 * pulse) * beamVis;

    this.beamOuter.visible = this.beamMid.visible = this.beamCore.visible = beamShown;
    if (beamShown) {
      const half = dir * len * 0.5;
      this.beamOuter.position.set(half, 0, 0);
      this.beamOuter.scale.set(wOuter, len, wOuter);
      this.beamMid.position.set(half, 0, 0);
      this.beamMid.scale.set(wMid, len, wMid);
      this.beamCore.position.set(half, 0, 0);
      this.beamCore.scale.set(wCore, len, wCore);
      this.beamOuterMat.opacity = beamVis * 0.58;
      this.beamMidMat.opacity = beamVis * 0.78;
      this.beamCoreMat.opacity = beamVis * 0.96;
      this.plasmaTex.offset.y = -(t * 4.8) % 1;
    }

    // Lightning arcs spiraling along beam length
    const arcAlpha = beamShown ? beamVis : 0;
    this.arcBrightMat.opacity = arcAlpha * 0.95;
    this.arcBlueMat.opacity = arcAlpha * 0.78;
    for (let i = 0; i < this.lightningArcs.length; i++) {
      this.lightningArcs[i].mesh.visible = beamShown;
    }
    if (beamShown) this.updateLightningArcs(t, len, arcAlpha);

    // Impact burst sphere & shockwave at enemy or boundary
    this.impactGroup.visible = beamShown;
    if (beamShown) {
      this.impactGroup.position.copy(this.impactPos);
      const impactBoost = this.hittingTarget ? 1.25 : 0.85;
      const impScale = (0.48 + 0.16 * pulse) * impactBoost * beamVis;
      this.impactCore.scale.setScalar(impScale * 0.72);
      this.impactMid.scale.setScalar(impScale * 1.18);
      this.impactOuter.scale.setScalar(impScale * 1.72);
      this.impactRing.scale.setScalar(impScale * (1.2 + ((t * 5) % 1) * 1.4));
      this.impactCoreMat.opacity = beamVis * 0.96;
      this.impactMidMat.opacity = beamVis * 0.65;
      this.impactOuterMat.opacity = beamVis * 0.42;
      this.impactRingMat.opacity = beamVis * 0.62;
    }

    // Continuous multi-tick beam hitbox damage
    if (this.ticksApplied < this.tickTimes.length) {
      this.settleTarget(dt);
      const hitRecoil = this.ticksApplied > 0 && beamShown ? 1 : 0;
      const baseTgt = Kl(t, o.char.id);
      this.targetPose = hitRecoil
        ? F(baseTgt, {
          headF: -0.22 - 0.08 * Math.sin(t * 45),
          spineF: -0.34,
          lShF: -0.25,
          rShF: -0.25,
          lEl: 1.05,
          rEl: 1.05
        })
        : baseTgt;
    } else {
      this.targetPose = null;
      if (o.state !== "frozen") o.update(et(), s.x);
    }

    while (this.ticksApplied < this.tickTimes.length && t >= this.tickTimes[this.ticksApplied]) {
      const tickIndex = this.ticksApplied;
      this.ticksApplied++;
      const isFinalTick = tickIndex === this.tickTimes.length - 1;
      const perTick = cfg.totalDamage / cfg.tickCount;

      this.computeBeamGeometry();
      if (!this.hittingTarget) continue;

      if (isFinalTick || o.hp <= perTick) {
        const remainingShare = Math.max(0.01, (cfg.totalDamage - this.totalDamageDealt) / 100);
        this.totalDamageDealt = cfg.totalDamage;
        this.landSuperHit(o.hp, dir, cfg.finalKnockbackX, cfg.finalKnockbackY, remainingShare);
        if (!this.parried && !this.done) {
          d.fx?.hitSpark?.(this.impactPos, 2.2, false, dir);
          d.fx?.shockwave?.(this.impactPos, cfg.colors.impactCyan, 0.42, 2.4, true);
          d.fx?.particles?.emit?.(this.impactPos, {
            count: 30,
            speed: 6.2,
            color: cfg.colors.beamMid,
            life: 0.45,
            size: 0.14,
            gravity: 2.5,
            drag: 1.8
          });
          d.cam?.shake?.(cfg.impactShake, 0.28);
          d.audio?.thud?.();
          d.popup?.("DADDY'S SPECIAL!", this.sparkSpot.set(this.impactPos.x, 2.55, 0.35), "#5ee4ff");
        }
        // If parried on final tick, exit immediately without finishing other visuals.
        if (this.parried) {
          this.root.visible = false;
          this.applySuperSaiyanGlow(0);
          this.restoreMaterials();
          return;
        }
      } else {
        // Guard against shield/parry on intermediate ticks too.
        if (this.interceptShield?.()) continue;
        if (this.parryTapAt !== null && this.parryClock - this.parryTapAt <= ou.PARRY_WINDOW) {
          this.parry();
          this.parryBurst();
          this.root.visible = false;
          this.applySuperSaiyanGlow(0);
          this.restoreMaterials();
          this.done = true;
          return;
        }
        const applied = Math.min(perTick, Math.max(0, o.hp - 1));
        o.hp -= applied;
        this.totalDamageDealt += applied;
        d.fx?.hitSpark?.(this.impactPos, 1.05, false, dir);
        d.fx?.particles?.emit?.(this.impactPos, {
          count: 10,
          speed: 3.8,
          color: cfg.colors.lightningBright,
          life: 0.24,
          size: 0.09,
          gravity: 1.5,
          drag: 2.2
        });
        d.cam?.shake?.(cfg.fireShake * 0.65, 0.1);
      }
    }

    // Periodic electric spark emission along the beam impact while firing
    if (beamShown && t - this.lastSparkAt >= 0.09) {
      this.lastSparkAt = t;
      d.fx?.particles?.emit?.(this.impactPos, {
        count: this.hittingTarget ? 8 : 5,
        speed: this.hittingTarget ? 4.4 : 2.8,
        color: this.hittingTarget ? cfg.colors.impactCyan : cfg.colors.beamOuter,
        life: 0.26,
        size: 0.09,
        gravity: 2.0,
        drag: 2.2
      });
    }

    // Dynamic camera framing: tight zoom-in during Super Saiyan charge -> wide epic blast view
    const mid = (this.home + this.targetX) * 0.5;
    const widen = rishiDSEase(t, cfg.beamStart - 0.08, cfg.beamStart + 0.18);
    const recoverCam = rishiDSEase(t, cfg.beamEnd, cfg.duration);
    const centerX = auraX + (mid - auraX) * (0.85 * widen) * (1 - 0.35 * recoverCam);
    const closeZ = 3.55 - cfg.chargeZoomBias * chargeBuild;
    const wideZ = Math.max(4.65, 3.25 + Math.abs(this.home - this.targetX) * 0.92);
    const camZ = closeZ + (wideZ - closeZ) * widen;
    const camY = 1.62 + 0.24 * widen - 0.12 * chargeBuild;
    d.cam?.set?.(
      this.eye.set(centerX + dir * (0.28 - 0.55 * widen), camY, camZ),
      this.look.set(centerX, 1.24 + 0.08 * widen, 0.04),
      4.8,
      44
    );

    if (isRecovering && auraStrength <= 0.01) {
      this.applySuperSaiyanGlow(0);
    }

    if (t >= cfg.duration) {
      this.applySuperSaiyanGlow(0);
      this.restoreMaterials();
      this.done = true;
    }
  }

  afterVisuals() {
    if (!this.root.visible) return;
    const rig = this.d.casterRig;
    if (!rig) return;

    // Track spiky golden Super Saiyan hair crown to Rishi's actual head bone.
    if (this.hairCrown.visible && typeof rig.headWorld === "function") {
      rig.headWorld(this.headPos);
      this.hairCrown.position.copy(this.headPos);
      this.hairCrown.position.y += 0.04;
    }

    // Track beam muzzle orb right between Rishi's palms.
    if (this.beamGroup.visible && typeof rig.handWorld === "function") {
      rig.handWorld("l", this.handL);
      rig.handWorld("r", this.handR);
      this.muzzle.copy(this.handL).add(this.handR).multiplyScalar(0.5);
      if (this.t >= RISHI_DADDYS_SPECIAL.beamStart) {
        this.muzzle.x += this.dir * 0.16;
      }
      this.beamGroup.position.copy(this.muzzle);
      if (this.t >= RISHI_DADDYS_SPECIAL.beamStart) {
        this.computeBeamGeometry();
        const len = Math.max(0.001, this.beamActiveLength);
        const half = this.dir * len * 0.5;
        this.beamOuter.position.x = this.beamMid.position.x = this.beamCore.position.x = half;
        this.beamOuter.scale.y = this.beamMid.scale.y = this.beamCore.scale.y = len;
        this.impactGroup.position.copy(this.impactPos);
      }
    }
  }

  dispose() {
    this.restoreMaterials();
    this.root.removeFromParent();
    for (const geo of this.geometries) geo.dispose();
    for (const mat of this.materials) mat.dispose();
    for (const tex of this.textures) tex.dispose();
  }
}

superMoveRegistry.rishi = RishiDaddysSpecial;
