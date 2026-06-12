function valueOf(v) { return v instanceof Decimal ? v._v : Number(v) }

export class Decimal {
  constructor(value) { const n = Number(value); this._v = isFinite(n) ? n : Infinity }
  add(o)    { return new Decimal(this._v + valueOf(o)) }
  sub(o)    { return new Decimal(this._v - valueOf(o)) }
  mul(o)    { return new Decimal(this._v * valueOf(o)) }
  times(o)  { return this.mul(o) }
  div(o)    { const v = valueOf(o); return v === 0 ? new Decimal(Infinity) : new Decimal(this._v / v) }
  pow(o)    { return new Decimal(Math.pow(this._v, valueOf(o))) }
  max(o)    { return new Decimal(Math.max(this._v, valueOf(o))) }
  min(o)    { return new Decimal(Math.min(this._v, valueOf(o))) }
  floor()   { return new Decimal(Math.floor(this._v)) }
  abs()     { return new Decimal(Math.abs(this._v)) }
  gt(o)     { return this._v >  valueOf(o) }
  gte(o)    { return this._v >= valueOf(o) }
  lt(o)     { return this._v <  valueOf(o) }
  lte(o)    { return this._v <= valueOf(o) }
  eq(o)     { return this._v === valueOf(o) }
  toNumber(){ return this._v }
  toFixed(d){ return this._v.toFixed(d) }
  toString() {
    const n = this._v
    if (!isFinite(n)) return '∞'
    if (n >= 1e9)  return (n/1e9).toFixed(2)+'B'
    if (n >= 1e6)  return (n/1e6).toFixed(2)+'M'
    if (n >= 1e3)  return (n/1e3).toFixed(1)+'K'
    return Math.floor(n).toString()
  }
}
export default Decimal
