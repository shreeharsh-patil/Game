// Animation helpers use the local clock of the move. A beat has a short
// attack and a longer release, with zero velocity at either end.
function skillEase(u) {
  u = L(u);
  return u * u * (3 - 2 * u);
}
function skillBeat(t, peak, attack, release) {
  return skillEase(1 - Math.abs(t - peak) / (t < peak ? attack : release));
}

// Keep both soles planted while the pelvis moves over the lead or rear foot.
// B is the same two-leg IK solver used by V, the fighter's guard pose.
function skillStance(pose, shift, dip, twist) {
  const height = pose.rootY - dip;
  Object.assign(pose, B(height, .24 - shift, -.26 - shift));
  pose.rootZ += shift;
  pose.rootY = height;
  pose.hipsT += twist;
  pose.chestT += twist * .45;
  return pose;
}

// Flinch on the early contacts only. The combat simulation owns the final
// hit, shield, knockout and parry. Never change the defender's world position.
function skillBrace(t, id, shots, clock = 1) {
  let impact = 0, turn = 0, brace = 0;
  for (let i = 0; i < shots.length; i++) {
    const shot = shots[i];
    const age = (t - ((shot.at ?? shot.launch) + (shot.flight ?? shot.fly))) / clock;
    brace += skillBeat(age, -.08, .34, .15);
    if (i === shots.length - 1 || age < 0) continue;
    const hit = skillBeat(age, .055, .055, .31);
    impact += hit;
    turn += i % 2 ? -hit : hit;
  }
  const p = I(V(t, id), Kl(t, id), skillEase(t / (.48 * clock)));
  p.spineF += .15 * brace - .32 * impact;
  p.spineT += .32 * turn;
  p.headF += .16 * brace - .22 * impact;
  p.headS -= .18 * turn;
  p.lShF += .41 * brace - .24 * impact;
  p.rShF += .37 * brace - .24 * impact;
  p.lShO += .25 * impact;
  p.rShO += .25 * impact;
  return skillStance(p, -.075 * impact, .04 * brace, .12 * turn);
}

// One indexed strip per moving object. History is in world space, so the
// tapered tail follows the actual animated path even on a mirrored attack.
class SkillRibbon {
  constructor(parent, color, width, lifetime) {
    this.width = width;
    this.lifetime = lifetime;
    const count = 16, indices = [];
    this.history = Array.from({length: count}, () => new O());
    this.times = new Float64Array(count);
    this.length = 0;
    this.position = new Ee(new Float32Array(count * 6), 3);
    this.tint = new Ee(new Float32Array(count * 8), 4);
    const geometry = new we();
    geometry.setAttribute("position", this.position);
    geometry.setAttribute("color", this.tint);
    for (let i = 2; i < count * 2; i += 2) indices.push(i - 2, i - 1, i, i, i - 1, i + 1);
    geometry.setIndex(indices);
    this.mesh = new C(geometry, new h({
      color, side: 2, vertexColors: true, transparent: true,
      depthWrite: false, toneMapped: false
    }));
    this.mesh.name = "skill-ribbon";
    this.mesh.visible = false;
    this.mesh.frustumCulled = false;
    parent.add(this.mesh);
  }
  clear() {
    this.length = 0;
    this.mesh.visible = false;
  }
  sample(t, point) {
    const {history, times, lifetime, mesh} = this;
    if (this.length && t < times[0]) this.clear();
    while (this.length && t - times[this.length - 1] > lifetime) this.length--;
    if (point) {
      if (!this.length || t - times[0] >= lifetime / (history.length - 1)) {
        this.length = Math.min(history.length, this.length + 1);
        for (let i = this.length - 1; i > 0; i--) {
          history[i].copy(history[i - 1]);
          times[i] = times[i - 1];
        }
        times[0] = t;
      }
      history[0].copy(point);
    }
    mesh.visible = this.length > 1;
    if (!mesh.visible) return;
    for (let i = 0; i < this.length; i++) {
      const a = history[Math.max(0, i - 1)], b = history[Math.min(this.length - 1, i + 1)];
      const dx = a.x - b.x, dy = a.y - b.y, p = history[i];
      const life = 1 - (t - times[i]) / lifetime;
      const radius = this.width * life / Math.max(.018, Math.hypot(dx, dy));
      this.position.setXYZ(i * 2, p.x - dy * radius, p.y + dx * radius, p.z);
      this.position.setXYZ(i * 2 + 1, p.x + dy * radius, p.y - dx * radius, p.z);
      const alpha = i === this.length - 1 ? 0 : .68 * life * life;
      this.tint.setXYZW(i * 2, 1, 1, 1, alpha);
      this.tint.setXYZW(i * 2 + 1, 1, 1, 1, alpha * .16);
    }
    mesh.geometry.setDrawRange(0, (this.length - 1) * 6);
    this.position.needsUpdate = this.tint.needsUpdate = true;
  }
}

const skillColors = {
  deepam_schoolboy: 0xffd16b, shade: 0x60ddff, hetav: 0x54fcdf,
  kenneth: 0x6affcc, abhishek: 0xffab59, aryan: 0xff9260,
  tushar: 0xffdb73, dwayne: 0x70fb8e, dhruv_singer: 0xdca1ff
};

// Sample after the rig's clip has advanced. Only allocate when a fighter
// uses a special. The two strips are reused for the rest of the match.
function trackSpecial(battle, fighter, rig) {
  const attack = fighter.attack, id = attack?.def.id;
  const active = battle.phase === "fight" && (id === "special1" || id === "special2");
  let pair = rig.skillTrails;
  if (!active) {
    if (pair?.attack) {
      pair.attack = null;
      pair.left.clear();
      pair.right.clear();
    }
    return;
  }
  const color = skillColors[fighter.char.id];
  if (!color || !rig.j) return;
  if (!pair) {
    const root = new x();
    battle.ctx.scene.add(root);
    pair = rig.skillTrails = {
      root, pos: new O(), left: new SkillRibbon(root, color, .061, .125),
      right: new SkillRibbon(root, color, .061, .125)
    };
  }
  if (attack !== pair.attack) {
    pair.left.clear();
    pair.right.clear();
    pair.attack = attack;
  }
  const time = attack.frame * st;
  const show = attack.frame <= attack.def.startup + attack.def.active + 3;
  const joint = fighter.char.id === "shade"
    ? (id === "special1" ? "ForeArm" : "Leg")
    : (id === "special1" ? "Hand" : "Foot");
  pair.left.sample(time, !show ? null : joint === "Hand" ? rig.handWorld("l", pair.pos) : rig.j["Left" + joint].bone.getWorldPosition(pair.pos));
  pair.right.sample(time, !show ? null : joint === "Hand" ? rig.handWorld("r", pair.pos) : rig.j["Right" + joint].bone.getWorldPosition(pair.pos));
}

function disposeSpecialTrails(rig) {
  const pair = rig.skillTrails;
  if (!pair) return;
  pair.root.removeFromParent();
  for (const trail of [pair.left, pair.right]) {
    trail.mesh.geometry.dispose();
    trail.mesh.material.dispose();
  }
  rig.skillTrails = null;
}
