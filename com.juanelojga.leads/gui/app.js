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
var h = 1 << 24, g = 1024, _ = 2048, v = 4096, y = 8192, b = 16384, x = 32768, S = 1 << 25, C = 65536, w = 1 << 19, ee = 1 << 20, T = 1 << 25, te = 1 << 21, ne = 1 << 22, re = 1 << 23, ie = 1 << 26, ae = Symbol("$state"), oe = Symbol("component"), se = Symbol("legacy props"), ce = Symbol("attributes"), le = Symbol("class"), ue = Symbol("style"), de = Symbol("text"), fe = Symbol("form reset");
new class extends Error {
	name = "StaleReactionError";
	message = "The reaction that called `getAbortSignal()` was re-run or destroyed";
}();
var pe = !!globalThis.document?.contentType && globalThis.document.contentType.includes("xml"), me = {}, he = Symbol("uninitialized"), ge = "http://www.w3.org/2000/svg", _e = "http://www.w3.org/1998/Math/MathML";
function ve() {
	console.warn("https://svelte.dev/e/derived_inert");
}
function ye(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
function be() {
	console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function xe() {
	console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
// node_modules/svelte/src/internal/client/dom/hydration.js
var E = !1;
function Se(e) {
	E = e;
}
var D;
function Ce(e) {
	if (e === null) throw ye(), me;
	return D = e;
}
function we() {
	return Ce(xn(D));
}
function O(e) {
	if (E) {
		if (xn(D) !== null) throw ye(), me;
		D = e;
	}
}
function Te(e = 1) {
	if (E) {
		for (var t = e, n = D; t--;) n = xn(n);
		D = n;
	}
}
function Ee(e = !0) {
	for (var t = 0, n = D;;) {
		if (An(n) === 8) {
			var r = Bn(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = xn(n);
		e && Ln(n), n = i;
	}
}
function De(e) {
	if (!e || An(e) !== 8) throw ye(), me;
	return Bn(e) ?? "";
}
// node_modules/svelte/src/internal/client/reactivity/equality.js
function Oe(e) {
	return e === this.v;
}
function ke(e, t) {
	return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
}
function Ae(e) {
	return !ke(e, this.v);
}
// node_modules/svelte/src/internal/shared/errors.js
function je(e) {
	throw Error("https://svelte.dev/e/lifecycle_outside_component");
}
function Me(e, t, n) {
	throw Error("https://svelte.dev/e/each_key_duplicate");
}
function Ne(e) {
	throw Error("https://svelte.dev/e/effect_in_teardown");
}
function Pe() {
	throw Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Fe(e) {
	throw Error("https://svelte.dev/e/effect_orphan");
}
function Ie() {
	throw Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Le() {
	throw Error("https://svelte.dev/e/invalid_bundler_config");
}
function Re(e) {
	throw Error("https://svelte.dev/e/props_invalid_value");
}
function ze() {
	throw Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Be() {
	throw Error("https://svelte.dev/e/state_prototype_fixed");
}
function Ve() {
	throw Error("https://svelte.dev/e/state_unsafe_mutation");
}
function He() {
	throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
// node_modules/svelte/src/internal/shared/clone.js
var Ue = [];
function We(e, t = !1, n = !1) {
	return Ge(e, new Map(), "", Ue, null, n);
}
function Ge(t, n, r, i, a = null, o = !1) {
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
				d in t && (u[d] = Ge(f, n, r, i, null, o));
			}
			return u;
		}
		if (l(t) === s) {
			u = {}, n.set(t, u), a !== null && n.set(a, u);
			for (var p of Object.keys(t)) u[p] = Ge(t[p], n, r, i, null, o);
			return u;
		}
		if (t instanceof Date) return t.getTime(), structuredClone(t);
		if (typeof t.toJSON == "function" && !o) return Ge(t.toJSON(), n, r, i, t);
	}
	if (t instanceof EventTarget) return t;
	try {
		return structuredClone(t);
	} catch {
		return t;
	}
}
// node_modules/svelte/src/internal/client/dom/task.js
var Ke = [];
function qe() {
	var e = Ke;
	Ke = [], f(e);
}
function Je(e) {
	if (Ke.length === 0 && !Ot) {
		var t = Ke;
		queueMicrotask(() => {
			t === Ke && qe();
		});
	}
	Ke.push(e);
}
function Ye() {
	for (; Ke.length > 0;) qe();
}
// node_modules/svelte/src/internal/client/reactivity/status.js
var Xe = ~(_ | v | g);
function Ze(e, t) {
	e.f = e.f & Xe | t;
}
function Qe(e) {
	e.f & 512 || e.edges === null ? Ze(e, g) : Ze(e, v);
}
// node_modules/svelte/src/internal/client/context.js
var $e = null;
function et(e) {
	$e = e;
}
function tt(e, t = !1, n) {
	$e = {
		p: $e,
		i: !1,
		c: null,
		e: null,
		s: e,
		x: null,
		r: B,
		l: null
	};
}
function nt(e) {
	var t = $e, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) ur(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, $e = t.p, rt(e);
}
function rt(e = {}) {
	return i(e, oe, { value: !0 }), e;
}
function it() {
	return !0;
}
// node_modules/svelte/src/internal/client/custom-renderer/state.js
var at = null;
// node_modules/svelte/src/internal/client/reactivity/async.js
function ot(e, t, n, r) {
	r(t.map(it() ? ct : ut));
}
function st(e) {
	for (; e.merged !== null;) e = e.merged;
	return e;
}
function ct(e) {
	var t = 2 | _;
	return B !== null && (B.f |= w), {
		ctx: $e,
		deps: null,
		dv: null,
		edges: null,
		effects: null,
		equals: Oe,
		f: t,
		fn: e,
		reactions: null,
		rv: 0,
		v: he,
		wv: 0,
		parent: B,
		ac: null
	};
}
var lt = Symbol("obsolete");
function k(e) {
	let t = ct(e);
	return Gr(t), t;
}
function ut(e) {
	let t = ct(e);
	return t.equals = Ae, t;
}
function dt(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) xr(t[n]);
	}
}
function ft(e) {
	var t = B, n = e.parent;
	if (!Lr && n !== null && e.v !== he && n.f & 24576) return ve(), Qe(e), e.v;
	Ur(n);
	try {
		return dt(e), yi(e);
	} finally {
		Ur(t);
	}
}
function pt(e) {
	var t = e;
	if (pi(t)) {
		var n = Tt?.records, r = n?.get(t);
		r !== void 0 && ui(r.deps, r.dv) ? (n.delete(t), Ei(t, r)) : ft(t);
	}
}
function mt(e) {
	var t = wt, n = t.get(e);
	if (n !== void 0 || ni !== null && !(e.f & 512) && (n = oi(e), n !== void 0)) return n;
	var r = ri, i = Tt, a = j.get(e), o = a ?? e, s = a === void 0 ? (e.f & ie) !== 0 : a.assigned, c = i.get_record(e);
	return s && !di((c ?? e).deps, o.wv) ? n = o : c !== void 0 && ui(c.deps, c.dv) ? n = c : a === void 0 && !s && e.dv !== null && ui(e.deps, e.dv) ? n = e : (ft(e), n = i.records?.get(e) ?? e), e.f & 512 ? t.set(e, n) : ni !== null && si(e, n, r), n;
}
function ht(e) {
	if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = d), ji(t), yr(t));
}
function gt(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && Mi(t);
}
// node_modules/svelte/src/internal/client/reactivity/batch.js
var _t = null, vt = null, A = null, yt = null, bt = null;
function xt(e) {
	bt = e;
}
function St(e) {
	var t = bt = {
		reverted_values: new Map(bt?.reverted_values),
		derived_cache: new Map(),
		parent: bt
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function Ct(e) {
	for (var t = bt; t !== null; t = t.parent) t.reverted_values.delete(e), t.derived_cache.clear();
}
var j = null, wt = null, Tt = null, Et = null, Dt = new Set(), Ot = !1, kt = null, At = null, jt = 0, Mt = null, Nt = 0, Pt = 1, Ft = null, It = class e {
	id = Pt++;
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
		vt === null ? _t = vt = this : (vt.next = this, this.prev = vt), vt = this;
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
		if (A = yt = this, this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (bt?.derived_cache.clear(), this.started = !0, Ft = this.id, this.#a.size > 0) {
			for (let [e, t] of this.#a) this.#S(e, t);
			this.#a.clear();
		}
		this.activate();
		for (var n = kt = [], r = [], i = At = []; this.#o.length > 0;) {
			jt++ > 1e3 && (this.#w(), Rt());
			for (let e of this.#f()) try {
				this.#h(e, n, r);
			} catch (t) {
				throw Jt(e, !0), this.#u() || this.discard(), t;
			}
			if (this.#o.length > 0) {
				for (let e of r) this.#o.push(e);
				for (let e of n) this.#o.push(e);
				r.length = 0, n.length = 0;
			}
		}
		if (A = null, i.length > 0) {
			var a = e.ensure();
			for (let e of i) e.f & 1024 || a.schedule(e, v);
		}
		if (kt = null, At = null, this.merge_requests.size > 0) {
			let e = Array.from(this.merge_requests, st).filter((e) => e !== this && e.linked && !e.is_fork).sort((e, t) => e.id - t.id);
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
			for (let e of this.#s) Jt(e);
			return i.length > 0 ? A : null;
		}
		let l = this.#g();
		if (l) return this.#b(r), this.#b(n), l.#v(this), l;
		this.#C(!0), this.#x(this.#e);
		var u = zt, d = Bt;
		try {
			zt = !0, Wt(n, Wt(r));
		} finally {
			zt = u, Bt = d;
		}
		this.#i?.resolve();
		var f = A;
		if (this.#n.size === 0 && (this.#o.length === 0 || f !== null) && this.#w(), f !== null && bt !== null) for (let [e, t] of bt.reverted_values) f.previous.get(e)?.wv !== t.wv && bt.reverted_values.delete(e);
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
			r !== 0 && (this.#y(n, n.dv === null ? v : r), Ze(n, g));
		}
	}
	capture(e, t, n, r = !1, i = null) {
		var a = this.previous.get(e), o = Gt(this, e);
		a === void 0 && (a = o?.previous.get(e), a !== void 0 || e.v === he && e.f & 4194306 || (a = {
			v: e.v,
			wv: e.wv,
			e: (e.f & re) !== 0,
			assigned: (e.f & ie) !== 0
		}), a !== void 0 && this.previous.set(e, a)), Lr ? Ct(e) : a !== void 0 && (bt?.reverted_values.set(e, a), bt?.derived_cache.clear());
		var s = {
			v: t,
			wv: n ? e.wv : ci(),
			e: r,
			assigned: !!(e.f & 2),
			async: (e.f & ne) !== 0
		};
		this.current.set(e, s), zt && (Bt ??= new Set()).add(e), j?.set(e, s), n && ii(), wt?.delete(e), !this.is_fork && o !== null && o.previous.set(e, s), !this.is_fork && !n && o === null && Kt(e, s), n || (Mt = null, Nt = 0, this.mark(e, _, i), Mt = null, dr && Yt.size > 0 && Xt === 0 && rn());
	}
	deactivate() {
		A = yt = j = wt = Tt = null;
	}
	flush() {
		var e = St(this.previous);
		try {
			if (this.#p(), Dt.size > 0) for (let e of Dt) Dt.delete(e), e.linked && !e.#l && e.#p();
		} finally {
			jt = 0, Et = null, kt = null, At = null, bt = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#x(this.#t);
		for (let e of this.async_deriveds.values()) e.reject(lt);
		this.#w(), this.#i?.resolve();
	}
	commit_writes() {}
	increment(e) {}
	decrement(e) {}
	oncommit(e) {
		this.#e.set(e, Ht?.size ? Ht : null);
	}
	ondiscard(e) {
		this.#t.set(e, Ht?.size ? Ht : null);
	}
	#x(e) {
		Li(() => {
			for (let [n, r] of e) if (r === null) n(this);
			else {
				var t = St();
				for (let [e, n] of r) t.reverted_values.has(e) && t.reverted_values.set(e, n);
				try {
					n(this);
				} finally {
					bt = t.parent;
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
			yt === null && !Ot && Je(() => {
				t.started || t.flush();
			});
		}
		return A;
	}
	activate() {
		A = this, Tt = this, Ft !== this.id && (Ft = null), j = wt = null;
	}
	get_record(e) {
		for (var t = this.records?.get(e), n = this.folded.length; t === void 0 && n--;) t = this.folded[n].records?.get(e);
		return t;
	}
	mark(e, t, n = null) {
		var r = e.reactions;
		if (r !== null) {
			var i = it(), a = r.length;
			if (Nt += a, Nt > 1e5 && Mt === null && (Mt = new Set()), Mt !== null) {
				if (Mt.has(e)) return;
				Mt.add(e);
			}
			for (var o = 0; o < a; o++) {
				var s = r[o], c = s.f;
				if (i || s !== B) {
					var l = (c & _) === 0;
					if (dr && c & 131072) this.is_fork || (l && Ze(s, t), Yt.add(s));
					else if (c & 2) {
						l && Ze(s, t);
						var u = s;
						wt?.delete(u), this.mark(u, v, n);
					} else if (l) {
						var d = s;
						c & 16 && Vt !== null && (Ze(d, t), Vt.add(d)), n === null ? this.schedule(d, t) : (Ze(d, t), n.push(d));
					}
				}
			}
		}
	}
	schedule(e, t) {
		if (Et = e, Tt !== null && Tt !== this && e !== z) this.#y(e, e.f & 2097152 ? t : v);
		else {
			if (yt !== this && z === null) {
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
		e.f & 2048 || Ze(e, t), this.#o.push(e);
	}
	#C(e = !1) {
		var t = this.records;
		if (t !== null) {
			this.records = null;
			for (let [r, i] of t) if (!(r.f & 16386)) {
				var n = !!(r.f & 4194304) && gi(i) && !gi(r);
				if (e && !n && (Ei(r, i), r.f & 4194304)) for (let e = _t; e !== null; e = e.next) e !== this && !e.records?.has(r) && e.async_deriveds.get(r)?.reject(lt);
				Oi(r);
			}
		}
	}
	#w() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null ? _t = t : e.next = t, t === null ? vt = e : t.prev = e, this.linked = !1, this.#C();
		}
	}
};
function Lt(e) {
	var t = Ot, n = Tt === A ? null : Tt;
	Ot = !0;
	try {
		var r;
		for (e && (Lt(), r = e());;) {
			if (Ye(), A === null) return r;
			A.flush();
		}
	} finally {
		Ot = t, Tt = n;
	}
}
function Rt() {
	try {
		Ie();
	} catch (e) {
		rr(e, Et);
	}
}
var zt = !1, Bt = null, Vt = null, Ht = null;
function Ut(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function Wt(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !A?.is_skipped(i) && !Ut(i) && pi(i)) {
			Vt = new Set();
			var a = Zr;
			if (Mi(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && Cr(i), Vt?.size > 0) {
				var o = bt;
				t !== null && St(t);
				var s = Ht;
				Ht = new Map(t);
				try {
					for (let e of Vt) {
						if (e.f & 24576 || A?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) Vt.has(n) && (Vt.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || A?.is_skipped(n) || Mi(n);
						}
					}
				} finally {
					Ht = s, Vt?.clear(), bt = o;
				}
			}
			if (Zr !== a && A !== null && Bt !== null) for (let e of Bt) {
				var c = A.current.get(e);
				c !== void 0 && c.wv > a && (t ??= new Map()).set(e, c);
			}
		}
		Bt?.clear();
	}
	return Vt = null, t;
}
function Gt(e, t) {
	for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
	return n;
}
function Kt(e, t) {
	ii(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | re : e.f & ~re, e.f & 2 && (e.f |= ie, Qe(e));
}
function qt(e) {
	var t = j, n = wt, r = Tt;
	j = wt = Tt = null;
	try {
		e();
	} finally {
		j = t, wt = n, Tt = r;
	}
}
function Jt(e, t = !1) {
	if (!(!t && e.f & 32 && e.f & 1024)) {
		Ze(e, g);
		for (var n = e.first; n !== null;) Jt(n, t), n = n.next;
	}
}
// node_modules/svelte/src/internal/client/dev/tracing.js
var Yt = new Set(), Xt = 0;
function Zt(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: Oe,
		rv: 0,
		wv: 0
	};
}
function M(e, t) {
	let n = Zt(e, t);
	return Gr(n), n;
}
function Qt(e, t = !1, n = !0) {
	let r = Zt(e);
	return t || (r.equals = Ae), r;
}
function $t(e) {
	z !== null && (!Vr || z.f & 131072) && it() && z.f & 4325394 && (Wr === null || !Wr.has(e)) && Ve();
}
function N(e, t, n = !1) {
	return $t(e), en(e, t, n);
}
function en(e, t, n = !1) {
	return nn(e, n ? un(t) : t, At);
}
function tn(e, t) {
	return $t(e), nn(e, t, At);
}
function nn(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = j?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = It.ensure();
		(e.f & 67110914) == 2050 && ft(e), a.capture(e, t, r, !1, n), it() && B !== null && B.f & 1024 && !(B.f & 96) && (Yr === null ? Xr([e]) : Yr.push(e));
	} else Lr && Ct(e);
	return t;
}
function rn() {
	qt(an);
}
function an() {
	for (let e of Yt) {
		e.f & 1024 && Ze(e, v);
		let t;
		try {
			t = pi(e);
		} catch {
			t = !0;
		}
		t && Mi(e);
	}
	Yt.clear();
}
function on(e, t = 1) {
	var n = H(e), r = t === 1 ? n++ : n--;
	return tn(e, n), r;
}
function sn(e) {
	en(e, e.v + 1);
}
function cn(e) {
	return (j?.get(e) ?? e).v;
}
function ln(e) {
	return ((Lr && e.wv <= Rr ? bt?.reverted_values.get(e) : void 0) ?? j?.get(e) ?? e).v;
}
function un(t) {
	if (typeof t != "object" || !t || ae in t || oe in t) return t;
	let n = l(t);
	if (n !== s && n !== c) return t;
	var r = new Map(), i = e(t), o = M(0), u = null, d = $r, f = (e) => {
		if ($r === d) return e();
		var t = z, n = $r;
		Hr(null), ei(d);
		var r = e();
		return Hr(t), ei(n), r;
	};
	i && r.set("length", M(t.length, u));
	var p = (e, t) => f(() => {
		var e = t?.writable ? t.value : he, n = M(e, u);
		try {
			n.v = un(e);
		} catch {}
		return n;
	});
	return new Proxy(t, {
		defineProperty(e, t, n) {
			"value" in n && n.configurable !== !1 && n.enumerable !== !1 && n.writable !== !1 || ze(), $t(o);
			var i = r.get(t);
			return i === void 0 ? f(() => {
				var e = M(n.value, u);
				return r.set(t, e), e;
			}) : en(i, n.value, !0), !0;
		},
		deleteProperty(e, t) {
			$t(o);
			var n = r.get(t);
			return n === void 0 && t in e && (n = p(t, a(e, t)), r.set(t, n)), n !== void 0 && (en(n, he), sn(o)), !0;
		},
		get(e, n, i) {
			if (n === ae) return t;
			var o = r.get(n), s = n in e;
			if (o === void 0 && (!s || a(e, n)?.writable) && (o = f(() => M(un(s ? e[n] : he), u)), r.set(n, o)), o !== void 0) {
				var c = H(o);
				return c === he ? void 0 : c;
			}
			return Reflect.get(e, n, i);
		},
		getOwnPropertyDescriptor(e, t) {
			this.has?.(e, t);
			var n = Reflect.getOwnPropertyDescriptor(e, t), i = r.get(t);
			if (i !== void 0) {
				var a = H(i);
				if (a === he) return;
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
			return n !== void 0 || (B !== null || z !== null) && (!i || a(e, t)?.writable) ? (n === void 0 && (n = f(() => M(i ? un(e[t]) : he, u)), r.set(t, n)), H(n) !== he) : i;
		},
		set(e, t, n, s) {
			$t(o);
			var c = r.get(t), l = t in e;
			if (i && t === "length") for (var u = n; u < cn(c); u += 1) {
				var d = r.get(u + "");
				d === void 0 && u in e && (d = p(u + "", a(e, u)), r.set(u + "", d)), d !== void 0 && en(d, he);
			}
			var m = a(e, t);
			if (c === void 0) (!l || m?.writable) && (c = p(t, m), en(c, un(n)), r.set(t, c));
			else {
				l = cn(c) !== he;
				var h = f(() => un(n));
				en(c, h);
			}
			if (m?.set && m.set.call(s, n), !l) {
				if (i && typeof t == "string") {
					var g = r.get("length"), _ = Number(t);
					Number.isInteger(_) && _ >= cn(g) && en(g, _ + 1);
				}
				sn(o);
			}
			return !0;
		},
		ownKeys(e) {
			H(o);
			var t = Reflect.ownKeys(e).filter((e) => {
				var t = r.get(e);
				return t === void 0 || ln(t) !== he;
			});
			for (var [n, i] of r) ln(i) !== he && !(n in e) && t.push(n);
			return t;
		},
		setPrototypeOf() {
			Be();
		}
	});
}
function dn(e) {
	try {
		if (typeof e == "object" && e && ae in e) return e[ae];
	} catch {}
	return e;
}
function fn(e, t) {
	return Object.is(dn(e), dn(t));
}
// node_modules/svelte/src/internal/client/dom/operations.js
var pn, mn = Le, hn = Le;
function gn() {
	if (pn === void 0) {
		pn = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		mn = a(t, "firstChild").get, hn = a(t, "nextSibling").get, u(e) && (e[le] = void 0, e[ce] = null, e[ue] = void 0, e.__e = void 0), u(n) && (n[de] = void 0);
	}
}
function _n(e) {
	return document.createTextNode(e);
}
function vn() {
	return document.createTextNode("");
}
function yn() {
	return document.createTextNode("");
}
function bn(e) {
	return mn.call(e);
}
function xn(e) {
	return hn.call(e);
}
function P(e, t) {
	if (!E) return bn(e);
	var n = bn(D);
	if (n === null) n = Pn(D, vn());
	else if (t && An(n) !== 3) {
		var r = vn();
		return Fn(n, r), Ce(r), r;
	}
	return t && On(n), Ce(n), n;
}
function F(e, t = !1) {
	if (!E) {
		var n = bn(e);
		return kn(n) && Bn(n) === "" ? xn(n) : n;
	}
	if (t) {
		if (An(D) !== 3) {
			var r = vn();
			return D && Fn(D, r), Ce(r), r;
		}
		On(D);
	}
	return D;
}
function I(e, t = !1) {
	if (!E) return bn(e);
	var n = P(e, t);
	return O(e), n;
}
function L(e, t = 1, n = !1) {
	let r = E ? D : e;
	for (var i; t--;) i = r, r = xn(r);
	if (!E) return r;
	if (n) {
		if (An(r) !== 3) {
			var a = vn();
			return r === null ? i && In(i, a) : Fn(r, a), Ce(a), a;
		}
		On(r);
	}
	return Ce(r), r;
}
function Sn(e) {
	e.textContent = "";
}
function Cn() {
	return Ht !== null && (B.f & x) !== 0;
}
function wn(e, t, n) {
	return t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function Tn() {
	return document.createDocumentFragment();
}
function En(e = "") {
	return document.createComment(e);
}
function Dn(e, t, n = "") {
	if (t.startsWith("xlink:")) e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
	else return e.setAttribute(t, n);
}
function On(e) {
	if (e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && An(t) === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function kn(e) {
	return e instanceof Comment;
}
function An(e) {
	if (e != null) return e.nodeType;
}
function jn(e) {
	return e.nodeName;
}
function Mn(e) {
	return e.lastChild;
}
function Nn(e) {
	return e.parentNode;
}
function Pn(e, t) {
	return e.appendChild(t);
}
function Fn(e, t) {
	e.before(t);
}
function In(e, t) {
	e.after(t);
}
function Ln(e) {
	e.remove();
}
function Rn(e, t) {
	return e.removeChild(t);
}
function zn(e, t) {
	e.nodeValue = t;
}
function Bn(e) {
	return e.nodeValue;
}
function Vn(e, t) {
	e.value = t ?? "";
}
function Hn(e, t) {
	e.checked = t;
}
function Un(e, t) {
	let n = e.value;
	e.defaultValue = t, e.value = n;
}
function Wn(e, t) {
	let n = e.checked;
	e.defaultChecked = t, e.checked = n;
}
function Gn(e, t) {
	return e.getAttribute(t);
}
function Kn(e, t) {
	e.removeAttribute(t);
}
function qn(e, t) {
	return e.hasAttribute(t);
}
function Jn(e, t) {
	e.innerHTML = t;
}
function Yn(e, t) {
	return document.importNode(e, t);
}
function Xn(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function Zn(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
function Qn(e, t, n, r) {
	e.style.setProperty(t, n, r);
}
function $n(e, t) {
	e.style.removeProperty(t);
}
function er(e, t) {
	e.style.cssText = t;
}
function tr(e, t, n) {
	e.classList.toggle(t, n);
}
// node_modules/svelte/src/internal/client/error-handling.js
function nr(e) {
	var t = B;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	rr(e, t);
}
function rr(e, t) {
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
function ir(e) {
	B === null && (z === null && Fe(e), Pe()), Lr && Ne(e);
}
function ar(e, t) {
	var n = t.last;
	n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function or(e, t) {
	var n = B;
	n !== null && n.f & 8192 && (e |= y);
	var r = {
		ctx: $e,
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
		r: at
	}, i = r;
	if (e & 4) kt === null ? It.ensure().schedule(r, _) : kt.push(r);
	else if (t !== null) {
		try {
			Mi(r);
		} catch (e) {
			throw xr(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= C));
	}
	if (i !== null && (i.parent = n, n !== null && ar(i, n), z !== null && z.f & 2 && !(e & 64))) {
		var a = z;
		(a.effects ??= []).push(i);
	}
	return r;
}
function sr() {
	return z !== null && !Vr;
}
function cr(e) {
	let t = or(8, null);
	return Ze(t, g), t.teardown = e, t;
}
function lr(e) {
	ir("$effect");
	var t = B.f;
	if (!z && t & 32 && $e !== null && !$e.i) {
		var n = $e;
		(n.e ??= []).push(e);
	} else return ur(e);
}
function ur(e) {
	return or(4 | ee, e);
}
var dr = !1;
function fr(e) {
	It.ensure();
	let t = or(64 | w, e);
	return (e = {}) => new Promise((n) => {
		e.outro ? wr(t, () => {
			xr(t), n(void 0);
		}) : (xr(t), n(void 0));
	});
}
function pr(e) {
	return or(4, e);
}
function mr(e, t = 0) {
	return or(8 | t, e);
}
function R(e, t = [], n = [], r = []) {
	ot(r, t, n, (t) => {
		or(8, () => {
			e(...t.map(H));
		});
	});
}
function hr(e, t = 0) {
	return or(16 | t, e);
}
function gr(e, t = 0) {
	return or(h | t, e);
}
function _r(e) {
	return or(32 | w, e);
}
function vr(e) {
	var t = e.teardown;
	if (t !== null) {
		let n = Lr, r = Rr, i = bt, a = z;
		zr(!0), Hr(null);
		try {
			t.call(null);
		} catch (t) {
			rr(t, e.parent);
		} finally {
			zr(n, r), xt(i), Hr(a);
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
		var n = e === t ? null : xn(e);
		Ln(e), e = n;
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
		var o = bt, s = () => {
			if (!--a) {
				var e = bt;
				try {
					o && (o.derived_cache.clear(), xt(o)), i();
				} finally {
					o && xt(e);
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
		e.f ^= y, e.f & 1024 || It.ensure().schedule(e, v);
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
			var i = n === r ? null : xn(n);
			Pn(t, n), n = i;
		}
	} finally {}
}
// node_modules/svelte/src/internal/client/legacy.js
var kr = null;
// node_modules/svelte/src/internal/client/dom/elements/misc.js
function Ar(e, t) {
	if (t) {
		let t = document.body;
		e.autofocus = !0, Je(() => {
			document.activeElement === t && e.focus();
		});
	}
}
function jr(e) {
	E && bn(e) !== null && Sn(e);
}
var Mr = !1;
function Nr() {
	Mr || (Mr = !0, Xn(document, "reset", (e) => {
		Promise.resolve().then(() => {
			if (!e.defaultPrevented) for (let t of e.target.elements) t[fe]?.();
		});
	}, { capture: !0 }));
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function Pr(e, t, n, r = !0) {
	r && n();
	for (var i of t) e.addEventListener(i, n);
	cr(() => {
		for (var r of t) e.removeEventListener(r, n);
	});
}
function Fr(e) {
	var t = z, n = B;
	Hr(null), Ur(null);
	try {
		return e();
	} finally {
		Hr(t), Ur(n);
	}
}
function Ir(e, t, n, r = n) {
	e.addEventListener(t, () => Fr(n));
	let i = e[fe];
	e[fe] = i ? () => {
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
}, z = null, Vr = !1;
function Hr(e) {
	z = e;
}
var B = null;
function Ur(e) {
	B = e;
}
var Wr = null;
function Gr(e) {
	z !== null && (z.f & 2097152 || z.f & 2) && (Wr ??= new Set()).add(e);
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
	return j === null ? (pt(e), e.wv) : e.f & 2 ? mt(e).wv : (j.get(e) ?? e).wv;
}
function ui(e, t) {
	if (e !== null) {
		ti !== 0 && j !== null && (ti += t.length, ti > 1e5 && (ni ??= new Map()));
		for (var n = 0; n < t.length; n++) if (li(e[n]) !== t[n]) return !1;
	}
	return !0;
}
function di(e, t, n = null) {
	if (e !== null) for (var r = 0; r < e.length; r++) {
		var i = e[r];
		if (i.f & 2) {
			var a = i;
			if (j === null ? pt(i) : a = mt(i), a.wv > t) {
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
	return !!(e.f & 4194320) && Tt?.get_record(e) || e;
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
		if (j === null) {
			var a = ti !== 0, o = ri;
			if (a && (ti += i.length, ti > 1e5 && (ni ??= new Map(), !(t & 512) && ni.get(e) === null))) return !1;
			for (var s = 0, c = i.length; s < c; s++) {
				var l = r[s];
				if (pt(l), l.wv !== i[s]) return !0;
			}
			a && (t & 514) == 2 && o === ri && ni?.set(e, null);
		} else if (!ui(r, i)) return !0;
	}
	return t & 512 && Ze(e, g), !1;
}
function mi(e, t, n) {
	var r = e.reactions;
	if (r !== null && !(Wr !== null && Wr.has(e))) for (var i = 0; i < r.length; i++) {
		var a = r[i];
		if (a.f & 2) {
			var o = a;
			if (n ??= new Set(), n.has(o)) continue;
			n.add(o), mi(o, t, n);
		} else t === a && A.schedule(t, n === void 0 ? _ : v);
	}
}
var hi = null;
function gi({ deps: e, dv: t }) {
	return t === null || t.some((t, n) => e[n].wv !== t);
}
function _i(e, t) {
	return e !== null && !e.is_fork && !t.is_fork && t.id < e.id && (j === null || t.previous.size === 0 || e.folded.includes(t));
}
function vi(e) {
	return !(e & 4194304) && (e & 32784) != 32784 ? !1 : Tt !== null && Tt === A;
}
function yi(e) {
	var t = Kr, n = qr, r = Jr, i = Yr, a = z, o = Wr, s = $e, c = Vr, l = $r, u = e.f;
	Kr = null, qr = 0, Jr = null, Yr = null, z = u & 96 ? null : e, Wr = null, et(e.ctx), Vr = !1, $r = ++Qr;
	var d = hi;
	hi = null;
	try {
		e.f |= te;
		var f = (0, e.fn)();
		if (e.f |= x, bi(e, u, f, !1), it() && Yr !== null && !Vr && (Kr !== null || qr > 0) && !(e.f & 6146)) for (var p = 0; p < Yr.length; p++) mi(Yr[p], e);
		if (a !== null && a !== e) {
			if (Qr++, a.deps !== null) for (let e = 0; e < n; e += 1) a.deps[e].rv = Qr;
			if (t !== null) for (let e of t) e.rv = Qr;
			Yr !== null && (i === null ? i = Yr : i.push(...Yr));
		}
		return f;
	} catch (t) {
		var m = t;
		try {
			m = nr(t);
		} finally {
			bi(e, u, m, m === t);
		}
		return m;
	} finally {
		hi?.signal, e.f ^= te, Kr = t, qr = n, Jr = r, Yr = i, z = a, Wr = o, et(s), Vr = c, $r = l, hi = d;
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
				assigned: (t & ie) !== 0
			};
		} else if (t & 2 && j === null && _t !== null && _t.next !== null && Ci(e, t), Kr === null && j === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var u = 0; u < a; u++) o[u] = i[u].wv;
			o.length !== a && (o.length = a), t & 2 && xi(e, n, r);
		} else Si(e, t, a, n, r);
	}
}
function xi(e, t, n) {
	var r = e.f & ~ie;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = ci(!0), r = n ? r | re : r & ~re), e.f = r, Qe(e);
}
function Si(e, t, r, i, a) {
	var o = vi(t);
	if (j !== null && t & 2) {
		var s = j.get(e);
		s !== void 0 && s.wv !== e.wv && (o = !0);
	}
	var c = e.deps, l = c;
	(Kr !== null || qr !== c?.length) && (l = qr === 0 ? Kr : c.slice(0, qr).concat(Kr ?? []));
	for (var u = !o && j === null && e.dv !== null ? e.dv : [], d = 0; d < r; d++) {
		var f = l[d];
		u[d] = wi(f), j !== null && t & 2 && (u[d] !== f.wv || (f.f & 1026) == 2) && (o = !0);
	}
	u.length !== r && (u.length = r), !o && j !== null && t & 2 && Ci(e, t);
	var p = o || Di(e), m = sr() && !!(e.f & 512), h = e.edges;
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
		if (p) for (var _ = _t; _ !== null; _ = _.next) for (f of _.records?.get(e)?.deps ?? []) g.add(f);
		var v = p ? Array.from(g) : l;
		for (f of h ?? []) g.delete(f) || Ai(e, f);
		if (m) for (f of g) (f.reactions ??= []).push(e);
		e.edges = v;
	}
	if (o) {
		var y = Tt;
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
	} else e.deps = l, e.dv = u, t & 2 && (xi(e, i, a), Tt?.records?.delete(e));
}
function Ci(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) {
		for (var r, i = null, a = i !== null && A !== null && A.is_fork && !i.signal.aborted, o = _t; o !== null; o = o.next) o !== Tt && !o.records?.has(e) && (i === null || a || _i(A, o)) && (r ??= {
			deps: e.deps,
			dv: n.slice(),
			v: e.v,
			wv: e.wv,
			e: (t & re) !== 0
		}, (o.records ??= new Map()).set(e, r));
		a && r !== void 0 && (r.ac = i, e.ac = null);
	}
}
function wi(e) {
	if (j === null) return e.wv;
	if (e.f & 2) {
		var t = wt.get(e);
		return t === void 0 ? Jr?.get(e) ?? -1 : t.wv;
	}
	return (j.get(e) ?? e).wv;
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
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | re : n.f & ~re) & ~ie, Qe(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function Di(e) {
	for (var t = _t; t !== null; t = t.next) if (t.records?.has(e)) return !0;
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
		s.f & 512 && (s.f ^= 512, wt?.delete(s)), s.v !== he && Qe(s), ht(s), ji(s);
	}
}
function ji(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) Ai(e, t[n]);
}
function Mi(e) {
	var t = e.f;
	if (!(t & 16384)) {
		Ze(e, g);
		var n = B;
		B = e;
		try {
			t & 16777232 ? br(e) : yr(e), vr(e);
			var r = yi(e);
			e.teardown = typeof r == "function" ? r : null, e.wv = Zr;
		} finally {
			B = n;
		}
	}
}
async function V() {
	await Promise.resolve(), Lt();
}
function H(e) {
	var t = e.f, r = !!(t & 2), i = !1;
	kr?.add(e);
	var a = null;
	if (z !== null && !Vr && !(B !== null && B.f & 16384) && (Wr === null || !Wr.has(e))) {
		i = r && !(e.f & 512) && !!(z.f & 512);
		var o = z.deps;
		if (z.f & 2097152) e.rv < Qr && (e.rv = Qr, Kr === null && o !== null && o[qr] === e ? qr++ : Kr === null ? Kr = [e] : Kr.push(e));
		else {
			a = z;
			var s = z.edges;
			s !== null && n.call(s, e) || (z.edges = s === null ? [e] : [...s, e]), ki(e, z);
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
				j === null ? pt(u) : l = mt(u);
			} finally {
				ai();
			}
		} else j === null ? pt(u) : l = mt(u);
		if (l !== void 0 && !(u.f & 512) && z !== null && !Vr && z.f & 2097152) {
			var f = (Jr ??= new Map()).get(u);
			Jr.set(u, f === void 0 || f === l.wv ? l.wv : -1);
		}
		i && !d && (gt(u), Pi(u));
	} else j !== null && (l = j.get(e));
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
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) ki(t, e), t.f & 2 && !(t.f & 512) && (gt(t), Pi(t));
}
function Fi(e) {
	var t = e.wv > Rr ? void 0 : bt?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (bt ?? St()).derived_cache, i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? j?.get(n), o = a === void 0 ? (n.f & ie) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
	a ??= {
		v: n.v,
		wv: n.wv,
		e: (n.f & re) !== 0,
		assigned: (n.f & ie) !== 0
	};
	for (var d = 0; l && d < u; d++) {
		var f = Ii(c[d]);
		l = s === null ? f <= a.wv : f === s[d];
	}
	return l ? i = a : (ft(n), i = Br, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function Ii(e) {
	return (Fi(e) ?? j?.get(e) ?? e).wv;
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
		if (ae in e) zi(e);
		else if (!Array.isArray(e)) for (let t in e) {
			let n = e[t];
			typeof n == "object" && n && ae in n && zi(n);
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
	var i = at != null;
	function a(...e) {
		if (i) return Fr(() => n?.apply(this, e));
		var a = e[0];
		if (r.capture || aa.call(t, a), r.capture || a[Yi] !== t) return Fr(() => n?.call(this, a));
	}
	return Xn(t, e, a, r), a;
}
function $i(e, t, n, r, i) {
	var a = {
		capture: r,
		passive: i
	}, o = Qi(e, t, n, a);
	at == null && (t === document.body || t === window || t === document || t instanceof HTMLMediaElement) && cr(() => {
		Zn(t, e, o, a);
	});
}
function U(e, t, n) {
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
			var f = z, p = B;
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
	var t = wn("template");
	return Jn(t, sa(e.replaceAll("<!>", "<!---->"))), t.content;
}
// node_modules/svelte/src/internal/client/dom/template.js
function la(e, t) {
	var n = B;
	n.nodes === null && (n.nodes = {
		start: e,
		end: t,
		a: null,
		t: null
	});
}
function W(e, t) {
	var n = !!(t & 1), r, i = !e.startsWith("<!>");
	return () => {
		if (E) return la(D, null), D;
		r === void 0 && (r = ca(i ? e : "<!>" + e), n || (r = bn(r)));
		var t = Yn(r, !0);
		return n ? la(bn(t), Mn(t)) : la(t, t), t;
	};
}
function ua(e = "") {
	if (!E) {
		var t = _n(e + "");
		return la(t, t), t;
	}
	var n = D;
	return An(n) === 3 ? On(n) : (Fn(n, n = vn()), Ce(n)), la(n, n), n;
}
function da() {
	if (E) return la(D, null), D;
	var e = Tn(), t = En(""), n = yn();
	return Pn(e, t), Pn(e, n), la(t, n), e;
}
function G(e, t) {
	if (E) {
		var n = B;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = D), we();
	} else e !== null && Fn(e, t);
}
// node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var fa = C | w, pa = class {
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
			var t = B;
			t.b = this, t.f |= 128, n(e);
		}, this.parent = B.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = hr(() => {
			if (E) {
				let e = De(this.#t);
				if (we(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, fa), E && (this.#e = D);
	}
	#u() {
		var e = E;
		try {
			this.#a = _r(() => this.#r(this.#e));
		} catch (t) {
			e && Se(!0), this.error(t);
		}
	}
	#d(e) {
		let t = this.#n.failed, { reset: n, invoke_onerror: r } = this.#f(e);
		Je(r), t && (this.#s = _r(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? xe() : (t = !0, n && He(), this.#s !== null && wr(this.#s, () => {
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
					rr(e, this.#i && this.#i.parent);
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
			}), It.ensure();
		} catch (e) {
			this.error(e);
		}
	}
	defer_effect(e) {
		this.#l.push(e);
	}
	#h(e) {
		var t = B, n = z, r = $e;
		Ur(this.#i), Hr(this.#i), et(this.#i.ctx);
		try {
			return It.ensure(), e();
		} finally {
			Ur(t), Hr(n), et(r);
		}
	}
	is_ready(e) {
		return e.is_boundary_ready(this.#a);
	}
	reveal() {
		if (this.is_pending = !1, this.#o && wr(this.#o, () => {
			this.#o = null;
		}), this.#c) try {
			Fn(this.#e, this.#c), this.#c = null;
		} finally {}
	}
	queue_effects(e) {
		for (let t of this.#l) Ze(t, _), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(e) {
		throw e;
	}
};
function K(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[de] ??= Bn(e)) && (e[de] = n, zn(e, `${n}`));
}
function ma(e, t) {
	return ha(e, t);
}
function ha(e, t) {
	return ga(e, t);
}
function ga(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s, renderer: c }) {
	var l = void 0, u = fr(() => {
		var o = n ?? Pn(t, yn());
		new pa(o, { pending: () => {} }, (t) => {
			tt({});
			var n = $e;
			if (a && (n.c = a), i && (r.$$events = i), E && la(t, null), l = e(t, r) || rt(), E && (B.nodes.end = D, D === null || An(D) !== 8 || Bn(D) !== "]")) throw ye(), me;
			nt();
		}, s);
		var u = c ? null : na(t);
		return () => {
			if (u?.(), o !== n) {
				var e = Nn(o);
				e && Rn(e, o);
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
		this.anchor = e, this.#i = t, this.#a = at;
	}
	#o = (e) => {
		if (this.#e.has(e)) try {
			var t = this.#e.get(e), n = this.#t.get(t);
			if (n) Er(n), this.#r.delete(t);
			else {
				var r = this.#n.get(t);
				r && (Er(r.effect), this.#t.set(t, r.effect), this.#n.delete(t), Ln(Mn(r.fragment)), Fn(this.anchor, r.fragment), n = r.effect, n.f &= ~T);
			}
			this.#s(e);
			for (let [e, r] of this.#t) {
				if (e === t || this.#r.has(e)) continue;
				let i = () => {
					if (Array.from(this.#e.values()).includes(e)) {
						var t = Tn();
						Or(r, t), Pn(t, yn()), this.#n.set(e, {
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
		var n = A, r = Cn();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = Tn(), a = yn();
				Pn(i, a);
				var o = _r(() => t(a));
				o.f |= T, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, _r(() => t(this.anchor)));
		}
		if (this.#e.set(n, e), r) {
			for (let [t, r] of this.#t) t === e ? n.unskip_effect(r) : n.skip_effect(r);
			for (let [t, r] of this.#n) t === e ? n.unskip_effect(r.effect) : n.skip_effect(r.effect);
			n.oncommit(this.#o), n.ondiscard(this.#s);
		} else E && (this.anchor = D), this.#o(n);
	}
};
// node_modules/svelte/src/internal/client/dom/blocks/if.js
function q(e, t, n = !1) {
	var r;
	E && (r = D, we());
	var i = new va(e), a = n ? C : 0;
	function o(e, t) {
		if (E) {
			var n = De(r);
			if (e !== parseInt(n.substring(1))) {
				var a = Ee();
				Ce(a), i.anchor = a, Se(!1), i.ensure(e, t), Se(!0);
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
	E && we();
	var r = new va(e), i = !it();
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
			var l = n, u = Nn(l);
			Sn(u), Pn(u, l), e.items.clear();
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
		r?.has(a) ? (a.f |= T, Or(a, Tn()), a !== e.effect.last && (Va(e, a.prev, a.next), Va(e, e.effect.last, a), Va(e, a, null))) : xr(t[i], n);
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
	var e = Pa.get(at ?? Fa);
	if (e) return e;
	var t = yn();
	return Pa.set(at ?? Fa, t), t;
}
function J(t, n, i, a, o, s = null) {
	var c = t, l = new Map();
	if (n & 4) {
		var u = t;
		c = E ? Ce(bn(u)) : Pn(u, yn());
	}
	E && we();
	var d = null, f = ut(() => {
		var t = i();
		return e(t) ? t : t == null ? [] : r(t);
	}), p = new Map(), m = !0;
	function h(e) {
		if (!(v.effect.f & 16384)) {
			try {
				v.pending.delete(e);
				var t = H(f);
				v.fallback = d, Ra(v, t, c, n, a), d !== null && (t.length === 0 ? d.f & 33554432 ? (d.f ^= T, Ba(d, null, c)) : Er(d) : wr(d, () => {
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
			var e = H(f), t = e.length;
			let r = !1;
			E && De(c) === "[!" != (t === 0) && (c = Ee(), Ce(c), Se(!1), r = !0);
			for (var u = new Set(), _ = A, v = Cn(), y = 0; y < t; y += 1) {
				E && An(D) === 8 && Bn(D) === "]" && (c = D, r = !0, Se(!1));
				var b = e[y], x = a(b, y), S = m ? null : l.get(x);
				S ? (S.v && nn(S.v, b), S.i && nn(S.i, y), v && _.unskip_effect(S.e)) : (S = za(l, m ? c : Ia(), b, x, y, o, n, i), m || (S.e.f |= T, v && _.unskip_new_effect(S.e)), l.set(x, S)), u.add(x);
			}
			if (t === 0 && s && !d && (m ? d = _r(() => s(c)) : (d = _r(() => s(Ia())), d.f |= T, v && _.unskip_new_effect(d))), v && d !== null && (t === 0 ? _.unskip_effect(d) : _.skip_effect(d)), t > u.size && Me("", "", ""), E && t > 0 && Ce(Ee()), !m) {
				if (p.set(_, u), v) {
					for (let [e, t] of l) u.has(e) || _.skip_effect(t.e);
					_.oncommit(h), _.ondiscard(g);
				} else h(_);
			}
			r && Se(!0), H(f);
		}),
		flags: n,
		items: l,
		pending: p,
		outrogroups: null,
		fallback: d
	};
	m = !1, E && (c = D);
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
			if (_.f ^= T, _ === l) Ba(_, null, n);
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
		var ee = w.length;
		if (ee > 0) {
			var te = i & 4 && s === 0 ? n : null;
			if (o) {
				for (v = 0; v < ee; v += 1) {
					var ne = w[v].nodes?.a;
					ne?.measure(), ne?.capture_size();
				}
				for (v = 0; v < ee; v += 1) w[v].nodes?.a?.set_position();
				for (v = 0; v < ee; v += 1) w[v].nodes?.a?.set_transform();
			}
			Aa(e, w, te);
		}
	}
	o && Je(() => {
		if (f !== void 0) for (_ of f) _.nodes?.a?.apply();
	});
}
function za(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? Zt(n) : Qt(n, !1, !1) : null, l = o & 2 ? Zt(i) : null;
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
		var o = xn(r);
		if (Fn(a, r), r === i) return;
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
		E && (s = Ce(bn(l)));
	}
	R(() => {
		var e = B;
		if (c === (c = t() ?? "")) E && we();
		else if (n && !E) e.nodes = null, Jn(l, c), c !== "" && la(bn(l), Mn(l));
		else if (e.nodes !== null && (Sr(e.nodes.start, e.nodes.end), e.nodes = null), c !== "") {
			if (E) {
				Bn(D);
				for (var a = we(), o = a; a !== null && (An(a) !== 8 || Bn(a) !== "");) o = a, a = xn(a);
				if (a === null) throw ye(), me;
				la(D, o), s = Ce(a);
			} else {
				var u = wn(r ? "svg" : i ? "math" : "template", r ? ge : i ? _e : void 0);
				Jn(u, c);
				var d = r || i ? u : u.content;
				if (la(bn(d), Mn(d)), r || i) for (; bn(d);) Fn(s, bn(d));
				else Fn(s, d);
			}
		}
	});
}
// node_modules/svelte/src/internal/client/dom/elements/actions.js
function Ua(e, t, n) {
	pr(() => {
		var r = Li(() => t(e, n?.()) || {});
		if (n && r?.update) {
			var i = !1, a = {};
			mr(() => {
				var e = n();
				Ri(e), i && ke(a, e) && (a = e, r.update(e));
			}), i = !0;
		}
		if (r?.destroy) return () => r.destroy();
	});
}
// node_modules/svelte/src/internal/client/dom/elements/attachments.js
function Wa(e, t) {
	var n = void 0, r;
	gr(() => {
		n !== (n = t()) && (r &&= (xr(r), null), n && (r = _r(() => {
			pr(() => n(e));
		})));
	});
}
// node_modules/svelte/src/internal/client/dom/elements/class.js
function Ga(e, t, n, r, i, a) {
	var o = e[le];
	if (E || o !== n || o === void 0) {
		var s = Ta(n, r, a);
		E && s === Gn(e, "class") || (s == null ? Kn(e, "class") : t ? e.className = s : Dn(e, "class", s)), e[le] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && tr(e, c, l);
	}
	return a;
}
// node_modules/svelte/src/internal/client/dom/elements/style.js
function Ka(e, t = {}, n, r) {
	for (var i in n) {
		var a = n[i];
		t[i] !== a && (n[i] == null ? $n(e, i) : Qn(e, i, a, r));
	}
}
function qa(e, t, n, r) {
	var i = e[ue];
	if (E || i !== t) {
		var a = Oa(t, r);
		E && a === Gn(e, "style") || (a == null ? Kn(e, "style") : er(e, a)), e[ue] = t;
	} else r && (Array.isArray(r) ? (Ka(e, n?.[0], r[0]), Ka(e, n?.[1], r[1], "important")) : Ka(e, n, r));
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/select.js
function Ja(e, t) {
	t ? qn(e, "selected") || Dn(e, "selected", "") : Kn(e, "selected");
}
function Ya(e, t) {
	var n = !("__defaultValue" in e);
	(n || e.__defaultValue !== t) && (e.__defaultValue = t, Xa(e, !n || "__value" in e));
}
function Xa(t, n) {
	var r = t.__defaultValue, i = t.multiple, a = i ? r ?? [] : null;
	if (!i || e(a)) {
		var o = t.selectedIndex, s = n && i ? new Set(t.selectedOptions) : null;
		for (var c of t.options) {
			var l = eo(c);
			Ja(c, i ? a.includes(l) : fn(l, r));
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
function Za(t, n, r = !1) {
	if (t.multiple) {
		if (n == null) return;
		if (!e(n)) return be();
		for (var i of t.options) i.selected = n.includes(eo(i));
	} else {
		for (i of t.options) if (fn(eo(i), n)) {
			i.selected = !0;
			return;
		}
		r && n === void 0 || (t.selectedIndex = -1);
	}
}
function Qa(e) {
	var t = new MutationObserver((t) => {
		t.every(to) || ("__defaultValue" in e && Xa(e, !1), "__value" in e && Za(e, e.__value));
	});
	t.observe(e, {
		childList: !0,
		subtree: !0,
		attributes: !0,
		attributeFilter: ["value"]
	}), cr(() => {
		t.disconnect();
	});
}
function $a(e, t, n = t) {
	var r = new WeakSet(), i = !0;
	Ir(e, "change", (t) => {
		var i = t ? "[selected]" : ":checked", a;
		if (e.multiple) a = [].map.call(e.querySelectorAll(i), eo);
		else {
			var o = e.querySelector(i) ?? e.querySelector("option:not([disabled])");
			a = o && eo(o);
		}
		n(a), e.__value = a, A !== null && r.add(A);
	}), pr(() => {
		var a = t();
		if (!(e === document.activeElement && r.has(Tt))) {
			if (Za(e, a, i), i && a === void 0) {
				var o = e.querySelector(":checked");
				o !== null && (a = eo(o), n(a));
			}
			e.__value = a, i = !1;
		}
	});
}
function eo(e) {
	return "__value" in e ? e.__value : e.value;
}
function to(e) {
	if (e.target.closest("selectedcontent") !== null) return !0;
	if (e.type === "childList") {
		var t = [...e.addedNodes, ...e.removedNodes];
		return t.length > 0 && t.every((e) => e.nodeName === "SELECTEDCONTENT");
	}
	return !1;
}
// node_modules/svelte/src/internal/client/dom/elements/attributes.js
var no = Symbol("class"), ro = Symbol("style"), io = Symbol("is custom element"), ao = Symbol("is html"), oo = pe ? "link" : "LINK", so = pe ? "input" : "INPUT", co = pe ? "option" : "OPTION", lo = pe ? "select" : "SELECT";
function uo(e) {
	if (E) {
		var t = !1, n = () => {
			if (!t) {
				if (t = !0, qn(e, "value")) {
					var n = e.value;
					Y(e, "value", null), e.value = n;
				}
				if (qn(e, "checked")) {
					var r = e.checked;
					Y(e, "checked", null), e.checked = r;
				}
			}
		};
		e[fe] = n, Je(n), Nr();
	}
}
function fo(e, t) {
	var n = go(e);
	n.value === (n.value = t ?? void 0) || at == null && typeof t == "string" && e.value === t || Vn(e, t);
}
function po(e, t) {
	var n = go(e);
	n.checked !== (n.checked = t ?? void 0) && Hn(e, t);
}
function Y(e, t, n, r) {
	var i = go(e);
	if (!(E && (i[t] = Gn(e, t), t === "src" || t === "srcset" || t === "href" && jn(e) === oo))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? Kn(e, t) : typeof n != "string" && vo(e).has(t) ? e[t] = n : (!E || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && Dn(e, t, n));
	}
}
function mo(e, t, n, r, i = !1, a = !1) {
	E && i && jn(e) === so && ("defaultValue" in n || "defaultChecked" in n || uo(e));
	var o = go(e), s = o[io], c = !o[ao];
	let l = E && s;
	l && Se(!1);
	var u = t || {}, d = jn(e) === co, f = jn(e) === lo;
	try {
		for (var p in t) !(p in n) && p[0] + p[1] !== "$$" && (n[p] = null);
		n.class ? n.class = Ca(n.class) : (r || n[no]) && (n.class = null), n[ro] && (n.style ??= null);
		var m = vo(e);
		if (at == null && jn(e) === so && "type" in n && ("value" in n || "__value" in n)) {
			var h = n.type;
			(h !== u.type || h === void 0 && e.hasAttribute("type")) && (u.type = h, Y(e, "type", h, a));
		}
		for (let i in n) {
			let l = n[i];
			if (d && i === "value" && l == null) e.value = e.__value = "", u[i] = l;
			else if (i === "class") Ga(e, at == null && e.namespaceURI === "http://www.w3.org/1999/xhtml", l, r, t?.[no], n[no]), u[i] = l, u[no] = n[no];
			else if (i === "style") qa(e, l, t?.[ro], n[ro]), u[i] = l, u[ro] = n[ro];
			else {
				var g = u[i];
				if (l !== g || l === void 0 && qn(e, i)) {
					u[i] = l;
					var _ = i[0] + i[1];
					if (_ !== "$$" && !(_ !== "on" && i.length > 2 && _.toLowerCase() === "on")) {
						if (_ === "on") {
							let t = {}, n = "$$" + i, r = i.slice(2);
							var v = at == null && Hi(r);
							if (Bi(r) && (r = r.slice(0, -7), t.capture = !0), !v && g) {
								if (l != null) continue;
								Zn(e, r, u[n], t), u[n] = null;
							}
							if (v) U(r, e, l), ea([r]);
							else if (l != null) {
								function a(...e) {
									u[i].apply(this, e);
								}
								u[n] = Qi(r, e, a, t);
							}
						} else if (i === "style") Y(e, i, l);
						else if (i === "autofocus") at == null ? Ar(e, !!l) : l ? Dn(e, i, l) : Kn(e, i);
						else if (!s && (i === "__value" || i === "value" && l != null)) e.__value = l, (g == null || at != null || typeof l != "string" || e.value !== l) && Vn(e, l);
						else if (i === "selected" && d) Ja(e, l);
						else {
							var y = i;
							c || (y = Gi(y));
							var b = y === "defaultValue" || y === "defaultChecked";
							if (f && y === "defaultValue") continue;
							if (l == null && !s && !b) {
								if (o[i] = null, (y === "value" || y === "checked") && at == null) {
									let n = e, r = t === void 0;
									if (y === "value") {
										let e = n.defaultValue;
										Kn(n, y), Un(n, e), Vn(n, n.__value = r ? e : null);
									} else {
										let e = n.defaultChecked;
										Kn(n, y), Wn(n, e), Hn(n, r ? e : !1);
									}
								} else Kn(e, i), y === "value" && (e.__value = null);
							} else b && at != null ? (y === "defaultValue" ? Un(e, l) : Wn(e, l), y in o && (o[y] = he)) : b || (s || typeof l != "string") && m.has(y) ? (e[y] = l, y in o && (o[y] = he)) : (at != null || typeof l != "function") && Y(e, y, l, a);
						}
					}
				}
			}
		}
	} finally {
		l && Se(!0);
	}
	return u;
}
function ho(e, t, n = [], r = [], i = [], a, o = !1, s = !1) {
	ot(i, n, r, (n) => {
		var r = void 0, i = {}, c = jn(e) === lo, l = !1;
		if (gr(() => {
			var u = t(...n.map(H)), d = mo(e, r, u, a, o, s);
			if (l && c) {
				var f = e;
				"defaultValue" in u && Ya(f, u.defaultValue), "value" in u && Za(f, u.value);
			}
			for (let e of Object.getOwnPropertySymbols(i)) u[e] || xr(i[e]);
			for (let t of Object.getOwnPropertySymbols(u)) {
				var p = u[t];
				t.description !== "@attach" || r && p === r[t] || (i[t] && xr(i[t]), i[t] = _r(() => Wa(e, () => p))), d[t] = p;
			}
			r = d;
		}), c) {
			var u = e;
			pr(() => {
				var e = r;
				"defaultValue" in e && Ya(u, e.defaultValue), Za(u, e.value, !0), Qa(u);
			});
		}
		l = !0;
	});
}
function go(e) {
	return e[ce] ??= {
		[io]: jn(e).includes("-"),
		[ao]: at == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
}
var _o = new Map();
function vo(e) {
	var t = Gn(e, "is"), n = t || jn(e), r = _o.get(n);
	if (r) return r;
	r = new Set(), customElements && (t || n.includes("-")) && !customElements.get(t || n.toLowerCase()) || _o.set(n, r);
	for (var i, a = e, s = Element.prototype; s !== a;) {
		for (var c in i = o(a)) i[c].set && c !== "innerHTML" && c !== "textContent" && c !== "innerText" && r.add(c);
		a = l(a);
	}
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/input.js
function yo(e, t, n = t) {
	var r = new WeakSet();
	Ir(e, "input", async (i) => {
		var a = i ? e.defaultValue : e.value;
		if (a = wo(e) ? To(a) : a, n(a), A !== null && r.add(A), await V(), a !== (a = t())) {
			var o = e.selectionStart, s = e.selectionEnd, c = e.value.length;
			if (e.value = a ?? "", s !== null) {
				var l = e.value.length;
				o === s && s === c && l > c ? (e.selectionStart = l, e.selectionEnd = l) : (e.selectionStart = o, e.selectionEnd = Math.min(s, l));
			}
		}
	}), (E && e.defaultValue !== e.value || Li(t) == null && e.value) && (n(wo(e) ? To(e.value) : e.value), A !== null && r.add(A)), mr(() => {
		var n = t();
		e === document.activeElement && r.has(Tt) || wo(e) && n === To(e.value) || (e.type !== "date" || n || e.value) && n !== e.value && (e.value = n ?? "");
	});
}
var bo = new Set();
function xo(e, t, n, r, i = r) {
	var a = n.getAttribute("type") === "checkbox", o = e;
	let s = !1;
	if (t !== null) for (var c of t) o = o[c] ??= [];
	o.push(n), Ir(n, "change", () => {
		var e = n.__value;
		a && (e = Co(o, e, n.checked)), i(e);
	}, () => i(a ? [] : null)), mr(() => {
		var e = r();
		E && n.defaultChecked !== n.checked ? s = !0 : a ? (e ||= [], n.checked = e.includes(n.__value)) : n.checked = fn(n.__value, e);
	}), cr(() => {
		var e = o.indexOf(n);
		e !== -1 && o.splice(e, 1);
	}), bo.has(o) || (bo.add(o), Je(() => {
		o.sort((e, t) => e.compareDocumentPosition(t) === 4 ? -1 : 1), bo.delete(o);
	})), Je(() => {
		if (s) {
			var e = a ? Co(o, e, n.checked) : o.find((e) => e.checked)?.__value;
			i(e);
		}
	});
}
function So(e, t, n = t) {
	Ir(e, "change", (t) => {
		n(t ? e.defaultChecked : e.checked);
	}), (E && e.defaultChecked !== e.checked || Li(t) == null) && n(e.checked), mr(() => {
		e.checked = !!t();
	});
}
function Co(e, t, n) {
	for (var r = new Set(), i = 0; i < e.length; i += 1) e[i].checked && r.add(e[i].__value);
	return n || r.delete(t), Array.from(r);
}
function wo(e) {
	var t = e.type;
	return t === "number" || t === "range";
}
function To(e) {
	return e === "" ? null : +e;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/this.js
function Eo(e, t) {
	return e === t || e?.[ae] === t;
}
function Do(e = rt(), t, n, r) {
	var i = $e.r, a = B;
	return pr(() => {
		var o, s;
		return mr(() => {
			o = s, s = r?.() || [], Li(() => {
				Eo(n(...s), e) || (t(e, ...s), o && Eo(n(...o), e) && t(null, ...o));
			});
		}), () => {
			let r = a;
			for (; r !== i && r.parent !== null && r.parent.f & 33554432;) r = r.parent;
			let o = () => {
				s && Eo(n(...s), e) && t(null, ...s);
			}, c = r.teardown;
			r.teardown = () => {
				o(), c?.();
			};
		};
	}), e;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/universal.js
function Oo(e, t, n, r, i) {
	var a = () => {
		r(n[e]);
	};
	n.addEventListener(t, a), i ? mr(() => {
		n[e] = i();
	}) : a(), (n === document.body || n === window || n === document) && cr(() => {
		n.removeEventListener(t, a);
	});
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/window.js
function ko(e, t) {
	Pr(window, ["resize"], () => Fr(() => t(window[e])));
}
// node_modules/svelte/src/internal/client/reactivity/store.js
var Ao = !1;
function jo(e) {
	var t = Ao;
	try {
		return Ao = !1, [e(), Ao];
	} finally {
		Ao = t;
	}
}
// node_modules/svelte/src/internal/client/reactivity/props.js
function X(e, t, n, r) {
	var i = !0, o = !!(n & 8), s = !!(n & 16), c = r, l = !0, u = void 0, d = () => s && i ? (u ??= ct(r), H(u)) : (l && (l = !1, c = s ? Li(r) : r), c);
	let f;
	if (o) {
		var p = ae in e || se in e;
		f = a(e, t)?.set ?? (p && t in e ? (n) => e[t] = n : void 0);
	}
	var m, h = !1;
	o ? [m, h] = jo(() => e[t]) : m = e[t], m === void 0 && r !== void 0 && (m = d(), f && (i && Re(t), f(m)));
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
	var v = !1, y = (n & 1 ? ct : ut)(() => (v = !1, g()));
	o && H(y);
	var b = B;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? H(y) : i && o ? un(e) : e;
			return N(y, n), v = !0, c !== void 0 && (c = n), e;
		}
		return Lr && v || b.f & 16384 ? y.v : H(y);
	});
}
// node_modules/svelte/src/index-client.js
function Mo(e) {
	$e === null && je("onMount"), lr(() => {
		let t = Li(e);
		if (typeof t == "function") return t;
	});
}
function No(e) {
	$e === null && je("onDestroy"), Mo(() => () => Li(e));
}
// node_modules/svelte/src/internal/disclose-version.js
gn(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= new Set()).add("5");
// com.juanelojga.leads/ui/src/lib/design.ts
function Po(e, t = "pana-icon pana-icon--sm") {
	return window.PanaIcons?.svg(e, t) ?? "";
}
function Fo(e, t = {}) {
	if (window.PanaToast) return window.PanaToast.show({
		message: e,
		...t
	});
	console.info("[toast]", e);
}
function Io(e, [t, ...n]) {
	let r = window[t], i = r?.attach ?? r?.bind;
	typeof i == "function" ? i.call(r, e, ...n) : r === void 0 && console.warn(`[pana] ${t} is not loaded: add its component to panaTrick() in vite.config.ts`);
}
function Z(e = "screen-heading") {
	(document.getElementById(e) ?? document.getElementById("screen-heading"))?.focus();
}
function Lo(e, t) {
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
function Ro(e) {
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
var zo = [
	"forEach",
	"isDisjointFrom",
	"isSubsetOf",
	"isSupersetOf"
], Bo = [
	"difference",
	"intersection",
	"symmetricDifference",
	"union"
], Vo = !1, Ho = class e extends Set {
	#e = new Map();
	#t = M(0);
	#n = M(0);
	#r = $r || -1;
	constructor(e) {
		if (super(), e) {
			for (var t of e) super.add(t);
			this.#n.v = super.size;
		}
		Vo || this.#a();
	}
	#i(e) {
		return $r === this.#r ? M(e) : Zt(e);
	}
	#a() {
		Vo = !0;
		var t = e.prototype, n = Set.prototype;
		for (let e of zo) t[e] = function(...t) {
			return H(this.#t), n[e].apply(this, t);
		};
		for (let r of Bo) t[r] = function(...t) {
			H(this.#t);
			var i = n[r].apply(this, t);
			return new e(i);
		};
	}
	has(e) {
		var t = super.has(e), n = this.#e, r = n.get(e);
		if (r === void 0) {
			if (!t) return H(this.#t), !1;
			r = this.#i(!0), n.set(e, r);
		}
		return H(r), t;
	}
	add(e) {
		return $t(this.#t), super.has(e) || (super.add(e), en(this.#n, super.size), sn(this.#t)), this;
	}
	delete(e) {
		var t = this.#e, n = t.get(e);
		$t(this.#t);
		var r = super.delete(e);
		return n !== void 0 && (t.delete(e), en(n, !1)), r && (en(this.#n, super.size), sn(this.#t)), r;
	}
	clear() {
		if ($t(this.#t), super.size !== 0) {
			super.clear();
			var e = this.#e;
			for (var t of e.values()) en(t, !1);
			e.clear(), en(this.#n, 0), sn(this.#t);
		}
	}
	keys() {
		return this.values();
	}
	values() {
		return H(this.#t), super.values();
	}
	entries() {
		return H(this.#t), super.entries();
	}
	[Symbol.iterator]() {
		return this.keys();
	}
	get size() {
		return H(this.#n);
	}
}, Uo = class extends Map {
	#e = new Map();
	#t = M(0);
	#n = M(0);
	#r = $r || -1;
	constructor(e) {
		if (super(), e) {
			for (var [t, n] of e) super.set(t, n);
			this.#n.v = super.size;
		}
	}
	#i(e) {
		return $r === this.#r ? M(e) : Zt(e);
	}
	has(e) {
		var t = this.#e, n = t.get(e);
		if (n === void 0) {
			if (super.has(e)) n = this.#i(0), t.set(e, n);
			else return H(this.#t), !1;
		}
		return H(n), !0;
	}
	forEach(e, t) {
		H(this.#t), super.forEach(e, t);
	}
	get(e) {
		var t = this.#e, n = t.get(e);
		if (n === void 0) {
			if (super.has(e)) n = this.#i(0), t.set(e, n);
			else {
				H(this.#t);
				return;
			}
		}
		return H(n), super.get(e);
	}
	getOrInsert(e, t) {
		return super.has(e) || this.set(e, t), this.get(e);
	}
	getOrInsertComputed(e, t) {
		return super.has(e) || ($t(this.#t), this.set(e, t(e))), this.get(e);
	}
	set(e, t) {
		var n = this.#e.get(e), r = super.get(e), i = super.has(e);
		$t(this.#t);
		var a = super.set(e, t);
		return i && r === t || (i ? n !== void 0 && sn(n) : en(this.#n, super.size), sn(this.#t)), a;
	}
	delete(e) {
		var t = this.#e, n = t.get(e);
		$t(this.#t);
		var r = super.delete(e);
		return r && (n !== void 0 && (t.delete(e), en(n, -1)), en(this.#n, super.size), sn(this.#t)), r;
	}
	clear() {
		if ($t(this.#t), super.size !== 0) {
			super.clear();
			var e = this.#e;
			en(this.#n, 0);
			for (var t of e.values()) en(t, -1);
			e.clear(), sn(this.#t);
		}
	}
	keys() {
		return H(this.#n), super.keys();
	}
	values() {
		return H(this.#t), super.values();
	}
	entries() {
		return H(this.#t), super.entries();
	}
	[Symbol.iterator]() {
		return this.entries();
	}
	get size() {
		return H(this.#n), super.size;
	}
}, Wo = Symbol("replace"), Go = class extends URLSearchParams {
	#e = M(0);
	#t = qo();
	#n = !1;
	#r() {
		if (!this.#t || this.#n) return;
		this.#n = !0;
		let e = super.toString();
		this.#t.search = e && `?${e}`, this.#n = !1;
	}
	[Wo](e) {
		if (!this.#n && e.toString() !== super.toString()) {
			$t(this.#e), this.#n = !0;
			for (let e of [...super.keys()]) super.delete(e);
			for (let [t, n] of e) super.append(t, n);
			sn(this.#e), this.#n = !1;
		}
	}
	append(e, t) {
		$t(this.#e), super.append(e, t), this.#r(), sn(this.#e);
	}
	delete(e, t) {
		$t(this.#e);
		var n = super.has(e, t);
		super.delete(e, t), n && (this.#r(), sn(this.#e));
	}
	get(e) {
		return H(this.#e), super.get(e);
	}
	getAll(e) {
		return H(this.#e), super.getAll(e);
	}
	has(e, t) {
		return H(this.#e), super.has(e, t);
	}
	keys() {
		return H(this.#e), super.keys();
	}
	forEach(e, t) {
		H(this.#e), super.forEach(e, t);
	}
	set(e, t) {
		$t(this.#e);
		var n = super.getAll(e);
		super.set(e, t);
		var r = super.getAll(e);
		(n.length !== r.length || n.some((e, t) => e !== r[t])) && (this.#r(), sn(this.#e));
	}
	sort() {
		$t(this.#e), super.sort(), this.#r(), sn(this.#e);
	}
	toString() {
		return H(this.#e), super.toString();
	}
	values() {
		return H(this.#e), super.values();
	}
	entries() {
		return H(this.#e), super.entries();
	}
	[Symbol.iterator]() {
		return this.entries();
	}
	get size() {
		return H(this.#e), super.size;
	}
}, Ko = null;
function qo() {
	return Ko;
}
// com.juanelojga.leads/ui/src/lib/values.ts
var Jo = {
	verified: "Verified",
	risky: "Risky",
	probable: "Probable",
	not_found: "Not found",
	never: "Never searched",
	missing: "Not found or never searched"
}, Yo = Object.entries(Jo).map(([e, t]) => ({
	value: e,
	label: t
})), Xo = (e, t) => e.cells[t.id]?.value || "Row " + e.id, Zo = {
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
}, Qo = (e) => e.map((e) => ({
	value: e,
	label: e
})), $o = Object.entries(Zo).map(([e, t]) => ({
	value: e,
	label: t
})), es = (e) => e === "ai" || e === "fit_score" || e === "find_people" || e === "work_email", ts = (e) => !es(e.type);
function ns(e) {
	return e.type === "work_email" ? "email" : e.type === "ai" ? e.settings.answer === "number" ? "number" : "textarea" : e.type === "fit_score" || e.builtin === "domain" ? "text" : e.type === "link" ? "url" : e.type;
}
var rs = [
	"is",
	"is_not",
	"is_empty",
	"is_not_empty",
	"greater_than",
	"less_than"
], is = (e) => e.map((e) => ({
	value: e,
	label: e.replaceAll("_", " ")
}));
function as(e) {
	let t = {
		label: "Empty",
		value: ""
	};
	if (e.type === "fit_score") return [t, ...Qo([
		"Fit",
		"Maybe",
		"No fit"
	])];
	if (e.settings.answer === "yes_no") return [t, ...Qo(["Yes", "No"])];
	if (e.type === "choice" || e.settings.answer === "choice") return [t, ...Qo(e.settings.choices ?? [])];
}
function os(e) {
	return e.type === "work_email" ? "A typed address is Probable. Runs skip it until you clear it." : es(e.type) ? "Runs skip values changed by hand. Clear this value to include it again." : e.builtin === "domain" ? "Enter a domain like example.com." : e.type === "date" ? "Use YYYY-MM-DD." : e.type === "link" ? "Use a domain or an HTTP or HTTPS link." : "";
}
var ss = (e) => /^https?:\/\//i.test(e) ? e : "", cs = new Intl.DateTimeFormat(void 0, { dateStyle: "medium" });
function ls(e) {
	let t = new Date(e);
	return Number.isNaN(t.getTime()) ? e : cs.format(t);
}
function us(e, t) {
	return t === "find_people" && e?.value ? e.value + (e.value === "1" ? " person" : " people") : t === "checkbox" && e?.value ? e.value === "true" ? "True" : "False" : e?.value ?? "";
}
var ds = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	minimumFractionDigits: 2,
	maximumFractionDigits: 6
}), fs = (e) => ds.format(e), ps = class extends Error {};
async function Q(e) {
	let t = await e;
	if (t && t.ok === !1) throw new ps(t.error || "Something went wrong");
	return t;
}
function ms(e) {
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
		tregDisconnected: () => Q(e.sendEvent("treg_disconnected"))
	};
}
// com.juanelojga.leads/ui/src/lib/drafts.ts
var hs = () => ({
	text: "",
	sent: "",
	importId: 0,
	preview: null,
	targets: [],
	mapping: [],
	dedupe: ""
}), gs = () => ({
	method: "Start empty",
	name: "",
	kind: "companies",
	description: "",
	maximum: "5",
	tryTreg: !1,
	tableId: 0,
	csv: {
		...hs(),
		files: [],
		reading: !1,
		error: ""
	},
	paste: hs(),
	result: null,
	checkRun: !1,
	startError: "",
	previousRun: 0
});
async function _s(e, t) {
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
var vs = (e, t) => e + "-" + (t ?? "new");
function ys(e) {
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
var bs = {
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
function xs(e) {
	return {
		...ys(e),
		base: ys(e),
		conflicts: [],
		redo: !1
	};
}
function Ss(e) {
	for (let t of Object.values(bs)) Object.assign(e.base, t(e));
	e.conflicts = [];
}
function Cs(e, t) {
	Object.assign(e, bs[t](e.base));
}
function ws(e, t) {
	let n = ys(t);
	for (let t of Object.keys(bs)) {
		let r = bs[t], i = JSON.stringify(r(e.base)), a = JSON.stringify(r(n));
		if (a === i) continue;
		let o = JSON.stringify(r(e));
		Object.assign(e.base, r(n)), e.conflicts = e.conflicts.filter((e) => e !== t), o === i ? Cs(e, t) : o !== a && e.conflicts.push(t);
	}
}
function Ts(e, t) {
	if (t) for (let t of e.conflicts) Cs(e, t);
	e.conflicts = [];
}
function Es(e, t, n) {
	let r = e.base;
	return t === "Only run if" ? r.condition ? [
		n.find((e) => String(e.id) === r.condition)?.name,
		r.op.replaceAll("_", " "),
		r.value
	].join(" ") : "No condition" : t === "Try treg" ? r.tryTreg ? "On" : "Off" : t === "Answer" ? r.choices.split("\n").filter(Boolean).join(", ") || r.answer.replace("_", " or ") : Object.values(bs[t](r)).join(" ");
}
function Ds(e, t = "") {
	let n = e.split("\n").map((e) => e.trim()).filter(Boolean), r = t.trim();
	return r && !n.includes(r) && n.push(r), n;
}
function Os(e) {
	let t = Ds(e.choices, e.type === "ai" ? e.typed : ""), n = {};
	e.type === "ai" ? n = {
		question: e.question,
		answer: e.answer,
		choices: e.answer === "choice" ? t : []
	} : e.type === "fit_score" ? n = { ideal_customer: e.ideal } : e.type === "choice" ? n = { choices: t } : e.type === "work_email" ? n = { try_treg: e.tryTreg } : e.type === "find_people" && (n = {
		titles: Ds(e.titles, e.nextTitle),
		max_people: Number(e.maximum),
		try_treg: e.tryTreg
	});
	let r = es(e.type) && e.condition ? JSON.stringify({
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
var ks = () => ({
	search: "",
	filters: [],
	sort: "",
	direction: "asc",
	offset: 0,
	columnsOpen: !1,
	historyOpen: !1,
	runOpen: !1,
	selected: []
}), As = { screen: "tables" }, js = () => ({
	ok: !0,
	items: [],
	matching: 0,
	total: 0
}), Ms = (e, t) => e instanceof ps ? e.message : t, Ns = (e, t = "row") => e.toLocaleString() + " " + t + (e === 1 ? "" : "s"), Ps = {
	queued: "Queued",
	working: "Working",
	checking: "Checking",
	paused: "Paused",
	failed: "Failed",
	not_found: "Not found",
	empty: "Empty",
	done: "Done"
}, Fs = class {
	#e = M(null);
	get decision() {
		return H(this.#e);
	}
	set decision(e) {
		N(this.#e, e);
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
	#t = M(un(As));
	get route() {
		return H(this.#t);
	}
	set route(e) {
		N(this.#t, e, !0);
	}
	#n = M(!1);
	get ready() {
		return H(this.#n);
	}
	set ready(e) {
		N(this.#n, e, !0);
	}
	#r = M("");
	get problem() {
		return H(this.#r);
	}
	set problem(e) {
		N(this.#r, e, !0);
	}
	#i = M("");
	get notice() {
		return H(this.#i);
	}
	set notice(e) {
		N(this.#i, e, !0);
	}
	#a = M("");
	get busy() {
		return H(this.#a);
	}
	set busy(e) {
		N(this.#a, e, !0);
	}
	#o = M(!1);
	get changing() {
		return H(this.#o);
	}
	set changing(e) {
		N(this.#o, e, !0);
	}
	#s = M(null);
	get treg() {
		return H(this.#s);
	}
	set treg(e) {
		N(this.#s, e);
	}
	#c = M(un({}));
	get amounts() {
		return H(this.#c);
	}
	set amounts(e) {
		N(this.#c, e, !0);
	}
	#l = M([]);
	get tables() {
		return H(this.#l);
	}
	set tables(e) {
		N(this.#l, e);
	}
	#u = M(null);
	get table() {
		return H(this.#u);
	}
	set table(e) {
		N(this.#u, e);
	}
	#d = M([]);
	get columns() {
		return H(this.#d);
	}
	set columns(e) {
		N(this.#d, e);
	}
	#f = M(js());
	get page() {
		return H(this.#f);
	}
	set page(e) {
		N(this.#f, e);
	}
	#p = M(null);
	get row() {
		return H(this.#p);
	}
	set row(e) {
		N(this.#p, e);
	}
	#m = M([]);
	get runs() {
		return H(this.#m);
	}
	set runs(e) {
		N(this.#m, e);
	}
	#h = M();
	get tableSpending() {
		return H(this.#h);
	}
	set tableSpending(e) {
		N(this.#h, e);
	}
	#g = M([]);
	get testRows() {
		return H(this.#g);
	}
	set testRows(e) {
		N(this.#g, e);
	}
	#_ = k(() => this.runs.find((e) => e.column_id === this.route.column && e.scope === "test"));
	get testRun() {
		return H(this.#_);
	}
	set testRun(e) {
		N(this.#_, e);
	}
	#v = k(() => this.runs.find((e) => e.state === "running" || e.state === "paused"));
	get running() {
		return H(this.#v);
	}
	set running(e) {
		N(this.#v, e);
	}
	#y = M(un(ks()));
	get view() {
		return H(this.#y);
	}
	set view(e) {
		N(this.#y, e, !0);
	}
	#b = M(un({
		runs: {},
		filters: {},
		create: {},
		columns: {},
		rows: {},
		edits: {},
		names: {}
	}));
	get drafts() {
		return H(this.#b);
	}
	set drafts(e) {
		N(this.#b, e, !0);
	}
	#x = 0;
	#S = null;
	#C;
	#w = [];
	#T = !0;
	#E;
	#D = new Uo();
	constructor(e) {
		this.api = e;
	}
	#O(e, t) {
		let n = JSON.stringify(t);
		return this.#D.get(e) !== n && (this.#D.set(e, n), !0);
	}
	#k(e) {
		let t = document.getElementById("grid"), n = {
			top: window.scrollY,
			gridTop: t?.scrollTop ?? 0,
			gridLeft: t?.scrollLeft ?? 0,
			focus: document.activeElement?.id ?? ""
		};
		this.route.table && e.table !== this.route.table && (n.viewId = this.#w.push(this.view) - 1), history.replaceState({
			leads: We(this.route),
			position: n
		}, "");
	}
	attachColumn(e) {
		this.route.column = e, history.replaceState({ leads: We(this.route) }, "");
	}
	attachImport(e) {
		this.route.table = e, history.replaceState({ leads: We(this.route) }, "");
	}
	async open(e, t = !1) {
		return t || this.#k(e), history[t ? "replaceState" : "pushState"]({ leads: We(e) }, ""), this.#A(e);
	}
	#A(e, t) {
		return clearTimeout(this.#E), e.table !== this.route.table && (this.view = this.#w[t?.viewId ?? -1] ?? ks(), this.table = null, this.columns = [], this.runs = [], this.tableSpending = void 0, this.testRows = [], this.page = js(), this.#D.clear()), this.decision?.resolve(!1), this.route = e, this.problem = "", this.notice = "", this.ready = !1, this.changing = !1, this.#C = t, this.#T = !0, this.refresh();
	}
	back(e) {
		let t = window.navigation;
		t?.canGoBack ? t.back() : this.open(e, !0);
	}
	#j(e, t, n = this.view.filters, r = this.view.sort) {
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
		let n = this.page.items.findIndex((e) => e.id === t.row);
		if (n !== -1) {
			this.busy = "step";
			try {
				let r = this.view, i = t.rowOffset ?? r.offset, a = this.page.items[n + e];
				if (!a) {
					i += e * 100;
					let n = await this.#j(t.table, i);
					a = n.items[e === 1 ? 0 : n.items.length - 1];
				}
				if (this.route !== t) return;
				this.busy = "", a ? await this.open({
					...t,
					row: a.id,
					rowOffset: i
				}, !0) : await this.refresh();
			} catch (e) {
				this.problem = Ms(e, "Couldn't load the row. Try again.");
			} finally {
				this.busy = "";
			}
		}
	}
	async #M(e) {
		if (!this.#T || (await V(), e !== this.#x)) return;
		let t = this.#C;
		this.#T = !1;
		let n = document.getElementById("grid");
		n && (n.scrollTop = t?.gridTop ?? 0, n.scrollLeft = t?.gridLeft ?? 0), (window.scrollY || t?.top) && window.scrollTo(0, t?.top ?? 0), (t?.focus && document.getElementById(t.focus) || document.querySelector("#screen-heading, h1, [role=alert]"))?.focus({ preventScroll: !0 });
	}
	async #N(e, t, n) {
		let r = new Uo();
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
			if (n !== this.#x) return [];
			for (let e of t.items) r.set(e.id, e);
		}
		return t.flatMap((e) => r.get(e) ?? []);
	}
	async #P(e, t, n) {
		let r = e.table, i = e.row ? (await this.api.getRow({ id: e.row })).row : null;
		if (n !== this.#x || (i && !r && (r = i.table_id, this.route = {
			...e,
			table: r
		}, history.replaceState({ leads: We(this.route) }, "")), !r)) return;
		let a = r, o = t && this.table ? null : await this.api.getTable({ id: r });
		if (n !== this.#x) return;
		let s = o?.columns ?? this.columns, c = () => {
			if (o && this.#O("table", o.table) && (this.table = o.table), o && this.#O("columns", s)) {
				this.columns = s;
				for (let e of s) {
					let t = this.drafts.columns[vs(a, e.id)];
					t && ws(t, e);
				}
			}
		};
		if (e.screen === "new" || e.screen === "add") return c();
		let l = this.view;
		if (e.emailStatus && this.#T) {
			let t = s.find((e) => e.type === "work_email");
			t && Yo.some((t) => t.value === e.emailStatus) ? l.filters = [{
				column_id: t.id,
				op: "email_status_is",
				value: e.emailStatus
			}] : this.notice = "This email filter is unavailable. Showing all rows.";
		}
		let u = l.filters.filter((e) => s.some((t) => t.id === e.column_id)), d = s.some((e) => String(e.id) === l.sort) ? l.sort : "", { items: f, spending: p } = await this.api.listRuns({ table_id: a });
		if (n !== this.#x) return;
		if (e.screen === "column") {
			if (e.column && !s.some((t) => t.id === e.column)) throw new ps("That column no longer exists.");
			let t = f.find((t) => t.column_id === e.column && t.scope === "test"), r = await this.#N(a, t?.row_ids ?? [], n);
			if (n !== this.#x) return;
			c(), this.#O("runs", f) && (this.runs = f), this.#O("testRows", r) && (this.testRows = r);
			return;
		}
		let m = await this.#j(a, e.row ? `row:${e.row}` : l.offset, u, d);
		if (n === this.#x) {
			if (e.row) this.route.rowOffset = m.offset ?? l.offset;
			else if (l.offset && l.offset >= m.matching && (l.offset = Math.max(0, Math.floor((m.matching - 1) / 100) * 100), m = await this.#j(a, l.offset, u, d), n !== this.#x)) return;
			if ((u.length !== l.filters.length || d !== l.sort) && (l.filters = u, l.sort = d, l.selected = []), c(), i && this.#O("row", i) && (this.row = i), this.#O("runs", f) && (this.runs = f), this.#O("tableSpending", p) && (this.tableSpending = p), this.#O("page", m) && (this.page = m), e.screen === "table" && l.selected.length) {
				let e = l.selected.filter((e) => m.items.some((t) => t.id === e));
				e.length !== l.selected.length && (l.selected = e);
			}
		}
	}
	async #F(e, t) {
		let n = this.route;
		try {
			if (!t && (n.screen === "column" || n.screen === "new" && !n.table)) {
				let t = await this.api.tregStatus().catch(() => null);
				if (e !== this.#x) return;
				this.treg = t;
			}
			if (n.screen === "treg") {
				let t = await this.api.tregStatus();
				e === this.#x && (this.treg = t);
			} else if (n.screen === "tables") {
				let t = await this.api.listTables();
				e === this.#x && this.#O("tables", t.items) && (this.tables = t.items);
			} else (n.table || n.row) && await this.#P(n, t, e);
			if (e !== this.#x) return;
			this.ready = !0, this.changing = !1, this.problem = "";
		} catch (t) {
			if (e !== this.#x) return;
			if (t instanceof ps && t.message.endsWith("no longer exists.")) {
				let e = !n.deep && n.table && !t.message.includes("table") ? {
					screen: "table",
					table: n.table
				} : As;
				this.open(e, !0), this.notice = t.message;
				return;
			}
			this.problem = Ms(t, this.changing ? "Couldn't load these results. Try again or clear your filters." : this.ready ? "Couldn't refresh. Showing the last results." : "Couldn't load this view. Check your connection.");
		}
		e === this.#x && await this.#M(e);
	}
	refresh = (e = !1) => (this.#x++, this.#S ||= this.#I(e), this.#S);
	async #I(e) {
		try {
			let t;
			do
				t = this.#x, await this.#F(t, e), e = !1;
			while (t !== this.#x);
		} finally {
			this.#S = null;
		}
	}
	changeView(e, t = 0) {
		this.route.emailStatus && e.filters && (delete this.route.emailStatus, history.replaceState({ leads: We(this.route) }, "")), this.changing = !0, Object.assign(this.view, {
			offset: 0,
			selected: []
		}, e), clearTimeout(this.#E), t ? (this.#x++, this.#E = setTimeout(() => void this.refresh(), t)) : this.refresh();
	}
	watch() {
		history.scrollRestoration = "manual";
		let e = history.state, t = new Go(location.search), n = t.get("row"), r = t.get("table");
		if (e?.leads) this.#A(e.leads, e.position);
		else if (history.replaceState({ leads: As }, ""), t.get("treg") === "1") this.open({ screen: "treg" });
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
			this.#A(e.state?.leads ?? As, e.state?.position);
		}, a = () => {
			document.hidden || this.refresh();
		}, o = (e) => {
			e.source === window.parent && e.data?.type === "mano-trick-data-changed" && e.data.trick_id === this.api.trickId && a();
		}, s = setInterval(() => {
			!document.hidden && !this.#S && this.running?.state === "running" && [
				"table",
				"column",
				"row"
			].includes(this.route.screen) && this.refresh(!0);
		}, 5e3);
		return window.addEventListener("popstate", i), window.addEventListener("message", o), document.addEventListener("visibilitychange", a), () => {
			clearInterval(s), clearTimeout(this.#E), window.removeEventListener("popstate", i), window.removeEventListener("message", o), document.removeEventListener("visibilitychange", a);
		};
	}
};
// com.juanelojga.leads/ui/src/lib/remove.ts
function Is(e) {
	if (e.route.screen === "row" && e.row) {
		let { id: t, revision: n, cells: r } = e.row;
		return [{
			id: t,
			revision: n,
			cells: Object.fromEntries(r.map((e) => [e.column_id, e]))
		}];
	}
	return e.page.items.filter((t) => e.view.selected.includes(t.id));
}
function Ls(e, t) {
	let n = e.columns.find((e) => e.builtin === "name"), r = e.columns.find((e) => e.builtin === "domain"), i = t.slice(0, 3).map((e) => {
		let t = Xo(e, n), i = r && e.cells[r.id]?.value;
		return "“" + t + "”" + (i && i !== t ? " (" + i + ")" : "");
	});
	return t.length > i.length && i.push(t.length - i.length + " more"), new Intl.ListFormat("en").format(i);
}
function Rs(e) {
	return JSON.stringify(e.map(({ id: e, revision: t }) => ({
		id: e,
		revision: t
	})));
}
async function zs(e) {
	let t = e.route, n = e.table, r = Is(e);
	if (e.busy || !r.length) return "";
	let i = Rs(r), a = "Remove " + Ns(r.length), o = r.filter(({ id: t, cells: n }) => {
		let r = e.drafts.edits[t];
		return r && r.value !== (n[r.column]?.value ?? "");
	}).length;
	if (!await e.confirm(a + "?", "This removes " + Ls(e, r) + " from “" + n.name + "”, including all saved values and any pending research." + (n.people_table_id ? " Linked people are kept with the company name." : "") + (o ? " You will also lose " + Ns(o, "unsaved edit") + "." : ""), a) || e.route !== t || e.busy) return "";
	e.busy = "remove";
	try {
		if (await e.refresh(), e.route !== t) return "";
		if (e.problem) return "Could not check the rows. Refresh before removing them.";
		if (e.changing || e.table?.name !== n.name || Rs(Is(e)) !== i) return "The selection changed. Review the rows and try again.";
		await e.api.rowsRemoved({
			table_id: n.id,
			row_ids: i
		});
		for (let { id: t } of r) delete e.drafts.edits[t];
		if (e.route === t && t.screen === "row") {
			let r = {
				screen: "table",
				table: n.id
			};
			t.deep ? e.open(r, !0) : e.back(r);
		} else await e.refresh(), e.route === t && Z();
		return "";
	} catch (t) {
		return await e.refresh(), Ms(t, "Couldn't confirm removal. Check the rows before trying again.");
	} finally {
		e.busy = "", await V(), e.route === t && document.activeElement === document.body && Z("remove-rows");
	}
}
// com.juanelojga.leads/ui/src/lib/EmailBadge.svelte
var Bs = W("<span> </span>");
function Vs(e, t) {
	tt(t, !0);
	let n = k(() => t.cell?.email_status), r = k(() => t.cell?.state ?? "empty"), i = k(() => H(n) ? Jo[H(n)] : H(r) === "empty" ? Jo.never : Ps[H(r)]);
	var a = Bs();
	let o;
	var s = I(a, !0);
	R(() => {
		Y(a, "id", t.id), o = Ga(a, 1, "pana-badge", null, o, {
			"pana-badge--success": H(n) === "verified",
			"pana-badge--warning": H(n) === "risky",
			"pana-badge--info": H(n) === "probable",
			"pana-badge--purple": H(r) === "checking",
			"pana-badge--error": H(r) === "failed"
		}), K(s, H(i));
	}), G(e, a), nt();
}
// com.juanelojga.leads/ui/src/lib/Evidence.svelte
var Hs = (e, t = d) => {
	var n = da(), r = F(n), i = (e) => {
		var n = Us(), r = I(n, !0);
		R(() => {
			Y(n, "href", t()), K(r, t());
		}), G(e, n);
	}, a = k(() => ss(t())), o = (e) => {
		var n = ua();
		R(() => K(n, t())), G(e, n);
	};
	q(r, (e) => {
		H(a) ? e(i) : e(o, -1);
	}), G(e, n);
}, Us = W("<a class=\"pana-link pana-link--underline\" target=\"_blank\" rel=\"noopener noreferrer\"> </a>"), Ws = W("<span class=\"pana-list__title evidence\"> </span>"), Gs = W("<div class=\"toolbar\"><!> <!></div>"), Ks = W("<span class=\"pana-list__title evidence\"><!></span>"), qs = W("<span class=\"pana-list__description\"> </span>"), Js = W("<span class=\"pana-list__description\"><!><!></span>"), Ys = W("<span class=\"pana-list__description\"> <time> </time></span>"), Xs = W("<li class=\"pana-list__item\"><div class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> <!></span></div></li>"), Zs = W("<div class=\"alternatives svelte-1dq3r4s\"><span class=\"pana-list__description\"> </span> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Other candidates\"></ul></div>"), Qs = W("<!> <!> <!> <!> <!> <!>", 1);
function $s(e, t) {
	tt(t, !0);
	let n = k(() => t.type === "work_email"), r = k(() => t.cell.candidates?.filter((e) => e.email !== t.cell.value) ?? []), i = k(() => t.cell.candidates?.find((e) => e.email === t.cell.value));
	var a = Qs(), o = F(a), s = (e) => {
		var n = Gs(), r = P(n), i = (e) => {
			var n = Ws(), r = I(n, !0);
			R(() => K(r, t.cell.value)), G(e, n);
		};
		q(r, (e) => {
			t.cell.value && e(i);
		}), Vs(L(r, 2), { get cell() {
			return t.cell;
		} }), O(n), G(e, n);
	}, c = (e) => {
		var n = Ks(), r = P(n), i = (e) => {
			Hs(e, () => t.cell.value);
		}, a = (e) => {
			var n = ua();
			R((e) => K(n, e), [() => t.cell.state === "done" ? us(t.cell, t.type) : Ps[t.cell.state]]), G(e, n);
		};
		q(r, (e) => {
			t.type === "link" && t.cell.state === "done" ? e(i) : e(a, -1);
		}), O(n), G(e, n);
	};
	q(o, (e) => {
		H(n) ? e(s) : e(c, -1);
	});
	var l = L(o, 2), u = (e) => {
		var n = qs(), r = I(n, !0);
		R(() => K(r, t.cell.note)), G(e, n);
	};
	q(l, (e) => {
		t.cell.note && e(u);
	});
	var d = L(l, 2), f = (e) => {
		var n = Js(), r = P(n), a = (e) => {
			var t = ua();
			R(() => K(t, `${H(i).published ? "Published" : "Inferred"} ·`)), G(e, t);
		};
		q(r, (e) => {
			H(i) && e(a);
		}), Hs(L(r), () => t.cell.source), O(n), G(e, n);
	};
	q(d, (e) => {
		t.cell.source && e(f);
	});
	var p = L(d, 2), m = (e) => {
		var r = qs(), i = I(r, !0);
		R((e) => K(i, e), [() => (t.cell.provider || (t.cell.by_hand ? "Entered by hand" : "Pana")) + (H(n) || t.cell.cost ? " · " + fs(t.cell.cost ?? 0) + (t.cell.cost ? " total" : "") : "")]), G(e, r);
	};
	q(p, (e) => {
		(t.cell.provider || H(n) && t.cell.email_status) && e(m);
	});
	var h = L(p, 2), g = (e) => {
		var n = Ys(), r = P(n, !0), i = L(r), a = I(i, !0);
		O(n), R((e) => {
			K(r, t.cell.by_hand ? "Changed by hand · " : ""), Y(i, "datetime", t.cell.date), K(a, e);
		}, [() => ls(t.cell.date)]), G(e, n);
	};
	q(h, (e) => {
		(t.cell.date || t.cell.by_hand) && e(g);
	});
	var _ = L(h, 2), v = (e) => {
		var n = Zs(), i = P(n), a = I(i, !0), o = L(i, 2);
		J(o, 21, () => H(r), ka, (e, t) => {
			var n = Xs(), r = P(n), i = P(r), a = I(i, !0), o = L(i, 2), s = P(o);
			Hs(L(s), () => H(t).source), O(o), O(r), O(n), R(() => {
				K(a, H(t).email), K(s, `${H(t).published ? "Published" : "Inferred"} · `);
			}), G(e, n);
		}), O(o), O(n), R(() => K(a, t.cell.value ? "Other candidates" : "Candidates tried")), G(e, n);
	};
	q(_, (e) => {
		H(r).length && e(v);
	}), G(e, a), nt();
}
// com.juanelojga.leads/ui/src/lib/Field.svelte
var ec = W("<option> </option>"), tc = W("<select></select>"), nc = W("<div class=\"pana-text-area\"><textarea></textarea></div>"), rc = W("<input/>"), ic = W("<div><input/></div>"), ac = W("<div> </div>"), oc = W("<div class=\"pana-field\"><div class=\"pana-field__labels\"><label class=\"pana-field__label\"> </label></div> <div class=\"pana-field__control\"><!></div> <!></div>");
function $(e, t) {
	tt(t, !0);
	let n = X(t, "value", 15), r = X(t, "hint", 3, ""), i = X(t, "error", 3, ""), a = X(t, "kind", 3, "text"), o = X(t, "disabled", 3, !1), s = X(t, "placeholder", 3, ""), c = k(() => ({
		id: t.id,
		disabled: o(),
		"aria-invalid": i() ? !0 : void 0,
		"aria-describedby": i() || r() ? t.id + "-status" : void 0
	}));
	var l = oc(), u = P(l), d = P(u), f = I(d, !0);
	O(u);
	var p = L(u, 2), m = P(p), h = (e) => {
		var r = tc(), i = (e) => t.onchange?.(e.currentTarget.value);
		ho(r, () => ({
			...H(c),
			class: "pana-selector",
			onchange: i
		})), J(r, 21, () => t.options, ka, (e, t) => {
			var n = ec(), r = I(n, !0), i = {};
			R(() => {
				K(r, H(t).label), i !== (i = H(t).value) && (n.value = (n.__value = i) ?? "");
			}), G(e, n);
		}), O(r), $a(r, n), G(e, r);
	}, g = (e) => {
		var r = nc(), i = P(r);
		jr(i);
		var a = (e) => t.onchange?.(e.currentTarget.value);
		ho(i, () => ({
			...H(c),
			rows: "4",
			class: "pana-text-area__control",
			placeholder: s(),
			oninput: a
		})), O(r), yo(i, n), G(e, r);
	}, _ = (e) => {
		var r = rc(), i = (e) => {
			n(String(e.currentTarget.checked)), t.onchange?.(n() ?? "");
		};
		ho(r, () => ({
			...H(c),
			type: "checkbox",
			class: "pana-checkbox",
			checked: n() === "true",
			onchange: i
		}), void 0, void 0, void 0, void 0, !0), G(e, r);
	}, v = (e) => {
		var r = ic();
		let o;
		var l = P(r), u = (e) => {
			n(e.currentTarget.value), t.onchange?.(n() ?? "");
		};
		ho(l, () => ({
			...H(c),
			class: "pana-text-input__input",
			type: a() === "number" ? "text" : a(),
			inputmode: a() === "number" ? "decimal" : void 0,
			placeholder: s(),
			value: n(),
			oninput: u
		}), void 0, void 0, void 0, void 0, !0), O(r), Ua(r, (e, t) => Io?.(e, t), () => ["PanaTextInput"]), R(() => o = Ga(r, 1, "pana-text-input", null, o, { "pana-text-input--error": !!i() })), G(e, r);
	};
	q(m, (e) => {
		t.options ? e(h) : a() === "textarea" ? e(g, 1) : a() === "checkbox" ? e(_, 2) : e(v, -1);
	}), O(p);
	var y = L(p, 2), b = (e) => {
		var n = ac();
		let a;
		var o = I(n, !0);
		R(() => {
			Y(n, "id", `${t.id ?? ""}-status`), a = Ga(n, 1, "pana-field__status", null, a, { "pana-field__status--error": !!i() }), Y(n, "role", i() ? "alert" : void 0), K(o, i() || r());
		}), G(e, n);
	};
	q(y, (e) => {
		(i() || r()) && e(b);
	}), O(l), R(() => {
		Y(d, "for", t.id), K(f, t.label);
	}), G(e, l), nt();
}
// com.juanelojga.leads/ui/src/lib/Icon.svelte
function sc(e, t) {
	tt(t, !0);
	let n = X(t, "class", 3, "pana-icon pana-icon--sm");
	var r = da();
	Ha(F(r), () => Po(t.name, n())), G(e, r), nt();
}
// com.juanelojga.leads/ui/src/screens/Row.svelte
var cc = W("<nav class=\"heading\" aria-label=\"Rows in the current view\"><button type=\"button\" class=\"pana-button pana-button--secondary pana-icon-button\" aria-label=\"Previous row\"><!></button> <span class=\"secondary\"> </span> <button type=\"button\" class=\"pana-button pana-button--secondary pana-icon-button\" aria-label=\"Next row\"><!></button></nav>"), lc = W("<form class=\"stack grow\" novalidate=\"\"><!> <div class=\"actions\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Cancel</button> <button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form>"), uc = W("<button class=\"cell-link\" type=\"button\" id=\"linked-company\"> </button>"), dc = W("<span class=\"pana-list__end\"><button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\">Edit</button></span>"), fc = W("<div class=\"pana-list__content\"><span class=\"pana-list__description\"> </span> <!></div> <!>", 1), pc = W("<li class=\"pana-list__item\"><!></li>"), mc = W("<p role=\"alert\"> </p>"), hc = W("<div><p class=\"secondary\"> </p> <h1 id=\"screen-heading\" tabindex=\"-1\"> </h1></div> <!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Values\"></ul> <div class=\"danger\"><button id=\"remove-rows\" type=\"button\" class=\"pana-button pana-button--destructive\">Remove row</button> <!></div>", 1);
function gc(e, t) {
	tt(t, !0);
	let n = X(t, "store", 7), r = k(() => n().row), i = k(() => H(r).cells.find((e) => n().columns.find((t) => t.id === e.column_id)?.builtin === "name")?.value ?? "Row " + H(r).id), a = k(() => n().drafts.edits[H(r).id]), o = k(() => n().page.items.findIndex((e) => e.id === H(r).id)), s = k(() => n().route.rowOffset ?? n().view.offset), c = M(""), l = M("");
	async function u(e) {
		N(c, ""), n().drafts.edits[H(r).id] = {
			column: e.column_id,
			value: e.value
		}, await V(), Z("value");
	}
	async function d() {
		let e = H(a).column;
		delete n().drafts.edits[H(r).id], N(c, ""), await V(), Z("edit-" + e);
	}
	async function f(e) {
		if (e.preventDefault(), n().busy) return;
		let t = H(r).id, i = H(a).column;
		N(c, ""), n().busy = "save";
		try {
			await n().api.cellEdited({
				row_id: t,
				column_id: i,
				value: H(a).value
			}), delete n().drafts.edits[t], await n().refresh();
		} catch (e) {
			N(c, Ms(e, "Couldn't save your change. Check your connection and try again."), !0);
		} finally {
			n().busy = "", await V(), n().route.row === t && Z(H(c) ? "value" : "edit-" + i);
		}
	}
	async function p() {
		N(l, await zs(n()), !0);
	}
	var m = hc(), h = F(m), g = P(h), _ = I(g, !0), v = I(L(g, 2), !0);
	O(h);
	var y = L(h, 2), b = (e) => {
		var t = cc(), r = P(t);
		sc(P(r), { name: "arrow-left-01" }), O(r);
		var i = L(r, 2), a = I(i), c = L(i, 2);
		sc(P(c), { name: "arrow-right-01" }), O(c), O(t), R((e, t) => {
			r.disabled = !!n().busy || H(o) + H(s) === 0, K(a, `${e ?? ""} of ${t ?? ""}`), c.disabled = !!n().busy || H(o) + H(s) + 1 >= n().page.matching;
		}, [() => (H(s) + H(o) + 1).toLocaleString(), () => n().page.matching.toLocaleString()]), U("click", r, () => n().stepRow(-1)), U("click", c, () => n().stepRow(1)), G(e, t);
	};
	q(y, (e) => {
		H(o) !== -1 && e(b);
	});
	var x = L(y, 2);
	J(x, 21, () => H(r).cells, (e) => e.column_id, (e, t) => {
		let i = k(() => n().columns.find((e) => e.id === H(t).column_id));
		var o = pc(), s = P(o), l = (e) => {
			var r = lc(), o = P(r);
			{
				let e = k(() => ns(H(i))), r = k(() => as(H(i))), s = k(() => os(H(i))), l = k(() => !!n().busy);
				$(o, {
					id: "value",
					get label() {
						return H(t).name;
					},
					get kind() {
						return H(e);
					},
					get options() {
						return H(r);
					},
					get hint() {
						return H(s);
					},
					get error() {
						return H(c);
					},
					get disabled() {
						return H(l);
					},
					get value() {
						return H(a).value;
					},
					set value(e) {
						H(a).value = e;
					}
				});
			}
			var s = L(o, 2), l = P(s), u = L(l, 2), p = I(u, !0);
			O(s), O(r), R(() => {
				l.disabled = !!n().busy, u.disabled = !!n().busy, Y(u, "aria-busy", n().busy === "save"), K(p, n().busy === "save" ? "Saving…" : "Save value");
			}), $i("submit", r, f), U("click", l, d), G(e, r);
		}, p = (e) => {
			var o = fc(), s = F(o), c = P(s), l = I(c, !0), d = L(c, 2), f = (e) => {
				var t = uc(), i = I(t, !0);
				R(() => K(i, H(r).company.name)), U("click", t, () => n().open({
					screen: "row",
					table: n().table?.company_table_id ?? void 0,
					row: H(r).company.row_id
				})), G(e, t);
			}, p = (e) => {
				$s(e, {
					get cell() {
						return H(t);
					},
					get type() {
						return H(t).type;
					}
				});
			};
			q(d, (e) => {
				H(i)?.builtin === "company" && H(r).company?.row_id ? e(f) : e(p, -1);
			}), O(s);
			var m = L(s, 2), h = (e) => {
				var i = dc(), o = I(i);
				R((e) => {
					Y(o, "id", `edit-${H(t).column_id ?? ""}`), Y(o, "aria-label", `Edit ${H(t).name ?? ""}`), o.disabled = e;
				}, [() => !!(H(a) && H(r).cells.some((e) => e.column_id === H(a).column)) || !!n().busy]), U("click", o, () => u(H(t))), G(e, i);
			};
			q(m, (e) => {
				H(i)?.builtin !== "company" && H(t).type !== "find_people" && e(h);
			}), R(() => K(l, H(t).name)), G(e, o);
		};
		q(s, (e) => {
			H(i) && H(a)?.column === H(t).column_id ? e(l) : e(p, -1);
		}), O(o), G(e, o);
	}), O(x);
	var S = L(x, 2), C = P(S), w = L(C, 2), ee = (e) => {
		var t = mc(), n = I(t, !0);
		R(() => K(n, H(l))), G(e, t);
	};
	q(w, (e) => {
		H(l) && e(ee);
	}), O(S), R(() => {
		K(_, n().table?.name), K(v, H(i)), Y(C, "aria-busy", n().busy === "remove"), C.disabled = !!n().busy;
	}), U("click", C, p), G(e, m), nt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/AddRow.svelte
var _c = W("<p id=\"value-0\" tabindex=\"-1\" role=\"alert\"> </p>"), vc = W("<div><h1 id=\"screen-heading\" tabindex=\"-1\">Add row</h1> <p class=\"secondary\"> </p></div> <form class=\"stack\" novalidate=\"\"><!> <!> <div class=\"actions\"><button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form>", 1);
function yc(e, t) {
	tt(t, !0);
	let n = X(t, "store", 7), r = n().route, i = n().route.table;
	n().drafts.rows[i] ??= {};
	let a = n().drafts.rows[i], o = k(() => n().columns.filter(ts)), s = M(""), c = M(0);
	async function l(e) {
		if (e.preventDefault(), !n().busy) {
			n().busy = "add", N(s, ""), N(c, 0);
			try {
				let e = H(o).map((e) => [e.id, a[e.id] ?? (e.type === "checkbox" ? "false" : "")]);
				await n().api.rowAdded({
					table_id: i,
					values: JSON.stringify(Object.fromEntries(e))
				}), delete n().drafts.rows[i], n().route === r ? n().back({
					screen: "table",
					table: i
				}) : n().refresh();
			} catch (e) {
				N(s, Ms(e, "Couldn't add the row. Check your connection and try again."), !0);
				let t = H(o).find((e) => H(s).startsWith(e.name + ": "));
				t && (N(c, t.id, !0), N(s, H(s).slice(t.name.length + 2), !0));
			} finally {
				n().busy = "", await V(), n().route === r && H(s) && Z("value-" + H(c));
			}
		}
	}
	var u = vc(), d = F(u), f = I(L(P(d), 2), !0);
	O(d);
	var p = L(d, 2), m = P(p);
	J(m, 17, () => H(o), (e) => e.id, (e, t) => {
		{
			let r = k(() => ns(H(t))), i = k(() => as(H(t))), o = k(() => os(H(t))), l = k(() => H(c) === H(t).id ? H(s) : ""), u = k(() => !!n().busy);
			$(e, {
				get id() {
					return `value-${H(t).id ?? ""}`;
				},
				get label() {
					return H(t).name;
				},
				get kind() {
					return H(r);
				},
				get options() {
					return H(i);
				},
				get hint() {
					return H(o);
				},
				get error() {
					return H(l);
				},
				get disabled() {
					return H(u);
				},
				get value() {
					return a[H(t).id];
				},
				set value(e) {
					a[H(t).id] = e;
				}
			});
		}
	});
	var h = L(m, 2), g = (e) => {
		var t = _c(), n = I(t, !0);
		R(() => K(n, H(s))), G(e, t);
	};
	q(h, (e) => {
		H(s) && !H(c) && e(g);
	});
	var _ = L(h, 2), v = P(_), y = I(v, !0);
	O(_), O(p), R(() => {
		K(f, n().table?.name), v.disabled = !!n().busy, Y(v, "aria-busy", !!n().busy), K(y, n().busy ? "Saving…" : "Save row");
	}), $i("submit", p, l), G(e, u), nt();
}
// com.juanelojga.leads/ui/src/lib/TryTreg.svelte
var bc = W("<label class=\"pana-switch-field\"><input type=\"checkbox\" role=\"switch\" class=\"pana-switch\" id=\"try-treg\" aria-labelledby=\"try-treg-label\" aria-describedby=\"try-treg-note\"/> <span class=\"pana-switch-field__labels\"><span class=\"pana-switch-field__label\" id=\"try-treg-label\">If Pana finds nothing, try treg<span aria-hidden=\"true\"> </span></span> <span class=\"pana-switch-field__description\" id=\"try-treg-note\"> </span></span></label>");
function xc(e, t) {
	tt(t, !0);
	let n = X(t, "checked", 15), r = X(t, "disabled", 3, !1), i = X(t, "error", 3, ""), a = k(() => t.status?.connected && t.status.problem !== "token");
	var o = bc(), s = P(o);
	uo(s);
	var c = L(s, 2), l = P(c), u = I(L(P(l)), !0);
	O(l);
	var d = L(l, 2), f = I(d, !0);
	O(c), O(o), R(() => {
		s.disabled = r() || !H(a) && !n(), K(u, n() ? " · On" : " · Off"), Y(d, "role", i() ? "alert" : void 0), K(f, i() || (H(a) ? t.status?.mock ? "Offline preview. Lookup costs are simulated." : "Lookups can cost money, even without a match." : n() ? "Connect treg to use this. Turn this off to continue without treg." : "Connect treg to use this"));
	}), So(s, n), G(e, o), nt();
}
// com.juanelojga.leads/ui/src/lib/NumberField.svelte
var Sc = W("<div class=\"pana-field__status pana-field__status--error\" role=\"alert\"> </div>"), Cc = W("<div><div class=\"pana-field__labels\"><label class=\"pana-field__label\"> </label></div> <div class=\"pana-field__control\"><div><input class=\"pana-text-input__input pana-number-input__input\" type=\"text\" role=\"spinbutton\"/></div> <!></div></div>");
function wc(e, t) {
	tt(t, !0);
	let n = X(t, "disabled", 3, !1), r = X(t, "error", 3, ""), i = X(t, "usd", 3, !1), a = k(() => t.value.trim() !== "" && Number.isFinite(Number(t.value)) ? Number(t.value) : void 0), o = (e) => t.onchange(e.currentTarget.value);
	function s(e) {
		(i() || H(a) === void 0 || !Number.isInteger(H(a)) || H(a) < 1 || H(a) > 10) && e.stopPropagation();
	}
	var c = Cc();
	let l;
	var u = P(c), d = P(u), f = I(d, !0);
	O(u);
	var p = L(u, 2), m = P(p);
	let h;
	var g = P(m);
	uo(g), O(m), Ua(m, (e, t) => Io?.(e, t), () => ["PanaTextInput"]);
	var _ = L(m, 2), v = (e) => {
		var n = Sc(), i = I(n, !0);
		R(() => {
			Y(n, "id", `${t.id ?? ""}-error`), K(i, r());
		}), G(e, n);
	};
	q(_, (e) => {
		r() && e(v);
	}), O(p), O(c), R(() => {
		l = Ga(c, 1, "pana-field", null, l, { "pana-field--disabled": n() }), Y(d, "for", t.id), K(f, t.label), h = Ga(m, 1, "pana-text-input pana-number-input", null, h, {
			"pana-text-input--error": !!r(),
			"pana-text-input--disabled": n()
		}), Y(g, "id", t.id), Y(g, "inputmode", i() ? "decimal" : "numeric"), Y(g, "aria-valuemin", i() ? 1e-6 : 1), Y(g, "aria-valuemax", i() ? void 0 : 10), Y(g, "aria-valuenow", H(a)), Y(g, "data-step", i() ? "0.000001" : "1"), Y(g, "aria-invalid", r() ? !0 : void 0), Y(g, "aria-describedby", r() ? t.id + "-error" : void 0), g.readOnly = n(), Y(g, "aria-disabled", n() || void 0), fo(g, t.value);
	}), U("input", g, o), U("change", g, o), U("focusout", g, s), G(e, c), nt();
}
ea([
	"input",
	"change",
	"focusout"
]);
// com.juanelojga.leads/ui/src/lib/Choices.svelte
var Tc = W("<div class=\"pana-field\"><div class=\"pana-field__labels\"><label class=\"pana-field__label\"> </label></div> <div data-pana-tokenizer=\"\" role=\"group\"><input class=\"pana-tokenizer__input\"/></div> <div> </div></div>");
function Ec(e, t) {
	tt(t, !0);
	let n = X(t, "titles", 3, !1), r = X(t, "choices", 15), i = X(t, "typed", 15), a = k(() => n() ? "titles" : "choices");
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
	var s = Tc(), c = P(s), l = P(c), u = I(l, !0);
	O(c);
	var d = L(c, 2);
	let f;
	var p = P(d);
	uo(p), O(d), Ua(d, (e, t) => o?.(e, t), r);
	var m = L(d, 2);
	let h;
	var g = I(m, !0);
	O(s), R(() => {
		Y(l, "for", H(a)), K(u, n() ? "Job titles" : "Choices"), f = Ga(d, 1, "pana-tokenizer", null, f, { "pana-tokenizer--error": !!t.error }), Y(d, "aria-label", n() ? "Requested roles" : "Answer options"), d.inert = t.disabled, Y(p, "id", H(a)), Y(p, "aria-invalid", t.error ? !0 : void 0), Y(p, "aria-describedby", `${H(a) ?? ""}-status`), p.disabled = t.disabled, Y(m, "id", `${H(a) ?? ""}-status`), h = Ga(m, 1, "pana-field__status", null, h, { "pana-field__status--error": !!t.error }), Y(m, "role", t.error ? "alert" : void 0), K(g, t.error || (n() ? "Press Enter after each title. Add 1 to 10." : "Press Enter after each choice. Add at least two."));
	}), yo(p, i), G(e, s), nt();
}
// com.juanelojga.leads/ui/src/lib/RunCost.svelte
var Dc = W("<p role=\"alert\"> </p>"), Oc = W("<p> </p>"), kc = W("<!> <!> <p class=\"secondary\"> <time> </time></p> <p class=\"secondary\"> </p>", 1);
function Ac(e, t) {
	tt(t, !0);
	var n = kc(), r = F(n), i = (e) => {
		var n = Dc(), r = I(n, !0);
		R(() => K(r, t.run.cost_warning)), G(e, n);
	};
	q(r, (e) => {
		t.run.cost_warning && e(i);
	});
	var a = L(r, 2), o = (e) => {
		var n = Oc(), r = I(n);
		R(() => K(r, `${t.run.unsaved === 1 ? "1 company" : t.run.unsaved + " companies"} from treg ${t.run.unsaved === 1 ? "was" : "were"} not saved: no readable name or website. The lookup may still have cost money.`)), G(e, n);
	};
	q(a, (e) => {
		t.run.unsaved && e(o);
	});
	var s = L(a, 2), c = P(s), l = L(c), u = I(l, !0);
	O(s);
	var d = I(L(s, 2));
	R((e, n, r, i, a) => {
		K(c, `Started by ${t.run.started_by ?? ""} · `), Y(l, "datetime", t.run.created_at), K(u, e), K(d, `${n ?? ""} · ${r ?? ""} · ${i ?? ""}${t.run.mock && t.run.max_cost ? " simulated" : ""}${a ?? ""}`);
	}, [
		() => ls(t.run.created_at),
		() => Ns(t.run.checks ?? 0, "check"),
		() => Ns(t.run.lookups ?? 0, "lookup"),
		() => fs(t.run.real_cost),
		() => t.run.reserved ? " · " + fs(t.run.reserved) + " reserved" : ""
	]), G(e, n), nt();
}
// com.juanelojga.leads/ui/src/lib/run.ts
function jc(e) {
	return "“" + e + "”" + (/[.!?…]$/u.test(e) ? "" : ".");
}
function Mc(e) {
	let t = e.skipped.reduce((e, t) => e + t.count, 0);
	return t ? t.toLocaleString() + " skipped: " + e.skipped.map(({ reason: e, count: t }) => t.toLocaleString() + " " + e).join(", ") + "." : "0 skipped.";
}
function Nc(e, t) {
	if (!t) throw new ps("That column no longer exists.");
	return JSON.stringify([
		e,
		t.name,
		t.settings,
		t.only_run_if,
		t.draft
	]);
}
function Pc(e) {
	let { settings: t } = e;
	return e.type === "work_email" ? "Find work emails" : e.type === "find_people" ? "Find up to " + t.max_people + " per company for " + t.titles?.join(", ") : t.question || t.ideal_customer || "";
}
function Fc(e) {
	let { max_cost: t, budget_left: n, calls: r, max_per_check: i, max_per_lookup: a, unpaid: o, mock: s } = e;
	if (!t) return o || "No treg cost.";
	let c = [];
	return r?.checks && i && c.push(Ns(r.checks, "email check") + " at up to " + fs(i) + " each"), r?.lookups && a && c.push(Ns(r.lookups, "lookup") + " at up to " + fs(a) + " each"), "Up to " + fs(t) + ": " + c.join(" and ") + ". " + (n === null ? "" : fs(n) + " of this month's budget is left. ") + (s ? "Simulated charges. " : "") + "A miss may still cost money.";
}
var Ic = (e) => "Run for up to " + fs(e), Lc = "The rows to run changed. Check the confirmation again.";
function Rc(e, t, n = !1) {
	let r = n ? " The offline treg simulator receives " : " treg receives ";
	return e === "company_search" ? r + "the search description and paging information." : e === "find_people" ? r + (n ? "the company, domain and job titles." : "the company domain, job titles and result limit.") : t ? r + "candidate emails and may receive " + (n ? "the name, role, company and domain." : "the person’s name and company domain.") : r + "only candidate emails.";
}
async function zc(e, t, n) {
	let r = e.route, i = () => e.columns.find((e) => e.id === t.column_id), a = Nc(e.table?.name, i()), o = i(), { name: s, type: c } = o, l = Math.max(0, ...e.runs.map((e) => e.id)), u = {
		test: "First qualifying test rows",
		selected: "Selected rows",
		all: "All qualifying rows"
	}[t.scope], d = "";
	for (; e.route === r && !e.problem && !e.busy && !e.running;) {
		if (!n.rows) throw new ps("No rows need this column right now.");
		let f = c === "work_email" ? n.rows + (n.rows === 1 ? " person" : " people") : c === "find_people" ? n.rows + (n.rows === 1 ? " company" : " companies") : Ns(n.rows), p = n.stored === n.rows ? "Check the stored candidates. No new Pana research. " : n.stored ? "Check stored candidates for " + Ns(n.stored) + ". Pana uses your research allowance for the rest. " : "Pana does the research using saved row values and your allowance. ", m = n.max_cost ? Rc(c, !!n.calls?.lookups, n.mock) : "";
		if (Z(r.screen === "column" ? "test" : "review-run"), !await e.confirm("Run “" + s + "” on " + f + "?", d + u + " in “" + e.table?.name + "”. " + (c === "work_email" ? "" : "Research " + jc(Pc(o)) + " ") + Mc(n) + " " + (t.redo ? "Replace earlier research. " : "") + p + Fc(n) + m, n.max_cost ? Ic(n.max_cost) : "Run " + f, !1) || e.route !== r || e.busy) return !1;
		e.busy = "run";
		try {
			let o = await e.api.getTable({ id: r.table });
			if (e.route !== r) return !1;
			let s = o.columns.find((e) => e.id === t.column_id);
			if (!s || Nc(o.table.name, s) !== a || t.scope === "selected" && (e.changing || t.row_ids !== JSON.stringify(e.view.selected))) throw await e.refresh(), new ps("The table changed. Check the column and rows before running.");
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
			if (e.problem) throw new ps("Could not check the run. Refresh before trying again.");
			if (!(c instanceof ps)) {
				let { revision: t } = JSON.parse(n.reviewed_rows);
				if (e.runs.some((e) => e.id > l && e.start_revision === t)) return !0;
				if (e.running) return e.notice = "Another run started. Your choices are saved. Check progress before retrying.", !1;
				throw new ps("No run started. Check the rows and try again.");
			}
			if (![Lc, "The cost changed. Check the confirmation again."].includes(c.message) || e.running || Nc(e.table?.name, i()) !== a) throw c;
			t.scope === "selected" && (t = {
				...t,
				row_ids: JSON.stringify(e.view.selected)
			});
			let u = await e.api.runPreview(t);
			d = u.max_cost === n.max_cost ? u.rows === n.rows ? "The rows changed. " : "The count changed. " : "The cost changed. ", n = u;
		} finally {
			e.busy = "", await V();
		}
	}
	return !1;
}
// com.juanelojga.leads/ui/src/screens/Progress.svelte
var Bc = W("<p role=\"status\"> </p>"), Vc = W("<div class=\"pana-banner-frame\" role=\"status\"><div class=\"pana-banner pana-banner--neutral\"><div class=\"pana-banner__content\"><div class=\"pana-banner__title\"> </div></div></div></div>"), Hc = W("<button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Stop</button>"), Uc = W("<button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Resume</button>"), Wc = W("<p role=\"alert\"> </p>"), Gc = W("<section class=\"progress\"><div class=\"pana-progress-bar\"><div class=\"pana-progress-bar__header\"><span class=\"pana-progress-bar__label\" tabindex=\"-1\"> </span> <span class=\"pana-progress-bar__value\" aria-hidden=\"true\"> </span></div> <div class=\"pana-progress-bar__track-box\"><div class=\"pana-progress-bar__track\" role=\"progressbar\" aria-valuemin=\"0\"><div class=\"pana-progress-bar__fill\"></div></div></div></div> <!> <div class=\"heading\"><div class=\"secondary\" role=\"status\" aria-live=\"polite\" aria-atomic=\"true\"><p> </p></div> <div class=\"toolbar\"><!> <!></div></div> <!> <!></section>");
function Kc(e, t) {
	tt(t, !0);
	let n = X(t, "store", 7), r = {
		balance: "The treg balance is empty. Add credit in treg, then resume.",
		budget: "This month's budget is used up. Raise it or wait for next month, then resume.",
		token: "treg no longer accepts the token. Connect treg again, then resume.",
		treg: "treg had a problem. Resume in a few minutes."
	}, i = k(() => t.run.state === "paused"), a = k(() => H(i) || t.run.stalled || t.run.state === "stopped"), o = k(() => t.run.done + t.run.failed), s = k(() => Math.round(H(o) / Math.max(1, t.run.total) * 100)), c = k(() => t.run.column_name || "Company search"), l = k(() => n().columns.find((e) => e.id === t.run.column_id)?.name), u = k(() => H(l) && H(l) !== H(c) ? " (now named “" + H(l) + "”)" : ""), d = M(""), f = k(() => H(c) + H(u) + " #" + t.run.id + " · " + t.run.scope), p = () => JSON.stringify([
		n().route.table,
		n().table?.name,
		H(f),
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
				if (await n().refresh(), n().route !== i || n().problem || !n().runs.some((e) => e.id === r) || !H(a)) return;
			} finally {
				n().busy = "";
			}
		}
		let o = p();
		if (e) {
			let e = Ns(t.run.left), r = t.run.resume_cost ?? 0, i = t.run.resume_plan, a = i?.research === !1 ? " No new Pana research." : " Pana uses your research allowance for the remaining research.", o = typeof i?.budget_left == "number" ? " " + fs(i.budget_left) + " of this month's budget is left after reservations." : "", s = r ? " Up to " + fs(r) + " more. That is the original " + fs(t.run.max_cost) + " limit minus " + fs(t.run.real_cost) + " spent." + o + (t.run.mock ? " Simulated charges." : "") + Rc(t.run.kind, !!i?.lookup, t.run.mock) : " No treg cost.";
			if (!await n().confirm("Resume " + H(c) + "?", H(f) + " in “" + n().table?.name + "” has " + e + " left. Original request " + jc(t.run.description) + a + s, r ? "Resume for up to " + fs(r) : "Resume " + e, !1)) return;
		}
		n().busy = e ? "resume" : "stop", N(d, "");
		try {
			if (e) {
				if (await n().refresh(), n().route !== i || n().problem || !n().runs.some((e) => e.id === r) || p() !== o) {
					N(d, "The run changed. Check its progress before resuming.");
					return;
				}
				await n().api.runResumed({
					id: r,
					review: t.run
				});
			} else await n().api.runStopped({ id: r });
		} catch (e) {
			N(d, Ms(e, "Couldn't update the run. Check its progress and try again."), !0);
		} finally {
			await n().refresh(), n().busy = "";
		}
	}
	var h = Gc(), g = P(h);
	let _;
	var v = P(g), y = P(v), b = I(y, !0), x = I(L(y, 2));
	O(v);
	var S = I(L(v, 2));
	O(g);
	var C = L(g, 2), w = (e) => {
		var n = Bc(), r = I(n);
		R((e) => K(r, `${t.run.limit_issue ?? ""} ${e ?? ""} left.`), [() => Ns(t.run.left)]), G(e, n);
	}, ee = (e) => {
		var n = Vc(), i = P(n), a = P(i), o = I(P(a));
		O(a), O(i), O(n), R((e) => K(o, `${r[t.run.paused_reason] ?? ""}
            ${e ?? ""} left.`), [() => Ns(t.run.left)]), G(e, n);
	};
	q(C, (e) => {
		t.run.limit_issue && !t.run.cost_warning ? e(w) : H(i) && t.run.paused_reason && !t.run.cost_warning && e(ee, 1);
	});
	var T = L(C, 2), te = P(T), ne = I(P(te));
	O(te);
	var re = L(te, 2), ie = P(re), ae = (e) => {
		var t = Hc();
		R(() => {
			t.disabled = !!n().busy, Y(t, "aria-busy", n().busy === "stop");
		}), U("click", t, () => m(!1)), G(e, t);
	};
	q(ie, (e) => {
		(t.run.state === "running" || H(i)) && e(ae);
	});
	var oe = L(ie, 2), se = (e) => {
		var r = Uc();
		R(() => {
			r.disabled = !!n().problem || !!(n().running && n().running.id !== t.run.id), Y(r, "aria-disabled", !!n().busy || void 0), Y(r, "aria-busy", n().busy === "resume" || n().busy === "review");
		}), U("click", r, () => m(!0)), G(e, r);
	};
	q(oe, (e) => {
		H(a) && e(se);
	}), O(re), O(T);
	var ce = L(T, 2), le = (e) => {
		Ac(e, { get run() {
			return t.run;
		} });
	};
	q(ce, (e) => {
		(t.run.max_cost || t.run.real_cost) && e(le);
	});
	var ue = L(ce, 2), de = (e) => {
		var t = Wc(), n = I(t, !0);
		R(() => K(n, H(d))), G(e, t);
	};
	q(ue, (e) => {
		H(d) && e(de);
	}), O(h), R((e) => {
		_ = qa(g, "", _, { "--pana-progress": `${H(s) ?? ""}%` }), Y(y, "id", `progress-${t.run.id ?? ""}`), K(b, H(f)), K(x, `${H(o) ?? ""} / ${t.run.total ?? ""}`), Y(S, "aria-labelledby", `progress-${t.run.id ?? ""}`), Y(S, "aria-valuemax", t.run.total), Y(S, "aria-valuenow", H(o)), K(ne, `${H(i) ? "Paused" : t.run.stalled ? "Interrupted" : t.run.state === "stopped" ? "Stopped" : t.run.state === "finished" ? "Finished" : "Running"} · ${t.run.done ?? ""} of ${t.run.total ?? ""} done${t.run.failed ? ", " + t.run.failed + " failed" : ""} · ${e ?? ""} left`);
	}, [() => Ns(t.run.left)]), G(e, h), nt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/Column.svelte
var qc = W("<button type=\"submit\" class=\"pana-button pana-button--primary\"> </button>"), Jc = W("<p> </p>"), Yc = W("<div class=\"stack\"><div role=\"alert\"><p>This column changed in chat. Choose which edits to keep before continuing.</p> <!></div> <div class=\"actions\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Keep my edits</button> <button type=\"button\" class=\"pana-button pana-button--secondary\">Use chat changes</button></div></div>"), Xc = W("<!> <!> <!>", 1), Zc = W("<!> <!> <p class=\"secondary\">Choose 1 to 10. People from tests and runs go into the same linked people table.</p>", 1), Qc = W("<p class=\"secondary\"> </p>"), $c = W("<div class=\"fields\"><!> <!></div>"), el = W("<!> <!>", 1), tl = W("<div class=\"pana-checkbox-input\"><label class=\"pana-checkbox-input__row\"><input type=\"checkbox\" class=\"pana-checkbox\"/> <span class=\"pana-checkbox-input__labels\"><span class=\"pana-checkbox-input__label\">Redo previous answers</span></span></label></div>"), nl = W("<p class=\"secondary\">Wait for this table’s run to finish or stop it first.</p>"), rl = W("<p role=\"alert\"> </p>"), il = W("<!> <div class=\"heading\"><button id=\"test\" type=\"button\" class=\"pana-button pana-button--secondary\"> </button> <!> <!> <!></div>", 1), al = W("<span class=\"pana-list__title\">Empty</span>"), ol = W("<li class=\"pana-list__item\"><div class=\"pana-list__content\"><span class=\"pana-list__description\"> </span> <!></div></li>"), sl = W("<h2 tabindex=\"-1\" id=\"test-answers\">Test answers</h2> <!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Test answers\"></ul>", 1), cl = W("<div class=\"actions\"><!></div>"), ll = W("<div class=\"danger\"><button type=\"button\" class=\"pana-button pana-button--destructive\">Remove column</button> <!></div>"), ul = W("<div><h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <p class=\"secondary\"> </p></div> <form class=\"stack\" novalidate=\"\"><!> <!> <!> <!> <!> <!> <!> <!> <!></form> <!>", 1);
function dl(e, t) {
	tt(t, !0);
	let n = (e) => {
		var t = qc(), n = I(t, !0);
		R(() => {
			t.disabled = H(b) || H(S), Y(t, "aria-busy", r().busy === "column"), K(n, r().busy === "column" ? "Saving…" : H(d) ? "Save" : "Save column");
		}), G(e, t);
	}, r = X(t, "store", 7), i = r().route, a = r().route.table, o = k(() => r().columns.find((e) => e.id === i.column)), s = M(un(vs(a, i.column)));
	r().drafts.columns[H(s)] ??= xs(H(o));
	let c = r().drafts.columns[H(s)], l = k(() => r().table?.kind === "people"), u = k(() => $o.filter(({ value: e }) => e === "work_email" ? H(l) && !r().columns.some((e) => e.type === "work_email") : !["fit_score", "find_people"].includes(e) || !H(l))), d = k(() => es(c.type)), f = k(() => r().columns.filter((e) => e.id !== i.column && (!e.draft || e.id === Number(c.condition)))), p = k(() => H(f).find((e) => String(e.id) === c.condition)), m = [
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
	], h = M(""), g = M(""), _ = (e) => H(g) === e ? H(h) : "", v = k(() => r().testRun), y = k(() => H(v)?.state === "running"), b = k(() => !!r().busy), x = k(() => r().columns.find((e) => e.builtin === "name")?.id), S = k(() => c.conflicts.length > 0);
	async function C(e) {
		Ts(c, e), N(h, ""), await V(), Z("column-name");
	}
	function w() {
		delete r().drafts.columns[H(s)], r().route === i ? r().back({
			screen: "table",
			table: a
		}) : r().refresh();
	}
	function ee(e) {
		return e.includes("job title") ? "titles" : e.includes("people per company") ? "max-people" : e.includes("Connect treg") ? "try-treg" : e.includes("question") ? "question" : e.includes("kind of answer") ? "answer" : e.includes("choice") || e.includes("5,000") ? "choices" : e.includes("ideal customer") ? "ideal" : e.includes("Only run if") ? "only" : e.includes("type") || e.includes("Fit score works") ? "type" : "column-name";
	}
	async function T() {
		let e = Os(c);
		if (i.column) {
			if (!H(o)) throw new ps("That column no longer exists.");
			if (JSON.stringify(Os(xs(H(o)))) !== JSON.stringify(e)) {
				let { name: t, settings: n, only_run_if: a } = H(o);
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
				}), Ss(c);
			}
			return i.column;
		}
		let t = await r().api.columnAdded({
			...e,
			table_id: a,
			type: c.type
		});
		return t.draft && (Ss(c), delete r().drafts.columns[H(s)], N(s, vs(a, t.id), !0), r().drafts.columns[H(s)] = c, r().route === i && r().attachColumn(t.id)), t.id;
	}
	async function te(e) {
		if (e.preventDefault(), !(r().busy || H(S))) {
			r().busy = "column", N(h, "");
			try {
				let e = await T();
				H(d) && (!H(o) || H(o).draft) && await r().api.columnSaved({ id: e }), w();
			} catch (e) {
				N(h, Ms(e, "Couldn't save the column. Check your connection and try again."), !0), N(g, ee(H(h)), !0), i.column && await r().refresh();
			} finally {
				r().busy = "", await V(), r().route === i && H(h) && Z(H(g));
			}
		}
	}
	async function ne() {
		if (H(b) || H(S) || r().running || r().decision || r().problem) return;
		N(h, ""), r().busy = "test";
		let e = !0;
		try {
			let t = await T();
			if (e = !1, await r().refresh(), r().route !== i || r().problem || r().running || H(S)) return;
			let n = {
				column_id: t,
				scope: "test",
				row_ids: "[]",
				redo: c.redo
			}, a = await r().api.runPreview(n);
			if (r().route !== i || (r().busy = "", await V(), r().route !== i)) return;
			await zc(r(), n, a) && r().route === i && (c.redo = !1, await V(), Z("test-answers"));
		} catch (t) {
			N(h, Ms(t, e ? "Couldn't save the draft. Try again." : "Couldn't check the run. Review the rows and try again."), !0), N(g, e ? ee(H(h)) : "test", !0), e && i.column && await r().refresh();
		} finally {
			r().busy = "", await V(), r().route === i && H(h) && Z(H(g));
		}
	}
	async function re() {
		if (!H(o) || r().busy) return;
		let { name: e, id: t } = H(o), n = r().table?.name;
		if (await r().confirm("Remove “" + e + "”?", "This removes the column and all its values from “" + r().table?.name + "”.", "Remove column")) {
			r().busy = "remove", N(h, "");
			try {
				let a = await r().api.getTable({ id: i.table });
				if (r().route !== i) return;
				if (a.table.name !== n || !a.columns.some((n) => n.id === t && n.name === e)) {
					await r().refresh(), N(g, "remove"), N(h, "The table or column changed. Review the column before removing it.");
					return;
				}
				await r().api.columnRemoved({ id: t }), w();
			} catch (e) {
				N(g, "remove"), N(h, Ms(e, "Couldn't remove the column. Try again."), !0);
			} finally {
				r().busy = "";
			}
		}
	}
	var ie = ul(), ae = F(ie), oe = P(ae), se = I(oe, !0), ce = I(L(oe, 2), !0);
	O(ae);
	var le = L(ae, 2), ue = P(le), de = (e) => {
		var t = Yc(), n = P(t);
		J(L(P(n), 2), 16, () => c.conflicts, (e) => e, (e, t) => {
			var n = Jc(), i = I(n);
			R((e) => K(i, `${t ?? ""} in chat · ${e ?? ""}`), [() => Es(c, t, r().columns)]), G(e, n);
		}), O(n);
		var i = L(n, 2), a = P(i), o = L(a, 2);
		O(i), O(t), U("click", a, () => C(!1)), U("click", o, () => C(!0)), G(e, t);
	};
	q(ue, (e) => {
		H(S) && e(de);
	});
	var fe = L(ue, 2);
	{
		let e = k(() => _("column-name"));
		$(fe, {
			id: "column-name",
			label: "Column name",
			placeholder: "Country",
			get disabled() {
				return H(b);
			},
			get error() {
				return H(e);
			},
			get value() {
				return c.name;
			},
			set value(e) {
				c.name = e;
			}
		});
	}
	var pe = L(fe, 2), me = (e) => {
		var t = Jc(), n = I(t);
		R(() => K(n, `Type · ${Zo[c.type] ?? ""}${H(o)?.draft ? " · Draft" : ""}`)), G(e, t);
	}, he = (e) => {
		{
			let t = k(() => _("type"));
			$(e, {
				id: "type",
				label: "Column type",
				get options() {
					return H(u);
				},
				get disabled() {
					return H(b);
				},
				get error() {
					return H(t);
				},
				onchange: () => N(h, ""),
				get value() {
					return c.type;
				},
				set value(e) {
					c.type = e;
				}
			});
		}
	};
	q(pe, (e) => {
		i.column ? e(me) : e(he, -1);
	});
	var ge = L(pe, 2), _e = (e) => {
		var t = Xc(), n = F(t);
		{
			let e = k(() => _("question"));
			$(n, {
				id: "question",
				label: "Question",
				kind: "textarea",
				hint: "Refer to a column by name, like {Name} or {Domain}.",
				get disabled() {
					return H(b);
				},
				get error() {
					return H(e);
				},
				get value() {
					return c.question;
				},
				set value(e) {
					c.question = e;
				}
			});
		}
		var r = L(n, 2);
		{
			let e = k(() => _("answer"));
			$(r, {
				id: "answer",
				label: "Kind of answer",
				get options() {
					return m;
				},
				get disabled() {
					return H(b);
				},
				get error() {
					return H(e);
				},
				onchange: () => N(h, ""),
				get value() {
					return c.answer;
				},
				set value(e) {
					c.answer = e;
				}
			});
		}
		var i = L(r, 2), a = (e) => {
			{
				let t = k(() => _("choices"));
				Ec(e, {
					get error() {
						return H(t);
					},
					get disabled() {
						return H(b);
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
		q(i, (e) => {
			c.answer === "choice" && e(a);
		}), G(e, t);
	}, ve = (e) => {
		{
			let t = k(() => _("ideal"));
			$(e, {
				id: "ideal",
				label: "Ideal customer",
				kind: "textarea",
				hint: "Pana gives each company a Fit, Maybe or No fit score with a reason.",
				get disabled() {
					return H(b);
				},
				get error() {
					return H(t);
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
		var t = Zc(), n = F(t);
		{
			let e = k(() => _("titles"));
			Ec(n, {
				titles: !0,
				get error() {
					return H(e);
				},
				get disabled() {
					return H(b);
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
		var r = L(n, 2);
		{
			let e = k(() => _("max-people"));
			wc(r, {
				id: "max-people",
				label: "People per company",
				get value() {
					return c.maximum;
				},
				onchange: (e) => c.maximum = e,
				get error() {
					return H(e);
				},
				get disabled() {
					return H(b);
				}
			});
		}
		Te(2), G(e, t);
	}, be = (e) => {
		var t = Qc(), n = I(t, !0);
		R(() => K(n, r().treg?.connected ? "treg checks up to three candidates per person. Checks can cost money." : "treg is not connected, so emails will stay Probable.")), G(e, t);
	}, xe = (e) => {
		{
			let t = k(() => _("choices"));
			$(e, {
				id: "choices",
				label: "Choices",
				hint: "One choice per line, up to 50.",
				kind: "textarea",
				get disabled() {
					return H(b);
				},
				get error() {
					return H(t);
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
	q(ge, (e) => {
		c.type === "ai" ? e(_e) : c.type === "fit_score" ? e(ve, 1) : c.type === "find_people" ? e(ye, 2) : c.type === "work_email" ? e(be, 3) : c.type === "choice" && e(xe, 4);
	});
	var E = L(ge, 2), Se = (e) => {
		{
			let t = k(() => _("try-treg"));
			xc(e, {
				get status() {
					return r().treg;
				},
				get disabled() {
					return H(b);
				},
				get error() {
					return H(t);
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
	q(E, (e) => {
		(c.type === "work_email" || c.type === "find_people") && e(Se);
	});
	var D = L(E, 2), Ce = (e) => {
		var t = el(), n = F(t);
		{
			let e = k(() => [{
				label: "No condition",
				value: ""
			}, ...H(f).map((e) => ({
				value: String(e.id),
				label: e.name
			}))]), t = k(() => _("only"));
			$(n, {
				id: "only",
				label: "Only run if",
				get disabled() {
					return H(b);
				},
				get options() {
					return H(e);
				},
				get error() {
					return H(t);
				},
				onchange: () => {
					c.value = "", N(h, "");
				},
				get value() {
					return c.condition;
				},
				set value(e) {
					c.condition = e;
				}
			});
		}
		var r = L(n, 2), i = (e) => {
			var t = $c(), n = P(t);
			{
				let e = k(() => is(rs));
				$(n, {
					id: "condition",
					label: "Condition",
					get options() {
						return H(e);
					},
					get disabled() {
						return H(b);
					},
					get value() {
						return c.op;
					},
					set value(e) {
						c.op = e;
					}
				});
			}
			var r = L(n, 2), i = (e) => {
				{
					let t = k(() => H(p) && c.op.startsWith("is") ? as(H(p)) : void 0);
					$(e, {
						id: "condition-value",
						label: "Value",
						get options() {
							return H(t);
						},
						get disabled() {
							return H(b);
						},
						get value() {
							return c.value;
						},
						set value(e) {
							c.value = e;
						}
					});
				}
			}, a = k(() => !c.op.endsWith("empty"));
			q(r, (e) => {
				H(a) && e(i);
			}), O(t), G(e, t);
		};
		q(r, (e) => {
			c.condition && e(i);
		}), G(e, t);
	};
	q(D, (e) => {
		H(d) && e(Ce);
	});
	var we = L(D, 2), Ee = (e) => {
		var t = il(), i = F(t), a = (e) => {
			var t = tl(), n = P(t), i = P(n);
			uo(i), Te(2), O(n), O(t), R(() => i.disabled = H(b) || !!r().running), So(i, () => c.redo, (e) => c.redo = e), G(e, t);
		};
		q(i, (e) => {
			H(v) && e(a);
		});
		var o = L(i, 2), s = P(o), l = I(s, !0), u = L(s, 2), d = (e) => {
			n(e);
		};
		q(u, (e) => {
			H(v) || e(d);
		});
		var f = L(u, 2), p = (e) => {
			G(e, nl());
		};
		q(f, (e) => {
			r().running && !H(y) && e(p);
		});
		var m = L(f, 2), g = (e) => {
			var t = rl(), n = I(t, !0);
			R(() => K(n, H(h))), G(e, t);
		}, x = k(() => _("test"));
		q(m, (e) => {
			H(x) && e(g);
		}), O(o), R(() => {
			s.disabled = H(b) || H(S) || !!r().running || !!r().problem, Y(s, "aria-busy", r().busy === "test" || r().busy === "run"), K(l, H(y) && H(v) ? "Testing · " + (H(v).done + H(v).failed) + " of " + H(v).total : r().busy === "test" ? "Checking rows…" : r().busy === "run" ? "Starting…" : "Test on 5 rows");
		}), U("click", s, ne), G(e, t);
	};
	q(we, (e) => {
		H(d) && (!H(o) || H(o).draft) && e(Ee);
	});
	var De = L(we, 2), Oe = (e) => {
		var t = sl(), n = L(F(t), 2);
		Kc(n, {
			get store() {
				return r();
			},
			get run() {
				return H(v);
			}
		});
		var i = L(n, 2);
		J(i, 21, () => r().testRows, (e) => e.id, (e, t) => {
			let n = k(() => H(t).cells[H(o).id]);
			var r = ol(), i = P(r), a = P(i), s = I(a, !0), c = L(a, 2), l = (e) => {
				$s(e, {
					get cell() {
						return H(n);
					},
					get type() {
						return H(o).type;
					}
				});
			}, u = (e) => {
				G(e, al());
			};
			q(c, (e) => {
				H(n) ? e(l) : e(u, -1);
			}), O(i), O(r), R(() => K(s, H(x) && H(t).cells[H(x)]?.value || "Row " + H(t).id)), G(e, r);
		}), O(i), G(e, t);
	};
	q(De, (e) => {
		H(o) && H(v) && e(Oe);
	});
	var ke = L(De, 2), Ae = (e) => {
		var t = cl(), r = P(t);
		n(r), O(t), G(e, t);
	};
	q(ke, (e) => {
		(H(v) || !H(d) || H(o) && !H(o).draft) && e(Ae);
	}), O(le);
	var je = L(le, 2), Me = (e) => {
		var t = ll(), n = P(t), i = L(n, 2), a = (e) => {
			var t = rl(), n = I(t, !0);
			R(() => K(n, H(h))), G(e, t);
		};
		q(i, (e) => {
			H(g) === "remove" && H(h) && e(a);
		}), O(t), R(() => {
			n.disabled = !!r().busy, Y(n, "aria-busy", r().busy === "remove");
		}), U("click", n, re), G(e, t);
	};
	q(je, (e) => {
		H(o) && e(Me);
	}), R(() => {
		K(se, H(o) ? "Edit column" : "Add column"), K(ce, r().table?.name);
	}), $i("submit", le, te), G(e, ie), nt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/lib/Confirm.svelte
var fl = W("<dialog class=\"pana-dialog pana-dialog--alert\" role=\"alertdialog\" aria-labelledby=\"decision-title\" aria-describedby=\"decision-text\" style=\"--pana-dialog-width: 420px\"><form method=\"dialog\" class=\"pana-dialog__form\"><div class=\"decision-text\" role=\"region\" aria-label=\"Confirmation details\"><div class=\"pana-dialog__header\"><div class=\"pana-dialog__titles\"><h2 id=\"decision-title\" class=\"pana-dialog__title\"> </h2></div></div> <div class=\"pana-dialog__content\"><span id=\"decision-text\"> </span></div></div> <div class=\"pana-dialog__footer\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Cancel</button> <button type=\"button\" data-pana-haptic=\"press\"> </button></div></form></dialog>");
function pl(e, t) {
	tt(t, !0);
	let n, r, i, a = M(!1), o = !1;
	function s(e = !1) {
		o || (o = !0, n.open && n.close(), t.decision.resolve(e));
	}
	Mo(() => {
		let e = document.activeElement;
		n.showModal(), r.focus();
		let t = () => {
			N(a, i.scrollHeight > i.clientHeight);
		}, o = typeof ResizeObserver > "u" ? null : new ResizeObserver(t);
		return o?.observe(i), t(), () => {
			o?.disconnect(), s(), (e instanceof HTMLElement && e.isConnected && e !== document.body && !e.matches(":disabled") ? e : document.getElementById("screen-heading"))?.focus({ preventScroll: !0 });
		};
	});
	var c = fl(), l = P(c), u = P(l), d = P(u), f = P(d), p = I(P(f), !0);
	O(f), O(d);
	var m = L(d, 2), h = I(P(m), !0);
	O(m), O(u), Do(u, (e) => i = e, () => i);
	var g = L(u, 2), _ = P(g);
	Ar(_, !0), Do(_, (e) => r = e, () => r);
	var v = L(_, 2);
	let y;
	var b = I(v, !0);
	O(g), O(l), O(c), Do(c, (e) => n = e, () => n), R(() => {
		Y(u, "tabindex", H(a) ? 0 : void 0), K(p, t.decision.title), K(h, t.decision.detail), y = Ga(v, 1, "pana-button", null, y, {
			"pana-button--destructive": t.decision.destructive,
			"pana-button--primary": !t.decision.destructive
		}), K(b, t.decision.action);
	}), $i("cancel", c, () => s()), $i("close", c, () => s()), $i("submit", l, (e) => e.preventDefault()), U("click", _, () => s()), U("click", v, () => s(!0)), G(e, c), nt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/Treg.svelte
var ml = W("<span class=\"pana-badge pana-badge--success\">Connected</span>"), hl = W("<p class=\"secondary\">Offline preview · All results and charges are simulated. Use a test token only.</p>"), gl = W("<p role=\"alert\"> </p>"), _l = W("<p role=\"alert\">treg no longer accepts the token. Connect treg again, then resume.</p>"), vl = W("<div><h2>Not connected</h2> <p class=\"secondary\">Connect to check work emails and fill gaps in Pana’s research.</p></div>"), yl = W("<p class=\"secondary\">The token stays in this instance’s private data and Backstage backups. Revoke old tokens in\n        treg when you disconnect.</p>"), bl = W("<form class=\"stack\" autocomplete=\"off\"><!> <div><div class=\"pana-field__labels\"><label class=\"pana-field__label\" for=\"treg-token\">Token</label></div> <div class=\"pana-field__control\"><div><input id=\"treg-token\" class=\"pana-text-input__input\" type=\"password\" autocomplete=\"off\" aria-describedby=\"token-info\"/></div> <div id=\"token-info\"> </div></div></div> <!> <div class=\"actions\"><button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form>"), xl = W("<div class=\"pana-banner-frame\" role=\"alert\"><div class=\"pana-banner pana-banner--neutral\"><div class=\"pana-banner__content\"><div class=\"pana-banner__title\">Couldn't reach treg. Showing the last known balance. Try again in a minute.</div></div> <div class=\"pana-banner__end\"><button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Try again</button></div></div></div>"), Sl = W("<div><dt class=\"secondary\"> </dt> <dd class=\"svelte-kqcevt\"> </dd></div>"), Cl = W("<p class=\"secondary\"> </p>"), wl = W("<p role=\"alert\">The treg balance is empty. Add credit in treg, then resume.</p>"), Tl = W("<p role=\"alert\">This month's budget is used up. Raise it or wait for next month, then resume.</p>"), El = W("<section class=\"stack\" aria-labelledby=\"this-month\"><div><h2 id=\"this-month\">This month</h2> <p class=\"secondary\"> </p></div> <dl class=\"balances svelte-kqcevt\"></dl> <!> <!> <!></section>"), Dl = W("<div class=\"pana-banner-frame\" role=\"status\"><div class=\"pana-banner pana-banner--info\"><div class=\"pana-banner__content\"><div class=\"pana-banner__description\">Paid runs cannot start until you set all four limits.</div></div></div></div>"), Ol = W("<div class=\"danger\"><button type=\"button\" class=\"pana-button pana-button--secondary\"> </button></div>"), kl = W("<div><div class=\"heading\"><h1 id=\"screen-heading\" tabindex=\"-1\">Treg</h1> <!></div> <!></div> <!> <!> <!> <!> <form class=\"stack\"><div><h2>Spending limits</h2> <p class=\"secondary\">Enter all four amounts in US dollars, with up to six decimal places.</p></div> <!> <div class=\"fields\"></div> <div class=\"actions\"><button type=\"submit\"> </button></div></form> <!>", 1);
function Al(e, t) {
	tt(t, !0);
	let n = X(t, "store", 7), r;
	function i(e) {
		n().route.screen === "treg" && (r?.dismiss(), r = Fo(e));
	}
	No(() => r?.dismiss());
	let a = [
		["monthly_budget", "Monthly budget"],
		["max_per_run", "Maximum per run"],
		["max_per_check", "Maximum per email check"],
		["max_per_lookup", "Maximum per lookup"]
	], o = k(() => n().amounts), s = (e) => H(o)[e] ?? String(t.status.limits?.[e] ?? ""), c = k(() => !!n().busy), l = k(() => t.status.connected && t.status.problem !== "token"), u = M(""), d = M(""), f = M("monthly_budget");
	async function p(e) {
		if (e.preventDefault(), H(c)) return;
		let r = e.currentTarget.querySelector("input");
		if (!t.status.mock && r.value.trim() && !await n().confirm("Connect to treg?", "Pana Leads sends your token to treg.to to verify it and read the team balance. The token is saved in private instance data and can remain in Backstage backups. This step costs nothing.", "Verify and connect", !1) || !r.isConnected || n().busy) return;
		n().busy = "connect", N(u, "");
		let a = r.value;
		r.value = "";
		try {
			await n().api.tregConnected({ token: a }), await n().refresh(), i("treg connected");
		} catch (e) {
			e instanceof ps || await n().refresh(), N(u, e instanceof ps && [
				"Paste the treg token.",
				"treg did not accept that token. Check it in treg and paste it again.",
				"Couldn't reach treg. Try again in a minute."
			].includes(e.message) ? e.message : "Couldn't confirm the connection. Check the status and try again.", !0);
		} finally {
			n().busy = "", await V(), n().route.screen === "treg" && Z(H(l) ? "screen-heading" : "treg-token");
		}
	}
	async function h(e) {
		if (e.preventDefault(), H(c)) return;
		N(d, "");
		let t = {};
		for (let [e] of a) {
			N(f, e, !0);
			let n = s(e).trim();
			if (!/^(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)$/.test(n) || !Number.isFinite(Number(n)) || Number(n) <= 0 ? N(d, "Enter all four amounts in dollars, greater than zero.") : (n.split(".")[1]?.length ?? 0) > 6 && N(d, "Use at most six decimal places."), H(d)) {
				await V(), Z(e);
				return;
			}
			t[e] = Number(n);
		}
		n().busy = "limits";
		try {
			await n().api.tregLimitsSet(t), await n().refresh(), n().problem || (n().amounts = {}), i("Spending limits saved");
		} catch (e) {
			N(d, Ms(e, "Couldn't save the limits. Check the connection and try again."), !0), N(f, H(d).includes("per lookup") ? "max_per_lookup" : H(d).includes("per check") ? "max_per_check" : H(d).includes("per run") ? "max_per_run" : "monthly_budget", !0);
		} finally {
			n().busy = "", await V(), H(d) && n().route.screen === "treg" && Z(H(f));
		}
	}
	async function g() {
		if (!H(c) && await n().confirm("Disconnect treg?", "Paid runs pause and emails found from now on stay Probable. Runs with only Pana research left continue without treg.", "Disconnect")) {
			n().busy = "disconnect", N(u, "");
			try {
				let { paused: e } = await n().api.tregDisconnected();
				await n().refresh(), i(e ? "treg disconnected. " + Ns(e, "run") + " paused." : "treg disconnected"), n().route.screen === "treg" && Z("screen-heading");
			} catch (e) {
				await n().refresh(), n().route.screen === "treg" && n().treg?.connected && (n().notice = Ms(e, "Couldn't disconnect treg. Try again."));
			} finally {
				n().busy = "";
			}
		}
	}
	var _ = kl(), v = F(_), y = P(v), b = L(P(y), 2), x = (e) => {
		G(e, ml());
	};
	q(b, (e) => {
		H(l) && e(x);
	}), O(y);
	var S = L(y, 2), C = (e) => {
		G(e, hl());
	};
	q(S, (e) => {
		t.status.mock && e(C);
	}), O(v);
	var w = L(v, 2), ee = (e) => {
		var n = gl(), r = I(n, !0);
		R(() => K(r, t.status.cost_warning)), G(e, n);
	};
	q(w, (e) => {
		t.status.cost_warning && e(ee);
	});
	var T = L(w, 2), te = (e) => {
		var r = bl(), i = P(r), a = (e) => {
			G(e, _l());
		}, o = (e) => {
			G(e, vl());
		};
		q(i, (e) => {
			t.status.problem === "token" ? e(a) : e(o, -1);
		});
		var s = L(i, 2);
		let l;
		var d = L(P(s), 2), f = P(d);
		let m;
		var h = I(f);
		Ua(f, (e, t) => Io?.(e, t), () => ["PanaTextInput"]);
		var g = L(f, 2);
		let _;
		var v = I(g, !0);
		O(d), O(s);
		var y = L(s, 2), b = (e) => {
			G(e, yl());
		};
		q(y, (e) => {
			t.status.mock || e(b);
		});
		var x = L(y, 2), S = P(x), C = I(S, !0);
		O(x), O(r), R(() => {
			l = Ga(s, 1, "pana-field", null, l, { "pana-field--disabled": H(c) }), m = Ga(f, 1, "pana-text-input", null, m, {
				"pana-text-input--error": !!H(u),
				"pana-text-input--disabled": H(c)
			}), h.readOnly = H(c), Y(h, "aria-disabled", H(c) || void 0), Y(h, "aria-invalid", H(u) ? !0 : void 0), Y(g, "role", H(u) ? "alert" : void 0), _ = Ga(g, 1, "pana-field__status", null, _, { "pana-field__status--error": !!H(u) }), K(v, H(u) || "Paste it here only. Never share your token in chat."), S.disabled = H(c), Y(S, "aria-busy", n().busy === "connect"), K(C, n().busy === "connect" ? "Connecting…" : "Connect");
		}), $i("submit", r, p), G(e, r);
	};
	q(T, (e) => {
		H(l) || e(te);
	});
	var ne = L(T, 2), re = (e) => {
		var t = xl(), r = P(t), i = I(L(P(r), 2));
		O(r), O(t), R(() => i.disabled = H(c)), U("click", i, () => n().refresh()), G(e, t);
	};
	q(ne, (e) => {
		t.status.problem === "unreachable" && e(re);
	});
	var ie = L(ne, 2), ae = (e) => {
		var n = El(), r = P(n), i = I(L(P(r), 2));
		O(r);
		var a = L(r, 2);
		J(a, 21, () => [
			["Balance", t.status.balance],
			["Spent", t.status.spent],
			["Reserved", t.status.reserved],
			["Budget left", t.status.left]
		], ([e, t]) => e, (e, t) => {
			var n = k(() => m(H(t), 2));
			let r = () => H(n)[0], i = () => H(n)[1];
			var a = Sl(), o = P(a), s = I(o, !0), c = I(L(o, 2), !0);
			O(a), R((e) => {
				K(s, r()), K(c, e);
			}, [() => typeof i() == "number" ? fs(i()) : "—"]), G(e, a);
		}), O(a);
		var o = L(a, 2), s = (e) => {
			var n = Cl(), r = I(n);
			R((e) => K(r, `Balance checked ${e ?? ""}.`), [() => new Date(t.status.balance_at).toLocaleString()]), G(e, n);
		};
		q(o, (e) => {
			t.status.balance_at && e(s);
		});
		var c = L(o, 2), l = (e) => {
			G(e, wl());
		};
		q(c, (e) => {
			t.status.balance === 0 && e(l);
		});
		var u = L(c, 2), d = (e) => {
			G(e, Tl());
		};
		q(u, (e) => {
			t.status.left === 0 && e(d);
		}), O(n), R((e) => K(i, `${e ?? ""} · UTC`), [() => new Date(t.status.month + "-01T00:00:00Z").toLocaleDateString(void 0, {
			month: "long",
			year: "numeric",
			timeZone: "UTC"
		})]), G(e, n);
	};
	q(ie, (e) => {
		(t.status.connected || t.status.limits || t.status.spent || t.status.reserved) && e(ae);
	});
	var oe = L(ie, 2), se = L(P(oe), 2), ce = (e) => {
		G(e, Dl());
	};
	q(se, (e) => {
		t.status.limits || e(ce);
	});
	var le = L(se, 2);
	J(le, 21, () => a, ([e, t]) => e, (e, t) => {
		var r = k(() => m(H(t), 2));
		let i = () => H(r)[0], a = () => H(r)[1];
		{
			let t = k(() => n().busy === "limits"), r = k(() => s(i())), c = k(() => H(f) === i() ? H(d) : "");
			wc(e, {
				get id() {
					return i();
				},
				get label() {
					return a();
				},
				usd: !0,
				get disabled() {
					return H(t);
				},
				get value() {
					return H(r);
				},
				get error() {
					return H(c);
				},
				onchange: (e) => {
					H(o)[i()] = e, H(f) === i() && N(d, "");
				}
			});
		}
	}), O(le);
	var ue = L(le, 2), de = P(ue);
	let fe;
	var pe = I(de, !0);
	O(ue), O(oe);
	var me = L(oe, 2), he = (e) => {
		var t = Ol(), r = P(t), i = I(r, !0);
		O(t), R(() => {
			r.disabled = H(c), Y(r, "aria-busy", n().busy === "disconnect"), K(i, n().busy === "disconnect" ? "Disconnecting…" : "Disconnect");
		}), U("click", r, g), G(e, t);
	};
	q(me, (e) => {
		t.status.connected && e(he);
	}), R(() => {
		fe = Ga(de, 1, "pana-button", null, fe, {
			"pana-button--primary": H(l),
			"pana-button--secondary": !H(l)
		}), de.disabled = H(c), Y(de, "aria-busy", n().busy === "limits"), K(pe, n().busy === "limits" ? "Saving…" : "Save limits");
	}), $i("submit", oe, h), U("focusin", oe, () => r?.dismiss()), G(e, _), nt();
}
ea(["click", "focusin"]);
// com.juanelojga.leads/ui/src/screens/Tables.svelte
var jl = W("<div class=\"pana-empty-state\" role=\"status\"><div class=\"pana-empty-state__icon\" aria-hidden=\"true\"><!></div> <div class=\"pana-empty-state__text\"><h2 class=\"pana-empty-state__title\">No tables yet</h2> <p class=\"pana-empty-state__description\">Create a table to collect and research companies, or bring a CSV.</p> <p class=\"pana-empty-state__description\">Ask Pana: Find 50 hospital software companies in Texas</p></div></div>"), Ml = W("<span class=\"pana-list__description\"> </span>"), Nl = W("<button type=\"button\" class=\"cell-link secondary\"> </button>"), Pl = W("<li class=\"pana-list__item\"><div class=\"grow\"><button type=\"button\" class=\"record svelte-15p7v9u\"><span class=\"pana-list__start\"><span class=\"pana-avatar pana-avatar--rounded\" aria-hidden=\"true\"><span class=\"pana-avatar__initials\"> </span></span></span> <span class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> </span> <!></span></button> <!></div> <span class=\"pana-list__end\"><button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button\" data-pana-menu-align=\"end\"><!></button></span></li>"), Fl = W("<ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Tables\"></ul>"), Il = W("<p class=\"secondary\"> </p>"), Ll = W("<!> <!>", 1), Rl = W("<div class=\"heading\"><h1 tabindex=\"-1\" id=\"screen-heading\">Tables</h1> <div class=\"toolbar\"><button type=\"button\" class=\"pana-button pana-button--secondary\" id=\"treg\"><!>Treg</button> <button type=\"button\" class=\"pana-button pana-button--primary\" id=\"new-table\"><!>New table</button></div></div> <!> <dialog class=\"pana-dialog\" data-purpose=\"form\" aria-labelledby=\"name-title\"><form class=\"pana-dialog__form\"><div class=\"pana-dialog__header\"><div class=\"pana-dialog__titles\"><h2 class=\"pana-dialog__title\" id=\"name-title\" tabindex=\"-1\"> </h2></div></div> <div class=\"pana-dialog__content stack\"><!></div> <div class=\"pana-dialog__footer\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Cancel</button> <button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form></dialog>", 1);
function zl(e, t) {
	tt(t, !0);
	let n = X(t, "store", 7), r = M(null), i = M(!1), a = M(""), o = k(() => H(i) ? "Duplicate table" : "Rename table"), s, c = M(""), l = k(() => n().drafts.names);
	async function u(e, t) {
		if (n().busy) return;
		let { name: o, id: u, rows: d } = e;
		if (Z("actions-" + u), t === "Delete") {
			if (!await n().confirm("Delete “" + o + "”?", "This removes " + Ns(d) + ", all columns and any runs. This cannot be undone.", "Delete table")) return;
			n().busy = "delete";
			try {
				let e = await n().api.getTable({ id: u });
				e.table.rows !== d || e.table.name !== o ? n().notice = "The table changed. Review it before deleting." : await n().api.tableRemoved({ id: u }), await n().refresh(), Z();
			} catch (e) {
				n().notice = Ms(e, "Couldn't delete the table. Try again.");
			} finally {
				n().busy = "";
			}
		} else N(c, ""), N(r, e, !0), N(i, t === "Duplicate"), N(a, t + "-" + u), H(l)[H(a)] ??= H(i) ? "" : o, await V(), s.showModal(), Z("rename");
	}
	async function d(e) {
		if (e.preventDefault(), n().busy || !H(r)) return;
		let t = H(r).id, o = H(l)[H(a)];
		n().busy = H(i) ? "duplicate" : "rename", N(c, "");
		try {
			H(i) ? await n().api.tableDuplicated({
				id: t,
				name: o
			}) : await n().api.tableRenamed({
				id: t,
				name: o
			}), delete H(l)[H(a)], s.close(), await n().refresh();
		} catch (e) {
			N(c, Ms(e, H(i) ? "Couldn't duplicate the table. Check your tables before retrying." : "Couldn't save the name. Try again."), !0);
		} finally {
			n().busy = "", await V(), H(c) && Z("rename");
		}
	}
	var f = Rl(), p = F(f), m = L(P(p), 2), h = P(m);
	sc(P(h), { name: "link-01" }), Te(), O(h);
	var g = L(h, 2);
	sc(P(g), { name: "add-01" }), Te(), O(g), O(m), O(p);
	var _ = L(p, 2), v = (e) => {
		var t = jl(), n = P(t);
		sc(P(n), {
			name: "table",
			class: "pana-icon pana-icon--lg pana-icon--secondary"
		}), O(n), Te(2), O(t), G(e, t);
	}, y = (e) => {
		var t = Fl();
		J(t, 21, () => n().tables, (e) => e.id, (e, t) => {
			let r = k(() => H(t).last_run), i = k(() => n().tables.find((e) => e.id === (H(t).people_table_id ?? H(t).company_table_id)));
			var a = Pl(), o = P(a), s = P(o), c = P(s), l = P(c), d = I(P(l), !0);
			O(l), O(c);
			var f = L(c, 2), p = P(f), m = I(p, !0), h = L(p, 2), g = I(h), _ = L(h, 2), v = (e) => {
				var t = Ml(), n = I(t);
				R(() => K(n, `${H(r).kind === "company_search" ? "Search" : "Research"}
                  ${H(r).state ?? ""} · ${H(r).done ?? ""} of ${H(r).total ?? ""}`)), G(e, t);
			};
			q(_, (e) => {
				H(r) && e(v);
			}), O(f), O(s);
			var y = L(s, 2), b = (e) => {
				var r = Nl(), a = I(r);
				R(() => {
					Y(r, "id", `linked-${H(t).id ?? ""}`), K(a, `Linked to ${H(i).name ?? ""}`);
				}), U("click", r, () => n().open({
					screen: "table",
					table: H(i).id
				})), G(e, r);
			};
			q(y, (e) => {
				H(i) && e(b);
			}), O(o);
			var x = L(o, 2), S = P(x);
			sc(P(S), { name: "more-horizontal" }), O(S), Ua(S, (e, t) => Lo?.(e, t), () => (e) => u(H(t), e)), O(x), O(a), R((e, n, r) => {
				Y(s, "id", `table-${H(t).id ?? ""}`), K(d, e), K(m, H(t).name), K(g, `${H(t).kind === "companies" ? "Companies" : "People"} · ${n ?? ""} · ${r ?? ""}`), Y(S, "id", `actions-${H(t).id ?? ""}`), Y(S, "aria-label", `Actions for ${H(t).name ?? ""}`);
			}, [
				() => Array.from(H(t).name).slice(0, 2).join("").toUpperCase(),
				() => Ns(H(t).rows),
				() => Ns(H(t).columns, "column")
			]), U("click", s, () => n().open({
				screen: "table",
				table: H(t).id
			})), G(e, a);
		}), O(t), G(e, t);
	};
	q(_, (e) => {
		n().tables.length ? e(y, -1) : e(v);
	});
	var b = L(_, 2), x = P(b), S = P(x), C = P(S), w = I(P(C), !0);
	O(C), O(S);
	var ee = L(S, 2), T = P(ee), te = (e) => {
		var t = Ll(), o = F(t), s = (e) => {
			var t = Il(), n = I(t);
			R(() => K(n, `Copy “${H(r).name ?? ""}” with its rows and answers. Runs stay in the original table.`)), G(e, t);
		};
		q(o, (e) => {
			H(i) && e(s);
		});
		var u = L(o, 2);
		{
			let e = k(() => H(i) ? "New table name" : "Table name"), t = k(() => !!n().busy);
			$(u, {
				id: "rename",
				get label() {
					return H(e);
				},
				get error() {
					return H(c);
				},
				get disabled() {
					return H(t);
				},
				get value() {
					return H(l)[H(a)];
				},
				set value(e) {
					H(l)[H(a)] = e;
				}
			});
		}
		G(e, t);
	};
	q(T, (e) => {
		H(r) && e(te);
	}), O(ee);
	var ne = L(ee, 2), re = P(ne), ie = L(re, 2), ae = I(ie, !0);
	O(ne), O(x), O(b), Ua(b, (e) => Ro?.(e)), Do(b, (e) => s = e, () => s), R(() => {
		K(w, H(o)), ie.disabled = !!n().busy, Y(ie, "aria-busy", !!n().busy), K(ae, n().busy ? H(i) ? "Duplicating…" : "Saving…" : H(o));
	}), U("click", h, () => n().open({ screen: "treg" })), U("click", g, () => n().open({ screen: "new" })), $i("close", b, () => {
		H(r) && Z("actions-" + H(r).id), N(r, null);
	}), $i("submit", x, d), U("click", re, () => s.close()), G(e, f), nt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/Import.svelte
var Bl = W("<p> </p>"), Vl = W("<div class=\"stack\" role=\"status\"><h2 tabindex=\"-1\" id=\"import-result\"> </h2> <!> <p> </p> <div class=\"actions\"><button class=\"pana-button pana-button--primary\" type=\"button\">View table</button></div></div>"), Hl = W("<p class=\"pana-field__status pana-field__status--error\" role=\"alert\" id=\"import-error\"> </p>"), Ul = W("<div class=\"pana-field\"><label for=\"csv\" class=\"pana-field__label\">CSV file · up to 5 MiB</label> <label class=\"pana-file-input pana-file-input--dropzone\" data-pana-file-input=\"\"><span> </span> <input class=\"pana-file-input__native\" type=\"file\" accept=\".csv,.tsv,.txt,text/csv\" id=\"csv\"/></label> <ul class=\"pana-file-input__files\"></ul> <!></div>"), Wl = W("<th scope=\"col\" data-width=\"1fr\" data-min-width=\"154\"> </th>"), Gl = W("<td> </td>"), Kl = W("<tr></tr>"), ql = W("<p role=\"alert\" tabindex=\"-1\" id=\"import-error\"> </p>"), Jl = W("<h2 id=\"preview-heading\" tabindex=\"-1\"> </h2> <div class=\"pana-table-scroll\" aria-label=\"First five rows\" role=\"region\"><table aria-label=\"First five rows\" class=\"pana-table\" data-pana-table=\"\"><thead><tr></tr></thead><tbody></tbody></table></div> <div class=\"fields\"></div> <!> <!> <div class=\"actions\"><button class=\"pana-button pana-button--primary\" type=\"button\"> </button></div>", 1), Yl = W("<div class=\"actions\"><button class=\"pana-button pana-button--primary\" type=\"button\"> </button></div>"), Xl = W("<!> <!>", 1);
function Zl(e, t) {
	tt(t, !0);
	let n = X(t, "store", 7), r = X(t, "draft", 15), i = n().route, a = M(""), o = M("");
	function s() {
		if (H(a) === "Map a file column to Domain.") return "map-" + Math.max(0, H(u).preview?.headers.findIndex((e) => e.toLowerCase() === "domain") ?? 0);
		if (H(a).includes("duplicates by")) return "dedupe";
		let e = new Ho(), t = new Ho(H(u).targets.map((e) => e.name.toLowerCase()));
		for (let [n, r] of H(u).mapping.entries()) if ("column_id" in r) {
			if (H(a) === "Map each table column once." && e.has(r.column_id)) return "map-" + n;
			e.add(r.column_id);
		} else if ("new" in r) {
			let e = r.new.name.trim().toLowerCase();
			if (!e && H(a) === "Enter a column name." || Array.from(e).length > 200 && H(a).startsWith("Use 200 characters") || t.has(e) && H(a).startsWith("This table already has a column") || t.size >= 50 && H(a).startsWith("A table can have up to 50 columns")) return "map-" + n;
			t.add(e);
		}
		return "";
	}
	let c = M(0), l = k(() => r().method === "Paste rows"), u = k(() => H(l) ? r().paste : r().csv), d = k(() => !H(l) && r().csv.reading), f = k(() => r().csv.error || H(a)), p = k(() => H(l) ? "paste" : "csv"), m = k(() => !!n().busy || H(d)), h = k(() => H(u).preview), g = k(() => [
		{
			value: "skip",
			label: "Skip"
		},
		{
			value: "new",
			label: "New text column"
		},
		...H(u).targets.filter(ts).map((e) => ({
			value: String(e.id),
			label: e.name
		}))
	]);
	function _(e) {
		return "skip" in e ? "skip" : "new" in e ? "new" : String(e.column_id);
	}
	function v(e, t) {
		N(o, ""), N(a, ""), H(u).mapping[e] = t === "skip" ? { skip: !0 } : t === "new" ? { new: {
			name: H(u).preview.headers[e],
			type: "text"
		} } : { column_id: Number(t) };
	}
	function y(e) {
		H(u).text !== e && (H(u).text = e, H(u).preview = null, H(u).importId = 0), N(a, "");
	}
	function b(e) {
		let t = r().csv;
		t.files.length && window.PanaFileInput?.add(e, t.files);
		let n = async (n) => {
			let r = n.detail.files, i = r.length < t.files.length;
			if (N(a, ""), N(o, ""), _s(t, r), i) {
				if (await V(), !e.isConnected) return;
				let t = e.nextElementSibling?.querySelector(".pana-file-input__remove");
				t ? t.focus() : Z("csv");
			}
		};
		return e.addEventListener("pana-files", n), { destroy: () => e.removeEventListener("pana-files", n) };
	}
	async function x() {
		if (!H(m)) {
			if (!n().route.table && !r().name.trim()) return t.fail("new-name", "Enter a table name.");
			if (Array.from(r().name).length > 200) return t.fail("new-name", "Use 200 characters or fewer for the table name.");
			if (!H(u).text.trim()) N(a, H(a) || "This file is empty.", !0), Z(H(p));
			else if (new TextEncoder().encode(H(u).text).length > 5242880) N(a, "This file is too large to import."), Z(H(p));
			else {
				n().busy = "upload", N(c, 0), N(a, "");
				try {
					let e = await t.ensureTable(), { columns: r } = await n().api.getTable({ id: e });
					H(u).targets = r, H(u).importId || (H(u).importId = (await n().api.importStarted({ table_id: e })).import_id);
					let i = H(u).importId, a = H(u).text;
					for (let e = 0, t = 0; e < a.length; t++) {
						let r = Math.min(e + 2e4, a.length);
						r < a.length && /[\uD800-\uDBFF]/.test(a[r - 1]) && r--, await n().api.importChunkAdded({
							import_id: i,
							position: t,
							text: a.slice(e, r)
						}), e = r, N(c, Math.round(e * 100 / a.length), !0);
					}
					let o = await n().api.importPreview({ import_id: i });
					JSON.stringify(o.headers) !== H(u).sent && (H(u).dedupe = "", H(u).mapping = o.suggested, H(u).sent = JSON.stringify(o.headers)), H(u).preview = o;
				} catch (e) {
					N(a, Ms(e, "Could not send this file. Try again."), !0), H(a).includes("no longer exists") && (H(u).importId = 0);
				} finally {
					n().busy = "", await V(), n().route === i && Z(H(a) ? H(p) : "preview-heading");
				}
			}
		}
	}
	async function S() {
		if (!H(m) && H(u).preview) {
			n().busy = "import", N(a, "");
			try {
				r(r().result = await n().api.importFinished({
					import_id: H(u).importId,
					mapping: JSON.stringify(H(u).mapping),
					dedupe_by: H(u).dedupe
				}), !0);
				let e = r().tableId || i.table;
				n().drafts.create[e] === r() && delete n().drafts.create[e], n().route !== i && n().refresh(), H(u).text = "", H(u).preview = null, H(u).mapping = [], r(r().csv.files = [], !0), r(r().csv.reading = !1, !0);
			} catch (e) {
				N(a, Ms(e, "Couldn’t import. Retry the same mapping."), !0), N(o, s(), !0), H(a).includes("no longer exists") && (H(u).importId = 0, H(u).preview = null, N(a, H(a) + " Check the table for imported rows first."));
			} finally {
				n().busy = "", await V(), n().route === i && Z(H(a) ? H(u).preview ? H(o) || "import-error" : H(p) : "import-result");
			}
		}
	}
	var C = da(), w = F(C), ee = (e) => {
		var i = Vl(), a = P(i), o = I(a), s = L(a, 2);
		J(s, 17, () => r().result.skipped, (e) => e.reason, (e, t) => {
			var n = Bl(), r = I(n);
			R(() => K(r, `${H(t).reason ?? ""} · ${H(t).count ?? ""}`)), G(e, n);
		});
		var c = L(s, 2), l = I(c), u = I(L(c, 2));
		O(i), R((e, t) => {
			K(o, `Imported ${e ?? ""}`), K(l, `${t ?? ""} left empty`);
		}, [() => Ns(r().result.imported), () => Ns(r().result.dropped_values, "invalid value")]), U("click", u, () => t.done(n().route.table || r().tableId)), G(e, i);
	}, T = (e) => {
		var t = Xl(), i = F(t), s = (e) => {
			{
				let t = k(() => H(h) ? "" : H(a));
				$(e, {
					id: "paste",
					label: "Rows with headings",
					hint: "Use commas, semicolons or tabs. Up to 5 MiB.",
					kind: "textarea",
					get value() {
						return H(u).text;
					},
					onchange: y,
					get disabled() {
						return H(m);
					},
					get error() {
						return H(t);
					}
				});
			}
		}, p = (e) => {
			var t = Ul(), i = L(P(t), 2), a = P(i), o = I(a, !0), s = L(a, 2);
			O(i), Ua(i, (e) => b?.(e));
			var c = L(i, 2), l = L(c, 2), u = (e) => {
				var t = Hl(), n = I(t, !0);
				R(() => K(n, H(f))), G(e, t);
			};
			q(l, (e) => {
				H(f) && !H(h) && e(u);
			}), O(t), R(() => {
				i.inert = !!n().busy, K(o, r().csv.files.length === 1 ? r().csv.files[0].name : "Drop a file here or choose a CSV"), Y(s, "aria-invalid", !!H(f) && !H(h)), Y(s, "aria-describedby", H(f) && !H(h) ? "import-error" : void 0), s.disabled = H(m), c.inert = !!n().busy;
			}), G(e, t);
		};
		q(i, (e) => {
			H(l) ? e(s) : e(p, -1);
		});
		var C = L(i, 2), w = (e) => {
			var t = Jl(), n = F(t), r = I(n), i = L(n, 2), s = P(i), c = P(s), l = P(c);
			J(l, 21, () => H(h).headers, ka, (e, t, n) => {
				var r = Wl();
				Y(r, "data-key", n);
				var i = I(r, !0);
				R(() => K(i, H(t) || "Unnamed")), G(e, r);
			}), O(l), O(c);
			var d = L(c);
			J(d, 21, () => H(h).sample, ka, (e, t) => {
				var n = Kl();
				J(n, 21, () => H(t), ka, (e, t) => {
					var n = Gl(), r = I(n, !0);
					R(() => K(r, H(t))), G(e, n);
				}), O(n), G(e, n);
			}), O(d), O(s), Ua(s, (e, t) => Io?.(e, t), () => ["PanaTable"]), O(i);
			var f = L(i, 2);
			J(f, 21, () => H(h).headers, ka, (e, t, n) => {
				{
					let r = k(() => H(t) || "column " + (n + 1)), i = k(() => H(o) === "map-" + n ? H(a) : ""), s = k(() => _(H(u).mapping[n]));
					$(e, {
						id: `map-${n}`,
						get label() {
							return `Map ${H(r) ?? ""}`;
						},
						get options() {
							return H(g);
						},
						get error() {
							return H(i);
						},
						get value() {
							return H(s);
						},
						onchange: (e) => v(n, e),
						get disabled() {
							return H(m);
						}
					});
				}
			}), O(f);
			var p = L(f, 2);
			{
				let e = k(() => [{
					value: "",
					label: "None"
				}, ...H(h).headers.map((e) => ({
					value: e,
					label: e
				}))]), t = k(() => H(o) === "dedupe" ? H(a) : "");
				$(p, {
					id: "dedupe",
					label: "Remove duplicates by",
					get options() {
						return H(e);
					},
					get error() {
						return H(t);
					},
					get disabled() {
						return H(m);
					},
					get value() {
						return H(u).dedupe;
					},
					set value(e) {
						H(u).dedupe = e;
					}
				});
			}
			var y = L(p, 2), b = (e) => {
				var t = ql(), n = I(t, !0);
				R(() => K(n, H(a))), G(e, t);
			};
			q(y, (e) => {
				H(a) && !H(o) && e(b);
			});
			var x = L(y, 2), C = P(x), w = I(C, !0);
			O(x), R((e, t) => {
				K(r, `Preview · ${e ?? ""}`), Y(C, "aria-busy", H(m)), C.disabled = H(m), K(w, t);
			}, [() => Ns(H(h).rows), () => H(m) ? "Importing…" : "Import " + Ns(H(h).rows)]), U("click", C, S), G(e, t);
		}, ee = (e) => {
			var t = Yl(), i = P(t), a = I(i, !0);
			O(t), R(() => {
				Y(i, "aria-busy", H(m)), i.disabled = H(m), K(a, H(d) ? "Reading…" : H(m) ? "Sending " + H(c) + "%" : n().route.table || r().tableId ? "Preview rows" : "Create table and preview");
			}), U("click", i, x), G(e, t);
		};
		q(C, (e) => {
			H(h) ? e(w) : e(ee, -1);
		}), G(e, t);
	};
	q(w, (e) => {
		r().result ? e(ee) : e(T, -1);
	}), G(e, C), nt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/NewTable.svelte
var Ql = W("<label class=\"pana-radio-list__item\"><input class=\"pana-radio\" type=\"radio\" name=\"method\"/> <span class=\"pana-radio-list__content\"><span class=\"pana-radio-list__label\"> </span></span></label>"), $l = W("<!> <!>", 1), eu = W("<p class=\"secondary\"> </p>"), tu = W("<!> <!> <!> <!>", 1), nu = W("<p class=\"secondary\">The table already exists. You can retry here or start another table.</p> <button type=\"button\" class=\"pana-button pana-button--secondary\">Use a new table</button>", 1), ru = W("<p role=\"alert\"> </p> <button type=\"button\" class=\"pana-button pana-button--secondary\"> </button>", 1), iu = W("<div class=\"actions\"><button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div>"), au = W("<h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <form class=\"stack\" novalidate=\"\"><div class=\"pana-field\" role=\"radiogroup\" aria-labelledby=\"method-label\"><div class=\"pana-field__labels\"><span id=\"method-label\" class=\"pana-field__label\">How would you like to start?</span></div> <div class=\"pana-radio-list\"></div></div> <!> <!> <!></form>", 1);
function ou(e, t) {
	tt(t, !0);
	let n = [], r = X(t, "store", 7), i = r().route, a = r().route.table ?? 0;
	r().drafts.create[a] ??= gs();
	let o = r().drafts.create[a], s = a ? ["Import CSV", "Paste rows"] : [
		"Find companies",
		"Import CSV",
		"Paste rows",
		"Start empty"
	];
	a && !s.includes(o.method) && (o.method = "Import CSV");
	let c = M(un(o)), l = M(""), u = M(""), d = k(() => H(c).method === "Find companies");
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
	let p = k(() => f(r().treg, Number(H(c).maximum))), m = k(() => H(c).method === "Import CSV" || H(c).method === "Paste rows"), h = [{
		value: "companies",
		label: "Companies"
	}, {
		value: "people",
		label: "People"
	}];
	async function g() {
		if (a) return a;
		if (!H(c).tableId) {
			let e = await r().api.tableCreated({
				name: H(c).name,
				kind: H(d) ? "companies" : H(c).kind
			});
			H(c).tableId = e.id, H(m) && (r().drafts.create[e.id] = H(c), r().drafts.create[0] === H(c) && delete r().drafts.create[0], r().route === i && r().attachImport(e.id));
		}
		return H(c).tableId;
	}
	function _(e) {
		r().drafts.create[a] === H(c) && delete r().drafts.create[a], r().drafts.create[e] === H(c) && delete r().drafts.create[e], r().route === i ? a ? r().back({
			screen: "table",
			table: e
		}) : r().open({
			screen: "table",
			table: e
		}, !0) : r().refresh();
	}
	function v(e, t) {
		N(u, e, !0), N(l, t, !0), V().then(() => {
			r().route === i && Z(e);
		});
	}
	let y = "Could not check whether the search started. Check its status before retrying.";
	async function b() {
		H(c).checkRun = !0;
		try {
			let { items: e } = await r().api.listRuns({ table_id: H(c).tableId }), t = e.some((e) => e.id > H(c).previousRun && e.kind === "company_search" && e.description === H(c).description.trim() && e.total === Number(H(c).maximum));
			return !H(c).startError && t ? (_(H(c).tableId), !0) : (H(c).previousRun = Math.max(H(c).previousRun, ...e.map((e) => e.id)), H(c).checkRun = !1, H(c).startError || e.some((e) => e.state === "running" || e.state === "paused") ? (v("description", H(c).startError || "This table already has a run in progress. Stop it or wait for it to finish."), !0) : !1);
		} catch (e) {
			return e instanceof ps && e.message === "That table no longer exists." ? (H(c).tableId = 0, H(c).checkRun = !1, v("new-name", e.message)) : N(l, y), !0;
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
		if (e.preventDefault(), r().busy || H(m) || H(c).checkRun) return;
		N(l, ""), N(u, "");
		let t = H(c).name.trim(), n = H(c).description.trim(), o = Number(H(c).maximum);
		if (!a && !t) return v("new-name", "Enter a table name.");
		if (Array.from(t).length > 200) return v("new-name", "Use 200 characters or fewer for the table name.");
		if (H(d)) {
			if (!n) return v("description", "Describe the companies to find.");
			if (Array.from(n).length > 1e3) return v("description", "Use 1,000 characters or fewer for the description.");
			if (!Number.isInteger(o) || o < 1 || o > 100) return v("maximum", "Ask for 1 to 100 companies per run.");
		}
		let s = "";
		for (; r().route === i;) {
			let e = H(d) && H(c).tryTreg, a = e ? H(p)?.max_cost ?? 0 : 0;
			if (e && !H(p)) return v("try-treg", r().treg?.connected ? "Set all four spending limits on the treg screen before starting a paid run." : "Connect treg before using it to fill gaps.");
			let l = e && H(p) ? Fc(H(p)) + Rc("company_search", !0, H(p).mock) : "No treg cost.";
			if (H(d) && !await r().confirm("Find companies for “" + t + "”?", s + n + " · Up to " + o + " companies. Pana uses your research allowance. " + l, e ? Ic(a) : "Find " + o + " " + (o === 1 ? "company" : "companies"), !1) || r().route !== i || r().busy) return;
			r().busy = "create";
			try {
				let t = await g();
				H(d) && await r().api.companySearchStarted({
					table_id: t,
					description: n,
					max_rows: o,
					try_treg: e,
					expected_cost: a
				}), _(t);
				return;
			} catch (t) {
				if (e && t instanceof ps && t.message === "The cost changed. Check the confirmation again.") {
					if (await r().refresh(), r().problem) return;
					s = "The cost changed. ";
					continue;
				}
				if (H(d) && H(c).tableId && (H(c).startError = t instanceof ps ? t.message : "", await b())) return;
				v(H(c).tableId ? "description" : "new-name", Ms(t, "Couldn't save. Check your connection and try again."));
			} finally {
				r().busy = "", await V();
			}
			return;
		}
	}
	var C = au(), w = F(C), ee = I(w, !0), T = L(w, 2), te = P(T), ne = L(P(te), 2);
	J(ne, 20, () => s, (e) => e, (e, t) => {
		var i = Ql(), o = P(i);
		uo(o);
		var s, d = L(o, 2), f = I(P(d), !0);
		O(d), O(i), R(() => {
			o.disabled = !!r().busy || !!H(c).result || !!H(c).tableId && !a, s !== (s = t) && (o.value = (o.__value = s) ?? ""), K(f, t);
		}), U("change", o, () => {
			N(l, ""), N(u, "");
		}), xo(n, [], o, () => H(c).method, (e) => H(c).method = e), G(e, i);
	}), O(ne), O(te);
	var re = L(te, 2), ie = (e) => {
		var t = $l(), n = F(t);
		{
			let e = k(() => !!H(c).tableId || !!r().busy), t = k(() => H(u) === "new-name" ? H(l) : "");
			$(n, {
				id: "new-name",
				label: "Table name",
				placeholder: "Hospital software",
				get disabled() {
					return H(e);
				},
				get error() {
					return H(t);
				},
				get value() {
					return H(c).name;
				},
				set value(e) {
					H(c).name = e;
				}
			});
		}
		var i = L(n, 2), a = (e) => {
			{
				let t = k(() => !!H(c).tableId || !!r().busy);
				$(e, {
					id: "kind",
					label: "Table type",
					get options() {
						return h;
					},
					get disabled() {
						return H(t);
					},
					get value() {
						return H(c).kind;
					},
					set value(e) {
						H(c).kind = e;
					}
				});
			}
		};
		q(i, (e) => {
			H(d) || e(a);
		}), G(e, t);
	};
	q(re, (e) => {
		a || e(ie);
	});
	var ae = L(re, 2), oe = (e) => {
		var t = tu(), n = F(t);
		{
			let e = k(() => !!r().busy || H(c).checkRun), t = k(() => H(u) === "description" ? H(l) : "");
			$(n, {
				id: "description",
				label: "Companies to find",
				kind: "textarea",
				placeholder: "Hospital software companies in Texas and Mexico",
				get disabled() {
					return H(e);
				},
				get error() {
					return H(t);
				},
				get value() {
					return H(c).description;
				},
				set value(e) {
					H(c).description = e;
				}
			});
		}
		var i = L(n, 2);
		{
			let e = k(() => !!r().busy || H(c).checkRun), t = k(() => H(u) === "maximum" ? H(l) : "");
			$(i, {
				id: "maximum",
				label: "Maximum companies",
				hint: "1 to 100 per run. Try 5 first.",
				kind: "number",
				get disabled() {
					return H(e);
				},
				get error() {
					return H(t);
				},
				get value() {
					return H(c).maximum;
				},
				set value(e) {
					H(c).maximum = e;
				}
			});
		}
		var a = L(i, 2);
		{
			let e = k(() => !!r().busy || H(c).checkRun), t = k(() => H(u) === "try-treg" ? H(l) : "");
			xc(a, {
				get status() {
					return r().treg;
				},
				get disabled() {
					return H(e);
				},
				get error() {
					return H(t);
				},
				get checked() {
					return H(c).tryTreg;
				},
				set checked(e) {
					H(c).tryTreg = e;
				}
			});
		}
		var o = L(a, 2), s = (e) => {
			var t = eu(), n = I(t, !0);
			R((e) => K(n, e), [() => Fc(H(p))]), G(e, t);
		}, d = k(() => H(c).tryTreg && H(p) && Number.isInteger(Number(H(c).maximum)) && Number(H(c).maximum) > 0 && Number(H(c).maximum) <= 100);
		q(o, (e) => {
			H(d) && e(s);
		}), G(e, t);
	};
	q(ae, (e) => {
		H(d) && e(oe);
	});
	var se = L(ae, 2), ce = (e) => {
		var t = da();
		ba(F(t), () => H(c).method, (e) => {
			Zl(e, {
				get store() {
					return r();
				},
				ensureTable: g,
				done: _,
				fail: v,
				get draft() {
					return H(c);
				},
				set draft(e) {
					N(c, e, !0);
				}
			});
		}), G(e, t);
	}, le = (e) => {
		var t = $l(), n = F(t), i = (e) => {
			var t = nu(), n = L(F(t), 2);
			R(() => n.disabled = !!r().busy), U("click", n, () => {
				H(c).tableId = 0, H(c).checkRun = !1, N(u, ""), N(l, "");
			}), G(e, t);
		};
		q(n, (e) => {
			H(c).tableId && !H(c).checkRun && e(i);
		});
		var a = L(n, 2), o = (e) => {
			var t = ru(), n = F(t), i = I(n, !0), a = L(n, 2), o = I(a, !0);
			R(() => {
				K(i, H(l) || y), a.disabled = !!r().busy, Y(a, "aria-busy", r().busy === "check"), K(o, r().busy === "check" ? "Checking…" : "Check search status");
			}), U("click", a, x), G(e, t);
		}, s = (e) => {
			var t = iu(), n = P(t), i = I(n, !0);
			O(t), R(() => {
				n.disabled = !!r().busy, Y(n, "aria-busy", !!r().busy), K(i, r().busy ? "Saving…" : H(d) ? "Find companies" : "Create table");
			}), G(e, t);
		};
		q(a, (e) => {
			H(c).checkRun ? e(o) : e(s, -1);
		}), G(e, t);
	};
	q(se, (e) => {
		H(m) ? e(ce) : e(le, -1);
	}), O(T), R(() => K(ee, a ? "Import into " + r().table?.name : "New table")), $i("submit", T, S), G(e, C), nt();
}
ea(["change", "click"]);
// com.juanelojga.leads/ui/src/screens/Filters.svelte
var su = W("<span> </span>"), cu = W("<span> <!></span>"), lu = W("<div class=\"toolbar secondary\"><!> <!> <!> <button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Clear filters</button></div>"), uu = W("<div class=\"stack\"><!> <!> <!> <button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\"></button></div>"), du = W("<button type=\"button\" class=\"pana-button pana-button--secondary\">Add filter</button>"), fu = W("<div class=\"search\"><!> <button type=\"button\" class=\"pana-button pana-button--secondary\" id=\"filters\" aria-haspopup=\"dialog\"><!>Filters and sort</button></div> <!> <dialog id=\"filters-sheet\" class=\"pana-bottom-sheet\" aria-label=\"Filters and sort\" data-height=\"hug\" data-purpose=\"form\"><div class=\"pana-bottom-sheet__panel\"><div class=\"pana-bottom-sheet__handle\" aria-hidden=\"true\"></div> <div class=\"pana-bottom-sheet__header\"><h3 class=\"pana-bottom-sheet__title\">Filters and sort</h3> <button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button pana-bottom-sheet__close\" aria-label=\"Close\" data-sheet-close=\"\"><!></button></div> <div class=\"pana-bottom-sheet__body\"><div class=\"stack\"><!> <!> <!> <!></div> <div class=\"pana-bottom-sheet__footer\"><button type=\"button\" class=\"pana-button pana-button--primary\">Apply filters and sort</button> <button type=\"button\" class=\"pana-button pana-button--secondary\" data-sheet-close=\"\">Cancel</button></div></div></div></dialog>", 1);
function pu(e, t) {
	tt(t, !0);
	let n = X(t, "store", 7), r, i = n().route.table, a = M(un({
		filters: [],
		sort: "",
		direction: "asc"
	})), o = k(() => n().view), s = k(() => n().columns.filter((e) => !e.draft || e.type === "work_email").map((e) => ({
		value: String(e.id),
		label: e.name + (e.draft ? " (draft)" : "")
	}))), c = is([
		...rs,
		"contains",
		"state_is"
	]), l = (e) => n().columns.some((t) => t.id === e && t.type === "work_email") ? [{
		value: "email_status_is",
		label: "Email status is"
	}, ...c] : c, u = Object.entries(Ps).map(([e, t]) => ({
		value: e,
		label: t
	})), d = (e) => n().columns.find((t) => t.id === +e)?.name ?? "";
	async function f() {
		let e = n().drafts.filters[i];
		N(a, e ?? {
			filters: We(H(o).filters),
			sort: H(o).sort,
			direction: H(o).direction
		}, !0), H(a).filters = H(a).filters.filter((e) => H(s).some((t) => t.value === String(e.column_id))), H(s).some((e) => e.value === H(a).sort) || (H(a).sort = ""), n().drafts.filters[i] = H(a), await V(), window.PanaSheet ? window.PanaSheet.open(r) : r.showModal();
	}
	function p() {
		n().changeView(We(H(a))), delete n().drafts.filters[i], window.PanaSheet ? window.PanaSheet.close(r) : r.close();
	}
	var m = fu(), h = F(m), g = P(h);
	$(g, {
		id: "search",
		label: "Search rows",
		kind: "search",
		placeholder: "Search all columns",
		get value() {
			return H(o).search;
		},
		onchange: (e) => n().changeView({ search: e }, 180)
	});
	var _ = L(g, 2);
	sc(P(_), { name: "filter-horizontal" }), Te(), O(_), O(h);
	var v = L(h, 2), y = (e) => {
		var t = lu(), r = P(t), a = (e) => {
			var t = su(), n = I(t);
			R(() => K(n, `“${H(o).search ?? ""}”`)), G(e, t);
		};
		q(r, (e) => {
			H(o).search && e(a);
		});
		var s = L(r, 2);
		J(s, 17, () => H(o).filters, ka, (e, t) => {
			var n = cu(), r = P(n), i = L(r), a = (e) => {
				var n = ua();
				R((e) => K(n, `· ${e ?? ""}`), [() => Yo.find((e) => e.value === H(t).value)?.label]), G(e, n);
			}, o = (e) => {
				var n = ua();
				R((e) => K(n, `${e ?? ""}
          ${H(t).value ?? ""}`), [() => H(t).op.replaceAll("_", " ")]), G(e, n);
			};
			q(i, (e) => {
				H(t).op === "email_status_is" ? e(a) : e(o, -1);
			}), O(n), R((e) => K(r, `${e ?? ""} `), [() => d(H(t).column_id)]), G(e, n);
		});
		var c = L(s, 2), l = (e) => {
			var t = su(), n = I(t);
			R((e) => K(n, `${e ?? ""} · ${H(o).direction === "asc" ? "Ascending" : "Descending"}`), [() => d(H(o).sort)]), G(e, t);
		};
		q(c, (e) => {
			H(o).sort && e(l);
		});
		var u = L(c, 2);
		O(t), U("click", u, () => {
			delete n().drafts.filters[i], n().changeView(ks());
		}), G(e, t);
	};
	q(v, (e) => {
		(H(o).filters.length || H(o).sort || H(o).search) && e(y);
	});
	var b = L(v, 2), x = P(b), S = L(P(x), 2), C = L(P(S), 2);
	sc(P(C), { name: "cancel-01" }), O(C), O(S);
	var w = L(S, 2), ee = P(w), T = P(ee);
	J(T, 17, () => H(a).filters, ka, (e, t, n) => {
		var r = uu(), i = P(r);
		{
			let e = k(() => String(H(t).column_id));
			$(i, {
				id: `filter-${n}`,
				label: `Column ${n + 1}`,
				get options() {
					return H(s);
				},
				get value() {
					return H(e);
				},
				onchange: (e) => {
					H(t).column_id = Number(e), H(t).op === "email_status_is" && (H(t).op = "is", H(t).value = "");
				}
			});
		}
		var o = L(i, 2);
		{
			let e = k(() => l(H(t).column_id));
			$(o, {
				id: `operation-${n}`,
				label: `Condition ${n + 1}`,
				get options() {
					return H(e);
				},
				onchange: (e) => H(t).value = e === "state_is" ? "done" : e === "email_status_is" ? "missing" : "",
				get value() {
					return H(t).op;
				},
				set value(e) {
					H(t).op = e;
				}
			});
		}
		var c = L(o, 2), d = (e) => {
			{
				let r = k(() => H(t).op === "state_is" ? u : H(t).op === "email_status_is" ? Yo : void 0);
				$(e, {
					id: `filter-value-${n}`,
					label: `Value ${n + 1}`,
					get options() {
						return H(r);
					},
					get value() {
						return H(t).value;
					},
					set value(e) {
						H(t).value = e;
					}
				});
			}
		}, f = k(() => !["is_empty", "is_not_empty"].includes(H(t).op));
		q(c, (e) => {
			H(f) && e(d);
		});
		var p = L(c, 2);
		p.textContent = `Remove filter ${n + 1}`, O(r), U("click", p, () => H(a).filters.splice(n, 1)), G(e, r);
	});
	var te = L(T, 2), ne = (e) => {
		var t = du();
		U("click", t, () => H(a).filters.push({
			column_id: Number(H(s)[0].value),
			op: "is",
			value: ""
		})), G(e, t);
	};
	q(te, (e) => {
		H(a).filters.length < 10 && e(ne);
	});
	var re = L(te, 2);
	{
		let e = k(() => [{
			value: "",
			label: "Table order"
		}, ...H(s)]);
		$(re, {
			id: "sort",
			label: "Sort by",
			get options() {
				return H(e);
			},
			get value() {
				return H(a).sort;
			},
			set value(e) {
				H(a).sort = e;
			}
		});
	}
	var ie = L(re, 2), ae = (e) => {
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
				return H(a).direction;
			},
			set value(e) {
				H(a).direction = e;
			}
		});
	};
	q(ie, (e) => {
		H(a).sort && e(ae);
	}), O(ee);
	var oe = L(ee, 2), se = P(oe), ce = L(se, 2);
	O(oe), O(w), O(x), O(b), Ua(b, (e) => Ro?.(e)), Do(b, (e) => r = e, () => r), U("click", _, f), U("click", se, p), U("click", ce, () => {
		delete n().drafts.filters[i];
	}), G(e, m), nt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/RunSetup.svelte
var mu = W("<p> </p>"), hu = W("<p>No rows need this column right now.</p>"), gu = W("<strong> </strong> <p class=\"secondary\"> </p> <!> <!>", 1), _u = W("<button type=\"button\" class=\"pana-button pana-button--secondary\">Count again</button>"), vu = W("<div class=\"toolbar\"><p role=\"alert\"> </p> <!></div>"), yu = W("<div class=\"fields\"><!> <!></div> <p class=\"secondary\"> </p> <div class=\"pana-checkbox-input\"><label class=\"pana-checkbox-input__row\"><input type=\"checkbox\" class=\"pana-checkbox\" aria-label=\"Redo\" aria-describedby=\"redo-note\"/> <span class=\"pana-checkbox-input__labels\"><span class=\"pana-checkbox-input__label\">Redo</span> <span class=\"pana-checkbox-input__description\" id=\"redo-note\">Replace previous answers. Keep manual changes.</span></span></label></div> <div class=\"heading\"><div role=\"status\" aria-label=\"Rows to research\"><!></div> <button type=\"button\" id=\"review-run\" class=\"pana-button pana-button--primary\"> </button></div> <!>", 1), bu = W("<p>Add a research column to run it here. You can test a draft from Columns.</p>"), xu = W("<section class=\"stack setup\" id=\"run-setup\" aria-label=\"Run research\"><!></section>");
function Su(e, t) {
	tt(t, !0);
	let n = X(t, "store", 7), r = n().route, i = r.table;
	n().drafts.runs[i] ??= {
		selected: "",
		scope: "test",
		redo: !1
	};
	let a = n().drafts.runs[i], o = M(void 0), s = M(""), c = M(0), l = Promise.resolve(), u = k(() => n().columns.filter((e) => !e.draft && es(e.type))), d = k(() => H(u).find((e) => String(e.id) === a.selected) ?? H(u)[0]), f = k(() => n().view.selected), p = k(() => ({
		column_id: H(d)?.id,
		scope: a.scope,
		redo: a.redo,
		row_ids: a.scope === "selected" ? JSON.stringify(H(f)) : "[]"
	}));
	lr(() => {
		let e = H(p);
		if (n().page, H(c), N(o, void 0), N(s, ""), !H(d) || n().changing || n().running || n().problem) return;
		if (a.scope === "selected" && !H(f).length) {
			N(s, "Choose at least one row.");
			return;
		}
		let t = !1;
		return l = l.then(async () => {
			if (!t) try {
				let r = await n().api.runPreview(e);
				t || N(o, r);
			} catch (e) {
				t || N(s, Ms(e, "Couldn't count the rows. Try again."), !0);
			}
		}), () => {
			t = !0;
		};
	});
	async function m() {
		if (H(o)?.rows && !n().busy) {
			N(s, "");
			try {
				if (await zc(n(), H(p), H(o))) {
					if (delete n().drafts.runs[i], n().route !== r) return;
					n().view.runOpen = !1, await V(), n().route === r && Z(n().running ? "progress-" + n().running.id : "run-toggle");
				}
			} catch (e) {
				N(s, Ms(e, "Couldn't check the run. Review the rows and try again."), !0);
			}
		}
	}
	var h = xu(), g = P(h), _ = (e) => {
		var t = yu(), r = F(t), i = P(r);
		{
			let e = k(() => String(H(d).id)), t = k(() => H(u).map((e) => ({
				value: String(e.id),
				label: e.name
			}))), r = k(() => !!n().busy);
			$(i, {
				id: "run-column",
				label: "Column to run",
				get value() {
					return H(e);
				},
				onchange: (e) => a.selected = e,
				get options() {
					return H(t);
				},
				get disabled() {
					return H(r);
				}
			});
		}
		var l = L(i, 2);
		{
			let e = k(() => !!n().busy), t = k(() => [
				{
					value: "test",
					label: "5 test rows"
				},
				{
					value: "selected",
					label: "Selected rows (" + H(f).length + ")"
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
					return H(e);
				},
				get options() {
					return H(t);
				},
				get value() {
					return a.scope;
				},
				set value(e) {
					a.scope = e;
				}
			});
		}
		O(r);
		var p = L(r, 2), h = I(p, !0), g = L(p, 2), _ = P(g), v = P(_);
		uo(v), Te(2), O(_), O(g);
		var y = L(g, 2), b = P(y), x = P(b), S = (e) => {
			var t = gu(), n = F(t), r = I(n), i = L(n, 2), a = I(i, !0), s = L(i, 2), c = (e) => {
				var t = mu(), n = I(t, !0);
				R((e) => K(n, e), [() => Fc(H(o))]), G(e, t);
			};
			q(s, (e) => {
				(H(o).max_cost || H(o).unpaid) && e(c);
			});
			var l = L(s, 2), u = (e) => {
				G(e, hu());
			};
			q(l, (e) => {
				H(o).rows || e(u);
			}), R((e, t) => {
				K(r, `${e ?? ""} to run`), K(a, t);
			}, [() => Ns(H(o).rows), () => Mc(H(o))]), G(e, t);
		}, C = (e) => {
			G(e, ua("Counting rows…"));
		};
		q(x, (e) => {
			H(o) ? e(S) : !H(s) && !n().problem && e(C, 1);
		}), O(b);
		var w = L(b, 2), ee = I(w, !0);
		O(y);
		var T = L(y, 2), te = (e) => {
			var t = vu(), n = P(t), r = I(n, !0), i = L(n, 2), l = (e) => {
				var t = _u();
				U("click", t, () => on(c)), G(e, t);
			};
			q(i, (e) => {
				!H(o) && (a.scope !== "selected" || H(f).length) && e(l);
			}), O(t), R(() => K(r, H(s))), G(e, t);
		};
		q(T, (e) => {
			H(s) && e(te);
		}), R((e) => {
			K(h, e), v.disabled = !!n().busy, Y(b, "aria-busy", !H(o) && !H(s) && !n().problem), Y(w, "aria-busy", n().busy === "run"), w.disabled = !!n().busy || !!n().problem || !H(o)?.rows, K(ee, n().busy === "run" ? "Starting…" : "Review run");
		}, [() => Pc(H(d))]), So(v, () => a.redo, (e) => a.redo = e), U("click", w, m), G(e, t);
	}, v = (e) => {
		G(e, bu());
	};
	q(g, (e) => {
		H(d) ? e(_) : e(v, -1);
	}), O(h), G(e, h), nt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/Columns.svelte
var Cu = W("<p role=\"alert\"> </p>"), wu = W("<li class=\"pana-list__item\"><span class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\">Draft</span></span> <span class=\"pana-list__end\"><button type=\"button\" id=\"edit-local\" class=\"pana-button pana-button--ghost pana-button--sm\">Edit</button></span></li>"), Tu = W("<button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\">Edit</button>"), Eu = W("<button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\"> </button> <button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button\"><!></button> <button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button\"><!></button>", 1), Du = W("<li class=\"pana-list__item\"><span class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> </span></span> <span class=\"pana-list__end\"><!> <!></span></li>"), Ou = W("<details class=\"panel\"><summary id=\"columns\" class=\"pana-button pana-button--secondary pana-button--sm\">Columns <!></summary> <div class=\"column-list\"><!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Columns\"><!> <!></ul></div></details>");
function ku(e, t) {
	tt(t, !0);
	let n = X(t, "store", 7), r = k(() => n().drafts.columns[vs(n().route.table)]), i = M(""), a = k(() => n().columns.filter((e) => !e.draft));
	async function o(e, t) {
		if (!(n().busy || e.position + t < 1 || e.position + t > H(a).length)) {
			N(i, ""), n().busy = "move";
			try {
				t ? await n().api.columnMoved({
					id: e.id,
					position: e.position + t
				}) : await n().api.columnHidden({
					id: e.id,
					hidden: !e.hidden
				}), await n().refresh();
			} catch (e) {
				N(i, Ms(e, "Couldn't update this column. Try again."), !0);
			} finally {
				n().busy = "";
			}
		}
	}
	var s = Ou(), c = P(s);
	sc(L(P(c)), { name: "arrow-down-01" }), O(c);
	var l = L(c, 2), u = P(l), d = (e) => {
		var t = Cu(), n = I(t, !0);
		R(() => K(n, H(i))), G(e, t);
	};
	q(u, (e) => {
		H(i) && e(d);
	});
	var f = L(u, 2), p = P(f), m = (e) => {
		let t = k(() => H(r).name.trim() || "Untitled column");
		var i = wu(), a = P(i), o = I(P(a), !0);
		Te(2), O(a);
		var s = I(L(a, 2));
		O(i), R(() => {
			K(o, H(t)), Y(s, "aria-label", `Edit ${H(t) ?? ""}`);
		}), U("click", s, () => n().open({
			screen: "column",
			table: n().route.table
		})), G(e, i);
	};
	q(p, (e) => {
		H(r) && (H(r).name || H(r).type !== "text") && e(m);
	}), J(L(p, 2), 17, () => n().columns, (e) => e.id, (e, t) => {
		var r = Du(), i = P(r), s = P(i), c = I(s, !0), l = I(L(s, 2), !0);
		O(i);
		var u = L(i, 2), d = P(u), f = (e) => {
			var r = Tu();
			R(() => {
				Y(r, "id", `edit-column-${H(t).id ?? ""}`), Y(r, "aria-label", `Edit ${H(t).name ?? ""}`);
			}), U("click", r, () => n().open({
				screen: "column",
				table: n().route.table,
				column: H(t).id
			})), G(e, r);
		};
		q(d, (e) => {
			H(t).builtin || e(f);
		});
		var p = L(d, 2), m = (e) => {
			var r = Eu(), i = F(r), s = I(i, !0), c = L(i, 2);
			sc(P(c), { name: "arrow-up-01" }), O(c);
			var l = L(c, 2);
			sc(P(l), { name: "arrow-down-01" }), O(l), R(() => {
				Y(i, "aria-label", `${H(t).hidden ? "Show" : "Hide"} ${H(t).name ?? ""}`), Y(i, "aria-disabled", !!n().busy), K(s, H(t).hidden ? "Show" : "Hide"), Y(c, "aria-label", `Move ${H(t).name ?? ""} earlier`), Y(c, "aria-disabled", H(t).position === 1 || !!n().busy), Y(l, "aria-label", `Move ${H(t).name ?? ""} later`), Y(l, "aria-disabled", H(t).position === H(a).length || !!n().busy);
			}), U("click", i, () => o(H(t), 0)), U("click", c, () => o(H(t), -1)), U("click", l, () => o(H(t), 1)), G(e, r);
		};
		q(p, (e) => {
			H(t).draft || e(m);
		}), O(u), O(r), R(() => {
			K(c, H(t).name), K(l, H(t).draft ? "Draft" : H(t).hidden ? "Hidden" : "Visible");
		}), G(e, r);
	}), O(f), O(l), O(s), Oo("open", "toggle", s, (e) => n().view.columnsOpen = e, () => n().view.columnsOpen), G(e, s), nt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/screens/Table.svelte
var Au = W("<span> </span>"), ju = W("<span class=\"email-cell\"><!><!></span>"), Mu = W("<span class=\"secondary\"> </span>"), Nu = W("<input type=\"checkbox\" class=\"pana-checkbox\"/>"), Pu = W("<button id=\"linked-table\" class=\"cell-link\" type=\"button\"> </button>"), Fu = W("<p class=\"secondary\"> <!> <!></p>"), Iu = W("<li class=\"pana-list__item\"><div class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> </span> <span class=\"pana-list__description\"> </span> <!></div></li>"), Lu = W("<!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Run history\"></ul>", 1), Ru = W("<details class=\"panel\"><summary class=\"pana-button pana-button--secondary pana-button--sm\" id=\"history\">Run history</summary> <!></details>"), zu = W("<div class=\"toolbar\"><span role=\"status\"> </span> <button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Clear selection</button> <button id=\"remove-rows\" type=\"button\" class=\"pana-button pana-button--destructive pana-button--sm\">Remove</button></div>"), Bu = W("<p role=\"alert\"> </p>"), Vu = W("<div class=\"pana-empty-state\" role=\"status\"><div class=\"pana-empty-state__text\"><h2 class=\"pana-empty-state__title\"> </h2> <p class=\"pana-empty-state__description\"> </p></div></div>"), Hu = W("<p role=\"status\">Results unavailable.</p>"), Uu = W("<th scope=\"col\" data-width=\"1fr\" data-min-width=\"168\"><button type=\"button\" class=\"cell-link\"> <!></button></th>"), Wu = W("<th scope=\"col\" data-width=\"1fr\" data-key=\"open\">Row</th>"), Gu = W("<button type=\"button\" class=\"cell-link\"><!></button>"), Ku = W("<a class=\"pana-link pana-link--underline\" target=\"_blank\" rel=\"noopener noreferrer\">View profile</a>"), qu = W("<button class=\"cell-link\" type=\"button\"> </button>"), Ju = W("<td><!></td>"), Yu = W("<td><button type=\"button\" class=\"cell-link\"> </button></td>"), Xu = W("<tr><td><!></td><!></tr>"), Zu = W("<div class=\"pana-table-scroll grid\" id=\"grid\" role=\"region\"><table class=\"pana-table pana-table--hover\" data-pana-table=\"\"><thead><tr><th scope=\"col\" data-key=\"select\" data-width=\"48px\"><input type=\"checkbox\" class=\"pana-checkbox\" aria-label=\"Select all rows on this page\"/></th><!></tr></thead><tbody></tbody></table></div>"), Qu = W("<span class=\"pana-list__description\"> </span>"), $u = W("<span class=\"pana-list__description\"> <!></span>"), ed = W("<li class=\"pana-list__item\"><span class=\"pana-list__start\"><!></span> <span class=\"record mobile-row\"><span class=\"pana-list__content\"><button type=\"button\" class=\"row-open\"><span class=\"pana-list__title\"> </span></button> <span class=\"mobile-details\"><!> <!> <!></span></span> <!> <!></span></li>"), td = W("<ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Rows\"></ul>"), nd = W("<nav class=\"pana-pagination\" aria-label=\"Pagination\" data-pana-pagination=\"\"><span class=\"pana-pagination__summary\"> </span> <span class=\"pana-pagination__controls\"><button type=\"button\" class=\"pana-pagination__step\" aria-label=\"Previous page\"><!></button> <input class=\"pana-pagination__input\" type=\"number\" min=\"1\" aria-label=\"Page\"/> <span class=\"pana-pagination__total\"> </span> <button type=\"button\" class=\"pana-pagination__step\" aria-label=\"Next page\"><!></button></span></nav>"), rd = W("<!> <!>", 1), id = W("<div class=\"heading\"><div><h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <p class=\"secondary\"> </p> <!></div> <div class=\"toolbar\"><button type=\"button\" class=\"pana-button pana-button--secondary\" id=\"import\">Import</button> <button type=\"button\" class=\"pana-button pana-button--secondary\" id=\"add-column\">Add column</button> <button type=\"button\" class=\"pana-button pana-button--primary\" id=\"add-row\"><!>Add row</button></div></div> <!> <div class=\"stack\"><!> <div class=\"tools\"><button type=\"button\" id=\"run-toggle\" class=\"pana-button pana-button--secondary pana-button--sm\">Run <!></button> <!> <!> <!></div> <!> <!> <!> <!></div>", 1);
function ad(e, t) {
	tt(t, !0);
	let n = (e, t = d, n = d) => {
		let r = k(() => v(t(), n()));
		var i = da(), a = F(i), o = (e) => {
			var n = ju(), i = P(n);
			Vs(i, { get cell() {
				return t();
			} });
			var a = L(i), o = (e) => {
				var t = Au(), n = I(t, !0);
				R(() => K(n, H(r))), G(e, t);
			};
			q(a, (e) => {
				t()?.value && e(o);
			}), O(n), G(e, n);
		}, s = (e) => {
			var t = ua();
			R(() => K(t, H(r))), G(e, t);
		}, c = (e) => {
			var t = Mu(), n = I(t, !0);
			R(() => K(n, H(r))), G(e, t);
		};
		q(a, (e) => {
			n().type === "work_email" ? e(o) : t()?.state === "done" ? e(s, 1) : e(c, -1);
		}), G(e, i);
	}, r = (e, n = d) => {
		var r = Nu();
		uo(r), R((e, n) => {
			Y(r, "aria-label", `Select ${e ?? ""}`), r.disabled = t.store.changing, po(r, n);
		}, [() => Xo(n(), H(c)), () => H(a).selected.includes(n().id)]), U("change", r, () => b(n())), G(e, r);
	}, i = k(() => t.store.table), a = k(() => t.store.view), o = k(() => t.store.page), s = k(() => t.store.columns.filter((e) => !e.hidden && !e.draft)), c = k(() => t.store.columns.find((e) => e.builtin === "name")), l = k(() => H(s).filter((e) => e.type === "find_people" || e.type === "fit_score" || e.type === "ai" && e.id === t.store.runs[0]?.column_id)), u = k(() => t.store.columns.find((e) => e.type === "work_email")), f = k(() => t.store.columns.find((e) => e.builtin === "domain")), p = k(() => Math.ceil(H(o).matching / 100)), m = k(() => Math.floor(H(a).offset / 100) + 1), h = k(() => !!(H(a).search || H(a).filters.length)), g = M(un(window.innerWidth)), _ = M(""), v = (e, t) => e?.state === "done" ? us(e, t.type) : Ps[e?.state ?? "empty"];
	function y(e, t) {
		let n = "Open " + Xo(e, H(c));
		return t.id === H(c).id ? n : n + " · " + v(e.cells[t.id], t);
	}
	function b(e) {
		H(a).selected = H(a).selected.includes(e.id) ? H(a).selected.filter((t) => t !== e.id) : [...H(a).selected, e.id];
	}
	function x(e) {
		t.store.changeView({
			sort: String(e.id),
			direction: H(a).sort === String(e.id) && H(a).direction === "asc" ? "desc" : "asc"
		});
	}
	function S(e) {
		let n = (e) => t.store.changeView({ offset: (e.detail.page - 1) * 100 });
		return e.addEventListener("pana-page", n), { destroy: () => e.removeEventListener("pana-page", n) };
	}
	async function C() {
		N(_, await zs(t.store), !0);
	}
	var w = id(), ee = F(w), T = P(ee), te = P(T), ne = I(te, !0), re = L(te, 2), ie = I(re), ae = L(re, 2), oe = (e) => {
		var n = Pu(), r = I(n, !0);
		R(() => K(r, H(i).people_table_id ? "View people" : "View companies")), U("click", n, () => t.store.open({
			screen: "table",
			table: H(i).people_table_id ?? H(i).company_table_id
		})), G(e, n);
	};
	q(ae, (e) => {
		(H(i).people_table_id || H(i).company_table_id) && e(oe);
	}), O(T);
	var se = L(T, 2), ce = P(se), le = L(ce, 2), ue = L(le, 2);
	sc(P(ue), { name: "add-01" }), Te(), O(ue), O(se), O(ee);
	var de = L(ee, 2);
	J(de, 17, () => t.store.runs.filter((e, t) => t === 0 || e.state !== "finished"), (e) => e.id, (e, n) => {
		Kc(e, {
			get store() {
				return t.store;
			},
			get run() {
				return H(n);
			}
		});
	});
	var fe = L(de, 2), pe = P(fe), me = (e) => {
		pu(e, { get store() {
			return t.store;
		} });
	};
	q(pe, (e) => {
		(H(o).total || H(h)) && e(me);
	});
	var he = L(pe, 2), ge = P(he);
	sc(L(P(ge)), { name: "arrow-down-01" }), O(ge);
	var _e = L(ge, 2), ve = (e) => {
		Su(e, { get store() {
			return t.store;
		} });
	};
	q(_e, (e) => {
		H(a).runOpen && !t.store.running && e(ve);
	});
	var ye = L(_e, 2);
	ku(ye, { get store() {
		return t.store;
	} });
	var be = L(ye, 2), xe = (e) => {
		var n = Ru(), r = L(P(n), 2), i = (e) => {
			let n = k(() => t.store.tableSpending);
			var r = Lu(), i = F(r), a = (e) => {
				var r = Fu(), i = P(r), a = L(i), o = (e) => {
					var t = ua();
					R((e) => K(t, `· ${e ?? ""} from earlier runs`), [() => fs(H(n).earlier)]), G(e, t);
				};
				q(a, (e) => {
					H(n).earlier && e(o);
				});
				var s = L(a, 2), c = (e) => {
					var t = ua();
					R((e) => K(t, `· ${e ?? ""} pending confirmation`), [() => fs(H(n).uncertain)]), G(e, t);
				};
				q(s, (e) => {
					H(n).uncertain && e(c);
				}), O(r), R((e) => K(i, `This table · ${e ?? ""} this month (UTC)${t.store.runs[0]?.mock ? " · simulated" : ""} `), [() => fs(H(n).spent)]), G(e, r);
			};
			q(i, (e) => {
				H(n)?.spent && e(a);
			});
			var o = L(i, 2);
			J(o, 21, () => t.store.runs, (e) => e.id, (e, t) => {
				var n = Iu(), r = P(n), i = P(r), a = I(i), o = L(i, 2), s = I(o, !0), c = L(o, 2), l = I(c);
				Ac(L(c, 2), { get run() {
					return H(t);
				} }), O(r), O(n), R(() => {
					K(a, `${(H(t).column_name || "Company search") ?? ""} · #${H(t).id ?? ""} · ${H(t).state ?? ""}`), K(s, H(t).description), K(l, `${H(t).done ?? ""} of ${H(t).total ?? ""}
                    ${H(t).kind === "company_search" ? "found" : "done"}`);
				}), G(e, n);
			}), O(o), G(e, r);
		};
		q(r, (e) => {
			H(a).historyOpen && e(i);
		}), O(n), Oo("open", "toggle", n, (e) => H(a).historyOpen = e, () => H(a).historyOpen), G(e, n);
	};
	q(be, (e) => {
		t.store.runs.length && e(xe);
	}), O(he);
	var E = L(he, 2), Se = (e) => {
		var n = zu(), r = P(n), i = I(r), o = L(r, 2), s = L(o, 2);
		O(n), R(() => {
			K(i, `${H(a).selected.length ?? ""} selected on this page`), s.disabled = !!t.store.busy, Y(s, "aria-busy", t.store.busy === "remove");
		}), U("click", o, () => H(a).selected = []), U("click", s, C), G(e, n);
	};
	q(E, (e) => {
		H(a).selected.length && e(Se);
	});
	var D = L(E, 2), Ce = (e) => {
		var t = Bu(), n = I(t, !0);
		R(() => K(n, H(_))), G(e, t);
	};
	q(D, (e) => {
		H(_) && e(Ce);
	});
	var we = L(D, 2), Ee = (e) => {
		var t = Vu(), n = P(t), r = P(n), a = I(r, !0), o = I(L(r, 2), !0);
		O(n), O(t), R(() => {
			K(a, H(h) ? "No matching rows" : "No rows yet"), K(o, H(h) ? "Try another search or clear your filters." : H(i).kind === "companies" ? "Ask Pana: Add Atlas at atlas.example to " + H(i).name : "Ask Pana: Add Alex to " + H(i).name);
		}), G(e, t);
	};
	q(we, (e) => {
		!H(o).matching && !t.store.changing && e(Ee);
	});
	var De = L(we, 2), Oe = (e) => {
		G(e, Hu());
	}, ke = (e) => {
		var d = rd(), h = F(d), _ = (e) => {
			var l = da();
			ba(F(l), () => H(s).map((e) => e.id).join(","), (e) => {
				var l = Zu(), u = P(l), d = P(u), f = P(d), p = P(f), m = P(p);
				uo(m), O(p), J(L(p), 17, () => H(s), (e) => e.id, (e, t) => {
					var n = Uu(), r = P(n), i = P(r, !0), o = L(i), s = (e) => {
						{
							let t = k(() => H(a).direction === "asc" ? "arrow-up-01" : "arrow-down-01");
							sc(e, { get name() {
								return H(t);
							} });
						}
					}, c = k(() => String(H(t).id) === H(a).sort);
					q(o, (e) => {
						H(c) && e(s);
					}), O(r), O(n), R((e) => {
						Y(n, "data-key", H(t).id), Y(n, "aria-sort", e), K(i, H(t).name);
					}, [() => String(H(t).id) === H(a).sort ? H(a).direction === "asc" ? "ascending" : "descending" : void 0]), U("click", r, () => x(H(t))), G(e, n);
				}, (e) => {
					G(e, Wu());
				}), O(f), O(d);
				var h = L(d);
				J(h, 21, () => H(o).items, (e) => e.id, (e, o) => {
					var l = Xu(), u = P(l), d = P(u);
					r(d, () => H(o)), O(u), J(L(u), 19, () => H(s), (e) => e.id, (e, r, a) => {
						var l = Ju(), u = P(l), d = (e) => {
							var a = Gu(), s = P(a);
							n(s, () => H(o).cells[H(r).id], () => H(r)), O(a), R((e) => {
								Y(a, "id", `row-${H(o).id ?? ""}`), Y(a, "aria-label", e);
							}, [() => y(H(o), H(r))]), U("click", a, () => t.store.open({
								screen: "row",
								table: H(i).id,
								row: H(o).id
							})), G(e, a);
						}, f = k(() => H(r).id === H(c).id || !H(s).includes(H(c)) && H(a) === 0), p = (e) => {
							var t = Ku();
							R((e) => {
								Y(t, "href", H(o).cells[H(r).id]?.value), Y(t, "aria-label", `View profile for ${e ?? ""}`);
							}, [() => Xo(H(o), H(c))]), G(e, t);
						}, m = k(() => H(r).builtin === "profile_link" && ss(H(o).cells[H(r).id]?.value ?? "")), h = (e) => {
							var n = qu(), r = I(n, !0);
							R(() => {
								Y(n, "id", `company-${H(o).id ?? ""}`), K(r, H(o).company.name);
							}), U("click", n, () => t.store.open({
								screen: "row",
								table: H(i).company_table_id,
								row: H(o).company.row_id
							})), G(e, n);
						}, g = (e) => {
							n(e, () => H(o).cells[H(r).id], () => H(r));
						};
						q(u, (e) => {
							H(f) ? e(d) : H(m) ? e(p, 1) : H(r).builtin === "company" && H(o).company?.row_id && H(i).company_table_id ? e(h, 2) : e(g, -1);
						}), O(l), G(e, l);
					}, (e) => {
						var n = Yu(), r = P(n), a = I(r);
						O(n), R(() => {
							Y(r, "id", `row-${H(o).id ?? ""}`), K(a, `Open row ${H(o).id ?? ""}`);
						}), U("click", r, () => t.store.open({
							screen: "row",
							table: H(i).id,
							row: H(o).id
						})), G(e, n);
					}), O(l), R((e) => {
						Y(l, "data-key", H(o).id), Y(l, "aria-selected", e);
					}, [() => H(a).selected.includes(H(o).id)]), G(e, l);
				}), O(h), O(u), Ua(u, (e, t) => Io?.(e, t), () => ["PanaTable"]), O(l), R(() => {
					Y(l, "aria-busy", t.store.changing), Y(l, "aria-label", `Rows in ${H(i).name ?? ""}`), Y(u, "aria-label", `Rows in ${H(i).name ?? ""}`), m.disabled = !H(o).items.length || t.store.changing, po(m, !!H(o).items.length && H(a).selected.length === H(o).items.length), m.indeterminate = !!H(a).selected.length && H(a).selected.length < H(o).items.length;
				}), U("change", m, (e) => H(a).selected = e.currentTarget.checked ? H(o).items.map((e) => e.id) : []), G(e, l);
			}), G(e, l);
		}, v = (e) => {
			var a = td();
			J(a, 21, () => H(o).items, (e) => e.id, (e, a) => {
				var o = ed(), s = P(o), d = P(s);
				r(d, () => H(a)), O(s);
				var p = L(s, 2), m = P(p), h = P(m), g = I(P(h), !0);
				O(h);
				var _ = L(h, 2), v = P(_), y = (e) => {
					var t = Qu(), n = I(t, !0);
					R(() => K(n, H(a).company?.name || "No company")), G(e, t);
				};
				q(v, (e) => {
					H(i).kind === "people" && e(y);
				});
				var b = L(v, 2), x = (e) => {
					var t = Qu(), n = I(t, !0);
					R(() => K(n, H(a).cells[H(f).id]?.value)), G(e, t);
				};
				q(b, (e) => {
					H(f) && e(x);
				}), J(L(b, 2), 17, () => H(l), (e) => e.id, (e, t) => {
					var r = $u(), i = P(r), o = L(i);
					n(o, () => H(a).cells[H(t).id], () => H(t)), O(r), R(() => K(i, `${H(t).name ?? ""} · `)), G(e, r);
				}), O(_), O(m);
				var S = L(m, 2), C = (e) => {
					{
						let t = k(() => H(u) ? H(a).cells[H(u).id] : void 0);
						Vs(e, {
							get id() {
								return `row-status-${H(a).id ?? ""}`;
							},
							get cell() {
								return H(t);
							}
						});
					}
				};
				q(S, (e) => {
					H(i).kind === "people" && e(C);
				}), sc(L(S, 2), { name: "arrow-right-01" }), O(p), O(o), R((e, t) => {
					Y(h, "id", `row-${H(a).id ?? ""}`), Y(h, "aria-label", `Open ${e ?? ""}`), Y(h, "aria-describedby", "row-details-" + H(a).id + (H(i).kind === "people" ? " row-status-" + H(a).id : "")), K(g, t), Y(_, "id", `row-details-${H(a).id ?? ""}`);
				}, [() => Xo(H(a), H(c)), () => Xo(H(a), H(c))]), U("click", h, () => t.store.open({
					screen: "row",
					table: H(i).id,
					row: H(a).id
				})), G(e, o);
			}), O(a), R(() => Y(a, "aria-busy", t.store.changing)), G(e, a);
		};
		q(h, (e) => {
			H(g) >= 620 ? e(_) : H(o).items.length && e(v, 1);
		});
		var b = L(h, 2), C = (e) => {
			var t = nd(), n = P(t), r = I(n), i = L(n, 2), s = P(i);
			sc(P(s), { name: "arrow-left-01" }), O(s);
			var c = L(s, 2);
			uo(c);
			var l = L(c, 2), u = I(l), d = L(l, 2);
			sc(P(d), { name: "arrow-right-01" }), O(d), O(i), O(t), Ua(t, (e) => S?.(e)), R(() => {
				Y(t, "data-pages", H(p)), Y(t, "data-page", H(m)), K(r, `${H(a).offset + 1}–${H(a).offset + H(o).items.length} of ${H(o).matching ?? ""}`), s.disabled = !H(a).offset, fo(c, H(m)), Y(c, "max", H(p)), K(u, `of ${H(p) ?? ""}`), d.disabled = !H(o).next;
			}), G(e, t);
		};
		q(b, (e) => {
			H(p) > 1 && e(C);
		}), G(e, d);
	};
	q(De, (e) => {
		t.store.changing && t.store.problem ? e(Oe) : e(ke, -1);
	}), O(fe), R((e, n) => {
		K(ne, H(i).name), K(ie, `${H(i).kind === "companies" ? "Companies" : "People"} · ${e ?? ""}${n ?? ""}`), Y(ge, "aria-expanded", H(a).runOpen && !t.store.running), Y(ge, "aria-controls", H(a).runOpen && !t.store.running ? "run-setup" : void 0), ge.disabled = !!t.store.busy || !!t.store.running;
	}, [() => H(h) ? H(o).matching.toLocaleString() + " of " : "", () => Ns(H(o).total)]), ko("innerWidth", (e) => N(g, e, !0)), U("click", ce, () => t.store.open({
		screen: "new",
		table: H(i).id
	})), U("click", le, () => t.store.open({
		screen: "column",
		table: H(i).id
	})), U("click", ue, () => t.store.open({
		screen: "add",
		table: H(i).id
	})), U("click", ge, () => {
		H(a).runOpen = !H(a).runOpen, H(a).runOpen && (H(a).columnsOpen = !1);
	}), G(e, w), nt();
}
ea(["change", "click"]);
// com.juanelojga.leads/ui/src/App.svelte
var od = W("<div class=\"pana-banner__end\"><button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Try again</button></div>"), sd = W("<div class=\"pana-banner-frame\" tabindex=\"-1\"><div><div class=\"pana-banner__content\"><div> </div></div> <!></div></div>"), cd = W("<div class=\"pana-skeleton\" aria-hidden=\"true\"></div>"), ld = W("<div class=\"loading\" aria-busy=\"true\"></div>"), ud = W("<div><!> <!></div> <!>", 1);
function dd(e, t) {
	tt(t, !0);
	let n = new Fs(t.api), r = k(() => n.route);
	Mo(() => n.watch());
	var i = ud(), a = F(i);
	let o;
	var s = P(a), c = (e) => {
		var t = sd(), r = P(t);
		let i;
		var a = P(r), o = P(a), s = I(o, !0);
		O(a);
		var c = L(a, 2), l = (e) => {
			var t = od();
			U("click", I(t), () => n.refresh()), G(e, t);
		};
		q(c, (e) => {
			n.problem && e(l);
		}), O(r), O(t), R(() => {
			Y(t, "role", n.problem ? "alert" : "status"), i = Ga(r, 1, "pana-banner", null, i, {
				"pana-banner--neutral": !!n.problem,
				"pana-banner--info": !n.problem
			}), Ga(o, 1, Ca(n.problem ? "pana-banner__title" : "pana-banner__description")), K(s, n.problem || n.notice);
		}), G(e, t);
	};
	q(s, (e) => {
		(n.problem || n.notice) && e(c);
	});
	var l = L(s, 2), u = (e) => {
		var t = da(), i = F(t), a = (e) => {
			var t = ld();
			J(t, 20, () => [
				0,
				1,
				2,
				3
			], (e) => e, (e, t) => {
				var n = cd();
				R(() => qa(n, `--pana-skeleton-height: 32px; --pana-skeleton-index: ${t ?? ""}`)), G(e, n);
			}), O(t), R(() => Y(t, "aria-label", `Loading ${H(r).screen ?? ""}`)), G(e, t);
		};
		q(i, (e) => {
			n.problem || e(a);
		}), G(e, t);
	}, d = (e) => {
		zl(e, { get store() {
			return n;
		} });
	}, f = (e) => {
		Al(e, {
			get store() {
				return n;
			},
			get status() {
				return n.treg;
			}
		});
	}, p = (e) => {
		ou(e, { get store() {
			return n;
		} });
	}, m = (e) => {
		yc(e, { get store() {
			return n;
		} });
	}, h = (e) => {
		dl(e, { get store() {
			return n;
		} });
	}, g = (e) => {
		gc(e, { get store() {
			return n;
		} });
	}, _ = (e) => {
		ad(e, { get store() {
			return n;
		} });
	};
	q(l, (e) => {
		n.ready ? H(r).screen === "tables" ? e(d, 1) : H(r).screen === "treg" && n.treg ? e(f, 2) : H(r).screen === "new" ? e(p, 3) : H(r).screen === "add" ? e(m, 4) : H(r).screen === "column" ? e(h, 5) : H(r).screen === "row" && n.row ? e(g, 6) : n.table && e(_, 7) : e(u);
	}), O(a);
	var v = L(a, 2), y = (e) => {
		pl(e, { get decision() {
			return n.decision;
		} });
	};
	q(v, (e) => {
		n.decision && e(y);
	}), R(() => o = Ga(a, 1, "page", null, o, { wide: H(r).screen === "table" })), G(e, i), nt();
}
ea(["click"]);
// com.juanelojga.leads/ui/src/main.ts
function fd(e) {
	let t = document.getElementById("app");
	if (!t) throw Error("#app is missing from index.html");
	return ma(dd, {
		target: t,
		props: { api: ms(e) }
	});
}
export { fd as start };
