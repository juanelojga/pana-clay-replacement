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
// node_modules/svelte/src/internal/client/constants.js
var m = 1 << 24, h = 1024, g = 2048, _ = 4096, v = 8192, y = 16384, b = 32768, x = 1 << 25, S = 65536, C = 1 << 19, w = 1 << 20, ee = 1 << 25, te = 1 << 21, ne = 1 << 22, re = 1 << 23, ie = 1 << 26, ae = Symbol("$state"), oe = Symbol("component"), se = Symbol("legacy props"), ce = Symbol("attributes"), le = Symbol("class"), ue = Symbol("style"), de = Symbol("text"), fe = Symbol("form reset");
new class extends Error {
	name = "StaleReactionError";
	message = "The reaction that called `getAbortSignal()` was re-run or destroyed";
}();
var pe = !!globalThis.document?.contentType && globalThis.document.contentType.includes("xml"), me = {}, T = Symbol("uninitialized"), he = "http://www.w3.org/2000/svg", ge = "http://www.w3.org/1998/Math/MathML";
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
var E = !1;
function xe(e) {
	E = e;
}
var D;
function Se(e) {
	if (e === null) throw ve(), me;
	return D = e;
}
function Ce() {
	return Se(gn(D));
}
function O(e) {
	if (E) {
		if (gn(D) !== null) throw ve(), me;
		D = e;
	}
}
function we(e = 1) {
	if (E) {
		for (var t = e, n = D; t--;) n = gn(n);
		D = n;
	}
}
function Te(e = !0) {
	for (var t = 0, n = D;;) {
		if (Tn(n) === 8) {
			var r = Fn(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = gn(n);
		e && Mn(n), n = i;
	}
}
function Ee(e) {
	if (!e || Tn(e) !== 8) throw ve(), me;
	return Fn(e) ?? "";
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
	if (Ge.length === 0 && !Tt) {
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
var Ye = ~(g | _ | h);
function Xe(e, t) {
	e.f = e.f & Ye | t;
}
function Ze(e) {
	e.f & 512 || e.edges === null ? Xe(e, h) : Xe(e, _);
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
		r: H,
		l: null
	};
}
function tt(e) {
	var t = Qe, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) ar(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, Qe = t.p, nt(e);
}
function nt(e = {}) {
	return i(e, oe, { value: !0 }), e;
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
	var t = 2 | g;
	return H !== null && (H.f |= C), {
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
		v: T,
		wv: 0,
		parent: H,
		ac: null
	};
}
var ct = Symbol("obsolete");
function k(e) {
	let t = st(e);
	return Br(t), t;
}
function lt(e) {
	let t = st(e);
	return t.equals = ke, t;
}
function ut(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) gr(t[n]);
	}
}
function dt(e) {
	var t = H, n = e.parent;
	if (!Mr && n !== null && e.v !== T && n.f & 24576) return _e(), Ze(e), e.v;
	Rr(n);
	try {
		return ut(e), pi(e);
	} finally {
		Rr(t);
	}
}
function ft(e) {
	var t = e;
	if (si(t)) {
		var n = N?.records, r = n?.get(t);
		r !== void 0 && ii(r.deps, r.dv) ? (n.delete(t), bi(t, r)) : dt(t);
	}
}
function pt(e) {
	var t = St, n = t.get(e);
	if (n !== void 0 || Xr !== null && !(e.f & 512) && (n = ei(e), n !== void 0)) return n;
	var r = Zr, i = N, a = M.get(e), o = a ?? e, s = a === void 0 ? (e.f & ie) !== 0 : a.assigned, c = i.get_record(e);
	return s && !ai((c ?? e).deps, o.wv) ? n = o : c !== void 0 && ii(c.deps, c.dv) ? n = c : a === void 0 && !s && e.dv !== null && ii(e.deps, e.dv) ? n = e : (dt(e), n = i.records?.get(e) ?? e), e.f & 512 ? t.set(e, n) : Xr !== null && ti(e, n, r), n;
}
function mt(e) {
	if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = d), Ti(t), mr(t));
}
function ht(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && Ei(t);
}
// node_modules/svelte/src/internal/client/reactivity/batch.js
var gt = null, _t = null, A = null, vt = null, j = null;
function yt(e) {
	j = e;
}
function bt(e) {
	var t = j = {
		reverted_values: new Map(j?.reverted_values),
		derived_cache: new Map(),
		parent: j
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function xt(e) {
	for (var t = j; t !== null; t = t.parent) t.reverted_values.delete(e), t.derived_cache.clear();
}
var M = null, St = null, N = null, Ct = null, wt = new Set(), Tt = !1, Et = null, Dt = null, Ot = 0, kt = null, At = 0, jt = 1, Mt = null, Nt = class e {
	id = jt++;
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
			!(n & 24576) && !this.#d(t) && (!(n & 131168) && t.fn !== null && this.schedule(t, _), this.revalidate_branch(t));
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
					t.f ^= h;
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
		if (A = vt = this, this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (j?.derived_cache.clear(), this.started = !0, Mt = this.id, this.#a.size > 0) {
			for (let [e, t] of this.#a) this.#S(e, t);
			this.#a.clear();
		}
		this.activate();
		for (var n = Et = [], r = [], i = Dt = []; this.#o.length > 0;) {
			Ot++ > 1e3 && (this.#w(), Ft());
			for (let e of this.#f()) try {
				this.#h(e, n, r);
			} catch (t) {
				throw Gt(e, !0), this.#u() || this.discard(), t;
			}
			if (this.#o.length > 0) {
				for (let e of r) this.#o.push(e);
				for (let e of n) this.#o.push(e);
				r.length = 0, n.length = 0;
			}
		}
		if (A = null, i.length > 0) {
			var a = e.ensure();
			for (let e of i) e.f & 1024 || a.schedule(e, _);
		}
		if (Et = null, Dt = null, this.merge_requests.size > 0) {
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
			for (let e of this.#s) Gt(e);
			return i.length > 0 ? A : null;
		}
		let l = this.#g();
		if (l) return this.#b(r), this.#b(n), l.#v(this), l;
		this.#C(!0), this.#x(this.#e);
		var u = It, d = Lt;
		try {
			It = !0, Vt(n, Vt(r));
		} finally {
			It = u, Lt = d;
		}
		this.#i?.resolve();
		var f = A;
		if (this.#n.size === 0 && (this.#o.length === 0 || f !== null) && this.#w(), f !== null && j !== null) for (let [e, t] of j.reverted_values) f.previous.get(e)?.wv !== t.wv && j.reverted_values.delete(e);
		return f;
	}
	#h(e, t, n) {
		e.f ^= h;
		for (var r = e.first; r !== null;) {
			var i = r.f, a = !!(i & 96);
			if (!(a && i & 1024 || i & 139264 || this.#d(r)) && r.fn !== null) {
				a ? r.f ^= h : i & 4 ? t.push(r) : si(r) && Ei(r);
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
			var n = e[t], r = n.f & (g | _);
			r !== 0 && (this.#y(n, n.dv === null ? _ : r), Xe(n, h));
		}
	}
	capture(e, t, n, r = !1, i = null) {
		var a = this.previous.get(e), o = Ht(this, e);
		a === void 0 && (a = o?.previous.get(e), a !== void 0 || e.v === T && e.f & 4194306 || (a = {
			v: e.v,
			wv: e.wv,
			e: (e.f & re) !== 0,
			assigned: (e.f & ie) !== 0
		}), a !== void 0 && this.previous.set(e, a)), Mr ? xt(e) : a !== void 0 && (j?.reverted_values.set(e, a), j?.derived_cache.clear());
		var s = {
			v: t,
			wv: n ? e.wv : ni(),
			e: r,
			assigned: !!(e.f & 2),
			async: (e.f & ne) !== 0
		};
		this.current.set(e, s), It && (Lt ??= new Set()).add(e), M?.set(e, s), n && Qr(), St?.delete(e), !this.is_fork && o !== null && o.previous.set(e, s), !this.is_fork && !n && o === null && Ut(e, s), n || (kt = null, At = 0, this.mark(e, g, i), kt = null, or && Kt.size > 0 && qt === 0 && $t());
	}
	deactivate() {
		A = vt = M = St = N = null;
	}
	flush() {
		var e = bt(this.previous);
		try {
			if (this.#p(), wt.size > 0) for (let e of wt) wt.delete(e), e.linked && !e.#l && e.#p();
		} finally {
			Ot = 0, Ct = null, Et = null, Dt = null, j = e.parent, this.deactivate();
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
		this.#e.set(e, zt?.size ? zt : null);
	}
	ondiscard(e) {
		this.#t.set(e, zt?.size ? zt : null);
	}
	#x(e) {
		Mi(() => {
			for (let [n, r] of e) if (r === null) n(this);
			else {
				var t = bt();
				for (let [e, n] of r) t.reverted_values.has(e) && t.reverted_values.set(e, n);
				try {
					n(this);
				} finally {
					j = t.parent;
				}
			}
		}), e.clear();
	}
	settled() {
		return (this.#i ??= p()).promise;
	}
	static ensure() {
		if (A === null) {
			let t = A = new e();
			vt === null && !Tt && qe(() => {
				t.started || t.flush();
			});
		}
		return A;
	}
	activate() {
		A = this, N = this, Mt !== this.id && (Mt = null), M = St = null;
	}
	get_record(e) {
		for (var t = this.records?.get(e), n = this.folded.length; t === void 0 && n--;) t = this.folded[n].records?.get(e);
		return t;
	}
	mark(e, t, n = null) {
		var r = e.reactions;
		if (r !== null) {
			var i = rt(), a = r.length;
			if (At += a, At > 1e5 && kt === null && (kt = new Set()), kt !== null) {
				if (kt.has(e)) return;
				kt.add(e);
			}
			for (var o = 0; o < a; o++) {
				var s = r[o], c = s.f;
				if (i || s !== H) {
					var l = (c & g) === 0;
					if (or && c & 131072) this.is_fork || (l && Xe(s, t), Kt.add(s));
					else if (c & 2) {
						l && Xe(s, t);
						var u = s;
						St?.delete(u), this.mark(u, _, n);
					} else if (l) {
						var d = s;
						c & 16 && Rt !== null && (Xe(d, t), Rt.add(d)), n === null ? this.schedule(d, t) : (Xe(d, t), n.push(d));
					}
				}
			}
		}
	}
	schedule(e, t) {
		if (Ct = e, N !== null && N !== this && e !== V) this.#y(e, e.f & 2097152 ? t : _);
		else {
			if (vt !== this && V === null) {
				if (this.prev !== null || this.next !== null || this.is_fork) {
					this.#y(e, _);
					return;
				}
				t = _;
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
				var n = !!(r.f & 4194304) && ui(i) && !ui(r);
				if (e && !n && (bi(r, i), r.f & 4194304)) for (let e = gt; e !== null; e = e.next) e !== this && !e.records?.has(r) && e.async_deriveds.get(r)?.reject(ct);
				Si(r);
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
function Pt(e) {
	var t = Tt, n = N === A ? null : N;
	Tt = !0;
	try {
		var r;
		for (e && (Pt(), r = e());;) {
			if (Je(), A === null) return r;
			A.flush();
		}
	} finally {
		Tt = t, N = n;
	}
}
function Ft() {
	try {
		Fe();
	} catch (e) {
		Qn(e, Ct);
	}
}
var It = !1, Lt = null, Rt = null, zt = null;
function Bt(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function Vt(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !A?.is_skipped(i) && !Bt(i) && si(i)) {
			Rt = new Set();
			var a = Gr;
			if (Ei(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && vr(i), Rt?.size > 0) {
				var o = j;
				t !== null && bt(t);
				var s = zt;
				zt = new Map(t);
				try {
					for (let e of Rt) {
						if (e.f & 24576 || A?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) Rt.has(n) && (Rt.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || A?.is_skipped(n) || Ei(n);
						}
					}
				} finally {
					zt = s, Rt?.clear(), j = o;
				}
			}
			if (Gr !== a && A !== null && Lt !== null) for (let e of Lt) {
				var c = A.current.get(e);
				c !== void 0 && c.wv > a && (t ??= new Map()).set(e, c);
			}
		}
		Lt?.clear();
	}
	return Rt = null, t;
}
function Ht(e, t) {
	for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
	return n;
}
function Ut(e, t) {
	Qr(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | re : e.f & ~re, e.f & 2 && (e.f |= ie, Ze(e));
}
function Wt(e) {
	var t = M, n = St, r = N;
	M = St = N = null;
	try {
		e();
	} finally {
		M = t, St = n, N = r;
	}
}
function Gt(e, t = !1) {
	if (!(!t && e.f & 32 && e.f & 1024)) {
		Xe(e, h);
		for (var n = e.first; n !== null;) Gt(n, t), n = n.next;
	}
}
// node_modules/svelte/src/internal/client/dev/tracing.js
var Kt = new Set(), qt = 0;
function Jt(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: De,
		rv: 0,
		wv: 0
	};
}
function P(e, t) {
	let n = Jt(e, t);
	return Br(n), n;
}
function Yt(e, t = !1, n = !0) {
	let r = Jt(e);
	return t || (r.equals = ke), r;
}
function Xt(e) {
	V !== null && (!Ir || V.f & 131072) && rt() && V.f & 4325394 && (zr === null || !zr.has(e)) && Be();
}
function F(e, t, n = !1) {
	return Xt(e), Zt(e, t, n);
}
function Zt(e, t, n = !1) {
	return Qt(e, n ? an(t) : t, Dt);
}
function Qt(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = M?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = Nt.ensure();
		(e.f & 67110914) == 2050 && dt(e), a.capture(e, t, r, !1, n), rt() && H !== null && H.f & 1024 && !(H.f & 96) && (Ur === null ? Wr([e]) : Ur.push(e));
	} else Mr && xt(e);
	return t;
}
function $t() {
	Wt(en);
}
function en() {
	for (let e of Kt) {
		e.f & 1024 && Xe(e, _);
		let t;
		try {
			t = si(e);
		} catch {
			t = !0;
		}
		t && Ei(e);
	}
	Kt.clear();
}
function tn(e) {
	Zt(e, e.v + 1);
}
function nn(e) {
	return (M?.get(e) ?? e).v;
}
function rn(e) {
	return ((Mr && e.wv <= Nr ? j?.reverted_values.get(e) : void 0) ?? M?.get(e) ?? e).v;
}
function an(t) {
	if (typeof t != "object" || !t || ae in t || oe in t) return t;
	let n = l(t);
	if (n !== s && n !== c) return t;
	var r = new Map(), i = e(t), o = P(0), u = null, d = qr, f = (e) => {
		if (qr === d) return e();
		var t = V, n = qr;
		Lr(null), Jr(d);
		var r = e();
		return Lr(t), Jr(n), r;
	};
	i && r.set("length", P(t.length, u));
	var p = (e, t) => f(() => {
		var e = t?.writable ? t.value : T, n = P(e, u);
		try {
			n.v = an(e);
		} catch {}
		return n;
	});
	return new Proxy(t, {
		defineProperty(e, t, n) {
			"value" in n && n.configurable !== !1 && n.enumerable !== !1 && n.writable !== !1 || Re(), Xt(o);
			var i = r.get(t);
			return i === void 0 ? f(() => {
				var e = P(n.value, u);
				return r.set(t, e), e;
			}) : Zt(i, n.value, !0), !0;
		},
		deleteProperty(e, t) {
			Xt(o);
			var n = r.get(t);
			return n === void 0 && t in e && (n = p(t, a(e, t)), r.set(t, n)), n !== void 0 && (Zt(n, T), tn(o)), !0;
		},
		get(e, n, i) {
			if (n === ae) return t;
			var o = r.get(n), s = n in e;
			if (o === void 0 && (!s || a(e, n)?.writable) && (o = f(() => P(an(s ? e[n] : T), u)), r.set(n, o)), o !== void 0) {
				var c = W(o);
				return c === T ? void 0 : c;
			}
			return Reflect.get(e, n, i);
		},
		getOwnPropertyDescriptor(e, t) {
			this.has?.(e, t);
			var n = Reflect.getOwnPropertyDescriptor(e, t), i = r.get(t);
			if (i !== void 0) {
				var a = W(i);
				if (a === T) return;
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
			if (t === ae) return !0;
			var n = r.get(t), i = n === void 0 && Reflect.has(e, t);
			return n !== void 0 || (H !== null || V !== null) && (!i || a(e, t)?.writable) ? (n === void 0 && (n = f(() => P(i ? an(e[t]) : T, u)), r.set(t, n)), W(n) !== T) : i;
		},
		set(e, t, n, s) {
			Xt(o);
			var c = r.get(t), l = t in e;
			if (i && t === "length") for (var u = n; u < nn(c); u += 1) {
				var d = r.get(u + "");
				d === void 0 && u in e && (d = p(u + "", a(e, u)), r.set(u + "", d)), d !== void 0 && Zt(d, T);
			}
			var m = a(e, t);
			if (c === void 0) (!l || m?.writable) && (c = p(t, m), Zt(c, an(n)), r.set(t, c));
			else {
				l = nn(c) !== T;
				var h = f(() => an(n));
				Zt(c, h);
			}
			if (m?.set && m.set.call(s, n), !l) {
				if (i && typeof t == "string") {
					var g = r.get("length"), _ = Number(t);
					Number.isInteger(_) && _ >= nn(g) && Zt(g, _ + 1);
				}
				tn(o);
			}
			return !0;
		},
		ownKeys(e) {
			W(o);
			var t = Reflect.ownKeys(e).filter((e) => {
				var t = r.get(e);
				return t === void 0 || rn(t) !== T;
			});
			for (var [n, i] of r) rn(i) !== T && !(n in e) && t.push(n);
			return t;
		},
		setPrototypeOf() {
			ze();
		}
	});
}
function on(e) {
	try {
		if (typeof e == "object" && e && ae in e) return e[ae];
	} catch {}
	return e;
}
function sn(e, t) {
	return Object.is(on(e), on(t));
}
// node_modules/svelte/src/internal/client/dom/operations.js
var cn, ln = Ie, un = Ie;
function dn() {
	if (cn === void 0) {
		cn = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		ln = a(t, "firstChild").get, un = a(t, "nextSibling").get, u(e) && (e[le] = void 0, e[ce] = null, e[ue] = void 0, e.__e = void 0), u(n) && (n[de] = void 0);
	}
}
function fn(e) {
	return document.createTextNode(e);
}
function pn() {
	return document.createTextNode("");
}
function mn() {
	return document.createTextNode("");
}
function hn(e) {
	return ln.call(e);
}
function gn(e) {
	return un.call(e);
}
function I(e, t) {
	if (!E) return hn(e);
	var n = hn(D);
	if (n === null) n = kn(D, pn());
	else if (t && Tn(n) !== 3) {
		var r = pn();
		return An(n, r), Se(r), r;
	}
	return t && Cn(n), Se(n), n;
}
function L(e, t = !1) {
	if (!E) {
		var n = hn(e);
		return wn(n) && Fn(n) === "" ? gn(n) : n;
	}
	if (t) {
		if (Tn(D) !== 3) {
			var r = pn();
			return D && An(D, r), Se(r), r;
		}
		Cn(D);
	}
	return D;
}
function R(e, t = !1) {
	if (!E) return hn(e);
	var n = I(e, t);
	return O(e), n;
}
function z(e, t = 1, n = !1) {
	let r = E ? D : e;
	for (var i; t--;) i = r, r = gn(r);
	if (!E) return r;
	if (n) {
		if (Tn(r) !== 3) {
			var a = pn();
			return r === null ? i && jn(i, a) : An(r, a), Se(a), a;
		}
		Cn(r);
	}
	return Se(r), r;
}
function _n(e) {
	e.textContent = "";
}
function vn() {
	return zt !== null && (H.f & b) !== 0;
}
function yn(e, t, n) {
	return t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function bn() {
	return document.createDocumentFragment();
}
function xn(e = "") {
	return document.createComment(e);
}
function Sn(e, t, n = "") {
	if (t.startsWith("xlink:")) e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
	else return e.setAttribute(t, n);
}
function Cn(e) {
	if (e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && Tn(t) === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function wn(e) {
	return e instanceof Comment;
}
function Tn(e) {
	if (e != null) return e.nodeType;
}
function En(e) {
	return e.nodeName;
}
function Dn(e) {
	return e.lastChild;
}
function On(e) {
	return e.parentNode;
}
function kn(e, t) {
	return e.appendChild(t);
}
function An(e, t) {
	e.before(t);
}
function jn(e, t) {
	e.after(t);
}
function Mn(e) {
	e.remove();
}
function Nn(e, t) {
	return e.removeChild(t);
}
function Pn(e, t) {
	e.nodeValue = t;
}
function Fn(e) {
	return e.nodeValue;
}
function In(e, t) {
	e.value = t ?? "";
}
function Ln(e, t) {
	e.checked = t;
}
function Rn(e, t) {
	let n = e.value;
	e.defaultValue = t, e.value = n;
}
function zn(e, t) {
	let n = e.checked;
	e.defaultChecked = t, e.checked = n;
}
function Bn(e, t) {
	return e.getAttribute(t);
}
function Vn(e, t) {
	e.removeAttribute(t);
}
function Hn(e, t) {
	return e.hasAttribute(t);
}
function Un(e, t) {
	e.innerHTML = t;
}
function Wn(e, t) {
	return document.importNode(e, t);
}
function Gn(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function Kn(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
function qn(e, t, n, r) {
	e.style.setProperty(t, n, r);
}
function Jn(e, t) {
	e.style.removeProperty(t);
}
function Yn(e, t) {
	e.style.cssText = t;
}
function Xn(e, t, n) {
	e.classList.toggle(t, n);
}
// node_modules/svelte/src/internal/client/error-handling.js
function Zn(e) {
	var t = H;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	Qn(e, t);
}
function Qn(e, t) {
	if (e === me) throw e;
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
function $n(e) {
	H === null && (V === null && Pe(e), Ne()), Mr && Me(e);
}
function er(e, t) {
	var n = t.last;
	n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function tr(e, t) {
	var n = H;
	n !== null && n.f & 8192 && (e |= v);
	var r = {
		ctx: Qe,
		deps: null,
		dv: null,
		edges: null,
		nodes: null,
		f: e | g | 512,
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
	if (e & 4) Et === null ? Nt.ensure().schedule(r, g) : Et.push(r);
	else if (t !== null) {
		try {
			Ei(r);
		} catch (e) {
			throw gr(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= S));
	}
	if (i !== null && (i.parent = n, n !== null && er(i, n), V !== null && V.f & 2 && !(e & 64))) {
		var a = V;
		(a.effects ??= []).push(i);
	}
	return r;
}
function nr() {
	return V !== null && !Ir;
}
function rr(e) {
	let t = tr(8, null);
	return Xe(t, h), t.teardown = e, t;
}
function ir(e) {
	$n("$effect");
	var t = H.f;
	if (!V && t & 32 && Qe !== null && !Qe.i) {
		var n = Qe;
		(n.e ??= []).push(e);
	} else return ar(e);
}
function ar(e) {
	return tr(4 | w, e);
}
var or = !1;
function sr(e) {
	Nt.ensure();
	let t = tr(64 | C, e);
	return (e = {}) => new Promise((n) => {
		e.outro ? yr(t, () => {
			gr(t), n(void 0);
		}) : (gr(t), n(void 0));
	});
}
function cr(e) {
	return tr(4, e);
}
function lr(e, t = 0) {
	return tr(8 | t, e);
}
function B(e, t = [], n = [], r = []) {
	at(r, t, n, (t) => {
		tr(8, () => {
			e(...t.map(W));
		});
	});
}
function ur(e, t = 0) {
	return tr(16 | t, e);
}
function dr(e, t = 0) {
	return tr(m | t, e);
}
function fr(e) {
	return tr(32 | C, e);
}
function pr(e) {
	var t = e.teardown;
	if (t !== null) {
		let n = Mr, r = Nr, i = j, a = V;
		Pr(!0), Lr(null);
		try {
			t.call(null);
		} catch (t) {
			Qn(t, e.parent);
		} finally {
			Pr(n, r), yt(i), Lr(a);
		}
	}
}
function mr(e, t = !1) {
	var n = e.first;
	for (e.first = e.last = null; n !== null;) {
		var r = n.next;
		n.f & 64 ? n.parent = null : gr(n, t), n = r;
	}
}
function hr(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 32 || gr(t), t = n;
	}
}
function gr(e, t = !0) {
	var n = !1;
	try {
		(t || e.f & 262144) && e.nodes !== null && e.nodes.end !== null && (_r(e.nodes.start, e.nodes.end), n = !0), e.f |= x, mr(e, t && !n), Ti(e);
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) e.stop();
		pr(e);
	} finally {}
	e.f ^= x, e.f |= y;
	var i = e.parent;
	i !== null && i.first !== null && vr(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function _r(e, t) {
	for (; e !== null;) {
		var n = e === t ? null : gn(e);
		Mn(e), e = n;
	}
}
function vr(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function yr(e, t, n = !0) {
	var r = [];
	e.f |= 256, br(e, r, !0);
	var i = () => {
		n && gr(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = j, s = () => {
			if (!--a) {
				var e = j;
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
function br(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= v;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 64)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				br(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function xr(e) {
	e.f &= -257, Sr(e, !0);
}
function Sr(e, t) {
	if (!(e.f & 256) && e.f & 8192) {
		e.f ^= v, e.f & 1024 || Nt.ensure().schedule(e, _);
		for (var n = e.first; n !== null;) {
			var r = n.next, i = !!(n.f & 65536) || !!(n.f & 32);
			Sr(n, i ? t : !1), n = r;
		}
		var a = e.nodes && e.nodes.t;
		if (a !== null) for (let e of a) (e.is_global || t) && e.in();
	}
}
function Cr(e, t) {
	if (e.nodes) try {
		for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
			var i = n === r ? null : gn(n);
			kn(t, n), n = i;
		}
	} finally {}
}
// node_modules/svelte/src/internal/client/legacy.js
var wr = null;
// node_modules/svelte/src/internal/client/dom/elements/misc.js
function Tr(e, t) {
	if (t) {
		let t = document.body;
		e.autofocus = !0, qe(() => {
			document.activeElement === t && e.focus();
		});
	}
}
function Er(e) {
	E && hn(e) !== null && _n(e);
}
var Dr = !1;
function Or() {
	Dr || (Dr = !0, Gn(document, "reset", (e) => {
		Promise.resolve().then(() => {
			if (!e.defaultPrevented) for (let t of e.target.elements) t[fe]?.();
		});
	}, { capture: !0 }));
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function kr(e, t, n, r = !0) {
	r && n();
	for (var i of t) e.addEventListener(i, n);
	rr(() => {
		for (var r of t) e.removeEventListener(r, n);
	});
}
function Ar(e) {
	var t = V, n = H;
	Lr(null), Rr(null);
	try {
		return e();
	} finally {
		Lr(t), Rr(n);
	}
}
function jr(e, t, n, r = n) {
	e.addEventListener(t, () => Ar(n));
	let i = e[fe];
	e[fe] = i ? () => {
		i(), r(!0);
	} : () => r(!0), Or();
}
// node_modules/svelte/src/internal/client/runtime.js
var Mr = !1, Nr = 0;
function Pr(e, t = Gr) {
	Mr = e, Nr = t;
}
var Fr = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, V = null, Ir = !1;
function Lr(e) {
	V = e;
}
var H = null;
function Rr(e) {
	H = e;
}
var zr = null;
function Br(e) {
	V !== null && (V.f & 2097152 || V.f & 2) && (zr ??= new Set()).add(e);
}
var U = null, Vr = 0, Hr = null, Ur = null;
function Wr(e) {
	Ur = e;
}
var Gr = 1, Kr = 0, qr = Kr;
function Jr(e) {
	qr = e;
}
var Yr = 0, Xr = null, Zr = 0;
function Qr() {
	Yr !== 0 && (Xr?.clear(), Zr++);
}
function $r() {
	Yr = 0, Xr = null;
}
function ei(e) {
	if (Xr !== null) {
		var t = Xr.get(e);
		if (t && t.entry.wv === t.wv) return t.entry;
	}
}
function ti(e, t, n) {
	Xr !== null && n === Zr && Xr.set(e, {
		entry: t,
		wv: t.wv
	});
}
function ni(e = !1) {
	return e || Qr(), ++Gr;
}
function ri(e) {
	return M === null ? (ft(e), e.wv) : e.f & 2 ? pt(e).wv : (M.get(e) ?? e).wv;
}
function ii(e, t) {
	if (e !== null) {
		Yr !== 0 && M !== null && (Yr += t.length, Yr > 1e5 && (Xr ??= new Map()));
		for (var n = 0; n < t.length; n++) if (ri(e[n]) !== t[n]) return !1;
	}
	return !0;
}
function ai(e, t, n = null) {
	if (e !== null) for (var r = 0; r < e.length; r++) {
		var i = e[r];
		if (i.f & 2) {
			var a = i;
			if (M === null ? ft(i) : a = pt(i), a.wv > t) {
				if (a === i ? i.f & 67108864 : !("dv" in a)) return !0;
				if (n === null) n = new Set();
				else if (n.has(a)) continue;
				if (ai(a.deps, t, n)) return !0;
				n.add(a);
			}
		} else if (ri(i) > t) return !0;
	}
	return !1;
}
function oi(e) {
	return !!(e.f & 4194320) && N?.get_record(e) || e;
}
function si(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if (t & 67108864) {
		if (ai(e.deps, e.wv)) return !0;
	} else if (t & 2048) return !0;
	else {
		var n = oi(e), r = n.deps, i = n.dv;
		if (i === null) return !0;
		if (M === null) {
			var a = Yr !== 0, o = Zr;
			if (a && (Yr += i.length, Yr > 1e5 && (Xr ??= new Map(), !(t & 512) && Xr.get(e) === null))) return !1;
			for (var s = 0, c = i.length; s < c; s++) {
				var l = r[s];
				if (ft(l), l.wv !== i[s]) return !0;
			}
			a && (t & 514) == 2 && o === Zr && Xr?.set(e, null);
		} else if (!ii(r, i)) return !0;
	}
	return t & 512 && Xe(e, h), !1;
}
function ci(e, t, n) {
	var r = e.reactions;
	if (r !== null && !(zr !== null && zr.has(e))) for (var i = 0; i < r.length; i++) {
		var a = r[i];
		if (a.f & 2) {
			var o = a;
			if (n ??= new Set(), n.has(o)) continue;
			n.add(o), ci(o, t, n);
		} else t === a && A.schedule(t, n === void 0 ? g : _);
	}
}
var li = null;
function ui({ deps: e, dv: t }) {
	return t === null || t.some((t, n) => e[n].wv !== t);
}
function di(e, t) {
	return e !== null && !e.is_fork && !t.is_fork && t.id < e.id && (M === null || t.previous.size === 0 || e.folded.includes(t));
}
function fi(e) {
	return !(e & 4194304) && (e & 32784) != 32784 ? !1 : N !== null && N === A;
}
function pi(e) {
	var t = U, n = Vr, r = Hr, i = Ur, a = V, o = zr, s = Qe, c = Ir, l = qr, u = e.f;
	U = null, Vr = 0, Hr = null, Ur = null, V = u & 96 ? null : e, zr = null, $e(e.ctx), Ir = !1, qr = ++Kr;
	var d = li;
	li = null;
	try {
		e.f |= te;
		var f = (0, e.fn)();
		if (e.f |= b, mi(e, u, f, !1), rt() && Ur !== null && !Ir && (U !== null || Vr > 0) && !(e.f & 6146)) for (var p = 0; p < Ur.length; p++) ci(Ur[p], e);
		if (a !== null && a !== e) {
			if (Kr++, a.deps !== null) for (let e = 0; e < n; e += 1) a.deps[e].rv = Kr;
			if (t !== null) for (let e of t) e.rv = Kr;
			Ur !== null && (i === null ? i = Ur : i.push(...Ur));
		}
		return f;
	} catch (t) {
		var m = t;
		try {
			m = Zn(t);
		} finally {
			mi(e, u, m, m === t);
		}
		return m;
	} finally {
		li?.signal, e.f ^= te, U = t, Vr = n, Hr = r, Ur = i, V = a, zr = o, $e(s), Ir = c, qr = l, li = d;
	}
}
function mi(e, t, n, r) {
	var i = e.deps, a = Vr + (U === null ? 0 : U.length), o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && Mr) {
			for (var s = 0, c = 0; c < a; c++) {
				var l = c < Vr ? i[c] : U[c - Vr];
				s = Math.max(s, ji(l));
			}
			Fr = {
				v: n,
				wv: s,
				e: r,
				assigned: (t & ie) !== 0
			};
		} else if (t & 2 && M === null && gt !== null && gt.next !== null && _i(e, t), U === null && M === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var u = 0; u < a; u++) o[u] = i[u].wv;
			o.length !== a && (o.length = a), t & 2 && hi(e, n, r);
		} else gi(e, t, a, n, r);
	}
}
function hi(e, t, n) {
	var r = e.f & ~ie;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = ni(!0), r = n ? r | re : r & ~re), e.f = r, Ze(e);
}
function gi(e, t, r, i, a) {
	var o = fi(t);
	if (M !== null && t & 2) {
		var s = M.get(e);
		s !== void 0 && s.wv !== e.wv && (o = !0);
	}
	var c = e.deps, l = c;
	(U !== null || Vr !== c?.length) && (l = Vr === 0 ? U : c.slice(0, Vr).concat(U ?? []));
	for (var u = !o && M === null && e.dv !== null ? e.dv : [], d = 0; d < r; d++) {
		var f = l[d];
		u[d] = vi(f), M !== null && t & 2 && (u[d] !== f.wv || (f.f & 1026) == 2) && (o = !0);
	}
	u.length !== r && (u.length = r), !o && M !== null && t & 2 && _i(e, t);
	var p = o || xi(e), m = nr() && !!(e.f & 512), h = e.edges;
	if (o && h !== null) {
		if (U !== null) {
			e.edges = h = h.slice();
			for (f of U) n.call(h, f) || (h.push(f), m && (f.reactions ??= []).push(e));
		}
	} else if (!p && h === c) {
		if (h !== null) for (d = Vr; d < h.length; d++) wi(e, h[d]);
		if (m && U !== null) for (f of U) (f.reactions ??= []).push(e);
		e.edges = l;
	} else {
		var g = new Set(l);
		if (p) for (var _ = gt; _ !== null; _ = _.next) for (f of _.records?.get(e)?.deps ?? []) g.add(f);
		var v = p ? Array.from(g) : l;
		for (f of h ?? []) g.delete(f) || wi(e, f);
		if (m) for (f of g) (f.reactions ??= []).push(e);
		e.edges = v;
	}
	if (o) {
		var y = N;
		(y.records ??= new Map()).set(e, t & 2 ? {
			deps: l,
			dv: u,
			v: i,
			e: a,
			wv: yi(e, y, i, a),
			ac: li
		} : {
			deps: l,
			dv: u,
			ac: li
		});
	} else e.deps = l, e.dv = u, t & 2 && (hi(e, i, a), N?.records?.delete(e));
}
function _i(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) {
		for (var r, i = null, a = i !== null && A !== null && A.is_fork && !i.signal.aborted, o = gt; o !== null; o = o.next) o !== N && !o.records?.has(e) && (i === null || a || di(A, o)) && (r ??= {
			deps: e.deps,
			dv: n.slice(),
			v: e.v,
			wv: e.wv,
			e: (t & re) !== 0
		}, (o.records ??= new Map()).set(e, r));
		a && r !== void 0 && (r.ac = i, e.ac = null);
	}
}
function vi(e) {
	if (M === null) return e.wv;
	if (e.f & 2) {
		var t = St.get(e);
		return t === void 0 ? Hr?.get(e) ?? -1 : t.wv;
	}
	return (M.get(e) ?? e).wv;
}
function yi(e, t, n, r) {
	if (!r) {
		var i = t.get_record(e);
		if (i !== void 0 && !i.e && e.equals.call(i, n)) return i.wv;
		if (!(e.f & 8388608) && e.equals(n)) return e.wv;
	}
	return ni(!0);
}
function bi(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | re : n.f & ~re) & ~ie, Ze(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function xi(e) {
	for (var t = gt; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function Si(e) {
	var t = e.edges, r = e.deps;
	if (!(t === r || xi(e))) {
		for (var i of t) r !== null && n.call(r, i) || wi(e, i);
		e.edges = r;
	}
}
function Ci(e, t) {
	var r = e.reactions ??= [];
	n.call(r, t) || r.push(t);
}
function wi(e, r) {
	let i = r.reactions;
	if (i !== null) {
		var a = t.call(i, e);
		if (a !== -1) {
			var o = i.length - 1;
			o === 0 ? i = r.reactions = null : (i[a] = i[o], i.pop());
		}
	}
	if (i === null && r.f & 2 && (U === null || !n.call(U, r))) {
		var s = r;
		s.f & 512 && (s.f ^= 512, St?.delete(s)), s.v !== T && Ze(s), mt(s), Ti(s);
	}
}
function Ti(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) wi(e, t[n]);
}
function Ei(e) {
	var t = e.f;
	if (!(t & 16384)) {
		Xe(e, h);
		var n = H;
		H = e;
		try {
			t & 16777232 ? hr(e) : mr(e), pr(e);
			var r = pi(e);
			e.teardown = typeof r == "function" ? r : null, e.wv = Gr;
		} finally {
			H = n;
		}
	}
}
async function Di() {
	await Promise.resolve(), Pt();
}
function W(e) {
	var t = e.f, r = !!(t & 2), i = !1;
	wr?.add(e);
	var a = null;
	if (V !== null && !Ir && !(H !== null && H.f & 16384) && (zr === null || !zr.has(e))) {
		i = r && !(e.f & 512) && !!(V.f & 512);
		var o = V.deps;
		if (V.f & 2097152) e.rv < Kr && (e.rv = Kr, U === null && o !== null && o[Vr] === e ? Vr++ : U === null ? U = [e] : U.push(e));
		else {
			a = V;
			var s = V.edges;
			s !== null && n.call(s, e) || (V.edges = s === null ? [e] : [...s, e]), Ci(e, V);
		}
	}
	if (Mr) {
		var c = Ai(e);
		if (c !== void 0) {
			if (c.e) throw c.v;
			return c.v;
		}
	}
	var l;
	if (r) {
		var u = e, d = (u.f & b) === 0;
		if (i && (u.f |= 512), !(t & 512) && !d && Yr === 0) {
			Yr = 1;
			try {
				M === null ? ft(u) : l = pt(u);
			} finally {
				$r();
			}
		} else M === null ? ft(u) : l = pt(u);
		if (l !== void 0 && !(u.f & 512) && V !== null && !Ir && V.f & 2097152) {
			var f = (Hr ??= new Map()).get(u);
			Hr.set(u, f === void 0 || f === l.wv ? l.wv : -1);
		}
		i && !d && (ht(u), ki(u));
	} else M !== null && (l = M.get(e));
	if (a !== null && Oi(a, e, l === void 0 ? e.wv : l.wv), l !== void 0 && l !== e) {
		if (l.e) throw l.v;
		return l.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function Oi(e, t, r) {
	var i = oi(e), a = i.deps;
	i.dv === null || a !== null && n.call(a, t) || (i.deps = a === null ? [t] : [...a, t], i.dv.push(r));
}
function ki(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) Ci(t, e), t.f & 2 && !(t.f & 512) && (ht(t), ki(t));
}
function Ai(e) {
	var t = e.wv > Nr ? void 0 : j?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (j ?? bt()).derived_cache, i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? M?.get(n), o = a === void 0 ? (n.f & ie) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
	a ??= {
		v: n.v,
		wv: n.wv,
		e: (n.f & re) !== 0,
		assigned: (n.f & ie) !== 0
	};
	for (var d = 0; l && d < u; d++) {
		var f = ji(c[d]);
		l = s === null ? f <= a.wv : f === s[d];
	}
	return l ? i = a : (dt(n), i = Fr, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function ji(e) {
	return (Ai(e) ?? M?.get(e) ?? e).wv;
}
function Mi(e) {
	var t = Ir;
	try {
		return Ir = !0, e();
	} finally {
		Ir = t;
	}
}
function Ni(e) {
	if (!(typeof e != "object" || !e || e instanceof EventTarget)) {
		if (ae in e) Pi(e);
		else if (!Array.isArray(e)) for (let t in e) {
			let n = e[t];
			typeof n == "object" && n && ae in n && Pi(n);
		}
	}
}
function Pi(e, t = new Set()) {
	if (typeof e == "object" && e && !(e instanceof EventTarget) && !t.has(e)) {
		t.add(e), e instanceof Date && e.getTime();
		for (let n in e) try {
			Pi(e[n], t);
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
function Fi(e) {
	return e.endsWith("capture") && e !== "gotpointercapture" && e !== "lostpointercapture";
}
var Ii = [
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
function Li(e) {
	return Ii.includes(e);
}
var Ri = "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split("."), zi = {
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
function Bi(e) {
	return e = e.toLowerCase(), zi[e] ?? e;
}
[...Ri];
var Vi = ["touchstart", "touchmove"];
function Hi(e) {
	return Vi.includes(e);
}
// node_modules/svelte/src/internal/client/dom/elements/events.js
var Ui = Symbol("events"), Wi = Symbol("propagation stopped at"), Gi = new Set(), Ki = new Set();
function qi(e, t, n, r = {}) {
	var i = it != null;
	function a(...e) {
		if (i) return Ar(() => n?.apply(this, e));
		var a = e[0];
		if (r.capture || ea.call(t, a), r.capture || a[Wi] !== t) return Ar(() => n?.call(this, a));
	}
	return Gn(t, e, a, r), a;
}
function Ji(e, t, n, r, i) {
	var a = {
		capture: r,
		passive: i
	}, o = qi(e, t, n, a);
	it == null && (t === document.body || t === window || t === document || t instanceof HTMLMediaElement) && rr(() => {
		Kn(t, e, o, a);
	});
}
function G(e, t, n) {
	(t[Ui] ??= {})[e] = n;
}
function Yi(e) {
	for (var t = 0; t < e.length; t++) Gi.add(e[t]);
	for (var n of Ki) n(e);
}
var Xi = new Map();
function Zi(e) {
	var t = new Set(), n = (n) => {
		for (var r = 0; r < n.length; r++) {
			var i = n[r];
			if (!t.has(i)) {
				t.add(i);
				var a = Hi(i);
				for (let t of [e, document]) {
					var o = Xi.get(t);
					o === void 0 && (o = new Map(), Xi.set(t, o));
					var s = o.get(i);
					s === void 0 ? (t.addEventListener(i, ea, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
				}
			}
		}
	};
	return n(r(Gi)), Ki.add(n), () => {
		for (var r of t) for (let t of [e, document]) {
			var i = Xi.get(t), a = i.get(r);
			--a == 0 ? (t.removeEventListener(r, ea), i.delete(r), i.size === 0 && Xi.delete(t)) : i.set(r, a);
		}
		Ki.delete(n);
	};
}
var Qi = null, $i = !1;
function ea(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[Wi] === t)) {
		n || delete e[Wi];
		var r = t.ownerDocument, a = e.type, o = e.composedPath?.() || [], s = o[0] || e.target;
		Qi = e, $i || ($i = !0, setTimeout(() => {
			$i = !1, Qi = null;
		}));
		var c = 0, l = Qi === e && e[Ui];
		if (l) {
			var u = o.indexOf(l);
			if (u !== -1 && (t === document || t === window)) {
				e[Ui] = t;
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
			var f = V, p = H;
			Lr(null), Rr(null);
			try {
				for (var m, h = []; s !== null && s !== t;) {
					try {
						var g = s[Ui]?.[a];
						g == null || s.disabled && e.target !== s || g.call(s, e);
					} catch (e) {
						m ? h.push(e) : m = e;
					}
					if (e.cancelBubble) {
						n || (e[Wi] = t);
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
				s = null, e[Ui] = t, delete e.currentTarget, Lr(f), Rr(p);
			}
		}
	}
}
// node_modules/svelte/src/internal/client/dom/reconciler.js
var ta = globalThis?.window?.trustedTypes && globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
function na(e) {
	return ta?.createHTML(e) ?? e;
}
function ra(e) {
	var t = yn("template");
	return Un(t, na(e.replaceAll("<!>", "<!---->"))), t.content;
}
// node_modules/svelte/src/internal/client/dom/template.js
function ia(e, t) {
	var n = H;
	n.nodes === null && (n.nodes = {
		start: e,
		end: t,
		a: null,
		t: null
	});
}
function K(e, t) {
	var n = !!(t & 1), r, i = !e.startsWith("<!>");
	return () => {
		if (E) return ia(D, null), D;
		r === void 0 && (r = ra(i ? e : "<!>" + e), n || (r = hn(r)));
		var t = Wn(r, !0);
		return n ? ia(hn(t), Dn(t)) : ia(t, t), t;
	};
}
function aa(e = "") {
	if (!E) {
		var t = fn(e + "");
		return ia(t, t), t;
	}
	var n = D;
	return Tn(n) === 3 ? Cn(n) : (An(n, n = pn()), Se(n)), ia(n, n), n;
}
function oa() {
	if (E) return ia(D, null), D;
	var e = bn(), t = xn(""), n = mn();
	return kn(e, t), kn(e, n), ia(t, n), e;
}
function q(e, t) {
	if (E) {
		var n = H;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = D), Ce();
	} else e !== null && An(e, t);
}
// node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var sa = S | C, ca = class {
	parent;
	is_pending = !1;
	transform_error;
	#e;
	#t = E ? D : null;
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
			var t = H;
			t.b = this, t.f |= 128, n(e);
		}, this.parent = H.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = ur(() => {
			if (E) {
				let e = Ee(this.#t);
				if (Ce(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, sa), E && (this.#e = D);
	}
	#u() {
		var e = E;
		try {
			this.#a = fr(() => this.#r(this.#e));
		} catch (t) {
			e && xe(!0), this.error(t);
		}
	}
	#d(e) {
		let t = this.#n.failed, { reset: n, invoke_onerror: r } = this.#f(e);
		qe(r), t && (this.#s = fr(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? be() : (t = !0, n && Ve(), this.#s !== null && yr(this.#s, () => {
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
					Qn(e, this.#i && this.#i.parent);
				}
			}
		};
	}
	#p() {
		return (this.#i.f & (y | x)) !== 0;
	}
	#m() {
		try {
			this.local_pending_count = 0, this.#a = fr(() => {
				this.#r(this.#e);
			}), Nt.ensure();
		} catch (e) {
			this.error(e);
		}
	}
	defer_effect(e) {
		this.#l.push(e);
	}
	#h(e) {
		var t = H, n = V, r = Qe;
		Rr(this.#i), Lr(this.#i), $e(this.#i.ctx);
		try {
			return Nt.ensure(), e();
		} finally {
			Rr(t), Lr(n), $e(r);
		}
	}
	is_ready(e) {
		return e.is_boundary_ready(this.#a);
	}
	reveal() {
		if (this.is_pending = !1, this.#o && yr(this.#o, () => {
			this.#o = null;
		}), this.#c) try {
			An(this.#e, this.#c), this.#c = null;
		} finally {}
	}
	queue_effects(e) {
		for (let t of this.#l) Xe(t, g), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(e) {
		throw e;
	}
};
function J(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[de] ??= Fn(e)) && (e[de] = n, Pn(e, `${n}`));
}
function la(e, t) {
	return ua(e, t);
}
function ua(e, t) {
	return da(e, t);
}
function da(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s, renderer: c }) {
	var l = void 0, u = sr(() => {
		var o = n ?? kn(t, mn());
		new ca(o, { pending: () => {} }, (t) => {
			et({});
			var n = Qe;
			if (a && (n.c = a), i && (r.$$events = i), E && ia(t, null), l = e(t, r) || nt(), E && (H.nodes.end = D, D === null || Tn(D) !== 8 || Fn(D) !== "]")) throw ve(), me;
			tt();
		}, s);
		var u = c ? null : Zi(t);
		return () => {
			if (u?.(), o !== n) {
				var e = On(o);
				e && Nn(e, o);
			}
		};
	});
	return fa.set(l, u), l;
}
var fa = new WeakMap(), pa = class {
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
			if (n) xr(n), this.#r.delete(t);
			else {
				var r = this.#n.get(t);
				r && (xr(r.effect), this.#t.set(t, r.effect), this.#n.delete(t), Mn(Dn(r.fragment)), An(this.anchor, r.fragment), n = r.effect, n.f &= ~ee);
			}
			this.#s(e);
			for (let [e, r] of this.#t) {
				if (e === t || this.#r.has(e)) continue;
				let i = () => {
					if (Array.from(this.#e.values()).includes(e)) {
						var t = bn();
						Cr(r, t), kn(t, mn()), this.#n.set(e, {
							effect: r,
							fragment: t
						});
					} else gr(r);
					this.#r.delete(e), this.#t.delete(e);
				};
				this.#i || !n ? (this.#r.add(e), yr(r, i, !1)) : i();
			}
		} finally {}
	};
	#s = (e) => {
		for (let t of this.#e.keys()) t !== e && t.linked || this.#e.delete(t);
		let t = Array.from(this.#e.values());
		for (let [e, n] of this.#n) t.includes(e) || (gr(n.effect), this.#n.delete(e));
	};
	ensure(e, t) {
		var n = A, r = vn();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = bn(), a = mn();
				kn(i, a);
				var o = fr(() => t(a));
				o.f |= ee, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, fr(() => t(this.anchor)));
		}
		if (this.#e.set(n, e), r) {
			for (let [t, r] of this.#t) t === e ? n.unskip_effect(r) : n.skip_effect(r);
			for (let [t, r] of this.#n) t === e ? n.unskip_effect(r.effect) : n.skip_effect(r.effect);
			n.oncommit(this.#o), n.ondiscard(this.#s);
		} else E && (this.anchor = D), this.#o(n);
	}
};
// node_modules/svelte/src/internal/client/dom/blocks/if.js
function Y(e, t, n = !1) {
	var r;
	E && (r = D, Ce());
	var i = new pa(e), a = n ? S : 0;
	function o(e, t) {
		if (E) {
			var n = Ee(r);
			if (e !== parseInt(n.substring(1))) {
				var a = Te();
				Se(a), i.anchor = a, xe(!1), i.ensure(e, t), xe(!0);
				return;
			}
		}
		i.ensure(e, t);
	}
	ur(() => {
		var e = !1;
		t((t, n = 0) => {
			e = !0, o(n, t);
		}), e || o(-1, null);
	}, a);
}
// node_modules/svelte/src/internal/client/dom/blocks/key.js
var ma = Symbol("NaN");
function ha(e, t, n) {
	E && Ce();
	var r = new pa(e), i = !rt();
	ur(() => {
		var e = t();
		e !== e && (e = ma), i && typeof e == "object" && e && (e = {}), r.ensure(e, n);
	});
}
// node_modules/clsx/dist/clsx.mjs
function ga(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = ga(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
function _a() {
	for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = ga(e)) && (r && (r += " "), r += t);
	return r;
}
// node_modules/svelte/src/internal/shared/attributes.js
function va(e) {
	return typeof e == "object" ? _a(e) : e ?? "";
}
var ya = [..." 	\n\r\f\xA0\v﻿"];
function ba(e, t, n) {
	var r = e == null ? "" : "" + e;
	if (t && (r = r ? r + " " + t : t), n) {
		for (var i of Object.keys(n)) if (n[i]) r = r ? r + " " + i : i;
		else if (r.length) for (var a = i.length, o = 0; (o = r.indexOf(i, o)) >= 0;) {
			var s = o + a;
			(o === 0 || ya.includes(r[o - 1])) && (s === r.length || ya.includes(r[s])) ? r = (o === 0 ? "" : r.substring(0, o)) + r.substring(s + 1) : o = s;
		}
	}
	return r === "" ? null : r;
}
function xa(e, t = !1) {
	var n = t ? " !important;" : ";", r = "";
	for (var i of Object.keys(e)) {
		var a = e[i];
		a != null && a !== "" && (r += " " + i + ": " + a + n);
	}
	return r;
}
function Sa(e) {
	return e[0] !== "-" || e[1] !== "-" ? e.toLowerCase() : e;
}
function Ca(e, t) {
	if (t) {
		var n = "", r, i;
		if (Array.isArray(t) ? (r = t[0], i = t[1]) : r = t, e) {
			e = String(e).replaceAll(/\/\*.*?\*\//g, "").trim();
			var a = !1, o = 0, s = !1, c = [];
			r && c.push(...Object.keys(r).map(Sa)), i && c.push(...Object.keys(i).map(Sa));
			var l = 0, u = -1;
			let t = e.length;
			for (var d = 0; d < t; d++) {
				var f = e[d];
				if (s ? f === "/" && e[d - 1] === "*" && (s = !1) : a ? a === f && (a = !1) : f === "/" && e[d + 1] === "*" ? s = !0 : f === "\"" || f === "'" ? a = f : f === "(" ? o++ : f === ")" && o--, !s && a === !1 && o === 0) {
					if (f === ":" && u === -1) u = d;
					else if (f === ";" || d === t - 1) {
						if (u !== -1) {
							var p = Sa(e.substring(l, u).trim());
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
		return r && (n += xa(r)), i && (n += xa(i, !0)), n = n.trim(), n === "" ? null : n;
	}
	return e == null ? null : String(e);
}
// node_modules/svelte/src/internal/client/dom/blocks/each.js
function wa(e, t) {
	return t;
}
function Ta(e, t, n) {
	for (var i = [], a = t.length, o, s = 0; s < a; s++) {
		let n = t[s];
		yr(n, () => {
			if (o) {
				if (o.pending.delete(n), o.done.add(n), o.pending.size === 0) {
					var t = e.outrogroups;
					Da(e, r(o.done)), t.delete(o), t.size === 0 && (e.outrogroups = null);
				}
			} else i.push(n);
		}, !1);
	}
	if (i.length === a) {
		var c = n !== null && e.pending.size === 0;
		if (c) {
			var l = n, u = On(l);
			_n(u), kn(u, l), e.items.clear();
		}
		Da(e, t, !c);
	} else {
		o = {
			pending: new Set(t),
			done: new Set(i)
		};
		for (let e of i) o.pending.delete(e);
		(e.outrogroups ??= new Set()).add(o);
	}
}
function Ea(e) {
	var t = new Set();
	for (let n of e.pending.values()) for (let r of n) t.add(e.items.get(r).e);
	return t;
}
function Da(e, t, n = !0) {
	for (var r = e.pending.size > 0 ? Ea(e) : void 0, i = 0; i < t.length; i++) {
		var a = t[i];
		r?.has(a) ? (a.f |= ee, Cr(a, bn()), a !== e.effect.last && (Ia(e, a.prev, a.next), Ia(e, e.effect.last, a), Ia(e, a, null))) : gr(t[i], n);
	}
}
function Oa(e, t) {
	if (e.outrogroups !== null) {
		for (let n of e.outrogroups) if (n.pending.has(t) || n.done.has(t)) return !0;
	}
	return !1;
}
var ka = new WeakMap(), Aa = {};
function ja() {
	var e = ka.get(it ?? Aa);
	if (e) return e;
	var t = mn();
	return ka.set(it ?? Aa, t), t;
}
function X(t, n, i, a, o, s = null) {
	var c = t, l = new Map();
	if (n & 4) {
		var u = t;
		c = E ? Se(hn(u)) : kn(u, mn());
	}
	E && Ce();
	var d = null, f = lt(() => {
		var t = i();
		return e(t) ? t : t == null ? [] : r(t);
	}), p = new Map(), m = !0;
	function h(e) {
		if (!(v.effect.f & 16384)) {
			try {
				v.pending.delete(e);
				var t = W(f);
				v.fallback = d, Na(v, t, c, n, a), d !== null && (t.length === 0 ? d.f & 33554432 ? (d.f ^= ee, Fa(d, null, c)) : xr(d) : yr(d, () => {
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
				e ??= Ea(v), !e.has(t) && !Oa(v, t) && gr(t);
			}
			t = n;
		}
	}
	var v = {
		effect: ur(() => {
			var e = W(f), t = e.length;
			let r = !1;
			E && Ee(c) === "[!" != (t === 0) && (c = Te(), Se(c), xe(!1), r = !0);
			for (var u = new Set(), _ = A, v = vn(), y = 0; y < t; y += 1) {
				E && Tn(D) === 8 && Fn(D) === "]" && (c = D, r = !0, xe(!1));
				var b = e[y], x = a(b, y), S = m ? null : l.get(x);
				S ? (S.v && Qt(S.v, b), S.i && Qt(S.i, y), v && _.unskip_effect(S.e)) : (S = Pa(l, m ? c : ja(), b, x, y, o, n, i), m || (S.e.f |= ee, v && _.unskip_new_effect(S.e)), l.set(x, S)), u.add(x);
			}
			if (t === 0 && s && !d && (m ? d = fr(() => s(c)) : (d = fr(() => s(ja())), d.f |= ee, v && _.unskip_new_effect(d))), v && d !== null && (t === 0 ? _.unskip_effect(d) : _.skip_effect(d)), t > u.size && je("", "", ""), E && t > 0 && Se(Te()), !m) {
				if (p.set(_, u), v) {
					for (let [e, t] of l) u.has(e) || _.skip_effect(t.e);
					_.oncommit(h), _.ondiscard(g);
				} else h(_);
			}
			r && xe(!0), W(f);
		}),
		flags: n,
		items: l,
		pending: p,
		outrogroups: null,
		fallback: d
	};
	m = !1, E && (c = D);
}
function Ma(e) {
	for (; e !== null && !(e.f & 32);) e = e.next;
	return e;
}
function Na(e, t, n, i, a) {
	var o = !!(i & 8), s = t.length, c = e.items, l = Ma(e.effect.first), u, d = null, f, p = [], m = [], h, g, _, v;
	if (o) for (v = 0; v < s; v += 1) h = t[v], g = a(h, v), _ = c.get(g).e, _.f & 33554432 || (_.nodes?.a?.measure(), (f ??= new Set()).add(_));
	for (v = 0; v < s; v += 1) {
		if (h = t[v], g = a(h, v), _ = c.get(g).e, e.outrogroups !== null) for (let t of e.outrogroups) t.pending.delete(_), t.done.delete(_);
		if (_.f & 8192 && (xr(_), o && (_.nodes?.a?.unfix(), (f ??= new Set()).delete(_))), _.f & 33554432) {
			if (_.f ^= ee, _ === l) Fa(_, null, n);
			else {
				var y = d ? d.next : l;
				_ === e.effect.last && (e.effect.last = _.prev), _.prev && (_.prev.next = _.next), _.next && (_.next.prev = _.prev), Ia(e, d, _), Ia(e, _, y), Fa(_, y, n), d = _, p = [], m = [], l = Ma(d.next);
				continue;
			}
		}
		if (_ !== l) {
			if (u !== void 0 && u.has(_)) {
				if (p.length < m.length) {
					var b = m[0], x;
					d = b.prev;
					var S = p[0], C = p[p.length - 1];
					for (x = 0; x < p.length; x += 1) Fa(p[x], b, n);
					for (x = 0; x < m.length; x += 1) u.delete(m[x]);
					Ia(e, S.prev, C.next), Ia(e, d, S), Ia(e, C, b), l = b, d = C, --v, p = [], m = [];
				} else u.delete(_), Fa(_, l, n), Ia(e, _.prev, _.next), Ia(e, _, d === null ? e.effect.first : d.next), Ia(e, d, _), d = _;
				continue;
			}
			for (p = [], m = []; l !== null && l !== _;) (u ??= new Set()).add(l), m.push(l), l = Ma(l.next);
			if (l === null) continue;
		}
		_.f & 33554432 || p.push(_), d = _, l = Ma(_.next);
	}
	if (e.outrogroups !== null) {
		for (let t of e.outrogroups) t.pending.size === 0 && (Da(e, r(t.done)), e.outrogroups?.delete(t));
		e.outrogroups.size === 0 && (e.outrogroups = null);
	}
	if (l !== null || u !== void 0) {
		var w = [];
		if (u !== void 0) for (_ of u) _.f & 8192 || w.push(_);
		for (; l !== null;) !(l.f & 8192) && l !== e.fallback && w.push(l), l = Ma(l.next);
		var te = w.length;
		if (te > 0) {
			var ne = i & 4 && s === 0 ? n : null;
			if (o) {
				for (v = 0; v < te; v += 1) {
					var re = w[v].nodes?.a;
					re?.measure(), re?.capture_size();
				}
				for (v = 0; v < te; v += 1) w[v].nodes?.a?.set_position();
				for (v = 0; v < te; v += 1) w[v].nodes?.a?.set_transform();
			}
			Ta(e, w, ne);
		}
	}
	o && qe(() => {
		if (f !== void 0) for (_ of f) _.nodes?.a?.apply();
	});
}
function Pa(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? Jt(n) : Yt(n, !1, !1) : null, l = o & 2 ? Jt(i) : null;
	return {
		v: c,
		i: l,
		e: fr(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function Fa(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 33554432) ? t.nodes.start : n; r !== null;) {
		var o = gn(r);
		if (An(a, r), r === i) return;
		r = o;
	}
}
function Ia(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
// node_modules/svelte/src/internal/client/dom/blocks/html.js
function La(e, t, n = !1, r = !1, i = !1, a = !1, o) {
	var s = e, c = "";
	if (n) {
		var l = e;
		E && (s = Se(hn(l)));
	}
	B(() => {
		var e = H;
		if (c === (c = t() ?? "")) E && Ce();
		else if (n && !E) e.nodes = null, Un(l, c), c !== "" && ia(hn(l), Dn(l));
		else if (e.nodes !== null && (_r(e.nodes.start, e.nodes.end), e.nodes = null), c !== "") {
			if (E) {
				Fn(D);
				for (var a = Ce(), o = a; a !== null && (Tn(a) !== 8 || Fn(a) !== "");) o = a, a = gn(a);
				if (a === null) throw ve(), me;
				ia(D, o), s = Se(a);
			} else {
				var u = yn(r ? "svg" : i ? "math" : "template", r ? he : i ? ge : void 0);
				Un(u, c);
				var d = r || i ? u : u.content;
				if (ia(hn(d), Dn(d)), r || i) for (; hn(d);) An(s, hn(d));
				else An(s, d);
			}
		}
	});
}
// node_modules/svelte/src/internal/client/dom/elements/actions.js
function Ra(e, t, n) {
	cr(() => {
		var r = Mi(() => t(e, n?.()) || {});
		if (n && r?.update) {
			var i = !1, a = {};
			lr(() => {
				var e = n();
				Ni(e), i && Oe(a, e) && (a = e, r.update(e));
			}), i = !0;
		}
		if (r?.destroy) return () => r.destroy();
	});
}
// node_modules/svelte/src/internal/client/dom/elements/attachments.js
function za(e, t) {
	var n = void 0, r;
	dr(() => {
		n !== (n = t()) && (r &&= (gr(r), null), n && (r = fr(() => {
			cr(() => n(e));
		})));
	});
}
// node_modules/svelte/src/internal/client/dom/elements/class.js
function Ba(e, t, n, r, i, a) {
	var o = e[le];
	if (E || o !== n || o === void 0) {
		var s = ba(n, r, a);
		E && s === Bn(e, "class") || (s == null ? Vn(e, "class") : t ? e.className = s : Sn(e, "class", s)), e[le] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && Xn(e, c, l);
	}
	return a;
}
// node_modules/svelte/src/internal/client/dom/elements/style.js
function Va(e, t = {}, n, r) {
	for (var i in n) {
		var a = n[i];
		t[i] !== a && (n[i] == null ? Jn(e, i) : qn(e, i, a, r));
	}
}
function Ha(e, t, n, r) {
	var i = e[ue];
	if (E || i !== t) {
		var a = Ca(t, r);
		E && a === Bn(e, "style") || (a == null ? Vn(e, "style") : Yn(e, a)), e[ue] = t;
	} else r && (Array.isArray(r) ? (Va(e, n?.[0], r[0]), Va(e, n?.[1], r[1], "important")) : Va(e, n, r));
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/select.js
function Ua(e, t) {
	t ? Hn(e, "selected") || Sn(e, "selected", "") : Vn(e, "selected");
}
function Wa(e, t) {
	var n = !("__defaultValue" in e);
	(n || e.__defaultValue !== t) && (e.__defaultValue = t, Ga(e, !n || "__value" in e));
}
function Ga(t, n) {
	var r = t.__defaultValue, i = t.multiple, a = i ? r ?? [] : null;
	if (!i || e(a)) {
		var o = t.selectedIndex, s = n && i ? new Set(t.selectedOptions) : null;
		for (var c of t.options) {
			var l = Ya(c);
			Ua(c, i ? a.includes(l) : sn(l, r));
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
function Ka(t, n, r = !1) {
	if (t.multiple) {
		if (n == null) return;
		if (!e(n)) return ye();
		for (var i of t.options) i.selected = n.includes(Ya(i));
	} else {
		for (i of t.options) if (sn(Ya(i), n)) {
			i.selected = !0;
			return;
		}
		r && n === void 0 || (t.selectedIndex = -1);
	}
}
function qa(e) {
	var t = new MutationObserver((t) => {
		t.every(Xa) || ("__defaultValue" in e && Ga(e, !1), "__value" in e && Ka(e, e.__value));
	});
	t.observe(e, {
		childList: !0,
		subtree: !0,
		attributes: !0,
		attributeFilter: ["value"]
	}), rr(() => {
		t.disconnect();
	});
}
function Ja(e, t, n = t) {
	var r = new WeakSet(), i = !0;
	jr(e, "change", (t) => {
		var i = t ? "[selected]" : ":checked", a;
		if (e.multiple) a = [].map.call(e.querySelectorAll(i), Ya);
		else {
			var o = e.querySelector(i) ?? e.querySelector("option:not([disabled])");
			a = o && Ya(o);
		}
		n(a), e.__value = a, A !== null && r.add(A);
	}), cr(() => {
		var a = t();
		if (!(e === document.activeElement && r.has(N))) {
			if (Ka(e, a, i), i && a === void 0) {
				var o = e.querySelector(":checked");
				o !== null && (a = Ya(o), n(a));
			}
			e.__value = a, i = !1;
		}
	});
}
function Ya(e) {
	return "__value" in e ? e.__value : e.value;
}
function Xa(e) {
	if (e.target.closest("selectedcontent") !== null) return !0;
	if (e.type === "childList") {
		var t = [...e.addedNodes, ...e.removedNodes];
		return t.length > 0 && t.every((e) => e.nodeName === "SELECTEDCONTENT");
	}
	return !1;
}
// node_modules/svelte/src/internal/client/dom/elements/attributes.js
var Za = Symbol("class"), Qa = Symbol("style"), $a = Symbol("is custom element"), eo = Symbol("is html"), to = pe ? "link" : "LINK", no = pe ? "input" : "INPUT", ro = pe ? "option" : "OPTION", io = pe ? "select" : "SELECT";
function ao(e) {
	if (E) {
		var t = !1, n = () => {
			if (!t) {
				if (t = !0, Hn(e, "value")) {
					var n = e.value;
					Z(e, "value", null), e.value = n;
				}
				if (Hn(e, "checked")) {
					var r = e.checked;
					Z(e, "checked", null), e.checked = r;
				}
			}
		};
		e[fe] = n, qe(n), Or();
	}
}
function oo(e, t) {
	var n = uo(e);
	n.value === (n.value = t ?? void 0) || it == null && typeof t == "string" && e.value === t || In(e, t);
}
function so(e, t) {
	var n = uo(e);
	n.checked !== (n.checked = t ?? void 0) && Ln(e, t);
}
function Z(e, t, n, r) {
	var i = uo(e);
	if (!(E && (i[t] = Bn(e, t), t === "src" || t === "srcset" || t === "href" && En(e) === to))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? Vn(e, t) : typeof n != "string" && po(e).has(t) ? e[t] = n : (!E || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && Sn(e, t, n));
	}
}
function co(e, t, n, r, i = !1, a = !1) {
	E && i && En(e) === no && ("defaultValue" in n || "defaultChecked" in n || ao(e));
	var o = uo(e), s = o[$a], c = !o[eo];
	let l = E && s;
	l && xe(!1);
	var u = t || {}, d = En(e) === ro, f = En(e) === io;
	try {
		for (var p in t) !(p in n) && p[0] + p[1] !== "$$" && (n[p] = null);
		n.class ? n.class = va(n.class) : (r || n[Za]) && (n.class = null), n[Qa] && (n.style ??= null);
		var m = po(e);
		if (it == null && En(e) === no && "type" in n && ("value" in n || "__value" in n)) {
			var h = n.type;
			(h !== u.type || h === void 0 && e.hasAttribute("type")) && (u.type = h, Z(e, "type", h, a));
		}
		for (let i in n) {
			let l = n[i];
			if (d && i === "value" && l == null) e.value = e.__value = "", u[i] = l;
			else if (i === "class") Ba(e, it == null && e.namespaceURI === "http://www.w3.org/1999/xhtml", l, r, t?.[Za], n[Za]), u[i] = l, u[Za] = n[Za];
			else if (i === "style") Ha(e, l, t?.[Qa], n[Qa]), u[i] = l, u[Qa] = n[Qa];
			else {
				var g = u[i];
				if (l !== g || l === void 0 && Hn(e, i)) {
					u[i] = l;
					var _ = i[0] + i[1];
					if (_ !== "$$" && !(_ !== "on" && i.length > 2 && _.toLowerCase() === "on")) {
						if (_ === "on") {
							let t = {}, n = "$$" + i, r = i.slice(2);
							var v = it == null && Li(r);
							if (Fi(r) && (r = r.slice(0, -7), t.capture = !0), !v && g) {
								if (l != null) continue;
								Kn(e, r, u[n], t), u[n] = null;
							}
							if (v) G(r, e, l), Yi([r]);
							else if (l != null) {
								function a(...e) {
									u[i].apply(this, e);
								}
								u[n] = qi(r, e, a, t);
							}
						} else if (i === "style") Z(e, i, l);
						else if (i === "autofocus") it == null ? Tr(e, !!l) : l ? Sn(e, i, l) : Vn(e, i);
						else if (!s && (i === "__value" || i === "value" && l != null)) e.__value = l, (g == null || it != null || typeof l != "string" || e.value !== l) && In(e, l);
						else if (i === "selected" && d) Ua(e, l);
						else {
							var y = i;
							c || (y = Bi(y));
							var b = y === "defaultValue" || y === "defaultChecked";
							if (f && y === "defaultValue") continue;
							if (l == null && !s && !b) {
								if (o[i] = null, (y === "value" || y === "checked") && it == null) {
									let n = e, r = t === void 0;
									if (y === "value") {
										let e = n.defaultValue;
										Vn(n, y), Rn(n, e), In(n, n.__value = r ? e : null);
									} else {
										let e = n.defaultChecked;
										Vn(n, y), zn(n, e), Ln(n, r ? e : !1);
									}
								} else Vn(e, i), y === "value" && (e.__value = null);
							} else b && it != null ? (y === "defaultValue" ? Rn(e, l) : zn(e, l), y in o && (o[y] = T)) : b || (s || typeof l != "string") && m.has(y) ? (e[y] = l, y in o && (o[y] = T)) : (it != null || typeof l != "function") && Z(e, y, l, a);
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
function lo(e, t, n = [], r = [], i = [], a, o = !1, s = !1) {
	at(i, n, r, (n) => {
		var r = void 0, i = {}, c = En(e) === io, l = !1;
		if (dr(() => {
			var u = t(...n.map(W)), d = co(e, r, u, a, o, s);
			if (l && c) {
				var f = e;
				"defaultValue" in u && Wa(f, u.defaultValue), "value" in u && Ka(f, u.value);
			}
			for (let e of Object.getOwnPropertySymbols(i)) u[e] || gr(i[e]);
			for (let t of Object.getOwnPropertySymbols(u)) {
				var p = u[t];
				t.description !== "@attach" || r && p === r[t] || (i[t] && gr(i[t]), i[t] = fr(() => za(e, () => p))), d[t] = p;
			}
			r = d;
		}), c) {
			var u = e;
			cr(() => {
				var e = r;
				"defaultValue" in e && Wa(u, e.defaultValue), Ka(u, e.value, !0), qa(u);
			});
		}
		l = !0;
	});
}
function uo(e) {
	return e[ce] ??= {
		[$a]: En(e).includes("-"),
		[eo]: it == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
}
var fo = new Map();
function po(e) {
	var t = Bn(e, "is"), n = t || En(e), r = fo.get(n);
	if (r) return r;
	r = new Set(), customElements && (t || n.includes("-")) && !customElements.get(t || n.toLowerCase()) || fo.set(n, r);
	for (var i, a = e, s = Element.prototype; s !== a;) {
		for (var c in i = o(a)) i[c].set && c !== "innerHTML" && c !== "textContent" && c !== "innerText" && r.add(c);
		a = l(a);
	}
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/input.js
function mo(e, t, n = t) {
	var r = new WeakSet();
	jr(e, "input", async (i) => {
		var a = i ? e.defaultValue : e.value;
		if (a = vo(e) ? yo(a) : a, n(a), A !== null && r.add(A), await Di(), a !== (a = t())) {
			var o = e.selectionStart, s = e.selectionEnd, c = e.value.length;
			if (e.value = a ?? "", s !== null) {
				var l = e.value.length;
				o === s && s === c && l > c ? (e.selectionStart = l, e.selectionEnd = l) : (e.selectionStart = o, e.selectionEnd = Math.min(s, l));
			}
		}
	}), (E && e.defaultValue !== e.value || Mi(t) == null && e.value) && (n(vo(e) ? yo(e.value) : e.value), A !== null && r.add(A)), lr(() => {
		var n = t();
		e === document.activeElement && r.has(N) || vo(e) && n === yo(e.value) || (e.type !== "date" || n || e.value) && n !== e.value && (e.value = n ?? "");
	});
}
var ho = new Set();
function go(e, t, n, r, i = r) {
	var a = n.getAttribute("type") === "checkbox", o = e;
	let s = !1;
	if (t !== null) for (var c of t) o = o[c] ??= [];
	o.push(n), jr(n, "change", () => {
		var e = n.__value;
		a && (e = _o(o, e, n.checked)), i(e);
	}, () => i(a ? [] : null)), lr(() => {
		var e = r();
		E && n.defaultChecked !== n.checked ? s = !0 : a ? (e ||= [], n.checked = e.includes(n.__value)) : n.checked = sn(n.__value, e);
	}), rr(() => {
		var e = o.indexOf(n);
		e !== -1 && o.splice(e, 1);
	}), ho.has(o) || (ho.add(o), qe(() => {
		o.sort((e, t) => e.compareDocumentPosition(t) === 4 ? -1 : 1), ho.delete(o);
	})), qe(() => {
		if (s) {
			var e = a ? _o(o, e, n.checked) : o.find((e) => e.checked)?.__value;
			i(e);
		}
	});
}
function _o(e, t, n) {
	for (var r = new Set(), i = 0; i < e.length; i += 1) e[i].checked && r.add(e[i].__value);
	return n || r.delete(t), Array.from(r);
}
function vo(e) {
	var t = e.type;
	return t === "number" || t === "range";
}
function yo(e) {
	return e === "" ? null : +e;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/this.js
function bo(e, t) {
	return e === t || e?.[ae] === t;
}
function xo(e = nt(), t, n, r) {
	var i = Qe.r, a = H;
	return cr(() => {
		var o, s;
		return lr(() => {
			o = s, s = r?.() || [], Mi(() => {
				bo(n(...s), e) || (t(e, ...s), o && bo(n(...o), e) && t(null, ...o));
			});
		}), () => {
			let r = a;
			for (; r !== i && r.parent !== null && r.parent.f & 33554432;) r = r.parent;
			let o = () => {
				s && bo(n(...s), e) && t(null, ...s);
			}, c = r.teardown;
			r.teardown = () => {
				o(), c?.();
			};
		};
	}), e;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/universal.js
function So(e, t, n, r, i) {
	var a = () => {
		r(n[e]);
	};
	n.addEventListener(t, a), i ? lr(() => {
		n[e] = i();
	}) : a(), (n === document.body || n === window || n === document) && rr(() => {
		n.removeEventListener(t, a);
	});
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/window.js
function Co(e, t) {
	kr(window, ["resize"], () => Ar(() => t(window[e])));
}
// node_modules/svelte/src/internal/client/reactivity/store.js
var wo = !1;
function To(e) {
	var t = wo;
	try {
		return wo = !1, [e(), wo];
	} finally {
		wo = t;
	}
}
// node_modules/svelte/src/internal/client/reactivity/props.js
function Eo(e, t, n, r) {
	var i = !0, o = !!(n & 8), s = !!(n & 16), c = r, l = !0, u = void 0, d = () => s && i ? (u ??= st(r), W(u)) : (l && (l = !1, c = s ? Mi(r) : r), c);
	let f;
	if (o) {
		var p = ae in e || se in e;
		f = a(e, t)?.set ?? (p && t in e ? (n) => e[t] = n : void 0);
	}
	var m, h = !1;
	o ? [m, h] = To(() => e[t]) : m = e[t], m === void 0 && r !== void 0 && (m = d(), f && (i && Le(t), f(m)));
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
	o && W(y);
	var b = H;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? W(y) : i && o ? an(e) : e;
			return F(y, n), v = !0, c !== void 0 && (c = n), e;
		}
		return Mr && v || b.f & 16384 ? y.v : W(y);
	});
}
// node_modules/svelte/src/index-client.js
function Do(e) {
	Qe === null && Ae("onMount"), ir(() => {
		let t = Mi(e);
		if (typeof t == "function") return t;
	});
}
// node_modules/svelte/src/internal/disclose-version.js
dn(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= new Set()).add("5");
// com.juanelojga.leads/ui/src/lib/design.ts
function Oo(e, t = "pana-icon pana-icon--sm") {
	return window.PanaIcons?.svg(e, t) ?? "";
}
function ko(e, [t, ...n]) {
	let r = window[t], i = r?.attach ?? r?.bind;
	typeof i == "function" ? i.call(r, e, ...n) : r === void 0 && console.warn(`[pana] ${t} is not loaded: add its component to panaTrick() in vite.config.ts`);
}
function Ao(e = "screen-heading") {
	(document.getElementById(e) ?? document.getElementById("screen-heading"))?.focus();
}
function jo(e, t) {
	let n = window.PanaMenu?.attach(e, [
		{ label: "Rename" },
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
// com.juanelojga.leads/ui/src/lib/Field.svelte
var Mo = K("<option> </option>"), No = K("<select></select>"), Po = K("<div class=\"pana-text-area\"><textarea></textarea></div>"), Fo = K("<input/>"), Io = K("<div><input/></div>"), Lo = K("<div> </div>"), Ro = K("<div class=\"pana-field\"><div class=\"pana-field__labels\"><label class=\"pana-field__label\"> </label></div> <div class=\"pana-field__control\"><!></div> <!></div>");
function Q(e, t) {
	et(t, !0);
	let n = Eo(t, "value", 15), r = Eo(t, "hint", 3, ""), i = Eo(t, "error", 3, ""), a = Eo(t, "kind", 3, "text"), o = Eo(t, "disabled", 3, !1), s = Eo(t, "placeholder", 3, ""), c = k(() => ({
		id: t.id,
		disabled: o(),
		"aria-invalid": i() ? !0 : void 0,
		"aria-describedby": i() || r() ? t.id + "-status" : void 0
	}));
	var l = Ro(), u = I(l), d = I(u), f = R(d, !0);
	O(u);
	var p = z(u, 2), m = I(p), h = (e) => {
		var r = No(), i = (e) => t.onchange?.(e.currentTarget.value);
		lo(r, () => ({
			...W(c),
			class: "pana-selector",
			onchange: i
		})), X(r, 21, () => t.options, wa, (e, t) => {
			var n = Mo(), r = R(n, !0), i = {};
			B(() => {
				J(r, W(t).label), i !== (i = W(t).value) && (n.value = (n.__value = i) ?? "");
			}), q(e, n);
		}), O(r), Ja(r, n), q(e, r);
	}, g = (e) => {
		var r = Po(), i = I(r);
		Er(i);
		var a = (e) => t.onchange?.(e.currentTarget.value);
		lo(i, () => ({
			...W(c),
			rows: "4",
			class: "pana-text-area__control",
			placeholder: s(),
			oninput: a
		})), O(r), mo(i, n), q(e, r);
	}, _ = (e) => {
		var r = Fo(), i = (e) => {
			n(String(e.currentTarget.checked)), t.onchange?.(n() ?? "");
		};
		lo(r, () => ({
			...W(c),
			type: "checkbox",
			class: "pana-checkbox",
			checked: n() === "true",
			onchange: i
		}), void 0, void 0, void 0, void 0, !0), q(e, r);
	}, v = (e) => {
		var r = Io();
		let o;
		var l = I(r), u = (e) => {
			n(e.currentTarget.value), t.onchange?.(n() ?? "");
		};
		lo(l, () => ({
			...W(c),
			class: "pana-text-input__input",
			type: a() === "number" ? "text" : a(),
			inputmode: a() === "number" ? "decimal" : void 0,
			placeholder: s(),
			value: n(),
			oninput: u
		}), void 0, void 0, void 0, void 0, !0), O(r), Ra(r, (e, t) => ko?.(e, t), () => ["PanaTextInput"]), B(() => o = Ba(r, 1, "pana-text-input", null, o, { "pana-text-input--error": !!i() })), q(e, r);
	};
	Y(m, (e) => {
		t.options ? e(h) : a() === "textarea" ? e(g, 1) : a() === "checkbox" ? e(_, 2) : e(v, -1);
	}), O(p);
	var y = z(p, 2), b = (e) => {
		var n = Lo();
		let a;
		var o = R(n, !0);
		B(() => {
			Z(n, "id", `${t.id ?? ""}-status`), a = Ba(n, 1, "pana-field__status", null, a, { "pana-field__status--error": !!i() }), Z(n, "role", i() ? "alert" : void 0), J(o, i() || r());
		}), q(e, n);
	};
	Y(y, (e) => {
		(i() || r()) && e(b);
	}), O(l), B(() => {
		Z(d, "for", t.id), J(f, t.label);
	}), q(e, l), tt();
}
// com.juanelojga.leads/ui/src/lib/Icon.svelte
function zo(e, t) {
	et(t, !0);
	let n = Eo(t, "class", 3, "pana-icon pana-icon--sm");
	var r = oa();
	La(L(r), () => Oo(t.name, n())), q(e, r), tt();
}
// com.juanelojga.leads/ui/src/lib/values.ts
var Bo = {
	text: "Text",
	number: "Number",
	link: "Link",
	email: "Email",
	date: "Date",
	choice: "Choice",
	checkbox: "Checkbox"
}, Vo = (e) => e.map((e) => ({
	value: e,
	label: e
})), Ho = Object.entries(Bo).map(([e, t]) => ({
	value: e,
	label: t
})), Uo = (e) => e.builtin === "domain" ? "text" : e.type === "link" ? "url" : e.type;
function Wo(e) {
	if (e.type === "choice") return [{
		label: "Empty",
		value: ""
	}, ...Vo(e.settings.choices ?? [])];
}
function Go(e) {
	return e.builtin === "domain" ? "Enter a domain like example.com." : e.type === "date" ? "Use YYYY-MM-DD." : e.type === "link" ? "Use a domain or an HTTP or HTTPS link." : "";
}
var Ko = (e) => /^https?:\/\//i.test(e) ? e : "", qo = new Intl.DateTimeFormat(void 0, { dateStyle: "medium" });
function Jo(e) {
	let t = new Date(e);
	return Number.isNaN(t.getTime()) ? e : qo.format(t);
}
function Yo(e, t) {
	return t === "checkbox" && e?.value ? e.value === "true" ? "True" : "False" : e?.value ?? "";
}
// node_modules/svelte/src/reactivity/map.js
var Xo = class extends Map {
	#e = new Map();
	#t = P(0);
	#n = P(0);
	#r = qr || -1;
	constructor(e) {
		if (super(), e) {
			for (var [t, n] of e) super.set(t, n);
			this.#n.v = super.size;
		}
	}
	#i(e) {
		return qr === this.#r ? P(e) : Jt(e);
	}
	has(e) {
		var t = this.#e, n = t.get(e);
		if (n === void 0) {
			if (super.has(e)) n = this.#i(0), t.set(e, n);
			else return W(this.#t), !1;
		}
		return W(n), !0;
	}
	forEach(e, t) {
		W(this.#t), super.forEach(e, t);
	}
	get(e) {
		var t = this.#e, n = t.get(e);
		if (n === void 0) {
			if (super.has(e)) n = this.#i(0), t.set(e, n);
			else {
				W(this.#t);
				return;
			}
		}
		return W(n), super.get(e);
	}
	getOrInsert(e, t) {
		return super.has(e) || this.set(e, t), this.get(e);
	}
	getOrInsertComputed(e, t) {
		return super.has(e) || (Xt(this.#t), this.set(e, t(e))), this.get(e);
	}
	set(e, t) {
		var n = this.#e.get(e), r = super.get(e), i = super.has(e);
		Xt(this.#t);
		var a = super.set(e, t);
		return i && r === t || (i ? n !== void 0 && tn(n) : Zt(this.#n, super.size), tn(this.#t)), a;
	}
	delete(e) {
		var t = this.#e, n = t.get(e);
		Xt(this.#t);
		var r = super.delete(e);
		return r && (n !== void 0 && (t.delete(e), Zt(n, -1)), Zt(this.#n, super.size), tn(this.#t)), r;
	}
	clear() {
		if (Xt(this.#t), super.size !== 0) {
			super.clear();
			var e = this.#e;
			Zt(this.#n, 0);
			for (var t of e.values()) Zt(t, -1);
			e.clear(), tn(this.#t);
		}
	}
	keys() {
		return W(this.#n), super.keys();
	}
	values() {
		return W(this.#t), super.values();
	}
	entries() {
		return W(this.#t), super.entries();
	}
	[Symbol.iterator]() {
		return this.entries();
	}
	get size() {
		return W(this.#n), super.size;
	}
}, Zo = Symbol("replace"), Qo = class extends URLSearchParams {
	#e = P(0);
	#t = es();
	#n = !1;
	#r() {
		if (!this.#t || this.#n) return;
		this.#n = !0;
		let e = super.toString();
		this.#t.search = e && `?${e}`, this.#n = !1;
	}
	[Zo](e) {
		if (!this.#n && e.toString() !== super.toString()) {
			Xt(this.#e), this.#n = !0;
			for (let e of [...super.keys()]) super.delete(e);
			for (let [t, n] of e) super.append(t, n);
			tn(this.#e), this.#n = !1;
		}
	}
	append(e, t) {
		Xt(this.#e), super.append(e, t), this.#r(), tn(this.#e);
	}
	delete(e, t) {
		Xt(this.#e);
		var n = super.has(e, t);
		super.delete(e, t), n && (this.#r(), tn(this.#e));
	}
	get(e) {
		return W(this.#e), super.get(e);
	}
	getAll(e) {
		return W(this.#e), super.getAll(e);
	}
	has(e, t) {
		return W(this.#e), super.has(e, t);
	}
	keys() {
		return W(this.#e), super.keys();
	}
	forEach(e, t) {
		W(this.#e), super.forEach(e, t);
	}
	set(e, t) {
		Xt(this.#e);
		var n = super.getAll(e);
		super.set(e, t);
		var r = super.getAll(e);
		(n.length !== r.length || n.some((e, t) => e !== r[t])) && (this.#r(), tn(this.#e));
	}
	sort() {
		Xt(this.#e), super.sort(), this.#r(), tn(this.#e);
	}
	toString() {
		return W(this.#e), super.toString();
	}
	values() {
		return W(this.#e), super.values();
	}
	entries() {
		return W(this.#e), super.entries();
	}
	[Symbol.iterator]() {
		return this.entries();
	}
	get size() {
		return W(this.#e), super.size;
	}
}, $o = null;
function es() {
	return $o;
}
// com.juanelojga.leads/ui/src/lib/api.ts
var ts = class extends Error {};
async function $(e) {
	let t = await e;
	if (t && t.ok === !1) throw new ts(t.error || "Something went wrong");
	return t;
}
function ns(e) {
	return {
		trickId: e.id,
		listTables: () => $(e.query("list_tables")),
		tableCreated: (t) => $(e.sendEvent("table_created", t)),
		getTable: (t) => $(e.query("get_table", t)),
		tableRenamed: (t) => $(e.sendEvent("table_renamed", t)),
		tableRemoved: (t) => $(e.sendEvent("table_removed", t)),
		columnAdded: (t) => $(e.sendEvent("column_added", t)),
		rowAdded: (t) => $(e.sendEvent("row_added", t)),
		listRows: (t) => $(e.query("list_rows", t)),
		getRow: (t) => $(e.query("get_row", t)),
		cellEdited: (t) => $(e.sendEvent("cell_edited", t)),
		rowsRemoved: (t) => $(e.sendEvent("rows_removed", t)),
		columnChanged: (t) => $(e.sendEvent("column_changed", t)),
		columnMoved: (t) => $(e.sendEvent("column_moved", t)),
		columnHidden: (t) => $(e.sendEvent("column_hidden", t)),
		columnRemoved: (t) => $(e.sendEvent("column_removed", t)),
		importStarted: (t) => $(e.sendEvent("import_started", t)),
		importChunkAdded: (t) => $(e.sendEvent("import_chunk_added", t)),
		importPreview: (t) => $(e.query("import_preview", t)),
		importFinished: (t) => $(e.sendEvent("import_finished", t)),
		companySearchStarted: (t) => $(e.sendEvent("company_search_started", t)),
		listRuns: (t) => $(e.query("list_runs", t)),
		runStopped: (t) => $(e.sendEvent("run_stopped", t)),
		runResumed: (t) => $(e.sendEvent("run_resumed", t))
	};
}
// com.juanelojga.leads/ui/src/lib/leads.svelte.ts
var rs = () => ({
	search: "",
	filters: [],
	sort: "",
	direction: "asc",
	offset: 0,
	columnsOpen: !1,
	selected: []
}), is = { screen: "tables" }, as = () => ({
	ok: !0,
	items: [],
	matching: 0,
	total: 0
}), os = (e, t) => e instanceof ts ? e.message : t, ss = (e, t = "row") => e.toLocaleString() + " " + t + (e === 1 ? "" : "s"), cs = {
	queued: "Queued",
	working: "Working",
	failed: "Failed",
	not_found: "Not found",
	empty: "Empty",
	done: "Done"
}, ls = class {
	#e = P(null);
	get decision() {
		return W(this.#e);
	}
	set decision(e) {
		F(this.#e, e);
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
	#t = P(an(is));
	get route() {
		return W(this.#t);
	}
	set route(e) {
		F(this.#t, e, !0);
	}
	#n = P(!1);
	get ready() {
		return W(this.#n);
	}
	set ready(e) {
		F(this.#n, e, !0);
	}
	#r = P("");
	get problem() {
		return W(this.#r);
	}
	set problem(e) {
		F(this.#r, e, !0);
	}
	#i = P("");
	get notice() {
		return W(this.#i);
	}
	set notice(e) {
		F(this.#i, e, !0);
	}
	#a = P("");
	get busy() {
		return W(this.#a);
	}
	set busy(e) {
		F(this.#a, e, !0);
	}
	#o = P(!1);
	get changing() {
		return W(this.#o);
	}
	set changing(e) {
		F(this.#o, e, !0);
	}
	#s = P([]);
	get tables() {
		return W(this.#s);
	}
	set tables(e) {
		F(this.#s, e);
	}
	#c = P(null);
	get table() {
		return W(this.#c);
	}
	set table(e) {
		F(this.#c, e);
	}
	#l = P([]);
	get columns() {
		return W(this.#l);
	}
	set columns(e) {
		F(this.#l, e);
	}
	#u = P(as());
	get page() {
		return W(this.#u);
	}
	set page(e) {
		F(this.#u, e);
	}
	#d = P(null);
	get row() {
		return W(this.#d);
	}
	set row(e) {
		F(this.#d, e);
	}
	#f = P([]);
	get runs() {
		return W(this.#f);
	}
	set runs(e) {
		F(this.#f, e);
	}
	#p = k(() => this.runs.find((e) => e.state === "running"));
	get running() {
		return W(this.#p);
	}
	set running(e) {
		F(this.#p, e);
	}
	#m = P(an(rs()));
	get view() {
		return W(this.#m);
	}
	set view(e) {
		F(this.#m, e, !0);
	}
	#h = P(an({
		create: {},
		columns: {},
		rows: {},
		edits: {},
		names: {}
	}));
	get drafts() {
		return W(this.#h);
	}
	set drafts(e) {
		F(this.#h, e, !0);
	}
	#g = 0;
	#_ = null;
	#v;
	#y = !0;
	#b;
	#x = new Xo();
	constructor(e) {
		this.api = e;
	}
	#S(e, t) {
		let n = JSON.stringify(t);
		return this.#x.get(e) !== n && (this.#x.set(e, n), !0);
	}
	#C() {
		let e = document.getElementById("grid"), t = {
			top: window.scrollY,
			gridTop: e?.scrollTop ?? 0,
			gridLeft: e?.scrollLeft ?? 0,
			focus: document.activeElement?.id ?? ""
		};
		history.replaceState({
			leads: Ue(this.route),
			position: t
		}, "");
	}
	async open(e, t = !1) {
		return t || this.#C(), history[t ? "replaceState" : "pushState"]({ leads: Ue(e) }, ""), this.#w(e);
	}
	#w(e, t) {
		return clearTimeout(this.#b), e.table !== this.route.table && (this.view = rs(), this.table = null, this.columns = [], this.runs = [], this.page = as(), this.#x.clear()), this.decision?.resolve(!1), this.route = e, this.problem = "", this.notice = "", this.ready = !1, this.changing = !1, this.#v = t, this.#y = !0, this.refresh();
	}
	back(e) {
		let t = window.navigation;
		t?.canGoBack ? t.back() : this.open(e, !0);
	}
	async stepRow(e) {
		let t = this.route;
		if (!t.row || !t.table || this.busy) return;
		let n = this.page.items.findIndex((e) => e.id === t.row);
		if (n !== -1) {
			this.busy = "step";
			try {
				let r = this.view, i = t.rowOffset ?? r.offset, a = this.page.items[n + e];
				if (!a) {
					i += e * 100;
					let n = await this.api.listRows({
						table_id: t.table,
						search: r.search,
						filters: JSON.stringify(r.filters),
						sort: r.sort,
						direction: r.direction,
						offset: i
					});
					a = n.items[e === 1 ? 0 : n.items.length - 1];
				}
				if (this.route !== t) return;
				this.busy = "", a ? await this.open({
					...t,
					row: a.id,
					rowOffset: i
				}, !0) : await this.refresh();
			} catch (e) {
				this.problem = os(e, "Couldn't load the row. Try again.");
			} finally {
				this.busy = "";
			}
		}
	}
	async #T() {
		if (!this.#y) return;
		await Di();
		let e = this.#v;
		this.#y = !1;
		let t = document.getElementById("grid");
		t && (t.scrollTop = e?.gridTop ?? 0, t.scrollLeft = e?.gridLeft ?? 0), (window.scrollY || e?.top) && window.scrollTo(0, e?.top ?? 0), (e?.focus && document.getElementById(e.focus) || document.querySelector("#screen-heading, h1, [role=alert]"))?.focus({ preventScroll: !0 });
	}
	async #E(e, t, n) {
		let r = e.table, i = e.row ? (await this.api.getRow({ id: e.row })).row : null;
		if (n !== this.#g || (i && !r && (r = i.table_id, this.route = {
			...e,
			table: r
		}, history.replaceState({ leads: Ue(this.route) }, "")), !r)) return;
		let a = r, o = t && this.table ? null : await this.api.getTable({ id: r });
		if (n !== this.#g) return;
		let s = o?.columns ?? this.columns;
		if (e.screen === "new" || e.screen === "add") {
			o && this.#S("table", o.table) && (this.table = o.table), o && this.#S("columns", s) && (this.columns = s);
			return;
		}
		let c = this.view, l = c.filters.filter((e) => s.some((t) => t.id === e.column_id)), u = s.some((e) => String(e.id) === c.sort) ? c.sort : "", d = (await this.api.listRuns({ table_id: a })).items;
		if (n !== this.#g) return;
		let f = e.rowOffset ?? c.offset, p = () => this.api.listRows({
			table_id: a,
			search: c.search,
			filters: JSON.stringify(l),
			sort: u,
			direction: c.direction,
			offset: f
		}), m = await p();
		if (n === this.#g && (f && f >= m.matching && (f = Math.max(0, Math.floor((m.matching - 1) / 100) * 100), e.row ? this.route.rowOffset = f : c.offset = f, m = await p()), n === this.#g && ((l.length !== c.filters.length || u !== c.sort) && (c.filters = l, c.sort = u, c.selected = []), o && this.#S("table", o.table) && (this.table = o.table), o && this.#S("columns", s) && (this.columns = s), i && this.#S("row", i) && (this.row = i), this.#S("runs", d) && (this.runs = d), this.#S("page", m) && (this.page = m, e.row || (c.selected = c.selected.filter((e) => m.items.some((t) => t.id === e)))), e.column && !s.some((t) => t.id === e.column)))) throw new ts("That column no longer exists.");
	}
	async #D(e, t) {
		let n = this.route;
		try {
			if (n.screen === "tables") {
				let t = await this.api.listTables();
				e === this.#g && this.#S("tables", t.items) && (this.tables = t.items);
			} else (n.table || n.row) && await this.#E(n, t, e);
			if (e !== this.#g) return;
			this.ready = !0, this.changing = !1, this.problem = "";
		} catch (t) {
			if (e !== this.#g) return;
			if (t instanceof ts && t.message.endsWith("no longer exists.")) {
				let e = !n.deep && n.table && !t.message.includes("table") ? {
					screen: "table",
					table: n.table
				} : is;
				this.open(e, !0), this.notice = t.message;
				return;
			}
			this.changing = !1, this.problem = os(t, this.ready ? "Couldn't refresh. Showing the last results." : "Couldn't load this view. Check your connection.");
		}
		e === this.#g && await this.#T();
	}
	refresh = (e = !1) => (this.#g++, this.#_ ||= this.#O(e), this.#_);
	async #O(e) {
		try {
			let t;
			do
				t = this.#g, await this.#D(t, e), e = !1;
			while (t !== this.#g);
		} finally {
			this.#_ = null;
		}
	}
	changeView(e, t = 0) {
		this.changing = !0, Object.assign(this.view, {
			offset: 0,
			selected: []
		}, e), clearTimeout(this.#b), t ? (this.#g++, this.#b = setTimeout(() => void this.refresh(), t)) : this.refresh();
	}
	watch() {
		history.scrollRestoration = "manual";
		let e = history.state, t = new Qo(location.search), n = t.get("row"), r = t.get("table");
		if (e?.leads) this.#w(e.leads, e.position);
		else if (history.replaceState({ leads: is }, ""), n || r) {
			let e = Number(n || r);
			Number.isSafeInteger(e) && e > 0 ? this.open(n ? {
				screen: "row",
				row: e,
				deep: !0
			} : {
				screen: "table",
				table: e
			}) : (this.notice = "This link is no longer available.", this.refresh());
		} else this.refresh();
		let i = (e) => {
			this.#w(e.state?.leads ?? is, e.state?.position);
		}, a = () => {
			document.hidden || this.refresh();
		}, o = (e) => {
			e.source === window.parent && e.data?.type === "mano-trick-data-changed" && e.data.trick_id === this.api.trickId && a();
		}, s = setInterval(() => {
			!document.hidden && !this.#_ && this.running && [
				"table",
				"column",
				"row"
			].includes(this.route.screen) && this.refresh(!0);
		}, 5e3);
		return window.addEventListener("popstate", i), window.addEventListener("message", o), document.addEventListener("visibilitychange", a), () => {
			clearInterval(s), clearTimeout(this.#b), window.removeEventListener("popstate", i), window.removeEventListener("message", o), document.removeEventListener("visibilitychange", a);
		};
	}
}, us = K("<nav class=\"heading\" aria-label=\"Rows in the current view\"><button class=\"pana-button pana-button--secondary pana-icon-button\" aria-label=\"Previous row\"><!></button> <span class=\"secondary\"> </span> <button class=\"pana-button pana-button--secondary pana-icon-button\" aria-label=\"Next row\"><!></button></nav>"), ds = K("<form class=\"stack grow\" novalidate=\"\"><!> <div class=\"actions\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Cancel</button> <button class=\"pana-button pana-button--primary\"> </button></div></form>"), fs = K("<span class=\"pana-list__description\"> </span>"), ps = K("<a class=\"pana-link pana-link--underline\" target=\"_blank\" rel=\"noopener noreferrer\"> </a>"), ms = K("<span class=\"pana-list__description\"><!></span>"), hs = K("<span class=\"pana-list__description\"> <time> </time></span>"), gs = K("<div class=\"pana-list__content\"><span class=\"pana-list__description\"> </span> <span class=\"pana-list__title evidence\"> <!></span> <!> <!> <!></div> <span class=\"pana-list__end\"><button class=\"pana-button pana-button--ghost pana-button--sm\">Edit</button></span>", 1), _s = K("<li class=\"pana-list__item\"><!></li>"), vs = K("<p role=\"alert\"> </p>"), ys = K("<div><p class=\"secondary\"> </p> <h1 id=\"screen-heading\" tabindex=\"-1\"> </h1></div> <!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Values\"></ul> <div class=\"danger\"><button class=\"pana-button pana-button--destructive\">Remove row</button> <!></div>", 1);
function bs(e, t) {
	et(t, !0);
	let n = Eo(t, "store", 7), r = k(() => n().row), i = k(() => W(r).cells.find((e) => n().columns.find((t) => t.id === e.column_id)?.builtin === "name")?.value ?? "Row " + W(r).id), a = k(() => n().drafts.edits[W(r).id]), o = k(() => n().page.items.findIndex((e) => e.id === W(r).id)), s = k(() => n().route.rowOffset ?? n().view.offset), c = P(""), l = P("");
	async function u(e) {
		F(c, ""), n().drafts.edits[W(r).id] = {
			column: e.column_id,
			value: e.value
		}, await Di(), Ao("value");
	}
	async function d() {
		let e = W(a).column;
		delete n().drafts.edits[W(r).id], F(c, ""), await Di(), Ao("edit-" + e);
	}
	async function f(e) {
		if (e.preventDefault(), n().busy) return;
		let t = W(r).id, i = W(a).column;
		F(c, ""), n().busy = "save";
		try {
			await n().api.cellEdited({
				row_id: t,
				column_id: i,
				value: W(a).value
			}), delete n().drafts.edits[t], await n().refresh();
		} catch (e) {
			F(c, os(e, "Couldn't save your change. Check your connection and try again."), !0);
		} finally {
			n().busy = "", await Di(), n().route.row === t && Ao(W(c) ? "value" : "edit-" + i);
		}
	}
	async function p() {
		let { id: e, table_id: t } = W(r);
		if (!n().busy && await n().confirm("Remove 1 row?", "This removes “" + W(i) + "” and all its values from “" + n().table?.name + "”.", "Remove 1 row")) {
			F(l, ""), n().busy = "remove";
			try {
				await n().api.rowsRemoved({
					table_id: t,
					row_ids: JSON.stringify([e])
				}), delete n().drafts.edits[e], n().route.row === e && (n().route.deep ? n().open({
					screen: "table",
					table: t
				}, !0) : n().back({
					screen: "table",
					table: t
				}));
			} catch (e) {
				F(l, os(e, "Couldn't remove the row. Check your connection and try again."), !0);
			} finally {
				n().busy = "";
			}
		}
	}
	var m = ys(), h = L(m), g = I(h), _ = R(g, !0), v = R(z(g, 2), !0);
	O(h);
	var y = z(h, 2), b = (e) => {
		var t = us(), r = I(t);
		zo(I(r), { name: "arrow-left-01" }), O(r);
		var i = z(r, 2), a = R(i), c = z(i, 2);
		zo(I(c), { name: "arrow-right-01" }), O(c), O(t), B((e, t) => {
			r.disabled = !!n().busy || W(o) + W(s) === 0, J(a, `${e ?? ""} of ${t ?? ""}`), c.disabled = !!n().busy || W(o) + W(s) + 1 >= n().page.matching;
		}, [() => (W(s) + W(o) + 1).toLocaleString(), () => n().page.matching.toLocaleString()]), G("click", r, () => n().stepRow(-1)), G("click", c, () => n().stepRow(1)), q(e, t);
	};
	Y(y, (e) => {
		W(o) !== -1 && e(b);
	});
	var x = z(y, 2);
	X(x, 21, () => W(r).cells, (e) => e.column_id, (e, t) => {
		let i = k(() => n().columns.find((e) => e.id === W(t).column_id));
		var o = _s(), s = I(o), l = (e) => {
			var r = ds(), o = I(r);
			{
				let e = k(() => Uo(W(i))), r = k(() => Wo(W(i))), s = k(() => Go(W(i))), l = k(() => !!n().busy);
				Q(o, {
					id: "value",
					get label() {
						return W(t).name;
					},
					get kind() {
						return W(e);
					},
					get options() {
						return W(r);
					},
					get hint() {
						return W(s);
					},
					get error() {
						return W(c);
					},
					get disabled() {
						return W(l);
					},
					get value() {
						return W(a).value;
					},
					set value(e) {
						W(a).value = e;
					}
				});
			}
			var s = z(o, 2), l = I(s), u = z(l, 2), p = R(u, !0);
			O(s), O(r), B(() => {
				l.disabled = !!n().busy, u.disabled = !!n().busy, Z(u, "aria-busy", n().busy === "save"), J(p, n().busy === "save" ? "Saving…" : "Save value");
			}), Ji("submit", r, f), G("click", l, d), q(e, r);
		}, p = (e) => {
			var i = gs(), o = L(i), s = I(o), c = R(s, !0), l = z(s, 2), d = I(l, !0), f = z(d), p = (e) => {
				var n = aa();
				B(() => J(n, `${W(t).value ? " · " : ""}${cs[W(t).state] ?? ""}`)), q(e, n);
			};
			Y(f, (e) => {
				W(t).state !== "done" && e(p);
			}), O(l);
			var m = z(l, 2), h = (e) => {
				var n = fs(), r = R(n, !0);
				B(() => J(r, W(t).note)), q(e, n);
			};
			Y(m, (e) => {
				W(t).note && e(h);
			});
			var g = z(m, 2), _ = (e) => {
				var n = ms(), r = I(n), i = (e) => {
					var n = ps(), r = R(n, !0);
					B(() => {
						Z(n, "href", W(t).source), J(r, W(t).source);
					}), q(e, n);
				}, a = k(() => Ko(W(t).source)), o = (e) => {
					var n = aa();
					B(() => J(n, W(t).source)), q(e, n);
				};
				Y(r, (e) => {
					W(a) ? e(i) : e(o, -1);
				}), O(n), q(e, n);
			};
			Y(g, (e) => {
				W(t).source && e(_);
			});
			var v = z(g, 2), y = (e) => {
				var n = hs(), r = I(n, !0), i = z(r), a = R(i, !0);
				O(n), B((e) => {
					J(r, W(t).by_hand ? "Changed by hand · " : ""), Z(i, "datetime", W(t).date), J(a, e);
				}, [() => Jo(W(t).date)]), q(e, n);
			};
			Y(v, (e) => {
				(W(t).date || W(t).by_hand) && e(y);
			}), O(o);
			var b = R(z(o, 2));
			B((e, n) => {
				J(c, W(t).name), J(d, e), Z(b, "id", `edit-${W(t).column_id ?? ""}`), Z(b, "aria-label", `Edit ${W(t).name ?? ""}`), b.disabled = n;
			}, [() => Yo(W(t), W(t).type), () => !!(W(a) && W(r).cells.some((e) => e.column_id === W(a).column)) || !!n().busy]), G("click", b, () => u(W(t))), q(e, i);
		};
		Y(s, (e) => {
			W(i) && W(a)?.column === W(t).column_id ? e(l) : e(p, -1);
		}), O(o), q(e, o);
	}), O(x);
	var S = z(x, 2), C = I(S), w = z(C, 2), ee = (e) => {
		var t = vs(), n = R(t, !0);
		B(() => J(n, W(l))), q(e, t);
	};
	Y(w, (e) => {
		W(l) && e(ee);
	}), O(S), B(() => {
		J(_, n().table?.name), J(v, W(i)), Z(C, "aria-busy", n().busy === "remove"), C.disabled = !!n().busy;
	}), G("click", C, p), q(e, m), tt();
}
Yi(["click"]);
// com.juanelojga.leads/ui/src/screens/AddRow.svelte
var xs = K("<p id=\"value-0\" tabindex=\"-1\" role=\"alert\"> </p>"), Ss = K("<div><h1 id=\"screen-heading\" tabindex=\"-1\">Add row</h1> <p class=\"secondary\"> </p></div> <form class=\"stack\" novalidate=\"\"><!> <!> <div class=\"actions\"><button class=\"pana-button pana-button--primary\"> </button></div></form>", 1);
function Cs(e, t) {
	et(t, !0);
	let n = Eo(t, "store", 7), r = n().route.table;
	n().drafts.rows[r] ??= {};
	let i = n().drafts.rows[r], a = k(() => n().columns.filter((e) => !e.draft)), o = P(""), s = P(0);
	async function c(e) {
		if (e.preventDefault(), !n().busy) {
			n().busy = "add", F(o, ""), F(s, 0);
			try {
				let e = W(a).map((e) => [e.id, i[e.id] ?? (e.type === "checkbox" ? "false" : "")]);
				await n().api.rowAdded({
					table_id: r,
					values: JSON.stringify(Object.fromEntries(e))
				}), delete n().drafts.rows[r], n().back({
					screen: "table",
					table: r
				});
			} catch (e) {
				F(o, os(e, "Couldn't add the row. Check your connection and try again."), !0);
				let t = W(a).find((e) => W(o).startsWith(e.name + ": "));
				t && (F(s, t.id, !0), F(o, W(o).slice(t.name.length + 2), !0));
			} finally {
				n().busy = "", await Di(), W(o) && Ao("value-" + W(s));
			}
		}
	}
	var l = Ss(), u = L(l), d = R(z(I(u), 2), !0);
	O(u);
	var f = z(u, 2), p = I(f);
	X(p, 17, () => W(a), (e) => e.id, (e, t) => {
		{
			let r = k(() => Uo(W(t))), a = k(() => Wo(W(t))), c = k(() => Go(W(t))), l = k(() => W(s) === W(t).id ? W(o) : ""), u = k(() => !!n().busy);
			Q(e, {
				get id() {
					return `value-${W(t).id ?? ""}`;
				},
				get label() {
					return W(t).name;
				},
				get kind() {
					return W(r);
				},
				get options() {
					return W(a);
				},
				get hint() {
					return W(c);
				},
				get error() {
					return W(l);
				},
				get disabled() {
					return W(u);
				},
				get value() {
					return i[W(t).id];
				},
				set value(e) {
					i[W(t).id] = e;
				}
			});
		}
	});
	var m = z(p, 2), h = (e) => {
		var t = xs(), n = R(t, !0);
		B(() => J(n, W(o))), q(e, t);
	};
	Y(m, (e) => {
		W(o) && !W(s) && e(h);
	});
	var g = z(m, 2), _ = I(g), v = R(_, !0);
	O(g), O(f), B(() => {
		J(d, n().table?.name), _.disabled = !!n().busy, Z(_, "aria-busy", !!n().busy), J(v, n().busy ? "Saving…" : "Save row");
	}), Ji("submit", f, c), q(e, l), tt();
}
// com.juanelojga.leads/ui/src/lib/drafts.ts
var ws = () => ({
	method: "Start empty",
	name: "",
	kind: "companies",
	description: "",
	maximum: "5",
	fileName: "",
	text: "",
	sent: "",
	importId: 0,
	tableId: 0,
	preview: null,
	targets: [],
	mapping: [],
	dedupe: "",
	result: null,
	checkRun: !1
}), Ts = () => ({
	name: "",
	type: "text",
	choices: ""
}), Es = K("<p> </p>"), Ds = K("<p role=\"alert\"> </p>"), Os = K("<div class=\"danger\"><button class=\"pana-button pana-button--destructive\">Remove column</button> <!></div>"), ks = K("<div><h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <p class=\"secondary\"> </p></div> <form class=\"stack\" novalidate=\"\"><!> <!> <!> <div class=\"actions\"><button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form> <!>", 1);
function As(e, t) {
	et(t, !0);
	let n = Eo(t, "store", 7), r = n().route.table, i = n().route.column, a = k(() => n().columns.find((e) => e.id === i)), o = r + "-" + (i ?? "new");
	n().drafts.columns[o] ??= W(a) ? {
		name: W(a).name,
		type: W(a).type,
		choices: W(a).settings.choices?.join("\n") ?? ""
	} : Ts();
	let s = n().drafts.columns[o], c = P(""), l = P("");
	function u() {
		delete n().drafts.columns[o], n().back({
			screen: "table",
			table: r
		});
	}
	async function d(e) {
		if (e.preventDefault(), !n().busy) {
			n().busy = "column", F(c, "");
			try {
				let e = s.type === "choice" ? { choices: s.choices.split("\n").map((e) => e.trim()).filter(Boolean) } : {}, t = {
					name: s.name,
					settings: JSON.stringify(e),
					only_run_if: ""
				};
				i ? await n().api.columnChanged({
					...t,
					id: i
				}) : await n().api.columnAdded({
					...t,
					table_id: r,
					type: s.type
				}), u();
			} catch (e) {
				F(c, os(e, "Couldn't save the column. Check your connection and try again."), !0), F(l, W(c).includes("choice") ? "choices" : W(c).includes("type") ? "type" : "column-name", !0);
			} finally {
				n().busy = "", await Di(), W(c) && Ao(W(l));
			}
		}
	}
	async function f() {
		if (!W(a) || n().busy) return;
		let { name: e, id: t } = W(a);
		if (await n().confirm("Remove “" + e + "”?", "This removes the column and all its values from “" + n().table?.name + "”.", "Remove column")) {
			n().busy = "remove", F(c, "");
			try {
				await n().api.columnRemoved({ id: t }), u();
			} catch (e) {
				F(l, "remove"), F(c, os(e, "Couldn't remove the column. Try again."), !0);
			} finally {
				n().busy = "";
			}
		}
	}
	var p = ks(), m = L(p), h = I(m), g = R(h, !0), _ = R(z(h, 2), !0);
	O(m);
	var v = z(m, 2), y = I(v);
	{
		let e = k(() => W(l) === "column-name" ? W(c) : "");
		Q(y, {
			id: "column-name",
			label: "Column name",
			placeholder: "Country",
			get error() {
				return W(e);
			},
			get value() {
				return s.name;
			},
			set value(e) {
				s.name = e;
			}
		});
	}
	var b = z(y, 2), x = (e) => {
		var t = Es(), n = R(t);
		B(() => J(n, `Type · ${Bo[W(a).type] ?? ""}`)), q(e, t);
	}, S = (e) => {
		{
			let t = k(() => W(l) === "type" ? W(c) : "");
			Q(e, {
				id: "type",
				label: "Column type",
				get options() {
					return Ho;
				},
				get error() {
					return W(t);
				},
				get value() {
					return s.type;
				},
				set value(e) {
					s.type = e;
				}
			});
		}
	};
	Y(b, (e) => {
		W(a) ? e(x) : e(S, -1);
	});
	var C = z(b, 2), w = (e) => {
		{
			let t = k(() => W(l) === "choices" ? W(c) : "");
			Q(e, {
				id: "choices",
				label: "Choices",
				hint: "One choice per line, up to 50.",
				kind: "textarea",
				get error() {
					return W(t);
				},
				get value() {
					return s.choices;
				},
				set value(e) {
					s.choices = e;
				}
			});
		}
	};
	Y(C, (e) => {
		s.type === "choice" && e(w);
	});
	var ee = z(C, 2), te = I(ee), ne = R(te, !0);
	O(ee), O(v);
	var re = z(v, 2), ie = (e) => {
		var t = Os(), r = I(t), i = z(r, 2), a = (e) => {
			var t = Ds(), n = R(t, !0);
			B(() => J(n, W(c))), q(e, t);
		};
		Y(i, (e) => {
			W(l) === "remove" && W(c) && e(a);
		}), O(t), B(() => {
			r.disabled = !!n().busy, Z(r, "aria-busy", n().busy === "remove");
		}), G("click", r, f), q(e, t);
	};
	Y(re, (e) => {
		W(a) && e(ie);
	}), B(() => {
		J(g, W(a) ? "Edit column" : "Add column"), J(_, n().table?.name), te.disabled = !!n().busy, Z(te, "aria-busy", n().busy === "column"), J(ne, n().busy === "column" ? "Saving…" : "Save column");
	}), Ji("submit", v, d), q(e, p), tt();
}
Yi(["click"]);
// com.juanelojga.leads/ui/src/lib/Confirm.svelte
var js = K("<dialog class=\"pana-dialog pana-dialog--alert\" role=\"alertdialog\" aria-labelledby=\"decision-title\" aria-describedby=\"decision-text\" style=\"--pana-dialog-width: 420px\"><form method=\"dialog\" class=\"pana-dialog__form\"><div class=\"pana-dialog__header\"><div class=\"pana-dialog__titles\"><h2 id=\"decision-title\" class=\"pana-dialog__title\"> </h2></div></div> <div class=\"pana-dialog__content\"><span id=\"decision-text\"> </span></div> <div class=\"pana-dialog__footer\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Cancel</button> <button type=\"button\" data-pana-haptic=\"press\"> </button></div></form></dialog>");
function Ms(e, t) {
	et(t, !0);
	let n, r, i = !1;
	function a(e = !1) {
		i || (i = !0, n.open && n.close(), t.decision.resolve(e));
	}
	Do(() => {
		let e = document.activeElement;
		return n.showModal(), r.focus(), () => {
			a(), e instanceof HTMLElement && e.isConnected && e.focus({ preventScroll: !0 });
		};
	});
	var o = js(), s = I(o), c = I(s), l = I(c), u = R(I(l), !0);
	O(l), O(c);
	var d = z(c, 2), f = R(I(d), !0);
	O(d);
	var p = z(d, 2), m = I(p);
	Tr(m, !0), xo(m, (e) => r = e, () => r);
	var h = z(m, 2);
	let g;
	var _ = R(h, !0);
	O(p), O(s), O(o), xo(o, (e) => n = e, () => n), B(() => {
		J(u, t.decision.title), J(f, t.decision.detail), g = Ba(h, 1, "pana-button", null, g, {
			"pana-button--destructive": t.decision.destructive,
			"pana-button--primary": !t.decision.destructive
		}), J(_, t.decision.action);
	}), Ji("cancel", o, () => a()), Ji("close", o, () => a()), Ji("submit", s, (e) => e.preventDefault()), G("click", m, () => a()), G("click", h, () => a(!0)), q(e, o), tt();
}
Yi(["click"]);
// com.juanelojga.leads/ui/src/screens/Tables.svelte
var Ns = K("<div class=\"pana-empty-state\" role=\"status\"><div class=\"pana-empty-state__icon\" aria-hidden=\"true\"><!></div> <div class=\"pana-empty-state__text\"><h2 class=\"pana-empty-state__title\">No tables yet</h2> <p class=\"pana-empty-state__description\">Create a table to collect and research companies, or bring a CSV.</p> <p class=\"pana-empty-state__description\">Ask Pana: Find 50 hospital software companies in Texas</p></div></div>"), Ps = K("<span class=\"pana-list__description\"> </span>"), Fs = K("<li class=\"pana-list__item\"><button class=\"record\"><span class=\"pana-list__start\"><span class=\"pana-avatar pana-avatar--rounded\" aria-hidden=\"true\"><span class=\"pana-avatar__initials\"> </span></span></span> <span class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> </span> <!></span></button> <span class=\"pana-list__end\"><button class=\"pana-button pana-button--ghost pana-icon-button\" data-pana-menu-align=\"end\"><!></button></span></li>"), Is = K("<ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Tables\"></ul>"), Ls = K("<div class=\"heading\"><h1 tabindex=\"-1\" id=\"screen-heading\">Tables</h1> <button class=\"pana-button pana-button--primary\" id=\"new-table\"><!>New table</button></div> <!> <dialog class=\"pana-dialog\" data-purpose=\"form\" aria-labelledby=\"name-title\"><form class=\"pana-dialog__form\"><div class=\"pana-dialog__header\"><div class=\"pana-dialog__titles\"><h2 class=\"pana-dialog__title\" id=\"name-title\" tabindex=\"-1\">Rename table</h2></div></div> <div class=\"pana-dialog__content\"><!></div> <div class=\"pana-dialog__footer\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Cancel</button> <button class=\"pana-button pana-button--primary\"> </button></div></form></dialog>", 1);
function Rs(e, t) {
	et(t, !0);
	let n = Eo(t, "store", 7), r = P(null), i, a = P(""), o = k(() => n().drafts.names);
	async function s(e, t) {
		if (n().busy) return;
		let { name: s, id: c, rows: l } = e;
		if (Ao("actions-" + c), t === "Delete") {
			if (!await n().confirm("Delete “" + s + "”?", "This removes " + ss(l) + ", all columns and any runs. This cannot be undone.", "Delete table")) return;
			n().busy = "delete";
			try {
				let e = await n().api.getTable({ id: c });
				e.table.rows !== l || e.table.name !== s ? n().notice = "The table changed. Review it before deleting." : await n().api.tableRemoved({ id: c }), await n().refresh(), Ao();
			} catch (e) {
				n().notice = os(e, "Couldn't delete the table. Try again.");
			} finally {
				n().busy = "";
			}
		} else F(a, ""), F(r, e, !0), W(o)[c] ??= s, await Di(), i.showModal(), Ao("rename");
	}
	async function c(e) {
		if (e.preventDefault(), n().busy || !W(r)) return;
		let t = W(r).id;
		n().busy = "rename", F(a, "");
		try {
			await n().api.tableRenamed({
				id: t,
				name: W(o)[t]
			}), delete W(o)[t], i.close(), await n().refresh();
		} catch (e) {
			F(a, os(e, "Couldn't save the name. Try again."), !0);
		} finally {
			n().busy = "", await Di(), W(a) && Ao("rename");
		}
	}
	var l = Ls(), u = L(l), d = z(I(u), 2);
	zo(I(d), { name: "add-01" }), we(), O(d), O(u);
	var f = z(u, 2), p = (e) => {
		var t = Ns(), n = I(t);
		zo(I(n), {
			name: "table",
			class: "pana-icon pana-icon--lg pana-icon--secondary"
		}), O(n), we(2), O(t), q(e, t);
	}, m = (e) => {
		var t = Is();
		X(t, 21, () => n().tables, (e) => e.id, (e, t) => {
			let r = k(() => W(t).last_run);
			var i = Fs(), a = I(i), o = I(a), c = I(o), l = R(I(c), !0);
			O(c), O(o);
			var u = z(o, 2), d = I(u), f = R(d, !0), p = z(d, 2), m = R(p), h = z(p, 2), g = (e) => {
				var t = Ps(), n = R(t);
				B(() => J(n, `${W(r).kind === "company_search" ? "Search" : "Research"}
                ${W(r).state ?? ""} · ${W(r).done ?? ""} of ${W(r).total ?? ""}`)), q(e, t);
			};
			Y(h, (e) => {
				W(r) && e(g);
			}), O(u), O(a);
			var _ = z(a, 2), v = I(_);
			zo(I(v), { name: "more-horizontal" }), O(v), Ra(v, (e, t) => jo?.(e, t), () => (e) => s(W(t), e)), O(_), O(i), B((e, n, r) => {
				Z(a, "id", `table-${W(t).id ?? ""}`), J(l, e), J(f, W(t).name), J(m, `${W(t).kind === "companies" ? "Companies" : "People"} · ${n ?? ""} · ${r ?? ""}`), Z(v, "id", `actions-${W(t).id ?? ""}`), Z(v, "aria-label", `Actions for ${W(t).name ?? ""}`);
			}, [
				() => Array.from(W(t).name).slice(0, 2).join("").toUpperCase(),
				() => ss(W(t).rows),
				() => ss(W(t).columns, "column")
			]), G("click", a, () => n().open({
				screen: "table",
				table: W(t).id
			})), q(e, i);
		}), O(t), q(e, t);
	};
	Y(f, (e) => {
		n().tables.length ? e(m, -1) : e(p);
	});
	var h = z(f, 2), g = I(h), _ = z(I(g), 2), v = I(_), y = (e) => {
		{
			let t = k(() => !!n().busy);
			Q(e, {
				id: "rename",
				label: "Table name",
				get error() {
					return W(a);
				},
				get disabled() {
					return W(t);
				},
				get value() {
					return W(o)[W(r).id];
				},
				set value(e) {
					W(o)[W(r).id] = e;
				}
			});
		}
	};
	Y(v, (e) => {
		W(r) && e(y);
	}), O(_);
	var b = z(_, 2), x = I(b), S = z(x, 2), C = R(S, !0);
	O(b), O(g), O(h), xo(h, (e) => i = e, () => i), B(() => {
		S.disabled = !!n().busy, Z(S, "aria-busy", !!n().busy), J(C, n().busy ? "Saving…" : "Rename table");
	}), G("click", d, () => n().open({ screen: "new" })), Ji("close", h, () => {
		W(r) && Ao("actions-" + W(r).id), F(r, null);
	}), Ji("submit", g, c), G("click", x, () => i.close()), q(e, l), tt();
}
Yi(["click"]);
// com.juanelojga.leads/ui/src/screens/Import.svelte
var zs = K("<p> </p>"), Bs = K("<div class=\"stack\" role=\"status\"><h2 tabindex=\"-1\" id=\"import-result\"> </h2> <!> <p> </p> <div class=\"actions\"><button class=\"pana-button pana-button--primary\" type=\"button\">View table</button></div></div>"), Vs = K("<p class=\"pana-field__status pana-field__status--error\" role=\"alert\" id=\"import-error\"> </p>"), Hs = K("<div class=\"pana-field\"><label for=\"csv\" class=\"pana-field__label\">CSV file · up to 5 MiB</label> <label class=\"pana-file-input pana-file-input--dropzone\" data-pana-file-input=\"\"><span> </span> <input class=\"pana-file-input__native\" type=\"file\" accept=\".csv,.tsv,.txt,text/csv\" id=\"csv\"/></label> <ul class=\"pana-file-input__files\"></ul> <!></div>"), Us = K("<th scope=\"col\" data-width=\"1fr\" data-min-width=\"154\"> </th>"), Ws = K("<td> </td>"), Gs = K("<tr></tr>"), Ks = K("<p role=\"alert\" tabindex=\"-1\" id=\"import-error\"> </p>"), qs = K("<h2 id=\"preview-heading\" tabindex=\"-1\"> </h2> <div class=\"pana-table-scroll\" aria-label=\"First five rows\" role=\"region\"><table class=\"pana-table\" data-pana-table=\"\"><thead><tr></tr></thead><tbody></tbody></table></div> <div class=\"fields\"></div> <!> <!> <div class=\"actions\"><button class=\"pana-button pana-button--primary\" type=\"button\"> </button></div>", 1), Js = K("<div class=\"actions\"><button class=\"pana-button pana-button--primary\" type=\"button\"> </button></div>"), Ys = K("<!> <!>", 1);
function Xs(e, t) {
	et(t, !0);
	let n = Eo(t, "store", 7), r = Eo(t, "draft", 7), i = P(""), a = P(0), o = P(!1), s = k(() => r().method === "Paste rows"), c = k(() => W(s) ? "paste" : "csv"), l = k(() => !!n().busy || W(o)), u = 5242880, d = k(() => r().preview), f = k(() => [
		{
			value: "skip",
			label: "Skip"
		},
		{
			value: "new",
			label: "New text column"
		},
		...r().targets.map((e) => ({
			value: String(e.id),
			label: e.name
		}))
	]);
	function p(e) {
		return "skip" in e ? "skip" : "new" in e ? "new" : String(e.column_id);
	}
	function m(e, t) {
		r().mapping[e] = t === "skip" ? { skip: !0 } : t === "new" ? { new: {
			name: r().preview.headers[e],
			type: "text"
		} } : { column_id: Number(t) };
	}
	function h(e) {
		r().text !== e && (r().text = e, r().preview = null, r().importId = 0), F(i, "");
	}
	function g(e) {
		let t = async (e) => {
			let t = e.detail.files;
			if (!t.length) {
				r().fileName = "", h("");
				return;
			}
			if (t.length > 1) {
				h(""), F(i, "Choose one CSV file. Remove the other files to continue.");
				return;
			}
			let n = t[0];
			F(o, !0), r().fileName = n.name, h("");
			try {
				if (n.size > u) {
					F(i, "This file is too large to import.");
					return;
				}
				h(new TextDecoder("utf-8", { fatal: !0 }).decode(await n.arrayBuffer()));
			} catch {
				F(i, "Could not read this file. Choose a UTF-8 CSV.");
			} finally {
				F(o, !1);
			}
		};
		return e.addEventListener("pana-files", t), { destroy: () => e.removeEventListener("pana-files", t) };
	}
	async function _() {
		if (!W(l)) {
			if (!n().route.table && !r().name.trim()) return t.fail("new-name", "Enter a table name.");
			if (Array.from(r().name).length > 200) return t.fail("new-name", "Use 200 characters or fewer for the table name.");
			if (!r().text.trim()) F(i, W(i) || "This file is empty.", !0), Ao(W(c));
			else if (new TextEncoder().encode(r().text).length > u) F(i, "This file is too large to import."), Ao(W(c));
			else {
				n().busy = "upload", F(a, 0), F(i, "");
				try {
					let e = await t.ensureTable(), { columns: i } = await n().api.getTable({ id: e });
					r().targets = i.filter((e) => !e.draft), r().importId || (r().importId = (await n().api.importStarted({ table_id: e })).import_id);
					let o = r().importId, s = r().text;
					for (let e = 0, t = 0; e < s.length; t++) {
						let r = Math.min(e + 2e4, s.length);
						r < s.length && /[\uD800-\uDBFF]/.test(s[r - 1]) && r--, await n().api.importChunkAdded({
							import_id: o,
							position: t,
							text: s.slice(e, r)
						}), e = r, F(a, Math.round(e * 100 / s.length), !0);
					}
					let c = await n().api.importPreview({ import_id: o });
					JSON.stringify(c.headers) !== r().sent && (r().dedupe = "", r().mapping = c.suggested, r().sent = JSON.stringify(c.headers)), r().preview = c;
				} catch (e) {
					F(i, os(e, "Could not send this file. Try again."), !0), W(i).includes("no longer exists") && (r().importId = 0);
				} finally {
					n().busy = "", await Di(), Ao(W(i) ? W(c) : "preview-heading");
				}
			}
		}
	}
	async function v() {
		if (!W(l) && r().preview) {
			n().busy = "import", F(i, "");
			try {
				r().result = await n().api.importFinished({
					import_id: r().importId,
					mapping: JSON.stringify(r().mapping),
					dedupe_by: r().dedupe
				}), r().text = "", r().preview = null, r().mapping = [];
			} catch (e) {
				F(i, os(e, "Couldn’t import. Retry the same mapping."), !0), W(i).includes("no longer exists") && (r().importId = 0, r().preview = null, F(i, W(i) + " Check the table for imported rows first."));
			} finally {
				n().busy = "", await Di(), Ao(W(i) ? "import-error" : "import-result");
			}
		}
	}
	var y = oa(), b = L(y), x = (e) => {
		var i = Bs(), a = I(i), o = R(a), s = z(a, 2);
		X(s, 17, () => r().result.skipped, (e) => e.reason, (e, t) => {
			var n = zs(), r = R(n);
			B(() => J(r, `${W(t).reason ?? ""} · ${W(t).count ?? ""}`)), q(e, n);
		});
		var c = z(s, 2), l = R(c), u = R(z(c, 2));
		O(i), B((e, t) => {
			J(o, `Imported ${e ?? ""}`), J(l, `${t ?? ""} left empty`);
		}, [() => ss(r().result.imported), () => ss(r().result.dropped_values, "invalid value")]), G("click", u, () => t.done(n().route.table || r().tableId)), q(e, i);
	}, S = (e) => {
		var t = Ys(), c = L(t), u = (e) => {
			{
				let t = k(() => W(d) ? "" : W(i));
				Q(e, {
					id: "paste",
					label: "Rows with headings",
					hint: "Use commas, semicolons or tabs. Up to 5 MiB.",
					kind: "textarea",
					get value() {
						return r().text;
					},
					onchange: h,
					get disabled() {
						return W(l);
					},
					get error() {
						return W(t);
					}
				});
			}
		}, y = (e) => {
			var t = Hs(), n = z(I(t), 2), a = I(n), o = R(a, !0), s = z(a, 2);
			O(n), Ra(n, (e) => g?.(e));
			var c = z(n, 4), u = (e) => {
				var t = Vs(), n = R(t, !0);
				B(() => J(n, W(i))), q(e, t);
			};
			Y(c, (e) => {
				W(i) && !W(d) && e(u);
			}), O(t), B(() => {
				J(o, r().fileName || "Drop a file here or choose a CSV"), Z(s, "aria-invalid", !!W(i)), Z(s, "aria-describedby", W(i) ? "import-error" : void 0), s.disabled = W(l);
			}), q(e, t);
		};
		Y(c, (e) => {
			W(s) ? e(u) : e(y, -1);
		});
		var b = z(c, 2), x = (e) => {
			var t = qs(), n = L(t), a = R(n), o = z(n, 2), s = I(o), c = I(s), u = I(c);
			X(u, 21, () => W(d).headers, wa, (e, t, n) => {
				var r = Us();
				Z(r, "data-key", n);
				var i = R(r, !0);
				B(() => J(i, W(t) || "Unnamed")), q(e, r);
			}), O(u), O(c);
			var h = z(c);
			X(h, 21, () => W(d).sample, wa, (e, t) => {
				var n = Gs();
				X(n, 21, () => W(t), wa, (e, t) => {
					var n = Ws(), r = R(n, !0);
					B(() => J(r, W(t))), q(e, n);
				}), O(n), q(e, n);
			}), O(h), O(s), Ra(s, (e, t) => ko?.(e, t), () => ["PanaTable"]), O(o);
			var g = z(o, 2);
			X(g, 21, () => W(d).headers, wa, (e, t, n) => {
				{
					let i = k(() => W(t) || "column " + (n + 1)), a = k(() => p(r().mapping[n]));
					Q(e, {
						id: `map-${n}`,
						get label() {
							return `Map ${W(i) ?? ""}`;
						},
						get options() {
							return W(f);
						},
						get value() {
							return W(a);
						},
						onchange: (e) => m(n, e),
						get disabled() {
							return W(l);
						}
					});
				}
			}), O(g);
			var _ = z(g, 2);
			{
				let e = k(() => [{
					value: "",
					label: "None"
				}, ...W(d).headers.map((e) => ({
					value: e,
					label: e
				}))]);
				Q(_, {
					id: "dedupe",
					label: "Remove duplicates by",
					get options() {
						return W(e);
					},
					get disabled() {
						return W(l);
					},
					get value() {
						return r().dedupe;
					},
					set value(e) {
						r().dedupe = e;
					}
				});
			}
			var y = z(_, 2), b = (e) => {
				var t = Ks(), n = R(t, !0);
				B(() => J(n, W(i))), q(e, t);
			};
			Y(y, (e) => {
				W(i) && e(b);
			});
			var x = z(y, 2), S = I(x), C = R(S, !0);
			O(x), B((e, t) => {
				J(a, `Preview · ${e ?? ""}`), Z(S, "aria-busy", W(l)), S.disabled = W(l), J(C, t);
			}, [() => ss(W(d).rows), () => W(l) ? "Importing…" : "Import " + ss(W(d).rows)]), G("click", S, v), q(e, t);
		}, S = (e) => {
			var t = Js(), i = I(t), s = R(i, !0);
			O(t), B(() => {
				Z(i, "aria-busy", W(l)), i.disabled = W(l), J(s, W(o) ? "Reading…" : W(l) ? "Sending " + W(a) + "%" : n().route.table || r().tableId ? "Preview rows" : "Create table and preview");
			}), G("click", i, _), q(e, t);
		};
		Y(b, (e) => {
			W(d) ? e(x) : e(S, -1);
		}), q(e, t);
	};
	Y(b, (e) => {
		r().result ? e(x) : e(S, -1);
	}), q(e, y), tt();
}
Yi(["click"]);
// com.juanelojga.leads/ui/src/screens/NewTable.svelte
var Zs = K("<label class=\"pana-radio-list__item\"><input class=\"pana-radio\" type=\"radio\" name=\"method\"/> <span class=\"pana-radio-list__content\"><span class=\"pana-radio-list__label\"> </span></span></label>"), Qs = K("<!> <!>", 1), $s = K("<p role=\"alert\"> </p> <button type=\"button\" class=\"pana-button pana-button--secondary\">Check table</button>", 1), ec = K("<div class=\"actions\"><button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div>"), tc = K("<h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <form class=\"stack\" novalidate=\"\"><div class=\"pana-field\" role=\"radiogroup\" aria-labelledby=\"method-label\"><div class=\"pana-field__labels\"><span id=\"method-label\" class=\"pana-field__label\">How would you like to start?</span></div> <div class=\"pana-radio-list\"></div></div> <!> <!> <!></form>", 1);
function nc(e, t) {
	et(t, !0);
	let n = [], r = Eo(t, "store", 7), i = r().route.table ?? 0;
	r().drafts.create[i] ??= ws();
	let a = r().drafts.create[i], o = i ? ["Import CSV", "Paste rows"] : [
		"Find companies",
		"Import CSV",
		"Paste rows",
		"Start empty"
	];
	i && !o.includes(a.method) && (a.method = "Import CSV");
	let s = P(""), c = P(""), l = k(() => a.method === "Find companies"), u = k(() => a.method === "Import CSV" || a.method === "Paste rows"), d = [{
		value: "companies",
		label: "Companies"
	}, {
		value: "people",
		label: "People"
	}];
	async function f() {
		if (i) return i;
		if (!a.tableId) {
			let e = await r().api.tableCreated({
				name: a.name,
				kind: W(l) ? "companies" : a.kind
			});
			a.tableId = e.id;
		}
		return a.tableId;
	}
	function p(e) {
		delete r().drafts.create[i], i ? r().back({
			screen: "table",
			table: e
		}) : r().open({
			screen: "table",
			table: e
		}, !0);
	}
	function m(e, t) {
		F(c, e, !0), F(s, t, !0), Di().then(() => Ao(e));
	}
	async function h(e) {
		if (e.preventDefault(), r().busy || W(u)) return;
		F(s, ""), F(c, "");
		let t = a.name.trim(), n = a.description.trim(), o = Number(a.maximum);
		if (!i && !t) return m("new-name", "Enter a table name.");
		if (Array.from(t).length > 200) return m("new-name", "Use 200 characters or fewer for the table name.");
		if (W(l)) {
			if (!n) return m("description", "Describe the companies to find.");
			if (Array.from(n).length > 1e3) return m("description", "Use 1,000 characters or fewer for the description.");
			if (!Number.isInteger(o) || o < 1 || o > 100) return m("maximum", "Ask for 1 to 100 companies per run.");
			if (!await r().confirm("Find companies for “" + t + "”?", n + " · Up to " + o + " companies. Pana uses your research allowance. No treg cost.", "Find " + o + " " + (o === 1 ? "company" : "companies"), !1)) return;
		}
		r().busy = "create";
		try {
			let e = await f();
			W(l) && await r().api.companySearchStarted({
				table_id: e,
				description: n,
				max_rows: o,
				try_treg: !1,
				expected_cost: 0
			}), p(e);
		} catch (e) {
			if (W(l) && a.tableId) {
				a.checkRun = !0;
				try {
					if ((await r().api.listRuns({ table_id: a.tableId })).items.length) {
						p(a.tableId);
						return;
					}
					a.checkRun = !1;
				} catch {
					F(s, "Could not check whether the search started. Check its status before retrying.");
					return;
				}
			}
			m(a.tableId ? "description" : "new-name", os(e, "Couldn't save. Check your connection and try again."));
		} finally {
			r().busy = "";
		}
	}
	var g = tc(), _ = L(g), v = R(_, !0), y = z(_, 2), b = I(y), x = z(I(b), 2);
	X(x, 20, () => o, (e) => e, (e, t) => {
		var i = Zs(), o = I(i);
		ao(o);
		var l, u = z(o, 2), d = R(I(u), !0);
		O(u), O(i), B(() => {
			o.disabled = !!r().busy || !!a.tableId, l !== (l = t) && (o.value = (o.__value = l) ?? ""), J(d, t);
		}), G("change", o, () => {
			F(s, ""), F(c, "");
		}), go(n, [], o, () => a.method, (e) => a.method = e), q(e, i);
	}), O(x), O(b);
	var S = z(b, 2), C = (e) => {
		var t = Qs(), n = L(t);
		{
			let e = k(() => !!a.tableId || !!r().busy), t = k(() => W(c) === "new-name" ? W(s) : "");
			Q(n, {
				id: "new-name",
				label: "Table name",
				placeholder: "Hospital software",
				get disabled() {
					return W(e);
				},
				get error() {
					return W(t);
				},
				get value() {
					return a.name;
				},
				set value(e) {
					a.name = e;
				}
			});
		}
		var i = z(n, 2), o = (e) => {
			{
				let t = k(() => !!a.tableId || !!r().busy);
				Q(e, {
					id: "kind",
					label: "Table type",
					get options() {
						return d;
					},
					get disabled() {
						return W(t);
					},
					get value() {
						return a.kind;
					},
					set value(e) {
						a.kind = e;
					}
				});
			}
		};
		Y(i, (e) => {
			W(l) || e(o);
		}), q(e, t);
	};
	Y(S, (e) => {
		i || e(C);
	});
	var w = z(S, 2), ee = (e) => {
		var t = Qs(), n = L(t);
		{
			let e = k(() => W(c) === "description" ? W(s) : "");
			Q(n, {
				id: "description",
				label: "Companies to find",
				kind: "textarea",
				placeholder: "Hospital software companies in Texas and Mexico",
				get error() {
					return W(e);
				},
				get value() {
					return a.description;
				},
				set value(e) {
					a.description = e;
				}
			});
		}
		var r = z(n, 2);
		{
			let e = k(() => W(c) === "maximum" ? W(s) : "");
			Q(r, {
				id: "maximum",
				label: "Maximum companies",
				hint: "1 to 100 per run. Try 5 first.",
				kind: "number",
				get error() {
					return W(e);
				},
				get value() {
					return a.maximum;
				},
				set value(e) {
					a.maximum = e;
				}
			});
		}
		q(e, t);
	};
	Y(w, (e) => {
		W(l) && e(ee);
	});
	var te = z(w, 2), ne = (e) => {
		Xs(e, {
			get store() {
				return r();
			},
			get draft() {
				return a;
			},
			ensureTable: f,
			done: p,
			fail: m
		});
	}, re = (e) => {
		var t = oa(), n = L(t), i = (e) => {
			var t = $s(), n = L(t), r = R(n, !0), i = z(n, 2);
			B(() => J(r, W(s))), G("click", i, () => p(a.tableId)), q(e, t);
		}, o = (e) => {
			var t = ec(), n = I(t), i = R(n, !0);
			O(t), B(() => {
				n.disabled = !!r().busy, Z(n, "aria-busy", !!r().busy), J(i, r().busy ? "Saving…" : W(l) ? "Find companies" : "Create table");
			}), q(e, t);
		};
		Y(n, (e) => {
			a.checkRun ? e(i) : e(o, -1);
		}), q(e, t);
	};
	Y(te, (e) => {
		W(u) ? e(ne) : e(re, -1);
	}), O(y), B(() => J(v, i ? "Import into " + r().table?.name : "New table")), Ji("submit", y, h), q(e, g), tt();
}
Yi(["change", "click"]);
// com.juanelojga.leads/ui/src/screens/Progress.svelte
var rc = K("<button class=\"pana-button pana-button--secondary pana-button--sm\">Stop</button>"), ic = K("<button class=\"pana-button pana-button--secondary pana-button--sm\">Resume</button>"), ac = K("<p role=\"alert\"> </p>"), oc = K("<section class=\"progress\"><div class=\"pana-progress-bar\"><div class=\"pana-progress-bar__header\"><span class=\"pana-progress-bar__label\"> </span> <span class=\"pana-progress-bar__value\" aria-hidden=\"true\"> </span></div> <div class=\"pana-progress-bar__track-box\"><div class=\"pana-progress-bar__track\" role=\"progressbar\" aria-valuemin=\"0\"><div class=\"pana-progress-bar__fill\"></div></div></div></div> <div class=\"heading\"><span class=\"secondary\" role=\"status\" aria-live=\"polite\" aria-atomic=\"true\"> </span> <div class=\"toolbar\"><!> <!></div></div> <!></section>");
function sc(e, t) {
	et(t, !0);
	let n = Eo(t, "store", 7), r = k(() => t.run.stalled || t.run.state === "stopped"), i = k(() => Math.round((t.run.done + t.run.failed) / Math.max(1, t.run.total) * 100)), a = k(() => t.run.column_name || "Company search"), o = P("");
	async function s(e) {
		if (n().busy) return;
		let r = t.run.id;
		n().busy = e ? "resume" : "stop", F(o, "");
		try {
			e ? await n().api.runResumed({ id: r }) : await n().api.runStopped({ id: r });
		} catch (e) {
			F(o, os(e, "Couldn't update the run. Check its progress and try again."), !0);
		} finally {
			await n().refresh(), n().busy = "";
		}
	}
	var c = oc(), l = I(c);
	let u;
	var d = I(l), f = I(d), p = R(f, !0), m = R(z(f, 2));
	O(d);
	var h = R(z(d, 2));
	O(l);
	var g = z(l, 2), _ = I(g), v = R(_), y = z(_, 2), b = I(y), x = (e) => {
		var t = rc();
		B(() => {
			t.disabled = !!n().busy, Z(t, "aria-busy", n().busy === "stop");
		}), G("click", t, () => s(!1)), q(e, t);
	};
	Y(b, (e) => {
		t.run.state === "running" && e(x);
	});
	var S = z(b, 2), C = (e) => {
		var r = ic();
		B(() => {
			r.disabled = !!n().busy || !!(n().running && n().running.id !== t.run.id), Z(r, "aria-busy", n().busy === "resume");
		}), G("click", r, () => s(!0)), q(e, r);
	};
	Y(S, (e) => {
		W(r) && e(C);
	}), O(y), O(g);
	var w = z(g, 2), ee = (e) => {
		var t = ac(), n = R(t, !0);
		B(() => J(n, W(o))), q(e, t);
	};
	Y(w, (e) => {
		W(o) && e(ee);
	}), O(c), B((e) => {
		u = Ha(l, "", u, { "--pana-progress": `${W(i) ?? ""}%` }), Z(f, "id", `progress-${t.run.id ?? ""}`), J(p, W(a)), J(m, `${t.run.done ?? ""} / ${t.run.total ?? ""}`), Z(h, "aria-labelledby", `progress-${t.run.id ?? ""}`), Z(h, "aria-valuemax", t.run.total), Z(h, "aria-valuenow", t.run.done + t.run.failed), J(v, `${t.run.stalled ? "Interrupted" : t.run.state === "stopped" ? "Stopped" : t.run.state === "finished" ? "Finished" : "Running"} · ${t.run.done ?? ""} of ${t.run.total ?? ""} done${t.run.failed ? ", " + t.run.failed + " failed" : ""} · ${e ?? ""} left`);
	}, [() => ss(t.run.left)]), q(e, c), tt();
}
Yi(["click"]);
// com.juanelojga.leads/ui/src/screens/Filters.svelte
var cc = K("<span> </span>"), lc = K("<div class=\"toolbar secondary\"><!> <!> <!> <button class=\"pana-button pana-button--secondary pana-button--sm\">Clear filters</button></div>"), uc = K("<div class=\"stack\"><!> <!> <!> <button class=\"pana-button pana-button--ghost pana-button--sm\"></button></div>"), dc = K("<button class=\"pana-button pana-button--secondary\">Add filter</button>"), fc = K("<div class=\"search\"><!> <button class=\"pana-button pana-button--secondary\" id=\"filters\" aria-haspopup=\"dialog\"><!>Filters and sort</button></div> <!> <dialog id=\"filters-sheet\" class=\"pana-bottom-sheet\" aria-label=\"Filters and sort\" data-height=\"hug\" data-purpose=\"form\"><div class=\"pana-bottom-sheet__panel\"><div class=\"pana-bottom-sheet__handle\" aria-hidden=\"true\"></div> <div class=\"pana-bottom-sheet__header\"><h3 class=\"pana-bottom-sheet__title\">Filters and sort</h3> <button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button pana-bottom-sheet__close\" aria-label=\"Close\" data-sheet-close=\"\"><!></button></div> <div class=\"pana-bottom-sheet__body\"><div class=\"stack\"><!> <!> <!> <!></div> <div class=\"pana-bottom-sheet__footer\"><button class=\"pana-button pana-button--primary\">Apply filters and sort</button> <button class=\"pana-button pana-button--secondary\" data-sheet-close=\"\">Cancel</button></div></div></div></dialog>", 1);
function pc(e, t) {
	et(t, !0);
	let n, r = P(an([])), i = P(""), a = P("asc"), o = k(() => t.store.view), s = k(() => t.store.columns.filter((e) => !e.draft).map((e) => ({
		value: String(e.id),
		label: e.name
	}))), c = [
		"is",
		"is_not",
		"is_empty",
		"is_not_empty",
		"greater_than",
		"less_than",
		"contains",
		"state_is"
	].map((e) => ({
		value: e,
		label: e.replaceAll("_", " ")
	})), l = Object.entries(cs).map(([e, t]) => ({
		value: e,
		label: t
	})), u = (e) => t.store.columns.find((t) => t.id === +e)?.name ?? "";
	async function d() {
		F(r, Ue(W(o).filters), !0), F(i, W(o).sort, !0), F(a, W(o).direction, !0), await Di(), window.PanaSheet ? window.PanaSheet.open(n) : n.showModal();
	}
	function f() {
		t.store.changeView({
			filters: Ue(W(r)),
			sort: W(i),
			direction: W(a)
		}), window.PanaSheet ? window.PanaSheet.close(n) : n.close();
	}
	var p = fc(), m = L(p), h = I(m);
	Q(h, {
		id: "search",
		label: "Search rows",
		kind: "search",
		placeholder: "Search all columns",
		get value() {
			return W(o).search;
		},
		onchange: (e) => t.store.changeView({ search: e }, 180)
	});
	var g = z(h, 2);
	zo(I(g), { name: "filter-horizontal" }), we(), O(g), O(m);
	var _ = z(m, 2), v = (e) => {
		var n = lc(), r = I(n), i = (e) => {
			var t = cc(), n = R(t);
			B(() => J(n, `“${W(o).search ?? ""}”`)), q(e, t);
		};
		Y(r, (e) => {
			W(o).search && e(i);
		});
		var a = z(r, 2);
		X(a, 17, () => W(o).filters, wa, (e, t) => {
			var n = cc(), r = R(n);
			B((e, n) => J(r, `${e ?? ""}
        ${n ?? ""}
        ${W(t).value ?? ""}`), [() => u(W(t).column_id), () => W(t).op.replaceAll("_", " ")]), q(e, n);
		});
		var s = z(a, 2), c = (e) => {
			var t = cc(), n = R(t);
			B((e) => J(n, `${e ?? ""} · ${W(o).direction === "asc" ? "Ascending" : "Descending"}`), [() => u(W(o).sort)]), q(e, t);
		};
		Y(s, (e) => {
			W(o).sort && e(c);
		});
		var l = z(s, 2);
		O(n), G("click", l, () => t.store.changeView(rs())), q(e, n);
	};
	Y(_, (e) => {
		(W(o).filters.length || W(o).sort || W(o).search) && e(v);
	});
	var y = z(_, 2), b = I(y), x = z(I(b), 2), S = z(I(x), 2);
	zo(I(S), { name: "cancel-01" }), O(S), O(x);
	var C = z(x, 2), w = I(C), ee = I(w);
	X(ee, 17, () => W(r), wa, (e, t, n) => {
		var i = uc(), a = I(i);
		{
			let e = k(() => String(W(t).column_id));
			Q(a, {
				id: `filter-${n}`,
				label: `Column ${n + 1}`,
				get options() {
					return W(s);
				},
				get value() {
					return W(e);
				},
				onchange: (e) => W(t).column_id = Number(e)
			});
		}
		var o = z(a, 2);
		Q(o, {
			id: `operation-${n}`,
			label: `Condition ${n + 1}`,
			get options() {
				return c;
			},
			onchange: (e) => W(t).value = e === "state_is" ? "done" : "",
			get value() {
				return W(t).op;
			},
			set value(e) {
				W(t).op = e;
			}
		});
		var u = z(o, 2), d = (e) => {
			{
				let r = k(() => W(t).op === "state_is" ? l : void 0);
				Q(e, {
					id: `filter-value-${n}`,
					label: `Value ${n + 1}`,
					get options() {
						return W(r);
					},
					get value() {
						return W(t).value;
					},
					set value(e) {
						W(t).value = e;
					}
				});
			}
		}, f = k(() => !["is_empty", "is_not_empty"].includes(W(t).op));
		Y(u, (e) => {
			W(f) && e(d);
		});
		var p = z(u, 2);
		p.textContent = `Remove filter ${n + 1}`, O(i), G("click", p, () => W(r).splice(n, 1)), q(e, i);
	});
	var te = z(ee, 2), ne = (e) => {
		var t = dc();
		G("click", t, () => W(r).push({
			column_id: Number(W(s)[0].value),
			op: "is",
			value: ""
		})), q(e, t);
	};
	Y(te, (e) => {
		W(r).length < 10 && e(ne);
	});
	var re = z(te, 2);
	{
		let e = k(() => [{
			value: "",
			label: "Table order"
		}, ...W(s)]);
		Q(re, {
			id: "sort",
			label: "Sort by",
			get options() {
				return W(e);
			},
			get value() {
				return W(i);
			},
			set value(e) {
				F(i, e, !0);
			}
		});
	}
	var ie = z(re, 2), ae = (e) => {
		Q(e, {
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
				return W(a);
			},
			set value(e) {
				F(a, e, !0);
			}
		});
	};
	Y(ie, (e) => {
		W(i) && e(ae);
	}), O(w);
	var oe = z(w, 2), se = I(oe);
	we(2), O(oe), O(C), O(b), O(y), xo(y, (e) => n = e, () => n), G("click", g, d), G("click", se, f), q(e, p), tt();
}
Yi(["click"]);
// com.juanelojga.leads/ui/src/screens/Columns.svelte
var mc = K("<p role=\"alert\"> </p>"), hc = K("<button class=\"pana-button pana-button--ghost pana-button--sm\">Edit</button>"), gc = K("<button class=\"pana-button pana-button--ghost pana-button--sm\"> </button> <button class=\"pana-button pana-button--ghost pana-icon-button\"><!></button> <button class=\"pana-button pana-button--ghost pana-icon-button\"><!></button>", 1), _c = K("<li class=\"pana-list__item\"><span class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> </span></span> <span class=\"pana-list__end\"><!> <!></span></li>"), vc = K("<details class=\"panel\"><summary id=\"columns\" class=\"pana-button pana-button--secondary pana-button--sm\">Columns <!></summary> <div class=\"column-list\"><!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Columns\"></ul></div></details>");
function yc(e, t) {
	et(t, !0);
	let n = Eo(t, "store", 7), r = P(""), i = k(() => n().columns.filter((e) => !e.draft));
	async function a(e, t) {
		if (!(n().busy || e.position + t < 1 || e.position + t > W(i).length)) {
			F(r, ""), n().busy = "move";
			try {
				t ? await n().api.columnMoved({
					id: e.id,
					position: e.position + t
				}) : await n().api.columnHidden({
					id: e.id,
					hidden: !e.hidden
				}), await n().refresh();
			} catch (e) {
				F(r, os(e, "Couldn't update this column. Try again."), !0);
			} finally {
				n().busy = "";
			}
		}
	}
	var o = vc(), s = I(o);
	zo(z(I(s)), { name: "arrow-down-01" }), O(s);
	var c = z(s, 2), l = I(c), u = (e) => {
		var t = mc(), n = R(t, !0);
		B(() => J(n, W(r))), q(e, t);
	};
	Y(l, (e) => {
		W(r) && e(u);
	});
	var d = z(l, 2);
	X(d, 21, () => n().columns, (e) => e.id, (e, t) => {
		var r = _c(), o = I(r), s = I(o), c = R(s, !0), l = R(z(s, 2), !0);
		O(o);
		var u = z(o, 2), d = I(u), f = (e) => {
			var r = hc();
			B(() => {
				Z(r, "id", `edit-column-${W(t).id ?? ""}`), Z(r, "aria-label", `Edit ${W(t).name ?? ""}`);
			}), G("click", r, () => n().open({
				screen: "column",
				table: n().route.table,
				column: W(t).id
			})), q(e, r);
		};
		Y(d, (e) => {
			W(t).builtin || e(f);
		});
		var p = z(d, 2), m = (e) => {
			var r = gc(), o = L(r), s = R(o, !0), c = z(o, 2);
			zo(I(c), { name: "arrow-up-01" }), O(c);
			var l = z(c, 2);
			zo(I(l), { name: "arrow-down-01" }), O(l), B(() => {
				Z(o, "aria-label", `${W(t).hidden ? "Show" : "Hide"} ${W(t).name ?? ""}`), Z(o, "aria-disabled", !!n().busy), J(s, W(t).hidden ? "Show" : "Hide"), Z(c, "aria-label", `Move ${W(t).name ?? ""} earlier`), Z(c, "aria-disabled", W(t).position === 1 || !!n().busy), Z(l, "aria-label", `Move ${W(t).name ?? ""} later`), Z(l, "aria-disabled", W(t).position === W(i).length || !!n().busy);
			}), G("click", o, () => a(W(t), 0)), G("click", c, () => a(W(t), -1)), G("click", l, () => a(W(t), 1)), q(e, r);
		};
		Y(p, (e) => {
			W(t).draft || e(m);
		}), O(u), O(r), B(() => {
			J(c, W(t).name), J(l, W(t).draft ? "Draft" : W(t).hidden ? "Hidden" : "Visible");
		}), q(e, r);
	}), O(d), O(c), O(o), So("open", "toggle", o, (e) => n().view.columnsOpen = e, () => n().view.columnsOpen), q(e, o), tt();
}
Yi(["click"]);
// com.juanelojga.leads/ui/src/screens/Table.svelte
var bc = (e, t = d, n = d) => {
	var r = oa(), i = L(r), a = (e) => {
		var r = aa();
		B((e) => J(r, e), [() => Yo(t(), n().type)]), q(e, r);
	}, o = (e) => {
		var n = xc(), r = R(n, !0);
		B(() => J(r, cs[t()?.state ?? "empty"])), q(e, n);
	};
	Y(i, (e) => {
		t()?.state === "done" ? e(a) : e(o, -1);
	}), q(e, r);
}, xc = K("<span class=\"secondary\"> </span>"), Sc = K("<input type=\"checkbox\" class=\"pana-checkbox\"/>"), Cc = K("<div class=\"toolbar\"><span role=\"status\"> </span> <button class=\"pana-button pana-button--secondary pana-button--sm\">Clear selection</button> <button class=\"pana-button pana-button--destructive pana-button--sm\">Remove</button></div>"), wc = K("<p role=\"alert\"> </p>"), Tc = K("<div class=\"pana-empty-state\" role=\"status\"><div class=\"pana-empty-state__text\"><h2 class=\"pana-empty-state__title\"> </h2> <p class=\"pana-empty-state__description\"> </p></div></div>"), Ec = K("<th scope=\"col\" data-width=\"1fr\" data-min-width=\"168\"><button class=\"cell-link\"> <!></button></th>"), Dc = K("<th scope=\"col\" data-width=\"1fr\" data-key=\"open\">Row</th>"), Oc = K("<button class=\"cell-link\"><!></button>"), kc = K("<td><!></td>"), Ac = K("<td><button class=\"cell-link\"> </button></td>"), jc = K("<tr><td><!></td><!></tr>"), Mc = K("<div class=\"pana-table-scroll grid\" id=\"grid\" role=\"region\"><table class=\"pana-table pana-table--hover\" data-pana-table=\"\"><thead><tr><th scope=\"col\" data-key=\"select\" data-width=\"48px\"><input type=\"checkbox\" class=\"pana-checkbox\" aria-label=\"Select all rows on this page\"/></th><!></tr></thead><tbody></tbody></table></div>"), Nc = K("<span class=\"pana-list__description\"> </span>"), Pc = K("<li class=\"pana-list__item\"><span class=\"pana-list__start\"><!></span> <button class=\"record\"><span class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <!></span> <!></button></li>"), Fc = K("<ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Rows\"></ul>"), Ic = K("<nav class=\"pana-pagination\" aria-label=\"Pagination\" data-pana-pagination=\"\"><span class=\"pana-pagination__summary\"> </span> <span class=\"pana-pagination__controls\"><button type=\"button\" class=\"pana-pagination__step\" aria-label=\"Previous page\"><!></button> <input class=\"pana-pagination__input\" type=\"number\" min=\"1\" aria-label=\"Page\"/> <span class=\"pana-pagination__total\"> </span> <button type=\"button\" class=\"pana-pagination__step\" aria-label=\"Next page\"><!></button></span></nav>"), Lc = K("<div class=\"heading\"><div><h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <p class=\"secondary\"> </p></div> <div class=\"toolbar\"><button class=\"pana-button pana-button--secondary\" id=\"import\">Import</button> <button class=\"pana-button pana-button--secondary\" id=\"add-column\">Add column</button> <button class=\"pana-button pana-button--primary\" id=\"add-row\"><!>Add row</button></div></div> <!> <div class=\"stack\"><!> <!> <!> <!> <!> <!> <!></div>", 1);
function Rc(e, t) {
	et(t, !0);
	let n = (e, t = d) => {
		var n = Sc();
		ao(n), B((e, t) => {
			Z(n, "aria-label", `Select ${e ?? ""}`), n.disabled = r().changing, so(n, t);
		}, [() => g(t()), () => W(a).selected.includes(t().id)]), G("change", n, () => _(t())), q(e, n);
	}, r = Eo(t, "store", 7), i = k(() => r().table), a = k(() => r().view), o = k(() => r().page), s = k(() => r().columns.filter((e) => !e.hidden && !e.draft)), c = k(() => r().columns.find((e) => e.builtin === "name")), l = k(() => r().columns.find((e) => e.builtin === "domain")), u = k(() => Math.ceil(W(o).matching / 100)), f = k(() => Math.floor(W(a).offset / 100) + 1), p = k(() => !!(W(a).search || W(a).filters.length)), m = P(an(window.innerWidth)), h = P(""), g = (e) => e.cells[W(c).id]?.value || "Row " + e.id;
	function _(e) {
		W(a).selected = W(a).selected.includes(e.id) ? W(a).selected.filter((t) => t !== e.id) : [...W(a).selected, e.id];
	}
	function v(e) {
		r().changeView({
			sort: String(e.id),
			direction: W(a).sort === String(e.id) && W(a).direction === "asc" ? "desc" : "asc"
		});
	}
	function y(e) {
		let t = (e) => r().changeView({ offset: (e.detail.page - 1) * 100 });
		return e.addEventListener("pana-page", t), { destroy: () => e.removeEventListener("pana-page", t) };
	}
	async function b() {
		let e = [...W(a).selected], t = ss(e.length);
		if (await r().confirm("Remove " + t + "?", "This removes the selected rows and their values from “" + W(i).name + "”.", "Remove " + t)) {
			if (JSON.stringify(e) !== JSON.stringify(W(a).selected)) F(h, "The selection changed. Review the rows and try again.");
			else {
				F(h, ""), r().busy = "remove";
				try {
					await r().api.rowsRemoved({
						table_id: W(i).id,
						row_ids: JSON.stringify(e)
					}), W(a).selected = [], await r().refresh(), Ao();
				} catch (e) {
					F(h, os(e, "Couldn't remove the rows. Check your connection and try again."), !0);
				} finally {
					r().busy = "";
				}
			}
		}
	}
	var x = Lc(), S = L(x), C = I(S), w = I(C), ee = R(w, !0), te = R(z(w, 2));
	O(C);
	var ne = z(C, 2), re = I(ne), ie = z(re, 2), ae = z(ie, 2);
	zo(I(ae), { name: "add-01" }), we(), O(ae), O(ne), O(S);
	var oe = z(S, 2);
	X(oe, 17, () => r().runs.filter((e, t) => t === 0 || e.state !== "finished"), (e) => e.id, (e, t) => {
		sc(e, {
			get store() {
				return r();
			},
			get run() {
				return W(t);
			}
		});
	});
	var se = z(oe, 2), ce = I(se), le = (e) => {
		pc(e, { get store() {
			return r();
		} });
	};
	Y(ce, (e) => {
		(W(o).total || W(p)) && e(le);
	});
	var ue = z(ce, 2);
	yc(ue, { get store() {
		return r();
	} });
	var de = z(ue, 2), fe = (e) => {
		var t = Cc(), n = I(t), i = R(n), o = z(n, 2), s = z(o, 2);
		O(t), B(() => {
			J(i, `${W(a).selected.length ?? ""} selected on this page`), s.disabled = !!r().busy, Z(s, "aria-busy", r().busy === "remove");
		}), G("click", o, () => W(a).selected = []), G("click", s, b), q(e, t);
	};
	Y(de, (e) => {
		W(a).selected.length && e(fe);
	});
	var pe = z(de, 2), me = (e) => {
		var t = wc(), n = R(t, !0);
		B(() => J(n, W(h))), q(e, t);
	};
	Y(pe, (e) => {
		W(h) && e(me);
	});
	var T = z(pe, 2), he = (e) => {
		var t = Tc(), n = I(t), r = I(n), a = R(r, !0), o = R(z(r, 2), !0);
		O(n), O(t), B(() => {
			J(a, W(p) ? "No matching rows" : "No rows yet"), J(o, W(p) ? "Try another search or clear your filters." : W(i).kind === "companies" ? "Ask Pana: Add Atlas at atlas.example to " + W(i).name : "Ask Pana: Add Alex to " + W(i).name);
		}), q(e, t);
	};
	Y(T, (e) => {
		!W(o).matching && !r().changing && e(he);
	});
	var ge = z(T, 2), _e = (e) => {
		var t = oa();
		ha(L(t), () => W(s).map((e) => e.id).join(","), (e) => {
			var t = Mc(), l = I(t), u = I(l), d = I(u), f = I(d), p = I(f);
			ao(p), O(f), X(z(f), 17, () => W(s), (e) => e.id, (e, t) => {
				var n = Ec(), r = I(n), i = I(r, !0), o = z(i), s = (e) => {
					{
						let t = k(() => W(a).direction === "asc" ? "arrow-up-01" : "arrow-down-01");
						zo(e, { get name() {
							return W(t);
						} });
					}
				}, c = k(() => String(W(t).id) === W(a).sort);
				Y(o, (e) => {
					W(c) && e(s);
				}), O(r), O(n), B((e) => {
					Z(n, "data-key", W(t).id), Z(n, "aria-sort", e), J(i, W(t).name);
				}, [() => String(W(t).id) === W(a).sort ? W(a).direction === "asc" ? "ascending" : "descending" : void 0]), G("click", r, () => v(W(t))), q(e, n);
			}, (e) => {
				q(e, Dc());
			}), O(d), O(u);
			var m = z(u);
			X(m, 21, () => W(o).items, (e) => e.id, (e, t) => {
				var o = jc(), l = I(o), u = I(l);
				n(u, () => W(t)), O(l), X(z(l), 19, () => W(s), (e) => e.id, (e, n, a) => {
					var o = kc(), l = I(o), u = (e) => {
						var a = Oc();
						bc(I(a), () => W(t).cells[W(n).id], () => W(n)), O(a), B((e) => {
							Z(a, "id", `row-${W(t).id ?? ""}`), Z(a, "aria-label", `Open ${e ?? ""}`);
						}, [() => g(W(t))]), G("click", a, () => r().open({
							screen: "row",
							table: W(i).id,
							row: W(t).id
						})), q(e, a);
					}, d = k(() => W(n).id === W(c).id || !W(s).includes(W(c)) && W(a) === 0), f = (e) => {
						bc(e, () => W(t).cells[W(n).id], () => W(n));
					};
					Y(l, (e) => {
						W(d) ? e(u) : e(f, -1);
					}), O(o), q(e, o);
				}, (e) => {
					var n = Ac(), a = I(n), o = R(a);
					O(n), B(() => {
						Z(a, "id", `row-${W(t).id ?? ""}`), J(o, `Open row ${W(t).id ?? ""}`);
					}), G("click", a, () => r().open({
						screen: "row",
						table: W(i).id,
						row: W(t).id
					})), q(e, n);
				}), O(o), B((e) => {
					Z(o, "data-key", W(t).id), Z(o, "aria-selected", e);
				}, [() => W(a).selected.includes(W(t).id)]), q(e, o);
			}), O(m), O(l), Ra(l, (e, t) => ko?.(e, t), () => ["PanaTable"]), O(t), B(() => {
				Z(t, "aria-busy", r().changing), Z(t, "aria-label", `Rows in ${W(i).name ?? ""}`), p.disabled = !W(o).items.length || r().changing, so(p, !!W(o).items.length && W(a).selected.length === W(o).items.length), p.indeterminate = !!W(a).selected.length && W(a).selected.length < W(o).items.length;
			}), G("change", p, (e) => W(a).selected = e.currentTarget.checked ? W(o).items.map((e) => e.id) : []), q(e, t);
		}), q(e, t);
	}, ve = (e) => {
		var t = Fc();
		X(t, 21, () => W(o).items, (e) => e.id, (e, t) => {
			var a = Pc(), o = I(a), s = I(o);
			n(s, () => W(t)), O(o);
			var c = z(o, 2), u = I(c), d = I(u), f = R(d, !0), p = z(d, 2), m = (e) => {
				var n = Nc(), r = R(n, !0);
				B(() => J(r, W(t).cells[W(l).id]?.value)), q(e, n);
			};
			Y(p, (e) => {
				W(l) && e(m);
			}), O(u), zo(z(u, 2), { name: "arrow-right-01" }), O(c), O(a), B((e, n) => {
				Z(c, "id", `row-${W(t).id ?? ""}`), Z(c, "aria-label", `Open ${e ?? ""}`), J(f, n);
			}, [() => g(W(t)), () => g(W(t))]), G("click", c, () => r().open({
				screen: "row",
				table: W(i).id,
				row: W(t).id
			})), q(e, a);
		}), O(t), B(() => Z(t, "aria-busy", r().changing)), q(e, t);
	};
	Y(ge, (e) => {
		W(m) >= 620 ? e(_e) : W(o).items.length && e(ve, 1);
	});
	var ye = z(ge, 2), be = (e) => {
		var t = Ic(), n = I(t), r = R(n), i = z(n, 2), s = I(i);
		zo(I(s), { name: "arrow-left-01" }), O(s);
		var c = z(s, 2);
		ao(c);
		var l = z(c, 2), d = R(l), p = z(l, 2);
		zo(I(p), { name: "arrow-right-01" }), O(p), O(i), O(t), Ra(t, (e) => y?.(e)), B(() => {
			Z(t, "data-pages", W(u)), Z(t, "data-page", W(f)), J(r, `${W(a).offset + 1}–${W(a).offset + W(o).items.length} of ${W(o).matching ?? ""}`), s.disabled = !W(a).offset, oo(c, W(f)), Z(c, "max", W(u)), J(d, `of ${W(u) ?? ""}`), p.disabled = !W(o).next;
		}), q(e, t);
	};
	Y(ye, (e) => {
		W(u) > 1 && e(be);
	}), O(se), B((e, t) => {
		J(ee, W(i).name), J(te, `${W(i).kind === "companies" ? "Companies" : "People"} · ${e ?? ""}${t ?? ""}`);
	}, [() => W(p) ? W(o).matching.toLocaleString() + " of " : "", () => ss(W(o).total)]), Co("innerWidth", (e) => F(m, e, !0)), G("click", re, () => r().open({
		screen: "new",
		table: W(i).id
	})), G("click", ie, () => r().open({
		screen: "column",
		table: W(i).id
	})), G("click", ae, () => r().open({
		screen: "add",
		table: W(i).id
	})), q(e, x), tt();
}
Yi(["change", "click"]);
// com.juanelojga.leads/ui/src/App.svelte
var zc = K("<div class=\"pana-banner__end\"><button class=\"pana-button pana-button--secondary pana-button--sm\">Try again</button></div>"), Bc = K("<div class=\"pana-banner-frame\" tabindex=\"-1\"><div><div class=\"pana-banner__content\"><div class=\"pana-banner__description\"> </div></div> <!></div></div>"), Vc = K("<div class=\"pana-skeleton\" aria-hidden=\"true\"></div>"), Hc = K("<div class=\"loading\" aria-busy=\"true\"></div>"), Uc = K("<div><!> <!></div> <!>", 1);
function Wc(e, t) {
	et(t, !0);
	let n = new ls(t.api), r = k(() => n.route);
	Do(() => n.watch());
	var i = Uc(), a = L(i);
	let o;
	var s = I(a), c = (e) => {
		var t = Bc(), r = I(t);
		let i;
		var a = I(r), o = R(I(a), !0);
		O(a);
		var s = z(a, 2), c = (e) => {
			var t = zc();
			G("click", R(t), () => n.refresh()), q(e, t);
		};
		Y(s, (e) => {
			n.problem && e(c);
		}), O(r), O(t), B(() => {
			Z(t, "role", n.problem ? "alert" : "status"), i = Ba(r, 1, "pana-banner", null, i, {
				"pana-banner--warning": !!n.problem,
				"pana-banner--info": !n.problem
			}), J(o, n.problem || n.notice);
		}), q(e, t);
	};
	Y(s, (e) => {
		(n.problem || n.notice) && e(c);
	});
	var l = z(s, 2), u = (e) => {
		var t = oa(), i = L(t), a = (e) => {
			var t = Hc();
			X(t, 20, () => [
				0,
				1,
				2,
				3
			], (e) => e, (e, t) => {
				var n = Vc();
				B(() => Ha(n, `--pana-skeleton-height: 32px; --pana-skeleton-index: ${t ?? ""}`)), q(e, n);
			}), O(t), B(() => Z(t, "aria-label", `Loading ${W(r).screen ?? ""}`)), q(e, t);
		};
		Y(i, (e) => {
			n.problem || e(a);
		}), q(e, t);
	}, d = (e) => {
		Rs(e, { get store() {
			return n;
		} });
	}, f = (e) => {
		nc(e, { get store() {
			return n;
		} });
	}, p = (e) => {
		Cs(e, { get store() {
			return n;
		} });
	}, m = (e) => {
		As(e, { get store() {
			return n;
		} });
	}, h = (e) => {
		bs(e, { get store() {
			return n;
		} });
	}, g = (e) => {
		Rc(e, { get store() {
			return n;
		} });
	};
	Y(l, (e) => {
		n.ready ? W(r).screen === "tables" ? e(d, 1) : W(r).screen === "new" ? e(f, 2) : W(r).screen === "add" ? e(p, 3) : W(r).screen === "column" ? e(m, 4) : W(r).screen === "row" && n.row ? e(h, 5) : n.table && e(g, 6) : e(u);
	}), O(a);
	var _ = z(a, 2), v = (e) => {
		Ms(e, { get decision() {
			return n.decision;
		} });
	};
	Y(_, (e) => {
		n.decision && e(v);
	}), B(() => o = Ba(a, 1, "page", null, o, { wide: W(r).screen === "table" })), q(e, i), tt();
}
Yi(["click"]);
// com.juanelojga.leads/ui/src/main.ts
function Gc(e) {
	let t = document.getElementById("app");
	if (!t) throw Error("#app is missing from index.html");
	return la(Wc, {
		target: t,
		props: { api: ns(e) }
	});
}
export { Gc as start };
