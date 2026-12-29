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
var h = 1 << 24, g = 1024, _ = 2048, v = 4096, y = 8192, b = 16384, x = 32768, S = 1 << 25, C = 65536, w = 1 << 19, T = 1 << 20, E = 1 << 25, ee = 1 << 21, te = 1 << 22, ne = 1 << 23, re = 1 << 26, ie = Symbol("$state"), ae = Symbol("component"), oe = Symbol("legacy props"), se = Symbol("attributes"), ce = Symbol("class"), le = Symbol("style"), ue = Symbol("text"), de = Symbol("form reset");
new class extends Error {
	name = "StaleReactionError";
	message = "The reaction that called `getAbortSignal()` was re-run or destroyed";
}();
var fe = !!globalThis.document?.contentType && globalThis.document.contentType.includes("xml"), pe = {}, me = Symbol("uninitialized"), he = "http://www.w3.org/2000/svg", ge = "http://www.w3.org/1998/Math/MathML";
function _e() {
	console.warn("https://svelte.dev/e/derived_inert");
}
function ve(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
function ye() {
	console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function be() {
	console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
// node_modules/svelte/src/internal/client/dom/hydration.js
var D = !1;
function xe(e) {
	D = e;
}
var O;
function Se(e) {
	if (e === null) throw ve(), pe;
	return O = e;
}
function Ce() {
	return Se(bn(O));
}
function k(e) {
	if (D) {
		if (bn(O) !== null) throw ve(), pe;
		O = e;
	}
}
function we(e = 1) {
	if (D) {
		for (var t = e, n = O; t--;) n = bn(n);
		O = n;
	}
}
function Te(e = !0) {
	for (var t = 0, n = O;;) {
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
function Ee(e) {
	if (!e || kn(e) !== 8) throw ve(), pe;
	return zn(e) ?? "";
}
// node_modules/svelte/src/internal/client/reactivity/equality.js
function De(e) {
	return e === this.v;
}
function Oe(e, t) {
	return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
}
function ke(e) {
	return !Oe(e, this.v);
}
// node_modules/svelte/src/internal/shared/errors.js
function Ae(e) {
	throw Error("https://svelte.dev/e/lifecycle_outside_component");
}
function je(e, t, n) {
	throw Error("https://svelte.dev/e/each_key_duplicate");
}
function Me(e) {
	throw Error("https://svelte.dev/e/effect_in_teardown");
}
function Ne() {
	throw Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Pe(e) {
	throw Error("https://svelte.dev/e/effect_orphan");
}
function Fe() {
	throw Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Ie() {
	throw Error("https://svelte.dev/e/invalid_bundler_config");
}
function Le(e) {
	throw Error("https://svelte.dev/e/props_invalid_value");
}
function Re() {
	throw Error("https://svelte.dev/e/state_descriptors_fixed");
}
function ze() {
	throw Error("https://svelte.dev/e/state_prototype_fixed");
}
function Be() {
	throw Error("https://svelte.dev/e/state_unsafe_mutation");
}
function Ve() {
	throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
// node_modules/svelte/src/internal/shared/clone.js
var He = [];
function Ue(e, t = !1, n = !1) {
	return We(e, new Map(), "", He, null, n);
}
function We(t, n, r, i, a = null, o = !1) {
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
				d in t && (u[d] = We(f, n, r, i, null, o));
			}
			return u;
		}
		if (l(t) === s) {
			u = {}, n.set(t, u), a !== null && n.set(a, u);
			for (var p of Object.keys(t)) u[p] = We(t[p], n, r, i, null, o);
			return u;
		}
		if (t instanceof Date) return t.getTime(), structuredClone(t);
		if (typeof t.toJSON == "function" && !o) return We(t.toJSON(), n, r, i, t);
	}
	if (t instanceof EventTarget) return t;
	try {
		return structuredClone(t);
	} catch {
		return t;
	}
}
// node_modules/svelte/src/internal/client/dom/task.js
var Ge = [];
function Ke() {
	var e = Ge;
	Ge = [], f(e);
}
function qe(e) {
	if (Ge.length === 0 && !Dt) {
		var t = Ge;
		queueMicrotask(() => {
			t === Ge && Ke();
		});
	}
	Ge.push(e);
}
function Je() {
	for (; Ge.length > 0;) Ke();
}
// node_modules/svelte/src/internal/client/reactivity/status.js
var Ye = ~(_ | v | g);
function Xe(e, t) {
	e.f = e.f & Ye | t;
}
function Ze(e) {
	e.f & 512 || e.edges === null ? Xe(e, g) : Xe(e, v);
}
// node_modules/svelte/src/internal/client/context.js
var Qe = null;
function $e(e) {
	Qe = e;
}
function et(e, t = !1, n) {
	Qe = {
		p: Qe,
		i: !1,
		c: null,
		e: null,
		s: e,
		x: null,
		r: V,
		l: null
	};
}
function tt(e) {
	var t = Qe, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) lr(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, Qe = t.p, nt(e);
}
function nt(e = {}) {
	return i(e, ae, { value: !0 }), e;
}
function rt() {
	return !0;
}
// node_modules/svelte/src/internal/client/custom-renderer/state.js
var it = null;
// node_modules/svelte/src/internal/client/reactivity/async.js
function at(e, t, n, r) {
	r(t.map(rt() ? st : lt));
}
function ot(e) {
	for (; e.merged !== null;) e = e.merged;
	return e;
}
function st(e) {
	var t = 2 | _;
	return V !== null && (V.f |= w), {
		ctx: Qe,
		deps: null,
		dv: null,
		edges: null,
		effects: null,
		equals: De,
		f: t,
		fn: e,
		reactions: null,
		rv: 0,
		v: me,
		wv: 0,
		parent: V,
		ac: null
	};
}
var ct = Symbol("obsolete");
function A(e) {
	let t = st(e);
	return Gr(t), t;
}
function lt(e) {
	let t = st(e);
	return t.equals = ke, t;
}
function ut(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) xr(t[n]);
	}
}
function dt(e) {
	var t = V, n = e.parent;
	if (!Lr && n !== null && e.v !== me && n.f & 24576) return _e(), Ze(e), e.v;
	Ur(n);
	try {
		return ut(e), yi(e);
	} finally {
		Ur(t);
	}
}
function ft(e) {
	var t = e;
	if (pi(t)) {
		var n = wt?.records, r = n?.get(t);
		r !== void 0 && ui(r.deps, r.dv) ? (n.delete(t), Ei(t, r)) : dt(t);
	}
}
function pt(e) {
	var t = Ct, n = t.get(e);
	if (n !== void 0 || ni !== null && !(e.f & 512) && (n = oi(e), n !== void 0)) return n;
	var r = ri, i = wt, a = M.get(e), o = a ?? e, s = a === void 0 ? (e.f & re) !== 0 : a.assigned, c = i.get_record(e);
	return s && !di((c ?? e).deps, o.wv) ? n = o : c !== void 0 && ui(c.deps, c.dv) ? n = c : a === void 0 && !s && e.dv !== null && ui(e.deps, e.dv) ? n = e : (dt(e), n = i.records?.get(e) ?? e), e.f & 512 ? t.set(e, n) : ni !== null && si(e, n, r), n;
}
function mt(e) {
	if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = d), ji(t), yr(t));
}
function ht(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && Mi(t);
}
// node_modules/svelte/src/internal/client/reactivity/batch.js
var gt = null, _t = null, j = null, vt = null, yt = null;
function bt(e) {
	yt = e;
}
function xt(e) {
	var t = yt = {
		reverted_values: new Map(yt?.reverted_values),
		derived_cache: new Map(),
		parent: yt
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function St(e) {
	for (var t = yt; t !== null; t = t.parent) t.reverted_values.delete(e), t.derived_cache.clear();
}
var M = null, Ct = null, wt = null, Tt = null, Et = new Set(), Dt = !1, Ot = null, kt = null, At = 0, jt = null, Mt = 0, Nt = 1, Pt = null, Ft = class e {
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
		_t === null ? gt = _t = this : (_t.next = this, this.prev = _t), _t = this;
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
		if (j = vt = this, this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (yt?.derived_cache.clear(), this.started = !0, Pt = this.id, this.#a.size > 0) {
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
		if (j = null, i.length > 0) {
			var a = e.ensure();
			for (let e of i) e.f & 1024 || a.schedule(e, v);
		}
		if (Ot = null, kt = null, this.merge_requests.size > 0) {
			let e = Array.from(this.merge_requests, ot).filter((e) => e !== this && e.linked && !e.is_fork).sort((e, t) => e.id - t.id);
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
			return i.length > 0 ? j : null;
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
		var f = j;
		if (this.#n.size === 0 && (this.#o.length === 0 || f !== null) && this.#w(), f !== null && yt !== null) for (let [e, t] of yt.reverted_values) f.previous.get(e)?.wv !== t.wv && yt.reverted_values.delete(e);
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
			r !== 0 && (this.#y(n, n.dv === null ? v : r), Xe(n, g));
		}
	}
	capture(e, t, n, r = !1, i = null) {
		var a = this.previous.get(e), o = Wt(this, e);
		a === void 0 && (a = o?.previous.get(e), a !== void 0 || e.v === me && e.f & 4194306 || (a = {
			v: e.v,
			wv: e.wv,
			e: (e.f & ne) !== 0,
			assigned: (e.f & re) !== 0
		}), a !== void 0 && this.previous.set(e, a)), Lr ? St(e) : a !== void 0 && (yt?.reverted_values.set(e, a), yt?.derived_cache.clear());
		var s = {
			v: t,
			wv: n ? e.wv : ci(),
			e: r,
			assigned: !!(e.f & 2),
			async: (e.f & te) !== 0
		};
		this.current.set(e, s), Rt && (zt ??= new Set()).add(e), M?.set(e, s), n && ii(), Ct?.delete(e), !this.is_fork && o !== null && o.previous.set(e, s), !this.is_fork && !n && o === null && Gt(e, s), n || (jt = null, Mt = 0, this.mark(e, _, i), jt = null, dr && Jt.size > 0 && Yt === 0 && nn());
	}
	deactivate() {
		j = vt = M = Ct = wt = null;
	}
	flush() {
		var e = xt(this.previous);
		try {
			if (this.#p(), Et.size > 0) for (let e of Et) Et.delete(e), e.linked && !e.#l && e.#p();
		} finally {
			At = 0, Tt = null, Ot = null, kt = null, yt = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#x(this.#t);
		for (let e of this.async_deriveds.values()) e.reject(ct);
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
				var t = xt();
				for (let [e, n] of r) t.reverted_values.has(e) && t.reverted_values.set(e, n);
				try {
					n(this);
				} finally {
					yt = t.parent;
				}
			}
		}), e.clear();
	}
	settled() {
		return (this.#i ??= p()).promise;
	}
	static ensure() {
		if (j === null) {
			let t = j = new e();
			vt === null && !Dt && qe(() => {
				t.started || t.flush();
			});
		}
		return j;
	}
	activate() {
		j = this, wt = this, Pt !== this.id && (Pt = null), M = Ct = null;
	}
	get_record(e) {
		for (var t = this.records?.get(e), n = this.folded.length; t === void 0 && n--;) t = this.folded[n].records?.get(e);
		return t;
	}
	mark(e, t, n = null) {
		var r = e.reactions;
		if (r !== null) {
			var i = rt(), a = r.length;
			if (Mt += a, Mt > 1e5 && jt === null && (jt = new Set()), jt !== null) {
				if (jt.has(e)) return;
				jt.add(e);
			}
			for (var o = 0; o < a; o++) {
				var s = r[o], c = s.f;
				if (i || s !== V) {
					var l = (c & _) === 0;
					if (dr && c & 131072) this.is_fork || (l && Xe(s, t), Jt.add(s));
					else if (c & 2) {
						l && Xe(s, t);
						var u = s;
						Ct?.delete(u), this.mark(u, v, n);
					} else if (l) {
						var d = s;
						c & 16 && Bt !== null && (Xe(d, t), Bt.add(d)), n === null ? this.schedule(d, t) : (Xe(d, t), n.push(d));
					}
				}
			}
		}
	}
	schedule(e, t) {
		if (Tt = e, wt !== null && wt !== this && e !== B) this.#y(e, e.f & 2097152 ? t : v);
		else {
			if (vt !== this && B === null) {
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
		e.f & 2048 || Xe(e, t), this.#o.push(e);
	}
	#C(e = !1) {
		var t = this.records;
		if (t !== null) {
			this.records = null;
			for (let [r, i] of t) if (!(r.f & 16386)) {
				var n = !!(r.f & 4194304) && gi(i) && !gi(r);
				if (e && !n && (Ei(r, i), r.f & 4194304)) for (let e = gt; e !== null; e = e.next) e !== this && !e.records?.has(r) && e.async_deriveds.get(r)?.reject(ct);
				Oi(r);
			}
		}
	}
	#w() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null ? gt = t : e.next = t, t === null ? _t = e : t.prev = e, this.linked = !1, this.#C();
		}
	}
};
function It(e) {
	var t = Dt, n = wt === j ? null : wt;
	Dt = !0;
	try {
		var r;
		for (e && (It(), r = e());;) {
			if (Je(), j === null) return r;
			j.flush();
		}
	} finally {
		Dt = t, wt = n;
	}
}
function Lt() {
	try {
		Fe();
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
		if (!(i.f & 24576) && !j?.is_skipped(i) && !Ht(i) && pi(i)) {
			Bt = new Set();
			var a = Zr;
			if (Mi(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && Cr(i), Bt?.size > 0) {
				var o = yt;
				t !== null && xt(t);
				var s = Vt;
				Vt = new Map(t);
				try {
					for (let e of Bt) {
						if (e.f & 24576 || j?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) Bt.has(n) && (Bt.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || j?.is_skipped(n) || Mi(n);
						}
					}
				} finally {
					Vt = s, Bt?.clear(), yt = o;
				}
			}
			if (Zr !== a && j !== null && zt !== null) for (let e of zt) {
				var c = j.current.get(e);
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
	ii(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | ne : e.f & ~ne, e.f & 2 && (e.f |= re, Ze(e));
}
function Kt(e) {
	var t = M, n = Ct, r = wt;
	M = Ct = wt = null;
	try {
		e();
	} finally {
		M = t, Ct = n, wt = r;
	}
}
function qt(e, t = !1) {
	if (!(!t && e.f & 32 && e.f & 1024)) {
		Xe(e, g);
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
		equals: De,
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
	return t || (r.equals = ke), r;
}
function Qt(e) {
	B !== null && (!Vr || B.f & 131072) && rt() && B.f & 4325394 && (Wr === null || !Wr.has(e)) && Be();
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
	var r = e.equals(t) && !(e.f & 8388608), i = M?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = Ft.ensure();
		(e.f & 67110914) == 2050 && dt(e), a.capture(e, t, r, !1, n), rt() && V !== null && V.f & 1024 && !(V.f & 96) && (Yr === null ? Xr([e]) : Yr.push(e));
	} else Lr && St(e);
	return t;
}
function nn() {
	Kt(rn);
}
function rn() {
	for (let e of Jt) {
		e.f & 1024 && Xe(e, v);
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
	return (M?.get(e) ?? e).v;
}
function cn(e) {
	return ((Lr && e.wv <= Rr ? yt?.reverted_values.get(e) : void 0) ?? M?.get(e) ?? e).v;
}
function ln(t) {
	if (typeof t != "object" || !t || ie in t || ae in t) return t;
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
		var e = t?.writable ? t.value : me, n = N(e, u);
		try {
			n.v = ln(e);
		} catch {}
		return n;
	});
	return new Proxy(t, {
		defineProperty(e, t, n) {
			"value" in n && n.configurable !== !1 && n.enumerable !== !1 && n.writable !== !1 || Re(), Qt(o);
			var i = r.get(t);
			return i === void 0 ? f(() => {
				var e = N(n.value, u);
				return r.set(t, e), e;
			}) : $t(i, n.value, !0), !0;
		},
		deleteProperty(e, t) {
			Qt(o);
			var n = r.get(t);
			return n === void 0 && t in e && (n = p(t, a(e, t)), r.set(t, n)), n !== void 0 && ($t(n, me), on(o)), !0;
		},
		get(e, n, i) {
			if (n === ie) return t;
			var o = r.get(n), s = n in e;
			if (o === void 0 && (!s || a(e, n)?.writable) && (o = f(() => N(ln(s ? e[n] : me), u)), r.set(n, o)), o !== void 0) {
				var c = U(o);
				return c === me ? void 0 : c;
			}
			return Reflect.get(e, n, i);
		},
		getOwnPropertyDescriptor(e, t) {
			this.has?.(e, t);
			var n = Reflect.getOwnPropertyDescriptor(e, t), i = r.get(t);
			if (i !== void 0) {
				var a = U(i);
				if (a === me) return;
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
			if (t === ie) return !0;
			var n = r.get(t), i = n === void 0 && Reflect.has(e, t);
			return n !== void 0 || (V !== null || B !== null) && (!i || a(e, t)?.writable) ? (n === void 0 && (n = f(() => N(i ? ln(e[t]) : me, u)), r.set(t, n)), U(n) !== me) : i;
		},
		set(e, t, n, s) {
			Qt(o);
			var c = r.get(t), l = t in e;
			if (i && t === "length") for (var u = n; u < sn(c); u += 1) {
				var d = r.get(u + "");
				d === void 0 && u in e && (d = p(u + "", a(e, u)), r.set(u + "", d)), d !== void 0 && $t(d, me);
			}
			var m = a(e, t);
			if (c === void 0) (!l || m?.writable) && (c = p(t, m), $t(c, ln(n)), r.set(t, c));
			else {
				l = sn(c) !== me;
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
				return t === void 0 || cn(t) !== me;
			});
			for (var [n, i] of r) cn(i) !== me && !(n in e) && t.push(n);
			return t;
		},
		setPrototypeOf() {
			ze();
		}
	});
}
function un(e) {
	try {
		if (typeof e == "object" && e && ie in e) return e[ie];
	} catch {}
	return e;
}
function dn(e, t) {
	return Object.is(un(e), un(t));
}
// node_modules/svelte/src/internal/client/dom/operations.js
var fn, pn = Ie, mn = Ie;
function hn() {
	if (fn === void 0) {
		fn = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		pn = a(t, "firstChild").get, mn = a(t, "nextSibling").get, u(e) && (e[ce] = void 0, e[se] = null, e[le] = void 0, e.__e = void 0), u(n) && (n[ue] = void 0);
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
	if (!D) return yn(e);
	var n = yn(O);
	if (n === null) n = Nn(O, _n());
	else if (t && kn(n) !== 3) {
		var r = _n();
		return Pn(n, r), Se(r), r;
	}
	return t && Dn(n), Se(n), n;
}
function I(e, t = !1) {
	if (!D) {
		var n = yn(e);
		return On(n) && zn(n) === "" ? bn(n) : n;
	}
	if (t) {
		if (kn(O) !== 3) {
			var r = _n();
			return O && Pn(O, r), Se(r), r;
		}
		Dn(O);
	}
	return O;
}
function L(e, t = !1) {
	if (!D) return yn(e);
	var n = F(e, t);
	return k(e), n;
}
function R(e, t = 1, n = !1) {
	let r = D ? O : e;
	for (var i; t--;) i = r, r = bn(r);
	if (!D) return r;
	if (n) {
		if (kn(r) !== 3) {
			var a = _n();
			return r === null ? i && Fn(i, a) : Pn(r, a), Se(a), a;
		}
		Dn(r);
	}
	return Se(r), r;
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
	if (e === pe) throw e;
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
	V === null && (B === null && Pe(e), Ne()), Lr && Me(e);
}
function ir(e, t) {
	var n = t.last;
	n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function ar(e, t) {
	var n = V;
	n !== null && n.f & 8192 && (e |= y);
	var r = {
		ctx: Qe,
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
		r: it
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
	return Xe(t, g), t.teardown = e, t;
}
function cr(e) {
	rr("$effect");
	var t = V.f;
	if (!B && t & 32 && Qe !== null && !Qe.i) {
		var n = Qe;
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
	at(r, t, n, (t) => {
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
		let n = Lr, r = Rr, i = yt, a = B;
		zr(!0), Hr(null);
		try {
			t.call(null);
		} catch (t) {
			nr(t, e.parent);
		} finally {
			zr(n, r), bt(i), Hr(a);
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
		var o = yt, s = () => {
			if (!--a) {
				var e = yt;
				try {
					o && (o.derived_cache.clear(), bt(o)), i();
				} finally {
					o && bt(e);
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
		e.autofocus = !0, qe(() => {
			document.activeElement === t && e.focus();
		});
	}
}
function jr(e) {
	D && yn(e) !== null && xn(e);
}
var Mr = !1;
function Nr() {
	Mr || (Mr = !0, Yn(document, "reset", (e) => {
		Promise.resolve().then(() => {
			if (!e.defaultPrevented) for (let t of e.target.elements) t[de]?.();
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
	let i = e[de];
	e[de] = i ? () => {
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
	return M === null ? (ft(e), e.wv) : e.f & 2 ? pt(e).wv : (M.get(e) ?? e).wv;
}
function ui(e, t) {
	if (e !== null) {
		ti !== 0 && M !== null && (ti += t.length, ti > 1e5 && (ni ??= new Map()));
		for (var n = 0; n < t.length; n++) if (li(e[n]) !== t[n]) return !1;
	}
	return !0;
}
function di(e, t, n = null) {
	if (e !== null) for (var r = 0; r < e.length; r++) {
		var i = e[r];
		if (i.f & 2) {
			var a = i;
			if (M === null ? ft(i) : a = pt(i), a.wv > t) {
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
		if (M === null) {
			var a = ti !== 0, o = ri;
			if (a && (ti += i.length, ti > 1e5 && (ni ??= new Map(), !(t & 512) && ni.get(e) === null))) return !1;
			for (var s = 0, c = i.length; s < c; s++) {
				var l = r[s];
				if (ft(l), l.wv !== i[s]) return !0;
			}
			a && (t & 514) == 2 && o === ri && ni?.set(e, null);
		} else if (!ui(r, i)) return !0;
	}
	return t & 512 && Xe(e, g), !1;
}
function mi(e, t, n) {
	var r = e.reactions;
	if (r !== null && !(Wr !== null && Wr.has(e))) for (var i = 0; i < r.length; i++) {
		var a = r[i];
		if (a.f & 2) {
			var o = a;
			if (n ??= new Set(), n.has(o)) continue;
			n.add(o), mi(o, t, n);
		} else t === a && j.schedule(t, n === void 0 ? _ : v);
	}
}
var hi = null;
function gi({ deps: e, dv: t }) {
	return t === null || t.some((t, n) => e[n].wv !== t);
}
function _i(e, t) {
	return e !== null && !e.is_fork && !t.is_fork && t.id < e.id && (M === null || t.previous.size === 0 || e.folded.includes(t));
}
function vi(e) {
	return !(e & 4194304) && (e & 32784) != 32784 ? !1 : wt !== null && wt === j;
}
function yi(e) {
	var t = Kr, n = qr, r = Jr, i = Yr, a = B, o = Wr, s = Qe, c = Vr, l = $r, u = e.f;
	Kr = null, qr = 0, Jr = null, Yr = null, B = u & 96 ? null : e, Wr = null, $e(e.ctx), Vr = !1, $r = ++Qr;
	var d = hi;
	hi = null;
	try {
		e.f |= ee;
		var f = (0, e.fn)();
		if (e.f |= x, bi(e, u, f, !1), rt() && Yr !== null && !Vr && (Kr !== null || qr > 0) && !(e.f & 6146)) for (var p = 0; p < Yr.length; p++) mi(Yr[p], e);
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
		hi?.signal, e.f ^= ee, Kr = t, qr = n, Jr = r, Yr = i, B = a, Wr = o, $e(s), Vr = c, $r = l, hi = d;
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
				assigned: (t & re) !== 0
			};
		} else if (t & 2 && M === null && gt !== null && gt.next !== null && Ci(e, t), Kr === null && M === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var u = 0; u < a; u++) o[u] = i[u].wv;
			o.length !== a && (o.length = a), t & 2 && xi(e, n, r);
		} else Si(e, t, a, n, r);
	}
}
function xi(e, t, n) {
	var r = e.f & ~re;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = ci(!0), r = n ? r | ne : r & ~ne), e.f = r, Ze(e);
}
function Si(e, t, r, i, a) {
	var o = vi(t);
	if (M !== null && t & 2) {
		var s = M.get(e);
		s !== void 0 && s.wv !== e.wv && (o = !0);
	}
	var c = e.deps, l = c;
	(Kr !== null || qr !== c?.length) && (l = qr === 0 ? Kr : c.slice(0, qr).concat(Kr ?? []));
	for (var u = !o && M === null && e.dv !== null ? e.dv : [], d = 0; d < r; d++) {
		var f = l[d];
		u[d] = wi(f), M !== null && t & 2 && (u[d] !== f.wv || (f.f & 1026) == 2) && (o = !0);
	}
	u.length !== r && (u.length = r), !o && M !== null && t & 2 && Ci(e, t);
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
		if (p) for (var _ = gt; _ !== null; _ = _.next) for (f of _.records?.get(e)?.deps ?? []) g.add(f);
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
		for (var r, i = null, a = i !== null && j !== null && j.is_fork && !i.signal.aborted, o = gt; o !== null; o = o.next) o !== wt && !o.records?.has(e) && (i === null || a || _i(j, o)) && (r ??= {
			deps: e.deps,
			dv: n.slice(),
			v: e.v,
			wv: e.wv,
			e: (t & ne) !== 0
		}, (o.records ??= new Map()).set(e, r));
		a && r !== void 0 && (r.ac = i, e.ac = null);
	}
}
function wi(e) {
	if (M === null) return e.wv;
	if (e.f & 2) {
		var t = Ct.get(e);
		return t === void 0 ? Jr?.get(e) ?? -1 : t.wv;
	}
	return (M.get(e) ?? e).wv;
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
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | ne : n.f & ~ne) & ~re, Ze(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function Di(e) {
	for (var t = gt; t !== null; t = t.next) if (t.records?.has(e)) return !0;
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
		s.f & 512 && (s.f ^= 512, Ct?.delete(s)), s.v !== me && Ze(s), mt(s), ji(s);
	}
}
function ji(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) Ai(e, t[n]);
}
function Mi(e) {
	var t = e.f;
	if (!(t & 16384)) {
		Xe(e, g);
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
				M === null ? ft(u) : l = pt(u);
			} finally {
				ai();
			}
		} else M === null ? ft(u) : l = pt(u);
		if (l !== void 0 && !(u.f & 512) && B !== null && !Vr && B.f & 2097152) {
			var f = (Jr ??= new Map()).get(u);
			Jr.set(u, f === void 0 || f === l.wv ? l.wv : -1);
		}
		i && !d && (ht(u), Pi(u));
	} else M !== null && (l = M.get(e));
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
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) ki(t, e), t.f & 2 && !(t.f & 512) && (ht(t), Pi(t));
}
function Fi(e) {
	var t = e.wv > Rr ? void 0 : yt?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (yt ?? xt()).derived_cache, i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? M?.get(n), o = a === void 0 ? (n.f & re) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
	a ??= {
		v: n.v,
		wv: n.wv,
		e: (n.f & ne) !== 0,
		assigned: (n.f & re) !== 0
	};
	for (var d = 0; l && d < u; d++) {
		var f = Ii(c[d]);
		l = s === null ? f <= a.wv : f === s[d];
	}
	return l ? i = a : (dt(n), i = Br, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function Ii(e) {
	return (Fi(e) ?? M?.get(e) ?? e).wv;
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
		if (ie in e) zi(e);
		else if (!Array.isArray(e)) for (let t in e) {
			let n = e[t];
			typeof n == "object" && n && ie in n && zi(n);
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
	var i = it != null;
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
	it == null && (t === document.body || t === window || t === document || t instanceof HTMLMediaElement) && sr(() => {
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
		if (D) return la(O, null), O;
		r === void 0 && (r = ca(i ? e : "<!>" + e), n || (r = yn(r)));
		var t = Jn(r, !0);
		return n ? la(yn(t), jn(t)) : la(t, t), t;
	};
}
function ua(e = "") {
	if (!D) {
		var t = gn(e + "");
		return la(t, t), t;
	}
	var n = O;
	return kn(n) === 3 ? Dn(n) : (Pn(n, n = _n()), Se(n)), la(n, n), n;
}
function da() {
	if (D) return la(O, null), O;
	var e = wn(), t = Tn(""), n = vn();
	return Nn(e, t), Nn(e, n), la(t, n), e;
}
function K(e, t) {
	if (D) {
		var n = V;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = O), Ce();
	} else e !== null && Pn(e, t);
}
// node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var fa = C | w, pa = class {
	parent;
	is_pending = !1;
	transform_error;
	#e;
	#t = D ? O : null;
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
			if (D) {
				let e = Ee(this.#t);
				if (Ce(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, fa), D && (this.#e = O);
	}
	#u() {
		var e = D;
		try {
			this.#a = _r(() => this.#r(this.#e));
		} catch (t) {
			e && xe(!0), this.error(t);
		}
	}
	#d(e) {
		let t = this.#n.failed, { reset: n, invoke_onerror: r } = this.#f(e);
		qe(r), t && (this.#s = _r(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? be() : (t = !0, n && Ve(), this.#s !== null && wr(this.#s, () => {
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
		var t = V, n = B, r = Qe;
		Ur(this.#i), Hr(this.#i), $e(this.#i.ctx);
		try {
			return Ft.ensure(), e();
		} finally {
			Ur(t), Hr(n), $e(r);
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
		for (let t of this.#l) Xe(t, _), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(e) {
		throw e;
	}
};
function q(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[ue] ??= zn(e)) && (e[ue] = n, Rn(e, `${n}`));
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
			et({});
			var n = Qe;
			if (a && (n.c = a), i && (r.$$events = i), D && la(t, null), l = e(t, r) || nt(), D && (V.nodes.end = O, O === null || kn(O) !== 8 || zn(O) !== "]")) throw ve(), pe;
			tt();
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
		this.anchor = e, this.#i = t, this.#a = it;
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
		var n = j, r = Sn();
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
		} else D && (this.anchor = O), this.#o(n);
	}
};
// node_modules/svelte/src/internal/client/dom/blocks/if.js
function J(e, t, n = !1) {
	var r;
	D && (r = O, Ce());
	var i = new va(e), a = n ? C : 0;
	function o(e, t) {
		if (D) {
			var n = Ee(r);
			if (e !== parseInt(n.substring(1))) {
				var a = Te();
				Se(a), i.anchor = a, xe(!1), i.ensure(e, t), xe(!0);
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
	D && Ce();
	var r = new va(e), i = !rt();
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
		r?.has(a) ? (a.f |= E, Or(a, wn()), a !== e.effect.last && (Ha(e, a.prev, a.next), Ha(e, e.effect.last, a), Ha(e, a, null))) : xr(t[i], n);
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
	var e = Pa.get(it ?? Fa);
	if (e) return e;
	var t = vn();
	return Pa.set(it ?? Fa, t), t;
}
function La(t, n, i, a, o, s = null) {
	var c = t, l = new Map();
	if (n & 4) {
		var u = t;
		c = D ? Se(yn(u)) : Nn(u, vn());
	}
	D && Ce();
	var d = null, f = lt(() => {
		var t = i();
		return e(t) ? t : t == null ? [] : r(t);
	}), p = new Map(), m = !0;
	function h(e) {
		if (!(v.effect.f & 16384)) {
			try {
				v.pending.delete(e);
				var t = U(f);
				v.fallback = d, za(v, t, c, n, a), d !== null && (t.length === 0 ? d.f & 33554432 ? (d.f ^= E, Va(d, null, c)) : Er(d) : wr(d, () => {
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
			D && Ee(c) === "[!" != (t === 0) && (c = Te(), Se(c), xe(!1), r = !0);
			for (var u = new Set(), _ = j, v = Sn(), y = 0; y < t; y += 1) {
				D && kn(O) === 8 && zn(O) === "]" && (c = O, r = !0, xe(!1));
				var b = e[y], x = a(b, y), S = m ? null : l.get(x);
				S ? (S.v && tn(S.v, b), S.i && tn(S.i, y), v && _.unskip_effect(S.e)) : (S = Ba(l, m ? c : Ia(), b, x, y, o, n, i), m || (S.e.f |= E, v && _.unskip_new_effect(S.e)), l.set(x, S)), u.add(x);
			}
			if (t === 0 && s && !d && (m ? d = _r(() => s(c)) : (d = _r(() => s(Ia())), d.f |= E, v && _.unskip_new_effect(d))), v && d !== null && (t === 0 ? _.unskip_effect(d) : _.skip_effect(d)), t > u.size && je("", "", ""), D && t > 0 && Se(Te()), !m) {
				if (p.set(_, u), v) {
					for (let [e, t] of l) u.has(e) || _.skip_effect(t.e);
					_.oncommit(h), _.ondiscard(g);
				} else h(_);
			}
			r && xe(!0), U(f);
		}),
		flags: n,
		items: l,
		pending: p,
		outrogroups: null,
		fallback: d
	};
	m = !1, D && (c = O);
}
function Ra(e) {
	for (; e !== null && !(e.f & 32);) e = e.next;
	return e;
}
function za(e, t, n, i, a) {
	var o = !!(i & 8), s = t.length, c = e.items, l = Ra(e.effect.first), u, d = null, f, p = [], m = [], h, g, _, v;
	if (o) for (v = 0; v < s; v += 1) h = t[v], g = a(h, v), _ = c.get(g).e, _.f & 33554432 || (_.nodes?.a?.measure(), (f ??= new Set()).add(_));
	for (v = 0; v < s; v += 1) {
		if (h = t[v], g = a(h, v), _ = c.get(g).e, e.outrogroups !== null) for (let t of e.outrogroups) t.pending.delete(_), t.done.delete(_);
		if (_.f & 8192 && (Er(_), o && (_.nodes?.a?.unfix(), (f ??= new Set()).delete(_))), _.f & 33554432) {
			if (_.f ^= E, _ === l) Va(_, null, n);
			else {
				var y = d ? d.next : l;
				_ === e.effect.last && (e.effect.last = _.prev), _.prev && (_.prev.next = _.next), _.next && (_.next.prev = _.prev), Ha(e, d, _), Ha(e, _, y), Va(_, y, n), d = _, p = [], m = [], l = Ra(d.next);
				continue;
			}
		}
		if (_ !== l) {
			if (u !== void 0 && u.has(_)) {
				if (p.length < m.length) {
					var b = m[0], x;
					d = b.prev;
					var S = p[0], C = p[p.length - 1];
					for (x = 0; x < p.length; x += 1) Va(p[x], b, n);
					for (x = 0; x < m.length; x += 1) u.delete(m[x]);
					Ha(e, S.prev, C.next), Ha(e, d, S), Ha(e, C, b), l = b, d = C, --v, p = [], m = [];
				} else u.delete(_), Va(_, l, n), Ha(e, _.prev, _.next), Ha(e, _, d === null ? e.effect.first : d.next), Ha(e, d, _), d = _;
				continue;
			}
			for (p = [], m = []; l !== null && l !== _;) (u ??= new Set()).add(l), m.push(l), l = Ra(l.next);
			if (l === null) continue;
		}
		_.f & 33554432 || p.push(_), d = _, l = Ra(_.next);
	}
	if (e.outrogroups !== null) {
		for (let t of e.outrogroups) t.pending.size === 0 && (Ma(e, r(t.done)), e.outrogroups?.delete(t));
		e.outrogroups.size === 0 && (e.outrogroups = null);
	}
	if (l !== null || u !== void 0) {
		var w = [];
		if (u !== void 0) for (_ of u) _.f & 8192 || w.push(_);
		for (; l !== null;) !(l.f & 8192) && l !== e.fallback && w.push(l), l = Ra(l.next);
		var T = w.length;
		if (T > 0) {
			var ee = i & 4 && s === 0 ? n : null;
			if (o) {
				for (v = 0; v < T; v += 1) {
					var te = w[v].nodes?.a;
					te?.measure(), te?.capture_size();
				}
				for (v = 0; v < T; v += 1) w[v].nodes?.a?.set_position();
				for (v = 0; v < T; v += 1) w[v].nodes?.a?.set_transform();
			}
			Aa(e, w, ee);
		}
	}
	o && qe(() => {
		if (f !== void 0) for (_ of f) _.nodes?.a?.apply();
	});
}
function Ba(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? Xt(n) : Zt(n, !1, !1) : null, l = o & 2 ? Xt(i) : null;
	return {
		v: c,
		i: l,
		e: _r(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function Va(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 33554432) ? t.nodes.start : n; r !== null;) {
		var o = bn(r);
		if (Pn(a, r), r === i) return;
		r = o;
	}
}
function Ha(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
// node_modules/svelte/src/internal/client/dom/blocks/html.js
function Ua(e, t, n = !1, r = !1, i = !1, a = !1, o) {
	var s = e, c = "";
	if (n) {
		var l = e;
		D && (s = Se(yn(l)));
	}
	z(() => {
		var e = V;
		if (c === (c = t() ?? "")) D && Ce();
		else if (n && !D) e.nodes = null, qn(l, c), c !== "" && la(yn(l), jn(l));
		else if (e.nodes !== null && (Sr(e.nodes.start, e.nodes.end), e.nodes = null), c !== "") {
			if (D) {
				zn(O);
				for (var a = Ce(), o = a; a !== null && (kn(a) !== 8 || zn(a) !== "");) o = a, a = bn(a);
				if (a === null) throw ve(), pe;
				la(O, o), s = Se(a);
			} else {
				var u = Cn(r ? "svg" : i ? "math" : "template", r ? he : i ? ge : void 0);
				qn(u, c);
				var d = r || i ? u : u.content;
				if (la(yn(d), jn(d)), r || i) for (; yn(d);) Pn(s, yn(d));
				else Pn(s, d);
			}
		}
	});
}
// node_modules/svelte/src/internal/client/dom/elements/actions.js
function Wa(e, t, n) {
	pr(() => {
		var r = Li(() => t(e, n?.()) || {});
		if (n && r?.update) {
			var i = !1, a = {};
			mr(() => {
				var e = n();
				Ri(e), i && Oe(a, e) && (a = e, r.update(e));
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
	var o = e[ce];
	if (D || o !== n || o === void 0) {
		var s = Ta(n, r, a);
		D && s === Wn(e, "class") || (s == null ? Gn(e, "class") : t ? e.className = s : En(e, "class", s)), e[ce] = n;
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
	var i = e[le];
	if (D || i !== t) {
		var a = Oa(t, r);
		D && a === Wn(e, "style") || (a == null ? Gn(e, "style") : $n(e, a)), e[le] = t;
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
		if (!e(n)) return ye();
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
		n(a), e.__value = a, j !== null && r.add(j);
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
var ro = Symbol("class"), io = Symbol("style"), ao = Symbol("is custom element"), oo = Symbol("is html"), so = fe ? "link" : "LINK", co = fe ? "input" : "INPUT", lo = fe ? "option" : "OPTION", uo = fe ? "select" : "SELECT";
function fo(e) {
	if (D) {
		var t = !1, n = () => {
			if (!t) {
				if (t = !0, Kn(e, "value")) {
					var n = e.value;
					Y(e, "value", null), e.value = n;
				}
				if (Kn(e, "checked")) {
					var r = e.checked;
					Y(e, "checked", null), e.checked = r;
				}
			}
		};
		e[de] = n, qe(n), Nr();
	}
}
function po(e, t) {
	var n = _o(e);
	n.value === (n.value = t ?? void 0) || it == null && typeof t == "string" && e.value === t || Bn(e, t);
}
function mo(e, t) {
	var n = _o(e);
	n.checked !== (n.checked = t ?? void 0) && Vn(e, t);
}
function Y(e, t, n, r) {
	var i = _o(e);
	if (!(D && (i[t] = Wn(e, t), t === "src" || t === "srcset" || t === "href" && An(e) === so))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? Gn(e, t) : typeof n != "string" && yo(e).has(t) ? e[t] = n : (!D || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && En(e, t, n));
	}
}
function ho(e, t, n, r, i = !1, a = !1) {
	D && i && An(e) === co && ("defaultValue" in n || "defaultChecked" in n || fo(e));
	var o = _o(e), s = o[ao], c = !o[oo];
	let l = D && s;
	l && xe(!1);
	var u = t || {}, d = An(e) === lo, f = An(e) === uo;
	try {
		for (var p in t) !(p in n) && p[0] + p[1] !== "$$" && (n[p] = null);
		n.class ? n.class = Ca(n.class) : (r || n[ro]) && (n.class = null), n[io] && (n.style ??= null);
		var m = yo(e);
		if (it == null && An(e) === co && "type" in n && ("value" in n || "__value" in n)) {
			var h = n.type;
			(h !== u.type || h === void 0 && e.hasAttribute("type")) && (u.type = h, Y(e, "type", h, a));
		}
		for (let i in n) {
			let l = n[i];
			if (d && i === "value" && l == null) e.value = e.__value = "", u[i] = l;
			else if (i === "class") Ka(e, it == null && e.namespaceURI === "http://www.w3.org/1999/xhtml", l, r, t?.[ro], n[ro]), u[i] = l, u[ro] = n[ro];
			else if (i === "style") Ja(e, l, t?.[io], n[io]), u[i] = l, u[io] = n[io];
			else {
				var g = u[i];
				if (l !== g || l === void 0 && Kn(e, i)) {
					u[i] = l;
					var _ = i[0] + i[1];
					if (_ !== "$$" && !(_ !== "on" && i.length > 2 && _.toLowerCase() === "on")) {
						if (_ === "on") {
							let t = {}, n = "$$" + i, r = i.slice(2);
							var v = it == null && Hi(r);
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
						} else if (i === "style") Y(e, i, l);
						else if (i === "autofocus") it == null ? Ar(e, !!l) : l ? En(e, i, l) : Gn(e, i);
						else if (!s && (i === "__value" || i === "value" && l != null)) e.__value = l, (g == null || it != null || typeof l != "string" || e.value !== l) && Bn(e, l);
						else if (i === "selected" && d) Ya(e, l);
						else {
							var y = i;
							c || (y = Gi(y));
							var b = y === "defaultValue" || y === "defaultChecked";
							if (f && y === "defaultValue") continue;
							if (l == null && !s && !b) {
								if (o[i] = null, (y === "value" || y === "checked") && it == null) {
									let n = e, r = t === void 0;
									if (y === "value") {
										let e = n.defaultValue;
										Gn(n, y), Hn(n, e), Bn(n, n.__value = r ? e : null);
									} else {
										let e = n.defaultChecked;
										Gn(n, y), Un(n, e), Vn(n, r ? e : !1);
									}
								} else Gn(e, i), y === "value" && (e.__value = null);
							} else b && it != null ? (y === "defaultValue" ? Hn(e, l) : Un(e, l), y in o && (o[y] = me)) : b || (s || typeof l != "string") && m.has(y) ? (e[y] = l, y in o && (o[y] = me)) : (it != null || typeof l != "function") && Y(e, y, l, a);
						}
					}
				}
			}
		}
	} finally {
		l && xe(!0);
	}
	return u;
}
function go(e, t, n = [], r = [], i = [], a, o = !1, s = !1) {
	at(i, n, r, (n) => {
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
	return e[se] ??= {
		[ao]: An(e).includes("-"),
		[oo]: it == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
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
		if (a = To(e) ? Eo(a) : a, n(a), j !== null && r.add(j), await H(), a !== (a = t())) {
			var o = e.selectionStart, s = e.selectionEnd, c = e.value.length;
			if (e.value = a ?? "", s !== null) {
				var l = e.value.length;
				o === s && s === c && l > c ? (e.selectionStart = l, e.selectionEnd = l) : (e.selectionStart = o, e.selectionEnd = Math.min(s, l));
			}
		}
	}), (D && e.defaultValue !== e.value || Li(t) == null && e.value) && (n(To(e) ? Eo(e.value) : e.value), j !== null && r.add(j)), mr(() => {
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
		D && n.defaultChecked !== n.checked ? s = !0 : a ? (e ||= [], n.checked = e.includes(n.__value)) : n.checked = dn(n.__value, e);
	}), sr(() => {
		var e = o.indexOf(n);
		e !== -1 && o.splice(e, 1);
	}), xo.has(o) || (xo.add(o), qe(() => {
		o.sort((e, t) => e.compareDocumentPosition(t) === 4 ? -1 : 1), xo.delete(o);
	})), qe(() => {
		if (s) {
			var e = a ? wo(o, e, n.checked) : o.find((e) => e.checked)?.__value;
			i(e);
		}
	});
}
function Co(e, t, n = t) {
	Ir(e, "change", (t) => {
		n(t ? e.defaultChecked : e.checked);
	}), (D && e.defaultChecked !== e.checked || Li(t) == null) && n(e.checked), mr(() => {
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
	return e === t || e?.[ie] === t;
}
function Oo(e = nt(), t, n, r) {
	var i = Qe.r, a = V;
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
function X(e, t, n, r) {
	var i = !0, o = !!(n & 8), s = !!(n & 16), c = r, l = !0, u = void 0, d = () => s && i ? (u ??= st(r), U(u)) : (l && (l = !1, c = s ? Li(r) : r), c);
	let f;
	if (o) {
		var p = ie in e || oe in e;
		f = a(e, t)?.set ?? (p && t in e ? (n) => e[t] = n : void 0);
	}
	var m, h = !1;
	o ? [m, h] = Mo(() => e[t]) : m = e[t], m === void 0 && r !== void 0 && (m = d(), f && (i && Le(t), f(m)));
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
	var v = !1, y = (n & 1 ? st : lt)(() => (v = !1, g()));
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
	Qe === null && Ae("onMount"), cr(() => {
		let t = Li(e);
		if (typeof t == "function") return t;
	});
}
function Po(e) {
	Qe === null && Ae("onDestroy"), No(() => () => Li(e));
}
// node_modules/svelte/src/internal/disclose-version.js
hn(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= new Set()).add("5");
// com.juanelojga.leads/ui/src/lib/design.ts
function Fo(e, t = "pana-icon pana-icon--sm") {
	return window.PanaIcons?.svg(e, t) ?? "";
}
function Io(e, t = {}) {
	if (window.PanaToast) return window.PanaToast.show({
		message: e,
		...t
	});
	console.info("[toast]", e);
}
function Lo(e, [t, ...n]) {
	let r = window[t], i = r?.attach ?? r?.bind;
	typeof i == "function" ? i.call(r, e, ...n) : r === void 0 && console.warn(`[pana] ${t} is not loaded: add its component to panaTrick() in vite.config.ts`);
}
function Z(e = "screen-heading") {
	(document.getElementById(e) ?? document.getElementById("screen-heading"))?.focus();
}
function Ro(e, t) {
	let n = window.PanaMenu?.attach(e, [
		{ label: "Rename" },
		{ label: "Duplicate" },
		{ type: "divider" },
		{
			label: "Delete",
			destructive: !0
		}
	], t);
	return { destroy() {
		n?.el.remove();
	} };
}
function zo(e) {
	let t = (t) => {
		if (t.key !== "Tab" || !e.open) return;
		let n = Array.from(e.querySelectorAll("button,input,textarea,select,a[href],[tabindex=\"0\"]")).filter((e) => !e.matches(":disabled") && e.tabIndex >= 0 && e.getClientRects().length), r = n.at(0), i = n.at(-1);
		r && i && (n.some((e) => e === document.activeElement) && document.activeElement !== (t.shiftKey ? r : i) || (t.preventDefault(), (t.shiftKey ? i : r).focus()));
	};
	return e.addEventListener("keydown", t), { destroy() {
		e.removeEventListener("keydown", t), e.open && (e.id === "filters-sheet" && window.PanaSheet ? window.PanaSheet.close(e) : e.close());
	} };
}
// node_modules/svelte/src/reactivity/set.js
var Bo = [
	"forEach",
	"isDisjointFrom",
	"isSubsetOf",
	"isSupersetOf"
], Vo = [
	"difference",
	"intersection",
	"symmetricDifference",
	"union"
], Ho = !1, Uo = class e extends Set {
	#e = new Map();
	#t = N(0);
	#n = N(0);
	#r = $r || -1;
	constructor(e) {
		if (super(), e) {
			for (var t of e) super.add(t);
			this.#n.v = super.size;
		}
		Ho || this.#a();
	}
	#i(e) {
		return $r === this.#r ? N(e) : Xt(e);
	}
	#a() {
		Ho = !0;
		var t = e.prototype, n = Set.prototype;
		for (let e of Bo) t[e] = function(...t) {
			return U(this.#t), n[e].apply(this, t);
		};
		for (let r of Vo) t[r] = function(...t) {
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
}, Wo = class extends Map {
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
}, Go = Symbol("replace"), Ko = class extends URLSearchParams {
	#e = N(0);
	#t = Jo();
	#n = !1;
	#r() {
		if (!this.#t || this.#n) return;
		this.#n = !0;
		let e = super.toString();
		this.#t.search = e && `?${e}`, this.#n = !1;
	}
	[Go](e) {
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
}, qo = null;
function Jo() {
	return qo;
}
// com.juanelojga.leads/ui/src/lib/values.ts
function Yo(e) {
	return e.confirmed !== void 0 && e.candidates !== void 0 ? e.confirmed + " of " + e.total + " confirmed · " + e.candidates + (e.candidates === 1 ? " candidate" : " candidates") : e.done + " of " + e.total + (e.kind === "company_search" && e.state === "finished" ? " saved" : " done");
}
var Xo = {
	pending: "Pending",
	approved: "Approved",
	rejected: "Rejected"
}, Zo = new Intl.DateTimeFormat(void 0, {
	dateStyle: "medium",
	timeStyle: "short"
}), Qo = (e) => Zo.format(new Date(e)), $o = {
	verified: "Verified",
	risky: "Risky",
	probable: "Probable",
	not_found: "Not found",
	never: "Never searched",
	missing: "Not found or never searched"
}, es = Object.entries($o).map(([e, t]) => ({
	value: e,
	label: t
})), ts = (e, t) => e.cells[t.id]?.value || "Row " + e.id, ns = {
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
}, rs = (e) => e.map((e) => ({
	value: e,
	label: e
})), is = Object.entries(ns).map(([e, t]) => ({
	value: e,
	label: t
})), as = (e) => e === "ai" || e === "fit_score" || e === "find_people" || e === "work_email", os = (e) => !as(e.type);
function ss(e) {
	return e.type === "work_email" ? "email" : e.type === "ai" ? e.settings.answer === "number" ? "number" : "textarea" : e.type === "fit_score" || e.builtin === "domain" ? "text" : e.type === "link" ? "url" : e.type;
}
var cs = [
	"is",
	"is_not",
	"is_empty",
	"is_not_empty",
	"greater_than",
	"less_than"
], ls = (e) => e.map((e) => ({
	value: e,
	label: e.replaceAll("_", " ")
}));
function us(e) {
	let t = {
		label: "Empty",
		value: ""
	};
	if (e.type === "fit_score") return [t, ...rs([
		"Fit",
		"Maybe",
		"No fit"
	])];
	if (e.settings.answer === "yes_no") return [t, ...rs(["Yes", "No"])];
	if (e.type === "choice" || e.settings.answer === "choice") return [t, ...rs(e.settings.choices ?? [])];
}
function ds(e) {
	return e.type === "work_email" ? "A typed address is Probable. Runs skip it until you clear it." : as(e.type) ? "Runs skip values changed by hand. Clear this value to include it again." : e.builtin === "domain" ? "Enter a domain like example.com." : e.type === "date" ? "Use YYYY-MM-DD." : e.type === "link" ? "Use a domain or an HTTP or HTTPS link." : "";
}
var fs = (e) => /^https?:\/\//i.test(e) ? e : "", ps = new Intl.DateTimeFormat(void 0, { dateStyle: "medium" });
function ms(e) {
	let t = new Date(e);
	return Number.isNaN(t.getTime()) ? e : ps.format(t);
}
function hs(e, t) {
	return t === "find_people" && e?.value ? e.value + (e.value === "1" ? " person" : " people") : t === "checkbox" && e?.value ? e.value === "true" ? "True" : "False" : e?.value ?? "";
}
var gs = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	minimumFractionDigits: 2,
	maximumFractionDigits: 6
}), _s = (e) => gs.format(e), vs = class extends Error {};
async function Q(e) {
	let t = await e;
	if (t && t.ok === !1) throw new vs(t.error || "Something went wrong");
	return t;
}
var ys = (e) => e.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replaceAll("ß", "ss").replaceAll("ς", "σ");
function bs(e) {
	async function t({ search: t, before: n }, r = () => !0) {
		let i = ys(t.trim()), a = [];
		for (; r();) {
			let t = await Q(e.query("list_do_not_contact", {
				search: "",
				before: n
			}));
			if (!i) return t;
			for (let e of t.items) if (ys(e.value).includes(i) || ys(e.reason).includes(i)) {
				if (a.length === 100) return {
					ok: !0,
					items: a,
					next: a[99].id
				};
				a.push(e);
			}
			if (!t.next) break;
			n = String(t.next);
		}
		return {
			ok: !0,
			items: a
		};
	}
	return {
		trickId: e.id,
		listTables: () => Q(e.query("list_tables")),
		tableCreated: (t) => Q(e.sendEvent("table_created", t)),
		getTable: (t) => Q(e.query("get_table", t)),
		tableRenamed: (t) => Q(e.sendEvent("table_renamed", t)),
		tableRemoved: (t) => Q(e.sendEvent("table_removed", t)),
		columnAdded: (t) => Q(e.sendEvent("column_added", t)),
		rowAdded: (t) => Q(e.sendEvent("row_added", t)),
		listRows: (t) => Q(e.query("list_rows", t)),
		getRow: (t) => Q(e.query("get_row", t)),
		cellEdited: (t) => Q(e.sendEvent("cell_edited", t)),
		rowsRemoved: (t) => Q(e.sendEvent("rows_removed", t)),
		columnChanged: (t) => Q(e.sendEvent("column_changed", t)),
		columnMoved: (t) => Q(e.sendEvent("column_moved", t)),
		columnHidden: (t) => Q(e.sendEvent("column_hidden", t)),
		columnRemoved: (t) => Q(e.sendEvent("column_removed", t)),
		importStarted: (t) => Q(e.sendEvent("import_started", t)),
		importChunkAdded: (t) => Q(e.sendEvent("import_chunk_added", t)),
		importPreview: (t) => Q(e.query("import_preview", t)),
		importFinished: (t) => Q(e.sendEvent("import_finished", t)),
		companySearchStarted: (t) => Q(e.sendEvent("company_search_started", t)),
		listRuns: (t) => Q(e.query("list_runs", t)),
		runStopped: (t) => Q(e.sendEvent("run_stopped", t)),
		runResumed: async ({ id: t, review: n }) => n?.column_id ? {
			ok: !0,
			left: (await Q(e.sendEvent("run_started", {
				column_id: n.column_id,
				scope: n.scope,
				row_ids: JSON.stringify({
					resume: t,
					revision: n.resume_revision
				}),
				redo: !1,
				expected_rows: n.left,
				expected_cost: n.resume_cost ?? 0
			}))).rows
		} : Q(e.sendEvent("run_resumed", { id: t })),
		columnSaved: (t) => Q(e.sendEvent("column_saved", t)),
		runPreview: (t) => Q(e.query("run_preview", {
			...t,
			row_ids: JSON.stringify({ ids: JSON.parse(t.row_ids) })
		})),
		runStarted: (t) => Q(e.sendEvent("run_started", t)),
		tableDuplicated: (t) => Q(e.sendEvent("table_duplicated", t)),
		tregStatus: () => Q(e.query("treg_status")),
		tregConnected: (t) => Q(e.sendEvent("treg_connected", t)),
		tregLimitsSet: (t) => Q(e.sendEvent("treg_limits_set", t)),
		tregDisconnected: () => Q(e.sendEvent("treg_disconnected")),
		personRejected: (t) => Q(e.sendEvent("person_rejected", t)),
		decisionUndone: (t) => Q(e.sendEvent("decision_undone", t)),
		listDoNotContact: t,
		doNotContactAdded: (t) => Q(e.sendEvent("do_not_contact_added", t)),
		doNotContactRemoved: (t) => Q(e.sendEvent("do_not_contact_removed", t)),
		personDeleted: (t) => Q(e.sendEvent("person_deleted", t)),
		personApproved: (t) => Q(e.sendEvent("person_approved", t)),
		peopleApproved: (t) => Q(e.sendEvent("people_approved", t)),
		exportTable: (t) => Q(e.query("export_table", t))
	};
}
// com.juanelojga.leads/ui/src/lib/drafts.ts
var xs = () => ({
	text: "",
	sent: "",
	importId: 0,
	preview: null,
	targets: [],
	mapping: [],
	dedupe: ""
}), Ss = () => ({
	method: "Start empty",
	name: "",
	kind: "companies",
	description: "",
	maximum: "5",
	tryTreg: !1,
	tableId: 0,
	csv: {
		...xs(),
		files: [],
		reading: !1,
		error: ""
	},
	paste: xs(),
	result: null,
	checkRun: !1,
	startError: "",
	previousRun: 0
});
async function Cs(e, t) {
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
var ws = (e, t) => e + "-" + (t ?? "new");
function Ts(e) {
	let t = e?.only_run_if || void 0;
	return {
		name: e?.name ?? "",
		type: e?.type ?? "text",
		question: e?.settings.question ?? "",
		answer: e?.settings.answer ?? "text",
		choices: e?.settings.choices?.join("\n") ?? "",
		typed: "",
		ideal: e?.settings.ideal_customer ?? "",
		titles: e?.settings.titles?.join("\n") ?? "",
		nextTitle: "",
		maximum: String(e?.settings.max_people ?? 1),
		tryTreg: e?.settings.try_treg ?? !1,
		condition: t ? String(t.column_id) : "",
		op: t?.op ?? "is",
		value: t?.value ?? ""
	};
}
var Es = {
	"Column name": ({ name: e }) => ({ name: e }),
	"Job titles": ({ titles: e, nextTitle: t }) => ({
		titles: e,
		nextTitle: t
	}),
	"People per company": ({ maximum: e }) => ({ maximum: e }),
	"Try treg": ({ tryTreg: e }) => ({ tryTreg: e }),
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
function Ds(e) {
	return {
		...Ts(e),
		base: Ts(e),
		conflicts: [],
		redo: !1
	};
}
function Os(e) {
	for (let t of Object.values(Es)) Object.assign(e.base, t(e));
	e.conflicts = [];
}
function ks(e, t) {
	Object.assign(e, Es[t](e.base));
}
function As(e, t) {
	let n = Ts(t);
	for (let t of Object.keys(Es)) {
		let r = Es[t], i = JSON.stringify(r(e.base)), a = JSON.stringify(r(n));
		if (a === i) continue;
		let o = JSON.stringify(r(e));
		Object.assign(e.base, r(n)), e.conflicts = e.conflicts.filter((e) => e !== t), o === i ? ks(e, t) : o !== a && e.conflicts.push(t);
	}
}
function js(e, t) {
	if (t) for (let t of e.conflicts) ks(e, t);
	e.conflicts = [];
}
function Ms(e, t, n) {
	let r = e.base;
	return t === "Only run if" ? r.condition ? [
		n.find((e) => String(e.id) === r.condition)?.name,
		r.op.replaceAll("_", " "),
		r.value
	].join(" ") : "No condition" : t === "Try treg" ? r.tryTreg ? "On" : "Off" : t === "Answer" ? r.choices.split("\n").filter(Boolean).join(", ") || r.answer.replace("_", " or ") : Object.values(Es[t](r)).join(" ");
}
function Ns(e, t = "") {
	let n = e.split("\n").map((e) => e.trim()).filter(Boolean), r = t.trim();
	return r && !n.includes(r) && n.push(r), n;
}
function Ps(e) {
	let t = Ns(e.choices, e.type === "ai" ? e.typed : ""), n = {};
	e.type === "ai" ? n = {
		question: e.question,
		answer: e.answer,
		choices: e.answer === "choice" ? t : []
	} : e.type === "fit_score" ? n = { ideal_customer: e.ideal } : e.type === "choice" ? n = { choices: t } : e.type === "work_email" ? n = { try_treg: e.tryTreg } : e.type === "find_people" && (n = {
		titles: Ns(e.titles, e.nextTitle),
		max_people: Number(e.maximum),
		try_treg: e.tryTreg
	});
	let r = as(e.type) && e.condition ? JSON.stringify({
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
var Fs = () => ({
	search: "",
	filters: [],
	sort: "",
	direction: "asc",
	offset: 0,
	columnsOpen: !1,
	historyOpen: !1,
	runOpen: !1,
	selected: []
}), Is = { screen: "tables" }, Ls = () => ({
	ok: !0,
	items: [],
	matching: 0,
	total: 0
}), Rs = (e, t) => e instanceof vs ? e.message : t, zs = (e, t = "row") => e.toLocaleString() + " " + t + (e === 1 ? "" : "s"), Bs = {
	queued: "Queued",
	working: "Working",
	checking: "Checking",
	paused: "Paused",
	failed: "Failed",
	not_found: "Not found",
	empty: "Empty",
	done: "Done"
}, Vs = class {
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
	#t = N(ln(Is));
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
	get treg() {
		return U(this.#s);
	}
	set treg(e) {
		P(this.#s, e);
	}
	#c = N(ln({}));
	get amounts() {
		return U(this.#c);
	}
	set amounts(e) {
		P(this.#c, e, !0);
	}
	#l = N({
		ok: !0,
		items: []
	});
	get contactPage() {
		return U(this.#l);
	}
	set contactPage(e) {
		P(this.#l, e);
	}
	#u = N(ln({
		search: "",
		cursors: []
	}));
	get contactView() {
		return U(this.#u);
	}
	set contactView(e) {
		P(this.#u, e, !0);
	}
	#d = N(ln({
		open: !1,
		text: "",
		reason: "",
		file: Ss().csv
	}));
	get contactDraft() {
		return U(this.#d);
	}
	set contactDraft(e) {
		P(this.#d, e, !0);
	}
	#f = N([]);
	get tables() {
		return U(this.#f);
	}
	set tables(e) {
		P(this.#f, e);
	}
	#p = N(null);
	get table() {
		return U(this.#p);
	}
	set table(e) {
		P(this.#p, e);
	}
	#m = N([]);
	get columns() {
		return U(this.#m);
	}
	set columns(e) {
		P(this.#m, e);
	}
	#h = N(Ls());
	get page() {
		return U(this.#h);
	}
	set page(e) {
		P(this.#h, e);
	}
	#g = N(null);
	get row() {
		return U(this.#g);
	}
	set row(e) {
		P(this.#g, e);
	}
	#_ = N([]);
	get runs() {
		return U(this.#_);
	}
	set runs(e) {
		P(this.#_, e);
	}
	#v = N();
	get tableSpending() {
		return U(this.#v);
	}
	set tableSpending(e) {
		P(this.#v, e);
	}
	#y = N([]);
	get testRows() {
		return U(this.#y);
	}
	set testRows(e) {
		P(this.#y, e);
	}
	#b = A(() => this.runs.find((e) => e.column_id === this.route.column && e.scope === "test"));
	get testRun() {
		return U(this.#b);
	}
	set testRun(e) {
		P(this.#b, e);
	}
	#x = A(() => this.runs.find((e) => e.state === "running" || e.state === "paused"));
	get running() {
		return U(this.#x);
	}
	set running(e) {
		P(this.#x, e);
	}
	#S = N(0);
	get tableGeneration() {
		return U(this.#S);
	}
	set tableGeneration(e) {
		P(this.#S, e, !0);
	}
	#C = N(ln(Fs()));
	get view() {
		return U(this.#C);
	}
	set view(e) {
		P(this.#C, e, !0);
	}
	#w = A(() => this.view.selected.map((e) => e.id));
	get selectedIds() {
		return U(this.#w);
	}
	set selectedIds(e) {
		P(this.#w, e);
	}
	#T = N(ln({
		runs: {},
		filters: {},
		create: {},
		columns: {},
		rows: {},
		edits: {},
		names: {}
	}));
	get drafts() {
		return U(this.#T);
	}
	set drafts(e) {
		P(this.#T, e, !0);
	}
	#E = 0;
	#D = null;
	#O;
	#k = [];
	#A = !0;
	#j;
	#M = new Wo();
	constructor(e) {
		this.api = e;
	}
	hasUnsavedEdit(e, t, n) {
		let r = this.drafts.edits[e];
		return r?.column === t && r.value !== n;
	}
	#N(e, t) {
		let n = JSON.stringify(t);
		return this.#M.get(e) !== n && (this.#M.set(e, n), !0);
	}
	#P(e) {
		let t = document.getElementById("grid"), n = {
			top: window.scrollY,
			gridTop: t?.scrollTop ?? 0,
			gridLeft: t?.scrollLeft ?? 0,
			focus: document.activeElement?.id ?? ""
		};
		this.route.table && e.table !== this.route.table && (n.viewId = this.#k.push(this.view) - 1), history.replaceState({
			leads: Ue(this.route),
			position: n
		}, "");
	}
	attachColumn(e) {
		this.route.column = e, history.replaceState({ leads: Ue(this.route) }, "");
	}
	attachImport(e) {
		this.route.table = e, history.replaceState({ leads: Ue(this.route) }, "");
	}
	async open(e, t = !1) {
		return t || this.#P(e), history[t ? "replaceState" : "pushState"]({ leads: Ue(e) }, ""), this.#F(e);
	}
	#F(e, t) {
		return clearTimeout(this.#j), e.table !== this.route.table && (this.view = this.#k[t?.viewId ?? -1] ?? Fs(), this.table = null, this.columns = [], this.runs = [], this.tableSpending = void 0, this.testRows = [], this.page = Ls(), this.#M.clear()), this.decision?.resolve(!1), this.route = e, this.problem = "", this.notice = this.nextNotice, this.nextNotice = "", this.ready = !1, this.changing = !1, this.#O = t, this.#A = !0, this.refresh();
	}
	back(e) {
		let t = window.navigation;
		t?.canGoBack ? t.back() : this.open(e, !0);
	}
	#I(e, t, n = this.view.filters, r = this.view.sort) {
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
					let n = await this.#I(t.table, i);
					a = n.items[e === 1 ? 0 : n.items.length - 1];
				}
				if (this.route !== t) return;
				this.busy = "", a ? await this.open({
					...t,
					row: a.id,
					rowOffset: i
				}, !0) : await this.refresh();
			} catch (e) {
				this.problem = Rs(e, "Couldn't load the row. Try again.");
			} finally {
				this.busy = "";
			}
		}
	}
	async #L(e) {
		if (!this.#A || (await H(), e !== this.#E)) return;
		let t = this.#O;
		this.#A = !1;
		let n = document.getElementById("grid");
		n && (n.scrollTop = t?.gridTop ?? 0, n.scrollLeft = t?.gridLeft ?? 0), (window.scrollY || t?.top) && window.scrollTo(0, t?.top ?? 0), (t?.focus && document.getElementById(t.focus) || document.querySelector("#screen-heading, h1, [role=alert]"))?.focus({ preventScroll: !0 });
	}
	async #R(e, t, n) {
		let r = new Wo();
		for (let i of t) {
			if (r.has(i)) continue;
			let t = await this.api.listRows({
				table_id: e,
				offset: `row:${i}`,
				search: "",
				filters: "[]",
				sort: "",
				direction: "asc"
			});
			if (n !== this.#E) return [];
			for (let e of t.items) r.set(e.id, e);
		}
		return t.flatMap((e) => r.get(e) ?? []);
	}
	async #z(e, t, n) {
		let r = e.table, i = e.row ? (await this.api.getRow({ id: e.row })).row : null;
		if (n !== this.#E || (i && !r && (r = i.table_id, this.route = {
			...e,
			table: r
		}, history.replaceState({ leads: Ue(this.route) }, "")), !r)) return;
		let a = r, o = t && this.table ? null : await this.api.getTable({ id: r });
		if (n !== this.#E) return;
		let s = o?.columns ?? this.columns, c = () => {
			if (o && this.#N("table", o.table) && (this.table = o.table), o && this.#N("columns", s)) {
				this.columns = s;
				for (let e of s) {
					let t = this.drafts.columns[ws(a, e.id)];
					t && As(t, e);
				}
			}
		};
		if (e.screen === "new" || e.screen === "add") return c();
		let l = this.view;
		if (e.emailStatus && this.#A) {
			let t = s.find((e) => e.type === "work_email");
			t && es.some((t) => t.value === e.emailStatus) ? l.filters = [{
				column_id: t.id,
				op: "email_status_is",
				value: e.emailStatus
			}] : this.notice = "This email filter is unavailable. Showing all rows.";
		}
		let u = l.filters.filter((e) => e.op === "approval_is" || e.op === "blocked_is" || s.some((t) => t.id === e.column_id)), d = s.some((e) => String(e.id) === l.sort) ? l.sort : "", { items: f, spending: p } = await this.api.listRuns({ table_id: a });
		if (n !== this.#E) return;
		if (e.screen === "column") {
			if (e.column && !s.some((t) => t.id === e.column)) throw new vs("That column no longer exists.");
			let t = f.find((t) => t.column_id === e.column && t.scope === "test"), r = await this.#R(a, t?.row_ids ?? [], n);
			if (n !== this.#E) return;
			c(), this.#N("runs", f) && (this.runs = f), this.#N("testRows", r) && (this.testRows = r);
			return;
		}
		let m = await this.#I(a, e.row ? `row:${e.row}` : l.offset, u, d);
		if (n !== this.#E) return;
		if (e.row) this.route.rowOffset = m.offset ?? l.offset;
		else if (l.offset && l.offset >= m.matching && (l.offset = Math.max(0, Math.floor((m.matching - 1) / 100) * 100), m = await this.#I(a, l.offset, u, d), n !== this.#E)) return;
		(u.length !== l.filters.length || d !== l.sort) && (l.filters = u, l.sort = d, l.selected = []), c(), i && this.#N("row", i) && (this.row = i), this.#N("runs", f) && (this.runs = f), this.#N("tableSpending", p) && (this.tableSpending = p);
		let h = this.#N("page", m);
		if (t && h && this.tableGeneration++, h && (this.page = m), e.screen === "table" && l.selected.length) {
			let e = new Wo(m.items.map((e) => [e.id, e])), t = this.table?.kind === "people" && m.matching > 100, n = l.selected.filter((n) => t || e.has(n.id)).map((t) => e.get(t.id) ?? t);
			(n.length !== l.selected.length || n.some((e, t) => e.revision !== l.selected[t].revision)) && (l.selected = n);
		}
	}
	async #B(e, t) {
		let n = this.route;
		try {
			if (!t && (n.screen === "column" || n.screen === "new" && !n.table)) {
				let t = await this.api.tregStatus().catch(() => null);
				if (e !== this.#E) return;
				this.treg = t;
			}
			if (n.screen === "contacts") {
				let { search: t, cursors: n } = this.contactView, r = () => e === this.#E, i = n.length;
				for (;;) {
					let e = await this.api.listDoNotContact({
						search: t,
						before: String(n[i - 1] ?? "")
					}, r);
					if (!r()) return;
					if (e.items.length || !i) {
						i !== n.length && (this.contactView.cursors = n.slice(0, i)), this.#N("contacts", e) && (this.contactPage = e);
						break;
					}
					i--;
				}
			} else if (n.screen === "treg") {
				let t = await this.api.tregStatus();
				e === this.#E && (this.treg = t);
			} else if (n.screen === "tables") {
				let t = await this.api.listTables();
				e === this.#E && this.#N("tables", t.items) && (this.tables = t.items);
			} else (n.table || n.row) && await this.#z(n, t, e);
			if (e !== this.#E) return;
			this.ready = !0, this.changing = !1, this.problem = "";
		} catch (t) {
			if (e !== this.#E) return;
			if (t instanceof vs && t.message.endsWith("no longer exists.")) {
				let e = !n.deep && n.table && !t.message.includes("table") ? {
					screen: "table",
					table: n.table
				} : Is;
				this.open(e, !0), this.notice = t.message;
				return;
			}
			this.problem = Rs(t, this.changing && n.screen === "contacts" ? "Couldn't load these entries. Try again or clear your search." : this.changing ? "Couldn't load these results. Try again or clear your filters." : this.ready ? "Couldn't refresh. Showing the last results." : "Couldn't load this view. Check your connection.");
		}
		e === this.#E && await this.#L(e);
	}
	refresh = (e = !1) => (!e && this.route.screen === "table" && this.tableGeneration++, this.#E++, this.#D ||= this.#V(e), this.#D);
	async #V(e) {
		try {
			let t;
			do
				t = this.#E, await this.#B(t, e), e = !1;
			while (t !== this.#E);
		} finally {
			this.#D = null;
		}
	}
	changeContacts(e, t = [], n = 0) {
		this.changing = !0, this.contactView = {
			search: e,
			cursors: t
		}, clearTimeout(this.#j), n ? (this.#E++, this.#j = setTimeout(() => void this.refresh(), n)) : this.refresh();
	}
	changeView(e, t = 0) {
		this.route.emailStatus && e.filters && (delete this.route.emailStatus, history.replaceState({ leads: Ue(this.route) }, "")), this.changing = !0;
		let n = this.table?.kind === "people" && Object.keys(e).length === 1 && e.offset !== void 0;
		Object.assign(this.view, {
			offset: 0,
			selected: n ? this.view.selected : []
		}, e), clearTimeout(this.#j), t ? (this.#E++, this.#j = setTimeout(() => void this.refresh(), t)) : this.refresh();
	}
	watch() {
		history.scrollRestoration = "manual";
		let e = history.state, t = new Ko(location.search), n = t.get("row"), r = t.get("table");
		if (e?.leads) this.#F(e.leads, e.position);
		else if (history.replaceState({ leads: Is }, ""), t.get("treg") === "1") this.open({ screen: "treg" });
		else if (n || r) {
			let e = Number(n || r);
			Number.isSafeInteger(e) && e > 0 ? this.open(n ? {
				screen: "row",
				row: e,
				deep: !0
			} : {
				screen: "table",
				table: e,
				...t.has("email_status") ? { emailStatus: t.get("email_status") } : {}
			}) : (this.notice = "This link is no longer available.", this.refresh());
		} else this.refresh();
		let i = (e) => {
			this.#F(e.state?.leads ?? Is, e.state?.position);
		}, a = () => {
			document.hidden || this.refresh();
		}, o = (e) => {
			e.source === window.parent && e.data?.type === "mano-trick-data-changed" && e.data.trick_id === this.api.trickId && a();
		}, s = setInterval(() => {
			!document.hidden && !this.#D && this.running?.state === "running" && [
				"table",
				"column",
				"row"
			].includes(this.route.screen) && this.refresh(!0);
		}, 5e3);
		return window.addEventListener("popstate", i), window.addEventListener("message", o), document.addEventListener("visibilitychange", a), () => {
			clearInterval(s), clearTimeout(this.#j), window.removeEventListener("popstate", i), window.removeEventListener("message", o), document.removeEventListener("visibilitychange", a);
		};
	}
}, Hs = G("<option> </option>"), Us = G("<select></select>"), Ws = G("<div class=\"pana-text-area\"><textarea></textarea></div>"), Gs = G("<input/>"), Ks = G("<div><input/></div>"), qs = G("<div> </div>"), Js = G("<div class=\"pana-field\"><div class=\"pana-field__labels\"><label class=\"pana-field__label\"> </label></div> <div class=\"pana-field__control\"><!></div> <!></div>");
function $(e, t) {
	et(t, !0);
	let n = X(t, "value", 15), r = X(t, "hint", 3, ""), i = X(t, "error", 3, ""), a = X(t, "kind", 3, "text"), o = X(t, "disabled", 3, !1), s = X(t, "placeholder", 3, ""), c = A(() => ({
		id: t.id,
		disabled: o(),
		"aria-invalid": i() ? !0 : void 0,
		"aria-describedby": i() || r() ? t.id + "-status" : void 0
	}));
	var l = Js(), u = F(l), d = F(u), f = L(d, !0);
	k(u);
	var p = R(u, 2), m = F(p), h = (e) => {
		var r = Us(), i = (e) => t.onchange?.(e.currentTarget.value);
		go(r, () => ({
			...U(c),
			class: "pana-selector",
			onchange: i
		})), La(r, 21, () => t.options, ka, (e, t) => {
			var n = Hs(), r = L(n, !0), i = {};
			z(() => {
				q(r, U(t).label), i !== (i = U(t).value) && (n.value = (n.__value = i) ?? "");
			}), K(e, n);
		}), k(r), eo(r, n), K(e, r);
	}, g = (e) => {
		var r = Ws(), i = F(r);
		jr(i);
		var a = (e) => t.onchange?.(e.currentTarget.value);
		go(i, () => ({
			...U(c),
			rows: "4",
			class: "pana-text-area__control",
			placeholder: s(),
			oninput: a
		})), k(r), bo(i, n), K(e, r);
	}, _ = (e) => {
		var r = Gs(), i = (e) => {
			n(String(e.currentTarget.checked)), t.onchange?.(n() ?? "");
		};
		go(r, () => ({
			...U(c),
			type: "checkbox",
			class: "pana-checkbox",
			checked: n() === "true",
			onchange: i
		}), void 0, void 0, void 0, void 0, !0), K(e, r);
	}, v = (e) => {
		var r = Ks();
		let o;
		var l = F(r), u = (e) => {
			n(e.currentTarget.value), t.onchange?.(n() ?? "");
		};
		go(l, () => ({
			...U(c),
			class: "pana-text-input__input",
			type: a() === "number" ? "text" : a(),
			inputmode: a() === "number" ? "decimal" : void 0,
			placeholder: s(),
			value: n(),
			oninput: u
		}), void 0, void 0, void 0, void 0, !0), k(r), Wa(r, (e, t) => Lo?.(e, t), () => ["PanaTextInput"]), z(() => o = Ka(r, 1, "pana-text-input", null, o, { "pana-text-input--error": !!i() })), K(e, r);
	};
	J(m, (e) => {
		t.options ? e(h) : a() === "textarea" ? e(g, 1) : a() === "checkbox" ? e(_, 2) : e(v, -1);
	}), k(p);
	var y = R(p, 2), b = (e) => {
		var n = qs();
		let a;
		var o = L(n, !0);
		z(() => {
			Y(n, "id", `${t.id ?? ""}-status`), a = Ka(n, 1, "pana-field__status", null, a, { "pana-field__status--error": !!i() }), Y(n, "role", i() ? "alert" : void 0), q(o, i() || r());
		}), K(e, n);
	};
	J(y, (e) => {
		(i() || r()) && e(b);
	}), k(l), z(() => {
		Y(d, "for", t.id), q(f, t.label);
	}), K(e, l), tt();
}
// com.juanelojga.leads/ui/src/lib/AddContacts.svelte
var Ys = G("<p id=\"list-file-error\" role=\"alert\"> </p>"), Xs = G("<form class=\"stack setup\" novalidate=\"\"><!> <div class=\"pana-field\"><label class=\"pana-file-input\" data-pana-file-input=\"\"><span class=\"pana-file-input__text\">Choose a list file</span> <input class=\"pana-file-input__native\" type=\"file\" id=\"entries-file\" accept=\".txt,.csv,text/plain,text/csv\"/></label> <ul class=\"pana-file-input__files\"></ul> <!></div> <!> <div class=\"actions\"><button class=\"pana-button pana-button--secondary\" type=\"button\">Cancel</button> <button class=\"pana-button pana-button--primary\" type=\"submit\"> </button></div></form>");
function Zs(e, t) {
	et(t, !0);
	let n = X(t, "store", 7), r = X(t, "feedback", 15), i = A(() => n().contactDraft), a = A(() => U(i).file), o = A(() => [U(i).text, U(a).text].join("\n").split(/\r\n?|\n/).map((e) => e.trim()).filter(Boolean)), s = A(() => U(a).reading || !!n().busy), c = N(""), l = N("");
	function u(e) {
		U(a).files.length && window.PanaFileInput?.add(e, U(a).files);
		let t = async (t) => {
			let n = t.detail.files, r = n.length < U(a).files.length;
			P(c, P(l, ""), !0), await Cs(U(a), n), e.isConnected && (r || U(a).error) && Z("entries-file");
		};
		return e.addEventListener("pana-files", t), { destroy: () => e.removeEventListener("pana-files", t) };
	}
	async function d(e, t) {
		P(l, e, !0), P(c, t, !0), await H(), Z(e);
	}
	async function f(e = "", t = "") {
		n().contactDraft = {
			open: !1,
			text: e,
			reason: t,
			file: Ss().csv
		}, await H(), n().route.screen === "contacts" && Z("add-entries");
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
				r(e.added + " added · " + e.already_listed + " already listed · " + e.invalid.length + " invalid · " + e.unapproved + " lost approval."), n().contactView.cursors = [], await f(e.invalid.join("\n"), e.invalid.length ? p.reason : ""), t === n().route && await n().refresh();
			} catch (e) {
				if (t !== n().route || (await n().refresh(), t !== n().route)) return;
				await d(u, Rs(e, "Couldn't confirm the changes. Check the list and try again."));
			} finally {
				n().busy = "", await H(), t === n().route && Z(U(c) ? u : "add-entries");
			}
		}
	}
	var m = Xs(), h = F(m);
	{
		let e = A(() => !!n().busy), t = A(() => U(l) === "entries-text" ? U(c) : "");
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
	k(_), Wa(_, (e) => u?.(e));
	var y = R(_, 2), b = R(y, 2), x = (e) => {
		var t = Ys(), n = L(t, !0);
		z(() => q(n, U(a).error || U(c))), K(e, t);
	};
	J(b, (e) => {
		(U(a).error || U(l) === "entries-file") && e(x);
	}), k(g);
	var S = R(g, 2);
	{
		let e = A(() => !!n().busy), t = A(() => U(l) === "entries-reason" ? U(c) : "");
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
	k(C), k(m), z(() => {
		_.inert = !!n().busy, v.disabled = U(s), Y(v, "aria-invalid", !!U(a).error || U(l) === "entries-file" && !!U(c)), Y(v, "aria-describedby", U(a).error || U(l) === "entries-file" ? "list-file-error" : void 0), y.inert = !!n().busy, w.disabled = !!n().busy, T.disabled = U(s), Y(T, "aria-busy", U(s)), q(E, U(a).reading ? "Reading…" : n().busy === "add-entries" ? "Adding…" : "Add to list");
	}), $i("submit", m, p), W("click", w, () => f()), K(e, m), tt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/Contacts.svelte
var Qs = G("<button type=\"button\" id=\"add-entries\" class=\"pana-button pana-button--primary\"> </button>"), $s = G("<p role=\"status\"> </p>"), ec = G("<button class=\"pana-button pana-button--secondary\" type=\"button\">Clear search</button>"), tc = G("<p role=\"alert\"> </p>"), nc = G("<div class=\"pana-skeleton\" aria-hidden=\"true\" style=\"--pana-skeleton-height: 48px\"></div>"), rc = G("<span class=\"pana-list__description\"> </span>"), ic = G("<li class=\"pana-list__item\"><div class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <!> <span class=\"pana-list__description\"> <time class=\"svelte-ts0oc2\"> </time></span></div> <span class=\"pana-list__end\"><button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\"> </button></span></li>"), ac = G("<ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Do not contact entries\"></ul>"), oc = G("<div class=\"pana-empty-state\" role=\"status\"><div class=\"pana-empty-state__text\"><h2 class=\"pana-empty-state__title\"> </h2> <p class=\"pana-empty-state__description\"> </p></div></div>"), sc = G("<nav class=\"heading\" aria-label=\"Entry pages\"><button class=\"pana-button pana-button--secondary\" type=\"button\">Previous</button> <span class=\"secondary\"> </span> <button class=\"pana-button pana-button--secondary\" type=\"button\">Next</button></nav>"), cc = G("<div class=\"stack\"><div class=\"heading\"><h1 id=\"screen-heading\" tabindex=\"-1\">Do not contact</h1> <!></div> <p class=\"secondary\">Every table skips these emails and domains in people searches, email checks and CSV exports. A\n    domain also covers its subdomains.</p></div> <!> <!> <div class=\"stack\"><div class=\"search\"><!> <!></div> <!> <section class=\"stack\" id=\"entries\" aria-label=\"Entries\" tabindex=\"-1\"><!> <!></section></div>", 1);
function lc(e, t) {
	et(t, !0);
	let n = X(t, "store", 7), r = A(() => n().contactPage), i = A(() => n().contactView), a = A(() => n().contactDraft), o = N("");
	async function s() {
		U(a).open = !0, P(c, P(o, ""), !0), await H(), Z("entries-text");
	}
	let c = N(""), l = (e) => e.kind === "hash" ? "Deleted person · entry " + e.id : e.value;
	async function u(e, t = 0) {
		n().changeContacts(e, [], t), t || (await H(), Z("contact-search"));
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
			P(c, Rs(e, "Couldn't confirm removal. Check the list before trying again."), !0);
		} finally {
			if (n().route === t && await n().refresh(), n().busy = "", await H(), n().route === t) {
				let t = U(c) ? e.id : d?.id;
				Z(U(r).items.some((e) => e.id === t) ? "remove-" + t : "contact-search");
			}
		}
	}
	function f(e) {
		n().changeContacts(U(i).search, e), Z("entries");
	}
	var p = cc(), m = I(p), h = F(m), g = R(F(h), 2), _ = (e) => {
		var t = Qs(), r = L(t, !0);
		z(() => {
			t.disabled = !!n().busy, q(r, U(a).text ? "Correct invalid entries" : "Add entries");
		}), W("click", t, () => s()), K(e, t);
	};
	J(g, (e) => {
		U(a).open || e(_);
	}), k(h), we(2), k(m);
	var v = R(m, 2), y = (e) => {
		Zs(e, {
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
		var t = $s(), n = L(t, !0);
		z(() => q(n, U(o))), K(e, t);
	};
	J(b, (e) => {
		U(o) && e(x);
	});
	var S = R(b, 2), C = F(S), w = F(C);
	$(w, {
		id: "contact-search",
		kind: "search",
		label: "Search entries",
		placeholder: "Email, domain or reason",
		get value() {
			return U(i).search;
		},
		onchange: (e) => u(e, 180)
	});
	var T = R(w, 2), E = (e) => {
		var t = ec();
		W("click", t, () => u("")), K(e, t);
	};
	J(T, (e) => {
		U(i).search && e(E);
	}), k(C);
	var ee = R(C, 2), te = (e) => {
		var t = tc(), n = L(t, !0);
		z(() => q(n, U(c))), K(e, t);
	};
	J(ee, (e) => {
		U(c) && e(te);
	});
	var ne = R(ee, 2), re = F(ne), ie = (e) => {
		var t = da(), r = I(t), i = (e) => {
			K(e, nc());
		};
		J(r, (e) => {
			n().problem || e(i);
		}), K(e, t);
	}, ae = (e) => {
		var t = ac();
		La(t, 21, () => U(r).items, (e) => e.id, (e, t) => {
			var r = ic(), i = F(r), a = F(i), o = L(a, !0), s = R(a, 2), c = (e) => {
				var n = rc(), r = L(n, !0);
				z(() => q(r, U(t).reason)), K(e, n);
			};
			J(s, (e) => {
				U(t).reason && e(c);
			});
			var u = R(s, 2), f = F(u), p = R(f), m = L(p, !0);
			k(u), k(i);
			var h = R(i, 2), g = F(h), _ = L(g, !0);
			k(h), k(r), z((e, r, i) => {
				q(o, e), q(f, `${U(t).added_by ?? ""} · `), Y(p, "datetime", U(t).added_at), q(m, r), Y(g, "id", `remove-${U(t).id ?? ""}`), Y(g, "aria-label", `Remove ${i ?? ""}`), g.disabled = !!n().busy, Y(g, "aria-busy", n().busy === "remove-" + U(t).id), q(_, n().busy === "remove-" + U(t).id ? "Removing…" : "Remove");
			}, [
				() => l(U(t)),
				() => Qo(U(t).added_at),
				() => l(U(t))
			]), W("click", g, () => d(U(t))), K(e, r);
		}), k(t), K(e, t);
	}, oe = (e) => {
		var t = oc(), n = F(t), r = F(n), a = L(r, !0), o = L(R(r, 2), !0);
		k(n), k(t), z(() => {
			q(a, U(i).search ? "No matching entries" : "No entries yet"), q(o, U(i).search ? "Try another search or clear your search." : "Ask Pana: ana@acme.example asked us to stop");
		}), K(e, t);
	};
	J(re, (e) => {
		n().changing ? e(ie) : U(r).items.length ? e(ae, 1) : e(oe, -1);
	});
	var se = R(re, 2), ce = (e) => {
		var t = sc(), a = F(t), o = R(a, 2), s = L(o), c = R(o, 2);
		k(t), z(() => {
			a.disabled = !U(i).cursors.length || !!n().busy, q(s, `Page ${U(i).cursors.length + 1}`), c.disabled = !U(r).next || !!n().busy;
		}), W("click", a, () => f(U(i).cursors.slice(0, -1))), W("click", c, () => f([...U(i).cursors, U(r).next])), K(e, t);
	};
	J(se, (e) => {
		!n().changing && (U(r).next || U(i).cursors.length) && e(ce);
	}), k(ne), k(S), z(() => Y(ne, "aria-busy", n().changing)), K(e, p), tt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/lib/remove.ts
function uc(e) {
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
function dc(e, t) {
	let n = e.columns.find((e) => e.builtin === "name"), r = e.columns.find((e) => e.builtin === "domain"), i = t.slice(0, 3).map((e) => {
		let t = ts(e, n), i = r && e.cells[r.id]?.value;
		return "“" + t + "”" + (i && i !== t ? " (" + i + ")" : "");
	});
	return t.length > i.length && i.push(t.length - i.length + " more"), new Intl.ListFormat("en").format(i);
}
function fc(e) {
	return JSON.stringify(e.map(({ id: e, revision: t }) => ({
		id: e,
		revision: t
	})));
}
async function pc(e) {
	let t = e.route, n = e.table, r = uc(e);
	if (e.busy || !r.length) return "";
	let i = fc(r), a = "Remove " + zs(r.length), o = r.filter(({ id: t, cells: n }) => {
		let r = e.drafts.edits[t];
		return r && r.value !== (n[r.column]?.value ?? "");
	}).length;
	if (!await e.confirm(a + "?", "This removes " + dc(e, r) + " from “" + n.name + "”, including all saved values and any pending research." + (n.kind === "people" ? " Decisions here are removed. Copies in other tables stay and the people can be imported again." : "") + (n.people_table_id ? " Linked people are kept with the company name." : "") + (o ? " You will also lose " + zs(o, "unsaved edit") + "." : ""), a) || e.route !== t || e.busy) return "";
	e.busy = "remove";
	try {
		if (await e.refresh(), e.route !== t) return "";
		if (e.problem) return "Could not check the rows. Refresh before removing them.";
		if (e.changing || e.table?.name !== n.name || fc(uc(e)) !== i) return "The selection changed. Review the rows and try again.";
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
		} else await e.refresh(), e.route === t && Z();
		return "";
	} catch (t) {
		return await e.refresh(), Rs(t, "Couldn't confirm removal. Check the rows before trying again.");
	} finally {
		e.busy = "", await H(), e.route === t && document.activeElement === document.body && Z("remove-rows");
	}
}
async function mc(e, t, n) {
	if (e.busy || e.decision) return "";
	let r = e.route, i = t.has_address, a = t.deletion;
	if (!a) return "Refresh to check which rows will be deleted.";
	let o = t.company?.name;
	if (!await e.confirm("Delete " + n + (o ? " at " + o : "") + "?", "This removes the person from every table, including copies with the same email. " + zs(a.rows) + " will be deleted. " + (a.shared_rows ? "Shared addresses will be cleared from " + zs(a.shared_rows, "other row") + ". " : "") + (a.blocked_rows ? "Of those, " + zs(a.blocked_rows) + " will lose any approval and be excluded from research and both exports. " : "") + (a.pending ? "This stops " + zs(a.pending, "pending task") + (a.company_lookups ? ", including Find people for the affected companies and other roles" : "") + ". Calls already sent may still be charged. " : "") + (i ? "Known addresses will be blocked from reimport." : "No email is known. A later import could add this person again.") + (e.drafts.edits[t.id] ? " Your unsaved edit will be lost." : "") + " This cannot be undone.", "Delete from every table") || e.busy || e.route !== r) return "";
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
			e.nextNotice = "Deleted " + zs(i.removed) + ". " + (i.blocked ? "Known addresses are blocked from reimport." : "No email was known. A later import could add this person again."), r.deep ? e.open(n, !0) : e.back(n);
		} else await e.refresh();
		return "";
	} catch (t) {
		return await e.refresh(), Rs(t, "Couldn't confirm deletion. Check the row before trying again.");
	} finally {
		e.busy = "", await H(), e.route === r && document.activeElement === document.body && Z("delete-person");
	}
}
// com.juanelojga.leads/ui/src/lib/ApprovalBadge.svelte
var hc = G("<span> </span>");
function gc(e, t) {
	et(t, !0);
	var n = hc();
	let r;
	var i = L(n, !0);
	z(() => {
		r = Ka(n, 1, "pana-badge", null, r, {
			"pana-badge--success": t.approval === "approved",
			"pana-badge--error": t.approval === "rejected"
		}), q(i, Xo[t.approval]);
	}), K(e, n), tt();
}
// com.juanelojga.leads/ui/src/lib/PersonReview.svelte
var _c = G("<strong id=\"approval-reason\">Do not contact</strong>"), vc = G("<span class=\"secondary\"> <time> </time></span>"), yc = G("<p id=\"approval-reason\" class=\"secondary\"> </p>"), bc = G("<button id=\"undo\" type=\"button\" class=\"pana-button pana-button--ghost\"> </button>"), xc = G("<p role=\"alert\"> </p>"), Sc = G("<p role=\"status\"> </p>"), Cc = G("<li class=\"pana-list__item\"><div class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> <time> </time></span></div></li>"), wc = G("<details class=\"panel\"><summary class=\"pana-button pana-button--secondary pana-button--sm\"> </summary> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Decision history\"></ul></details>"), Tc = G("<p class=\"secondary\">No decisions yet.</p>"), Ec = G("<section class=\"stack setup\"><div class=\"toolbar\"><!> <!> <!></div> <p> </p> <!> <div class=\"toolbar\"><button id=\"approve\" type=\"button\" class=\"pana-button pana-button--primary\"> </button> <button id=\"reject\" type=\"button\" class=\"pana-button pana-button--secondary\"> </button> <!></div> <!> <!> <!></section>");
function Dc(e, t) {
	et(t, !0);
	let n = X(t, "store", 7), r = A(() => t.row.cells.find((e) => e.type === "work_email")), i = {
		approved: "Approved",
		rejected: "Rejected",
		undone: "Decision undone",
		reset_by_edit: "Returned to Pending after the work email changed",
		reset_by_do_not_contact: "Approval removed by Do not contact"
	}, a = N(""), o = N(""), s = N(void 0), c = A(() => t.row.blocked ? "This person is on Do not contact." : U(r) && n().hasUnsavedEdit(t.row.id, U(r).column_id, U(r).value) ? "Save or cancel the email edit before approving." : !U(r)?.value || !U(r).email_status ? "Find a work email first." : "");
	async function l(e) {
		if (n().busy || n().decision) return;
		let i = t.row, l = n().route;
		P(o, P(a, ""), !0);
		let u = U(r)?.email_status, d = u === "risky" || u === "probable";
		if (e === "approve") {
			if (U(c) || t.row.approval === "approved") return;
			if (d) {
				let e = u === "risky" ? "The check was unclear or the server accepts any address." : "Nobody has checked this address.";
				if (!await n().confirm("Approve " + t.name + " with a " + $o[u] + " email?", U(r)?.value + " · " + e + " The message may bounce.", "Approve anyway", !1) || l !== n().route || n().busy) return;
			}
		}
		n().busy = e;
		try {
			let { row: r } = await n().api.getRow({ id: i.id });
			if (l !== n().route) return;
			if (r.revision !== i.revision) P(a, "This person changed. Review the row and try again.");
			else {
				let r = {
					row_id: i.id,
					revision: i.revision
				};
				e === "approve" ? (await n().api.personApproved({
					...r,
					accept_risk: d
				}), P(s, "approved"), P(o, "Approved " + t.name + ".")) : e === "reject" ? (await n().api.personRejected(r), P(s, "rejected"), P(o, "Rejected " + t.name + ".")) : (await n().api.decisionUndone(r), P(s, "pending"), P(o, t.name + " is Pending again."));
			}
		} catch (e) {
			P(a, Rs(e, "Couldn't save the decision. Check the row and try again."), !0);
		} finally {
			n().route === l && await n().refresh(), n().busy = "", await H(), n().route === l && document.activeElement === document.body && Z(t.row.approval === "pending" ? "reject" : "undo");
		}
	}
	var u = Ec(), d = F(u), f = F(d), p = (e) => {
		gc(e, { get approval() {
			return t.row.approval;
		} });
	};
	J(f, (e) => {
		t.row.approval && e(p);
	});
	var m = R(f, 2), h = (e) => {
		K(e, _c());
	};
	J(m, (e) => {
		t.row.blocked && e(h);
	});
	var g = R(m, 2), _ = (e) => {
		var n = vc(), r = F(n), i = R(r), a = L(i, !0);
		k(n), z((e) => {
			q(r, `${t.row.decided_by ?? ""} · `), Y(i, "datetime", t.row.decided_at), q(a, e);
		}, [() => Qo(t.row.decided_at)]), K(e, n);
	};
	J(g, (e) => {
		t.row.decided_by && t.row.decided_at && e(_);
	}), k(d);
	var v = R(d, 2), y = L(v), b = R(v, 2), x = (e) => {
		var t = yc(), n = L(t, !0);
		z(() => q(n, U(c))), K(e, t);
	};
	J(b, (e) => {
		U(c) && !t.row.blocked && e(x);
	});
	var S = R(b, 2), C = F(S), w = L(C, !0), T = R(C, 2), E = L(T, !0), ee = R(T, 2), te = (e) => {
		var t = bc(), r = L(t, !0);
		z(() => {
			t.disabled = !!n().busy, Y(t, "aria-busy", n().busy === "undo"), q(r, n().busy === "undo" ? "Undoing…" : "Undo");
		}), W("click", t, () => l("undo")), K(e, t);
	};
	J(ee, (e) => {
		t.row.approval !== "pending" && e(te);
	}), k(S);
	var ne = R(S, 2), re = (e) => {
		var t = xc(), n = L(t, !0);
		z(() => q(n, U(a))), K(e, t);
	};
	J(ne, (e) => {
		U(a) && e(re);
	});
	var ie = R(ne, 2), ae = (e) => {
		var t = Sc(), n = L(t, !0);
		z(() => q(n, U(o))), K(e, t);
	};
	J(ie, (e) => {
		U(o) && U(s) === t.row.approval && e(ae);
	});
	var oe = R(ie, 2), se = (e) => {
		var n = wc(), r = F(n), a = L(r), o = R(r, 2);
		La(o, 21, () => t.row.decisions, ka, (e, t) => {
			var n = Cc(), r = F(n), a = F(r), o = L(a, !0), s = R(a, 2), c = F(s), l = R(c), u = L(l, !0);
			k(s), k(r), k(n), z((e) => {
				q(o, i[U(t).action]), q(c, `${U(t).by ?? ""} · `), Y(l, "datetime", U(t).at), q(u, e);
			}, [() => Qo(U(t).at)]), K(e, n);
		}), k(o), k(n), z(() => q(a, `Decision history (${t.row.decisions.length ?? ""})`)), K(e, n);
	}, ce = (e) => {
		K(e, Tc());
	};
	J(oe, (e) => {
		t.row.decisions?.length ? e(se) : e(ce, -1);
	}), k(u), z(() => {
		Y(u, "aria-label", `Review ${t.name ?? ""}`), q(y, `${(t.row.company?.name || "No company") ?? ""} · ${(U(r)?.value || "No work email") ?? ""}${U(r)?.email_status ? " · " + $o[U(r).email_status] : ""}`), C.disabled = !!n().busy || !!U(c) || t.row.approval === "approved", Y(C, "aria-describedby", U(c) ? "approval-reason" : void 0), Y(C, "aria-busy", n().busy === "approve"), q(w, n().busy === "approve" ? "Approving…" : "Approve"), T.disabled = !!n().busy || t.row.approval === "rejected", Y(T, "aria-busy", n().busy === "reject"), q(E, n().busy === "reject" ? "Rejecting…" : "Reject");
	}), W("click", C, () => l("approve")), W("click", T, () => l("reject")), K(e, u), tt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/lib/EmailBadge.svelte
var Oc = G("<span> </span>");
function kc(e, t) {
	et(t, !0);
	let n = A(() => t.cell?.email_status), r = A(() => t.cell?.state ?? "empty"), i = A(() => U(n) ? $o[U(n)] : U(r) === "empty" ? $o.never : Bs[U(r)]);
	var a = Oc();
	let o;
	var s = L(a, !0);
	z(() => {
		Y(a, "id", t.id), o = Ka(a, 1, "pana-badge", null, o, {
			"pana-badge--success": U(n) === "verified",
			"pana-badge--warning": U(n) === "risky",
			"pana-badge--info": U(n) === "probable",
			"pana-badge--purple": U(r) === "checking",
			"pana-badge--error": U(r) === "failed"
		}), q(s, U(i));
	}), K(e, a), tt();
}
// com.juanelojga.leads/ui/src/lib/Evidence.svelte
var Ac = (e, t = d) => {
	var n = da(), r = I(n), i = (e) => {
		var n = jc(), r = L(n, !0);
		z(() => {
			Y(n, "href", t()), q(r, t());
		}), K(e, n);
	}, a = A(() => fs(t())), o = (e) => {
		var n = ua();
		z(() => q(n, t())), K(e, n);
	};
	J(r, (e) => {
		U(a) ? e(i) : e(o, -1);
	}), K(e, n);
}, jc = G("<a class=\"pana-link pana-link--underline\" target=\"_blank\" rel=\"noopener noreferrer\"> </a>"), Mc = G("<span class=\"pana-list__title evidence\"> </span>"), Nc = G("<div class=\"toolbar\"><!> <!></div>"), Pc = G("<span class=\"pana-list__title evidence\"><!></span>"), Fc = G("<span class=\"pana-list__description\"> <!></span>"), Ic = G("<span class=\"pana-list__description\"> </span> <!>", 1), Lc = G("<span class=\"pana-list__description\"> </span>"), Rc = G("<span class=\"pana-list__description\"><!><!></span>"), zc = G("<span class=\"pana-list__description\"> <time> </time></span>"), Bc = G("<li class=\"pana-list__item\"><div class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> <!></span></div></li>"), Vc = G("<div class=\"alternatives svelte-1dq3r4s\"><span class=\"pana-list__description\"> </span> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Other candidates\"></ul></div>"), Hc = G("<!> <!> <!> <!> <!> <!> <!>", 1);
function Uc(e, t) {
	et(t, !0);
	let n = A(() => t.type === "work_email"), r = A(() => t.cell.candidates?.filter((e) => e.email !== t.cell.value) ?? []), i = A(() => t.cell.candidates?.find((e) => e.email === t.cell.value));
	var a = Hc(), o = I(a), s = (e) => {
		var n = Nc(), r = F(n), i = (e) => {
			var n = Mc(), r = L(n, !0);
			z(() => q(r, t.cell.value)), K(e, n);
		};
		J(r, (e) => {
			t.cell.value && e(i);
		}), kc(R(r, 2), { get cell() {
			return t.cell;
		} }), k(n), K(e, n);
	}, c = (e) => {
		var n = Pc(), r = F(n), i = (e) => {
			Ac(e, () => t.cell.value);
		}, a = (e) => {
			var n = ua();
			z((e) => q(n, e), [() => t.cell.state === "done" ? hs(t.cell, t.type) : Bs[t.cell.state]]), K(e, n);
		};
		J(r, (e) => {
			t.type === "link" && t.cell.state === "done" ? e(i) : e(a, -1);
		}), k(n), K(e, n);
	};
	J(o, (e) => {
		U(n) ? e(s) : e(c, -1);
	});
	var l = R(o, 2), u = (e) => {
		var n = Ic(), r = I(n), i = L(r, !0);
		La(R(r, 2), 17, () => t.cell.checks ?? [], ka, (e, t) => {
			var n = Fc(), r = F(n);
			Ac(R(r), () => U(t).source), k(n), z(() => q(r, `${U(t).criterion ?? ""} · ${U(t).met ? "Supported" : "Unconfirmed"} · ${U(t).evidence ?? ""} `)), K(e, n);
		}), z(() => q(i, t.cell.company_match === "candidate" ? "Candidate · Check every requirement against the search brief." : "Confirmed match")), K(e, n);
	};
	J(l, (e) => {
		t.cell.company_match && e(u);
	});
	var d = R(l, 2), f = (e) => {
		var n = Lc(), r = L(n, !0);
		z(() => q(r, t.cell.note)), K(e, n);
	};
	J(d, (e) => {
		t.cell.note && e(f);
	});
	var p = R(d, 2), m = (e) => {
		var n = Rc(), r = F(n), a = (e) => {
			var t = ua();
			z(() => q(t, `${U(i).published ? "Published" : "Inferred"} ·`)), K(e, t);
		};
		J(r, (e) => {
			U(i) && e(a);
		}), Ac(R(r), () => t.cell.source), k(n), K(e, n);
	};
	J(p, (e) => {
		t.cell.source && e(m);
	});
	var h = R(p, 2), g = (e) => {
		var r = Lc(), i = L(r, !0);
		z((e) => q(i, e), [() => (t.cell.provider || (t.cell.by_hand ? "Entered by hand" : "Pana")) + (U(n) || t.cell.cost ? " · " + _s(t.cell.cost ?? 0) + (t.cell.cost ? " total" : "") : "")]), K(e, r);
	};
	J(h, (e) => {
		(t.cell.provider || U(n) && t.cell.email_status) && e(g);
	});
	var _ = R(h, 2), v = (e) => {
		var n = zc(), r = F(n, !0), i = R(r), a = L(i, !0);
		k(n), z((e) => {
			q(r, t.cell.by_hand ? "Changed by hand · " : ""), Y(i, "datetime", t.cell.date), q(a, e);
		}, [() => ms(t.cell.date)]), K(e, n);
	};
	J(_, (e) => {
		(t.cell.date || t.cell.by_hand) && e(v);
	});
	var y = R(_, 2), b = (e) => {
		var n = Vc(), i = F(n), a = L(i, !0), o = R(i, 2);
		La(o, 21, () => U(r), ka, (e, t) => {
			var n = Bc(), r = F(n), i = F(r), a = L(i, !0), o = R(i, 2), s = F(o);
			Ac(R(s), () => U(t).source), k(o), k(r), k(n), z(() => {
				q(a, U(t).email), q(s, `${U(t).published ? "Published" : "Inferred"} · `);
			}), K(e, n);
		}), k(o), k(n), z(() => q(a, t.cell.value ? "Other candidates" : "Candidates tried")), K(e, n);
	};
	J(y, (e) => {
		U(r).length && e(b);
	}), K(e, a), tt();
}
// com.juanelojga.leads/ui/src/lib/Icon.svelte
function Wc(e, t) {
	et(t, !0);
	let n = X(t, "class", 3, "pana-icon pana-icon--sm");
	var r = da();
	Ua(I(r), () => Fo(t.name, n())), K(e, r), tt();
}
// com.juanelojga.leads/ui/src/screens/Row.svelte
var Gc = G("<nav class=\"heading\" aria-label=\"Rows in the current view\"><button type=\"button\" class=\"pana-button pana-button--secondary pana-icon-button\" aria-label=\"Previous row\"><!></button> <span class=\"secondary\"><!></span> <button type=\"button\" class=\"pana-button pana-button--secondary pana-icon-button\" aria-label=\"Next row\"><!></button></nav>"), Kc = G("<form class=\"stack grow\" novalidate=\"\"><!> <div class=\"actions\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Cancel</button> <button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form>"), qc = G("<button class=\"cell-link\" type=\"button\" id=\"linked-company\"> </button>"), Jc = G("<span class=\"pana-list__end\"><button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\">Edit</button></span>"), Yc = G("<div class=\"pana-list__content\"><span class=\"pana-list__description\"> </span> <!></div> <!>", 1), Xc = G("<li class=\"pana-list__item\"><!></li>"), Zc = G("<div><h2>Remove or delete</h2> <p class=\"secondary\">Remove row affects this table only. Delete person applies across all tables.</p></div>"), Qc = G("<button type=\"button\" id=\"delete-person\" class=\"pana-button pana-button--destructive\"> </button>"), $c = G("<p role=\"alert\"> </p>"), el = G("<div><p class=\"secondary\"> </p> <h1 id=\"screen-heading\" tabindex=\"-1\"> </h1></div> <!> <!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Values\"></ul> <div class=\"danger\"><!> <div class=\"toolbar\"><button id=\"remove-rows\" type=\"button\">Remove row</button> <!></div> <!></div>", 1);
function tl(e, t) {
	et(t, !0);
	let n = X(t, "store", 7), r = A(() => n().row), i = A(() => U(r).cells.find((e) => n().columns.find((t) => t.id === e.column_id)?.builtin === "name")?.value ?? "Row " + U(r).id), a = A(() => n().drafts.edits[U(r).id]), o = A(() => n().page.items.findIndex((e) => e.id === U(r).id)), s = A(() => n().route.rowOffset ?? n().view.offset), c = N(""), l = N("");
	async function u(e) {
		P(c, ""), n().drafts.edits[U(r).id] = {
			column: e.column_id,
			value: e.value
		}, await H(), Z("value");
	}
	async function d() {
		let e = U(a).column;
		delete n().drafts.edits[U(r).id], P(c, ""), await H(), Z("edit-" + e);
	}
	async function f(e) {
		if (e.preventDefault(), n().busy) return;
		let t = U(r).id, i = U(a).column;
		P(c, ""), n().busy = "save";
		try {
			await n().api.cellEdited({
				row_id: t,
				column_id: i,
				value: U(a).value
			}), delete n().drafts.edits[t], await n().refresh();
		} catch (e) {
			P(c, Rs(e, "Couldn't save your change. Check your connection and try again."), !0);
		} finally {
			n().busy = "", await H(), n().route.row === t && Z(U(c) ? "value" : "edit-" + i);
		}
	}
	async function p() {
		P(l, await pc(n()), !0);
	}
	var m = el(), h = I(m), g = F(h), _ = L(g, !0), v = L(R(g, 2), !0);
	k(h);
	var y = R(h, 2), b = (e) => {
		var t = Gc(), r = F(t);
		Wc(F(r), { name: "arrow-left-01" }), k(r);
		var i = R(r, 2), a = F(i), c = (e) => {
			var t = ua();
			z((e, n) => q(t, `${e ?? ""} of ${n ?? ""}`), [() => (U(s) + U(o) + 1).toLocaleString(), () => n().page.matching.toLocaleString()]), K(e, t);
		}, l = (e) => {
			var t = ua();
			z((e) => q(t, `Outside current filters · ${e ?? ""} matching`), [() => n().page.matching.toLocaleString()]), K(e, t);
		};
		J(a, (e) => {
			U(o) >= 0 ? e(c) : e(l, -1);
		}), k(i);
		var u = R(i, 2);
		Wc(F(u), { name: "arrow-right-01" }), k(u), k(t), z(() => {
			r.disabled = !!n().busy || (n().page.previous === void 0 ? U(o) + U(s) === 0 : !n().page.previous), u.disabled = !!n().busy || (n().page.following === void 0 ? U(o) + U(s) + 1 >= n().page.matching : !n().page.following);
		}), W("click", r, () => n().stepRow(-1)), W("click", u, () => n().stepRow(1)), K(e, t);
	};
	J(y, (e) => {
		(U(o) !== -1 || n().page.previous !== void 0) && e(b);
	});
	var x = R(y, 2), S = (e) => {
		var t = da();
		ba(I(t), () => U(r).id, (e) => {
			Dc(e, {
				get store() {
					return n();
				},
				get row() {
					return U(r);
				},
				get name() {
					return U(i);
				}
			});
		}), K(e, t);
	};
	J(x, (e) => {
		U(r).approval && e(S);
	});
	var C = R(x, 2);
	La(C, 21, () => U(r).cells, (e) => e.column_id, (e, t) => {
		let i = A(() => n().columns.find((e) => e.id === U(t).column_id));
		var o = Xc(), s = F(o), l = (e) => {
			var r = Kc(), o = F(r);
			{
				let e = A(() => ss(U(i))), r = A(() => us(U(i))), s = A(() => ds(U(i))), l = A(() => !!n().busy);
				$(o, {
					id: "value",
					get label() {
						return U(t).name;
					},
					get kind() {
						return U(e);
					},
					get options() {
						return U(r);
					},
					get hint() {
						return U(s);
					},
					get error() {
						return U(c);
					},
					get disabled() {
						return U(l);
					},
					get value() {
						return U(a).value;
					},
					set value(e) {
						U(a).value = e;
					}
				});
			}
			var s = R(o, 2), l = F(s), u = R(l, 2), p = L(u, !0);
			k(s), k(r), z(() => {
				l.disabled = !!n().busy, u.disabled = !!n().busy, Y(u, "aria-busy", n().busy === "save"), q(p, n().busy === "save" ? "Saving…" : "Save value");
			}), $i("submit", r, f), W("click", l, d), K(e, r);
		}, p = (e) => {
			var o = Yc(), s = I(o), c = F(s), l = L(c, !0), d = R(c, 2), f = (e) => {
				var t = qc(), i = L(t, !0);
				z(() => q(i, U(r).company.name)), W("click", t, () => n().open({
					screen: "row",
					table: n().table?.company_table_id ?? void 0,
					row: U(r).company.row_id
				})), K(e, t);
			}, p = (e) => {
				Uc(e, {
					get cell() {
						return U(t);
					},
					get type() {
						return U(t).type;
					}
				});
			};
			J(d, (e) => {
				U(i)?.builtin === "company" && U(r).company?.row_id ? e(f) : e(p, -1);
			}), k(s);
			var m = R(s, 2), h = (e) => {
				var i = Jc(), o = L(i);
				z((e) => {
					Y(o, "id", `edit-${U(t).column_id ?? ""}`), Y(o, "aria-label", `Edit ${U(t).name ?? ""}`), o.disabled = e;
				}, [() => !!(U(a) && U(r).cells.some((e) => e.column_id === U(a).column)) || !!n().busy]), W("click", o, () => u(U(t))), K(e, i);
			};
			J(m, (e) => {
				U(i)?.builtin !== "company" && U(t).type !== "find_people" && e(h);
			}), z(() => q(l, U(t).name)), K(e, o);
		};
		J(s, (e) => {
			U(i) && U(a)?.column === U(t).column_id ? e(l) : e(p, -1);
		}), k(o), K(e, o);
	}), k(C);
	var w = R(C, 2), T = F(w), E = (e) => {
		K(e, Zc());
	};
	J(T, (e) => {
		U(r).approval && e(E);
	});
	var ee = R(T, 2), te = F(ee);
	let ne;
	var re = R(te, 2), ie = (e) => {
		var t = Qc(), a = L(t, !0);
		z(() => {
			t.disabled = !!n().busy, Y(t, "aria-busy", n().busy === "delete-person"), q(a, n().busy === "delete-person" ? "Deleting…" : "Delete person");
		}), W("click", t, async () => P(l, await mc(n(), U(r), U(i)), !0)), K(e, t);
	};
	J(re, (e) => {
		U(r).approval && e(ie);
	}), k(ee);
	var ae = R(ee, 2), oe = (e) => {
		var t = $c(), n = L(t, !0);
		z(() => q(n, U(l))), K(e, t);
	};
	J(ae, (e) => {
		U(l) && e(oe);
	}), k(w), z(() => {
		q(_, n().table?.name), q(v, U(i)), ne = Ka(te, 1, "pana-button", null, ne, {
			"pana-button--secondary": !!U(r).approval,
			"pana-button--destructive": !U(r).approval
		}), Y(te, "aria-busy", n().busy === "remove"), te.disabled = !!n().busy;
	}), W("click", te, p), K(e, m), tt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/AddRow.svelte
var nl = G("<p id=\"value-0\" tabindex=\"-1\" role=\"alert\"> </p>"), rl = G("<div><h1 id=\"screen-heading\" tabindex=\"-1\">Add row</h1> <p class=\"secondary\"> </p></div> <form class=\"stack\" novalidate=\"\"><!> <!> <div class=\"actions\"><button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form>", 1);
function il(e, t) {
	et(t, !0);
	let n = X(t, "store", 7), r = n().route, i = n().route.table;
	n().drafts.rows[i] ??= {};
	let a = n().drafts.rows[i], o = A(() => n().columns.filter(os)), s = N(""), c = N(0);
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
				P(s, Rs(e, "Couldn't add the row. Check your connection and try again."), !0);
				let t = U(o).find((e) => U(s).startsWith(e.name + ": "));
				t && (P(c, t.id, !0), P(s, U(s).slice(t.name.length + 2), !0));
			} finally {
				n().busy = "", await H(), n().route === r && U(s) && Z("value-" + U(c));
			}
		}
	}
	var u = rl(), d = I(u), f = L(R(F(d), 2), !0);
	k(d);
	var p = R(d, 2), m = F(p);
	La(m, 17, () => U(o), (e) => e.id, (e, t) => {
		{
			let r = A(() => ss(U(t))), i = A(() => us(U(t))), o = A(() => ds(U(t))), l = A(() => U(c) === U(t).id ? U(s) : ""), u = A(() => !!n().busy);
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
		var t = nl(), n = L(t, !0);
		z(() => q(n, U(s))), K(e, t);
	};
	J(h, (e) => {
		U(s) && !U(c) && e(g);
	});
	var _ = R(h, 2), v = F(_), y = L(v, !0);
	k(_), k(p), z(() => {
		q(f, n().table?.name), v.disabled = !!n().busy, Y(v, "aria-busy", !!n().busy), q(y, n().busy ? "Saving…" : "Save row");
	}), $i("submit", p, l), K(e, u), tt();
}
// com.juanelojga.leads/ui/src/lib/TryTreg.svelte
var al = G("<label class=\"pana-switch-field\"><input type=\"checkbox\" role=\"switch\" class=\"pana-switch\" id=\"try-treg\" aria-labelledby=\"try-treg-label\" aria-describedby=\"try-treg-note\"/> <span class=\"pana-switch-field__labels\"><span class=\"pana-switch-field__label\" id=\"try-treg-label\">If Pana finds nothing, try treg<span aria-hidden=\"true\"> </span></span> <span class=\"pana-switch-field__description\" id=\"try-treg-note\"> </span></span></label>");
function ol(e, t) {
	et(t, !0);
	let n = X(t, "checked", 15), r = X(t, "disabled", 3, !1), i = X(t, "error", 3, ""), a = A(() => t.status?.connected && t.status.problem !== "token");
	var o = al(), s = F(o);
	fo(s);
	var c = R(s, 2), l = F(c), u = L(R(F(l)), !0);
	k(l);
	var d = R(l, 2), f = L(d, !0);
	k(c), k(o), z(() => {
		s.disabled = r() || !U(a) && !n(), q(u, n() ? " · On" : " · Off"), Y(d, "role", i() ? "alert" : void 0), q(f, i() || (U(a) ? t.status?.mock ? "Offline preview. Lookup costs are simulated." : "Lookups can cost money, even without a match." : n() ? "Connect treg to use this. Turn this off to continue without treg." : "Connect treg to use this"));
	}), Co(s, n), K(e, o), tt();
}
// com.juanelojga.leads/ui/src/lib/NumberField.svelte
var sl = G("<div class=\"pana-field__status pana-field__status--error\" role=\"alert\"> </div>"), cl = G("<div><div class=\"pana-field__labels\"><label class=\"pana-field__label\"> </label></div> <div class=\"pana-field__control\"><div><input class=\"pana-text-input__input pana-number-input__input\" type=\"text\" role=\"spinbutton\"/></div> <!></div></div>");
function ll(e, t) {
	et(t, !0);
	let n = X(t, "disabled", 3, !1), r = X(t, "error", 3, ""), i = X(t, "usd", 3, !1), a = A(() => t.value.trim() !== "" && Number.isFinite(Number(t.value)) ? Number(t.value) : void 0), o = (e) => t.onchange(e.currentTarget.value);
	function s(e) {
		(i() || U(a) === void 0 || !Number.isInteger(U(a)) || U(a) < 1 || U(a) > 10) && e.stopPropagation();
	}
	var c = cl();
	let l;
	var u = F(c), d = F(u), f = L(d, !0);
	k(u);
	var p = R(u, 2), m = F(p);
	let h;
	var g = F(m);
	fo(g), k(m), Wa(m, (e, t) => Lo?.(e, t), () => ["PanaTextInput"]);
	var _ = R(m, 2), v = (e) => {
		var n = sl(), i = L(n, !0);
		z(() => {
			Y(n, "id", `${t.id ?? ""}-error`), q(i, r());
		}), K(e, n);
	};
	J(_, (e) => {
		r() && e(v);
	}), k(p), k(c), z(() => {
		l = Ka(c, 1, "pana-field", null, l, { "pana-field--disabled": n() }), Y(d, "for", t.id), q(f, t.label), h = Ka(m, 1, "pana-text-input pana-number-input", null, h, {
			"pana-text-input--error": !!r(),
			"pana-text-input--disabled": n()
		}), Y(g, "id", t.id), Y(g, "inputmode", i() ? "decimal" : "numeric"), Y(g, "aria-valuemin", i() ? 1e-6 : 1), Y(g, "aria-valuemax", i() ? void 0 : 10), Y(g, "aria-valuenow", U(a)), Y(g, "data-step", i() ? "0.000001" : "1"), Y(g, "aria-invalid", r() ? !0 : void 0), Y(g, "aria-describedby", r() ? t.id + "-error" : void 0), g.readOnly = n(), Y(g, "aria-disabled", n() || void 0), po(g, t.value);
	}), W("input", g, o), W("change", g, o), W("focusout", g, s), K(e, c), tt();
}
ea([
	"input",
	"change",
	"focusout"
]);
// com.juanelojga.leads/ui/src/lib/Choices.svelte
var ul = G("<div class=\"pana-field\"><div class=\"pana-field__labels\"><label class=\"pana-field__label\"> </label></div> <div data-pana-tokenizer=\"\" role=\"group\"><input class=\"pana-tokenizer__input\"/></div> <div> </div></div>");
function dl(e, t) {
	et(t, !0);
	let n = X(t, "titles", 3, !1), r = X(t, "choices", 15), i = X(t, "typed", 15), a = A(() => n() ? "titles" : "choices");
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
	var s = ul(), c = F(s), l = F(c), u = L(l, !0);
	k(c);
	var d = R(c, 2);
	let f;
	var p = F(d);
	fo(p), k(d), Wa(d, (e, t) => o?.(e, t), r);
	var m = R(d, 2);
	let h;
	var g = L(m, !0);
	k(s), z(() => {
		Y(l, "for", U(a)), q(u, n() ? "Job titles" : "Choices"), f = Ka(d, 1, "pana-tokenizer", null, f, { "pana-tokenizer--error": !!t.error }), Y(d, "aria-label", n() ? "Requested roles" : "Answer options"), d.inert = t.disabled, Y(p, "id", U(a)), Y(p, "aria-invalid", t.error ? !0 : void 0), Y(p, "aria-describedby", `${U(a) ?? ""}-status`), p.disabled = t.disabled, Y(m, "id", `${U(a) ?? ""}-status`), h = Ka(m, 1, "pana-field__status", null, h, { "pana-field__status--error": !!t.error }), Y(m, "role", t.error ? "alert" : void 0), q(g, t.error || (n() ? "Press Enter after each title. Add 1 to 10." : "Press Enter after each choice. Add at least two."));
	}), bo(p, i), K(e, s), tt();
}
// com.juanelojga.leads/ui/src/lib/RunCost.svelte
var fl = G("<p role=\"alert\"> </p>"), pl = G("<p> </p>"), ml = G("<!> <!> <p class=\"secondary\"> <time> </time></p> <p class=\"secondary\"> </p>", 1);
function hl(e, t) {
	et(t, !0);
	var n = ml(), r = I(n), i = (e) => {
		var n = fl(), r = L(n, !0);
		z(() => q(r, t.run.cost_warning)), K(e, n);
	};
	J(r, (e) => {
		t.run.cost_warning && e(i);
	});
	var a = R(r, 2), o = (e) => {
		var n = pl(), r = L(n);
		z(() => q(r, `${t.run.unsaved_note ?? ""} The lookup may still have cost money.`)), K(e, n);
	};
	J(a, (e) => {
		t.run.unsaved_note && e(o);
	});
	var s = R(a, 2), c = F(s), l = R(c), u = L(l, !0);
	k(s);
	var d = L(R(s, 2));
	z((e, n, r, i, a) => {
		q(c, `Started by ${t.run.started_by ?? ""} · `), Y(l, "datetime", t.run.created_at), q(u, e), q(d, `${n ?? ""} · ${r ?? ""} · ${i ?? ""}${t.run.mock && t.run.max_cost ? " simulated" : ""}${a ?? ""}`);
	}, [
		() => ms(t.run.created_at),
		() => zs(t.run.checks ?? 0, "check"),
		() => zs(t.run.lookups ?? 0, "lookup"),
		() => _s(t.run.real_cost),
		() => t.run.reserved ? " · " + _s(t.run.reserved) + " reserved" : ""
	]), K(e, n), tt();
}
// com.juanelojga.leads/ui/src/lib/run.ts
function gl(e) {
	return "“" + e + "”" + (/[.!?…]$/u.test(e) ? "" : ".");
}
function _l(e) {
	let t = e.skipped.reduce((e, t) => e + t.count, 0);
	return t ? t.toLocaleString() + " skipped: " + e.skipped.map(({ reason: e, count: t }) => t.toLocaleString() + " " + e).join(", ") + "." : "0 skipped.";
}
function vl(e, t) {
	if (!t) throw new vs("That column no longer exists.");
	return JSON.stringify([
		e,
		t.name,
		t.settings,
		t.only_run_if,
		t.draft
	]);
}
function yl(e) {
	let { settings: t } = e;
	return e.type === "work_email" ? "Find work emails" : e.type === "find_people" ? "Find up to " + t.max_people + " per company for " + t.titles?.join(", ") : t.question || t.ideal_customer || "";
}
function bl(e) {
	let { max_cost: t, budget_left: n, calls: r, max_per_check: i, max_per_lookup: a, unpaid: o, mock: s } = e;
	if (!t) return o || "No treg cost.";
	let c = [];
	return r?.checks && i && c.push(zs(r.checks, "email check") + " at up to " + _s(i) + " each"), r?.lookups && a && c.push(zs(r.lookups, "lookup") + " at up to " + _s(a) + " each"), "Up to " + _s(t) + ": " + c.join(" and ") + ". " + (n === null ? "" : _s(n) + " of this month's budget is left. ") + (s ? "Simulated charges. " : "") + "A miss may still cost money.";
}
var xl = (e) => "Run for up to " + _s(e), Sl = "The rows to run changed. Check the confirmation again.";
function Cl(e, t, n = !1) {
	let r = n ? " The offline treg simulator receives " : " treg receives ";
	return e === "company_search" ? r + "the search description and paging information." : e === "find_people" ? r + (n ? "the company, domain and job titles." : "the company domain, job titles and result limit.") : t ? r + "candidate emails and may receive " + (n ? "the name, role, company and domain." : "the person’s name and company domain.") : r + "only candidate emails.";
}
async function wl(e, t, n) {
	let r = e.route, i = () => e.columns.find((e) => e.id === t.column_id), a = vl(e.table?.name, i()), o = i(), { name: s, type: c } = o, l = Math.max(0, ...e.runs.map((e) => e.id)), u = {
		test: "First qualifying test rows",
		selected: "Selected rows",
		all: "All qualifying rows"
	}[t.scope], d = "";
	for (; e.route === r && !e.problem && !e.busy && !e.running;) {
		if (!n.rows) throw new vs("No rows need this column right now. " + _l(n));
		let f = c === "work_email" ? n.rows + (n.rows === 1 ? " person" : " people") : c === "find_people" ? n.rows + (n.rows === 1 ? " company" : " companies") : zs(n.rows), p = n.stored === n.rows ? "Check the stored candidates. No new Pana research. " : n.stored ? "Check stored candidates for " + zs(n.stored) + ". Pana uses your research allowance for the rest. " : "Pana does the research using saved row values and your allowance. ", m = n.max_cost ? Cl(c, !!n.calls?.lookups, n.mock) : "";
		if (Z(r.screen === "column" ? "test" : "review-run"), !await e.confirm("Run “" + s + "” on " + f + "?", d + u + " in “" + e.table?.name + "”. " + (c === "work_email" ? "" : "Research " + gl(yl(o)) + " ") + _l(n) + " " + (t.redo ? "Replace earlier research. " : "") + p + bl(n) + m, n.max_cost ? xl(n.max_cost) : "Run " + f, !1) || e.route !== r || e.busy) return !1;
		e.busy = "run";
		try {
			let o = await e.api.getTable({ id: r.table }).catch((e) => {
				throw e instanceof vs ? e : new vs("Couldn't finish the review. No run started. Review your choices and try again.");
			});
			if (e.route !== r) return !1;
			let s = o.columns.find((e) => e.id === t.column_id);
			if (!s || vl(o.table.name, s) !== a || t.scope === "selected" && (e.changing || t.row_ids !== JSON.stringify(e.selectedIds))) throw await e.refresh(), new vs("The table changed. Check the column and rows before running.");
			let c;
			try {
				await e.api.runStarted({
					...t,
					row_ids: n.reviewed_rows,
					expected_rows: n.rows,
					expected_cost: n.max_cost
				});
			} catch (e) {
				c = e;
			}
			if (await e.refresh(), !c) return !0;
			if (e.route !== r) return e.notice = "Could not confirm the run. Check its progress on the table before retrying.", !1;
			if (e.problem) throw new vs("Could not check the run. Refresh before trying again.");
			if (!(c instanceof vs)) {
				let { revision: t } = JSON.parse(n.reviewed_rows);
				if (e.runs.some((e) => e.id > l && e.start_revision === t)) return !0;
				if (e.running) return e.notice = "Another run started. Your choices are saved. Check progress before retrying.", !1;
				throw new vs("No run started. Check the rows and try again.");
			}
			if (![Sl, "The cost changed. Check the confirmation again."].includes(c.message) || e.running || vl(e.table?.name, i()) !== a) throw c;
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
var Tl = G("<p role=\"status\"> </p>"), El = G("<div class=\"pana-banner-frame\" role=\"status\"><div class=\"pana-banner pana-banner--neutral\"><div class=\"pana-banner__content\"><div class=\"pana-banner__title\"> </div></div></div></div>"), Dl = G("<button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Stop</button>"), Ol = G("<button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Resume</button>"), kl = G("<p role=\"alert\"> </p>"), Al = G("<section class=\"progress\"><div class=\"pana-progress-bar\"><div class=\"pana-progress-bar__header\"><span class=\"pana-progress-bar__label\" tabindex=\"-1\"> </span> <span class=\"pana-progress-bar__value\" aria-hidden=\"true\"> </span></div> <div class=\"pana-progress-bar__track-box\"><div class=\"pana-progress-bar__track\" role=\"progressbar\" aria-valuemin=\"0\"><div class=\"pana-progress-bar__fill\"></div></div></div></div> <!> <div class=\"heading\"><div class=\"secondary\" role=\"status\" aria-live=\"polite\" aria-atomic=\"true\"><p> </p></div> <div class=\"toolbar\"><!> <!></div></div> <!> <!></section>");
function jl(e, t) {
	et(t, !0);
	let n = X(t, "store", 7), r = {
		balance: "The treg balance is empty. Add credit in treg, then resume.",
		budget: "This month's budget is used up. Raise it or wait for next month, then resume.",
		token: "treg no longer accepts the token. Connect treg again, then resume.",
		treg: "treg had a problem. Resume in a few minutes."
	}, i = A(() => t.run.state === "paused"), a = A(() => U(i) || t.run.stalled || t.run.state === "stopped"), o = A(() => t.run.done + t.run.failed), s = A(() => Math.round(U(o) / Math.max(1, t.run.total) * 100)), c = A(() => t.run.column_name || "Company search"), l = A(() => n().columns.find((e) => e.id === t.run.column_id)?.name), u = A(() => U(l) && U(l) !== U(c) ? " (now named “" + U(l) + "”)" : ""), d = N(""), f = A(() => U(c) + U(u) + " #" + t.run.id + " · " + t.run.scope), p = () => JSON.stringify([
		n().route.table,
		n().table?.name,
		U(f),
		t.run.state,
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
	async function m(e) {
		if (n().busy) return;
		let r = t.run.id, i = n().route;
		if (e && t.run.resume_cost) {
			n().busy = "review";
			try {
				if (await n().refresh(), n().route !== i || n().problem || !n().runs.some((e) => e.id === r) || !U(a)) return;
			} finally {
				n().busy = "";
			}
		}
		let o = p();
		if (e) {
			let e = zs(t.run.left), r = t.run.resume_cost ?? 0, i = t.run.resume_plan, a = i?.research === !1 ? " No new Pana research." : " Pana uses your research allowance for the remaining research.", o = typeof i?.budget_left == "number" ? " " + _s(i.budget_left) + " of this month's budget is left after reservations." : "", s = r ? " Up to " + _s(r) + " more. That is the original " + _s(t.run.max_cost) + " limit minus " + _s(t.run.real_cost) + " spent." + o + (t.run.mock ? " Simulated charges." : "") + Cl(t.run.kind, !!i?.lookup, t.run.mock) : " No treg cost.";
			if (!await n().confirm("Resume " + U(c) + "?", U(f) + " in “" + n().table?.name + "” has " + e + " left. Original request " + gl(t.run.description) + a + s, r ? "Resume for up to " + _s(r) : "Resume " + e, !1)) return;
		}
		n().busy = e ? "resume" : "stop", P(d, "");
		try {
			if (e) {
				if (await n().refresh(), n().route !== i || n().problem || !n().runs.some((e) => e.id === r) || p() !== o) {
					P(d, "The run changed. Check its progress before resuming.");
					return;
				}
				await n().api.runResumed({
					id: r,
					review: t.run
				});
			} else await n().api.runStopped({ id: r });
		} catch (e) {
			P(d, Rs(e, "Couldn't update the run. Check its progress and try again."), !0);
		} finally {
			await n().refresh(), n().busy = "";
		}
	}
	var h = Al(), g = F(h);
	let _;
	var v = F(g), y = F(v), b = L(y, !0), x = L(R(y, 2));
	k(v);
	var S = L(R(v, 2));
	k(g);
	var C = R(g, 2), w = (e) => {
		var n = Tl(), r = L(n);
		z((e) => q(r, `${t.run.limit_issue ?? ""} ${e ?? ""} left.`), [() => zs(t.run.left)]), K(e, n);
	}, T = (e) => {
		var n = El(), i = F(n), a = F(i), o = L(F(a));
		k(a), k(i), k(n), z((e) => q(o, `${r[t.run.paused_reason] ?? ""}
            ${e ?? ""} left.`), [() => zs(t.run.left)]), K(e, n);
	};
	J(C, (e) => {
		t.run.limit_issue && !t.run.cost_warning ? e(w) : U(i) && t.run.paused_reason && !t.run.cost_warning && e(T, 1);
	});
	var E = R(C, 2), ee = F(E), te = L(F(ee));
	k(ee);
	var ne = R(ee, 2), re = F(ne), ie = (e) => {
		var t = Dl();
		z(() => {
			t.disabled = !!n().busy, Y(t, "aria-busy", n().busy === "stop");
		}), W("click", t, () => m(!1)), K(e, t);
	};
	J(re, (e) => {
		(t.run.state === "running" || U(i)) && e(ie);
	});
	var ae = R(re, 2), oe = (e) => {
		var r = Ol();
		z(() => {
			r.disabled = !!n().problem || !!(n().running && n().running.id !== t.run.id), Y(r, "aria-disabled", !!n().busy || void 0), Y(r, "aria-busy", n().busy === "resume" || n().busy === "review");
		}), W("click", r, () => m(!0)), K(e, r);
	};
	J(ae, (e) => {
		U(a) && e(oe);
	}), k(ne), k(E);
	var se = R(E, 2), ce = (e) => {
		hl(e, { get run() {
			return t.run;
		} });
	};
	J(se, (e) => {
		(t.run.max_cost || t.run.real_cost) && e(ce);
	});
	var le = R(se, 2), ue = (e) => {
		var t = kl(), n = L(t, !0);
		z(() => q(n, U(d))), K(e, t);
	};
	J(le, (e) => {
		U(d) && e(ue);
	}), k(h), z((e, n) => {
		_ = Ja(g, "", _, { "--pana-progress": `${U(s) ?? ""}%` }), Y(y, "id", `progress-${t.run.id ?? ""}`), q(b, U(f)), q(x, `${U(o) ?? ""} / ${t.run.total ?? ""}`), Y(S, "aria-labelledby", `progress-${t.run.id ?? ""}`), Y(S, "aria-valuemax", t.run.total), Y(S, "aria-valuenow", U(o)), q(te, `${U(i) ? "Paused" : t.run.stalled ? "Interrupted" : t.run.state === "stopped" ? "Stopped" : t.run.state === "finished" ? "Finished" : "Running"} · ${e ?? ""}${t.run.failed ? ", " + t.run.failed + " failed" : ""} ·
        ${n ?? ""} left`);
	}, [() => Yo(t.run), () => zs(t.run.left)]), K(e, h), tt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/Column.svelte
var Ml = G("<button type=\"submit\" class=\"pana-button pana-button--primary\"> </button>"), Nl = G("<p> </p>"), Pl = G("<div class=\"stack\"><div role=\"alert\"><p>This column changed in chat. Choose which edits to keep before continuing.</p> <!></div> <div class=\"actions\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Keep my edits</button> <button type=\"button\" class=\"pana-button pana-button--secondary\">Use chat changes</button></div></div>"), Fl = G("<!> <!> <!>", 1), Il = G("<!> <!> <p class=\"secondary\">Choose 1 to 10. People from tests and runs go into the same linked people table.</p>", 1), Ll = G("<p class=\"secondary\"> </p>"), Rl = G("<div class=\"fields\"><!> <!></div>"), zl = G("<!> <!>", 1), Bl = G("<div class=\"pana-checkbox-input\"><label class=\"pana-checkbox-input__row\"><input type=\"checkbox\" class=\"pana-checkbox\"/> <span class=\"pana-checkbox-input__labels\"><span class=\"pana-checkbox-input__label\">Redo previous answers</span></span></label></div>"), Vl = G("<p class=\"secondary\">Wait for this table’s run to finish or stop it first.</p>"), Hl = G("<p role=\"alert\"> </p>"), Ul = G("<!> <div class=\"heading\"><button id=\"test\" type=\"button\" class=\"pana-button pana-button--secondary\"> </button> <!> <!> <!></div>", 1), Wl = G("<span class=\"pana-list__title\">Empty</span>"), Gl = G("<li class=\"pana-list__item\"><div class=\"pana-list__content\"><span class=\"pana-list__description\"> </span> <!></div></li>"), Kl = G("<h2 tabindex=\"-1\" id=\"test-answers\">Test answers</h2> <!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Test answers\"></ul>", 1), ql = G("<div class=\"actions\"><!></div>"), Jl = G("<div class=\"danger\"><button type=\"button\" class=\"pana-button pana-button--destructive\">Remove column</button> <!></div>"), Yl = G("<div><h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <p class=\"secondary\"> </p></div> <form class=\"stack\" novalidate=\"\"><!> <!> <!> <!> <!> <!> <!> <!> <!></form> <!>", 1);
function Xl(e, t) {
	et(t, !0);
	let n = (e) => {
		var t = Ml(), n = L(t, !0);
		z(() => {
			t.disabled = U(b) || U(S), Y(t, "aria-busy", r().busy === "column"), q(n, r().busy === "column" ? "Saving…" : U(d) ? "Save" : "Save column");
		}), K(e, t);
	}, r = X(t, "store", 7), i = r().route, a = r().route.table, o = A(() => r().columns.find((e) => e.id === i.column)), s = N(ln(ws(a, i.column)));
	r().drafts.columns[U(s)] ??= Ds(U(o));
	let c = r().drafts.columns[U(s)], l = A(() => r().table?.kind === "people"), u = A(() => is.filter(({ value: e }) => e === "work_email" ? U(l) && !r().columns.some((e) => e.type === "work_email") : !["fit_score", "find_people"].includes(e) || !U(l))), d = A(() => as(c.type)), f = A(() => r().columns.filter((e) => e.id !== i.column && (!e.draft || e.id === Number(c.condition)))), p = A(() => U(f).find((e) => String(e.id) === c.condition)), m = [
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
	], h = N(""), g = N(""), _ = (e) => U(g) === e ? U(h) : "", v = A(() => r().testRun), y = A(() => U(v)?.state === "running"), b = A(() => !!r().busy), x = A(() => r().columns.find((e) => e.builtin === "name")?.id), S = A(() => c.conflicts.length > 0);
	async function C(e) {
		js(c, e), P(h, ""), await H(), Z("column-name");
	}
	function w() {
		delete r().drafts.columns[U(s)], r().route === i ? r().back({
			screen: "table",
			table: a
		}) : r().refresh();
	}
	function T(e) {
		return e.includes("job title") ? "titles" : e.includes("people per company") ? "max-people" : e.includes("Connect treg") ? "try-treg" : e.includes("question") ? "question" : e.includes("kind of answer") ? "answer" : e.includes("choice") || e.includes("5,000") ? "choices" : e.includes("ideal customer") ? "ideal" : e.includes("Only run if") ? "only" : e.includes("type") || e.includes("Fit score works") ? "type" : "column-name";
	}
	async function E() {
		let e = Ps(c);
		if (i.column) {
			if (!U(o)) throw new vs("That column no longer exists.");
			if (JSON.stringify(Ps(Ds(U(o)))) !== JSON.stringify(e)) {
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
				}), Os(c);
			}
			return i.column;
		}
		let t = await r().api.columnAdded({
			...e,
			table_id: a,
			type: c.type
		});
		return t.draft && (Os(c), delete r().drafts.columns[U(s)], P(s, ws(a, t.id), !0), r().drafts.columns[U(s)] = c, r().route === i && r().attachColumn(t.id)), t.id;
	}
	async function ee(e) {
		if (e.preventDefault(), !(r().busy || U(S))) {
			r().busy = "column", P(h, "");
			try {
				let e = await E();
				U(d) && (!U(o) || U(o).draft) && await r().api.columnSaved({ id: e }), w();
			} catch (e) {
				P(h, Rs(e, "Couldn't save the column. Check your connection and try again."), !0), P(g, T(U(h)), !0), i.column && await r().refresh();
			} finally {
				r().busy = "", await H(), r().route === i && U(h) && Z(U(g));
			}
		}
	}
	async function te() {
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
			await wl(r(), n, a) && r().route === i && (c.redo = !1, await H(), Z("test-answers"));
		} catch (t) {
			P(h, Rs(t, e ? "Couldn't save the draft. Try again." : "Couldn't preview the run. No run started. Try the test again."), !0), P(g, e ? T(U(h)) : "test", !0), e && i.column && await r().refresh();
		} finally {
			r().busy = "", await H(), r().route === i && U(h) && Z(U(g));
		}
	}
	async function ne() {
		if (!U(o) || r().busy) return;
		let { name: e, id: t } = U(o), n = r().table?.name;
		if (await r().confirm("Remove “" + e + "”?", "This removes the column and all its values from “" + r().table?.name + "”.", "Remove column")) {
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
				P(g, "remove"), P(h, Rs(e, "Couldn't remove the column. Try again."), !0);
			} finally {
				r().busy = "";
			}
		}
	}
	var re = Yl(), ie = I(re), ae = F(ie), oe = L(ae, !0), se = L(R(ae, 2), !0);
	k(ie);
	var ce = R(ie, 2), le = F(ce), ue = (e) => {
		var t = Pl(), n = F(t);
		La(R(F(n), 2), 16, () => c.conflicts, (e) => e, (e, t) => {
			var n = Nl(), i = L(n);
			z((e) => q(i, `${t ?? ""} in chat · ${e ?? ""}`), [() => Ms(c, t, r().columns)]), K(e, n);
		}), k(n);
		var i = R(n, 2), a = F(i), o = R(a, 2);
		k(i), k(t), W("click", a, () => C(!1)), W("click", o, () => C(!0)), K(e, t);
	};
	J(le, (e) => {
		U(S) && e(ue);
	});
	var de = R(le, 2);
	{
		let e = A(() => _("column-name"));
		$(de, {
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
	var fe = R(de, 2), pe = (e) => {
		var t = Nl(), n = L(t);
		z(() => q(n, `Type · ${ns[c.type] ?? ""}${U(o)?.draft ? " · Draft" : ""}`)), K(e, t);
	}, me = (e) => {
		{
			let t = A(() => _("type"));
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
				onchange: () => P(h, ""),
				get value() {
					return c.type;
				},
				set value(e) {
					c.type = e;
				}
			});
		}
	};
	J(fe, (e) => {
		i.column ? e(pe) : e(me, -1);
	});
	var he = R(fe, 2), ge = (e) => {
		var t = Fl(), n = I(t);
		{
			let e = A(() => _("question"));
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
			let e = A(() => _("answer"));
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
				let t = A(() => _("choices"));
				dl(e, {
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
	}, _e = (e) => {
		{
			let t = A(() => _("ideal"));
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
	}, ve = (e) => {
		var t = Il(), n = I(t);
		{
			let e = A(() => _("titles"));
			dl(n, {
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
			let e = A(() => _("max-people"));
			ll(r, {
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
		we(2), K(e, t);
	}, ye = (e) => {
		var t = Ll(), n = L(t, !0);
		z(() => q(n, r().treg?.connected ? "treg checks up to three candidates per person. Checks can cost money." : "treg is not connected, so emails will stay Probable.")), K(e, t);
	}, be = (e) => {
		{
			let t = A(() => _("choices"));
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
	J(he, (e) => {
		c.type === "ai" ? e(ge) : c.type === "fit_score" ? e(_e, 1) : c.type === "find_people" ? e(ve, 2) : c.type === "work_email" ? e(ye, 3) : c.type === "choice" && e(be, 4);
	});
	var D = R(he, 2), xe = (e) => {
		{
			let t = A(() => _("try-treg"));
			ol(e, {
				get status() {
					return r().treg;
				},
				get disabled() {
					return U(b);
				},
				get error() {
					return U(t);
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
	J(D, (e) => {
		(c.type === "work_email" || c.type === "find_people") && e(xe);
	});
	var O = R(D, 2), Se = (e) => {
		var t = zl(), n = I(t);
		{
			let e = A(() => [{
				label: "No condition",
				value: ""
			}, ...U(f).map((e) => ({
				value: String(e.id),
				label: e.name
			}))]), t = A(() => _("only"));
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
			var t = Rl(), n = F(t);
			{
				let e = A(() => ls(cs));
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
					let t = A(() => U(p) && c.op.startsWith("is") ? us(U(p)) : void 0);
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
			}, a = A(() => !c.op.endsWith("empty"));
			J(r, (e) => {
				U(a) && e(i);
			}), k(t), K(e, t);
		};
		J(r, (e) => {
			c.condition && e(i);
		}), K(e, t);
	};
	J(O, (e) => {
		U(d) && e(Se);
	});
	var Ce = R(O, 2), Te = (e) => {
		var t = Ul(), i = I(t), a = (e) => {
			var t = Bl(), n = F(t), i = F(n);
			fo(i), we(2), k(n), k(t), z(() => i.disabled = U(b) || !!r().running), Co(i, () => c.redo, (e) => c.redo = e), K(e, t);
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
			K(e, Vl());
		};
		J(f, (e) => {
			r().running && !U(y) && e(p);
		});
		var m = R(f, 2), g = (e) => {
			var t = Hl(), n = L(t, !0);
			z(() => q(n, U(h))), K(e, t);
		}, x = A(() => _("test"));
		J(m, (e) => {
			U(x) && e(g);
		}), k(o), z(() => {
			s.disabled = U(b) || U(S) || !!r().running || !!r().problem, Y(s, "aria-busy", r().busy === "test" || r().busy === "run"), q(l, U(y) && U(v) ? "Testing · " + (U(v).done + U(v).failed) + " of " + U(v).total : r().busy === "test" ? "Checking rows…" : r().busy === "run" ? "Starting…" : "Test on 5 rows");
		}), W("click", s, te), K(e, t);
	};
	J(Ce, (e) => {
		U(d) && (!U(o) || U(o).draft) && e(Te);
	});
	var Ee = R(Ce, 2), De = (e) => {
		var t = Kl(), n = R(I(t), 2);
		jl(n, {
			get store() {
				return r();
			},
			get run() {
				return U(v);
			}
		});
		var i = R(n, 2);
		La(i, 21, () => r().testRows, (e) => e.id, (e, t) => {
			let n = A(() => U(t).cells[U(o).id]);
			var r = Gl(), i = F(r), a = F(i), s = L(a, !0), c = R(a, 2), l = (e) => {
				Uc(e, {
					get cell() {
						return U(n);
					},
					get type() {
						return U(o).type;
					}
				});
			}, u = (e) => {
				K(e, Wl());
			};
			J(c, (e) => {
				U(n) ? e(l) : e(u, -1);
			}), k(i), k(r), z(() => q(s, U(x) && U(t).cells[U(x)]?.value || "Row " + U(t).id)), K(e, r);
		}), k(i), K(e, t);
	};
	J(Ee, (e) => {
		U(o) && U(v) && e(De);
	});
	var Oe = R(Ee, 2), ke = (e) => {
		var t = ql(), r = F(t);
		n(r), k(t), K(e, t);
	};
	J(Oe, (e) => {
		(U(v) || !U(d) || U(o) && !U(o).draft) && e(ke);
	}), k(ce);
	var Ae = R(ce, 2), je = (e) => {
		var t = Jl(), n = F(t), i = R(n, 2), a = (e) => {
			var t = Hl(), n = L(t, !0);
			z(() => q(n, U(h))), K(e, t);
		};
		J(i, (e) => {
			U(g) === "remove" && U(h) && e(a);
		}), k(t), z(() => {
			n.disabled = !!r().busy, Y(n, "aria-busy", r().busy === "remove");
		}), W("click", n, ne), K(e, t);
	};
	J(Ae, (e) => {
		U(o) && e(je);
	}), z(() => {
		q(oe, U(o) ? "Edit column" : "Add column"), q(se, r().table?.name);
	}), $i("submit", ce, ee), K(e, re), tt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/lib/Confirm.svelte
var Zl = G("<dialog class=\"pana-dialog pana-dialog--alert\" role=\"alertdialog\" aria-labelledby=\"decision-title\" aria-describedby=\"decision-text\" style=\"--pana-dialog-width: 420px\"><form method=\"dialog\" class=\"pana-dialog__form\"><div class=\"decision-text\" role=\"region\" aria-label=\"Confirmation details\"><div class=\"pana-dialog__header\"><div class=\"pana-dialog__titles\"><h2 id=\"decision-title\" class=\"pana-dialog__title\"> </h2></div></div> <div class=\"pana-dialog__content\"><span id=\"decision-text\"> </span></div></div> <div class=\"pana-dialog__footer\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Cancel</button> <button type=\"button\" data-pana-haptic=\"press\"> </button></div></form></dialog>");
function Ql(e, t) {
	et(t, !0);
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
	var c = Zl(), l = F(c), u = F(l), d = F(u), f = F(d), p = L(F(f), !0);
	k(f), k(d);
	var m = R(d, 2), h = L(F(m), !0);
	k(m), k(u), Oo(u, (e) => i = e, () => i);
	var g = R(u, 2), _ = F(g);
	Ar(_, !0), Oo(_, (e) => r = e, () => r);
	var v = R(_, 2);
	let y;
	var b = L(v, !0);
	k(g), k(l), k(c), Oo(c, (e) => n = e, () => n), z(() => {
		Y(u, "tabindex", U(a) ? 0 : void 0), q(p, t.decision.title), q(h, t.decision.detail), y = Ka(v, 1, "pana-button", null, y, {
			"pana-button--destructive": t.decision.destructive,
			"pana-button--primary": !t.decision.destructive
		}), q(b, t.decision.action);
	}), $i("cancel", c, () => s()), $i("close", c, () => s()), $i("submit", l, (e) => e.preventDefault()), W("click", _, () => s()), W("click", v, () => s(!0)), K(e, c), tt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/Treg.svelte
var $l = G("<span class=\"pana-badge pana-badge--success\">Connected</span>"), eu = G("<p class=\"secondary\">Offline preview · All results and charges are simulated. Use a test token only.</p>"), tu = G("<p role=\"alert\"> </p>"), nu = G("<p role=\"alert\">treg no longer accepts the token. Connect treg again, then resume.</p>"), ru = G("<div><h2>Not connected</h2> <p class=\"secondary\">Connect to check work emails and fill gaps in Pana’s research.</p></div>"), iu = G("<p class=\"secondary\">The token stays in this instance’s private data and Backstage backups. Revoke old tokens in\n        treg when you disconnect.</p>"), au = G("<form class=\"stack\" autocomplete=\"off\"><!> <div><div class=\"pana-field__labels\"><label class=\"pana-field__label\" for=\"treg-token\">Token</label></div> <div class=\"pana-field__control\"><div><input id=\"treg-token\" class=\"pana-text-input__input\" type=\"password\" autocomplete=\"off\" aria-describedby=\"token-info\"/></div> <div id=\"token-info\"> </div></div></div> <!> <div class=\"actions\"><button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form>"), ou = G("<div class=\"pana-banner-frame\" role=\"alert\"><div class=\"pana-banner pana-banner--neutral\"><div class=\"pana-banner__content\"><div class=\"pana-banner__title\">Couldn't reach treg. Showing the last known balance. Try again in a minute.</div></div> <div class=\"pana-banner__end\"><button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Try again</button></div></div></div>"), su = G("<div><dt class=\"secondary\"> </dt> <dd class=\"svelte-kqcevt\"> </dd></div>"), cu = G("<p class=\"secondary\"> </p>"), lu = G("<p role=\"alert\">The treg balance is empty. Add credit in treg, then resume.</p>"), uu = G("<p role=\"alert\">This month's budget is used up. Raise it or wait for next month, then resume.</p>"), du = G("<section class=\"stack\" aria-labelledby=\"this-month\"><div><h2 id=\"this-month\">This month</h2> <p class=\"secondary\"> </p></div> <dl class=\"balances svelte-kqcevt\"></dl> <!> <!> <!></section>"), fu = G("<div class=\"pana-banner-frame\" role=\"status\"><div class=\"pana-banner pana-banner--info\"><div class=\"pana-banner__content\"><div class=\"pana-banner__description\">Paid runs cannot start until you set all four limits.</div></div></div></div>"), pu = G("<div class=\"danger\"><button type=\"button\" class=\"pana-button pana-button--secondary\"> </button></div>"), mu = G("<div><div class=\"heading\"><h1 id=\"screen-heading\" tabindex=\"-1\">Treg</h1> <!></div> <!></div> <!> <!> <!> <!> <form class=\"stack\"><div><h2>Spending limits</h2> <p class=\"secondary\">Enter all four amounts in US dollars, with up to six decimal places.</p></div> <!> <div class=\"fields\"></div> <div class=\"actions\"><button type=\"submit\"> </button></div></form> <!>", 1);
function hu(e, t) {
	et(t, !0);
	let n = X(t, "store", 7), r;
	function i(e) {
		n().route.screen === "treg" && (r?.dismiss(), r = Io(e));
	}
	Po(() => r?.dismiss());
	let a = [
		["monthly_budget", "Monthly budget"],
		["max_per_run", "Maximum per run"],
		["max_per_check", "Maximum per email check"],
		["max_per_lookup", "Maximum per lookup"]
	], o = A(() => n().amounts), s = (e) => U(o)[e] ?? String(t.status.limits?.[e] ?? ""), c = A(() => !!n().busy), l = A(() => t.status.connected && t.status.problem !== "token"), u = N(""), d = N(""), f = N("monthly_budget");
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
			e instanceof vs || await n().refresh(), P(u, e instanceof vs && [
				"Paste the treg token.",
				"treg did not accept that token. Check it in treg and paste it again.",
				"Couldn't reach treg. Try again in a minute."
			].includes(e.message) ? e.message : "Couldn't confirm the connection. Check the status and try again.", !0);
		} finally {
			n().busy = "", await H(), n().route.screen === "treg" && Z(U(l) ? "screen-heading" : "treg-token");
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
				await H(), Z(e);
				return;
			}
			t[e] = Number(n);
		}
		n().busy = "limits";
		try {
			await n().api.tregLimitsSet(t), await n().refresh(), n().problem || (n().amounts = {}), i("Spending limits saved");
		} catch (e) {
			P(d, Rs(e, "Couldn't save the limits. Check the connection and try again."), !0), P(f, U(d).includes("per lookup") ? "max_per_lookup" : U(d).includes("per check") ? "max_per_check" : U(d).includes("per run") ? "max_per_run" : "monthly_budget", !0);
		} finally {
			n().busy = "", await H(), U(d) && n().route.screen === "treg" && Z(U(f));
		}
	}
	async function g() {
		if (!U(c) && await n().confirm("Disconnect treg?", "Paid runs pause and emails found from now on stay Probable. Runs with only Pana research left continue without treg.", "Disconnect")) {
			n().busy = "disconnect", P(u, "");
			try {
				let { paused: e } = await n().api.tregDisconnected();
				await n().refresh(), i(e ? "treg disconnected. " + zs(e, "run") + " paused." : "treg disconnected"), n().route.screen === "treg" && Z("screen-heading");
			} catch (e) {
				await n().refresh(), n().route.screen === "treg" && n().treg?.connected && (n().notice = Rs(e, "Couldn't disconnect treg. Try again."));
			} finally {
				n().busy = "";
			}
		}
	}
	var _ = mu(), v = I(_), y = F(v), b = R(F(y), 2), x = (e) => {
		K(e, $l());
	};
	J(b, (e) => {
		U(l) && e(x);
	}), k(y);
	var S = R(y, 2), C = (e) => {
		K(e, eu());
	};
	J(S, (e) => {
		t.status.mock && e(C);
	}), k(v);
	var w = R(v, 2), T = (e) => {
		var n = tu(), r = L(n, !0);
		z(() => q(r, t.status.cost_warning)), K(e, n);
	};
	J(w, (e) => {
		t.status.cost_warning && e(T);
	});
	var E = R(w, 2), ee = (e) => {
		var r = au(), i = F(r), a = (e) => {
			K(e, nu());
		}, o = (e) => {
			K(e, ru());
		};
		J(i, (e) => {
			t.status.problem === "token" ? e(a) : e(o, -1);
		});
		var s = R(i, 2);
		let l;
		var d = R(F(s), 2), f = F(d);
		let m;
		var h = L(f);
		Wa(f, (e, t) => Lo?.(e, t), () => ["PanaTextInput"]);
		var g = R(f, 2);
		let _;
		var v = L(g, !0);
		k(d), k(s);
		var y = R(s, 2), b = (e) => {
			K(e, iu());
		};
		J(y, (e) => {
			t.status.mock || e(b);
		});
		var x = R(y, 2), S = F(x), C = L(S, !0);
		k(x), k(r), z(() => {
			l = Ka(s, 1, "pana-field", null, l, { "pana-field--disabled": U(c) }), m = Ka(f, 1, "pana-text-input", null, m, {
				"pana-text-input--error": !!U(u),
				"pana-text-input--disabled": U(c)
			}), h.readOnly = U(c), Y(h, "aria-disabled", U(c) || void 0), Y(h, "aria-invalid", U(u) ? !0 : void 0), Y(g, "role", U(u) ? "alert" : void 0), _ = Ka(g, 1, "pana-field__status", null, _, { "pana-field__status--error": !!U(u) }), q(v, U(u) || "Paste it here only. Never share your token in chat."), S.disabled = U(c), Y(S, "aria-busy", n().busy === "connect"), q(C, n().busy === "connect" ? "Connecting…" : "Connect");
		}), $i("submit", r, p), K(e, r);
	};
	J(E, (e) => {
		U(l) || e(ee);
	});
	var te = R(E, 2), ne = (e) => {
		var t = ou(), r = F(t), i = L(R(F(r), 2));
		k(r), k(t), z(() => i.disabled = U(c)), W("click", i, () => n().refresh()), K(e, t);
	};
	J(te, (e) => {
		t.status.problem === "unreachable" && e(ne);
	});
	var re = R(te, 2), ie = (e) => {
		var n = du(), r = F(n), i = L(R(F(r), 2));
		k(r);
		var a = R(r, 2);
		La(a, 21, () => [
			["Balance", t.status.balance],
			["Spent", t.status.spent],
			["Reserved", t.status.reserved],
			["Budget left", t.status.left]
		], ([e, t]) => e, (e, t) => {
			var n = A(() => m(U(t), 2));
			let r = () => U(n)[0], i = () => U(n)[1];
			var a = su(), o = F(a), s = L(o, !0), c = L(R(o, 2), !0);
			k(a), z((e) => {
				q(s, r()), q(c, e);
			}, [() => typeof i() == "number" ? _s(i()) : "—"]), K(e, a);
		}), k(a);
		var o = R(a, 2), s = (e) => {
			var n = cu(), r = L(n);
			z((e) => q(r, `Balance checked ${e ?? ""}.`), [() => new Date(t.status.balance_at).toLocaleString()]), K(e, n);
		};
		J(o, (e) => {
			t.status.balance_at && e(s);
		});
		var c = R(o, 2), l = (e) => {
			K(e, lu());
		};
		J(c, (e) => {
			t.status.balance === 0 && e(l);
		});
		var u = R(c, 2), d = (e) => {
			K(e, uu());
		};
		J(u, (e) => {
			t.status.left === 0 && e(d);
		}), k(n), z((e) => q(i, `${e ?? ""} · UTC`), [() => new Date(t.status.month + "-01T00:00:00Z").toLocaleDateString(void 0, {
			month: "long",
			year: "numeric",
			timeZone: "UTC"
		})]), K(e, n);
	};
	J(re, (e) => {
		(t.status.connected || t.status.limits || t.status.spent || t.status.reserved) && e(ie);
	});
	var ae = R(re, 2), oe = R(F(ae), 2), se = (e) => {
		K(e, fu());
	};
	J(oe, (e) => {
		t.status.limits || e(se);
	});
	var ce = R(oe, 2);
	La(ce, 21, () => a, ([e, t]) => e, (e, t) => {
		var r = A(() => m(U(t), 2));
		let i = () => U(r)[0], a = () => U(r)[1];
		{
			let t = A(() => n().busy === "limits"), r = A(() => s(i())), c = A(() => U(f) === i() ? U(d) : "");
			ll(e, {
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
	}), k(ce);
	var le = R(ce, 2), ue = F(le);
	let de;
	var fe = L(ue, !0);
	k(le), k(ae);
	var pe = R(ae, 2), me = (e) => {
		var t = pu(), r = F(t), i = L(r, !0);
		k(t), z(() => {
			r.disabled = U(c), Y(r, "aria-busy", n().busy === "disconnect"), q(i, n().busy === "disconnect" ? "Disconnecting…" : "Disconnect");
		}), W("click", r, g), K(e, t);
	};
	J(pe, (e) => {
		t.status.connected && e(me);
	}), z(() => {
		de = Ka(ue, 1, "pana-button", null, de, {
			"pana-button--primary": U(l),
			"pana-button--secondary": !U(l)
		}), ue.disabled = U(c), Y(ue, "aria-busy", n().busy === "limits"), q(fe, n().busy === "limits" ? "Saving…" : "Save limits");
	}), $i("submit", ae, h), W("focusin", ae, () => r?.dismiss()), K(e, _), tt();
}
ea(["click", "focusin"]);
// com.juanelojga.leads/ui/src/screens/Tables.svelte
var gu = G("<div class=\"pana-empty-state\" role=\"status\"><div class=\"pana-empty-state__icon\" aria-hidden=\"true\"><!></div> <div class=\"pana-empty-state__text\"><h2 class=\"pana-empty-state__title\">No tables yet</h2> <p class=\"pana-empty-state__description\">Create a table to collect and research companies, or bring a CSV.</p> <p class=\"pana-empty-state__description\">Ask Pana: Find 50 hospital software companies in Texas</p></div></div>"), _u = G("<span class=\"pana-list__description\"> </span>"), vu = G("<button type=\"button\" class=\"cell-link secondary\"> </button>"), yu = G("<li class=\"pana-list__item\"><div class=\"grow\"><button type=\"button\" class=\"record svelte-15p7v9u\"><span class=\"pana-list__start\"><span class=\"pana-avatar pana-avatar--rounded\" aria-hidden=\"true\"><span class=\"pana-avatar__initials\"> </span></span></span> <span class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> <!></span> <!></span></button> <!></div> <span class=\"pana-list__end\"><button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button\" data-pana-menu-align=\"end\"><!></button></span></li>"), bu = G("<ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Tables\"></ul>"), xu = G("<p class=\"secondary\"> </p>"), Su = G("<!> <!>", 1), Cu = G("<div class=\"heading\"><h1 tabindex=\"-1\" id=\"screen-heading\">Tables</h1> <div class=\"toolbar\"><button id=\"contacts\" type=\"button\" class=\"pana-button pana-button--secondary\">Do not contact</button> <button type=\"button\" class=\"pana-button pana-button--secondary\" id=\"treg\"><!>Treg</button> <button type=\"button\" class=\"pana-button pana-button--primary\" id=\"new-table\"><!>New table</button></div></div> <!> <dialog class=\"pana-dialog\" data-purpose=\"form\" aria-labelledby=\"name-title\"><form class=\"pana-dialog__form\"><div class=\"pana-dialog__header\"><div class=\"pana-dialog__titles\"><h2 class=\"pana-dialog__title\" id=\"name-title\" tabindex=\"-1\"> </h2></div></div> <div class=\"pana-dialog__content stack\"><!></div> <div class=\"pana-dialog__footer\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Cancel</button> <button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form></dialog>", 1);
function wu(e, t) {
	et(t, !0);
	let n = X(t, "store", 7), r = N(null), i = N(!1), a = N(""), o = A(() => U(i) ? "Duplicate table" : "Rename table"), s, c = N(""), l = A(() => n().drafts.names);
	async function u(e, t) {
		if (n().busy) return;
		let { name: o, id: u, rows: d } = e;
		if (Z("actions-" + u), t === "Delete") {
			if (!await n().confirm("Delete “" + o + "”?", "This removes " + zs(d) + ", all columns and any runs. This cannot be undone.", "Delete table")) return;
			n().busy = "delete";
			try {
				let e = await n().api.getTable({ id: u });
				e.table.rows !== d || e.table.name !== o ? n().notice = "The table changed. Review it before deleting." : await n().api.tableRemoved({ id: u }), await n().refresh(), Z();
			} catch (e) {
				n().notice = Rs(e, "Couldn't delete the table. Try again.");
			} finally {
				n().busy = "";
			}
		} else P(c, ""), P(r, e, !0), P(i, t === "Duplicate"), P(a, t + "-" + u), U(l)[U(a)] ??= U(i) ? "" : o, await H(), s.showModal(), Z("rename");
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
			P(c, Rs(e, U(i) ? "Couldn't duplicate the table. Check your tables before retrying." : "Couldn't save the name. Try again."), !0);
		} finally {
			n().busy = "", await H(), U(c) && Z("rename");
		}
	}
	var f = Cu(), p = I(f), m = R(F(p), 2), h = F(m), g = R(h, 2);
	Wc(F(g), { name: "link-01" }), we(), k(g);
	var _ = R(g, 2);
	Wc(F(_), { name: "add-01" }), we(), k(_), k(m), k(p);
	var v = R(p, 2), y = (e) => {
		var t = gu(), n = F(t);
		Wc(F(n), {
			name: "table",
			class: "pana-icon pana-icon--lg pana-icon--secondary"
		}), k(n), we(2), k(t), K(e, t);
	}, b = (e) => {
		var t = bu();
		La(t, 21, () => n().tables, (e) => e.id, (e, t) => {
			let r = A(() => U(t).last_run), i = A(() => n().tables.find((e) => e.id === (U(t).people_table_id ?? U(t).company_table_id)));
			var a = yu(), o = F(a), s = F(o), c = F(s), l = F(c), d = L(F(l), !0);
			k(l), k(c);
			var f = R(c, 2), p = F(f), m = L(p, !0), h = R(p, 2), g = F(h), _ = R(g), v = (e) => {
				var n = ua();
				z((e) => q(n, `· ${e ?? ""} approved`), [() => (U(t).approved ?? 0).toLocaleString()]), K(e, n);
			};
			J(_, (e) => {
				U(t).kind === "people" && e(v);
			}), k(h);
			var y = R(h, 2), b = (e) => {
				var t = _u(), n = L(t);
				z((e) => q(n, `${U(r).kind === "company_search" ? "Search" : "Research"}
                  ${U(r).state ?? ""} · ${e ?? ""}`), [() => Yo(U(r))]), K(e, t);
			};
			J(y, (e) => {
				U(r) && e(b);
			}), k(f), k(s);
			var x = R(s, 2), S = (e) => {
				var r = vu(), a = L(r);
				z(() => {
					Y(r, "id", `linked-${U(t).id ?? ""}`), q(a, `Linked to ${U(i).name ?? ""}`);
				}), W("click", r, () => n().open({
					screen: "table",
					table: U(i).id
				})), K(e, r);
			};
			J(x, (e) => {
				U(i) && e(S);
			}), k(o);
			var C = R(o, 2), w = F(C);
			Wc(F(w), { name: "more-horizontal" }), k(w), Wa(w, (e, t) => Ro?.(e, t), () => (e) => u(U(t), e)), k(C), k(a), z((e, n, r) => {
				Y(s, "id", `table-${U(t).id ?? ""}`), q(d, e), q(m, U(t).name), q(g, `${U(t).kind === "companies" ? "Companies" : "People"} · ${n ?? ""} · ${r ?? ""}`), Y(w, "id", `actions-${U(t).id ?? ""}`), Y(w, "aria-label", `Actions for ${U(t).name ?? ""}`);
			}, [
				() => Array.from(U(t).name).slice(0, 2).join("").toUpperCase(),
				() => zs(U(t).rows),
				() => zs(U(t).columns, "column")
			]), W("click", s, () => n().open({
				screen: "table",
				table: U(t).id
			})), K(e, a);
		}), k(t), K(e, t);
	};
	J(v, (e) => {
		n().tables.length ? e(b, -1) : e(y);
	});
	var x = R(v, 2), S = F(x), C = F(S), w = F(C), T = L(F(w), !0);
	k(w), k(C);
	var E = R(C, 2), ee = F(E), te = (e) => {
		var t = Su(), o = I(t), s = (e) => {
			var t = xu(), n = L(t);
			z(() => q(n, `Copy “${U(r).name ?? ""}” with its rows and answers. Runs stay in the original table.`)), K(e, t);
		};
		J(o, (e) => {
			U(i) && e(s);
		});
		var u = R(o, 2);
		{
			let e = A(() => U(i) ? "New table name" : "Table name"), t = A(() => !!n().busy);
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
	J(ee, (e) => {
		U(r) && e(te);
	}), k(E);
	var ne = R(E, 2), re = F(ne), ie = R(re, 2), ae = L(ie, !0);
	k(ne), k(S), k(x), Wa(x, (e) => zo?.(e)), Oo(x, (e) => s = e, () => s), z(() => {
		q(T, U(o)), ie.disabled = !!n().busy, Y(ie, "aria-busy", !!n().busy), q(ae, n().busy ? U(i) ? "Duplicating…" : "Saving…" : U(o));
	}), W("click", h, () => n().open({ screen: "contacts" })), W("click", g, () => n().open({ screen: "treg" })), W("click", _, () => n().open({ screen: "new" })), $i("close", x, () => {
		U(r) && Z("actions-" + U(r).id), P(r, null);
	}), $i("submit", S, d), W("click", re, () => s.close()), K(e, f), tt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/Import.svelte
var Tu = G("<p> </p>"), Eu = G("<div class=\"stack\" role=\"status\"><h2 tabindex=\"-1\" id=\"import-result\"> </h2> <!> <p> </p> <div class=\"actions\"><button class=\"pana-button pana-button--primary\" type=\"button\">View table</button></div></div>"), Du = G("<p class=\"pana-field__status pana-field__status--error\" role=\"alert\" id=\"import-error\"> </p>"), Ou = G("<div class=\"pana-field\"><label for=\"csv\" class=\"pana-field__label\">CSV file · up to 5 MiB</label> <label class=\"pana-file-input pana-file-input--dropzone\" data-pana-file-input=\"\"><span> </span> <input class=\"pana-file-input__native\" type=\"file\" accept=\".csv,.tsv,.txt,text/csv\" id=\"csv\"/></label> <ul class=\"pana-file-input__files\"></ul> <!></div>"), ku = G("<th scope=\"col\" data-width=\"1fr\" data-min-width=\"154\"> </th>"), Au = G("<td> </td>"), ju = G("<tr></tr>"), Mu = G("<p role=\"alert\" tabindex=\"-1\" id=\"import-error\"> </p>"), Nu = G("<h2 id=\"preview-heading\" tabindex=\"-1\"> </h2> <div class=\"pana-table-scroll\" aria-label=\"First five rows\" role=\"region\"><table aria-label=\"First five rows\" class=\"pana-table\" data-pana-table=\"\"><thead><tr></tr></thead><tbody></tbody></table></div> <div class=\"fields\"></div> <!> <!> <div class=\"actions\"><button class=\"pana-button pana-button--primary\" type=\"button\"> </button></div>", 1), Pu = G("<div class=\"actions\"><button class=\"pana-button pana-button--primary\" type=\"button\"> </button></div>"), Fu = G("<!> <!>", 1);
function Iu(e, t) {
	et(t, !0);
	let n = X(t, "store", 7), r = X(t, "draft", 15), i = n().route, a = N(""), o = N("");
	function s() {
		if (U(a) === "Map a file column to Domain.") return "map-" + Math.max(0, U(u).preview?.headers.findIndex((e) => e.toLowerCase() === "domain") ?? 0);
		if (U(a).includes("duplicates by")) return "dedupe";
		let e = new Uo(), t = new Uo(U(u).targets.map((e) => e.name.toLowerCase()));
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
	let c = N(0), l = A(() => r().method === "Paste rows"), u = A(() => U(l) ? r().paste : r().csv), d = A(() => !U(l) && r().csv.reading), f = A(() => r().csv.error || U(a)), p = A(() => U(l) ? "paste" : "csv"), m = A(() => !!n().busy || U(d)), h = A(() => U(u).preview), g = A(() => [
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
		...U(u).targets.filter(os).map((e) => ({
			value: String(e.id),
			label: e.name
		}))
	]);
	function _(e) {
		return "skip" in e ? "skip" : "new" in e ? e.new.type === "email" ? "email" : "new" : String(e.column_id);
	}
	function v(e, t) {
		P(o, ""), P(a, ""), U(u).mapping[e] = t === "skip" ? { skip: !0 } : t === "new" || t === "email" ? { new: {
			name: U(u).preview.headers[e],
			type: t === "email" ? "email" : "text"
		} } : { column_id: Number(t) };
	}
	function y(e) {
		U(u).text !== e && (U(u).text = e, U(u).preview = null, U(u).importId = 0), P(a, "");
	}
	function b(e) {
		let t = r().csv;
		t.files.length && window.PanaFileInput?.add(e, t.files);
		let n = async (n) => {
			let r = n.detail.files, i = r.length < t.files.length;
			if (P(a, ""), P(o, ""), Cs(t, r), i) {
				if (await H(), !e.isConnected) return;
				let t = e.nextElementSibling?.querySelector(".pana-file-input__remove");
				t ? t.focus() : Z("csv");
			}
		};
		return e.addEventListener("pana-files", n), { destroy: () => e.removeEventListener("pana-files", n) };
	}
	async function x() {
		if (!U(m)) {
			if (!n().route.table && !r().name.trim()) return t.fail("new-name", "Enter a table name.");
			if (Array.from(r().name).length > 200) return t.fail("new-name", "Use 200 characters or fewer for the table name.");
			if (!U(u).text.trim()) P(a, U(a) || "This file is empty.", !0), Z(U(p));
			else if (new TextEncoder().encode(U(u).text).length > 5242880) P(a, "This file is too large to import."), Z(U(p));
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
					P(a, Rs(e, "Could not send this file. Try again."), !0), U(a).includes("no longer exists") && (U(u).importId = 0);
				} finally {
					n().busy = "", await H(), n().route === i && Z(U(a) ? U(p) : "preview-heading");
				}
			}
		}
	}
	async function S() {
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
				P(a, Rs(e, "Couldn’t import. Retry the same mapping."), !0), P(o, s(), !0), U(a).includes("no longer exists") && (U(u).importId = 0, U(u).preview = null, P(a, U(a) + " Check the table for imported rows first."));
			} finally {
				n().busy = "", await H(), n().route === i && Z(U(a) ? U(u).preview ? U(o) || "import-error" : U(p) : "import-result");
			}
		}
	}
	var C = da(), w = I(C), T = (e) => {
		var i = Eu(), a = F(i), o = L(a), s = R(a, 2);
		La(s, 17, () => r().result.skipped, (e) => e.reason, (e, t) => {
			var n = Tu(), r = L(n);
			z(() => q(r, `${U(t).reason ?? ""} · ${U(t).count ?? ""}`)), K(e, n);
		});
		var c = R(s, 2), l = L(c), u = L(R(c, 2));
		k(i), z((e, t) => {
			q(o, `Imported ${e ?? ""}`), q(l, `${t ?? ""} left empty`);
		}, [() => zs(r().result.imported), () => zs(r().result.dropped_values, "invalid value")]), W("click", u, () => t.done(n().route.table || r().tableId)), K(e, i);
	}, E = (e) => {
		var t = Fu(), i = I(t), s = (e) => {
			{
				let t = A(() => U(h) ? "" : U(a));
				$(e, {
					id: "paste",
					label: "Rows with headings",
					hint: "Use commas, semicolons or tabs. Up to 5 MiB.",
					kind: "textarea",
					get value() {
						return U(u).text;
					},
					onchange: y,
					get disabled() {
						return U(m);
					},
					get error() {
						return U(t);
					}
				});
			}
		}, p = (e) => {
			var t = Ou(), i = R(F(t), 2), a = F(i), o = L(a, !0), s = R(a, 2);
			k(i), Wa(i, (e) => b?.(e));
			var c = R(i, 2), l = R(c, 2), u = (e) => {
				var t = Du(), n = L(t, !0);
				z(() => q(n, U(f))), K(e, t);
			};
			J(l, (e) => {
				U(f) && !U(h) && e(u);
			}), k(t), z(() => {
				i.inert = !!n().busy, q(o, r().csv.files.length === 1 ? r().csv.files[0].name : "Drop a file here or choose a CSV"), Y(s, "aria-invalid", !!U(f) && !U(h)), Y(s, "aria-describedby", U(f) && !U(h) ? "import-error" : void 0), s.disabled = U(m), c.inert = !!n().busy;
			}), K(e, t);
		};
		J(i, (e) => {
			U(l) ? e(s) : e(p, -1);
		});
		var C = R(i, 2), w = (e) => {
			var t = Nu(), n = I(t), r = L(n), i = R(n, 2), s = F(i), c = F(s), l = F(c);
			La(l, 21, () => U(h).headers, ka, (e, t, n) => {
				var r = ku();
				Y(r, "data-key", n);
				var i = L(r, !0);
				z(() => q(i, U(t) || "Unnamed")), K(e, r);
			}), k(l), k(c);
			var d = R(c);
			La(d, 21, () => U(h).sample, ka, (e, t) => {
				var n = ju();
				La(n, 21, () => U(t), ka, (e, t) => {
					var n = Au(), r = L(n, !0);
					z(() => q(r, U(t))), K(e, n);
				}), k(n), K(e, n);
			}), k(d), k(s), Wa(s, (e, t) => Lo?.(e, t), () => ["PanaTable"]), k(i);
			var f = R(i, 2);
			La(f, 21, () => U(h).headers, ka, (e, t, n) => {
				{
					let r = A(() => U(t) || "column " + (n + 1)), i = A(() => U(o) === "map-" + n ? U(a) : ""), s = A(() => _(U(u).mapping[n]));
					$(e, {
						id: `map-${n}`,
						get label() {
							return `Map ${U(r) ?? ""}`;
						},
						get options() {
							return U(g);
						},
						get error() {
							return U(i);
						},
						get value() {
							return U(s);
						},
						onchange: (e) => v(n, e),
						get disabled() {
							return U(m);
						}
					});
				}
			}), k(f);
			var p = R(f, 2);
			{
				let e = A(() => [{
					value: "",
					label: "None"
				}, ...U(h).headers.map((e) => ({
					value: e,
					label: e
				}))]), t = A(() => U(o) === "dedupe" ? U(a) : "");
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
			var y = R(p, 2), b = (e) => {
				var t = Mu(), n = L(t, !0);
				z(() => q(n, U(a))), K(e, t);
			};
			J(y, (e) => {
				U(a) && !U(o) && e(b);
			});
			var x = R(y, 2), C = F(x), w = L(C, !0);
			k(x), z((e, t) => {
				q(r, `Preview · ${e ?? ""}`), Y(C, "aria-busy", U(m)), C.disabled = U(m), q(w, t);
			}, [() => zs(U(h).rows), () => U(m) ? "Importing…" : "Import " + zs(U(h).rows)]), W("click", C, S), K(e, t);
		}, T = (e) => {
			var t = Pu(), i = F(t), a = L(i, !0);
			k(t), z(() => {
				Y(i, "aria-busy", U(m)), i.disabled = U(m), q(a, U(d) ? "Reading…" : U(m) ? "Sending " + U(c) + "%" : n().route.table || r().tableId ? "Preview rows" : "Create table and preview");
			}), W("click", i, x), K(e, t);
		};
		J(C, (e) => {
			U(h) ? e(w) : e(T, -1);
		}), K(e, t);
	};
	J(w, (e) => {
		r().result ? e(T) : e(E, -1);
	}), K(e, C), tt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/NewTable.svelte
var Lu = G("<label class=\"pana-radio-list__item\"><input class=\"pana-radio\" type=\"radio\" name=\"method\"/> <span class=\"pana-radio-list__content\"><span class=\"pana-radio-list__label\"> </span></span></label>"), Ru = G("<!> <!>", 1), zu = G("<p class=\"secondary\"> </p>"), Bu = G("<!> <!> <!> <!>", 1), Vu = G("<p class=\"secondary\">The table already exists. You can retry here or start another table.</p> <button type=\"button\" class=\"pana-button pana-button--secondary\">Use a new table</button>", 1), Hu = G("<p role=\"alert\"> </p> <button type=\"button\" class=\"pana-button pana-button--secondary\"> </button>", 1), Uu = G("<div class=\"actions\"><button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div>"), Wu = G("<h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <form class=\"stack\" novalidate=\"\"><div class=\"pana-field\" role=\"radiogroup\" aria-labelledby=\"method-label\"><div class=\"pana-field__labels\"><span id=\"method-label\" class=\"pana-field__label\">How would you like to start?</span></div> <div class=\"pana-radio-list\"></div></div> <!> <!> <!></form>", 1);
function Gu(e, t) {
	et(t, !0);
	let n = [], r = X(t, "store", 7), i = r().route, a = r().route.table ?? 0;
	r().drafts.create[a] ??= Ss();
	let o = r().drafts.create[a], s = a ? ["Import CSV", "Paste rows"] : [
		"Find companies",
		"Import CSV",
		"Paste rows",
		"Start empty"
	];
	a && !s.includes(o.method) && (o.method = "Import CSV");
	let c = N(ln(o)), l = N(""), u = N(""), d = A(() => U(c).method === "Find companies");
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
	let p = A(() => f(r().treg, Number(U(c).maximum))), m = A(() => U(c).method === "Import CSV" || U(c).method === "Paste rows"), h = [{
		value: "companies",
		label: "Companies"
	}, {
		value: "people",
		label: "People"
	}];
	async function g() {
		if (a) return a;
		if (!U(c).tableId) {
			let e = await r().api.tableCreated({
				name: U(c).name,
				kind: U(d) ? "companies" : U(c).kind
			});
			U(c).tableId = e.id, U(m) && (r().drafts.create[e.id] = U(c), r().drafts.create[0] === U(c) && delete r().drafts.create[0], r().route === i && r().attachImport(e.id));
		}
		return U(c).tableId;
	}
	function _(e) {
		r().drafts.create[a] === U(c) && delete r().drafts.create[a], r().drafts.create[e] === U(c) && delete r().drafts.create[e], r().route === i ? a ? r().back({
			screen: "table",
			table: e
		}) : r().open({
			screen: "table",
			table: e
		}, !0) : r().refresh();
	}
	function v(e, t) {
		P(u, e, !0), P(l, t, !0), H().then(() => {
			r().route === i && Z(e);
		});
	}
	let y = "Could not check whether the search started. Check its status before retrying.";
	async function b() {
		U(c).checkRun = !0;
		try {
			let { items: e } = await r().api.listRuns({ table_id: U(c).tableId }), t = e.some((e) => e.id > U(c).previousRun && e.kind === "company_search" && e.description === U(c).description.trim() && e.total === Number(U(c).maximum));
			return !U(c).startError && t ? (_(U(c).tableId), !0) : (U(c).previousRun = Math.max(U(c).previousRun, ...e.map((e) => e.id)), U(c).checkRun = !1, U(c).startError || e.some((e) => e.state === "running" || e.state === "paused") ? (v("description", U(c).startError || "This table already has a run in progress. Stop it or wait for it to finish."), !0) : !1);
		} catch (e) {
			return e instanceof vs && e.message === "That table no longer exists." ? (U(c).tableId = 0, U(c).checkRun = !1, v("new-name", e.message)) : P(l, y), !0;
		}
	}
	async function x() {
		if (!r().busy) {
			r().busy = "check";
			try {
				await b() || v("description", "No search started. Review the description and try again.");
			} finally {
				r().busy = "";
			}
		}
	}
	async function S(e) {
		if (e.preventDefault(), r().busy || U(m) || U(c).checkRun) return;
		P(l, ""), P(u, "");
		let t = U(c).name.trim(), n = U(c).description.trim(), o = Number(U(c).maximum);
		if (!a && !t) return v("new-name", "Enter a table name.");
		if (Array.from(t).length > 200) return v("new-name", "Use 200 characters or fewer for the table name.");
		if (U(d)) {
			if (!n) return v("description", "Describe the companies to find.");
			if (Array.from(n).length > 1e3) return v("description", "Use 1,000 characters or fewer for the description.");
			if (!Number.isInteger(o) || o < 1 || o > 100) return v("maximum", "Ask for 1 to 100 companies per run.");
		}
		let s = "";
		for (; r().route === i;) {
			let e = U(d) && U(c).tryTreg, a = e ? U(p)?.max_cost ?? 0 : 0;
			if (e && !U(p)) return v("try-treg", r().treg?.connected ? "Set all four spending limits on the treg screen before starting a paid run." : "Connect treg before using it to fill gaps.");
			let l = e && U(p) ? bl(U(p)) + Cl("company_search", !0, U(p).mock) : "No treg cost.";
			if (U(d) && !await r().confirm("Find companies for “" + t + "”?", s + n + " · Up to " + o + " companies. Pana uses your research allowance. " + l, e ? xl(a) : "Find " + o + " " + (o === 1 ? "company" : "companies"), !1) || r().route !== i || r().busy) return;
			r().busy = "create";
			try {
				let t = await g();
				U(d) && await r().api.companySearchStarted({
					table_id: t,
					description: n,
					max_rows: o,
					try_treg: e,
					expected_cost: a
				}), _(t);
				return;
			} catch (t) {
				if (e && t instanceof vs && t.message === "The cost changed. Check the confirmation again.") {
					if (await r().refresh(), r().problem) return;
					s = "The cost changed. ";
					continue;
				}
				if (U(d) && U(c).tableId && (U(c).startError = t instanceof vs ? t.message : "", await b())) return;
				v(U(c).tableId ? "description" : "new-name", Rs(t, "Couldn't save. Check your connection and try again."));
			} finally {
				r().busy = "", await H();
			}
			return;
		}
	}
	var C = Wu(), w = I(C), T = L(w, !0), E = R(w, 2), ee = F(E), te = R(F(ee), 2);
	La(te, 20, () => s, (e) => e, (e, t) => {
		var i = Lu(), o = F(i);
		fo(o);
		var s, d = R(o, 2), f = L(F(d), !0);
		k(d), k(i), z(() => {
			o.disabled = !!r().busy || !!U(c).result || !!U(c).tableId && !a, s !== (s = t) && (o.value = (o.__value = s) ?? ""), q(f, t);
		}), W("change", o, () => {
			P(l, ""), P(u, "");
		}), So(n, [], o, () => U(c).method, (e) => U(c).method = e), K(e, i);
	}), k(te), k(ee);
	var ne = R(ee, 2), re = (e) => {
		var t = Ru(), n = I(t);
		{
			let e = A(() => !!U(c).tableId || !!r().busy), t = A(() => U(u) === "new-name" ? U(l) : "");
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
				let t = A(() => !!U(c).tableId || !!r().busy);
				$(e, {
					id: "kind",
					label: "Table type",
					get options() {
						return h;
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
		var t = Bu(), n = I(t);
		{
			let e = A(() => !!r().busy || U(c).checkRun), t = A(() => U(u) === "description" ? U(l) : "");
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
			let e = A(() => !!r().busy || U(c).checkRun), t = A(() => U(u) === "maximum" ? U(l) : "");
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
			let e = A(() => !!r().busy || U(c).checkRun), t = A(() => U(u) === "try-treg" ? U(l) : "");
			ol(a, {
				get status() {
					return r().treg;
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
			var t = zu(), n = L(t, !0);
			z((e) => q(n, e), [() => bl(U(p))]), K(e, t);
		}, d = A(() => U(c).tryTreg && U(p) && Number.isInteger(Number(U(c).maximum)) && Number(U(c).maximum) > 0 && Number(U(c).maximum) <= 100);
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
			Iu(e, {
				get store() {
					return r();
				},
				ensureTable: g,
				done: _,
				fail: v,
				get draft() {
					return U(c);
				},
				set draft(e) {
					P(c, e, !0);
				}
			});
		}), K(e, t);
	}, ce = (e) => {
		var t = Ru(), n = I(t), i = (e) => {
			var t = Vu(), n = R(I(t), 2);
			z(() => n.disabled = !!r().busy), W("click", n, () => {
				U(c).tableId = 0, U(c).checkRun = !1, P(u, ""), P(l, "");
			}), K(e, t);
		};
		J(n, (e) => {
			U(c).tableId && !U(c).checkRun && e(i);
		});
		var a = R(n, 2), o = (e) => {
			var t = Hu(), n = I(t), i = L(n, !0), a = R(n, 2), o = L(a, !0);
			z(() => {
				q(i, U(l) || y), a.disabled = !!r().busy, Y(a, "aria-busy", r().busy === "check"), q(o, r().busy === "check" ? "Checking…" : "Check search status");
			}), W("click", a, x), K(e, t);
		}, s = (e) => {
			var t = Uu(), n = F(t), i = L(n, !0);
			k(t), z(() => {
				n.disabled = !!r().busy, Y(n, "aria-busy", !!r().busy), q(i, r().busy ? "Saving…" : U(d) ? "Find companies" : "Create table");
			}), K(e, t);
		};
		J(a, (e) => {
			U(c).checkRun ? e(o) : e(s, -1);
		}), K(e, t);
	};
	J(oe, (e) => {
		U(m) ? e(se) : e(ce, -1);
	}), k(E), z(() => q(T, a ? "Import into " + r().table?.name : "New table")), $i("submit", E, S), K(e, C), tt();
}
ea(["change", "click"]);
// com.juanelojga.leads/ui/src/screens/Filters.svelte
var Ku = G("<span> </span>"), qu = G("<span> <!></span>"), Ju = G("<div class=\"toolbar secondary\"><!> <!> <!> <button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Clear filters</button></div>"), Yu = G("<div class=\"stack\"><!> <!> <!> <button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\"></button></div>"), Xu = G("<button type=\"button\" class=\"pana-button pana-button--secondary\">Add filter</button>"), Zu = G("<div class=\"search\"><!> <button type=\"button\" class=\"pana-button pana-button--secondary\" id=\"filters\" aria-haspopup=\"dialog\"><!>Filters and sort</button></div> <!> <dialog id=\"filters-sheet\" class=\"pana-bottom-sheet\" aria-label=\"Filters and sort\" data-height=\"hug\" data-purpose=\"form\"><div class=\"pana-bottom-sheet__panel\"><div class=\"pana-bottom-sheet__handle\" aria-hidden=\"true\"></div> <div class=\"pana-bottom-sheet__header\"><h3 class=\"pana-bottom-sheet__title\">Filters and sort</h3> <button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button pana-bottom-sheet__close\" aria-label=\"Close\" data-sheet-close=\"\"><!></button></div> <div class=\"pana-bottom-sheet__body\"><div class=\"stack\"><!> <!> <!> <!></div> <div class=\"pana-bottom-sheet__footer\"><button type=\"button\" class=\"pana-button pana-button--primary\">Apply filters and sort</button> <button type=\"button\" class=\"pana-button pana-button--secondary\" data-sheet-close=\"\">Cancel</button></div></div></div></dialog>", 1);
function Qu(e, t) {
	et(t, !0);
	let n = X(t, "store", 7), r, i = n().route.table, a = N(ln({
		filters: [],
		sort: "",
		direction: "asc"
	})), o = A(() => n().view), s = A(() => n().columns.filter((e) => !e.draft || e.type === "work_email").map((e) => ({
		value: String(e.id),
		label: e.name + (e.draft ? " (draft)" : "")
	}))), c = A(() => n().table?.kind === "people" ? [
		...U(s),
		{
			value: "0",
			label: "Approval"
		},
		{
			value: "-1",
			label: "Do not contact"
		}
	] : U(s)), l = Object.entries(Xo).map(([e, t]) => ({
		value: e,
		label: t
	})), u = [{
		value: "true",
		label: "Yes"
	}, {
		value: "false",
		label: "No"
	}], d = ls([
		...cs,
		"contains",
		"state_is"
	]), f = (e) => n().columns.some((t) => t.id === e && t.type === "work_email") ? [{
		value: "email_status_is",
		label: "Email status is"
	}, ...d] : d, p = Object.entries(Bs).map(([e, t]) => ({
		value: e,
		label: t
	})), m = (e) => U(c).find((t) => t.value === String(e))?.label ?? "";
	async function h() {
		let e = n().drafts.filters[i];
		P(a, e ?? {
			filters: Ue(U(o).filters),
			sort: U(o).sort,
			direction: U(o).direction
		}, !0), U(a).filters = U(a).filters.filter((e) => U(c).some((t) => t.value === String(e.column_id))), U(s).some((e) => e.value === U(a).sort) || (U(a).sort = ""), n().drafts.filters[i] = U(a), await H(), window.PanaSheet ? window.PanaSheet.open(r) : r.showModal();
	}
	function g() {
		n().changeView(Ue(U(a))), delete n().drafts.filters[i], window.PanaSheet ? window.PanaSheet.close(r) : r.close();
	}
	var _ = Zu(), v = I(_), y = F(v);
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
	Wc(F(b), { name: "filter-horizontal" }), we(), k(b), k(v);
	var x = R(v, 2), S = (e) => {
		var t = Ju(), r = F(t), a = (e) => {
			var t = Ku(), n = L(t);
			z(() => q(n, `“${U(o).search ?? ""}”`)), K(e, t);
		};
		J(r, (e) => {
			U(o).search && e(a);
		});
		var s = R(r, 2);
		La(s, 17, () => U(o).filters, ka, (e, t) => {
			var n = qu(), r = F(n), i = R(r), a = (e) => {
				var n = ua();
				z((e) => q(n, `· ${e ?? ""}`), [() => l.find((e) => e.value === U(t).value)?.label]), K(e, n);
			}, o = (e) => {
				var n = ua();
				z(() => q(n, `· ${U(t).value === "true" ? "Yes" : "No"}`)), K(e, n);
			}, s = (e) => {
				var n = ua();
				z((e) => q(n, `· ${e ?? ""}`), [() => es.find((e) => e.value === U(t).value)?.label]), K(e, n);
			}, c = (e) => {
				var n = ua();
				z((e) => q(n, `${e ?? ""}
          ${U(t).value ?? ""}`), [() => U(t).op.replaceAll("_", " ")]), K(e, n);
			};
			J(i, (e) => {
				U(t).op === "approval_is" ? e(a) : U(t).op === "blocked_is" ? e(o, 1) : U(t).op === "email_status_is" ? e(s, 2) : e(c, -1);
			}), k(n), z((e) => q(r, `${e ?? ""} `), [() => m(U(t).column_id)]), K(e, n);
		});
		var c = R(s, 2), u = (e) => {
			var t = Ku(), n = L(t);
			z((e) => q(n, `${e ?? ""} · ${U(o).direction === "asc" ? "Ascending" : "Descending"}`), [() => m(U(o).sort)]), K(e, t);
		};
		J(c, (e) => {
			U(o).sort && e(u);
		});
		var d = R(c, 2);
		k(t), W("click", d, () => {
			delete n().drafts.filters[i], n().changeView(Fs());
		}), K(e, t);
	};
	J(x, (e) => {
		(U(o).filters.length || U(o).sort || U(o).search) && e(S);
	});
	var C = R(x, 2), w = F(C), T = R(F(w), 2), E = R(F(T), 2);
	Wc(F(E), { name: "cancel-01" }), k(E), k(T);
	var ee = R(T, 2), te = F(ee), ne = F(te);
	La(ne, 17, () => U(a).filters, ka, (e, t, n) => {
		var r = Yu(), i = F(r);
		{
			let e = A(() => String(U(t).column_id));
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
				let r = A(() => f(U(t).column_id));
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
				let r = A(() => U(t).op === "approval_is" ? l : U(t).op === "blocked_is" ? u : U(t).op === "state_is" ? p : U(t).op === "email_status_is" ? es : void 0);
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
		}, h = A(() => !["is_empty", "is_not_empty"].includes(U(t).op));
		J(d, (e) => {
			U(h) && e(m);
		});
		var g = R(d, 2);
		g.textContent = `Remove filter ${n + 1}`, k(r), W("click", g, () => U(a).filters.splice(n, 1)), K(e, r);
	});
	var re = R(ne, 2), ie = (e) => {
		var t = Xu();
		W("click", t, () => U(a).filters.push({
			column_id: Number(U(s)[0].value),
			op: "is",
			value: ""
		})), K(e, t);
	};
	J(re, (e) => {
		U(a).filters.length < 10 && e(ie);
	});
	var ae = R(re, 2);
	{
		let e = A(() => [{
			value: "",
			label: "Table order"
		}, ...U(s)]);
		$(ae, {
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
	var oe = R(ae, 2), se = (e) => {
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
	J(oe, (e) => {
		U(a).sort && e(se);
	}), k(te);
	var ce = R(te, 2), le = F(ce), ue = R(le, 2);
	k(ce), k(ee), k(w), k(C), Wa(C, (e) => zo?.(e)), Oo(C, (e) => r = e, () => r), W("click", b, h), W("click", le, g), W("click", ue, () => {
		delete n().drafts.filters[i];
	}), K(e, _), tt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/RunSetup.svelte
var $u = G("<p> </p>"), ed = G("<p>No rows need this column right now.</p>"), td = G("<strong> </strong> <p class=\"secondary\"> </p> <!> <!>", 1), nd = G("<button type=\"button\" class=\"pana-button pana-button--secondary\">Retry preview</button>"), rd = G("<div class=\"toolbar\"><p role=\"alert\"> </p> <!></div>"), id = G("<div class=\"fields\"><!> <!></div> <p class=\"secondary\"> </p> <div class=\"pana-checkbox-input\"><label class=\"pana-checkbox-input__row\"><input type=\"checkbox\" class=\"pana-checkbox\" aria-label=\"Redo\" aria-describedby=\"redo-note\"/> <span class=\"pana-checkbox-input__labels\"><span class=\"pana-checkbox-input__label\">Redo</span> <span class=\"pana-checkbox-input__description\" id=\"redo-note\">Replace previous answers. Keep manual changes.</span></span></label></div> <div class=\"heading\"><div role=\"status\" aria-label=\"Rows to research\"><!></div> <button type=\"button\" id=\"review-run\" class=\"pana-button pana-button--primary\"> </button></div> <!>", 1), ad = G("<p>Add a research column to run it here. You can test a draft from Columns.</p>"), od = G("<section class=\"stack setup\" id=\"run-setup\" aria-label=\"Run research\"><!></section>");
function sd(e, t) {
	et(t, !0);
	let n = X(t, "store", 7), r = n().route, i = r.table;
	n().drafts.runs[i] ??= {
		selected: "",
		scope: "test",
		redo: !1
	};
	let a = n().drafts.runs[i], o = N(void 0), s = N(""), c = N(0), l = Promise.resolve(), u = A(() => n().columns.filter((e) => !e.draft && as(e.type))), d = A(() => U(u).find((e) => String(e.id) === a.selected) ?? U(u)[0]), f = A(() => n().selectedIds), p = A(() => ({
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
				t || P(s, Rs(e, "Couldn't preview the run. No run started. Your choices are saved."), !0);
			}
		}), () => {
			t = !0;
		};
	});
	async function m() {
		if (U(o)?.rows && !n().busy) {
			P(s, "");
			try {
				if (await wl(n(), U(p), U(o))) {
					if (delete n().drafts.runs[i], n().route !== r) return;
					n().view.runOpen = !1, await H(), n().route === r && Z(n().running ? "progress-" + n().running.id : "run-toggle");
				}
			} catch (e) {
				P(s, Rs(e, "Couldn't finish the review. No run started. Choose Review run to try again."), !0);
			}
		}
	}
	var h = od(), g = F(h), _ = (e) => {
		var t = id(), r = I(t), i = F(r);
		{
			let e = A(() => String(U(d).id)), t = A(() => U(u).map((e) => ({
				value: String(e.id),
				label: e.name
			}))), r = A(() => !!n().busy);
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
			let e = A(() => !!n().busy), t = A(() => [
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
		k(r);
		var p = R(r, 2), h = L(p, !0), g = R(p, 2), _ = F(g), v = F(_);
		fo(v), we(2), k(_), k(g);
		var y = R(g, 2), b = F(y), x = F(b), S = (e) => {
			var t = td(), n = I(t), r = L(n), i = R(n, 2), a = L(i, !0), s = R(i, 2), c = (e) => {
				var t = $u(), n = L(t, !0);
				z((e) => q(n, e), [() => bl(U(o))]), K(e, t);
			};
			J(s, (e) => {
				(U(o).max_cost || U(o).unpaid) && e(c);
			});
			var l = R(s, 2), u = (e) => {
				K(e, ed());
			};
			J(l, (e) => {
				U(o).rows || e(u);
			}), z((e, t) => {
				q(r, `${e ?? ""} to run`), q(a, t);
			}, [() => zs(U(o).rows), () => _l(U(o))]), K(e, t);
		}, C = (e) => {
			K(e, ua("Counting rows…"));
		};
		J(x, (e) => {
			U(o) ? e(S) : !U(s) && !n().problem && e(C, 1);
		}), k(b);
		var w = R(b, 2), T = L(w, !0);
		k(y);
		var E = R(y, 2), ee = (e) => {
			var t = rd(), n = F(t), r = L(n, !0), i = R(n, 2), l = (e) => {
				var t = nd();
				W("click", t, () => an(c)), K(e, t);
			};
			J(i, (e) => {
				!U(o) && (a.scope !== "selected" || U(f).length) && e(l);
			}), k(t), z(() => q(r, U(s))), K(e, t);
		};
		J(E, (e) => {
			U(s) && e(ee);
		}), z((e) => {
			q(h, e), v.disabled = !!n().busy, Y(b, "aria-busy", !U(o) && !U(s) && !n().problem), Y(w, "aria-busy", n().busy === "run"), w.disabled = !!n().busy || !!n().problem || !U(o)?.rows, q(T, n().busy === "run" ? "Starting…" : "Review run");
		}, [() => yl(U(d))]), Co(v, () => a.redo, (e) => a.redo = e), W("click", w, m), K(e, t);
	}, v = (e) => {
		K(e, ad());
	};
	J(g, (e) => {
		U(d) ? e(_) : e(v, -1);
	}), k(h), K(e, h), tt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/Columns.svelte
var cd = G("<p role=\"alert\"> </p>"), ld = G("<li class=\"pana-list__item\"><span class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\">Draft</span></span> <span class=\"pana-list__end\"><button type=\"button\" id=\"edit-local\" class=\"pana-button pana-button--ghost pana-button--sm\">Edit</button></span></li>"), ud = G("<button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\">Edit</button>"), dd = G("<button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\"> </button> <button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button\"><!></button> <button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button\"><!></button>", 1), fd = G("<li class=\"pana-list__item\"><span class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> </span></span> <span class=\"pana-list__end\"><!> <!></span></li>"), pd = G("<details class=\"panel\"><summary id=\"columns\" class=\"pana-button pana-button--secondary pana-button--sm\">Columns <!></summary> <div class=\"column-list\"><!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Columns\"><!> <!></ul></div></details>");
function md(e, t) {
	et(t, !0);
	let n = X(t, "store", 7), r = A(() => n().drafts.columns[ws(n().route.table)]), i = N(""), a = A(() => n().columns.filter((e) => !e.draft));
	async function o(e, t) {
		if (!(n().busy || e.position + t < 1 || e.position + t > U(a).length)) {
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
				P(i, Rs(e, "Couldn't update this column. Try again."), !0);
			} finally {
				n().busy = "";
			}
		}
	}
	var s = pd(), c = F(s);
	Wc(R(F(c)), { name: "arrow-down-01" }), k(c);
	var l = R(c, 2), u = F(l), d = (e) => {
		var t = cd(), n = L(t, !0);
		z(() => q(n, U(i))), K(e, t);
	};
	J(u, (e) => {
		U(i) && e(d);
	});
	var f = R(u, 2), p = F(f), m = (e) => {
		let t = A(() => U(r).name.trim() || "Untitled column");
		var i = ld(), a = F(i), o = L(F(a), !0);
		we(2), k(a);
		var s = L(R(a, 2));
		k(i), z(() => {
			q(o, U(t)), Y(s, "aria-label", `Edit ${U(t) ?? ""}`);
		}), W("click", s, () => n().open({
			screen: "column",
			table: n().route.table
		})), K(e, i);
	};
	J(p, (e) => {
		U(r) && (U(r).name || U(r).type !== "text") && e(m);
	}), La(R(p, 2), 17, () => n().columns, (e) => e.id, (e, t) => {
		var r = fd(), i = F(r), s = F(i), c = L(s, !0), l = L(R(s, 2), !0);
		k(i);
		var u = R(i, 2), d = F(u), f = (e) => {
			var r = ud();
			z(() => {
				Y(r, "id", `edit-column-${U(t).id ?? ""}`), Y(r, "aria-label", `Edit ${U(t).name ?? ""}`);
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
			var r = dd(), i = I(r), s = L(i, !0), c = R(i, 2);
			Wc(F(c), { name: "arrow-up-01" }), k(c);
			var l = R(c, 2);
			Wc(F(l), { name: "arrow-down-01" }), k(l), z(() => {
				Y(i, "aria-label", `${U(t).hidden ? "Show" : "Hide"} ${U(t).name ?? ""}`), Y(i, "aria-disabled", !!n().busy), q(s, U(t).hidden ? "Show" : "Hide"), Y(c, "aria-label", `Move ${U(t).name ?? ""} earlier`), Y(c, "aria-disabled", U(t).position === 1 || !!n().busy), Y(l, "aria-label", `Move ${U(t).name ?? ""} later`), Y(l, "aria-disabled", U(t).position === U(a).length || !!n().busy);
			}), W("click", i, () => o(U(t), 0)), W("click", c, () => o(U(t), -1)), W("click", l, () => o(U(t), 1)), K(e, r);
		};
		J(p, (e) => {
			U(t).draft || e(m);
		}), k(u), k(r), z(() => {
			q(c, U(t).name), q(l, U(t).draft ? "Draft" : U(t).hidden ? "Hidden" : "Visible");
		}), K(e, r);
	}), k(f), k(l), k(s), ko("open", "toggle", s, (e) => n().view.columnsOpen = e, () => n().view.columnsOpen), K(e, s), tt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/lib/BulkApproval.svelte
var hd = G("<span id=\"no-verified\" class=\"secondary\"> </span>"), gd = G("<p role=\"alert\"> </p>"), _d = G("<button type=\"button\" id=\"approve-selected\" class=\"pana-button pana-button--primary pana-button--sm\"> </button> <!> <!>", 1);
function vd(e, t) {
	et(t, !0);
	let n = X(t, "store", 7), r = N(""), i = (e) => e + (e === 1 ? " person" : " people"), a = (e) => e.length ? " " + e.reduce((e, t) => e + t.count, 0) + " left out · " + e.map(({ reason: e, count: t }) => t + " " + e).join(" · ") + "." : "", o = A(() => {
		let e = [], r = 0, i = !1;
		for (let a of n().view.selected) {
			let o = t.email && a.cells[t.email.id], s = a.blocked ? "Do not contact" : a.approval === "approved" ? "Already approved" : !o?.value || o.email_status !== "verified" ? "Email is not Verified" : "";
			if (s) {
				let t = e.find((e) => e.reason === s);
				t ? t.count++ : e.push({
					reason: s,
					count: 1
				});
			} else r++, t.email && o && n().hasUnsavedEdit(a.id, t.email.id, o.value) && (i = !0);
		}
		return {
			eligible: r,
			counts: e,
			unsaved: i
		};
	}), s = A(() => U(o).unsaved ? "Save or cancel the email edits on selected rows before approving." : U(o).eligible ? "" : "Nobody can be approved." + a(U(o).counts));
	async function c() {
		if (n().busy || n().changing || U(s) || n().decision) return;
		let e = n().route, t = n().table, c = fc(n().view.selected), l = U(o).eligible;
		if (P(r, ""), await n().confirm("Approve " + l + " Verified " + (l === 1 ? "person?" : "people?"), "Of " + i(n().view.selected.length) + " selected in “" + t.name + "”, " + l + " will be approved." + a(U(o).counts), "Approve " + i(l), !1) && n().route === e && !n().busy) {
			if (n().changing || c !== fc(n().view.selected)) P(r, "The selection changed. Review the rows and try again.");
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
					P(r, Rs(e, "Couldn't confirm approval. Check the rows before trying again."), !0);
				} finally {
					n().route === e && await n().refresh(), n().busy = "", await H(), n().route === e && Z(n().view.selected.length ? "approve-selected" : "screen-heading");
				}
			}
		}
	}
	var l = _d(), u = I(l), d = L(u, !0), f = R(u, 2), p = (e) => {
		var t = hd(), n = L(t, !0);
		z(() => q(n, U(s))), K(e, t);
	};
	J(f, (e) => {
		U(s) && e(p);
	});
	var m = R(f, 2), h = (e) => {
		var t = gd(), n = L(t, !0);
		z(() => q(n, U(r))), K(e, t);
	};
	J(m, (e) => {
		U(r) && e(h);
	}), z(() => {
		u.disabled = !!U(s) || !!n().busy || n().changing || !!n().problem, Y(u, "aria-busy", n().busy === "approve-selected"), Y(u, "aria-describedby", U(s) ? "no-verified" : void 0), q(d, n().busy === "approve-selected" ? "Approving…" : "Approve Verified");
	}), W("click", u, c), K(e, l), tt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/lib/csv.ts
function yd(e) {
	return e.map((e) => /[",\r\n]/.test(e) ? "\"" + e.replaceAll("\"", "\"\"") + "\"" : e).join(",") + "\r\n";
}
async function bd(e, t, n, r, i) {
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
		if (!s) s = m, a.push(yd(l));
		else if (m !== s) throw new vs("The table changed during export. No file was created.");
		if (o += c.length, !l.length || !Number.isInteger(u) || u < 0 || !Number.isInteger(d) || d < 0 || c.some((e) => e.length !== l.length) || (f === void 0 ? o !== u : !p || !c.length || f !== o || o >= u)) throw new vs("The export was incomplete. No file was created.");
		if (a.push(new Blob([c.map(yd).join("")])), r(o, u), f === void 0) {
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
var xd = G("<p class=\"secondary\" id=\"draft-email-export\"> </p>"), Sd = G("<div class=\"pana-progress-bar setup\"><div class=\"pana-progress-bar__header\"><span class=\"pana-progress-bar__label\" id=\"csv-progress\">Preparing CSV</span> <span class=\"pana-progress-bar__value\" aria-hidden=\"true\"> </span></div> <div class=\"pana-progress-bar__track-box\"><div class=\"pana-progress-bar__track\" role=\"progressbar\" aria-labelledby=\"csv-progress\" aria-valuemin=\"0\"><div class=\"pana-progress-bar__fill\"></div></div></div></div>"), Cd = G("<div class=\"toolbar setup\"><p role=\"alert\"> </p> <button type=\"button\" id=\"retry-export\" class=\"pana-button pana-button--secondary pana-button--sm\">Retry export</button></div>"), wd = G("<button type=\"button\" id=\"share-csv\" class=\"pana-button pana-button--primary\"> </button>"), Td = G("<p role=\"alert\"> </p>"), Ed = G("<p class=\"secondary\">If the download doesn’t open, use a browser or a computer.</p>"), Dd = G("<section id=\"csv-result\" class=\"stack setup\" aria-label=\"CSV export\"><p role=\"status\"> </p> <div class=\"toolbar\"><!> <a id=\"download-csv\" class=\"pana-button pana-button--secondary\">Download CSV</a> <button type=\"button\" class=\"pana-button pana-button--ghost\">Dismiss</button></div> <!></section>"), Od = G("<button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\" id=\"export\"> <!></button> <!> <!>", 1);
function kd(e, t) {
	et(t, !0);
	let n = X(t, "store", 7), r = A(() => n().table), i = A(() => n().columns.find((e) => e.type === "work_email" && e.draft)), a = A(() => n().busy === "export"), o = N(""), s = N("all"), c = N(ln({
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
		U(l) && U(l).generation !== n().tableGeneration && (document.activeElement?.closest("#csv-result") && Z(n().busy || U(u) || n().problem ? "screen-heading" : "export"), m());
	}), ur(() => {
		n().problem && document.activeElement?.id === "export" && Z();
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
			let { file: e, exported: a, left_out: u } = await bd(n().api, U(r), U(s), (e, t) => {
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
			f.signal.aborted || P(o, Rs(e, "Couldn't export the table. No file was created."), !0);
		} finally {
			n().busy = "", await H(), n().route === i && !f.signal.aborted && Z(U(l)?.canShare ? "share-csv" : U(l) ? "download-csv" : "retry-export");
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
	var _ = Od(), v = I(_), y = F(v);
	Wc(R(y), { name: "arrow-down-01" }), k(v), Wa(v, (e) => p?.(e));
	var b = R(v, 2), x = (e) => {
		var t = xd(), n = L(t);
		z(() => q(n, `Save the ${U(i).name ?? ""} column to include its addresses in CSV files.`)), K(e, t);
	};
	J(b, (e) => {
		U(i) && e(x);
	});
	var S = R(b, 2), C = (e) => {
		var t = Sd();
		let n;
		var r = F(t), i = L(R(F(r), 2));
		k(r);
		var a = L(R(r, 2));
		k(t), z(() => {
			n = Ja(t, "", n, { "--pana-progress": 100 * U(c).count / U(c).total + "%" }), q(i, `${U(c).count ?? ""} / ${U(c).total ?? ""}`), Y(a, "aria-valuenow", U(c).count), Y(a, "aria-valuemax", U(c).total);
		}), K(e, t);
	}, w = (e) => {
		var t = Cd(), r = F(t), i = L(r, !0), a = R(r, 2);
		k(t), z(() => {
			q(i, U(o)), a.disabled = !!n().busy;
		}), W("click", a, () => h(U(s))), K(e, t);
	}, T = (e) => {
		var t = Dd(), n = F(t), r = L(n, !0), i = R(n, 2), a = F(i), o = (e) => {
			var t = wd(), n = L(t, !0);
			z(() => {
				t.disabled = U(u), Y(t, "aria-busy", U(u)), q(n, U(u) ? "Sharing…" : "Share CSV");
			}), W("click", t, g), K(e, t);
		};
		J(a, (e) => {
			U(l).canShare && e(o);
		});
		var s = R(a, 2), c = R(s, 2);
		k(i);
		var f = R(i, 2), p = (e) => {
			var t = Td(), n = L(t, !0);
			z(() => q(n, U(d))), K(e, t);
		}, h = (e) => {
			K(e, Ed());
		};
		J(f, (e) => {
			U(d) ? e(p) : U(l).canShare || e(h, 1);
		}), k(t), z(() => {
			q(r, U(l).summary), Y(s, "download", U(l).file.name), Y(s, "href", U(l).url);
		}), W("click", c, () => {
			m(), Z("export");
		}), K(e, t);
	};
	J(S, (e) => {
		U(a) && U(c).total ? e(C) : U(o) ? e(w, 1) : U(l) && e(T, 2);
	}), z(() => {
		Y(v, "aria-describedby", U(i) ? "draft-email-export" : void 0), v.disabled = !!n().busy || U(u) || !!n().problem, Y(v, "aria-busy", U(a)), q(y, `${U(a) ? "Exporting…" : "Export"} `);
	}), K(e, _), tt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/Table.svelte
var Ad = G("<span> </span>"), jd = G("<span class=\"email-cell\"><!><!></span>"), Md = G("<span class=\"value-preview svelte-1r13jjn\"> </span>"), Nd = G("<span class=\"secondary\"> </span>"), Pd = G("<input type=\"checkbox\" class=\"pana-checkbox\"/>"), Fd = G("<button id=\"linked-table\" class=\"cell-link\" type=\"button\"> </button>"), Id = G("<p class=\"secondary\"> <!> <!></p>"), Ld = G("<li class=\"pana-list__item\"><div class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> </span> <span class=\"pana-list__description\"> </span> <!></div></li>"), Rd = G("<!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Run history\"></ul>", 1), zd = G("<details class=\"panel\"><summary class=\"pana-button pana-button--secondary pana-button--sm\" id=\"history\">Run history</summary> <!></details>"), Bd = G("<div class=\"toolbar\"><span role=\"status\"> </span> <!> <button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Clear selection</button> <button id=\"remove-rows\" type=\"button\" class=\"pana-button pana-button--destructive pana-button--sm\">Remove</button></div>"), Vd = G("<p role=\"alert\"> </p>"), Hd = G("<div class=\"pana-empty-state\" role=\"status\"><div class=\"pana-empty-state__text\"><h2 class=\"pana-empty-state__title\"> </h2> <p class=\"pana-empty-state__description\"> </p></div></div>"), Ud = G("<p role=\"status\">Results unavailable.</p>"), Wd = G("<th scope=\"col\" data-key=\"approval\" data-width=\"148px\">Approval</th>"), Gd = G("<th scope=\"col\" data-min-width=\"168\"><button type=\"button\" class=\"cell-link\"> <!></button></th>"), Kd = G("<th scope=\"col\" data-width=\"1fr\" data-key=\"open\">Row</th>"), qd = G("<span>Do not contact</span>"), Jd = G("<td><div class=\"email-cell\"><!> <!> <!></div></td>"), Yd = G("<button type=\"button\" class=\"cell-link\"><!></button> <!>", 1), Xd = G("<a class=\"pana-link pana-link--underline\" target=\"_blank\" rel=\"noopener noreferrer\">View profile</a>"), Zd = G("<button class=\"cell-link\" type=\"button\"> </button>"), Qd = G("<td><!></td>"), $d = G("<td><button type=\"button\" class=\"cell-link\"> </button></td>"), ef = G("<tr><td><!></td><!><!></tr>"), tf = G("<div class=\"pana-table-scroll grid\" id=\"grid\" role=\"region\"><table class=\"pana-table pana-table--hover\" data-pana-table=\"\"><thead><tr><th scope=\"col\" data-key=\"select\" data-width=\"48px\"><input type=\"checkbox\" class=\"pana-checkbox\" aria-label=\"Select all rows on this page\"/></th><!><!></tr></thead><tbody></tbody></table></div>"), nf = G("<span class=\"toolbar\"><!><!></span>"), rf = G("<span class=\"pana-list__description\"> </span> <!>", 1), af = G("<span class=\"pana-list__description\"> </span>"), of = G("<span class=\"pana-list__description\"> <!></span>"), sf = G("<li class=\"pana-list__item\"><span class=\"pana-list__start\"><!></span> <span class=\"record mobile-row\"><span class=\"pana-list__content\"><button type=\"button\" class=\"row-open\"><span class=\"pana-list__title\"> </span></button> <span class=\"mobile-details\"><!> <!> <!> <!></span></span> <!> <!></span></li>"), cf = G("<ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Rows\"></ul>"), lf = G("<nav class=\"pana-pagination\" aria-label=\"Pagination\" data-pana-pagination=\"\"><span class=\"pana-pagination__summary\"> </span> <span class=\"pana-pagination__controls\"><button type=\"button\" class=\"pana-pagination__step\" aria-label=\"Previous page\"><!></button> <input class=\"pana-pagination__input\" type=\"number\" min=\"1\" aria-label=\"Page\"/> <span class=\"pana-pagination__total\"> </span> <button type=\"button\" class=\"pana-pagination__step\" aria-label=\"Next page\"><!></button></span></nav>"), uf = G("<!> <!>", 1), df = G("<div class=\"heading\"><div><h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <p class=\"secondary\"> </p> <!></div> <div class=\"toolbar\"><button type=\"button\" class=\"pana-button pana-button--secondary\" id=\"import\">Import</button> <button type=\"button\" class=\"pana-button pana-button--secondary\" id=\"add-column\">Add column</button> <button type=\"button\" class=\"pana-button pana-button--primary\" id=\"add-row\"><!>Add row</button></div></div> <!> <div class=\"stack\"><!> <div class=\"tools\"><button type=\"button\" id=\"run-toggle\" class=\"pana-button pana-button--secondary pana-button--sm\">Run <!></button> <!> <!> <!> <!></div> <!> <!> <!> <!></div>", 1);
function ff(e, t) {
	et(t, !0);
	let n = (e, t = d, n = d) => {
		let r = A(() => y(t(), n()));
		var i = da(), a = I(i), o = (e) => {
			var n = jd(), i = F(n);
			kc(i, { get cell() {
				return t();
			} });
			var a = R(i), o = (e) => {
				var t = Ad(), n = L(t, !0);
				z(() => q(n, U(r))), K(e, t);
			};
			J(a, (e) => {
				t()?.value && e(o);
			}), k(n), K(e, n);
		}, s = (e) => {
			var t = da(), i = I(t), a = (e) => {
				var t = Md(), n = L(t, !0);
				z(() => q(n, U(r))), K(e, t);
			}, o = (e) => {
				var t = ua();
				z(() => q(t, U(r))), K(e, t);
			};
			J(i, (e) => {
				n().type === "text" || n().type === "ai" ? e(a) : e(o, -1);
			}), K(e, t);
		}, c = (e) => {
			var t = Nd(), n = L(t, !0);
			z(() => q(n, U(r))), K(e, t);
		};
		J(a, (e) => {
			n().type === "work_email" ? e(o) : t()?.state === "done" ? e(s, 1) : e(c, -1);
		}), K(e, i);
	}, r = (e, t = d) => {
		let n = A(() => t().cells[U(l).id]?.company_match);
		var r = da(), i = I(r), a = (e) => {
			var t = Ad();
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
		var r = Pd();
		fo(r), z((e, n) => {
			Y(r, "aria-label", `Select ${e ?? ""}`), r.disabled = t.store.changing || !!t.store.busy, mo(r, n);
		}, [() => ts(n(), U(l)), () => t.store.selectedIds.includes(n().id)]), W("change", r, (e) => S([n()], e.currentTarget)), K(e, r);
	}, a = A(() => t.store.table), o = A(() => t.store.view), s = A(() => t.store.page), c = A(() => t.store.columns.filter((e) => !e.hidden && !e.draft)), l = A(() => t.store.columns.find((e) => e.builtin === "name")), u = A(() => U(c).filter((e) => e.type === "find_people" || e.type === "fit_score" || e.type === "ai" && e.id === t.store.runs[0]?.column_id)), f = A(() => t.store.columns.find((e) => e.type === "work_email")), p = A(() => t.store.columns.find((e) => e.builtin === "domain")), m = A(() => Math.ceil(U(s).matching / 100)), h = A(() => Math.floor(U(o).offset / 100) + 1), g = A(() => !!(U(o).search || U(o).filters.length)), _ = N(ln(window.innerWidth)), v = N(""), y = (e, t) => e?.state === "done" ? hs(e, t.type) : Bs[e?.state ?? "empty"];
	function b(e, t) {
		let n = "Open " + ts(e, U(l));
		return t.id === U(l).id ? n : n + " · " + y(e.cells[t.id], t);
	}
	let x = A(() => U(s).items.filter((e) => t.store.selectedIds.includes(e.id)).length);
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
		P(v, await pc(t.store), !0);
	}
	var E = df(), ee = I(E), te = F(ee), ne = F(te), re = L(ne, !0), ie = R(ne, 2), ae = L(ie), oe = R(ie, 2), se = (e) => {
		var n = Fd(), r = L(n, !0);
		z(() => q(r, U(a).people_table_id ? "View people" : "View companies")), W("click", n, () => t.store.open({
			screen: "table",
			table: U(a).people_table_id ?? U(a).company_table_id
		})), K(e, n);
	};
	J(oe, (e) => {
		(U(a).people_table_id || U(a).company_table_id) && e(se);
	}), k(te);
	var ce = R(te, 2), le = F(ce), ue = R(le, 2), de = R(ue, 2);
	Wc(F(de), { name: "add-01" }), we(), k(de), k(ce), k(ee);
	var fe = R(ee, 2);
	La(fe, 17, () => t.store.runs.filter((e, t) => t === 0 || e.state !== "finished"), (e) => e.id, (e, n) => {
		jl(e, {
			get store() {
				return t.store;
			},
			get run() {
				return U(n);
			}
		});
	});
	var pe = R(fe, 2), me = F(pe), he = (e) => {
		Qu(e, { get store() {
			return t.store;
		} });
	};
	J(me, (e) => {
		(U(s).total || U(g)) && e(he);
	});
	var ge = R(me, 2), _e = F(ge);
	Wc(R(F(_e)), { name: "arrow-down-01" }), k(_e);
	var ve = R(_e, 2), ye = (e) => {
		sd(e, { get store() {
			return t.store;
		} });
	};
	J(ve, (e) => {
		U(o).runOpen && !t.store.running && e(ye);
	});
	var be = R(ve, 2);
	md(be, { get store() {
		return t.store;
	} });
	var D = R(be, 2);
	kd(D, { get store() {
		return t.store;
	} });
	var xe = R(D, 2), O = (e) => {
		var n = zd(), r = R(F(n), 2), i = (e) => {
			let n = A(() => t.store.tableSpending);
			var r = Rd(), i = I(r), a = (e) => {
				var r = Id(), i = F(r), a = R(i), o = (e) => {
					var t = ua();
					z((e) => q(t, `· ${e ?? ""} from earlier runs`), [() => _s(U(n).earlier)]), K(e, t);
				};
				J(a, (e) => {
					U(n).earlier && e(o);
				});
				var s = R(a, 2), c = (e) => {
					var t = ua();
					z((e) => q(t, `· ${e ?? ""} pending confirmation`), [() => _s(U(n).uncertain)]), K(e, t);
				};
				J(s, (e) => {
					U(n).uncertain && e(c);
				}), k(r), z((e) => q(i, `This table · ${e ?? ""} this month (UTC)${t.store.runs[0]?.mock ? " · simulated" : ""} `), [() => _s(U(n).spent)]), K(e, r);
			};
			J(i, (e) => {
				U(n)?.spent && e(a);
			});
			var o = R(i, 2);
			La(o, 21, () => t.store.runs, (e) => e.id, (e, t) => {
				var n = Ld(), r = F(n), i = F(r), a = L(i), o = R(i, 2), s = L(o, !0), c = R(o, 2), l = L(c, !0);
				hl(R(c, 2), { get run() {
					return U(t);
				} }), k(r), k(n), z((e) => {
					q(a, `${(U(t).column_name || "Company search") ?? ""} · #${U(t).id ?? ""} · ${U(t).state ?? ""}`), q(s, U(t).description), q(l, e);
				}, [() => Yo(U(t))]), K(e, n);
			}), k(o), K(e, r);
		};
		J(r, (e) => {
			U(o).historyOpen && e(i);
		}), k(n), ko("open", "toggle", n, (e) => U(o).historyOpen = e, () => U(o).historyOpen), K(e, n);
	};
	J(xe, (e) => {
		t.store.runs.length && e(O);
	}), k(ge);
	var Se = R(ge, 2), Ce = (e) => {
		var n = Bd(), r = F(n), i = L(r), c = R(r, 2), l = (e) => {
			vd(e, {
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
		k(n), z(() => {
			q(i, `${U(o).selected.length ?? ""} selected${U(a).kind === "people" && U(s).matching > 100 ? " across pages" : " on this page"}`), u.disabled = !!t.store.busy, d.disabled = !!t.store.busy, Y(d, "aria-busy", t.store.busy === "remove");
		}), W("click", u, () => {
			U(o).selected = [], P(v, "");
		}), W("click", d, T), K(e, n);
	};
	J(Se, (e) => {
		U(o).selected.length && e(Ce);
	});
	var Te = R(Se, 2), Ee = (e) => {
		var t = Vd(), n = L(t, !0);
		z(() => q(n, U(v))), K(e, t);
	};
	J(Te, (e) => {
		U(v) && e(Ee);
	});
	var De = R(Te, 2), Oe = (e) => {
		var t = Hd(), n = F(t), r = F(n), i = L(r, !0), o = L(R(r, 2), !0);
		k(n), k(t), z(() => {
			q(i, U(g) ? "No matching rows" : "No rows yet"), q(o, U(g) ? "Try another search or clear your filters." : U(a).kind === "companies" ? "Ask Pana: Add Atlas at atlas.example to " + U(a).name : "Ask Pana: Add Alex to " + U(a).name);
		}), K(e, t);
	};
	J(De, (e) => {
		!U(s).matching && !t.store.changing && e(Oe);
	});
	var ke = R(De, 2), Ae = (e) => {
		K(e, Ud());
	}, je = (e) => {
		var d = uf(), g = I(d), v = (e) => {
			var u = da();
			ba(I(u), () => U(c).map((e) => e.id).join(","), (e) => {
				var u = tf(), d = F(u), p = F(d), m = F(p), h = F(m), g = F(h);
				fo(g), k(h);
				var _ = R(h), v = (e) => {
					K(e, Wd());
				};
				J(_, (e) => {
					U(a).kind === "people" && e(v);
				}), La(R(_), 17, () => U(c), (e) => e.id, (e, t) => {
					var n = Gd(), r = F(n), i = F(r, !0), a = R(i), s = (e) => {
						{
							let t = A(() => U(o).direction === "asc" ? "arrow-up-01" : "arrow-down-01");
							Wc(e, { get name() {
								return U(t);
							} });
						}
					}, c = A(() => String(U(t).id) === U(o).sort);
					J(a, (e) => {
						U(c) && e(s);
					}), k(r), k(n), z((e) => {
						Y(n, "data-key", U(t).id), Y(n, "data-width", U(t).type === "work_email" ? "240px" : "1fr"), Y(n, "aria-sort", e), q(i, U(t).name);
					}, [() => String(U(t).id) === U(o).sort ? U(o).direction === "asc" ? "ascending" : "descending" : void 0]), W("click", r, () => C(U(t))), K(e, n);
				}, (e) => {
					K(e, Kd());
				}), k(m), k(p);
				var y = R(p);
				La(y, 21, () => U(s).items, (e) => e.id, (e, o) => {
					var s = ef(), u = F(s), d = F(u);
					i(d, () => U(o)), k(u);
					var p = R(u), m = (e) => {
						var t = Jd(), n = F(t), r = F(n), i = (e) => {
							gc(e, { get approval() {
								return U(o).approval;
							} });
						};
						J(r, (e) => {
							U(o).approval && e(i);
						});
						var a = R(r, 2), s = (e) => {
							K(e, qd());
						};
						J(a, (e) => {
							U(o).blocked && e(s);
						});
						var l = R(a, 2), u = (e) => {
							{
								let t = A(() => U(f) ? U(o).cells[U(f).id] : void 0);
								kc(e, { get cell() {
									return U(t);
								} });
							}
						}, d = A(() => !U(f) || !U(c).includes(U(f)));
						J(l, (e) => {
							U(d) && e(u);
						}), k(n), k(t), K(e, t);
					};
					J(p, (e) => {
						U(a).kind === "people" && e(m);
					}), La(R(p), 19, () => U(c), (e) => e.id, (e, i, s) => {
						var u = Qd(), d = F(u), f = (e) => {
							var s = Yd(), c = I(s), l = F(c);
							n(l, () => U(o).cells[U(i).id], () => U(i)), k(c);
							var u = R(c, 2);
							r(u, () => U(o)), z((e) => {
								Y(c, "id", `row-${U(o).id ?? ""}`), Y(c, "aria-label", e);
							}, [() => b(U(o), U(i))]), W("click", c, () => t.store.open({
								screen: "row",
								table: U(a).id,
								row: U(o).id
							})), K(e, s);
						}, p = A(() => U(i).id === U(l).id || !U(c).includes(U(l)) && U(s) === 0), m = (e) => {
							var t = Xd();
							z((e) => {
								Y(t, "href", U(o).cells[U(i).id]?.value), Y(t, "aria-label", `View profile for ${e ?? ""}`);
							}, [() => ts(U(o), U(l))]), K(e, t);
						}, h = A(() => U(i).builtin === "profile_link" && fs(U(o).cells[U(i).id]?.value ?? "")), g = (e) => {
							var n = Zd(), r = L(n, !0);
							z(() => {
								Y(n, "id", `company-${U(o).id ?? ""}`), q(r, U(o).company.name);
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
						}), k(u), K(e, u);
					}, (e) => {
						var n = $d(), r = F(n), i = L(r);
						k(n), z(() => {
							Y(r, "id", `row-${U(o).id ?? ""}`), q(i, `Open row ${U(o).id ?? ""}`);
						}), W("click", r, () => t.store.open({
							screen: "row",
							table: U(a).id,
							row: U(o).id
						})), K(e, n);
					}), k(s), z((e) => {
						Y(s, "data-key", U(o).id), Y(s, "aria-selected", e);
					}, [() => t.store.selectedIds.includes(U(o).id)]), K(e, s);
				}), k(y), k(d), Wa(d, (e, t) => Lo?.(e, t), () => ["PanaTable"]), k(u), z(() => {
					Y(u, "aria-busy", t.store.changing), Y(u, "aria-label", `Rows in ${U(a).name ?? ""}`), Y(d, "aria-label", `Rows in ${U(a).name ?? ""}`), g.disabled = !U(s).items.length || t.store.changing || !!t.store.busy, mo(g, !!U(s).items.length && U(x) === U(s).items.length), g.indeterminate = !!U(x) && U(x) < U(s).items.length;
				}), W("change", g, (e) => S(U(s).items, e.currentTarget)), K(e, u);
			}), K(e, u);
		}, y = (e) => {
			var o = cf();
			La(o, 21, () => U(s).items, (e) => e.id, (e, o) => {
				var s = sf(), c = F(s), d = F(c);
				i(d, () => U(o)), k(c);
				var m = R(c, 2), h = F(m), g = F(h), _ = L(F(g), !0);
				k(g);
				var v = R(g, 2), y = F(v), b = (e) => {
					var t = rf(), n = I(t), r = L(n, !0), i = R(n, 2), a = (e) => {
						var t = nf(), n = F(t);
						gc(n, { get approval() {
							return U(o).approval;
						} });
						var r = R(n), i = (e) => {
							K(e, qd());
						};
						J(r, (e) => {
							U(o).blocked && e(i);
						}), k(t), K(e, t);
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
					var t = af(), n = L(t, !0);
					z(() => q(n, U(o).cells[U(p).id]?.value)), K(e, t);
				};
				J(S, (e) => {
					U(p) && e(C);
				}), La(R(S, 2), 17, () => U(u), (e) => e.id, (e, t) => {
					var r = of(), i = F(r), a = R(i);
					n(a, () => U(o).cells[U(t).id], () => U(t)), k(r), z(() => q(i, `${U(t).name ?? ""} · `)), K(e, r);
				}), k(v), k(h);
				var w = R(h, 2), T = (e) => {
					{
						let t = A(() => U(f) ? U(o).cells[U(f).id] : void 0);
						kc(e, {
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
				}), Wc(R(w, 2), { name: "arrow-right-01" }), k(m), k(s), z((e, t) => {
					Y(g, "id", `row-${U(o).id ?? ""}`), Y(g, "aria-label", `Open ${e ?? ""}`), Y(g, "aria-describedby", "row-details-" + U(o).id + (U(a).kind === "people" ? " row-status-" + U(o).id : "")), q(_, t), Y(v, "id", `row-details-${U(o).id ?? ""}`);
				}, [() => ts(U(o), U(l)), () => ts(U(o), U(l))]), W("click", g, () => t.store.open({
					screen: "row",
					table: U(a).id,
					row: U(o).id
				})), K(e, s);
			}), k(o), z(() => Y(o, "aria-busy", t.store.changing)), K(e, o);
		};
		J(g, (e) => {
			U(_) >= 620 ? e(v) : U(s).items.length && e(y, 1);
		});
		var T = R(g, 2), E = (e) => {
			var t = lf(), n = F(t), r = L(n), i = R(n, 2), a = F(i);
			Wc(F(a), { name: "arrow-left-01" }), k(a);
			var c = R(a, 2);
			fo(c);
			var l = R(c, 2), u = L(l), d = R(l, 2);
			Wc(F(d), { name: "arrow-right-01" }), k(d), k(i), k(t), Wa(t, (e) => w?.(e)), z(() => {
				Y(t, "data-pages", U(m)), Y(t, "data-page", U(h)), q(r, `${U(o).offset + 1}–${U(o).offset + U(s).items.length} of ${U(s).matching ?? ""}`), a.disabled = !U(o).offset, po(c, U(h)), Y(c, "max", U(m)), q(u, `of ${U(m) ?? ""}`), d.disabled = !U(s).next;
			}), K(e, t);
		};
		J(T, (e) => {
			U(m) > 1 && e(E);
		}), K(e, d);
	};
	J(ke, (e) => {
		t.store.changing && t.store.problem ? e(Ae) : e(je, -1);
	}), k(pe), z((e, n) => {
		q(re, U(a).name), q(ae, `${U(a).kind === "companies" ? "Companies" : "People"} · ${e ?? ""}${n ?? ""}`), Y(_e, "aria-expanded", U(o).runOpen && !t.store.running), Y(_e, "aria-controls", U(o).runOpen && !t.store.running ? "run-setup" : void 0), _e.disabled = !!t.store.busy || !!t.store.running;
	}, [() => U(g) ? U(s).matching.toLocaleString() + " of " : "", () => zs(U(s).total)]), Ao("innerWidth", (e) => P(_, e, !0)), W("click", le, () => t.store.open({
		screen: "new",
		table: U(a).id
	})), W("click", ue, () => t.store.open({
		screen: "column",
		table: U(a).id
	})), W("click", de, () => t.store.open({
		screen: "add",
		table: U(a).id
	})), W("click", _e, () => {
		U(o).runOpen = !U(o).runOpen, U(o).runOpen && (U(o).columnsOpen = !1);
	}), K(e, E), tt();
}
ea(["change", "click"]);
// com.juanelojga.leads/ui/src/App.svelte
var pf = G("<div class=\"pana-banner__end\"><button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Try again</button></div>"), mf = G("<div class=\"pana-banner-frame\" tabindex=\"-1\"><div><div class=\"pana-banner__content\"><div> </div></div> <!></div></div>"), hf = G("<div class=\"pana-skeleton\" aria-hidden=\"true\"></div>"), gf = G("<div class=\"loading\" aria-busy=\"true\"></div>"), _f = G("<div><!> <!></div> <!>", 1);
function vf(e, t) {
	et(t, !0);
	let n = new Vs(t.api), r = A(() => n.route);
	No(() => n.watch());
	var i = _f(), a = I(i);
	let o;
	var s = F(a), c = (e) => {
		var t = mf(), r = F(t);
		let i;
		var a = F(r), o = F(a), s = L(o, !0);
		k(a);
		var c = R(a, 2), l = (e) => {
			var t = pf();
			W("click", L(t), () => n.refresh()), K(e, t);
		};
		J(c, (e) => {
			n.problem && e(l);
		}), k(r), k(t), z(() => {
			Y(t, "role", n.problem ? "alert" : "status"), i = Ka(r, 1, "pana-banner", null, i, {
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
			var t = gf();
			La(t, 20, () => [
				0,
				1,
				2,
				3
			], (e) => e, (e, t) => {
				var n = hf();
				z(() => Ja(n, `--pana-skeleton-height: 32px; --pana-skeleton-index: ${t ?? ""}`)), K(e, n);
			}), k(t), z(() => Y(t, "aria-label", `Loading ${U(r).screen ?? ""}`)), K(e, t);
		};
		J(i, (e) => {
			n.problem || e(a);
		}), K(e, t);
	}, d = (e) => {
		wu(e, { get store() {
			return n;
		} });
	}, f = (e) => {
		lc(e, { get store() {
			return n;
		} });
	}, p = (e) => {
		hu(e, {
			get store() {
				return n;
			},
			get status() {
				return n.treg;
			}
		});
	}, m = (e) => {
		Gu(e, { get store() {
			return n;
		} });
	}, h = (e) => {
		il(e, { get store() {
			return n;
		} });
	}, g = (e) => {
		Xl(e, { get store() {
			return n;
		} });
	}, _ = (e) => {
		tl(e, { get store() {
			return n;
		} });
	}, v = (e) => {
		ff(e, { get store() {
			return n;
		} });
	};
	J(l, (e) => {
		n.ready ? U(r).screen === "tables" ? e(d, 1) : U(r).screen === "contacts" ? e(f, 2) : U(r).screen === "treg" && n.treg ? e(p, 3) : U(r).screen === "new" ? e(m, 4) : U(r).screen === "add" ? e(h, 5) : U(r).screen === "column" ? e(g, 6) : U(r).screen === "row" && n.row ? e(_, 7) : n.table && e(v, 8) : e(u);
	}), k(a);
	var y = R(a, 2), b = (e) => {
		Ql(e, { get decision() {
			return n.decision;
		} });
	};
	J(y, (e) => {
		n.decision && e(b);
	}), z(() => o = Ka(a, 1, "page", null, o, { wide: U(r).screen === "table" })), K(e, i), tt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/main.ts
function yf(e) {
	let t = document.getElementById("app");
	if (!t) throw Error("#app is missing from index.html");
	return ma(vf, {
		target: t,
		props: { api: bs(e) }
	});
}
export { yf as start };
