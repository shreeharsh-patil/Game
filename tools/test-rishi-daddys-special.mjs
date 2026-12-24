import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  N as Group,
  W as Mesh,
  m as Box,
  q as Material,
  G as BasicMaterial,
  xt as Vec,
  _t as Torus,
  w as Cylinder,
  dt as Sphere,
  g as BufferGeometry,
  h as BufferAttribute
} from "../public/assets/three-JO4bes34.js";

const noop = () => {};
const grad = { addColorStop: noop };
const ctx = new Proxy({ createLinearGradient: () => grad, createRadialGradient: () => grad }, { get: (target, key) => target[key] ?? noop });
function paint(w, h, draw) {
  draw(ctx);
  return { isTexture: true, wrapS: 0, wrapT: 0, offset: { x: 0, y: 0 }, dispose() { this.disposed = true; } };
}

class Fixture {
  constructor(d) {
    Object.assign(this, {
      d,
      t: 0,
      parried: false,
      parryTapAt: null,
      parryClock: 0,
      done: false,
      hits: 0,
      parries: 0
    });
  }
  settleTarget() {}
  targetChest(v) {
    return v.set(this.d.target.x, 1.25, 0.03);
  }
  parry() {
    this.parried = true;
  }
  landSuperHit(hp, dir, vx, vy, share = 0.3) {
    if (this.autoParry) {
      this.parried = true;
      this.parryBurst();
      this.done = true;
      return;
    }
    this.hits++;
    this.d.target.hp = Math.max(0, hp - 100 * share);
    this.d.target.launch = { dir, vx, vy };
  }
  parryBurst() {
    this.parries = (this.parries ?? 0) + 1;
  }
}
Fixture.PARRY_WINDOW = 0.15;

const source = readFileSync(new URL("../src/engine/runtime/rishi-daddys-special.js", import.meta.url), "utf8");
const registry = {};
new Function(
  "ou", "x", "C", "T", "E", "h", "O", "pe", "D", "w", "we", "Ee", "Xt", "V", "Kl", "F", "I", "et", "superMoveRegistry",
  source + "\nreturn RISHI_DADDYS_SPECIAL;"
)(
  Fixture, Group, Mesh, Box, Material, BasicMaterial, Vec, Torus, Cylinder, Sphere, BufferGeometry, BufferAttribute,
  paint, () => ({}), () => ({}), (base, delta) => ({ ...base, ...delta }), (_, pose) => pose, noop, registry
);

assert.deepEqual(Object.keys(registry), ["rishi"]);

