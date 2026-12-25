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
var m = 1 << 24, h = 1024, g = 2048, _ = 4096, v = 8192, y = 16384, b = 32768, x = 1 << 25, S = 65536, C = 1 << 19, w = 1 << 20, T = 1 << 25, ee = 1 << 21, te = 1 << 22, E = 1 << 23, ne = 1 << 26, re = Symbol("$state"), ie = Symbol("component"), ae = Symbol("legacy props"), oe = Symbol("attributes"), se = Symbol("class"), ce = Symbol("style"), le = Symbol("text"), ue = Symbol("form reset");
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
var D = !1;
function be(e) {
	D = e;
}
var O;
function xe(e) {
	if (e === null) throw _e(), fe;
	return O = e;
}
function Se() {
	return xe(yn(O));
}
function k(e) {
	if (D) {
		if (yn(O) !== null) throw _e(), fe;
		O = e;
	}
}
function Ce(e = 1) {
	if (D) {
		for (var t = e, n = O; t--;) n = yn(n);
		O = n;
	}
}
function we(e = !0) {
	for (var t = 0, n = O;;) {
		if (On(n) === 8) {
			var r = Rn(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = yn(n);
		e && Fn(n), n = i;
	}
}
function Te(e) {
	if (!e || On(e) !== 8) throw _e(), fe;
	return Rn(e) ?? "";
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
	if (We.length === 0 && !Et) {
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
var Je = ~(g | _ | h);
function Ye(e, t) {
	e.f = e.f & Je | t;
}
function Xe(e) {
	e.f & 512 || e.edges === null ? Ye(e, h) : Ye(e, _);
}
// node_modules/svelte/src/internal/client/context.js
var Ze = null;
function Qe(e) {
	Ze = e;
}
function $e(e, t = !1, n) {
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
function et(e) {
	var t = Ze, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) cr(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, Ze = t.p, tt(e);
}
function tt(e = {}) {
	return i(e, ie, { value: !0 }), e;
}
function nt() {
	return !0;
}
// node_modules/svelte/src/internal/client/custom-renderer/state.js
var rt = null;
// node_modules/svelte/src/internal/client/reactivity/async.js
function it(e, t, n, r) {
	r(t.map(nt() ? ot : ct));
}
function at(e) {
	for (; e.merged !== null;) e = e.merged;
	return e;
}
function ot(e) {
	var t = 2 | g;
	return V !== null && (V.f |= C), {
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
var st = Symbol("obsolete");
function A(e) {
	let t = ot(e);
	return Ur(t), t;
}
function ct(e) {
	let t = ot(e);
	return t.equals = Oe, t;
}
function lt(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) yr(t[n]);
	}
}
function ut(e) {
	var t = V, n = e.parent;
	if (!Fr && n !== null && e.v !== pe && n.f & 24576) return ge(), Xe(e), e.v;
	Vr(n);
	try {
		return lt(e), gi(e);
	} finally {
		Vr(t);
	}
}
function dt(e) {
	var t = e;
	if (ui(t)) {
		var n = Ct?.records, r = n?.get(t);
		r !== void 0 && si(r.deps, r.dv) ? (n.delete(t), Ci(t, r)) : ut(t);
	}
}
function ft(e) {
	var t = St, n = t.get(e);
	if (n !== void 0 || $r !== null && !(e.f & 512) && (n = ri(e), n !== void 0)) return n;
	var r = ei, i = Ct, a = M.get(e), o = a ?? e, s = a === void 0 ? (e.f & ne) !== 0 : a.assigned, c = i.get_record(e);
	return s && !ci((c ?? e).deps, o.wv) ? n = o : c !== void 0 && si(c.deps, c.dv) ? n = c : a === void 0 && !s && e.dv !== null && si(e.deps, e.dv) ? n = e : (ut(e), n = i.records?.get(e) ?? e), e.f & 512 ? t.set(e, n) : $r !== null && ii(e, n, r), n;
}
function pt(e) {
	if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = d), Oi(t), _r(t));
}
function mt(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && ki(t);
}
// node_modules/svelte/src/internal/client/reactivity/batch.js
var ht = null, gt = null, j = null, _t = null, vt = null;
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
var M = null, St = null, Ct = null, wt = null, Tt = new Set(), Et = !1, Dt = null, Ot = null, kt = 0, At = null, jt = 0, Mt = 1, Nt = null, Pt = class e {
	id = Mt++;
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
		gt === null ? ht = gt = this : (gt.next = this, this.prev = gt), gt = this;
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
		if (j = _t = this, this.#r.length > 0) {
			for (let e of this.#r) {
				var t = this.#n.get(e) ?? 0;
				t <= 1 ? this.#n.delete(e) : this.#n.set(e, t - 1);
			}
			this.#r.length = 0;
		}
		if (vt?.derived_cache.clear(), this.started = !0, Nt = this.id, this.#a.size > 0) {
			for (let [e, t] of this.#a) this.#S(e, t);
			this.#a.clear();
		}
		this.activate();
		for (var n = Dt = [], r = [], i = Ot = []; this.#o.length > 0;) {
			kt++ > 1e3 && (this.#w(), It());
			for (let e of this.#f()) try {
				this.#h(e, n, r);
			} catch (t) {
				throw Kt(e, !0), this.#u() || this.discard(), t;
			}
			if (this.#o.length > 0) {
				for (let e of r) this.#o.push(e);
				for (let e of n) this.#o.push(e);
				r.length = 0, n.length = 0;
			}
		}
		if (j = null, i.length > 0) {
			var a = e.ensure();
			for (let e of i) e.f & 1024 || a.schedule(e, _);
		}
		if (Dt = null, Ot = null, this.merge_requests.size > 0) {
			let e = Array.from(this.merge_requests, at).filter((e) => e !== this && e.linked && !e.is_fork).sort((e, t) => e.id - t.id);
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
			for (let e of this.#s) Kt(e);
			return i.length > 0 ? j : null;
		}
		let l = this.#g();
		if (l) return this.#b(r), this.#b(n), l.#v(this), l;
		this.#C(!0), this.#x(this.#e);
		var u = Lt, d = Rt;
		try {
			Lt = !0, Ht(n, Ht(r));
		} finally {
			Lt = u, Rt = d;
		}
		this.#i?.resolve();
		var f = j;
		if (this.#n.size === 0 && (this.#o.length === 0 || f !== null) && this.#w(), f !== null && vt !== null) for (let [e, t] of vt.reverted_values) f.previous.get(e)?.wv !== t.wv && vt.reverted_values.delete(e);
		return f;
	}
	#h(e, t, n) {
		e.f ^= h;
		for (var r = e.first; r !== null;) {
			var i = r.f, a = !!(i & 96);
			if (!(a && i & 1024 || i & 139264 || this.#d(r)) && r.fn !== null) {
				a ? r.f ^= h : i & 4 ? t.push(r) : ui(r) && ki(r);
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
			r !== 0 && (this.#y(n, n.dv === null ? _ : r), Ye(n, h));
		}
	}
	capture(e, t, n, r = !1, i = null) {
		var a = this.previous.get(e), o = Ut(this, e);
		a === void 0 && (a = o?.previous.get(e), a !== void 0 || e.v === pe && e.f & 4194306 || (a = {
			v: e.v,
			wv: e.wv,
			e: (e.f & E) !== 0,
			assigned: (e.f & ne) !== 0
		}), a !== void 0 && this.previous.set(e, a)), Fr ? xt(e) : a !== void 0 && (vt?.reverted_values.set(e, a), vt?.derived_cache.clear());
		var s = {
			v: t,
			wv: n ? e.wv : ai(),
			e: r,
			assigned: !!(e.f & 2),
			async: (e.f & te) !== 0
		};
		this.current.set(e, s), Lt && (Rt ??= new Set()).add(e), M?.set(e, s), n && ti(), St?.delete(e), !this.is_fork && o !== null && o.previous.set(e, s), !this.is_fork && !n && o === null && Wt(e, s), n || (At = null, jt = 0, this.mark(e, g, i), At = null, lr && qt.size > 0 && Jt === 0 && tn());
	}
	deactivate() {
		j = _t = M = St = Ct = null;
	}
	flush() {
		var e = bt(this.previous);
		try {
			if (this.#p(), Tt.size > 0) for (let e of Tt) Tt.delete(e), e.linked && !e.#l && e.#p();
		} finally {
			kt = 0, wt = null, Dt = null, Ot = null, vt = e.parent, this.deactivate();
		}
	}
	discard() {
		this.#x(this.#t);
		for (let e of this.async_deriveds.values()) e.reject(st);
		this.#w(), this.#i?.resolve();
	}
	commit_writes() {}
	increment(e) {}
	decrement(e) {}
	oncommit(e) {
		this.#e.set(e, Bt?.size ? Bt : null);
	}
	ondiscard(e) {
		this.#t.set(e, Bt?.size ? Bt : null);
	}
	#x(e) {
		Fi(() => {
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
		if (j === null) {
			let t = j = new e();
			_t === null && !Et && Ke(() => {
				t.started || t.flush();
			});
		}
		return j;
	}
	activate() {
		j = this, Ct = this, Nt !== this.id && (Nt = null), M = St = null;
	}
	get_record(e) {
		for (var t = this.records?.get(e), n = this.folded.length; t === void 0 && n--;) t = this.folded[n].records?.get(e);
		return t;
	}
	mark(e, t, n = null) {
		var r = e.reactions;
		if (r !== null) {
			var i = nt(), a = r.length;
			if (jt += a, jt > 1e5 && At === null && (At = new Set()), At !== null) {
				if (At.has(e)) return;
				At.add(e);
			}
			for (var o = 0; o < a; o++) {
				var s = r[o], c = s.f;
				if (i || s !== V) {
					var l = (c & g) === 0;
					if (lr && c & 131072) this.is_fork || (l && Ye(s, t), qt.add(s));
					else if (c & 2) {
						l && Ye(s, t);
						var u = s;
						St?.delete(u), this.mark(u, _, n);
					} else if (l) {
						var d = s;
						c & 16 && zt !== null && (Ye(d, t), zt.add(d)), n === null ? this.schedule(d, t) : (Ye(d, t), n.push(d));
					}
				}
			}
		}
	}
	schedule(e, t) {
		if (wt = e, Ct !== null && Ct !== this && e !== B) this.#y(e, e.f & 2097152 ? t : _);
		else {
			if (_t !== this && B === null) {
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
		e.f & 2048 || Ye(e, t), this.#o.push(e);
	}
	#C(e = !1) {
		var t = this.records;
		if (t !== null) {
			this.records = null;
			for (let [r, i] of t) if (!(r.f & 16386)) {
				var n = !!(r.f & 4194304) && pi(i) && !pi(r);
				if (e && !n && (Ci(r, i), r.f & 4194304)) for (let e = ht; e !== null; e = e.next) e !== this && !e.records?.has(r) && e.async_deriveds.get(r)?.reject(st);
				Ti(r);
			}
		}
	}
	#w() {
		if (this.linked) {
			var e = this.prev, t = this.next;
			e === null ? ht = t : e.next = t, t === null ? gt = e : t.prev = e, this.linked = !1, this.#C();
		}
	}
};
function Ft(e) {
	var t = Et, n = Ct === j ? null : Ct;
	Et = !0;
	try {
		var r;
		for (e && (Ft(), r = e());;) {
			if (qe(), j === null) return r;
			j.flush();
		}
	} finally {
		Et = t, Ct = n;
	}
}
function It() {
	try {
		Pe();
	} catch (e) {
		tr(e, wt);
	}
}
var Lt = !1, Rt = null, zt = null, Bt = null;
function Vt(e) {
	if ((e.f & 32772) != 4) return !1;
	for (var t = e.b; t !== null; t = t.parent) if (t.is_pending) return t.defer_effect(e), !0;
	return !1;
}
function Ht(e, t = null) {
	var n = e.length;
	if (n === 0) return t;
	for (var r = 0; r < n;) {
		var i = e[r++];
		if (!(i.f & 24576) && !j?.is_skipped(i) && !Vt(i) && ui(i)) {
			zt = new Set();
			var a = Jr;
			if (ki(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && xr(i), zt?.size > 0) {
				var o = vt;
				t !== null && bt(t);
				var s = Bt;
				Bt = new Map(t);
				try {
					for (let e of zt) {
						if (e.f & 24576 || j?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) zt.has(n) && (zt.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || j?.is_skipped(n) || ki(n);
						}
					}
				} finally {
					Bt = s, zt?.clear(), vt = o;
				}
			}
			if (Jr !== a && j !== null && Rt !== null) for (let e of Rt) {
				var c = j.current.get(e);
				c !== void 0 && c.wv > a && (t ??= new Map()).set(e, c);
			}
		}
		Rt?.clear();
	}
	return zt = null, t;
}
function Ut(e, t) {
	for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t));) n = n.next;
	return n;
}
function Wt(e, t) {
	ti(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | E : e.f & ~E, e.f & 2 && (e.f |= ne, Xe(e));
}
function Gt(e) {
	var t = M, n = St, r = Ct;
	M = St = Ct = null;
	try {
		e();
	} finally {
		M = t, St = n, Ct = r;
	}
}
function Kt(e, t = !1) {
	if (!(!t && e.f & 32 && e.f & 1024)) {
		Ye(e, h);
		for (var n = e.first; n !== null;) Kt(n, t), n = n.next;
	}
}
// node_modules/svelte/src/internal/client/dev/tracing.js
var qt = new Set(), Jt = 0;
function Yt(e, t) {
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
	let n = Yt(e, t);
	return Ur(n), n;
}
function Xt(e, t = !1, n = !0) {
	let r = Yt(e);
	return t || (r.equals = Oe), r;
}
function Zt(e) {
	B !== null && (!zr || B.f & 131072) && nt() && B.f & 4325394 && (Hr === null || !Hr.has(e)) && ze();
}
function P(e, t, n = !1) {
	return Zt(e), Qt(e, t, n);
}
function Qt(e, t, n = !1) {
	return en(e, n ? cn(t) : t, Ot);
}
function $t(e, t) {
	return Zt(e), en(e, t, Ot);
}
function en(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = M?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = Pt.ensure();
		(e.f & 67110914) == 2050 && ut(e), a.capture(e, t, r, !1, n), nt() && V !== null && V.f & 1024 && !(V.f & 96) && (Kr === null ? qr([e]) : Kr.push(e));
	} else Fr && xt(e);
	return t;
}
function tn() {
	Gt(nn);
}
function nn() {
	for (let e of qt) {
		e.f & 1024 && Ye(e, _);
		let t;
		try {
			t = ui(e);
		} catch {
			t = !0;
		}
		t && ki(e);
	}
	qt.clear();
}
function rn(e, t = 1) {
	var n = U(e), r = t === 1 ? n++ : n--;
	return $t(e, n), r;
}
function an(e) {
	Qt(e, e.v + 1);
}
function on(e) {
	return (M?.get(e) ?? e).v;
}
function sn(e) {
	return ((Fr && e.wv <= Ir ? vt?.reverted_values.get(e) : void 0) ?? M?.get(e) ?? e).v;
}
function cn(t) {
	if (typeof t != "object" || !t || re in t || ie in t) return t;
	let n = l(t);
	if (n !== s && n !== c) return t;
	var r = new Map(), i = e(t), o = N(0), u = null, d = Xr, f = (e) => {
		if (Xr === d) return e();
		var t = B, n = Xr;
		Br(null), Zr(d);
		var r = e();
		return Br(t), Zr(n), r;
	};
	i && r.set("length", N(t.length, u));
	var p = (e, t) => f(() => {
		var e = t?.writable ? t.value : pe, n = N(e, u);
		try {
			n.v = cn(e);
		} catch {}
		return n;
	});
	return new Proxy(t, {
		defineProperty(e, t, n) {
			"value" in n && n.configurable !== !1 && n.enumerable !== !1 && n.writable !== !1 || Le(), Zt(o);
			var i = r.get(t);
			return i === void 0 ? f(() => {
				var e = N(n.value, u);
				return r.set(t, e), e;
			}) : Qt(i, n.value, !0), !0;
		},
		deleteProperty(e, t) {
			Zt(o);
			var n = r.get(t);
			return n === void 0 && t in e && (n = p(t, a(e, t)), r.set(t, n)), n !== void 0 && (Qt(n, pe), an(o)), !0;
		},
		get(e, n, i) {
			if (n === re) return t;
			var o = r.get(n), s = n in e;
			if (o === void 0 && (!s || a(e, n)?.writable) && (o = f(() => N(cn(s ? e[n] : pe), u)), r.set(n, o)), o !== void 0) {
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
			return n !== void 0 || (V !== null || B !== null) && (!i || a(e, t)?.writable) ? (n === void 0 && (n = f(() => N(i ? cn(e[t]) : pe, u)), r.set(t, n)), U(n) !== pe) : i;
		},
		set(e, t, n, s) {
			Zt(o);
			var c = r.get(t), l = t in e;
			if (i && t === "length") for (var u = n; u < on(c); u += 1) {
				var d = r.get(u + "");
				d === void 0 && u in e && (d = p(u + "", a(e, u)), r.set(u + "", d)), d !== void 0 && Qt(d, pe);
			}
			var m = a(e, t);
			if (c === void 0) (!l || m?.writable) && (c = p(t, m), Qt(c, cn(n)), r.set(t, c));
			else {
				l = on(c) !== pe;
				var h = f(() => cn(n));
				Qt(c, h);
			}
			if (m?.set && m.set.call(s, n), !l) {
				if (i && typeof t == "string") {
					var g = r.get("length"), _ = Number(t);
					Number.isInteger(_) && _ >= on(g) && Qt(g, _ + 1);
				}
				an(o);
			}
			return !0;
		},
		ownKeys(e) {
			U(o);
			var t = Reflect.ownKeys(e).filter((e) => {
				var t = r.get(e);
				return t === void 0 || sn(t) !== pe;
			});
			for (var [n, i] of r) sn(i) !== pe && !(n in e) && t.push(n);
			return t;
		},
		setPrototypeOf() {
			Re();
		}
	});
}
function ln(e) {
	try {
		if (typeof e == "object" && e && re in e) return e[re];
	} catch {}
	return e;
}
function un(e, t) {
	return Object.is(ln(e), ln(t));
}
// node_modules/svelte/src/internal/client/dom/operations.js
var dn, fn = Fe, pn = Fe;
function mn() {
	if (dn === void 0) {
		dn = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		fn = a(t, "firstChild").get, pn = a(t, "nextSibling").get, u(e) && (e[se] = void 0, e[oe] = null, e[ce] = void 0, e.__e = void 0), u(n) && (n[le] = void 0);
	}
}
function hn(e) {
	return document.createTextNode(e);
}
function gn() {
	return document.createTextNode("");
}
function _n() {
	return document.createTextNode("");
}
function vn(e) {
	return fn.call(e);
}
function yn(e) {
	return pn.call(e);
}
function F(e, t) {
	if (!D) return vn(e);
	var n = vn(O);
	if (n === null) n = Mn(O, gn());
	else if (t && On(n) !== 3) {
		var r = gn();
		return Nn(n, r), xe(r), r;
	}
	return t && En(n), xe(n), n;
}
function I(e, t = !1) {
	if (!D) {
		var n = vn(e);
		return Dn(n) && Rn(n) === "" ? yn(n) : n;
	}
	if (t) {
		if (On(O) !== 3) {
			var r = gn();
			return O && Nn(O, r), xe(r), r;
		}
		En(O);
	}
	return O;
}
function L(e, t = !1) {
	if (!D) return vn(e);
	var n = F(e, t);
	return k(e), n;
}
function R(e, t = 1, n = !1) {
	let r = D ? O : e;
	for (var i; t--;) i = r, r = yn(r);
	if (!D) return r;
	if (n) {
		if (On(r) !== 3) {
			var a = gn();
			return r === null ? i && Pn(i, a) : Nn(r, a), xe(a), a;
		}
		En(r);
	}
	return xe(r), r;
}
function bn(e) {
	e.textContent = "";
}
function xn() {
	return Bt !== null && (V.f & b) !== 0;
}
function Sn(e, t, n) {
	return t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function Cn() {
	return document.createDocumentFragment();
}
function wn(e = "") {
	return document.createComment(e);
}
function Tn(e, t, n = "") {
	if (t.startsWith("xlink:")) e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
	else return e.setAttribute(t, n);
}
function En(e) {
	if (e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && On(t) === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function Dn(e) {
	return e instanceof Comment;
}
function On(e) {
	if (e != null) return e.nodeType;
}
function kn(e) {
	return e.nodeName;
}
function An(e) {
	return e.lastChild;
}
function jn(e) {
	return e.parentNode;
}
function Mn(e, t) {
	return e.appendChild(t);
}
function Nn(e, t) {
	e.before(t);
}
function Pn(e, t) {
	e.after(t);
}
function Fn(e) {
	e.remove();
}
function In(e, t) {
	return e.removeChild(t);
}
function Ln(e, t) {
	e.nodeValue = t;
}
function Rn(e) {
	return e.nodeValue;
}
function zn(e, t) {
	e.value = t ?? "";
}
function Bn(e, t) {
	e.checked = t;
}
function Vn(e, t) {
	let n = e.value;
	e.defaultValue = t, e.value = n;
}
function Hn(e, t) {
	let n = e.checked;
	e.defaultChecked = t, e.checked = n;
}
function Un(e, t) {
	return e.getAttribute(t);
}
function Wn(e, t) {
	e.removeAttribute(t);
}
function Gn(e, t) {
	return e.hasAttribute(t);
}
function Kn(e, t) {
	e.innerHTML = t;
}
function qn(e, t) {
	return document.importNode(e, t);
}
function Jn(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function Yn(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
function Xn(e, t, n, r) {
	e.style.setProperty(t, n, r);
}
function Zn(e, t) {
	e.style.removeProperty(t);
}
function Qn(e, t) {
	e.style.cssText = t;
}
function $n(e, t, n) {
	e.classList.toggle(t, n);
}
// node_modules/svelte/src/internal/client/error-handling.js
function er(e) {
	var t = V;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	tr(e, t);
}
function tr(e, t) {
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
function nr(e) {
	V === null && (B === null && Ne(e), Me()), Fr && je(e);
}
function rr(e, t) {
	var n = t.last;
	n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function ir(e, t) {
	var n = V;
	n !== null && n.f & 8192 && (e |= v);
	var r = {
		ctx: Ze,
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
		r: rt
	}, i = r;
	if (e & 4) Dt === null ? Pt.ensure().schedule(r, g) : Dt.push(r);
	else if (t !== null) {
		try {
			ki(r);
		} catch (e) {
			throw yr(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= S));
	}
	if (i !== null && (i.parent = n, n !== null && rr(i, n), B !== null && B.f & 2 && !(e & 64))) {
		var a = B;
		(a.effects ??= []).push(i);
	}
	return r;
}
function ar() {
	return B !== null && !zr;
}
function or(e) {
	let t = ir(8, null);
	return Ye(t, h), t.teardown = e, t;
}
function sr(e) {
	nr("$effect");
	var t = V.f;
	if (!B && t & 32 && Ze !== null && !Ze.i) {
		var n = Ze;
		(n.e ??= []).push(e);
	} else return cr(e);
}
function cr(e) {
	return ir(4 | w, e);
}
var lr = !1;
function ur(e) {
	Pt.ensure();
	let t = ir(64 | C, e);
	return (e = {}) => new Promise((n) => {
		e.outro ? Sr(t, () => {
			yr(t), n(void 0);
		}) : (yr(t), n(void 0));
	});
}
function dr(e) {
	return ir(4, e);
}
function fr(e, t = 0) {
	return ir(8 | t, e);
}
function z(e, t = [], n = [], r = []) {
	it(r, t, n, (t) => {
		ir(8, () => {
			e(...t.map(U));
		});
	});
}
function pr(e, t = 0) {
	return ir(16 | t, e);
}
function mr(e, t = 0) {
	return ir(m | t, e);
}
function hr(e) {
	return ir(32 | C, e);
}
function gr(e) {
	var t = e.teardown;
	if (t !== null) {
		let n = Fr, r = Ir, i = vt, a = B;
		Lr(!0), Br(null);
		try {
			t.call(null);
		} catch (t) {
			tr(t, e.parent);
		} finally {
			Lr(n, r), yt(i), Br(a);
		}
	}
}
function _r(e, t = !1) {
	var n = e.first;
	for (e.first = e.last = null; n !== null;) {
		var r = n.next;
		n.f & 64 ? n.parent = null : yr(n, t), n = r;
	}
}
function vr(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 32 || yr(t), t = n;
	}
}
function yr(e, t = !0) {
	var n = !1;
	try {
		(t || e.f & 262144) && e.nodes !== null && e.nodes.end !== null && (br(e.nodes.start, e.nodes.end), n = !0), e.f |= x, _r(e, t && !n), Oi(e);
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) e.stop();
		gr(e);
	} finally {}
	e.f ^= x, e.f |= y;
	var i = e.parent;
	i !== null && i.first !== null && xr(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function br(e, t) {
	for (; e !== null;) {
		var n = e === t ? null : yn(e);
		Fn(e), e = n;
	}
}
function xr(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function Sr(e, t, n = !0) {
	var r = [];
	e.f |= 256, Cr(e, r, !0);
	var i = () => {
		n && yr(e), t && t();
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
function Cr(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= v;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 64)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				Cr(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function wr(e) {
	e.f &= -257, Tr(e, !0);
}
function Tr(e, t) {
	if (!(e.f & 256) && e.f & 8192) {
		e.f ^= v, e.f & 1024 || Pt.ensure().schedule(e, _);
		for (var n = e.first; n !== null;) {
			var r = n.next, i = !!(n.f & 65536) || !!(n.f & 32);
			Tr(n, i ? t : !1), n = r;
		}
		var a = e.nodes && e.nodes.t;
		if (a !== null) for (let e of a) (e.is_global || t) && e.in();
	}
}
function Er(e, t) {
	if (e.nodes) try {
		for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
			var i = n === r ? null : yn(n);
			Mn(t, n), n = i;
		}
	} finally {}
}
// node_modules/svelte/src/internal/client/legacy.js
var Dr = null;
// node_modules/svelte/src/internal/client/dom/elements/misc.js
function Or(e, t) {
	if (t) {
		let t = document.body;
		e.autofocus = !0, Ke(() => {
			document.activeElement === t && e.focus();
		});
	}
}
function kr(e) {
	D && vn(e) !== null && bn(e);
}
var Ar = !1;
function jr() {
	Ar || (Ar = !0, Jn(document, "reset", (e) => {
		Promise.resolve().then(() => {
			if (!e.defaultPrevented) for (let t of e.target.elements) t[ue]?.();
		});
	}, { capture: !0 }));
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function Mr(e, t, n, r = !0) {
	r && n();
	for (var i of t) e.addEventListener(i, n);
	or(() => {
		for (var r of t) e.removeEventListener(r, n);
	});
}
function Nr(e) {
	var t = B, n = V;
	Br(null), Vr(null);
	try {
		return e();
	} finally {
		Br(t), Vr(n);
	}
}
function Pr(e, t, n, r = n) {
	e.addEventListener(t, () => Nr(n));
	let i = e[ue];
	e[ue] = i ? () => {
		i(), r(!0);
	} : () => r(!0), jr();
}
// node_modules/svelte/src/internal/client/runtime.js
var Fr = !1, Ir = 0;
function Lr(e, t = Jr) {
	Fr = e, Ir = t;
}
var Rr = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, B = null, zr = !1;
function Br(e) {
	B = e;
}
var V = null;
function Vr(e) {
	V = e;
}
var Hr = null;
function Ur(e) {
	B !== null && (B.f & 2097152 || B.f & 2) && (Hr ??= new Set()).add(e);
}
var H = null, Wr = 0, Gr = null, Kr = null;
function qr(e) {
	Kr = e;
}
var Jr = 1, Yr = 0, Xr = Yr;
function Zr(e) {
	Xr = e;
}
var Qr = 0, $r = null, ei = 0;
function ti() {
	Qr !== 0 && ($r?.clear(), ei++);
}
function ni() {
	Qr = 0, $r = null;
}
function ri(e) {
	if ($r !== null) {
		var t = $r.get(e);
		if (t && t.entry.wv === t.wv) return t.entry;
	}
}
function ii(e, t, n) {
	$r !== null && n === ei && $r.set(e, {
		entry: t,
		wv: t.wv
	});
}
function ai(e = !1) {
	return e || ti(), ++Jr;
}
function oi(e) {
	return M === null ? (dt(e), e.wv) : e.f & 2 ? ft(e).wv : (M.get(e) ?? e).wv;
}
function si(e, t) {
	if (e !== null) {
		Qr !== 0 && M !== null && (Qr += t.length, Qr > 1e5 && ($r ??= new Map()));
		for (var n = 0; n < t.length; n++) if (oi(e[n]) !== t[n]) return !1;
	}
	return !0;
}
function ci(e, t, n = null) {
	if (e !== null) for (var r = 0; r < e.length; r++) {
		var i = e[r];
		if (i.f & 2) {
			var a = i;
			if (M === null ? dt(i) : a = ft(i), a.wv > t) {
				if (a === i ? i.f & 67108864 : !("dv" in a)) return !0;
				if (n === null) n = new Set();
				else if (n.has(a)) continue;
				if (ci(a.deps, t, n)) return !0;
				n.add(a);
			}
		} else if (oi(i) > t) return !0;
	}
	return !1;
}
function li(e) {
	return !!(e.f & 4194320) && Ct?.get_record(e) || e;
}
function ui(e) {
	var t = e.f;
	if (!(t & 6144)) return !1;
	if (t & 67108864) {
		if (ci(e.deps, e.wv)) return !0;
	} else if (t & 2048) return !0;
	else {
		var n = li(e), r = n.deps, i = n.dv;
		if (i === null) return !0;
		if (M === null) {
			var a = Qr !== 0, o = ei;
			if (a && (Qr += i.length, Qr > 1e5 && ($r ??= new Map(), !(t & 512) && $r.get(e) === null))) return !1;
			for (var s = 0, c = i.length; s < c; s++) {
				var l = r[s];
				if (dt(l), l.wv !== i[s]) return !0;
			}
			a && (t & 514) == 2 && o === ei && $r?.set(e, null);
		} else if (!si(r, i)) return !0;
	}
	return t & 512 && Ye(e, h), !1;
}
function di(e, t, n) {
	var r = e.reactions;
	if (r !== null && !(Hr !== null && Hr.has(e))) for (var i = 0; i < r.length; i++) {
		var a = r[i];
		if (a.f & 2) {
			var o = a;
			if (n ??= new Set(), n.has(o)) continue;
			n.add(o), di(o, t, n);
		} else t === a && j.schedule(t, n === void 0 ? g : _);
	}
}
var fi = null;
function pi({ deps: e, dv: t }) {
	return t === null || t.some((t, n) => e[n].wv !== t);
}
function mi(e, t) {
	return e !== null && !e.is_fork && !t.is_fork && t.id < e.id && (M === null || t.previous.size === 0 || e.folded.includes(t));
}
function hi(e) {
	return !(e & 4194304) && (e & 32784) != 32784 ? !1 : Ct !== null && Ct === j;
}
function gi(e) {
	var t = H, n = Wr, r = Gr, i = Kr, a = B, o = Hr, s = Ze, c = zr, l = Xr, u = e.f;
	H = null, Wr = 0, Gr = null, Kr = null, B = u & 96 ? null : e, Hr = null, Qe(e.ctx), zr = !1, Xr = ++Yr;
	var d = fi;
	fi = null;
	try {
		e.f |= ee;
		var f = (0, e.fn)();
		if (e.f |= b, _i(e, u, f, !1), nt() && Kr !== null && !zr && (H !== null || Wr > 0) && !(e.f & 6146)) for (var p = 0; p < Kr.length; p++) di(Kr[p], e);
		if (a !== null && a !== e) {
			if (Yr++, a.deps !== null) for (let e = 0; e < n; e += 1) a.deps[e].rv = Yr;
			if (t !== null) for (let e of t) e.rv = Yr;
			Kr !== null && (i === null ? i = Kr : i.push(...Kr));
		}
		return f;
	} catch (t) {
		var m = t;
		try {
			m = er(t);
		} finally {
			_i(e, u, m, m === t);
		}
		return m;
	} finally {
		fi?.signal, e.f ^= ee, H = t, Wr = n, Gr = r, Kr = i, B = a, Hr = o, Qe(s), zr = c, Xr = l, fi = d;
	}
}
function _i(e, t, n, r) {
	var i = e.deps, a = Wr + (H === null ? 0 : H.length), o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && Fr) {
			for (var s = 0, c = 0; c < a; c++) {
				var l = c < Wr ? i[c] : H[c - Wr];
				s = Math.max(s, Pi(l));
			}
			Rr = {
				v: n,
				wv: s,
				e: r,
				assigned: (t & ne) !== 0
			};
		} else if (t & 2 && M === null && ht !== null && ht.next !== null && bi(e, t), H === null && M === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
			for (var u = 0; u < a; u++) o[u] = i[u].wv;
			o.length !== a && (o.length = a), t & 2 && vi(e, n, r);
		} else yi(e, t, a, n, r);
	}
}
function vi(e, t, n) {
	var r = e.f & ~ne;
	(n || r & 8388608 || !e.equals(t)) && (e.v = t, e.wv = ai(!0), r = n ? r | E : r & ~E), e.f = r, Xe(e);
}
function yi(e, t, r, i, a) {
	var o = hi(t);
	if (M !== null && t & 2) {
		var s = M.get(e);
		s !== void 0 && s.wv !== e.wv && (o = !0);
	}
	var c = e.deps, l = c;
	(H !== null || Wr !== c?.length) && (l = Wr === 0 ? H : c.slice(0, Wr).concat(H ?? []));
	for (var u = !o && M === null && e.dv !== null ? e.dv : [], d = 0; d < r; d++) {
		var f = l[d];
		u[d] = xi(f), M !== null && t & 2 && (u[d] !== f.wv || (f.f & 1026) == 2) && (o = !0);
	}
	u.length !== r && (u.length = r), !o && M !== null && t & 2 && bi(e, t);
	var p = o || wi(e), m = ar() && !!(e.f & 512), h = e.edges;
	if (o && h !== null) {
		if (H !== null) {
			e.edges = h = h.slice();
			for (f of H) n.call(h, f) || (h.push(f), m && (f.reactions ??= []).push(e));
		}
	} else if (!p && h === c) {
		if (h !== null) for (d = Wr; d < h.length; d++) Di(e, h[d]);
		if (m && H !== null) for (f of H) (f.reactions ??= []).push(e);
		e.edges = l;
	} else {
		var g = new Set(l);
		if (p) for (var _ = ht; _ !== null; _ = _.next) for (f of _.records?.get(e)?.deps ?? []) g.add(f);
		var v = p ? Array.from(g) : l;
		for (f of h ?? []) g.delete(f) || Di(e, f);
		if (m) for (f of g) (f.reactions ??= []).push(e);
		e.edges = v;
	}
	if (o) {
		var y = Ct;
		(y.records ??= new Map()).set(e, t & 2 ? {
			deps: l,
			dv: u,
			v: i,
			e: a,
			wv: Si(e, y, i, a),
			ac: fi
		} : {
			deps: l,
			dv: u,
			ac: fi
		});
	} else e.deps = l, e.dv = u, t & 2 && (vi(e, i, a), Ct?.records?.delete(e));
}
function bi(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) {
		for (var r, i = null, a = i !== null && j !== null && j.is_fork && !i.signal.aborted, o = ht; o !== null; o = o.next) o !== Ct && !o.records?.has(e) && (i === null || a || mi(j, o)) && (r ??= {
			deps: e.deps,
			dv: n.slice(),
			v: e.v,
			wv: e.wv,
			e: (t & E) !== 0
		}, (o.records ??= new Map()).set(e, r));
		a && r !== void 0 && (r.ac = i, e.ac = null);
	}
}
function xi(e) {
	if (M === null) return e.wv;
	if (e.f & 2) {
		var t = St.get(e);
		return t === void 0 ? Gr?.get(e) ?? -1 : t.wv;
	}
	return (M.get(e) ?? e).wv;
}
function Si(e, t, n, r) {
	if (!r) {
		var i = t.get_record(e);
		if (i !== void 0 && !i.e && e.equals.call(i, n)) return i.wv;
		if (!(e.f & 8388608) && e.equals(n)) return e.wv;
	}
	return ai(!0);
}
function Ci(e, t) {
	if (e.deps = t.deps, e.dv = e.f & 2 ? t.dv.slice() : t.dv, e.f & 2) {
		var n = e;
		n.v = t.v, n.wv = t.wv, n.f = (t.e ? n.f | E : n.f & ~E) & ~ne, Xe(n);
	}
	e.ac = t.ac ?? null, t.ac = null;
}
function wi(e) {
	for (var t = ht; t !== null; t = t.next) if (t.records?.has(e)) return !0;
	return !1;
}
function Ti(e) {
	var t = e.edges, r = e.deps;
	if (!(t === r || wi(e))) {
		for (var i of t) r !== null && n.call(r, i) || Di(e, i);
		e.edges = r;
	}
}
function Ei(e, t) {
	var r = e.reactions ??= [];
	n.call(r, t) || r.push(t);
}
function Di(e, r) {
	let i = r.reactions;
	if (i !== null) {
		var a = t.call(i, e);
		if (a !== -1) {
			var o = i.length - 1;
			o === 0 ? i = r.reactions = null : (i[a] = i[o], i.pop());
		}
	}
	if (i === null && r.f & 2 && (H === null || !n.call(H, r))) {
		var s = r;
		s.f & 512 && (s.f ^= 512, St?.delete(s)), s.v !== pe && Xe(s), pt(s), Oi(s);
	}
}
function Oi(e) {
	var t = e.edges;
	if (t !== null) for (var n = 0; n < t.length; n++) Di(e, t[n]);
}
function ki(e) {
	var t = e.f;
	if (!(t & 16384)) {
		Ye(e, h);
		var n = V;
		V = e;
		try {
			t & 16777232 ? vr(e) : _r(e), gr(e);
			var r = gi(e);
			e.teardown = typeof r == "function" ? r : null, e.wv = Jr;
		} finally {
			V = n;
		}
	}
}
async function Ai() {
	await Promise.resolve(), Ft();
}
function U(e) {
	var t = e.f, r = !!(t & 2), i = !1;
	Dr?.add(e);
	var a = null;
	if (B !== null && !zr && !(V !== null && V.f & 16384) && (Hr === null || !Hr.has(e))) {
		i = r && !(e.f & 512) && !!(B.f & 512);
		var o = B.deps;
		if (B.f & 2097152) e.rv < Yr && (e.rv = Yr, H === null && o !== null && o[Wr] === e ? Wr++ : H === null ? H = [e] : H.push(e));
		else {
			a = B;
			var s = B.edges;
			s !== null && n.call(s, e) || (B.edges = s === null ? [e] : [...s, e]), Ei(e, B);
		}
	}
	if (Fr) {
		var c = Ni(e);
		if (c !== void 0) {
			if (c.e) throw c.v;
			return c.v;
		}
	}
	var l;
	if (r) {
		var u = e, d = (u.f & b) === 0;
		if (i && (u.f |= 512), !(t & 512) && !d && Qr === 0) {
			Qr = 1;
			try {
				M === null ? dt(u) : l = ft(u);
			} finally {
				ni();
			}
		} else M === null ? dt(u) : l = ft(u);
		if (l !== void 0 && !(u.f & 512) && B !== null && !zr && B.f & 2097152) {
			var f = (Gr ??= new Map()).get(u);
			Gr.set(u, f === void 0 || f === l.wv ? l.wv : -1);
		}
		i && !d && (mt(u), Mi(u));
	} else M !== null && (l = M.get(e));
	if (a !== null && ji(a, e, l === void 0 ? e.wv : l.wv), l !== void 0 && l !== e) {
		if (l.e) throw l.v;
		return l.v;
	}
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function ji(e, t, r) {
	var i = li(e), a = i.deps;
	i.dv === null || a !== null && n.call(a, t) || (i.deps = a === null ? [t] : [...a, t], i.dv.push(r));
}
function Mi(e) {
	if (e.f |= 512, e.edges !== null) for (let t of e.edges) Ei(t, e), t.f & 2 && !(t.f & 512) && (mt(t), Mi(t));
}
function Ni(e) {
	var t = e.wv > Ir ? void 0 : vt?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (vt ?? bt()).derived_cache, i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? M?.get(n), o = a === void 0 ? (n.f & ne) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
	a ??= {
		v: n.v,
		wv: n.wv,
		e: (n.f & E) !== 0,
		assigned: (n.f & ne) !== 0
	};
	for (var d = 0; l && d < u; d++) {
		var f = Pi(c[d]);
		l = s === null ? f <= a.wv : f === s[d];
	}
	return l ? i = a : (ut(n), i = Rr, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function Pi(e) {
	return (Ni(e) ?? M?.get(e) ?? e).wv;
}
function Fi(e) {
	var t = zr;
	try {
		return zr = !0, e();
	} finally {
		zr = t;
	}
}
function Ii(e) {
	if (!(typeof e != "object" || !e || e instanceof EventTarget)) {
		if (re in e) Li(e);
		else if (!Array.isArray(e)) for (let t in e) {
			let n = e[t];
			typeof n == "object" && n && re in n && Li(n);
		}
	}
}
function Li(e, t = new Set()) {
	if (typeof e == "object" && e && !(e instanceof EventTarget) && !t.has(e)) {
		t.add(e), e instanceof Date && e.getTime();
		for (let n in e) try {
			Li(e[n], t);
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
function Ri(e) {
	return e.endsWith("capture") && e !== "gotpointercapture" && e !== "lostpointercapture";
}
var zi = [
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
function Bi(e) {
	return zi.includes(e);
}
var Vi = "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split("."), Hi = {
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
function Ui(e) {
	return e = e.toLowerCase(), Hi[e] ?? e;
}
[...Vi];
var Wi = ["touchstart", "touchmove"];
function Gi(e) {
	return Wi.includes(e);
}
// node_modules/svelte/src/internal/client/dom/elements/events.js
var Ki = Symbol("events"), qi = Symbol("propagation stopped at"), Ji = new Set(), Yi = new Set();
function Xi(e, t, n, r = {}) {
	var i = rt != null;
	function a(...e) {
		if (i) return Nr(() => n?.apply(this, e));
		var a = e[0];
		if (r.capture || ra.call(t, a), r.capture || a[qi] !== t) return Nr(() => n?.call(this, a));
	}
	return Jn(t, e, a, r), a;
}
function Zi(e, t, n, r, i) {
	var a = {
		capture: r,
		passive: i
	}, o = Xi(e, t, n, a);
	rt == null && (t === document.body || t === window || t === document || t instanceof HTMLMediaElement) && or(() => {
		Yn(t, e, o, a);
	});
}
function W(e, t, n) {
	(t[Ki] ??= {})[e] = n;
}
function Qi(e) {
	for (var t = 0; t < e.length; t++) Ji.add(e[t]);
	for (var n of Yi) n(e);
}
var $i = new Map();
function ea(e) {
	var t = new Set(), n = (n) => {
		for (var r = 0; r < n.length; r++) {
			var i = n[r];
			if (!t.has(i)) {
				t.add(i);
				var a = Gi(i);
				for (let t of [e, document]) {
					var o = $i.get(t);
					o === void 0 && (o = new Map(), $i.set(t, o));
					var s = o.get(i);
					s === void 0 ? (t.addEventListener(i, ra, { passive: a }), o.set(i, 1)) : o.set(i, s + 1);
				}
			}
		}
	};
	return n(r(Ji)), Yi.add(n), () => {
		for (var r of t) for (let t of [e, document]) {
			var i = $i.get(t), a = i.get(r);
			--a == 0 ? (t.removeEventListener(r, ra), i.delete(r), i.size === 0 && $i.delete(t)) : i.set(r, a);
		}
		Yi.delete(n);
	};
}
var ta = null, na = !1;
function ra(e) {
	var t = this, n = e.cancelBubble;
	if (!(n && e[qi] === t)) {
		n || delete e[qi];
		var r = t.ownerDocument, a = e.type, o = e.composedPath?.() || [], s = o[0] || e.target;
		ta = e, na || (na = !0, setTimeout(() => {
			na = !1, ta = null;
		}));
		var c = 0, l = ta === e && e[Ki];
		if (l) {
			var u = o.indexOf(l);
			if (u !== -1 && (t === document || t === window)) {
				e[Ki] = t;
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
			Br(null), Vr(null);
			try {
				for (var m, h = []; s !== null && s !== t;) {
					try {
						var g = s[Ki]?.[a];
						g == null || s.disabled && e.target !== s || g.call(s, e);
					} catch (e) {
						m ? h.push(e) : m = e;
					}
					if (e.cancelBubble) {
						n || (e[qi] = t);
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
				s = null, e[Ki] = t, delete e.currentTarget, Br(f), Vr(p);
			}
		}
	}
}
// node_modules/svelte/src/internal/client/dom/reconciler.js
var ia = globalThis?.window?.trustedTypes && globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
function aa(e) {
	return ia?.createHTML(e) ?? e;
}
function oa(e) {
	var t = Sn("template");
	return Kn(t, aa(e.replaceAll("<!>", "<!---->"))), t.content;
}
// node_modules/svelte/src/internal/client/dom/template.js
function sa(e, t) {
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
		if (D) return sa(O, null), O;
		r === void 0 && (r = oa(i ? e : "<!>" + e), n || (r = vn(r)));
		var t = qn(r, !0);
		return n ? sa(vn(t), An(t)) : sa(t, t), t;
	};
}
function ca(e = "") {
	if (!D) {
		var t = hn(e + "");
		return sa(t, t), t;
	}
	var n = O;
	return On(n) === 3 ? En(n) : (Nn(n, n = gn()), xe(n)), sa(n, n), n;
}
function la() {
	if (D) return sa(O, null), O;
	var e = Cn(), t = wn(""), n = _n();
	return Mn(e, t), Mn(e, n), sa(t, n), e;
}
function K(e, t) {
	if (D) {
		var n = V;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = O), Se();
	} else e !== null && Nn(e, t);
}
// node_modules/svelte/src/internal/client/dom/blocks/boundary.js
var ua = S | C, da = class {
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
		}, this.parent = V.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = pr(() => {
			if (D) {
				let e = Te(this.#t);
				if (Se(), e.startsWith("[?")) {
					let t = JSON.parse(e.slice(2));
					this.#d(t);
				} else this.#u();
			} else this.#m();
		}, ua), D && (this.#e = O);
	}
	#u() {
		var e = D;
		try {
			this.#a = hr(() => this.#r(this.#e));
		} catch (t) {
			e && be(!0), this.error(t);
		}
	}
	#d(e) {
		let t = this.#n.failed, { reset: n, invoke_onerror: r } = this.#f(e);
		Ke(r), t && (this.#s = hr(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? ye() : (t = !0, n && Be(), this.#s !== null && Sr(this.#s, () => {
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
					tr(e, this.#i && this.#i.parent);
				}
			}
		};
	}
	#p() {
		return (this.#i.f & (y | x)) !== 0;
	}
	#m() {
		try {
			this.local_pending_count = 0, this.#a = hr(() => {
				this.#r(this.#e);
			}), Pt.ensure();
		} catch (e) {
			this.error(e);
		}
	}
	defer_effect(e) {
		this.#l.push(e);
	}
	#h(e) {
		var t = V, n = B, r = Ze;
		Vr(this.#i), Br(this.#i), Qe(this.#i.ctx);
		try {
			return Pt.ensure(), e();
		} finally {
			Vr(t), Br(n), Qe(r);
		}
	}
	is_ready(e) {
		return e.is_boundary_ready(this.#a);
	}
	reveal() {
		if (this.is_pending = !1, this.#o && Sr(this.#o, () => {
			this.#o = null;
		}), this.#c) try {
			Nn(this.#e, this.#c), this.#c = null;
		} finally {}
	}
	queue_effects(e) {
		for (let t of this.#l) Ye(t, g), e.push(t);
		this.#l.length = 0;
	}
	update_effect_pending(e) {}
	error(e) {
		throw e;
	}
};
function q(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[le] ??= Rn(e)) && (e[le] = n, Ln(e, `${n}`));
}
function fa(e, t) {
	return pa(e, t);
}
function pa(e, t) {
	return ma(e, t);
}
function ma(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s, renderer: c }) {
	var l = void 0, u = ur(() => {
		var o = n ?? Mn(t, _n());
		new da(o, { pending: () => {} }, (t) => {
			$e({});
			var n = Ze;
			if (a && (n.c = a), i && (r.$$events = i), D && sa(t, null), l = e(t, r) || tt(), D && (V.nodes.end = O, O === null || On(O) !== 8 || Rn(O) !== "]")) throw _e(), fe;
			et();
		}, s);
		var u = c ? null : ea(t);
		return () => {
			if (u?.(), o !== n) {
				var e = jn(o);
				e && In(e, o);
			}
		};
	});
	return ha.set(l, u), l;
}
var ha = new WeakMap(), ga = class {
	anchor;
	#e = new Map();
	#t = new Map();
	#n = new Map();
	#r = new Set();
	#i = !0;
	#a = null;
	constructor(e, t = !0) {
		this.anchor = e, this.#i = t, this.#a = rt;
	}
	#o = (e) => {
		if (this.#e.has(e)) try {
			var t = this.#e.get(e), n = this.#t.get(t);
			if (n) wr(n), this.#r.delete(t);
			else {
				var r = this.#n.get(t);
				r && (wr(r.effect), this.#t.set(t, r.effect), this.#n.delete(t), Fn(An(r.fragment)), Nn(this.anchor, r.fragment), n = r.effect, n.f &= ~T);
			}
			this.#s(e);
			for (let [e, r] of this.#t) {
				if (e === t || this.#r.has(e)) continue;
				let i = () => {
					if (Array.from(this.#e.values()).includes(e)) {
						var t = Cn();
						Er(r, t), Mn(t, _n()), this.#n.set(e, {
							effect: r,
							fragment: t
						});
					} else yr(r);
					this.#r.delete(e), this.#t.delete(e);
				};
				this.#i || !n ? (this.#r.add(e), Sr(r, i, !1)) : i();
			}
		} finally {}
	};
	#s = (e) => {
		for (let t of this.#e.keys()) t !== e && t.linked || this.#e.delete(t);
		let t = Array.from(this.#e.values());
		for (let [e, n] of this.#n) t.includes(e) || (yr(n.effect), this.#n.delete(e));
	};
	ensure(e, t) {
		var n = j, r = xn();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = Cn(), a = _n();
				Mn(i, a);
				var o = hr(() => t(a));
				o.f |= T, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, hr(() => t(this.anchor)));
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
	D && (r = O, Se());
	var i = new ga(e), a = n ? S : 0;
	function o(e, t) {
		if (D) {
			var n = Te(r);
			if (e !== parseInt(n.substring(1))) {
				var a = we();
				xe(a), i.anchor = a, be(!1), i.ensure(e, t), be(!0);
				return;
			}
		}
		i.ensure(e, t);
	}
	pr(() => {
		var e = !1;
		t((t, n = 0) => {
			e = !0, o(n, t);
		}), e || o(-1, null);
	}, a);
}
// node_modules/svelte/src/internal/client/dom/blocks/key.js
var _a = Symbol("NaN");
function va(e, t, n) {
	D && Se();
	var r = new ga(e), i = !nt();
	pr(() => {
		var e = t();
		e !== e && (e = _a), i && typeof e == "object" && e && (e = {}), r.ensure(e, n);
	});
}
// node_modules/clsx/dist/clsx.mjs
function ya(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = ya(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
function ba() {
	for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = ya(e)) && (r && (r += " "), r += t);
	return r;
}
// node_modules/svelte/src/internal/shared/attributes.js
function xa(e) {
	return typeof e == "object" ? ba(e) : e ?? "";
}
var Sa = [..." 	\n\r\f\xA0\v﻿"];
function Ca(e, t, n) {
	var r = e == null ? "" : "" + e;
	if (t && (r = r ? r + " " + t : t), n) {
		for (var i of Object.keys(n)) if (n[i]) r = r ? r + " " + i : i;
		else if (r.length) for (var a = i.length, o = 0; (o = r.indexOf(i, o)) >= 0;) {
			var s = o + a;
			(o === 0 || Sa.includes(r[o - 1])) && (s === r.length || Sa.includes(r[s])) ? r = (o === 0 ? "" : r.substring(0, o)) + r.substring(s + 1) : o = s;
		}
	}
	return r === "" ? null : r;
}
function wa(e, t = !1) {
	var n = t ? " !important;" : ";", r = "";
	for (var i of Object.keys(e)) {
		var a = e[i];
		a != null && a !== "" && (r += " " + i + ": " + a + n);
	}
	return r;
}
function Ta(e) {
	return e[0] !== "-" || e[1] !== "-" ? e.toLowerCase() : e;
}
function Ea(e, t) {
	if (t) {
		var n = "", r, i;
		if (Array.isArray(t) ? (r = t[0], i = t[1]) : r = t, e) {
			e = String(e).replaceAll(/\/\*.*?\*\//g, "").trim();
			var a = !1, o = 0, s = !1, c = [];
			r && c.push(...Object.keys(r).map(Ta)), i && c.push(...Object.keys(i).map(Ta));
			var l = 0, u = -1;
			let t = e.length;
			for (var d = 0; d < t; d++) {
				var f = e[d];
				if (s ? f === "/" && e[d - 1] === "*" && (s = !1) : a ? a === f && (a = !1) : f === "/" && e[d + 1] === "*" ? s = !0 : f === "\"" || f === "'" ? a = f : f === "(" ? o++ : f === ")" && o--, !s && a === !1 && o === 0) {
					if (f === ":" && u === -1) u = d;
					else if (f === ";" || d === t - 1) {
						if (u !== -1) {
							var p = Ta(e.substring(l, u).trim());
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
		return r && (n += wa(r)), i && (n += wa(i, !0)), n = n.trim(), n === "" ? null : n;
	}
	return e == null ? null : String(e);
}
// node_modules/svelte/src/internal/client/dom/blocks/each.js
function Da(e, t) {
	return t;
}
function Oa(e, t, n) {
	for (var i = [], a = t.length, o, s = 0; s < a; s++) {
		let n = t[s];
		Sr(n, () => {
			if (o) {
				if (o.pending.delete(n), o.done.add(n), o.pending.size === 0) {
					var t = e.outrogroups;
					Aa(e, r(o.done)), t.delete(o), t.size === 0 && (e.outrogroups = null);
				}
			} else i.push(n);
		}, !1);
	}
	if (i.length === a) {
		var c = n !== null && e.pending.size === 0;
		if (c) {
			var l = n, u = jn(l);
			bn(u), Mn(u, l), e.items.clear();
		}
		Aa(e, t, !c);
	} else {
		o = {
			pending: new Set(t),
			done: new Set(i)
		};
		for (let e of i) o.pending.delete(e);
		(e.outrogroups ??= new Set()).add(o);
	}
}
function ka(e) {
	var t = new Set();
	for (let n of e.pending.values()) for (let r of n) t.add(e.items.get(r).e);
	return t;
}
function Aa(e, t, n = !0) {
	for (var r = e.pending.size > 0 ? ka(e) : void 0, i = 0; i < t.length; i++) {
		var a = t[i];
		r?.has(a) ? (a.f |= T, Er(a, Cn()), a !== e.effect.last && (za(e, a.prev, a.next), za(e, e.effect.last, a), za(e, a, null))) : yr(t[i], n);
	}
}
function ja(e, t) {
	if (e.outrogroups !== null) {
		for (let n of e.outrogroups) if (n.pending.has(t) || n.done.has(t)) return !0;
	}
	return !1;
}
var Ma = new WeakMap(), Na = {};
function Pa() {
	var e = Ma.get(rt ?? Na);
	if (e) return e;
	var t = _n();
	return Ma.set(rt ?? Na, t), t;
}
function Y(t, n, i, a, o, s = null) {
	var c = t, l = new Map();
	if (n & 4) {
		var u = t;
		c = D ? xe(vn(u)) : Mn(u, _n());
	}
	D && Se();
	var d = null, f = ct(() => {
		var t = i();
		return e(t) ? t : t == null ? [] : r(t);
	}), p = new Map(), m = !0;
	function h(e) {
		if (!(v.effect.f & 16384)) {
			try {
				v.pending.delete(e);
				var t = U(f);
				v.fallback = d, Ia(v, t, c, n, a), d !== null && (t.length === 0 ? d.f & 33554432 ? (d.f ^= T, Ra(d, null, c)) : wr(d) : Sr(d, () => {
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
				e ??= ka(v), !e.has(t) && !ja(v, t) && yr(t);
			}
			t = n;
		}
	}
	var v = {
		effect: pr(() => {
			var e = U(f), t = e.length;
			let r = !1;
			D && Te(c) === "[!" != (t === 0) && (c = we(), xe(c), be(!1), r = !0);
			for (var u = new Set(), _ = j, v = xn(), y = 0; y < t; y += 1) {
				D && On(O) === 8 && Rn(O) === "]" && (c = O, r = !0, be(!1));
				var b = e[y], x = a(b, y), S = m ? null : l.get(x);
				S ? (S.v && en(S.v, b), S.i && en(S.i, y), v && _.unskip_effect(S.e)) : (S = La(l, m ? c : Pa(), b, x, y, o, n, i), m || (S.e.f |= T, v && _.unskip_new_effect(S.e)), l.set(x, S)), u.add(x);
			}
			if (t === 0 && s && !d && (m ? d = hr(() => s(c)) : (d = hr(() => s(Pa())), d.f |= T, v && _.unskip_new_effect(d))), v && d !== null && (t === 0 ? _.unskip_effect(d) : _.skip_effect(d)), t > u.size && Ae("", "", ""), D && t > 0 && xe(we()), !m) {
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
	m = !1, D && (c = O);
}
function Fa(e) {
	for (; e !== null && !(e.f & 32);) e = e.next;
	return e;
}
function Ia(e, t, n, i, a) {
	var o = !!(i & 8), s = t.length, c = e.items, l = Fa(e.effect.first), u, d = null, f, p = [], m = [], h, g, _, v;
	if (o) for (v = 0; v < s; v += 1) h = t[v], g = a(h, v), _ = c.get(g).e, _.f & 33554432 || (_.nodes?.a?.measure(), (f ??= new Set()).add(_));
	for (v = 0; v < s; v += 1) {
		if (h = t[v], g = a(h, v), _ = c.get(g).e, e.outrogroups !== null) for (let t of e.outrogroups) t.pending.delete(_), t.done.delete(_);
		if (_.f & 8192 && (wr(_), o && (_.nodes?.a?.unfix(), (f ??= new Set()).delete(_))), _.f & 33554432) {
			if (_.f ^= T, _ === l) Ra(_, null, n);
			else {
				var y = d ? d.next : l;
				_ === e.effect.last && (e.effect.last = _.prev), _.prev && (_.prev.next = _.next), _.next && (_.next.prev = _.prev), za(e, d, _), za(e, _, y), Ra(_, y, n), d = _, p = [], m = [], l = Fa(d.next);
				continue;
			}
		}
		if (_ !== l) {
			if (u !== void 0 && u.has(_)) {
				if (p.length < m.length) {
					var b = m[0], x;
					d = b.prev;
					var S = p[0], C = p[p.length - 1];
					for (x = 0; x < p.length; x += 1) Ra(p[x], b, n);
					for (x = 0; x < m.length; x += 1) u.delete(m[x]);
					za(e, S.prev, C.next), za(e, d, S), za(e, C, b), l = b, d = C, --v, p = [], m = [];
				} else u.delete(_), Ra(_, l, n), za(e, _.prev, _.next), za(e, _, d === null ? e.effect.first : d.next), za(e, d, _), d = _;
				continue;
			}
			for (p = [], m = []; l !== null && l !== _;) (u ??= new Set()).add(l), m.push(l), l = Fa(l.next);
			if (l === null) continue;
		}
		_.f & 33554432 || p.push(_), d = _, l = Fa(_.next);
	}
	if (e.outrogroups !== null) {
		for (let t of e.outrogroups) t.pending.size === 0 && (Aa(e, r(t.done)), e.outrogroups?.delete(t));
		e.outrogroups.size === 0 && (e.outrogroups = null);
	}
	if (l !== null || u !== void 0) {
		var w = [];
		if (u !== void 0) for (_ of u) _.f & 8192 || w.push(_);
		for (; l !== null;) !(l.f & 8192) && l !== e.fallback && w.push(l), l = Fa(l.next);
		var ee = w.length;
		if (ee > 0) {
			var te = i & 4 && s === 0 ? n : null;
			if (o) {
				for (v = 0; v < ee; v += 1) {
					var E = w[v].nodes?.a;
					E?.measure(), E?.capture_size();
				}
				for (v = 0; v < ee; v += 1) w[v].nodes?.a?.set_position();
				for (v = 0; v < ee; v += 1) w[v].nodes?.a?.set_transform();
			}
			Oa(e, w, te);
		}
	}
	o && Ke(() => {
		if (f !== void 0) for (_ of f) _.nodes?.a?.apply();
	});
}
function La(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? Yt(n) : Xt(n, !1, !1) : null, l = o & 2 ? Yt(i) : null;
	return {
		v: c,
		i: l,
		e: hr(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function Ra(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 33554432) ? t.nodes.start : n; r !== null;) {
		var o = yn(r);
		if (Nn(a, r), r === i) return;
		r = o;
	}
}
function za(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
// node_modules/svelte/src/internal/client/dom/blocks/html.js
function Ba(e, t, n = !1, r = !1, i = !1, a = !1, o) {
	var s = e, c = "";
	if (n) {
		var l = e;
		D && (s = xe(vn(l)));
	}
	z(() => {
		var e = V;
		if (c === (c = t() ?? "")) D && Se();
		else if (n && !D) e.nodes = null, Kn(l, c), c !== "" && sa(vn(l), An(l));
		else if (e.nodes !== null && (br(e.nodes.start, e.nodes.end), e.nodes = null), c !== "") {
			if (D) {
				Rn(O);
				for (var a = Se(), o = a; a !== null && (On(a) !== 8 || Rn(a) !== "");) o = a, a = yn(a);
				if (a === null) throw _e(), fe;
				sa(O, o), s = xe(a);
			} else {
				var u = Sn(r ? "svg" : i ? "math" : "template", r ? me : i ? he : void 0);
				Kn(u, c);
				var d = r || i ? u : u.content;
				if (sa(vn(d), An(d)), r || i) for (; vn(d);) Nn(s, vn(d));
				else Nn(s, d);
			}
		}
	});
}
// node_modules/svelte/src/internal/client/dom/elements/actions.js
function Va(e, t, n) {
	dr(() => {
		var r = Fi(() => t(e, n?.()) || {});
		if (n && r?.update) {
			var i = !1, a = {};
			fr(() => {
				var e = n();
				Ii(e), i && De(a, e) && (a = e, r.update(e));
			}), i = !0;
		}
		if (r?.destroy) return () => r.destroy();
	});
}
// node_modules/svelte/src/internal/client/dom/elements/attachments.js
function Ha(e, t) {
	var n = void 0, r;
	mr(() => {
		n !== (n = t()) && (r &&= (yr(r), null), n && (r = hr(() => {
			dr(() => n(e));
		})));
	});
}
// node_modules/svelte/src/internal/client/dom/elements/class.js
function Ua(e, t, n, r, i, a) {
	var o = e[se];
	if (D || o !== n || o === void 0) {
		var s = Ca(n, r, a);
		D && s === Un(e, "class") || (s == null ? Wn(e, "class") : t ? e.className = s : Tn(e, "class", s)), e[se] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && $n(e, c, l);
	}
	return a;
}
// node_modules/svelte/src/internal/client/dom/elements/style.js
function Wa(e, t = {}, n, r) {
	for (var i in n) {
		var a = n[i];
		t[i] !== a && (n[i] == null ? Zn(e, i) : Xn(e, i, a, r));
	}
}
function Ga(e, t, n, r) {
	var i = e[ce];
	if (D || i !== t) {
		var a = Ea(t, r);
		D && a === Un(e, "style") || (a == null ? Wn(e, "style") : Qn(e, a)), e[ce] = t;
	} else r && (Array.isArray(r) ? (Wa(e, n?.[0], r[0]), Wa(e, n?.[1], r[1], "important")) : Wa(e, n, r));
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/select.js
function Ka(e, t) {
	t ? Gn(e, "selected") || Tn(e, "selected", "") : Wn(e, "selected");
}
function qa(e, t) {
	var n = !("__defaultValue" in e);
	(n || e.__defaultValue !== t) && (e.__defaultValue = t, Ja(e, !n || "__value" in e));
}
function Ja(t, n) {
	var r = t.__defaultValue, i = t.multiple, a = i ? r ?? [] : null;
	if (!i || e(a)) {
		var o = t.selectedIndex, s = n && i ? new Set(t.selectedOptions) : null;
		for (var c of t.options) {
			var l = Qa(c);
			Ka(c, i ? a.includes(l) : un(l, r));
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
function Ya(t, n, r = !1) {
	if (t.multiple) {
		if (n == null) return;
		if (!e(n)) return ve();
		for (var i of t.options) i.selected = n.includes(Qa(i));
	} else {
		for (i of t.options) if (un(Qa(i), n)) {
			i.selected = !0;
			return;
		}
		r && n === void 0 || (t.selectedIndex = -1);
	}
}
function Xa(e) {
	var t = new MutationObserver((t) => {
		t.every($a) || ("__defaultValue" in e && Ja(e, !1), "__value" in e && Ya(e, e.__value));
	});
	t.observe(e, {
		childList: !0,
		subtree: !0,
		attributes: !0,
		attributeFilter: ["value"]
	}), or(() => {
		t.disconnect();
	});
}
function Za(e, t, n = t) {
	var r = new WeakSet(), i = !0;
	Pr(e, "change", (t) => {
		var i = t ? "[selected]" : ":checked", a;
		if (e.multiple) a = [].map.call(e.querySelectorAll(i), Qa);
		else {
			var o = e.querySelector(i) ?? e.querySelector("option:not([disabled])");
			a = o && Qa(o);
		}
		n(a), e.__value = a, j !== null && r.add(j);
	}), dr(() => {
		var a = t();
		if (!(e === document.activeElement && r.has(Ct))) {
			if (Ya(e, a, i), i && a === void 0) {
				var o = e.querySelector(":checked");
				o !== null && (a = Qa(o), n(a));
			}
			e.__value = a, i = !1;
		}
	});
}
function Qa(e) {
	return "__value" in e ? e.__value : e.value;
}
function $a(e) {
	if (e.target.closest("selectedcontent") !== null) return !0;
	if (e.type === "childList") {
		var t = [...e.addedNodes, ...e.removedNodes];
		return t.length > 0 && t.every((e) => e.nodeName === "SELECTEDCONTENT");
	}
	return !1;
}
// node_modules/svelte/src/internal/client/dom/elements/attributes.js
var eo = Symbol("class"), to = Symbol("style"), no = Symbol("is custom element"), ro = Symbol("is html"), io = de ? "link" : "LINK", ao = de ? "input" : "INPUT", oo = de ? "option" : "OPTION", so = de ? "select" : "SELECT";
function co(e) {
	if (D) {
		var t = !1, n = () => {
			if (!t) {
				if (t = !0, Gn(e, "value")) {
					var n = e.value;
					X(e, "value", null), e.value = n;
				}
				if (Gn(e, "checked")) {
					var r = e.checked;
					X(e, "checked", null), e.checked = r;
				}
			}
		};
		e[ue] = n, Ke(n), jr();
	}
}
function lo(e, t) {
	var n = mo(e);
	n.value === (n.value = t ?? void 0) || rt == null && typeof t == "string" && e.value === t || zn(e, t);
}
function uo(e, t) {
	var n = mo(e);
	n.checked !== (n.checked = t ?? void 0) && Bn(e, t);
}
function X(e, t, n, r) {
	var i = mo(e);
	if (!(D && (i[t] = Un(e, t), t === "src" || t === "srcset" || t === "href" && kn(e) === io))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? Wn(e, t) : typeof n != "string" && go(e).has(t) ? e[t] = n : (!D || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && Tn(e, t, n));
	}
}
function fo(e, t, n, r, i = !1, a = !1) {
	D && i && kn(e) === ao && ("defaultValue" in n || "defaultChecked" in n || co(e));
	var o = mo(e), s = o[no], c = !o[ro];
	let l = D && s;
	l && be(!1);
	var u = t || {}, d = kn(e) === oo, f = kn(e) === so;
	try {
		for (var p in t) !(p in n) && p[0] + p[1] !== "$$" && (n[p] = null);
		n.class ? n.class = xa(n.class) : (r || n[eo]) && (n.class = null), n[to] && (n.style ??= null);
		var m = go(e);
		if (rt == null && kn(e) === ao && "type" in n && ("value" in n || "__value" in n)) {
			var h = n.type;
			(h !== u.type || h === void 0 && e.hasAttribute("type")) && (u.type = h, X(e, "type", h, a));
		}
		for (let i in n) {
			let l = n[i];
			if (d && i === "value" && l == null) e.value = e.__value = "", u[i] = l;
			else if (i === "class") Ua(e, rt == null && e.namespaceURI === "http://www.w3.org/1999/xhtml", l, r, t?.[eo], n[eo]), u[i] = l, u[eo] = n[eo];
			else if (i === "style") Ga(e, l, t?.[to], n[to]), u[i] = l, u[to] = n[to];
			else {
				var g = u[i];
				if (l !== g || l === void 0 && Gn(e, i)) {
					u[i] = l;
					var _ = i[0] + i[1];
					if (_ !== "$$" && !(_ !== "on" && i.length > 2 && _.toLowerCase() === "on")) {
						if (_ === "on") {
							let t = {}, n = "$$" + i, r = i.slice(2);
							var v = rt == null && Bi(r);
							if (Ri(r) && (r = r.slice(0, -7), t.capture = !0), !v && g) {
								if (l != null) continue;
								Yn(e, r, u[n], t), u[n] = null;
							}
							if (v) W(r, e, l), Qi([r]);
							else if (l != null) {
								function a(...e) {
									u[i].apply(this, e);
								}
								u[n] = Xi(r, e, a, t);
							}
						} else if (i === "style") X(e, i, l);
						else if (i === "autofocus") rt == null ? Or(e, !!l) : l ? Tn(e, i, l) : Wn(e, i);
						else if (!s && (i === "__value" || i === "value" && l != null)) e.__value = l, (g == null || rt != null || typeof l != "string" || e.value !== l) && zn(e, l);
						else if (i === "selected" && d) Ka(e, l);
						else {
							var y = i;
							c || (y = Ui(y));
							var b = y === "defaultValue" || y === "defaultChecked";
							if (f && y === "defaultValue") continue;
							if (l == null && !s && !b) {
								if (o[i] = null, (y === "value" || y === "checked") && rt == null) {
									let n = e, r = t === void 0;
									if (y === "value") {
										let e = n.defaultValue;
										Wn(n, y), Vn(n, e), zn(n, n.__value = r ? e : null);
									} else {
										let e = n.defaultChecked;
										Wn(n, y), Hn(n, e), Bn(n, r ? e : !1);
									}
								} else Wn(e, i), y === "value" && (e.__value = null);
							} else b && rt != null ? (y === "defaultValue" ? Vn(e, l) : Hn(e, l), y in o && (o[y] = pe)) : b || (s || typeof l != "string") && m.has(y) ? (e[y] = l, y in o && (o[y] = pe)) : (rt != null || typeof l != "function") && X(e, y, l, a);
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
function po(e, t, n = [], r = [], i = [], a, o = !1, s = !1) {
	it(i, n, r, (n) => {
		var r = void 0, i = {}, c = kn(e) === so, l = !1;
		if (mr(() => {
			var u = t(...n.map(U)), d = fo(e, r, u, a, o, s);
			if (l && c) {
				var f = e;
				"defaultValue" in u && qa(f, u.defaultValue), "value" in u && Ya(f, u.value);
			}
			for (let e of Object.getOwnPropertySymbols(i)) u[e] || yr(i[e]);
			for (let t of Object.getOwnPropertySymbols(u)) {
				var p = u[t];
				t.description !== "@attach" || r && p === r[t] || (i[t] && yr(i[t]), i[t] = hr(() => Ha(e, () => p))), d[t] = p;
			}
			r = d;
		}), c) {
			var u = e;
			dr(() => {
				var e = r;
				"defaultValue" in e && qa(u, e.defaultValue), Ya(u, e.value, !0), Xa(u);
			});
		}
		l = !0;
	});
}
function mo(e) {
	return e[oe] ??= {
		[no]: kn(e).includes("-"),
		[ro]: rt == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
}
var ho = new Map();
function go(e) {
	var t = Un(e, "is"), n = t || kn(e), r = ho.get(n);
	if (r) return r;
	r = new Set(), customElements && (t || n.includes("-")) && !customElements.get(t || n.toLowerCase()) || ho.set(n, r);
	for (var i, a = e, s = Element.prototype; s !== a;) {
		for (var c in i = o(a)) i[c].set && c !== "innerHTML" && c !== "textContent" && c !== "innerText" && r.add(c);
		a = l(a);
	}
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/input.js
function _o(e, t, n = t) {
	var r = new WeakSet();
	Pr(e, "input", async (i) => {
		var a = i ? e.defaultValue : e.value;
		if (a = So(e) ? Co(a) : a, n(a), j !== null && r.add(j), await Ai(), a !== (a = t())) {
			var o = e.selectionStart, s = e.selectionEnd, c = e.value.length;
			if (e.value = a ?? "", s !== null) {
				var l = e.value.length;
				o === s && s === c && l > c ? (e.selectionStart = l, e.selectionEnd = l) : (e.selectionStart = o, e.selectionEnd = Math.min(s, l));
			}
		}
	}), (D && e.defaultValue !== e.value || Fi(t) == null && e.value) && (n(So(e) ? Co(e.value) : e.value), j !== null && r.add(j)), fr(() => {
		var n = t();
		e === document.activeElement && r.has(Ct) || So(e) && n === Co(e.value) || (e.type !== "date" || n || e.value) && n !== e.value && (e.value = n ?? "");
	});
}
var vo = new Set();
function yo(e, t, n, r, i = r) {
	var a = n.getAttribute("type") === "checkbox", o = e;
	let s = !1;
	if (t !== null) for (var c of t) o = o[c] ??= [];
	o.push(n), Pr(n, "change", () => {
		var e = n.__value;
		a && (e = xo(o, e, n.checked)), i(e);
	}, () => i(a ? [] : null)), fr(() => {
		var e = r();
		D && n.defaultChecked !== n.checked ? s = !0 : a ? (e ||= [], n.checked = e.includes(n.__value)) : n.checked = un(n.__value, e);
	}), or(() => {
		var e = o.indexOf(n);
		e !== -1 && o.splice(e, 1);
	}), vo.has(o) || (vo.add(o), Ke(() => {
		o.sort((e, t) => e.compareDocumentPosition(t) === 4 ? -1 : 1), vo.delete(o);
	})), Ke(() => {
		if (s) {
			var e = a ? xo(o, e, n.checked) : o.find((e) => e.checked)?.__value;
			i(e);
		}
	});
}
function bo(e, t, n = t) {
	Pr(e, "change", (t) => {
		n(t ? e.defaultChecked : e.checked);
	}), (D && e.defaultChecked !== e.checked || Fi(t) == null) && n(e.checked), fr(() => {
		e.checked = !!t();
	});
}
function xo(e, t, n) {
	for (var r = new Set(), i = 0; i < e.length; i += 1) e[i].checked && r.add(e[i].__value);
	return n || r.delete(t), Array.from(r);
}
function So(e) {
	var t = e.type;
	return t === "number" || t === "range";
}
function Co(e) {
	return e === "" ? null : +e;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/this.js
function wo(e, t) {
	return e === t || e?.[re] === t;
}
function To(e = tt(), t, n, r) {
	var i = Ze.r, a = V;
	return dr(() => {
		var o, s;
		return fr(() => {
			o = s, s = r?.() || [], Fi(() => {
				wo(n(...s), e) || (t(e, ...s), o && wo(n(...o), e) && t(null, ...o));
			});
		}), () => {
			let r = a;
			for (; r !== i && r.parent !== null && r.parent.f & 33554432;) r = r.parent;
			let o = () => {
				s && wo(n(...s), e) && t(null, ...s);
			}, c = r.teardown;
			r.teardown = () => {
				o(), c?.();
			};
		};
	}), e;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/universal.js
function Eo(e, t, n, r, i) {
	var a = () => {
		r(n[e]);
	};
	n.addEventListener(t, a), i ? fr(() => {
		n[e] = i();
	}) : a(), (n === document.body || n === window || n === document) && or(() => {
		n.removeEventListener(t, a);
	});
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/window.js
function Do(e, t) {
	Mr(window, ["resize"], () => Nr(() => t(window[e])));
}
// node_modules/svelte/src/internal/client/reactivity/store.js
var Oo = !1;
function ko(e) {
	var t = Oo;
	try {
		return Oo = !1, [e(), Oo];
	} finally {
		Oo = t;
	}
}
// node_modules/svelte/src/internal/client/reactivity/props.js
function Ao(e, t, n, r) {
	var i = !0, o = !!(n & 8), s = !!(n & 16), c = r, l = !0, u = void 0, d = () => s && i ? (u ??= ot(r), U(u)) : (l && (l = !1, c = s ? Fi(r) : r), c);
	let f;
	if (o) {
		var p = re in e || ae in e;
		f = a(e, t)?.set ?? (p && t in e ? (n) => e[t] = n : void 0);
	}
	var m, h = !1;
	o ? [m, h] = ko(() => e[t]) : m = e[t], m === void 0 && r !== void 0 && (m = d(), f && (i && Ie(t), f(m)));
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
	var v = !1, y = (n & 1 ? ot : ct)(() => (v = !1, g()));
	o && U(y);
	var b = V;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? U(y) : i && o ? cn(e) : e;
			return P(y, n), v = !0, c !== void 0 && (c = n), e;
		}
		return Fr && v || b.f & 16384 ? y.v : U(y);
	});
}
// node_modules/svelte/src/index-client.js
function jo(e) {
	Ze === null && ke("onMount"), sr(() => {
		let t = Fi(e);
		if (typeof t == "function") return t;
	});
}
// node_modules/svelte/src/internal/disclose-version.js
mn(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= new Set()).add("5");
// com.juanelojga.leads/ui/src/lib/design.ts
function Mo(e, t = "pana-icon pana-icon--sm") {
	return window.PanaIcons?.svg(e, t) ?? "";
}
function No(e, [t, ...n]) {
	let r = window[t], i = r?.attach ?? r?.bind;
	typeof i == "function" ? i.call(r, e, ...n) : r === void 0 && console.warn(`[pana] ${t} is not loaded: add its component to panaTrick() in vite.config.ts`);
}
function Z(e = "screen-heading") {
	(document.getElementById(e) ?? document.getElementById("screen-heading"))?.focus();
}
function Po(e, t) {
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
function Fo(e) {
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
var Io = [
	"forEach",
	"isDisjointFrom",
	"isSubsetOf",
	"isSupersetOf"
], Lo = [
	"difference",
	"intersection",
	"symmetricDifference",
	"union"
], Ro = !1, zo = class e extends Set {
	#e = new Map();
	#t = N(0);
	#n = N(0);
	#r = Xr || -1;
	constructor(e) {
		if (super(), e) {
			for (var t of e) super.add(t);
			this.#n.v = super.size;
		}
		Ro || this.#a();
	}
	#i(e) {
		return Xr === this.#r ? N(e) : Yt(e);
	}
	#a() {
		Ro = !0;
		var t = e.prototype, n = Set.prototype;
		for (let e of Io) t[e] = function(...t) {
			return U(this.#t), n[e].apply(this, t);
		};
		for (let r of Lo) t[r] = function(...t) {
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
		return Zt(this.#t), super.has(e) || (super.add(e), Qt(this.#n, super.size), an(this.#t)), this;
	}
	delete(e) {
		var t = this.#e, n = t.get(e);
		Zt(this.#t);
		var r = super.delete(e);
		return n !== void 0 && (t.delete(e), Qt(n, !1)), r && (Qt(this.#n, super.size), an(this.#t)), r;
	}
	clear() {
		if (Zt(this.#t), super.size !== 0) {
			super.clear();
			var e = this.#e;
			for (var t of e.values()) Qt(t, !1);
			e.clear(), Qt(this.#n, 0), an(this.#t);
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
}, Bo = class extends Map {
	#e = new Map();
	#t = N(0);
	#n = N(0);
	#r = Xr || -1;
	constructor(e) {
		if (super(), e) {
			for (var [t, n] of e) super.set(t, n);
			this.#n.v = super.size;
		}
	}
	#i(e) {
		return Xr === this.#r ? N(e) : Yt(e);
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
		return super.has(e) || (Zt(this.#t), this.set(e, t(e))), this.get(e);
	}
	set(e, t) {
		var n = this.#e.get(e), r = super.get(e), i = super.has(e);
		Zt(this.#t);
		var a = super.set(e, t);
		return i && r === t || (i ? n !== void 0 && an(n) : Qt(this.#n, super.size), an(this.#t)), a;
	}
	delete(e) {
		var t = this.#e, n = t.get(e);
		Zt(this.#t);
		var r = super.delete(e);
		return r && (n !== void 0 && (t.delete(e), Qt(n, -1)), Qt(this.#n, super.size), an(this.#t)), r;
	}
	clear() {
		if (Zt(this.#t), super.size !== 0) {
			super.clear();
			var e = this.#e;
			Qt(this.#n, 0);
			for (var t of e.values()) Qt(t, -1);
			e.clear(), an(this.#t);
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
}, Vo = Symbol("replace"), Ho = class extends URLSearchParams {
	#e = N(0);
	#t = Wo();
	#n = !1;
	#r() {
		if (!this.#t || this.#n) return;
		this.#n = !0;
		let e = super.toString();
		this.#t.search = e && `?${e}`, this.#n = !1;
	}
	[Vo](e) {
		if (!this.#n && e.toString() !== super.toString()) {
			Zt(this.#e), this.#n = !0;
			for (let e of [...super.keys()]) super.delete(e);
			for (let [t, n] of e) super.append(t, n);
			an(this.#e), this.#n = !1;
		}
	}
	append(e, t) {
		Zt(this.#e), super.append(e, t), this.#r(), an(this.#e);
	}
	delete(e, t) {
		Zt(this.#e);
		var n = super.has(e, t);
		super.delete(e, t), n && (this.#r(), an(this.#e));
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
		Zt(this.#e);
		var n = super.getAll(e);
		super.set(e, t);
		var r = super.getAll(e);
		(n.length !== r.length || n.some((e, t) => e !== r[t])) && (this.#r(), an(this.#e));
	}
	sort() {
		Zt(this.#e), super.sort(), this.#r(), an(this.#e);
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
}, Uo = null;
function Wo() {
	return Uo;
}
// com.juanelojga.leads/ui/src/lib/api.ts
var Go = class extends Error {};
async function Q(e) {
	let t = await e;
	if (t && t.ok === !1) throw new Go(t.error || "Something went wrong");
	return t;
}
function Ko(e) {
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
		runResumed: async ({ id: t, review: n }) => n?.kind === "column" ? {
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
				expected_cost: 0
			}))).rows
		} : Q(e.sendEvent("run_resumed", { id: t })),
		columnSaved: (t) => Q(e.sendEvent("column_saved", t)),
		runPreview: (t) => Q(e.query("run_preview", {
			...t,
			row_ids: JSON.stringify({ ids: JSON.parse(t.row_ids) })
		})),
		runStarted: (t) => Q(e.sendEvent("run_started", t)),
		tableDuplicated: (t) => Q(e.sendEvent("table_duplicated", t))
	};
}
// com.juanelojga.leads/ui/src/lib/drafts.ts
var qo = () => ({
	fileName: "",
	text: "",
	sent: "",
	importId: 0,
	preview: null,
	targets: [],
	mapping: [],
	dedupe: ""
}), Jo = () => ({
	method: "Start empty",
	name: "",
	kind: "companies",
	description: "",
	maximum: "5",
	tableId: 0,
	csv: qo(),
	paste: qo(),
	result: null,
	checkRun: !1,
	startError: "",
	previousRun: 0
}), Yo = (e, t) => e + "-" + (t ?? "new");
function Xo(e) {
	let t = e?.only_run_if || void 0;
	return {
		name: e?.name ?? "",
		type: e?.type ?? "text",
		question: e?.settings.question ?? "",
		answer: e?.settings.answer ?? "text",
		choices: e?.settings.choices?.join("\n") ?? "",
		typed: "",
		ideal: e?.settings.ideal_customer ?? "",
		condition: t ? String(t.column_id) : "",
		op: t?.op ?? "is",
		value: t?.value ?? ""
	};
}
var Zo = {
	"Column name": ({ name: e }) => ({ name: e }),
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
function Qo(e) {
	return {
		...Xo(e),
		base: Xo(e),
		conflicts: [],
		redo: !1
	};
}
function $o(e) {
	for (let t of Object.values(Zo)) Object.assign(e.base, t(e));
	e.conflicts = [];
}
function es(e, t) {
	Object.assign(e, Zo[t](e.base));
}
function ts(e, t) {
	let n = Xo(t);
	for (let t of Object.keys(Zo)) {
		let r = Zo[t], i = JSON.stringify(r(e.base)), a = JSON.stringify(r(n));
		if (a === i) continue;
		let o = JSON.stringify(r(e));
		Object.assign(e.base, r(n)), e.conflicts = e.conflicts.filter((e) => e !== t), o === i ? es(e, t) : o !== a && e.conflicts.push(t);
	}
}
function ns(e, t) {
	if (t) for (let t of e.conflicts) es(e, t);
	e.conflicts = [];
}
function rs(e, t, n) {
	let r = e.base;
	return t === "Only run if" ? r.condition ? [
		n.find((e) => String(e.id) === r.condition)?.name,
		r.op.replaceAll("_", " "),
		r.value
	].join(" ") : "No condition" : t === "Answer" ? r.choices.split("\n").filter(Boolean).join(", ") || r.answer.replace("_", " or ") : Object.values(Zo[t](r)).join(" ");
}
function is(e) {
	let t = e.choices.split("\n").map((e) => e.trim()).filter(Boolean);
	e.type === "ai" && e.typed.trim() && !t.includes(e.typed.trim()) && t.push(e.typed.trim());
	let n = {};
	e.type === "ai" ? n = {
		question: e.question,
		answer: e.answer,
		choices: e.answer === "choice" ? t : []
	} : e.type === "fit_score" ? n = { ideal_customer: e.ideal } : e.type === "choice" && (n = { choices: t });
	let r = (e.type === "ai" || e.type === "fit_score") && e.condition ? JSON.stringify({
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
var as = () => ({
	search: "",
	filters: [],
	sort: "",
	direction: "asc",
	offset: 0,
	columnsOpen: !1,
	runOpen: !1,
	selected: []
}), os = { screen: "tables" }, ss = () => ({
	ok: !0,
	items: [],
	matching: 0,
	total: 0
}), cs = (e, t) => e instanceof Go ? e.message : t, ls = (e, t = "row") => e.toLocaleString() + " " + t + (e === 1 ? "" : "s"), us = {
	queued: "Queued",
	working: "Working",
	failed: "Failed",
	not_found: "Not found",
	empty: "Empty",
	done: "Done"
}, ds = class {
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
	#t = N(cn(os));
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
	#s = N([]);
	get tables() {
		return U(this.#s);
	}
	set tables(e) {
		P(this.#s, e);
	}
	#c = N(null);
	get table() {
		return U(this.#c);
	}
	set table(e) {
		P(this.#c, e);
	}
	#l = N([]);
	get columns() {
		return U(this.#l);
	}
	set columns(e) {
		P(this.#l, e);
	}
	#u = N(ss());
	get page() {
		return U(this.#u);
	}
	set page(e) {
		P(this.#u, e);
	}
	#d = N(null);
	get row() {
		return U(this.#d);
	}
	set row(e) {
		P(this.#d, e);
	}
	#f = N([]);
	get runs() {
		return U(this.#f);
	}
	set runs(e) {
		P(this.#f, e);
	}
	#p = N([]);
	get testRows() {
		return U(this.#p);
	}
	set testRows(e) {
		P(this.#p, e);
	}
	#m = A(() => this.runs.find((e) => e.column_id === this.route.column && e.scope === "test"));
	get testRun() {
		return U(this.#m);
	}
	set testRun(e) {
		P(this.#m, e);
	}
	#h = A(() => this.runs.find((e) => e.state === "running"));
	get running() {
		return U(this.#h);
	}
	set running(e) {
		P(this.#h, e);
	}
	#g = N(cn(as()));
	get view() {
		return U(this.#g);
	}
	set view(e) {
		P(this.#g, e, !0);
	}
	#_ = N(cn({
		runs: {},
		filters: {},
		create: {},
		columns: {},
		rows: {},
		edits: {},
		names: {}
	}));
	get drafts() {
		return U(this.#_);
	}
	set drafts(e) {
		P(this.#_, e, !0);
	}
	#v = 0;
	#y = null;
	#b;
	#x = !0;
	#S;
	#C = new Bo();
	constructor(e) {
		this.api = e;
	}
	#w(e, t) {
		let n = JSON.stringify(t);
		return this.#C.get(e) !== n && (this.#C.set(e, n), !0);
	}
	#T() {
		let e = document.getElementById("grid"), t = {
			top: window.scrollY,
			gridTop: e?.scrollTop ?? 0,
			gridLeft: e?.scrollLeft ?? 0,
			focus: document.activeElement?.id ?? ""
		};
		history.replaceState({
			leads: He(this.route),
			position: t
		}, "");
	}
	attachColumn(e) {
		this.route.column = e, history.replaceState({ leads: He(this.route) }, "");
	}
	attachImport(e) {
		this.route.table = e, history.replaceState({ leads: He(this.route) }, "");
	}
	async open(e, t = !1) {
		return t || this.#T(), history[t ? "replaceState" : "pushState"]({ leads: He(e) }, ""), this.#E(e);
	}
	#E(e, t) {
		return clearTimeout(this.#S), e.table !== this.route.table && (this.view = as(), this.table = null, this.columns = [], this.runs = [], this.testRows = [], this.page = ss(), this.#C.clear()), this.decision?.resolve(!1), this.route = e, this.problem = "", this.notice = "", this.ready = !1, this.changing = !1, this.#b = t, this.#x = !0, this.refresh();
	}
	back(e) {
		let t = window.navigation;
		t?.canGoBack ? t.back() : this.open(e, !0);
	}
	#D(e, t, n = this.view.filters, r = this.view.sort) {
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
					let n = await this.#D(t.table, i);
					a = n.items[e === 1 ? 0 : n.items.length - 1];
				}
				if (this.route !== t) return;
				this.busy = "", a ? await this.open({
					...t,
					row: a.id,
					rowOffset: i
				}, !0) : await this.refresh();
			} catch (e) {
				this.problem = cs(e, "Couldn't load the row. Try again.");
			} finally {
				this.busy = "";
			}
		}
	}
	async #O() {
		if (!this.#x) return;
		await Ai();
		let e = this.#b;
		this.#x = !1;
		let t = document.getElementById("grid");
		t && (t.scrollTop = e?.gridTop ?? 0, t.scrollLeft = e?.gridLeft ?? 0), (window.scrollY || e?.top) && window.scrollTo(0, e?.top ?? 0), (e?.focus && document.getElementById(e.focus) || document.querySelector("#screen-heading, h1, [role=alert]"))?.focus({ preventScroll: !0 });
	}
	async #k(e, t, n) {
		let r = new Bo();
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
			if (n !== this.#v) return [];
			for (let e of t.items) r.set(e.id, e);
		}
		return t.flatMap((e) => r.get(e) ?? []);
	}
	async #A(e, t, n) {
		let r = e.table, i = e.row ? (await this.api.getRow({ id: e.row })).row : null;
		if (n !== this.#v || (i && !r && (r = i.table_id, this.route = {
			...e,
			table: r
		}, history.replaceState({ leads: He(this.route) }, "")), !r)) return;
		let a = r, o = t && this.table ? null : await this.api.getTable({ id: r });
		if (n !== this.#v) return;
		let s = o?.columns ?? this.columns, c = () => {
			if (o && this.#w("table", o.table) && (this.table = o.table), o && this.#w("columns", s)) {
				this.columns = s;
				for (let e of s) {
					let t = this.drafts.columns[Yo(a, e.id)];
					t && ts(t, e);
				}
			}
		};
		if (e.screen === "new" || e.screen === "add") return c();
		let l = this.view, u = l.filters.filter((e) => s.some((t) => t.id === e.column_id)), d = s.some((e) => String(e.id) === l.sort) ? l.sort : "", f = (await this.api.listRuns({ table_id: a })).items;
		if (n !== this.#v) return;
		if (e.screen === "column") {
			if (e.column && !s.some((t) => t.id === e.column)) throw new Go("That column no longer exists.");
			let t = f.find((t) => t.column_id === e.column && t.scope === "test"), r = await this.#k(a, t?.row_ids ?? [], n);
			if (n !== this.#v) return;
			c(), this.#w("runs", f) && (this.runs = f), this.#w("testRows", r) && (this.testRows = r);
			return;
		}
		let p = await this.#D(a, e.row ? `row:${e.row}` : l.offset, u, d);
		if (n === this.#v) {
			if (e.row) this.route.rowOffset = p.offset ?? l.offset;
			else if (l.offset && l.offset >= p.matching && (l.offset = Math.max(0, Math.floor((p.matching - 1) / 100) * 100), p = await this.#D(a, l.offset, u, d), n !== this.#v)) return;
			if ((u.length !== l.filters.length || d !== l.sort) && (l.filters = u, l.sort = d, l.selected = []), c(), i && this.#w("row", i) && (this.row = i), this.#w("runs", f) && (this.runs = f), this.#w("page", p) && (this.page = p), e.screen === "table" && l.selected.length) {
				let e = l.selected.filter((e) => p.items.some((t) => t.id === e));
				e.length !== l.selected.length && (l.selected = e);
			}
		}
	}
	async #j(e, t) {
		let n = this.route;
		try {
			if (n.screen === "tables") {
				let t = await this.api.listTables();
				e === this.#v && this.#w("tables", t.items) && (this.tables = t.items);
			} else (n.table || n.row) && await this.#A(n, t, e);
			if (e !== this.#v) return;
			this.ready = !0, this.changing = !1, this.problem = "";
		} catch (t) {
			if (e !== this.#v) return;
			if (t instanceof Go && t.message.endsWith("no longer exists.")) {
				let e = !n.deep && n.table && !t.message.includes("table") ? {
					screen: "table",
					table: n.table
				} : os;
				this.open(e, !0), this.notice = t.message;
				return;
			}
			this.problem = cs(t, this.changing ? "Couldn't load these results. Try again or clear your filters." : this.ready ? "Couldn't refresh. Showing the last results." : "Couldn't load this view. Check your connection.");
		}
		e === this.#v && await this.#O();
	}
	refresh = (e = !1) => (this.#v++, this.#y ||= this.#M(e), this.#y);
	async #M(e) {
		try {
			let t;
			do
				t = this.#v, await this.#j(t, e), e = !1;
			while (t !== this.#v);
		} finally {
			this.#y = null;
		}
	}
	changeView(e, t = 0) {
		this.changing = !0, Object.assign(this.view, {
			offset: 0,
			selected: []
		}, e), clearTimeout(this.#S), t ? (this.#v++, this.#S = setTimeout(() => void this.refresh(), t)) : this.refresh();
	}
	watch() {
		history.scrollRestoration = "manual";
		let e = history.state, t = new Ho(location.search), n = t.get("row"), r = t.get("table");
		if (e?.leads) this.#E(e.leads, e.position);
		else if (history.replaceState({ leads: os }, ""), n || r) {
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
			this.#E(e.state?.leads ?? os, e.state?.position);
		}, a = () => {
			document.hidden || this.refresh();
		}, o = (e) => {
			e.source === window.parent && e.data?.type === "mano-trick-data-changed" && e.data.trick_id === this.api.trickId && a();
		}, s = setInterval(() => {
			!document.hidden && !this.#y && this.running && [
				"table",
				"column",
				"row"
			].includes(this.route.screen) && this.refresh(!0);
		}, 5e3);
		return window.addEventListener("popstate", i), window.addEventListener("message", o), document.addEventListener("visibilitychange", a), () => {
			clearInterval(s), clearTimeout(this.#S), window.removeEventListener("popstate", i), window.removeEventListener("message", o), document.removeEventListener("visibilitychange", a);
		};
	}
};
// com.juanelojga.leads/ui/src/lib/remove.ts
function fs(e) {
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
function ps(e, t) {
	let n = e.columns.find((e) => e.builtin === "name"), r = e.columns.find((e) => e.builtin === "domain"), i = t.slice(0, 3).map(({ id: e, cells: t }) => {
		let i = t[n.id]?.value || "Row " + e, a = r && t[r.id]?.value;
		return "“" + i + "”" + (a && a !== i ? " (" + a + ")" : "");
	});
	return t.length > i.length && i.push(t.length - i.length + " more"), new Intl.ListFormat("en").format(i);
}
function ms(e) {
	return JSON.stringify(e.map(({ id: e, revision: t }) => ({
		id: e,
		revision: t
	})));
}
async function hs(e) {
	let t = e.route, n = e.table, r = fs(e);
	if (e.busy || !r.length) return "";
	let i = ms(r), a = "Remove " + ls(r.length);
	if (!await e.confirm(a + "?", "This removes " + ps(e, r) + " from “" + n.name + "”, including all saved values.", a) || e.route !== t || e.busy) return "";
	e.busy = "remove";
	try {
		if (await e.refresh(), e.route !== t) return "";
		if (e.problem) return "Could not check the rows. Refresh before removing them.";
		if (e.changing || e.table?.name !== n.name || ms(fs(e)) !== i) return "The selection changed. Review the rows and try again.";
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
		return await e.refresh(), cs(t, "Couldn't confirm removal. Check the rows before trying again.");
	} finally {
		e.busy = "", await Ai(), e.route === t && document.activeElement === document.body && Z("remove-rows");
	}
}
// com.juanelojga.leads/ui/src/lib/values.ts
var gs = {
	ai: "AI",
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
})), ys = (e) => e === "ai" || e === "fit_score", bs = (e) => !ys(e.type);
function xs(e) {
	return e.type === "ai" ? e.settings.answer === "number" ? "number" : "textarea" : e.type === "fit_score" || e.builtin === "domain" ? "text" : e.type === "link" ? "url" : e.type;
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
	return ys(e.type) ? "Runs skip values changed by hand. Clear this value to include it again." : e.builtin === "domain" ? "Enter a domain like example.com." : e.type === "date" ? "Use YYYY-MM-DD." : e.type === "link" ? "Use a domain or an HTTP or HTTPS link." : "";
}
var Es = (e) => /^https?:\/\//i.test(e) ? e : "", Ds = new Intl.DateTimeFormat(void 0, { dateStyle: "medium" });
function Os(e) {
	let t = new Date(e);
	return Number.isNaN(t.getTime()) ? e : Ds.format(t);
}
function ks(e, t) {
	return t === "checkbox" && e?.value ? e.value === "true" ? "True" : "False" : e?.value ?? "";
}
// com.juanelojga.leads/ui/src/lib/Evidence.svelte
var As = G("<span class=\"pana-list__description\"> </span>"), js = G("<a class=\"pana-link pana-link--underline\" target=\"_blank\" rel=\"noopener noreferrer\"> </a>"), Ms = G("<span class=\"pana-list__description\"><!></span>"), Ns = G("<span class=\"pana-list__description\"> <time> </time></span>"), Ps = G("<span class=\"pana-list__title evidence\"> </span> <!> <!> <!>", 1);
function Fs(e, t) {
	$e(t, !0);
	var n = Ps(), r = I(n), i = L(r, !0), a = R(r, 2), o = (e) => {
		var n = As(), r = L(n, !0);
		z(() => q(r, t.cell.note)), K(e, n);
	};
	J(a, (e) => {
		t.cell.note && e(o);
	});
	var s = R(a, 2), c = (e) => {
		var n = Ms(), r = F(n), i = (e) => {
			var n = js(), r = L(n, !0);
			z(() => {
				X(n, "href", t.cell.source), q(r, t.cell.source);
			}), K(e, n);
		}, a = A(() => Es(t.cell.source)), o = (e) => {
			var n = ca();
			z(() => q(n, t.cell.source)), K(e, n);
		};
		J(r, (e) => {
			U(a) ? e(i) : e(o, -1);
		}), k(n), K(e, n);
	};
	J(s, (e) => {
		t.cell.source && e(c);
	});
	var l = R(s, 2), u = (e) => {
		var n = Ns(), r = F(n, !0), i = R(r), a = L(i, !0);
		k(n), z((e) => {
			q(r, t.cell.by_hand ? "Changed by hand · " : ""), X(i, "datetime", t.cell.date), q(a, e);
		}, [() => Os(t.cell.date)]), K(e, n);
	};
	J(l, (e) => {
		(t.cell.date || t.cell.by_hand) && e(u);
	}), z((e) => q(i, e), [() => t.cell.state === "done" ? ks(t.cell, t.type) : us[t.cell.state]]), K(e, n), et();
}
// com.juanelojga.leads/ui/src/lib/Field.svelte
var Is = G("<option> </option>"), Ls = G("<select></select>"), Rs = G("<div class=\"pana-text-area\"><textarea></textarea></div>"), zs = G("<input/>"), Bs = G("<div><input/></div>"), Vs = G("<div> </div>"), Hs = G("<div class=\"pana-field\"><div class=\"pana-field__labels\"><label class=\"pana-field__label\"> </label></div> <div class=\"pana-field__control\"><!></div> <!></div>");
function $(e, t) {
	$e(t, !0);
	let n = Ao(t, "value", 15), r = Ao(t, "hint", 3, ""), i = Ao(t, "error", 3, ""), a = Ao(t, "kind", 3, "text"), o = Ao(t, "disabled", 3, !1), s = Ao(t, "placeholder", 3, ""), c = A(() => ({
		id: t.id,
		disabled: o(),
		"aria-invalid": i() ? !0 : void 0,
		"aria-describedby": i() || r() ? t.id + "-status" : void 0
	}));
	var l = Hs(), u = F(l), d = F(u), f = L(d, !0);
	k(u);
	var p = R(u, 2), m = F(p), h = (e) => {
		var r = Ls(), i = (e) => t.onchange?.(e.currentTarget.value);
		po(r, () => ({
			...U(c),
			class: "pana-selector",
			onchange: i
		})), Y(r, 21, () => t.options, Da, (e, t) => {
			var n = Is(), r = L(n, !0), i = {};
			z(() => {
				q(r, U(t).label), i !== (i = U(t).value) && (n.value = (n.__value = i) ?? "");
			}), K(e, n);
		}), k(r), Za(r, n), K(e, r);
	}, g = (e) => {
		var r = Rs(), i = F(r);
		kr(i);
		var a = (e) => t.onchange?.(e.currentTarget.value);
		po(i, () => ({
			...U(c),
			rows: "4",
			class: "pana-text-area__control",
			placeholder: s(),
			oninput: a
		})), k(r), _o(i, n), K(e, r);
	}, _ = (e) => {
		var r = zs(), i = (e) => {
			n(String(e.currentTarget.checked)), t.onchange?.(n() ?? "");
		};
		po(r, () => ({
			...U(c),
			type: "checkbox",
			class: "pana-checkbox",
			checked: n() === "true",
			onchange: i
		}), void 0, void 0, void 0, void 0, !0), K(e, r);
	}, v = (e) => {
		var r = Bs();
		let o;
		var l = F(r), u = (e) => {
			n(e.currentTarget.value), t.onchange?.(n() ?? "");
		};
		po(l, () => ({
			...U(c),
			class: "pana-text-input__input",
			type: a() === "number" ? "text" : a(),
			inputmode: a() === "number" ? "decimal" : void 0,
			placeholder: s(),
			value: n(),
			oninput: u
		}), void 0, void 0, void 0, void 0, !0), k(r), Va(r, (e, t) => No?.(e, t), () => ["PanaTextInput"]), z(() => o = Ua(r, 1, "pana-text-input", null, o, { "pana-text-input--error": !!i() })), K(e, r);
	};
	J(m, (e) => {
		t.options ? e(h) : a() === "textarea" ? e(g, 1) : a() === "checkbox" ? e(_, 2) : e(v, -1);
	}), k(p);
	var y = R(p, 2), b = (e) => {
		var n = Vs();
		let a;
		var o = L(n, !0);
		z(() => {
			X(n, "id", `${t.id ?? ""}-status`), a = Ua(n, 1, "pana-field__status", null, a, { "pana-field__status--error": !!i() }), X(n, "role", i() ? "alert" : void 0), q(o, i() || r());
		}), K(e, n);
	};
	J(y, (e) => {
		(i() || r()) && e(b);
	}), k(l), z(() => {
		X(d, "for", t.id), q(f, t.label);
	}), K(e, l), et();
}
// com.juanelojga.leads/ui/src/lib/Icon.svelte
function Us(e, t) {
	$e(t, !0);
	let n = Ao(t, "class", 3, "pana-icon pana-icon--sm");
	var r = la();
	Ba(I(r), () => Mo(t.name, n())), K(e, r), et();
}
// com.juanelojga.leads/ui/src/screens/Row.svelte
var Ws = G("<nav class=\"heading\" aria-label=\"Rows in the current view\"><button type=\"button\" class=\"pana-button pana-button--secondary pana-icon-button\" aria-label=\"Previous row\"><!></button> <span class=\"secondary\"> </span> <button type=\"button\" class=\"pana-button pana-button--secondary pana-icon-button\" aria-label=\"Next row\"><!></button></nav>"), Gs = G("<form class=\"stack grow\" novalidate=\"\"><!> <div class=\"actions\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Cancel</button> <button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form>"), Ks = G("<div class=\"pana-list__content\"><span class=\"pana-list__description\"> </span> <!></div> <span class=\"pana-list__end\"><button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\">Edit</button></span>", 1), qs = G("<li class=\"pana-list__item\"><!></li>"), Js = G("<p role=\"alert\"> </p>"), Ys = G("<div><p class=\"secondary\"> </p> <h1 id=\"screen-heading\" tabindex=\"-1\"> </h1></div> <!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Values\"></ul> <div class=\"danger\"><button id=\"remove-rows\" type=\"button\" class=\"pana-button pana-button--destructive\">Remove row</button> <!></div>", 1);
function Xs(e, t) {
	$e(t, !0);
	let n = Ao(t, "store", 7), r = A(() => n().row), i = A(() => U(r).cells.find((e) => n().columns.find((t) => t.id === e.column_id)?.builtin === "name")?.value ?? "Row " + U(r).id), a = A(() => n().drafts.edits[U(r).id]), o = A(() => n().page.items.findIndex((e) => e.id === U(r).id)), s = A(() => n().route.rowOffset ?? n().view.offset), c = N(""), l = N("");
	async function u(e) {
		P(c, ""), n().drafts.edits[U(r).id] = {
			column: e.column_id,
			value: e.value
		}, await Ai(), Z("value");
	}
	async function d() {
		let e = U(a).column;
		delete n().drafts.edits[U(r).id], P(c, ""), await Ai(), Z("edit-" + e);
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
			P(c, cs(e, "Couldn't save your change. Check your connection and try again."), !0);
		} finally {
			n().busy = "", await Ai(), n().route.row === t && Z(U(c) ? "value" : "edit-" + i);
		}
	}
	async function p() {
		P(l, await hs(n()), !0);
	}
	var m = Ys(), h = I(m), g = F(h), _ = L(g, !0), v = L(R(g, 2), !0);
	k(h);
	var y = R(h, 2), b = (e) => {
		var t = Ws(), r = F(t);
		Us(F(r), { name: "arrow-left-01" }), k(r);
		var i = R(r, 2), a = L(i), c = R(i, 2);
		Us(F(c), { name: "arrow-right-01" }), k(c), k(t), z((e, t) => {
			r.disabled = !!n().busy || U(o) + U(s) === 0, q(a, `${e ?? ""} of ${t ?? ""}`), c.disabled = !!n().busy || U(o) + U(s) + 1 >= n().page.matching;
		}, [() => (U(s) + U(o) + 1).toLocaleString(), () => n().page.matching.toLocaleString()]), W("click", r, () => n().stepRow(-1)), W("click", c, () => n().stepRow(1)), K(e, t);
	};
	J(y, (e) => {
		U(o) !== -1 && e(b);
	});
	var x = R(y, 2);
	Y(x, 21, () => U(r).cells, (e) => e.column_id, (e, t) => {
		let i = A(() => n().columns.find((e) => e.id === U(t).column_id));
		var o = qs(), s = F(o), l = (e) => {
			var r = Gs(), o = F(r);
			{
				let e = A(() => xs(U(i))), r = A(() => ws(U(i))), s = A(() => Ts(U(i))), l = A(() => !!n().busy);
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
				l.disabled = !!n().busy, u.disabled = !!n().busy, X(u, "aria-busy", n().busy === "save"), q(p, n().busy === "save" ? "Saving…" : "Save value");
			}), Zi("submit", r, f), W("click", l, d), K(e, r);
		}, p = (e) => {
			var i = Ks(), o = I(i), s = F(o), c = L(s, !0);
			Fs(R(s, 2), {
				get cell() {
					return U(t);
				},
				get type() {
					return U(t).type;
				}
			}), k(o);
			var l = L(R(o, 2));
			z((e) => {
				q(c, U(t).name), X(l, "id", `edit-${U(t).column_id ?? ""}`), X(l, "aria-label", `Edit ${U(t).name ?? ""}`), l.disabled = e;
			}, [() => !!(U(a) && U(r).cells.some((e) => e.column_id === U(a).column)) || !!n().busy]), W("click", l, () => u(U(t))), K(e, i);
		};
		J(s, (e) => {
			U(i) && U(a)?.column === U(t).column_id ? e(l) : e(p, -1);
		}), k(o), K(e, o);
	}), k(x);
	var S = R(x, 2), C = F(S), w = R(C, 2), T = (e) => {
		var t = Js(), n = L(t, !0);
		z(() => q(n, U(l))), K(e, t);
	};
	J(w, (e) => {
		U(l) && e(T);
	}), k(S), z(() => {
		q(_, n().table?.name), q(v, U(i)), X(C, "aria-busy", n().busy === "remove"), C.disabled = !!n().busy;
	}), W("click", C, p), K(e, m), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/screens/AddRow.svelte
var Zs = G("<p id=\"value-0\" tabindex=\"-1\" role=\"alert\"> </p>"), Qs = G("<div><h1 id=\"screen-heading\" tabindex=\"-1\">Add row</h1> <p class=\"secondary\"> </p></div> <form class=\"stack\" novalidate=\"\"><!> <!> <div class=\"actions\"><button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form>", 1);
function $s(e, t) {
	$e(t, !0);
	let n = Ao(t, "store", 7), r = n().route, i = n().route.table;
	n().drafts.rows[i] ??= {};
	let a = n().drafts.rows[i], o = A(() => n().columns.filter(bs)), s = N(""), c = N(0);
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
				P(s, cs(e, "Couldn't add the row. Check your connection and try again."), !0);
				let t = U(o).find((e) => U(s).startsWith(e.name + ": "));
				t && (P(c, t.id, !0), P(s, U(s).slice(t.name.length + 2), !0));
			} finally {
				n().busy = "", await Ai(), n().route === r && U(s) && Z("value-" + U(c));
			}
		}
	}
	var u = Qs(), d = I(u), f = L(R(F(d), 2), !0);
	k(d);
	var p = R(d, 2), m = F(p);
	Y(m, 17, () => U(o), (e) => e.id, (e, t) => {
		{
			let r = A(() => xs(U(t))), i = A(() => ws(U(t))), o = A(() => Ts(U(t))), l = A(() => U(c) === U(t).id ? U(s) : ""), u = A(() => !!n().busy);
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
		var t = Zs(), n = L(t, !0);
		z(() => q(n, U(s))), K(e, t);
	};
	J(h, (e) => {
		U(s) && !U(c) && e(g);
	});
	var _ = R(h, 2), v = F(_), y = L(v, !0);
	k(_), k(p), z(() => {
		q(f, n().table?.name), v.disabled = !!n().busy, X(v, "aria-busy", !!n().busy), q(y, n().busy ? "Saving…" : "Save row");
	}), Zi("submit", p, l), K(e, u), et();
}
// com.juanelojga.leads/ui/src/lib/Choices.svelte
var ec = G("<div class=\"pana-field\"><div class=\"pana-field__labels\"><label class=\"pana-field__label\" for=\"choices\">Choices</label></div> <div data-pana-tokenizer=\"\" role=\"group\" aria-label=\"Answer options\"><input class=\"pana-tokenizer__input\" id=\"choices\" aria-describedby=\"choices-status\"/></div> <div id=\"choices-status\"> </div></div>");
function tc(e, t) {
	$e(t, !0);
	let n = Ao(t, "choices", 15), r = Ao(t, "typed", 15);
	function i(e, t) {
		let i = e.querySelector("input"), a = (e) => {
			n(e.detail.values.join("\n"));
		}, o = (t) => {
			let n = window.PanaTokenizer;
			if (!n || n.values(e).join("\n") === t) return;
			let r = document.activeElement, o = r && e.contains(r) && r !== i && r.getAttribute("aria-label");
			e.removeEventListener("pana-tokens", a);
			for (let t of e.querySelectorAll(".pana-token")) t.remove();
			for (let r of t.split("\n")) r && n.add(e, r);
			e.addEventListener("pana-tokens", a), o && (Array.from(e.querySelectorAll("button")).find((e) => e.getAttribute("aria-label") === o) ?? i).focus({ preventScroll: !0 });
		};
		o(t);
		let s = (e) => {
			e.target === i && r(i.value);
		};
		return e.addEventListener("pana-tokens", a), window.addEventListener("keydown", s), {
			update: o,
			destroy() {
				e.removeEventListener("pana-tokens", a), window.removeEventListener("keydown", s);
			}
		};
	}
	var a = ec(), o = R(F(a), 2);
	let s;
	var c = F(o);
	co(c), k(o), Va(o, (e, t) => i?.(e, t), n);
	var l = R(o, 2);
	let u;
	var d = L(l, !0);
	k(a), z(() => {
		s = Ua(o, 1, "pana-tokenizer", null, s, { "pana-tokenizer--error": !!t.error }), o.inert = t.disabled, X(c, "aria-invalid", t.error ? !0 : void 0), c.disabled = t.disabled, u = Ua(l, 1, "pana-field__status", null, u, { "pana-field__status--error": !!t.error }), X(l, "role", t.error ? "alert" : void 0), q(d, t.error || "Press Enter after each choice. Add at least two.");
	}), _o(c, r), K(e, a), et();
}
// com.juanelojga.leads/ui/src/lib/run.ts
function nc(e) {
	return "“" + e + "”" + (/[.!?…]$/u.test(e) ? "" : ".");
}
function rc(e) {
	let t = e.skipped.reduce((e, t) => e + t.count, 0);
	return t ? t.toLocaleString() + " skipped: " + e.skipped.map(({ reason: e, count: t }) => t.toLocaleString() + " " + e).join(", ") + "." : "0 skipped.";
}
function ic(e, t) {
	if (!t) throw new Go("That column no longer exists.");
	return JSON.stringify([
		e,
		t.name,
		t.settings,
		t.only_run_if,
		t.draft
	]);
}
var ac = "The rows to run changed. Check the confirmation again.";
async function oc(e, t, n) {
	let r = e.route, i = () => e.columns.find((e) => e.id === t.column_id), a = ic(e.table?.name, i()), { name: o, settings: s } = i(), c = Math.max(0, ...e.runs.map((e) => e.id)), l = {
		test: "First qualifying test rows",
		selected: "Selected rows",
		all: "All qualifying rows"
	}[t.scope], u = "";
	for (; e.route === r && !e.problem && !e.busy && !e.running;) {
		if (!n.rows) throw new Go("No rows need this column right now.");
		let d = ls(n.rows);
		if (Z(r.screen === "column" ? "test" : "review-run"), !await e.confirm("Run “" + o + "” on " + d + "?", u + l + " in “" + e.table?.name + "”. Research " + nc(s.question || s.ideal_customer || "") + " " + rc(n) + " " + (t.redo ? "Replace earlier research. " : "") + "Pana does the research using saved row values and your allowance. No treg cost.", "Run " + d, !1) || e.route !== r || e.busy) return !1;
		e.busy = "run";
		try {
			let o = await e.api.getTable({ id: r.table });
			if (e.route !== r) return !1;
			let s = o.columns.find((e) => e.id === t.column_id);
			if (!s || ic(o.table.name, s) !== a || t.scope === "selected" && (e.changing || t.row_ids !== JSON.stringify(e.view.selected))) throw await e.refresh(), new Go("The table changed. Check the column and rows before running.");
			let l;
			try {
				await e.api.runStarted({
					...t,
					row_ids: n.reviewed_rows,
					expected_rows: n.rows,
					expected_cost: n.max_cost
				});
			} catch (e) {
				l = e;
			}
			if (await e.refresh(), !l) return !0;
			if (e.route !== r) return e.notice = "Could not confirm the run. Check its progress on the table before retrying.", !1;
			if (e.problem) throw new Go("Could not check the run. Refresh before trying again.");
			if (!(l instanceof Go)) {
				let { revision: t } = JSON.parse(n.reviewed_rows);
				if (e.runs.some((e) => e.id > c && e.start_revision === t)) return !0;
				if (e.running) return e.notice = "Another run started. Your choices are saved. Check progress before retrying.", !1;
				throw new Go("No run started. Check the rows and try again.");
			}
			if (l.message !== ac || e.running || ic(e.table?.name, i()) !== a) throw l;
			t.scope === "selected" && (t = {
				...t,
				row_ids: JSON.stringify(e.view.selected)
			});
			let d = await e.api.runPreview(t);
			u = d.rows === n.rows ? "The rows changed. " : "The count changed. ", n = d;
		} finally {
			e.busy = "", await Ai();
		}
	}
	return !1;
}
// com.juanelojga.leads/ui/src/screens/Progress.svelte
var sc = G("<button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Stop</button>"), cc = G("<button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Resume</button>"), lc = G("<p role=\"alert\"> </p>"), uc = G("<section class=\"progress\"><div class=\"pana-progress-bar\"><div class=\"pana-progress-bar__header\"><span class=\"pana-progress-bar__label\" tabindex=\"-1\"> </span> <span class=\"pana-progress-bar__value\" aria-hidden=\"true\"> </span></div> <div class=\"pana-progress-bar__track-box\"><div class=\"pana-progress-bar__track\" role=\"progressbar\" aria-valuemin=\"0\"><div class=\"pana-progress-bar__fill\"></div></div></div></div> <div class=\"heading\"><div class=\"secondary\" role=\"status\" aria-live=\"polite\" aria-atomic=\"true\"><p> </p></div> <div class=\"toolbar\"><!> <!></div></div> <!></section>");
function dc(e, t) {
	$e(t, !0);
	let n = Ao(t, "store", 7), r = A(() => t.run.stalled || t.run.state === "stopped"), i = A(() => t.run.done + t.run.failed), a = A(() => Math.round(U(i) / Math.max(1, t.run.total) * 100)), o = A(() => t.run.column_name || "Company search"), s = A(() => n().columns.find((e) => e.id === t.run.column_id)?.name), c = A(() => U(s) && U(s) !== U(o) ? " (now named “" + U(s) + "”)" : ""), l = N(""), u = A(() => U(o) + U(c) + " #" + t.run.id + " · " + t.run.scope), d = () => JSON.stringify([
		n().route.table,
		n().table?.name,
		U(u),
		t.run.state,
		t.run.left,
		t.run.stalled,
		t.run.description,
		t.run.resume_revision
	]);
	async function f(e) {
		if (n().busy) return;
		let r = t.run.id, i = d(), a = n().route;
		if (e) {
			let e = ls(t.run.left);
			if (!await n().confirm("Resume " + U(o) + "?", U(u) + " in “" + n().table?.name + "” has " + e + " left. Original request " + nc(t.run.description) + " Pana will research those rows using your allowance. No treg cost.", "Resume " + e, !1)) return;
		}
		n().busy = e ? "resume" : "stop", P(l, "");
		try {
			if (e) {
				if (await n().refresh(), n().route !== a || n().problem || !n().runs.some((e) => e.id === r) || d() !== i) {
					P(l, "The run changed. Check its progress before resuming.");
					return;
				}
				await n().api.runResumed({
					id: r,
					review: t.run
				});
			} else await n().api.runStopped({ id: r });
		} catch (e) {
			P(l, cs(e, "Couldn't update the run. Check its progress and try again."), !0);
		} finally {
			await n().refresh(), n().busy = "";
		}
	}
	var p = uc(), m = F(p);
	let h;
	var g = F(m), _ = F(g), v = L(_, !0), y = L(R(_, 2));
	k(g);
	var b = L(R(g, 2));
	k(m);
	var x = R(m, 2), S = F(x), C = L(F(S));
	k(S);
	var w = R(S, 2), T = F(w), ee = (e) => {
		var t = sc();
		z(() => {
			t.disabled = !!n().busy, X(t, "aria-busy", n().busy === "stop");
		}), W("click", t, () => f(!1)), K(e, t);
	};
	J(T, (e) => {
		t.run.state === "running" && e(ee);
	});
	var te = R(T, 2), E = (e) => {
		var r = cc();
		z(() => {
			r.disabled = !!n().problem || !!n().busy || !!(n().running && n().running.id !== t.run.id), X(r, "aria-busy", n().busy === "resume");
		}), W("click", r, () => f(!0)), K(e, r);
	};
	J(te, (e) => {
		U(r) && e(E);
	}), k(w), k(x);
	var ne = R(x, 2), re = (e) => {
		var t = lc(), n = L(t, !0);
		z(() => q(n, U(l))), K(e, t);
	};
	J(ne, (e) => {
		U(l) && e(re);
	}), k(p), z((e) => {
		h = Ga(m, "", h, { "--pana-progress": `${U(a) ?? ""}%` }), X(_, "id", `progress-${t.run.id ?? ""}`), q(v, U(u)), q(y, `${U(i) ?? ""} / ${t.run.total ?? ""}`), X(b, "aria-labelledby", `progress-${t.run.id ?? ""}`), X(b, "aria-valuemax", t.run.total), X(b, "aria-valuenow", U(i)), q(C, `${t.run.stalled ? "Interrupted" : t.run.state === "stopped" ? "Stopped" : t.run.state === "finished" ? "Finished" : "Running"} · ${t.run.done ?? ""} of ${t.run.total ?? ""} done${t.run.failed ? ", " + t.run.failed + " failed" : ""} · ${e ?? ""} left`);
	}, [() => ls(t.run.left)]), K(e, p), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/screens/Column.svelte
var fc = G("<button type=\"submit\" class=\"pana-button pana-button--primary\"> </button>"), pc = G("<p> </p>"), mc = G("<div class=\"stack\"><div role=\"alert\"><p>This column changed in chat. Choose which edits to keep before continuing.</p> <!></div> <div class=\"actions\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Keep my edits</button> <button type=\"button\" class=\"pana-button pana-button--secondary\">Use chat changes</button></div></div>"), hc = G("<!> <!> <!>", 1), gc = G("<div class=\"fields\"><!> <!></div>"), _c = G("<!> <!>", 1), vc = G("<div class=\"pana-checkbox-input\"><label class=\"pana-checkbox-input__row\"><input type=\"checkbox\" class=\"pana-checkbox\"/> <span class=\"pana-checkbox-input__labels\"><span class=\"pana-checkbox-input__label\">Redo previous answers</span></span></label></div>"), yc = G("<p class=\"secondary\">Wait for this table’s run to finish or stop it first.</p>"), bc = G("<p role=\"alert\"> </p>"), xc = G("<!> <div class=\"heading\"><button id=\"test\" type=\"button\" class=\"pana-button pana-button--secondary\"> </button> <!> <!> <!></div>", 1), Sc = G("<span class=\"pana-list__title\">Empty</span>"), Cc = G("<li class=\"pana-list__item\"><div class=\"pana-list__content\"><span class=\"pana-list__description\"> </span> <!></div></li>"), wc = G("<h2 tabindex=\"-1\" id=\"test-answers\">Test answers</h2> <!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Test answers\"></ul>", 1), Tc = G("<div class=\"actions\"><!></div>"), Ec = G("<div class=\"danger\"><button type=\"button\" class=\"pana-button pana-button--destructive\">Remove column</button> <!></div>"), Dc = G("<div><h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <p class=\"secondary\"> </p></div> <form class=\"stack\" novalidate=\"\"><!> <!> <!> <!> <!> <!> <!> <!></form> <!>", 1);
function Oc(e, t) {
	$e(t, !0);
	let n = (e) => {
		var t = fc(), n = L(t, !0);
		z(() => {
			t.disabled = U(v) || U(b), X(t, "aria-busy", r().busy === "column"), q(n, r().busy === "column" ? "Saving…" : U(l) ? "Save" : "Save column");
		}), K(e, t);
	}, r = Ao(t, "store", 7), i = r().route, a = r().route.table, o = A(() => r().columns.find((e) => e.id === i.column)), s = N(cn(Yo(a, i.column)));
	r().drafts.columns[U(s)] ??= Qo(U(o));
	let c = r().drafts.columns[U(s)], l = A(() => ys(c.type)), u = A(() => r().columns.filter((e) => e.id !== i.column && (!e.draft || e.id === Number(c.condition)))), d = A(() => U(u).find((e) => String(e.id) === c.condition)), f = [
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
	], p = N(""), m = N(""), h = (e) => U(m) === e ? U(p) : "", g = A(() => r().testRun), _ = A(() => U(g)?.state === "running"), v = A(() => !!r().busy), y = A(() => r().columns.find((e) => e.builtin === "name")?.id), b = A(() => c.conflicts.length > 0);
	async function x(e) {
		ns(c, e), P(p, ""), await Ai(), Z("column-name");
	}
	function S() {
		delete r().drafts.columns[U(s)], r().route === i ? r().back({
			screen: "table",
			table: a
		}) : r().refresh();
	}
	function C(e) {
		return e.includes("question") ? "question" : e.includes("kind of answer") ? "answer" : e.includes("choice") || e.includes("5,000") ? "choices" : e.includes("ideal customer") ? "ideal" : e.includes("Only run if") ? "only" : e.includes("type") || e.includes("Fit score works") ? "type" : "column-name";
	}
	async function w() {
		let e = is(c);
		if (i.column) {
			if (!U(o)) throw new Go("That column no longer exists.");
			if (JSON.stringify(is(Qo(U(o)))) !== JSON.stringify(e)) {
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
				}), $o(c);
			}
			return i.column;
		}
		let t = await r().api.columnAdded({
			...e,
			table_id: a,
			type: c.type
		});
		return t.draft && ($o(c), delete r().drafts.columns[U(s)], P(s, Yo(a, t.id), !0), r().drafts.columns[U(s)] = c, r().route === i && r().attachColumn(t.id)), t.id;
	}
	async function T(e) {
		if (e.preventDefault(), !(r().busy || U(b))) {
			r().busy = "column", P(p, "");
			try {
				let e = await w();
				U(l) && (!U(o) || U(o).draft) && await r().api.columnSaved({ id: e }), S();
			} catch (e) {
				P(p, cs(e, "Couldn't save the column. Check your connection and try again."), !0), P(m, C(U(p)), !0), i.column && await r().refresh();
			} finally {
				r().busy = "", await Ai(), r().route === i && U(p) && Z(U(m));
			}
		}
	}
	async function ee() {
		if (U(v) || U(b) || r().running || r().decision || r().problem) return;
		P(p, ""), r().busy = "test";
		let e = !0;
		try {
			let t = await w();
			if (e = !1, await r().refresh(), r().route !== i || r().problem || r().running || U(b)) return;
			let n = {
				column_id: t,
				scope: "test",
				row_ids: "[]",
				redo: c.redo
			}, a = await r().api.runPreview(n);
			if (r().route !== i || (r().busy = "", await Ai(), r().route !== i)) return;
			await oc(r(), n, a) && r().route === i && (c.redo = !1, await Ai(), Z("test-answers"));
		} catch (t) {
			P(p, cs(t, e ? "Couldn't save the draft. Try again." : "Couldn't check the run. Review the rows and try again."), !0), P(m, e ? C(U(p)) : "test", !0), e && i.column && await r().refresh();
		} finally {
			r().busy = "", await Ai(), r().route === i && U(p) && Z(U(m));
		}
	}
	async function te() {
		if (!U(o) || r().busy) return;
		let { name: e, id: t } = U(o), n = r().table?.name;
		if (await r().confirm("Remove “" + e + "”?", "This removes the column and all its values from “" + r().table?.name + "”.", "Remove column")) {
			r().busy = "remove", P(p, "");
			try {
				let a = await r().api.getTable({ id: i.table });
				if (r().route !== i) return;
				if (a.table.name !== n || !a.columns.some((n) => n.id === t && n.name === e)) {
					await r().refresh(), P(m, "remove"), P(p, "The table or column changed. Review the column before removing it.");
					return;
				}
				await r().api.columnRemoved({ id: t }), S();
			} catch (e) {
				P(m, "remove"), P(p, cs(e, "Couldn't remove the column. Try again."), !0);
			} finally {
				r().busy = "";
			}
		}
	}
	var E = Dc(), ne = I(E), re = F(ne), ie = L(re, !0), ae = L(R(re, 2), !0);
	k(ne);
	var oe = R(ne, 2), se = F(oe), ce = (e) => {
		var t = mc(), n = F(t);
		Y(R(F(n), 2), 16, () => c.conflicts, (e) => e, (e, t) => {
			var n = pc(), i = L(n);
			z((e) => q(i, `${t ?? ""} in chat · ${e ?? ""}`), [() => rs(c, t, r().columns)]), K(e, n);
		}), k(n);
		var i = R(n, 2), a = F(i), o = R(a, 2);
		k(i), k(t), W("click", a, () => x(!1)), W("click", o, () => x(!0)), K(e, t);
	};
	J(se, (e) => {
		U(b) && e(ce);
	});
	var le = R(se, 2);
	{
		let e = A(() => h("column-name"));
		$(le, {
			id: "column-name",
			label: "Column name",
			placeholder: "Country",
			get disabled() {
				return U(v);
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
	var ue = R(le, 2), de = (e) => {
		var t = pc(), n = L(t);
		z(() => q(n, `Type · ${gs[c.type] ?? ""}${U(o)?.draft ? " · Draft" : ""}`)), K(e, t);
	}, fe = (e) => {
		{
			let t = A(() => h("type"));
			$(e, {
				id: "type",
				label: "Column type",
				get options() {
					return vs;
				},
				get disabled() {
					return U(v);
				},
				get error() {
					return U(t);
				},
				onchange: () => P(p, ""),
				get value() {
					return c.type;
				},
				set value(e) {
					c.type = e;
				}
			});
		}
	};
	J(ue, (e) => {
		i.column ? e(de) : e(fe, -1);
	});
	var pe = R(ue, 2), me = (e) => {
		var t = hc(), n = I(t);
		{
			let e = A(() => h("question"));
			$(n, {
				id: "question",
				label: "Question",
				kind: "textarea",
				hint: "Refer to a column by name, like {Name} or {Domain}.",
				get disabled() {
					return U(v);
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
			let e = A(() => h("answer"));
			$(r, {
				id: "answer",
				label: "Kind of answer",
				get options() {
					return f;
				},
				get disabled() {
					return U(v);
				},
				get error() {
					return U(e);
				},
				onchange: () => P(p, ""),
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
				let t = A(() => h("choices"));
				tc(e, {
					get error() {
						return U(t);
					},
					get disabled() {
						return U(v);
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
	}, he = (e) => {
		{
			let t = A(() => h("ideal"));
			$(e, {
				id: "ideal",
				label: "Ideal customer",
				kind: "textarea",
				hint: "Pana gives each company a Fit, Maybe or No fit score with a reason.",
				get disabled() {
					return U(v);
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
	}, ge = (e) => {
		{
			let t = A(() => h("choices"));
			$(e, {
				id: "choices",
				label: "Choices",
				hint: "One choice per line, up to 50.",
				kind: "textarea",
				get disabled() {
					return U(v);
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
	J(pe, (e) => {
		c.type === "ai" ? e(me) : c.type === "fit_score" ? e(he, 1) : c.type === "choice" && e(ge, 2);
	});
	var _e = R(pe, 2), ve = (e) => {
		var t = _c(), n = I(t);
		{
			let e = A(() => [{
				label: "No condition",
				value: ""
			}, ...U(u).map((e) => ({
				value: String(e.id),
				label: e.name
			}))]), t = A(() => h("only"));
			$(n, {
				id: "only",
				label: "Only run if",
				get disabled() {
					return U(v);
				},
				get options() {
					return U(e);
				},
				get error() {
					return U(t);
				},
				onchange: () => {
					c.value = "", P(p, "");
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
			var t = gc(), n = F(t);
			{
				let e = A(() => Cs(Ss));
				$(n, {
					id: "condition",
					label: "Condition",
					get options() {
						return U(e);
					},
					get disabled() {
						return U(v);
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
					let t = A(() => U(d) && c.op.startsWith("is") ? ws(U(d)) : void 0);
					$(e, {
						id: "condition-value",
						label: "Value",
						get options() {
							return U(t);
						},
						get disabled() {
							return U(v);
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
	J(_e, (e) => {
		U(l) && e(ve);
	});
	var ye = R(_e, 2), D = (e) => {
		var t = xc(), i = I(t), a = (e) => {
			var t = vc(), n = F(t), i = F(n);
			co(i), Ce(2), k(n), k(t), z(() => i.disabled = U(v) || !!r().running), bo(i, () => c.redo, (e) => c.redo = e), K(e, t);
		};
		J(i, (e) => {
			U(g) && e(a);
		});
		var o = R(i, 2), s = F(o), l = L(s, !0), u = R(s, 2), d = (e) => {
			n(e);
		};
		J(u, (e) => {
			U(g) || e(d);
		});
		var f = R(u, 2), m = (e) => {
			K(e, yc());
		};
		J(f, (e) => {
			r().running && !U(_) && e(m);
		});
		var y = R(f, 2), x = (e) => {
			var t = bc(), n = L(t, !0);
			z(() => q(n, U(p))), K(e, t);
		}, S = A(() => h("test"));
		J(y, (e) => {
			U(S) && e(x);
		}), k(o), z(() => {
			s.disabled = U(v) || U(b) || !!r().running || !!r().problem, X(s, "aria-busy", r().busy === "test" || r().busy === "run"), q(l, U(_) && U(g) ? "Testing · " + (U(g).done + U(g).failed) + " of " + U(g).total : r().busy === "test" ? "Checking rows…" : r().busy === "run" ? "Starting…" : "Test on 5 rows");
		}), W("click", s, ee), K(e, t);
	};
	J(ye, (e) => {
		U(l) && (!U(o) || U(o).draft) && e(D);
	});
	var be = R(ye, 2), O = (e) => {
		var t = wc(), n = R(I(t), 2);
		dc(n, {
			get store() {
				return r();
			},
			get run() {
				return U(g);
			}
		});
		var i = R(n, 2);
		Y(i, 21, () => r().testRows, (e) => e.id, (e, t) => {
			let n = A(() => U(t).cells[U(o).id]);
			var r = Cc(), i = F(r), a = F(i), s = L(a, !0), c = R(a, 2), l = (e) => {
				Fs(e, {
					get cell() {
						return U(n);
					},
					get type() {
						return U(o).type;
					}
				});
			}, u = (e) => {
				K(e, Sc());
			};
			J(c, (e) => {
				U(n) ? e(l) : e(u, -1);
			}), k(i), k(r), z(() => q(s, U(y) && U(t).cells[U(y)]?.value || "Row " + U(t).id)), K(e, r);
		}), k(i), K(e, t);
	};
	J(be, (e) => {
		U(o) && U(g) && e(O);
	});
	var xe = R(be, 2), Se = (e) => {
		var t = Tc(), r = F(t);
		n(r), k(t), K(e, t);
	};
	J(xe, (e) => {
		(U(g) || !U(l) || U(o) && !U(o).draft) && e(Se);
	}), k(oe);
	var we = R(oe, 2), Te = (e) => {
		var t = Ec(), n = F(t), i = R(n, 2), a = (e) => {
			var t = bc(), n = L(t, !0);
			z(() => q(n, U(p))), K(e, t);
		};
		J(i, (e) => {
			U(m) === "remove" && U(p) && e(a);
		}), k(t), z(() => {
			n.disabled = !!r().busy, X(n, "aria-busy", r().busy === "remove");
		}), W("click", n, te), K(e, t);
	};
	J(we, (e) => {
		U(o) && e(Te);
	}), z(() => {
		q(ie, U(o) ? "Edit column" : "Add column"), q(ae, r().table?.name);
	}), Zi("submit", oe, T), K(e, E), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/lib/Confirm.svelte
var kc = G("<dialog class=\"pana-dialog pana-dialog--alert\" role=\"alertdialog\" aria-labelledby=\"decision-title\" aria-describedby=\"decision-text\" style=\"--pana-dialog-width: 420px\"><form method=\"dialog\" class=\"pana-dialog__form\"><div class=\"decision-text\" role=\"region\" aria-label=\"Confirmation details\"><div class=\"pana-dialog__header\"><div class=\"pana-dialog__titles\"><h2 id=\"decision-title\" class=\"pana-dialog__title\"> </h2></div></div> <div class=\"pana-dialog__content\"><span id=\"decision-text\"> </span></div></div> <div class=\"pana-dialog__footer\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Cancel</button> <button type=\"button\" data-pana-haptic=\"press\"> </button></div></form></dialog>");
function Ac(e, t) {
	$e(t, !0);
	let n, r, i, a = N(!1), o = !1;
	function s(e = !1) {
		o || (o = !0, n.open && n.close(), t.decision.resolve(e));
	}
	jo(() => {
		let e = document.activeElement;
		n.showModal(), r.focus();
		let t = () => {
			P(a, i.scrollHeight > i.clientHeight);
		}, o = typeof ResizeObserver > "u" ? null : new ResizeObserver(t);
		return o?.observe(i), t(), () => {
			o?.disconnect(), s(), (e instanceof HTMLElement && e.isConnected && e !== document.body && !e.matches(":disabled") ? e : document.getElementById("screen-heading"))?.focus({ preventScroll: !0 });
		};
	});
	var c = kc(), l = F(c), u = F(l), d = F(u), f = F(d), p = L(F(f), !0);
	k(f), k(d);
	var m = R(d, 2), h = L(F(m), !0);
	k(m), k(u), To(u, (e) => i = e, () => i);
	var g = R(u, 2), _ = F(g);
	Or(_, !0), To(_, (e) => r = e, () => r);
	var v = R(_, 2);
	let y;
	var b = L(v, !0);
	k(g), k(l), k(c), To(c, (e) => n = e, () => n), z(() => {
		X(u, "tabindex", U(a) ? 0 : void 0), q(p, t.decision.title), q(h, t.decision.detail), y = Ua(v, 1, "pana-button", null, y, {
			"pana-button--destructive": t.decision.destructive,
			"pana-button--primary": !t.decision.destructive
		}), q(b, t.decision.action);
	}), Zi("cancel", c, () => s()), Zi("close", c, () => s()), Zi("submit", l, (e) => e.preventDefault()), W("click", _, () => s()), W("click", v, () => s(!0)), K(e, c), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/screens/Tables.svelte
var jc = G("<div class=\"pana-empty-state\" role=\"status\"><div class=\"pana-empty-state__icon\" aria-hidden=\"true\"><!></div> <div class=\"pana-empty-state__text\"><h2 class=\"pana-empty-state__title\">No tables yet</h2> <p class=\"pana-empty-state__description\">Create a table to collect and research companies, or bring a CSV.</p> <p class=\"pana-empty-state__description\">Ask Pana: Find 50 hospital software companies in Texas</p></div></div>"), Mc = G("<span class=\"pana-list__description\"> </span>"), Nc = G("<li class=\"pana-list__item\"><button type=\"button\" class=\"record\"><span class=\"pana-list__start\"><span class=\"pana-avatar pana-avatar--rounded\" aria-hidden=\"true\"><span class=\"pana-avatar__initials\"> </span></span></span> <span class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> </span> <!></span></button> <span class=\"pana-list__end\"><button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button\" data-pana-menu-align=\"end\"><!></button></span></li>"), Pc = G("<ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Tables\"></ul>"), Fc = G("<p class=\"secondary\"> </p>"), Ic = G("<!> <!>", 1), Lc = G("<div class=\"heading\"><h1 tabindex=\"-1\" id=\"screen-heading\">Tables</h1> <button type=\"button\" class=\"pana-button pana-button--primary\" id=\"new-table\"><!>New table</button></div> <!> <dialog class=\"pana-dialog\" data-purpose=\"form\" aria-labelledby=\"name-title\"><form class=\"pana-dialog__form\"><div class=\"pana-dialog__header\"><div class=\"pana-dialog__titles\"><h2 class=\"pana-dialog__title\" id=\"name-title\" tabindex=\"-1\"> </h2></div></div> <div class=\"pana-dialog__content stack\"><!></div> <div class=\"pana-dialog__footer\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Cancel</button> <button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form></dialog>", 1);
function Rc(e, t) {
	$e(t, !0);
	let n = Ao(t, "store", 7), r = N(null), i = N(!1), a = N(""), o = A(() => U(i) ? "Duplicate table" : "Rename table"), s, c = N(""), l = A(() => n().drafts.names);
	async function u(e, t) {
		if (n().busy) return;
		let { name: o, id: u, rows: d } = e;
		if (Z("actions-" + u), t === "Delete") {
			if (!await n().confirm("Delete “" + o + "”?", "This removes " + ls(d) + ", all columns and any runs. This cannot be undone.", "Delete table")) return;
			n().busy = "delete";
			try {
				let e = await n().api.getTable({ id: u });
				e.table.rows !== d || e.table.name !== o ? n().notice = "The table changed. Review it before deleting." : await n().api.tableRemoved({ id: u }), await n().refresh(), Z();
			} catch (e) {
				n().notice = cs(e, "Couldn't delete the table. Try again.");
			} finally {
				n().busy = "";
			}
		} else P(c, ""), P(r, e, !0), P(i, t === "Duplicate"), P(a, t + "-" + u), U(l)[U(a)] ??= U(i) ? "" : o, await Ai(), s.showModal(), Z("rename");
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
			P(c, cs(e, U(i) ? "Couldn't duplicate the table. Check your tables before retrying." : "Couldn't save the name. Try again."), !0);
		} finally {
			n().busy = "", await Ai(), U(c) && Z("rename");
		}
	}
	var f = Lc(), p = I(f), m = R(F(p), 2);
	Us(F(m), { name: "add-01" }), Ce(), k(m), k(p);
	var h = R(p, 2), g = (e) => {
		var t = jc(), n = F(t);
		Us(F(n), {
			name: "table",
			class: "pana-icon pana-icon--lg pana-icon--secondary"
		}), k(n), Ce(2), k(t), K(e, t);
	}, _ = (e) => {
		var t = Pc();
		Y(t, 21, () => n().tables, (e) => e.id, (e, t) => {
			let r = A(() => U(t).last_run);
			var i = Nc(), a = F(i), o = F(a), s = F(o), c = L(F(s), !0);
			k(s), k(o);
			var l = R(o, 2), d = F(l), f = L(d, !0), p = R(d, 2), m = L(p), h = R(p, 2), g = (e) => {
				var t = Mc(), n = L(t);
				z(() => q(n, `${U(r).kind === "company_search" ? "Search" : "Research"}
                ${U(r).state ?? ""} · ${U(r).done ?? ""} of ${U(r).total ?? ""}`)), K(e, t);
			};
			J(h, (e) => {
				U(r) && e(g);
			}), k(l), k(a);
			var _ = R(a, 2), v = F(_);
			Us(F(v), { name: "more-horizontal" }), k(v), Va(v, (e, t) => Po?.(e, t), () => (e) => u(U(t), e)), k(_), k(i), z((e, n, r) => {
				X(a, "id", `table-${U(t).id ?? ""}`), q(c, e), q(f, U(t).name), q(m, `${U(t).kind === "companies" ? "Companies" : "People"} · ${n ?? ""} · ${r ?? ""}`), X(v, "id", `actions-${U(t).id ?? ""}`), X(v, "aria-label", `Actions for ${U(t).name ?? ""}`);
			}, [
				() => Array.from(U(t).name).slice(0, 2).join("").toUpperCase(),
				() => ls(U(t).rows),
				() => ls(U(t).columns, "column")
			]), W("click", a, () => n().open({
				screen: "table",
				table: U(t).id
			})), K(e, i);
		}), k(t), K(e, t);
	};
	J(h, (e) => {
		n().tables.length ? e(_, -1) : e(g);
	});
	var v = R(h, 2), y = F(v), b = F(y), x = F(b), S = L(F(x), !0);
	k(x), k(b);
	var C = R(b, 2), w = F(C), T = (e) => {
		var t = Ic(), o = I(t), s = (e) => {
			var t = Fc(), n = L(t);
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
	J(w, (e) => {
		U(r) && e(T);
	}), k(C);
	var ee = R(C, 2), te = F(ee), E = R(te, 2), ne = L(E, !0);
	k(ee), k(y), k(v), Va(v, (e) => Fo?.(e)), To(v, (e) => s = e, () => s), z(() => {
		q(S, U(o)), E.disabled = !!n().busy, X(E, "aria-busy", !!n().busy), q(ne, n().busy ? U(i) ? "Duplicating…" : "Saving…" : U(o));
	}), W("click", m, () => n().open({ screen: "new" })), Zi("close", v, () => {
		U(r) && Z("actions-" + U(r).id), P(r, null);
	}), Zi("submit", y, d), W("click", te, () => s.close()), K(e, f), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/screens/Import.svelte
var zc = G("<p> </p>"), Bc = G("<div class=\"stack\" role=\"status\"><h2 tabindex=\"-1\" id=\"import-result\"> </h2> <!> <p> </p> <div class=\"actions\"><button class=\"pana-button pana-button--primary\" type=\"button\">View table</button></div></div>"), Vc = G("<p class=\"pana-field__status pana-field__status--error\" role=\"alert\" id=\"import-error\"> </p>"), Hc = G("<div class=\"pana-field\"><label for=\"csv\" class=\"pana-field__label\">CSV file · up to 5 MiB</label> <label class=\"pana-file-input pana-file-input--dropzone\" data-pana-file-input=\"\"><span> </span> <input class=\"pana-file-input__native\" type=\"file\" accept=\".csv,.tsv,.txt,text/csv\" id=\"csv\"/></label> <ul class=\"pana-file-input__files\"></ul> <!></div>"), Uc = G("<th scope=\"col\" data-width=\"1fr\" data-min-width=\"154\"> </th>"), Wc = G("<td> </td>"), Gc = G("<tr></tr>"), Kc = G("<p role=\"alert\" tabindex=\"-1\" id=\"import-error\"> </p>"), qc = G("<h2 id=\"preview-heading\" tabindex=\"-1\"> </h2> <div class=\"pana-table-scroll\" aria-label=\"First five rows\" role=\"region\"><table aria-label=\"First five rows\" class=\"pana-table\" data-pana-table=\"\"><thead><tr></tr></thead><tbody></tbody></table></div> <div class=\"fields\"></div> <!> <!> <div class=\"actions\"><button class=\"pana-button pana-button--primary\" type=\"button\"> </button></div>", 1), Jc = G("<div class=\"actions\"><button class=\"pana-button pana-button--primary\" type=\"button\"> </button></div>"), Yc = G("<!> <!>", 1);
function Xc(e, t) {
	$e(t, !0);
	let n = Ao(t, "store", 7), r = Ao(t, "draft", 15), i = n().route, a = N(""), o = N("");
	function s() {
		if (U(a) === "Map a file column to Domain.") return "map-" + Math.max(0, U(d).preview?.headers.findIndex((e) => e.toLowerCase() === "domain") ?? 0);
		if (U(a).includes("duplicates by")) return "dedupe";
		let e = new zo(), t = new zo(U(d).targets.map((e) => e.name.toLowerCase()));
		for (let [n, r] of U(d).mapping.entries()) if ("column_id" in r) {
			if (U(a) === "Map each table column once." && e.has(r.column_id)) return "map-" + n;
			e.add(r.column_id);
		} else if ("new" in r) {
			let e = r.new.name.trim().toLowerCase();
			if (!e && U(a) === "Enter a column name." || Array.from(e).length > 200 && U(a).startsWith("Use 200 characters") || t.has(e) && U(a).startsWith("This table already has a column") || t.size >= 50 && U(a).startsWith("A table can have up to 50 columns")) return "map-" + n;
			t.add(e);
		}
		return "";
	}
	let c = N(0), l = N(!1), u = A(() => r().method === "Paste rows"), d = A(() => U(u) ? r().paste : r().csv), f = A(() => U(u) ? "paste" : "csv"), p = A(() => !!n().busy || U(l)), m = 5242880, h = A(() => U(d).preview), g = A(() => [
		{
			value: "skip",
			label: "Skip"
		},
		{
			value: "new",
			label: "New text column"
		},
		...U(d).targets.filter(bs).map((e) => ({
			value: String(e.id),
			label: e.name
		}))
	]);
	function _(e) {
		return "skip" in e ? "skip" : "new" in e ? "new" : String(e.column_id);
	}
	function v(e, t) {
		P(o, ""), P(a, ""), U(d).mapping[e] = t === "skip" ? { skip: !0 } : t === "new" ? { new: {
			name: U(d).preview.headers[e],
			type: "text"
		} } : { column_id: Number(t) };
	}
	function y(e) {
		U(d).text !== e && (U(d).text = e, U(d).preview = null, U(d).importId = 0), P(a, "");
	}
	function b(e) {
		let t = 0, n = async (e) => {
			let n = ++t, r = e.detail.files;
			if (P(l, !1), U(d).fileName = r.length === 1 ? r[0].name : "", y(""), !r.length) {
				await Ai(), n === t && Z("csv");
				return;
			}
			if (r.length > 1) {
				P(a, "Choose one CSV file. Remove the other files to continue.");
				return;
			}
			let i = r[0];
			P(l, !0);
			try {
				if (i.size > m) {
					P(a, "This file is too large to import.");
					return;
				}
				let e = await i.arrayBuffer();
				n === t && y(new TextDecoder("utf-8", { fatal: !0 }).decode(e));
			} catch {
				n === t && P(a, "Could not read this file. Choose a UTF-8 CSV.");
			} finally {
				n === t && P(l, !1);
			}
		};
		return e.addEventListener("pana-files", n), { destroy() {
			t++, P(l, !1), e.removeEventListener("pana-files", n);
		} };
	}
	async function x() {
		if (!U(p)) {
			if (!n().route.table && !r().name.trim()) return t.fail("new-name", "Enter a table name.");
			if (Array.from(r().name).length > 200) return t.fail("new-name", "Use 200 characters or fewer for the table name.");
			if (!U(d).text.trim()) P(a, U(a) || "This file is empty.", !0), Z(U(f));
			else if (new TextEncoder().encode(U(d).text).length > m) P(a, "This file is too large to import."), Z(U(f));
			else {
				n().busy = "upload", P(c, 0), P(a, "");
				try {
					let e = await t.ensureTable(), { columns: r } = await n().api.getTable({ id: e });
					U(d).targets = r, U(d).importId || (U(d).importId = (await n().api.importStarted({ table_id: e })).import_id);
					let i = U(d).importId, a = U(d).text;
					for (let e = 0, t = 0; e < a.length; t++) {
						let r = Math.min(e + 2e4, a.length);
						r < a.length && /[\uD800-\uDBFF]/.test(a[r - 1]) && r--, await n().api.importChunkAdded({
							import_id: i,
							position: t,
							text: a.slice(e, r)
						}), e = r, P(c, Math.round(e * 100 / a.length), !0);
					}
					let o = await n().api.importPreview({ import_id: i });
					JSON.stringify(o.headers) !== U(d).sent && (U(d).dedupe = "", U(d).mapping = o.suggested, U(d).sent = JSON.stringify(o.headers)), U(d).preview = o;
				} catch (e) {
					P(a, cs(e, "Could not send this file. Try again."), !0), U(a).includes("no longer exists") && (U(d).importId = 0);
				} finally {
					n().busy = "", await Ai(), n().route === i && Z(U(a) ? U(f) : "preview-heading");
				}
			}
		}
	}
	async function S() {
		if (!U(p) && U(d).preview) {
			n().busy = "import", P(a, "");
			try {
				r(r().result = await n().api.importFinished({
					import_id: U(d).importId,
					mapping: JSON.stringify(U(d).mapping),
					dedupe_by: U(d).dedupe
				}), !0);
				let e = r().tableId || i.table;
				n().drafts.create[e] === r() && delete n().drafts.create[e], n().route !== i && n().refresh(), U(d).text = "", U(d).preview = null, U(d).mapping = [];
			} catch (e) {
				P(a, cs(e, "Couldn’t import. Retry the same mapping."), !0), P(o, s(), !0), U(a).includes("no longer exists") && (U(d).importId = 0, U(d).preview = null, P(a, U(a) + " Check the table for imported rows first."));
			} finally {
				n().busy = "", await Ai(), n().route === i && Z(U(a) ? U(d).preview ? U(o) || "import-error" : U(f) : "import-result");
			}
		}
	}
	var C = la(), w = I(C), T = (e) => {
		var i = Bc(), a = F(i), o = L(a), s = R(a, 2);
		Y(s, 17, () => r().result.skipped, (e) => e.reason, (e, t) => {
			var n = zc(), r = L(n);
			z(() => q(r, `${U(t).reason ?? ""} · ${U(t).count ?? ""}`)), K(e, n);
		});
		var c = R(s, 2), l = L(c), u = L(R(c, 2));
		k(i), z((e, t) => {
			q(o, `Imported ${e ?? ""}`), q(l, `${t ?? ""} left empty`);
		}, [() => ls(r().result.imported), () => ls(r().result.dropped_values, "invalid value")]), W("click", u, () => t.done(n().route.table || r().tableId)), K(e, i);
	}, ee = (e) => {
		var t = Yc(), i = I(t), s = (e) => {
			{
				let t = A(() => U(h) ? "" : U(a));
				$(e, {
					id: "paste",
					label: "Rows with headings",
					hint: "Use commas, semicolons or tabs. Up to 5 MiB.",
					kind: "textarea",
					get value() {
						return U(d).text;
					},
					onchange: y,
					get disabled() {
						return U(p);
					},
					get error() {
						return U(t);
					}
				});
			}
		}, f = (e) => {
			var t = Hc(), r = R(F(t), 2), i = F(r), o = L(i, !0), s = R(i, 2);
			k(r), Va(r, (e) => b?.(e));
			var c = R(r, 2), l = R(c, 2), u = (e) => {
				var t = Vc(), n = L(t, !0);
				z(() => q(n, U(a))), K(e, t);
			};
			J(l, (e) => {
				U(a) && !U(h) && e(u);
			}), k(t), z(() => {
				r.inert = !!n().busy, q(o, U(d).fileName || "Drop a file here or choose a CSV"), X(s, "aria-invalid", !!U(a) && !U(h)), X(s, "aria-describedby", U(a) && !U(h) ? "import-error" : void 0), s.disabled = U(p), c.inert = !!n().busy;
			}), K(e, t);
		};
		J(i, (e) => {
			U(u) ? e(s) : e(f, -1);
		});
		var m = R(i, 2), C = (e) => {
			var t = qc(), n = I(t), r = L(n), i = R(n, 2), s = F(i), c = F(s), l = F(c);
			Y(l, 21, () => U(h).headers, Da, (e, t, n) => {
				var r = Uc();
				X(r, "data-key", n);
				var i = L(r, !0);
				z(() => q(i, U(t) || "Unnamed")), K(e, r);
			}), k(l), k(c);
			var u = R(c);
			Y(u, 21, () => U(h).sample, Da, (e, t) => {
				var n = Gc();
				Y(n, 21, () => U(t), Da, (e, t) => {
					var n = Wc(), r = L(n, !0);
					z(() => q(r, U(t))), K(e, n);
				}), k(n), K(e, n);
			}), k(u), k(s), Va(s, (e, t) => No?.(e, t), () => ["PanaTable"]), k(i);
			var f = R(i, 2);
			Y(f, 21, () => U(h).headers, Da, (e, t, n) => {
				{
					let r = A(() => U(t) || "column " + (n + 1)), i = A(() => U(o) === "map-" + n ? U(a) : ""), s = A(() => _(U(d).mapping[n]));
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
							return U(p);
						}
					});
				}
			}), k(f);
			var m = R(f, 2);
			{
				let e = A(() => [{
					value: "",
					label: "None"
				}, ...U(h).headers.map((e) => ({
					value: e,
					label: e
				}))]), t = A(() => U(o) === "dedupe" ? U(a) : "");
				$(m, {
					id: "dedupe",
					label: "Remove duplicates by",
					get options() {
						return U(e);
					},
					get error() {
						return U(t);
					},
					get disabled() {
						return U(p);
					},
					get value() {
						return U(d).dedupe;
					},
					set value(e) {
						U(d).dedupe = e;
					}
				});
			}
			var y = R(m, 2), b = (e) => {
				var t = Kc(), n = L(t, !0);
				z(() => q(n, U(a))), K(e, t);
			};
			J(y, (e) => {
				U(a) && !U(o) && e(b);
			});
			var x = R(y, 2), C = F(x), w = L(C, !0);
			k(x), z((e, t) => {
				q(r, `Preview · ${e ?? ""}`), X(C, "aria-busy", U(p)), C.disabled = U(p), q(w, t);
			}, [() => ls(U(h).rows), () => U(p) ? "Importing…" : "Import " + ls(U(h).rows)]), W("click", C, S), K(e, t);
		}, w = (e) => {
			var t = Jc(), i = F(t), a = L(i, !0);
			k(t), z(() => {
				X(i, "aria-busy", U(p)), i.disabled = U(p), q(a, U(l) ? "Reading…" : U(p) ? "Sending " + U(c) + "%" : n().route.table || r().tableId ? "Preview rows" : "Create table and preview");
			}), W("click", i, x), K(e, t);
		};
		J(m, (e) => {
			U(h) ? e(C) : e(w, -1);
		}), K(e, t);
	};
	J(w, (e) => {
		r().result ? e(T) : e(ee, -1);
	}), K(e, C), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/screens/NewTable.svelte
var Zc = G("<label class=\"pana-radio-list__item\"><input class=\"pana-radio\" type=\"radio\" name=\"method\"/> <span class=\"pana-radio-list__content\"><span class=\"pana-radio-list__label\"> </span></span></label>"), Qc = G("<!> <!>", 1), $c = G("<p class=\"secondary\">The table already exists. You can retry here or start another table.</p> <button type=\"button\" class=\"pana-button pana-button--secondary\">Use a new table</button>", 1), el = G("<p role=\"alert\"> </p> <button type=\"button\" class=\"pana-button pana-button--secondary\"> </button>", 1), tl = G("<div class=\"actions\"><button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div>"), nl = G("<h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <form class=\"stack\" novalidate=\"\"><div class=\"pana-field\" role=\"radiogroup\" aria-labelledby=\"method-label\"><div class=\"pana-field__labels\"><span id=\"method-label\" class=\"pana-field__label\">How would you like to start?</span></div> <div class=\"pana-radio-list\"></div></div> <!> <!> <!></form>", 1);
function rl(e, t) {
	$e(t, !0);
	let n = [], r = Ao(t, "store", 7), i = r().route, a = r().route.table ?? 0;
	r().drafts.create[a] ??= Jo();
	let o = r().drafts.create[a], s = a ? ["Import CSV", "Paste rows"] : [
		"Find companies",
		"Import CSV",
		"Paste rows",
		"Start empty"
	];
	a && !s.includes(o.method) && (o.method = "Import CSV");
	let c = N(cn(o)), l = N(""), u = N(""), d = A(() => U(c).method === "Find companies"), f = A(() => U(c).method === "Import CSV" || U(c).method === "Paste rows"), p = [{
		value: "companies",
		label: "Companies"
	}, {
		value: "people",
		label: "People"
	}];
	async function m() {
		if (a) return a;
		if (!U(c).tableId) {
			let e = await r().api.tableCreated({
				name: U(c).name,
				kind: U(d) ? "companies" : U(c).kind
			});
			U(c).tableId = e.id, U(f) && (r().drafts.create[e.id] = U(c), r().drafts.create[0] === U(c) && delete r().drafts.create[0], r().route === i && r().attachImport(e.id));
		}
		return U(c).tableId;
	}
	function h(e) {
		r().drafts.create[a] === U(c) && delete r().drafts.create[a], r().drafts.create[e] === U(c) && delete r().drafts.create[e], r().route === i ? a ? r().back({
			screen: "table",
			table: e
		}) : r().open({
			screen: "table",
			table: e
		}, !0) : r().refresh();
	}
	function g(e, t) {
		P(u, e, !0), P(l, t, !0), Ai().then(() => {
			r().route === i && Z(e);
		});
	}
	let _ = "Could not check whether the search started. Check its status before retrying.";
	async function v() {
		U(c).checkRun = !0;
		try {
			let { items: e } = await r().api.listRuns({ table_id: U(c).tableId }), t = e.some((e) => e.id > U(c).previousRun && e.kind === "company_search" && e.description === U(c).description.trim() && e.total === Number(U(c).maximum));
			return !U(c).startError && t ? (h(U(c).tableId), !0) : (U(c).previousRun = Math.max(U(c).previousRun, ...e.map((e) => e.id)), U(c).checkRun = !1, U(c).startError || e.some((e) => e.state === "running") ? (g("description", U(c).startError || "This table already has a run in progress. Stop it or wait for it to finish."), !0) : !1);
		} catch (e) {
			return e instanceof Go && e.message === "That table no longer exists." ? (U(c).tableId = 0, U(c).checkRun = !1, g("new-name", e.message)) : P(l, _), !0;
		}
	}
	async function y() {
		if (!r().busy) {
			r().busy = "check";
			try {
				await v() || g("description", "No search started. Review the description and try again.");
			} finally {
				r().busy = "";
			}
		}
	}
	async function b(e) {
		if (e.preventDefault(), r().busy || U(f) || U(c).checkRun) return;
		P(l, ""), P(u, "");
		let t = U(c).name.trim(), n = U(c).description.trim(), i = Number(U(c).maximum);
		if (!a && !t) return g("new-name", "Enter a table name.");
		if (Array.from(t).length > 200) return g("new-name", "Use 200 characters or fewer for the table name.");
		if (U(d)) {
			if (!n) return g("description", "Describe the companies to find.");
			if (Array.from(n).length > 1e3) return g("description", "Use 1,000 characters or fewer for the description.");
			if (!Number.isInteger(i) || i < 1 || i > 100) return g("maximum", "Ask for 1 to 100 companies per run.");
			if (!await r().confirm("Find companies for “" + t + "”?", n + " · Up to " + i + " companies. Pana uses your research allowance. No treg cost.", "Find " + i + " " + (i === 1 ? "company" : "companies"), !1)) return;
		}
		r().busy = "create";
		try {
			let e = await m();
			U(d) && await r().api.companySearchStarted({
				table_id: e,
				description: n,
				max_rows: i,
				try_treg: !1,
				expected_cost: 0
			}), h(e);
		} catch (e) {
			if (U(d) && U(c).tableId && (U(c).startError = e instanceof Go ? e.message : "", await v())) return;
			g(U(c).tableId ? "description" : "new-name", cs(e, "Couldn't save. Check your connection and try again."));
		} finally {
			r().busy = "";
		}
	}
	var x = nl(), S = I(x), C = L(S, !0), w = R(S, 2), T = F(w), ee = R(F(T), 2);
	Y(ee, 20, () => s, (e) => e, (e, t) => {
		var i = Zc(), o = F(i);
		co(o);
		var s, d = R(o, 2), f = L(F(d), !0);
		k(d), k(i), z(() => {
			o.disabled = !!r().busy || !!U(c).result || !!U(c).tableId && !a, s !== (s = t) && (o.value = (o.__value = s) ?? ""), q(f, t);
		}), W("change", o, () => {
			P(l, ""), P(u, "");
		}), yo(n, [], o, () => U(c).method, (e) => U(c).method = e), K(e, i);
	}), k(ee), k(T);
	var te = R(T, 2), E = (e) => {
		var t = Qc(), n = I(t);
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
						return p;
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
	J(te, (e) => {
		a || e(E);
	});
	var ne = R(te, 2), re = (e) => {
		var t = Qc(), n = I(t);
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
		K(e, t);
	};
	J(ne, (e) => {
		U(d) && e(re);
	});
	var ie = R(ne, 2), ae = (e) => {
		var t = la();
		va(I(t), () => U(c).method, (e) => {
			Xc(e, {
				get store() {
					return r();
				},
				ensureTable: m,
				done: h,
				fail: g,
				get draft() {
					return U(c);
				},
				set draft(e) {
					P(c, e, !0);
				}
			});
		}), K(e, t);
	}, oe = (e) => {
		var t = Qc(), n = I(t), i = (e) => {
			var t = $c(), n = R(I(t), 2);
			z(() => n.disabled = !!r().busy), W("click", n, () => {
				U(c).tableId = 0, U(c).checkRun = !1, P(u, ""), P(l, "");
			}), K(e, t);
		};
		J(n, (e) => {
			U(c).tableId && !U(c).checkRun && e(i);
		});
		var a = R(n, 2), o = (e) => {
			var t = el(), n = I(t), i = L(n, !0), a = R(n, 2), o = L(a, !0);
			z(() => {
				q(i, U(l) || _), a.disabled = !!r().busy, X(a, "aria-busy", r().busy === "check"), q(o, r().busy === "check" ? "Checking…" : "Check search status");
			}), W("click", a, y), K(e, t);
		}, s = (e) => {
			var t = tl(), n = F(t), i = L(n, !0);
			k(t), z(() => {
				n.disabled = !!r().busy, X(n, "aria-busy", !!r().busy), q(i, r().busy ? "Saving…" : U(d) ? "Find companies" : "Create table");
			}), K(e, t);
		};
		J(a, (e) => {
			U(c).checkRun ? e(o) : e(s, -1);
		}), K(e, t);
	};
	J(ie, (e) => {
		U(f) ? e(ae) : e(oe, -1);
	}), k(w), z(() => q(C, a ? "Import into " + r().table?.name : "New table")), Zi("submit", w, b), K(e, x), et();
}
Qi(["change", "click"]);
// com.juanelojga.leads/ui/src/screens/Filters.svelte
var il = G("<span> </span>"), al = G("<div class=\"toolbar secondary\"><!> <!> <!> <button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Clear filters</button></div>"), ol = G("<div class=\"stack\"><!> <!> <!> <button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\"></button></div>"), sl = G("<button type=\"button\" class=\"pana-button pana-button--secondary\">Add filter</button>"), cl = G("<div class=\"search\"><!> <button type=\"button\" class=\"pana-button pana-button--secondary\" id=\"filters\" aria-haspopup=\"dialog\"><!>Filters and sort</button></div> <!> <dialog id=\"filters-sheet\" class=\"pana-bottom-sheet\" aria-label=\"Filters and sort\" data-height=\"hug\" data-purpose=\"form\"><div class=\"pana-bottom-sheet__panel\"><div class=\"pana-bottom-sheet__handle\" aria-hidden=\"true\"></div> <div class=\"pana-bottom-sheet__header\"><h3 class=\"pana-bottom-sheet__title\">Filters and sort</h3> <button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button pana-bottom-sheet__close\" aria-label=\"Close\" data-sheet-close=\"\"><!></button></div> <div class=\"pana-bottom-sheet__body\"><div class=\"stack\"><!> <!> <!> <!></div> <div class=\"pana-bottom-sheet__footer\"><button type=\"button\" class=\"pana-button pana-button--primary\">Apply filters and sort</button> <button type=\"button\" class=\"pana-button pana-button--secondary\" data-sheet-close=\"\">Cancel</button></div></div></div></dialog>", 1);
function ll(e, t) {
	$e(t, !0);
	let n = Ao(t, "store", 7), r, i = n().route.table, a = N(cn({
		filters: [],
		sort: "",
		direction: "asc"
	})), o = A(() => n().view), s = A(() => n().columns.filter((e) => !e.draft).map((e) => ({
		value: String(e.id),
		label: e.name
	}))), c = Cs([
		...Ss,
		"contains",
		"state_is"
	]), l = Object.entries(us).map(([e, t]) => ({
		value: e,
		label: t
	})), u = (e) => n().columns.find((t) => t.id === +e)?.name ?? "";
	async function d() {
		let e = n().drafts.filters[i];
		P(a, e ?? {
			filters: He(U(o).filters),
			sort: U(o).sort,
			direction: U(o).direction
		}, !0), U(a).filters = U(a).filters.filter((e) => U(s).some((t) => t.value === String(e.column_id))), U(s).some((e) => e.value === U(a).sort) || (U(a).sort = ""), n().drafts.filters[i] = U(a), await Ai(), window.PanaSheet ? window.PanaSheet.open(r) : r.showModal();
	}
	function f() {
		n().changeView(He(U(a))), delete n().drafts.filters[i], window.PanaSheet ? window.PanaSheet.close(r) : r.close();
	}
	var p = cl(), m = I(p), h = F(m);
	$(h, {
		id: "search",
		label: "Search rows",
		kind: "search",
		placeholder: "Search all columns",
		get value() {
			return U(o).search;
		},
		onchange: (e) => n().changeView({ search: e }, 180)
	});
	var g = R(h, 2);
	Us(F(g), { name: "filter-horizontal" }), Ce(), k(g), k(m);
	var _ = R(m, 2), v = (e) => {
		var t = al(), r = F(t), a = (e) => {
			var t = il(), n = L(t);
			z(() => q(n, `“${U(o).search ?? ""}”`)), K(e, t);
		};
		J(r, (e) => {
			U(o).search && e(a);
		});
		var s = R(r, 2);
		Y(s, 17, () => U(o).filters, Da, (e, t) => {
			var n = il(), r = L(n);
			z((e, n) => q(r, `${e ?? ""}
        ${n ?? ""}
        ${U(t).value ?? ""}`), [() => u(U(t).column_id), () => U(t).op.replaceAll("_", " ")]), K(e, n);
		});
		var c = R(s, 2), l = (e) => {
			var t = il(), n = L(t);
			z((e) => q(n, `${e ?? ""} · ${U(o).direction === "asc" ? "Ascending" : "Descending"}`), [() => u(U(o).sort)]), K(e, t);
		};
		J(c, (e) => {
			U(o).sort && e(l);
		});
		var d = R(c, 2);
		k(t), W("click", d, () => {
			delete n().drafts.filters[i], n().changeView(as());
		}), K(e, t);
	};
	J(_, (e) => {
		(U(o).filters.length || U(o).sort || U(o).search) && e(v);
	});
	var y = R(_, 2), b = F(y), x = R(F(b), 2), S = R(F(x), 2);
	Us(F(S), { name: "cancel-01" }), k(S), k(x);
	var C = R(x, 2), w = F(C), T = F(w);
	Y(T, 17, () => U(a).filters, Da, (e, t, n) => {
		var r = ol(), i = F(r);
		{
			let e = A(() => String(U(t).column_id));
			$(i, {
				id: `filter-${n}`,
				label: `Column ${n + 1}`,
				get options() {
					return U(s);
				},
				get value() {
					return U(e);
				},
				onchange: (e) => U(t).column_id = Number(e)
			});
		}
		var o = R(i, 2);
		$(o, {
			id: `operation-${n}`,
			label: `Condition ${n + 1}`,
			get options() {
				return c;
			},
			onchange: (e) => U(t).value = e === "state_is" ? "done" : "",
			get value() {
				return U(t).op;
			},
			set value(e) {
				U(t).op = e;
			}
		});
		var u = R(o, 2), d = (e) => {
			{
				let r = A(() => U(t).op === "state_is" ? l : void 0);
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
		}, f = A(() => !["is_empty", "is_not_empty"].includes(U(t).op));
		J(u, (e) => {
			U(f) && e(d);
		});
		var p = R(u, 2);
		p.textContent = `Remove filter ${n + 1}`, k(r), W("click", p, () => U(a).filters.splice(n, 1)), K(e, r);
	});
	var ee = R(T, 2), te = (e) => {
		var t = sl();
		W("click", t, () => U(a).filters.push({
			column_id: Number(U(s)[0].value),
			op: "is",
			value: ""
		})), K(e, t);
	};
	J(ee, (e) => {
		U(a).filters.length < 10 && e(te);
	});
	var E = R(ee, 2);
	{
		let e = A(() => [{
			value: "",
			label: "Table order"
		}, ...U(s)]);
		$(E, {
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
	var ne = R(E, 2), re = (e) => {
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
	J(ne, (e) => {
		U(a).sort && e(re);
	}), k(w);
	var ie = R(w, 2), ae = F(ie), oe = R(ae, 2);
	k(ie), k(C), k(b), k(y), Va(y, (e) => Fo?.(e)), To(y, (e) => r = e, () => r), W("click", g, d), W("click", ae, f), W("click", oe, () => {
		delete n().drafts.filters[i];
	}), K(e, p), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/screens/RunSetup.svelte
var ul = G("<strong> </strong> <p class=\"secondary\"> </p>", 1), dl = G("<button type=\"button\" class=\"pana-button pana-button--secondary\">Count again</button>"), fl = G("<div class=\"toolbar\"><p role=\"alert\"> </p> <!></div>"), pl = G("<div class=\"fields\"><!> <!></div> <p class=\"secondary\"> </p> <div class=\"pana-checkbox-input\"><label class=\"pana-checkbox-input__row\"><input type=\"checkbox\" class=\"pana-checkbox\" aria-label=\"Redo\" aria-describedby=\"redo-note\"/> <span class=\"pana-checkbox-input__labels\"><span class=\"pana-checkbox-input__label\">Redo</span> <span class=\"pana-checkbox-input__description\" id=\"redo-note\">Replace previous answers. Keep manual changes.</span></span></label></div> <div class=\"heading\"><div role=\"status\" aria-label=\"Rows to research\"><!></div> <button type=\"button\" id=\"review-run\" class=\"pana-button pana-button--primary\"> </button></div> <!>", 1), ml = G("<p>Add an AI or fit score column to run research. You can test a draft from Columns.</p>"), hl = G("<section class=\"stack setup\" id=\"run-setup\" aria-label=\"Run research\"><!></section>");
function gl(e, t) {
	$e(t, !0);
	let n = Ao(t, "store", 7), r = n().route, i = r.table;
	n().drafts.runs[i] ??= {
		selected: "",
		scope: "test",
		redo: !1
	};
	let a = n().drafts.runs[i], o = N(void 0), s = N(""), c = N(0), l = Promise.resolve(), u = A(() => n().columns.filter((e) => !e.draft && ys(e.type))), d = A(() => U(u).find((e) => String(e.id) === a.selected) ?? U(u)[0]), f = A(() => n().view.selected), p = A(() => ({
		column_id: U(d)?.id,
		scope: a.scope,
		redo: a.redo,
		row_ids: a.scope === "selected" ? JSON.stringify(U(f)) : "[]"
	}));
	sr(() => {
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
				t || P(s, cs(e, "Couldn't count the rows. Try again."), !0);
			}
		}), () => {
			t = !0;
		};
	});
	async function m() {
		if (U(o)?.rows && !n().busy) {
			P(s, "");
			try {
				if (await oc(n(), U(p), U(o))) {
					if (delete n().drafts.runs[i], n().route !== r) return;
					n().view.runOpen = !1, await Ai(), n().route === r && Z(n().running ? "progress-" + n().running.id : "run-toggle");
				}
			} catch (e) {
				P(s, cs(e, "Couldn't check the run. Review the rows and try again."), !0);
			}
		}
	}
	var h = hl(), g = F(h), _ = (e) => {
		var t = pl(), r = I(t), i = F(r);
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
		co(v), Ce(2), k(_), k(g);
		var y = R(g, 2), b = F(y), x = F(b), S = (e) => {
			var t = ul(), n = I(t), r = L(n), i = L(R(n, 2), !0);
			z((e, t) => {
				q(r, `${e ?? ""} to run`), q(i, t);
			}, [() => ls(U(o).rows), () => rc(U(o))]), K(e, t);
		}, C = (e) => {
			K(e, ca("Counting rows…"));
		};
		J(x, (e) => {
			U(o) ? e(S) : !U(s) && !n().problem && e(C, 1);
		}), k(b);
		var w = R(b, 2), T = L(w, !0);
		k(y);
		var ee = R(y, 2), te = (e) => {
			var t = fl(), n = F(t), r = L(n, !0), i = R(n, 2), l = (e) => {
				var t = dl();
				W("click", t, () => rn(c)), K(e, t);
			};
			J(i, (e) => {
				!U(o) && (a.scope !== "selected" || U(f).length) && e(l);
			}), k(t), z(() => q(r, U(s))), K(e, t);
		};
		J(ee, (e) => {
			U(s) && e(te);
		}), z(() => {
			q(h, U(d).settings.question || U(d).settings.ideal_customer), v.disabled = !!n().busy, X(b, "aria-busy", !U(o) && !U(s) && !n().problem), X(w, "aria-busy", n().busy === "run"), w.disabled = !!n().busy || !!n().problem || !U(o)?.rows, q(T, n().busy === "run" ? "Starting…" : "Review run");
		}), bo(v, () => a.redo, (e) => a.redo = e), W("click", w, m), K(e, t);
	}, v = (e) => {
		K(e, ml());
	};
	J(g, (e) => {
		U(d) ? e(_) : e(v, -1);
	}), k(h), K(e, h), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/screens/Columns.svelte
var _l = G("<p role=\"alert\"> </p>"), vl = G("<li class=\"pana-list__item\"><span class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\">Draft</span></span> <span class=\"pana-list__end\"><button type=\"button\" id=\"edit-local\" class=\"pana-button pana-button--ghost pana-button--sm\">Edit</button></span></li>"), yl = G("<button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\">Edit</button>"), bl = G("<button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\"> </button> <button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button\"><!></button> <button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button\"><!></button>", 1), xl = G("<li class=\"pana-list__item\"><span class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> </span></span> <span class=\"pana-list__end\"><!> <!></span></li>"), Sl = G("<details class=\"panel\"><summary id=\"columns\" class=\"pana-button pana-button--secondary pana-button--sm\">Columns <!></summary> <div class=\"column-list\"><!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Columns\"><!> <!></ul></div></details>");
function Cl(e, t) {
	$e(t, !0);
	let n = Ao(t, "store", 7), r = A(() => n().drafts.columns[Yo(n().route.table)]), i = N(""), a = A(() => n().columns.filter((e) => !e.draft));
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
				P(i, cs(e, "Couldn't update this column. Try again."), !0);
			} finally {
				n().busy = "";
			}
		}
	}
	var s = Sl(), c = F(s);
	Us(R(F(c)), { name: "arrow-down-01" }), k(c);
	var l = R(c, 2), u = F(l), d = (e) => {
		var t = _l(), n = L(t, !0);
		z(() => q(n, U(i))), K(e, t);
	};
	J(u, (e) => {
		U(i) && e(d);
	});
	var f = R(u, 2), p = F(f), m = (e) => {
		let t = A(() => U(r).name.trim() || "Untitled column");
		var i = vl(), a = F(i), o = L(F(a), !0);
		Ce(2), k(a);
		var s = L(R(a, 2));
		k(i), z(() => {
			q(o, U(t)), X(s, "aria-label", `Edit ${U(t) ?? ""}`);
		}), W("click", s, () => n().open({
			screen: "column",
			table: n().route.table
		})), K(e, i);
	};
	J(p, (e) => {
		U(r) && (U(r).name || U(r).type !== "text") && e(m);
	}), Y(R(p, 2), 17, () => n().columns, (e) => e.id, (e, t) => {
		var r = xl(), i = F(r), s = F(i), c = L(s, !0), l = L(R(s, 2), !0);
		k(i);
		var u = R(i, 2), d = F(u), f = (e) => {
			var r = yl();
			z(() => {
				X(r, "id", `edit-column-${U(t).id ?? ""}`), X(r, "aria-label", `Edit ${U(t).name ?? ""}`);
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
			var r = bl(), i = I(r), s = L(i, !0), c = R(i, 2);
			Us(F(c), { name: "arrow-up-01" }), k(c);
			var l = R(c, 2);
			Us(F(l), { name: "arrow-down-01" }), k(l), z(() => {
				X(i, "aria-label", `${U(t).hidden ? "Show" : "Hide"} ${U(t).name ?? ""}`), X(i, "aria-disabled", !!n().busy), q(s, U(t).hidden ? "Show" : "Hide"), X(c, "aria-label", `Move ${U(t).name ?? ""} earlier`), X(c, "aria-disabled", U(t).position === 1 || !!n().busy), X(l, "aria-label", `Move ${U(t).name ?? ""} later`), X(l, "aria-disabled", U(t).position === U(a).length || !!n().busy);
			}), W("click", i, () => o(U(t), 0)), W("click", c, () => o(U(t), -1)), W("click", l, () => o(U(t), 1)), K(e, r);
		};
		J(p, (e) => {
			U(t).draft || e(m);
		}), k(u), k(r), z(() => {
			q(c, U(t).name), q(l, U(t).draft ? "Draft" : U(t).hidden ? "Hidden" : "Visible");
		}), K(e, r);
	}), k(f), k(l), k(s), Eo("open", "toggle", s, (e) => n().view.columnsOpen = e, () => n().view.columnsOpen), K(e, s), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/screens/Table.svelte
var wl = G("<span class=\"secondary\"> </span>"), Tl = G("<input type=\"checkbox\" class=\"pana-checkbox\"/>"), El = G("<div class=\"toolbar\"><span role=\"status\"> </span> <button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Clear selection</button> <button id=\"remove-rows\" type=\"button\" class=\"pana-button pana-button--destructive pana-button--sm\">Remove</button></div>"), Dl = G("<p role=\"alert\"> </p>"), Ol = G("<div class=\"pana-empty-state\" role=\"status\"><div class=\"pana-empty-state__text\"><h2 class=\"pana-empty-state__title\"> </h2> <p class=\"pana-empty-state__description\"> </p></div></div>"), kl = G("<p role=\"status\">Results unavailable.</p>"), Al = G("<th scope=\"col\" data-width=\"1fr\" data-min-width=\"168\"><button type=\"button\" class=\"cell-link\"> <!></button></th>"), jl = G("<th scope=\"col\" data-width=\"1fr\" data-key=\"open\">Row</th>"), Ml = G("<button type=\"button\" class=\"cell-link\"><!></button>"), Nl = G("<td><!></td>"), Pl = G("<td><button type=\"button\" class=\"cell-link\"> </button></td>"), Fl = G("<tr><td><!></td><!></tr>"), Il = G("<div class=\"pana-table-scroll grid\" id=\"grid\" role=\"region\"><table class=\"pana-table pana-table--hover\" data-pana-table=\"\"><thead><tr><th scope=\"col\" data-key=\"select\" data-width=\"48px\"><input type=\"checkbox\" class=\"pana-checkbox\" aria-label=\"Select all rows on this page\"/></th><!></tr></thead><tbody></tbody></table></div>"), Ll = G("<span class=\"pana-list__description\"> </span>"), Rl = G("<span class=\"pana-list__description\"> <!></span>"), zl = G("<li class=\"pana-list__item\"><span class=\"pana-list__start\"><!></span> <span class=\"record mobile-row\"><span class=\"pana-list__content\"><button type=\"button\" class=\"row-open\"><span class=\"pana-list__title\"> </span></button> <span class=\"mobile-details\"><!> <!></span></span> <!></span></li>"), Bl = G("<ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Rows\"></ul>"), Vl = G("<nav class=\"pana-pagination\" aria-label=\"Pagination\" data-pana-pagination=\"\"><span class=\"pana-pagination__summary\"> </span> <span class=\"pana-pagination__controls\"><button type=\"button\" class=\"pana-pagination__step\" aria-label=\"Previous page\"><!></button> <input class=\"pana-pagination__input\" type=\"number\" min=\"1\" aria-label=\"Page\"/> <span class=\"pana-pagination__total\"> </span> <button type=\"button\" class=\"pana-pagination__step\" aria-label=\"Next page\"><!></button></span></nav>"), Hl = G("<!> <!>", 1), Ul = G("<div class=\"heading\"><div><h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <p class=\"secondary\"> </p></div> <div class=\"toolbar\"><button type=\"button\" class=\"pana-button pana-button--secondary\" id=\"import\">Import</button> <button type=\"button\" class=\"pana-button pana-button--secondary\" id=\"add-column\">Add column</button> <button type=\"button\" class=\"pana-button pana-button--primary\" id=\"add-row\"><!>Add row</button></div></div> <!> <div class=\"stack\"><!> <div class=\"tools\"><button type=\"button\" id=\"run-toggle\" class=\"pana-button pana-button--secondary pana-button--sm\">Run <!></button> <!> <!></div> <!> <!> <!> <!></div>", 1);
function Wl(e, t) {
	$e(t, !0);
	let n = (e, t = d, n = d) => {
		let r = A(() => v(t(), n()));
		var i = la(), a = I(i), o = (e) => {
			var t = ca();
			z(() => q(t, U(r))), K(e, t);
		}, s = (e) => {
			var t = wl(), n = L(t, !0);
			z(() => q(n, U(r))), K(e, t);
		};
		J(a, (e) => {
			t()?.state === "done" ? e(o) : e(s, -1);
		}), K(e, i);
	}, r = (e, n = d) => {
		var r = Tl();
		co(r), z((e, n) => {
			X(r, "aria-label", `Select ${e ?? ""}`), r.disabled = t.store.changing, uo(r, n);
		}, [() => _(n()), () => U(a).selected.includes(n().id)]), W("change", r, () => b(n())), K(e, r);
	}, i = A(() => t.store.table), a = A(() => t.store.view), o = A(() => t.store.page), s = A(() => t.store.columns.filter((e) => !e.hidden && !e.draft)), c = A(() => t.store.columns.find((e) => e.builtin === "name")), l = A(() => U(s).filter((e) => e.type === "fit_score" || e.type === "ai" && e.id === t.store.runs[0]?.column_id)), u = A(() => t.store.columns.find((e) => e.builtin === "domain")), f = A(() => Math.ceil(U(o).matching / 100)), p = A(() => Math.floor(U(a).offset / 100) + 1), m = A(() => !!(U(a).search || U(a).filters.length)), h = N(cn(window.innerWidth)), g = N(""), _ = (e) => e.cells[U(c).id]?.value || "Row " + e.id, v = (e, t) => e?.state === "done" ? ks(e, t.type) : us[e?.state ?? "empty"];
	function y(e, t) {
		let n = "Open " + _(e);
		return t.id === U(c).id ? n : n + " · " + v(e.cells[t.id], t);
	}
	function b(e) {
		U(a).selected = U(a).selected.includes(e.id) ? U(a).selected.filter((t) => t !== e.id) : [...U(a).selected, e.id];
	}
	function x(e) {
		t.store.changeView({
			sort: String(e.id),
			direction: U(a).sort === String(e.id) && U(a).direction === "asc" ? "desc" : "asc"
		});
	}
	function S(e) {
		let n = (e) => t.store.changeView({ offset: (e.detail.page - 1) * 100 });
		return e.addEventListener("pana-page", n), { destroy: () => e.removeEventListener("pana-page", n) };
	}
	async function C() {
		P(g, await hs(t.store), !0);
	}
	var w = Ul(), T = I(w), ee = F(T), te = F(ee), E = L(te, !0), ne = L(R(te, 2));
	k(ee);
	var re = R(ee, 2), ie = F(re), ae = R(ie, 2), oe = R(ae, 2);
	Us(F(oe), { name: "add-01" }), Ce(), k(oe), k(re), k(T);
	var se = R(T, 2);
	Y(se, 17, () => t.store.runs.filter((e, t) => t === 0 || e.state !== "finished"), (e) => e.id, (e, n) => {
		dc(e, {
			get store() {
				return t.store;
			},
			get run() {
				return U(n);
			}
		});
	});
	var ce = R(se, 2), le = F(ce), ue = (e) => {
		ll(e, { get store() {
			return t.store;
		} });
	};
	J(le, (e) => {
		(U(o).total || U(m)) && e(ue);
	});
	var de = R(le, 2), fe = F(de);
	Us(R(F(fe)), { name: "arrow-down-01" }), k(fe);
	var pe = R(fe, 2), me = (e) => {
		gl(e, { get store() {
			return t.store;
		} });
	};
	J(pe, (e) => {
		U(a).runOpen && !t.store.running && e(me);
	}), Cl(R(pe, 2), { get store() {
		return t.store;
	} }), k(de);
	var he = R(de, 2), ge = (e) => {
		var n = El(), r = F(n), i = L(r), o = R(r, 2), s = R(o, 2);
		k(n), z(() => {
			q(i, `${U(a).selected.length ?? ""} selected on this page`), s.disabled = !!t.store.busy, X(s, "aria-busy", t.store.busy === "remove");
		}), W("click", o, () => U(a).selected = []), W("click", s, C), K(e, n);
	};
	J(he, (e) => {
		U(a).selected.length && e(ge);
	});
	var _e = R(he, 2), ve = (e) => {
		var t = Dl(), n = L(t, !0);
		z(() => q(n, U(g))), K(e, t);
	};
	J(_e, (e) => {
		U(g) && e(ve);
	});
	var ye = R(_e, 2), D = (e) => {
		var t = Ol(), n = F(t), r = F(n), a = L(r, !0), o = L(R(r, 2), !0);
		k(n), k(t), z(() => {
			q(a, U(m) ? "No matching rows" : "No rows yet"), q(o, U(m) ? "Try another search or clear your filters." : U(i).kind === "companies" ? "Ask Pana: Add Atlas at atlas.example to " + U(i).name : "Ask Pana: Add Alex to " + U(i).name);
		}), K(e, t);
	};
	J(ye, (e) => {
		!U(o).matching && !t.store.changing && e(D);
	});
	var be = R(ye, 2), O = (e) => {
		K(e, kl());
	}, xe = (e) => {
		var d = Hl(), m = I(d), g = (e) => {
			var l = la();
			va(I(l), () => U(s).map((e) => e.id).join(","), (e) => {
				var l = Il(), u = F(l), d = F(u), f = F(d), p = F(f), m = F(p);
				co(m), k(p), Y(R(p), 17, () => U(s), (e) => e.id, (e, t) => {
					var n = Al(), r = F(n), i = F(r, !0), o = R(i), s = (e) => {
						{
							let t = A(() => U(a).direction === "asc" ? "arrow-up-01" : "arrow-down-01");
							Us(e, { get name() {
								return U(t);
							} });
						}
					}, c = A(() => String(U(t).id) === U(a).sort);
					J(o, (e) => {
						U(c) && e(s);
					}), k(r), k(n), z((e) => {
						X(n, "data-key", U(t).id), X(n, "aria-sort", e), q(i, U(t).name);
					}, [() => String(U(t).id) === U(a).sort ? U(a).direction === "asc" ? "ascending" : "descending" : void 0]), W("click", r, () => x(U(t))), K(e, n);
				}, (e) => {
					K(e, jl());
				}), k(f), k(d);
				var h = R(d);
				Y(h, 21, () => U(o).items, (e) => e.id, (e, o) => {
					var l = Fl(), u = F(l), d = F(u);
					r(d, () => U(o)), k(u), Y(R(u), 19, () => U(s), (e) => e.id, (e, r, a) => {
						var l = Nl(), u = F(l), d = (e) => {
							var a = Ml(), s = F(a);
							n(s, () => U(o).cells[U(r).id], () => U(r)), k(a), z((e) => {
								X(a, "id", `row-${U(o).id ?? ""}`), X(a, "aria-label", e);
							}, [() => y(U(o), U(r))]), W("click", a, () => t.store.open({
								screen: "row",
								table: U(i).id,
								row: U(o).id
							})), K(e, a);
						}, f = A(() => U(r).id === U(c).id || !U(s).includes(U(c)) && U(a) === 0), p = (e) => {
							n(e, () => U(o).cells[U(r).id], () => U(r));
						};
						J(u, (e) => {
							U(f) ? e(d) : e(p, -1);
						}), k(l), K(e, l);
					}, (e) => {
						var n = Pl(), r = F(n), a = L(r);
						k(n), z(() => {
							X(r, "id", `row-${U(o).id ?? ""}`), q(a, `Open row ${U(o).id ?? ""}`);
						}), W("click", r, () => t.store.open({
							screen: "row",
							table: U(i).id,
							row: U(o).id
						})), K(e, n);
					}), k(l), z((e) => {
						X(l, "data-key", U(o).id), X(l, "aria-selected", e);
					}, [() => U(a).selected.includes(U(o).id)]), K(e, l);
				}), k(h), k(u), Va(u, (e, t) => No?.(e, t), () => ["PanaTable"]), k(l), z(() => {
					X(l, "aria-busy", t.store.changing), X(l, "aria-label", `Rows in ${U(i).name ?? ""}`), X(u, "aria-label", `Rows in ${U(i).name ?? ""}`), m.disabled = !U(o).items.length || t.store.changing, uo(m, !!U(o).items.length && U(a).selected.length === U(o).items.length), m.indeterminate = !!U(a).selected.length && U(a).selected.length < U(o).items.length;
				}), W("change", m, (e) => U(a).selected = e.currentTarget.checked ? U(o).items.map((e) => e.id) : []), K(e, l);
			}), K(e, l);
		}, v = (e) => {
			var a = Bl();
			Y(a, 21, () => U(o).items, (e) => e.id, (e, a) => {
				var o = zl(), s = F(o), c = F(s);
				r(c, () => U(a)), k(s);
				var d = R(s, 2), f = F(d), p = F(f), m = L(F(p), !0);
				k(p);
				var h = R(p, 2), g = F(h), v = (e) => {
					var t = Ll(), n = L(t, !0);
					z(() => q(n, U(a).cells[U(u).id]?.value)), K(e, t);
				};
				J(g, (e) => {
					U(u) && e(v);
				}), Y(R(g, 2), 17, () => U(l), (e) => e.id, (e, t) => {
					var r = Rl(), i = F(r), o = R(i);
					n(o, () => U(a).cells[U(t).id], () => U(t)), k(r), z(() => q(i, `${U(t).name ?? ""} · `)), K(e, r);
				}), k(h), k(f), Us(R(f, 2), { name: "arrow-right-01" }), k(d), k(o), z((e, t) => {
					X(p, "id", `row-${U(a).id ?? ""}`), X(p, "aria-label", `Open ${e ?? ""}`), X(p, "aria-describedby", `row-details-${U(a).id ?? ""}`), q(m, t), X(h, "id", `row-details-${U(a).id ?? ""}`);
				}, [() => _(U(a)), () => _(U(a))]), W("click", p, () => t.store.open({
					screen: "row",
					table: U(i).id,
					row: U(a).id
				})), K(e, o);
			}), k(a), z(() => X(a, "aria-busy", t.store.changing)), K(e, a);
		};
		J(m, (e) => {
			U(h) >= 620 ? e(g) : U(o).items.length && e(v, 1);
		});
		var b = R(m, 2), C = (e) => {
			var t = Vl(), n = F(t), r = L(n), i = R(n, 2), s = F(i);
			Us(F(s), { name: "arrow-left-01" }), k(s);
			var c = R(s, 2);
			co(c);
			var l = R(c, 2), u = L(l), d = R(l, 2);
			Us(F(d), { name: "arrow-right-01" }), k(d), k(i), k(t), Va(t, (e) => S?.(e)), z(() => {
				X(t, "data-pages", U(f)), X(t, "data-page", U(p)), q(r, `${U(a).offset + 1}–${U(a).offset + U(o).items.length} of ${U(o).matching ?? ""}`), s.disabled = !U(a).offset, lo(c, U(p)), X(c, "max", U(f)), q(u, `of ${U(f) ?? ""}`), d.disabled = !U(o).next;
			}), K(e, t);
		};
		J(b, (e) => {
			U(f) > 1 && e(C);
		}), K(e, d);
	};
	J(be, (e) => {
		t.store.changing && t.store.problem ? e(O) : e(xe, -1);
	}), k(ce), z((e, n) => {
		q(E, U(i).name), q(ne, `${U(i).kind === "companies" ? "Companies" : "People"} · ${e ?? ""}${n ?? ""}`), X(fe, "aria-expanded", U(a).runOpen && !t.store.running), X(fe, "aria-controls", U(a).runOpen && !t.store.running ? "run-setup" : void 0), fe.disabled = !!t.store.busy || !!t.store.running;
	}, [() => U(m) ? U(o).matching.toLocaleString() + " of " : "", () => ls(U(o).total)]), Do("innerWidth", (e) => P(h, e, !0)), W("click", ie, () => t.store.open({
		screen: "new",
		table: U(i).id
	})), W("click", ae, () => t.store.open({
		screen: "column",
		table: U(i).id
	})), W("click", oe, () => t.store.open({
		screen: "add",
		table: U(i).id
	})), W("click", fe, () => {
		U(a).runOpen = !U(a).runOpen, U(a).runOpen && (U(a).columnsOpen = !1);
	}), K(e, w), et();
}
Qi(["change", "click"]);
// com.juanelojga.leads/ui/src/App.svelte
var Gl = G("<div class=\"pana-banner__end\"><button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Try again</button></div>"), Kl = G("<div class=\"pana-banner-frame\" tabindex=\"-1\"><div><div class=\"pana-banner__content\"><div class=\"pana-banner__description\"> </div></div> <!></div></div>"), ql = G("<div class=\"pana-skeleton\" aria-hidden=\"true\"></div>"), Jl = G("<div class=\"loading\" aria-busy=\"true\"></div>"), Yl = G("<div><!> <!></div> <!>", 1);
function Xl(e, t) {
	$e(t, !0);
	let n = new ds(t.api), r = A(() => n.route);
	jo(() => n.watch());
	var i = Yl(), a = I(i);
	let o;
	var s = F(a), c = (e) => {
		var t = Kl(), r = F(t);
		let i;
		var a = F(r), o = L(F(a), !0);
		k(a);
		var s = R(a, 2), c = (e) => {
			var t = Gl();
			W("click", L(t), () => n.refresh()), K(e, t);
		};
		J(s, (e) => {
			n.problem && e(c);
		}), k(r), k(t), z(() => {
			X(t, "role", n.problem ? "alert" : "status"), i = Ua(r, 1, "pana-banner", null, i, {
				"pana-banner--warning": !!n.problem,
				"pana-banner--info": !n.problem
			}), q(o, n.problem || n.notice);
		}), K(e, t);
	};
	J(s, (e) => {
		(n.problem || n.notice) && e(c);
	});
	var l = R(s, 2), u = (e) => {
		var t = la(), i = I(t), a = (e) => {
			var t = Jl();
			Y(t, 20, () => [
				0,
				1,
				2,
				3
			], (e) => e, (e, t) => {
				var n = ql();
				z(() => Ga(n, `--pana-skeleton-height: 32px; --pana-skeleton-index: ${t ?? ""}`)), K(e, n);
			}), k(t), z(() => X(t, "aria-label", `Loading ${U(r).screen ?? ""}`)), K(e, t);
		};
		J(i, (e) => {
			n.problem || e(a);
		}), K(e, t);
	}, d = (e) => {
		Rc(e, { get store() {
			return n;
		} });
	}, f = (e) => {
		rl(e, { get store() {
			return n;
		} });
	}, p = (e) => {
		$s(e, { get store() {
			return n;
		} });
	}, m = (e) => {
		Oc(e, { get store() {
			return n;
		} });
	}, h = (e) => {
		Xs(e, { get store() {
			return n;
		} });
	}, g = (e) => {
		Wl(e, { get store() {
			return n;
		} });
	};
	J(l, (e) => {
		n.ready ? U(r).screen === "tables" ? e(d, 1) : U(r).screen === "new" ? e(f, 2) : U(r).screen === "add" ? e(p, 3) : U(r).screen === "column" ? e(m, 4) : U(r).screen === "row" && n.row ? e(h, 5) : n.table && e(g, 6) : e(u);
	}), k(a);
	var _ = R(a, 2), v = (e) => {
		Ac(e, { get decision() {
			return n.decision;
		} });
	};
	J(_, (e) => {
		n.decision && e(v);
	}), z(() => o = Ua(a, 1, "page", null, o, { wide: U(r).screen === "table" })), K(e, i), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/main.ts
function Zl(e) {
	let t = document.getElementById("app");
	if (!t) throw Error("#app is missing from index.html");
	return fa(Xl, {
		target: t,
		props: { api: Ko(e) }
	});
}
export { Zl as start };
