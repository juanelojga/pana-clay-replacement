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
	return xe(vn(O));
}
function k(e) {
	if (D) {
		if (vn(O) !== null) throw _e(), fe;
		O = e;
	}
}
function Ce(e = 1) {
	if (D) {
		for (var t = e, n = O; t--;) n = vn(n);
		O = n;
	}
}
function we(e = !0) {
	for (var t = 0, n = O;;) {
		if (Dn(n) === 8) {
			var r = Ln(n) ?? "";
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r.startsWith("[?") || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = vn(n);
		e && Pn(n), n = i;
	}
}
function Te(e) {
	if (!e || Dn(e) !== 8) throw _e(), fe;
	return Ln(e) ?? "";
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
	if (We.length === 0 && !Tt) {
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
		r: H,
		l: null
	};
}
function et(e) {
	var t = Ze, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) sr(r);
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
	return H !== null && (H.f |= C), {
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
		parent: H,
		ac: null
	};
}
var st = Symbol("obsolete");
function A(e) {
	let t = ot(e);
	return Hr(t), t;
}
function ct(e) {
	let t = ot(e);
	return t.equals = Oe, t;
}
function lt(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) vr(t[n]);
	}
}
function ut(e) {
	var t = H, n = e.parent;
	if (!Pr && n !== null && e.v !== pe && n.f & 24576) return ge(), Xe(e), e.v;
	Br(n);
	try {
		return lt(e), gi(e);
	} finally {
		Br(t);
	}
}
function dt(e) {
	var t = e;
	if (ui(t)) {
		var n = St?.records, r = n?.get(t);
		r !== void 0 && si(r.deps, r.dv) ? (n.delete(t), Ci(t, r)) : ut(t);
	}
}
function ft(e) {
	var t = xt, n = t.get(e);
	if (n !== void 0 || $r !== null && !(e.f & 512) && (n = ri(e), n !== void 0)) return n;
	var r = ei, i = St, a = N.get(e), o = a ?? e, s = a === void 0 ? (e.f & ne) !== 0 : a.assigned, c = i.get_record(e);
	return s && !ci((c ?? e).deps, o.wv) ? n = o : c !== void 0 && si(c.deps, c.dv) ? n = c : a === void 0 && !s && e.dv !== null && si(e.deps, e.dv) ? n = e : (ut(e), n = i.records?.get(e) ?? e), e.f & 512 ? t.set(e, n) : $r !== null && ii(e, n, r), n;
}
function pt(e) {
	if (e.effects !== null) for (let t of e.effects) (t.teardown || t.f & 0x8000000) && (t.teardown?.(), t.fn !== null && (t.teardown = d), Oi(t), gr(t));
}
function mt(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && ki(t);
}
// node_modules/svelte/src/internal/client/reactivity/batch.js
var ht = null, gt = null, j = null, _t = null, M = null;
function vt(e) {
	M = e;
}
function yt(e) {
	var t = M = {
		reverted_values: new Map(M?.reverted_values),
		derived_cache: new Map(),
		parent: M
	};
	for (let [n, r] of e ?? []) t.reverted_values.set(n, r);
	return t;
}
function bt(e) {
	for (var t = M; t !== null; t = t.parent) t.reverted_values.delete(e), t.derived_cache.clear();
}
var N = null, xt = null, St = null, Ct = null, wt = new Set(), Tt = !1, Et = null, Dt = null, Ot = 0, kt = null, At = 0, jt = 1, Mt = null, Nt = class e {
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
		if (M?.derived_cache.clear(), this.started = !0, Mt = this.id, this.#a.size > 0) {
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
		if (j = null, i.length > 0) {
			var a = e.ensure();
			for (let e of i) e.f & 1024 || a.schedule(e, _);
		}
		if (Et = null, Dt = null, this.merge_requests.size > 0) {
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
			for (let e of this.#s) Gt(e);
			return i.length > 0 ? j : null;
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
		var f = j;
		if (this.#n.size === 0 && (this.#o.length === 0 || f !== null) && this.#w(), f !== null && M !== null) for (let [e, t] of M.reverted_values) f.previous.get(e)?.wv !== t.wv && M.reverted_values.delete(e);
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
		var a = this.previous.get(e), o = Ht(this, e);
		a === void 0 && (a = o?.previous.get(e), a !== void 0 || e.v === pe && e.f & 4194306 || (a = {
			v: e.v,
			wv: e.wv,
			e: (e.f & E) !== 0,
			assigned: (e.f & ne) !== 0
		}), a !== void 0 && this.previous.set(e, a)), Pr ? bt(e) : a !== void 0 && (M?.reverted_values.set(e, a), M?.derived_cache.clear());
		var s = {
			v: t,
			wv: n ? e.wv : ai(),
			e: r,
			assigned: !!(e.f & 2),
			async: (e.f & te) !== 0
		};
		this.current.set(e, s), It && (Lt ??= new Set()).add(e), N?.set(e, s), n && ti(), xt?.delete(e), !this.is_fork && o !== null && o.previous.set(e, s), !this.is_fork && !n && o === null && Ut(e, s), n || (kt = null, At = 0, this.mark(e, g, i), kt = null, cr && Kt.size > 0 && qt === 0 && en());
	}
	deactivate() {
		j = _t = N = xt = St = null;
	}
	flush() {
		var e = yt(this.previous);
		try {
			if (this.#p(), wt.size > 0) for (let e of wt) wt.delete(e), e.linked && !e.#l && e.#p();
		} finally {
			Ot = 0, Ct = null, Et = null, Dt = null, M = e.parent, this.deactivate();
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
		this.#e.set(e, zt?.size ? zt : null);
	}
	ondiscard(e) {
		this.#t.set(e, zt?.size ? zt : null);
	}
	#x(e) {
		Fi(() => {
			for (let [n, r] of e) if (r === null) n(this);
			else {
				var t = yt();
				for (let [e, n] of r) t.reverted_values.has(e) && t.reverted_values.set(e, n);
				try {
					n(this);
				} finally {
					M = t.parent;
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
			_t === null && !Tt && Ke(() => {
				t.started || t.flush();
			});
		}
		return j;
	}
	activate() {
		j = this, St = this, Mt !== this.id && (Mt = null), N = xt = null;
	}
	get_record(e) {
		for (var t = this.records?.get(e), n = this.folded.length; t === void 0 && n--;) t = this.folded[n].records?.get(e);
		return t;
	}
	mark(e, t, n = null) {
		var r = e.reactions;
		if (r !== null) {
			var i = nt(), a = r.length;
			if (At += a, At > 1e5 && kt === null && (kt = new Set()), kt !== null) {
				if (kt.has(e)) return;
				kt.add(e);
			}
			for (var o = 0; o < a; o++) {
				var s = r[o], c = s.f;
				if (i || s !== H) {
					var l = (c & g) === 0;
					if (cr && c & 131072) this.is_fork || (l && Ye(s, t), Kt.add(s));
					else if (c & 2) {
						l && Ye(s, t);
						var u = s;
						xt?.delete(u), this.mark(u, _, n);
					} else if (l) {
						var d = s;
						c & 16 && Rt !== null && (Ye(d, t), Rt.add(d)), n === null ? this.schedule(d, t) : (Ye(d, t), n.push(d));
					}
				}
			}
		}
	}
	schedule(e, t) {
		if (Ct = e, St !== null && St !== this && e !== V) this.#y(e, e.f & 2097152 ? t : _);
		else {
			if (_t !== this && V === null) {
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
function Pt(e) {
	var t = Tt, n = St === j ? null : St;
	Tt = !0;
	try {
		var r;
		for (e && (Pt(), r = e());;) {
			if (qe(), j === null) return r;
			j.flush();
		}
	} finally {
		Tt = t, St = n;
	}
}
function Ft() {
	try {
		Pe();
	} catch (e) {
		er(e, Ct);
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
		if (!(i.f & 24576) && !j?.is_skipped(i) && !Bt(i) && ui(i)) {
			Rt = new Set();
			var a = Jr;
			if (ki(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && br(i), Rt?.size > 0) {
				var o = M;
				t !== null && yt(t);
				var s = zt;
				zt = new Map(t);
				try {
					for (let e of Rt) {
						if (e.f & 24576 || j?.is_skipped(e)) continue;
						let t = [e], n = e.parent;
						for (; n !== null;) Rt.has(n) && (Rt.delete(n), t.push(n)), n = n.parent;
						for (let e = t.length - 1; e >= 0; e--) {
							let n = t[e];
							n.f & 24576 || j?.is_skipped(n) || ki(n);
						}
					}
				} finally {
					zt = s, Rt?.clear(), M = o;
				}
			}
			if (Jr !== a && j !== null && Lt !== null) for (let e of Lt) {
				var c = j.current.get(e);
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
	ti(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | E : e.f & ~E, e.f & 2 && (e.f |= ne, Xe(e));
}
function Wt(e) {
	var t = N, n = xt, r = St;
	N = xt = St = null;
	try {
		e();
	} finally {
		N = t, xt = n, St = r;
	}
}
function Gt(e, t = !1) {
	if (!(!t && e.f & 32 && e.f & 1024)) {
		Ye(e, h);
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
		equals: Ee,
		rv: 0,
		wv: 0
	};
}
function P(e, t) {
	let n = Jt(e, t);
	return Hr(n), n;
}
function Yt(e, t = !1, n = !0) {
	let r = Jt(e);
	return t || (r.equals = Oe), r;
}
function Xt(e) {
	V !== null && (!Rr || V.f & 131072) && nt() && V.f & 4325394 && (Vr === null || !Vr.has(e)) && ze();
}
function F(e, t, n = !1) {
	return Xt(e), Zt(e, t, n);
}
function Zt(e, t, n = !1) {
	return $t(e, n ? sn(t) : t, Dt);
}
function Qt(e, t) {
	return Xt(e), $t(e, t, Dt);
}
function $t(e, t, n = null) {
	var r = e.equals(t) && !(e.f & 8388608), i = N?.get(e);
	if (!r || i !== void 0 && (i.e || !e.equals.call(i, t))) {
		var a = Nt.ensure();
		(e.f & 67110914) == 2050 && ut(e), a.capture(e, t, r, !1, n), nt() && H !== null && H.f & 1024 && !(H.f & 96) && (Kr === null ? qr([e]) : Kr.push(e));
	} else Pr && bt(e);
	return t;
}
function en() {
	Wt(tn);
}
function tn() {
	for (let e of Kt) {
		e.f & 1024 && Ye(e, _);
		let t;
		try {
			t = ui(e);
		} catch {
			t = !0;
		}
		t && ki(e);
	}
	Kt.clear();
}
function nn(e, t = 1) {
	var n = U(e), r = t === 1 ? n++ : n--;
	return Qt(e, n), r;
}
function rn(e) {
	Zt(e, e.v + 1);
}
function an(e) {
	return (N?.get(e) ?? e).v;
}
function on(e) {
	return ((Pr && e.wv <= Fr ? M?.reverted_values.get(e) : void 0) ?? N?.get(e) ?? e).v;
}
function sn(t) {
	if (typeof t != "object" || !t || re in t || ie in t) return t;
	let n = l(t);
	if (n !== s && n !== c) return t;
	var r = new Map(), i = e(t), o = P(0), u = null, d = Xr, f = (e) => {
		if (Xr === d) return e();
		var t = V, n = Xr;
		zr(null), Zr(d);
		var r = e();
		return zr(t), Zr(n), r;
	};
	i && r.set("length", P(t.length, u));
	var p = (e, t) => f(() => {
		var e = t?.writable ? t.value : pe, n = P(e, u);
		try {
			n.v = sn(e);
		} catch {}
		return n;
	});
	return new Proxy(t, {
		defineProperty(e, t, n) {
			"value" in n && n.configurable !== !1 && n.enumerable !== !1 && n.writable !== !1 || Le(), Xt(o);
			var i = r.get(t);
			return i === void 0 ? f(() => {
				var e = P(n.value, u);
				return r.set(t, e), e;
			}) : Zt(i, n.value, !0), !0;
		},
		deleteProperty(e, t) {
			Xt(o);
			var n = r.get(t);
			return n === void 0 && t in e && (n = p(t, a(e, t)), r.set(t, n)), n !== void 0 && (Zt(n, pe), rn(o)), !0;
		},
		get(e, n, i) {
			if (n === re) return t;
			var o = r.get(n), s = n in e;
			if (o === void 0 && (!s || a(e, n)?.writable) && (o = f(() => P(sn(s ? e[n] : pe), u)), r.set(n, o)), o !== void 0) {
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
			return n !== void 0 || (H !== null || V !== null) && (!i || a(e, t)?.writable) ? (n === void 0 && (n = f(() => P(i ? sn(e[t]) : pe, u)), r.set(t, n)), U(n) !== pe) : i;
		},
		set(e, t, n, s) {
			Xt(o);
			var c = r.get(t), l = t in e;
			if (i && t === "length") for (var u = n; u < an(c); u += 1) {
				var d = r.get(u + "");
				d === void 0 && u in e && (d = p(u + "", a(e, u)), r.set(u + "", d)), d !== void 0 && Zt(d, pe);
			}
			var m = a(e, t);
			if (c === void 0) (!l || m?.writable) && (c = p(t, m), Zt(c, sn(n)), r.set(t, c));
			else {
				l = an(c) !== pe;
				var h = f(() => sn(n));
				Zt(c, h);
			}
			if (m?.set && m.set.call(s, n), !l) {
				if (i && typeof t == "string") {
					var g = r.get("length"), _ = Number(t);
					Number.isInteger(_) && _ >= an(g) && Zt(g, _ + 1);
				}
				rn(o);
			}
			return !0;
		},
		ownKeys(e) {
			U(o);
			var t = Reflect.ownKeys(e).filter((e) => {
				var t = r.get(e);
				return t === void 0 || on(t) !== pe;
			});
			for (var [n, i] of r) on(i) !== pe && !(n in e) && t.push(n);
			return t;
		},
		setPrototypeOf() {
			Re();
		}
	});
}
function cn(e) {
	try {
		if (typeof e == "object" && e && re in e) return e[re];
	} catch {}
	return e;
}
function ln(e, t) {
	return Object.is(cn(e), cn(t));
}
// node_modules/svelte/src/internal/client/dom/operations.js
var un, dn = Fe, fn = Fe;
function pn() {
	if (un === void 0) {
		un = window;
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		dn = a(t, "firstChild").get, fn = a(t, "nextSibling").get, u(e) && (e[se] = void 0, e[oe] = null, e[ce] = void 0, e.__e = void 0), u(n) && (n[le] = void 0);
	}
}
function mn(e) {
	return document.createTextNode(e);
}
function hn() {
	return document.createTextNode("");
}
function gn() {
	return document.createTextNode("");
}
function _n(e) {
	return dn.call(e);
}
function vn(e) {
	return fn.call(e);
}
function I(e, t) {
	if (!D) return _n(e);
	var n = _n(O);
	if (n === null) n = jn(O, hn());
	else if (t && Dn(n) !== 3) {
		var r = hn();
		return Mn(n, r), xe(r), r;
	}
	return t && Tn(n), xe(n), n;
}
function L(e, t = !1) {
	if (!D) {
		var n = _n(e);
		return En(n) && Ln(n) === "" ? vn(n) : n;
	}
	if (t) {
		if (Dn(O) !== 3) {
			var r = hn();
			return O && Mn(O, r), xe(r), r;
		}
		Tn(O);
	}
	return O;
}
function R(e, t = !1) {
	if (!D) return _n(e);
	var n = I(e, t);
	return k(e), n;
}
function z(e, t = 1, n = !1) {
	let r = D ? O : e;
	for (var i; t--;) i = r, r = vn(r);
	if (!D) return r;
	if (n) {
		if (Dn(r) !== 3) {
			var a = hn();
			return r === null ? i && Nn(i, a) : Mn(r, a), xe(a), a;
		}
		Tn(r);
	}
	return xe(r), r;
}
function yn(e) {
	e.textContent = "";
}
function bn() {
	return zt !== null && (H.f & b) !== 0;
}
function xn(e, t, n) {
	return t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function Sn() {
	return document.createDocumentFragment();
}
function Cn(e = "") {
	return document.createComment(e);
}
function wn(e, t, n = "") {
	if (t.startsWith("xlink:")) e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
	else return e.setAttribute(t, n);
}
function Tn(e) {
	if (e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && Dn(t) === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
function En(e) {
	return e instanceof Comment;
}
function Dn(e) {
	if (e != null) return e.nodeType;
}
function On(e) {
	return e.nodeName;
}
function kn(e) {
	return e.lastChild;
}
function An(e) {
	return e.parentNode;
}
function jn(e, t) {
	return e.appendChild(t);
}
function Mn(e, t) {
	e.before(t);
}
function Nn(e, t) {
	e.after(t);
}
function Pn(e) {
	e.remove();
}
function Fn(e, t) {
	return e.removeChild(t);
}
function In(e, t) {
	e.nodeValue = t;
}
function Ln(e) {
	return e.nodeValue;
}
function Rn(e, t) {
	e.value = t ?? "";
}
function zn(e, t) {
	e.checked = t;
}
function Bn(e, t) {
	let n = e.value;
	e.defaultValue = t, e.value = n;
}
function Vn(e, t) {
	let n = e.checked;
	e.defaultChecked = t, e.checked = n;
}
function Hn(e, t) {
	return e.getAttribute(t);
}
function Un(e, t) {
	e.removeAttribute(t);
}
function Wn(e, t) {
	return e.hasAttribute(t);
}
function Gn(e, t) {
	e.innerHTML = t;
}
function Kn(e, t) {
	return document.importNode(e, t);
}
function qn(e, t, n, r) {
	e.addEventListener(t, n, r);
}
function Jn(e, t, n, r) {
	e.removeEventListener(t, n, r);
}
function Yn(e, t, n, r) {
	e.style.setProperty(t, n, r);
}
function Xn(e, t) {
	e.style.removeProperty(t);
}
function Zn(e, t) {
	e.style.cssText = t;
}
function Qn(e, t, n) {
	e.classList.toggle(t, n);
}
// node_modules/svelte/src/internal/client/error-handling.js
function $n(e) {
	var t = H;
	if (t === null) return e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	er(e, t);
}
function er(e, t) {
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
function tr(e) {
	H === null && (V === null && Ne(e), Me()), Pr && je(e);
}
function nr(e, t) {
	var n = t.last;
	n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function rr(e, t) {
	var n = H;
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
	if (e & 4) Et === null ? Nt.ensure().schedule(r, g) : Et.push(r);
	else if (t !== null) {
		try {
			ki(r);
		} catch (e) {
			throw vr(r), e;
		}
		i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= S));
	}
	if (i !== null && (i.parent = n, n !== null && nr(i, n), V !== null && V.f & 2 && !(e & 64))) {
		var a = V;
		(a.effects ??= []).push(i);
	}
	return r;
}
function ir() {
	return V !== null && !Rr;
}
function ar(e) {
	let t = rr(8, null);
	return Ye(t, h), t.teardown = e, t;
}
function or(e) {
	tr("$effect");
	var t = H.f;
	if (!V && t & 32 && Ze !== null && !Ze.i) {
		var n = Ze;
		(n.e ??= []).push(e);
	} else return sr(e);
}
function sr(e) {
	return rr(4 | w, e);
}
var cr = !1;
function lr(e) {
	Nt.ensure();
	let t = rr(64 | C, e);
	return (e = {}) => new Promise((n) => {
		e.outro ? xr(t, () => {
			vr(t), n(void 0);
		}) : (vr(t), n(void 0));
	});
}
function ur(e) {
	return rr(4, e);
}
function dr(e, t = 0) {
	return rr(8 | t, e);
}
function B(e, t = [], n = [], r = []) {
	it(r, t, n, (t) => {
		rr(8, () => {
			e(...t.map(U));
		});
	});
}
function fr(e, t = 0) {
	return rr(16 | t, e);
}
function pr(e, t = 0) {
	return rr(m | t, e);
}
function mr(e) {
	return rr(32 | C, e);
}
function hr(e) {
	var t = e.teardown;
	if (t !== null) {
		let n = Pr, r = Fr, i = M, a = V;
		Ir(!0), zr(null);
		try {
			t.call(null);
		} catch (t) {
			er(t, e.parent);
		} finally {
			Ir(n, r), vt(i), zr(a);
		}
	}
}
function gr(e, t = !1) {
	var n = e.first;
	for (e.first = e.last = null; n !== null;) {
		var r = n.next;
		n.f & 64 ? n.parent = null : vr(n, t), n = r;
	}
}
function _r(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 32 || vr(t), t = n;
	}
}
function vr(e, t = !0) {
	var n = !1;
	try {
		(t || e.f & 262144) && e.nodes !== null && e.nodes.end !== null && (yr(e.nodes.start, e.nodes.end), n = !0), e.f |= x, gr(e, t && !n), Oi(e);
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) e.stop();
		hr(e);
	} finally {}
	e.f ^= x, e.f |= y;
	var i = e.parent;
	i !== null && i.first !== null && br(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function yr(e, t) {
	for (; e !== null;) {
		var n = e === t ? null : vn(e);
		Pn(e), e = n;
	}
}
function br(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function xr(e, t, n = !0) {
	var r = [];
	e.f |= 256, Sr(e, r, !0);
	var i = () => {
		n && vr(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = M, s = () => {
			if (!--a) {
				var e = M;
				try {
					o && (o.derived_cache.clear(), vt(o)), i();
				} finally {
					o && vt(e);
				}
			}
		};
		for (var c of r) c.out(s);
	} else i();
}
function Sr(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= v;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 64)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				Sr(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function Cr(e) {
	e.f &= -257, wr(e, !0);
}
function wr(e, t) {
	if (!(e.f & 256) && e.f & 8192) {
		e.f ^= v, e.f & 1024 || Nt.ensure().schedule(e, _);
		for (var n = e.first; n !== null;) {
			var r = n.next, i = !!(n.f & 65536) || !!(n.f & 32);
			wr(n, i ? t : !1), n = r;
		}
		var a = e.nodes && e.nodes.t;
		if (a !== null) for (let e of a) (e.is_global || t) && e.in();
	}
}
function Tr(e, t) {
	if (e.nodes) try {
		for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
			var i = n === r ? null : vn(n);
			jn(t, n), n = i;
		}
	} finally {}
}
// node_modules/svelte/src/internal/client/legacy.js
var Er = null;
// node_modules/svelte/src/internal/client/dom/elements/misc.js
function Dr(e, t) {
	if (t) {
		let t = document.body;
		e.autofocus = !0, Ke(() => {
			document.activeElement === t && e.focus();
		});
	}
}
function Or(e) {
	D && _n(e) !== null && yn(e);
}
var kr = !1;
function Ar() {
	kr || (kr = !0, qn(document, "reset", (e) => {
		Promise.resolve().then(() => {
			if (!e.defaultPrevented) for (let t of e.target.elements) t[ue]?.();
		});
	}, { capture: !0 }));
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function jr(e, t, n, r = !0) {
	r && n();
	for (var i of t) e.addEventListener(i, n);
	ar(() => {
		for (var r of t) e.removeEventListener(r, n);
	});
}
function Mr(e) {
	var t = V, n = H;
	zr(null), Br(null);
	try {
		return e();
	} finally {
		zr(t), Br(n);
	}
}
function Nr(e, t, n, r = n) {
	e.addEventListener(t, () => Mr(n));
	let i = e[ue];
	e[ue] = i ? () => {
		i(), r(!0);
	} : () => r(!0), Ar();
}
// node_modules/svelte/src/internal/client/runtime.js
var Pr = !1, Fr = 0;
function Ir(e, t = Jr) {
	Pr = e, Fr = t;
}
var Lr = {
	v: void 0,
	wv: 0,
	e: !1,
	assigned: !1
}, V = null, Rr = !1;
function zr(e) {
	V = e;
}
var H = null;
function Br(e) {
	H = e;
}
var Vr = null;
function Hr(e) {
	V !== null && (V.f & 2097152 || V.f & 2) && (Vr ??= new Set()).add(e);
}
var Ur = null, Wr = 0, Gr = null, Kr = null;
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
	return N === null ? (dt(e), e.wv) : e.f & 2 ? ft(e).wv : (N.get(e) ?? e).wv;
}
function si(e, t) {
	if (e !== null) {
		Qr !== 0 && N !== null && (Qr += t.length, Qr > 1e5 && ($r ??= new Map()));
		for (var n = 0; n < t.length; n++) if (oi(e[n]) !== t[n]) return !1;
	}
	return !0;
}
function ci(e, t, n = null) {
	if (e !== null) for (var r = 0; r < e.length; r++) {
		var i = e[r];
		if (i.f & 2) {
			var a = i;
			if (N === null ? dt(i) : a = ft(i), a.wv > t) {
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
	return !!(e.f & 4194320) && St?.get_record(e) || e;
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
		if (N === null) {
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
	if (r !== null && !(Vr !== null && Vr.has(e))) for (var i = 0; i < r.length; i++) {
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
	return e !== null && !e.is_fork && !t.is_fork && t.id < e.id && (N === null || t.previous.size === 0 || e.folded.includes(t));
}
function hi(e) {
	return !(e & 4194304) && (e & 32784) != 32784 ? !1 : St !== null && St === j;
}
function gi(e) {
	var t = Ur, n = Wr, r = Gr, i = Kr, a = V, o = Vr, s = Ze, c = Rr, l = Xr, u = e.f;
	Ur = null, Wr = 0, Gr = null, Kr = null, V = u & 96 ? null : e, Vr = null, Qe(e.ctx), Rr = !1, Xr = ++Yr;
	var d = fi;
	fi = null;
	try {
		e.f |= ee;
		var f = (0, e.fn)();
		if (e.f |= b, _i(e, u, f, !1), nt() && Kr !== null && !Rr && (Ur !== null || Wr > 0) && !(e.f & 6146)) for (var p = 0; p < Kr.length; p++) di(Kr[p], e);
		if (a !== null && a !== e) {
			if (Yr++, a.deps !== null) for (let e = 0; e < n; e += 1) a.deps[e].rv = Yr;
			if (t !== null) for (let e of t) e.rv = Yr;
			Kr !== null && (i === null ? i = Kr : i.push(...Kr));
		}
		return f;
	} catch (t) {
		var m = t;
		try {
			m = $n(t);
		} finally {
			_i(e, u, m, m === t);
		}
		return m;
	} finally {
		fi?.signal, e.f ^= ee, Ur = t, Wr = n, Gr = r, Kr = i, V = a, Vr = o, Qe(s), Rr = c, Xr = l, fi = d;
	}
}
function _i(e, t, n, r) {
	var i = e.deps, a = Wr + (Ur === null ? 0 : Ur.length), o = e.dv;
	if (!(e.f & 16384)) {
		if (t & 2 && Pr) {
			for (var s = 0, c = 0; c < a; c++) {
				var l = c < Wr ? i[c] : Ur[c - Wr];
				s = Math.max(s, Pi(l));
			}
			Lr = {
				v: n,
				wv: s,
				e: r,
				assigned: (t & ne) !== 0
			};
		} else if (t & 2 && N === null && ht !== null && ht.next !== null && bi(e, t), Ur === null && N === null && o !== null && a === i?.length && e.edges === i && !(t & 4194320)) {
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
	if (N !== null && t & 2) {
		var s = N.get(e);
		s !== void 0 && s.wv !== e.wv && (o = !0);
	}
	var c = e.deps, l = c;
	(Ur !== null || Wr !== c?.length) && (l = Wr === 0 ? Ur : c.slice(0, Wr).concat(Ur ?? []));
	for (var u = !o && N === null && e.dv !== null ? e.dv : [], d = 0; d < r; d++) {
		var f = l[d];
		u[d] = xi(f), N !== null && t & 2 && (u[d] !== f.wv || (f.f & 1026) == 2) && (o = !0);
	}
	u.length !== r && (u.length = r), !o && N !== null && t & 2 && bi(e, t);
	var p = o || wi(e), m = ir() && !!(e.f & 512), h = e.edges;
	if (o && h !== null) {
		if (Ur !== null) {
			e.edges = h = h.slice();
			for (f of Ur) n.call(h, f) || (h.push(f), m && (f.reactions ??= []).push(e));
		}
	} else if (!p && h === c) {
		if (h !== null) for (d = Wr; d < h.length; d++) Di(e, h[d]);
		if (m && Ur !== null) for (f of Ur) (f.reactions ??= []).push(e);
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
		var y = St;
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
	} else e.deps = l, e.dv = u, t & 2 && (vi(e, i, a), St?.records?.delete(e));
}
function bi(e, t) {
	var n = e.dv;
	if (!(n === null || n.length === 0 || t & 67108864)) {
		for (var r, i = null, a = i !== null && j !== null && j.is_fork && !i.signal.aborted, o = ht; o !== null; o = o.next) o !== St && !o.records?.has(e) && (i === null || a || mi(j, o)) && (r ??= {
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
	if (N === null) return e.wv;
	if (e.f & 2) {
		var t = xt.get(e);
		return t === void 0 ? Gr?.get(e) ?? -1 : t.wv;
	}
	return (N.get(e) ?? e).wv;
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
	if (i === null && r.f & 2 && (Ur === null || !n.call(Ur, r))) {
		var s = r;
		s.f & 512 && (s.f ^= 512, xt?.delete(s)), s.v !== pe && Xe(s), pt(s), Oi(s);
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
		var n = H;
		H = e;
		try {
			t & 16777232 ? _r(e) : gr(e), hr(e);
			var r = gi(e);
			e.teardown = typeof r == "function" ? r : null, e.wv = Jr;
		} finally {
			H = n;
		}
	}
}
async function Ai() {
	await Promise.resolve(), Pt();
}
function U(e) {
	var t = e.f, r = !!(t & 2), i = !1;
	Er?.add(e);
	var a = null;
	if (V !== null && !Rr && !(H !== null && H.f & 16384) && (Vr === null || !Vr.has(e))) {
		i = r && !(e.f & 512) && !!(V.f & 512);
		var o = V.deps;
		if (V.f & 2097152) e.rv < Yr && (e.rv = Yr, Ur === null && o !== null && o[Wr] === e ? Wr++ : Ur === null ? Ur = [e] : Ur.push(e));
		else {
			a = V;
			var s = V.edges;
			s !== null && n.call(s, e) || (V.edges = s === null ? [e] : [...s, e]), Ei(e, V);
		}
	}
	if (Pr) {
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
				N === null ? dt(u) : l = ft(u);
			} finally {
				ni();
			}
		} else N === null ? dt(u) : l = ft(u);
		if (l !== void 0 && !(u.f & 512) && V !== null && !Rr && V.f & 2097152) {
			var f = (Gr ??= new Map()).get(u);
			Gr.set(u, f === void 0 || f === l.wv ? l.wv : -1);
		}
		i && !d && (mt(u), Mi(u));
	} else N !== null && (l = N.get(e));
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
	var t = e.wv > Fr ? void 0 : M?.reverted_values.get(e);
	if (!(e.f & 2)) return t;
	var n = e, r = (M ?? yt()).derived_cache, i = r.get(n);
	if (i !== void 0) return i;
	var a = t ?? N?.get(n), o = a === void 0 ? (n.f & ne) !== 0 : a.assigned, s = a === void 0 && !o ? n.dv : null, c = n.deps ?? [], l = o || s !== null, u = s?.length ?? c.length;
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
	return l ? i = a : (ut(n), i = Lr, a.wv < i.wv && !a.e && !i.e && n.equals.call(a, i.v) && (i.wv = a.wv)), r.set(n, i), i;
}
function Pi(e) {
	return (Ni(e) ?? N?.get(e) ?? e).wv;
}
function Fi(e) {
	var t = Rr;
	try {
		return Rr = !0, e();
	} finally {
		Rr = t;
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
		if (i) return Mr(() => n?.apply(this, e));
		var a = e[0];
		if (r.capture || ra.call(t, a), r.capture || a[qi] !== t) return Mr(() => n?.call(this, a));
	}
	return qn(t, e, a, r), a;
}
function Zi(e, t, n, r, i) {
	var a = {
		capture: r,
		passive: i
	}, o = Xi(e, t, n, a);
	rt == null && (t === document.body || t === window || t === document || t instanceof HTMLMediaElement) && ar(() => {
		Jn(t, e, o, a);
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
			var f = V, p = H;
			zr(null), Br(null);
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
				s = null, e[Ki] = t, delete e.currentTarget, zr(f), Br(p);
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
	var t = xn("template");
	return Gn(t, aa(e.replaceAll("<!>", "<!---->"))), t.content;
}
// node_modules/svelte/src/internal/client/dom/template.js
function sa(e, t) {
	var n = H;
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
		r === void 0 && (r = oa(i ? e : "<!>" + e), n || (r = _n(r)));
		var t = Kn(r, !0);
		return n ? sa(_n(t), kn(t)) : sa(t, t), t;
	};
}
function ca(e = "") {
	if (!D) {
		var t = mn(e + "");
		return sa(t, t), t;
	}
	var n = O;
	return Dn(n) === 3 ? Tn(n) : (Mn(n, n = hn()), xe(n)), sa(n, n), n;
}
function la() {
	if (D) return sa(O, null), O;
	var e = Sn(), t = Cn(""), n = gn();
	return jn(e, t), jn(e, n), sa(t, n), e;
}
function K(e, t) {
	if (D) {
		var n = H;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = O), Se();
	} else e !== null && Mn(e, t);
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
			var t = H;
			t.b = this, t.f |= 128, n(e);
		}, this.parent = H.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = fr(() => {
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
			this.#a = mr(() => this.#r(this.#e));
		} catch (t) {
			e && be(!0), this.error(t);
		}
	}
	#d(e) {
		let t = this.#n.failed, { reset: n, invoke_onerror: r } = this.#f(e);
		Ke(r), t && (this.#s = mr(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#f(e) {
		var t = !1, n = !1;
		let r = () => {
			this.#p() || (t ? ye() : (t = !0, n && Be(), this.#s !== null && xr(this.#s, () => {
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
					er(e, this.#i && this.#i.parent);
				}
			}
		};
	}
	#p() {
		return (this.#i.f & (y | x)) !== 0;
	}
	#m() {
		try {
			this.local_pending_count = 0, this.#a = mr(() => {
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
		var t = H, n = V, r = Ze;
		Br(this.#i), zr(this.#i), Qe(this.#i.ctx);
		try {
			return Nt.ensure(), e();
		} finally {
			Br(t), zr(n), Qe(r);
		}
	}
	is_ready(e) {
		return e.is_boundary_ready(this.#a);
	}
	reveal() {
		if (this.is_pending = !1, this.#o && xr(this.#o, () => {
			this.#o = null;
		}), this.#c) try {
			Mn(this.#e, this.#c), this.#c = null;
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
	n !== (e[le] ??= Ln(e)) && (e[le] = n, In(e, `${n}`));
}
function fa(e, t) {
	return pa(e, t);
}
function pa(e, t) {
	return ma(e, t);
}
function ma(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s, renderer: c }) {
	var l = void 0, u = lr(() => {
		var o = n ?? jn(t, gn());
		new da(o, { pending: () => {} }, (t) => {
			$e({});
			var n = Ze;
			if (a && (n.c = a), i && (r.$$events = i), D && sa(t, null), l = e(t, r) || tt(), D && (H.nodes.end = O, O === null || Dn(O) !== 8 || Ln(O) !== "]")) throw _e(), fe;
			et();
		}, s);
		var u = c ? null : ea(t);
		return () => {
			if (u?.(), o !== n) {
				var e = An(o);
				e && Fn(e, o);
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
			if (n) Cr(n), this.#r.delete(t);
			else {
				var r = this.#n.get(t);
				r && (Cr(r.effect), this.#t.set(t, r.effect), this.#n.delete(t), Pn(kn(r.fragment)), Mn(this.anchor, r.fragment), n = r.effect, n.f &= ~T);
			}
			this.#s(e);
			for (let [e, r] of this.#t) {
				if (e === t || this.#r.has(e)) continue;
				let i = () => {
					if (Array.from(this.#e.values()).includes(e)) {
						var t = Sn();
						Tr(r, t), jn(t, gn()), this.#n.set(e, {
							effect: r,
							fragment: t
						});
					} else vr(r);
					this.#r.delete(e), this.#t.delete(e);
				};
				this.#i || !n ? (this.#r.add(e), xr(r, i, !1)) : i();
			}
		} finally {}
	};
	#s = (e) => {
		for (let t of this.#e.keys()) t !== e && t.linked || this.#e.delete(t);
		let t = Array.from(this.#e.values());
		for (let [e, n] of this.#n) t.includes(e) || (vr(n.effect), this.#n.delete(e));
	};
	ensure(e, t) {
		var n = j, r = bn();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = Sn(), a = gn();
				jn(i, a);
				var o = mr(() => t(a));
				o.f |= T, n.unskip_new_effect(o), this.#n.set(e, {
					effect: o,
					fragment: i
				});
			} else this.#t.set(e, mr(() => t(this.anchor)));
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
	fr(() => {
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
	fr(() => {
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
		xr(n, () => {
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
			var l = n, u = An(l);
			yn(u), jn(u, l), e.items.clear();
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
		r?.has(a) ? (a.f |= T, Tr(a, Sn()), a !== e.effect.last && (za(e, a.prev, a.next), za(e, e.effect.last, a), za(e, a, null))) : vr(t[i], n);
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
	var t = gn();
	return Ma.set(rt ?? Na, t), t;
}
function Y(t, n, i, a, o, s = null) {
	var c = t, l = new Map();
	if (n & 4) {
		var u = t;
		c = D ? xe(_n(u)) : jn(u, gn());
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
				v.fallback = d, Ia(v, t, c, n, a), d !== null && (t.length === 0 ? d.f & 33554432 ? (d.f ^= T, Ra(d, null, c)) : Cr(d) : xr(d, () => {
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
				e ??= ka(v), !e.has(t) && !ja(v, t) && vr(t);
			}
			t = n;
		}
	}
	var v = {
		effect: fr(() => {
			var e = U(f), t = e.length;
			let r = !1;
			D && Te(c) === "[!" != (t === 0) && (c = we(), xe(c), be(!1), r = !0);
			for (var u = new Set(), _ = j, v = bn(), y = 0; y < t; y += 1) {
				D && Dn(O) === 8 && Ln(O) === "]" && (c = O, r = !0, be(!1));
				var b = e[y], x = a(b, y), S = m ? null : l.get(x);
				S ? (S.v && $t(S.v, b), S.i && $t(S.i, y), v && _.unskip_effect(S.e)) : (S = La(l, m ? c : Pa(), b, x, y, o, n, i), m || (S.e.f |= T, v && _.unskip_new_effect(S.e)), l.set(x, S)), u.add(x);
			}
			if (t === 0 && s && !d && (m ? d = mr(() => s(c)) : (d = mr(() => s(Pa())), d.f |= T, v && _.unskip_new_effect(d))), v && d !== null && (t === 0 ? _.unskip_effect(d) : _.skip_effect(d)), t > u.size && Ae("", "", ""), D && t > 0 && xe(we()), !m) {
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
		if (_.f & 8192 && (Cr(_), o && (_.nodes?.a?.unfix(), (f ??= new Set()).delete(_))), _.f & 33554432) {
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
	var c = o & 1 ? o & 16 ? Jt(n) : Yt(n, !1, !1) : null, l = o & 2 ? Jt(i) : null;
	return {
		v: c,
		i: l,
		e: mr(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function Ra(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 33554432) ? t.nodes.start : n; r !== null;) {
		var o = vn(r);
		if (Mn(a, r), r === i) return;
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
		D && (s = xe(_n(l)));
	}
	B(() => {
		var e = H;
		if (c === (c = t() ?? "")) D && Se();
		else if (n && !D) e.nodes = null, Gn(l, c), c !== "" && sa(_n(l), kn(l));
		else if (e.nodes !== null && (yr(e.nodes.start, e.nodes.end), e.nodes = null), c !== "") {
			if (D) {
				Ln(O);
				for (var a = Se(), o = a; a !== null && (Dn(a) !== 8 || Ln(a) !== "");) o = a, a = vn(a);
				if (a === null) throw _e(), fe;
				sa(O, o), s = xe(a);
			} else {
				var u = xn(r ? "svg" : i ? "math" : "template", r ? me : i ? he : void 0);
				Gn(u, c);
				var d = r || i ? u : u.content;
				if (sa(_n(d), kn(d)), r || i) for (; _n(d);) Mn(s, _n(d));
				else Mn(s, d);
			}
		}
	});
}
// node_modules/svelte/src/internal/client/dom/elements/actions.js
function Va(e, t, n) {
	ur(() => {
		var r = Fi(() => t(e, n?.()) || {});
		if (n && r?.update) {
			var i = !1, a = {};
			dr(() => {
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
	pr(() => {
		n !== (n = t()) && (r &&= (vr(r), null), n && (r = mr(() => {
			ur(() => n(e));
		})));
	});
}
// node_modules/svelte/src/internal/client/dom/elements/class.js
function Ua(e, t, n, r, i, a) {
	var o = e[se];
	if (D || o !== n || o === void 0) {
		var s = Ca(n, r, a);
		D && s === Hn(e, "class") || (s == null ? Un(e, "class") : t ? e.className = s : wn(e, "class", s)), e[se] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && Qn(e, c, l);
	}
	return a;
}
// node_modules/svelte/src/internal/client/dom/elements/style.js
function Wa(e, t = {}, n, r) {
	for (var i in n) {
		var a = n[i];
		t[i] !== a && (n[i] == null ? Xn(e, i) : Yn(e, i, a, r));
	}
}
function Ga(e, t, n, r) {
	var i = e[ce];
	if (D || i !== t) {
		var a = Ea(t, r);
		D && a === Hn(e, "style") || (a == null ? Un(e, "style") : Zn(e, a)), e[ce] = t;
	} else r && (Array.isArray(r) ? (Wa(e, n?.[0], r[0]), Wa(e, n?.[1], r[1], "important")) : Wa(e, n, r));
	return r;
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/select.js
function Ka(e, t) {
	t ? Wn(e, "selected") || wn(e, "selected", "") : Un(e, "selected");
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
			Ka(c, i ? a.includes(l) : ln(l, r));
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
		for (i of t.options) if (ln(Qa(i), n)) {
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
	}), ar(() => {
		t.disconnect();
	});
}
function Za(e, t, n = t) {
	var r = new WeakSet(), i = !0;
	Nr(e, "change", (t) => {
		var i = t ? "[selected]" : ":checked", a;
		if (e.multiple) a = [].map.call(e.querySelectorAll(i), Qa);
		else {
			var o = e.querySelector(i) ?? e.querySelector("option:not([disabled])");
			a = o && Qa(o);
		}
		n(a), e.__value = a, j !== null && r.add(j);
	}), ur(() => {
		var a = t();
		if (!(e === document.activeElement && r.has(St))) {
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
				if (t = !0, Wn(e, "value")) {
					var n = e.value;
					X(e, "value", null), e.value = n;
				}
				if (Wn(e, "checked")) {
					var r = e.checked;
					X(e, "checked", null), e.checked = r;
				}
			}
		};
		e[ue] = n, Ke(n), Ar();
	}
}
function lo(e, t) {
	var n = mo(e);
	n.value === (n.value = t ?? void 0) || rt == null && typeof t == "string" && e.value === t || Rn(e, t);
}
function uo(e, t) {
	var n = mo(e);
	n.checked !== (n.checked = t ?? void 0) && zn(e, t);
}
function X(e, t, n, r) {
	var i = mo(e);
	if (!(D && (i[t] = Hn(e, t), t === "src" || t === "srcset" || t === "href" && On(e) === io))) {
		var a = i[t];
		a !== (i[t] = n) && (n == null ? Un(e, t) : typeof n != "string" && go(e).has(t) ? e[t] = n : (!D || typeof n != "number" && typeof n != "boolean" || a !== String(n)) && wn(e, t, n));
	}
}
function fo(e, t, n, r, i = !1, a = !1) {
	D && i && On(e) === ao && ("defaultValue" in n || "defaultChecked" in n || co(e));
	var o = mo(e), s = o[no], c = !o[ro];
	let l = D && s;
	l && be(!1);
	var u = t || {}, d = On(e) === oo, f = On(e) === so;
	try {
		for (var p in t) !(p in n) && p[0] + p[1] !== "$$" && (n[p] = null);
		n.class ? n.class = xa(n.class) : (r || n[eo]) && (n.class = null), n[to] && (n.style ??= null);
		var m = go(e);
		if (rt == null && On(e) === ao && "type" in n && ("value" in n || "__value" in n)) {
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
				if (l !== g || l === void 0 && Wn(e, i)) {
					u[i] = l;
					var _ = i[0] + i[1];
					if (_ !== "$$" && !(_ !== "on" && i.length > 2 && _.toLowerCase() === "on")) {
						if (_ === "on") {
							let t = {}, n = "$$" + i, r = i.slice(2);
							var v = rt == null && Bi(r);
							if (Ri(r) && (r = r.slice(0, -7), t.capture = !0), !v && g) {
								if (l != null) continue;
								Jn(e, r, u[n], t), u[n] = null;
							}
							if (v) W(r, e, l), Qi([r]);
							else if (l != null) {
								function a(...e) {
									u[i].apply(this, e);
								}
								u[n] = Xi(r, e, a, t);
							}
						} else if (i === "style") X(e, i, l);
						else if (i === "autofocus") rt == null ? Dr(e, !!l) : l ? wn(e, i, l) : Un(e, i);
						else if (!s && (i === "__value" || i === "value" && l != null)) e.__value = l, (g == null || rt != null || typeof l != "string" || e.value !== l) && Rn(e, l);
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
										Un(n, y), Bn(n, e), Rn(n, n.__value = r ? e : null);
									} else {
										let e = n.defaultChecked;
										Un(n, y), Vn(n, e), zn(n, r ? e : !1);
									}
								} else Un(e, i), y === "value" && (e.__value = null);
							} else b && rt != null ? (y === "defaultValue" ? Bn(e, l) : Vn(e, l), y in o && (o[y] = pe)) : b || (s || typeof l != "string") && m.has(y) ? (e[y] = l, y in o && (o[y] = pe)) : (rt != null || typeof l != "function") && X(e, y, l, a);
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
		var r = void 0, i = {}, c = On(e) === so, l = !1;
		if (pr(() => {
			var u = t(...n.map(U)), d = fo(e, r, u, a, o, s);
			if (l && c) {
				var f = e;
				"defaultValue" in u && qa(f, u.defaultValue), "value" in u && Ya(f, u.value);
			}
			for (let e of Object.getOwnPropertySymbols(i)) u[e] || vr(i[e]);
			for (let t of Object.getOwnPropertySymbols(u)) {
				var p = u[t];
				t.description !== "@attach" || r && p === r[t] || (i[t] && vr(i[t]), i[t] = mr(() => Ha(e, () => p))), d[t] = p;
			}
			r = d;
		}), c) {
			var u = e;
			ur(() => {
				var e = r;
				"defaultValue" in e && qa(u, e.defaultValue), Ya(u, e.value, !0), Xa(u);
			});
		}
		l = !0;
	});
}
function mo(e) {
	return e[oe] ??= {
		[no]: On(e).includes("-"),
		[ro]: rt == null && e.namespaceURI === "http://www.w3.org/1999/xhtml"
	};
}
var ho = new Map();
function go(e) {
	var t = Hn(e, "is"), n = t || On(e), r = ho.get(n);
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
	Nr(e, "input", async (i) => {
		var a = i ? e.defaultValue : e.value;
		if (a = So(e) ? Co(a) : a, n(a), j !== null && r.add(j), await Ai(), a !== (a = t())) {
			var o = e.selectionStart, s = e.selectionEnd, c = e.value.length;
			if (e.value = a ?? "", s !== null) {
				var l = e.value.length;
				o === s && s === c && l > c ? (e.selectionStart = l, e.selectionEnd = l) : (e.selectionStart = o, e.selectionEnd = Math.min(s, l));
			}
		}
	}), (D && e.defaultValue !== e.value || Fi(t) == null && e.value) && (n(So(e) ? Co(e.value) : e.value), j !== null && r.add(j)), dr(() => {
		var n = t();
		e === document.activeElement && r.has(St) || So(e) && n === Co(e.value) || (e.type !== "date" || n || e.value) && n !== e.value && (e.value = n ?? "");
	});
}
var vo = new Set();
function yo(e, t, n, r, i = r) {
	var a = n.getAttribute("type") === "checkbox", o = e;
	let s = !1;
	if (t !== null) for (var c of t) o = o[c] ??= [];
	o.push(n), Nr(n, "change", () => {
		var e = n.__value;
		a && (e = xo(o, e, n.checked)), i(e);
	}, () => i(a ? [] : null)), dr(() => {
		var e = r();
		D && n.defaultChecked !== n.checked ? s = !0 : a ? (e ||= [], n.checked = e.includes(n.__value)) : n.checked = ln(n.__value, e);
	}), ar(() => {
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
	Nr(e, "change", (t) => {
		n(t ? e.defaultChecked : e.checked);
	}), (D && e.defaultChecked !== e.checked || Fi(t) == null) && n(e.checked), dr(() => {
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
	var i = Ze.r, a = H;
	return ur(() => {
		var o, s;
		return dr(() => {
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
	n.addEventListener(t, a), i ? dr(() => {
		n[e] = i();
	}) : a(), (n === document.body || n === window || n === document) && ar(() => {
		n.removeEventListener(t, a);
	});
}
// node_modules/svelte/src/internal/client/dom/elements/bindings/window.js
function Do(e, t) {
	jr(window, ["resize"], () => Mr(() => t(window[e])));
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
	var b = H;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? U(y) : i && o ? sn(e) : e;
			return F(y, n), v = !0, c !== void 0 && (c = n), e;
		}
		return Pr && v || b.f & 16384 ? y.v : U(y);
	});
}
// node_modules/svelte/src/index-client.js
function jo(e) {
	Ze === null && ke("onMount"), or(() => {
		let t = Fi(e);
		if (typeof t == "function") return t;
	});
}
// node_modules/svelte/src/internal/disclose-version.js
pn(), typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= new Set()).add("5");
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
	#t = P(0);
	#n = P(0);
	#r = Xr || -1;
	constructor(e) {
		if (super(), e) {
			for (var t of e) super.add(t);
			this.#n.v = super.size;
		}
		Ro || this.#a();
	}
	#i(e) {
		return Xr === this.#r ? P(e) : Jt(e);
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
		return Xt(this.#t), super.has(e) || (super.add(e), Zt(this.#n, super.size), rn(this.#t)), this;
	}
	delete(e) {
		var t = this.#e, n = t.get(e);
		Xt(this.#t);
		var r = super.delete(e);
		return n !== void 0 && (t.delete(e), Zt(n, !1)), r && (Zt(this.#n, super.size), rn(this.#t)), r;
	}
	clear() {
		if (Xt(this.#t), super.size !== 0) {
			super.clear();
			var e = this.#e;
			for (var t of e.values()) Zt(t, !1);
			e.clear(), Zt(this.#n, 0), rn(this.#t);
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
	#t = P(0);
	#n = P(0);
	#r = Xr || -1;
	constructor(e) {
		if (super(), e) {
			for (var [t, n] of e) super.set(t, n);
			this.#n.v = super.size;
		}
	}
	#i(e) {
		return Xr === this.#r ? P(e) : Jt(e);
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
		return super.has(e) || (Xt(this.#t), this.set(e, t(e))), this.get(e);
	}
	set(e, t) {
		var n = this.#e.get(e), r = super.get(e), i = super.has(e);
		Xt(this.#t);
		var a = super.set(e, t);
		return i && r === t || (i ? n !== void 0 && rn(n) : Zt(this.#n, super.size), rn(this.#t)), a;
	}
	delete(e) {
		var t = this.#e, n = t.get(e);
		Xt(this.#t);
		var r = super.delete(e);
		return r && (n !== void 0 && (t.delete(e), Zt(n, -1)), Zt(this.#n, super.size), rn(this.#t)), r;
	}
	clear() {
		if (Xt(this.#t), super.size !== 0) {
			super.clear();
			var e = this.#e;
			Zt(this.#n, 0);
			for (var t of e.values()) Zt(t, -1);
			e.clear(), rn(this.#t);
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
	#e = P(0);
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
			Xt(this.#e), this.#n = !0;
			for (let e of [...super.keys()]) super.delete(e);
			for (let [t, n] of e) super.append(t, n);
			rn(this.#e), this.#n = !1;
		}
	}
	append(e, t) {
		Xt(this.#e), super.append(e, t), this.#r(), rn(this.#e);
	}
	delete(e, t) {
		Xt(this.#e);
		var n = super.has(e, t);
		super.delete(e, t), n && (this.#r(), rn(this.#e));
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
		Xt(this.#e);
		var n = super.getAll(e);
		super.set(e, t);
		var r = super.getAll(e);
		(n.length !== r.length || n.some((e, t) => e !== r[t])) && (this.#r(), rn(this.#e));
	}
	sort() {
		Xt(this.#e), super.sort(), this.#r(), rn(this.#e);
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
	csv: {
		...qo(),
		files: [],
		reading: !1,
		error: ""
	},
	paste: qo(),
	result: null,
	checkRun: !1,
	startError: "",
	previousRun: 0
});
async function Yo(e, t) {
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
var Xo = (e, t) => e + "-" + (t ?? "new");
function Zo(e) {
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
var Qo = {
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
function $o(e) {
	return {
		...Zo(e),
		base: Zo(e),
		conflicts: [],
		redo: !1
	};
}
function es(e) {
	for (let t of Object.values(Qo)) Object.assign(e.base, t(e));
	e.conflicts = [];
}
function ts(e, t) {
	Object.assign(e, Qo[t](e.base));
}
function ns(e, t) {
	let n = Zo(t);
	for (let t of Object.keys(Qo)) {
		let r = Qo[t], i = JSON.stringify(r(e.base)), a = JSON.stringify(r(n));
		if (a === i) continue;
		let o = JSON.stringify(r(e));
		Object.assign(e.base, r(n)), e.conflicts = e.conflicts.filter((e) => e !== t), o === i ? ts(e, t) : o !== a && e.conflicts.push(t);
	}
}
function rs(e, t) {
	if (t) for (let t of e.conflicts) ts(e, t);
	e.conflicts = [];
}
function is(e, t, n) {
	let r = e.base;
	return t === "Only run if" ? r.condition ? [
		n.find((e) => String(e.id) === r.condition)?.name,
		r.op.replaceAll("_", " "),
		r.value
	].join(" ") : "No condition" : t === "Answer" ? r.choices.split("\n").filter(Boolean).join(", ") || r.answer.replace("_", " or ") : Object.values(Qo[t](r)).join(" ");
}
function as(e) {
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
var os = () => ({
	search: "",
	filters: [],
	sort: "",
	direction: "asc",
	offset: 0,
	columnsOpen: !1,
	runOpen: !1,
	selected: []
}), ss = { screen: "tables" }, cs = () => ({
	ok: !0,
	items: [],
	matching: 0,
	total: 0
}), ls = (e, t) => e instanceof Go ? e.message : t, us = (e, t = "row") => e.toLocaleString() + " " + t + (e === 1 ? "" : "s"), ds = {
	queued: "Queued",
	working: "Working",
	failed: "Failed",
	not_found: "Not found",
	empty: "Empty",
	done: "Done"
}, fs = class {
	#e = P(null);
	get decision() {
		return U(this.#e);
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
	#t = P(sn(ss));
	get route() {
		return U(this.#t);
	}
	set route(e) {
		F(this.#t, e, !0);
	}
	#n = P(!1);
	get ready() {
		return U(this.#n);
	}
	set ready(e) {
		F(this.#n, e, !0);
	}
	#r = P("");
	get problem() {
		return U(this.#r);
	}
	set problem(e) {
		F(this.#r, e, !0);
	}
	#i = P("");
	get notice() {
		return U(this.#i);
	}
	set notice(e) {
		F(this.#i, e, !0);
	}
	#a = P("");
	get busy() {
		return U(this.#a);
	}
	set busy(e) {
		F(this.#a, e, !0);
	}
	#o = P(!1);
	get changing() {
		return U(this.#o);
	}
	set changing(e) {
		F(this.#o, e, !0);
	}
	#s = P([]);
	get tables() {
		return U(this.#s);
	}
	set tables(e) {
		F(this.#s, e);
	}
	#c = P(null);
	get table() {
		return U(this.#c);
	}
	set table(e) {
		F(this.#c, e);
	}
	#l = P([]);
	get columns() {
		return U(this.#l);
	}
	set columns(e) {
		F(this.#l, e);
	}
	#u = P(cs());
	get page() {
		return U(this.#u);
	}
	set page(e) {
		F(this.#u, e);
	}
	#d = P(null);
	get row() {
		return U(this.#d);
	}
	set row(e) {
		F(this.#d, e);
	}
	#f = P([]);
	get runs() {
		return U(this.#f);
	}
	set runs(e) {
		F(this.#f, e);
	}
	#p = P([]);
	get testRows() {
		return U(this.#p);
	}
	set testRows(e) {
		F(this.#p, e);
	}
	#m = A(() => this.runs.find((e) => e.column_id === this.route.column && e.scope === "test"));
	get testRun() {
		return U(this.#m);
	}
	set testRun(e) {
		F(this.#m, e);
	}
	#h = A(() => this.runs.find((e) => e.state === "running"));
	get running() {
		return U(this.#h);
	}
	set running(e) {
		F(this.#h, e);
	}
	#g = P(sn(os()));
	get view() {
		return U(this.#g);
	}
	set view(e) {
		F(this.#g, e, !0);
	}
	#_ = P(sn({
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
		F(this.#_, e, !0);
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
		return clearTimeout(this.#S), e.table !== this.route.table && (this.view = os(), this.table = null, this.columns = [], this.runs = [], this.testRows = [], this.page = cs(), this.#C.clear()), this.decision?.resolve(!1), this.route = e, this.problem = "", this.notice = "", this.ready = !1, this.changing = !1, this.#b = t, this.#x = !0, this.refresh();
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
				this.problem = ls(e, "Couldn't load the row. Try again.");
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
					let t = this.drafts.columns[Xo(a, e.id)];
					t && ns(t, e);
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
				} : ss;
				this.open(e, !0), this.notice = t.message;
				return;
			}
			this.problem = ls(t, this.changing ? "Couldn't load these results. Try again or clear your filters." : this.ready ? "Couldn't refresh. Showing the last results." : "Couldn't load this view. Check your connection.");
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
		else if (history.replaceState({ leads: ss }, ""), n || r) {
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
			this.#E(e.state?.leads ?? ss, e.state?.position);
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
}, ps = (e, t) => e.cells[t.id]?.value || "Row " + e.id, ms = {
	ai: "AI",
	fit_score: "Fit score",
	text: "Text",
	number: "Number",
	link: "Link",
	email: "Email",
	date: "Date",
	choice: "Choice",
	checkbox: "Checkbox"
}, hs = (e) => e.map((e) => ({
	value: e,
	label: e
})), gs = Object.entries(ms).map(([e, t]) => ({
	value: e,
	label: t
})), _s = (e) => e === "ai" || e === "fit_score", vs = (e) => !_s(e.type);
function ys(e) {
	return e.type === "ai" ? e.settings.answer === "number" ? "number" : "textarea" : e.type === "fit_score" || e.builtin === "domain" ? "text" : e.type === "link" ? "url" : e.type;
}
var bs = [
	"is",
	"is_not",
	"is_empty",
	"is_not_empty",
	"greater_than",
	"less_than"
], xs = (e) => e.map((e) => ({
	value: e,
	label: e.replaceAll("_", " ")
}));
function Ss(e) {
	let t = {
		label: "Empty",
		value: ""
	};
	if (e.type === "fit_score") return [t, ...hs([
		"Fit",
		"Maybe",
		"No fit"
	])];
	if (e.settings.answer === "yes_no") return [t, ...hs(["Yes", "No"])];
	if (e.type === "choice" || e.settings.answer === "choice") return [t, ...hs(e.settings.choices ?? [])];
}
function Cs(e) {
	return _s(e.type) ? "Runs skip values changed by hand. Clear this value to include it again." : e.builtin === "domain" ? "Enter a domain like example.com." : e.type === "date" ? "Use YYYY-MM-DD." : e.type === "link" ? "Use a domain or an HTTP or HTTPS link." : "";
}
var ws = (e) => /^https?:\/\//i.test(e) ? e : "", Ts = new Intl.DateTimeFormat(void 0, { dateStyle: "medium" });
function Es(e) {
	let t = new Date(e);
	return Number.isNaN(t.getTime()) ? e : Ts.format(t);
}
function Ds(e, t) {
	return t === "checkbox" && e?.value ? e.value === "true" ? "True" : "False" : e?.value ?? "";
}
// com.juanelojga.leads/ui/src/lib/remove.ts
function Os(e) {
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
function ks(e, t) {
	let n = e.columns.find((e) => e.builtin === "name"), r = e.columns.find((e) => e.builtin === "domain"), i = t.slice(0, 3).map((e) => {
		let t = ps(e, n), i = r && e.cells[r.id]?.value;
		return "“" + t + "”" + (i && i !== t ? " (" + i + ")" : "");
	});
	return t.length > i.length && i.push(t.length - i.length + " more"), new Intl.ListFormat("en").format(i);
}
function As(e) {
	return JSON.stringify(e.map(({ id: e, revision: t }) => ({
		id: e,
		revision: t
	})));
}
async function js(e) {
	let t = e.route, n = e.table, r = Os(e);
	if (e.busy || !r.length) return "";
	let i = As(r), a = "Remove " + us(r.length), o = r.filter(({ id: t, cells: n }) => {
		let r = e.drafts.edits[t];
		return r && r.value !== (n[r.column]?.value ?? "");
	}).length;
	if (!await e.confirm(a + "?", "This removes " + ks(e, r) + " from “" + n.name + "”, including all saved values and any pending research." + (o ? " You will also lose " + us(o, "unsaved edit") + "." : ""), a) || e.route !== t || e.busy) return "";
	e.busy = "remove";
	try {
		if (await e.refresh(), e.route !== t) return "";
		if (e.problem) return "Could not check the rows. Refresh before removing them.";
		if (e.changing || e.table?.name !== n.name || As(Os(e)) !== i) return "The selection changed. Review the rows and try again.";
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
		return await e.refresh(), ls(t, "Couldn't confirm removal. Check the rows before trying again.");
	} finally {
		e.busy = "", await Ai(), e.route === t && document.activeElement === document.body && Z("remove-rows");
	}
}
// com.juanelojga.leads/ui/src/lib/Evidence.svelte
var Ms = G("<span class=\"pana-list__description\"> </span>"), Ns = G("<a class=\"pana-link pana-link--underline\" target=\"_blank\" rel=\"noopener noreferrer\"> </a>"), Ps = G("<span class=\"pana-list__description\"><!></span>"), Fs = G("<span class=\"pana-list__description\"> <time> </time></span>"), Is = G("<span class=\"pana-list__title evidence\"> </span> <!> <!> <!>", 1);
function Ls(e, t) {
	$e(t, !0);
	var n = Is(), r = L(n), i = R(r, !0), a = z(r, 2), o = (e) => {
		var n = Ms(), r = R(n, !0);
		B(() => q(r, t.cell.note)), K(e, n);
	};
	J(a, (e) => {
		t.cell.note && e(o);
	});
	var s = z(a, 2), c = (e) => {
		var n = Ps(), r = I(n), i = (e) => {
			var n = Ns(), r = R(n, !0);
			B(() => {
				X(n, "href", t.cell.source), q(r, t.cell.source);
			}), K(e, n);
		}, a = A(() => ws(t.cell.source)), o = (e) => {
			var n = ca();
			B(() => q(n, t.cell.source)), K(e, n);
		};
		J(r, (e) => {
			U(a) ? e(i) : e(o, -1);
		}), k(n), K(e, n);
	};
	J(s, (e) => {
		t.cell.source && e(c);
	});
	var l = z(s, 2), u = (e) => {
		var n = Fs(), r = I(n, !0), i = z(r), a = R(i, !0);
		k(n), B((e) => {
			q(r, t.cell.by_hand ? "Changed by hand · " : ""), X(i, "datetime", t.cell.date), q(a, e);
		}, [() => Es(t.cell.date)]), K(e, n);
	};
	J(l, (e) => {
		(t.cell.date || t.cell.by_hand) && e(u);
	}), B((e) => q(i, e), [() => t.cell.state === "done" ? Ds(t.cell, t.type) : ds[t.cell.state]]), K(e, n), et();
}
// com.juanelojga.leads/ui/src/lib/Field.svelte
var Rs = G("<option> </option>"), zs = G("<select></select>"), Bs = G("<div class=\"pana-text-area\"><textarea></textarea></div>"), Vs = G("<input/>"), Hs = G("<div><input/></div>"), Us = G("<div> </div>"), Ws = G("<div class=\"pana-field\"><div class=\"pana-field__labels\"><label class=\"pana-field__label\"> </label></div> <div class=\"pana-field__control\"><!></div> <!></div>");
function $(e, t) {
	$e(t, !0);
	let n = Ao(t, "value", 15), r = Ao(t, "hint", 3, ""), i = Ao(t, "error", 3, ""), a = Ao(t, "kind", 3, "text"), o = Ao(t, "disabled", 3, !1), s = Ao(t, "placeholder", 3, ""), c = A(() => ({
		id: t.id,
		disabled: o(),
		"aria-invalid": i() ? !0 : void 0,
		"aria-describedby": i() || r() ? t.id + "-status" : void 0
	}));
	var l = Ws(), u = I(l), d = I(u), f = R(d, !0);
	k(u);
	var p = z(u, 2), m = I(p), h = (e) => {
		var r = zs(), i = (e) => t.onchange?.(e.currentTarget.value);
		po(r, () => ({
			...U(c),
			class: "pana-selector",
			onchange: i
		})), Y(r, 21, () => t.options, Da, (e, t) => {
			var n = Rs(), r = R(n, !0), i = {};
			B(() => {
				q(r, U(t).label), i !== (i = U(t).value) && (n.value = (n.__value = i) ?? "");
			}), K(e, n);
		}), k(r), Za(r, n), K(e, r);
	}, g = (e) => {
		var r = Bs(), i = I(r);
		Or(i);
		var a = (e) => t.onchange?.(e.currentTarget.value);
		po(i, () => ({
			...U(c),
			rows: "4",
			class: "pana-text-area__control",
			placeholder: s(),
			oninput: a
		})), k(r), _o(i, n), K(e, r);
	}, _ = (e) => {
		var r = Vs(), i = (e) => {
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
		var r = Hs();
		let o;
		var l = I(r), u = (e) => {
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
		}), void 0, void 0, void 0, void 0, !0), k(r), Va(r, (e, t) => No?.(e, t), () => ["PanaTextInput"]), B(() => o = Ua(r, 1, "pana-text-input", null, o, { "pana-text-input--error": !!i() })), K(e, r);
	};
	J(m, (e) => {
		t.options ? e(h) : a() === "textarea" ? e(g, 1) : a() === "checkbox" ? e(_, 2) : e(v, -1);
	}), k(p);
	var y = z(p, 2), b = (e) => {
		var n = Us();
		let a;
		var o = R(n, !0);
		B(() => {
			X(n, "id", `${t.id ?? ""}-status`), a = Ua(n, 1, "pana-field__status", null, a, { "pana-field__status--error": !!i() }), X(n, "role", i() ? "alert" : void 0), q(o, i() || r());
		}), K(e, n);
	};
	J(y, (e) => {
		(i() || r()) && e(b);
	}), k(l), B(() => {
		X(d, "for", t.id), q(f, t.label);
	}), K(e, l), et();
}
// com.juanelojga.leads/ui/src/lib/Icon.svelte
function Gs(e, t) {
	$e(t, !0);
	let n = Ao(t, "class", 3, "pana-icon pana-icon--sm");
	var r = la();
	Ba(L(r), () => Mo(t.name, n())), K(e, r), et();
}
// com.juanelojga.leads/ui/src/screens/Row.svelte
var Ks = G("<nav class=\"heading\" aria-label=\"Rows in the current view\"><button type=\"button\" class=\"pana-button pana-button--secondary pana-icon-button\" aria-label=\"Previous row\"><!></button> <span class=\"secondary\"> </span> <button type=\"button\" class=\"pana-button pana-button--secondary pana-icon-button\" aria-label=\"Next row\"><!></button></nav>"), qs = G("<form class=\"stack grow\" novalidate=\"\"><!> <div class=\"actions\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Cancel</button> <button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form>"), Js = G("<div class=\"pana-list__content\"><span class=\"pana-list__description\"> </span> <!></div> <span class=\"pana-list__end\"><button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\">Edit</button></span>", 1), Ys = G("<li class=\"pana-list__item\"><!></li>"), Xs = G("<p role=\"alert\"> </p>"), Zs = G("<div><p class=\"secondary\"> </p> <h1 id=\"screen-heading\" tabindex=\"-1\"> </h1></div> <!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Values\"></ul> <div class=\"danger\"><button id=\"remove-rows\" type=\"button\" class=\"pana-button pana-button--destructive\">Remove row</button> <!></div>", 1);
function Qs(e, t) {
	$e(t, !0);
	let n = Ao(t, "store", 7), r = A(() => n().row), i = A(() => U(r).cells.find((e) => n().columns.find((t) => t.id === e.column_id)?.builtin === "name")?.value ?? "Row " + U(r).id), a = A(() => n().drafts.edits[U(r).id]), o = A(() => n().page.items.findIndex((e) => e.id === U(r).id)), s = A(() => n().route.rowOffset ?? n().view.offset), c = P(""), l = P("");
	async function u(e) {
		F(c, ""), n().drafts.edits[U(r).id] = {
			column: e.column_id,
			value: e.value
		}, await Ai(), Z("value");
	}
	async function d() {
		let e = U(a).column;
		delete n().drafts.edits[U(r).id], F(c, ""), await Ai(), Z("edit-" + e);
	}
	async function f(e) {
		if (e.preventDefault(), n().busy) return;
		let t = U(r).id, i = U(a).column;
		F(c, ""), n().busy = "save";
		try {
			await n().api.cellEdited({
				row_id: t,
				column_id: i,
				value: U(a).value
			}), delete n().drafts.edits[t], await n().refresh();
		} catch (e) {
			F(c, ls(e, "Couldn't save your change. Check your connection and try again."), !0);
		} finally {
			n().busy = "", await Ai(), n().route.row === t && Z(U(c) ? "value" : "edit-" + i);
		}
	}
	async function p() {
		F(l, await js(n()), !0);
	}
	var m = Zs(), h = L(m), g = I(h), _ = R(g, !0), v = R(z(g, 2), !0);
	k(h);
	var y = z(h, 2), b = (e) => {
		var t = Ks(), r = I(t);
		Gs(I(r), { name: "arrow-left-01" }), k(r);
		var i = z(r, 2), a = R(i), c = z(i, 2);
		Gs(I(c), { name: "arrow-right-01" }), k(c), k(t), B((e, t) => {
			r.disabled = !!n().busy || U(o) + U(s) === 0, q(a, `${e ?? ""} of ${t ?? ""}`), c.disabled = !!n().busy || U(o) + U(s) + 1 >= n().page.matching;
		}, [() => (U(s) + U(o) + 1).toLocaleString(), () => n().page.matching.toLocaleString()]), W("click", r, () => n().stepRow(-1)), W("click", c, () => n().stepRow(1)), K(e, t);
	};
	J(y, (e) => {
		U(o) !== -1 && e(b);
	});
	var x = z(y, 2);
	Y(x, 21, () => U(r).cells, (e) => e.column_id, (e, t) => {
		let i = A(() => n().columns.find((e) => e.id === U(t).column_id));
		var o = Ys(), s = I(o), l = (e) => {
			var r = qs(), o = I(r);
			{
				let e = A(() => ys(U(i))), r = A(() => Ss(U(i))), s = A(() => Cs(U(i))), l = A(() => !!n().busy);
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
			var s = z(o, 2), l = I(s), u = z(l, 2), p = R(u, !0);
			k(s), k(r), B(() => {
				l.disabled = !!n().busy, u.disabled = !!n().busy, X(u, "aria-busy", n().busy === "save"), q(p, n().busy === "save" ? "Saving…" : "Save value");
			}), Zi("submit", r, f), W("click", l, d), K(e, r);
		}, p = (e) => {
			var i = Js(), o = L(i), s = I(o), c = R(s, !0);
			Ls(z(s, 2), {
				get cell() {
					return U(t);
				},
				get type() {
					return U(t).type;
				}
			}), k(o);
			var l = R(z(o, 2));
			B((e) => {
				q(c, U(t).name), X(l, "id", `edit-${U(t).column_id ?? ""}`), X(l, "aria-label", `Edit ${U(t).name ?? ""}`), l.disabled = e;
			}, [() => !!(U(a) && U(r).cells.some((e) => e.column_id === U(a).column)) || !!n().busy]), W("click", l, () => u(U(t))), K(e, i);
		};
		J(s, (e) => {
			U(i) && U(a)?.column === U(t).column_id ? e(l) : e(p, -1);
		}), k(o), K(e, o);
	}), k(x);
	var S = z(x, 2), C = I(S), w = z(C, 2), T = (e) => {
		var t = Xs(), n = R(t, !0);
		B(() => q(n, U(l))), K(e, t);
	};
	J(w, (e) => {
		U(l) && e(T);
	}), k(S), B(() => {
		q(_, n().table?.name), q(v, U(i)), X(C, "aria-busy", n().busy === "remove"), C.disabled = !!n().busy;
	}), W("click", C, p), K(e, m), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/screens/AddRow.svelte
var $s = G("<p id=\"value-0\" tabindex=\"-1\" role=\"alert\"> </p>"), ec = G("<div><h1 id=\"screen-heading\" tabindex=\"-1\">Add row</h1> <p class=\"secondary\"> </p></div> <form class=\"stack\" novalidate=\"\"><!> <!> <div class=\"actions\"><button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form>", 1);
function tc(e, t) {
	$e(t, !0);
	let n = Ao(t, "store", 7), r = n().route, i = n().route.table;
	n().drafts.rows[i] ??= {};
	let a = n().drafts.rows[i], o = A(() => n().columns.filter(vs)), s = P(""), c = P(0);
	async function l(e) {
		if (e.preventDefault(), !n().busy) {
			n().busy = "add", F(s, ""), F(c, 0);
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
				F(s, ls(e, "Couldn't add the row. Check your connection and try again."), !0);
				let t = U(o).find((e) => U(s).startsWith(e.name + ": "));
				t && (F(c, t.id, !0), F(s, U(s).slice(t.name.length + 2), !0));
			} finally {
				n().busy = "", await Ai(), n().route === r && U(s) && Z("value-" + U(c));
			}
		}
	}
	var u = ec(), d = L(u), f = R(z(I(d), 2), !0);
	k(d);
	var p = z(d, 2), m = I(p);
	Y(m, 17, () => U(o), (e) => e.id, (e, t) => {
		{
			let r = A(() => ys(U(t))), i = A(() => Ss(U(t))), o = A(() => Cs(U(t))), l = A(() => U(c) === U(t).id ? U(s) : ""), u = A(() => !!n().busy);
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
	var h = z(m, 2), g = (e) => {
		var t = $s(), n = R(t, !0);
		B(() => q(n, U(s))), K(e, t);
	};
	J(h, (e) => {
		U(s) && !U(c) && e(g);
	});
	var _ = z(h, 2), v = I(_), y = R(v, !0);
	k(_), k(p), B(() => {
		q(f, n().table?.name), v.disabled = !!n().busy, X(v, "aria-busy", !!n().busy), q(y, n().busy ? "Saving…" : "Save row");
	}), Zi("submit", p, l), K(e, u), et();
}
// com.juanelojga.leads/ui/src/lib/Choices.svelte
var nc = G("<div class=\"pana-field\"><div class=\"pana-field__labels\"><label class=\"pana-field__label\" for=\"choices\">Choices</label></div> <div data-pana-tokenizer=\"\" role=\"group\" aria-label=\"Answer options\"><input class=\"pana-tokenizer__input\" id=\"choices\" aria-describedby=\"choices-status\"/></div> <div id=\"choices-status\"> </div></div>");
function rc(e, t) {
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
	var a = nc(), o = z(I(a), 2);
	let s;
	var c = I(o);
	co(c), k(o), Va(o, (e, t) => i?.(e, t), n);
	var l = z(o, 2);
	let u;
	var d = R(l, !0);
	k(a), B(() => {
		s = Ua(o, 1, "pana-tokenizer", null, s, { "pana-tokenizer--error": !!t.error }), o.inert = t.disabled, X(c, "aria-invalid", t.error ? !0 : void 0), c.disabled = t.disabled, u = Ua(l, 1, "pana-field__status", null, u, { "pana-field__status--error": !!t.error }), X(l, "role", t.error ? "alert" : void 0), q(d, t.error || "Press Enter after each choice. Add at least two.");
	}), _o(c, r), K(e, a), et();
}
// com.juanelojga.leads/ui/src/lib/run.ts
function ic(e) {
	return "“" + e + "”" + (/[.!?…]$/u.test(e) ? "" : ".");
}
function ac(e) {
	let t = e.skipped.reduce((e, t) => e + t.count, 0);
	return t ? t.toLocaleString() + " skipped: " + e.skipped.map(({ reason: e, count: t }) => t.toLocaleString() + " " + e).join(", ") + "." : "0 skipped.";
}
function oc(e, t) {
	if (!t) throw new Go("That column no longer exists.");
	return JSON.stringify([
		e,
		t.name,
		t.settings,
		t.only_run_if,
		t.draft
	]);
}
var sc = "The rows to run changed. Check the confirmation again.";
async function cc(e, t, n) {
	let r = e.route, i = () => e.columns.find((e) => e.id === t.column_id), a = oc(e.table?.name, i()), { name: o, settings: s } = i(), c = Math.max(0, ...e.runs.map((e) => e.id)), l = {
		test: "First qualifying test rows",
		selected: "Selected rows",
		all: "All qualifying rows"
	}[t.scope], u = "";
	for (; e.route === r && !e.problem && !e.busy && !e.running;) {
		if (!n.rows) throw new Go("No rows need this column right now.");
		let d = us(n.rows);
		if (Z(r.screen === "column" ? "test" : "review-run"), !await e.confirm("Run “" + o + "” on " + d + "?", u + l + " in “" + e.table?.name + "”. Research " + ic(s.question || s.ideal_customer || "") + " " + ac(n) + " " + (t.redo ? "Replace earlier research. " : "") + "Pana does the research using saved row values and your allowance. No treg cost.", "Run " + d, !1) || e.route !== r || e.busy) return !1;
		e.busy = "run";
		try {
			let o = await e.api.getTable({ id: r.table });
			if (e.route !== r) return !1;
			let s = o.columns.find((e) => e.id === t.column_id);
			if (!s || oc(o.table.name, s) !== a || t.scope === "selected" && (e.changing || t.row_ids !== JSON.stringify(e.view.selected))) throw await e.refresh(), new Go("The table changed. Check the column and rows before running.");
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
			if (l.message !== sc || e.running || oc(e.table?.name, i()) !== a) throw l;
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
var lc = G("<button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Stop</button>"), uc = G("<button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Resume</button>"), dc = G("<p role=\"alert\"> </p>"), fc = G("<section class=\"progress\"><div class=\"pana-progress-bar\"><div class=\"pana-progress-bar__header\"><span class=\"pana-progress-bar__label\" tabindex=\"-1\"> </span> <span class=\"pana-progress-bar__value\" aria-hidden=\"true\"> </span></div> <div class=\"pana-progress-bar__track-box\"><div class=\"pana-progress-bar__track\" role=\"progressbar\" aria-valuemin=\"0\"><div class=\"pana-progress-bar__fill\"></div></div></div></div> <div class=\"heading\"><div class=\"secondary\" role=\"status\" aria-live=\"polite\" aria-atomic=\"true\"><p> </p></div> <div class=\"toolbar\"><!> <!></div></div> <!></section>");
function pc(e, t) {
	$e(t, !0);
	let n = Ao(t, "store", 7), r = A(() => t.run.stalled || t.run.state === "stopped"), i = A(() => t.run.done + t.run.failed), a = A(() => Math.round(U(i) / Math.max(1, t.run.total) * 100)), o = A(() => t.run.column_name || "Company search"), s = A(() => n().columns.find((e) => e.id === t.run.column_id)?.name), c = A(() => U(s) && U(s) !== U(o) ? " (now named “" + U(s) + "”)" : ""), l = P(""), u = A(() => U(o) + U(c) + " #" + t.run.id + " · " + t.run.scope), d = () => JSON.stringify([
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
			let e = us(t.run.left);
			if (!await n().confirm("Resume " + U(o) + "?", U(u) + " in “" + n().table?.name + "” has " + e + " left. Original request " + ic(t.run.description) + " Pana will research those rows using your allowance. No treg cost.", "Resume " + e, !1)) return;
		}
		n().busy = e ? "resume" : "stop", F(l, "");
		try {
			if (e) {
				if (await n().refresh(), n().route !== a || n().problem || !n().runs.some((e) => e.id === r) || d() !== i) {
					F(l, "The run changed. Check its progress before resuming.");
					return;
				}
				await n().api.runResumed({
					id: r,
					review: t.run
				});
			} else await n().api.runStopped({ id: r });
		} catch (e) {
			F(l, ls(e, "Couldn't update the run. Check its progress and try again."), !0);
		} finally {
			await n().refresh(), n().busy = "";
		}
	}
	var p = fc(), m = I(p);
	let h;
	var g = I(m), _ = I(g), v = R(_, !0), y = R(z(_, 2));
	k(g);
	var b = R(z(g, 2));
	k(m);
	var x = z(m, 2), S = I(x), C = R(I(S));
	k(S);
	var w = z(S, 2), T = I(w), ee = (e) => {
		var t = lc();
		B(() => {
			t.disabled = !!n().busy, X(t, "aria-busy", n().busy === "stop");
		}), W("click", t, () => f(!1)), K(e, t);
	};
	J(T, (e) => {
		t.run.state === "running" && e(ee);
	});
	var te = z(T, 2), E = (e) => {
		var r = uc();
		B(() => {
			r.disabled = !!n().problem || !!n().busy || !!(n().running && n().running.id !== t.run.id), X(r, "aria-busy", n().busy === "resume");
		}), W("click", r, () => f(!0)), K(e, r);
	};
	J(te, (e) => {
		U(r) && e(E);
	}), k(w), k(x);
	var ne = z(x, 2), re = (e) => {
		var t = dc(), n = R(t, !0);
		B(() => q(n, U(l))), K(e, t);
	};
	J(ne, (e) => {
		U(l) && e(re);
	}), k(p), B((e) => {
		h = Ga(m, "", h, { "--pana-progress": `${U(a) ?? ""}%` }), X(_, "id", `progress-${t.run.id ?? ""}`), q(v, U(u)), q(y, `${U(i) ?? ""} / ${t.run.total ?? ""}`), X(b, "aria-labelledby", `progress-${t.run.id ?? ""}`), X(b, "aria-valuemax", t.run.total), X(b, "aria-valuenow", U(i)), q(C, `${t.run.stalled ? "Interrupted" : t.run.state === "stopped" ? "Stopped" : t.run.state === "finished" ? "Finished" : "Running"} · ${t.run.done ?? ""} of ${t.run.total ?? ""} done${t.run.failed ? ", " + t.run.failed + " failed" : ""} · ${e ?? ""} left`);
	}, [() => us(t.run.left)]), K(e, p), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/screens/Column.svelte
var mc = G("<button type=\"submit\" class=\"pana-button pana-button--primary\"> </button>"), hc = G("<p> </p>"), gc = G("<div class=\"stack\"><div role=\"alert\"><p>This column changed in chat. Choose which edits to keep before continuing.</p> <!></div> <div class=\"actions\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Keep my edits</button> <button type=\"button\" class=\"pana-button pana-button--secondary\">Use chat changes</button></div></div>"), _c = G("<!> <!> <!>", 1), vc = G("<div class=\"fields\"><!> <!></div>"), yc = G("<!> <!>", 1), bc = G("<div class=\"pana-checkbox-input\"><label class=\"pana-checkbox-input__row\"><input type=\"checkbox\" class=\"pana-checkbox\"/> <span class=\"pana-checkbox-input__labels\"><span class=\"pana-checkbox-input__label\">Redo previous answers</span></span></label></div>"), xc = G("<p class=\"secondary\">Wait for this table’s run to finish or stop it first.</p>"), Sc = G("<p role=\"alert\"> </p>"), Cc = G("<!> <div class=\"heading\"><button id=\"test\" type=\"button\" class=\"pana-button pana-button--secondary\"> </button> <!> <!> <!></div>", 1), wc = G("<span class=\"pana-list__title\">Empty</span>"), Tc = G("<li class=\"pana-list__item\"><div class=\"pana-list__content\"><span class=\"pana-list__description\"> </span> <!></div></li>"), Ec = G("<h2 tabindex=\"-1\" id=\"test-answers\">Test answers</h2> <!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Test answers\"></ul>", 1), Dc = G("<div class=\"actions\"><!></div>"), Oc = G("<div class=\"danger\"><button type=\"button\" class=\"pana-button pana-button--destructive\">Remove column</button> <!></div>"), kc = G("<div><h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <p class=\"secondary\"> </p></div> <form class=\"stack\" novalidate=\"\"><!> <!> <!> <!> <!> <!> <!> <!></form> <!>", 1);
function Ac(e, t) {
	$e(t, !0);
	let n = (e) => {
		var t = mc(), n = R(t, !0);
		B(() => {
			t.disabled = U(v) || U(b), X(t, "aria-busy", r().busy === "column"), q(n, r().busy === "column" ? "Saving…" : U(l) ? "Save" : "Save column");
		}), K(e, t);
	}, r = Ao(t, "store", 7), i = r().route, a = r().route.table, o = A(() => r().columns.find((e) => e.id === i.column)), s = P(sn(Xo(a, i.column)));
	r().drafts.columns[U(s)] ??= $o(U(o));
	let c = r().drafts.columns[U(s)], l = A(() => _s(c.type)), u = A(() => r().columns.filter((e) => e.id !== i.column && (!e.draft || e.id === Number(c.condition)))), d = A(() => U(u).find((e) => String(e.id) === c.condition)), f = [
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
	], p = P(""), m = P(""), h = (e) => U(m) === e ? U(p) : "", g = A(() => r().testRun), _ = A(() => U(g)?.state === "running"), v = A(() => !!r().busy), y = A(() => r().columns.find((e) => e.builtin === "name")?.id), b = A(() => c.conflicts.length > 0);
	async function x(e) {
		rs(c, e), F(p, ""), await Ai(), Z("column-name");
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
		let e = as(c);
		if (i.column) {
			if (!U(o)) throw new Go("That column no longer exists.");
			if (JSON.stringify(as($o(U(o)))) !== JSON.stringify(e)) {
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
				}), es(c);
			}
			return i.column;
		}
		let t = await r().api.columnAdded({
			...e,
			table_id: a,
			type: c.type
		});
		return t.draft && (es(c), delete r().drafts.columns[U(s)], F(s, Xo(a, t.id), !0), r().drafts.columns[U(s)] = c, r().route === i && r().attachColumn(t.id)), t.id;
	}
	async function T(e) {
		if (e.preventDefault(), !(r().busy || U(b))) {
			r().busy = "column", F(p, "");
			try {
				let e = await w();
				U(l) && (!U(o) || U(o).draft) && await r().api.columnSaved({ id: e }), S();
			} catch (e) {
				F(p, ls(e, "Couldn't save the column. Check your connection and try again."), !0), F(m, C(U(p)), !0), i.column && await r().refresh();
			} finally {
				r().busy = "", await Ai(), r().route === i && U(p) && Z(U(m));
			}
		}
	}
	async function ee() {
		if (U(v) || U(b) || r().running || r().decision || r().problem) return;
		F(p, ""), r().busy = "test";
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
			await cc(r(), n, a) && r().route === i && (c.redo = !1, await Ai(), Z("test-answers"));
		} catch (t) {
			F(p, ls(t, e ? "Couldn't save the draft. Try again." : "Couldn't check the run. Review the rows and try again."), !0), F(m, e ? C(U(p)) : "test", !0), e && i.column && await r().refresh();
		} finally {
			r().busy = "", await Ai(), r().route === i && U(p) && Z(U(m));
		}
	}
	async function te() {
		if (!U(o) || r().busy) return;
		let { name: e, id: t } = U(o), n = r().table?.name;
		if (await r().confirm("Remove “" + e + "”?", "This removes the column and all its values from “" + r().table?.name + "”.", "Remove column")) {
			r().busy = "remove", F(p, "");
			try {
				let a = await r().api.getTable({ id: i.table });
				if (r().route !== i) return;
				if (a.table.name !== n || !a.columns.some((n) => n.id === t && n.name === e)) {
					await r().refresh(), F(m, "remove"), F(p, "The table or column changed. Review the column before removing it.");
					return;
				}
				await r().api.columnRemoved({ id: t }), S();
			} catch (e) {
				F(m, "remove"), F(p, ls(e, "Couldn't remove the column. Try again."), !0);
			} finally {
				r().busy = "";
			}
		}
	}
	var E = kc(), ne = L(E), re = I(ne), ie = R(re, !0), ae = R(z(re, 2), !0);
	k(ne);
	var oe = z(ne, 2), se = I(oe), ce = (e) => {
		var t = gc(), n = I(t);
		Y(z(I(n), 2), 16, () => c.conflicts, (e) => e, (e, t) => {
			var n = hc(), i = R(n);
			B((e) => q(i, `${t ?? ""} in chat · ${e ?? ""}`), [() => is(c, t, r().columns)]), K(e, n);
		}), k(n);
		var i = z(n, 2), a = I(i), o = z(a, 2);
		k(i), k(t), W("click", a, () => x(!1)), W("click", o, () => x(!0)), K(e, t);
	};
	J(se, (e) => {
		U(b) && e(ce);
	});
	var le = z(se, 2);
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
	var ue = z(le, 2), de = (e) => {
		var t = hc(), n = R(t);
		B(() => q(n, `Type · ${ms[c.type] ?? ""}${U(o)?.draft ? " · Draft" : ""}`)), K(e, t);
	}, fe = (e) => {
		{
			let t = A(() => h("type"));
			$(e, {
				id: "type",
				label: "Column type",
				get options() {
					return gs;
				},
				get disabled() {
					return U(v);
				},
				get error() {
					return U(t);
				},
				onchange: () => F(p, ""),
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
	var pe = z(ue, 2), me = (e) => {
		var t = _c(), n = L(t);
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
		var r = z(n, 2);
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
				onchange: () => F(p, ""),
				get value() {
					return c.answer;
				},
				set value(e) {
					c.answer = e;
				}
			});
		}
		var i = z(r, 2), a = (e) => {
			{
				let t = A(() => h("choices"));
				rc(e, {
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
	var _e = z(pe, 2), ve = (e) => {
		var t = yc(), n = L(t);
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
					c.value = "", F(p, "");
				},
				get value() {
					return c.condition;
				},
				set value(e) {
					c.condition = e;
				}
			});
		}
		var r = z(n, 2), i = (e) => {
			var t = vc(), n = I(t);
			{
				let e = A(() => xs(bs));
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
			var r = z(n, 2), i = (e) => {
				{
					let t = A(() => U(d) && c.op.startsWith("is") ? Ss(U(d)) : void 0);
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
	var ye = z(_e, 2), D = (e) => {
		var t = Cc(), i = L(t), a = (e) => {
			var t = bc(), n = I(t), i = I(n);
			co(i), Ce(2), k(n), k(t), B(() => i.disabled = U(v) || !!r().running), bo(i, () => c.redo, (e) => c.redo = e), K(e, t);
		};
		J(i, (e) => {
			U(g) && e(a);
		});
		var o = z(i, 2), s = I(o), l = R(s, !0), u = z(s, 2), d = (e) => {
			n(e);
		};
		J(u, (e) => {
			U(g) || e(d);
		});
		var f = z(u, 2), m = (e) => {
			K(e, xc());
		};
		J(f, (e) => {
			r().running && !U(_) && e(m);
		});
		var y = z(f, 2), x = (e) => {
			var t = Sc(), n = R(t, !0);
			B(() => q(n, U(p))), K(e, t);
		}, S = A(() => h("test"));
		J(y, (e) => {
			U(S) && e(x);
		}), k(o), B(() => {
			s.disabled = U(v) || U(b) || !!r().running || !!r().problem, X(s, "aria-busy", r().busy === "test" || r().busy === "run"), q(l, U(_) && U(g) ? "Testing · " + (U(g).done + U(g).failed) + " of " + U(g).total : r().busy === "test" ? "Checking rows…" : r().busy === "run" ? "Starting…" : "Test on 5 rows");
		}), W("click", s, ee), K(e, t);
	};
	J(ye, (e) => {
		U(l) && (!U(o) || U(o).draft) && e(D);
	});
	var be = z(ye, 2), O = (e) => {
		var t = Ec(), n = z(L(t), 2);
		pc(n, {
			get store() {
				return r();
			},
			get run() {
				return U(g);
			}
		});
		var i = z(n, 2);
		Y(i, 21, () => r().testRows, (e) => e.id, (e, t) => {
			let n = A(() => U(t).cells[U(o).id]);
			var r = Tc(), i = I(r), a = I(i), s = R(a, !0), c = z(a, 2), l = (e) => {
				Ls(e, {
					get cell() {
						return U(n);
					},
					get type() {
						return U(o).type;
					}
				});
			}, u = (e) => {
				K(e, wc());
			};
			J(c, (e) => {
				U(n) ? e(l) : e(u, -1);
			}), k(i), k(r), B(() => q(s, U(y) && U(t).cells[U(y)]?.value || "Row " + U(t).id)), K(e, r);
		}), k(i), K(e, t);
	};
	J(be, (e) => {
		U(o) && U(g) && e(O);
	});
	var xe = z(be, 2), Se = (e) => {
		var t = Dc(), r = I(t);
		n(r), k(t), K(e, t);
	};
	J(xe, (e) => {
		(U(g) || !U(l) || U(o) && !U(o).draft) && e(Se);
	}), k(oe);
	var we = z(oe, 2), Te = (e) => {
		var t = Oc(), n = I(t), i = z(n, 2), a = (e) => {
			var t = Sc(), n = R(t, !0);
			B(() => q(n, U(p))), K(e, t);
		};
		J(i, (e) => {
			U(m) === "remove" && U(p) && e(a);
		}), k(t), B(() => {
			n.disabled = !!r().busy, X(n, "aria-busy", r().busy === "remove");
		}), W("click", n, te), K(e, t);
	};
	J(we, (e) => {
		U(o) && e(Te);
	}), B(() => {
		q(ie, U(o) ? "Edit column" : "Add column"), q(ae, r().table?.name);
	}), Zi("submit", oe, T), K(e, E), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/lib/Confirm.svelte
var jc = G("<dialog class=\"pana-dialog pana-dialog--alert\" role=\"alertdialog\" aria-labelledby=\"decision-title\" aria-describedby=\"decision-text\" style=\"--pana-dialog-width: 420px\"><form method=\"dialog\" class=\"pana-dialog__form\"><div class=\"decision-text\" role=\"region\" aria-label=\"Confirmation details\"><div class=\"pana-dialog__header\"><div class=\"pana-dialog__titles\"><h2 id=\"decision-title\" class=\"pana-dialog__title\"> </h2></div></div> <div class=\"pana-dialog__content\"><span id=\"decision-text\"> </span></div></div> <div class=\"pana-dialog__footer\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Cancel</button> <button type=\"button\" data-pana-haptic=\"press\"> </button></div></form></dialog>");
function Mc(e, t) {
	$e(t, !0);
	let n, r, i, a = P(!1), o = !1;
	function s(e = !1) {
		o || (o = !0, n.open && n.close(), t.decision.resolve(e));
	}
	jo(() => {
		let e = document.activeElement;
		n.showModal(), r.focus();
		let t = () => {
			F(a, i.scrollHeight > i.clientHeight);
		}, o = typeof ResizeObserver > "u" ? null : new ResizeObserver(t);
		return o?.observe(i), t(), () => {
			o?.disconnect(), s(), (e instanceof HTMLElement && e.isConnected && e !== document.body && !e.matches(":disabled") ? e : document.getElementById("screen-heading"))?.focus({ preventScroll: !0 });
		};
	});
	var c = jc(), l = I(c), u = I(l), d = I(u), f = I(d), p = R(I(f), !0);
	k(f), k(d);
	var m = z(d, 2), h = R(I(m), !0);
	k(m), k(u), To(u, (e) => i = e, () => i);
	var g = z(u, 2), _ = I(g);
	Dr(_, !0), To(_, (e) => r = e, () => r);
	var v = z(_, 2);
	let y;
	var b = R(v, !0);
	k(g), k(l), k(c), To(c, (e) => n = e, () => n), B(() => {
		X(u, "tabindex", U(a) ? 0 : void 0), q(p, t.decision.title), q(h, t.decision.detail), y = Ua(v, 1, "pana-button", null, y, {
			"pana-button--destructive": t.decision.destructive,
			"pana-button--primary": !t.decision.destructive
		}), q(b, t.decision.action);
	}), Zi("cancel", c, () => s()), Zi("close", c, () => s()), Zi("submit", l, (e) => e.preventDefault()), W("click", _, () => s()), W("click", v, () => s(!0)), K(e, c), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/screens/Tables.svelte
var Nc = G("<div class=\"pana-empty-state\" role=\"status\"><div class=\"pana-empty-state__icon\" aria-hidden=\"true\"><!></div> <div class=\"pana-empty-state__text\"><h2 class=\"pana-empty-state__title\">No tables yet</h2> <p class=\"pana-empty-state__description\">Create a table to collect and research companies, or bring a CSV.</p> <p class=\"pana-empty-state__description\">Ask Pana: Find 50 hospital software companies in Texas</p></div></div>"), Pc = G("<span class=\"pana-list__description\"> </span>"), Fc = G("<li class=\"pana-list__item\"><button type=\"button\" class=\"record\"><span class=\"pana-list__start\"><span class=\"pana-avatar pana-avatar--rounded\" aria-hidden=\"true\"><span class=\"pana-avatar__initials\"> </span></span></span> <span class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> </span> <!></span></button> <span class=\"pana-list__end\"><button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button\" data-pana-menu-align=\"end\"><!></button></span></li>"), Ic = G("<ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Tables\"></ul>"), Lc = G("<p class=\"secondary\"> </p>"), Rc = G("<!> <!>", 1), zc = G("<div class=\"heading\"><h1 tabindex=\"-1\" id=\"screen-heading\">Tables</h1> <button type=\"button\" class=\"pana-button pana-button--primary\" id=\"new-table\"><!>New table</button></div> <!> <dialog class=\"pana-dialog\" data-purpose=\"form\" aria-labelledby=\"name-title\"><form class=\"pana-dialog__form\"><div class=\"pana-dialog__header\"><div class=\"pana-dialog__titles\"><h2 class=\"pana-dialog__title\" id=\"name-title\" tabindex=\"-1\"> </h2></div></div> <div class=\"pana-dialog__content stack\"><!></div> <div class=\"pana-dialog__footer\"><button type=\"button\" class=\"pana-button pana-button--secondary\">Cancel</button> <button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div></form></dialog>", 1);
function Bc(e, t) {
	$e(t, !0);
	let n = Ao(t, "store", 7), r = P(null), i = P(!1), a = P(""), o = A(() => U(i) ? "Duplicate table" : "Rename table"), s, c = P(""), l = A(() => n().drafts.names);
	async function u(e, t) {
		if (n().busy) return;
		let { name: o, id: u, rows: d } = e;
		if (Z("actions-" + u), t === "Delete") {
			if (!await n().confirm("Delete “" + o + "”?", "This removes " + us(d) + ", all columns and any runs. This cannot be undone.", "Delete table")) return;
			n().busy = "delete";
			try {
				let e = await n().api.getTable({ id: u });
				e.table.rows !== d || e.table.name !== o ? n().notice = "The table changed. Review it before deleting." : await n().api.tableRemoved({ id: u }), await n().refresh(), Z();
			} catch (e) {
				n().notice = ls(e, "Couldn't delete the table. Try again.");
			} finally {
				n().busy = "";
			}
		} else F(c, ""), F(r, e, !0), F(i, t === "Duplicate"), F(a, t + "-" + u), U(l)[U(a)] ??= U(i) ? "" : o, await Ai(), s.showModal(), Z("rename");
	}
	async function d(e) {
		if (e.preventDefault(), n().busy || !U(r)) return;
		let t = U(r).id, o = U(l)[U(a)];
		n().busy = U(i) ? "duplicate" : "rename", F(c, "");
		try {
			U(i) ? await n().api.tableDuplicated({
				id: t,
				name: o
			}) : await n().api.tableRenamed({
				id: t,
				name: o
			}), delete U(l)[U(a)], s.close(), await n().refresh();
		} catch (e) {
			F(c, ls(e, U(i) ? "Couldn't duplicate the table. Check your tables before retrying." : "Couldn't save the name. Try again."), !0);
		} finally {
			n().busy = "", await Ai(), U(c) && Z("rename");
		}
	}
	var f = zc(), p = L(f), m = z(I(p), 2);
	Gs(I(m), { name: "add-01" }), Ce(), k(m), k(p);
	var h = z(p, 2), g = (e) => {
		var t = Nc(), n = I(t);
		Gs(I(n), {
			name: "table",
			class: "pana-icon pana-icon--lg pana-icon--secondary"
		}), k(n), Ce(2), k(t), K(e, t);
	}, _ = (e) => {
		var t = Ic();
		Y(t, 21, () => n().tables, (e) => e.id, (e, t) => {
			let r = A(() => U(t).last_run);
			var i = Fc(), a = I(i), o = I(a), s = I(o), c = R(I(s), !0);
			k(s), k(o);
			var l = z(o, 2), d = I(l), f = R(d, !0), p = z(d, 2), m = R(p), h = z(p, 2), g = (e) => {
				var t = Pc(), n = R(t);
				B(() => q(n, `${U(r).kind === "company_search" ? "Search" : "Research"}
                ${U(r).state ?? ""} · ${U(r).done ?? ""} of ${U(r).total ?? ""}`)), K(e, t);
			};
			J(h, (e) => {
				U(r) && e(g);
			}), k(l), k(a);
			var _ = z(a, 2), v = I(_);
			Gs(I(v), { name: "more-horizontal" }), k(v), Va(v, (e, t) => Po?.(e, t), () => (e) => u(U(t), e)), k(_), k(i), B((e, n, r) => {
				X(a, "id", `table-${U(t).id ?? ""}`), q(c, e), q(f, U(t).name), q(m, `${U(t).kind === "companies" ? "Companies" : "People"} · ${n ?? ""} · ${r ?? ""}`), X(v, "id", `actions-${U(t).id ?? ""}`), X(v, "aria-label", `Actions for ${U(t).name ?? ""}`);
			}, [
				() => Array.from(U(t).name).slice(0, 2).join("").toUpperCase(),
				() => us(U(t).rows),
				() => us(U(t).columns, "column")
			]), W("click", a, () => n().open({
				screen: "table",
				table: U(t).id
			})), K(e, i);
		}), k(t), K(e, t);
	};
	J(h, (e) => {
		n().tables.length ? e(_, -1) : e(g);
	});
	var v = z(h, 2), y = I(v), b = I(y), x = I(b), S = R(I(x), !0);
	k(x), k(b);
	var C = z(b, 2), w = I(C), T = (e) => {
		var t = Rc(), o = L(t), s = (e) => {
			var t = Lc(), n = R(t);
			B(() => q(n, `Copy “${U(r).name ?? ""}” with its rows and answers. Runs stay in the original table.`)), K(e, t);
		};
		J(o, (e) => {
			U(i) && e(s);
		});
		var u = z(o, 2);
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
	var ee = z(C, 2), te = I(ee), E = z(te, 2), ne = R(E, !0);
	k(ee), k(y), k(v), Va(v, (e) => Fo?.(e)), To(v, (e) => s = e, () => s), B(() => {
		q(S, U(o)), E.disabled = !!n().busy, X(E, "aria-busy", !!n().busy), q(ne, n().busy ? U(i) ? "Duplicating…" : "Saving…" : U(o));
	}), W("click", m, () => n().open({ screen: "new" })), Zi("close", v, () => {
		U(r) && Z("actions-" + U(r).id), F(r, null);
	}), Zi("submit", y, d), W("click", te, () => s.close()), K(e, f), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/screens/Import.svelte
var Vc = G("<p> </p>"), Hc = G("<div class=\"stack\" role=\"status\"><h2 tabindex=\"-1\" id=\"import-result\"> </h2> <!> <p> </p> <div class=\"actions\"><button class=\"pana-button pana-button--primary\" type=\"button\">View table</button></div></div>"), Uc = G("<p class=\"pana-field__status pana-field__status--error\" role=\"alert\" id=\"import-error\"> </p>"), Wc = G("<div class=\"pana-field\"><label for=\"csv\" class=\"pana-field__label\">CSV file · up to 5 MiB</label> <label class=\"pana-file-input pana-file-input--dropzone\" data-pana-file-input=\"\"><span> </span> <input class=\"pana-file-input__native\" type=\"file\" accept=\".csv,.tsv,.txt,text/csv\" id=\"csv\"/></label> <ul class=\"pana-file-input__files\"></ul> <!></div>"), Gc = G("<th scope=\"col\" data-width=\"1fr\" data-min-width=\"154\"> </th>"), Kc = G("<td> </td>"), qc = G("<tr></tr>"), Jc = G("<p role=\"alert\" tabindex=\"-1\" id=\"import-error\"> </p>"), Yc = G("<h2 id=\"preview-heading\" tabindex=\"-1\"> </h2> <div class=\"pana-table-scroll\" aria-label=\"First five rows\" role=\"region\"><table aria-label=\"First five rows\" class=\"pana-table\" data-pana-table=\"\"><thead><tr></tr></thead><tbody></tbody></table></div> <div class=\"fields\"></div> <!> <!> <div class=\"actions\"><button class=\"pana-button pana-button--primary\" type=\"button\"> </button></div>", 1), Xc = G("<div class=\"actions\"><button class=\"pana-button pana-button--primary\" type=\"button\"> </button></div>"), Zc = G("<!> <!>", 1);
function Qc(e, t) {
	$e(t, !0);
	let n = Ao(t, "store", 7), r = Ao(t, "draft", 15), i = n().route, a = P(""), o = P("");
	function s() {
		if (U(a) === "Map a file column to Domain.") return "map-" + Math.max(0, U(u).preview?.headers.findIndex((e) => e.toLowerCase() === "domain") ?? 0);
		if (U(a).includes("duplicates by")) return "dedupe";
		let e = new zo(), t = new zo(U(u).targets.map((e) => e.name.toLowerCase()));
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
	let c = P(0), l = A(() => r().method === "Paste rows"), u = A(() => U(l) ? r().paste : r().csv), d = A(() => !U(l) && r().csv.reading), f = A(() => r().csv.error || U(a)), p = A(() => U(l) ? "paste" : "csv"), m = A(() => !!n().busy || U(d)), h = A(() => U(u).preview), g = A(() => [
		{
			value: "skip",
			label: "Skip"
		},
		{
			value: "new",
			label: "New text column"
		},
		...U(u).targets.filter(vs).map((e) => ({
			value: String(e.id),
			label: e.name
		}))
	]);
	function _(e) {
		return "skip" in e ? "skip" : "new" in e ? "new" : String(e.column_id);
	}
	function v(e, t) {
		F(o, ""), F(a, ""), U(u).mapping[e] = t === "skip" ? { skip: !0 } : t === "new" ? { new: {
			name: U(u).preview.headers[e],
			type: "text"
		} } : { column_id: Number(t) };
	}
	function y(e) {
		U(u).text !== e && (U(u).text = e, U(u).preview = null, U(u).importId = 0), F(a, "");
	}
	function b(e) {
		let t = r().csv;
		t.files.length && window.PanaFileInput?.add(e, t.files);
		let n = async (n) => {
			let r = n.detail.files, i = r.length < t.files.length;
			if (F(a, ""), F(o, ""), Yo(t, r), i) {
				if (await Ai(), !e.isConnected) return;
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
			if (!U(u).text.trim()) F(a, U(a) || "This file is empty.", !0), Z(U(p));
			else if (new TextEncoder().encode(U(u).text).length > 5242880) F(a, "This file is too large to import."), Z(U(p));
			else {
				n().busy = "upload", F(c, 0), F(a, "");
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
						}), e = r, F(c, Math.round(e * 100 / a.length), !0);
					}
					let o = await n().api.importPreview({ import_id: i });
					JSON.stringify(o.headers) !== U(u).sent && (U(u).dedupe = "", U(u).mapping = o.suggested, U(u).sent = JSON.stringify(o.headers)), U(u).preview = o;
				} catch (e) {
					F(a, ls(e, "Could not send this file. Try again."), !0), U(a).includes("no longer exists") && (U(u).importId = 0);
				} finally {
					n().busy = "", await Ai(), n().route === i && Z(U(a) ? U(p) : "preview-heading");
				}
			}
		}
	}
	async function S() {
		if (!U(m) && U(u).preview) {
			n().busy = "import", F(a, "");
			try {
				r(r().result = await n().api.importFinished({
					import_id: U(u).importId,
					mapping: JSON.stringify(U(u).mapping),
					dedupe_by: U(u).dedupe
				}), !0);
				let e = r().tableId || i.table;
				n().drafts.create[e] === r() && delete n().drafts.create[e], n().route !== i && n().refresh(), U(u).text = "", U(u).preview = null, U(u).mapping = [], r(r().csv.files = [], !0), r(r().csv.reading = !1, !0);
			} catch (e) {
				F(a, ls(e, "Couldn’t import. Retry the same mapping."), !0), F(o, s(), !0), U(a).includes("no longer exists") && (U(u).importId = 0, U(u).preview = null, F(a, U(a) + " Check the table for imported rows first."));
			} finally {
				n().busy = "", await Ai(), n().route === i && Z(U(a) ? U(u).preview ? U(o) || "import-error" : U(p) : "import-result");
			}
		}
	}
	var C = la(), w = L(C), T = (e) => {
		var i = Hc(), a = I(i), o = R(a), s = z(a, 2);
		Y(s, 17, () => r().result.skipped, (e) => e.reason, (e, t) => {
			var n = Vc(), r = R(n);
			B(() => q(r, `${U(t).reason ?? ""} · ${U(t).count ?? ""}`)), K(e, n);
		});
		var c = z(s, 2), l = R(c), u = R(z(c, 2));
		k(i), B((e, t) => {
			q(o, `Imported ${e ?? ""}`), q(l, `${t ?? ""} left empty`);
		}, [() => us(r().result.imported), () => us(r().result.dropped_values, "invalid value")]), W("click", u, () => t.done(n().route.table || r().tableId)), K(e, i);
	}, ee = (e) => {
		var t = Zc(), i = L(t), s = (e) => {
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
			var t = Wc(), i = z(I(t), 2), a = I(i), o = R(a, !0), s = z(a, 2);
			k(i), Va(i, (e) => b?.(e));
			var c = z(i, 2), l = z(c, 2), u = (e) => {
				var t = Uc(), n = R(t, !0);
				B(() => q(n, U(f))), K(e, t);
			};
			J(l, (e) => {
				U(f) && !U(h) && e(u);
			}), k(t), B(() => {
				i.inert = !!n().busy, q(o, r().csv.files.length === 1 ? r().csv.files[0].name : "Drop a file here or choose a CSV"), X(s, "aria-invalid", !!U(f) && !U(h)), X(s, "aria-describedby", U(f) && !U(h) ? "import-error" : void 0), s.disabled = U(m), c.inert = !!n().busy;
			}), K(e, t);
		};
		J(i, (e) => {
			U(l) ? e(s) : e(p, -1);
		});
		var C = z(i, 2), w = (e) => {
			var t = Yc(), n = L(t), r = R(n), i = z(n, 2), s = I(i), c = I(s), l = I(c);
			Y(l, 21, () => U(h).headers, Da, (e, t, n) => {
				var r = Gc();
				X(r, "data-key", n);
				var i = R(r, !0);
				B(() => q(i, U(t) || "Unnamed")), K(e, r);
			}), k(l), k(c);
			var d = z(c);
			Y(d, 21, () => U(h).sample, Da, (e, t) => {
				var n = qc();
				Y(n, 21, () => U(t), Da, (e, t) => {
					var n = Kc(), r = R(n, !0);
					B(() => q(r, U(t))), K(e, n);
				}), k(n), K(e, n);
			}), k(d), k(s), Va(s, (e, t) => No?.(e, t), () => ["PanaTable"]), k(i);
			var f = z(i, 2);
			Y(f, 21, () => U(h).headers, Da, (e, t, n) => {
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
			var p = z(f, 2);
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
			var y = z(p, 2), b = (e) => {
				var t = Jc(), n = R(t, !0);
				B(() => q(n, U(a))), K(e, t);
			};
			J(y, (e) => {
				U(a) && !U(o) && e(b);
			});
			var x = z(y, 2), C = I(x), w = R(C, !0);
			k(x), B((e, t) => {
				q(r, `Preview · ${e ?? ""}`), X(C, "aria-busy", U(m)), C.disabled = U(m), q(w, t);
			}, [() => us(U(h).rows), () => U(m) ? "Importing…" : "Import " + us(U(h).rows)]), W("click", C, S), K(e, t);
		}, T = (e) => {
			var t = Xc(), i = I(t), a = R(i, !0);
			k(t), B(() => {
				X(i, "aria-busy", U(m)), i.disabled = U(m), q(a, U(d) ? "Reading…" : U(m) ? "Sending " + U(c) + "%" : n().route.table || r().tableId ? "Preview rows" : "Create table and preview");
			}), W("click", i, x), K(e, t);
		};
		J(C, (e) => {
			U(h) ? e(w) : e(T, -1);
		}), K(e, t);
	};
	J(w, (e) => {
		r().result ? e(T) : e(ee, -1);
	}), K(e, C), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/screens/NewTable.svelte
var $c = G("<label class=\"pana-radio-list__item\"><input class=\"pana-radio\" type=\"radio\" name=\"method\"/> <span class=\"pana-radio-list__content\"><span class=\"pana-radio-list__label\"> </span></span></label>"), el = G("<!> <!>", 1), tl = G("<p class=\"secondary\">The table already exists. You can retry here or start another table.</p> <button type=\"button\" class=\"pana-button pana-button--secondary\">Use a new table</button>", 1), nl = G("<p role=\"alert\"> </p> <button type=\"button\" class=\"pana-button pana-button--secondary\"> </button>", 1), rl = G("<div class=\"actions\"><button type=\"submit\" class=\"pana-button pana-button--primary\"> </button></div>"), il = G("<h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <form class=\"stack\" novalidate=\"\"><div class=\"pana-field\" role=\"radiogroup\" aria-labelledby=\"method-label\"><div class=\"pana-field__labels\"><span id=\"method-label\" class=\"pana-field__label\">How would you like to start?</span></div> <div class=\"pana-radio-list\"></div></div> <!> <!> <!></form>", 1);
function al(e, t) {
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
	let c = P(sn(o)), l = P(""), u = P(""), d = A(() => U(c).method === "Find companies"), f = A(() => U(c).method === "Import CSV" || U(c).method === "Paste rows"), p = [{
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
		F(u, e, !0), F(l, t, !0), Ai().then(() => {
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
			return e instanceof Go && e.message === "That table no longer exists." ? (U(c).tableId = 0, U(c).checkRun = !1, g("new-name", e.message)) : F(l, _), !0;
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
		F(l, ""), F(u, "");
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
			g(U(c).tableId ? "description" : "new-name", ls(e, "Couldn't save. Check your connection and try again."));
		} finally {
			r().busy = "";
		}
	}
	var x = il(), S = L(x), C = R(S, !0), w = z(S, 2), T = I(w), ee = z(I(T), 2);
	Y(ee, 20, () => s, (e) => e, (e, t) => {
		var i = $c(), o = I(i);
		co(o);
		var s, d = z(o, 2), f = R(I(d), !0);
		k(d), k(i), B(() => {
			o.disabled = !!r().busy || !!U(c).result || !!U(c).tableId && !a, s !== (s = t) && (o.value = (o.__value = s) ?? ""), q(f, t);
		}), W("change", o, () => {
			F(l, ""), F(u, "");
		}), yo(n, [], o, () => U(c).method, (e) => U(c).method = e), K(e, i);
	}), k(ee), k(T);
	var te = z(T, 2), E = (e) => {
		var t = el(), n = L(t);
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
		var i = z(n, 2), a = (e) => {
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
	var ne = z(te, 2), re = (e) => {
		var t = el(), n = L(t);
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
		var i = z(n, 2);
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
	var ie = z(ne, 2), ae = (e) => {
		var t = la();
		va(L(t), () => U(c).method, (e) => {
			Qc(e, {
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
					F(c, e, !0);
				}
			});
		}), K(e, t);
	}, oe = (e) => {
		var t = el(), n = L(t), i = (e) => {
			var t = tl(), n = z(L(t), 2);
			B(() => n.disabled = !!r().busy), W("click", n, () => {
				U(c).tableId = 0, U(c).checkRun = !1, F(u, ""), F(l, "");
			}), K(e, t);
		};
		J(n, (e) => {
			U(c).tableId && !U(c).checkRun && e(i);
		});
		var a = z(n, 2), o = (e) => {
			var t = nl(), n = L(t), i = R(n, !0), a = z(n, 2), o = R(a, !0);
			B(() => {
				q(i, U(l) || _), a.disabled = !!r().busy, X(a, "aria-busy", r().busy === "check"), q(o, r().busy === "check" ? "Checking…" : "Check search status");
			}), W("click", a, y), K(e, t);
		}, s = (e) => {
			var t = rl(), n = I(t), i = R(n, !0);
			k(t), B(() => {
				n.disabled = !!r().busy, X(n, "aria-busy", !!r().busy), q(i, r().busy ? "Saving…" : U(d) ? "Find companies" : "Create table");
			}), K(e, t);
		};
		J(a, (e) => {
			U(c).checkRun ? e(o) : e(s, -1);
		}), K(e, t);
	};
	J(ie, (e) => {
		U(f) ? e(ae) : e(oe, -1);
	}), k(w), B(() => q(C, a ? "Import into " + r().table?.name : "New table")), Zi("submit", w, b), K(e, x), et();
}
Qi(["change", "click"]);
// com.juanelojga.leads/ui/src/screens/Filters.svelte
var ol = G("<span> </span>"), sl = G("<div class=\"toolbar secondary\"><!> <!> <!> <button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Clear filters</button></div>"), cl = G("<div class=\"stack\"><!> <!> <!> <button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\"></button></div>"), ll = G("<button type=\"button\" class=\"pana-button pana-button--secondary\">Add filter</button>"), ul = G("<div class=\"search\"><!> <button type=\"button\" class=\"pana-button pana-button--secondary\" id=\"filters\" aria-haspopup=\"dialog\"><!>Filters and sort</button></div> <!> <dialog id=\"filters-sheet\" class=\"pana-bottom-sheet\" aria-label=\"Filters and sort\" data-height=\"hug\" data-purpose=\"form\"><div class=\"pana-bottom-sheet__panel\"><div class=\"pana-bottom-sheet__handle\" aria-hidden=\"true\"></div> <div class=\"pana-bottom-sheet__header\"><h3 class=\"pana-bottom-sheet__title\">Filters and sort</h3> <button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button pana-bottom-sheet__close\" aria-label=\"Close\" data-sheet-close=\"\"><!></button></div> <div class=\"pana-bottom-sheet__body\"><div class=\"stack\"><!> <!> <!> <!></div> <div class=\"pana-bottom-sheet__footer\"><button type=\"button\" class=\"pana-button pana-button--primary\">Apply filters and sort</button> <button type=\"button\" class=\"pana-button pana-button--secondary\" data-sheet-close=\"\">Cancel</button></div></div></div></dialog>", 1);
function dl(e, t) {
	$e(t, !0);
	let n = Ao(t, "store", 7), r, i = n().route.table, a = P(sn({
		filters: [],
		sort: "",
		direction: "asc"
	})), o = A(() => n().view), s = A(() => n().columns.filter((e) => !e.draft).map((e) => ({
		value: String(e.id),
		label: e.name
	}))), c = xs([
		...bs,
		"contains",
		"state_is"
	]), l = Object.entries(ds).map(([e, t]) => ({
		value: e,
		label: t
	})), u = (e) => n().columns.find((t) => t.id === +e)?.name ?? "";
	async function d() {
		let e = n().drafts.filters[i];
		F(a, e ?? {
			filters: He(U(o).filters),
			sort: U(o).sort,
			direction: U(o).direction
		}, !0), U(a).filters = U(a).filters.filter((e) => U(s).some((t) => t.value === String(e.column_id))), U(s).some((e) => e.value === U(a).sort) || (U(a).sort = ""), n().drafts.filters[i] = U(a), await Ai(), window.PanaSheet ? window.PanaSheet.open(r) : r.showModal();
	}
	function f() {
		n().changeView(He(U(a))), delete n().drafts.filters[i], window.PanaSheet ? window.PanaSheet.close(r) : r.close();
	}
	var p = ul(), m = L(p), h = I(m);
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
	var g = z(h, 2);
	Gs(I(g), { name: "filter-horizontal" }), Ce(), k(g), k(m);
	var _ = z(m, 2), v = (e) => {
		var t = sl(), r = I(t), a = (e) => {
			var t = ol(), n = R(t);
			B(() => q(n, `“${U(o).search ?? ""}”`)), K(e, t);
		};
		J(r, (e) => {
			U(o).search && e(a);
		});
		var s = z(r, 2);
		Y(s, 17, () => U(o).filters, Da, (e, t) => {
			var n = ol(), r = R(n);
			B((e, n) => q(r, `${e ?? ""}
        ${n ?? ""}
        ${U(t).value ?? ""}`), [() => u(U(t).column_id), () => U(t).op.replaceAll("_", " ")]), K(e, n);
		});
		var c = z(s, 2), l = (e) => {
			var t = ol(), n = R(t);
			B((e) => q(n, `${e ?? ""} · ${U(o).direction === "asc" ? "Ascending" : "Descending"}`), [() => u(U(o).sort)]), K(e, t);
		};
		J(c, (e) => {
			U(o).sort && e(l);
		});
		var d = z(c, 2);
		k(t), W("click", d, () => {
			delete n().drafts.filters[i], n().changeView(os());
		}), K(e, t);
	};
	J(_, (e) => {
		(U(o).filters.length || U(o).sort || U(o).search) && e(v);
	});
	var y = z(_, 2), b = I(y), x = z(I(b), 2), S = z(I(x), 2);
	Gs(I(S), { name: "cancel-01" }), k(S), k(x);
	var C = z(x, 2), w = I(C), T = I(w);
	Y(T, 17, () => U(a).filters, Da, (e, t, n) => {
		var r = cl(), i = I(r);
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
		var o = z(i, 2);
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
		var u = z(o, 2), d = (e) => {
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
		var p = z(u, 2);
		p.textContent = `Remove filter ${n + 1}`, k(r), W("click", p, () => U(a).filters.splice(n, 1)), K(e, r);
	});
	var ee = z(T, 2), te = (e) => {
		var t = ll();
		W("click", t, () => U(a).filters.push({
			column_id: Number(U(s)[0].value),
			op: "is",
			value: ""
		})), K(e, t);
	};
	J(ee, (e) => {
		U(a).filters.length < 10 && e(te);
	});
	var E = z(ee, 2);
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
	var ne = z(E, 2), re = (e) => {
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
	var ie = z(w, 2), ae = I(ie), oe = z(ae, 2);
	k(ie), k(C), k(b), k(y), Va(y, (e) => Fo?.(e)), To(y, (e) => r = e, () => r), W("click", g, d), W("click", ae, f), W("click", oe, () => {
		delete n().drafts.filters[i];
	}), K(e, p), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/screens/RunSetup.svelte
var fl = G("<strong> </strong> <p class=\"secondary\"> </p>", 1), pl = G("<button type=\"button\" class=\"pana-button pana-button--secondary\">Count again</button>"), ml = G("<div class=\"toolbar\"><p role=\"alert\"> </p> <!></div>"), hl = G("<div class=\"fields\"><!> <!></div> <p class=\"secondary\"> </p> <div class=\"pana-checkbox-input\"><label class=\"pana-checkbox-input__row\"><input type=\"checkbox\" class=\"pana-checkbox\" aria-label=\"Redo\" aria-describedby=\"redo-note\"/> <span class=\"pana-checkbox-input__labels\"><span class=\"pana-checkbox-input__label\">Redo</span> <span class=\"pana-checkbox-input__description\" id=\"redo-note\">Replace previous answers. Keep manual changes.</span></span></label></div> <div class=\"heading\"><div role=\"status\" aria-label=\"Rows to research\"><!></div> <button type=\"button\" id=\"review-run\" class=\"pana-button pana-button--primary\"> </button></div> <!>", 1), gl = G("<p>Add an AI or fit score column to run research. You can test a draft from Columns.</p>"), _l = G("<section class=\"stack setup\" id=\"run-setup\" aria-label=\"Run research\"><!></section>");
function vl(e, t) {
	$e(t, !0);
	let n = Ao(t, "store", 7), r = n().route, i = r.table;
	n().drafts.runs[i] ??= {
		selected: "",
		scope: "test",
		redo: !1
	};
	let a = n().drafts.runs[i], o = P(void 0), s = P(""), c = P(0), l = Promise.resolve(), u = A(() => n().columns.filter((e) => !e.draft && _s(e.type))), d = A(() => U(u).find((e) => String(e.id) === a.selected) ?? U(u)[0]), f = A(() => n().view.selected), p = A(() => ({
		column_id: U(d)?.id,
		scope: a.scope,
		redo: a.redo,
		row_ids: a.scope === "selected" ? JSON.stringify(U(f)) : "[]"
	}));
	or(() => {
		let e = U(p);
		if (n().page, U(c), F(o, void 0), F(s, ""), !U(d) || n().changing || n().running || n().problem) return;
		if (a.scope === "selected" && !U(f).length) {
			F(s, "Choose at least one row.");
			return;
		}
		let t = !1;
		return l = l.then(async () => {
			if (!t) try {
				let r = await n().api.runPreview(e);
				t || F(o, r);
			} catch (e) {
				t || F(s, ls(e, "Couldn't count the rows. Try again."), !0);
			}
		}), () => {
			t = !0;
		};
	});
	async function m() {
		if (U(o)?.rows && !n().busy) {
			F(s, "");
			try {
				if (await cc(n(), U(p), U(o))) {
					if (delete n().drafts.runs[i], n().route !== r) return;
					n().view.runOpen = !1, await Ai(), n().route === r && Z(n().running ? "progress-" + n().running.id : "run-toggle");
				}
			} catch (e) {
				F(s, ls(e, "Couldn't check the run. Review the rows and try again."), !0);
			}
		}
	}
	var h = _l(), g = I(h), _ = (e) => {
		var t = hl(), r = L(t), i = I(r);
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
		var l = z(i, 2);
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
		var p = z(r, 2), h = R(p, !0), g = z(p, 2), _ = I(g), v = I(_);
		co(v), Ce(2), k(_), k(g);
		var y = z(g, 2), b = I(y), x = I(b), S = (e) => {
			var t = fl(), n = L(t), r = R(n), i = R(z(n, 2), !0);
			B((e, t) => {
				q(r, `${e ?? ""} to run`), q(i, t);
			}, [() => us(U(o).rows), () => ac(U(o))]), K(e, t);
		}, C = (e) => {
			K(e, ca("Counting rows…"));
		};
		J(x, (e) => {
			U(o) ? e(S) : !U(s) && !n().problem && e(C, 1);
		}), k(b);
		var w = z(b, 2), T = R(w, !0);
		k(y);
		var ee = z(y, 2), te = (e) => {
			var t = ml(), n = I(t), r = R(n, !0), i = z(n, 2), l = (e) => {
				var t = pl();
				W("click", t, () => nn(c)), K(e, t);
			};
			J(i, (e) => {
				!U(o) && (a.scope !== "selected" || U(f).length) && e(l);
			}), k(t), B(() => q(r, U(s))), K(e, t);
		};
		J(ee, (e) => {
			U(s) && e(te);
		}), B(() => {
			q(h, U(d).settings.question || U(d).settings.ideal_customer), v.disabled = !!n().busy, X(b, "aria-busy", !U(o) && !U(s) && !n().problem), X(w, "aria-busy", n().busy === "run"), w.disabled = !!n().busy || !!n().problem || !U(o)?.rows, q(T, n().busy === "run" ? "Starting…" : "Review run");
		}), bo(v, () => a.redo, (e) => a.redo = e), W("click", w, m), K(e, t);
	}, v = (e) => {
		K(e, gl());
	};
	J(g, (e) => {
		U(d) ? e(_) : e(v, -1);
	}), k(h), K(e, h), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/screens/Columns.svelte
var yl = G("<p role=\"alert\"> </p>"), bl = G("<li class=\"pana-list__item\"><span class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\">Draft</span></span> <span class=\"pana-list__end\"><button type=\"button\" id=\"edit-local\" class=\"pana-button pana-button--ghost pana-button--sm\">Edit</button></span></li>"), xl = G("<button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\">Edit</button>"), Sl = G("<button type=\"button\" class=\"pana-button pana-button--ghost pana-button--sm\"> </button> <button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button\"><!></button> <button type=\"button\" class=\"pana-button pana-button--ghost pana-icon-button\"><!></button>", 1), Cl = G("<li class=\"pana-list__item\"><span class=\"pana-list__content\"><span class=\"pana-list__title\"> </span> <span class=\"pana-list__description\"> </span></span> <span class=\"pana-list__end\"><!> <!></span></li>"), wl = G("<details class=\"panel\"><summary id=\"columns\" class=\"pana-button pana-button--secondary pana-button--sm\">Columns <!></summary> <div class=\"column-list\"><!> <ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Columns\"><!> <!></ul></div></details>");
function Tl(e, t) {
	$e(t, !0);
	let n = Ao(t, "store", 7), r = A(() => n().drafts.columns[Xo(n().route.table)]), i = P(""), a = A(() => n().columns.filter((e) => !e.draft));
	async function o(e, t) {
		if (!(n().busy || e.position + t < 1 || e.position + t > U(a).length)) {
			F(i, ""), n().busy = "move";
			try {
				t ? await n().api.columnMoved({
					id: e.id,
					position: e.position + t
				}) : await n().api.columnHidden({
					id: e.id,
					hidden: !e.hidden
				}), await n().refresh();
			} catch (e) {
				F(i, ls(e, "Couldn't update this column. Try again."), !0);
			} finally {
				n().busy = "";
			}
		}
	}
	var s = wl(), c = I(s);
	Gs(z(I(c)), { name: "arrow-down-01" }), k(c);
	var l = z(c, 2), u = I(l), d = (e) => {
		var t = yl(), n = R(t, !0);
		B(() => q(n, U(i))), K(e, t);
	};
	J(u, (e) => {
		U(i) && e(d);
	});
	var f = z(u, 2), p = I(f), m = (e) => {
		let t = A(() => U(r).name.trim() || "Untitled column");
		var i = bl(), a = I(i), o = R(I(a), !0);
		Ce(2), k(a);
		var s = R(z(a, 2));
		k(i), B(() => {
			q(o, U(t)), X(s, "aria-label", `Edit ${U(t) ?? ""}`);
		}), W("click", s, () => n().open({
			screen: "column",
			table: n().route.table
		})), K(e, i);
	};
	J(p, (e) => {
		U(r) && (U(r).name || U(r).type !== "text") && e(m);
	}), Y(z(p, 2), 17, () => n().columns, (e) => e.id, (e, t) => {
		var r = Cl(), i = I(r), s = I(i), c = R(s, !0), l = R(z(s, 2), !0);
		k(i);
		var u = z(i, 2), d = I(u), f = (e) => {
			var r = xl();
			B(() => {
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
		var p = z(d, 2), m = (e) => {
			var r = Sl(), i = L(r), s = R(i, !0), c = z(i, 2);
			Gs(I(c), { name: "arrow-up-01" }), k(c);
			var l = z(c, 2);
			Gs(I(l), { name: "arrow-down-01" }), k(l), B(() => {
				X(i, "aria-label", `${U(t).hidden ? "Show" : "Hide"} ${U(t).name ?? ""}`), X(i, "aria-disabled", !!n().busy), q(s, U(t).hidden ? "Show" : "Hide"), X(c, "aria-label", `Move ${U(t).name ?? ""} earlier`), X(c, "aria-disabled", U(t).position === 1 || !!n().busy), X(l, "aria-label", `Move ${U(t).name ?? ""} later`), X(l, "aria-disabled", U(t).position === U(a).length || !!n().busy);
			}), W("click", i, () => o(U(t), 0)), W("click", c, () => o(U(t), -1)), W("click", l, () => o(U(t), 1)), K(e, r);
		};
		J(p, (e) => {
			U(t).draft || e(m);
		}), k(u), k(r), B(() => {
			q(c, U(t).name), q(l, U(t).draft ? "Draft" : U(t).hidden ? "Hidden" : "Visible");
		}), K(e, r);
	}), k(f), k(l), k(s), Eo("open", "toggle", s, (e) => n().view.columnsOpen = e, () => n().view.columnsOpen), K(e, s), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/screens/Table.svelte
var El = G("<span class=\"secondary\"> </span>"), Dl = G("<input type=\"checkbox\" class=\"pana-checkbox\"/>"), Ol = G("<div class=\"toolbar\"><span role=\"status\"> </span> <button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Clear selection</button> <button id=\"remove-rows\" type=\"button\" class=\"pana-button pana-button--destructive pana-button--sm\">Remove</button></div>"), kl = G("<p role=\"alert\"> </p>"), Al = G("<div class=\"pana-empty-state\" role=\"status\"><div class=\"pana-empty-state__text\"><h2 class=\"pana-empty-state__title\"> </h2> <p class=\"pana-empty-state__description\"> </p></div></div>"), jl = G("<p role=\"status\">Results unavailable.</p>"), Ml = G("<th scope=\"col\" data-width=\"1fr\" data-min-width=\"168\"><button type=\"button\" class=\"cell-link\"> <!></button></th>"), Nl = G("<th scope=\"col\" data-width=\"1fr\" data-key=\"open\">Row</th>"), Pl = G("<button type=\"button\" class=\"cell-link\"><!></button>"), Fl = G("<td><!></td>"), Il = G("<td><button type=\"button\" class=\"cell-link\"> </button></td>"), Ll = G("<tr><td><!></td><!></tr>"), Rl = G("<div class=\"pana-table-scroll grid\" id=\"grid\" role=\"region\"><table class=\"pana-table pana-table--hover\" data-pana-table=\"\"><thead><tr><th scope=\"col\" data-key=\"select\" data-width=\"48px\"><input type=\"checkbox\" class=\"pana-checkbox\" aria-label=\"Select all rows on this page\"/></th><!></tr></thead><tbody></tbody></table></div>"), zl = G("<span class=\"pana-list__description\"> </span>"), Bl = G("<span class=\"pana-list__description\"> <!></span>"), Vl = G("<li class=\"pana-list__item\"><span class=\"pana-list__start\"><!></span> <span class=\"record mobile-row\"><span class=\"pana-list__content\"><button type=\"button\" class=\"row-open\"><span class=\"pana-list__title\"> </span></button> <span class=\"mobile-details\"><!> <!></span></span> <!></span></li>"), Hl = G("<ul class=\"pana-list pana-list--divided pana-list--wrap\" role=\"list\" aria-label=\"Rows\"></ul>"), Ul = G("<nav class=\"pana-pagination\" aria-label=\"Pagination\" data-pana-pagination=\"\"><span class=\"pana-pagination__summary\"> </span> <span class=\"pana-pagination__controls\"><button type=\"button\" class=\"pana-pagination__step\" aria-label=\"Previous page\"><!></button> <input class=\"pana-pagination__input\" type=\"number\" min=\"1\" aria-label=\"Page\"/> <span class=\"pana-pagination__total\"> </span> <button type=\"button\" class=\"pana-pagination__step\" aria-label=\"Next page\"><!></button></span></nav>"), Wl = G("<!> <!>", 1), Gl = G("<div class=\"heading\"><div><h1 id=\"screen-heading\" tabindex=\"-1\"> </h1> <p class=\"secondary\"> </p></div> <div class=\"toolbar\"><button type=\"button\" class=\"pana-button pana-button--secondary\" id=\"import\">Import</button> <button type=\"button\" class=\"pana-button pana-button--secondary\" id=\"add-column\">Add column</button> <button type=\"button\" class=\"pana-button pana-button--primary\" id=\"add-row\"><!>Add row</button></div></div> <!> <div class=\"stack\"><!> <div class=\"tools\"><button type=\"button\" id=\"run-toggle\" class=\"pana-button pana-button--secondary pana-button--sm\">Run <!></button> <!> <!></div> <!> <!> <!> <!></div>", 1);
function Kl(e, t) {
	$e(t, !0);
	let n = (e, t = d, n = d) => {
		let r = A(() => _(t(), n()));
		var i = la(), a = L(i), o = (e) => {
			var t = ca();
			B(() => q(t, U(r))), K(e, t);
		}, s = (e) => {
			var t = El(), n = R(t, !0);
			B(() => q(n, U(r))), K(e, t);
		};
		J(a, (e) => {
			t()?.state === "done" ? e(o) : e(s, -1);
		}), K(e, i);
	}, r = (e, n = d) => {
		var r = Dl();
		co(r), B((e, n) => {
			X(r, "aria-label", `Select ${e ?? ""}`), r.disabled = t.store.changing, uo(r, n);
		}, [() => ps(n(), U(c)), () => U(a).selected.includes(n().id)]), W("change", r, () => y(n())), K(e, r);
	}, i = A(() => t.store.table), a = A(() => t.store.view), o = A(() => t.store.page), s = A(() => t.store.columns.filter((e) => !e.hidden && !e.draft)), c = A(() => t.store.columns.find((e) => e.builtin === "name")), l = A(() => U(s).filter((e) => e.type === "fit_score" || e.type === "ai" && e.id === t.store.runs[0]?.column_id)), u = A(() => t.store.columns.find((e) => e.builtin === "domain")), f = A(() => Math.ceil(U(o).matching / 100)), p = A(() => Math.floor(U(a).offset / 100) + 1), m = A(() => !!(U(a).search || U(a).filters.length)), h = P(sn(window.innerWidth)), g = P(""), _ = (e, t) => e?.state === "done" ? Ds(e, t.type) : ds[e?.state ?? "empty"];
	function v(e, t) {
		let n = "Open " + ps(e, U(c));
		return t.id === U(c).id ? n : n + " · " + _(e.cells[t.id], t);
	}
	function y(e) {
		U(a).selected = U(a).selected.includes(e.id) ? U(a).selected.filter((t) => t !== e.id) : [...U(a).selected, e.id];
	}
	function b(e) {
		t.store.changeView({
			sort: String(e.id),
			direction: U(a).sort === String(e.id) && U(a).direction === "asc" ? "desc" : "asc"
		});
	}
	function x(e) {
		let n = (e) => t.store.changeView({ offset: (e.detail.page - 1) * 100 });
		return e.addEventListener("pana-page", n), { destroy: () => e.removeEventListener("pana-page", n) };
	}
	async function S() {
		F(g, await js(t.store), !0);
	}
	var C = Gl(), w = L(C), T = I(w), ee = I(T), te = R(ee, !0), E = R(z(ee, 2));
	k(T);
	var ne = z(T, 2), re = I(ne), ie = z(re, 2), ae = z(ie, 2);
	Gs(I(ae), { name: "add-01" }), Ce(), k(ae), k(ne), k(w);
	var oe = z(w, 2);
	Y(oe, 17, () => t.store.runs.filter((e, t) => t === 0 || e.state !== "finished"), (e) => e.id, (e, n) => {
		pc(e, {
			get store() {
				return t.store;
			},
			get run() {
				return U(n);
			}
		});
	});
	var se = z(oe, 2), ce = I(se), le = (e) => {
		dl(e, { get store() {
			return t.store;
		} });
	};
	J(ce, (e) => {
		(U(o).total || U(m)) && e(le);
	});
	var ue = z(ce, 2), de = I(ue);
	Gs(z(I(de)), { name: "arrow-down-01" }), k(de);
	var fe = z(de, 2), pe = (e) => {
		vl(e, { get store() {
			return t.store;
		} });
	};
	J(fe, (e) => {
		U(a).runOpen && !t.store.running && e(pe);
	}), Tl(z(fe, 2), { get store() {
		return t.store;
	} }), k(ue);
	var me = z(ue, 2), he = (e) => {
		var n = Ol(), r = I(n), i = R(r), o = z(r, 2), s = z(o, 2);
		k(n), B(() => {
			q(i, `${U(a).selected.length ?? ""} selected on this page`), s.disabled = !!t.store.busy, X(s, "aria-busy", t.store.busy === "remove");
		}), W("click", o, () => U(a).selected = []), W("click", s, S), K(e, n);
	};
	J(me, (e) => {
		U(a).selected.length && e(he);
	});
	var ge = z(me, 2), _e = (e) => {
		var t = kl(), n = R(t, !0);
		B(() => q(n, U(g))), K(e, t);
	};
	J(ge, (e) => {
		U(g) && e(_e);
	});
	var ve = z(ge, 2), ye = (e) => {
		var t = Al(), n = I(t), r = I(n), a = R(r, !0), o = R(z(r, 2), !0);
		k(n), k(t), B(() => {
			q(a, U(m) ? "No matching rows" : "No rows yet"), q(o, U(m) ? "Try another search or clear your filters." : U(i).kind === "companies" ? "Ask Pana: Add Atlas at atlas.example to " + U(i).name : "Ask Pana: Add Alex to " + U(i).name);
		}), K(e, t);
	};
	J(ve, (e) => {
		!U(o).matching && !t.store.changing && e(ye);
	});
	var D = z(ve, 2), be = (e) => {
		K(e, jl());
	}, O = (e) => {
		var d = Wl(), m = L(d), g = (e) => {
			var l = la();
			va(L(l), () => U(s).map((e) => e.id).join(","), (e) => {
				var l = Rl(), u = I(l), d = I(u), f = I(d), p = I(f), m = I(p);
				co(m), k(p), Y(z(p), 17, () => U(s), (e) => e.id, (e, t) => {
					var n = Ml(), r = I(n), i = I(r, !0), o = z(i), s = (e) => {
						{
							let t = A(() => U(a).direction === "asc" ? "arrow-up-01" : "arrow-down-01");
							Gs(e, { get name() {
								return U(t);
							} });
						}
					}, c = A(() => String(U(t).id) === U(a).sort);
					J(o, (e) => {
						U(c) && e(s);
					}), k(r), k(n), B((e) => {
						X(n, "data-key", U(t).id), X(n, "aria-sort", e), q(i, U(t).name);
					}, [() => String(U(t).id) === U(a).sort ? U(a).direction === "asc" ? "ascending" : "descending" : void 0]), W("click", r, () => b(U(t))), K(e, n);
				}, (e) => {
					K(e, Nl());
				}), k(f), k(d);
				var h = z(d);
				Y(h, 21, () => U(o).items, (e) => e.id, (e, o) => {
					var l = Ll(), u = I(l), d = I(u);
					r(d, () => U(o)), k(u), Y(z(u), 19, () => U(s), (e) => e.id, (e, r, a) => {
						var l = Fl(), u = I(l), d = (e) => {
							var a = Pl(), s = I(a);
							n(s, () => U(o).cells[U(r).id], () => U(r)), k(a), B((e) => {
								X(a, "id", `row-${U(o).id ?? ""}`), X(a, "aria-label", e);
							}, [() => v(U(o), U(r))]), W("click", a, () => t.store.open({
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
						var n = Il(), r = I(n), a = R(r);
						k(n), B(() => {
							X(r, "id", `row-${U(o).id ?? ""}`), q(a, `Open row ${U(o).id ?? ""}`);
						}), W("click", r, () => t.store.open({
							screen: "row",
							table: U(i).id,
							row: U(o).id
						})), K(e, n);
					}), k(l), B((e) => {
						X(l, "data-key", U(o).id), X(l, "aria-selected", e);
					}, [() => U(a).selected.includes(U(o).id)]), K(e, l);
				}), k(h), k(u), Va(u, (e, t) => No?.(e, t), () => ["PanaTable"]), k(l), B(() => {
					X(l, "aria-busy", t.store.changing), X(l, "aria-label", `Rows in ${U(i).name ?? ""}`), X(u, "aria-label", `Rows in ${U(i).name ?? ""}`), m.disabled = !U(o).items.length || t.store.changing, uo(m, !!U(o).items.length && U(a).selected.length === U(o).items.length), m.indeterminate = !!U(a).selected.length && U(a).selected.length < U(o).items.length;
				}), W("change", m, (e) => U(a).selected = e.currentTarget.checked ? U(o).items.map((e) => e.id) : []), K(e, l);
			}), K(e, l);
		}, _ = (e) => {
			var a = Hl();
			Y(a, 21, () => U(o).items, (e) => e.id, (e, a) => {
				var o = Vl(), s = I(o), d = I(s);
				r(d, () => U(a)), k(s);
				var f = z(s, 2), p = I(f), m = I(p), h = R(I(m), !0);
				k(m);
				var g = z(m, 2), _ = I(g), v = (e) => {
					var t = zl(), n = R(t, !0);
					B(() => q(n, U(a).cells[U(u).id]?.value)), K(e, t);
				};
				J(_, (e) => {
					U(u) && e(v);
				}), Y(z(_, 2), 17, () => U(l), (e) => e.id, (e, t) => {
					var r = Bl(), i = I(r), o = z(i);
					n(o, () => U(a).cells[U(t).id], () => U(t)), k(r), B(() => q(i, `${U(t).name ?? ""} · `)), K(e, r);
				}), k(g), k(p), Gs(z(p, 2), { name: "arrow-right-01" }), k(f), k(o), B((e, t) => {
					X(m, "id", `row-${U(a).id ?? ""}`), X(m, "aria-label", `Open ${e ?? ""}`), X(m, "aria-describedby", `row-details-${U(a).id ?? ""}`), q(h, t), X(g, "id", `row-details-${U(a).id ?? ""}`);
				}, [() => ps(U(a), U(c)), () => ps(U(a), U(c))]), W("click", m, () => t.store.open({
					screen: "row",
					table: U(i).id,
					row: U(a).id
				})), K(e, o);
			}), k(a), B(() => X(a, "aria-busy", t.store.changing)), K(e, a);
		};
		J(m, (e) => {
			U(h) >= 620 ? e(g) : U(o).items.length && e(_, 1);
		});
		var y = z(m, 2), S = (e) => {
			var t = Ul(), n = I(t), r = R(n), i = z(n, 2), s = I(i);
			Gs(I(s), { name: "arrow-left-01" }), k(s);
			var c = z(s, 2);
			co(c);
			var l = z(c, 2), u = R(l), d = z(l, 2);
			Gs(I(d), { name: "arrow-right-01" }), k(d), k(i), k(t), Va(t, (e) => x?.(e)), B(() => {
				X(t, "data-pages", U(f)), X(t, "data-page", U(p)), q(r, `${U(a).offset + 1}–${U(a).offset + U(o).items.length} of ${U(o).matching ?? ""}`), s.disabled = !U(a).offset, lo(c, U(p)), X(c, "max", U(f)), q(u, `of ${U(f) ?? ""}`), d.disabled = !U(o).next;
			}), K(e, t);
		};
		J(y, (e) => {
			U(f) > 1 && e(S);
		}), K(e, d);
	};
	J(D, (e) => {
		t.store.changing && t.store.problem ? e(be) : e(O, -1);
	}), k(se), B((e, n) => {
		q(te, U(i).name), q(E, `${U(i).kind === "companies" ? "Companies" : "People"} · ${e ?? ""}${n ?? ""}`), X(de, "aria-expanded", U(a).runOpen && !t.store.running), X(de, "aria-controls", U(a).runOpen && !t.store.running ? "run-setup" : void 0), de.disabled = !!t.store.busy || !!t.store.running;
	}, [() => U(m) ? U(o).matching.toLocaleString() + " of " : "", () => us(U(o).total)]), Do("innerWidth", (e) => F(h, e, !0)), W("click", re, () => t.store.open({
		screen: "new",
		table: U(i).id
	})), W("click", ie, () => t.store.open({
		screen: "column",
		table: U(i).id
	})), W("click", ae, () => t.store.open({
		screen: "add",
		table: U(i).id
	})), W("click", de, () => {
		U(a).runOpen = !U(a).runOpen, U(a).runOpen && (U(a).columnsOpen = !1);
	}), K(e, C), et();
}
Qi(["change", "click"]);
// com.juanelojga.leads/ui/src/App.svelte
var ql = G("<div class=\"pana-banner__end\"><button type=\"button\" class=\"pana-button pana-button--secondary pana-button--sm\">Try again</button></div>"), Jl = G("<div class=\"pana-banner-frame\" tabindex=\"-1\"><div><div class=\"pana-banner__content\"><div class=\"pana-banner__description\"> </div></div> <!></div></div>"), Yl = G("<div class=\"pana-skeleton\" aria-hidden=\"true\"></div>"), Xl = G("<div class=\"loading\" aria-busy=\"true\"></div>"), Zl = G("<div><!> <!></div> <!>", 1);
function Ql(e, t) {
	$e(t, !0);
	let n = new fs(t.api), r = A(() => n.route);
	jo(() => n.watch());
	var i = Zl(), a = L(i);
	let o;
	var s = I(a), c = (e) => {
		var t = Jl(), r = I(t);
		let i;
		var a = I(r), o = R(I(a), !0);
		k(a);
		var s = z(a, 2), c = (e) => {
			var t = ql();
			W("click", R(t), () => n.refresh()), K(e, t);
		};
		J(s, (e) => {
			n.problem && e(c);
		}), k(r), k(t), B(() => {
			X(t, "role", n.problem ? "alert" : "status"), i = Ua(r, 1, "pana-banner", null, i, {
				"pana-banner--warning": !!n.problem,
				"pana-banner--info": !n.problem
			}), q(o, n.problem || n.notice);
		}), K(e, t);
	};
	J(s, (e) => {
		(n.problem || n.notice) && e(c);
	});
	var l = z(s, 2), u = (e) => {
		var t = la(), i = L(t), a = (e) => {
			var t = Xl();
			Y(t, 20, () => [
				0,
				1,
				2,
				3
			], (e) => e, (e, t) => {
				var n = Yl();
				B(() => Ga(n, `--pana-skeleton-height: 32px; --pana-skeleton-index: ${t ?? ""}`)), K(e, n);
			}), k(t), B(() => X(t, "aria-label", `Loading ${U(r).screen ?? ""}`)), K(e, t);
		};
		J(i, (e) => {
			n.problem || e(a);
		}), K(e, t);
	}, d = (e) => {
		Bc(e, { get store() {
			return n;
		} });
	}, f = (e) => {
		al(e, { get store() {
			return n;
		} });
	}, p = (e) => {
		tc(e, { get store() {
			return n;
		} });
	}, m = (e) => {
		Ac(e, { get store() {
			return n;
		} });
	}, h = (e) => {
		Qs(e, { get store() {
			return n;
		} });
	}, g = (e) => {
		Kl(e, { get store() {
			return n;
		} });
	};
	J(l, (e) => {
		n.ready ? U(r).screen === "tables" ? e(d, 1) : U(r).screen === "new" ? e(f, 2) : U(r).screen === "add" ? e(p, 3) : U(r).screen === "column" ? e(m, 4) : U(r).screen === "row" && n.row ? e(h, 5) : n.table && e(g, 6) : e(u);
	}), k(a);
	var _ = z(a, 2), v = (e) => {
		Mc(e, { get decision() {
			return n.decision;
		} });
	};
	J(_, (e) => {
		n.decision && e(v);
	}), B(() => o = Ua(a, 1, "page", null, o, { wide: U(r).screen === "table" })), K(e, i), et();
}
Qi(["click"]);
// com.juanelojga.leads/ui/src/main.ts
function $l(e) {
	let t = document.getElementById("app");
	if (!t) throw Error("#app is missing from index.html");
	return fa(Ql, {
		target: t,
		props: { api: Ko(e) }
	});
}
export { $l as start };
