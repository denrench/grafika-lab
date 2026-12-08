/* ==========================================================================
   GRAFIX LAB — 3D CONSTRUCTIVE SOLID GEOMETRY (BSP-TREE BOOLEAN ENGINE)
   Supports true 3D Union (A ∪ B), Subtract (A − B), and Intersect (A ∩ B)
   ========================================================================== */

window.GrafikaCSG = (function () {
  'use strict';

  const EPS = 1e-4;

  function Vec(x, y, z) {
    this.x = x; this.y = y; this.z = z;
  }
  Vec.prototype = {
    clone() { return new Vec(this.x, this.y, this.z); },
    neg() { return new Vec(-this.x, -this.y, -this.z); },
    add(a) { return new Vec(this.x + a.x, this.y + a.y, this.z + a.z); },
    sub(a) { return new Vec(this.x - a.x, this.y - a.y, this.z - a.z); },
    mul(s) { return new Vec(this.x * s, this.y * s, this.z * s); },
    dot(a) { return this.x * a.x + this.y * a.y + this.z * a.z; },
    lerp(a, t) { return this.add(a.sub(this).mul(t)); },
    len() { return Math.sqrt(this.dot(this)); },
    unit() {
      const l = this.len();
      return l > 1e-9 ? this.mul(1 / l) : new Vec(0, 0, 1);
    },
    cross(a) {
      return new Vec(
        this.y * a.z - this.z * a.y,
        this.z * a.x - this.x * a.z,
        this.x * a.y - this.y * a.x
      );
    }
  };

  function Plane(normal, w) {
    this.normal = normal;
    this.w = w;
  }
  Plane.fromPoints = function (a, b, c) {
    const n = b.sub(a).cross(c.sub(a));
    const l = n.len();
    if (l < 1e-9) return null;
    const un = n.mul(1 / l);
    return new Plane(un, un.dot(a));
  };
  Plane.prototype = {
    clone() { return new Plane(this.normal.clone(), this.w); },
    flip() { this.normal = this.normal.neg(); this.w = -this.w; },
    splitPolygon(polygon, coplanarFront, coplanarBack, front, back) {
      const COPLANAR = 0, FRONT = 1, BACK = 2, SPANNING = 3;
      let polygonType = 0;
      const types = [];
      const verts = polygon.vertices;
      for (let i = 0; i < verts.length; i++) {
        const t = this.normal.dot(verts[i]) - this.w;
        const type = (t < -EPS) ? BACK : (t > EPS) ? FRONT : COPLANAR;
        polygonType |= type;
        types.push(type);
      }
      if (polygonType === COPLANAR) {
        (this.normal.dot(polygon.plane.normal) > 0 ? coplanarFront : coplanarBack).push(polygon);
      } else if (polygonType === FRONT) {
        front.push(polygon);
      } else if (polygonType === BACK) {
        back.push(polygon);
      } else {
        const f = [], b = [];
        for (let i = 0; i < verts.length; i++) {
          const j = (i + 1) % verts.length;
          const ti = types[i], tj = types[j];
          const vi = verts[i], vj = verts[j];
          if (ti !== BACK) f.push(vi);
          if (ti !== FRONT) b.push(ti !== BACK ? vi.clone() : vi);
          if ((ti | tj) === SPANNING) {
            const denom = this.normal.dot(vj.sub(vi));
            const t = Math.abs(denom) > 1e-9 ? (this.w - this.normal.dot(vi)) / denom : 0.5;
            const v = vi.lerp(vj, Math.max(0, Math.min(1, t)));
            f.push(v);
            b.push(v.clone());
          }
        }
        if (f.length >= 3) {
          const pf = new Polygon(f, polygon.shared);
          if (pf.plane) front.push(pf);
        }
        if (b.length >= 3) {
          const pb = new Polygon(b, polygon.shared);
          if (pb.plane) back.push(pb);
        }
      }
    }
  };

  function Polygon(vertices, shared) {
    this.vertices = vertices;
    this.shared = shared;
    this.plane = null;
    for (let i = 0; i < vertices.length - 2 && !this.plane; i++) {
      this.plane = Plane.fromPoints(vertices[0], vertices[i + 1], vertices[i + 2]);
    }
  }
  Polygon.prototype = {
    clone() {
      return new Polygon(this.vertices.map(v => v.clone()), this.shared);
    },
    flip() {
      this.vertices.reverse();
      if (this.plane) this.plane.flip();
    }
  };

  function Node(polygons, depth) {
    this.plane = null;
    this.front = null;
    this.back = null;
    this.polygons = [];
    if (polygons && polygons.length) this.build(polygons, depth || 0);
  }
  Node.prototype = {
    clone() {
      const node = new Node();
      node.plane = this.plane && this.plane.clone();
      node.front = this.front && this.front.clone();
      node.back = this.back && this.back.clone();
      node.polygons = this.polygons.map(p => p.clone());
      return node;
    },
    invert() {
      for (let i = 0; i < this.polygons.length; i++) this.polygons[i].flip();
      if (this.plane) this.plane.flip();
      if (this.front) this.front.invert();
      if (this.back) this.back.invert();
      const temp = this.front;
      this.front = this.back;
      this.back = temp;
    },
    clipPolygons(polygons) {
      if (!this.plane) return polygons.slice();
      let front = [], back = [];
      for (let i = 0; i < polygons.length; i++) {
        this.plane.splitPolygon(polygons[i], front, back, front, back);
      }
      if (this.front) front = this.front.clipPolygons(front);
      if (this.back) back = this.back.clipPolygons(back);
      else back = [];
      return front.concat(back);
    },
    clipTo(bsp) {
      this.polygons = bsp.clipPolygons(this.polygons);
      if (this.front) this.front.clipTo(bsp);
      if (this.back) this.back.clipTo(bsp);
    },
    allPolygons() {
      let polygons = this.polygons.slice();
      if (this.front) polygons = polygons.concat(this.front.allPolygons());
      if (this.back) polygons = polygons.concat(this.back.allPolygons());
      return polygons;
    },
    build(polygons, depth) {
      if (!polygons.length) return;
      if (depth > 85) {
        this.polygons = this.polygons.concat(polygons);
        return;
      }
      if (!this.plane) {
        // Pick a balanced splitter near middle
        const mid = polygons[Math.floor(polygons.length / 2)];
        this.plane = mid.plane.clone();
      }
      const front = [], back = [];
      for (let i = 0; i < polygons.length; i++) {
        this.plane.splitPolygon(polygons[i], this.polygons, this.polygons, front, back);
      }
      if (front.length) {
        if (!this.front) this.front = new Node();
        this.front.build(front, depth + 1);
      }
      if (back.length) {
        if (!this.back) this.back = new Node();
        this.back.build(back, depth + 1);
      }
    }
  };

  function CSG(polygons) {
    this.polygons = polygons || [];
  }
  CSG.prototype = {
    clone() {
      return new CSG(this.polygons.map(p => p.clone()));
    },
    union(other) {
      const a = new Node(this.clone().polygons);
      const b = new Node(other.clone().polygons);
      a.clipTo(b);
      b.clipTo(a);
      b.invert();
      b.clipTo(a);
      b.invert();
      a.build(b.allPolygons(), 0);
      return new CSG(a.allPolygons());
    },
    subtract(other) {
      const a = new Node(this.clone().polygons);
      const b = new Node(other.clone().polygons);
      a.invert();
      a.clipTo(b);
      b.clipTo(a);
      b.invert();
      b.clipTo(a);
      b.invert();
      a.build(b.allPolygons(), 0);
      a.invert();
      return new CSG(a.allPolygons());
    },
    intersect(other) {
      const a = new Node(this.clone().polygons);
      const b = new Node(other.clone().polygons);
      a.invert();
      b.clipTo(a);
      b.invert();
      a.clipTo(b);
      b.clipTo(a);
      a.build(b.allPolygons(), 0);
      a.invert();
      return new CSG(a.allPolygons());
    }
  };

  // Convert GRAFIX LAB mesh ({ vertices: [[x,y,z],...], faces: [{idx, color, ...}] }) to CSG
  function fromMesh(mesh) {
    const polys = [];
    if (!mesh || !mesh.vertices || !mesh.faces) return new CSG(polys);
    const V = mesh.vertices;
    for (const f of mesh.faces) {
      if (!f.idx || f.idx.length < 3) continue;
      // Fan-triangulate faces with > 3 vertices so every BSP polygon is strictly planar
      const v0 = V[f.idx[0]];
      if (!v0) continue;
      for (let i = 1; i < f.idx.length - 1; i++) {
        const v1 = V[f.idx[i]];
        const v2 = V[f.idx[i + 1]];
        if (!v1 || !v2) continue;
        const p = new Polygon(
          [new Vec(v0[0], v0[1], v0[2]), new Vec(v1[0], v1[1], v1[2]), new Vec(v2[0], v2[1], v2[2])],
          { color: f.customColor || f.color || '#D6BFA8' }
        );
        if (p.plane) polys.push(p);
      }
    }
    return new CSG(polys);
  }

  // Convert CSG polygons back to raw { vertices, faces } with quantized vertex welding
  function toRawMesh(csg, overrideColor) {
    const vertices = [];
    const vertMap = new Map();
    const faces = [];

    function getVertIdx(v) {
      const kx = Math.round(v.x * 100);
      const ky = Math.round(v.y * 100);
      const kz = Math.round(v.z * 100);
      const key = `${kx},${ky},${kz}`;
      if (vertMap.has(key)) return vertMap.get(key);
      const idx = vertices.length;
      vertices.push([
        Math.round(v.x * 1000) / 1000,
        Math.round(v.y * 1000) / 1000,
        Math.round(v.z * 1000) / 1000
      ]);
      vertMap.set(key, idx);
      return idx;
    }

    const maxPolys = 2600;
    const list = csg.polygons.length > maxPolys ? csg.polygons.slice(0, maxPolys) : csg.polygons;

    for (const poly of list) {
      const idx = [];
      for (const v of poly.vertices) {
        const vi = getVertIdx(v);
        if (idx.length === 0 || idx[idx.length - 1] !== vi) {
          idx.push(vi);
        }
      }
      if (idx.length > 2 && idx[0] === idx[idx.length - 1]) idx.pop();
      if (idx.length < 3) continue;
      // Check non-degenerate area
      const a = vertices[idx[0]], b = vertices[idx[1]], c = vertices[idx[2]];
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
      if (cx * cx + cy * cy + cz * cz < 1e-4) continue;

      faces.push({
        idx,
        color: overrideColor || (poly.shared && poly.shared.color) || '#D6BFA8'
      });
    }

    return { vertices, faces };
  }

  function booleanOp(meshA, meshB, op, overrideColor) {
    const csgA = fromMesh(meshA);
    const csgB = fromMesh(meshB);
    let result;
    if (op === 'union') result = csgA.union(csgB);
    else if (op === 'subtract') result = csgA.subtract(csgB);
    else if (op === 'intersect') result = csgA.intersect(csgB);
    else return null;
    return toRawMesh(result, overrideColor);
  }

  return {
    fromMesh,
    toRawMesh,
    booleanOp
  };
})();