for (const dir of [-1, 1]) {
  for (const mode of ["normal", "parry", "late-parry", "interrupted", "miss"]) {
    test(`Rishi Daddy's Special dir=${dir} mode=${mode}`, () => {
      const lines = [], score = [], sparks = [];
      const originalMat = new Material({ color: 0x336699, emissive: 0x111111, emissiveIntensity: 0.1 });
      const bodyMesh = new Mesh(new Box(1, 1, 1), originalMat);
      const rigModel = new Group();
      rigModel.add(bodyMesh);

      const d = {
        scene: new Group(),
        cam: {
          set: (eye, look) => assert(Number.isFinite(eye.x + eye.y + eye.z + look.x + look.y + look.z)),
          shake: noop
        },
        caster: { x: -dir * 1.3, facing: dir, char: { id: "rishi" } },
        target: { x: mode === "miss" ? -dir * 3.0 : dir * 1.4, hp: 100, state: "frozen", char: { id: "ravi" }, update: noop },
        audio: {
          whoosh: () => score.push("whoosh"),
          thud: () => score.push("thud"),
          sfx: (name) => score.push(`sfx:${name}`)
        },
        casterRig: {
          model: rigModel,
          handWorld: (side, v) => v.set(-dir * 0.9, side === "r" ? 1.24 : 1.22, 0.12),
          headWorld: (v) => v.set(-dir * 1.3, 1.66, 0.02)
        },
        fx: {
          hitSpark: () => sparks.push("spark"),
          particles: { emit: noop },
          shockwave: () => sparks.push("shockwave")
        },
        popup: (text) => sparks.push(`popup:${text}`),
        speech: (_, line) => lines.push(line)
      };

      const move = new registry.rishi(d);
      if (mode === "late-parry") move.autoParry = true;

      let sawGoldAura = false;
      let sawHairCrown = false;
      let sawEmissiveGlow = false;
      let sawBeamActive = false;
      let sawLightningArc = false;
      let sawImpactBurst = false;
      let sawBeamHitPopup = false;
      let parryStart = null;

      for (let i = 0; i < 200 && !move.done; i++) {
        if (mode === "interrupted" && move.t >= 0.4) break;
        if (move.parryOpen()) {
          parryStart ??= move.t;
          if (mode === "parry") move.parried = true;
        }
        move.step(1 / 60);
        move.afterVisuals();

        if (move.auraGroup.visible && move.auraOuterMat.opacity > 0.1) sawGoldAura = true;
        if (move.hairCrown.visible && move.hairCrown.scale.x > 0.9) sawHairCrown = true;
        if (bodyMesh.material !== originalMat && bodyMesh.material.emissiveIntensity > 0.3) sawEmissiveGlow = true;
        if (move.beamOuter.visible && move.beamCore.visible && move.beamMid.visible) {
          sawBeamActive = true;
          sawLightningArc ||= move.lightningArcs.every(arc => arc.mesh.visible);
          sawImpactBurst ||= move.impactGroup.visible;
        }
      }
      sawBeamHitPopup = sparks.includes("popup:DADDY'S SPECIAL!");

      assert.equal(d.scene.children.length, 1);
      assert(sawGoldAura, "should show pulsing golden Super Saiyan aura");
      assert(sawHairCrown, "should show spiky golden Super Saiyan hair crown");
      assert(sawEmissiveGlow, "should apply golden emissive glow to cloned caster material");

      if (mode === "interrupted") {
        assert.equal(move.hits, 0);
        assert.equal(d.target.hp, 100);
        assert.equal(sawBeamActive, false);
        assert.deepEqual(lines, ["Daddy's Special!"]);
      } else if (mode === "miss") {
        assert(move.done && sawBeamActive && sawLightningArc && sawImpactBurst);
        assert.equal(move.hits, 0);
        assert.equal(d.target.hp, 100);
        assert.equal(bodyMesh.material, originalMat, "should restore original caster material after recovery");
      } else if (mode === "normal") {
        assert(move.done && sawBeamActive && sawLightningArc && sawImpactBurst);
        assert(parryStart !== null && parryStart >= 0.55 && parryStart <= 0.72);
        assert.equal(move.ticksApplied, 5, "should evaluate all 5 beam ticks");
        assert.equal(move.hits, 1, "final tick lands via landSuperHit");
        assert.equal(d.target.hp, 70, "total multi-tick damage equals 30");
        assert.equal(d.target.launch.dir, dir);
        assert(sawBeamHitPopup, "should show DADDY'S SPECIAL! popup on final impact");
        assert.equal(bodyMesh.material, originalMat, "should revert Rishi back to his normal material");
        assert.deepEqual(lines, ["Daddy's Special!", "HAAA!"]);
        assert(score.includes("whoosh") && score.includes("thud"));
      } else {
        assert(move.done);
        assert.equal(move.hits, 0);
        assert.equal(move.parries, 1);
        assert.equal(d.target.hp, mode === "late-parry" ? 76 : 100);
        assert.equal(bodyMesh.material, originalMat, "should restore caster material after parry");
      }

      const disposed = [];
      for (const item of [...move.geometries, ...move.materials]) {
        item.addEventListener("dispose", () => disposed.push(item));
      }
      move.dispose();
      assert.equal(d.scene.children.length, 0);
      assert.equal(bodyMesh.material, originalMat, "original material must be restored on dispose");
      assert.equal(new Set(disposed).size, move.geometries.length + move.materials.length);
      assert(move.textures.every(x => x.disposed));
      originalMat.dispose();
    });
  }
}
