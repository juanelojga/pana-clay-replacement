// node_modules/svelte/src/internal/shared/utils.js
var e = Array.isArray, t = Array.prototype.indexOf, n = Array.prototype.includes, r = Array.from, i = Object.defineProperty, a = Object.getOwnPropertyDescriptor, o = Object.getOwnPropertyDescriptors, s = Object.prototype, c = Array.prototype, l = Object.getPrototypeOf, u = Object.isExtensible, d = () => {};
function f(e) {
	for (var t = 0; t < e.length; t++) e[t]();
}
function p() {
	var e, t;
	return {
		promise: new Promise((n, r) => {
			e = n, t = r;
		}),
		resolve: e,
		reject: t
	};
}
function m(e, t) {
	if (Array.isArray(e)) return e;
	if (t === void 0) return Array.from(e);
	if (!(Symbol.iterator in Object(e))) {
		let n = Math.min(t, e.length);
		return Array.from({ length: n }, (t, n) => e[n]);
	}
	let n = [];
	for (let r of e) if (n.push(r), n.length === t) break;
	return n;
}
// node_modules/svelte/src/internal/client/constants.js
var h = 1 << 24, g = 1024, _ = 2048, v = 4096, y = 8192, b = 16384, x = 32768, S = 1 << 25, C = 65536, w = 1 << 19, T = 1 << 20, E = 1 << 25, D = 1 << 21, ee = 1 << 22, te = 1 << 23, ne = 1 << 26, re = Symbol("$state"), ie = Symbol("component"), ae = Symbol("legacy props"), oe = Symbol("attributes"), se = Symbol("class"), ce = Symbol("style"), le = Symbol("text"), ue = Symbol("form reset");
new class extends Error {
	name = "StaleReactionError";
	message = "The reaction that called `getAbortSignal()` was re-run or destroyed";
}();
var de = !!globalThis.document?.contentType && globalThis.document.contentType.includes("xml"), fe = {}, pe = Symbol("uninitialized"), me = "http://www.w3.org/2000/svg", he = "http://www.w3.org/1998/Math/MathML";
function ge() {
	console.warn("https://svelte.dev/e/derived_inert");
}
function _e(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
function ve() {
	console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function ye() {
	console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
// node_modules/svelte/src/internal/client/dom/hydration.js
var O = !1;
function be(e) {
	O = e;
}
var k;
function xe(e) {
	if (e === null) throw _e(), fe;
	return k = e;
}
function Se() {
	return xe(bn(k));
}
function A(e) {
	if (O) {
		if (bn(k) !== null) throw _e(), fe;
		k = e;
	}
}
function Ce(e = 1) {
	if (O) {
		for (var t = e, n = k; t--;) n = bn(n);
		k = n;
	}
}
function we(e = !0) {
	for (var t = 0, n = k;;) {
		if (kn(n) === 8) {
			var r = zn(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = bn(n);
		e && In(n), n = i;
	}
}
function Te(e) {
	if (!e || kn(e) !== 8) throw _e(), fe;
	return zn(e) ?? "";
}
// node_modules/svelte/src/internal/client/reactivity/equality.js
function Ee(e) {
	return e === this.v;
}
function De(e, t) {
	return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
}
function Oe(e) {
	return !De(e, this.v);
}
// node_modules/svelte/src/internal/shared/errors.js
function ke(e) {
	throw Error("https://svelte.dev/e/lifecycle_outside_component");
}
function Ae(e, t, n) {
	throw Error("https://svelte.dev/e/each_key_duplicate");
}
function je(e) {
	throw Error("https://svelte.dev/e/effect_in_teardown");
}
function Me() {
	throw Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Ne(e) {
	throw Error("https://svelte.dev/e/effect_orphan");
}
function Pe() {
	throw Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Fe() {
	throw Error("https://svelte.dev/e/invalid_bundler_config");
}
function Ie(e) {
	throw Error("https://svelte.dev/e/props_invalid_value");
}
function Le() {
	throw Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Re() {
	throw Error("https://svelte.dev/e/state_prototype_fixed");
}
function ze() {
	throw Error("https://svelte.dev/e/state_unsafe_mutation");
}
function Be() {
	throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
// node_modules/svelte/src/internal/shared/clone.js
var Ve = [];
function He(e, t = !1, n = !1) {
	return Ue(e, new Map(), "", Ve, null, n);
}
function Ue(t, n, r, i, a = null, o = !1) {
	if (typeof t == "object" && t) {
		var c = n.get(t);
		if (c !== void 0) return c;
		if (t instanceof Map) return new Map(t);
		if (t instanceof Set) return new Set(t);
		if (e(t)) {
			var u = Array(t.length);
			n.set(t, u), a !== null && n.set(a, u);
			for (var d = 0; d < t.length; d += 1) {
				var f = t[d];
				d in t && (u[d] = Ue(f, n, r, i, null, o));
			}
			return u;
		}
		if (l(t) === s) {
			u = {}, n.set(t, u), a !== null && n.set(a, u);
			for (var p of Object.keys(t)) u[p] = Ue(t[p], n, r, i, null, o);
			return u;
		}
		if (t instanceof Date) return t.getTime(), structuredClone(t);
		if (typeof t.toJSON == "function" && !o) return Ue(t.toJSON(), n, r, i, t);
	}
	if (t instanceof EventTarget) return t;
	try {
		return structuredClone(t);
	} catch {
		return t;
	}
}
// node_modules/svelte/src/internal/client/dom/task.js
var We = [];
function Ge() {
	var e = We;
	We = [], f(e);
}
function Ke(e) {
	if (We.length === 0 && !Dt) {
		var t = We;
		queueMicrotask(() => {
			t === We && Ge();
		});
	}
	We.push(e);
}
function qe() {
	for (; We.length > 0;) Ge();
}
// node_modules/svelte/src/internal/client/reactivity/status.js
var Je = ~(_ | v | g);
function Ye(e, t) {
	e.f = e.f & Je | t;
}
function Xe(e) {
	e.f & 512 || e.edges === null ? Ye(e, g) : Ye(e, v);
}
// node_modules/svelte/src/internal/client/context.js
var Ze = null;
function Qe(e) {
	Ze = e;
}
function j(e, t = !1, n) {
	Ze = {
		p: Ze,
		i: !1,
		c: null,
		e: null,
		s: e,
		x: null,
		r: V,
		l: null
	};
}
function $e(e) {
	var t = Ze, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) lr(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, Ze = t.p, et(e);
}
function et(e = {}) {
	return i(e, ie, { value: !0 }), e;
}
function tt() {
	return !0;
}
// node_modules/svelte/src/internal/client/custom-renderer/state.js
var nt = null;
// node_modules/svelte/src/internal/client/reactivity/async.js
function rt(e, t, n, r) {
	r(t.map(tt() ? at : st));
}
function it(e) {
	for (; e.merged !== null;) e = e.merged;
	return e;
}
function at(e) {
	var t = 2 | _;
	return V !== null && (V.f |= w), {
		ctx: Ze,
		deps: null,
		dv: null,
		edges: null,
		effects: null,
		equals: Ee,
		f: t,
		fn: e,
		reactions: null,
		rv: 0,
		v: pe,
		wv: 0,
		parent: V,
		ac: null
	};
}
var ot = Symbol("obsolete");
function M(e) {
	let t = at(e);
	return Gr(t), t;
}
function st(e) {
	let t = at(e);
	return t.equals = Oe, t;
}
function ct(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) xr(t[n]);
	}
}
function lt(e) {
	var t = V, n = e.parent;
	if (!Lr && n !== null && e.v !== pe && n.f & 24576) return ge(), Xe(e), e.v;
	Ur(n);
	try {
		return ct(e), yi(e);
	} finally {
		Ur(t);
	}
}
function ut(e) {
	var t = e;
	if (pi(t)) {
		var n = wt?.records, r = n?.get(t);
		r !== void 0 && ui(r.deps, r.dv) ? (n.delete(t), Ei(t, r)) : lt(t);
	}
}
function dt(e) {
	var t = Ct, n = t.get(e);
	if (n !== void 0 || ni !== null && !(e.f & 512) && (n = oi(e), n !== void 0)) return n;
	var r = ri, i = wt, a = St.get(e), o = a ?? e, s = a === void 0 ? (e.f & ne) !== 0 : a.assigned, c = i.get_record(e);
	return s && !di((c ?? e).deps, o.wv) ? n = o : c !== void 0 && ui(c.deps, c.dv) ? n = c : a === void 0 && !s && e.dv !== null && ui(e.deps, e.dv) ? n = e : (lt(e), n = i.records?.get(e) ?? e), e.f & 512 ? t.set(e, n) : ni !== null && si(e, n, r), n;
}
function ft(e) {
	if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = d), ji(t), yr(t));
}
function pt(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && Mi(t);
}
// node_modules/svelte/src/internal/client/reactivity/batch.js
var mt = null, ht = null, gt = null, _t = null, vt = null;
function yt(e) {
	vt = e;
}
function bt(e) {
	var t = vt = {
		reverted_values: new Map(vt?.reverted_values),
		derived_cache: new Map(),
		parent: vt
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function xt(e) {
	for (var t = vt; t !== null; t = t.parent) t.reverted_values.delete(e), t.derived_cache.clear();
}
var St = null, Ct = null, wt = null, Tt = null, Et = new Set(), Dt = !1, Ot = null, kt = null, At = 0, jt = null, Mt = 0, Nt = 1, Pt = null, Ft = class e {
	id = Nt++;
	started = !1;
	linked = !0;
	prev = null;
	next = null;
	async_deriveds = new Map();
	current = new Map();
	previous = new Map();
	records = null;
	folded = [];
	#e = new Map();
	#t = new Map();
	#n = new Map();
	#r = [];
	#i = null;
	#a = new Map();
	#o = [];
	#s = new Set();
	#c = new Set();
	is_fork = !1;
	merged = null;
	merge_requests = new Set();
	#l = !1;
	constructor() {
		ht === null ? mt = ht = this : (ht.next = this, this.prev = ht), ht = this;
	}
	#u() {
		return !1;
	}
	#d(e) {
		return this.#s.has(e) || !!(e.f & 33554432) && !this.#c.has(e);
	}
	is_skipped(e) {
		for (var t = e; t !== null; t = t.parent) if (this.#d(t)) return !0;
		return !1;
	}
	is_blocked_by(e, t = null) {
		return !1;
	}
	is_boundary_ready(e) {
		return !0;
	}
	skip_effect(e) {
		this.#s.add(e), this.#c.delete(e);
	}
	unskip_effect(e) {
		(this.#s.delete(e) || !this.#c.has(e) && (e.f & 33554432 || this.folded.some((t) => t.#s.has(e)))) && this.revalidate_branch(e), this.#c.add(e);
	}
	unskip_new_effect(e) {
		this.#c.add(e);
	}
	revalidate_branch(e) {
		for (var t = e.first; t !== null; t = t.next) {
			var n = t.f;
			!(n & 24576) && !this.#d(t) && (!(n & 131168) && t.fn !== null && this.schedule(t, v), this.revalidate_branch(t));
		}
	}
	#f() {
		var e = [];
		for (let i of this.#o) if (!(i.f & 16384 || !(i.f & 6144))) {
			for (var t = i, n = !1; t.parent !== null;) {
				t = t.parent;
				var r = t.f;
				if (r & 96) {
					if (!(r & 1024)) {
						n = !0;
						break;
					}
					t.f ^= g;
				}
			}
			n || e.push(t);
		}
		return this.#o = [], e;
	}
	#p() {
		for (var e = this; e !== null;) e = e.#m();
	}
	#m() {
		if (gt = _t = this, this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (vt?.derived_cache.clear(), this.started = !0, Pt = this.id, this.#a.size > 0) {
			for (let [e, t] of this.#a) this.#S(e, t);
			this.#a.clear();
		}
		this.activate();
		for (var n = Ot = [], r = [], i = kt = []; this.#o.length > 0;) {
			At++ > 1e3 && (this.#w(), Lt());
			for (let e of this.#f()) try {
				this.#h(e, n, r);
			} catch (t) {
				throw qt(e, !0), this.#u() || this.discard(), t;
			}
			if (this.#o.length > 0) {
				for (let e of r) this.#o.push(e);
				for (let e of n) this.#o.push(e);
				r.length = 0, n.length = 0;
			}
		}
		if (gt = null, i.length > 0) {
			var a = e.ensure();
			for (let e of i) e.f & 1024 || a.schedule(e, v);
		}
		if (Ot = null, kt = null, this.merge_requests.size > 0) {
			let e = Array.from(this.merge_requests, it).filter((e) => e !== this && e.linked && !e.is_fork).sort((e, t) => e.id - t.id);
			if (this.merge_requests.clear(), e.length > 0) {
				this.#b(r), this.#b(n);
				for (var o = this, s = e.length; s--;) {
					var c = e[s];
					c !== o && (c.#v(o), o = c);
				}
				return o;
			}
		}
		if (this.#u()) {
			this.#b(r), this.#b(n);
			for (let e of this.#s) qt(e);
			return i.length > 0 ? gt : null;
		}
		let l = this.#g();
		if (l) return this.#b(r), this.#b(n), l.#v(this), l;
		this.#C(!0), this.#x(this.#e);
		var u = Rt, d = zt;
		try {
			Rt = !0, Ut(n, Ut(r));
		} finally {
			Rt = u, zt = d;
		}
		this.#i?.resolve();
		var f = gt;
		if (this.#n.size === 0 && (this.#o.length === 0 || f !== null) && this.#w(), f !== null && vt !== null) for (let [e, t] of vt.reverted_values) f.previous.get(e)?.wv !== t.wv && vt.reverted_values.delete(e);
		return f;
	}
	#h(e, t, n) {
		e.f ^= g;
		for (var r = e.first; r !== null;) {
			var i = r.f, a = !!(i & 96);
			if (!(a && i & 1024 || i & 139264 || this.#d(r)) && r.fn !== null) {
				a ? r.f ^= g : i & 4 ? t.push(r) : pi(r) && Mi(r);
				var o = r.first;
				if (o !== null) {
					r = o;
					continue;
				}
			}
			for (; r !== null;) {
				var s = r.next;
				if (s !== null) {
					r = s;
					break;
				}
				r = r.parent;
			}
		}
	}
	#g() {
		for (var e = this.prev; e !== null; e = e.prev) if (!e.is_fork && this.#_(e)) return e;
		return null;
	}
	#_(e) {
		for (let t of this.current.keys()) if (e.current.has(t)) return !0;
		return !1;
	}
	#v(e) {
		for (let t of e.merge_requests) this.merge_requests.add(t);
		e.merge_requests.clear();
		for (let [t, n] of e.current) {
			if (!this.previous.has(t)) {
				let n = e.previous.get(t);
				n && this.previous.set(t, n);
			}
			this.current.set(t, n);
		}
		for (let [t, n] of e.async_deriveds) {
			let e = this.async_deriveds.get(t);
			e && e !== n && n.promise.then(e.resolve, e.reject), this.async_deriveds.set(t, n);
		}
		for (let [t, n] of e.records ?? []) t.f & 16 || (this.records?.get(t), (this.records ??= new Map()).set(t, n), e.records?.delete(t));
		if (e.async_deriveds.clear(), e.#n.size > 0) {
			for (let [t, n] of e.#n) this.#n.set(t, (this.#n.get(t) ?? 0) + n);
			e.#n.clear();
		}
		if (e.#r.length > 0) {
			for (let t of e.#r) this.#r.push(t);
			e.#r.length = 0;
		}
		if (e.#a.size > 0) {
			for (let [t, n] of e.#a) this.#y(t, n);
			e.#a.clear();
		}
		let t = () => e.discard();
		this.oncommit(t), this.ondiscard(t), e.merged = this, e.#w();
	}
	#y(e, t) {
		(t === 2048 || this.#a.get(e) !== 2048) && this.#a.set(e, t);
	}
	#b(e) {
		for (var t = 0; t < e.length; t += 1) {
			var n = e[t], r = n.f & (_ | v);
			r !== 0 && (this.#y(n, n.dv === null ? v : r), Ye(n, g));
		}
	}
	capture(e, t, n, r = !1, i = null) {
		var a = this.previous.get(e), o = Wt(this, e);
		a === void 0 && (a = o?.previous.get(e), a !== void 0 || e.v === pe && e.f & 4194306 || (a = {
			v: e.v,
			wv: e.wv,
			e: (e.f & te) !== 0,
			assigned: (e.f & ne) !== 0
		}), a !== void 0 && this.previous.set(e, a)), Lr ? xt(e) : a !== void 0 && (vt?.reverted_values.set(e, a), vt?.derived_cache.clear());
		var s = {
			v: t,
			wv: n ? e.wv : ci(),
			e: r,
			assigned: !!(e.f & 2),
			async: (e.f & ee) !== 0
		};
		this.current.set(e, s), Rt && (zt ??= new Set()).add(e), St?.set(e, s), n && ii(), Ct?.delete(e), !this.is_fork && o !== null && o.previous.set(e, s), !this.is_fork && !n && o === null && Gt(e, s), n || (jt = null, Mt = 0, this.mark(e, _, i), jt = null, dr && Jt.size > 0 && Yt === 0 && nn());
	}
	deactivate() {
		gt = _t = St = Ct = wt = null;
	}
	flush() {
		var e = bt(this.previous);
		try {
			if (this.#p(), Et.size > 0) for (let e of Et) Et.delete(e), e.linked && !e.#l && e.#p();
		} finally {
			At = 0, Tt = null, Ot = null, kt = null, vt = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#x(this.#t);
		for (let e of this.async_deriveds.values()) e.reject(ot);
		this.#w(), this.#i?.resolve();
	}
	commit_writes() {}
	increment(e) {}
	decrement(e) {}
	oncommit(e) {
		this.#e.set(e, Vt?.size ? Vt : null);
	}
	ondiscard(e) {
		this.#t.set(e, Vt?.size ? Vt : null);
	}
	#x(e) {
		Li(() => {
			for (let [n, r] of e) if (r === null) n(this);
			else {
				var t = bt();
				for (let [e, n] of r) t.reverted_values.has(e) && t.reverted_values.set(e, n);
				try {
					n(this);
				} finally {
					vt = t.parent;
				}
			}
		}), e.clear();
	}
	settled() {
		return (this.#i ??= p()).promise;
	}
	static ensure() {
		if (gt === null) {
			let t = gt = new e();
			_t === null && !Dt && Ke(() => {
				t.started || t.flush();
			});
		}
		return gt;
	}
	activate() {
		gt = this, wt = this, Pt !== this.id && (Pt = null), St = Ct = null;
	}
	get_record(e) {
		for (var t = this.records?.get(e), n = this.folded.length; t === void 0 && n--;) t = this.folded[n].records?.get(e);
		return t;
	}
	mark(e, t, n = null) {
		var r = e.reactions;
		if (r !== null) {
			var i = tt(), a = r.length;
			if (Mt += a, Mt > 1e5 && jt === null && (jt = new Set()), jt !== null) {
				if (jt.has(e)) return;
				jt.add(e);
			}
			for (var o = 0; o < a; o++) {
				var s = r[o], c = s.f;
				if (i || s !== V) {
					var l = (c & _) === 0;
					if (dr && c & 131072) this.is_fork || (l && Ye(s, t), Jt.add(s));
					else if (c & 2) {
						l && Ye(s, t);
						var u = s;
						Ct?.delete(u), this.mark(u, v, n);
					} else if (l) {
						var d = s;
						c & 16 && Bt !== null && (Ye(d, t), Bt.add(d)), n === null ? this.schedule(d, t) : (Ye(d, t), n.push(d));
					}
				}
			}
		}
	}
	schedule(e, t) {
		if (Tt = e, wt !== null && wt !== this && e !== B) this.#y(e, e.f & 2097152 ? t : v);
		else {
			if (_t !== this && B === null) {
				if (this.prev !== null || this.next !== null || this.is_fork) {
					this.#y(e, v);
					return;
				}
				t = v;
			}
			this.#S(e, t);
		}
	}
	#S(e, t) {
		e.f & 2048 || Ye(e, t), this.#o.push(e);
	}
	#C(e = !1) {
		var t = this.records;
		if (t !== null) {
			this.records = null;
			for (let [r, i] of t) if (!(r.f & 16386)) {
				var n = !!(r.f & 4194304) && gi(i) && !gi(r);
				if (e && !n && (Ei(r, i), r.f & 4194304)) for (let e = mt; e !== null; e = e.next) e !== this && !e.records?.has(r) && e.async_deriveds.get(r)?.reject(ot);
				Oi(r);
			}
		}
	}
	#w() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null ? mt = t : e.next = t, t === null ? ht = e : t.prev = e, this.linked = !1, this.#C();
		}
	}
};
function It(e) {
	var t = Dt, n = wt === gt ? null : wt;
	Dt = !0;
	try {
		var r;
		for (e && (It(), r = e());;) {
			if (qe(), gt === null) return r;
			gt.flush();
		}
	} finally {
		Dt = t, wt = n;
	}
}
function Lt() {
	try {
		Pe();
	} catch (e) {
		nr(e, Tt);
	}
}
var Rt = !1, zt = null, Bt = null, Vt = null;
function Ht(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function Ut(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !gt?.is_skipped(i) && !Ht(i) && pi(i)) {
			Bt = new Set();
			var a = Zr;
			if (Mi(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && Cr(i), Bt?.size > 0) {
				var o = vt;
				t !== null && bt(t);
				var s = Vt;
				Vt = new Map(t);
				try {
					for (let e of Bt) {
						if (e.f & 24576 || gt?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) Bt.has(n) && (Bt.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || gt?.is_skipped(n) || Mi(n);
						}
					}
				} finally {
					Vt = s, Bt?.clear(), vt = o;
				}
			}
			if (Zr !== a && gt !== null && zt !== null) for (let e of zt) {
				var c = gt.current.get(e);
				c !== void 0 && c.wv > a && (t ??= new Map()).set(e, c);
			}
		}
		zt?.clear();
	}
	return Bt = null, t;
}
function Wt(e, t) {
	for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
	return n;
}
function Gt(e, t) {
	ii(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | te : e.f & ~te, e.f & 2 && (e.f |= ne, Xe(e));
}
function Kt(e) {
	var t = St, n = Ct, r = wt;
	St = Ct = wt = null;
	try {
		e();
	} finally {
		St = t, Ct = n, wt = r;
	}
}
function qt(e, t = !1) {
	if (!(!t && e.f & 32 && e.f & 1024)) {
		Ye(e, g);
		for (var n = e.first; n !== null;) qt(n, t), n = n.next;
	}
}
// node_modules/svelte/src/internal/client/dev/tracing.js
var Jt = new Set(), Yt = 0;
function Xt(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: Ee,
		rv: 0,
		wv: 0
	};
}
function N(e, t) {
	let n = Xt(e, t);
	return Gr(n), n;
}
function Zt(e, t = !1, n = !0) {
	let r = Xt(e);
	return t || (r.equals = Oe), r;
}
function Qt(e) {
	B !== null && (!Vr || B.f & 131072) && tt() && B.f & 4325394 && (Wr === null || !Wr.has(e)) && ze();
}
function P(e, t, n = !1) {
	return Qt(e), $t(e, t, n);
}
function $t(e, t, n = !1) {
	return tn(e, n ? ln(t) : t, kt);
}
function en(e, t) {
	return Qt(e), tn(e, t, kt);
}
function tn(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = St?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = Ft.ensure();
		(e.f & 67110914) == 2050 && lt(e), a.capture(e, t, r, !1, n), tt() && V !== null && V.f & 1024 && !(V.f & 96) && (Yr === null ? Xr([e]) : Yr.push(e));
	} else Lr && xt(e);
	return t;
}
function nn() {
	Kt(rn);
}
function rn() {
	for (let e of Jt) {
		e.f & 1024 && Ye(e, v);
		let t;
		try {
			t = pi(e);
		} catch {
			t = !0;
		}
		t && Mi(e);
	}
	Jt.clear();
}
function an(e, t = 1) {
	var n = U(e), r = t === 1 ? n++ : n--;
	return en(e, n), r;
}
function on(e) {
	$t(e, e.v + 1);
}
function sn(e) {
	return (St?.get(e) ?? e).v;
}
function cn(e) {
	return ((Lr && e.wv <= Rr ? vt?.reverted_values.get(e) : void 0) ?? St?.get(e) ?? e).v;
}
function ln(t) {
	if (typeof t != "object" || !t || re in t || ie in t) return t;
	let n = l(t);
	if (n !== s && n !== c) return t;
	var r = new Map(), i = e(t), o = N(0), u = null, d = $r, f = (e) => {
		if ($r === d) return e();
		var t = B, n = $r;
		Hr(null), ei(d);
		var r = e();
		return Hr(t), ei(n), r;
	};
	i && r.set("length", N(t.length, u));
	var p = (e, t) => f(() => {
		var e = t?.writable ? t.value : pe, n = N(e, u);
		try {
			n.v = ln(e);
		} catch {}
		return n;
	});
	return new Proxy(t, {
		defineProperty(e, t, n) {
			"value" in n && n.configurable !== !1 && n.enumerable !== !1 && n.writable !== !1 || Le(), Qt(o);
			var i = r.get(t);
			return i === void 0 ? f(() => {
				var e = N(n.value, u);
				return r.set(t, e), e;
			}) : $t(i, n.value, !0), !0;
		},
		deleteProperty(e, t) {
			Qt(o);
			var n = r.get(t);
			return n === void 0 && t in e && (n = p(t, a(e, t)), r.set(t, n)), n !== void 0 && ($t(n, pe), on(o)), !0;
		},
		get(e, n, i) {
			if (n === re) return t;
			var o = r.get(n), s = n in e;
			if (o === void 0 && (!s || a(e, n)?.writable) && (o = f(() => N(ln(s ? e[n] : pe), u)), r.set(n, o)), o !== void 0) {
				var c = U(o);
				return c === pe ? void 0 : c;
			}
			return Reflect.get(e, n, i);
		},
		getOwnPropertyDescriptor(e, t) {
			this.has?.(e, t);
			var n = Reflect.getOwnPropertyDescriptor(e, t), i = r.get(t);
			if (i !== void 0) {
				var a = U(i);
				if (a === pe) return;
				if (n && "value" in n) n.value = a;
				else return {
					enumerable: !0,
					configurable: !0,
					value: a,
					writable: !0
				};
			}
			return n;
		},
		has(e, t) {
			if (t === re) return !0;
			var n = r.get(t), i = n === void 0 && Reflect.has(e, t);
			return n !== void 0 || (V !== null || B !== null) && (!i || a(e, t)?.writable) ? (n === void 0 && (n = f(() => N(i ? ln(e[t]) : pe, u)), r.set(t, n)), U(n) !== pe) : i;
		},
		set(e, t, n, s) {
			Qt(o);
			var c = r.get(t), l = t in e;
			if (i && t === "length") for (var u = n; u < sn(c); u += 1) {
				var d = r.get(u + "");
				d === void 0 && u in e && (d = p(u + "", a(e, u)), r.set(u + "", d)), d !== void 0 && $t(d, pe);
			}
			var m = a(e, t);
			if (c === void 0) (!l || m?.writable) && (c = p(t, m), $t(c, ln(n)), r.set(t, c));
			else {
				l = sn(c) !== pe;
				var h = f(() => ln(n));
				$t(c, h);
			}
			if (m?.set && m.set.call(s, n), !l) {
				if (i && typeof t == "string") {
					var g = r.get("length"), _ = Number(t);
					Number.isInteger(_) && _ >= sn(g) && $t(g, _ + 1);
				}
				on(o);
			}
			return !0;
		},
		ownKeys(e) {
			U(o);
			var t = Reflect.ownKeys(e).filter((e) => {
				var t = r.get(e);
				return t === void 0 || cn(t) !== pe;
			});
			for (var [n, i] of r) cn(i) !== pe && !(n in e) && t.push(n);
			return t;
		},
		setPrototypeOf() {
			Re();
		}
	});
}
function un(e) {
	try {
		if (typeof e == "object" && e && re in e) return e[re];
	} catch {}
	return e;
}
function dn(e, t) {
	return Object.is(un(e), un(t));
}
// node_modules/svelte/src/internal/client/dom/operations.js
var fn, pn = Fe, mn = Fe;
function hn() {
	if (fn === void 0) {
		fn = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		pn = a(t, "firstChild").get, mn = a(t, "nextSibling").get, u(e) && (e[se] = void 0, e[oe] = null, e[ce] = void 0, e.__e = void 0), u(n) && (n[le] = void 0);
	}
}
function gn(e) {
	return document.createTextNode(e);
}
function _n() {
	return document.createTextNode("");
}
function vn() {
	return document.createTextNode("");
}
function yn(e) {
	return pn.call(e);
}
function bn(e) {
	return mn.call(e);
}
function F(e, t) {
	if (!O) return yn(e);
	var n = yn(k);
	if (n === null) n = Nn(k, _n());
	else if (t && kn(n) !== 3) {
		var r = _n();
		return Pn(n, r), xe(r), r;
	}
	return t && Dn(n), xe(n), n;
}
function I(e, t = !1) {
	if (!O) {
		var n = yn(e);
		return On(n) && zn(n) === "" ? bn(n) : n;
	}
	if (t) {
		if (kn(k) !== 3) {
			var r = _n();
			return k && Pn(k, r), xe(r), r;
		}
		Dn(k);
	}
	return k;
}
function L(e, t = !1) {
	if (!O) return yn(e);
	var n = F(e, t);
	return A(e), n;
}
function R(e, t = 1, n = !1) {
	let r = O ? k : e;
	for (var i; t--;) i = r, r = bn(r);
	if (!O) return r;
	if (n) {
		if (kn(r) !== 3) {
			var a = _n();
			return r === null ? i && Fn(i, a) : Pn(r, a), xe(a), a;
		}
		Dn(r);
	}
	return xe(r), r;
}
function xn(e) {
	e.textContent = "";
}
function Sn() {
	return Vt !== null && (V.f & x) !== 0;
}
function Cn(e, t, n) {
	return t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function wn() {
	return document.createDocumentFragment();
}
function Tn(e = "") {
	return document.createComment(e);
}
function En(e, t, n = "") {
	if (t.startsWith("xlink:")) e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
	else return e.setAttribute(t, n);
}
function Dn(e) {
	if (e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && kn(t) === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function On(e) {
	return e instanceof Comment;
}
function kn(e) {
	if (e != null) return e.nodeType;
}
function An(e) {
	return e.nodeName;
}
function jn(e) {
	return e.lastChild;
}
function Mn(e) {
	return e.parentNode;
}
function Nn(e, t) {
	return e.appendChild(t);
}
function Pn(e, t) {
	e.before(t);
}
function Fn(e, t) {
	e.after(t);
}
function In(e) {
	e.remove();
}
function Ln(e, t) {
	return e.removeChild(t);
}
function Rn(e, t) {
	e.nodeValue = t;
}
function zn(e) {
	return e.nodeValue;
}
function Bn(e, t) {
	e.value = t ?? "";
}
function Vn(e, t) {
	e.checked = t;
}
function Hn(e, t) {
	let n = e.value;
	e.defaultValue = t, e.value = n;
}
function Un(e, t) {
	let n = e.checked;
	e.defaultChecked = t, e.checked = n;
}
function Wn(e, t) {
	return e.getAttribute(t);
}
function Gn(e, t) {
	e.removeAttribute(t);
}
function Kn(e, t) {
	return e.hasAttribute(t);
}
function qn(e, t) {
	e.innerHTML = t;
}
function Jn(e, t) {
	return document.importNode(e, t);
}
function Yn(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function Xn(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
function Zn(e, t, n, r) {
	e.style.setProperty(t, n, r);
}
function Qn(e, t) {
	e.style.removeProperty(t);
}
function $n(e, t) {
	e.style.cssText = t;
}
function er(e, t, n) {
	e.classList.toggle(t, n);
}
// node_modules/svelte/src/internal/client/error-handling.js
function tr(e) {
	var t = V;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	nr(e, t);
}
function nr(e, t) {
	if (e === fe) throw e;
	if (!(t !== null && t.f & 16384)) {
		for (; t !== null;) {
			if (t.f & 128 && !(t.f & 33570816)) {
				if (!(t.f & 32768)) throw e;
				try {
					t.b.error(e);
					return;
				} catch (t) {
					e = t;
				}
			}
			t = t.parent;
		}
		throw e;
	}
}
// node_modules/svelte/src/internal/client/reactivity/effects.js
function rr(e) {
	V === null && (B === null && Ne(e), Me()), Lr && je(e);
}
function ir(e, t) {
	var n = t.last;
	n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function ar(e, t) {
	var n = V;
	n !== null && n.f & 8192 && (e |= y);
	var r = {
		ctx: Ze,
		deps: null,
		dv: null,
		edges: null,
		nodes: null,
		f: e | _ | 512,
		first: null,
		fn: t,
		last: null,
		next: null,
		parent: n,
		b: n && n.b,
		prev: null,
		teardown: null,
		wv: 0,
		ac: null,
		r: nt
	}, i = r;
	if (e & 4) Ot === null ? Ft.ensure().schedule(r, _) : Ot.push(r);
	else if (t !== null) {
		try {
			Mi(r);
		} catch (e) {
			throw xr(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= C));
	}
	if (i !== null && (i.parent = n, n !== null && ir(i, n), B !== null && B.f & 2 && !(e & 64))) {
		var a = B;
		(a.effects ??= []).push(i);
	}
	return r;
}
function or() {
	return B !== null && !Vr;
}
function sr(e) {
	let t = ar(8, null);
	return Ye(t, g), t.teardown = e, t;
}
function cr(e) {
	rr("$effect");
	var t = V.f;
	if (!B && t & 32 && Ze !== null && !Ze.i) {
		var n = Ze;
		(n.e ??= []).push(e);
	} else return lr(e);
}
function lr(e) {
	return ar(4 | T, e);
}
function ur(e) {
	return rr("$effect.pre"), ar(8 | T, e);
}
var dr = !1;
function fr(e) {
	Ft.ensure();
	let t = ar(64 | w, e);
	return (e = {}) => new Promise((n) => {
		e.outro ? wr(t, () => {
			xr(t), n(void 0);
		}) : (xr(t), n(void 0));
	});
}
function pr(e) {
	return ar(4, e);
}
function mr(e, t = 0) {
	return ar(8 | t, e);
}
function z(e, t = [], n = [], r = []) {
	rt(r, t, n, (t) => {
		ar(8, () => {
			e(...t.map(U));
		});
	});
}
function hr(e, t = 0) {
	return ar(16 | t, e);
}
function gr(e, t = 0) {
	return ar(h | t, e);
}
function _r(e) {
	return ar(32 | w, e);
}
function vr(e) {
	var t = e.teardown;
	if (t !== null) {
		let n = Lr, r = Rr, i = vt, a = B;
		zr(!0), Hr(null);
		try {
			t.call(null);
		} catch (t) {
			nr(t, e.parent);
		} finally {
			zr(n, r), yt(i), Hr(a);
		}
	}
}
function yr(e, t = !1) {
	var n = e.first;
	for (e.first = e.last = null; n !== null;) {
		var r = n.next;
		n.f & 64 ? n.parent = null : xr(n, t), n = r;
	}
}
function br(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 32 || xr(t), t = n;
	}
}
function xr(e, t = !0) {
	var n = !1;
	try {
		(t || e.f & 262144) && e.nodes !== null && e.nodes.end !== null && (Sr(e.nodes.start, e.nodes.end), n = !0), e.f |= S, yr(e, t && !n), ji(e);
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) e.stop();
		vr(e);
	} finally {}
	e.f ^= S, e.f |= b;
	var i = e.parent;
	i !== null && i.first !== null && Cr(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function Sr(e, t) {
	for (; e !== null;) {
		var n = e === t ? null : bn(e);
		In(e), e = n;
	}
}
function Cr(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function wr(e, t, n = !0) {
	var r = [];
	e.f |= 256, Tr(e, r, !0);
	var i = () => {
		n && xr(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = vt, s = () => {
			if (!--a) {
				var e = vt;
				try {
					o && (o.derived_cache.clear(), yt(o)), i();
				} finally {
					o && yt(e);
				}
			}
		};
		for (var c of r) c.out(s);
	} else i();
}
function Tr(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= y;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 64)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				Tr(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function Er(e) {
	e.f &= -257, Dr(e, !0);
}
function Dr(e, t) {
	if (!(e.f & 256) && e.f & 8192) {
		e.f ^= y, e.f & 1024 || Ft.ensure().schedule(e, v);
		for (var n = e.first; n !== null;) {
			var r = n.next, i = !!(n.f & 65536) || !!(n.f & 32);
			Dr(n, i ? t : !1), n = r;
		}
		var a = e.nodes && e.nodes.t;
		if (a !== null) for (let e of a) (e.is_global || t) && e.in();
	}
}
function Or(e, t) {
	if (e.nodes) try {
		for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
			var i = n === r ? null : bn(n);
			Nn(t, n), n = i;
		}
	} finally {}
}
// node_modules/svelte/src/internal/client/legacy.js
var kr = null;
// node_modules/svelte/src/internal/client/dom/elements/misc.js
function Ar(e, t) {
	if (t) {
		let t = document.body;
		e.autofocus = !0, Ke(() => {
			document.activeElement === t && e.focus();
		});
	}
}
function jr(e) {
	O && yn(e) !== null && xn(e);
}
var Mr = !1;
function Nr() {
	Mr || (Mr = !0, Yn(document, "reset", (e) => {
		Promise.resolve().then(() => {
			if (!e.defaultPrevented) for (let t of e.target.elements) t[ue]?.();
		});
	}, { capture: !0 }));
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function Pr(e, t, n, r = !0) {
	r && n();
	for (var i of t) e.addEventListener(i, n);
	sr(() => {
		for (var r of t) e.removeEventListener(r, n);
	});
}
function Fr(e) {
	var t = B, n = V;
	Hr(null), Ur(null);
	try {
		return e();
	} finally {
		Hr(t), Ur(n);
	}
}
function Ir(e, t, n, r = n) {
	e.addEventListener(t, () => Fr(n));
	let i = e[ue];
	e[ue] = i ? () => {
		i(), r(!0);
	} : () => r(!0), Nr();
}
// node_modules/svelte/src/internal/client/runtime.js
var Lr = !1, Rr = 0;
function zr(e, t = Zr) {
	Lr = e, Rr = t;
}
var Br = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, B = null, Vr = !1;
function Hr(e) {
	B = e;
}
var V = null;
function Ur(e) {
	V = e;
}
var Wr = null;
function Gr(e) {
	B !== null && (B.f & 2097152 || B.f & 2) && (Wr ??= new Set()).add(e);
}
var Kr = null, qr = 0, Jr = null, Yr = null;
function Xr(e) {
	Yr = e;
}
var Zr = 1, Qr = 0, $r = Qr;
function ei(e) {
	$r = e;
}
var ti = 0, ni = null, ri = 0;
function ii() {
	ti !== 0 && (ni?.clear(), ri++);
}
function ai() {
	ti = 0, ni = null;
}
function oi(e) {
	if (ni !== null) {
		var t = ni.get(e);
		if (t && t.entry.wv === t.wv) return t.entry;
	}
}
function si(e, t, n) {
	ni !== null && n === ri && ni.set(e, {
		entry: t,
		wv: t.wv
	});
}
function ci(e = !1) {
	return e || ii(), ++Zr;
}
function li(e) {
	return St === null ? (ut(e), e.wv) : e.f & 2 ? dt(e).wv : (St.get(e) ?? e).wv;
}
function ui(e, t) {
	if (e !== null) {
		ti !== 0 && St !== null && (ti += t.length, ti > 1e5 && (ni ??= new Map()));
		for (var n = 0; n < t.length; n++) if (li(e[n]) !== t[n]) return !1;
	}
	return !0;
}
function di(e, t, n = null) {
	if (e !== null) for (var r = 0; r < e.length; r++) {
		var i = e[r];
		if (i.f & 2) {
			var a = i;
			if (St === null ? ut(i) : a = dt(i), a.wv > t) {
				if (a === i ? i.f & 67108864 : !("dv" in a)) return !0;
				if (n === null) n = new Set();
				else if (n.has(a)) continue;
				if (di(a.deps, t, n)) return !0;
				n.add(a);
			}
		} else if (li(i) > t) return !0;
	}
	return !1;
}
function fi(e) {
	return !!(e.f & 4194320) && wt?.get_record(e) || e;
}
function pi(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if (t & 67108864) {
		if (di(e.deps, e.wv)) return !0;
	} else if (t & 2048) return !0;
	else {
		var n = fi(e), r = n.deps, i = n.dv;
		if (i === null) return !0;
		if (St === null) {
			var a = ti !== 0, o = ri;
			if (a && (ti += i.length, ti > 1e5 && (ni ??= new Map(), !(t & 512) && ni.get(e) === null))) return !1;
			for (var s = 0, c = i.length; s < c; s++) {
				var l = r[s];
				if (ut(l), l.wv !== i[s]) return !0;
			}
			a && (t & 514) == 2 && o === ri && ni?.set(e, null);
		} else if (!ui(r, i)) return !0;
	}
	return t & 512 && Ye(e, g), !1;
}
function mi(e, t, n) {
	var r = e.reactions;
	if (r !== null && !(Wr !== null && Wr.has(e))) for (var i = 0; i < r.length; i++) {
		var a = r[i];
		if (a.f & 2) {
			var o = a;
			if (n ??= new Set(), n.has(o)) continue;
			n.add(o), mi(o, t, n);
		} else t === a && gt.schedule(t, n === void 0 ? _ : v);
	}
}
var hi = null;
function gi({ deps: e, dv: t }) {
	return t === null || t.some((t, n) => e[n].wv !== t);
}
function _i(e, t) {
	return e !== null && !e.is_fork && !t.is_fork && t.id < e.id && (St === null || t.previous.size === 0 || e.folded.includes(t));
}
function vi(e) {
	return !(e & 4194304) && (e & 32784) != 32784 ? !1 : wt !== null && wt === gt;
}
function yi(e) {
	var t = Kr, n = qr, r = Jr, i = Yr, a = B, o = Wr, s = Ze, c = Vr, l = $r, u = e.f;
	Kr = null, qr = 0, Jr = null, Yr = null, B = u & 96 ? null : e, Wr = null, Qe(e.ctx), Vr = !1, $r = ++Qr;
	var d = hi;
	hi = null;
	try {
		e.f |= D;
		var f = (0, e.fn)();
		if (e.f |= x, bi(e, u, f, !1), tt() && Yr !== null && !Vr && (Kr !== null || qr > 0) && !(e.f & 6146)) for (var p = 0; p < Yr.length; p++) mi(Yr[p], e);
		if (a !== null && a !== e) {
			if (Qr++, a.deps !== null) for (let e = 0; e < n; e += 1) a.deps[e].rv = Qr;
			if (t !== null) for (let e of t) e.rv = Qr;
			Yr !== null && (i === null ? i = Yr : i.push(...Yr));
		}
		return f;
	} catch (t) {
		var m = t;
		try {
			m = tr(t);
		} finally {
			bi(e, u, m, m === t);
		}
		return m;
	} finally {
		hi?.signal, e.f ^= D, Kr = t, qr = n, Jr = r, Yr = i, B = a, Wr = o, Qe(s), Vr = c, $r = l, hi = d;
	}
}
function bi(e, t, n, r) {
	var i = e.deps, a = qr + (Kr === null ? 0 : Kr.length), o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && Lr) {
			for (var s = 0, c = 0; c < a; c++) {
				var l = c < qr ? i[c] : Kr[c - qr];
				s = Math.max(s, Ii(l));
			}
			Br = {
				v: n,
				wv: s,
				e: r,
				assigned: (t & ne) !== 0
			};
		} else if (t & 2 && St === null && mt !== null && mt.next !== null && Ci(e, t), Kr === null && St === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var u = 0; u < a; u++) o[u] = i[u].wv;
			o.length !== a && (o.length = a), t & 2 && xi(e, n, r);
		} else Si(e, t, a, n, r);
	}
}
function xi(e, t, n) {
	var r = e.f & ~ne;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = ci(!0), r = n ? r | te : r & ~te), e.f = r, Xe(e);
}
function Si(e, t, r, i, a) {
	var o = vi(t);
	if (St !== null && t & 2) {
		var s = St.get(e);
		s !== void 0 && s.wv !== e.wv && (o = !0);
	}
	var c = e.deps, l = c;
	(Kr !== null || qr !== c?.length) && (l = qr === 0 ? Kr : c.slice(0, qr).concat(Kr ?? []));
	for (var u = !o && St === null && e.dv !== null ? e.dv : [], d = 0; d < r; d++) {
		var f = l[d];
		u[d] = wi(f), St !== null && t & 2 && (u[d] !== f.wv || (f.f & 1026) == 2) && (o = !0);
	}
	u.length !== r && (u.length = r), !o && St !== null && t & 2 && Ci(e, t);
	var p = o || Di(e), m = or() && !!(e.f & 512), h = e.edges;
	if (o && h !== null) {
		if (Kr !== null) {
			e.edges = h = h.slice();
			for (f of Kr) n.call(h, f) || (h.push(f), m && (f.reactions ??= []).push(e));
		}
	} else if (!p && h === c) {
		if (h !== null) for (d = qr; d < h.length; d++) Ai(e, h[d]);
		if (m && Kr !== null) for (f of Kr) (f.reactions ??= []).push(e);
		e.edges = l;
	} else {
		var g = new Set(l);
		if (p) for (var _ = mt; _ !== null; _ = _.next) for (f of _.records?.get(e)?.deps ?? []) g.add(f);
		var v = p ? Array.from(g) : l;
		for (f of h ?? []) g.delete(f) || Ai(e, f);
		if (m) for (f of g) (f.reactions ??= []).push(e);
		e.edges = v;
	}
	if (o) {
		var y = wt;
		(y.records ??= new Map()).set(e, t & 2 ? {
			deps: l,
			dv: u,
			v: i,
			e: a,
			wv: Ti(e, y, i, a),
			ac: hi
		} : {
			deps: l,
			dv: u,
			ac: hi
		});
	} else e.deps = l, e.dv = u, t & 2 && (xi(e, i, a), wt?.records?.delete(e));
}
function Ci(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) {
		for (var r, i = null, a = i !== null && gt !== null && gt.is_fork && !i.signal.aborted, o = mt; o !== null; o = o.next) o !== wt && !o.records?.has(e) && (i === null || a || _i(gt, o)) && (r ??= {
			deps: e.deps,
			dv: n.slice(),
			v: e.v,
			wv: e.wv,
			e: (t & te) !== 0
		}, (o.records ??= new Map()).set(e, r));
		a && r !== void 0 && (r.ac = i, e.ac = null);
	}
}
function wi(e) {
	if (St === null) return e.wv;
	if (e.f & 2) {
		var t = Ct.get(e);
		return t === void 0 ? Jr?.get(e) ?? -1 : t.wv;
	}
	return (St.get(e) ?? e).wv;
}
function Ti(e, t, n, r) {
	if (!r) {
		var i = t.get_record(e);
		if (i !== void 0 && !i.e && e.equals.call(i, n)) return i.wv;
		if (!(e.f & 8388608) && e.equals(n)) return e.wv;
	}
	return ci(!0);
}
function Ei(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | te : n.f & ~te) & ~ne, Xe(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function Di(e) {
	for (var t = mt; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function Oi(e) {
	var t = e.edges, r = e.deps;
	if (!(t === r || Di(e))) {
		for (var i of t) r !== null && n.call(r, i) || Ai(e, i);
		e.edges = r;
	}
}
function ki(e, t) {
	var r = e.reactions ??= [];
	n.call(r, t) || r.push(t);
}
function Ai(e, r) {
	let i = r.reactions;
	if (i !== null) {
		var a = t.call(i, e);
		if (a !== -1) {
			var o = i.length - 1;
			o === 0 ? i = r.reactions = null : (i[a] = i[o], i.pop());
		}
	}
	if (i === null && r.f & 2 && (Kr === null || !n.call(Kr, r))) {
		var s = r;
		s.f & 512 && (s.f ^= 512, Ct?.delete(s)), s.v !== pe && Xe(s), ft(s), ji(s);
	}
}
function ji(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) Ai(e, t[n]);
}
function Mi(e) {
	var t = e.f;
	if (!(t & 16384)) {
		Ye(e, g);
		var n = V;
		V = e;
		try {
			t & 16777232 ? br(e) : yr(e), vr(e);
			var r = yi(e);
			e.teardown = typeof r == "function" ? r : null, e.wv = Zr;
		} finally {
			V = n;
		}
	}
}
async function H() {
	await Promise.resolve(), It();
}
function U(e) {
	var t = e.f, r = !!(t & 2), i = !1;
	kr?.add(e);
	var a = null;
	if (B !== null && !Vr && !(V !== null && V.f & 16384) && (Wr === null || !Wr.has(e))) {
		i = r && !(e.f & 512) && !!(B.f & 512);
		var o = B.deps;
		if (B.f & 2097152) e.rv < Qr && (e.rv = Qr, Kr === null && o !== null && o[qr] === e ? qr++ : Kr === null ? Kr = [e] : Kr.push(e));
		else {
			a = B;
			var s = B.edges;
			s !== null && n.call(s, e) || (B.edges = s === null ? [e] : [...s, e]), ki(e, B);
		}
	}
	if (Lr) {
		var c = Fi(e);
		if (c !== void 0) {
			if (c.e) throw c.v;
			return c.v;
		}
	}
	var l;
	if (r) {
		var u = e, d = (u.f & x) === 0;
		if (i && (u.f |= 512), !(t & 512) && !d && ti === 0) {
			ti = 1;
			try {
				St === null ? ut(u) : l = dt(u);
			} finally {
				ai();
			}
		} else St === null ? ut(u) : l = dt(u);
		if (l !== void 0 && !(u.f & 512) && B !== null && !Vr && B.f & 2097152) {
			var f = (Jr ??= new Map()).get(u);
			Jr.set(u, f === void 0 || f === l.wv ? l.wv : -1);
		}
		i && !d && (pt(u), Pi(u));
	} else St !== null && (l = St.get(e));
	if (a !== null && Ni(a, e, l === void 0 ? e.wv : l.wv), l !== void 0 && l !== e) {
		if (l.e) throw l.v;
		return l.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function Ni(e, t, r) {
	var i = fi(e), a = i.deps;
	i.dv === null || a !== null && n.call(a, t) || (i.deps = a === null ? [t] : [...a, t], i.dv.push(r));
}
function Pi(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) ki(t, e), t.f & 2 && !(t.f & 512) && (pt(t), Pi(t));
}
function Fi(e) {
	var t = e.wv > Rr ? void 0 : vt?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (vt ?? bt()).derived_cache, i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? St?.get(n), o = a === void 0 ? (n.f & ne) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
	a ??= {
		v: n.v,
		wv: n.wv,
		e: (n.f & te) !== 0,
		assigned: (n.f & ne) !== 0
	};
	for (var d = 0; l && d < u; d++) {
		var f = Ii(c[d]);
		l = s === null ? f <= a.wv : f === s[d];
	}
	return l ? i = a : (lt(n), i = Br, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function Ii(e) {
	return (Fi(e) ?? St?.get(e) ?? e).wv;
}
function Li(e) {
	var t = Vr;
	try {
		return Vr = !0, e();
	} finally {
		Vr = t;
	}
}
function Ri(e) {
	if (!(typeof e != "object" || !e || e instanceof EventTarget)) {
		if (re in e) zi(e);
		else if (!Array.isArray(e)) for (let t in e) {
			let n = e[t];
			typeof n == "object" && n && re in n && zi(n);
		}
	}
}
function zi(e, t = new Set()) {
	if (typeof e == "object" && e && !(e instanceof EventTarget) && !t.has(e)) {
		t.add(e), e instanceof Date && e.getTime();
		for (let n in e) try {
			zi(e[n], t);
		} catch {}
		let n = l(e);
		if (n !== Object.prototype && n !== Array.prototype && n !== Map.prototype && n !== Set.prototype && n !== Date.prototype) {
			let t = o(n);
			for (let n in t) {
				let r = t[n].get;
				if (r) try {
					r.call(e);
				} catch {}
			}
		}
	}
}
// node_modules/svelte/src/utils.js
function Bi(e) {
	return e.endsWith("capture") && e !== "gotpointercapture" && e !== "lostpointercapture";
}
var Vi = [
	"beforeinput",
	"click",
	"change",
	"dblclick",
	"contextmenu",
	"focusin",
	"focusout",
	"input",
	"keydown",
	"keyup",
	"mousedown",
	"mousemove",
	"mouseout",
	"mouseover",
	"mouseup",
	"pointerdown",
	"pointermove",
	"pointerout",
	"pointerover",
	"pointerup",
	"touchend",
	"touchmove",
	"touchstart"
];
function Hi(e) {
	return Vi.includes(e);
}
var Ui = "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split("."), Wi = {
	formnovalidate: "formNoValidate",
	ismap: "isMap",
	nomodule: "noModule",
	playsinline: "playsInline",
	readonly: "readOnly",
	defaultvalue: "defaultValue",
	defaultchecked: "defaultChecked",
	srcobject: "srcObject",
	novalidate: "noValidate",
	allowfullscreen: "allowFullscreen",
	disablepictureinpicture: "disablePictureInPicture",
	disableremoteplayback: "disableRemotePlayback"
};
function Gi(e) {
	return e = e.toLowerCase(), Wi[e] ?? e;
}
[...Ui];
var Ki = ["touchstart", "touchmove"];
function qi(e) {
	return Ki.includes(e);
}
// node_modules/svelte/src/internal/client/dom/elements/events.js
var Ji = Symbol("events"), Yi = Symbol("propagation stopped at"), Xi = new Set(), Zi = new Set();
function Qi(e, t, n, r = {}) {
	var i = nt != null;
	function a(...e) {
		if (i) return Fr(() => n?.apply(this, e));
		var a = e[0];
		if (r.capture || aa.call(t, a), r.capture || a[Yi] !== t) return Fr(() => n?.call(this, a));
	}
	return Yn(t, e, a, r), a;
}
function $i(e, t, n, r, i) {
	var a = {
		capture: r,
		passive: i
	}, o = Qi(e, t, n, a);
	nt == null && (t === document.body || t === window || t === document || t instanceof HTMLMediaElement) && sr(() => {
		Xn(t, e, o, a);
	});
}
function W(e, t, n) {
	(t[Ji] ??= {})[e] = n;
}
function ea(e) {
	for (var t = 0; t < e.length; t++) Xi.add(e[t]);
	for (var n of Zi) n(e);
}
var ta = new Map();
function na(e) {
	var t = new Set(), n = (n) => {
		for (var r = 0; r < n.length; r++) {
			var i = n[r];
			if (!t.has(i)) {
				t.add(i);
				var a = qi(i);
				for (let t of [e, document]) {
					var o = ta.get(t);
					o === void 0 && (o = new Map(), ta.set(t, o));
					var s = o.get(i);
					s === void 0 ? (t.addEventListener(i, aa, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
				}
			}
		}
	};
	return n(r(Xi)), Zi.add(n), () => {
		for (var r of t) for (let t of [e, document]) {
			var i = ta.get(t), a = i.get(r);
			--a == 0 ? (t.removeEventListener(r, aa), i.delete(r), i.size === 0 && ta.delete(t)) : i.set(r, a);
		}
		Zi.delete(n);
	};
}
var ra = null, ia = !1;
function aa(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[Yi] === t)) {
		n || delete e[Yi];
		var r = t.ownerDocument, a = e.type, o = e.composedPath?.() || [], s = o[0] || e.target;
		ra = e, ia || (ia = !0, setTimeout(() => {
			ia = !1, ra = null;
		}));
		var c = 0, l = ra === e && e[Ji];
		if (l) {
			var u = o.indexOf(l);
			if (u !== -1 && (t === document || t === window)) {
				e[Ji] = t;
				return;
			}
			var d = o.indexOf(t);
			if (d === -1) return;
			u <= d && (c = u);
		}
		if (s = o[c] || e.target, s !== t) {
			i(e, "currentTarget", {
				configurable: !0,
				get() {
					return s || r;
				}
			});
			var f = B, p = V;
			Hr(null), Ur(null);
			try {
				for (var m, h = []; s !== null && s !== t;) {
					try {
						var g = s[Ji]?.[a];
						g == null || s.disabled && e.target !== s || g.call(s, e);
					} catch (e) {
						m ? h.push(e) : m = e;
					}
					if (e.cancelBubble) {
						n || (e[Yi] = t);
						break;
					}
					c++, s = c < o.length ? o[c] : null;
				}
				if (m) {
					for (let e of h) queueMicrotask(() => {
						throw e;
					});
					throw m;
				}
			} finally {
				s = null, e[Ji] = t, delete e.currentTarget, Hr(f), Ur(p);
			}
		}
	}
}
// node_modules/svelte/src/internal/client/dom/reconciler.js
var oa = globalThis?.window?.trustedTypes && globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
function sa(e) {
	return oa?.createHTML(e) ?? e;
}
function ca(e) {
	var t = Cn("template");
	return qn(t, sa(e.replaceAll("<!>", "<!---->"))), t.content;
}
// node_modules/svelte/src/internal/client/dom/template.js
function la(e, t) {
	var n = V;
	n.nodes === null && (n.nodes = {
		start: e,
		end: t,
		a: null,
		t: null
	});
}
function G(e, t) {
	var n = !!(t & 1), r, i = !e.startsWith("<!>");
	return () => {
		if (O) return la(k, null), k;
		r === void 0 && (r = ca(i ? e : "<!>" + e), n || (r = yn(r)));
		var t = Jn(r, !0);
		return n ? la(yn(t), jn(t)) : la(t, t), t;
	};
}
function ua(e = "") {
	if (!O) {
		var t = gn(e + "");
		return la(t, t), t;
	}
	var n = k;
	return kn(n) === 3 ? Dn(n) : (Pn(n, n = _n()), xe(n)), la(n, n), n;
}
function da() {
	if (O) return la(k, null), k;
	var e = wn(), t = Tn(""), n = vn();
	return Nn(e, t), Nn(e, n), la(t, n), e;
}
function K(e, t) {
	if (O) {
		var n = V;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = k), Se();
	} else e !== null && Pn(e, t);
}
// node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var fa = C | w, pa = class {
	parent;
	is_pending = !1;
	transform_error;
	#e;
	#t = O ? k : null;
	#n;
	#r;
	#i;
	#a = null;
	#o = null;
	#s = null;
	#c = null;
	local_pending_count = 0;
	#l = [];
	effect_pending = null;
	effect_pending_subscriber = null;
	constructor(e, t, n, r) {
		this.#e = e, this.#n = t, this.#r = (e) => {
			var t = V;
			t.b = this, t.f |= 128, n(e);
		}, this.parent = V.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = hr(() => {
			if (O) {
				let e = Te(this.#t);
				if (Se(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, fa), O && (this.#e = k);
	}
	#u() {
		var e = O;
		try {
			this.#a = _r(() => this.#r(this.#e));
		} catch (t) {
			e && be(!0), this.error(t);
		}
	}
	#d(e) {
		let t = this.#n.failed, { reset: n, invoke_onerror: r } = this.#f(e);
		Ke(r), t && (this.#s = _r(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? ye() : (t = !0, n && Be(), this.#s !== null && wr(this.#s, () => {
				this.#s = null;
			}), this.#h(() => {
				this.#m();
			})));
		};
		return {
			reset: r,
			invoke_onerror: () => {
				if (!this.#p()) try {
					n = !0, this.#n.onerror?.(e, r), n = !1;
				} catch (e) {
					nr(e, this.#i && this.#i.parent);
				}
			}
		};
	}
	#p() {
		return (this.#i.f & (b | S)) !== 0;
	}
	#m() {
		try {
			this.local_pending_count = 0, this.#a = _r(() => {
				this.#r(this.#e);
			}), Ft.ensure();
		} catch (e) {
			this.error(e);
		}
	}
	defer_effect(e) {
		this.#l.push(e);
	}
	#h(e) {
		var t = V, n = B, r = Ze;
		Ur(this.#i), Hr(this.#i), Qe(this.#i.ctx);
		try {
			return Ft.ensure(), e();
		} finally {
			Ur(t), Hr(n), Qe(r);
		}
	}
	is_ready(e) {
		return e.is_boundary_ready(this.#a);
	}
	reveal() {
		if (this.is_pending = !1, this.#o && wr(this.#o, () => {
			this.#o = null;
		}), this.#c) try {
			Pn(this.#e, this.#c), this.#c = null;
		} finally {}
	}
	queue_effects(e) {
		for (let t of this.#l) Ye(t, _), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(e) {
		throw e;
	}
};
function q(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[le] ??= zn(e)) && (e[le] = n, Rn(e, `${n}`));
}
function ma(e, t) {
	return ha(e, t);
}
function ha(e, t) {
	return ga(e, t);
}
function ga(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s, renderer: c }) {
	var l = void 0, u = fr(() => {
		var o = n ?? Nn(t, vn());
		new pa(o, { pending: () => {} }, (t) => {
			j({});
			var n = Ze;
			if (a && (n.c = a), i && (r.$$events = i), O && la(t, null), l = e(t, r) || et(), O && (V.nodes.end = k, k === null || kn(k) !== 8 || zn(k) !== "]")) throw _e(), fe;
			$e();
		}, s);
		var u = c ? null : na(t);
		return () => {
			if (u?.(), o !== n) {
				var e = Mn(o);
				e && Ln(e, o);
			}
		};
	});
	return _a.set(l, u), l;
}
var _a = new WeakMap(), va = class {
	anchor;
	#e = new Map();
	#t = new Map();
	#n = new Map();
	#r = new Set();
	#i = !0;
	#a = null;
	constructor(e, t = !0) {
		this.anchor = e, this.#i = t, this.#a = nt;
	}
	#o = (e) => {
		if (this.#e.has(e)) try {
			var t = this.#e.get(e), n = this.#t.get(t);
			if (n) Er(n), this.#r.delete(t);
			else {
				var r = this.#n.get(t);
				r && (Er(r.effect), this.#t.set(t, r.effect), this.#n.delete(t), In(jn(r.fragment)), Pn(this.anchor, r.fragment), n = r.effect, n.f &= ~E);
			}
			this.#s(e);
			for (let [e, r] of this.#t) {
				if (e === t || this.#r.has(e)) continue;
				let i = () => {
					if (Array.from(this.#e.values()).includes(e)) {
						var t = wn();
						Or(r, t), Nn(t, vn()), this.#n.set(e, {
							effect: r,
							fragment: t
						});
					} else xr(r);
					this.#r.delete(e), this.#t.delete(e);
				};
				this.#i || !n ? (this.#r.add(e), wr(r, i, !1)) : i();
			}
		} finally {}
	};
	#s = (e) => {
		for (let t of this.#e.keys()) t !== e && t.linked || this.#e.delete(t);
		let t = Array.from(this.#e.values());
		for (let [e, n] of this.#n) t.includes(e) || (xr(n.effect), this.#n.delete(e));
	};
	ensure(e, t) {
		var n = gt, r = Sn();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = wn(), a = vn();
				Nn(i, a);
				var o = _r(() => t(a));
				o.f |= E, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, _r(() => t(this.anchor)));
		}
		if (this.#e.set(n, e), r) {
			for (let [t, r] of this.#t) t === e ? n.unskip_effect(r) : n.skip_effect(r);
			for (let [t, r] of this.#n) t === e ? n.unskip_effect(r.effect) : n.skip_effect(r.effect);
			n.oncommit(this.#o), n.ondiscard(this.#s);
		} else O && (this.anchor = k), this.#o(n);
	}
};
// node_modules/svelte/src/internal/client/dom/blocks/if.js
function J(e, t, n = !1) {
	var r;
	O && (r = k, Se());
	var i = new va(e), a = n ? C : 0;
	function o(e, t) {
		if (O) {
			var n = Te(r);
			if (e !== parseInt(n.substring(1))) {
				var a = we();
				xe(a), i.anchor = a, be(!1), i.ensure(e, t), be(!0);
				return;
			}
		}
		i.ensure(e, t);
	}
	hr(() => {
		var e = !1;
		t((t, n = 0) => {
			e = !0, o(n, t);
		}), e || o(-1, null);
	}, a);
}
// node_modules/svelte/src/internal/client/dom/blocks/key.js
var ya = Symbol("NaN");
function ba(e, t, n) {
	O && Se();
	var r = new va(e), i = !tt();
	hr(() => {
		var e = t();
		e !== e && (e = ya), i && typeof e == "object" && e && (e = {}), r.ensure(e, n);
	});
}
// node_modules/clsx/dist/clsx.mjs
function xa(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = xa(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
function Sa() {
	for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = xa(e)) && (r && (r += " "), r += t);
	return r;
}
// node_modules/svelte/src/internal/shared/attributes.js
function Ca(e) {
	return typeof e == "object" ? Sa(e) : e ?? "";
}
var wa = [..." 	\n\r\f\xA0\v﻿"];
function Ta(e, t, n) {
	var r = e == null ? "" : "" + e;
	if (t && (r = r ? r + " " + t : t), n) {
		for (var i of Object.keys(n)) if (n[i]) r = r ? r + " " + i : i;
		else if (r.length) for (var a = i.length, o = 0; (o = r.indexOf(i, o)) >= 0;) {
			var s = o + a;
			(o === 0 || wa.includes(r[o - 1])) && (s === r.length || wa.includes(r[s])) ? r = (o === 0 ? "" : r.substring(0, o)) + r.substring(s + 1) : o = s;
		}
	}
	return r === "" ? null : r;
}
function Ea(e, t = !1) {
	var n = t ? " !important;" : ";", r = "";
	for (var i of Object.keys(e)) {
		var a = e[i];
		a != null && a !== "" && (r += " " + i + ": " + a + n);
	}
	return r;
}
function Da(e) {
	return e[0] !== "-" || e[1] !== "-" ? e.toLowerCase() : e;
}
function Oa(e, t) {
	if (t) {
		var n = "", r, i;
		if (Array.isArray(t) ? (r = t[0], i = t[1]) : r = t, e) {
			e = String(e).replaceAll(/\/\*.*?\*\//g, "").trim();
			var a = !1, o = 0, s = !1, c = [];
			r && c.push(...Object.keys(r).map(Da)), i && c.push(...Object.keys(i).map(Da));
			var l = 0, u = -1;
			let t = e.length;
			for (var d = 0; d < t; d++) {
				var f = e[d];
				if (s ? f === "/" && e[d - 1] === "*" && (s = !1) : a ? a === f && (a = !1) : f === "/" && e[d + 1] === "*" ? s = !0 : f === "\"" || f === "'" ? a = f : f === "(" ? o++ : f === ")" && o--, !s && a === !1 && o === 0) {
					if (f === ":" && u === -1) u = d;
					else if (f === ";" || d === t - 1) {
						if (u !== -1) {
							var p = Da(e.substring(l, u).trim());
							if (!c.includes(p)) {
								f !== ";" && d++;
								var m = e.substring(l, d).trim();
								n += " " + m + ";";
							}
						}
						l = d + 1, u = -1;
					}
				}
			}
		}
		return r && (n += Ea(r)), i && (n += Ea(i, !0)), n = n.trim(), n === "" ? null : n;
	}
	return e == null ? null : String(e);
}
// node_modules/svelte/src/internal/client/dom/blocks/each.js
function ka(e, t) {
	return t;
}
function Aa(e, t, n) {
	for (var i = [], a = t.length, o, s = 0; s < a; s++) {
		let n = t[s];
		wr(n, () => {
			if (o) {
				if (o.pending.delete(n), o.done.add(n), o.pending.size === 0) {
					var t = e.outrogroups;
					Ma(e, r(o.done)), t.delete(o), t.size === 0 && (e.outrogroups = null);
				}
			} else i.push(n);
		}, !1);
	}
	if (i.length === a) {
		var c = n !== null && e.pending.size === 0;
		if (c) {
			var l = n, u = Mn(l);
			xn(u), Nn(u, l), e.items.clear();
		}
		Ma(e, t, !c);
	} else {
		o = {
			pending: new Set(t),
			done: new Set(i)
		};
		for (let e of i) o.pending.delete(e);
		(e.outrogroups ??= new Set()).add(o);
	}
}
function ja(e) {
	var t = new Set();
	for (let n of e.pending.values()) for (let r of n) t.add(e.items.get(r).e);
	return t;
}
function Ma(e, t, n = !0) {
	for (var r = e.pending.size > 0 ? ja(e) : void 0, i = 0; i < t.length; i++) {
		var a = t[i];
		r?.has(a) ? (a.f |= E, Or(a, wn()), a !== e.effect.last && (Va(e, a.prev, a.next), Va(e, e.effect.last, a), Va(e, a, null))) : xr(t[i], n);
	}
}
function Na(e, t) {
	if (e.outrogroups !== null) {
		for (let n of e.outrogroups) if (n.pending.has(t) || n.done.has(t)) return !0;
	}
	return !1;
}
var Pa = new WeakMap(), Fa = {};
function Ia() {
	var e = Pa.get(nt ?? Fa);
	if (e) return e;
	var t = vn();
	return Pa.set(nt ?? Fa, t), t;
}
function Y(t, n, i, a, o, s = null) {
	var c = t, l = new Map();
	if (n & 4) {
		var u = t;
		c = O ? xe(yn(u)) : Nn(u, vn());
	}
	O && Se();
	var d = null, f = st(() => {
		var t = i();
		return e(t) ? t : t == null ? [] : r(t);
	}), p = new Map(), m = !0;
	function h(e) {
		if (!(v.effect.f & 16384)) {
			try {
				v.pending.delete(e);
				var t = U(f);
				v.fallback = d, Ra(v, t, c, n, a), d !== null && (t.length === 0 ? d.f & 33554432 ? (d.f ^= E, Ba(d, null, c)) : Er(d) : wr(d, () => {
					d = null;
				}));
			} finally {}
			_();
		}
	}
	function g(e) {
		v.pending.delete(e), v.effect.f & 16384 || _();
	}
	function _() {
		for (var e, t = v.effect.last; t !== null;) {
			var n = t.prev;
			if (t.f & 32 && t !== d) {
				if (!(t.f & 33554432)) break;
				e ??= ja(v), !e.has(t) && !Na(v, t) && xr(t);
			}
			t = n;
		}
	}
	var v = {
		effect: hr(() => {
			var e = U(f), t = e.length;
			let r = !1;
			O && Te(c) === "[!" != (t === 0) && (c = we(), xe(c), be(!1), r = !0);
			for (var u = new Set(), _ = gt, v = Sn(), y = 0; y < t; y += 1) {
				O && kn(k) === 8 && zn(k) === "]" && (c = k, r = !0, be(!1));
				var b = e[y], x = a(b, y), S = m ? null : l.get(x);
				S ? (S.v && tn(S.v, b), S.i && tn(S.i, y), v && _.unskip_effect(S.e)) : (S = za(l, m ? c : Ia(), b, x, y, o, n, i), m || (S.e.f |= E, v && _.unskip_new_effect(S.e)), l.set(x, S)), u.add(x);
			}
			if (t === 0 && s && !d && (m ? d = _r(() => s(c)) : (d = _r(() => s(Ia())), d.f |= E, v && _.unskip_new_effect(d))), v && d !== null && (t === 0 ? _.unskip_effect(d) : _.skip_effect(d)), t > u.size && Ae("", "", ""), O && t > 0 && xe(we()), !m) {
				if (p.set(_, u), v) {
					for (let [e, t] of l) u.has(e) || _.skip_effect(t.e);
					_.oncommit(h), _.ondiscard(g);
				} else h(_);
			}
			r && be(!0), U(f);
		}),
		flags: n,
		items: l,
		pending: p,
		outrogroups: null,
		fallback: d
	};
	m = !1, O && (c = k);
}
function La(e) {
	for (; e !== null && !(e.f & 32);) e = e.next;
	return e;
}
function Ra(e, t, n, i, a) {
	var o = !!(i & 8), s = t.length, c = e.items, l = La(e.effect.first), u, d = null, f, p = [], m = [], h, g, _, v;
	if (o) for (v = 0; v < s; v += 1) h = t[v], g = a(h, v), _ = c.get(g).e, _.f & 33554432 || (_.nodes?.a?.measure(), (f ??= new Set()).add(_));
	for (v = 0; v < s; v += 1) {
		if (h = t[v], g = a(h, v), _ = c.get(g).e, e.outrogroups !== null) for (let t of e.outrogroups) t.pending.delete(_), t.done.delete(_);
		if (_.f & 8192 && (Er(_), o && (_.nodes?.a?.unfix(), (f ??= new Set()).delete(_))), _.f & 33554432) {
			if (_.f ^= E, _ === l) Ba(_, null, n);
			else {
				var y = d ? d.next : l;
				_ === e.effect.last && (e.effect.last = _.prev), _.prev && (_.prev.next = _.next), _.next && (_.next.prev = _.prev), Va(e, d, _), Va(e, _, y), Ba(_, y, n), d = _, p = [], m = [], l = La(d.next);
				continue;
			}
		}
		if (_ !== l) {
			if (u !== void 0 && u.has(_)) {
				if (p.length < m.length) {
					var b = m[0], x;
					d = b.prev;
					var S = p[0], C = p[p.length - 1];
					for (x = 0; x < p.length; x += 1) Ba(p[x], b, n);
					for (x = 0; x < m.length; x += 1) u.delete(m[x]);
					Va(e, S.prev, C.next), Va(e, d, S), Va(e, C, b), l = b, d = C, --v, p = [], m = [];
				} else u.delete(_), Ba(_, l, n), Va(e, _.prev, _.next), Va(e, _, d === null ? e.effect.first : d.next), Va(e, d, _), d = _;
				continue;
			}
			for (p = [], m = []; l !== null && l !== _;) (u ??= new Set()).add(l), m.push(l), l = La(l.next);
			if (l === null) continue;
		}
		_.f & 33554432 || p.push(_), d = _, l = La(_.next);
	}
	if (e.outrogroups !== null) {
		for (let t of e.outrogroups) t.pending.size === 0 && (Ma(e, r(t.done)), e.outrogroups?.delete(t));
		e.outrogroups.size === 0 && (e.outrogroups = null);
	}
	if (l !== null || u !== void 0) {
		var w = [];
		if (u !== void 0) for (_ of u) _.f & 8192 || w.push(_);
		for (; l !== null;) !(l.f & 8192) && l !== e.fallback && w.push(l), l = La(l.next);
		var T = w.length;
		if (T > 0) {
			var D = i & 4 && s === 0 ? n : null;
			if (o) {
				for (v = 0; v < T; v += 1) {
					var ee = w[v].nodes?.a;
					ee?.measure(), ee?.capture_size();
				}
				for (v = 0; v < T; v += 1) w[v].nodes?.a?.set_position();
				for (v = 0; v < T; v += 1) w[v].nodes?.a?.set_transform();
			}
			Aa(e, w, D);
		}
	}
	o && Ke(() => {
		if (f !== void 0) for (_ of f) _.nodes?.a?.apply();
	});
}
function za(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? Xt(n) : Zt(n, !1, !1) : null, l = o & 2 ? Xt(i) : null;
	return {
		v: c,
		i: l,
		e: _r(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function Ba(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 33554432) ? t.nodes.start : n; r !== null;) {
		var o = bn(r);
		if (Pn(a, r), r === i) return;
		r = o;
	}
}
function Va(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
// node_modules/svelte/src/internal/client/dom/blocks/html.js
function Ha(e, t, n = !1, r = !1, i = !1, a = !1, o) {
	var s = e, c = "";
	if (n) {
		var l = e;
		O && (s = xe(yn(l)));
	}
	z(() => {
		var e = V;
		if (c === (c = t() ?? "")) O && Se();
		else if (n && !O) e.nodes = null, qn(l, c), c !== "" && la(yn(l), jn(l));
		else if (e.nodes !== null && (Sr(e.nodes.start, e.nodes.end), e.nodes = null), c !== "") {
			if (O) {
				zn(k);
				for (var a = Se(), o = a; a !== null && (kn(a) !== 8 || zn(a) !== "");) o = a, a = bn(a);
				if (a === null) throw _e(), fe;
				la(k, o), s = xe(a);
			} else {
				var u = Cn(r ? "svg" : i ? "math" : "template", r ? me : i ? he : void 0);
				qn(u, c);
				var d = r || i ? u : u.content;
				if (la(yn(d), jn(d)), r || i) for (; yn(d);) Pn(s, yn(d));
				else Pn(s, d);
			}
		}
	});
}
// node_modules/svelte/src/internal/client/dom/blocks/snippet.js
function Ua(e, t, ...n) {
	var r = new va(e);
	hr(() => {
		let e = t() ?? null;
		r.ensure(e, e && ((t) => e(t, ...n)));
	}, C);
}
// node_modules/svelte/src/internal/client/dom/elements/actions.js
function Wa(e, t, n) {
	pr(() => {
		var r = Li(() => t(e, n?.()) || {});
		if (n && r?.update) {
			var i = !1, a = {};
			mr(() => {
				var e = n();
				Ri(e), i && De(a, e) && (a = e, r.update(e));
			}), i = !0;
		}
		if (r?.destroy) return () => r.destroy();
	});
}
// node_modules/svelte/src/internal/client/dom/elements/attachments.js
function Ga(e, t) {
	var n = void 0, r;
	gr(() => {
		n !== (n = t()) && (r &&= (xr(r), null), n && (r = _r(() => {
			pr(() => n(e));
		})));
	});
}
// node_modules/svelte/src/internal/client/dom/elements/class.js
function Ka(e, t, n, r, i, a) {
	var o = e[se];
	if (O || o !== n || o === void 0) {
		var s = Ta(n, r, a);
		O && s === Wn(e, "class") || (s == null ? Gn(e, "class") : t ? e.className = s : En(e, "class", s)), e[se] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && er(e, c, l);
	}
	return a;
}
// node_modules/svelte/src/internal/client/dom/elements/style.js
function qa(e, t = {}, n, r) {
	for (var i in n) {
		var a = n[i];
		t[i] !== a && (n[i] == null ? Qn(e, i) : Zn(e, i, a, r));
	}
}
function Ja(e, t, n, r) {
	var i = e[ce];
	if (O || i !== t) {
		var a = Oa(t, r);
		O && a === Wn(e, "style") || (a == null ? Gn(e, "style") : $n(e, a)), e[ce] = t;
	} else r && (Array.isArray(r) ? (qa(e, n?.[0], r[0]), qa(e, n?.[1], r[1], "important")) : qa(e, n, r));
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/select.js
function Ya(e, t) {
	t ? Kn(e, "selected") || En(e, "selected", "") : Gn(e, "selected");
}
function Xa(e, t) {
	var n = !("__defaultValue" in e);
	(n || e.__defaultValue !== t) && (e.__defaultValue = t, Za(e, !n || "__value" in e));
}
function Za(t, n) {
	var r = t.__defaultValue, i = t.multiple, a = i ? r ?? [] : null;
	if (!i || e(a)) {
		var o = t.selectedIndex, s = n && i ? new Set(t.selectedOptions) : null;
		for (var c of t.options) {
			var l = to(c);
			Ya(c, i ? a.includes(l) : dn(l, r));
		}
		if (n) {
			if (s !== null) for (c of t.options) {
				var u = s.has(c);
				c.selected !== u && (c.selected = u);
			}
			else t.selectedIndex !== o && (t.selectedIndex = o);
		}
	}
}
function Qa(t, n, r = !1) {
	if (t.multiple) {
		if (n == null) return;
		if (!e(n)) return ve();
		for (var i of t.options) i.selected = n.includes(to(i));
	} else {
		for (i of t.options) if (dn(to(i), n)) {
			i.selected = !0;
			return;
		}
		r && n === void 0 || (t.selectedIndex = -1);
	}
}
function $a(e) {
	var t = new MutationObserver((t) => {
		t.every(no) || ("__defaultValue" in e && Za(e, !1), "__value" in e && Qa(e, e.__value));
	});
	t.observe(e, {
		childList: !0,
		subtree: !0,
		attributes: !0,
		attributeFilter: ["value"]
	}), sr(() => {
		t.disconnect();
	});
}
function eo(e, t, n = t) {
	var r = new WeakSet(), i = !0;
	Ir(e, "change", (t) => {
		var i = t ? "[selected]" : ":checked", a;
		if (e.multiple) a = [].map.call(e.querySelectorAll(i), to);
		else {
			var o = e.querySelector(i) ?? e.querySelector("option:not([disabled])");
			a = o && to(o);
		}
		n(a), e.__value = a, gt !== null && r.add(gt);
	}), pr(() => {
		var a = t();
		if (!(e === document.activeElement && r.has(wt))) {
			if (Qa(e, a, i), i && a === void 0) {
				var o = e.querySelector(":checked");
				o !== null && (a = to(o), n(a));
			}
			e.__value = a, i = !1;
		}
	});
}
function to(e) {
	return "__value" in e ? e.__value : e.value;
}
function no(e) {
	if (e.target.closest("selectedcontent") !== null) return !0;
	if (e.type === "childList") {
		var t = [...e.addedNodes, ...e.removedNodes];
		return t.length > 0 && t.every((e) => e.nodeName === "SELECTEDCONTENT");
	}
	return !1;
}
// node_modules/svelte/src/internal/client/dom/elements/attributes.js
var ro = Symbol("class"), io = Symbol("style"), ao = Symbol("is custom element"), oo = Symbol("is html"), so = de ? "link" : "LINK", co = de ? "input" : "INPUT", lo = de ? "option" : "OPTION", uo = de ? "select" : "SELECT";
function fo(e) {
	if (O) {
		var t = !1, n = () => {
			if (!t) {
				if (t = !0, Kn(e, "value")) {
					var n = e.value;
					X(e, "value", null), e.value = n;
				}
				if (Kn(e, "checked")) {
					var r = e.checked;
					X(e, "checked", null), e.checked = r;
				}
			}
		};
		e[ue] = n, Ke(n), Nr();
	}
}
function po(e, t) {
	var n = _o(e);
	n.value === (n.value = t ?? void 0) || nt == null && typeof t == "string" && e.value === t || Bn(e, t);
}
function mo(e, t) {
	var n = _o(e);
	n.checked !== (n.checked = t ?? void 0) && Vn(e, t);
}
function X(e, t, n, r) {
	var i = _o(e);
	if (!(O && (i[t] = Wn(e, t), t === "src" || t === "srcset" || t === "href" && An(e) === so))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? Gn(e, t) : typeof n != "string" && yo(e).has(t) ? e[t] = n : (!O || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && En(e, t, n));
	}
}
function ho(e, t, n, r, i = !1, a = !1) {
	O && i && An(e) === co && ("defaultValue" in n || "defaultChecked" in n || fo(e));
	var o = _o(e), s = o[ao], c = !o[oo];
	let l = O && s;
	l && be(!1);
	var u = t || {}, d = An(e) === lo, f = An(e) === uo;
	try {
		for (var p in t) !(p in n) && p[0] + p[1] !== "$$" && (n[p] = null);
		n.class ? n.class = Ca(n.class) : (r || n[ro]) && (n.class = null), n[io] && (n.style ??= null);
		var m = yo(e);
		if (nt == null && An(e) === co && "type" in n && ("value" in n || "__value" in n)) {
			var h = n.type;
			(h !== u.type || h === void 0 && e.hasAttribute("type")) && (u.type = h, X(e, "type", h, a));
		}
		for (let i in n) {
			let l = n[i];
			if (d && i === "value" && l == null) e.value = e.__value = "", u[i] = l;
			else if (i === "class") Ka(e, nt == null && e.namespaceURI === "http://www.w3.org/1999/xhtml", l, r, t?.[ro], n[ro]), u[i] = l, u[ro] = n[ro];
			else if (i === "style") Ja(e, l, t?.[io], n[io]), u[i] = l, u[io] = n[io];
			else {
				var g = u[i];
				if (l !== g || l === void 0 && Kn(e, i)) {
					u[i] = l;
					var _ = i[0] + i[1];
					if (_ !== "$$" && !(_ !== "on" && i.length > 2 && _.toLowerCase() === "on")) {
						if (_ === "on") {
							let t = {}, n = "$$" + i, r = i.slice(2);
							var v = nt == null && Hi(r);
							if (Bi(r) && (r = r.slice(0, -7), t.capture = !0), !v && g) {
								if (l != null) continue;
								Xn(e, r, u[n], t), u[n] = null;
							}
							if (v) W(r, e, l), ea([r]);
							else if (l != null) {
								function a(...e) {
									u[i].apply(this, e);
								}
								u[n] = Qi(r, e, a, t);
							}
						} else if (i === "style") X(e, i, l);
						else if (i === "autofocus") nt == null ? Ar(e, !!l) : l ? En(e, i, l) : Gn(e, i);
						else if (!s && (i === "__value" || i === "value" && l != null)) e.__value = l, (g == null || nt != null || typeof l != "string" || e.value !== l) && Bn(e, l);
						else if (i === "selected" && d) Ya(e, l);
						else {
							var y = i;
							c || (y = Gi(y));
							var b = y === "defaultValue" || y === "defaultChecked";
							if (f && y === "defaultValue") continue;
							if (l == null && !s && !b) {
								if (o[i] = null, (y === "value" || y === "checked") && nt == null) {
									let n = e, r = t === void 0;
									if (y === "value") {
										let e = n.defaultValue;
										Gn(n, y), Hn(n, e), Bn(n, n.__value = r ? e : null);
									} else {
										let e = n.defaultChecked;
										Gn(n, y), Un(n, e), Vn(n, r ? e : !1);
									}
								} else Gn(e, i), y === "value" && (e.__value = null);
							} else b && nt != null ? (y === "defaultValue" ? Hn(e, l) : Un(e, l), y in o && (o[y] = pe)) : b || (s || typeof l != "string") && m.has(y) ? (e[y] = l, y in o && (o[y] = pe)) : (nt != null || typeof l != "function") && X(e, y, l, a);
						}
					}
				}
			}
		}
	} finally {
		l && be(!0);
	}
	return u;
}
function go(e, t, n = [], r = [], i = [], a, o = !1, s = !1) {
	rt(i, n, r, (n) => {
		var r = void 0, i = {}, c = An(e) === uo, l = !1;
		if (gr(() => {
			var u = t(...n.map(U)), d = ho(e, r, u, a, o, s);
			if (l && c) {
				var f = e;
				"defaultValue" in u && Xa(f, u.defaultValue), "value" in u && Qa(f, u.value);
			}
			for (let e of Object.getOwnPropertySymbols(i)) u[e] || xr(i[e]);
			for (let t of Object.getOwnPropertySymbols(u)) {
				var p = u[t];
				t.description !== "@attach" || r && p === r[t] || (i[t] && xr(i[t]), i[t] = _r(() => Ga(e, () => p))), d[t] = p;
			}
			r = d;
		}), c) {
			var u = e;
			pr(() => {
				var e = r;
				"defaultValue" in e && Xa(u, e.defaultValue), Qa(u, e.value, !0), $a(u);
			});
		}
		l = !0;
	});
}
function _o(e) {
	return e[oe] ??= {
		[ao]: An(e).includes("-"),
		[oo]: nt == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
}
var vo = new Map();
function yo(e) {
	var t = Wn(e, "is"), n = t || An(e), r = vo.get(n);
	if (r) return r;
	r = new Set(), customElements && (t || n.includes("-")) && !customElements.get(t || n.toLowerCase()) || vo.set(n, r);
	for (var i, a = e, s = Element.prototype; s !== a;) {
		for (var c in i = o(a)) i[c].set && c !== "innerHTML" && c !== "textContent" && c !== "innerText" && r.add(c);
		a = l(a);
	}
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/input.js
function bo(e, t, n = t) {
	var r = new WeakSet();
	Ir(e, "input", async (i) => {
		var a = i ? e.defaultValue : e.value;
		if (a = To(e) ? Eo(a) : a, n(a), gt !== null && r.add(gt), await H(), a !== (a = t())) {
			var o = e.selectionStart, s = e.selectionEnd, c = e.value.length;
			if (e.value = a ?? "", s !== null) {
				var l = e.value.length;
				o === s && s === c && l > c ? (e.selectionStart = l, e.selectionEnd = l) : (e.selectionStart = o, e.selectionEnd = Math.min(s, l));
			}
		}
	}), (O && e.defaultValue !== e.value || Li(t) == null && e.value) && (n(To(e) ? Eo(e.value) : e.value), gt !== null && r.add(gt)), mr(() => {
		var n = t();
		e === document.activeElement && r.has(wt) || To(e) && n === Eo(e.value) || (e.type !== "date" || n || e.value) && n !== e.value && (e.value = n ?? "");
	});
}
var xo = new Set();
function So(e, t, n, r, i = r) {
	var a = n.getAttribute("type") === "checkbox", o = e;
	let s = !1;
	if (t !== null) for (var c of t) o = o[c] ??= [];
	o.push(n), Ir(n, "change", () => {
		var e = n.__value;
		a && (e = wo(o, e, n.checked)), i(e);
	}, () => i(a ? [] : null)), mr(() => {
		var e = r();
		O && n.defaultChecked !== n.checked ? s = !0 : a ? (e ||= [], n.checked = e.includes(n.__value)) : n.checked = dn(n.__value, e);
	}), sr(() => {
		var e = o.indexOf(n);
		e !== -1 && o.splice(e, 1);
	}), xo.has(o) || (xo.add(o), Ke(() => {
		o.sort((e, t) => e.compareDocumentPosition(t) === 4 ? -1 : 1), xo.delete(o);
	})), Ke(() => {
		if (s) {
			var e = a ? wo(o, e, n.checked) : o.find((e) => e.checked)?.__value;
			i(e);
		}
	});
}
function Co(e, t, n = t) {
	Ir(e, "change", (t) => {
		n(t ? e.defaultChecked : e.checked);
	}), (O && e.defaultChecked !== e.checked || Li(t) == null) && n(e.checked), mr(() => {
		e.checked = !!t();
	});
}
function wo(e, t, n) {
	for (var r = new Set(), i = 0; i < e.length; i += 1) e[i].checked && r.add(e[i].__value);
	return n || r.delete(t), Array.from(r);
}
function To(e) {
	var t = e.type;
	return t === "number" || t === "range";
}
function Eo(e) {
	return e === "" ? null : +e;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/this.js
function Do(e, t) {
	return e === t || e?.[re] === t;
}
function Oo(e = et(), t, n, r) {
	var i = Ze.r, a = V;
	return pr(() => {
		var o, s;
		return mr(() => {
			o = s, s = r?.() || [], Li(() => {
				Do(n(...s), e) || (t(e, ...s), o && Do(n(...o), e) && t(null, ...o));
			});
		}), () => {
			let r = a;
			for (; r !== i && r.parent !== null && r.parent.f & 33554432;) r = r.parent;
			let o = () => {
				s && Do(n(...s), e) && t(null, ...s);
			}, c = r.teardown;
			r.teardown = () => {
				o(), c?.();
			};
		};
	}), e;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/universal.js
function ko(e, t, n, r, i) {
	var a = () => {
		r(n[e]);
	};
	n.addEventListener(t, a), i ? mr(() => {
		n[e] = i();
	}) : a(), (n === document.body || n === window || n === document) && sr(() => {
		n.removeEventListener(t, a);
	});
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/window.js
function Ao(e, t) {
	Pr(window, ["resize"], () => Fr(() => t(window[e])));
}
// node_modules/svelte/src/internal/client/reactivity/store.js
var jo = !1;
function Mo(e) {
	var t = jo;
	try {
		return jo = !1, [e(), jo];
	} finally {
		jo = t;
	}
}
// node_modules/svelte/src/internal/client/reactivity/props.js
function Z(e, t, n, r) {
	var i = !0, o = !!(n & 8), s = !!(n & 16), c = r, l = !0, u = void 0, d = () => s && i ? (u ??= at(r), U(u)) : (l && (l = !1, c = s ? Li(r) : r), c);
	let f;
	if (o) {
		var p = re in e || ae in e;
		f = a(e, t)?.set ?? (p && t in e ? (n) => e[t] = n : void 0);
	}
	var m, h = !1;
	o ? [m, h] = Mo(() => e[t]) : m = e[t], m === void 0 && r !== void 0 && (m = d(), f && (i && Ie(t), f(m)));
	var g = i ? () => {
		var n = e[t];
		return n === void 0 ? d() : (l = !0, n);
	} : () => {
		var n = e[t];
		return n !== void 0 && (c = void 0), n === void 0 ? c : n;
	};
	if (i && !(n & 4)) return g;
	if (f) {
		var _ = e.$$legacy;
		return (function(e, t) {
			return arguments.length > 0 ? ((!i || !t || _ || h) && f(t ? g() : e), e) : g();
		});
	}
	var v = !1, y = (n & 1 ? at : st)(() => (v = !1, g()));
	o && U(y);
	var b = V;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? U(y) : i && o ? ln(e) : e;
			return P(y, n), v = !0, c !== void 0 && (c = n), e;
		}
		return Lr && v || b.f & 16384 ? y.v : U(y);
	});
}
// node_modules/svelte/src/index-client.js
function No(e) {
	Ze === null && ke("onMount"), cr(() => {
		let t = Li(e);
		if (typeof t == "function") return t;
	});
}
function Po(e) {
	Ze === null && ke("onDestroy"), No(() => () => Li(e));
}
// node_modules/svelte/src/internal/disclose-version.js
hn(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= new Set()).add("5");
// com.juanelojga.leads/ui/src/lib/api.ts
var Fo = class extends Error {}, Io = "You don't have access to that table.", Lo = "You can view this table but not change it. Ask the owner for Editor access.";
async function Ro(e) {
	let t = await e;
	if (t && t.ok === !1) throw new Fo(t.error || "Something went wrong");
	return t;
}
var zo = (e) => e.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replaceAll("ß", "ss").replaceAll("ς", "σ");
function Bo(e) {
	let t;
	async function n(e) {
		try {
			return await Ro(e);
		} catch (e) {
			throw e instanceof Fo && [
				"You don't have access to that table.",
				"You can view this table but not change it. Ask the owner for Editor access.",
				"Only the owner can do that."
			].includes(e.message) && t?.(e.message), e instanceof Error && /\b410\b/.test(e.message) && !(e instanceof Fo) && t?.(Io, !0), e;
		}
	}
	async function r({ search: t, before: r }, i = () => !0) {
		let a = zo(t.trim()), o = [];
		for (; i();) {
			let t = await n(e.query("list_do_not_contact", {
				search: "",
				before: r
			}));
			if (!a) return t;
			for (let e of t.items) if (zo(e.value).includes(a) || zo(e.reason).includes(a)) {
				if (o.length === 100) return {
					ok: !0,
					items: o,
					next: o[99].id
				};
				o.push(e);
			}
			if (!t.next) break;
			r = String(t.next);
		}
		return {
			ok: !0,
			items: o
		};
	}
	function i(t, r) {
		return n(r === "editor" ? e.sendEvent("guest_run_started", t) : e.sendEvent("run_started", t));
	}
	return {
		trickId: e.id,
		watchAccess(e) {
			return t = e, () => {
				t === e && (t = void 0);
			};
		},
		listTables: () => n(e.query("list_tables")),
		tableCreated: (t) => n(e.sendEvent("table_created", t)),
		getTable: (t) => n(e.query("get_table", t)),
		tableRenamed: (t) => n(e.sendEvent("table_renamed", t)),
		tableRemoved: (t) => n(e.sendEvent("table_removed", t)),
		columnAdded: (t) => n(e.sendEvent("column_added", t)),
		rowAdded: (t) => n(e.sendEvent("row_added", t)),
		listRows: (t) => n(e.query("list_rows", t)),
		getRow: (t) => n(e.query("get_row", t)),
		cellEdited: (t) => n(e.sendEvent("cell_edited", t)),
		rowsRemoved: (t) => n(e.sendEvent("rows_removed", t)),
		columnChanged: (t) => n(e.sendEvent("column_changed", t)),
		columnMoved: (t) => n(e.sendEvent("column_moved", t)),
		columnHidden: (t) => n(e.sendEvent("column_hidden", t)),
		columnRemoved: (t) => n(e.sendEvent("column_removed", t)),
		importStarted: (t) => n(e.sendEvent("import_started", t)),
		importChunkAdded: (t) => n(e.sendEvent("import_chunk_added", t)),
		importPreview: (t) => n(e.query("import_preview", t)),
		importFinished: (t) => n(e.sendEvent("import_finished", t)),
		companySearchStarted: (t, r = "owner") => n(r === "teammate" ? e.sendEvent("guest_company_search_started", t) : e.sendEvent("company_search_started", t)),
		listRuns: (t) => n(e.query("list_runs", t)),
		runStopped: (t) => n(e.sendEvent("run_stopped", t)),
		runResumed: async ({ id: t, review: r }, a = "owner") => r?.column_id ? {
			ok: !0,
			left: (await i({
				column_id: r.column_id,
				scope: r.scope,
				row_ids: JSON.stringify({
					resume: t,
					revision: r.resume_revision
				}),
				redo: !1,
				expected_rows: r.left,
				expected_cost: r.resume_cost ?? 0
			}, a)).rows
		} : n(a === "editor" ? e.sendEvent("guest_run_resumed", { id: t }) : e.sendEvent("run_resumed", { id: t })),
		columnSaved: (t) => n(e.sendEvent("column_saved", t)),
		runPreview: (t) => n(e.query("run_preview", {
			...t,
			row_ids: JSON.stringify({ ids: JSON.parse(t.row_ids) })
		})),
		runStarted: (e, t = "owner") => i(e, t),
		tableDuplicated: (t) => n(e.sendEvent("table_duplicated", t)),
		tregStatus: () => n(e.query("treg_status")),
		tregConnected: (t) => n(e.sendEvent("treg_connected", t)),
		tregLimitsSet: (t) => n(e.sendEvent("treg_limits_set", t)),
		tregDisconnected: () => n(e.sendEvent("treg_disconnected")),
		personRejected: (t) => n(e.sendEvent("person_rejected", t)),
		decisionUndone: (t) => n(e.sendEvent("decision_undone", t)),
		listDoNotContact: r,
		doNotContactAdded: (t) => n(e.sendEvent("do_not_contact_added", t)),
		doNotContactRemoved: (t) => n(e.sendEvent("do_not_contact_removed", t)),
		personDeleted: (t) => n(e.sendEvent("person_deleted", t)),
		personApproved: (t) => n(e.sendEvent("person_approved", t)),
		peopleApproved: (t) => n(e.sendEvent("people_approved", t)),
		exportTable: (t) => n(e.query("export_table", t)),
		formulaPreview: (t) => n(e.query("formula_preview", t)),
		listAccess: () => n(e.query("list_access")),
		accessGranted: (t) => n(e.sendEvent("access_granted", t)),
		accessRemoved: (t) => n(e.sendEvent("access_removed", t))
	};
}
// com.juanelojga.leads/ui/src/lib/design.ts
function Vo(e, t = "pana-icon pana-icon--sm") {
	return window.PanaIcons?.svg(e, t) ?? "";
}
function Ho(e, t = {}) {
	if (window.PanaToast) return window.PanaToast.show({
		message: e,
		...t
	});
	console.info("[toast]", e);
}
function Uo(e, [t, ...n]) {
	let r = window[t], i = r?.attach ?? r?.bind;
	typeof i == "function" ? i.call(r, e, ...n) : r === void 0 && console.warn(`[pana] ${t} is not loaded: add its component to panaTrick() in vite.config.ts`);
}
function Q(e = "screen-heading") {
	(document.getElementById(e) ?? document.getElementById("screen-heading"))?.focus();
}
function Wo(e, t) {
	let n = e.dataset.canDelete === "true", r = window.PanaMenu?.attach(e, [
		{ label: "Rename" },
		{ label: "Duplicate" },
		{ type: "divider" },
		{
			label: n ? "Delete" : "Delete (creator or owner only)",
			disabled: !n,
			destructive: !0
		}
	], t);
	return { destroy() {
		r?.close(), r?.el.remove();
	} };
}
function Go(e) {
	let t = (t) => {
		if (t.key !== "Tab" || !e.open) return;
		let n = Array.from(e.querySelectorAll("button,input,textarea,select,a[href],[tabindex=\"0\"]")).filter((e) => !e.matches(":disabled") && e.tabIndex >= 0 && e.getClientRects().length), r = n.at(0), i = n.at(-1);
		r && i && (n.some((e) => e === document.activeElement) && document.activeElement !== (t.shiftKey ? r : i) || (t.preventDefault(), (t.shiftKey ? i : r).focus()));
	};
	return e.addEventListener("keydown", t), { destroy() {
		e.removeEventListener("keydown", t), e.open && (e.id === "filters-sheet" && window.PanaSheet ? window.PanaSheet.close(e) : e.close());
	} };
}
// com.juanelojga.leads/ui/src/lib/Field.svelte
var Ko = G("<option> </option>"), qo = G("<select></select>"), Jo = G("<div><textarea></textarea></div>"), Yo = G("<input/>"), Xo = G("<div><input/></div>"), Zo = G("<div> </div>"), Qo = G("<div><div class=\"pana-field__labels\"><label class=\"pana-field__label\"> </label></div> <div class=\"pana-field__control\"><!></div> <!></div>");
function $(e, t) {
	j(t, !0);
	let n = Z(t, "value", 15), r = Z(t, "hint", 3, ""), i = Z(t, "error", 3, ""), a = Z(t, "kind", 3, "text"), o = Z(t, "disabled", 3, !1), s = Z(t, "placeholder", 3, ""), c = M(() => ({
		id: t.id,
		"aria-invalid": i() ? !0 : void 0,
		"aria-describedby": i() || r() ? t.id + "-status" : void 0
	}));
	var l = Qo();
	let u;
	var d = F(l), f = F(d), p = L(f, !0);
	A(d);
	var m = R(d, 2), h = F(m), g = (e) => {
		var r = qo(), i = (e) => t.onchange?.(e.currentTarget.value);
		go(r, () => ({
			...U(c),
			disabled: o(),
			class: "pana-selector",
			onchange: i
		})), Y(r, 21, () => t.options, ka, (e, t) => {
			var n = Ko(), r = L(n, !0), i = {};
			z(() => {
				q(r, U(t).label), i !== (i = U(t).value) && (n.value = (n.__value = i) ?? "");
			}), K(e, n);
		}), A(r), eo(r, n), K(e, r);
	}, _ = (e) => {
		var r = Jo();
		let a;
		var l = F(r);
		jr(l);
		var u = (e) => t.onchange?.(e.currentTarget.value);
		go(l, () => ({
			...U(c),
			rows: "4",
			readonly: o(),
			"aria-disabled": o() || void 0,
			class: "pana-text-area__control",
			placeholder: s(),
			oninput: u
		})), A(r), z(() => a = Ka(r, 1, "pana-text-area", null, a, {
			"pana-text-area--error": !!i(),
			"pana-text-area--disabled": o()
		})), bo(l, n), K(e, r);
	}, v = (e) => {
		var r = Yo(), i = (e) => {
			n(String(e.currentTarget.checked)), t.onchange?.(n() ?? "");
		};
		go(r, () => ({
			...U(c),
			type: "checkbox",
			disabled: o(),
			class: "pana-checkbox",
			checked: n() === "true",
			onchange: i
		}), void 0, void 0, void 0, void 0, !0), K(e, r);
	}, y = (e) => {
		var r = Xo();
		let l;
		var u = F(r), d = (e) => {
			n(e.currentTarget.value), t.onchange?.(n() ?? "");
		};
		go(u, () => ({
			...U(c),
			class: "pana-text-input__input",
			readonly: o(),
			"aria-disabled": o() || void 0,
			type: a() === "number" ? "text" : a(),
			inputmode: a() === "number" ? "decimal" : void 0,
			placeholder: s(),
			value: n(),
			oninput: d
		}), void 0, void 0, void 0, void 0, !0), A(r), Wa(r, (e, t) => Uo?.(e, t), () => ["PanaTextInput"]), z(() => l = Ka(r, 1, "pana-text-input", null, l, {
			"pana-text-input--error": !!i(),
			"pana-text-input--disabled": o()
		})), K(e, r);
	};
	J(h, (e) => {
		t.options ? e(g) : a() === "textarea" ? e(_, 1) : a() === "checkbox" ? e(v, 2) : e(y, -1);
	}), A(m);
	var b = R(m, 2), x = (e) => {
		var n = Zo();
		let a;
		var o = L(n, !0);
		z(() => {
			X(n, "id", `${t.id ?? ""}-status`), a = Ka(n, 1, "pana-field__status", null, a, { "pana-field__status--error": !!i() }), X(n, "role", i() ? "alert" : void 0), q(o, i() || r());
		}), K(e, n);
	};
	J(b, (e) => {
		(i() || r()) && e(x);
	}), A(l), z(() => {
		u = Ka(l, 1, "pana-field", null, u, { "pana-field--disabled": o() }), X(f, "for", t.id), q(p, t.label);
	}), K(e, l), $e();
}
// node_modules/svelte/src/reactivity/set.js
var $o = [
	"forEach",
	"isDisjointFrom",
	"isSubsetOf",
	"isSupersetOf"
], es = [
	"difference",
	"intersection",
	"symmetricDifference",
	"union"
], ts = !1, ns = class e extends Set {
	#e = new Map();
	#t = N(0);
	#n = N(0);
	#r = $r || -1;
	constructor(e) {
		if (super(), e) {
			for (var t of e) super.add(t);
			this.#n.v = super.size;
		}
		ts || this.#a();
	}
	#i(e) {
		return $r === this.#r ? N(e) : Xt(e);
	}
	#a() {
		ts = !0;
		var t = e.prototype, n = Set.prototype;
		for (let e of $o) t[e] = function(...t) {
			return U(this.#t), n[e].apply(this, t);
		};
		for (let r of es) t[r] = function(...t) {
			U(this.#t);
			var i = n[r].apply(this, t);
			return new e(i);
		};
	}
	has(e) {
		var t = super.has(e), n = this.#e, r = n.get(e);
		if (r === void 0) {
			if (!t) return U(this.#t), !1;
			r = this.#i(!0), n.set(e, r);
		}
		return U(r), t;
	}
	add(e) {
		return Qt(this.#t), super.has(e) || (super.add(e), $t(this.#n, super.size), on(this.#t)), this;
	}
	delete(e) {
		var t = this.#e, n = t.get(e);
		Qt(this.#t);
		var r = super.delete(e);
		return n !== void 0 && (t.delete(e), $t(n, !1)), r && ($t(this.#n, super.size), on(this.#t)), r;
	}
	clear() {
		if (Qt(this.#t), super.size !== 0) {
			super.clear();
			var e = this.#e;
			for (var t of e.values()) $t(t, !1);
			e.clear(), $t(this.#n, 0), on(this.#t);
		}
	}
	keys() {
		return this.values();
	}
	values() {
		return U(this.#t), super.values();
	}
	entries() {
		return U(this.#t), super.entries();
	}
	[Symbol.iterator]() {
		return this.keys();
	}
	get size() {
		return U(this.#n);
	}
}, rs = class extends Map {
	#e = new Map();
	#t = N(0);
	#n = N(0);
	#r = $r || -1;
	constructor(e) {
		if (super(), e) {
			for (var [t, n] of e) super.set(t, n);
			this.#n.v = super.size;
		}
	}
	#i(e) {
		return $r === this.#r ? N(e) : Xt(e);
	}
	has(e) {
		var t = this.#e, n = t.get(e);
		if (n === void 0) {
			if (super.has(e)) n = this.#i(0), t.set(e, n);
			else return U(this.#t), !1;
		}
		return U(n), !0;
	}
	forEach(e, t) {
		U(this.#t), super.forEach(e, t);
	}
	get(e) {
		var t = this.#e, n = t.get(e);
		if (n === void 0) {
			if (super.has(e)) n = this.#i(0), t.set(e, n);
			else {
				U(this.#t);
				return;
			}
		}
		return U(n), super.get(e);
	}
	getOrInsert(e, t) {
		return super.has(e) || this.set(e, t), this.get(e);
	}
	getOrInsertComputed(e, t) {
		return super.has(e) || (Qt(this.#t), this.set(e, t(e))), this.get(e);
	}
	set(e, t) {
		var n = this.#e.get(e), r = super.get(e), i = super.has(e);
		Qt(this.#t);
		var a = super.set(e, t);
		return i && r === t || (i ? n !== void 0 && on(n) : $t(this.#n, super.size), on(this.#t)), a;
	}
	delete(e) {
		var t = this.#e, n = t.get(e);
		Qt(this.#t);
		var r = super.delete(e);
		return r && (n !== void 0 && (t.delete(e), $t(n, -1)), $t(this.#n, super.size), on(this.#t)), r;
	}
	clear() {
		if (Qt(this.#t), super.size !== 0) {
			super.clear();
			var e = this.#e;
			$t(this.#n, 0);
			for (var t of e.values()) $t(t, -1);
			e.clear(), on(this.#t);
		}
	}
	keys() {
		return U(this.#n), super.keys();
	}
	values() {
		return U(this.#t), super.values();
	}
	entries() {
		return U(this.#t), super.entries();
	}
	[Symbol.iterator]() {
		return this.entries();
	}
	get size() {
		return U(this.#n), super.size;
	}
}, is = Symbol("replace"), as = class extends URLSearchParams {
	#e = N(0);
	#t = ss();
	#n = !1;
	#r() {
		if (!this.#t || this.#n) return;
		this.#n = !0;
		let e = super.toString();
		this.#t.search = e && `?${e}`, this.#n = !1;
	}
	[is](e) {
		if (!this.#n && e.toString() !== super.toString()) {
			Qt(this.#e), this.#n = !0;
			for (let e of [...super.keys()]) super.delete(e);
			for (let [t, n] of e) super.append(t, n);
			on(this.#e), this.#n = !1;
		}
	}
	append(e, t) {
		Qt(this.#e), super.append(e, t), this.#r(), on(this.#e);
	}
	delete(e, t) {
		Qt(this.#e);
		var n = super.has(e, t);
		super.delete(e, t), n && (this.#r(), on(this.#e));
	}
	get(e) {
		return U(this.#e), super.get(e);
	}
	getAll(e) {
		return U(this.#e), super.getAll(e);
	}
	has(e, t) {
		return U(this.#e), super.has(e, t);
	}
	keys() {
		return U(this.#e), super.keys();
	}
	forEach(e, t) {
		U(this.#e), super.forEach(e, t);
	}
	set(e, t) {
		Qt(this.#e);
		var n = super.getAll(e);
		super.set(e, t);
		var r = super.getAll(e);
		(n.length !== r.length || n.some((e, t) => e !== r[t])) && (this.#r(), on(this.#e));
	}
	sort() {
		Qt(this.#e), super.sort(), this.#r(), on(this.#e);
	}
	toString() {
		return U(this.#e), super.toString();
	}
	values() {
		return U(this.#e), super.values();
	}
	entries() {
		return U(this.#e), super.entries();
	}
	[Symbol.iterator]() {
		return this.entries();
	}
	get size() {
		return U(this.#e), super.size;
	}
}, os = null;
function ss() {
	return os;
}
// com.juanelojga.leads/ui/src/lib/values.ts
function cs(e) {
	return !!e && [
		"queued",
		"working",
		"paused"
	].includes(e.state);
}
function ls(e) {
	return e.confirmed !== void 0 && e.candidates !== void 0 ? e.confirmed + " of " + e.total + " confirmed · " + e.candidates + (e.candidates === 1 ? " candidate" : " candidates") : e.done + " of " + e.total + (e.kind === "company_search" && e.state === "finished" ? " saved" : " done");
}
var us = {
	pending: "Pending",
	approved: "Approved",
	rejected: "Rejected"
}, ds = new Intl.DateTimeFormat(void 0, {
	dateStyle: "medium",
	timeStyle: "short"
}), fs = (e) => ds.format(new Date(e)), ps = {
	verified: "Verified",
	risky: "Risky",
	probable: "Probable",
	not_found: "Not found",
	never: "Never searched",
	missing: "Not found or never searched"
}, ms = Object.entries(ps).map(([e, t]) => ({
	value: e,
	label: t
})), hs = (e, t) => e.cells[t.id]?.value || "Row " + e.id, gs = {
	formula: "Formula",
	message_draft: "Message draft",
	ai: "AI",
	find_people: "Find people",
	work_email: "Work email",
	fit_score: "Fit score",
	text: "Text",
	number: "Number",
	link: "Link",
	email: "Email",
	date: "Date",
	choice: "Choice",
	checkbox: "Checkbox"
}, _s = (e) => e.map((e) => ({
	value: e,
	label: e
})), vs = Object.entries(gs).map(([e, t]) => ({
	value: e,
	label: t
})), ys = (e) => e === "message_draft" || e === "ai" || e === "fit_score" || e === "find_people" || e === "work_email", bs = (e) => e.type !== "formula" && !ys(e.type);
function xs(e) {
	return e.type === "message_draft" ? "textarea" : e.type === "work_email" ? "email" : e.type === "ai" ? e.settings.answer === "number" ? "number" : "textarea" : e.type === "fit_score" || e.builtin === "domain" ? "text" : e.type === "link" ? "url" : e.type;
}
var Ss = [
	"is",
	"is_not",
	"is_empty",
	"is_not_empty",
	"greater_than",
	"less_than"
], Cs = (e) => e.map((e) => ({
	value: e,
	label: e.replaceAll("_", " ")
}));
function ws(e) {
	let t = {
		label: "Empty",
		value: ""
	};
	if (e.type === "fit_score") return [t, ..._s([
		"Fit",
		"Maybe",
		"No fit"
	])];
	if (e.settings.answer === "yes_no") return [t, ..._s(["Yes", "No"])];
	if (e.type === "choice" || e.settings.answer === "choice") return [t, ..._s(e.settings.choices ?? [])];
}
function Ts(e) {
	return e.type === "message_draft" ? "Up to " + e.settings.max_words + " words. Changing the message returns this person to Pending and clears the earlier citations. Runs keep your wording." : e.type === "work_email" ? "A typed address is Probable. Runs skip it until you clear it." : ys(e.type) ? "Runs skip values changed by hand. Clear this value to include it again." : e.builtin === "domain" ? "Enter example.com or https://example.com/about. Only the domain is saved." : e.type === "date" ? "Use YYYY-MM-DD." : e.type === "link" ? "Use a domain or an HTTP or HTTPS link." : "";
}
var Es = (e) => /^https?:\/\//i.test(e) ? e : "", Ds = new Intl.DateTimeFormat(void 0, { dateStyle: "medium" });
function Os(e) {
	let t = new Date(e);
	return Number.isNaN(t.getTime()) ? e : Ds.format(t);
}
function ks(e, t) {
	return t === "find_people" && e?.value ? e.value + (e.value === "1" ? " person" : " people") : t === "checkbox" && e?.value ? e.value === "true" ? "True" : "False" : e?.value ?? "";
}
var As = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	minimumFractionDigits: 2,
	maximumFractionDigits: 6
}), js = (e) => As.format(e), Ms = () => ({
	text: "",
	sent: "",
	importId: 0,
	preview: null,
	targets: [],
	mapping: [],
	dedupe: ""
}), Ns = () => ({
	method: "Start empty",
	name: "",
	kind: "companies",
	description: "",
	maximum: "5",
	tryTreg: !1,
	tableId: 0,
	csv: {
		...Ms(),
		files: [],
		reading: !1,
		error: ""
	},
	paste: Ms(),
	result: null,
	checkRun: !1,
	startError: "",
	previousRun: 0
});
async function Ps(e, t) {
	e.files = [...t];
	let n = e.files;
	if (e.reading = !1, e.error = "", e.text = "", e.preview = null, e.importId = 0, !n.length) return;
	if (n.length > 1) {
		e.error = "Choose one CSV file. Remove the other files to continue.";
		return;
	}
	let r = n[0];
	if (r.size > 5242880) e.error = "This file is too large to import.";
	else {
		e.reading = !0;
		try {
			let t = await r.arrayBuffer();
			e.files === n && (e.text = new TextDecoder("utf-8", { fatal: !0 }).decode(t));
		} catch {
			e.files === n && (e.error = "Could not read this file. Choose a UTF-8 CSV.");
		} finally {
			e.files === n && (e.reading = !1);
		}
	}
}
var Fs = (e, t) => e + "-" + (t ?? "new");
function Is(e) {
	let t = e?.only_run_if || void 0;
	return {
		name: e?.name ?? "",
		type: e?.type ?? "text",
		instructions: e?.settings.instructions ?? "",
		maxWords: String(e?.settings.max_words ?? 100),
		formula: e?.settings.formula ?? "",
		question: e?.settings.question ?? "",
		answer: e?.settings.answer ?? "text",
		choices: e?.settings.choices?.join("\n") ?? "",
		typed: "",
		ideal: e?.settings.ideal_customer ?? "",
		titles: e?.settings.titles?.join("\n") ?? "",
		nextTitle: "",
		maximum: String(e?.settings.max_people ?? 1),
		tryTreg: e?.settings.try_treg ?? !1,
		condition: t ? "column_id" in t ? String(t.column_id) : "approved" : "",
		op: t && "column_id" in t ? t.op : "is",
		value: t?.value ?? ""
	};
}
var Ls = {
	"Column name": ({ name: e }) => ({ name: e }),
	"Job titles": ({ titles: e, nextTitle: t }) => ({
		titles: e,
		nextTitle: t
	}),
	"People per company": ({ maximum: e }) => ({ maximum: e }),
	"Try treg": ({ tryTreg: e }) => ({ tryTreg: e }),
	Instructions: ({ instructions: e }) => ({ instructions: e }),
	"Maximum words": ({ maxWords: e }) => ({ maxWords: e }),
	Formula: ({ formula: e }) => ({ formula: e }),
	Question: ({ question: e }) => ({ question: e }),
	"Ideal customer": ({ ideal: e }) => ({ ideal: e }),
	Answer: ({ answer: e, choices: t, typed: n }) => ({
		answer: e,
		choices: t,
		typed: n
	}),
	"Only run if": ({ condition: e, op: t, value: n }) => ({
		condition: e,
		op: t,
		value: n
	})
};
function Rs(e) {
	return {
		...Is(e),
		base: Is(e),
		conflicts: [],
		redo: !1
	};
}
function zs(e) {
	for (let t of Object.values(Ls)) Object.assign(e.base, t(e));
	e.conflicts = [];
}
function Bs(e, t) {
	Object.assign(e, Ls[t](e.base));
}
function Vs(e, t) {
	let n = Is(t);
	for (let t of Object.keys(Ls)) {
		let r = Ls[t], i = JSON.stringify(r(e.base)), a = JSON.stringify(r(n));
		if (a === i) continue;
		let o = JSON.stringify(r(e));
		Object.assign(e.base, r(n)), e.conflicts = e.conflicts.filter((e) => e !== t), o === i ? Bs(e, t) : o !== a && e.conflicts.push(t);
	}
}
function Hs(e, t) {
	if (t) for (let t of e.conflicts) Bs(e, t);
	e.conflicts = [];
}
function Us(e, t, n) {
	let r = e.base;
	return t === "Only run if" ? r.condition === "approved" ? "Approval is Approved" : r.condition ? [
		n.find((e) => String(e.id) === r.condition)?.name,
		r.op.replaceAll("_", " "),
		r.value
	].join(" ") : "No condition" : t === "Try treg" ? r.tryTreg ? "On" : "Off" : t === "Answer" ? r.choices.split("\n").filter(Boolean).join(", ") || r.answer.replace("_", " or ") : Object.values(Ls[t](r)).join(" ");
}
function Ws(e, t, n) {
	for (let r of [
		e.rows,
		e.runs,
		e.filters,
		e.create
	]) for (let e of Object.keys(r)) {
		let i = Number(e);
		!t.has(i) && !(i === 0 && n) && delete r[i];
	}
	for (let [n, r] of Object.entries(e.edits)) t.has(r.table) || delete e.edits[Number(n)];
	for (let n of Object.keys(e.columns)) t.has(Number(n.split("-")[0])) || delete e.columns[n];
	for (let n of Object.keys(e.names)) t.has(Number(n.split("-").at(-1))) || delete e.names[n];
}
function Gs(e, t = "") {
	let n = e.split("\n").map((e) => e.trim()).filter(Boolean), r = t.trim();
	return r && !n.includes(r) && n.push(r), n;
}
function Ks(e) {
	let t = Gs(e.choices, e.type === "ai" ? e.typed : ""), n = {};
	e.type === "ai" ? n = {
		question: e.question,
		answer: e.answer,
		choices: e.answer === "choice" ? t : []
	} : e.type === "formula" ? n = { formula: e.formula } : e.type === "message_draft" ? n = {
		instructions: e.instructions,
		max_words: Number(e.maxWords)
	} : e.type === "fit_score" ? n = { ideal_customer: e.ideal } : e.type === "choice" ? n = { choices: t } : e.type === "work_email" ? n = { try_treg: e.tryTreg } : e.type === "find_people" && (n = {
		titles: Gs(e.titles, e.nextTitle),
		max_people: Number(e.maximum),
		try_treg: e.tryTreg
	});
	let r = e.type === "message_draft" && e.condition === "approved" ? JSON.stringify({
		op: "approval_is",
		value: "approved"
	}) : ys(e.type) && e.condition && e.condition !== "approved" ? JSON.stringify({
		column_id: Number(e.condition),
		op: e.op,
		value: e.op.endsWith("empty") ? "" : e.value
	}) : "";
	return {
		name: e.name,
		settings: JSON.stringify(n),
		only_run_if: r
	};
}
// com.juanelojga.leads/ui/src/lib/leads.svelte.ts
var qs = () => ({
	search: "",
	filters: [],
	sort: "",
	direction: "asc",
	offset: 0,
	columnsOpen: !1,
	historyOpen: !1,
	runOpen: !1,
	selected: []
}), Js = { screen: "tables" }, Ys = () => ({
	runs: {},
	filters: {},
	create: {},
	columns: {},
	rows: {},
	edits: {},
	names: {}
}), Xs = () => ({
	ok: !0,
	items: [],
	matching: 0,
	total: 0
}), Zs = (e, t) => e instanceof Fo ? e.message : t, Qs = (e, t = "row") => e.toLocaleString() + " " + t + (e === 1 ? "" : "s"), $s = {
	queued: "Queued",
	working: "Working",
	checking: "Checking",
	paused: "Paused",
	failed: "Failed",
	not_found: "Not found",
	empty: "Empty",
	done: "Done"
}, ec = class {
	#e = N(null);
	get decision() {
		return U(this.#e);
	}
	set decision(e) {
		P(this.#e, e);
	}
	confirm(e, t, n, r = !0) {
		return this.decision || this.busy || document.querySelector("dialog[open]") ? Promise.resolve(!1) : new Promise((i) => {
			this.decision = {
				title: e,
				detail: t,
				action: n,
				destructive: r,
				resolve: (e) => {
					this.decision = null, i(e);
				}
			};
		});
	}
	api;
	#t = N(ln(Js));
	get route() {
		return U(this.#t);
	}
	set route(e) {
		P(this.#t, e, !0);
	}
	#n = N(!1);
	get ready() {
		return U(this.#n);
	}
	set ready(e) {
		P(this.#n, e, !0);
	}
	#r = N("");
	get problem() {
		return U(this.#r);
	}
	set problem(e) {
		P(this.#r, e, !0);
	}
	#i = N("");
	get notice() {
		return U(this.#i);
	}
	set notice(e) {
		P(this.#i, e, !0);
	}
	nextNotice = "";
	#a = N("");
	get busy() {
		return U(this.#a);
	}
	set busy(e) {
		P(this.#a, e, !0);
	}
	#o = N(!1);
	get changing() {
		return U(this.#o);
	}
	set changing(e) {
		P(this.#o, e, !0);
	}
	#s = N(null);
	get me() {
		return U(this.#s);
	}
	set me(e) {
		P(this.#s, e);
	}
	#c = M(() => this.me?.role === "owner");
	get owner() {
		return U(this.#c);
	}
	set owner(e) {
		P(this.#c, e);
	}
	#l = N(!1);
	get canCreate() {
		return U(this.#l);
	}
	set canCreate(e) {
		P(this.#l, e, !0);
	}
	#u = N(null);
	get access() {
		return U(this.#u);
	}
	set access(e) {
		P(this.#u, e);
	}
	#d = N(ln({
		table: "",
		email: "",
		role: "viewer"
	}));
	get accessDraft() {
		return U(this.#d);
	}
	set accessDraft(e) {
		P(this.#d, e, !0);
	}
	#f = N(null);
	get pricing() {
		return U(this.#f);
	}
	set pricing(e) {
		P(this.#f, e);
	}
	#p = N(null);
	get treg() {
		return U(this.#p);
	}
	set treg(e) {
		P(this.#p, e);
	}
	#m = N(ln({}));
	get amounts() {
		return U(this.#m);
	}
	set amounts(e) {
		P(this.#m, e, !0);
	}
	#h = N({
		ok: !0,
		items: []
	});
	get contactPage() {
		return U(this.#h);
	}
	set contactPage(e) {
		P(this.#h, e);
	}
	#g = N(ln({
		search: "",
		cursors: []
	}));
	get contactView() {
		return U(this.#g);
	}
	set contactView(e) {
		P(this.#g, e, !0);
	}
	#_ = N(ln({
		open: !1,
		text: "",
		reason: "",
		file: Ns().csv
	}));
	get contactDraft() {
		return U(this.#_);
	}
	set contactDraft(e) {
		P(this.#_, e, !0);
	}
	#v = N([]);
	get tables() {
		return U(this.#v);
	}
	set tables(e) {
		P(this.#v, e);
	}
	#y = N(null);
	get table() {
		return U(this.#y);
	}
	set table(e) {
		P(this.#y, e);
	}
	#b = M(() => this.owner || this.tables.some((e) => e.role === "editor"));
	get canBlock() {
		return U(this.#b);
	}
	set canBlock(e) {
		P(this.#b, e);
	}
	#x = M(() => this.table?.role === "viewer");
	get viewer() {
		return U(this.#x);
	}
	set viewer(e) {
		P(this.#x, e);
	}
	#S = N([]);
	get columns() {
		return U(this.#S);
	}
	set columns(e) {
		P(this.#S, e);
	}
	#C = N(Xs());
	get page() {
		return U(this.#C);
	}
	set page(e) {
		P(this.#C, e);
	}
	#w = N(null);
	get row() {
		return U(this.#w);
	}
	set row(e) {
		P(this.#w, e);
	}
	#T = N([]);
	get runs() {
		return U(this.#T);
	}
	set runs(e) {
		P(this.#T, e);
	}
	#E = N();
	get tableSpending() {
		return U(this.#E);
	}
	set tableSpending(e) {
		P(this.#E, e);
	}
	#D = N([]);
	get testRows() {
		return U(this.#D);
	}
	set testRows(e) {
		P(this.#D, e);
	}
	#O = M(() => this.runs.find((e) => e.column_id === this.route.column && e.scope === "test"));
	get testRun() {
		return U(this.#O);
	}
	set testRun(e) {
		P(this.#O, e);
	}
	#k = M(() => this.runs.find((e) => e.state === "running" || e.state === "paused"));
	get running() {
		return U(this.#k);
	}
	set running(e) {
		P(this.#k, e);
	}
	#A = N(0);
	get tableGeneration() {
		return U(this.#A);
	}
	set tableGeneration(e) {
		P(this.#A, e, !0);
	}
	#j = N(0);
	get columnRefresh() {
		return U(this.#j);
	}
	set columnRefresh(e) {
		P(this.#j, e, !0);
	}
	#M = N(ln(qs()));
	get view() {
		return U(this.#M);
	}
	set view(e) {
		P(this.#M, e, !0);
	}
	#N = M(() => this.view.selected.map((e) => e.id));
	get selectedIds() {
		return U(this.#N);
	}
	set selectedIds(e) {
		P(this.#N, e);
	}
	#P = N(ln(Ys()));
	get drafts() {
		return U(this.#P);
	}
	set drafts(e) {
		P(this.#P, e, !0);
	}
	#F = 0;
	#I = null;
	#L;
	#R = [];
	#z = !0;
	#B;
	#V = new rs();
	constructor(e) {
		this.api = e;
	}
	#H(e) {
		let t = new ns(e.items.map((e) => e.id));
		Ws(this.drafts, t, e.can_create), this.#R = this.#R.map((e) => e && t.has(e.table) ? e : void 0), this.me = e.me, this.canCreate = e.can_create, this.pricing = e.pricing ?? null, this.#W("tables", e.items) && (this.tables.some((t) => t.role !== "viewer" && !e.items.some((e) => e.id === t.id && e.role === t.role)) && this.decision?.resolve(!1), this.tables = e.items), this.owner || (this.treg = null, this.access = null, this.contactPage = {
			ok: !0,
			items: []
		});
	}
	#U(e, t = !1) {
		e === "You can view this table but not change it. Ask the owner for Editor access." && this.route.table ? (this.notice = e, this.refresh()) : ((t || this.route.screen === "tables" && !this.ready) && (this.#R = [], this.drafts = Ys()), this.#V.clear(), this.view = qs(), this.tableGeneration++, this.row = null, this.table = null, this.columns = [], this.page = Xs(), this.runs = [], this.testRows = [], this.tables = [], this.access = null, this.accessDraft = {
			table: "",
			email: "",
			role: "viewer"
		}, this.contactPage = {
			ok: !0,
			items: []
		}, this.contactView = {
			search: "",
			cursors: []
		}, this.contactDraft = {
			open: !1,
			text: "",
			reason: "",
			file: Ns().csv
		}, this.treg = null, this.pricing = null, this.amounts = {}, this.me = null, this.canCreate = !1, (this.route.screen !== "tables" || this.ready) && (this.nextNotice = e, this.open(Js, !0)));
	}
	hasUnsavedEdit(e, t, n) {
		let r = this.drafts.edits[e];
		return r?.column === t && r.value !== n;
	}
	#W(e, t) {
		let n = JSON.stringify(t);
		return this.#V.get(e) !== n && (this.#V.set(e, n), !0);
	}
	#G(e) {
		let t = document.getElementById("grid"), n = {
			top: window.scrollY,
			gridTop: t?.scrollTop ?? 0,
			gridLeft: t?.scrollLeft ?? 0,
			focus: document.activeElement?.id ?? ""
		};
		this.route.table && e.table !== this.route.table && (n.viewId = this.#R.push({
			table: this.route.table,
			view: this.view
		}) - 1), history.replaceState({
			leads: He(this.route),
			position: n
		}, "");
	}
	attachColumn(e) {
		this.route.column = e, history.replaceState({ leads: He(this.route) }, "");
	}
	attachImport(e) {
		this.route.table = e, history.replaceState({ leads: He(this.route) }, "");
	}
	async open(e, t = !1) {
		return t || this.#G(e), history[t ? "replaceState" : "pushState"]({ leads: He(e) }, ""), this.#K(e);
	}
	#K(e, t) {
		return clearTimeout(this.#B), e.table !== this.route.table && (this.view = this.#R[t?.viewId ?? -1]?.view ?? qs(), this.table = null, this.row = null, this.columns = [], this.runs = [], this.tableSpending = void 0, this.testRows = [], this.page = Xs(), this.#V.clear()), this.decision?.resolve(!1), this.route = e, this.problem = "", this.notice = this.nextNotice, this.nextNotice = "", this.ready = !1, this.changing = !1, this.#L = t, this.#z = !0, this.refresh();
	}
	back(e) {
		let t = window.navigation;
		t?.canGoBack ? t.back() : this.open(e, !0);
	}
	#q(e, t, n = this.view.filters, r = this.view.sort) {
		return this.api.listRows({
			table_id: e,
			search: this.view.search,
			filters: JSON.stringify(n),
			sort: r,
			direction: this.view.direction,
			offset: t
		});
	}
	async stepRow(e) {
		let t = this.route;
		if (!t.row || !t.table || this.busy) return;
		let n = this.page.items.findIndex((e) => e.id === t.row), r = e === 1 ? this.page.following : this.page.previous;
		if (r !== void 0) r && await this.open({
			...t,
			row: r
		}, !0);
		else if (n !== -1) {
			this.busy = "step";
			try {
				let r = this.view, i = t.rowOffset ?? r.offset, a = this.page.items[n + e];
				if (!a) {
					i += e * 100;
					let n = await this.#q(t.table, i);
					a = n.items[e === 1 ? 0 : n.items.length - 1];
				}
				if (this.route !== t) return;
				this.busy = "", a ? await this.open({
					...t,
					row: a.id,
					rowOffset: i
				}, !0) : await this.refresh();
			} catch (e) {
				this.problem = Zs(e, "Couldn't load the row. Try again.");
			} finally {
				this.busy = "";
			}
		}
	}
	async #J(e) {
		if (!this.#z || (await H(), e !== this.#F)) return;
		let t = this.#L;
		this.#z = !1;
		let n = document.getElementById("grid");
		n && (n.scrollTop = t?.gridTop ?? 0, n.scrollLeft = t?.gridLeft ?? 0), (window.scrollY || t?.top) && window.scrollTo(0, t?.top ?? 0), (t?.focus && document.getElementById(t.focus) || document.querySelector("#screen-heading, h1, [role=alert]"))?.focus({ preventScroll: !0 });
	}
	async #Y(e, t, n, r) {
		let i = new rs();
		for (let a of t) {
			if (i.has(a)) continue;
			if (r) {
				let { row: e } = await this.api.getRow({ id: a });
				if (n !== this.#F) return [];
				i.set(a, {
					id: a,
					revision: e.revision,
					cells: Object.fromEntries(e.cells.map((e) => [e.column_id, e]))
				});
				continue;
			}
			let t = await this.api.listRows({
				table_id: e,
				offset: `row:${a}`,
				search: "",
				filters: "[]",
				sort: "",
				direction: "asc"
			});
			if (n !== this.#F) return [];
			for (let e of t.items) i.set(e.id, e);
		}
		return t.flatMap((e) => i.get(e) ?? []);
	}
	async #X(e, t, n) {
		let r = e.table, i = e.row ? (await this.api.getRow({ id: e.row })).row : null;
		if (n !== this.#F || (i && !r && (r = i.table_id, this.route = {
			...e,
			table: r
		}, history.replaceState({ leads: He(this.route) }, "")), !r)) return;
		let a = r, o = t && this.table?.role === "owner" ? null : await this.api.getTable({ id: r });
		if (n !== this.#F) return;
		if (o && this.table && o.table.role !== this.table.role && (this.#W("table", o.table), this.table = o.table, this.decision?.resolve(!1), this.notice = "Your role changed to " + {
			owner: "Owner",
			editor: "Editor",
			viewer: "Viewer"
		}[o.table.role] + ".", this.view.selected = [], this.view.runOpen = !1, this.tableGeneration++), o?.table.role === "viewer" && (this.view.selected = [], this.view.runOpen = !1), o?.table.role === "viewer" && [
			"new",
			"add",
			"column"
		].includes(e.screen)) {
			this.nextNotice = "Your role changed to Viewer.", this.open({
				screen: "table",
				table: r
			}, !0);
			return;
		}
		if (o && (this.pricing = o.pricing ?? null, e.screen === "column" && o.table.role === "owner" && (this.pricing = await this.api.tregStatus().catch(() => null), n !== this.#F))) return;
		let s = o?.columns ?? this.columns, c = () => {
			if (o && this.#W("table", o.table) && (this.table = o.table), o && this.#W("columns", s)) {
				this.columns = s;
				for (let e of s) {
					let t = this.drafts.columns[Fs(a, e.id)];
					t && Vs(t, e);
				}
			}
		};
		if (e.screen === "new" || e.screen === "add") return c();
		let l = this.view;
		if (e.emailStatus && this.#z) {
			let t = s.find((e) => e.type === "work_email");
			t && ms.some((t) => t.value === e.emailStatus) ? l.filters = [{
				column_id: t.id,
				op: "email_status_is",
				value: e.emailStatus
			}] : this.notice = "This email filter is unavailable. Showing all rows.";
		}
		let u = l.filters.filter((e) => e.op === "approval_is" || e.op === "blocked_is" || s.some((t) => t.id === e.column_id)), d = s.some((e) => String(e.id) === l.sort) ? l.sort : "", { items: f, spending: p } = await this.api.listRuns({ table_id: a });
		if (n !== this.#F) return;
		if (e.screen === "column") {
			if (e.column && !s.some((t) => t.id === e.column)) throw new Fo("That column no longer exists.");
			let t = f.find((t) => t.column_id === e.column && t.scope === "test"), r = await this.#Y(a, t?.row_ids ?? [], n, t?.kind === "message_draft");
			if (n !== this.#F) return;
			c(), this.#W("runs", f) && (this.runs = f), this.#W("testRows", r) && (this.testRows = r);
			return;
		}
		let m = await this.#q(a, e.row ? `row:${e.row}` : l.offset, u, d);
		if (n !== this.#F) return;
		if (e.row) this.route.rowOffset = m.offset ?? l.offset;
		else if (l.offset && l.offset >= m.matching && (l.offset = Math.max(0, Math.floor((m.matching - 1) / 100) * 100), m = await this.#q(a, l.offset, u, d), n !== this.#F)) return;
		(u.length !== l.filters.length || d !== l.sort) && (l.filters = u, l.sort = d, l.selected = []), c(), i && this.#W("row", i) && (this.row = i), this.#W("runs", f) && (this.runs = f), this.#W("tableSpending", p) && (this.tableSpending = p);
		let h = this.#W("page", m);
		if (t && h && this.tableGeneration++, h && (this.page = m), e.screen === "table" && l.selected.length) {
			let e = new rs(m.items.map((e) => [e.id, e])), t = this.table?.kind === "people" && m.matching > 100, n = l.selected.filter((n) => t || e.has(n.id)).map((t) => e.get(t.id) ?? t);
			(n.length !== l.selected.length || n.some((e, t) => e.revision !== l.selected[t].revision)) && (l.selected = n);
		}
	}
	async #Z(e, t) {
		let n = this.route;
		try {
			if (n.screen === "access") {
				let t = await this.api.listAccess();
				if (e !== this.#F) return;
				this.access = t, !this.accessDraft.table && t.tables.length && (this.accessDraft.table = String(t.tables[0].id));
			} else if (n.screen === "tables" || n.screen === "new" && !n.table || n.screen === "contacts" && !this.owner) {
				let t = await this.api.listTables();
				if (e !== this.#F) return;
				if (this.#H(t), n.screen === "new" && !this.canCreate || n.screen === "contacts" && !this.canBlock) {
					this.nextNotice = Lo, this.open(Js, !0);
					return;
				}
				if (n.screen === "new" && this.owner) {
					let t = await this.api.tregStatus().catch(() => null);
					if (e !== this.#F) return;
					this.pricing = t;
				}
			}
			if (n.screen === "contacts" && this.owner) {
				let { search: t, cursors: n } = this.contactView, r = () => e === this.#F, i = n.length;
				for (;;) {
					let e = await this.api.listDoNotContact({
						search: t,
						before: String(n[i - 1] ?? "")
					}, r);
					if (!r()) return;
					if (e.items.length || !i) {
						i !== n.length && (this.contactView.cursors = n.slice(0, i)), this.#W("contacts", e) && (this.contactPage = e);
						break;
					}
					i--;
				}
			} else if (n.screen === "treg") {
				let t = await this.api.tregStatus();
				e === this.#F && (this.treg = t);
			} else (n.table || n.row) && await this.#X(n, t, e);
			if (e !== this.#F) return;
			this.ready = !0, this.changing = !1, this.problem = "";
		} catch (t) {
			if (e !== this.#F) return;
			if (t instanceof Fo && t.message.endsWith("no longer exists.")) {
				let e = !n.deep && n.table && !t.message.includes("table") ? {
					screen: "table",
					table: n.table
				} : Js;
				this.open(e, !0), this.notice = t.message;
				return;
			}
			this.problem = Zs(t, this.changing && n.screen === "contacts" ? "Couldn't load these entries. Try again or clear your search." : this.changing ? "Couldn't load these results. Try again or clear your filters." : this.ready ? "Couldn't refresh. Showing the last results." : "Couldn't load this view. Check your connection.");
		}
		e === this.#F && await this.#J(e);
	}
	refresh = (e = !1) => (!e && this.route.screen === "table" && this.tableGeneration++, this.route.screen === "column" && this.columnRefresh++, this.#F++, this.#I ||= this.#Q(e), this.#I);
	async #Q(e) {
		try {
			let t;
			do
				t = this.#F, await this.#Z(t, e), e = !1;
			while (t !== this.#F);
		} finally {
			this.#I = null;
		}
	}
	changeContacts(e, t = [], n = 0) {
		this.changing = !0, this.contactView = {
			search: e,
			cursors: t
		}, clearTimeout(this.#B), n ? (this.#F++, this.#B = setTimeout(() => void this.refresh(), n)) : this.refresh();
	}
	changeView(e, t = 0) {
		this.route.emailStatus && e.filters && (delete this.route.emailStatus, history.replaceState({ leads: He(this.route) }, "")), this.changing = !0;
		let n = this.table?.kind === "people" && Object.keys(e).length === 1 && e.offset !== void 0;
		Object.assign(this.view, {
			offset: 0,
			selected: n ? this.view.selected : []
		}, e), clearTimeout(this.#B), t ? (this.#F++, this.#B = setTimeout(() => void this.refresh(), t)) : this.refresh();
	}
	watch() {
		let e = this.api.watchAccess((e, t) => this.#U(e, t));
		history.scrollRestoration = "manual";
		let t = history.state, n = new as(location.search), r = n.get("row"), i = n.get("table");
		if (t?.leads) this.#K(t.leads, t.position);
		else if (history.replaceState({ leads: Js }, ""), n.get("treg") === "1") this.open({ screen: "treg" });
		else if (r || i) {
			let e = Number(r || i);
			Number.isSafeInteger(e) && e > 0 ? this.open(r ? {
				screen: "row",
				row: e,
				deep: !0
			} : {
				screen: "table",
				table: e,
				...n.has("email_status") ? { emailStatus: n.get("email_status") } : {}
			}) : (this.notice = "This link is no longer available.", this.refresh());
		} else this.refresh();
		let a = (e) => {
			this.#K(e.state?.leads ?? Js, e.state?.position);
		}, o = () => {
			document.hidden || this.refresh();
		}, s = (e) => {
			e.source === window.parent && e.data?.type === "mano-trick-data-changed" && e.data.trick_id === this.api.trickId && o();
		}, c = setInterval(() => {
			!document.hidden && !this.#I && this.running?.state === "running" && [
				"table",
				"column",
				"row"
			].includes(this.route.screen) && this.refresh(!0);
		}, 5e3);
		return window.addEventListener("popstate", a), window.addEventListener("message", s), document.addEventListener("visibilitychange", o), () => {
			e(), clearInterval(c), clearTimeout(this.#B), window.removeEventListener("popstate", a), window.removeEventListener("message", s), document.removeEventListener("visibilitychange", o);
		};
	}
}, tc = G("<form class=\"stack setup\" novalidate=\"\"><!> <div class=\"grant svelte-vrfusd\"><!> <!></div> <p class=\"secondary\">Viewers can read and export. Editors can also make changes, run research and approve people.\n        Changing an Editor to Viewer stops their runs on that table. A read-only share in Pana\n        limits access to Viewer. Anyone with full access can still open every table.</p> <div class=\"actions\"><button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form>"), nc = G("<div class=\"pana-empty-state\" role=\"status\"><div class=\"pana-empty-state__text\"><h2 class=\"pana-empty-state__title\">No tables yet</h2> <p class=\"pana-empty-state__description\">Ask Pana “Create a company table called Hospitals” or use New table.</p></div> <div class=\"pana-empty-state__actions\"><button type=\"button\" id=\"access-new-table\" class=\"pana-button pana-button--primary\">New table</button></div></div>"), rc = G("<button type=\"button\" role=\"radio\" class=\"pana-segmented__item\"> </button>"), ic = G("<p id=\"access-result\" tabindex=\"-1\"> </p>"), ac = G("<div class=\"pana-empty-state\" role=\"status\"><div class=\"pana-empty-state__text\"><h2 class=\"pana-empty-state__title\">No teammates yet</h2> <p class=\"pana-empty-state__description\"> </p></div></div>"), oc = G("<span class=\"pana-list__description\">Hasn't opened Pana Leads yet</span>"), sc = G("<span class=\"pana-list__description\">Read-only in Pana · Viewer until their share allows changes</span>"), cc = G("<span class=\"pana-list__description\">Last visit <time> </time></span> <!>", 1), lc = G("<span role=\"status\">Saving…</span>"), uc = G("<option> </option>"), dc = G("<li class=\"pana-list__item svelte-vrfusd\"><div class=\"pana-list__content svelte-vrfusd\"><span class=\"pana-list__title\"> </span> <!></div> <span class=\"pana-list__end svelte-vrfusd\"><!> <select class=\"pana-selector svelte-vrfusd\"></select> <button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\"> </button></span></li>"), fc = G("<ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\"></ul>"), pc = G("<p class=\"secondary\">No table roles assigned.</p>"), mc = G("<section><h2> </h2> <p class=\"secondary\"> </p> <!></section>"), hc = G("<!> <!>", 1), gc = G("<li class=\"pana-list__item svelte-vrfusd\"><div class=\"pana-list__content svelte-vrfusd\"><span class=\"pana-list__title\"> </span> <time class=\"pana-list__description\"> </time></div> <span class=\"pana-list__end svelte-vrfusd\"><span class=\"pana-badge\"> </span></span></li>"), _c = G("<ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Teammate visits\"></ul>"), vc = G("<div class=\"pana-empty-state pana-empty-state--compact\" role=\"status\"><div class=\"pana-empty-state__text\"><h2 class=\"pana-empty-state__title\">No teammate visits yet</h2> <p class=\"pana-empty-state__description\">Once a teammate opens Pana Leads, ask Pana “Who has visited Pana Leads?”</p></div></div>"), yc = G("<div class=\"stack\"><div><h1 id=\"screen-heading\" tabindex=\"-1\">Access</h1> <p class=\"secondary\">Share Pana Leads in Pana first. Then give each teammate access to the tables they need.</p></div> <!></div> <div class=\"stack\"><div class=\"pana-segmented pana-segmented--fill\" role=\"radiogroup\" aria-label=\"Show access by\"></div> <!> <!></div>", 1);
function bc(e, t) {
	j(t, !0);
	let n = Z(t, "store", 7), r = M(() => n().access), i = M(() => n().accessDraft), a = [{
		value: "viewer",
		label: "Viewer"
	}, {
		value: "editor",
		label: "Editor"
	}], o = M(() => {
		let e = Object.create(null);
		for (let { name: t } of U(r).tables) e[t] = (e[t] ?? 0) + 1;
		return e;
	}), s = (e) => U(o)[e.name] > 1 ? e.name + " · #" + e.id : e.name, c = M(() => U(r).tables.map((e) => ({
		value: String(e.id),
		label: s(e)
	}))), l = M(() => U(r).tables.find((e) => String(e.id) === U(i).table)), u = M(() => Object.fromEntries(U(r).teammates.map((e) => [e.email, e]))), d = N("tables"), f = N(""), p = N(""), m = N(""), h = M(() => !!n().busy || !!n().problem);
	function g(e, t) {
		return U(r).tables.find((t) => t.id === e.id)?.people.find((e) => e.email === t);
	}
	let _ = N(void 0), v = "Their runs on this table stop.";
	async function y(e, t, r) {
		let i = await n().api.listAccess();
		if (r !== n().route) return !1;
		let a = i.tables.find((t) => t.id === e.id), o = e.people.find((e) => e.email === t)?.role;
		return a?.name !== e.name || a.people.find((e) => e.email === t)?.role !== o ? (n().access = i, P(p, "Access changed. Review the table and role before trying again."), !1) : !0;
	}
	async function b(e, t, r, a) {
		if (U(h)) return;
		let o = t.trim().toLowerCase(), c = !a, l = n().route;
		if (P(f, P(p, P(m, ""), !0), !0), !/^[^@\s,;<>]+@[^@\s]+\.[^@\s.]+$/.test(o)) {
			P(f, "Enter an email like name@example.com."), await H(), Q("access-email");
			return;
		}
		let d = g(e, o)?.role, b = r === "editor" ? "Editor" : "Viewer", x = d === "editor" && r === "viewer", S = r === "editor" ? "They can read, export, edit, approve people and run research using the owner’s budget." : "They can read and export the table.", C = x ? " " + v + " Any Find people runs that need to write here also stop." : "";
		if (await n().confirm("Give " + o + " " + b + " access to " + s(e) + "?", S + C + (r === "editor" && U(u)[o]?.permission === "read" ? " Their read-only Pana share limits them to Viewer until it changes." : ""), d ? "Change to " + b : "Grant " + b + " access", x) && !(l !== n().route || U(h))) {
			P(_, {
				table: e.id,
				email: o
			}, !0), n().busy = c ? "grant" : "change";
			try {
				if (!await y(e, o, l)) return;
				let t = await n().api.accessGranted({
					table_id: e.id,
					email: o,
					role: r
				}).catch((e) => {
					if (e instanceof Fo) throw e;
					return null;
				});
				if (l !== n().route || (await n().refresh(), l !== n().route)) return;
				let a = g(e, o);
				if (!t && (n().problem || a?.role !== r)) {
					P(p, "Couldn't confirm the change. Check access and try again.");
					return;
				}
				c && (U(i).email = ""), P(m, o + " is now " + (r === "editor" ? "an Editor" : "a Viewer") + " on " + s(e) + "." + ((t ?? a)?.seen ? r === "editor" && U(u)[o]?.permission === "read" ? " Their read-only Pana share limits them to Viewer." : "" : " Share Pana Leads in Pana so they can open it."));
			} catch (e) {
				if (l !== n().route) return;
				let t = Zs(e, "Couldn't confirm the change. Check access and try again.");
				P(c && t === "Enter an email like name@example.com." ? f : p, t, !0);
			} finally {
				n().busy = "", P(_, void 0), await H(), l === n().route && (U(p) ? Q("access-result") : c ? Q("access-email") : a?.isConnected ? a.focus() : Q("access-result"));
			}
		}
	}
	async function x(e, t) {
		if (U(h)) return;
		let r = n().route, i = t.email;
		if (await n().confirm("Remove " + i + " from " + s(e) + "?", v + " Their Find people and Work email runs that need this table also stop. Their Pana share and any full access stay in place.", "Remove access") && !(r !== n().route || U(h))) {
			P(_, {
				table: e.id,
				email: i
			}, !0), n().busy = "remove-access", P(f, P(p, P(m, ""), !0), !0);
			try {
				if (!await y(e, i, r)) return;
				let { stopped: t } = await n().api.accessRemoved({
					table_id: e.id,
					email: i
				});
				if (r !== n().route) return;
				P(m, "Removed " + i + " from " + s(e) + ". " + Qs(t, "run") + " stopped."), await n().refresh();
			} catch (t) {
				if (r !== n().route || (await n().refresh(), r !== n().route)) return;
				!n().problem && !g(e, i) ? P(m, i + " no longer has a table role on " + s(e) + ". The stopped run count is unavailable.") : P(p, Zs(t, "Couldn't confirm removal. Check access and try again."), !0);
			} finally {
				n().busy = "", P(_, void 0), await H(), r === n().route && Q("access-result");
			}
		}
	}
	var S = yc(), C = I(S), w = R(F(C), 2), T = (e) => {
		var t = tc(), r = F(t);
		{
			let e = M(() => !!n().busy), t = M(() => U(l) ? "" : "Choose an available table.");
			$(r, {
				id: "access-table",
				label: "Table",
				get options() {
					return U(c);
				},
				get disabled() {
					return U(e);
				},
				get error() {
					return U(t);
				},
				get value() {
					return U(i).table;
				},
				set value(e) {
					U(i).table = e;
				}
			});
		}
		var o = R(r, 2), s = F(o);
		{
			let e = M(() => !!n().busy);
			$(s, {
				id: "access-email",
				label: "Teammate email",
				kind: "email",
				placeholder: "name@example.com",
				get disabled() {
					return U(e);
				},
				get error() {
					return U(f);
				},
				onchange: () => P(f, ""),
				get value() {
					return U(i).email;
				},
				set value(e) {
					U(i).email = e;
				}
			});
		}
		var u = R(s, 2);
		{
			let e = M(() => [...a]), t = M(() => !!n().busy);
			$(u, {
				id: "access-role",
				label: "Role",
				get options() {
					return U(e);
				},
				get disabled() {
					return U(t);
				},
				get value() {
					return U(i).role;
				},
				set value(e) {
					U(i).role = e;
				}
			});
		}
		A(o);
		var d = R(o, 4), p = F(d), m = L(p, !0);
		A(d), A(t), z(() => {
			p.disabled = U(h) || !U(l), X(p, "aria-busy", n().busy === "grant"), q(m, n().busy === "grant" ? "Saving…" : "Give access");
		}), $i("submit", t, (e) => {
			e.preventDefault(), U(l) && b(U(l), U(i).email, U(i).role === "editor" ? "editor" : "viewer");
		}), K(e, t);
	}, E = (e) => {
		var t = nc(), r = L(R(F(t), 2));
		A(t), W("click", r, () => n().open({ screen: "new" })), K(e, t);
	};
	J(w, (e) => {
		U(r).tables.length ? e(T) : e(E, -1);
	}), A(C);
	var D = R(C, 2), ee = F(D);
	Y(ee, 20, () => ["tables", "visits"], (e) => e, (e, t) => {
		var n = rc(), r = L(n, !0);
		z(() => {
			X(n, "aria-checked", U(d) === t), X(n, "tabindex", U(d) === t ? 0 : -1), X(n, "data-value", t), q(r, t === "tables" ? "Tables" : "Last visits");
		}), K(e, n);
	}), A(ee), Wa(ee, (e, t) => Uo?.(e, t), () => ["PanaSegmented"]);
	var te = R(ee, 2), ne = (e) => {
		var t = ic(), n = L(t, !0);
		z(() => {
			X(t, "role", U(p) ? "alert" : "status"), q(n, U(p) || U(m));
		}), K(e, t);
	};
	J(te, (e) => {
		(U(p) || U(m)) && e(ne);
	});
	var re = R(te, 2), ie = (e) => {
		var t = hc(), i = I(t), o = (e) => {
			var t = ac(), n = F(t), i = L(R(F(n), 2));
			A(n), A(t), z((e) => q(i, `Use the form above to add a Viewer or Editor. Ask Pana “Who can see ${e ?? ""}?”`), [() => s(U(r).tables[0])]), K(e, t);
		}, c = M(() => U(r).tables.length && !U(r).tables.some((e) => e.people.length));
		J(i, (e) => {
			U(c) && e(o);
		}), Y(R(i, 2), 17, () => U(r).tables, (e) => e.id, (e, t) => {
			var r = mc(), i = F(r), o = L(i, !0), c = R(i, 2), l = L(c), d = R(c, 2), f = (e) => {
				var r = fc();
				Y(r, 21, () => U(t).people, (e) => e.email, (e, r) => {
					let i = M(() => U(u)[U(r).email]), o = M(() => U(_)?.table === U(t).id && U(_)?.email === U(r).email);
					var c = dc(), l = F(c), d = F(l), f = L(d, !0), p = R(d, 2), m = (e) => {
						K(e, oc());
					}, g = (e) => {
						var t = cc(), n = I(t), r = R(F(n)), a = L(r, !0);
						A(n);
						var o = R(n, 2), s = (e) => {
							K(e, sc());
						};
						J(o, (e) => {
							U(i).permission === "read" && e(s);
						}), z((e) => {
							X(r, "datetime", U(i).last_seen), q(a, e);
						}, [() => fs(U(i).last_seen)]), K(e, t);
					};
					J(p, (e) => {
						U(r).seen ? U(i) && e(g, 1) : e(m);
					}), A(l);
					var v = R(l, 2), y = F(v), S = (e) => {
						K(e, lc());
					};
					J(y, (e) => {
						U(o) && n().busy === "change" && e(S);
					});
					var C = R(y, 2);
					Y(C, 21, () => a, (e) => e.value, (e, t) => {
						var n = uc(), r = L(n, !0), i = {};
						z(() => {
							q(r, U(t).label), i !== (i = U(t).value) && (n.value = (n.__value = i) ?? "");
						}), K(e, n);
					}), A(C);
					var w;
					$a(C);
					var T = R(C, 2), E = L(T, !0);
					A(v), A(c), z((e, t) => {
						q(f, U(r).email), X(C, "aria-busy", U(o) && n().busy === "change"), X(C, "aria-label", `Role for ${U(r).email ?? ""} on ${e ?? ""}`), C.disabled = U(h), w !== (w = U(r).role) && (C.value = (C.__value = w) ?? "", Qa(C, w)), T.disabled = U(h), X(T, "aria-label", `Remove ${U(r).email ?? ""} from ${t ?? ""}`), X(T, "aria-busy", U(o) && n().busy === "remove-access"), q(E, U(o) && n().busy === "remove-access" ? "Removing…" : "Remove");
					}, [() => s(U(t)), () => s(U(t))]), W("change", C, (e) => {
						let n = e.currentTarget.value;
						e.currentTarget.value = U(r).role, n !== U(r).role && b(U(t), U(r).email, n === "editor" ? "editor" : "viewer", e.currentTarget);
					}), W("click", T, () => x(U(t), U(r))), K(e, c);
				}), A(r), z((e) => X(r, "aria-label", `Access to ${e ?? ""}`), [() => s(U(t))]), K(e, r);
			}, p = (e) => {
				K(e, pc());
			};
			J(d, (e) => {
				U(t).people.length ? e(f) : e(p, -1);
			}), A(r), z((e) => {
				X(r, "aria-labelledby", `sharing-${U(t).id ?? ""}`), X(i, "id", `sharing-${U(t).id ?? ""}`), q(o, e), q(l, `Created by ${(U(t).created_by === "owner" ? "the owner" : U(t).created_by) ?? ""}`);
			}, [() => s(U(t))]), K(e, r);
		}), K(e, t);
	}, ae = (e) => {
		var t = _c();
		Y(t, 21, () => U(r).teammates, (e) => e.email, (e, t) => {
			var n = gc(), r = F(n), i = F(r), a = L(i, !0), o = R(i, 2), s = L(o, !0);
			A(r);
			var c = R(r, 2), l = L(F(c), !0);
			A(c), A(n), z((e) => {
				q(a, U(t).email), X(o, "datetime", U(t).last_seen), q(s, e), q(l, U(t).permission === "read" ? "Read-only" : "Can write");
			}, [() => fs(U(t).last_seen)]), K(e, n);
		}), A(t), K(e, t);
	}, oe = (e) => {
		K(e, vc());
	};
	J(re, (e) => {
		U(d) === "tables" ? e(ie) : U(r).teammates.length ? e(ae, 1) : e(oe, -1);
	}), A(D), W("change", ee, (e) => {
		e instanceof CustomEvent && P(d, e.detail.value, !0);
	}), K(e, S), $e();
}
ea(["click", "change"]);
// com.juanelojga.leads/ui/src/lib/AddContacts.svelte
var xc = G("<p id=\"list-file-error\" role=\"alert\"> </p>"), Sc = G("<form class=\"stack setup\" novalidate=\"\"><!> <div class=\"pana-field\"><label class=\"pana-file-input\" data-pana-file-input=\"\"><span class=\"pana-file-input__text\">Choose a list file</span> <input class=\"pana-file-input__native\" type=\"file\" id=\"entries-file\" accept=\".txt,.csv,text/plain,text/csv\"/></label> <ul class=\"pana-file-input__files\"></ul> <!></div> <!> <div class=\"actions\"><button class=\"pana-button pana-button--secondary\" type=\"button\">Cancel</button> <button class=\"pana-button pana-button--primary\" type=\"submit\"> </button></div></form>");
function Cc(e, t) {
	j(t, !0);
	let n = Z(t, "store", 7), r = Z(t, "feedback", 15), i = M(() => n().contactDraft), a = M(() => U(i).file), o = M(() => [U(i).text, U(a).text].join("\n").split(/\r\n?|\n/).map((e) => e.trim()).filter(Boolean)), s = M(() => U(a).reading || !!n().busy), c = N(""), l = N("");
	function u(e) {
		U(a).files.length && window.PanaFileInput?.add(e, U(a).files);
		let t = async (t) => {
			let n = t.detail.files, r = n.length < U(a).files.length;
			P(c, P(l, ""), !0), await Ps(U(a), n), e.isConnected && (r || U(a).error) && Q("entries-file");
		};
		return e.addEventListener("pana-files", t), { destroy: () => e.removeEventListener("pana-files", t) };
	}
	async function d(e, t) {
		P(l, e, !0), P(c, t, !0), await H(), Q(e);
	}
	async function f(e = "", t = "") {
		n().contactDraft = {
			open: !1,
			text: e,
			reason: t,
			file: Ns().csv
		}, await H(), n().route.screen === "contacts" && Q("add-entries");
	}
	async function p(e) {
		if (e.preventDefault(), U(s) || n().decision) return;
		let t = n().route, u = U(a).files.length ? "entries-file" : "entries-text";
		if (U(a).error) return d("entries-file", U(a).error);
		if (!U(o).length) return d(u, "Add at least one email or domain.");
		if (U(o).length > 1e3) return d(u, "Add up to 1,000 entries at a time.");
		if (Array.from(U(i).reason.trim()).length > 200) return d("entries-reason", "Use 200 characters or fewer for the reason.");
		let p = {
			entries: JSON.stringify(U(o)),
			reason: U(i).reason
		};
		if (JSON.stringify(p.entries).replace(/[\u0080-\uffff]/g, "xxxxxx").length > 122880) return d(u, "These entries are too long for one import. Split the list and try again.");
		P(c, P(l, ""), !0);
		let m = U(o).length === 1 ? U(o)[0] : U(o).length.toLocaleString() + " entries";
		if (await n().confirm("Add " + m + " to Do not contact?", "Matching people in every table lose approval. These entries will be excluded from searches and exports.", "Add entries to list", !1) && !(t !== n().route || n().busy)) {
			n().busy = "add-entries";
			try {
				let e = await n().api.doNotContactAdded(p);
				r(e.added + " added · " + e.already_listed + " already listed · " + e.invalid.length + " invalid · " + e.unapproved + (n().owner ? " lost approval." : " lost approval in tables you can see.")), n().contactView.cursors = [], await f(e.invalid.join("\n"), e.invalid.length ? p.reason : ""), t === n().route && await n().refresh();
			} catch (e) {
				if (t !== n().route || (await n().refresh(), t !== n().route)) return;
				await d(u, Zs(e, "Couldn't confirm the changes. Check the list and try again."));
			} finally {
				n().busy = "", await H(), t === n().route && Q(U(c) ? u : "add-entries");
			}
		}
	}
	var m = Sc(), h = F(m);
	{
		let e = M(() => !!n().busy), t = M(() => U(l) === "entries-text" ? U(c) : "");
		$(h, {
			id: "entries-text",
			label: "Emails or domains",
			kind: "textarea",
			hint: "Type or paste one per line, or choose a UTF-8 file. Up to 1,000 entries in total.",
			get disabled() {
				return U(e);
			},
			get error() {
				return U(t);
			},
			get value() {
				return U(i).text;
			},
			set value(e) {
				U(i).text = e;
			}
		});
	}
	var g = R(h, 2), _ = F(g), v = R(F(_), 2);
	A(_), Wa(_, (e) => u?.(e));
	var y = R(_, 2), b = R(y, 2), x = (e) => {
		var t = xc(), n = L(t, !0);
		z(() => q(n, U(a).error || U(c))), K(e, t);
	};
	J(b, (e) => {
		(U(a).error || U(l) === "entries-file") && e(x);
	}), A(g);
	var S = R(g, 2);
	{
		let e = M(() => !!n().busy), t = M(() => U(l) === "entries-reason" ? U(c) : "");
		$(S, {
			id: "entries-reason",
			label: "Reason (optional)",
			hint: "Up to 200 characters. Applies to all new entries.",
			get disabled() {
				return U(e);
			},
			get error() {
				return U(t);
			},
			get value() {
				return U(i).reason;
			},
			set value(e) {
				U(i).reason = e;
			}
		});
	}
	var C = R(S, 2), w = F(C), T = R(w, 2), E = L(T, !0);
	A(C), A(m), z(() => {
		_.inert = !!n().busy, v.disabled = U(s), X(v, "aria-invalid", !!U(a).error || U(l) === "entries-file" && !!U(c)), X(v, "aria-describedby", U(a).error || U(l) === "entries-file" ? "list-file-error" : void 0), y.inert = !!n().busy, w.disabled = !!n().busy, T.disabled = U(s), X(T, "aria-busy", U(s)), q(E, U(a).reading ? "Reading…" : n().busy === "add-entries" ? "Adding…" : "Add to list");
	}), $i("submit", m, p), W("click", w, () => f()), K(e, m), $e();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/Contacts.svelte
var wc = G("<button type=\"button\" id=\"add-entries\" class=\"pana-button pana-button--primary\"> </button>"), Tc = G("<p role=\"status\"> </p>"), Ec = G("<button class=\"pana-button pana-button--secondary\" type=\"button\">Clear search</button>"), Dc = G("<p role=\"alert\"> </p>"), Oc = G("<div class=\"pana-skeleton\" aria-hidden=\"true\" style=\"--pana-skeleton-height: 48px\"></div>"), kc = G("<span class=\"pana-list__description\"> </span>"), Ac = G("<li class=\"pana-list__item\"><div class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <!> <span class=\"pana-list__description\"> <time class=\"svelte-ts0oc2\"> </time></span></div> <span class=\"pana-list__end\"><button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\"> </button></span></li>"), jc = G("<ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Do not contact entries\"></ul>"), Mc = G("<div class=\"pana-empty-state\" role=\"status\"><div class=\"pana-empty-state__text\"><h2 class=\"pana-empty-state__title\"> </h2> <p class=\"pana-empty-state__description\"> </p></div></div>"), Nc = G("<nav class=\"heading\" aria-label=\"Entry pages\"><button class=\"pana-button pana-button--secondary\" type=\"button\">Previous</button> <span class=\"secondary\"> </span> <button class=\"pana-button pana-button--secondary\" type=\"button\">Next</button></nav>"), Pc = G("<div class=\"stack\"><div class=\"search\"><!> <!></div> <!> <section class=\"stack\" id=\"entries\" aria-label=\"Entries\" tabindex=\"-1\"><!> <!></section></div>"), Fc = G("<p class=\"secondary\">You can add entries. Only the owner can view the full list or remove an entry.</p>"), Ic = G("<div class=\"stack\"><div class=\"heading\"><h1 id=\"screen-heading\" tabindex=\"-1\">Do not contact</h1> <!></div> <p class=\"secondary\">Every table skips these emails and domains in people searches, email checks and CSV exports. A\n    domain also covers its subdomains.</p></div> <!> <!> <!>", 1);
function Lc(e, t) {
	j(t, !0);
	let n = Z(t, "store", 7), r = M(() => n().contactPage), i = M(() => n().contactView), a = M(() => n().contactDraft), o = N("");
	async function s() {
		U(a).open = !0, P(c, P(o, ""), !0), await H(), Q("entries-text");
	}
	let c = N(""), l = (e) => e.kind === "hash" ? "Deleted person · entry " + e.id : e.value;
	async function u(e, t = 0) {
		n().changeContacts(e, [], t), t || (await H(), Q("contact-search"));
	}
	async function d(e) {
		if (n().busy || n().changing) return;
		let t = n().route, a = l(e), s = e.kind === "hash" ? "The deleted address could be added again. This does not restore deleted records." : (e.kind === "domain" ? "People at " + a + " and its subdomains" : a) + " can be researched and exported again unless another entry applies. Approvals stay cleared.";
		if (!await n().confirm("Remove " + a + " from Do not contact?", s, "Remove entry") || n().route !== t || n().busy) return;
		let u = U(r).items.indexOf(e), d = U(r).items[u + 1] ?? U(r).items[u - 1];
		n().busy = "remove-" + e.id, P(c, P(o, ""), !0);
		try {
			await n().api.doNotContactRemoved({ id: e.id }), P(o, "Entry removed. Previous approvals stay cleared."), !d && U(i).cursors.length && U(i).cursors.pop();
		} catch (e) {
			P(c, Zs(e, "Couldn't confirm removal. Check the list before trying again."), !0);
		} finally {
			if (n().route === t && await n().refresh(), n().busy = "", await H(), n().route === t) {
				let t = U(c) ? e.id : d?.id;
				Q(U(r).items.some((e) => e.id === t) ? "remove-" + t : "contact-search");
			}
		}
	}
	function f(e) {
		n().changeContacts(U(i).search, e), Q("entries");
	}
	var p = Ic(), m = I(p), h = F(m), g = R(F(h), 2), _ = (e) => {
		var t = wc(), r = L(t, !0);
		z(() => {
			t.disabled = !!n().busy, q(r, U(a).text ? "Correct invalid entries" : "Add entries");
		}), W("click", t, () => s()), K(e, t);
	};
	J(g, (e) => {
		U(a).open || e(_);
	}), A(h), Ce(2), A(m);
	var v = R(m, 2), y = (e) => {
		Cc(e, {
			get store() {
				return n();
			},
			get feedback() {
				return U(o);
			},
			set feedback(e) {
				P(o, e, !0);
			}
		});
	};
	J(v, (e) => {
		U(a).open && e(y);
	});
	var b = R(v, 2), x = (e) => {
		var t = Tc(), n = L(t, !0);
		z(() => q(n, U(o))), K(e, t);
	};
	J(b, (e) => {
		U(o) && e(x);
	});
	var S = R(b, 2), C = (e) => {
		var t = Pc(), a = F(t), o = F(a);
		$(o, {
			id: "contact-search",
			kind: "search",
			label: "Search entries",
			placeholder: "Email, domain or reason",
			get value() {
				return U(i).search;
			},
			onchange: (e) => u(e, 180)
		});
		var s = R(o, 2), p = (e) => {
			var t = Ec();
			W("click", t, () => u("")), K(e, t);
		};
		J(s, (e) => {
			U(i).search && e(p);
		}), A(a);
		var m = R(a, 2), h = (e) => {
			var t = Dc(), n = L(t, !0);
			z(() => q(n, U(c))), K(e, t);
		};
		J(m, (e) => {
			U(c) && e(h);
		});
		var g = R(m, 2), _ = F(g), v = (e) => {
			var t = da(), r = I(t), i = (e) => {
				K(e, Oc());
			};
			J(r, (e) => {
				n().problem || e(i);
			}), K(e, t);
		}, y = (e) => {
			var t = jc();
			Y(t, 21, () => U(r).items, (e) => e.id, (e, t) => {
				var r = Ac(), i = F(r), a = F(i), o = L(a, !0), s = R(a, 2), c = (e) => {
					var n = kc(), r = L(n, !0);
					z(() => q(r, U(t).reason)), K(e, n);
				};
				J(s, (e) => {
					U(t).reason && e(c);
				});
				var u = R(s, 2), f = F(u), p = R(f), m = L(p, !0);
				A(u), A(i);
				var h = R(i, 2), g = F(h), _ = L(g, !0);
				A(h), A(r), z((e, r, i) => {
					q(o, e), q(f, `${U(t).added_by ?? ""} · `), X(p, "datetime", U(t).added_at), q(m, r), X(g, "id", `remove-${U(t).id ?? ""}`), X(g, "aria-label", `Remove ${i ?? ""}`), g.disabled = !!n().busy, X(g, "aria-busy", n().busy === "remove-" + U(t).id), q(_, n().busy === "remove-" + U(t).id ? "Removing…" : "Remove");
				}, [
					() => l(U(t)),
					() => fs(U(t).added_at),
					() => l(U(t))
				]), W("click", g, () => d(U(t))), K(e, r);
			}), A(t), K(e, t);
		}, b = (e) => {
			var t = Mc(), n = F(t), r = F(n), a = L(r, !0), o = L(R(r, 2), !0);
			A(n), A(t), z(() => {
				q(a, U(i).search ? "No matching entries" : "No entries yet"), q(o, U(i).search ? "Try another search or clear your search." : "Ask Pana: ana@acme.example asked us to stop");
			}), K(e, t);
		};
		J(_, (e) => {
			n().changing ? e(v) : U(r).items.length ? e(y, 1) : e(b, -1);
		});
		var x = R(_, 2), S = (e) => {
			var t = Nc(), a = F(t), o = R(a, 2), s = L(o), c = R(o, 2);
			A(t), z(() => {
				a.disabled = !U(i).cursors.length || !!n().busy, q(s, `Page ${U(i).cursors.length + 1}`), c.disabled = !U(r).next || !!n().busy;
			}), W("click", a, () => f(U(i).cursors.slice(0, -1))), W("click", c, () => f([...U(i).cursors, U(r).next])), K(e, t);
		};
		J(x, (e) => {
			!n().changing && (U(r).next || U(i).cursors.length) && e(S);
		}), A(g), A(t), z(() => X(g, "aria-busy", n().changing)), K(e, t);
	}, w = (e) => {
		K(e, Fc());
	};
	J(S, (e) => {
		n().owner ? e(C) : e(w, -1);
	}), K(e, p), $e();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/lib/remove.ts
function Rc(e) {
	if (e.route.screen === "row" && e.row) {
		let { id: t, revision: n, cells: r } = e.row;
		return [{
			id: t,
			revision: n,
			cells: Object.fromEntries(r.map((e) => [e.column_id, e]))
		}];
	}
	return e.view.selected;
}
function zc(e, t) {
	let n = e.columns.find((e) => e.builtin === "name"), r = e.columns.find((e) => e.builtin === "domain"), i = t.slice(0, 3).map((e) => {
		let t = hs(e, n), i = r && e.cells[r.id]?.value;
		return "“" + t + "”" + (i && i !== t ? " (" + i + ")" : "");
	});
	return t.length > i.length && i.push(t.length - i.length + " more"), new Intl.ListFormat("en").format(i);
}
function Bc(e) {
	return JSON.stringify(e.map(({ id: e, revision: t }) => ({
		id: e,
		revision: t
	})));
}
async function Vc(e) {
	let t = e.route, n = e.table, r = Rc(e);
	if (e.busy || !r.length) return "";
	let i = Bc(r), a = "Remove " + Qs(r.length), o = r.filter(({ id: t, cells: n }) => {
		let r = e.drafts.edits[t];
		return r && r.value !== (n[r.column]?.value ?? "");
	}).length;
	if (!await e.confirm(a + "?", "This removes " + zc(e, r) + " from “" + n.name + "”, including all saved values and any pending research." + (n.kind === "people" ? " Decisions here are removed. Copies in other tables stay and the people can be imported again." : "") + (n.people_table_id ? " Linked people are kept with the company name." : "") + (o ? " You will also lose " + Qs(o, "unsaved edit") + "." : ""), a) || e.route !== t || e.busy) return "";
	e.busy = "remove";
	try {
		if (await e.refresh(), e.route !== t) return "";
		if (e.problem) return "Could not check the rows. Refresh before removing them.";
		if (e.changing || e.table?.name !== n.name || Bc(Rc(e)) !== i) return "The selection changed. Review the rows and try again.";
		await e.api.rowsRemoved({
			table_id: n.id,
			row_ids: i
		});
		for (let { id: t } of r) delete e.drafts.edits[t];
		if (e.view.selected = e.view.selected.filter((e) => !r.some((t) => t.id === e.id)), e.route === t && t.screen === "row") {
			let r = {
				screen: "table",
				table: n.id
			};
			t.deep ? e.open(r, !0) : e.back(r);
		} else await e.refresh(), e.route === t && Q();
		return "";
	} catch (t) {
		return await e.refresh(), Zs(t, "Couldn't confirm removal. Check the rows before trying again.");
	} finally {
		e.busy = "", await H(), e.route === t && document.activeElement === document.body && Q("remove-rows");
	}
}
async function Hc(e, t, n) {
	if (e.busy || e.decision) return "";
	let r = e.route, i = t.has_address, a = t.deletion;
	if (!a) return "Refresh to check which rows will be deleted.";
	let o = t.company?.name;
	if (!await e.confirm("Delete " + n + (o ? " at " + o : "") + "?", "This removes the person from every table, including copies with the same email. " + (e.table?.role === "editor" ? "Counts cover only tables you can see. " : "") + Qs(a.rows) + " will be deleted. " + (a.shared_rows ? "Shared addresses will be cleared from " + Qs(a.shared_rows, "other row") + ". " : "") + (a.blocked_rows ? "Of those, " + Qs(a.blocked_rows) + " will lose any approval and be excluded from research and both exports. " : "") + (a.pending ? "This stops " + Qs(a.pending, "pending task") + (a.company_lookups ? ", including Find people for the affected companies and other roles" : "") + ". Calls already sent may still be charged. " : "") + (i ? "Known addresses will be blocked from reimport." : "No email is known. A later import could add this person again.") + (e.drafts.edits[t.id] ? " Your unsaved edit will be lost." : "") + " This cannot be undone.", "Delete from every table") || e.busy || e.route !== r) return "";
	e.busy = "delete-person";
	try {
		let n = await e.api.getRow({ id: t.id });
		if (e.route !== r) return "";
		if (n.row.deletion?.revision !== a.revision) return await e.refresh(), "This person changed. Review the row and try again.";
		let i = await e.api.personDeleted({
			row_id: t.id,
			revision: a.revision
		});
		if (delete e.drafts.edits[t.id], e.view.selected = [], e.route === r) {
			let n = {
				screen: "table",
				table: t.table_id
			};
			e.nextNotice = "Deleted " + Qs(i.removed) + (e.table?.role === "editor" ? " in tables you can see. " : ". ") + (i.blocked ? "Known addresses are blocked from reimport." : "No email was known. A later import could add this person again."), r.deep ? e.open(n, !0) : e.back(n);
		} else await e.refresh();
		return "";
	} catch (t) {
		return await e.refresh(), Zs(t, "Couldn't confirm deletion. Check the row before trying again.");
	} finally {
		e.busy = "", await H(), e.route === r && document.activeElement === document.body && Q("delete-person");
	}
}
// com.juanelojga.leads/ui/src/lib/ApprovalBadge.svelte
var Uc = G("<span> </span>");
function Wc(e, t) {
	j(t, !0);
	var n = Uc();
	let r;
	var i = L(n, !0);
	z(() => {
		r = Ka(n, 1, "pana-badge", null, r, {
			"pana-badge--success": t.approval === "approved",
			"pana-badge--error": t.approval === "rejected"
		}), q(i, us[t.approval]);
	}), K(e, n), $e();
}
// com.juanelojga.leads/ui/src/lib/PersonReview.svelte
var Gc = G("<strong id=\"approval-reason\">Do not contact</strong>"), Kc = G("<span class=\"secondary\"> <time> </time></span>"), qc = G("<p role=\"status\">Pending again because the message changed. Review it before approving.</p>"), Jc = G("<p id=\"approval-reason\" class=\"secondary\"> </p>"), Yc = G("<button id=\"undo\" type=\"button\" class=\"pana-button pana-button--ghost\"> </button>"), Xc = G("<p role=\"alert\"> </p>"), Zc = G("<p role=\"status\"> </p>"), Qc = G("<li class=\"pana-list__item\"><div class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> <time> </time></span></div></li>"), $c = G("<details class=\"panel\"><summary class=\"pana-button pana-button--secondary pana-button--sm\"> </summary> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Decision history\"></ul></details>"), el = G("<p class=\"secondary\">No decisions yet.</p>"), tl = G("<section class=\"stack setup\"><div class=\"toolbar\"><!> <!> <!></div> <p> </p> <!> <!> <!> <div class=\"toolbar\"><button id=\"approve\" type=\"button\" class=\"pana-button pana-button--primary\"> </button> <button id=\"reject\" type=\"button\" class=\"pana-button pana-button--secondary\"> </button> <!></div> <!> <!> <!></section>");
function nl(e, t) {
	j(t, !0);
	let n = Z(t, "store", 7), r = M(() => t.row.cells.find((e) => e.type === "work_email")), i = M(() => t.row.cells.find((e) => e.type === "message_draft")), a = {
		approved: "Approved",
		rejected: "Rejected",
		undone: "Decision undone",
		reset_by_edit: "Returned to Pending after the work email changed",
		reset_by_do_not_contact: "Approval removed by Do not contact"
	}, o = N(""), s = N(""), c = N(void 0), l = M(() => t.row.blocked ? "This person is on Do not contact." : U(i) && n().hasUnsavedEdit(t.row.id, U(i).column_id, U(i).value) ? "Save or cancel the message edit before approving." : cs(U(i)) ? "Wait for the message or stop the run before approving." : U(r) && n().hasUnsavedEdit(t.row.id, U(r).column_id, U(r).value) ? "Save or cancel the email edit before approving." : !U(r)?.value || !U(r).email_status ? "Find a work email first." : "");
	async function u(e) {
		if (n().viewer || n().busy || n().decision) return;
		let i = t.row, a = n().route;
		P(s, P(o, ""), !0);
		let u = U(r)?.email_status, d = u === "risky" || u === "probable";
		if (e === "approve") {
			if (U(l) || t.row.approval === "approved") return;
			if (d) {
				let e = u === "risky" ? "The check was unclear or the server accepts any address." : "Nobody has checked this address.";
				if (!await n().confirm("Approve " + t.name + " with a " + ps[u] + " email?", U(r)?.value + " · " + e + " The message may bounce.", "Approve anyway", !1) || a !== n().route || n().busy) return;
			}
		}
		n().busy = e;
		try {
			let { row: r } = await n().api.getRow({ id: i.id });
			if (a !== n().route) return;
			if (r.revision !== i.revision) P(o, "This person changed. Review the row and try again.");
			else {
				let r = {
					row_id: i.id,
					revision: i.revision
				};
				e === "approve" ? (await n().api.personApproved({
					...r,
					accept_risk: d
				}), P(c, "approved"), P(s, "Approved " + t.name + ".")) : e === "reject" ? (await n().api.personRejected(r), P(c, "rejected"), P(s, "Rejected " + t.name + ".")) : (await n().api.decisionUndone(r), P(c, "pending"), P(s, t.name + " is Pending again."));
			}
		} catch (e) {
			P(o, Zs(e, "Couldn't save the decision. Check the row and try again."), !0);
		} finally {
			n().route === a && await n().refresh(), n().busy = "", await H(), n().route === a && document.activeElement === document.body && Q(t.row.approval === "pending" ? "reject" : "undo");
		}
	}
	var d = tl(), f = F(d), p = F(f), m = (e) => {
		Wc(e, { get approval() {
			return t.row.approval;
		} });
	};
	J(p, (e) => {
		t.row.approval && e(m);
	});
	var h = R(p, 2), g = (e) => {
		K(e, Gc());
	};
	J(h, (e) => {
		t.row.blocked && e(g);
	});
	var _ = R(h, 2), v = (e) => {
		var n = Kc(), r = F(n), i = R(r), a = L(i, !0);
		A(n), z((e) => {
			q(r, `${t.row.decided_by ?? ""} · `), X(i, "datetime", t.row.decided_at), q(a, e);
		}, [() => fs(t.row.decided_at)]), K(e, n);
	};
	J(_, (e) => {
		t.row.decided_by && t.row.decided_at && e(v);
	}), A(f);
	var y = R(f, 2), b = L(y), x = R(y, 2);
	Ua(x, () => t.children);
	var S = R(x, 2), C = (e) => {
		K(e, qc());
	};
	J(S, (e) => {
		t.row.approval === "pending" && t.row.decisions?.[0]?.changed === "message" && e(C);
	});
	var w = R(S, 2), T = (e) => {
		var t = Jc(), n = L(t, !0);
		z(() => q(n, U(l))), K(e, t);
	};
	J(w, (e) => {
		!n().viewer && U(l) && !t.row.blocked && e(T);
	});
	var E = R(w, 2), D = F(E), ee = L(D, !0), te = R(D, 2), ne = L(te, !0), re = R(te, 2), ie = (e) => {
		var t = Yc(), r = L(t, !0);
		z(() => {
			t.disabled = n().viewer || !!n().busy, X(t, "aria-busy", n().busy === "undo"), q(r, n().busy === "undo" ? "Undoing…" : "Undo");
		}), W("click", t, () => u("undo")), K(e, t);
	};
	J(re, (e) => {
		t.row.approval !== "pending" && e(ie);
	}), A(E);
	var ae = R(E, 2), oe = (e) => {
		var t = Xc(), n = L(t, !0);
		z(() => q(n, U(o))), K(e, t);
	};
	J(ae, (e) => {
		U(o) && e(oe);
	});
	var se = R(ae, 2), ce = (e) => {
		var t = Zc(), n = L(t, !0);
		z(() => q(n, U(s))), K(e, t);
	};
	J(se, (e) => {
		U(s) && U(c) === t.row.approval && e(ce);
	});
	var le = R(se, 2), ue = (e) => {
		var n = $c(), r = F(n), i = L(r), o = R(r, 2);
		Y(o, 21, () => t.row.decisions, ka, (e, t) => {
			var n = Qc(), r = F(n), i = F(r), o = L(i, !0), s = R(i, 2), c = F(s), l = R(c), u = L(l, !0);
			A(s), A(r), A(n), z((e) => {
				q(o, U(t).changed === "message" ? "Returned to Pending after the message changed" : a[U(t).action]), q(c, `${U(t).by ?? ""} · `), X(l, "datetime", U(t).at), q(u, e);
			}, [() => fs(U(t).at)]), K(e, n);
		}), A(o), A(n), z(() => q(i, `Decision history (${t.row.decisions.length ?? ""})`)), K(e, n);
	}, de = (e) => {
		K(e, el());
	};
	J(le, (e) => {
		t.row.decisions?.length ? e(ue) : e(de, -1);
	}), A(d), z(() => {
		X(d, "aria-label", `Review ${t.name ?? ""}`), q(b, `${(t.row.company?.name || "No company") ?? ""} · ${(U(r)?.value || "No work email") ?? ""}${U(r)?.email_status ? " · " + ps[U(r).email_status] : ""}`), D.disabled = n().viewer || !!n().busy || !!U(l) || t.row.approval === "approved", X(D, "aria-describedby", !n().viewer && U(l) ? "approval-reason" : void 0), X(D, "aria-busy", n().busy === "approve"), q(ee, n().busy === "approve" ? "Approving…" : "Approve"), te.disabled = n().viewer || !!n().busy || t.row.approval === "rejected", X(te, "aria-busy", n().busy === "reject"), q(ne, n().busy === "reject" ? "Rejecting…" : "Reject");
	}), W("click", D, () => u("approve")), W("click", te, () => u("reject")), K(e, d), $e();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/lib/EmailBadge.svelte
var rl = G("<span> </span>");
function il(e, t) {
	j(t, !0);
	let n = M(() => t.cell?.email_status), r = M(() => t.cell?.state ?? "empty"), i = M(() => U(n) ? ps[U(n)] : U(r) === "empty" ? ps.never : $s[U(r)]);
	var a = rl();
	let o;
	var s = L(a, !0);
	z(() => {
		X(a, "id", t.id), o = Ka(a, 1, "pana-badge", null, o, {
			"pana-badge--success": U(n) === "verified",
			"pana-badge--warning": U(n) === "risky",
			"pana-badge--info": U(n) === "probable",
			"pana-badge--purple": U(r) === "checking",
			"pana-badge--error": U(r) === "failed"
		}), q(s, U(i));
	}), K(e, a), $e();
}
// com.juanelojga.leads/ui/src/lib/Evidence.svelte
var al = (e, t = d) => {
	var n = da(), r = I(n), i = (e) => {
		var n = ol(), r = L(n, !0);
		z(() => {
			X(n, "href", t()), q(r, t());
		}), K(e, n);
	}, a = M(() => Es(t())), o = (e) => {
		var n = ua();
		z(() => q(n, t())), K(e, n);
	};
	J(r, (e) => {
		U(a) ? e(i) : e(o, -1);
	}), K(e, n);
}, ol = G("<a class=\"pana-link pana-link--underline\" target=\"_blank\" rel=\"noopener noreferrer\"> </a>"), sl = G("<span class=\"pana-list__title evidence\"> </span>"), cl = G("<div class=\"toolbar\"><!> <!></div>"), ll = G("<span class=\"pana-list__title evidence\"><!></span>"), ul = G("<span class=\"pana-list__description\"> <!></span>"), dl = G("<span class=\"pana-list__description\"> </span> <!>", 1), fl = G("<span class=\"pana-list__description\"> </span>"), pl = G("<span class=\"pana-list__description\"><!><!></span>"), ml = G("<span class=\"pana-list__description\"> <time> </time></span>"), hl = G("<li class=\"pana-list__item\"><div class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"><time> </time> · <!></span></div></li>"), gl = G("<div class=\"alternatives svelte-1dq3r4s\"><span class=\"pana-list__description\">Facts used</span> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Facts used\"></ul></div>"), _l = G("<li class=\"pana-list__item\"><div class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> <!></span></div></li>"), vl = G("<div class=\"alternatives svelte-1dq3r4s\"><span class=\"pana-list__description\"> </span> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Other candidates\"></ul></div>"), yl = G("<!> <!> <!> <!> <!> <!> <!> <!>", 1);
function bl(e, t) {
	j(t, !0);
	let n = M(() => t.type === "work_email"), r = M(() => t.cell.candidates?.filter((e) => e.email !== t.cell.value) ?? []), i = M(() => t.cell.candidates?.find((e) => e.email === t.cell.value));
	var a = yl(), o = I(a), s = (e) => {
		var n = cl(), r = F(n), i = (e) => {
			var n = sl(), r = L(n, !0);
			z(() => q(r, t.cell.value)), K(e, n);
		};
		J(r, (e) => {
			t.cell.value && e(i);
		}), il(R(r, 2), { get cell() {
			return t.cell;
		} }), A(n), K(e, n);
	}, c = (e) => {
		var n = ll(), r = F(n), i = (e) => {
			al(e, () => t.cell.value);
		}, a = (e) => {
			var n = ua();
			z((e) => q(n, e), [() => t.cell.state === "done" ? ks(t.cell, t.type) : $s[t.cell.state]]), K(e, n);
		};
		J(r, (e) => {
			t.type === "link" && t.cell.state === "done" ? e(i) : e(a, -1);
		}), A(n), K(e, n);
	};
	J(o, (e) => {
		U(n) ? e(s) : e(c, -1);
	});
	var l = R(o, 2), u = (e) => {
		var n = dl(), r = I(n), i = L(r, !0);
		Y(R(r, 2), 17, () => t.cell.checks ?? [], ka, (e, t) => {
			var n = ul(), r = F(n);
			al(R(r), () => U(t).source), A(n), z(() => q(r, `${U(t).criterion ?? ""} · ${U(t).met ? "Supported" : "Unconfirmed"} · ${U(t).evidence ?? ""} `)), K(e, n);
		}), z(() => q(i, t.cell.company_match === "candidate" ? "Candidate · Check every requirement against the search brief." : "Confirmed match")), K(e, n);
	};
	J(l, (e) => {
		t.cell.company_match && e(u);
	});
	var d = R(l, 2), f = (e) => {
		var n = fl(), r = L(n, !0);
		z(() => q(r, t.cell.note)), K(e, n);
	};
	J(d, (e) => {
		t.cell.note && e(f);
	});
	var p = R(d, 2), m = (e) => {
		var n = pl(), r = F(n), a = (e) => {
			var t = ua();
			z(() => q(t, `${U(i).published ? "Published" : "Inferred"} ·`)), K(e, t);
		};
		J(r, (e) => {
			U(i) && e(a);
		}), al(R(r), () => t.cell.source), A(n), K(e, n);
	};
	J(p, (e) => {
		t.cell.source && e(m);
	});
	var h = R(p, 2), g = (e) => {
		var r = fl(), i = L(r, !0);
		z((e) => q(i, e), [() => (t.cell.provider || (t.cell.by_hand ? "Entered by hand" : "Pana")) + (U(n) || t.cell.cost ? " · " + js(t.cell.cost ?? 0) + (t.cell.cost ? " total" : "") : "")]), K(e, r);
	};
	J(h, (e) => {
		(t.cell.provider || U(n) && t.cell.email_status) && e(g);
	});
	var _ = R(h, 2), v = (e) => {
		var n = ml(), r = F(n, !0), i = R(r), a = L(i, !0);
		A(n), z((e) => {
			q(r, t.cell.by_hand ? "Changed by hand · " : ""), X(i, "datetime", t.cell.date), q(a, e);
		}, [() => Os(t.cell.date)]), K(e, n);
	};
	J(_, (e) => {
		(t.cell.date || t.cell.by_hand) && e(v);
	});
	var y = R(_, 2), b = (e) => {
		var n = gl(), r = R(F(n), 2);
		Y(r, 21, () => t.cell.facts_used, (e) => e.id, (e, t) => {
			var n = hl(), r = F(n), i = F(r), a = L(i), o = R(i, 2), s = F(o), c = L(s, !0);
			al(R(s, 2), () => U(t).source), A(o), A(r), A(n), z((e) => {
				q(a, `${U(t).column ?? ""} · ${U(t).value ?? ""}`), X(s, "datetime", U(t).date), q(c, e);
			}, [() => Os(U(t).date)]), K(e, n);
		}), A(r), A(n), K(e, n);
	};
	J(y, (e) => {
		t.cell.facts_used?.length && e(b);
	});
	var x = R(y, 2), S = (e) => {
		var n = vl(), i = F(n), a = L(i, !0), o = R(i, 2);
		Y(o, 21, () => U(r), ka, (e, t) => {
			var n = _l(), r = F(n), i = F(r), a = L(i, !0), o = R(i, 2), s = F(o);
			al(R(s), () => U(t).source), A(o), A(r), A(n), z(() => {
				q(a, U(t).email), q(s, `${U(t).published ? "Published" : "Inferred"} · `);
			}), K(e, n);
		}), A(o), A(n), z(() => q(a, t.cell.value ? "Other candidates" : "Candidates tried")), K(e, n);
	};
	J(x, (e) => {
		U(r).length && e(S);
	}), K(e, a), $e();
}
// com.juanelojga.leads/ui/src/lib/Icon.svelte
function xl(e, t) {
	j(t, !0);
	let n = Z(t, "class", 3, "pana-icon pana-icon--sm");
	var r = da();
	Ha(I(r), () => Vo(t.name, n())), K(e, r), $e();
}
// com.juanelojga.leads/ui/src/screens/Row.svelte
var Sl = G("<span class=\"pana-list__end\"><button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\">Edit</button></span>"), Cl = G("<form class=\"stack grow\" novalidate=\"\"><!> <div class=\"actions\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Cancel</button> <button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form>"), wl = G("<div class=\"heading\"><span class=\"pana-list__description\"> </span> <!></div>"), Tl = G("<span class=\"pana-list__description\"> </span>"), El = G("<button class=\"cell-link\" type=\"button\" id=\"linked-company\"> </button>"), Dl = G("<!> <!>", 1), Ol = G("<div class=\"pana-list__content\"><!> <!></div> <!>", 1), kl = G("<li class=\"pana-list__item\"><!></li>"), Al = G("<p class=\"secondary\">You can view this table</p>"), jl = G("<nav class=\"heading\" aria-label=\"Rows in the current view\"><button type=\"button\" class=\"pana-button pana-button--secondary pana-icon-button\" aria-label=\"Previous row\"><!></button> <span class=\"secondary\"><!></span> <button type=\"button\" class=\"pana-button pana-button--secondary pana-icon-button\" aria-label=\"Next row\"><!></button></nav>"), Ml = G("<ul class=\"pana-list pana-list--wrap\" role=\"list\" aria-label=\"Message draft\"><!></ul>"), Nl = G("<div><h2>Remove or delete</h2> <p class=\"secondary\">Remove row affects this table only. Delete person applies across all tables.</p></div>"), Pl = G("<button type=\"button\" id=\"delete-person\" class=\"pana-button pana-button--destructive\"> </button>"), Fl = G("<p role=\"alert\"> </p>"), Il = G("<div><p class=\"secondary\"> </p> <h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <!></div> <!>  <!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Values\"></ul> <div class=\"danger\"><!> <div class=\"toolbar\"><button id=\"remove-rows\" type=\"button\">Remove row</button> <!></div> <!></div>", 1);
function Ll(e, t) {
	j(t, !0);
	let n = (e, t = d) => {
		var n = Sl(), r = L(n);
		z((e) => {
			X(r, "id", `edit-${t().column_id ?? ""}`), X(r, "aria-label", `Edit ${t().name ?? ""}`), r.disabled = e;
		}, [() => i().viewer || !!(U(s) && U(a).cells.some((e) => e.column_id === U(s).column)) || !!i().busy]), W("click", r, () => p(t())), K(e, n);
	}, r = (e, t = d) => {
		let r = M(() => i().columns.find((e) => e.id === t().column_id));
		var o = kl(), c = F(o), l = (e) => {
			var n = Cl(), a = F(n);
			{
				let e = M(() => xs(U(r))), n = M(() => ws(U(r))), o = M(() => Ts(U(r))), c = M(() => !!i().busy);
				$(a, {
					id: "value",
					get label() {
						return t().name;
					},
					get kind() {
						return U(e);
					},
					get options() {
						return U(n);
					},
					get hint() {
						return U(o);
					},
					get error() {
						return U(u);
					},
					get disabled() {
						return U(c);
					},
					get value() {
						return U(s).value;
					},
					set value(e) {
						U(s).value = e;
					}
				});
			}
			var o = R(a, 2), c = F(o), l = R(c, 2), d = L(l, !0);
			A(o), A(n), z(() => {
				c.disabled = !!i().busy, l.disabled = !!i().busy, X(l, "aria-busy", i().busy === "save"), q(d, i().busy === "save" ? "Saving…" : "Save value");
			}), $i("submit", n, h), W("click", c, m), K(e, n);
		}, f = (e) => {
			var o = Ol(), s = I(o), c = F(s), l = (e) => {
				var r = wl(), i = F(r), a = L(i, !0), o = R(i, 2);
				n(o, t), A(r), z(() => q(a, t().name)), K(e, r);
			}, u = (e) => {
				var n = Tl(), r = L(n, !0);
				z(() => q(r, t().name)), K(e, n);
			};
			J(c, (e) => {
				t().type === "message_draft" ? e(l) : e(u, -1);
			});
			var d = R(c, 2), f = (e) => {
				var t = El(), n = L(t, !0);
				z(() => q(n, U(a).company.name)), W("click", t, () => i().open({
					screen: "row",
					table: i().table?.company_table_id ?? void 0,
					row: U(a).company.row_id
				})), K(e, t);
			}, p = (e) => {
				var n = Dl(), r = I(n);
				bl(r, {
					get cell() {
						return t();
					},
					get type() {
						return t().type;
					}
				});
				var a = R(r, 2), o = (e) => {
					var t = Tl(), n = L(t);
					z(() => q(n, `Calculated from the row.${i().viewer ? "" : " Edit the formula in Columns."}`)), K(e, t);
				};
				J(a, (e) => {
					t().type === "formula" && e(o);
				}), K(e, n);
			};
			J(d, (e) => {
				U(r)?.builtin === "company" && U(a).company?.row_id ? e(f) : e(p, -1);
			}), A(s);
			var m = R(s, 2), h = (e) => {
				n(e, t);
			};
			J(m, (e) => {
				U(r)?.builtin !== "company" && t().type !== "find_people" && t().type !== "formula" && t().type !== "message_draft" && e(h);
			}), K(e, o);
		};
		J(c, (e) => {
			!i().viewer && U(r) && U(s)?.column === t().column_id ? e(l) : e(f, -1);
		}), A(o), K(e, o);
	}, i = Z(t, "store", 7), a = M(() => i().row), o = M(() => U(a).cells.find((e) => i().columns.find((t) => t.id === e.column_id)?.builtin === "name")?.value ?? "Row " + U(a).id), s = M(() => i().drafts.edits[U(a).id]), c = M(() => i().page.items.findIndex((e) => e.id === U(a).id)), l = M(() => i().route.rowOffset ?? i().view.offset), u = N(""), f = N("");
	async function p(e) {
		P(u, ""), i().drafts.edits[U(a).id] = {
			table: U(a).table_id,
			column: e.column_id,
			value: e.value
		}, await H(), Q("value");
	}
	async function m() {
		let e = U(s).column;
		delete i().drafts.edits[U(a).id], P(u, ""), await H(), Q("edit-" + e);
	}
	async function h(e) {
		if (e.preventDefault(), i().busy || i().viewer) return;
		let t = U(a).id, n = U(s).column;
		P(u, ""), i().busy = "save";
		try {
			await i().api.cellEdited({
				row_id: t,
				column_id: n,
				value: U(s).value
			}), delete i().drafts.edits[t], await i().refresh();
		} catch (e) {
			P(u, Zs(e, "Couldn't save your change. Check your connection and try again."), !0);
		} finally {
			i().busy = "", await H(), i().route.row === t && Q(U(u) ? "value" : "edit-" + n);
		}
	}
	async function g() {
		P(f, await Vc(i()), !0);
	}
	var _ = Il(), v = I(_), y = F(v), b = L(y, !0), x = R(y, 2), S = L(x, !0), C = R(x, 2), w = (e) => {
		K(e, Al());
	};
	J(C, (e) => {
		i().viewer && e(w);
	}), A(v);
	var T = R(v, 2), E = (e) => {
		var t = jl(), n = F(t);
		xl(F(n), { name: "arrow-left-01" }), A(n);
		var r = R(n, 2), a = F(r), o = (e) => {
			var t = ua();
			z((e, n) => q(t, `${e ?? ""} of ${n ?? ""}`), [() => (U(l) + U(c) + 1).toLocaleString(), () => i().page.matching.toLocaleString()]), K(e, t);
		}, s = (e) => {
			var t = ua();
			z((e) => q(t, `Outside current filters · ${e ?? ""} matching`), [() => i().page.matching.toLocaleString()]), K(e, t);
		};
		J(a, (e) => {
			U(c) >= 0 ? e(o) : e(s, -1);
		}), A(r);
		var u = R(r, 2);
		xl(F(u), { name: "arrow-right-01" }), A(u), A(t), z(() => {
			n.disabled = !!i().busy || (i().page.previous === void 0 ? U(c) + U(l) === 0 : !i().page.previous), u.disabled = !!i().busy || (i().page.following === void 0 ? U(c) + U(l) + 1 >= i().page.matching : !i().page.following);
		}), W("click", n, () => i().stepRow(-1)), W("click", u, () => i().stepRow(1)), K(e, t);
	};
	J(T, (e) => {
		(U(c) !== -1 || i().page.previous !== void 0) && e(E);
	});
	var D = R(T, 2), ee = (e) => {
		var t = da();
		ba(I(t), () => U(a).id, (e) => {
			nl(e, {
				get store() {
					return i();
				},
				get row() {
					return U(a);
				},
				get name() {
					return U(o);
				},
				children: (e, t) => {
					var n = da();
					Y(I(n), 17, () => U(a).cells.filter((e) => e.type === "message_draft"), (e) => e.column_id, (e, t) => {
						var n = Ml(), i = F(n);
						r(i, () => U(t)), A(n), K(e, n);
					}), K(e, n);
				},
				$$slots: { default: !0 }
			});
		}), K(e, t);
	};
	J(D, (e) => {
		U(a).approval && e(ee);
	});
	var te = R(D, 2);
	Y(te, 21, () => U(a).cells.filter((e) => e.type !== "message_draft"), (e) => e.column_id, (e, t) => {
		r(e, () => U(t));
	}), A(te);
	var ne = R(te, 2), re = F(ne), ie = (e) => {
		K(e, Nl());
	};
	J(re, (e) => {
		U(a).approval && e(ie);
	});
	var ae = R(re, 2), oe = F(ae);
	let se;
	var ce = R(oe, 2), le = (e) => {
		var t = Pl(), n = L(t, !0);
		z(() => {
			t.disabled = i().viewer || !!i().busy, X(t, "aria-busy", i().busy === "delete-person"), q(n, i().busy === "delete-person" ? "Deleting…" : "Delete person");
		}), W("click", t, async () => P(f, await Hc(i(), U(a), U(o)), !0)), K(e, t);
	};
	J(ce, (e) => {
		U(a).approval && e(le);
	}), A(ae);
	var ue = R(ae, 2), de = (e) => {
		var t = Fl(), n = L(t, !0);
		z(() => q(n, U(f))), K(e, t);
	};
	J(ue, (e) => {
		U(f) && e(de);
	}), A(ne), z(() => {
		q(b, i().table?.name), q(S, U(o)), se = Ka(oe, 1, "pana-button", null, se, {
			"pana-button--secondary": !!U(a).approval,
			"pana-button--destructive": !U(a).approval
		}), X(oe, "aria-busy", i().busy === "remove"), oe.disabled = i().viewer || !!i().busy;
	}), W("click", oe, g), K(e, _), $e();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/AddRow.svelte
var Rl = G("<p id=\"value-0\" tabindex=\"-1\" role=\"alert\"> </p>"), zl = G("<div><h1 id=\"screen-heading\" tabindex=\"-1\">Add row</h1> <p class=\"secondary\"> </p></div> <form class=\"stack\" novalidate=\"\"><!> <!> <div class=\"actions\"><button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form>", 1);
function Bl(e, t) {
	j(t, !0);
	let n = Z(t, "store", 7), r = n().route, i = n().route.table;
	n().drafts.rows[i] ??= {};
	let a = n().drafts.rows[i], o = M(() => n().columns.filter(bs)), s = N(""), c = N(0);
	async function l(e) {
		if (e.preventDefault(), !n().busy) {
			n().busy = "add", P(s, ""), P(c, 0);
			try {
				let e = U(o).map((e) => [e.id, a[e.id] ?? (e.type === "checkbox" ? "false" : "")]);
				await n().api.rowAdded({
					table_id: i,
					values: JSON.stringify(Object.fromEntries(e))
				}), delete n().drafts.rows[i], n().route === r ? n().back({
					screen: "table",
					table: i
				}) : n().refresh();
			} catch (e) {
				P(s, Zs(e, "Couldn't add the row. Check your connection and try again."), !0);
				let t = U(o).find((e) => U(s).startsWith(e.name + ": "));
				t && (P(c, t.id, !0), P(s, U(s).slice(t.name.length + 2), !0));
			} finally {
				n().busy = "", await H(), n().route === r && U(s) && Q("value-" + U(c));
			}
		}
	}
	var u = zl(), d = I(u), f = L(R(F(d), 2), !0);
	A(d);
	var p = R(d, 2), m = F(p);
	Y(m, 17, () => U(o), (e) => e.id, (e, t) => {
		{
			let r = M(() => xs(U(t))), i = M(() => ws(U(t))), o = M(() => Ts(U(t))), l = M(() => U(c) === U(t).id ? U(s) : ""), u = M(() => !!n().busy);
			$(e, {
				get id() {
					return `value-${U(t).id ?? ""}`;
				},
				get label() {
					return U(t).name;
				},
				get kind() {
					return U(r);
				},
				get options() {
					return U(i);
				},
				get hint() {
					return U(o);
				},
				get error() {
					return U(l);
				},
				get disabled() {
					return U(u);
				},
				get value() {
					return a[U(t).id];
				},
				set value(e) {
					a[U(t).id] = e;
				}
			});
		}
	});
	var h = R(m, 2), g = (e) => {
		var t = Rl(), n = L(t, !0);
		z(() => q(n, U(s))), K(e, t);
	};
	J(h, (e) => {
		U(s) && !U(c) && e(g);
	});
	var _ = R(h, 2), v = F(_), y = L(v, !0);
	A(_), A(p), z(() => {
		q(f, n().table?.name), v.disabled = !!n().busy, X(v, "aria-busy", !!n().busy), q(y, n().busy ? "Saving…" : "Save row");
	}), $i("submit", p, l), K(e, u), $e();
}
// com.juanelojga.leads/ui/src/lib/Formula.svelte
var Vl = G("<div class=\"pana-banner-frame\" role=\"alert\"><div class=\"pana-banner pana-banner--neutral\"><div class=\"pana-banner__content\"><div class=\"pana-banner__title\"> </div></div> <div class=\"pana-banner__end\"><button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Try again</button></div></div></div>"), Hl = G("<tr><td> </td><td class=\"evidence\"> </td></tr>"), Ul = G("<table class=\"pana-table pana-table--align-top\" aria-label=\"First five rows\"><thead><tr><th scope=\"col\">Name</th><th scope=\"col\">Result</th></tr></thead><tbody></tbody></table>"), Wl = G("<div class=\"pana-empty-state pana-empty-state--compact\" role=\"status\"><div class=\"pana-empty-state__text\"><h2 class=\"pana-empty-state__title\">The formula is valid</h2> <p class=\"pana-empty-state__description\"> </p></div></div>"), Gl = G("<div class=\"pana-skeleton\" aria-hidden=\"true\" style=\"--pana-skeleton-height: 32px\"></div>"), Kl = G("<section aria-label=\"Formula preview\" class=\"stack\"><!> <!></section>"), ql = G("<!> <!>", 1);
function Jl(e, t) {
	j(t, !0);
	let n = Z(t, "value", 15), r = N(void 0), i = N(""), a = N(!1), o = N(0), s = N(!1), c = Promise.resolve();
	cr(() => {
		let e = n(), l = String(t.store.route.table);
		if (t.store.columnRefresh, U(o), P(i, ""), P(a, !1), !e.trim()) {
			P(r, void 0), P(s, !1);
			return;
		}
		let u = !1;
		P(s, !0);
		let d = setTimeout(() => {
			c = c.then(async () => {
				if (!u) try {
					let n = await t.store.api.formulaPreview({
						table_id: l,
						formula: e
					});
					!u && JSON.stringify(n) !== JSON.stringify(U(r)) && P(r, n);
				} catch (e) {
					if (u) return;
					e instanceof Fo ? (P(i, e.message, !0), P(r, void 0)) : P(a, !0);
				} finally {
					u || P(s, !1);
				}
			});
		}, 180);
		return () => {
			clearTimeout(d), u = !0;
		};
	}), cr(() => {
		n(), Li(() => P(r, void 0));
	});
	var l = ql(), u = I(l);
	{
		let e = M(() => t.error || U(i));
		$(u, {
			id: "formula",
			label: "Formula",
			kind: "textarea",
			get disabled() {
				return t.disabled;
			},
			get onchange() {
				return t.onchange;
			},
			get error() {
				return U(e);
			},
			placeholder: "JOIN({Name}, \" · \", {Domain})",
			hint: "Use column names in braces, text in double quotes, numbers, JOIN, DOMAIN or IF. Up to 1,000 characters.",
			get value() {
				return n();
			},
			set value(e) {
				n(e);
			}
		});
	}
	var d = R(u, 2), f = (e) => {
		var n = Kl(), i = F(n), c = (e) => {
			var t = Vl(), n = F(t), i = F(n), a = L(F(i));
			A(i);
			var s = L(R(i, 2));
			A(n), A(t), z(() => q(a, `Couldn’t load the preview.${U(r) ? " Showing earlier results." : ""}`)), W("click", s, () => an(o)), K(e, t);
		};
		J(i, (e) => {
			U(a) && e(c);
		});
		var l = R(i, 2), u = (e) => {
			var t = Ul(), n = R(F(t));
			Y(n, 21, () => U(r).items, (e) => e.row_id, (e, t) => {
				var n = Hl(), r = F(n), i = L(r, !0), a = L(R(r), !0);
				A(n), z(() => {
					X(n, "data-key", U(t).row_id), q(i, U(t).name), q(a, U(t).error ? "Failed · " + U(t).error : U(t).result || "Empty");
				}), K(e, n);
			}), A(n), A(t), K(e, t);
		}, d = (e) => {
			var n = Wl(), r = F(n), i = L(R(F(r), 2));
			A(r), A(n), z(() => q(i, `Add a row to see a result. Ask Pana “Add ${t.store.table?.kind === "people" ? "Alex" : "Atlas at atlas.example"} to ${t.store.table?.name ?? ""}”.`)), K(e, n);
		}, f = (e) => {
			K(e, Gl());
		};
		J(l, (e) => {
			U(r)?.items.length ? e(u) : U(r) ? e(d, 1) : U(s) && e(f, 2);
		}), A(n), z(() => X(n, "aria-busy", U(s))), K(e, n);
	}, p = M(() => n().trim());
	J(d, (e) => {
		U(p) && e(f);
	}), K(e, l), $e();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/lib/TryTreg.svelte
var Yl = G("<label class=\"pana-switch-field\"><input type=\"checkbox\" role=\"switch\" class=\"pana-switch\" id=\"try-treg\" aria-labelledby=\"try-treg-label\" aria-describedby=\"try-treg-note\"/> <span class=\"pana-switch-field__labels\"><span class=\"pana-switch-field__label\" id=\"try-treg-label\">If Pana finds nothing, try treg<span aria-hidden=\"true\"> </span></span> <span class=\"pana-switch-field__description\" id=\"try-treg-note\"> </span></span></label>");
function Xl(e, t) {
	j(t, !0);
	let n = Z(t, "checked", 15), r = Z(t, "disabled", 3, !1), i = Z(t, "error", 3, ""), a = M(() => t.status?.connected && t.status.problem !== "token");
	var o = Yl(), s = F(o);
	fo(s);
	var c = R(s, 2), l = F(c), u = L(R(F(l)), !0);
	A(l);
	var d = R(l, 2), f = L(d, !0);
	A(c), A(o), z(() => {
		s.disabled = r() || !U(a) && !n(), q(u, n() ? " · On" : " · Off"), X(d, "role", i() ? "alert" : void 0), q(f, i() || (U(a) ? t.status?.mock ? "Offline preview. Lookup costs are simulated." : "Lookups can cost money, even without a match." : (t.owner ? "Connect treg to use this" : "Ask the owner to connect treg to use this") + (n() ? ". Turn this off to continue without treg." : "")));
	}), Co(s, n), K(e, o), $e();
}
// com.juanelojga.leads/ui/src/lib/NumberField.svelte
var Zl = G("<div class=\"pana-field__status pana-field__status--error\" role=\"alert\"> </div>"), Ql = G("<div><div class=\"pana-field__labels\"><label class=\"pana-field__label\"> </label></div> <div class=\"pana-field__control\"><div><input class=\"pana-text-input__input pana-number-input__input\" type=\"text\" role=\"spinbutton\"/></div> <!></div></div>");
function $l(e, t) {
	j(t, !0);
	let n = Z(t, "disabled", 3, !1), r = Z(t, "error", 3, ""), i = Z(t, "usd", 3, !1), a = Z(t, "min", 3, 1), o = Z(t, "max", 3, 10), s = M(() => t.value.trim() !== "" && Number.isFinite(Number(t.value)) ? Number(t.value) : void 0), c = (e) => t.onchange(e.currentTarget.value);
	function l(e) {
		(i() || U(s) === void 0 || !Number.isInteger(U(s)) || U(s) < a() || U(s) > o()) && e.stopPropagation();
	}
	var u = Ql();
	let d;
	var f = F(u), p = F(f), m = L(p, !0);
	A(f);
	var h = R(f, 2), g = F(h);
	let _;
	var v = F(g);
	fo(v), A(g), Wa(g, (e, t) => Uo?.(e, t), () => ["PanaTextInput"]);
	var y = R(g, 2), b = (e) => {
		var n = Zl(), i = L(n, !0);
		z(() => {
			X(n, "id", `${t.id ?? ""}-error`), q(i, r());
		}), K(e, n);
	};
	J(y, (e) => {
		r() && e(b);
	}), A(h), A(u), z(() => {
		d = Ka(u, 1, "pana-field", null, d, { "pana-field--disabled": n() }), X(p, "for", t.id), q(m, t.label), _ = Ka(g, 1, "pana-text-input pana-number-input", null, _, {
			"pana-text-input--error": !!r(),
			"pana-text-input--disabled": n()
		}), X(v, "id", t.id), X(v, "inputmode", i() ? "decimal" : "numeric"), X(v, "aria-valuemin", i() ? 1e-6 : a()), X(v, "aria-valuemax", i() ? void 0 : o()), X(v, "aria-valuenow", U(s)), X(v, "data-step", i() ? "0.000001" : "1"), X(v, "aria-invalid", r() ? !0 : void 0), X(v, "aria-describedby", r() ? t.id + "-error" : void 0), v.readOnly = n(), X(v, "aria-disabled", n() || void 0), po(v, t.value);
	}), W("input", v, c), W("change", v, c), W("focusout", v, l), K(e, u), $e();
}
ea([
	"input",
	"change",
	"focusout"
]);
// com.juanelojga.leads/ui/src/lib/Choices.svelte
var eu = G("<div class=\"pana-field\"><div class=\"pana-field__labels\"><label class=\"pana-field__label\"> </label></div> <div data-pana-tokenizer=\"\" role=\"group\"><input class=\"pana-tokenizer__input\"/></div> <div> </div></div>");
function tu(e, t) {
	j(t, !0);
	let n = Z(t, "titles", 3, !1), r = Z(t, "choices", 15), i = Z(t, "typed", 15), a = M(() => n() ? "titles" : "choices");
	function o(e, t) {
		let n = e.querySelector("input"), a = (e) => {
			r(e.detail.values.join("\n"));
		}, o = (t) => {
			let r = window.PanaTokenizer;
			if (!r || r.values(e).join("\n") === t) return;
			let i = document.activeElement, o = i && e.contains(i) && i !== n && i.getAttribute("aria-label");
			e.removeEventListener("pana-tokens", a);
			for (let t of e.querySelectorAll(".pana-token")) t.remove();
			for (let n of t.split("\n")) n && r.add(e, n);
			e.addEventListener("pana-tokens", a), o && (Array.from(e.querySelectorAll("button")).find((e) => e.getAttribute("aria-label") === o) ?? n).focus({ preventScroll: !0 });
		};
		o(t);
		let s = (e) => {
			e.target === n && i(n.value);
		};
		return e.addEventListener("pana-tokens", a), window.addEventListener("keydown", s), {
			update: o,
			destroy() {
				e.removeEventListener("pana-tokens", a), window.removeEventListener("keydown", s);
			}
		};
	}
	var s = eu(), c = F(s), l = F(c), u = L(l, !0);
	A(c);
	var d = R(c, 2);
	let f;
	var p = F(d);
	fo(p), A(d), Wa(d, (e, t) => o?.(e, t), r);
	var m = R(d, 2);
	let h;
	var g = L(m, !0);
	A(s), z(() => {
		X(l, "for", U(a)), q(u, n() ? "Job titles" : "Choices"), f = Ka(d, 1, "pana-tokenizer", null, f, { "pana-tokenizer--error": !!t.error }), X(d, "aria-label", n() ? "Requested roles" : "Answer options"), d.inert = t.disabled, X(p, "id", U(a)), X(p, "aria-invalid", t.error ? !0 : void 0), X(p, "aria-describedby", `${U(a) ?? ""}-status`), p.disabled = t.disabled, X(m, "id", `${U(a) ?? ""}-status`), h = Ka(m, 1, "pana-field__status", null, h, { "pana-field__status--error": !!t.error }), X(m, "role", t.error ? "alert" : void 0), q(g, t.error || (n() ? "Press Enter after each title. Add 1 to 10." : "Press Enter after each choice. Add at least two."));
	}), bo(p, i), K(e, s), $e();
}
// com.juanelojga.leads/ui/src/lib/RunCost.svelte
var nu = G("<p role=\"alert\"> </p>"), ru = G("<p> </p>"), iu = G("<!> <!> <p class=\"secondary\"> <time> </time></p> <p class=\"secondary\"> </p> <p class=\"secondary\"> </p>", 1);
function au(e, t) {
	j(t, !0);
	var n = iu(), r = I(n), i = (e) => {
		var n = nu(), r = L(n, !0);
		z(() => q(r, t.run.cost_warning)), K(e, n);
	};
	J(r, (e) => {
		t.run.cost_warning && e(i);
	});
	var a = R(r, 2), o = (e) => {
		var n = ru(), r = L(n);
		z(() => q(r, `${t.run.unsaved_note ?? ""} The lookup may still have cost money.`)), K(e, n);
	};
	J(a, (e) => {
		t.run.unsaved_note && e(o);
	});
	var s = R(a, 2), c = F(s), l = R(c), u = L(l, !0);
	A(s);
	var d = R(s, 2), f = L(d), p = L(R(d, 2));
	z((e, n, r, i, a) => {
		q(c, `Started by ${(t.run.started_by === "owner" ? "the owner" : t.run.started_by) ?? ""} · `), X(l, "datetime", t.run.created_at), q(u, e), q(f, `Worker · ${(t.run.worker && t.run.worker !== "owner" ? t.run.worker : "The owner") ?? ""}`), q(p, `${n ?? ""} · ${r ?? ""} · ${i ?? ""}${t.run.mock && t.run.max_cost ? " simulated" : ""}${a ?? ""}`);
	}, [
		() => Os(t.run.created_at),
		() => Qs(t.run.checks ?? 0, "check"),
		() => Qs(t.run.lookups ?? 0, "lookup"),
		() => js(t.run.real_cost),
		() => t.run.reserved ? " · " + js(t.run.reserved) + " reserved" : ""
	]), K(e, n), $e();
}
// com.juanelojga.leads/ui/src/lib/run.ts
function ou(e) {
	return "“" + e + "”" + (/[.!?…]$/u.test(e) ? "" : ".");
}
function su(e) {
	let t = e.skipped.reduce((e, t) => e + t.count, 0);
	return t ? t.toLocaleString() + " skipped: " + e.skipped.map(({ reason: e, count: t }) => t.toLocaleString() + " " + e).join(", ") + "." : "0 skipped.";
}
function cu(e, t) {
	if (!t) throw new Fo("That column no longer exists.");
	return JSON.stringify([
		e,
		t.name,
		t.settings,
		t.only_run_if,
		t.draft
	]);
}
function lu(e) {
	let { settings: t } = e;
	return e.type === "message_draft" ? t.instructions + " · Up to " + t.max_words + " words" : e.type === "work_email" ? "Find work emails" : e.type === "find_people" ? "Find up to " + t.max_people + " per company for " + t.titles?.join(", ") : t.question || t.ideal_customer || "";
}
function uu(e) {
	let { max_cost: t, budget_left: n, calls: r, max_per_check: i, max_per_lookup: a, unpaid: o, mock: s } = e;
	if (!t) return o || "No treg cost.";
	let c = [];
	return r?.checks && i && c.push(Qs(r.checks, "email check") + " at up to " + js(i) + " each"), r?.lookups && a && c.push(Qs(r.lookups, "lookup") + " at up to " + js(a) + " each"), "Up to " + js(t) + ": " + c.join(" and ") + ". " + (n === null ? "" : js(n) + " of this month's budget is left. ") + (s ? "Simulated charges. " : "") + "A miss may still cost money.";
}
var du = (e) => "Run for up to " + js(e), fu = "The rows to run changed. Check the confirmation again.";
function pu(e, t, n = !1) {
	let r = n ? " The offline treg simulator receives " : " treg receives ";
	return e === "company_search" ? r + "the search description and paging information." : e === "find_people" ? r + (n ? "the company, domain and job titles." : "the company domain, job titles and result limit.") : t ? r + "candidate emails and may receive " + (n ? "the name, role, company and domain." : "the person’s name and company domain.") : r + "only candidate emails.";
}
async function mu(e, t, n) {
	let r = e.route, i = () => e.columns.find((e) => e.id === t.column_id), a = cu(e.table?.name, i()), o = i(), { name: s, type: c } = o, l = Math.max(0, ...e.runs.map((e) => e.id)), u = {
		test: "First qualifying test rows",
		selected: "Selected rows",
		all: "All qualifying rows"
	}[t.scope], d = "";
	for (; e.route === r && !e.problem && !e.busy && !e.running;) {
		if (!n.rows) throw new Fo("No rows need this column right now. " + su(n));
		let f = c === "work_email" || c === "message_draft" ? n.rows + (n.rows === 1 ? " person" : " people") : c === "find_people" ? n.rows + (n.rows === 1 ? " company" : " companies") : Qs(n.rows), p = c === "message_draft" ? "Pana drafts from sourced facts only. Changed messages return people to Pending. Nothing is sent. " : n.stored === n.rows ? "Check the stored candidates. No new Pana research. " : n.stored ? "Check stored candidates for " + Qs(n.stored) + ". Pana uses your research allowance for the rest. " : "Pana does the research using saved row values and your allowance. ", m = n.max_cost ? pu(c, !!n.calls?.lookups, n.mock) : "";
		if (Q(r.screen === "column" ? "test" : "review-run"), !await e.confirm("Run “" + s + "” on " + f + "?", d + u + " in “" + e.table?.name + "”. " + (c === "work_email" ? "" : (c === "message_draft" ? "Draft " : "Research ") + ou(lu(o)) + " ") + su(n) + " " + (t.redo ? "Replace earlier research. " : "") + p + uu(n) + m, n.max_cost ? du(n.max_cost) : "Run " + f, !1) || e.route !== r || e.busy) return !1;
		e.busy = "run";
		try {
			let o = await e.api.getTable({ id: r.table }).catch((e) => {
				throw e instanceof Fo ? e : new Fo("Couldn't finish the review. No run started. Review your choices and try again.");
			});
			if (e.route !== r) return !1;
			let s = o.columns.find((e) => e.id === t.column_id);
			if (!s || cu(o.table.name, s) !== a || t.scope === "selected" && (e.changing || t.row_ids !== JSON.stringify(e.selectedIds))) throw await e.refresh(), new Fo("The table changed. Check the column and rows before running.");
			let c;
			try {
				await e.api.runStarted({
					...t,
					row_ids: n.reviewed_rows,
					expected_rows: n.rows,
					expected_cost: n.max_cost
				}, o.table.role);
			} catch (e) {
				c = e;
			}
			if (await e.refresh(), !c) return !0;
			if (e.route !== r) return e.notice = "Could not confirm the run. Check its progress on the table before retrying.", !1;
			if (e.problem) throw new Fo("Could not check the run. Refresh before trying again.");
			if (!(c instanceof Fo)) {
				let { revision: t } = JSON.parse(n.reviewed_rows);
				if (e.runs.some((e) => e.id > l && e.start_revision === t)) return !0;
				if (e.running) return e.notice = "Another run started. Your choices are saved. Check progress before retrying.", !1;
				throw new Fo("No run started. Check the rows and try again.");
			}
			if (![fu, "The cost changed. Check the confirmation again."].includes(c.message) || e.running || cu(e.table?.name, i()) !== a) throw c;
			t.scope === "selected" && (t = {
				...t,
				row_ids: JSON.stringify(e.selectedIds)
			});
			let u = await e.api.runPreview(t);
			d = u.max_cost === n.max_cost ? u.rows === n.rows ? "The rows changed. " : "The count changed. " : "The cost changed. ", n = u;
		} finally {
			e.busy = "", await H();
		}
	}
	return !1;
}
// com.juanelojga.leads/ui/src/screens/Progress.svelte
var hu = G("<p role=\"status\"> </p>"), gu = G("<div class=\"pana-banner-frame\" role=\"status\"><div class=\"pana-banner pana-banner--neutral\"><div class=\"pana-banner__content\"><div class=\"pana-banner__title\"> </div></div></div></div>"), _u = G("<button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Stop</button>"), vu = G("<button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Resume</button>"), yu = G("<p role=\"alert\"> </p>"), bu = G("<section class=\"progress\"><div class=\"pana-progress-bar\"><div class=\"pana-progress-bar__header\"><span class=\"pana-progress-bar__label\" tabindex=\"-1\"> </span> <span class=\"pana-progress-bar__value\" aria-hidden=\"true\"> </span></div> <div class=\"pana-progress-bar__track-box\"><div class=\"pana-progress-bar__track\" role=\"progressbar\" aria-valuemin=\"0\"><div class=\"pana-progress-bar__fill\"></div></div></div></div> <!> <div class=\"heading\"><div class=\"secondary\" role=\"status\" aria-live=\"polite\" aria-atomic=\"true\"><p> </p></div> <div class=\"toolbar\"><!> <!></div></div> <!> <!></section>");
function xu(e, t) {
	j(t, !0);
	let n = Z(t, "store", 7), r = {
		balance: "The treg balance is empty. Add credit in treg, then resume.",
		budget: "This month's budget is used up. Raise it or wait for next month, then resume.",
		token: "treg no longer accepts the token. Connect treg again, then resume.",
		treg: "treg had a problem. Resume in a few minutes."
	}, i = {
		balance: "The treg balance is empty. Ask the owner to add credit.",
		budget: "This month's budget is used up. Ask the owner or wait for next month.",
		token: "Ask the owner to reconnect treg.",
		treg: "treg had a problem. An Editor can resume in a few minutes."
	}, a = M(() => t.run.state === "paused"), o = M(() => U(a) || t.run.stalled || t.run.state === "stopped"), s = M(() => t.run.done + t.run.failed), c = M(() => Math.round(U(s) / Math.max(1, t.run.total) * 100)), l = M(() => t.run.column_name || "Company search"), u = M(() => n().columns.find((e) => e.id === t.run.column_id)?.name), d = M(() => U(u) && U(u) !== U(l) ? " (now named “" + U(u) + "”)" : ""), f = N(""), p = M(() => U(l) + U(d) + " #" + t.run.id + " · " + t.run.scope), m = () => JSON.stringify([
		n().route.table,
		n().table?.name,
		U(p),
		t.run.state,
		t.run.worker,
		t.run.started_by,
		t.run.left,
		t.run.stalled,
		t.run.description,
		t.run.resume_revision,
		t.run.resume_cost,
		t.run.resume_plan,
		t.run.limit_issue,
		t.run.cost_warning,
		t.run.real_cost
	]);
	async function h(e) {
		if (n().busy) return;
		let r = t.run.id, i = n().route;
		if (e && t.run.resume_cost) {
			n().busy = "review";
			try {
				if (await n().refresh(), n().route !== i || n().problem || !n().runs.some((e) => e.id === r) || !U(o)) return;
			} finally {
				n().busy = "";
			}
		}
		let a = m();
		if (e) {
			let e = Qs(t.run.left), r = t.run.resume_cost ?? 0, i = t.run.resume_plan, a = i?.research === !1 ? " No new Pana research." : " Pana uses your research allowance for the remaining research.", o = n().table?.role === "owner", s = o ? "owner" : n().me?.email, c = t.run.worker === "owner" ? "the owner" : t.run.worker, u = t.run.started_by === "owner" ? "the owner" : t.run.started_by, d = t.run.worker === s ? "" : s || t.run.worker === "owner" ? (o && n().me?.email ? " The owner’s Pana will" : " Your Pana will") + " take over from " + c + "." : " Current worker · " + c + ". Your Pana will handle the remaining work.", f = t.run.max_cost ? " Any paid completion notice goes to " + u + " while they have access." : "", m = t.run.kind === "message_draft" ? " A changed message returns the person to Pending and removes them from the approved export. Nothing is sent." : "", h = typeof i?.budget_left == "number" ? " " + js(i.budget_left) + " of this month's budget is left after reservations." : "", g = r ? " Up to " + js(r) + " more. That is the original " + js(t.run.max_cost) + " limit minus " + js(t.run.real_cost) + " spent." + h + (t.run.mock ? " Simulated charges." : "") + pu(t.run.kind, !!i?.lookup, t.run.mock) : " No treg cost.";
			if (!await n().confirm("Resume " + U(l) + "?", U(p) + " in “" + n().table?.name + "” has " + e + " left. Original request " + ou(t.run.description) + d + a + g + f + m, r ? "Resume for up to " + js(r) : "Resume " + e, !1)) return;
		}
		n().busy = e ? "resume" : "stop", P(f, "");
		try {
			if (e) {
				if (await n().refresh(), n().route !== i || n().problem || !n().runs.some((e) => e.id === r) || m() !== a) {
					P(f, "The run changed. Check its progress before resuming.");
					return;
				}
				await n().api.runResumed({
					id: r,
					review: t.run
				}, n().table?.role);
			} else await n().api.runStopped({ id: r });
		} catch (e) {
			P(f, Zs(e, "Couldn't update the run. Check its progress and try again."), !0);
		} finally {
			await n().refresh(), n().busy = "";
		}
	}
	var g = bu(), _ = F(g);
	let v;
	var y = F(_), b = F(y), x = L(b, !0), S = L(R(b, 2));
	A(y);
	var C = L(R(y, 2));
	A(_);
	var w = R(_, 2), T = (e) => {
		var n = hu(), r = L(n);
		z((e) => q(r, `${t.run.limit_issue ?? ""} ${e ?? ""} left.`), [() => Qs(t.run.left)]), K(e, n);
	}, E = (e) => {
		var a = gu(), o = F(a), s = F(o), c = L(F(s));
		A(s), A(o), A(a), z((e) => q(c, `${(n().table?.role === "owner" ? r : i)[t.run.paused_reason] ?? ""}
            ${e ?? ""} left.`), [() => Qs(t.run.left)]), K(e, a);
	};
	J(w, (e) => {
		t.run.limit_issue && !t.run.cost_warning ? e(T) : U(a) && t.run.paused_reason && !t.run.cost_warning && e(E, 1);
	});
	var D = R(w, 2), ee = F(D), te = L(F(ee));
	A(ee);
	var ne = R(ee, 2), re = F(ne), ie = (e) => {
		var t = _u();
		z(() => {
			t.disabled = n().viewer || !!n().busy, X(t, "aria-busy", n().busy === "stop");
		}), W("click", t, () => h(!1)), K(e, t);
	};
	J(re, (e) => {
		(t.run.state === "running" || U(a)) && e(ie);
	});
	var ae = R(re, 2), oe = (e) => {
		var r = vu();
		z(() => {
			r.disabled = n().viewer || !!n().problem || !!(n().running && n().running.id !== t.run.id), X(r, "aria-disabled", !!n().busy || void 0), X(r, "aria-busy", n().busy === "resume" || n().busy === "review");
		}), W("click", r, () => h(!0)), K(e, r);
	};
	J(ae, (e) => {
		U(o) && e(oe);
	}), A(ne), A(D);
	var se = R(D, 2), ce = (e) => {
		au(e, { get run() {
			return t.run;
		} });
	};
	J(se, (e) => {
		(t.run.max_cost || t.run.real_cost) && e(ce);
	});
	var le = R(se, 2), ue = (e) => {
		var t = yu(), n = L(t, !0);
		z(() => q(n, U(f))), K(e, t);
	};
	J(le, (e) => {
		U(f) && e(ue);
	}), A(g), z((e, n) => {
		v = Ja(_, "", v, { "--pana-progress": `${U(c) ?? ""}%` }), X(b, "id", `progress-${t.run.id ?? ""}`), q(x, U(p)), q(S, `${U(s) ?? ""} / ${t.run.total ?? ""}`), X(C, "aria-labelledby", `progress-${t.run.id ?? ""}`), X(C, "aria-valuemax", t.run.total), X(C, "aria-valuenow", U(s)), q(te, `${U(a) ? "Paused" : t.run.stalled ? "Interrupted" : t.run.state === "stopped" ? "Stopped" : t.run.state === "finished" ? "Finished" : "Running"} · ${e ?? ""}${t.run.failed ? ", " + t.run.failed + " failed" : ""} ·
        ${n ?? ""} left`);
	}, [() => ls(t.run), () => Qs(t.run.left)]), K(e, g), $e();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/Column.svelte
var Su = G("<button type=\"submit\" class=\"pana-button pana-button--primary\"> </button>"), Cu = G("<p> </p>"), wu = G("<div class=\"stack\"><div role=\"alert\"><p>This column changed in chat. Choose which edits to keep before continuing.</p> <!></div> <div class=\"actions\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Keep my edits</button> <button type=\"button\" class=\"pana-button pana-button--secondary\">Use chat changes</button></div></div>"), Tu = G("<!> <!> <p class=\"secondary\">Choose 20 to 300 words. Changing a message returns the person to Pending. Pana Leads cannot\n      send messages.</p>", 1), Eu = G("<!> <!> <!>", 1), Du = G("<!> <!> <p class=\"secondary\">Choose 1 to 10. People from tests and runs go into the same linked people table.</p>", 1), Ou = G("<p class=\"secondary\"> </p>"), ku = G("<div class=\"fields\"><!> <!></div>"), Au = G("<!> <!>", 1), ju = G("<div class=\"pana-checkbox-input\"><label class=\"pana-checkbox-input__row\"><input type=\"checkbox\" class=\"pana-checkbox\"/> <span class=\"pana-checkbox-input__labels\"><span class=\"pana-checkbox-input__label\">Redo previous answers</span></span></label></div>"), Mu = G("<p class=\"secondary\">Wait for this table’s run to finish or stop it first.</p>"), Nu = G("<p role=\"alert\"> </p>"), Pu = G("<!> <div class=\"heading\"><button id=\"test\" type=\"button\" class=\"pana-button pana-button--secondary\"> </button> <!> <!> <!></div>", 1), Fu = G("<span class=\"pana-list__title\">Empty</span>"), Iu = G("<li class=\"pana-list__item\"><div class=\"pana-list__content\"><span class=\"pana-list__description\"> </span> <!></div></li>"), Lu = G("<h2 tabindex=\"-1\" id=\"test-answers\">Test answers</h2> <!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Test answers\"></ul>", 1), Ru = G("<div class=\"actions\"><!></div>"), zu = G("<div class=\"danger\"><button type=\"button\" class=\"pana-button pana-button--destructive\">Remove column</button> <!></div>"), Bu = G("<div><h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <p class=\"secondary\"> </p></div> <form class=\"stack\" novalidate=\"\"><!> <!> <!> <!> <!> <!> <!> <!> <!></form> <!>", 1);
function Vu(e, t) {
	j(t, !0);
	let n = (e) => {
		var t = Su(), n = L(t, !0);
		z(() => {
			t.disabled = U(b) || U(S), X(t, "aria-busy", r().busy === "column"), q(n, r().busy === "column" ? "Saving…" : U(d) ? "Save" : "Save column");
		}), K(e, t);
	}, r = Z(t, "store", 7), i = r().route, a = r().route.table, o = M(() => r().columns.find((e) => e.id === i.column)), s = N(ln(Fs(a, i.column)));
	r().drafts.columns[U(s)] ??= Rs(U(o));
	let c = r().drafts.columns[U(s)], l = M(() => r().table?.kind === "people"), u = M(() => vs.filter(({ value: e }) => e === "work_email" || e === "message_draft" ? U(l) && !r().columns.some((t) => t.type === e) : !["fit_score", "find_people"].includes(e) || !U(l))), d = M(() => ys(c.type)), f = M(() => r().columns.filter((e) => e.id !== i.column && (!e.draft || e.id === Number(c.condition)))), p = M(() => U(f).find((e) => String(e.id) === c.condition)), m = [
		{
			value: "text",
			label: "Text"
		},
		{
			value: "number",
			label: "Number"
		},
		{
			value: "yes_no",
			label: "Yes or no"
		},
		{
			value: "choice",
			label: "One of a list"
		}
	], h = N(""), g = N(""), _ = (e) => U(g) === e ? U(h) : "", v = M(() => r().testRun), y = M(() => U(v)?.state === "running"), b = M(() => !!r().busy), x = M(() => r().columns.find((e) => e.builtin === "name")?.id), S = M(() => c.conflicts.length > 0);
	async function C(e) {
		Hs(c, e), P(h, ""), await H(), Q("column-name");
	}
	function w() {
		delete r().drafts.columns[U(s)], r().route === i ? r().back({
			screen: "table",
			table: a
		}) : r().refresh();
	}
	function T(e) {
		return c.type === "formula" && !e.includes("column name") && !e.includes("column with that name") ? "formula" : e.includes("message should") || e.includes("instructions") ? "instructions" : e.includes("words") ? "max-words" : e.includes("job title") ? "titles" : e.includes("people per company") ? "max-people" : e.includes("Connect treg") ? "try-treg" : e.includes("question") ? "question" : e.includes("kind of answer") ? "answer" : e.includes("choice") || e.includes("5,000") ? "choices" : e.includes("ideal customer") ? "ideal" : e.includes("Only run if") ? "only" : e.includes("type") || e.includes("Fit score works") ? "type" : "column-name";
	}
	async function E() {
		let e = Ks(c);
		if (i.column) {
			if (!U(o)) throw new Fo("That column no longer exists.");
			if (JSON.stringify(Ks(Rs(U(o)))) !== JSON.stringify(e)) {
				let { name: t, settings: n, only_run_if: a } = U(o);
				await r().api.columnChanged({
					...e,
					id: i.column,
					settings: JSON.stringify({
						...JSON.parse(e.settings),
						_if_current: {
							name: t,
							settings: n,
							only_run_if: a
						}
					})
				}), zs(c);
			}
			return i.column;
		}
		let t = await r().api.columnAdded({
			...e,
			table_id: a,
			type: c.type
		});
		return t.draft && (zs(c), delete r().drafts.columns[U(s)], P(s, Fs(a, t.id), !0), r().drafts.columns[U(s)] = c, r().route === i && r().attachColumn(t.id)), t.id;
	}
	async function D(e) {
		if (e.preventDefault(), !(r().busy || U(S))) {
			r().busy = "column", P(h, "");
			try {
				let e = await E();
				U(d) && (!U(o) || U(o).draft) && await r().api.columnSaved({ id: e }), w();
			} catch (e) {
				P(h, Zs(e, "Couldn't save the column. Check your connection and try again."), !0), P(g, T(U(h)), !0), i.column && await r().refresh();
			} finally {
				r().busy = "", await H(), r().route === i && U(h) && Q(U(g));
			}
		}
	}
	async function ee() {
		if (U(b) || U(S) || r().running || r().decision || r().problem) return;
		P(h, ""), r().busy = "test";
		let e = !0;
		try {
			let t = await E();
			if (e = !1, await r().refresh(), r().route !== i || r().problem || r().running || U(S)) return;
			let n = {
				column_id: t,
				scope: "test",
				row_ids: "[]",
				redo: c.redo
			}, a = await r().api.runPreview(n);
			if (r().route !== i || (r().busy = "", await H(), r().route !== i)) return;
			await mu(r(), n, a) && r().route === i && (c.redo = !1, await H(), Q("test-answers"));
		} catch (t) {
			P(h, Zs(t, e ? "Couldn't save the draft. Try again." : "Couldn't preview the run. No run started. Try the test again."), !0), P(g, e ? T(U(h)) : "test", !0), e && i.column && await r().refresh();
		} finally {
			r().busy = "", await H(), r().route === i && U(h) && Q(U(g));
		}
	}
	async function te() {
		if (!U(o) || r().busy) return;
		let { name: e, id: t } = U(o), n = r().table?.name, a = U(o).type === "message_draft" ? "a message" : U(o).type === "work_email" ? "a work email result" : "", s = a ? " People with " + a + " return to Pending and leave the approved export." : "";
		if (await r().confirm("Remove “" + e + "”?", "This removes the column and all its values from “" + n + "”." + s, "Remove column")) {
			r().busy = "remove", P(h, "");
			try {
				let a = await r().api.getTable({ id: i.table });
				if (r().route !== i) return;
				if (a.table.name !== n || !a.columns.some((n) => n.id === t && n.name === e)) {
					await r().refresh(), P(g, "remove"), P(h, "The table or column changed. Review the column before removing it.");
					return;
				}
				await r().api.columnRemoved({ id: t }), w();
			} catch (e) {
				P(g, "remove"), P(h, Zs(e, "Couldn't remove the column. Try again."), !0);
			} finally {
				r().busy = "";
			}
		}
	}
	var ne = Bu(), re = I(ne), ie = F(re), ae = L(ie, !0), oe = L(R(ie, 2), !0);
	A(re);
	var se = R(re, 2), ce = F(se), le = (e) => {
		var t = wu(), n = F(t);
		Y(R(F(n), 2), 16, () => c.conflicts, (e) => e, (e, t) => {
			var n = Cu(), i = L(n);
			z((e) => q(i, `${t ?? ""} in chat · ${e ?? ""}`), [() => Us(c, t, r().columns)]), K(e, n);
		}), A(n);
		var i = R(n, 2), a = F(i), o = R(a, 2);
		A(i), A(t), W("click", a, () => C(!1)), W("click", o, () => C(!0)), K(e, t);
	};
	J(ce, (e) => {
		U(S) && e(le);
	});
	var ue = R(ce, 2);
	{
		let e = M(() => _("column-name"));
		$(ue, {
			id: "column-name",
			label: "Column name",
			placeholder: "Country",
			get disabled() {
				return U(b);
			},
			get error() {
				return U(e);
			},
			get value() {
				return c.name;
			},
			set value(e) {
				c.name = e;
			}
		});
	}
	var de = R(ue, 2), fe = (e) => {
		var t = Cu(), n = L(t);
		z(() => q(n, `Type · ${gs[c.type] ?? ""}${U(o)?.draft ? " · Draft" : ""}`)), K(e, t);
	}, pe = (e) => {
		{
			let t = M(() => _("type"));
			$(e, {
				id: "type",
				label: "Column type",
				get options() {
					return U(u);
				},
				get disabled() {
					return U(b);
				},
				get error() {
					return U(t);
				},
				onchange: () => {
					P(h, ""), c.type !== "message_draft" && c.condition === "approved" && (c.condition = "");
				},
				get value() {
					return c.type;
				},
				set value(e) {
					c.type = e;
				}
			});
		}
	};
	J(de, (e) => {
		i.column ? e(fe) : e(pe, -1);
	});
	var me = R(de, 2), he = (e) => {
		{
			let t = M(() => _("formula"));
			Jl(e, {
				get store() {
					return r();
				},
				get error() {
					return U(t);
				},
				get disabled() {
					return U(b);
				},
				onchange: () => P(h, ""),
				get value() {
					return c.formula;
				},
				set value(e) {
					c.formula = e;
				}
			});
		}
	}, ge = (e) => {
		var t = Tu(), n = I(t);
		{
			let e = M(() => _("instructions"));
			$(n, {
				id: "instructions",
				label: "Instructions",
				kind: "textarea",
				get disabled() {
					return U(b);
				},
				get error() {
					return U(e);
				},
				hint: "Include the language and purpose in up to 2,000 characters. Pana uses only sourced facts about each person and company.",
				get value() {
					return c.instructions;
				},
				set value(e) {
					c.instructions = e;
				}
			});
		}
		var r = R(n, 2);
		{
			let e = M(() => _("max-words"));
			$l(r, {
				id: "max-words",
				label: "Maximum words",
				min: 20,
				max: 300,
				get value() {
					return c.maxWords;
				},
				onchange: (e) => c.maxWords = e,
				get disabled() {
					return U(b);
				},
				get error() {
					return U(e);
				}
			});
		}
		Ce(2), K(e, t);
	}, _e = (e) => {
		var t = Eu(), n = I(t);
		{
			let e = M(() => _("question"));
			$(n, {
				id: "question",
				label: "Question",
				kind: "textarea",
				hint: "Refer to a column by name, like {Name} or {Domain}.",
				get disabled() {
					return U(b);
				},
				get error() {
					return U(e);
				},
				get value() {
					return c.question;
				},
				set value(e) {
					c.question = e;
				}
			});
		}
		var r = R(n, 2);
		{
			let e = M(() => _("answer"));
			$(r, {
				id: "answer",
				label: "Kind of answer",
				get options() {
					return m;
				},
				get disabled() {
					return U(b);
				},
				get error() {
					return U(e);
				},
				onchange: () => P(h, ""),
				get value() {
					return c.answer;
				},
				set value(e) {
					c.answer = e;
				}
			});
		}
		var i = R(r, 2), a = (e) => {
			{
				let t = M(() => _("choices"));
				tu(e, {
					get error() {
						return U(t);
					},
					get disabled() {
						return U(b);
					},
					get choices() {
						return c.choices;
					},
					set choices(e) {
						c.choices = e;
					},
					get typed() {
						return c.typed;
					},
					set typed(e) {
						c.typed = e;
					}
				});
			}
		};
		J(i, (e) => {
			c.answer === "choice" && e(a);
		}), K(e, t);
	}, ve = (e) => {
		{
			let t = M(() => _("ideal"));
			$(e, {
				id: "ideal",
				label: "Ideal customer",
				kind: "textarea",
				hint: "Pana gives each company a Fit, Maybe or No fit score with a reason.",
				get disabled() {
					return U(b);
				},
				get error() {
					return U(t);
				},
				get value() {
					return c.ideal;
				},
				set value(e) {
					c.ideal = e;
				}
			});
		}
	}, ye = (e) => {
		var t = Du(), n = I(t);
		{
			let e = M(() => _("titles"));
			tu(n, {
				titles: !0,
				get error() {
					return U(e);
				},
				get disabled() {
					return U(b);
				},
				get choices() {
					return c.titles;
				},
				set choices(e) {
					c.titles = e;
				},
				get typed() {
					return c.nextTitle;
				},
				set typed(e) {
					c.nextTitle = e;
				}
			});
		}
		var r = R(n, 2);
		{
			let e = M(() => _("max-people"));
			$l(r, {
				id: "max-people",
				label: "People per company",
				get value() {
					return c.maximum;
				},
				onchange: (e) => c.maximum = e,
				get error() {
					return U(e);
				},
				get disabled() {
					return U(b);
				}
			});
		}
		Ce(2), K(e, t);
	}, O = (e) => {
		var t = Ou(), n = L(t, !0);
		z(() => q(n, r().pricing?.connected ? "treg checks up to three candidates per person. Checks can cost money." : "treg is not connected, so emails will stay Probable.")), K(e, t);
	}, be = (e) => {
		{
			let t = M(() => _("choices"));
			$(e, {
				id: "choices",
				label: "Choices",
				hint: "One choice per line, up to 50.",
				kind: "textarea",
				get disabled() {
					return U(b);
				},
				get error() {
					return U(t);
				},
				get value() {
					return c.choices;
				},
				set value(e) {
					c.choices = e;
				}
			});
		}
	};
	J(me, (e) => {
		c.type === "formula" ? e(he) : c.type === "message_draft" ? e(ge, 1) : c.type === "ai" ? e(_e, 2) : c.type === "fit_score" ? e(ve, 3) : c.type === "find_people" ? e(ye, 4) : c.type === "work_email" ? e(O, 5) : c.type === "choice" && e(be, 6);
	});
	var k = R(me, 2), xe = (e) => {
		{
			let t = M(() => r().table?.role === "owner"), n = M(() => _("try-treg"));
			Xl(e, {
				get status() {
					return r().pricing;
				},
				get owner() {
					return U(t);
				},
				get disabled() {
					return U(b);
				},
				get error() {
					return U(n);
				},
				get checked() {
					return c.tryTreg;
				},
				set checked(e) {
					c.tryTreg = e;
				}
			});
		}
	};
	J(k, (e) => {
		(c.type === "work_email" || c.type === "find_people") && e(xe);
	});
	var Se = R(k, 2), we = (e) => {
		var t = Au(), n = I(t);
		{
			let e = M(() => [
				{
					label: "No condition",
					value: ""
				},
				...c.type === "message_draft" ? [{
					label: "Approval is Approved",
					value: "approved"
				}] : [],
				...U(f).map((e) => ({
					value: String(e.id),
					label: e.name
				}))
			]), t = M(() => _("only"));
			$(n, {
				id: "only",
				label: "Only run if",
				get disabled() {
					return U(b);
				},
				get options() {
					return U(e);
				},
				get error() {
					return U(t);
				},
				onchange: () => {
					c.value = "", P(h, "");
				},
				get value() {
					return c.condition;
				},
				set value(e) {
					c.condition = e;
				}
			});
		}
		var r = R(n, 2), i = (e) => {
			var t = ku(), n = F(t);
			{
				let e = M(() => Cs(Ss));
				$(n, {
					id: "condition",
					label: "Condition",
					get options() {
						return U(e);
					},
					get disabled() {
						return U(b);
					},
					get value() {
						return c.op;
					},
					set value(e) {
						c.op = e;
					}
				});
			}
			var r = R(n, 2), i = (e) => {
				{
					let t = M(() => U(p) && c.op.startsWith("is") ? ws(U(p)) : void 0);
					$(e, {
						id: "condition-value",
						label: "Value",
						get options() {
							return U(t);
						},
						get disabled() {
							return U(b);
						},
						get value() {
							return c.value;
						},
						set value(e) {
							c.value = e;
						}
					});
				}
			}, a = M(() => !c.op.endsWith("empty"));
			J(r, (e) => {
				U(a) && e(i);
			}), A(t), K(e, t);
		};
		J(r, (e) => {
			c.condition && c.condition !== "approved" && e(i);
		}), K(e, t);
	};
	J(Se, (e) => {
		U(d) && e(we);
	});
	var Te = R(Se, 2), Ee = (e) => {
		var t = Pu(), i = I(t), a = (e) => {
			var t = ju(), n = F(t), i = F(n);
			fo(i), Ce(2), A(n), A(t), z(() => i.disabled = U(b) || !!r().running), Co(i, () => c.redo, (e) => c.redo = e), K(e, t);
		};
		J(i, (e) => {
			U(v) && e(a);
		});
		var o = R(i, 2), s = F(o), l = L(s, !0), u = R(s, 2), d = (e) => {
			n(e);
		};
		J(u, (e) => {
			U(v) || e(d);
		});
		var f = R(u, 2), p = (e) => {
			K(e, Mu());
		};
		J(f, (e) => {
			r().running && !U(y) && e(p);
		});
		var m = R(f, 2), g = (e) => {
			var t = Nu(), n = L(t, !0);
			z(() => q(n, U(h))), K(e, t);
		}, x = M(() => _("test"));
		J(m, (e) => {
			U(x) && e(g);
		}), A(o), z(() => {
			s.disabled = U(b) || U(S) || !!r().running || !!r().problem, X(s, "aria-busy", r().busy === "test" || r().busy === "run"), q(l, U(y) && U(v) ? "Testing · " + (U(v).done + U(v).failed) + " of " + U(v).total : r().busy === "test" ? "Checking rows…" : r().busy === "run" ? "Starting…" : "Test on 5 rows");
		}), W("click", s, ee), K(e, t);
	};
	J(Te, (e) => {
		U(d) && (!U(o) || U(o).draft) && e(Ee);
	});
	var De = R(Te, 2), Oe = (e) => {
		var t = Lu(), n = R(I(t), 2);
		xu(n, {
			get store() {
				return r();
			},
			get run() {
				return U(v);
			}
		});
		var i = R(n, 2);
		Y(i, 21, () => r().testRows, (e) => e.id, (e, t) => {
			let n = M(() => U(t).cells[U(o).id]);
			var r = Iu(), i = F(r), a = F(i), s = L(a, !0), c = R(a, 2), l = (e) => {
				bl(e, {
					get cell() {
						return U(n);
					},
					get type() {
						return U(o).type;
					}
				});
			}, u = (e) => {
				K(e, Fu());
			};
			J(c, (e) => {
				U(n) ? e(l) : e(u, -1);
			}), A(i), A(r), z(() => q(s, U(x) && U(t).cells[U(x)]?.value || "Row " + U(t).id)), K(e, r);
		}), A(i), K(e, t);
	};
	J(De, (e) => {
		U(o) && U(v) && e(Oe);
	});
	var ke = R(De, 2), Ae = (e) => {
		var t = Ru(), r = F(t);
		n(r), A(t), K(e, t);
	};
	J(ke, (e) => {
		(U(v) || !U(d) || U(o) && !U(o).draft) && e(Ae);
	}), A(se);
	var je = R(se, 2), Me = (e) => {
		var t = zu(), n = F(t), i = R(n, 2), a = (e) => {
			var t = Nu(), n = L(t, !0);
			z(() => q(n, U(h))), K(e, t);
		};
		J(i, (e) => {
			U(g) === "remove" && U(h) && e(a);
		}), A(t), z(() => {
			n.disabled = !!r().busy, X(n, "aria-busy", r().busy === "remove");
		}), W("click", n, te), K(e, t);
	};
	J(je, (e) => {
		U(o) && e(Me);
	}), z(() => {
		q(ae, U(o) ? "Edit column" : "Add column"), q(oe, r().table?.name);
	}), $i("submit", se, D), K(e, ne), $e();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/lib/Confirm.svelte
var Hu = G("<dialog class=\"pana-dialog pana-dialog--alert\" role=\"alertdialog\" aria-labelledby=\"decision-title\" aria-describedby=\"decision-text\" style=\"--pana-dialog-width: 420px\"><form method=\"dialog\" class=\"pana-dialog__form\"><div class=\"decision-text\" role=\"region\" aria-label=\"Confirmation details\"><div class=\"pana-dialog__header\"><div class=\"pana-dialog__titles\"><h2 id=\"decision-title\" class=\"pana-dialog__title\"> </h2></div></div> <div class=\"pana-dialog__content\"><span id=\"decision-text\"> </span></div></div> <div class=\"pana-dialog__footer\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Cancel</button> <button type=\"button\" data-pana-haptic=\"press\"> </button></div></form></dialog>");
function Uu(e, t) {
	j(t, !0);
	let n, r, i, a = N(!1), o = !1;
	function s(e = !1) {
		o || (o = !0, n.open && n.close(), t.decision.resolve(e));
	}
	No(() => {
		let e = document.activeElement;
		n.showModal(), r.focus();
		let t = () => {
			P(a, i.scrollHeight > i.clientHeight);
		}, o = typeof ResizeObserver > "u" ? null : new ResizeObserver(t);
		return o?.observe(i), t(), () => {
			o?.disconnect(), s(), (e instanceof HTMLElement && e.isConnected && e !== document.body && !e.matches(":disabled") ? e : document.getElementById("screen-heading"))?.focus({ preventScroll: !0 });
		};
	});
	var c = Hu(), l = F(c), u = F(l), d = F(u), f = F(d), p = L(F(f), !0);
	A(f), A(d);
	var m = R(d, 2), h = L(F(m), !0);
	A(m), A(u), Oo(u, (e) => i = e, () => i);
	var g = R(u, 2), _ = F(g);
	Ar(_, !0), Oo(_, (e) => r = e, () => r);
	var v = R(_, 2);
	let y;
	var b = L(v, !0);
	A(g), A(l), A(c), Oo(c, (e) => n = e, () => n), z(() => {
		X(u, "tabindex", U(a) ? 0 : void 0), q(p, t.decision.title), q(h, t.decision.detail), y = Ka(v, 1, "pana-button", null, y, {
			"pana-button--destructive": t.decision.destructive,
			"pana-button--primary": !t.decision.destructive
		}), q(b, t.decision.action);
	}), $i("cancel", c, () => s()), $i("close", c, () => s()), $i("submit", l, (e) => e.preventDefault()), W("click", _, () => s()), W("click", v, () => s(!0)), K(e, c), $e();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/Treg.svelte
var Wu = G("<span class=\"pana-badge pana-badge--success\">Connected</span>"), Gu = G("<p class=\"secondary\">Offline preview · All results and charges are simulated. Use a test token only.</p>"), Ku = G("<p role=\"alert\"> </p>"), qu = G("<p role=\"alert\">treg no longer accepts the token. Connect treg again, then resume.</p>"), Ju = G("<div><h2>Not connected</h2> <p class=\"secondary\">Connect to check work emails and fill gaps in Pana’s research.</p></div>"), Yu = G("<p class=\"secondary\">The token stays in this instance’s private data and Backstage backups. Revoke old tokens in\n        treg when you disconnect.</p>"), Xu = G("<form class=\"stack\" autocomplete=\"off\"><!> <div><div class=\"pana-field__labels\"><label class=\"pana-field__label\" for=\"treg-token\">Token</label></div> <div class=\"pana-field__control\"><div><input id=\"treg-token\" class=\"pana-text-input__input\" type=\"password\" autocomplete=\"off\" aria-describedby=\"token-info\"/></div> <div id=\"token-info\"> </div></div></div> <!> <div class=\"actions\"><button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form>"), Zu = G("<div class=\"pana-banner-frame\" role=\"alert\"><div class=\"pana-banner pana-banner--neutral\"><div class=\"pana-banner__content\"><div class=\"pana-banner__title\">Couldn't reach treg. Showing the last known balance. Try again in a minute.</div></div> <div class=\"pana-banner__end\"><button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Try again</button></div></div></div>"), Qu = G("<div><dt class=\"secondary\"> </dt> <dd class=\"svelte-kqcevt\"> </dd></div>"), $u = G("<p class=\"secondary\"> </p>"), ed = G("<p role=\"alert\">The treg balance is empty. Add credit in treg, then resume.</p>"), td = G("<p role=\"alert\">This month's budget is used up. Raise it or wait for next month, then resume.</p>"), nd = G("<section class=\"stack\" aria-labelledby=\"this-month\"><div><h2 id=\"this-month\">This month</h2> <p class=\"secondary\"> </p></div> <dl class=\"balances svelte-kqcevt\"></dl> <!> <!> <!></section>"), rd = G("<div class=\"pana-banner-frame\" role=\"status\"><div class=\"pana-banner pana-banner--info\"><div class=\"pana-banner__content\"><div class=\"pana-banner__description\">Paid runs cannot start until you set all four limits.</div></div></div></div>"), id = G("<div class=\"danger\"><button type=\"button\" class=\"pana-button pana-button--secondary\"> </button></div>"), ad = G("<div><div class=\"heading\"><h1 id=\"screen-heading\" tabindex=\"-1\">Treg</h1> <!></div> <!></div> <!> <!> <!> <!> <form class=\"stack\"><div><h2>Spending limits</h2> <p class=\"secondary\">Enter all four amounts in US dollars, with up to six decimal places.</p></div> <!> <div class=\"fields\"></div> <div class=\"actions\"><button type=\"submit\"> </button></div></form> <!>", 1);
function od(e, t) {
	j(t, !0);
	let n = Z(t, "store", 7), r;
	function i(e) {
		n().route.screen === "treg" && (r?.dismiss(), r = Ho(e));
	}
	Po(() => r?.dismiss());
	let a = [
		["monthly_budget", "Monthly budget"],
		["max_per_run", "Maximum per run"],
		["max_per_check", "Maximum per email check"],
		["max_per_lookup", "Maximum per lookup"]
	], o = M(() => n().amounts), s = (e) => U(o)[e] ?? String(t.status.limits?.[e] ?? ""), c = M(() => !!n().busy), l = M(() => t.status.connected && t.status.problem !== "token"), u = N(""), d = N(""), f = N("monthly_budget");
	async function p(e) {
		if (e.preventDefault(), U(c)) return;
		let r = e.currentTarget.querySelector("input");
		if (!t.status.mock && r.value.trim() && !await n().confirm("Connect to treg?", "Pana Leads sends your token to treg.to to verify it and read the team balance. The token is saved in private instance data and can remain in Backstage backups. This step costs nothing.", "Verify and connect", !1) || !r.isConnected || n().busy) return;
		n().busy = "connect", P(u, "");
		let a = r.value;
		r.value = "";
		try {
			await n().api.tregConnected({ token: a }), await n().refresh(), i("treg connected");
		} catch (e) {
			e instanceof Fo || await n().refresh(), P(u, e instanceof Fo && [
				"Paste the treg token.",
				"treg did not accept that token. Check it in treg and paste it again.",
				"Couldn't reach treg. Try again in a minute."
			].includes(e.message) ? e.message : "Couldn't confirm the connection. Check the status and try again.", !0);
		} finally {
			n().busy = "", await H(), n().route.screen === "treg" && Q(U(l) ? "screen-heading" : "treg-token");
		}
	}
	async function h(e) {
		if (e.preventDefault(), U(c)) return;
		P(d, "");
		let t = {};
		for (let [e] of a) {
			P(f, e, !0);
			let n = s(e).trim();
			if (!/^(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)$/.test(n) || !Number.isFinite(Number(n)) || Number(n) <= 0 ? P(d, "Enter all four amounts in dollars, greater than zero.") : (n.split(".")[1]?.length ?? 0) > 6 && P(d, "Use at most six decimal places."), U(d)) {
				await H(), Q(e);
				return;
			}
			t[e] = Number(n);
		}
		n().busy = "limits";
		try {
			await n().api.tregLimitsSet(t), await n().refresh(), n().problem || (n().amounts = {}), i("Spending limits saved");
		} catch (e) {
			P(d, Zs(e, "Couldn't save the limits. Check the connection and try again."), !0), P(f, U(d).includes("per lookup") ? "max_per_lookup" : U(d).includes("per check") ? "max_per_check" : U(d).includes("per run") ? "max_per_run" : "monthly_budget", !0);
		} finally {
			n().busy = "", await H(), U(d) && n().route.screen === "treg" && Q(U(f));
		}
	}
	async function g() {
		if (!U(c) && await n().confirm("Disconnect treg?", "Paid runs pause and emails found from now on stay Probable. Runs with only Pana research left continue without treg.", "Disconnect")) {
			n().busy = "disconnect", P(u, "");
			try {
				let { paused: e } = await n().api.tregDisconnected();
				await n().refresh(), i(e ? "treg disconnected. " + Qs(e, "run") + " paused." : "treg disconnected"), n().route.screen === "treg" && Q("screen-heading");
			} catch (e) {
				await n().refresh(), n().route.screen === "treg" && n().treg?.connected && (n().notice = Zs(e, "Couldn't disconnect treg. Try again."));
			} finally {
				n().busy = "";
			}
		}
	}
	var _ = ad(), v = I(_), y = F(v), b = R(F(y), 2), x = (e) => {
		K(e, Wu());
	};
	J(b, (e) => {
		U(l) && e(x);
	}), A(y);
	var S = R(y, 2), C = (e) => {
		K(e, Gu());
	};
	J(S, (e) => {
		t.status.mock && e(C);
	}), A(v);
	var w = R(v, 2), T = (e) => {
		var n = Ku(), r = L(n, !0);
		z(() => q(r, t.status.cost_warning)), K(e, n);
	};
	J(w, (e) => {
		t.status.cost_warning && e(T);
	});
	var E = R(w, 2), D = (e) => {
		var r = Xu(), i = F(r), a = (e) => {
			K(e, qu());
		}, o = (e) => {
			K(e, Ju());
		};
		J(i, (e) => {
			t.status.problem === "token" ? e(a) : e(o, -1);
		});
		var s = R(i, 2);
		let l;
		var d = R(F(s), 2), f = F(d);
		let m;
		var h = L(f);
		Wa(f, (e, t) => Uo?.(e, t), () => ["PanaTextInput"]);
		var g = R(f, 2);
		let _;
		var v = L(g, !0);
		A(d), A(s);
		var y = R(s, 2), b = (e) => {
			K(e, Yu());
		};
		J(y, (e) => {
			t.status.mock || e(b);
		});
		var x = R(y, 2), S = F(x), C = L(S, !0);
		A(x), A(r), z(() => {
			l = Ka(s, 1, "pana-field", null, l, { "pana-field--disabled": U(c) }), m = Ka(f, 1, "pana-text-input", null, m, {
				"pana-text-input--error": !!U(u),
				"pana-text-input--disabled": U(c)
			}), h.readOnly = U(c), X(h, "aria-disabled", U(c) || void 0), X(h, "aria-invalid", U(u) ? !0 : void 0), X(g, "role", U(u) ? "alert" : void 0), _ = Ka(g, 1, "pana-field__status", null, _, { "pana-field__status--error": !!U(u) }), q(v, U(u) || "Paste it here only. Never share your token in chat."), S.disabled = U(c), X(S, "aria-busy", n().busy === "connect"), q(C, n().busy === "connect" ? "Connecting…" : "Connect");
		}), $i("submit", r, p), K(e, r);
	};
	J(E, (e) => {
		U(l) || e(D);
	});
	var ee = R(E, 2), te = (e) => {
		var t = Zu(), r = F(t), i = L(R(F(r), 2));
		A(r), A(t), z(() => i.disabled = U(c)), W("click", i, () => n().refresh()), K(e, t);
	};
	J(ee, (e) => {
		t.status.problem === "unreachable" && e(te);
	});
	var ne = R(ee, 2), re = (e) => {
		var n = nd(), r = F(n), i = L(R(F(r), 2));
		A(r);
		var a = R(r, 2);
		Y(a, 21, () => [
			["Balance", t.status.balance],
			["Spent", t.status.spent],
			["Reserved", t.status.reserved],
			["Budget left", t.status.left]
		], ([e, t]) => e, (e, t) => {
			var n = M(() => m(U(t), 2));
			let r = () => U(n)[0], i = () => U(n)[1];
			var a = Qu(), o = F(a), s = L(o, !0), c = L(R(o, 2), !0);
			A(a), z((e) => {
				q(s, r()), q(c, e);
			}, [() => typeof i() == "number" ? js(i()) : "—"]), K(e, a);
		}), A(a);
		var o = R(a, 2), s = (e) => {
			var n = $u(), r = L(n);
			z((e) => q(r, `Balance checked ${e ?? ""}.`), [() => new Date(t.status.balance_at).toLocaleString()]), K(e, n);
		};
		J(o, (e) => {
			t.status.balance_at && e(s);
		});
		var c = R(o, 2), l = (e) => {
			K(e, ed());
		};
		J(c, (e) => {
			t.status.balance === 0 && e(l);
		});
		var u = R(c, 2), d = (e) => {
			K(e, td());
		};
		J(u, (e) => {
			t.status.left === 0 && e(d);
		}), A(n), z((e) => q(i, `${e ?? ""} · UTC`), [() => new Date(t.status.month + "-01T00:00:00Z").toLocaleDateString(void 0, {
			month: "long",
			year: "numeric",
			timeZone: "UTC"
		})]), K(e, n);
	};
	J(ne, (e) => {
		(t.status.connected || t.status.limits || t.status.spent || t.status.reserved) && e(re);
	});
	var ie = R(ne, 2), ae = R(F(ie), 2), oe = (e) => {
		K(e, rd());
	};
	J(ae, (e) => {
		t.status.limits || e(oe);
	});
	var se = R(ae, 2);
	Y(se, 21, () => a, ([e, t]) => e, (e, t) => {
		var r = M(() => m(U(t), 2));
		let i = () => U(r)[0], a = () => U(r)[1];
		{
			let t = M(() => n().busy === "limits"), r = M(() => s(i())), c = M(() => U(f) === i() ? U(d) : "");
			$l(e, {
				get id() {
					return i();
				},
				get label() {
					return a();
				},
				usd: !0,
				get disabled() {
					return U(t);
				},
				get value() {
					return U(r);
				},
				get error() {
					return U(c);
				},
				onchange: (e) => {
					U(o)[i()] = e, U(f) === i() && P(d, "");
				}
			});
		}
	}), A(se);
	var ce = R(se, 2), le = F(ce);
	let ue;
	var de = L(le, !0);
	A(ce), A(ie);
	var fe = R(ie, 2), pe = (e) => {
		var t = id(), r = F(t), i = L(r, !0);
		A(t), z(() => {
			r.disabled = U(c), X(r, "aria-busy", n().busy === "disconnect"), q(i, n().busy === "disconnect" ? "Disconnecting…" : "Disconnect");
		}), W("click", r, g), K(e, t);
	};
	J(fe, (e) => {
		t.status.connected && e(pe);
	}), z(() => {
		ue = Ka(le, 1, "pana-button", null, ue, {
			"pana-button--primary": U(l),
			"pana-button--secondary": !U(l)
		}), le.disabled = U(c), X(le, "aria-busy", n().busy === "limits"), q(de, n().busy === "limits" ? "Saving…" : "Save limits");
	}), $i("submit", ie, h), W("focusin", ie, () => r?.dismiss()), K(e, _), $e();
}
ea(["click", "focusin"]);
// com.juanelojga.leads/ui/src/screens/Tables.svelte
var sd = G("<button type=\"button\" id=\"access\" class=\"pana-button pana-button--secondary\">Access</button>"), cd = G("<button id=\"contacts\" type=\"button\" class=\"pana-button pana-button--secondary\"> </button>"), ld = G("<button type=\"button\" class=\"pana-button pana-button--secondary\" id=\"treg\"><!>Treg</button>"), ud = G("<button type=\"button\" class=\"pana-button pana-button--primary\" id=\"new-table\"><!>New table</button>"), dd = G("<div class=\"pana-empty-state\" role=\"status\"><div class=\"pana-empty-state__icon\" aria-hidden=\"true\"><!></div> <div class=\"pana-empty-state__text\"><h2 class=\"pana-empty-state__title\">No tables yet</h2> <p class=\"pana-empty-state__description\"><!></p> <p class=\"pana-empty-state__description\"><!></p></div></div>"), fd = G("<span class=\"pana-badge\"> </span>"), pd = G("<span class=\"pana-list__description\"> </span>"), md = G("<button type=\"button\" class=\"cell-link secondary\"> </button>"), hd = G("<button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button\" data-pana-menu-align=\"end\"><!></button>"), gd = G("<li class=\"pana-list__item\"><div class=\"grow\"><button type=\"button\" class=\"record svelte-15p7v9u\"><span class=\"pana-list__start\"><span class=\"pana-avatar pana-avatar--rounded\" aria-hidden=\"true\"><span class=\"pana-avatar__initials\"> </span></span></span> <span class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <!> <span class=\"pana-list__description\"> <!></span> <!></span></button> <!></div> <span class=\"pana-list__end\"><!></span></li>"), _d = G("<ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Tables\"></ul>"), vd = G("<p class=\"secondary\"> </p>"), yd = G("<!> <!>", 1), bd = G("<div class=\"heading\"><h1 tabindex=\"-1\" id=\"screen-heading\">Tables</h1> <div class=\"toolbar\"><!> <!> <!> <!></div></div> <!> <dialog class=\"pana-dialog\" data-purpose=\"form\" aria-labelledby=\"name-title\"><form class=\"pana-dialog__form\"><div class=\"pana-dialog__header\"><div class=\"pana-dialog__titles\"><h2 class=\"pana-dialog__title\" id=\"name-title\" tabindex=\"-1\"> </h2></div></div> <div class=\"pana-dialog__content stack\"><!></div> <div class=\"pana-dialog__footer\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Cancel</button> <button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form></dialog>", 1);
function xd(e, t) {
	j(t, !0);
	let n = Z(t, "store", 7), r = N(null), i = N(!1), a = N(""), o = M(() => U(i) ? "Duplicate table" : "Rename table"), s, c = N(""), l = M(() => n().drafts.names);
	cr(() => {
		if (!U(r)) return;
		let e = n().tables.find((e) => e.id === U(r)?.id);
		e && e.role !== "viewer" || (s.close(), n().notice = e ? "Your role changed to Viewer." : "You don't have access to that table.");
	});
	async function u(e, t) {
		if (n().busy || e.role === "viewer") return;
		let { name: o, id: u, rows: d } = e;
		if (Q("actions-" + u), t === "Delete") {
			if (!await n().confirm("Delete “" + o + "”?", "This removes " + Qs(d) + ", all columns and any runs. This cannot be undone.", "Delete table")) return;
			n().busy = "delete";
			try {
				let e = await n().api.getTable({ id: u });
				e.table.rows !== d || e.table.name !== o ? n().notice = "The table changed. Review it before deleting." : await n().api.tableRemoved({ id: u }), await n().refresh(), Q();
			} catch (e) {
				n().notice = Zs(e, "Couldn't delete the table. Try again.");
			} finally {
				n().busy = "";
			}
		} else P(c, ""), P(r, e, !0), P(i, t === "Duplicate"), P(a, t + "-" + u), U(l)[U(a)] ??= U(i) ? "" : o, await H(), s.showModal(), Q("rename");
	}
	async function d(e) {
		if (e.preventDefault(), n().busy || !U(r)) return;
		let t = U(r).id, o = U(l)[U(a)];
		n().busy = U(i) ? "duplicate" : "rename", P(c, "");
		try {
			U(i) ? await n().api.tableDuplicated({
				id: t,
				name: o
			}) : await n().api.tableRenamed({
				id: t,
				name: o
			}), delete U(l)[U(a)], s.close(), await n().refresh();
		} catch (e) {
			P(c, Zs(e, U(i) ? "Couldn't duplicate the table. Check your tables before retrying." : "Couldn't save the name. Try again."), !0);
		} finally {
			n().busy = "", await H(), U(c) && Q("rename");
		}
	}
	var f = bd(), p = I(f), m = R(F(p), 2), h = F(m), g = (e) => {
		var t = sd();
		W("click", t, () => n().open({ screen: "access" })), K(e, t);
	};
	J(h, (e) => {
		n().owner && e(g);
	});
	var _ = R(h, 2), v = (e) => {
		var t = cd(), r = L(t, !0);
		z(() => q(r, n().owner ? "Do not contact" : "Add to Do not contact")), W("click", t, () => {
			n().owner || (n().contactDraft.open = !0), n().open({ screen: "contacts" });
		}), K(e, t);
	};
	J(_, (e) => {
		n().canBlock && e(v);
	});
	var y = R(_, 2), b = (e) => {
		var t = ld();
		xl(F(t), { name: "link-01" }), Ce(), A(t), W("click", t, () => n().open({ screen: "treg" })), K(e, t);
	};
	J(y, (e) => {
		n().owner && e(b);
	});
	var x = R(y, 2), S = (e) => {
		var t = ud();
		xl(F(t), { name: "add-01" }), Ce(), A(t), W("click", t, () => n().open({ screen: "new" })), K(e, t);
	};
	J(x, (e) => {
		n().canCreate && e(S);
	}), A(m), A(p);
	var C = R(p, 2), w = (e) => {
		var t = dd(), r = F(t);
		xl(F(r), {
			name: "table",
			class: "pana-icon pana-icon--lg pana-icon--secondary"
		}), A(r);
		var i = R(r, 2), a = R(F(i), 2), o = F(a), s = (e) => {
			K(e, ua("Create a table to collect and research companies, or bring a CSV."));
		}, c = (e) => {
			K(e, ua("No tables are shared with you yet. Ask the owner to share one, or\n          make your own."));
		}, l = (e) => {
			K(e, ua("No tables are shared with you yet. Ask the owner to share one."));
		};
		J(o, (e) => {
			n().owner ? e(s) : n().canCreate ? e(c, 1) : e(l, -1);
		}), A(a);
		var u = R(a, 2), d = F(u), f = (e) => {
			K(e, ua("Ask Pana “Find 50 hospital software companies in Texas”"));
		}, p = (e) => {
			K(e, ua("Ask Pana “Create a company table called Potential partners”"));
		}, m = (e) => {
			K(e, ua("Ask Pana “Which tables can I open?”"));
		};
		J(d, (e) => {
			n().owner ? e(f) : n().canCreate ? e(p, 1) : e(m, -1);
		}), A(u), A(i), A(t), K(e, t);
	}, T = (e) => {
		var t = _d();
		Y(t, 21, () => n().tables, (e) => e.id, (e, t) => {
			let r = M(() => U(t).last_run), i = M(() => n().tables.find((e) => e.id === (U(t).people_table_id ?? U(t).company_table_id)));
			var a = gd(), o = F(a), s = F(o), c = F(s), l = F(c), d = L(F(l), !0);
			A(l), A(c);
			var f = R(c, 2), p = F(f), m = L(p, !0), h = R(p, 2), g = (e) => {
				var n = fd(), r = L(n, !0);
				z(() => q(r, U(t).role === "editor" ? "Editor" : "Viewer")), K(e, n);
			};
			J(h, (e) => {
				n().owner || e(g);
			});
			var _ = R(h, 2), v = F(_), y = R(v), b = (e) => {
				var n = ua();
				z((e) => q(n, `· ${e ?? ""} approved`), [() => (U(t).approved ?? 0).toLocaleString()]), K(e, n);
			};
			J(y, (e) => {
				U(t).kind === "people" && e(b);
			}), A(_);
			var x = R(_, 2), S = (e) => {
				var t = pd(), n = L(t);
				z((e) => q(n, `${U(r).kind === "company_search" ? "Search" : "Research"}
                  ${U(r).state ?? ""} · ${e ?? ""}`), [() => ls(U(r))]), K(e, t);
			};
			J(x, (e) => {
				U(r) && e(S);
			}), A(f), A(s);
			var C = R(s, 2), w = (e) => {
				var r = md(), a = L(r);
				z(() => {
					X(r, "id", `linked-${U(t).id ?? ""}`), q(a, `Linked to ${U(i).name ?? ""}`);
				}), W("click", r, () => n().open({
					screen: "table",
					table: U(i).id
				})), K(e, r);
			};
			J(C, (e) => {
				U(i) && e(w);
			}), A(o);
			var T = R(o, 2);
			ba(F(T), () => U(t).role, (e) => {
				var r = hd();
				xl(F(r), { name: "more-horizontal" }), A(r), Wa(r, (e, t) => Wo?.(e, t), () => (e) => u(U(t), e)), z(() => {
					X(r, "id", `actions-${U(t).id ?? ""}`), X(r, "aria-label", `Actions for ${U(t).name ?? ""}`), r.disabled = U(t).role === "viewer", X(r, "data-can-delete", n().owner || n().me?.email === U(t).created_by);
				}), K(e, r);
			}), A(T), A(a), z((e, n, r) => {
				X(s, "id", `table-${U(t).id ?? ""}`), q(d, e), q(m, U(t).name), q(v, `${U(t).kind === "companies" ? "Companies" : "People"} · ${n ?? ""} · ${r ?? ""}`);
			}, [
				() => Array.from(U(t).name).slice(0, 2).join("").toUpperCase(),
				() => Qs(U(t).rows),
				() => Qs(U(t).columns, "column")
			]), W("click", s, () => n().open({
				screen: "table",
				table: U(t).id
			})), K(e, a);
		}), A(t), K(e, t);
	};
	J(C, (e) => {
		n().tables.length ? e(T, -1) : e(w);
	});
	var E = R(C, 2), D = F(E), ee = F(D), te = F(ee), ne = L(F(te), !0);
	A(te), A(ee);
	var re = R(ee, 2), ie = F(re), ae = (e) => {
		var t = yd(), o = I(t), s = (e) => {
			var t = vd(), n = L(t);
			z(() => q(n, `Copy “${U(r).name ?? ""}” with its rows and answers. Runs stay in the original table.`)), K(e, t);
		};
		J(o, (e) => {
			U(i) && e(s);
		});
		var u = R(o, 2);
		{
			let e = M(() => U(i) ? "New table name" : "Table name"), t = M(() => !!n().busy);
			$(u, {
				id: "rename",
				get label() {
					return U(e);
				},
				get error() {
					return U(c);
				},
				get disabled() {
					return U(t);
				},
				get value() {
					return U(l)[U(a)];
				},
				set value(e) {
					U(l)[U(a)] = e;
				}
			});
		}
		K(e, t);
	};
	J(ie, (e) => {
		U(r) && e(ae);
	}), A(re);
	var oe = R(re, 2), se = F(oe), ce = R(se, 2), le = L(ce, !0);
	A(oe), A(D), A(E), Wa(E, (e) => Go?.(e)), Oo(E, (e) => s = e, () => s), z(() => {
		q(ne, U(o)), ce.disabled = !!n().busy, X(ce, "aria-busy", !!n().busy), q(le, n().busy ? U(i) ? "Duplicating…" : "Saving…" : U(o));
	}), $i("close", E, () => {
		if (U(r)) {
			let e = document.getElementById("actions-" + U(r).id);
			e && !e.matches(":disabled") ? e.focus() : Q("table-" + U(r).id);
		}
		P(r, null);
	}), $i("submit", D, d), W("click", se, () => s.close()), K(e, f), $e();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/Import.svelte
var Sd = G("<p> </p>"), Cd = G("<div class=\"stack\" role=\"status\"><h2 tabindex=\"-1\" id=\"import-result\"> </h2> <!> <p> </p> <div class=\"actions\"><button class=\"pana-button pana-button--primary\" type=\"button\">View table</button></div></div>"), wd = G("<p class=\"pana-field__status pana-field__status--error\" role=\"alert\" id=\"import-error\"> </p>"), Td = G("<div class=\"pana-field\"><label for=\"csv\" class=\"pana-field__label\">CSV file · up to 5 MiB</label> <label class=\"pana-file-input pana-file-input--dropzone\" data-pana-file-input=\"\"><span> </span> <input class=\"pana-file-input__native\" type=\"file\" accept=\".csv,.tsv,.txt,text/csv\" id=\"csv\"/></label> <ul class=\"pana-file-input__files\"></ul> <!></div>"), Ed = G("<th scope=\"col\" data-width=\"1fr\" data-min-width=\"154\"> </th>"), Dd = G("<td> </td>"), Od = G("<tr></tr>"), kd = G("<p role=\"alert\" tabindex=\"-1\" id=\"import-error\"> </p>"), Ad = G("<h2 id=\"preview-heading\" tabindex=\"-1\"> </h2> <div class=\"pana-table-scroll\" aria-label=\"First five rows\" role=\"region\"><table aria-label=\"First five rows\" class=\"pana-table\" data-pana-table=\"\"><thead><tr></tr></thead><tbody></tbody></table></div> <div class=\"fields\"></div> <!> <!> <div class=\"actions\"><button class=\"pana-button pana-button--primary\" type=\"button\"> </button></div>", 1), jd = G("<div class=\"actions\"><button class=\"pana-button pana-button--primary\" type=\"button\"> </button></div>"), Md = G("<!> <!>", 1);
function Nd(e, t) {
	j(t, !0);
	let n = Z(t, "store", 7), r = Z(t, "draft", 15), i = n().route, a = N(""), o = N("");
	function s() {
		if (U(a) === "Map a file column to Domain.") return "map-" + Math.max(0, U(u).preview?.headers.findIndex((e) => e.toLowerCase() === "domain") ?? 0);
		if (U(a).includes("duplicates by")) return "dedupe";
		let e = new ns(), t = new ns(U(u).targets.map((e) => e.name.toLowerCase()));
		for (let [n, r] of U(u).mapping.entries()) if ("column_id" in r) {
			if (U(a) === "Map each table column once." && e.has(r.column_id)) return "map-" + n;
			e.add(r.column_id);
		} else if ("new" in r) {
			let e = r.new.name.trim().toLowerCase();
			if (!e && U(a) === "Enter a column name." || Array.from(e).length > 200 && U(a).startsWith("Use 200 characters") || t.has(e) && U(a).startsWith("This table already has a column") || t.size >= 50 && U(a).startsWith("A table can have up to 50 columns")) return "map-" + n;
			t.add(e);
		}
		return "";
	}
	let c = N(0), l = M(() => r().method === "Paste rows"), u = M(() => U(l) ? r().paste : r().csv), d = M(() => !U(l) && r().csv.reading), f = M(() => r().csv.error || U(a)), p = M(() => U(l) ? "paste" : "csv"), m = M(() => !!n().busy || U(d)), h = M(() => U(u).preview), g = M(() => U(u).targets.find((e) => e.builtin === "domain")?.id), _ = M(() => [
		{
			value: "skip",
			label: "Skip"
		},
		{
			value: "new",
			label: "New text column"
		},
		...r().kind === "people" || n().table?.kind === "people" ? [{
			value: "email",
			label: "New email column"
		}] : [],
		...U(u).targets.filter(bs).map((e) => ({
			value: String(e.id),
			label: e.name
		}))
	]);
	function v(e) {
		return "skip" in e ? "skip" : "new" in e ? e.new.type === "email" ? "email" : "new" : String(e.column_id);
	}
	function y(e, t) {
		P(o, ""), P(a, ""), U(u).mapping[e] = t === "skip" ? { skip: !0 } : t === "new" || t === "email" ? { new: {
			name: U(u).preview.headers[e],
			type: t === "email" ? "email" : "text"
		} } : { column_id: Number(t) };
	}
	function b(e) {
		U(u).text !== e && (U(u).text = e, U(u).preview = null, U(u).importId = 0), P(a, "");
	}
	function x(e) {
		let t = r().csv;
		t.files.length && window.PanaFileInput?.add(e, t.files);
		let n = async (n) => {
			let r = n.detail.files, i = r.length < t.files.length;
			if (P(a, ""), P(o, ""), Ps(t, r), i) {
				if (await H(), !e.isConnected) return;
				let t = e.nextElementSibling?.querySelector(".pana-file-input__remove");
				t ? t.focus() : Q("csv");
			}
		};
		return e.addEventListener("pana-files", n), { destroy: () => e.removeEventListener("pana-files", n) };
	}
	async function S() {
		if (!U(m)) {
			if (!n().route.table && !r().name.trim()) return t.fail("new-name", "Enter a table name.");
			if (Array.from(r().name).length > 200) return t.fail("new-name", "Use 200 characters or fewer for the table name.");
			if (!U(u).text.trim()) P(a, U(a) || "This file is empty.", !0), Q(U(p));
			else if (new TextEncoder().encode(U(u).text).length > 5242880) P(a, "This file is too large to import."), Q(U(p));
			else {
				n().busy = "upload", P(c, 0), P(a, "");
				try {
					let e = await t.ensureTable(), { columns: r } = await n().api.getTable({ id: e });
					U(u).targets = r, U(u).importId || (U(u).importId = (await n().api.importStarted({ table_id: e })).import_id);
					let i = U(u).importId, a = U(u).text;
					for (let e = 0, t = 0; e < a.length; t++) {
						let r = Math.min(e + 2e4, a.length);
						r < a.length && /[\uD800-\uDBFF]/.test(a[r - 1]) && r--, await n().api.importChunkAdded({
							import_id: i,
							position: t,
							text: a.slice(e, r)
						}), e = r, P(c, Math.round(e * 100 / a.length), !0);
					}
					let o = await n().api.importPreview({ import_id: i });
					JSON.stringify(o.headers) !== U(u).sent && (U(u).dedupe = "", U(u).mapping = o.suggested, U(u).sent = JSON.stringify(o.headers)), U(u).preview = o;
				} catch (e) {
					P(a, Zs(e, "Could not send this file. Try again."), !0), U(a).includes("no longer exists") && (U(u).importId = 0);
				} finally {
					n().busy = "", await H(), n().route === i && Q(U(a) ? U(p) : "preview-heading");
				}
			}
		}
	}
	async function C() {
		if (!U(m) && U(u).preview) {
			n().busy = "import", P(a, "");
			try {
				r(r().result = await n().api.importFinished({
					import_id: U(u).importId,
					mapping: JSON.stringify(U(u).mapping),
					dedupe_by: U(u).dedupe
				}), !0);
				let e = r().tableId || i.table;
				n().drafts.create[e] === r() && delete n().drafts.create[e], n().route !== i && n().refresh(), U(u).text = "", U(u).preview = null, U(u).mapping = [], r(r().csv.files = [], !0), r(r().csv.reading = !1, !0);
			} catch (e) {
				P(a, Zs(e, "Couldn’t import. Retry the same mapping."), !0), P(o, s(), !0), U(a).includes("no longer exists") && (U(u).importId = 0, U(u).preview = null, P(a, U(a) + " Check the table for imported rows first."));
			} finally {
				n().busy = "", await H(), n().route === i && Q(U(a) ? U(u).preview ? U(o) || "import-error" : U(p) : "import-result");
			}
		}
	}
	var w = da(), T = I(w), E = (e) => {
		var i = Cd(), a = F(i), o = L(a), s = R(a, 2);
		Y(s, 17, () => r().result.skipped, (e) => e.reason, (e, t) => {
			var n = Sd(), r = L(n);
			z(() => q(r, `${U(t).reason ?? ""} · ${U(t).count ?? ""}`)), K(e, n);
		});
		var c = R(s, 2), l = L(c), u = L(R(c, 2));
		A(i), z((e, t) => {
			q(o, `Imported ${e ?? ""}`), q(l, `${t ?? ""} left empty`);
		}, [() => Qs(r().result.imported), () => Qs(r().result.dropped_values, "invalid value")]), W("click", u, () => t.done(n().route.table || r().tableId)), K(e, i);
	}, D = (e) => {
		var t = Md(), i = I(t), s = (e) => {
			{
				let t = M(() => U(h) ? "" : U(a));
				$(e, {
					id: "paste",
					label: "Rows with headings",
					hint: "Use commas, semicolons or tabs. Up to 5 MiB.",
					kind: "textarea",
					get value() {
						return U(u).text;
					},
					onchange: b,
					get disabled() {
						return U(m);
					},
					get error() {
						return U(t);
					}
				});
			}
		}, p = (e) => {
			var t = Td(), i = R(F(t), 2), a = F(i), o = L(a, !0), s = R(a, 2);
			A(i), Wa(i, (e) => x?.(e));
			var c = R(i, 2), l = R(c, 2), u = (e) => {
				var t = wd(), n = L(t, !0);
				z(() => q(n, U(f))), K(e, t);
			};
			J(l, (e) => {
				U(f) && !U(h) && e(u);
			}), A(t), z(() => {
				i.inert = !!n().busy, q(o, r().csv.files.length === 1 ? r().csv.files[0].name : "Drop a file here or choose a CSV"), X(s, "aria-invalid", !!U(f) && !U(h)), X(s, "aria-describedby", U(f) && !U(h) ? "import-error" : void 0), s.disabled = U(m), c.inert = !!n().busy;
			}), K(e, t);
		};
		J(i, (e) => {
			U(l) ? e(s) : e(p, -1);
		});
		var w = R(i, 2), T = (e) => {
			var t = Ad(), n = I(t), r = L(n), i = R(n, 2), s = F(i), c = F(s), l = F(c);
			Y(l, 21, () => U(h).headers, ka, (e, t, n) => {
				var r = Ed();
				X(r, "data-key", n);
				var i = L(r, !0);
				z(() => q(i, U(t) || "Unnamed")), K(e, r);
			}), A(l), A(c);
			var d = R(c);
			Y(d, 21, () => U(h).sample, ka, (e, t) => {
				var n = Od();
				Y(n, 21, () => U(t), ka, (e, t) => {
					var n = Dd(), r = L(n, !0);
					z(() => q(r, U(t))), K(e, n);
				}), A(n), K(e, n);
			}), A(d), A(s), Wa(s, (e, t) => Uo?.(e, t), () => ["PanaTable"]), A(i);
			var f = R(i, 2);
			Y(f, 21, () => U(h).headers, ka, (e, t, n) => {
				let r = M(() => U(u).mapping[n]);
				{
					let i = M(() => U(t) || "column " + (n + 1)), s = M(() => "column_id" in U(r) && U(r).column_id === U(g) ? "Only the hostname is saved. Duplicate domains are skipped. To keep full URLs, map a copy to a text or Link column." : ""), c = M(() => U(o) === "map-" + n ? U(a) : ""), l = M(() => v(U(r)));
					$(e, {
						id: `map-${n}`,
						get label() {
							return `Map ${U(i) ?? ""}`;
						},
						get options() {
							return U(_);
						},
						get hint() {
							return U(s);
						},
						get error() {
							return U(c);
						},
						get value() {
							return U(l);
						},
						onchange: (e) => y(n, e),
						get disabled() {
							return U(m);
						}
					});
				}
			}), A(f);
			var p = R(f, 2);
			{
				let e = M(() => [{
					value: "",
					label: "None"
				}, ...U(h).headers.map((e) => ({
					value: e,
					label: e
				}))]), t = M(() => U(o) === "dedupe" ? U(a) : "");
				$(p, {
					id: "dedupe",
					label: "Remove duplicates by",
					get options() {
						return U(e);
					},
					get error() {
						return U(t);
					},
					get disabled() {
						return U(m);
					},
					get value() {
						return U(u).dedupe;
					},
					set value(e) {
						U(u).dedupe = e;
					}
				});
			}
			var b = R(p, 2), x = (e) => {
				var t = kd(), n = L(t, !0);
				z(() => q(n, U(a))), K(e, t);
			};
			J(b, (e) => {
				U(a) && !U(o) && e(x);
			});
			var S = R(b, 2), w = F(S), T = L(w, !0);
			A(S), z((e, t) => {
				q(r, `Preview · ${e ?? ""}`), X(w, "aria-busy", U(m)), w.disabled = U(m), q(T, t);
			}, [() => Qs(U(h).rows), () => U(m) ? "Importing…" : "Import " + Qs(U(h).rows)]), W("click", w, C), K(e, t);
		}, E = (e) => {
			var t = jd(), i = F(t), a = L(i, !0);
			A(t), z(() => {
				X(i, "aria-busy", U(m)), i.disabled = U(m), q(a, U(d) ? "Reading…" : U(m) ? "Sending " + U(c) + "%" : n().route.table || r().tableId ? "Preview rows" : "Create table and preview");
			}), W("click", i, S), K(e, t);
		};
		J(w, (e) => {
			U(h) ? e(T) : e(E, -1);
		}), K(e, t);
	};
	J(T, (e) => {
		r().result ? e(E) : e(D, -1);
	}), K(e, w), $e();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/NewTable.svelte
var Pd = G("<label class=\"pana-radio-list__item\"><input class=\"pana-radio\" type=\"radio\" name=\"method\"/> <span class=\"pana-radio-list__content\"><span class=\"pana-radio-list__label\"> </span></span></label>"), Fd = G("<!> <!>", 1), Id = G("<p class=\"secondary\"> </p>"), Ld = G("<!> <!> <!> <!>", 1), Rd = G("<p class=\"secondary\">The table already exists. You can retry here or start another table.</p> <button type=\"button\" class=\"pana-button pana-button--secondary\">Use a new table</button>", 1), zd = G("<p role=\"alert\"> </p> <button type=\"button\" class=\"pana-button pana-button--secondary\"> </button>", 1), Bd = G("<div class=\"actions\"><button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div>"), Vd = G("<h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <form class=\"stack\" novalidate=\"\"><div class=\"pana-field\" role=\"radiogroup\" aria-labelledby=\"method-label\"><div class=\"pana-field__labels\"><span id=\"method-label\" class=\"pana-field__label\">How would you like to start?</span></div> <div class=\"pana-radio-list\"></div></div> <!> <!> <!></form>", 1);
function Hd(e, t) {
	j(t, !0);
	let n = [], r = Z(t, "store", 7), i = r().route, a = r().route.table ?? 0;
	r().drafts.create[a] ??= Ns();
	let o = r().drafts.create[a], s = a ? ["Import CSV", "Paste rows"] : [
		"Find companies",
		"Import CSV",
		"Paste rows",
		"Start empty"
	];
	a && !s.includes(o.method) && (o.method = "Import CSV");
	let c = N(ln(o)), l = N(""), u = N(""), d = M(() => U(c).method === "Find companies");
	function f(e, t) {
		if (!e?.connected || e.problem === "token" || !e.limits) return null;
		let n = e.limits.max_per_lookup;
		return {
			max_cost: Math.round(n * 1e6) * t / 1e6,
			max_per_lookup: n,
			calls: {
				lookups: t,
				checks: 0
			},
			budget_left: e.left,
			mock: e.mock
		};
	}
	let p = M(() => f(r().pricing, Number(U(c).maximum)));
	function m() {
		let e = r().pricing?.connected && r().pricing.problem !== "token";
		return r().owner ? e ? "Set all four spending limits on the treg screen before starting a paid run." : "Connect treg before using it to fill gaps." : e ? "Ask the owner to set the treg spending limits, or turn this off for a free search." : "Ask the owner to connect treg, or turn this off for a free search.";
	}
	let h = M(() => U(c).method === "Import CSV" || U(c).method === "Paste rows"), g = [{
		value: "companies",
		label: "Companies"
	}, {
		value: "people",
		label: "People"
	}];
	async function _() {
		if (a) return a;
		if (!U(c).tableId) {
			let e = await r().api.tableCreated({
				name: U(c).name,
				kind: U(d) ? "companies" : U(c).kind
			});
			U(c).tableId = e.id, U(h) && (r().drafts.create[e.id] = U(c), r().drafts.create[0] === U(c) && delete r().drafts.create[0], r().route === i && r().attachImport(e.id));
		}
		return U(c).tableId;
	}
	function v(e) {
		r().drafts.create[a] === U(c) && delete r().drafts.create[a], r().drafts.create[e] === U(c) && delete r().drafts.create[e], r().route === i ? a ? r().back({
			screen: "table",
			table: e
		}) : r().open({
			screen: "table",
			table: e
		}, !0) : r().refresh();
	}
	function y(e, t) {
		P(u, e, !0), P(l, t, !0), H().then(() => {
			r().route === i && Q(e);
		});
	}
	let b = "Could not check whether the search started. Check its status before retrying.";
	async function x() {
		U(c).checkRun = !0;
		try {
			let { items: e } = await r().api.listRuns({ table_id: U(c).tableId }), t = e.some((e) => e.id > U(c).previousRun && e.kind === "company_search" && e.description === U(c).description.trim() && e.total === Number(U(c).maximum));
			return !U(c).startError && t ? (v(U(c).tableId), !0) : (U(c).previousRun = Math.max(U(c).previousRun, ...e.map((e) => e.id)), U(c).checkRun = !1, U(c).startError || e.some((e) => e.state === "running" || e.state === "paused") ? (y("description", U(c).startError || "This table already has a run in progress. Stop it or wait for it to finish."), !0) : !1);
		} catch (e) {
			return e instanceof Fo && e.message === "That table no longer exists." ? (U(c).tableId = 0, U(c).checkRun = !1, y("new-name", e.message)) : P(l, b), !0;
		}
	}
	async function S() {
		if (!r().busy) {
			r().busy = "check";
			try {
				await x() || y("description", "No search started. Review the description and try again.");
			} finally {
				r().busy = "";
			}
		}
	}
	async function C(e) {
		if (e.preventDefault(), r().busy || U(h) || U(c).checkRun) return;
		P(l, ""), P(u, "");
		let t = U(c).name.trim(), n = U(c).description.trim(), o = Number(U(c).maximum);
		if (!a && !t) return y("new-name", "Enter a table name.");
		if (Array.from(t).length > 200) return y("new-name", "Use 200 characters or fewer for the table name.");
		if (U(d)) {
			if (!n) return y("description", "Describe the companies to find.");
			if (Array.from(n).length > 1e3) return y("description", "Use 1,000 characters or fewer for the description.");
			if (!Number.isInteger(o) || o < 1 || o > 100) return y("maximum", "Ask for 1 to 100 companies per run.");
		}
		let s = "";
		for (; r().route === i;) {
			let e = U(d) && U(c).tryTreg, a = e ? U(p)?.max_cost ?? 0 : 0;
			if (e && !U(p)) return y("try-treg", m());
			let l = e && U(p) ? uu(U(p)) + pu("company_search", !0, U(p).mock) : "No treg cost.";
			if (U(d) && !await r().confirm("Find companies for “" + t + "”?", s + n + " · Up to " + o + " companies. Pana uses your research allowance. " + l, e ? du(a) : "Find " + o + " " + (o === 1 ? "company" : "companies"), !1) || r().route !== i || r().busy) return;
			r().busy = "create";
			try {
				let t = await _();
				U(d) && await r().api.companySearchStarted({
					table_id: t,
					description: n,
					max_rows: o,
					try_treg: e,
					expected_cost: a
				}, r().me?.role), v(t);
				return;
			} catch (t) {
				if (e && t instanceof Fo && t.message === "The cost changed. Check the confirmation again.") {
					if (await r().refresh(), r().problem) return;
					s = "The cost changed. ";
					continue;
				}
				if (U(d) && U(c).tableId && (U(c).startError = t instanceof Fo ? t.message : "", await x())) return;
				y(U(c).tableId ? "description" : "new-name", Zs(t, "Couldn't save. Check your connection and try again."));
			} finally {
				r().busy = "", await H();
			}
			return;
		}
	}
	var w = Vd(), T = I(w), E = L(T, !0), D = R(T, 2), ee = F(D), te = R(F(ee), 2);
	Y(te, 20, () => s, (e) => e, (e, t) => {
		var i = Pd(), o = F(i);
		fo(o);
		var s, d = R(o, 2), f = L(F(d), !0);
		A(d), A(i), z(() => {
			o.disabled = !!r().busy || !!U(c).result || !!U(c).tableId && !a, s !== (s = t) && (o.value = (o.__value = s) ?? ""), q(f, t);
		}), W("change", o, () => {
			P(l, ""), P(u, "");
		}), So(n, [], o, () => U(c).method, (e) => U(c).method = e), K(e, i);
	}), A(te), A(ee);
	var ne = R(ee, 2), re = (e) => {
		var t = Fd(), n = I(t);
		{
			let e = M(() => !!U(c).tableId || !!r().busy), t = M(() => U(u) === "new-name" ? U(l) : "");
			$(n, {
				id: "new-name",
				label: "Table name",
				placeholder: "Hospital software",
				get disabled() {
					return U(e);
				},
				get error() {
					return U(t);
				},
				get value() {
					return U(c).name;
				},
				set value(e) {
					U(c).name = e;
				}
			});
		}
		var i = R(n, 2), a = (e) => {
			{
				let t = M(() => !!U(c).tableId || !!r().busy);
				$(e, {
					id: "kind",
					label: "Table type",
					get options() {
						return g;
					},
					get disabled() {
						return U(t);
					},
					get value() {
						return U(c).kind;
					},
					set value(e) {
						U(c).kind = e;
					}
				});
			}
		};
		J(i, (e) => {
			U(d) || e(a);
		}), K(e, t);
	};
	J(ne, (e) => {
		a || e(re);
	});
	var ie = R(ne, 2), ae = (e) => {
		var t = Ld(), n = I(t);
		{
			let e = M(() => !!r().busy || U(c).checkRun), t = M(() => U(u) === "description" ? U(l) : "");
			$(n, {
				id: "description",
				label: "Companies to find",
				kind: "textarea",
				placeholder: "Hospital software companies in Texas and Mexico",
				get disabled() {
					return U(e);
				},
				get error() {
					return U(t);
				},
				get value() {
					return U(c).description;
				},
				set value(e) {
					U(c).description = e;
				}
			});
		}
		var i = R(n, 2);
		{
			let e = M(() => !!r().busy || U(c).checkRun), t = M(() => U(u) === "maximum" ? U(l) : "");
			$(i, {
				id: "maximum",
				label: "Maximum companies",
				hint: "1 to 100 per run. Try 5 first.",
				kind: "number",
				get disabled() {
					return U(e);
				},
				get error() {
					return U(t);
				},
				get value() {
					return U(c).maximum;
				},
				set value(e) {
					U(c).maximum = e;
				}
			});
		}
		var a = R(i, 2);
		{
			let e = M(() => !!r().busy || U(c).checkRun), t = M(() => U(c).tryTreg && !U(p) && U(u) === "try-treg" ? U(l) : "");
			Xl(a, {
				get status() {
					return r().pricing;
				},
				get owner() {
					return r().owner;
				},
				get disabled() {
					return U(e);
				},
				get error() {
					return U(t);
				},
				get checked() {
					return U(c).tryTreg;
				},
				set checked(e) {
					U(c).tryTreg = e;
				}
			});
		}
		var o = R(a, 2), s = (e) => {
			var t = Id(), n = L(t, !0);
			z((e) => q(n, e), [() => uu(U(p))]), K(e, t);
		}, d = M(() => U(c).tryTreg && U(p) && Number.isInteger(Number(U(c).maximum)) && Number(U(c).maximum) > 0 && Number(U(c).maximum) <= 100);
		J(o, (e) => {
			U(d) && e(s);
		}), K(e, t);
	};
	J(ie, (e) => {
		U(d) && e(ae);
	});
	var oe = R(ie, 2), se = (e) => {
		var t = da();
		ba(I(t), () => U(c).method, (e) => {
			Nd(e, {
				get store() {
					return r();
				},
				ensureTable: _,
				done: v,
				fail: y,
				get draft() {
					return U(c);
				},
				set draft(e) {
					P(c, e, !0);
				}
			});
		}), K(e, t);
	}, ce = (e) => {
		var t = Fd(), n = I(t), i = (e) => {
			var t = Rd(), n = R(I(t), 2);
			z(() => n.disabled = !!r().busy), W("click", n, () => {
				U(c).tableId = 0, U(c).checkRun = !1, P(u, ""), P(l, "");
			}), K(e, t);
		};
		J(n, (e) => {
			U(c).tableId && !U(c).checkRun && e(i);
		});
		var a = R(n, 2), o = (e) => {
			var t = zd(), n = I(t), i = L(n, !0), a = R(n, 2), o = L(a, !0);
			z(() => {
				q(i, U(l) || b), a.disabled = !!r().busy, X(a, "aria-busy", r().busy === "check"), q(o, r().busy === "check" ? "Checking…" : "Check search status");
			}), W("click", a, S), K(e, t);
		}, s = (e) => {
			var t = Bd(), n = F(t), i = L(n, !0);
			A(t), z(() => {
				n.disabled = !!r().busy, X(n, "aria-busy", !!r().busy), q(i, r().busy ? "Saving…" : U(d) ? "Find companies" : "Create table");
			}), K(e, t);
		};
		J(a, (e) => {
			U(c).checkRun ? e(o) : e(s, -1);
		}), K(e, t);
	};
	J(oe, (e) => {
		U(h) ? e(se) : e(ce, -1);
	}), A(D), z(() => q(E, a ? "Import into " + r().table?.name : "New table")), $i("submit", D, C), K(e, w), $e();
}
ea(["change", "click"]);
// com.juanelojga.leads/ui/src/screens/Filters.svelte
var Ud = G("<span> </span>"), Wd = G("<span> <!></span>"), Gd = G("<div class=\"toolbar secondary\"><!> <!> <!> <button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Clear filters</button></div>"), Kd = G("<div class=\"stack\"><!> <!> <!> <button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\"></button></div>"), qd = G("<button type=\"button\" class=\"pana-button pana-button--secondary\">Add filter</button>"), Jd = G("<div class=\"search\"><!> <button type=\"button\" class=\"pana-button pana-button--secondary\" id=\"filters\" aria-haspopup=\"dialog\"><!>Filters and sort</button></div> <!> <dialog id=\"filters-sheet\" class=\"pana-bottom-sheet\" aria-label=\"Filters and sort\" data-height=\"hug\" data-purpose=\"form\"><div class=\"pana-bottom-sheet__panel\"><div class=\"pana-bottom-sheet__handle\" aria-hidden=\"true\"></div> <div class=\"pana-bottom-sheet__header\"><h3 class=\"pana-bottom-sheet__title\">Filters and sort</h3> <button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button pana-bottom-sheet__close\" aria-label=\"Close\" data-sheet-close=\"\"><!></button></div> <div class=\"pana-bottom-sheet__body\"><div class=\"stack\"><!> <!> <!> <!></div> <div class=\"pana-bottom-sheet__footer\"><button type=\"button\" class=\"pana-button pana-button--primary\">Apply filters and sort</button> <button type=\"button\" class=\"pana-button pana-button--secondary\" data-sheet-close=\"\">Cancel</button></div></div></div></dialog>", 1);
function Yd(e, t) {
	j(t, !0);
	let n = Z(t, "store", 7), r, i = n().route.table, a = N(ln({
		filters: [],
		sort: "",
		direction: "asc"
	})), o = M(() => n().view), s = M(() => n().columns.filter((e) => !e.draft || e.type === "work_email").map((e) => ({
		value: String(e.id),
		label: e.name + (e.draft ? " (draft)" : "")
	}))), c = M(() => n().table?.kind === "people" ? [
		...U(s),
		{
			value: "0",
			label: "Approval"
		},
		{
			value: "-1",
			label: "Do not contact"
		}
	] : U(s)), l = Object.entries(us).map(([e, t]) => ({
		value: e,
		label: t
	})), u = [{
		value: "true",
		label: "Yes"
	}, {
		value: "false",
		label: "No"
	}], d = Cs([
		...Ss,
		"contains",
		"state_is"
	]), f = (e) => n().columns.some((t) => t.id === e && t.type === "work_email") ? [{
		value: "email_status_is",
		label: "Email status is"
	}, ...d] : d, p = Object.entries($s).map(([e, t]) => ({
		value: e,
		label: t
	})), m = (e) => U(c).find((t) => t.value === String(e))?.label ?? "";
	async function h() {
		let e = n().drafts.filters[i];
		P(a, e ?? {
			filters: He(U(o).filters),
			sort: U(o).sort,
			direction: U(o).direction
		}, !0), U(a).filters = U(a).filters.filter((e) => U(c).some((t) => t.value === String(e.column_id))), U(s).some((e) => e.value === U(a).sort) || (U(a).sort = ""), n().drafts.filters[i] = U(a), await H(), window.PanaSheet ? window.PanaSheet.open(r) : r.showModal();
	}
	function g() {
		n().changeView(He(U(a))), delete n().drafts.filters[i], window.PanaSheet ? window.PanaSheet.close(r) : r.close();
	}
	var _ = Jd(), v = I(_), y = F(v);
	$(y, {
		id: "search",
		label: "Search rows",
		kind: "search",
		placeholder: "Search all columns",
		get value() {
			return U(o).search;
		},
		onchange: (e) => n().changeView({ search: e }, 180)
	});
	var b = R(y, 2);
	xl(F(b), { name: "filter-horizontal" }), Ce(), A(b), A(v);
	var x = R(v, 2), S = (e) => {
		var t = Gd(), r = F(t), a = (e) => {
			var t = Ud(), n = L(t);
			z(() => q(n, `“${U(o).search ?? ""}”`)), K(e, t);
		};
		J(r, (e) => {
			U(o).search && e(a);
		});
		var s = R(r, 2);
		Y(s, 17, () => U(o).filters, ka, (e, t) => {
			var n = Wd(), r = F(n), i = R(r), a = (e) => {
				var n = ua();
				z((e) => q(n, `· ${e ?? ""}`), [() => l.find((e) => e.value === U(t).value)?.label]), K(e, n);
			}, o = (e) => {
				var n = ua();
				z(() => q(n, `· ${U(t).value === "true" ? "Yes" : "No"}`)), K(e, n);
			}, s = (e) => {
				var n = ua();
				z((e) => q(n, `· ${e ?? ""}`), [() => ms.find((e) => e.value === U(t).value)?.label]), K(e, n);
			}, c = (e) => {
				var n = ua();
				z((e) => q(n, `${e ?? ""}
          ${U(t).value ?? ""}`), [() => U(t).op.replaceAll("_", " ")]), K(e, n);
			};
			J(i, (e) => {
				U(t).op === "approval_is" ? e(a) : U(t).op === "blocked_is" ? e(o, 1) : U(t).op === "email_status_is" ? e(s, 2) : e(c, -1);
			}), A(n), z((e) => q(r, `${e ?? ""} `), [() => m(U(t).column_id)]), K(e, n);
		});
		var c = R(s, 2), u = (e) => {
			var t = Ud(), n = L(t);
			z((e) => q(n, `${e ?? ""} · ${U(o).direction === "asc" ? "Ascending" : "Descending"}`), [() => m(U(o).sort)]), K(e, t);
		};
		J(c, (e) => {
			U(o).sort && e(u);
		});
		var d = R(c, 2);
		A(t), W("click", d, () => {
			delete n().drafts.filters[i], n().changeView(qs());
		}), K(e, t);
	};
	J(x, (e) => {
		(U(o).filters.length || U(o).sort || U(o).search) && e(S);
	});
	var C = R(x, 2), w = F(C), T = R(F(w), 2), E = R(F(T), 2);
	xl(F(E), { name: "cancel-01" }), A(E), A(T);
	var D = R(T, 2), ee = F(D), te = F(ee);
	Y(te, 17, () => U(a).filters, ka, (e, t, n) => {
		var r = Kd(), i = F(r);
		{
			let e = M(() => String(U(t).column_id));
			$(i, {
				id: `filter-${n}`,
				label: `Column ${n + 1}`,
				get options() {
					return U(c);
				},
				get value() {
					return U(e);
				},
				onchange: (e) => {
					U(t).column_id = Number(e), e === "0" ? (U(t).op = "approval_is", U(t).value = "pending") : e === "-1" ? (U(t).op = "blocked_is", U(t).value = "true") : [
						"approval_is",
						"blocked_is",
						"email_status_is"
					].includes(U(t).op) && (U(t).op = "is", U(t).value = "");
				}
			});
		}
		var o = R(i, 2), s = (e) => {
			{
				let r = M(() => f(U(t).column_id));
				$(e, {
					id: `operation-${n}`,
					label: `Condition ${n + 1}`,
					get options() {
						return U(r);
					},
					onchange: (e) => U(t).value = e === "state_is" ? "done" : e === "email_status_is" ? "missing" : "",
					get value() {
						return U(t).op;
					},
					set value(e) {
						U(t).op = e;
					}
				});
			}
		};
		J(o, (e) => {
			U(t).column_id > 0 && e(s);
		});
		var d = R(o, 2), m = (e) => {
			{
				let r = M(() => U(t).op === "approval_is" ? l : U(t).op === "blocked_is" ? u : U(t).op === "state_is" ? p : U(t).op === "email_status_is" ? ms : void 0);
				$(e, {
					id: `filter-value-${n}`,
					label: `Value ${n + 1}`,
					get options() {
						return U(r);
					},
					get value() {
						return U(t).value;
					},
					set value(e) {
						U(t).value = e;
					}
				});
			}
		}, h = M(() => !["is_empty", "is_not_empty"].includes(U(t).op));
		J(d, (e) => {
			U(h) && e(m);
		});
		var g = R(d, 2);
		g.textContent = `Remove filter ${n + 1}`, A(r), W("click", g, () => U(a).filters.splice(n, 1)), K(e, r);
	});
	var ne = R(te, 2), re = (e) => {
		var t = qd();
		W("click", t, () => U(a).filters.push({
			column_id: Number(U(s)[0].value),
			op: "is",
			value: ""
		})), K(e, t);
	};
	J(ne, (e) => {
		U(a).filters.length < 10 && e(re);
	});
	var ie = R(ne, 2);
	{
		let e = M(() => [{
			value: "",
			label: "Table order"
		}, ...U(s)]);
		$(ie, {
			id: "sort",
			label: "Sort by",
			get options() {
				return U(e);
			},
			get value() {
				return U(a).sort;
			},
			set value(e) {
				U(a).sort = e;
			}
		});
	}
	var ae = R(ie, 2), oe = (e) => {
		$(e, {
			id: "direction",
			label: "Direction",
			options: [{
				value: "asc",
				label: "Ascending"
			}, {
				value: "desc",
				label: "Descending"
			}],
			get value() {
				return U(a).direction;
			},
			set value(e) {
				U(a).direction = e;
			}
		});
	};
	J(ae, (e) => {
		U(a).sort && e(oe);
	}), A(ee);
	var se = R(ee, 2), ce = F(se), le = R(ce, 2);
	A(se), A(D), A(w), A(C), Wa(C, (e) => Go?.(e)), Oo(C, (e) => r = e, () => r), W("click", b, h), W("click", ce, g), W("click", le, () => {
		delete n().drafts.filters[i];
	}), K(e, _), $e();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/RunSetup.svelte
var Xd = G("<p> </p>"), Zd = G("<p>No rows need this column right now.</p>"), Qd = G("<strong> </strong> <p class=\"secondary\"> </p> <!> <!>", 1), $d = G("<button type=\"button\" class=\"pana-button pana-button--secondary\">Retry preview</button>"), ef = G("<div class=\"toolbar\"><p role=\"alert\"> </p> <!></div>"), tf = G("<div class=\"fields\"><!> <!></div> <p class=\"secondary\"> </p> <div class=\"pana-checkbox-input\"><label class=\"pana-checkbox-input__row\"><input type=\"checkbox\" class=\"pana-checkbox\" aria-label=\"Redo\" aria-describedby=\"redo-note\"/> <span class=\"pana-checkbox-input__labels\"><span class=\"pana-checkbox-input__label\">Redo</span> <span class=\"pana-checkbox-input__description\" id=\"redo-note\">Replace previous answers. Keep manual changes.</span></span></label></div> <div class=\"heading\"><div role=\"status\" aria-label=\"Rows to research\"><!></div> <button type=\"button\" id=\"review-run\" class=\"pana-button pana-button--primary\"> </button></div> <!>", 1), nf = G("<p>Add a research column to run it here. You can test a draft from Columns.</p>"), rf = G("<section class=\"stack setup\" id=\"run-setup\" aria-label=\"Run research\"><!></section>");
function af(e, t) {
	j(t, !0);
	let n = Z(t, "store", 7), r = n().route, i = r.table;
	n().drafts.runs[i] ??= {
		selected: "",
		scope: "test",
		redo: !1
	};
	let a = n().drafts.runs[i], o = N(void 0), s = N(""), c = N(0), l = Promise.resolve(), u = M(() => n().columns.filter((e) => !e.draft && ys(e.type))), d = M(() => U(u).find((e) => String(e.id) === a.selected) ?? U(u)[0]), f = M(() => n().selectedIds), p = M(() => ({
		column_id: U(d)?.id,
		scope: a.scope,
		redo: a.redo,
		row_ids: a.scope === "selected" ? JSON.stringify(U(f)) : "[]"
	}));
	cr(() => {
		let e = U(p);
		if (n().page, U(c), P(o, void 0), P(s, ""), !U(d) || n().changing || n().running || n().problem) return;
		if (a.scope === "selected" && !U(f).length) {
			P(s, "Choose at least one row.");
			return;
		}
		let t = !1;
		return l = l.then(async () => {
			if (!t) try {
				let r = await n().api.runPreview(e);
				t || P(o, r);
			} catch (e) {
				t || P(s, Zs(e, "Couldn't preview the run. No run started. Your choices are saved."), !0);
			}
		}), () => {
			t = !0;
		};
	});
	async function m() {
		if (U(o)?.rows && !n().busy) {
			P(s, "");
			try {
				if (await mu(n(), U(p), U(o))) {
					if (delete n().drafts.runs[i], n().route !== r) return;
					n().view.runOpen = !1, await H(), n().route === r && Q(n().running ? "progress-" + n().running.id : "run-toggle");
				}
			} catch (e) {
				P(s, Zs(e, "Couldn't finish the review. No run started. Choose Review run to try again."), !0);
			}
		}
	}
	var h = rf(), g = F(h), _ = (e) => {
		var t = tf(), r = I(t), i = F(r);
		{
			let e = M(() => String(U(d).id)), t = M(() => U(u).map((e) => ({
				value: String(e.id),
				label: e.name
			}))), r = M(() => !!n().busy);
			$(i, {
				id: "run-column",
				label: "Column to run",
				get value() {
					return U(e);
				},
				onchange: (e) => a.selected = e,
				get options() {
					return U(t);
				},
				get disabled() {
					return U(r);
				}
			});
		}
		var l = R(i, 2);
		{
			let e = M(() => !!n().busy), t = M(() => [
				{
					value: "test",
					label: "5 test rows"
				},
				{
					value: "selected",
					label: "Selected rows (" + U(f).length + ")"
				},
				{
					value: "all",
					label: "All rows"
				}
			]);
			$(l, {
				id: "scope",
				label: "Scope",
				get disabled() {
					return U(e);
				},
				get options() {
					return U(t);
				},
				get value() {
					return a.scope;
				},
				set value(e) {
					a.scope = e;
				}
			});
		}
		A(r);
		var p = R(r, 2), h = L(p, !0), g = R(p, 2), _ = F(g), v = F(_);
		fo(v), Ce(2), A(_), A(g);
		var y = R(g, 2), b = F(y), x = F(b), S = (e) => {
			var t = Qd(), n = I(t), r = L(n), i = R(n, 2), a = L(i, !0), s = R(i, 2), c = (e) => {
				var t = Xd(), n = L(t, !0);
				z((e) => q(n, e), [() => uu(U(o))]), K(e, t);
			};
			J(s, (e) => {
				(U(o).max_cost || U(o).unpaid || U(d).type === "message_draft") && e(c);
			});
			var l = R(s, 2), u = (e) => {
				K(e, Zd());
			};
			J(l, (e) => {
				U(o).rows || e(u);
			}), z((e, t) => {
				q(r, `${e ?? ""} to run`), q(a, t);
			}, [() => Qs(U(o).rows), () => su(U(o))]), K(e, t);
		}, C = (e) => {
			K(e, ua("Counting rows…"));
		};
		J(x, (e) => {
			U(o) ? e(S) : !U(s) && !n().problem && e(C, 1);
		}), A(b);
		var w = R(b, 2), T = L(w, !0);
		A(y);
		var E = R(y, 2), D = (e) => {
			var t = ef(), n = F(t), r = L(n, !0), i = R(n, 2), l = (e) => {
				var t = $d();
				W("click", t, () => an(c)), K(e, t);
			};
			J(i, (e) => {
				!U(o) && (a.scope !== "selected" || U(f).length) && e(l);
			}), A(t), z(() => q(r, U(s))), K(e, t);
		};
		J(E, (e) => {
			U(s) && e(D);
		}), z((e) => {
			q(h, e), v.disabled = !!n().busy, X(b, "aria-busy", !U(o) && !U(s) && !n().problem), X(w, "aria-busy", n().busy === "run"), w.disabled = !!n().busy || !!n().problem || !U(o)?.rows, q(T, n().busy === "run" ? "Starting…" : "Review run");
		}, [() => lu(U(d))]), Co(v, () => a.redo, (e) => a.redo = e), W("click", w, m), K(e, t);
	}, v = (e) => {
		K(e, nf());
	};
	J(g, (e) => {
		U(d) ? e(_) : e(v, -1);
	}), A(h), K(e, h), $e();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/Columns.svelte
var of = G("<p role=\"alert\"> </p>"), sf = G("<li class=\"pana-list__item\"><span class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\">Draft</span></span> <span class=\"pana-list__end\"><button type=\"button\" id=\"edit-local\" class=\"pana-button pana-button--ghost pana-button--sm\">Edit</button></span></li>"), cf = G("<button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\">Edit</button>"), lf = G("<button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\"> </button> <button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button\"><!></button> <button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button\"><!></button>", 1), uf = G("<li class=\"pana-list__item\"><span class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> </span></span> <span class=\"pana-list__end\"><!> <!></span></li>"), df = G("<details class=\"panel\"><summary id=\"columns\" class=\"pana-button pana-button--secondary pana-button--sm\">Columns <!></summary> <div class=\"column-list\"><!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Columns\"><!> <!></ul></div></details>");
function ff(e, t) {
	j(t, !0);
	let n = Z(t, "store", 7), r = M(() => n().drafts.columns[Fs(n().route.table)]), i = N(""), a = M(() => n().columns.filter((e) => !e.draft));
	async function o(e, t) {
		if (!(n().viewer || n().busy || e.position + t < 1 || e.position + t > U(a).length)) {
			P(i, ""), n().busy = "move";
			try {
				t ? await n().api.columnMoved({
					id: e.id,
					position: e.position + t
				}) : await n().api.columnHidden({
					id: e.id,
					hidden: !e.hidden
				}), await n().refresh();
			} catch (e) {
				P(i, Zs(e, "Couldn't update this column. Try again."), !0);
			} finally {
				n().busy = "";
			}
		}
	}
	var s = df(), c = F(s);
	xl(R(F(c)), { name: "arrow-down-01" }), A(c);
	var l = R(c, 2), u = F(l), d = (e) => {
		var t = of(), n = L(t, !0);
		z(() => q(n, U(i))), K(e, t);
	};
	J(u, (e) => {
		U(i) && e(d);
	});
	var f = R(u, 2), p = F(f), m = (e) => {
		let t = M(() => U(r).name.trim() || "Untitled column");
		var i = sf(), a = F(i), o = L(F(a), !0);
		Ce(2), A(a);
		var s = L(R(a, 2));
		A(i), z(() => {
			q(o, U(t)), s.disabled = n().viewer, X(s, "aria-label", `Edit ${U(t) ?? ""}`);
		}), W("click", s, () => n().open({
			screen: "column",
			table: n().route.table
		})), K(e, i);
	};
	J(p, (e) => {
		U(r) && (U(r).name || U(r).type !== "text") && e(m);
	}), Y(R(p, 2), 17, () => n().columns, (e) => e.id, (e, t) => {
		var r = uf(), i = F(r), s = F(i), c = L(s, !0), l = L(R(s, 2), !0);
		A(i);
		var u = R(i, 2), d = F(u), f = (e) => {
			var r = cf();
			z(() => {
				r.disabled = n().viewer, X(r, "id", `edit-column-${U(t).id ?? ""}`), X(r, "aria-label", `Edit ${U(t).name ?? ""}`);
			}), W("click", r, () => n().open({
				screen: "column",
				table: n().route.table,
				column: U(t).id
			})), K(e, r);
		};
		J(d, (e) => {
			U(t).builtin || e(f);
		});
		var p = R(d, 2), m = (e) => {
			var r = lf(), i = I(r), s = L(i, !0), c = R(i, 2);
			xl(F(c), { name: "arrow-up-01" }), A(c);
			var l = R(c, 2);
			xl(F(l), { name: "arrow-down-01" }), A(l), z(() => {
				i.disabled = n().viewer, X(i, "aria-label", `${U(t).hidden ? "Show" : "Hide"} ${U(t).name ?? ""}`), X(i, "aria-disabled", n().viewer || !!n().busy), q(s, U(t).hidden ? "Show" : "Hide"), c.disabled = n().viewer, X(c, "aria-label", `Move ${U(t).name ?? ""} earlier`), X(c, "aria-disabled", n().viewer || U(t).position === 1 || !!n().busy), l.disabled = n().viewer, X(l, "aria-label", `Move ${U(t).name ?? ""} later`), X(l, "aria-disabled", n().viewer || U(t).position === U(a).length || !!n().busy);
			}), W("click", i, () => o(U(t), 0)), W("click", c, () => o(U(t), -1)), W("click", l, () => o(U(t), 1)), K(e, r);
		};
		J(p, (e) => {
			U(t).draft || e(m);
		}), A(u), A(r), z(() => {
			q(c, U(t).name), q(l, U(t).draft ? "Draft" : U(t).hidden ? "Hidden" : "Visible");
		}), K(e, r);
	}), A(f), A(l), A(s), ko("open", "toggle", s, (e) => n().view.columnsOpen = e, () => n().view.columnsOpen), K(e, s), $e();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/lib/BulkApproval.svelte
var pf = G("<span id=\"no-verified\" class=\"secondary\"> </span>"), mf = G("<p role=\"alert\"> </p>"), hf = G("<button type=\"button\" id=\"approve-selected\" class=\"pana-button pana-button--primary pana-button--sm\"> </button> <!> <!>", 1);
function gf(e, t) {
	j(t, !0);
	let n = Z(t, "store", 7), r = N(""), i = (e) => e + (e === 1 ? " person" : " people"), a = (e) => e.length ? " " + e.reduce((e, t) => e + t.count, 0) + " left out · " + e.map(({ reason: e, count: t }) => t + " " + e).join(" · ") + "." : "", o = M(() => {
		let e = [], r = 0, i = !1, a = !1, o = n().columns.find((e) => e.type === "message_draft");
		for (let s of n().view.selected) {
			let c = t.email && s.cells[t.email.id], l = o && s.cells[o.id], u = s.blocked ? "Do not contact" : s.approval === "approved" ? "Already approved" : cs(l) ? "Message in progress" : !c?.value || c.email_status !== "verified" ? "Email is not Verified" : "";
			if (u) {
				let t = e.find((e) => e.reason === u);
				t ? t.count++ : e.push({
					reason: u,
					count: 1
				});
			} else r++, o && n().hasUnsavedEdit(s.id, o.id, l?.value ?? "") && (a = !0), t.email && c && n().hasUnsavedEdit(s.id, t.email.id, c.value) && (i = !0);
		}
		return {
			eligible: r,
			counts: e,
			unsaved: i,
			unsavedMessage: a
		};
	}), s = M(() => U(o).unsavedMessage ? "Save or cancel the message edits on selected rows before approving." : U(o).unsaved ? "Save or cancel the email edits on selected rows before approving." : U(o).eligible ? "" : "Nobody can be approved." + a(U(o).counts));
	async function c() {
		if (n().busy || n().changing || U(s) || n().decision) return;
		let e = n().route, t = n().table, c = Bc(n().view.selected), l = U(o).eligible;
		if (P(r, ""), await n().confirm("Approve " + l + " Verified " + (l === 1 ? "person?" : "people?"), "Of " + i(n().view.selected.length) + " selected in “" + t.name + "”, " + l + " will be approved." + a(U(o).counts), "Approve " + i(l), !1) && n().route === e && !n().busy) {
			if (n().changing || c !== Bc(n().view.selected)) P(r, "The selection changed. Review the rows and try again.");
			else {
				n().busy = "approve-selected";
				try {
					let r = await n().api.peopleApproved({
						table_id: t.id,
						row_ids: c
					});
					if (n().route !== e) return;
					n().view.selected = [], n().notice = "Approved " + i(r.approved) + "." + a(r.left_out);
				} catch (e) {
					P(r, Zs(e, "Couldn't confirm approval. Check the rows before trying again."), !0);
				} finally {
					n().route === e && await n().refresh(), n().busy = "", await H(), n().route === e && Q(n().view.selected.length ? "approve-selected" : "screen-heading");
				}
			}
		}
	}
	var l = hf(), u = I(l), d = L(u, !0), f = R(u, 2), p = (e) => {
		var t = pf(), n = L(t, !0);
		z(() => q(n, U(s))), K(e, t);
	};
	J(f, (e) => {
		U(s) && e(p);
	});
	var m = R(f, 2), h = (e) => {
		var t = mf(), n = L(t, !0);
		z(() => q(n, U(r))), K(e, t);
	};
	J(m, (e) => {
		U(r) && e(h);
	}), z(() => {
		u.disabled = !!U(s) || !!n().busy || n().changing || !!n().problem, X(u, "aria-busy", n().busy === "approve-selected"), X(u, "aria-describedby", U(s) ? "no-verified" : void 0), q(d, n().busy === "approve-selected" ? "Approving…" : "Approve Verified");
	}), W("click", u, c), K(e, l), $e();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/lib/csv.ts
function _f(e) {
	return e.map((e) => /[",\r\n]/.test(e) ? "\"" + e.replaceAll("\"", "\"\"") + "\"" : e).join(",") + "\r\n";
}
async function vf(e, t, n, r, i) {
	let a = [], o = 0, s = "";
	for (;;) {
		i.throwIfAborted();
		let { rows: c, columns: l, exported: u, left_out: d, next: f, revision: p } = await e.exportTable({
			table_id: String(t.id),
			scope: n,
			offset: String(o)
		});
		i.throwIfAborted();
		let m = JSON.stringify([
			l,
			u,
			d,
			p
		]);
		if (!s) s = m, a.push(_f(l));
		else if (m !== s) throw new Fo("The table changed during export. No file was created.");
		if (o += c.length, !l.length || !Number.isInteger(u) || u < 0 || !Number.isInteger(d) || d < 0 || c.some((e) => e.length !== l.length) || (f === void 0 ? o !== u : !p || !c.length || f !== o || o >= u)) throw new Fo("The export was incomplete. No file was created.");
		if (a.push(new Blob([c.map(_f).join("")])), r(o, u), f === void 0) {
			let e = t.name.replace(/[\\/:*?"<>|]/g, "-").slice(0, 90) + (n === "approved" ? "-approved" : "") + ".csv";
			return {
				file: new File(a, e, { type: "text/csv" }),
				exported: u,
				left_out: d
			};
		}
	}
}
// com.juanelojga.leads/ui/src/lib/Export.svelte
var yf = G("<p class=\"secondary\" id=\"draft-email-export\"> </p>"), bf = G("<div class=\"pana-progress-bar setup\"><div class=\"pana-progress-bar__header\"><span class=\"pana-progress-bar__label\" id=\"csv-progress\">Preparing CSV</span> <span class=\"pana-progress-bar__value\" aria-hidden=\"true\"> </span></div> <div class=\"pana-progress-bar__track-box\"><div class=\"pana-progress-bar__track\" role=\"progressbar\" aria-labelledby=\"csv-progress\" aria-valuemin=\"0\"><div class=\"pana-progress-bar__fill\"></div></div></div></div>"), xf = G("<div class=\"toolbar setup\"><p role=\"alert\"> </p> <button type=\"button\" id=\"retry-export\" class=\"pana-button pana-button--secondary pana-button--sm\">Retry export</button></div>"), Sf = G("<button type=\"button\" id=\"share-csv\" class=\"pana-button pana-button--primary\"> </button>"), Cf = G("<p role=\"alert\"> </p>"), wf = G("<p class=\"secondary\">If the download doesn’t open, use a browser or a computer.</p>"), Tf = G("<section id=\"csv-result\" class=\"stack setup\" aria-label=\"CSV export\"><p role=\"status\"> </p> <div class=\"toolbar\"><!> <a id=\"download-csv\" class=\"pana-button pana-button--secondary\">Download CSV</a> <button type=\"button\" class=\"pana-button pana-button--ghost\">Dismiss</button></div> <!></section>"), Ef = G("<button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\" id=\"export\"> <!></button> <!> <!>", 1);
function Df(e, t) {
	j(t, !0);
	let n = Z(t, "store", 7), r = M(() => n().table), i = M(() => n().columns.find((e) => e.type === "work_email" && e.draft)), a = M(() => n().busy === "export"), o = N(""), s = N("all"), c = N(ln({
		count: 0,
		total: 0
	})), l = N(void 0), u = N(!1), d = N(""), f = new AbortController();
	function p(e) {
		let t = [{
			label: "Full table",
			value: "all"
		}];
		U(r).kind === "people" && t.push({
			label: "Approved people",
			value: "approved"
		});
		let n = window.PanaMenu?.attach(e, t, (e) => void h(e === "approved" ? "approved" : "all"));
		return { destroy() {
			n?.close(), n?.el.remove();
		} };
	}
	function m() {
		U(l) && URL.revokeObjectURL(U(l).url), P(l, void 0), P(o, P(d, ""), !0);
	}
	Po(() => {
		f.abort(), m();
	}), cr(() => {
		U(l) && U(l).generation !== n().tableGeneration && (document.activeElement?.closest("#csv-result") && Q(n().busy || U(u) || n().problem ? "screen-heading" : "export"), m());
	}), ur(() => {
		n().problem && document.activeElement?.id === "export" && Q();
	});
	async function h(e) {
		if (n().busy || n().decision || U(u)) return;
		m(), n().notice = "";
		let t = n().tableGeneration;
		P(s, e, !0);
		let i = n().route;
		P(c, {
			count: 0,
			total: 0
		}, !0), n().busy = "export";
		try {
			let { file: e, exported: a, left_out: u } = await vf(n().api, U(r), U(s), (e, t) => {
				P(c, {
					count: e,
					total: t
				}, !0);
			}, f.signal);
			if (n().route !== i || f.signal.aborted) return;
			if (t !== n().tableGeneration) {
				P(o, "The table refreshed during export. No file was created.");
				return;
			}
			let d = "Exported " + (U(r).kind === "people" ? a.toLocaleString() + (a === 1 ? " person" : " people") : a.toLocaleString() + (a === 1 ? " company" : " companies")) + ". " + u.toLocaleString() + " left out for Do not contact.", p = !1;
			try {
				p = !!navigator.share && !!navigator.canShare?.({ files: [e] });
			} catch {}
			P(l, {
				file: e,
				generation: t,
				url: URL.createObjectURL(e),
				summary: d,
				canShare: p
			});
		} catch (e) {
			f.signal.aborted || P(o, Zs(e, "Couldn't export the table. No file was created."), !0);
		} finally {
			n().busy = "", await H(), n().route === i && !f.signal.aborted && Q(U(l)?.canShare ? "share-csv" : U(l) ? "download-csv" : "retry-export");
		}
	}
	async function g() {
		if (!(!U(l)?.canShare || U(u) || n().busy)) {
			P(u, !0), P(d, "");
			try {
				await navigator.share({ files: [U(l).file] });
			} catch (e) {
				e instanceof DOMException && e.name === "AbortError" || P(d, "Couldn't share the file. Download the CSV or open this table in a browser.");
			} finally {
				P(u, !1);
			}
		}
	}
	var _ = Ef(), v = I(_), y = F(v);
	xl(R(y), { name: "arrow-down-01" }), A(v), Wa(v, (e) => p?.(e));
	var b = R(v, 2), x = (e) => {
		var t = yf(), n = L(t);
		z(() => q(n, `Save the ${U(i).name ?? ""} column to include its addresses in CSV files.`)), K(e, t);
	};
	J(b, (e) => {
		U(i) && e(x);
	});
	var S = R(b, 2), C = (e) => {
		var t = bf();
		let n;
		var r = F(t), i = L(R(F(r), 2));
		A(r);
		var a = L(R(r, 2));
		A(t), z(() => {
			n = Ja(t, "", n, { "--pana-progress": 100 * U(c).count / U(c).total + "%" }), q(i, `${U(c).count ?? ""} / ${U(c).total ?? ""}`), X(a, "aria-valuenow", U(c).count), X(a, "aria-valuemax", U(c).total);
		}), K(e, t);
	}, w = (e) => {
		var t = xf(), r = F(t), i = L(r, !0), a = R(r, 2);
		A(t), z(() => {
			q(i, U(o)), a.disabled = !!n().busy;
		}), W("click", a, () => h(U(s))), K(e, t);
	}, T = (e) => {
		var t = Tf(), n = F(t), r = L(n, !0), i = R(n, 2), a = F(i), o = (e) => {
			var t = Sf(), n = L(t, !0);
			z(() => {
				t.disabled = U(u), X(t, "aria-busy", U(u)), q(n, U(u) ? "Sharing…" : "Share CSV");
			}), W("click", t, g), K(e, t);
		};
		J(a, (e) => {
			U(l).canShare && e(o);
		});
		var s = R(a, 2), c = R(s, 2);
		A(i);
		var f = R(i, 2), p = (e) => {
			var t = Cf(), n = L(t, !0);
			z(() => q(n, U(d))), K(e, t);
		}, h = (e) => {
			K(e, wf());
		};
		J(f, (e) => {
			U(d) ? e(p) : U(l).canShare || e(h, 1);
		}), A(t), z(() => {
			q(r, U(l).summary), X(s, "download", U(l).file.name), X(s, "href", U(l).url);
		}), W("click", c, () => {
			m(), Q("export");
		}), K(e, t);
	};
	J(S, (e) => {
		U(a) && U(c).total ? e(C) : U(o) ? e(w, 1) : U(l) && e(T, 2);
	}), z(() => {
		X(v, "aria-describedby", U(i) ? "draft-email-export" : void 0), v.disabled = !!n().busy || U(u) || !!n().problem, X(v, "aria-busy", U(a)), q(y, `${U(a) ? "Exporting…" : "Export"} `);
	}), K(e, _), $e();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/Table.svelte
var Of = G("<span> </span>"), kf = G("<span class=\"email-cell\"><!><!></span>"), Af = G("<span class=\"value-preview svelte-1r13jjn\"> </span>"), jf = G("<span class=\"secondary\"> </span>"), Mf = G("<input type=\"checkbox\" class=\"pana-checkbox\"/>"), Nf = G("<span class=\"secondary\" id=\"viewer-notice\">You can view this table</span>"), Pf = G("<div class=\"toolbar\"><span class=\"pana-badge\"> </span> <!></div>"), Ff = G("<button id=\"linked-table\" class=\"cell-link\" type=\"button\"> </button>"), If = G("<p class=\"secondary\"> <!> <!></p>"), Lf = G("<li class=\"pana-list__item\"><div class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> </span> <span class=\"pana-list__description\"> </span> <!></div></li>"), Rf = G("<!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Run history\"></ul>", 1), zf = G("<details class=\"panel\"><summary class=\"pana-button pana-button--secondary pana-button--sm\" id=\"history\">Run history</summary> <!></details>"), Bf = G("<div class=\"toolbar\"><span role=\"status\"> </span> <!> <button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Clear selection</button> <button id=\"remove-rows\" type=\"button\" class=\"pana-button pana-button--destructive pana-button--sm\">Remove</button></div>"), Vf = G("<p role=\"alert\"> </p>"), Hf = G("<div class=\"pana-empty-state\" role=\"status\"><div class=\"pana-empty-state__text\"><h2 class=\"pana-empty-state__title\"> </h2> <p class=\"pana-empty-state__description\"> </p></div></div>"), Uf = G("<p role=\"status\">Results unavailable.</p>"), Wf = G("<th scope=\"col\" data-key=\"approval\" data-width=\"148px\">Approval</th>"), Gf = G("<th scope=\"col\" data-min-width=\"168\"><button type=\"button\" class=\"cell-link\"> <!></button></th>"), Kf = G("<th scope=\"col\" data-width=\"1fr\" data-key=\"open\">Row</th>"), qf = G("<span>Do not contact</span>"), Jf = G("<td><div class=\"email-cell\"><!> <!> <!></div></td>"), Yf = G("<button type=\"button\" class=\"cell-link\"><!></button> <!>", 1), Xf = G("<a class=\"pana-link pana-link--underline\" target=\"_blank\" rel=\"noopener noreferrer\">View profile</a>"), Zf = G("<button class=\"cell-link\" type=\"button\"> </button>"), Qf = G("<td><!></td>"), $f = G("<td><button type=\"button\" class=\"cell-link\"> </button></td>"), ep = G("<tr><td><!></td><!><!></tr>"), tp = G("<div class=\"pana-table-scroll grid\" id=\"grid\" role=\"region\"><table class=\"pana-table pana-table--hover\" data-pana-table=\"\"><thead><tr><th scope=\"col\" data-key=\"select\" data-width=\"48px\"><input type=\"checkbox\" class=\"pana-checkbox\" aria-label=\"Select all rows on this page\"/></th><!><!></tr></thead><tbody></tbody></table></div>"), np = G("<span class=\"toolbar\"><!><!></span>"), rp = G("<span class=\"pana-list__description\"> </span> <!>", 1), ip = G("<span class=\"pana-list__description\"> </span>"), ap = G("<span class=\"pana-list__description\"> <!></span>"), op = G("<li class=\"pana-list__item\"><span class=\"pana-list__start\"><!></span> <span class=\"record mobile-row\"><span class=\"pana-list__content\"><button type=\"button\" class=\"row-open\"><span class=\"pana-list__title\"> </span></button> <span class=\"mobile-details\"><!> <!> <!> <!></span></span> <!> <!></span></li>"), sp = G("<ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Rows\"></ul>"), cp = G("<nav class=\"pana-pagination\" aria-label=\"Pagination\" data-pana-pagination=\"\"><span class=\"pana-pagination__summary\"> </span> <span class=\"pana-pagination__controls\"><button type=\"button\" class=\"pana-pagination__step\" aria-label=\"Previous page\"><!></button> <input class=\"pana-pagination__input\" type=\"number\" min=\"1\" aria-label=\"Page\"/> <span class=\"pana-pagination__total\"> </span> <button type=\"button\" class=\"pana-pagination__step\" aria-label=\"Next page\"><!></button></span></nav>"), lp = G("<!> <!>", 1), up = G("<div class=\"heading\"><div><h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <!> <p class=\"secondary\"> </p> <!></div> <div class=\"toolbar\"><button type=\"button\" class=\"pana-button pana-button--secondary\" id=\"import\">Import</button> <button type=\"button\" class=\"pana-button pana-button--secondary\" id=\"add-column\">Add column</button> <button type=\"button\" class=\"pana-button pana-button--primary\" id=\"add-row\"><!>Add row</button></div></div> <!> <div class=\"stack\"><!> <div class=\"tools\"><button type=\"button\" id=\"run-toggle\" class=\"pana-button pana-button--secondary pana-button--sm\">Run <!></button> <!> <!> <!> <!></div> <!> <!> <!> <!></div>", 1);
function dp(e, t) {
	j(t, !0);
	let n = (e, t = d, n = d) => {
		let r = M(() => y(t(), n()));
		var i = da(), a = I(i), o = (e) => {
			var n = kf(), i = F(n);
			il(i, { get cell() {
				return t();
			} });
			var a = R(i), o = (e) => {
				var t = Of(), n = L(t, !0);
				z(() => q(n, U(r))), K(e, t);
			};
			J(a, (e) => {
				t()?.value && e(o);
			}), A(n), K(e, n);
		}, s = (e) => {
			var t = da(), i = I(t), a = (e) => {
				var t = Af(), n = L(t, !0);
				z(() => q(n, U(r))), K(e, t);
			}, o = (e) => {
				var t = ua();
				z(() => q(t, U(r))), K(e, t);
			};
			J(i, (e) => {
				n().type === "text" || n().type === "ai" || n().type === "formula" || n().type === "message_draft" ? e(a) : e(o, -1);
			}), K(e, t);
		}, c = (e) => {
			var t = jf(), n = L(t, !0);
			z(() => q(n, U(r))), K(e, t);
		};
		J(a, (e) => {
			n().type === "work_email" ? e(o) : t()?.state === "done" ? e(s, 1) : e(c, -1);
		}), K(e, i);
	}, r = (e, t = d) => {
		let n = M(() => t().cells[U(l).id]?.company_match);
		var r = da(), i = I(r), a = (e) => {
			var t = Of();
			let r;
			var i = L(t, !0);
			z(() => {
				r = Ka(t, 1, "pana-badge", null, r, { "pana-badge--warning": U(n) === "candidate" }), q(i, U(n) === "candidate" ? "Candidate" : "Confirmed match");
			}), K(e, t);
		};
		J(i, (e) => {
			U(n) && e(a);
		}), K(e, r);
	}, i = (e, n = d) => {
		var r = Mf();
		fo(r), z((e, n) => {
			X(r, "aria-label", `Select ${e ?? ""}`), r.disabled = t.store.viewer || t.store.changing || !!t.store.busy, mo(r, n);
		}, [() => hs(n(), U(l)), () => t.store.selectedIds.includes(n().id)]), W("change", r, (e) => S([n()], e.currentTarget)), K(e, r);
	}, a = M(() => t.store.table), o = M(() => t.store.view), s = M(() => t.store.page), c = M(() => t.store.columns.filter((e) => !e.hidden && !e.draft)), l = M(() => t.store.columns.find((e) => e.builtin === "name")), u = M(() => U(c).filter((e) => e.type === "find_people" || e.type === "fit_score" || e.type === "formula" || e.type === "ai" && e.id === t.store.runs[0]?.column_id)), f = M(() => t.store.columns.find((e) => e.type === "work_email")), p = M(() => t.store.columns.find((e) => e.builtin === "domain")), m = M(() => Math.ceil(U(s).matching / 100)), h = M(() => Math.floor(U(o).offset / 100) + 1), g = M(() => !!(U(o).search || U(o).filters.length)), _ = N(ln(window.innerWidth)), v = N(""), y = (e, t) => e?.state === "failed" && e.note ? "Failed · " + e.note : e?.state === "done" ? ks(e, t.type) : $s[e?.state ?? "empty"];
	function b(e, t) {
		let n = "Open " + hs(e, U(l));
		return t.id === U(l).id ? n : n + " · " + y(e.cells[t.id], t);
	}
	let x = M(() => U(s).items.filter((e) => t.store.selectedIds.includes(e.id)).length);
	function S(e, n) {
		let r = U(o).selected.filter((t) => !e.some((e) => e.id === t.id)), i = n.checked ? [...r, ...e] : r;
		if (i.length > 500 || t.store.busy || t.store.changing || t.store.decision) {
			let t = U(o).selected.length - r.length;
			n.checked = t === e.length, n.indeterminate = t > 0 && t < e.length, i.length > 500 && P(v, "Select up to 500 people at a time.");
		} else P(v, ""), U(o).selected = i;
	}
	function C(e) {
		t.store.changeView({
			sort: String(e.id),
			direction: U(o).sort === String(e.id) && U(o).direction === "asc" ? "desc" : "asc"
		});
	}
	function w(e) {
		let n = (e) => t.store.changeView({ offset: (e.detail.page - 1) * 100 });
		return e.addEventListener("pana-page", n), { destroy: () => e.removeEventListener("pana-page", n) };
	}
	async function T() {
		P(v, await Vc(t.store), !0);
	}
	var E = up(), D = I(E), ee = F(D), te = F(ee), ne = L(te, !0), re = R(te, 2), ie = (e) => {
		var n = Pf(), r = F(n), i = L(r, !0), a = R(r, 2), o = (e) => {
			K(e, Nf());
		};
		J(a, (e) => {
			t.store.viewer && e(o);
		}), A(n), z(() => q(i, t.store.viewer ? "Viewer" : "Editor")), K(e, n);
	};
	J(re, (e) => {
		U(a).role !== "owner" && e(ie);
	});
	var ae = R(re, 2), oe = L(ae), se = R(ae, 2), ce = (e) => {
		var n = Ff(), r = L(n, !0);
		z(() => q(r, U(a).people_table_id ? "View people" : "View companies")), W("click", n, () => t.store.open({
			screen: "table",
			table: U(a).people_table_id ?? U(a).company_table_id
		})), K(e, n);
	};
	J(se, (e) => {
		(U(a).people_table_id || U(a).company_table_id) && e(ce);
	}), A(ee);
	var le = R(ee, 2), ue = F(le), de = R(ue, 2), fe = R(de, 2);
	xl(F(fe), { name: "add-01" }), Ce(), A(fe), A(le), A(D);
	var pe = R(D, 2);
	Y(pe, 17, () => t.store.runs.filter((e, t) => t === 0 || e.state !== "finished"), (e) => e.id, (e, n) => {
		xu(e, {
			get store() {
				return t.store;
			},
			get run() {
				return U(n);
			}
		});
	});
	var me = R(pe, 2), he = F(me), ge = (e) => {
		Yd(e, { get store() {
			return t.store;
		} });
	};
	J(he, (e) => {
		(U(s).total || U(g)) && e(ge);
	});
	var _e = R(he, 2), ve = F(_e);
	xl(R(F(ve)), { name: "arrow-down-01" }), A(ve);
	var ye = R(ve, 2), O = (e) => {
		af(e, { get store() {
			return t.store;
		} });
	};
	J(ye, (e) => {
		!t.store.viewer && U(o).runOpen && !t.store.running && e(O);
	});
	var be = R(ye, 2);
	ff(be, { get store() {
		return t.store;
	} });
	var k = R(be, 2);
	Df(k, { get store() {
		return t.store;
	} });
	var xe = R(k, 2), Se = (e) => {
		var n = zf(), r = R(F(n), 2), i = (e) => {
			let n = M(() => t.store.tableSpending);
			var r = Rf(), i = I(r), a = (e) => {
				var r = If(), i = F(r), a = R(i), o = (e) => {
					var t = ua();
					z((e) => q(t, `· ${e ?? ""} from earlier runs`), [() => js(U(n).earlier)]), K(e, t);
				};
				J(a, (e) => {
					U(n).earlier && e(o);
				});
				var s = R(a, 2), c = (e) => {
					var t = ua();
					z((e) => q(t, `· ${e ?? ""} pending confirmation`), [() => js(U(n).uncertain)]), K(e, t);
				};
				J(s, (e) => {
					U(n).uncertain && e(c);
				}), A(r), z((e) => q(i, `This table · ${e ?? ""} this month (UTC)${t.store.runs[0]?.mock ? " · simulated" : ""} `), [() => js(U(n).spent)]), K(e, r);
			};
			J(i, (e) => {
				U(n)?.spent && e(a);
			});
			var o = R(i, 2);
			Y(o, 21, () => t.store.runs, (e) => e.id, (e, t) => {
				var n = Lf(), r = F(n), i = F(r), a = L(i), o = R(i, 2), s = L(o, !0), c = R(o, 2), l = L(c, !0);
				au(R(c, 2), { get run() {
					return U(t);
				} }), A(r), A(n), z((e) => {
					q(a, `${(U(t).column_name || "Company search") ?? ""} · #${U(t).id ?? ""} · ${U(t).state ?? ""}`), q(s, U(t).description), q(l, e);
				}, [() => ls(U(t))]), K(e, n);
			}), A(o), K(e, r);
		};
		J(r, (e) => {
			U(o).historyOpen && e(i);
		}), A(n), ko("open", "toggle", n, (e) => U(o).historyOpen = e, () => U(o).historyOpen), K(e, n);
	};
	J(xe, (e) => {
		t.store.runs.length && e(Se);
	}), A(_e);
	var we = R(_e, 2), Te = (e) => {
		var n = Bf(), r = F(n), i = L(r), c = R(r, 2), l = (e) => {
			gf(e, {
				get store() {
					return t.store;
				},
				get email() {
					return U(f);
				}
			});
		};
		J(c, (e) => {
			U(a).kind === "people" && e(l);
		});
		var u = R(c, 2), d = R(u, 2);
		A(n), z(() => {
			q(i, `${U(o).selected.length ?? ""} selected${U(a).kind === "people" && U(s).matching > 100 ? " across pages" : " on this page"}`), u.disabled = !!t.store.busy, d.disabled = !!t.store.busy, X(d, "aria-busy", t.store.busy === "remove");
		}), W("click", u, () => {
			U(o).selected = [], P(v, "");
		}), W("click", d, T), K(e, n);
	};
	J(we, (e) => {
		U(o).selected.length && !t.store.viewer && e(Te);
	});
	var Ee = R(we, 2), De = (e) => {
		var t = Vf(), n = L(t, !0);
		z(() => q(n, U(v))), K(e, t);
	};
	J(Ee, (e) => {
		U(v) && e(De);
	});
	var Oe = R(Ee, 2), ke = (e) => {
		var n = Hf(), r = F(n), i = F(r), o = L(i, !0), s = L(R(i, 2), !0);
		A(r), A(n), z(() => {
			q(o, U(g) ? "No matching rows" : "No rows yet"), q(s, U(g) ? "Try another search or clear your filters." : t.store.viewer ? "Rows will appear here when an Editor adds them. Ask Pana “Which columns are in this table?”" : U(a).kind === "companies" ? "Ask Pana: Add Atlas at atlas.example to " + U(a).name : "Ask Pana: Add Alex to " + U(a).name);
		}), K(e, n);
	};
	J(Oe, (e) => {
		!U(s).matching && !t.store.changing && e(ke);
	});
	var Ae = R(Oe, 2), je = (e) => {
		K(e, Uf());
	}, Me = (e) => {
		var d = lp(), g = I(d), v = (e) => {
			var u = da();
			ba(I(u), () => U(c).map((e) => e.id).join(","), (e) => {
				var u = tp(), d = F(u), p = F(d), m = F(p), h = F(m), g = F(h);
				fo(g), A(h);
				var _ = R(h), v = (e) => {
					K(e, Wf());
				};
				J(_, (e) => {
					U(a).kind === "people" && e(v);
				}), Y(R(_), 17, () => U(c), (e) => e.id, (e, t) => {
					var n = Gf(), r = F(n), i = F(r, !0), a = R(i), s = (e) => {
						{
							let t = M(() => U(o).direction === "asc" ? "arrow-up-01" : "arrow-down-01");
							xl(e, { get name() {
								return U(t);
							} });
						}
					}, c = M(() => String(U(t).id) === U(o).sort);
					J(a, (e) => {
						U(c) && e(s);
					}), A(r), A(n), z((e) => {
						X(n, "data-key", U(t).id), X(n, "data-width", U(t).type === "work_email" ? "240px" : "1fr"), X(n, "aria-sort", e), q(i, U(t).name);
					}, [() => String(U(t).id) === U(o).sort ? U(o).direction === "asc" ? "ascending" : "descending" : void 0]), W("click", r, () => C(U(t))), K(e, n);
				}, (e) => {
					K(e, Kf());
				}), A(m), A(p);
				var y = R(p);
				Y(y, 21, () => U(s).items, (e) => e.id, (e, o) => {
					var s = ep(), u = F(s), d = F(u);
					i(d, () => U(o)), A(u);
					var p = R(u), m = (e) => {
						var t = Jf(), n = F(t), r = F(n), i = (e) => {
							Wc(e, { get approval() {
								return U(o).approval;
							} });
						};
						J(r, (e) => {
							U(o).approval && e(i);
						});
						var a = R(r, 2), s = (e) => {
							K(e, qf());
						};
						J(a, (e) => {
							U(o).blocked && e(s);
						});
						var l = R(a, 2), u = (e) => {
							{
								let t = M(() => U(f) ? U(o).cells[U(f).id] : void 0);
								il(e, { get cell() {
									return U(t);
								} });
							}
						}, d = M(() => !U(f) || !U(c).includes(U(f)));
						J(l, (e) => {
							U(d) && e(u);
						}), A(n), A(t), K(e, t);
					};
					J(p, (e) => {
						U(a).kind === "people" && e(m);
					}), Y(R(p), 19, () => U(c), (e) => e.id, (e, i, s) => {
						var u = Qf(), d = F(u), f = (e) => {
							var s = Yf(), c = I(s), l = F(c);
							n(l, () => U(o).cells[U(i).id], () => U(i)), A(c);
							var u = R(c, 2);
							r(u, () => U(o)), z((e) => {
								X(c, "id", `row-${U(o).id ?? ""}`), X(c, "aria-label", e);
							}, [() => b(U(o), U(i))]), W("click", c, () => t.store.open({
								screen: "row",
								table: U(a).id,
								row: U(o).id
							})), K(e, s);
						}, p = M(() => U(i).id === U(l).id || !U(c).includes(U(l)) && U(s) === 0), m = (e) => {
							var t = Xf();
							z((e) => {
								X(t, "href", U(o).cells[U(i).id]?.value), X(t, "aria-label", `View profile for ${e ?? ""}`);
							}, [() => hs(U(o), U(l))]), K(e, t);
						}, h = M(() => U(i).builtin === "profile_link" && Es(U(o).cells[U(i).id]?.value ?? "")), g = (e) => {
							var n = Zf(), r = L(n, !0);
							z(() => {
								X(n, "id", `company-${U(o).id ?? ""}`), q(r, U(o).company.name);
							}), W("click", n, () => t.store.open({
								screen: "row",
								table: U(a).company_table_id,
								row: U(o).company.row_id
							})), K(e, n);
						}, _ = (e) => {
							n(e, () => U(o).cells[U(i).id], () => U(i));
						};
						J(d, (e) => {
							U(p) ? e(f) : U(h) ? e(m, 1) : U(i).builtin === "company" && U(o).company?.row_id && U(a).company_table_id ? e(g, 2) : e(_, -1);
						}), A(u), K(e, u);
					}, (e) => {
						var n = $f(), r = F(n), i = L(r);
						A(n), z(() => {
							X(r, "id", `row-${U(o).id ?? ""}`), q(i, `Open row ${U(o).id ?? ""}`);
						}), W("click", r, () => t.store.open({
							screen: "row",
							table: U(a).id,
							row: U(o).id
						})), K(e, n);
					}), A(s), z((e) => {
						X(s, "data-key", U(o).id), X(s, "aria-selected", e);
					}, [() => t.store.selectedIds.includes(U(o).id)]), K(e, s);
				}), A(y), A(d), Wa(d, (e, t) => Uo?.(e, t), () => ["PanaTable"]), A(u), z(() => {
					X(u, "aria-busy", t.store.changing), X(u, "aria-label", `Rows in ${U(a).name ?? ""}`), X(d, "aria-label", `Rows in ${U(a).name ?? ""}`), g.disabled = t.store.viewer || !U(s).items.length || t.store.changing || !!t.store.busy, mo(g, !!U(s).items.length && U(x) === U(s).items.length), g.indeterminate = !!U(x) && U(x) < U(s).items.length;
				}), W("change", g, (e) => S(U(s).items, e.currentTarget)), K(e, u);
			}), K(e, u);
		}, y = (e) => {
			var o = sp();
			Y(o, 21, () => U(s).items, (e) => e.id, (e, o) => {
				var s = op(), c = F(s), d = F(c);
				i(d, () => U(o)), A(c);
				var m = R(c, 2), h = F(m), g = F(h), _ = L(F(g), !0);
				A(g);
				var v = R(g, 2), y = F(v), b = (e) => {
					var t = rp(), n = I(t), r = L(n, !0), i = R(n, 2), a = (e) => {
						var t = np(), n = F(t);
						Wc(n, { get approval() {
							return U(o).approval;
						} });
						var r = R(n), i = (e) => {
							K(e, qf());
						};
						J(r, (e) => {
							U(o).blocked && e(i);
						}), A(t), K(e, t);
					};
					J(i, (e) => {
						U(o).approval && e(a);
					}), z(() => q(r, U(o).company?.name || "No company")), K(e, t);
				};
				J(y, (e) => {
					U(a).kind === "people" && e(b);
				});
				var x = R(y, 2);
				r(x, () => U(o));
				var S = R(x, 2), C = (e) => {
					var t = ip(), n = L(t, !0);
					z(() => q(n, U(o).cells[U(p).id]?.value)), K(e, t);
				};
				J(S, (e) => {
					U(p) && e(C);
				}), Y(R(S, 2), 17, () => U(u), (e) => e.id, (e, t) => {
					var r = ap(), i = F(r), a = R(i);
					n(a, () => U(o).cells[U(t).id], () => U(t)), A(r), z(() => q(i, `${U(t).name ?? ""} · `)), K(e, r);
				}), A(v), A(h);
				var w = R(h, 2), T = (e) => {
					{
						let t = M(() => U(f) ? U(o).cells[U(f).id] : void 0);
						il(e, {
							get id() {
								return `row-status-${U(o).id ?? ""}`;
							},
							get cell() {
								return U(t);
							}
						});
					}
				};
				J(w, (e) => {
					U(a).kind === "people" && e(T);
				}), xl(R(w, 2), { name: "arrow-right-01" }), A(m), A(s), z((e, t) => {
					X(g, "id", `row-${U(o).id ?? ""}`), X(g, "aria-label", `Open ${e ?? ""}`), X(g, "aria-describedby", "row-details-" + U(o).id + (U(a).kind === "people" ? " row-status-" + U(o).id : "")), q(_, t), X(v, "id", `row-details-${U(o).id ?? ""}`);
				}, [() => hs(U(o), U(l)), () => hs(U(o), U(l))]), W("click", g, () => t.store.open({
					screen: "row",
					table: U(a).id,
					row: U(o).id
				})), K(e, s);
			}), A(o), z(() => X(o, "aria-busy", t.store.changing)), K(e, o);
		};
		J(g, (e) => {
			U(_) >= 620 ? e(v) : U(s).items.length && e(y, 1);
		});
		var T = R(g, 2), E = (e) => {
			var t = cp(), n = F(t), r = L(n), i = R(n, 2), a = F(i);
			xl(F(a), { name: "arrow-left-01" }), A(a);
			var c = R(a, 2);
			fo(c);
			var l = R(c, 2), u = L(l), d = R(l, 2);
			xl(F(d), { name: "arrow-right-01" }), A(d), A(i), A(t), Wa(t, (e) => w?.(e)), z(() => {
				X(t, "data-pages", U(m)), X(t, "data-page", U(h)), q(r, `${U(o).offset + 1}–${U(o).offset + U(s).items.length} of ${U(s).matching ?? ""}`), a.disabled = !U(o).offset, po(c, U(h)), X(c, "max", U(m)), q(u, `of ${U(m) ?? ""}`), d.disabled = !U(s).next;
			}), K(e, t);
		};
		J(T, (e) => {
			U(m) > 1 && e(E);
		}), K(e, d);
	};
	J(Ae, (e) => {
		t.store.changing && t.store.problem ? e(je) : e(Me, -1);
	}), A(me), z((e, n) => {
		q(ne, U(a).name), q(oe, `${U(a).kind === "companies" ? "Companies" : "People"} · ${e ?? ""}${n ?? ""}`), ue.disabled = t.store.viewer, X(ue, "aria-describedby", t.store.viewer ? "viewer-notice" : void 0), de.disabled = t.store.viewer, X(de, "aria-describedby", t.store.viewer ? "viewer-notice" : void 0), fe.disabled = t.store.viewer, X(fe, "aria-describedby", t.store.viewer ? "viewer-notice" : void 0), X(ve, "aria-expanded", U(o).runOpen && !t.store.running), X(ve, "aria-controls", U(o).runOpen && !t.store.running ? "run-setup" : void 0), ve.disabled = t.store.viewer || !!t.store.busy || !!t.store.running;
	}, [() => U(g) ? U(s).matching.toLocaleString() + " of " : "", () => Qs(U(s).total)]), Ao("innerWidth", (e) => P(_, e, !0)), W("click", ue, () => t.store.open({
		screen: "new",
		table: U(a).id
	})), W("click", de, () => t.store.open({
		screen: "column",
		table: U(a).id
	})), W("click", fe, () => t.store.open({
		screen: "add",
		table: U(a).id
	})), W("click", ve, () => {
		U(o).runOpen = !U(o).runOpen, U(o).runOpen && (U(o).columnsOpen = !1);
	}), K(e, E), $e();
}
ea(["change", "click"]);
// com.juanelojga.leads/ui/src/App.svelte
var fp = G("<div class=\"pana-banner__end\"><button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Try again</button></div>"), pp = G("<div class=\"pana-banner-frame\" tabindex=\"-1\"><div><div class=\"pana-banner__content\"><div> </div></div> <!></div></div>"), mp = G("<div class=\"pana-skeleton\" aria-hidden=\"true\"></div>"), hp = G("<div class=\"loading\" role=\"region\" aria-busy=\"true\"></div>"), gp = G("<div><!> <!></div> <!>", 1);
function _p(e, t) {
	j(t, !0);
	let n = new ec(t.api), r = M(() => n.route);
	No(() => n.watch());
	var i = gp(), a = I(i);
	let o;
	var s = F(a), c = (e) => {
		var t = pp(), r = F(t);
		let i;
		var a = F(r), o = F(a), s = L(o, !0);
		A(a);
		var c = R(a, 2), l = (e) => {
			var t = fp();
			W("click", L(t), () => n.refresh()), K(e, t);
		};
		J(c, (e) => {
			n.problem && e(l);
		}), A(r), A(t), z(() => {
			X(t, "role", n.problem ? "alert" : "status"), i = Ka(r, 1, "pana-banner", null, i, {
				"pana-banner--neutral": !!n.problem,
				"pana-banner--info": !n.problem
			}), Ka(o, 1, Ca(n.problem ? "pana-banner__title" : "pana-banner__description")), q(s, n.problem || n.notice);
		}), K(e, t);
	};
	J(s, (e) => {
		(n.problem || n.notice) && e(c);
	});
	var l = R(s, 2), u = (e) => {
		var t = da(), i = I(t), a = (e) => {
			var t = hp();
			Y(t, 20, () => [
				0,
				1,
				2,
				3
			], (e) => e, (e, t) => {
				var n = mp();
				z(() => Ja(n, `--pana-skeleton-height: 32px; --pana-skeleton-index: ${t ?? ""}`)), K(e, n);
			}), A(t), z(() => X(t, "aria-label", `Loading ${U(r).screen ?? ""}`)), K(e, t);
		};
		J(i, (e) => {
			n.problem || e(a);
		}), K(e, t);
	}, d = (e) => {
		xd(e, { get store() {
			return n;
		} });
	}, f = (e) => {
		bc(e, { get store() {
			return n;
		} });
	}, p = (e) => {
		Lc(e, { get store() {
			return n;
		} });
	}, m = (e) => {
		od(e, {
			get store() {
				return n;
			},
			get status() {
				return n.treg;
			}
		});
	}, h = (e) => {
		Hd(e, { get store() {
			return n;
		} });
	}, g = (e) => {
		Bl(e, { get store() {
			return n;
		} });
	}, _ = (e) => {
		Vu(e, { get store() {
			return n;
		} });
	}, v = (e) => {
		Ll(e, { get store() {
			return n;
		} });
	}, y = (e) => {
		dp(e, { get store() {
			return n;
		} });
	};
	J(l, (e) => {
		n.ready ? U(r).screen === "tables" ? e(d, 1) : U(r).screen === "access" && n.access ? e(f, 2) : U(r).screen === "contacts" ? e(p, 3) : U(r).screen === "treg" && n.treg ? e(m, 4) : U(r).screen === "new" ? e(h, 5) : U(r).screen === "add" ? e(g, 6) : U(r).screen === "column" ? e(_, 7) : U(r).screen === "row" && n.row ? e(v, 8) : n.table && e(y, 9) : e(u);
	}), A(a);
	var b = R(a, 2), x = (e) => {
		Uu(e, { get decision() {
			return n.decision;
		} });
	};
	J(b, (e) => {
		n.decision && e(x);
	}), z(() => o = Ka(a, 1, "page", null, o, { wide: U(r).screen === "table" })), K(e, i), $e();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/main.ts
function vp(e) {
	let t = document.getElementById("app");
	if (!t) throw Error("#app is missing from index.html");
	return ma(_p, {
		target: t,
		props: { api: Bo(e) }
	});
}
export { vp as start };
