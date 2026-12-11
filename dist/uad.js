var Rn = {}, Lt = {};
(function(e) {
  const t = ":A-Za-z_\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD", n = t + "\\-.\\d\\u00B7\\u0300-\\u036F\\u203F-\\u2040", r = "[" + t + "][" + n + "]*", i = new RegExp("^" + r + "$"), o = function(f, A) {
    const d = [];
    let p = A.exec(f);
    for (; p; ) {
      const D = [];
      D.startIndex = A.lastIndex - p[0].length;
      const M = p.length;
      for (let j = 0; j < M; j++)
        D.push(p[j]);
      d.push(D), p = A.exec(f);
    }
    return d;
  }, c = function(f) {
    const A = i.exec(f);
    return !(A === null || typeof A > "u");
  };
  e.isExist = function(f) {
    return typeof f < "u";
  }, e.isEmptyObject = function(f) {
    return Object.keys(f).length === 0;
  }, e.merge = function(f, A, d) {
    if (A) {
      const p = Object.keys(A), D = p.length;
      for (let M = 0; M < D; M++)
        d === "strict" ? f[p[M]] = [A[p[M]]] : f[p[M]] = A[p[M]];
    }
  }, e.getValue = function(f) {
    return e.isExist(f) ? f : "";
  };
  const u = [
    // '__proto__',
    // 'constructor',
    // 'prototype',
    "hasOwnProperty",
    "toString",
    "valueOf",
    "__defineGetter__",
    "__defineSetter__",
    "__lookupGetter__",
    "__lookupSetter__"
  ], s = ["__proto__", "constructor", "prototype"];
  e.isName = c, e.getAllMatches = o, e.nameRegexp = r, e.DANGEROUS_PROPERTY_NAMES = u, e.criticalProperties = s;
})(Lt);
const qt = Lt, Jn = {
  allowBooleanAttributes: !1,
  //A tag can have attributes without any value
  unpairedTags: []
};
Rn.validate = function(e, t) {
  t = Object.assign({}, Jn, t);
  const n = [];
  let r = !1, i = !1;
  e[0] === "\uFEFF" && (e = e.substr(1));
  for (let o = 0; o < e.length; o++)
    if (e[o] === "<" && e[o + 1] === "?") {
      if (o += 2, o = an(e, o), o.err) return o;
    } else if (e[o] === "<") {
      let c = o;
      if (o++, e[o] === "!") {
        o = dn(e, o);
        continue;
      } else {
        let u = !1;
        e[o] === "/" && (u = !0, o++);
        let s = "";
        for (; o < e.length && e[o] !== ">" && e[o] !== " " && e[o] !== "	" && e[o] !== `
` && e[o] !== "\r"; o++)
          s += e[o];
        if (s = s.trim(), s[s.length - 1] === "/" && (s = s.substring(0, s.length - 1), o--), !ur(s)) {
          let d;
          return s.trim().length === 0 ? d = "Invalid space after '<'." : d = "Tag '" + s + "' is an invalid name.", W("InvalidTag", d, ue(e, o));
        }
        const f = nr(e, o);
        if (f === !1)
          return W("InvalidAttr", "Attributes for '" + s + "' have open quote.", ue(e, o));
        let A = f.value;
        if (o = f.index, A[A.length - 1] === "/") {
          const d = o - A.length;
          A = A.substring(0, A.length - 1);
          const p = hn(A, t);
          if (p === !0)
            r = !0;
          else
            return W(p.err.code, p.err.msg, ue(e, d + p.err.line));
        } else if (u)
          if (f.tagClosed) {
            if (A.trim().length > 0)
              return W("InvalidTag", "Closing tag '" + s + "' can't have attributes or invalid starting.", ue(e, c));
            if (n.length === 0)
              return W("InvalidTag", "Closing tag '" + s + "' has not been opened.", ue(e, c));
            {
              const d = n.pop();
              if (s !== d.tagName) {
                let p = ue(e, d.tagStartPos);
                return W(
                  "InvalidTag",
                  "Expected closing tag '" + d.tagName + "' (opened in line " + p.line + ", col " + p.col + ") instead of closing tag '" + s + "'.",
                  ue(e, c)
                );
              }
              n.length == 0 && (i = !0);
            }
          } else return W("InvalidTag", "Closing tag '" + s + "' doesn't have proper closing.", ue(e, o));
        else {
          const d = hn(A, t);
          if (d !== !0)
            return W(d.err.code, d.err.msg, ue(e, o - A.length + d.err.line));
          if (i === !0)
            return W("InvalidXml", "Multiple possible root nodes found.", ue(e, o));
          t.unpairedTags.indexOf(s) !== -1 || n.push({ tagName: s, tagStartPos: c }), r = !0;
        }
        for (o++; o < e.length; o++)
          if (e[o] === "<")
            if (e[o + 1] === "!") {
              o++, o = dn(e, o);
              continue;
            } else if (e[o + 1] === "?") {
              if (o = an(e, ++o), o.err) return o;
            } else
              break;
          else if (e[o] === "&") {
            const d = sr(e, o);
            if (d == -1)
              return W("InvalidChar", "char '&' is not expected.", ue(e, o));
            o = d;
          } else if (i === !0 && !En(e[o]))
            return W("InvalidXml", "Extra text at the end", ue(e, o));
        e[o] === "<" && o--;
      }
    } else {
      if (En(e[o]))
        continue;
      return W("InvalidChar", "char '" + e[o] + "' is not expected.", ue(e, o));
    }
  if (r) {
    if (n.length == 1)
      return W("InvalidTag", "Unclosed tag '" + n[0].tagName + "'.", ue(e, n[0].tagStartPos));
    if (n.length > 0)
      return W("InvalidXml", "Invalid '" + JSON.stringify(n.map((o) => o.tagName), null, 4).replace(/\r?\n/g, "") + "' found.", { line: 1, col: 1 });
  } else return W("InvalidXml", "Start tag expected.", 1);
  return !0;
};
function En(e) {
  return e === " " || e === "	" || e === `
` || e === "\r";
}
function an(e, t) {
  const n = t;
  for (; t < e.length; t++)
    if (e[t] == "?" || e[t] == " ") {
      const r = e.substr(n, t - n);
      if (t > 5 && r === "xml")
        return W("InvalidXml", "XML declaration allowed only at the start of the document.", ue(e, t));
      if (e[t] == "?" && e[t + 1] == ">") {
        t++;
        break;
      } else
        continue;
    }
  return t;
}
function dn(e, t) {
  if (e.length > t + 5 && e[t + 1] === "-" && e[t + 2] === "-") {
    for (t += 3; t < e.length; t++)
      if (e[t] === "-" && e[t + 1] === "-" && e[t + 2] === ">") {
        t += 2;
        break;
      }
  } else if (e.length > t + 8 && e[t + 1] === "D" && e[t + 2] === "O" && e[t + 3] === "C" && e[t + 4] === "T" && e[t + 5] === "Y" && e[t + 6] === "P" && e[t + 7] === "E") {
    let n = 1;
    for (t += 8; t < e.length; t++)
      if (e[t] === "<")
        n++;
      else if (e[t] === ">" && (n--, n === 0))
        break;
  } else if (e.length > t + 9 && e[t + 1] === "[" && e[t + 2] === "C" && e[t + 3] === "D" && e[t + 4] === "A" && e[t + 5] === "T" && e[t + 6] === "A" && e[t + 7] === "[") {
    for (t += 8; t < e.length; t++)
      if (e[t] === "]" && e[t + 1] === "]" && e[t + 2] === ">") {
        t += 2;
        break;
      }
  }
  return t;
}
const er = '"', tr = "'";
function nr(e, t) {
  let n = "", r = "", i = !1;
  for (; t < e.length; t++) {
    if (e[t] === er || e[t] === tr)
      r === "" ? r = e[t] : r !== e[t] || (r = "");
    else if (e[t] === ">" && r === "") {
      i = !0;
      break;
    }
    n += e[t];
  }
  return r !== "" ? !1 : {
    value: n,
    index: t,
    tagClosed: i
  };
}
const rr = new RegExp(`(\\s*)([^\\s=]+)(\\s*=)?(\\s*(['"])(([\\s\\S])*?)\\5)?`, "g");
function hn(e, t) {
  const n = qt.getAllMatches(e, rr), r = {};
  for (let i = 0; i < n.length; i++) {
    if (n[i][1].length === 0)
      return W("InvalidAttr", "Attribute '" + n[i][2] + "' has no space in starting.", Pt(n[i]));
    if (n[i][3] !== void 0 && n[i][4] === void 0)
      return W("InvalidAttr", "Attribute '" + n[i][2] + "' is without value.", Pt(n[i]));
    if (n[i][3] === void 0 && !t.allowBooleanAttributes)
      return W("InvalidAttr", "boolean attribute '" + n[i][2] + "' is not allowed.", Pt(n[i]));
    const o = n[i][2];
    if (!ir(o))
      return W("InvalidAttr", "Attribute '" + o + "' is an invalid name.", Pt(n[i]));
    if (!r.hasOwnProperty(o))
      r[o] = 1;
    else
      return W("InvalidAttr", "Attribute '" + o + "' is repeated.", Pt(n[i]));
  }
  return !0;
}
function or(e, t) {
  let n = /\d/;
  for (e[t] === "x" && (t++, n = /[\da-fA-F]/); t < e.length; t++) {
    if (e[t] === ";")
      return t;
    if (!e[t].match(n))
      break;
  }
  return -1;
}
function sr(e, t) {
  if (t++, e[t] === ";")
    return -1;
  if (e[t] === "#")
    return t++, or(e, t);
  let n = 0;
  for (; t < e.length; t++, n++)
    if (!(e[t].match(/\w/) && n < 20)) {
      if (e[t] === ";")
        break;
      return -1;
    }
  return t;
}
function W(e, t, n) {
  return {
    err: {
      code: e,
      msg: t,
      line: n.line || n,
      col: n.col
    }
  };
}
function ir(e) {
  return qt.isName(e);
}
function ur(e) {
  return qt.isName(e);
}
function ue(e, t) {
  const n = e.substring(0, t).split(/\r?\n/);
  return {
    line: n.length,
    // column number is last line's length + 1, because column numbering starts at 1:
    col: n[n.length - 1].length + 1
  };
}
function Pt(e) {
  return e.startIndex + e[1].length;
}
var zt = {};
const { DANGEROUS_PROPERTY_NAMES: Pn, criticalProperties: lr } = Lt, Cn = (e) => Pn.includes(e) ? "__" + e : e, _n = {
  preserveOrder: !1,
  attributeNamePrefix: "@_",
  attributesGroupName: !1,
  textNodeName: "#text",
  ignoreAttributes: !0,
  removeNSPrefix: !1,
  // remove NS from tag name or attribute name if true
  allowBooleanAttributes: !1,
  //a tag can have attributes without any value
  //ignoreRootElement : false,
  parseTagValue: !0,
  parseAttributeValue: !1,
  trimValues: !0,
  //Trim string values of tag and attributes
  cdataPropName: !1,
  numberParseOptions: {
    hex: !0,
    leadingZeros: !0,
    eNotation: !0
  },
  tagValueProcessor: function(e, t) {
    return t;
  },
  attributeValueProcessor: function(e, t) {
    return t;
  },
  stopNodes: [],
  //nested tags will not be parsed even for errors
  alwaysCreateTextNode: !1,
  isArray: () => !1,
  commentPropName: !1,
  unpairedTags: [],
  processEntities: !0,
  htmlEntities: !1,
  ignoreDeclaration: !1,
  ignorePiTags: !1,
  transformTagName: !1,
  transformAttributeName: !1,
  updateTag: function(e, t, n) {
    return e;
  },
  // skipEmptyListItem: false
  captureMetaData: !1,
  maxNestedTags: 100,
  strictReservedNames: !0,
  onDangerousProperty: Cn
};
function cr(e, t) {
  if (typeof e != "string")
    return;
  const n = e.toLowerCase();
  if (Pn.some((r) => n === r.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
  if (lr.some((r) => n === r.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
}
function yn(e) {
  return typeof e == "boolean" ? {
    enabled: e,
    // true or false
    maxEntitySize: 1e4,
    maxExpansionDepth: 10,
    maxTotalExpansions: 1e3,
    maxExpandedLength: 1e5,
    allowedTags: null,
    tagFilter: null
  } : typeof e == "object" && e !== null ? {
    enabled: e.enabled !== !1,
    maxEntitySize: Math.max(1, e.maxEntitySize ?? 1e4),
    maxExpansionDepth: Math.max(1, e.maxExpansionDepth ?? 1e4),
    maxTotalExpansions: Math.max(1, e.maxTotalExpansions ?? 1 / 0),
    maxExpandedLength: Math.max(1, e.maxExpandedLength ?? 1e5),
    maxEntityCount: Math.max(1, e.maxEntityCount ?? 1e3),
    allowedTags: e.allowedTags ?? null,
    tagFilter: e.tagFilter ?? null
  } : yn(!0);
}
const fr = function(e) {
  const t = Object.assign({}, _n, e), n = [
    { value: t.attributeNamePrefix, name: "attributeNamePrefix" },
    { value: t.attributesGroupName, name: "attributesGroupName" },
    { value: t.textNodeName, name: "textNodeName" },
    { value: t.cdataPropName, name: "cdataPropName" },
    { value: t.commentPropName, name: "commentPropName" }
  ];
  for (const { value: r, name: i } of n)
    r && cr(r, i);
  return t.onDangerousProperty === null && (t.onDangerousProperty = Cn), t.processEntities = yn(t.processEntities), t;
};
zt.buildOptions = fr;
zt.defaultOptions = _n;
class Tr {
  constructor(t) {
    this.tagname = t, this.child = [], this[":@"] = {};
  }
  add(t, n) {
    t === "__proto__" && (t = "#__proto__"), this.child.push({ [t]: n });
  }
  addChild(t) {
    t.tagname === "__proto__" && (t.tagname = "#__proto__"), t[":@"] && Object.keys(t[":@"]).length > 0 ? this.child.push({ [t.tagname]: t.child, ":@": t[":@"] }) : this.child.push({ [t.tagname]: t.child });
  }
}
var pr = Tr;
const Ln = Lt;
let Er = class {
  constructor(t) {
    this.suppressValidationErr = !t, this.options = t || {};
  }
  readDocType(t, n) {
    const r = /* @__PURE__ */ Object.create(null);
    let i = 0;
    if (t[n + 3] === "O" && t[n + 4] === "C" && t[n + 5] === "T" && t[n + 6] === "Y" && t[n + 7] === "P" && t[n + 8] === "E") {
      n = n + 9;
      let o = 1, c = !1, u = !1, s = "";
      for (; n < t.length; n++)
        if (t[n] === "<" && !u) {
          if (c && ye(t, "!ENTITY", n)) {
            n += 7;
            let f, A;
            if ([f, A, n] = this.readEntityExp(t, n + 1, this.suppressValidationErr), A.indexOf("&") === -1) {
              if (this.options.enabled !== !1 && this.options.maxEntityCount != null && i >= this.options.maxEntityCount)
                throw new Error(
                  `Entity count (${i + 1}) exceeds maximum allowed (${this.options.maxEntityCount})`
                );
              const d = f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
              r[f] = {
                regx: RegExp(`&${d};`, "g"),
                val: A
              }, i++;
            }
          } else if (c && ye(t, "!ELEMENT", n)) {
            n += 8;
            const { index: f } = this.readElementExp(t, n + 1);
            n = f;
          } else if (c && ye(t, "!ATTLIST", n))
            n += 8;
          else if (c && ye(t, "!NOTATION", n)) {
            n += 9;
            const { index: f } = this.readNotationExp(t, n + 1, this.suppressValidationErr);
            n = f;
          } else if (ye(t, "!--", n))
            u = !0;
          else
            throw new Error("Invalid DOCTYPE");
          o++, s = "";
        } else if (t[n] === ">") {
          if (u ? t[n - 1] === "-" && t[n - 2] === "-" && (u = !1, o--) : o--, o === 0)
            break;
        } else t[n] === "[" ? c = !0 : s += t[n];
      if (o !== 0)
        throw new Error("Unclosed DOCTYPE");
    } else
      throw new Error("Invalid Tag instead of DOCTYPE");
    return { entities: r, i: n };
  }
  readEntityExp(t, n) {
    n = Te(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]) && t[n] !== '"' && t[n] !== "'"; )
      r += t[n], n++;
    if (Ct(r), n = Te(t, n), !this.suppressValidationErr) {
      if (t.substring(n, n + 6).toUpperCase() === "SYSTEM")
        throw new Error("External entities are not supported");
      if (t[n] === "%")
        throw new Error("Parameter entities are not supported");
    }
    let i = "";
    if ([n, i] = this.readIdentifierVal(t, n, "entity"), this.options.enabled !== !1 && this.options.maxEntitySize != null && i.length > this.options.maxEntitySize)
      throw new Error(
        `Entity "${r}" size (${i.length}) exceeds maximum allowed size (${this.options.maxEntitySize})`
      );
    return n--, [r, i, n];
  }
  readNotationExp(t, n) {
    n = Te(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      r += t[n], n++;
    !this.suppressValidationErr && Ct(r), n = Te(t, n);
    const i = t.substring(n, n + 6).toUpperCase();
    if (!this.suppressValidationErr && i !== "SYSTEM" && i !== "PUBLIC")
      throw new Error(`Expected SYSTEM or PUBLIC, found "${i}"`);
    n += i.length, n = Te(t, n);
    let o = null, c = null;
    if (i === "PUBLIC")
      [n, o] = this.readIdentifierVal(t, n, "publicIdentifier"), n = Te(t, n), (t[n] === '"' || t[n] === "'") && ([n, c] = this.readIdentifierVal(t, n, "systemIdentifier"));
    else if (i === "SYSTEM" && ([n, c] = this.readIdentifierVal(t, n, "systemIdentifier"), !this.suppressValidationErr && !c))
      throw new Error("Missing mandatory system identifier for SYSTEM notation");
    return { notationName: r, publicIdentifier: o, systemIdentifier: c, index: --n };
  }
  readIdentifierVal(t, n, r) {
    let i = "";
    const o = t[n];
    if (o !== '"' && o !== "'")
      throw new Error(`Expected quoted string, found "${o}"`);
    for (n++; n < t.length && t[n] !== o; )
      i += t[n], n++;
    if (t[n] !== o)
      throw new Error(`Unterminated ${r} value`);
    return n++, [n, i];
  }
  readElementExp(t, n) {
    n = Te(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      r += t[n], n++;
    if (!this.suppressValidationErr && !Ln.isName(r))
      throw new Error(`Invalid element name: "${r}"`);
    n = Te(t, n);
    let i = "";
    if (t[n] === "E" && ye(t, "MPTY", n))
      n += 4;
    else if (t[n] === "A" && ye(t, "NY", n))
      n += 2;
    else if (t[n] === "(") {
      for (n++; n < t.length && t[n] !== ")"; )
        i += t[n], n++;
      if (t[n] !== ")")
        throw new Error("Unterminated content model");
    } else if (!this.suppressValidationErr)
      throw new Error(`Invalid Element Expression, found "${t[n]}"`);
    return {
      elementName: r,
      contentModel: i.trim(),
      index: n
    };
  }
  readAttlistExp(t, n) {
    n = Te(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      r += t[n], n++;
    Ct(r), n = Te(t, n);
    let i = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      i += t[n], n++;
    if (!Ct(i))
      throw new Error(`Invalid attribute name: "${i}"`);
    n = Te(t, n);
    let o = "";
    if (t.substring(n, n + 8).toUpperCase() === "NOTATION") {
      if (o = "NOTATION", n += 8, n = Te(t, n), t[n] !== "(")
        throw new Error(`Expected '(', found "${t[n]}"`);
      n++;
      let u = [];
      for (; n < t.length && t[n] !== ")"; ) {
        let s = "";
        for (; n < t.length && t[n] !== "|" && t[n] !== ")"; )
          s += t[n], n++;
        if (s = s.trim(), !Ct(s))
          throw new Error(`Invalid notation name: "${s}"`);
        u.push(s), t[n] === "|" && (n++, n = Te(t, n));
      }
      if (t[n] !== ")")
        throw new Error("Unterminated list of notations");
      n++, o += " (" + u.join("|") + ")";
    } else {
      for (; n < t.length && !/\s/.test(t[n]); )
        o += t[n], n++;
      const u = ["CDATA", "ID", "IDREF", "IDREFS", "ENTITY", "ENTITIES", "NMTOKEN", "NMTOKENS"];
      if (!this.suppressValidationErr && !u.includes(o.toUpperCase()))
        throw new Error(`Invalid attribute type: "${o}"`);
    }
    n = Te(t, n);
    let c = "";
    return t.substring(n, n + 8).toUpperCase() === "#REQUIRED" ? (c = "#REQUIRED", n += 8) : t.substring(n, n + 7).toUpperCase() === "#IMPLIED" ? (c = "#IMPLIED", n += 7) : [n, c] = this.readIdentifierVal(t, n, "ATTLIST"), {
      elementName: r,
      attributeName: i,
      attributeType: o,
      defaultValue: c,
      index: n
    };
  }
};
const Te = (e, t) => {
  for (; t < e.length && /\s/.test(e[t]); )
    t++;
  return t;
};
function ye(e, t, n) {
  for (let r = 0; r < t.length; r++)
    if (t[r] !== e[n + r + 1]) return !1;
  return !0;
}
function Ct(e) {
  if (Ln.isName(e))
    return e;
  throw new Error(`Invalid entity name ${e}`);
}
var ar = Er;
const dr = /^[-+]?0x[a-fA-F0-9]+$/, hr = /^([\-\+])?(0*)([0-9]*(\.[0-9]*)?)$/, Ar = {
  hex: !0,
  // oct: false,
  leadingZeros: !0,
  decimalPoint: ".",
  eNotation: !0
  //skipLike: /regex/
};
function mr(e, t = {}) {
  if (t = Object.assign({}, Ar, t), !e || typeof e != "string") return e;
  let n = e.trim();
  if (t.skipLike !== void 0 && t.skipLike.test(n)) return e;
  if (e === "0") return 0;
  if (t.hex && dr.test(n))
    return Ir(n, 16);
  if (n.search(/[eE]/) !== -1) {
    const r = n.match(/^([-\+])?(0*)([0-9]*(\.[0-9]*)?[eE][-\+]?[0-9]+)$/);
    if (r) {
      if (t.leadingZeros)
        n = (r[1] || "") + r[3];
      else if (!(r[2] === "0" && r[3][0] === ".")) return e;
      return t.eNotation ? Number(n) : e;
    } else
      return e;
  } else {
    const r = hr.exec(n);
    if (r) {
      const i = r[1], o = r[2];
      let c = gr(r[3]);
      if (!t.leadingZeros && o.length > 0 && i && n[2] !== ".") return e;
      if (!t.leadingZeros && o.length > 0 && !i && n[1] !== ".") return e;
      if (t.leadingZeros && o === e) return 0;
      {
        const u = Number(n), s = "" + u;
        return s.search(/[eE]/) !== -1 ? t.eNotation ? u : e : n.indexOf(".") !== -1 ? s === "0" && c === "" || s === c || i && s === "-" + c ? u : e : o ? c === s || i + c === s ? u : e : n === s || n === i + s ? u : e;
      }
    } else
      return e;
  }
}
function gr(e) {
  return e && e.indexOf(".") !== -1 && (e = e.replace(/0+$/, ""), e === "." ? e = "0" : e[0] === "." ? e = "0" + e : e[e.length - 1] === "." && (e = e.substr(0, e.length - 1))), e;
}
function Ir(e, t) {
  if (parseInt) return parseInt(e, t);
  if (Number.parseInt) return Number.parseInt(e, t);
  if (window && window.parseInt) return window.parseInt(e, t);
  throw new Error("parseInt, Number.parseInt, window.parseInt are not supported");
}
var Sr = mr;
function Nr(e) {
  return typeof e == "function" ? e : Array.isArray(e) ? (t) => {
    for (const n of e)
      if (typeof n == "string" && t === n || n instanceof RegExp && n.test(t))
        return !0;
  } : () => !1;
}
var Or = Nr;
const wt = Lt, Me = pr, Rr = ar, Pr = Sr, Cr = Or;
let _r = class {
  constructor(t) {
    if (this.options = t, this.currentNode = null, this.tagsNodeStack = [], this.docTypeEntities = {}, this.lastEntities = {
      apos: { regex: /&(apos|#39|#x27);/g, val: "'" },
      gt: { regex: /&(gt|#62|#x3E);/g, val: ">" },
      lt: { regex: /&(lt|#60|#x3C);/g, val: "<" },
      quot: { regex: /&(quot|#34|#x22);/g, val: '"' }
    }, this.ampEntity = { regex: /&(amp|#38|#x26);/g, val: "&" }, this.htmlEntities = {
      space: { regex: /&(nbsp|#160);/g, val: " " },
      // "lt" : { regex: /&(lt|#60);/g, val: "<" },
      // "gt" : { regex: /&(gt|#62);/g, val: ">" },
      // "amp" : { regex: /&(amp|#38);/g, val: "&" },
      // "quot" : { regex: /&(quot|#34);/g, val: "\"" },
      // "apos" : { regex: /&(apos|#39);/g, val: "'" },
      cent: { regex: /&(cent|#162);/g, val: "¢" },
      pound: { regex: /&(pound|#163);/g, val: "£" },
      yen: { regex: /&(yen|#165);/g, val: "¥" },
      euro: { regex: /&(euro|#8364);/g, val: "€" },
      copyright: { regex: /&(copy|#169);/g, val: "©" },
      reg: { regex: /&(reg|#174);/g, val: "®" },
      inr: { regex: /&(inr|#8377);/g, val: "₹" },
      num_dec: { regex: /&#([0-9]{1,7});/g, val: (n, r) => An(r, 10, "&#") },
      num_hex: { regex: /&#x([0-9a-fA-F]{1,6});/g, val: (n, r) => An(r, 16, "&#x") }
    }, this.addExternalEntities = yr, this.parseXml = wr, this.parseTextData = Lr, this.resolveNameSpace = Mr, this.buildAttributesMap = Dr, this.isItStopNode = jr, this.replaceEntitiesValue = Fr, this.readStopNodeData = vr, this.saveTextToParentTag = $r, this.addChild = br, this.ignoreAttributesFn = Cr(this.options.ignoreAttributes), this.entityExpansionCount = 0, this.currentExpandedLength = 0, this.options.stopNodes && this.options.stopNodes.length > 0) {
      this.stopNodesExact = /* @__PURE__ */ new Set(), this.stopNodesWildcard = /* @__PURE__ */ new Set();
      for (let n = 0; n < this.options.stopNodes.length; n++) {
        const r = this.options.stopNodes[n];
        typeof r == "string" && (r.startsWith("*.") ? this.stopNodesWildcard.add(r.substring(2)) : this.stopNodesExact.add(r));
      }
    }
  }
};
function yr(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const r = t[n], i = r.replace(/[.\-+*:]/g, "\\.");
    this.lastEntities[r] = {
      regex: new RegExp("&" + i + ";", "g"),
      val: e[r]
    };
  }
}
function Lr(e, t, n, r, i, o, c) {
  if (e !== void 0 && (this.options.trimValues && !r && (e = e.trim()), e.length > 0)) {
    c || (e = this.replaceEntitiesValue(e, t, n));
    const u = this.options.tagValueProcessor(t, e, n, i, o);
    return u == null ? e : typeof u != typeof e || u !== e ? u : this.options.trimValues ? Gt(e, this.options.parseTagValue, this.options.numberParseOptions) : e.trim() === e ? Gt(e, this.options.parseTagValue, this.options.numberParseOptions) : e;
  }
}
function Mr(e) {
  if (this.options.removeNSPrefix) {
    const t = e.split(":"), n = e.charAt(0) === "/" ? "/" : "";
    if (t[0] === "xmlns")
      return "";
    t.length === 2 && (e = n + t[1]);
  }
  return e;
}
const Ur = new RegExp(`([^\\s=]+)\\s*(=\\s*(['"])([\\s\\S]*?)\\3)?`, "gm");
function Dr(e, t, n) {
  if (this.options.ignoreAttributes !== !0 && typeof e == "string") {
    const r = wt.getAllMatches(e, Ur), i = r.length, o = {};
    for (let c = 0; c < i; c++) {
      const u = this.resolveNameSpace(r[c][1]);
      if (this.ignoreAttributesFn(u, t))
        continue;
      let s = r[c][4], f = this.options.attributeNamePrefix + u;
      if (u.length)
        if (this.options.transformAttributeName && (f = this.options.transformAttributeName(f)), f = Vr(f, this.options), s !== void 0) {
          this.options.trimValues && (s = s.trim()), s = this.replaceEntitiesValue(s, n, t);
          const A = this.options.attributeValueProcessor(u, s, t);
          A == null ? o[f] = s : typeof A != typeof s || A !== s ? o[f] = A : o[f] = Gt(
            s,
            this.options.parseAttributeValue,
            this.options.numberParseOptions
          );
        } else this.options.allowBooleanAttributes && (o[f] = !0);
    }
    if (!Object.keys(o).length)
      return;
    if (this.options.attributesGroupName) {
      const c = {};
      return c[this.options.attributesGroupName] = o, c;
    }
    return o;
  }
}
const wr = function(e) {
  e = e.replace(/\r\n?/g, `
`);
  const t = new Me("!xml");
  let n = t, r = "", i = "";
  this.entityExpansionCount = 0, this.currentExpandedLength = 0;
  const o = new Rr(this.options.processEntities);
  for (let c = 0; c < e.length; c++)
    if (e[c] === "<")
      if (e[c + 1] === "/") {
        const s = Le(e, ">", c, "Closing Tag is not closed.");
        let f = e.substring(c + 2, s).trim();
        if (this.options.removeNSPrefix) {
          const p = f.indexOf(":");
          p !== -1 && (f = f.substr(p + 1));
        }
        this.options.transformTagName && (f = this.options.transformTagName(f)), n && (r = this.saveTextToParentTag(r, n, i));
        const A = i.substring(i.lastIndexOf(".") + 1);
        if (f && this.options.unpairedTags.indexOf(f) !== -1)
          throw new Error(`Unpaired tag can not be used as closing tag: </${f}>`);
        let d = 0;
        A && this.options.unpairedTags.indexOf(A) !== -1 ? (d = i.lastIndexOf(".", i.lastIndexOf(".") - 1), this.tagsNodeStack.pop()) : d = i.lastIndexOf("."), i = i.substring(0, d), n = this.tagsNodeStack.pop(), r = "", c = s;
      } else if (e[c + 1] === "?") {
        let s = kt(e, c, !1, "?>");
        if (!s) throw new Error("Pi Tag is not closed.");
        if (r = this.saveTextToParentTag(r, n, i), !(this.options.ignoreDeclaration && s.tagName === "?xml" || this.options.ignorePiTags)) {
          const f = new Me(s.tagName);
          f.add(this.options.textNodeName, ""), s.tagName !== s.tagExp && s.attrExpPresent && (f[":@"] = this.buildAttributesMap(s.tagExp, i, s.tagName)), this.addChild(n, f, i, c);
        }
        c = s.closeIndex + 1;
      } else if (e.substr(c + 1, 3) === "!--") {
        const s = Le(e, "-->", c + 4, "Comment is not closed.");
        if (this.options.commentPropName) {
          const f = e.substring(c + 4, s - 2);
          r = this.saveTextToParentTag(r, n, i), n.add(this.options.commentPropName, [{ [this.options.textNodeName]: f }]);
        }
        c = s;
      } else if (e.substr(c + 1, 2) === "!D") {
        const s = o.readDocType(e, c);
        this.docTypeEntities = s.entities, c = s.i;
      } else if (e.substr(c + 1, 2) === "![") {
        const s = Le(e, "]]>", c, "CDATA is not closed.") - 2, f = e.substring(c + 9, s);
        r = this.saveTextToParentTag(r, n, i);
        let A = this.parseTextData(f, n.tagname, i, !0, !1, !0, !0);
        A == null && (A = ""), this.options.cdataPropName ? n.add(this.options.cdataPropName, [{ [this.options.textNodeName]: f }]) : n.add(this.options.textNodeName, A), c = s + 2;
      } else {
        let s = kt(e, c, this.options.removeNSPrefix), f = s.tagName;
        const A = s.rawTagName;
        let d = s.tagExp, p = s.attrExpPresent, D = s.closeIndex;
        if (this.options.transformTagName) {
          const R = this.options.transformTagName(f);
          d === f && (d = R), f = R;
        }
        if (this.options.strictReservedNames && (f === this.options.commentPropName || f === this.options.cdataPropName || f === this.options.textNodeName || f === this.options.attributesGroupName))
          throw new Error(`Invalid tag name: ${f}`);
        n && r && n.tagname !== "!xml" && (r = this.saveTextToParentTag(r, n, i, !1));
        const M = n;
        M && this.options.unpairedTags.indexOf(M.tagname) !== -1 && (n = this.tagsNodeStack.pop(), i = i.substring(0, i.lastIndexOf("."))), f !== t.tagname && (i += i ? "." + f : f);
        const j = c;
        if (this.isItStopNode(this.stopNodesExact, this.stopNodesWildcard, i, f)) {
          let R = "";
          if (d.length > 0 && d.lastIndexOf("/") === d.length - 1)
            f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), i = i.substr(0, i.length - 1), d = f) : d = d.substr(0, d.length - 1), c = s.closeIndex;
          else if (this.options.unpairedTags.indexOf(f) !== -1)
            c = s.closeIndex;
          else {
            const v = this.readStopNodeData(e, A, D + 1);
            if (!v) throw new Error(`Unexpected end of ${A}`);
            c = v.i, R = v.tagContent;
          }
          const P = new Me(f);
          f !== d && p && (P[":@"] = this.buildAttributesMap(d, i, f)), R && (R = this.parseTextData(R, f, i, !0, p, !0, !0)), i = i.substr(0, i.lastIndexOf(".")), P.add(this.options.textNodeName, R), this.addChild(n, P, i, j);
        } else {
          if (d.length > 0 && d.lastIndexOf("/") === d.length - 1) {
            if (f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), i = i.substr(0, i.length - 1), d = f) : d = d.substr(0, d.length - 1), this.options.transformTagName) {
              const P = this.options.transformTagName(f);
              d === f && (d = P), f = P;
            }
            const R = new Me(f);
            f !== d && p && (R[":@"] = this.buildAttributesMap(d, i, f)), this.addChild(n, R, i, j), i = i.substr(0, i.lastIndexOf("."));
          } else if (this.options.unpairedTags.indexOf(f) !== -1) {
            const R = new Me(f);
            f !== d && p && (R[":@"] = this.buildAttributesMap(d, i)), this.addChild(n, R, i, j), i = i.substr(0, i.lastIndexOf(".")), c = s.closeIndex;
            continue;
          } else {
            const R = new Me(f);
            if (this.tagsNodeStack.length > this.options.maxNestedTags)
              throw new Error("Maximum nested tags exceeded");
            this.tagsNodeStack.push(n), f !== d && p && (R[":@"] = this.buildAttributesMap(d, i, f)), this.addChild(n, R, i), n = R;
          }
          r = "", c = D;
        }
      }
    else
      r += e[c];
  return t.child;
};
function br(e, t, n, r) {
  this.options.captureMetaData || (r = void 0);
  const i = this.options.updateTag(t.tagname, n, t[":@"]);
  i === !1 || (typeof i == "string" && (t.tagname = i), e.addChild(t, r));
}
const Fr = function(e, t, n) {
  if (e.indexOf("&") === -1)
    return e;
  const r = this.options.processEntities;
  if (!r.enabled || r.allowedTags && !r.allowedTags.includes(t) || r.tagFilter && !r.tagFilter(t, n))
    return e;
  for (let i in this.docTypeEntities) {
    const o = this.docTypeEntities[i], c = e.match(o.regx);
    if (c) {
      if (this.entityExpansionCount += c.length, r.maxTotalExpansions && this.entityExpansionCount > r.maxTotalExpansions)
        throw new Error(
          `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${r.maxTotalExpansions}`
        );
      const u = e.length;
      if (e = e.replace(o.regx, o.val), r.maxExpandedLength && (this.currentExpandedLength += e.length - u, this.currentExpandedLength > r.maxExpandedLength))
        throw new Error(
          `Total expanded content size exceeded: ${this.currentExpandedLength} > ${r.maxExpandedLength}`
        );
    }
  }
  if (e.indexOf("&") === -1) return e;
  for (const i of Object.keys(this.lastEntities)) {
    const o = this.lastEntities[i], c = e.match(o.regex);
    if (c && (this.entityExpansionCount += c.length, r.maxTotalExpansions && this.entityExpansionCount > r.maxTotalExpansions))
      throw new Error(
        `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${r.maxTotalExpansions}`
      );
    e = e.replace(o.regex, o.val);
  }
  if (e.indexOf("&") === -1) return e;
  if (this.options.htmlEntities)
    for (const i of Object.keys(this.htmlEntities)) {
      const o = this.htmlEntities[i], c = e.match(o.regex);
      if (c && (this.entityExpansionCount += c.length, r.maxTotalExpansions && this.entityExpansionCount > r.maxTotalExpansions))
        throw new Error(
          `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${r.maxTotalExpansions}`
        );
      e = e.replace(o.regex, o.val);
    }
  return e = e.replace(this.ampEntity.regex, this.ampEntity.val), e;
};
function $r(e, t, n, r) {
  return e && (r === void 0 && (r = t.child.length === 0), e = this.parseTextData(
    e,
    t.tagname,
    n,
    !1,
    t[":@"] ? Object.keys(t[":@"]).length !== 0 : !1,
    r
  ), e !== void 0 && e !== "" && t.add(this.options.textNodeName, e), e = ""), e;
}
function jr(e, t, n, r) {
  return !!(t && t.has(r) || e && e.has(n));
}
function Yr(e, t, n = ">") {
  let r, i = "";
  for (let o = t; o < e.length; o++) {
    let c = e[o];
    if (r)
      c === r && (r = "");
    else if (c === '"' || c === "'")
      r = c;
    else if (c === n[0])
      if (n[1]) {
        if (e[o + 1] === n[1])
          return {
            data: i,
            index: o
          };
      } else
        return {
          data: i,
          index: o
        };
    else c === "	" && (c = " ");
    i += c;
  }
}
function Le(e, t, n, r) {
  const i = e.indexOf(t, n);
  if (i === -1)
    throw new Error(r);
  return i + t.length - 1;
}
function kt(e, t, n, r = ">") {
  const i = Yr(e, t + 1, r);
  if (!i) return;
  let o = i.data;
  const c = i.index, u = o.search(/\s/);
  let s = o, f = !0;
  u !== -1 && (s = o.substring(0, u), o = o.substring(u + 1).trimStart());
  const A = s;
  if (n) {
    const d = s.indexOf(":");
    d !== -1 && (s = s.substr(d + 1), f = s !== i.data.substr(d + 1));
  }
  return {
    tagName: s,
    tagExp: o,
    closeIndex: c,
    attrExpPresent: f,
    rawTagName: A
  };
}
function vr(e, t, n) {
  const r = n;
  let i = 1;
  for (; n < e.length; n++)
    if (e[n] === "<")
      if (e[n + 1] === "/") {
        const o = Le(e, ">", n, `${t} is not closed`);
        if (e.substring(n + 2, o).trim() === t && (i--, i === 0))
          return {
            tagContent: e.substring(r, n),
            i: o
          };
        n = o;
      } else if (e[n + 1] === "?")
        n = Le(e, "?>", n + 1, "StopNode is not closed.");
      else if (e.substr(n + 1, 3) === "!--")
        n = Le(e, "-->", n + 3, "StopNode is not closed.");
      else if (e.substr(n + 1, 2) === "![")
        n = Le(e, "]]>", n, "StopNode is not closed.") - 2;
      else {
        const o = kt(e, n, ">");
        o && ((o && o.tagName) === t && o.tagExp[o.tagExp.length - 1] !== "/" && i++, n = o.closeIndex);
      }
}
function Gt(e, t, n) {
  if (t && typeof e == "string") {
    const r = e.trim();
    return r === "true" ? !0 : r === "false" ? !1 : Pr(e, n);
  } else
    return wt.isExist(e) ? e : "";
}
function An(e, t, n) {
  const r = Number.parseInt(e, t);
  return r >= 0 && r <= 1114111 ? String.fromCodePoint(r) : n + e + ";";
}
function Vr(e, t) {
  if (wt.criticalProperties.includes(e))
    throw new Error(`[SECURITY] Invalid name: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`);
  return wt.DANGEROUS_PROPERTY_NAMES.includes(e) ? t.onDangerousProperty(e) : e;
}
var xr = _r, Mn = {};
function Br(e, t) {
  return Un(e, t);
}
function Un(e, t, n) {
  let r;
  const i = {};
  for (let o = 0; o < e.length; o++) {
    const c = e[o], u = kr(c);
    let s = "";
    if (n === void 0 ? s = u : s = n + "." + u, u === t.textNodeName)
      r === void 0 ? r = c[u] : r += "" + c[u];
    else {
      if (u === void 0)
        continue;
      if (c[u]) {
        let f = Un(c[u], t, s);
        const A = Hr(f, t);
        c[":@"] ? Gr(f, c[":@"], s, t) : Object.keys(f).length === 1 && f[t.textNodeName] !== void 0 && !t.alwaysCreateTextNode ? f = f[t.textNodeName] : Object.keys(f).length === 0 && (t.alwaysCreateTextNode ? f[t.textNodeName] = "" : f = ""), i[u] !== void 0 && i.hasOwnProperty(u) ? (Array.isArray(i[u]) || (i[u] = [i[u]]), i[u].push(f)) : t.isArray(u, s, A) ? i[u] = [f] : i[u] = f;
      }
    }
  }
  return typeof r == "string" ? r.length > 0 && (i[t.textNodeName] = r) : r !== void 0 && (i[t.textNodeName] = r), i;
}
function kr(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const r = t[n];
    if (r !== ":@") return r;
  }
}
function Gr(e, t, n, r) {
  if (t) {
    const i = Object.keys(t), o = i.length;
    for (let c = 0; c < o; c++) {
      const u = i[c];
      r.isArray(u, n + "." + u, !0, !0) ? e[u] = [t[u]] : e[u] = t[u];
    }
  }
}
function Hr(e, t) {
  const { textNodeName: n } = t, r = Object.keys(e).length;
  return !!(r === 0 || r === 1 && (e[n] || typeof e[n] == "boolean" || e[n] === 0));
}
Mn.prettify = Br;
const { buildOptions: Xr } = zt, qr = xr, { prettify: zr } = Mn, Wr = Rn;
let Zr = class {
  constructor(t) {
    this.externalEntities = {}, this.options = Xr(t);
  }
  /**
   * Parse XML dats to JS object 
   * @param {string|Buffer} xmlData 
   * @param {boolean|Object} validationOption 
   */
  parse(t, n) {
    if (typeof t != "string") if (t.toString)
      t = t.toString();
    else
      throw new Error("XML data is accepted in String or Bytes[] form.");
    if (n) {
      n === !0 && (n = {});
      const o = Wr.validate(t, n);
      if (o !== !0)
        throw Error(`${o.err.msg}:${o.err.line}:${o.err.col}`);
    }
    const r = new qr(this.options);
    r.addExternalEntities(this.externalEntities);
    const i = r.parseXml(t);
    return this.options.preserveOrder || i === void 0 ? i : zr(i, this.options);
  }
  /**
   * Add Entity which is not by default supported by this library
   * @param {string} key 
   * @param {string} value 
   */
  addEntity(t, n) {
    if (n.indexOf("&") !== -1)
      throw new Error("Entity value can't have '&'");
    if (t.indexOf("&") !== -1 || t.indexOf(";") !== -1)
      throw new Error("An entity must be set without '&' and ';'. Eg. use '#xD' for '&#xD;'");
    if (n === "&")
      throw new Error("An entity with value '&' is not permitted");
    this.externalEntities[t] = n;
  }
};
var Qr = Zr;
const Kr = Qr;
var Jr = {
  XMLParser: Kr
};
function be(e, t = {}) {
  const n = t.debug === !0, r = t.silent === !0, i = `[uad-js:${e}]`;
  return {
    /** High-level lifecycle milestone. Always shown unless silent. */
    info(...o) {
      r || console.log(i, ...o);
    },
    /** Field-by-field detail. Only with `options.debug === true`. */
    debug(...o) {
      !r && n && console.log(i, ...o);
    },
    /** Recoverable problem worth a warning. */
    warn(...o) {
      r || console.warn(i, ...o);
    }
  };
}
const eo = be("codec"), De = "#text", mn = ":@", gn = "#comment", to = "?xml", Dn = '<?xml version="1.0" encoding="UTF-8"?>', wn = "@@UADJS_B64_", no = "@@", ro = /^([^[\]]+)(?:\[(\d+)\])?$/;
function ee(e, t = {}, n = "", r = []) {
  return { name: e, attrs: { ...t }, text: n, children: r };
}
function bn(e) {
  const t = [];
  let n = "";
  for (const r of e) {
    if (r === null || typeof r != "object") continue;
    if (r[De] !== void 0) {
      const u = r[De];
      typeof u == "string" ? n += u : u && u[De] !== void 0 && (n += String(u[De]));
      continue;
    }
    if (r[gn] !== void 0 || r[to] !== void 0) continue;
    const i = Object.keys(r).find((u) => u !== mn && u !== De && u !== gn);
    if (!i) continue;
    const o = i.includes(":") ? i.slice(i.indexOf(":") + 1) : i, c = bn(r[i] || []);
    t.push(ee(o, r[mn] || {}, c.text, c.elements));
  }
  return { elements: t, text: n };
}
function Fn(e) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error("uad.js: XML input must be a non-empty string.");
  if (e.includes("\0"))
    throw new Error("uad.js: malformed XML (null byte in input).");
  const t = new Jr.XMLParser({
    preserveOrder: !0,
    ignoreAttributes: !1,
    attributeNamePrefix: "",
    textNodeName: De,
    trimValues: !0,
    parseTagValue: !1,
    parseAttributeValue: !1,
    processEntities: !0,
    allowBooleanAttributes: !0,
    // Real UAD files nest about 30 levels. The library default of 100 is too
    // low for generated stress files; 1000 still stops a runaway document.
    maxNestedTags: 1e3
  });
  let n;
  try {
    n = t.parse(e);
  } catch (o) {
    throw new Error(`uad.js: malformed XML (${o.message}).`);
  }
  const r = bn(n);
  if (r.elements.length !== 1)
    throw new Error("uad.js: malformed XML (multiple root elements).");
  const i = r.elements[0];
  if (!i) throw new Error("uad.js: malformed payload, no root element found.");
  return { declaration: Dn, root: i };
}
const oo = { "&": "&amp;", "<": "&lt;", ">": "&gt;" }, so = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
function io(e) {
  return String(e).replace(/[&<>]/g, (t) => oo[t]);
}
function uo(e) {
  return String(e).replace(/[&<>"]/g, (t) => so[t]);
}
function vt(e) {
  const t = Object.entries(e.attrs || {}).filter(([, n]) => n != null && n !== "").map(([n, r]) => ` ${n}="${uo(r)}"`).join("");
  return `<${e.name}${t}`;
}
function $n(e, t, n, r) {
  const i = r.repeat(t);
  if (e.children && e.children.length > 0) {
    n.push(`${i}${vt(e)}>`);
    for (const c of e.children) $n(c, t + 1, n, r);
    n.push(`${i}</${e.name}>`);
    return;
  }
  const o = e.text === void 0 || e.text === null ? "" : String(e.text).trim();
  if (o === "") {
    n.push(`${i}${vt(e)}/>`);
    return;
  }
  n.push(`${i}${vt(e)}>${io(o)}</${e.name}>`);
}
function jn(e, t = {}) {
  const n = t.declaration === void 0 ? Dn : t.declaration, r = t.pretty !== !1, i = [];
  return n && i.push(n), $n(e, 0, i, r ? "  " : ""), r ? `${i.join(`
`)}
` : i.join("");
}
function Wt(e) {
  return e && e.children || [];
}
function $(e, t) {
  return !e || !e.children ? null : e.children.find((n) => n.name === t) || null;
}
function Ie(e, t) {
  return !e || !e.children ? [] : e.children.filter((n) => n.name === t);
}
function re(e, t) {
  if (!e) return null;
  if (e.name === t) return e;
  for (const n of Wt(e)) {
    const r = re(n, t);
    if (r) return r;
  }
  return null;
}
function Dt(e, t, n = []) {
  if (!e) return n;
  for (const r of Wt(e))
    r.name === t && n.push(r), Dt(r, t, n);
  return n;
}
function we(e, t, n = []) {
  for (const r of Wt(e))
    t(r) && n.push(r), we(r, t, n);
  return n;
}
function Mt(e) {
  return e ? (e.text === void 0 || e.text === null ? "" : String(e.text)).trim() : "";
}
function q(e, t) {
  return Mt($(e, t));
}
function w(e, t, n = "") {
  if (!e || !e.attrs) return n;
  const r = e.attrs[t];
  return r == null ? n : String(r);
}
function lo(e, t) {
  return e.text = t == null ? "" : String(t), e;
}
function co(e, t) {
  const n = ro.exec(t);
  return n ? { name: n[1], index: n[2] === void 0 ? 0 : Number(n[2]) } : null;
}
function fo(e, t) {
  const n = co(e, t);
  if (!n) return null;
  const r = e.children.filter((i) => i.name === n.name);
  for (; r.length <= n.index; ) {
    const i = ee(n.name);
    e.children.push(i), r.push(i);
  }
  return r[n.index];
}
function $t(e) {
  const t = e.lastIndexOf("@");
  return t === -1 ? { segments: e.split("/").filter(Boolean), attribute: null } : { segments: e.slice(0, t).split("/").filter(Boolean), attribute: e.slice(t + 1) };
}
function T(e, t, n) {
  if (n == null || String(n).trim() === "") return !1;
  const { segments: r, attribute: i } = $t(t);
  let o = e;
  for (const c of r)
    if (o = fo(o, c), !o) return !1;
  return i ? o.attrs[i] = String(n) : lo(o, n), !0;
}
function To(e, t) {
  const n = Math.max(0, t - 400), i = [...e.slice(n, t).matchAll(/<MIMETypeIdentifier>\s*([^<]+?)\s*<\/MIMETypeIdentifier>/g)];
  return i.length ? i[i.length - 1][1] : "";
}
function Yn(e, t = {}) {
  const n = t.minBase64Length ?? 512, r = [], i = e.replace(/>([A-Za-z0-9+/=\s]{64,})</g, (o, c, u) => {
    if (c.includes(" ")) return o;
    const s = c.replace(/\s+/g, "");
    if (s.length < n || s.length % 4 !== 0) return o;
    const f = (/([A-Za-z_][\w.:-]*)[^<>]*>\s*$/.exec(e.slice(Math.max(0, u - 200), u + 1)) || [])[1] || "";
    if (!(/[+/=]/.test(s) || /(Data|Document|Image|File|Base64|Embedded|Object)/i.test(f))) return o;
    const d = r.length, p = `${wn}${d}${no}`;
    return r.push({
      id: `attachment-${d + 1}`,
      placeholder: p,
      mimeType: To(e, u),
      length: s.length,
      base64: s
    }), `>${p}<`;
  });
  return r.length && eo.info(`extracted ${r.length} base64 attachment(s) from XML`), { xml: i, attachments: r };
}
function In(e, t) {
  const n = e.children.filter((r) => r.name === t.name);
  return n.length > 1 ? `${t.name}[${n.indexOf(t)}]` : t.name;
}
function vn(e, t, n = {}) {
  const r = n.format || "", i = n.consumedAttributes || null, o = n.excludeAttribute || ((s) => s === "xmlns" || s.startsWith("xmlns:") || s.startsWith("xlink:")), c = [], u = (s, f) => {
    if (!t.has(s)) {
      const A = i ? i.get(s) : null;
      for (const [d, p] of Object.entries(s.attrs || {}))
        o(d) || A && A.has(d) || c.push({ path: `${f}@${d}`, label: d, value: String(p), format: r });
    }
    if (s.children.length === 0) {
      const A = Mt(s);
      A && !t.has(s) && c.push({ path: f, label: s.name, value: A, format: r });
      return;
    }
    for (const A of s.children) u(A, `${f}/${In(s, A)}`);
  };
  for (const s of e.children) u(s, In(e, s));
  return c;
}
function Vn(e, t = []) {
  if (!t || t.length === 0) return e;
  let n = e;
  for (const r of t)
    !r || !r.placeholder || (n = n.split(r.placeholder).join(r.base64));
  return n;
}
const Sn = 120;
function xn(e) {
  let t;
  if (e == null) t = "";
  else if (typeof e == "object")
    try {
      t = JSON.stringify(e);
    } catch {
      t = String(e);
    }
  else
    t = String(e);
  return t = t.replace(/\s+/g, " ").trim(), t.length > Sn ? `${t.slice(0, Sn)}…` : t;
}
function jt(e = {}) {
  return {
    sourceFormat: e.sourceFormat ?? null,
    targetFormat: e.targetFormat ?? null,
    formType: e.formType ?? null,
    dropped: [],
    combined: [],
    missing: [],
    notes: [],
    message: ""
  };
}
function Ht(e, { sourcePath: t, reason: n = "No target representation", value: r }) {
  return e.dropped.push({ sourcePath: t, reason: n, valuePreview: xn(r) }), e;
}
function Bn(e, { sourcePaths: t, targetPath: n, strategy: r = "addendum", note: i = "" }) {
  return e.combined.push({ sourcePaths: [].concat(t), targetPath: n, strategy: r, note: i }), e;
}
function bt(e, { targetPath: t, severity: n = "warn" }) {
  return e.missing.push({ targetPath: t, severity: n }), e;
}
function Ft(e, t) {
  return e.notes.push(String(t)), e;
}
function kn(e) {
  const t = e.sourceFormat ? `UAD ${e.sourceFormat}` : "UAD source", n = e.targetFormat ? `UAD ${e.targetFormat}` : "UAD target", r = e.formType ? ` (${e.formType})` : "";
  return e.message = `Converted ${t} -> ${n}${r}: ${e.dropped.length} dropped, ${e.combined.length} combined/spilled to addendum, ${e.missing.length} missing.`, e;
}
function po(e) {
  return e == null ? !0 : typeof e == "string" ? e.trim() === "" : Array.isArray(e) ? e.length === 0 : !1;
}
const Eo = 2e3;
function ao(e, t) {
  if (po(t)) return !0;
  const n = String(t);
  if (n.includes(wn) || n.length > Eo) return !0;
  const r = String(e).toLowerCase();
  return !!(r.includes("xlink") || r.endsWith("mismoversionid") || r.endsWith(".base64") || r.endsWith(".placeholder") || r.endsWith(".mimetype"));
}
function ho(e) {
  return (String(e).split(".").pop() || String(e)).replace(/\[\d+\]/g, "").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (r) => r.toUpperCase());
}
function Gn(e) {
  return e.filter((t) => !ao(t.path, t.value)).map((t) => `${ho(t.path)}: ${xn(t.value)}`).join(`
`);
}
const Ae = "COMPARISON_DETAIL_EXTENSION/COMPARISON_DETAIL_EXTENSION_SECTION/COMPARISON_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_DETAIL", Xt = "PROPERTY/PROPERTY_EXTENSION/PROPERTY_EXTENSION_SECTION/PROPERTY_EXTENSION_SECTION_DATA/PROPERTY_TYPE", Hn = "COMPARISON_VIEW_DETAIL_EXTENSION/COMPARISON_VIEW_DETAIL_EXTENSION_SECTION/COMPARISON_VIEW_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_VIEW_DETAIL", Xn = "COMPARISON_LOCATION_DETAIL_EXTENSION/COMPARISON_LOCATION_DETAIL_EXTENSION_SECTION/COMPARISON_LOCATION_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_LOCATION_DETAIL", qn = {
  Detached: "SingleFamily",
  Attached: "SingleFamily",
  Condominium: "Condo",
  Cooperative: "Cooperative",
  PUD: "PUD",
  ManufacturedHome: "ManufacturedHome",
  TwoToFourUnit: "MultiFamily"
}, zn = {
  SingleFamily: "Detached",
  Condo: "Condominium",
  Cooperative: "Cooperative",
  PUD: "PUD",
  ManufacturedHome: "ManufacturedHome",
  MultiFamily: "TwoToFourUnit"
}, S = {
  report: "REPORT",
  lender: "PARTIES/LENDER",
  borrowerName: "PARTIES/BORROWER/BORROWER_EXTENSION/BORROWER_EXTENSION_SECTION/BORROWER_EXTENSION_SECTION_DATA/BORROWER_NAME",
  amc: "PARTIES/MANAGEMENT_COMPANY_EXTENSION/MANAGEMENT_COMPANY_EXTENSION_SECTION/MANAGEMENT_COMPANY_EXTENSION_SECTION_DATA/MANAGEMENT_COMPANY",
  appraiser: "PARTIES/APPRAISER",
  appraiserLicense: "PARTIES/APPRAISER/APPRAISER_LICENSE",
  property: "PROPERTY",
  legalDescription: "PROPERTY/_LEGAL_DESCRIPTION",
  parcel: "PROPERTY/_IDENTIFICATION/PROPERTY_IDENTIFICATION_EXTENSION/PROPERTY_IDENTIFICATION_EXTENSION_SECTION/PROPERTY_IDENTIFICATION_EXTENSION_SECTION_DATA/PARCEL_IDENTIFIER",
  salesContract: "PROPERTY/SALES_CONTRACT",
  neighborhood: "PROPERTY/NEIGHBORHOOD",
  site: "PROPERTY/SITE",
  structure: "PROPERTY/STRUCTURE",
  propertyAnalysis: "PROPERTY/PROPERTY_ANALYSIS",
  salesComparison: "VALUATION_METHODS/SALES_COMPARISON",
  costAnalysis: "VALUATION_METHODS/COST_ANALYSIS",
  incomeAnalysis: "VALUATION_METHODS/INCOME_ANALYSIS",
  valuation: "VALUATION",
  reconciliation: "VALUATION/_RECONCILIATION",
  comparableSale: "VALUATION_METHODS/SALES_COMPARISON/COMPARABLE_SALE"
}, Ao = {
  Over75: "Over75Percent",
  "25To75": "25To75Percent",
  Under25: "Under25Percent"
}, mo = {
  Over75Percent: "Over75",
  "25To75Percent": "25To75",
  Under25Percent: "Under25"
};
function go(e) {
  return e !== "PrimaryDwelling";
}
function Io(e) {
  if (e == null || String(e).trim() === "") return null;
  const t = String(e).trim(), [n, r] = t.split("."), i = Number(n) || 0, o = r && r[0] !== "0" ? 1 : 0;
  return i + o * 0.5;
}
function So(e) {
  const t = Number(e);
  if (!Number.isFinite(t)) return "";
  const n = Math.floor(t);
  return (t - n >= 0.5 ? 1 : 0) ? `${n}.1` : String(n);
}
function No(e) {
  const t = /^(\d{4})-(\d{2})/.exec(String(e || "").trim());
  return t ? `${t[2]}/${t[1].slice(2)}` : "";
}
function Oo(e) {
  const t = /^(\d{2})\/(\d{2}|\d{4})$/.exec(String(e || "").trim());
  return t ? `${t[2].length === 2 ? `20${t[2]}` : t[2]}-${t[1]}` : "";
}
const Yt = {
  1004: {
    formType: "1004",
    formTypeCode: "FNM1004",
    reportContentName: "Uniform Residential Appraisal Report",
    addendumType: "AdditionalFeatures",
    addendumCommentPath: "PROPERTY/PROPERTY_ANALYSIS@_Comment"
  },
  1073: {
    formType: "1073",
    formTypeCode: "FNM1073",
    reportContentName: "Individual Condominium Unit Appraisal Report",
    addendumType: "AdditionalFeatures",
    addendumCommentPath: "PROPERTY/PROPERTY_ANALYSIS@_Comment"
  },
  1025: {
    formType: "1025",
    formTypeCode: "FNM1025",
    reportContentName: "Small Residential Income Property Appraisal Report",
    addendumType: "AdditionalFeatures",
    addendumCommentPath: "PROPERTY/PROPERTY_ANALYSIS@_Comment",
    propertyTypeMap26: { ...qn, TwoToFourUnit: "MultiFamily" },
    propertyTypeMap36: { ...zn, MultiFamily: "TwoToFourUnit" }
  },
  "1004C": {
    formType: "1004C",
    formTypeCode: "FNM1004C",
    reportContentName: "Manufactured Home Appraisal Report",
    addendumType: "AdditionalFeatures",
    addendumCommentPath: "PROPERTY/PROPERTY_ANALYSIS@_Comment"
  },
  "1004MC": {
    formType: "1004MC",
    formTypeCode: "FNM1004MC",
    reportContentName: "Market Conditions Addendum to the Appraisal Report",
    addendumType: "AdditionalFeatures",
    addendumCommentPath: "PROPERTY/PROPERTY_ANALYSIS@_Comment"
  }
};
function Ro(e) {
  return Object.values(Yt).find((t) => t.formTypeCode === e) || null;
}
function Wn(e) {
  return Yt[e] || null;
}
const Po = "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION";
function Co() {
  return ee("VALUATION_RESPONSE");
}
function _(e, t) {
  const n = t.split("/").filter(Boolean);
  let r = e;
  for (const i of n) {
    const o = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(i);
    if (!o) return r;
    const c = o[2] === void 0 ? 0 : Number(o[2]), u = r.children.filter((s) => s.name === o[1]);
    for (; u.length <= c; ) {
      const s = ee(o[1]);
      r.children.push(s), u.push(s);
    }
    r = u[c];
  }
  return r;
}
function V(e, t, n) {
  n == null || n === "" || T(e, t, String(n));
}
function _o(e, t) {
  var R, P, v, C, le, Q, ae, pe, g;
  const n = t.formType === "1025", r = t.formType === "1025", i = t.formType === "1004C", o = t.formType === "1004MC", c = t.formType === "1025", u = [], s = Array.isArray((R = e == null ? void 0 : e.improvements) == null ? void 0 : R.structures) ? e.improvements.structures : [], f = s.filter(
    (h) => go((h == null ? void 0 : h.structureType) || "PrimaryDwelling")
  );
  f.length && u.push({
    sourcePaths: f.map(
      (h) => `improvements.structures[${s.indexOf(h)}]`
    ),
    note: `${f.length} structure(s) have no UAD 2.6 data point (ADU, detached garage) and were appended to the addendum`,
    entries: f.flatMap((h) => [
      { path: "improvements.structures.structureType", value: h == null ? void 0 : h.structureType },
      { path: "improvements.structures.yearBuilt", value: h == null ? void 0 : h.yearBuilt },
      { path: "improvements.structures.glaSqFt", value: h == null ? void 0 : h.glaSqFt },
      { path: "improvements.structures.bedrooms", value: h == null ? void 0 : h.bedrooms },
      { path: "improvements.structures.bathrooms", value: h == null ? void 0 : h.bathrooms },
      { path: "improvements.structures.conditionRating", value: h == null ? void 0 : h.conditionRating },
      { path: "improvements.structures.qualityRating", value: h == null ? void 0 : h.qualityRating }
    ])
  });
  const A = ((P = s[0]) == null ? void 0 : P.defects) || [];
  A.length && u.push({
    sourcePaths: A.map((h, N) => `improvements.structures[0].defects[${N}]`),
    note: `${A.length} defect(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: A.flatMap((h) => [
      { path: "improvements.defects.component", value: h == null ? void 0 : h.component },
      { path: "improvements.defects.severity", value: h == null ? void 0 : h.severity },
      { path: "improvements.defects.description", value: h == null ? void 0 : h.description },
      { path: "improvements.defects.costToRepair", value: h == null ? void 0 : h.costToRepair }
    ])
  });
  const d = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).filter(
    (h) => (h == null ? void 0 : h.title) !== t.addendumType
  );
  d.length && u.push({
    sourcePaths: d.map((h, N) => `addenda[${N}]`),
    note: `${d.length} addendum block(s) were appended to the 1004 Additional Features comment`,
    entries: d.map((h) => ({
      path: `addenda.${(h == null ? void 0 : h.title) || "General Addendum"}`,
      value: h == null ? void 0 : h.text
    }))
  }), (v = e == null ? void 0 : e.salesComparison) != null && v.comments && u.push({
    sourcePaths: ["salesComparison.comments"],
    note: "UAD 3.6 sales comparison commentary was appended to the addendum",
    entries: [{ path: "salesComparison.comments", value: e.salesComparison.comments }]
  });
  const p = [], D = (h, N) => {
    N != null && N !== "" && p.push({ path: h, value: N });
  }, M = (e == null ? void 0 : e.subject) || {};
  if (M.propertyType === "MultiFamily" && !c && D("subject.propertyType", M.propertyType), n || D("subject.unitCount", M.unitCount), i || (D("subject.manufactured.hudTag", (C = M.manufactured) == null ? void 0 : C.hudTag), D("subject.manufactured.serialNumber", (le = M.manufactured) == null ? void 0 : le.serialNumber), D("subject.manufactured.titleNumber", (Q = M.manufactured) == null ? void 0 : Q.titleNumber), D("subject.manufactured.foundationType", (ae = M.manufactured) == null ? void 0 : ae.foundationType)), !r)
    for (const [h, N] of (Array.isArray(M.rentSchedule) ? M.rentSchedule : []).entries())
      D(`subject.rentSchedule[${h}].unit`, N == null ? void 0 : N.unit), D(`subject.rentSchedule[${h}].monthlyRent`, N == null ? void 0 : N.monthlyRent), D(`subject.rentSchedule[${h}].leaseTerm`, N == null ? void 0 : N.leaseTerm);
  if (!o) {
    const h = ((pe = e == null ? void 0 : e.neighborhood) == null ? void 0 : pe.marketTrend) || {};
    D("neighborhood.marketTrend.months", h.months), D("neighborhood.marketTrend.medianSalePrice", h.medianSalePrice), D("neighborhood.marketTrend.daysOnMarket", h.daysOnMarket), D("neighborhood.marketTrend.supplyMonths", h.supplyMonths);
  }
  for (const [h, N] of (Array.isArray((g = e == null ? void 0 : e.salesComparison) == null ? void 0 : g.comparables) ? e.salesComparison.comparables : []).entries())
    for (const K of ["dataSource", "verificationSource"])
      D(`salesComparison.comparables[${h}].${K}`, N == null ? void 0 : N[K]);
  p.length && u.push({
    sourcePaths: p.map((h) => h.path),
    note: `${p.length} field(s) from the 0.2.0 model have no UAD 2.6 mapping yet and were appended to the addendum`,
    entries: p
  });
  const j = (Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : []).filter(
    (h) => (h == null ? void 0 : h.format) !== "2.6"
  );
  return j.length && u.push({
    sourcePaths: j.map((h) => h.path),
    note: `${j.length} source field(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: j
  }), u;
}
function yo(e, t = {}) {
  var U, te, de, b, J, oe, ce, se, Se, Ne, fe, he, me, Oe, Re, Fe, $e, je, Ye, ve, Ve, xe, Be, ke, Ge, He, Xe, qe, ze, We, Ze, Qe, Ke, Je, et, tt, nt, rt, ot, st, it, ut, lt, ct, ft, Tt, pt, Et, at, dt, ht, At, mt, gt, It, St, Nt, Ot, Rt, l, O, I, F, G, ne, Ee, H, Z, z, _e, Pe, Qt, Kt, Jt, en, tn, nn, rn, on, sn;
  const n = be("compose", t), r = t.report || jt(), i = Wn(t.formType) || Yt[1004];
  r.sourceFormat = r.sourceFormat || ((U = e == null ? void 0 : e.metadata) == null ? void 0 : U.sourceFormat) || "3.6", r.targetFormat = "2.6", r.formType = i.formType;
  const o = Co(), c = _(o, S.property);
  T(_(o, S.report), "@AppraisalFormType", i.formTypeCode), T(_(o, S.report), "@AppraiserAdditionalFileIdentifier", (te = e == null ? void 0 : e.metadata) == null ? void 0 : te.appraisalId), T(_(o, S.report), "@AppraiserReportSignedDate", (de = e == null ? void 0 : e.metadata) == null ? void 0 : de.reportDate), T(_(o, "REPORT/FORM"), "@AppraisalReportContentName", i.reportContentName), T(_(o, S.lender), "@_UnparsedName", (b = e == null ? void 0 : e.assignment) == null ? void 0 : b.lenderName), T(_(o, S.lender), "@AppraisalFormsUnparsedAddress", (J = e == null ? void 0 : e.assignment) == null ? void 0 : J.lenderAddress), T(_(o, S.amc), "@GSEManagementCompanyName", (oe = e == null ? void 0 : e.assignment) == null ? void 0 : oe.amcName);
  const u = _(o, S.appraiser);
  T(u, "@_Name", (se = (ce = e == null ? void 0 : e.assignment) == null ? void 0 : ce.appraiser) == null ? void 0 : se.name);
  const s = _(o, S.appraiserLicense);
  T(s, "@_Type", ((Ne = (Se = e == null ? void 0 : e.assignment) == null ? void 0 : Se.appraiser) == null ? void 0 : Ne.licenseType) || "License"), T(s, "@_Identifier", (he = (fe = e == null ? void 0 : e.assignment) == null ? void 0 : fe.appraiser) == null ? void 0 : he.licenseId), T(s, "@_State", (Oe = (me = e == null ? void 0 : e.assignment) == null ? void 0 : me.appraiser) == null ? void 0 : Oe.state), (Array.isArray((Re = e == null ? void 0 : e.assignment) == null ? void 0 : Re.borrowerNames) ? e.assignment.borrowerNames : []).forEach((E, k) => {
    T(_(o, k === 0 ? S.borrowerName : `${S.borrowerName}[${k}]`), "@GSEBorrowerName", E);
  }), T(c, "@_StreetAddress", ($e = (Fe = e == null ? void 0 : e.subject) == null ? void 0 : Fe.address) == null ? void 0 : $e.street), T(c, "@_StreetAddress2", (Ye = (je = e == null ? void 0 : e.subject) == null ? void 0 : je.address) == null ? void 0 : Ye.unit), T(c, "@_City", (Ve = (ve = e == null ? void 0 : e.subject) == null ? void 0 : ve.address) == null ? void 0 : Ve.city), T(c, "@_State", (Be = (xe = e == null ? void 0 : e.subject) == null ? void 0 : xe.address) == null ? void 0 : Be.state), T(c, "@_PostalCode", (Ge = (ke = e == null ? void 0 : e.subject) == null ? void 0 : ke.address) == null ? void 0 : Ge.zip), T(c, "@_County", (Xe = (He = e == null ? void 0 : e.subject) == null ? void 0 : He.address) == null ? void 0 : Xe.county), T(_(o, S.legalDescription), "@_TextDescription", (qe = e == null ? void 0 : e.subject) == null ? void 0 : qe.legalDescription), T(_(o, S.parcel), "@GSEAssessorsParcelIdentifier", (ze = e == null ? void 0 : e.subject) == null ? void 0 : ze.parcelId);
  const d = (i.propertyTypeMap36 || zn)[(We = e == null ? void 0 : e.subject) == null ? void 0 : We.propertyType];
  if (d) {
    const E = _(o, Xt);
    E.attrs.GSE_PropertyType = d, e.subject.propertyType === "PUD" && (E.attrs.GSE_PUDIndicator = "Y");
  }
  const p = ((Ze = e == null ? void 0 : e.subject) == null ? void 0 : Ze.condo) || {};
  if ([p.projectName, p.hoaDues, p.hoaPeriod, p.unitsInProject, p.projectPhase].some(
    (E) => E != null && E !== ""
  )) {
    const E = _(c, "PROJECT");
    T(E, "@_Name", p.projectName), V(E, "@_HomeownersAssociationDuesAmount", p.hoaDues), T(E, "@_HomeownersAssociationDuesPeriodType", p.hoaPeriod), V(E, "@_ProjectDwellingUnitCount", p.unitsInProject), T(E, "@_ProjectPhaseIdentifier", p.projectPhase);
  }
  if (i.formType === "1025" && (V(c, "@_UnitCount", (Qe = e == null ? void 0 : e.subject) == null ? void 0 : Qe.unitCount), (Array.isArray((Ke = e == null ? void 0 : e.subject) == null ? void 0 : Ke.rentSchedule) ? e.subject.rentSchedule : []).forEach((k, ie) => {
    const Ce = _(o, `PROPERTY/RENT_SCHEDULE/RENT_SCHEDULE_UNIT[${ie}]`);
    T(Ce, "@_UnitIdentifier", k == null ? void 0 : k.unit), V(Ce, "@_MonthlyRentAmount", k == null ? void 0 : k.monthlyRent), T(Ce, "@_LeaseTerm", k == null ? void 0 : k.leaseTerm);
  })), i.formType === "1004C") {
    const E = _(c, "MANUFACTURED_HOME");
    T(E, "@_HUDTagIdentifier", (et = (Je = e == null ? void 0 : e.subject) == null ? void 0 : Je.manufactured) == null ? void 0 : et.hudTag), T(E, "@_SerialNumber", (nt = (tt = e == null ? void 0 : e.subject) == null ? void 0 : tt.manufactured) == null ? void 0 : nt.serialNumber), T(E, "@_TitleNumber", (ot = (rt = e == null ? void 0 : e.subject) == null ? void 0 : rt.manufactured) == null ? void 0 : ot.titleNumber), T(E, "@_FoundationType", (it = (st = e == null ? void 0 : e.subject) == null ? void 0 : st.manufactured) == null ? void 0 : it.foundationType);
  }
  if (i.formType === "1004MC") {
    const E = _(c, "NEIGHBORHOOD/MARKET_CONDITIONS");
    V(E, "@_Months", (lt = (ut = e == null ? void 0 : e.neighborhood) == null ? void 0 : ut.marketTrend) == null ? void 0 : lt.months), V(E, "@_MedianSalePriceAmount", (ft = (ct = e == null ? void 0 : e.neighborhood) == null ? void 0 : ct.marketTrend) == null ? void 0 : ft.medianSalePrice), V(E, "@_DaysOnMarketCount", (pt = (Tt = e == null ? void 0 : e.neighborhood) == null ? void 0 : Tt.marketTrend) == null ? void 0 : pt.daysOnMarket), V(E, "@_SupplyMonthsCount", (at = (Et = e == null ? void 0 : e.neighborhood) == null ? void 0 : Et.marketTrend) == null ? void 0 : at.supplyMonths);
  }
  const M = _(o, S.salesContract);
  V(M, "@_Amount", (ht = (dt = e == null ? void 0 : e.assignment) == null ? void 0 : dt.contract) == null ? void 0 : ht.salePrice), T(M, "@_Date", (mt = (At = e == null ? void 0 : e.assignment) == null ? void 0 : At.contract) == null ? void 0 : mt.contractDate), ((It = (gt = e == null ? void 0 : e.assignment) == null ? void 0 : gt.contract) == null ? void 0 : It.isArmLength) !== null && ((Nt = (St = e == null ? void 0 : e.assignment) == null ? void 0 : St.contract) == null ? void 0 : Nt.isArmLength) !== void 0 && T(M, "@_ArmsLengthIndicator", e.assignment.contract.isArmLength ? "Y" : "N");
  const j = _(o, S.site);
  T(j, "@_AreaDescription", ((Ot = e == null ? void 0 : e.site) == null ? void 0 : Ot.areaDescription) || ((Rt = e == null ? void 0 : e.site) == null ? void 0 : Rt.areaSqFt)), T(j, "@_ZoningClassificationIdentifier", (l = e == null ? void 0 : e.site) == null ? void 0 : l.zoningCode), T(j, "@_ZoningComplianceType", (O = e == null ? void 0 : e.site) == null ? void 0 : O.zoningCompliance);
  const R = _(o, S.neighborhood);
  T(R, "@_Name", (I = e == null ? void 0 : e.neighborhood) == null ? void 0 : I.name), T(R, "@PropertyNeighborhoodLocationType", (F = e == null ? void 0 : e.neighborhood) == null ? void 0 : F.locationType), T(
    R,
    "@_BuiltupRangeType",
    Ao[(G = e == null ? void 0 : e.neighborhood) == null ? void 0 : G.builtUp] || ((ne = e == null ? void 0 : e.neighborhood) == null ? void 0 : ne.builtUp)
  ), T(R, "@_PropertyValueTrendType", (Ee = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ee.propertyValuesTrend);
  const P = (Array.isArray((H = e == null ? void 0 : e.improvements) == null ? void 0 : H.structures) ? e.improvements.structures : [])[0] || null, v = _(o, S.structure);
  V(v, "@PropertyStructureBuiltYear", P == null ? void 0 : P.yearBuilt), V(v, "@GrossLivingAreaSquareFeetCount", P == null ? void 0 : P.glaSqFt), V(v, "@TotalRoomCount", P == null ? void 0 : P.totalRooms), V(v, "@TotalBedroomCount", P == null ? void 0 : P.bedrooms), T(v, "@TotalBathroomCount", So(P == null ? void 0 : P.bathrooms));
  const C = _(o, S.salesComparison);
  V(
    C,
    "@ValueIndicatedBySalesComparisonApproachAmount",
    (Z = e == null ? void 0 : e.reconciliation) == null ? void 0 : Z.salesComparisonValue
  );
  const le = _(o, `${S.comparableSale}[0]`);
  le.attrs.PropertySequenceIdentifier = "0";
  const Q = _(le, Ae);
  T(Q, "@GSEOverallConditionType", (z = e == null ? void 0 : e.improvements) == null ? void 0 : z.overallCondition), T(Q, "@GSEQualityOfConstructionRatingType", (_e = e == null ? void 0 : e.improvements) == null ? void 0 : _e.overallQuality), (Array.isArray((Pe = e == null ? void 0 : e.salesComparison) == null ? void 0 : Pe.comparables) ? e.salesComparison.comparables : []).forEach((E, k) => {
    var un, ln, cn, fn;
    const ie = _(o, `${S.comparableSale}[${k + 1}]`);
    ie.attrs.PropertySequenceIdentifier = String((E == null ? void 0 : E.index) || k + 1), V(ie, "@PropertySalesAmount", E == null ? void 0 : E.salePrice), V(ie, "@SalePriceTotalAdjustmentAmount", E == null ? void 0 : E.netAdjustment), V(ie, "@AdjustedSalesPriceAmount", E == null ? void 0 : E.adjustedSalePrice);
    const Ce = _(ie, "ADDRESS");
    Ce.attrs._StreetAddress = ((un = E == null ? void 0 : E.address) == null ? void 0 : un.street) || "", Ce.attrs._City = ((ln = E == null ? void 0 : E.address) == null ? void 0 : ln.city) || "", Ce.attrs._State = ((cn = E == null ? void 0 : E.address) == null ? void 0 : cn.state) || "", Ce.attrs._PostalCode = ((fn = E == null ? void 0 : E.address) == null ? void 0 : fn.zip) || "", V(_(ie, "STRUCTURE"), "@GrossLivingAreaSquareFeetCount", E == null ? void 0 : E.glaSqFt);
    const ge = _(ie, Ae);
    if (T(ge, "@GSEOverallConditionType", E == null ? void 0 : E.condition), T(ge, "@GSEQualityOfConstructionRatingType", E == null ? void 0 : E.quality), T(ge, "@GSESaleType", E == null ? void 0 : E.saleType), V(ge, "@GSEBedroomCount", E == null ? void 0 : E.bedrooms), (E == null ? void 0 : E.bathrooms) !== null && (E == null ? void 0 : E.bathrooms) !== void 0 && E.bathrooms !== "") {
      const Tn = Math.floor(Number(E.bathrooms)), pn = Number(E.bathrooms) - Tn >= 0.5 ? 1 : 0;
      T(ge, "@GSEFullBathroomCount", String(Tn)), pn && T(ge, "@GSEHalfBathroomCount", String(pn));
    }
    V(ge, "@GSEYearBuilt", E == null ? void 0 : E.yearBuilt), V(ge, "@GSELotSizeArea", E == null ? void 0 : E.lotSizeSqFt), V(ge, "@GSEGarageCarportCount", E == null ? void 0 : E.garageSpaces), V(ge, "@GSEBasementFinishedArea", E == null ? void 0 : E.basementFinishedSqFt), T(_(ie, Hn), "@GSEViewType", E == null ? void 0 : E.view), T(_(ie, Xn), "@GSELocationType", E == null ? void 0 : E.location), T(_(ie, Po), "@GSEShortDateDescription", No(E == null ? void 0 : E.saleDate));
  }), V(_(o, S.costAnalysis), "@ValueIndicatedByCostApproachAmount", (Qt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Qt.costApproachValue), V(
    _(o, S.incomeAnalysis),
    "@ValueIndicatedByIncomeApproachAmount",
    (Kt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Kt.incomeApproachValue
  ), V(_(o, S.valuation), "@PropertyAppraisedValueAmount", (Jt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Jt.indicatedValue), T(_(o, S.valuation), "@AppraisalEffectiveDate", (en = e == null ? void 0 : e.metadata) == null ? void 0 : en.effectiveDate), T(_(o, S.reconciliation), "@_SummaryComment", (tn = e == null ? void 0 : e.reconciliation) == null ? void 0 : tn.finalComments);
  const pe = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).find(
    (E) => (E == null ? void 0 : E.title) === i.addendumType
  ), g = _o(e, i), h = g.map((E) => Gn(E.entries)).filter(Boolean).join(`
`), N = [(pe == null ? void 0 : pe.text) || "", h].filter(Boolean);
  if (N.length)
    if (t.spilloverToAddendum !== !1) {
      const E = _(o, S.propertyAnalysis);
      E.attrs._Type = i.addendumType, E.attrs._Comment = N.join(`
`);
      for (const k of g)
        Bn(r, {
          sourcePaths: k.sourcePaths,
          targetPath: i.addendumCommentPath,
          strategy: "addendum",
          note: k.note
        });
      g.length && Ft(r, `Spilled ${g.length} field group(s) into the 1004 Additional Features comment.`);
    } else
      for (const E of g)
        for (const k of E.entries)
          Ht(r, {
            sourcePath: k.path,
            reason: "No UAD 2.6 representation and spillover disabled",
            value: k.value
          });
  let K = 0;
  for (const E of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    (E == null ? void 0 : E.format) !== "2.6" || !E.path || T(o, E.path, E.value) && (K += 1);
  K && Ft(r, `Restored ${K} unmapped 2.6 field(s) at their original paths.`);
  const m = Array.isArray(t.attachments) ? t.attachments : [];
  m.forEach((E, k) => {
    if (!(E != null && E.placeholder)) return;
    const ie = _(
      o,
      k === 0 ? "REPORT/EMBEDDED_FILE/DOCUMENT" : `REPORT/EMBEDDED_FILE/DOCUMENT[${k}]`
    );
    E.mimeType && (ie.attrs.MIMETypeIdentifier = E.mimeType), ie.text = E.placeholder;
  }), (rn = (nn = e == null ? void 0 : e.subject) == null ? void 0 : nn.address) != null && rn.street || bt(r, { targetPath: "subject.address.street" }), (((on = e == null ? void 0 : e.reconciliation) == null ? void 0 : on.indicatedValue) === null || ((sn = e == null ? void 0 : e.reconciliation) == null ? void 0 : sn.indicatedValue) === void 0) && bt(r, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const B = Vn(jn(o), m);
  return kn(r), n.info(`UAD 2.6 composed: ${r.message}`), r.combined.length && n.debug(`spilled: ${r.combined.map((E) => E.sourcePaths.join(", ")).join(" | ")}`), { xml: B, report: r };
}
function yt(e) {
  if (Array.isArray(e)) return e.map(yt);
  if (e !== null && typeof e == "object") {
    const t = {};
    for (const [n, r] of Object.entries(e)) t[n] = yt(r);
    return t;
  }
  return e;
}
function Ut(e) {
  return e !== null && typeof e == "object" && !Array.isArray(e);
}
function Zt(e, t) {
  if (!Ut(t)) return t === void 0 ? yt(e) : t;
  const n = Ut(e) ? yt(e) : {};
  for (const [r, i] of Object.entries(t))
    n[r] = Ut(i) && Ut(n[r]) ? Zt(n[r], i) : yt(i);
  return n;
}
function Lo() {
  return {
    metadata: {
      sourceFormat: "3.6",
      appraisalId: "",
      formType: "URAR",
      effectiveDate: "",
      reportDate: ""
    },
    assignment: {
      lenderName: "",
      lenderAddress: "",
      amcName: "",
      borrowerNames: [],
      appraiser: { name: "", licenseId: "", licenseType: "", state: "", companyName: "" },
      contract: { salePrice: null, contractDate: "", isArmLength: null, concessionAmount: null }
    },
    subject: {
      address: { street: "", unit: "", city: "", state: "", zip: "", county: "" },
      legalDescription: "",
      parcelId: "",
      // 'SingleFamily' | 'Condo' | 'Cooperative' | 'PUD' | 'MultiFamily' | 'ManufacturedHome'
      propertyType: "",
      unitCount: null,
      condo: { projectName: "", hoaDues: null, hoaPeriod: "", unitsInProject: null, projectPhase: "" },
      manufactured: { hudTag: "", serialNumber: "", titleNumber: "", foundationType: "" },
      rentSchedule: []
    },
    site: {
      areaSqFt: null,
      areaDescription: "",
      zoningCode: "",
      zoningCompliance: ""
    },
    neighborhood: {
      name: "",
      locationType: "",
      builtUp: "",
      propertyValuesTrend: "",
      marketTrend: {
        months: null,
        medianSalePrice: null,
        daysOnMarket: null,
        supplyMonths: null,
        activeListings: null,
        totalSales: null
      }
    },
    improvements: {
      overallQuality: "",
      overallCondition: "",
      structures: []
    },
    salesComparison: {
      comments: "",
      comparables: []
    },
    reconciliation: {
      indicatedValue: null,
      salesComparisonValue: null,
      costApproachValue: null,
      incomeApproachValue: null,
      asIsCondition: "",
      finalComments: ""
    },
    addenda: [],
    relationships: [],
    unmappedFields: []
  };
}
function Mo() {
  return {
    index: null,
    address: { street: "", city: "", state: "", zip: "" },
    salePrice: null,
    saleDate: "",
    saleType: "",
    dataSource: "",
    verificationSource: "",
    glaSqFt: null,
    bedrooms: null,
    bathrooms: null,
    yearBuilt: null,
    lotSizeSqFt: null,
    garageSpaces: null,
    basementFinishedSqFt: null,
    view: "",
    location: "",
    condition: "",
    quality: "",
    netAdjustment: null,
    adjustedSalePrice: null,
    proximityMiles: null,
    weight: null
  };
}
function Zn(e = {}) {
  return Zt(Mo(), e);
}
function Qn(e = {}) {
  return Zt(Lo(), e);
}
const Uo = /^([^[\]]+)(?:\[(\d+)\])?$/;
function Do(e, t) {
  if (!e || !e.children) return null;
  const n = Uo.exec(t);
  if (!n) return null;
  const r = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((i) => i.name === n[1])[r] || null;
}
function X(e, t, n, r) {
  const { segments: i, attribute: o } = $t(t);
  let c = e;
  const u = [];
  for (const s of i) {
    if (c = Do(c, s), !c) return "";
    u.push(c);
  }
  if (o) {
    for (const f of u.slice(0, -1)) n.add(f);
    const s = r.get(c) || /* @__PURE__ */ new Set();
    return s.add(o), r.set(c, s), w(c, o);
  }
  for (const s of u) n.add(s);
  return Mt(c);
}
function Y(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function wo(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function Ue(e, t, n, r) {
  for (const i of t) {
    const o = X(e, i, n, r);
    if (o) return o;
  }
  return "";
}
function bo(e, t = {}) {
  const n = be("parse", t), { xml: r, attachments: i } = Yn(e, t), { root: o } = Fn(r);
  if (o.name !== "VALUATION_RESPONSE")
    throw new Error(`uad.js: expected a UAD 2.6 VALUATION_RESPONSE root, found <${o.name}>.`);
  const c = jt({ sourceFormat: "2.6" }), u = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Map(), f = (g) => X(o, g, u, s), A = f(`${S.report}@AppraisalFormType`), d = Ro(A) || Yt[1004], p = Qn({ metadata: { sourceFormat: "2.6", formType: d.formType } });
  A && A !== d.formTypeCode && (p.metadata.sourceFormCode = A, c.notes.push(`Source declares AppraisalFormType "${A}"; parsed with the ${d.formType} adapter.`)), f("REPORT/FORM@AppraisalReportContentName"), p.metadata.appraisalId = f(`${S.report}@AppraiserAdditionalFileIdentifier`), p.metadata.reportDate = f(`${S.report}@AppraiserReportSignedDate`), p.metadata.effectiveDate = f(`${S.valuation}@AppraisalEffectiveDate`), p.assignment.lenderName = f(`${S.lender}@_UnparsedName`), p.assignment.lenderAddress = f(`${S.lender}@AppraisalFormsUnparsedAddress`), p.assignment.amcName = f(`${S.amc}@GSEManagementCompanyName`), p.assignment.appraiser.name = f(`${S.appraiser}@_Name`), p.assignment.appraiser.licenseId = f(`${S.appraiserLicense}@_Identifier`), p.assignment.appraiser.licenseType = f(`${S.appraiserLicense}@_Type`), p.assignment.appraiser.state = f(`${S.appraiserLicense}@_State`);
  const D = f(`${S.borrowerName}@GSEBorrowerName`);
  D && p.assignment.borrowerNames.push(D), p.subject.address.street = f(`${S.property}@_StreetAddress`), p.subject.address.unit = f(`${S.property}@_StreetAddress2`), p.subject.address.city = f(`${S.property}@_City`), p.subject.address.state = f(`${S.property}@_State`), p.subject.address.zip = f(`${S.property}@_PostalCode`), p.subject.address.county = f(`${S.property}@_County`), f(`${S.legalDescription}@_Type`), f(`${S.legalDescription}@_TypeOtherDescription`), p.subject.legalDescription = f(`${S.legalDescription}@_TextDescription`), p.subject.parcelId = f(`${S.parcel}@GSEAssessorsParcelIdentifier`);
  const M = f(`${Xt}@GSE_PropertyType`), j = d.propertyTypeMap26 || qn;
  p.subject.propertyType = j[M] || M, !p.subject.propertyType && f(`${Xt}@GSE_PUDIndicator`) === "Y" && (p.subject.propertyType = "PUD");
  const R = $($(o, "PROPERTY"), "PROJECT");
  R && (p.subject.condo.projectName = X(R, "@_Name", u, s), p.subject.condo.hoaDues = Y(
    X(R, "@_HomeownersAssociationDuesAmount", u, s)
  ), p.subject.condo.hoaPeriod = X(R, "@_HomeownersAssociationDuesPeriodType", u, s), p.subject.condo.unitsInProject = Y(
    X(R, "@_ProjectDwellingUnitCount", u, s)
  ), p.subject.condo.projectPhase = X(R, "@_ProjectPhaseIdentifier", u, s)), p.assignment.contract.salePrice = Y(f(`${S.salesContract}@_Amount`)), p.assignment.contract.contractDate = f(`${S.salesContract}@_Date`), p.assignment.contract.isArmLength = wo(f(`${S.salesContract}@_ArmsLengthIndicator`)), p.site.areaDescription = f(`${S.site}@_AreaDescription`), p.site.areaSqFt = Y(p.site.areaDescription), p.site.zoningCode = f(`${S.site}@_ZoningClassificationIdentifier`), p.site.zoningCompliance = f(`${S.site}@_ZoningComplianceType`), p.neighborhood.name = f(`${S.neighborhood}@_Name`), p.neighborhood.locationType = f(`${S.neighborhood}@PropertyNeighborhoodLocationType`), p.neighborhood.builtUp = mo[f(`${S.neighborhood}@_BuiltupRangeType`)] || "", p.neighborhood.propertyValuesTrend = f(`${S.neighborhood}@_PropertyValueTrendType`);
  const P = $($(o, "PROPERTY"), "STRUCTURE"), v = Dt(o, "COMPARABLE_SALE").find(
    (g) => w(g, "PropertySequenceIdentifier") === "0"
  );
  v && u.add(v);
  const C = [
    `${Ae}@GSEOverallConditionType`,
    "COMPARISON_DETAIL@GSEOverallConditionType"
  ], le = [
    `${Ae}@GSEQualityOfConstructionRatingType`,
    "COMPARISON_DETAIL@GSEQualityOfConstructionRatingType"
  ], Q = v ? Ue(v, C, u, s) : "", ae = v ? Ue(v, le, u, s) : "";
  p.improvements.overallQuality = ae, p.improvements.overallCondition = Q, p.improvements.structures.push({
    structureType: "PrimaryDwelling",
    yearBuilt: Y(X(P, "@PropertyStructureBuiltYear", u, s)),
    glaSqFt: Y(X(P, "@GrossLivingAreaSquareFeetCount", u, s)),
    totalRooms: Y(X(P, "@TotalRoomCount", u, s)),
    bedrooms: Y(X(P, "@TotalBedroomCount", u, s)),
    bathrooms: Io(X(P, "@TotalBathroomCount", u, s)),
    conditionRating: Q,
    qualityRating: ae,
    defects: []
  });
  for (const g of Dt(o, "COMPARABLE_SALE")) {
    const h = w(g, "PropertySequenceIdentifier");
    if (!h || h === "0") continue;
    const N = $(g, "ADDRESS");
    N && u.add(N);
    const K = Y(
      X(g, `${Ae}@GSEFullBathroomCount`, u, s)
    ), m = Y(
      X(g, `${Ae}@GSEHalfBathroomCount`, u, s)
    );
    p.salesComparison.comparables.push(Zn({
      index: Number(h),
      address: {
        street: w(N, "_StreetAddress"),
        city: w(N, "_City"),
        state: w(N, "_State"),
        zip: w(N, "_PostalCode")
      },
      salePrice: Y(w(g, "PropertySalesAmount")),
      saleDate: Oo(
        Ue(
          g,
          [
            "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription",
            "COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription"
          ],
          u,
          s
        )
      ),
      glaSqFt: Y(X(g, "STRUCTURE@GrossLivingAreaSquareFeetCount", u, s)),
      condition: Ue(g, C, u, s),
      quality: Ue(g, le, u, s),
      netAdjustment: Y(w(g, "SalePriceTotalAdjustmentAmount")),
      adjustedSalePrice: Y(w(g, "AdjustedSalesPriceAmount")),
      saleType: X(g, `${Ae}@GSESaleType`, u, s),
      bedrooms: Y(
        X(g, `${Ae}@GSEBedroomCount`, u, s)
      ),
      bathrooms: K === null && m === null ? null : (K || 0) + (m || 0) * 0.5,
      yearBuilt: Y(
        X(g, `${Ae}@GSEYearBuilt`, u, s)
      ),
      lotSizeSqFt: Y(
        X(g, `${Ae}@GSELotSizeArea`, u, s)
      ),
      garageSpaces: Y(
        X(g, `${Ae}@GSEGarageCarportCount`, u, s)
      ),
      basementFinishedSqFt: Y(
        X(g, `${Ae}@GSEBasementFinishedArea`, u, s)
      ),
      view: X(g, `${Hn}@GSEViewType`, u, s),
      location: X(g, `${Xn}@GSELocationType`, u, s),
      proximityMiles: null,
      weight: ""
    })), u.add(g);
  }
  p.reconciliation.salesComparisonValue = Y(
    f(`${S.salesComparison}@ValueIndicatedBySalesComparisonApproachAmount`)
  ), p.reconciliation.costApproachValue = Y(
    f(`${S.costAnalysis}@ValueIndicatedByCostApproachAmount`)
  ), p.reconciliation.incomeApproachValue = Y(
    f(`${S.incomeAnalysis}@ValueIndicatedByIncomeApproachAmount`)
  ), p.reconciliation.indicatedValue = Y(f(`${S.valuation}@PropertyAppraisedValueAmount`)), p.reconciliation.finalComments = Ue(
    o,
    [`${S.reconciliation}@_SummaryComment`],
    u,
    s
  ), f("PROPERTY/PROPERTY_ANALYSIS@_Type");
  const pe = f(d.addendumCommentPath);
  if (pe && p.addenda.push({ title: d.addendumType, text: pe }), d.formType === "1025") {
    p.subject.unitCount = Y(f("PROPERTY@_UnitCount"));
    for (const g of Dt(o, "RENT_SCHEDULE_UNIT")) {
      const h = w(g, "_UnitIdentifier"), N = Y(w(g, "_MonthlyRentAmount")), K = w(g, "_LeaseTerm");
      (h || N !== null || K) && p.subject.rentSchedule.push({ unit: h, monthlyRent: N, leaseTerm: K }), u.add(g);
    }
  }
  if (d.formType === "1004C") {
    const g = $($(o, "PROPERTY"), "MANUFACTURED_HOME");
    g && (p.subject.manufactured.hudTag = w(g, "_HUDTagIdentifier"), p.subject.manufactured.serialNumber = w(g, "_SerialNumber"), p.subject.manufactured.titleNumber = w(g, "_TitleNumber"), p.subject.manufactured.foundationType = w(g, "_FoundationType"), u.add(g));
  }
  if (d.formType === "1004MC") {
    const g = $($($(o, "PROPERTY"), "NEIGHBORHOOD"), "MARKET_CONDITIONS");
    g && (p.neighborhood.marketTrend.months = Y(w(g, "_Months")), p.neighborhood.marketTrend.medianSalePrice = Y(w(g, "_MedianSalePriceAmount")), p.neighborhood.marketTrend.daysOnMarket = Y(w(g, "_DaysOnMarketCount")), p.neighborhood.marketTrend.supplyMonths = Y(w(g, "_SupplyMonthsCount")), u.add(g));
  }
  return p.unmappedFields = vn(o, u, {
    format: "2.6",
    consumedAttributes: s,
    excludeAttribute: (g) => g === "xmlns" || g.startsWith("xmlns:") || g.startsWith("xlink:")
  }), c.notes.push(
    "UAD 2.6 Form 1004 v1.0 maps the primary grid columns. Comparable rows are taken as fully mapped, so other grid columns are not carried into the model."
  ), c.formType = p.metadata.formType, c.message = `Parsed UAD 2.6 (${p.metadata.formType}): ${p.improvements.structures.length} structure(s), ${p.salesComparison.comparables.length} comparable(s), ${p.unmappedFields.length} unmapped field(s), ${i.length} attachment(s).`, n.info(c.message), p.unmappedFields.length && n.debug(`unmapped paths: ${p.unmappedFields.map((g) => g.path).join(", ")}`), {
    sourceFormat: "2.6",
    formType: p.metadata.formType,
    data: p,
    attachments: i,
    report: c
  };
}
const Fo = /^([^[\]]+)(?:\[(\d+)\])?$/, Nn = "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/VALUATION/VALUATION_RESPONSE/VALUATION_ANALYSES/VALUATION_ANALYSIS";
function Kn(e, t) {
  if (!e || !e.children) return null;
  const n = Fo.exec(t);
  if (!n) return null;
  const r = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((i) => i.name === n[1])[r] || null;
}
function a(e, t, n) {
  const { segments: r, attribute: i } = $t(t);
  let o = e;
  const c = [];
  for (const u of r) {
    if (o = Kn(o, u), !o) return "";
    c.push(o);
  }
  for (const u of c) n.add(u);
  return i ? w(o, i) : Mt(o);
}
function L(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function Vt(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function xt(e, t, n) {
  for (const r of t) {
    const i = a(e, r, n);
    if (i !== "" && i !== null && i !== void 0) return i;
  }
  return "";
}
function On(e, t, n) {
  const { segments: r } = $t(t);
  let i = e;
  const o = [];
  for (const s of r) {
    if (i = Kn(i, s), !i) return null;
    o.push(i);
  }
  for (const s of o) n.add(s);
  const c = L(Mt(i));
  if (c === null) return null;
  const u = w(i, "AreaUnitOfMeasureType") || "";
  return u === "Acres" ? c * 43560 : u === "Hectares" ? c * 107639.104 : u === "SquareMeters" ? c * 10.7639 : c;
}
function $o(e, t) {
  const n = re(e, "CAR_STORAGES");
  let r = null;
  if (n)
    for (const o of Ie(n, "CAR_STORAGE")) {
      const c = $(o, "CAR_STORAGE_DETAIL"), u = q(c, "CarStorageType");
      if (u !== "Garage" && u !== "Carport") continue;
      const s = L(a(o, "CAR_STORAGE_DETAIL/ParkingSpacesCount", t));
      a(o, "CAR_STORAGE_DETAIL/CarStorageType", t), s !== null && (r = (r || 0) + s);
    }
  if (r !== null) return r;
  const i = re(e, "PROPERTY_UNIT");
  return i ? L(a(i, "PROPERTY_UNIT_DETAIL/GarageCarportCount", t)) : null;
}
function jo(e) {
  return e === "xmlns" || e.startsWith("xmlns:") || e.startsWith("xlink:") || e.startsWith("gse:") || e === "MISMOReferenceModelIdentifier";
}
function _t(e, t) {
  return we(e, (r) => r.name === "PARTY").find(
    (r) => we(r, (i) => i.name === "ROLE_DETAIL").some(
      (i) => q(i, "PartyRoleType") === t
    )
  ) || null;
}
function Bt(e) {
  if (!e) return "";
  const t = re(e, "NAME");
  if (!t) return "";
  const n = q(t, "FullName");
  return n || [q(t, "FirstName"), q(t, "MiddleName"), q(t, "LastName")].filter(Boolean).join(" ").trim();
}
function Yo(e, t = {}) {
  const n = be("parse", t), { xml: r, attachments: i } = Yn(e, t), { root: o } = Fn(r), c = jt({ sourceFormat: "3.6" }), u = Qn(), s = /* @__PURE__ */ new Set(), f = re(o, "VALUATION_ANALYSIS") || o, A = re(o, "DEAL") || o;
  u.metadata.sourceFormat = "3.6", u.metadata.formType = "URAR";
  const d = q(
    $($(f, "VALUATION_REPORT"), "VALUATION_REPORT_DETAIL"),
    "ValuationReportContentIdentifier"
  ), p = re(o, "DOCUMENT_CLASS"), D = p ? q(p, "DocumentType") : "", M = {
    AppraisalReport: "URAR",
    ValuationUpdate: "AppraisalUpdate",
    ValuationCompletion: "CompletionReport"
  };
  M[D] && (u.metadata.formType = M[D]), u.metadata.formType !== "URAR" ? c.notes.push(
    `Source document type is "${D}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
  ) : d && !/URAR/i.test(d) && c.notes.push(
    `Source report content is "${d}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
  ), u.metadata.appraisalId = a(f, "VALUATION_REPORT/VALUATION_REPORT_DETAIL/AppraiserFileIdentifier", s), u.metadata.effectiveDate = a(
    f,
    "VALUATION_REPORT/VALUATION_RECONCILIATION/VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/AppraisalReportEffectiveDate",
    s
  ), u.metadata.reportDate = a(
    o,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    s
  );
  const j = _t(A, "Lender");
  if (j) {
    u.assignment.lenderName = q(re(j, "LEGAL_ENTITY_DETAIL"), "FullName");
    const m = re(j, "ADDRESS");
    u.assignment.lenderAddress = m ? [
      q(m, "AddressLineText"),
      q(m, "CityName"),
      q(m, "StateCode"),
      q(m, "PostalCode")
    ].filter(Boolean).join(", ") : "";
  }
  const R = _t(A, "ManagementCompany") || _t(A, "AppraisalManagementCompany");
  R && (u.assignment.amcName = q(re(R, "LEGAL_ENTITY_DETAIL"), "FullName") || Bt(R));
  const P = _t(A, "Appraiser");
  if (P) {
    u.assignment.appraiser.name = Bt(P);
    const m = re(P, "LICENSE_DETAIL");
    m && (u.assignment.appraiser.licenseId = q(m, "LicenseIdentifier"), u.assignment.appraiser.state = q(m, "LicenseIssuingAuthorityStateCode")), u.assignment.appraiser.licenseType = q(re(P, "APPRAISER_LICENSE"), "AppraiserLicenseType"), u.assignment.appraiser.companyName = q(re(P, "APPRAISER_DETAIL"), "AppraiserCompanyName");
  }
  for (const m of ["Borrower", "CoBorrower"]) {
    const B = Bt(_t(A, m));
    B && u.assignment.borrowerNames.push(B);
  }
  const v = Ie($(f, "PROPERTIES"), "PROPERTY"), C = v.find((m) => w(m, "ValuationUseType") === "SubjectProperty") || v[0] || null, le = v.filter((m) => w(m, "ValuationUseType") === "SalesComparable");
  if (!C)
    c.missing.push({ targetPath: "PROPERTIES/PROPERTY[SubjectProperty]", severity: "error" });
  else {
    if (s.add(C), u.subject.address.street = a(C, "ADDRESS/AddressLineText", s), u.subject.address.unit = a(C, "ADDRESS/AddressAdditionalLineText", s), u.subject.address.city = a(C, "ADDRESS/CityName", s), u.subject.address.state = a(C, "ADDRESS/StateCode", s), u.subject.address.zip = a(C, "ADDRESS/PostalCode", s), u.subject.address.county = a(C, "ADDRESS/CountyName", s), u.subject.legalDescription = a(C, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", s), u.subject.parcelId = a(C, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION/ParcelIdentifier", s) || a(C, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION[1]/ParcelIdentifier", s), u.subject.propertyType = a(C, "PROPERTY_DETAIL/PropertyType", s), u.subject.unitCount = L(a(C, "PROPERTY_DETAIL/PropertyUnitCount", s)) ?? L(a(C, "PROPERTY_DETAIL/DwellingCount", s)) ?? L(a(C, "PROPERTY_DETAIL/LivingUnitExcludingADUCount", s)), u.subject.unitCount === null) {
      const b = re(C, "PROPERTY_UNITS"), J = b ? Ie(b, "PROPERTY_UNIT") : [];
      J.length > 1 && (u.subject.unitCount = J.length);
    }
    const m = $(C, "PROJECT");
    m && (u.subject.propertyType || (u.subject.propertyType = "Condo"), u.subject.condo.projectName = a(m, "PROJECT_DETAIL/ProjectName", s), u.subject.condo.unitsInProject = L(a(m, "PROJECT_DETAIL/ProjectDwellingUnitCount", s)), u.subject.condo.hoaDues = L(a(m, "PROJECT_DETAIL/HomeownersAssociationDuesAmount", s)), u.subject.condo.hoaPeriod = a(m, "PROJECT_DETAIL/HomeownersAssociationDuesPeriodType", s), u.subject.condo.projectPhase = a(m, "PROJECT_DETAIL/ProjectPhaseIdentifier", s));
    const B = $(C, "SITE");
    u.site.areaSqFt = On(B, "SITE_SIZE_LAYOUT/LotSizeAreaMeasure", s), u.site.areaDescription = xt(
      B,
      ["SITE_SIZE_LAYOUT/SiteAreaDescription", "SITE_SIZE_LAYOUT/SiteAreaDescriptionType"],
      s
    ), u.site.zoningCode = a(B, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", s), u.site.zoningCompliance = a(B, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", s);
    const U = $(C, "NEIGHBORHOOD");
    u.neighborhood.name = a(U, "NEIGHBORHOOD_DETAIL/NeighborhoodName", s), u.neighborhood.locationType = a(U, "NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", s) || a(U, "NEIGHBORHOOD_DETAIL/NeighborhoodLocationType", s), u.neighborhood.builtUp = a(U, "NEIGHBORHOOD_DETAIL/BuiltUpRangeType", s), u.neighborhood.propertyValuesTrend = a(U, "NEIGHBORHOOD_DETAIL/PropertyValueTrendType", s);
    const te = $(C, "MARKET");
    if (te) {
      const b = $(te, "MARKET_DETAIL");
      u.neighborhood.marketTrend.months = L(
        a(b, "MarketInventoryLookbackMonthsCount", s)
      );
      const J = Ie($(te, "MARKET_INVENTORIES"), "MARKET_INVENTORY");
      let oe = null, ce = null;
      for (const se of J) {
        const Se = q(se, "MarketInventoryType");
        Se === "ActiveListings" ? (oe = L(a(se, "MarketInventoryCount", s)), u.neighborhood.marketTrend.daysOnMarket = L(
          a(se, "MarketInventoryMedianDaysOnMarketCount", s)
        ), a(se, "MarketInventoryType", s)) : Se === "TotalSales" && (ce = L(a(se, "MarketInventoryCount", s)), u.neighborhood.marketTrend.medianSalePrice = L(
          a(se, "MarketInventoryMedianPriceAmount", s)
        ), a(se, "MarketInventoryType", s));
      }
      u.neighborhood.marketTrend.activeListings = oe, u.neighborhood.marketTrend.totalSales = ce, oe !== null && ce !== null && ce > 0 && u.neighborhood.marketTrend.months > 0 && (u.neighborhood.marketTrend.supplyMonths = Math.round(oe / (ce / u.neighborhood.marketTrend.months) * 10) / 10);
    }
    u.improvements.overallQuality = a(C, "PROPERTY_DETAIL/OverallQualityRatingCode", s), u.improvements.overallCondition = a(C, "PROPERTY_DETAIL/OverallConditionRatingCode", s);
    for (const b of Ie($(C, "IMPROVEMENTS"), "IMPROVEMENT")) {
      const J = Vt(a(b, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/AccessoryDwellingUnitIndicator", s)) === !0, oe = a(b, "IMPROVEMENT_DETAIL/ImprovementType", s), ce = L(a(b, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount", s)), se = L(a(b, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount", s));
      let Ne = L(
        xt(
          b,
          [
            "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/RoomCount",
            "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/TotalRoomCount",
            "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/PropertyTotalRoomCount"
          ],
          s
        )
      );
      if (Ne === null) {
        const fe = $($(b, "PROPERTY_UNITS"), "PROPERTY_UNIT"), he = fe ? we(fe, (me) => me.name === "ROOM") : [];
        he.length && (Ne = he.length);
      }
      if (u.improvements.structures.push({
        structureType: J ? "ADU" : oe === "Dwelling" ? "PrimaryDwelling" : oe || "PrimaryDwelling",
        yearBuilt: L(a(b, "IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", s)),
        glaSqFt: L(
          a(b, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", s)
        ),
        totalRooms: Ne,
        bedrooms: L(a(b, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount", s)),
        bathrooms: ce === null && se === null ? null : (ce || 0) + (se || 0) * 0.5,
        conditionRating: a(b, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", s),
        qualityRating: a(b, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", s),
        defects: []
      }), u.improvements.structures.length === 1) {
        const fe = $(b, "MANUFACTURED_HOME");
        fe && (u.subject.propertyType || (u.subject.propertyType = "ManufacturedHome"), u.subject.manufactured.hudTag = a(
          fe,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeHUDTagIdentifier",
          s
        ), u.subject.manufactured.serialNumber = a(
          fe,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeSerialNumberIdentifier",
          s
        ), u.subject.manufactured.titleNumber = a(
          fe,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeTitleIdentifier",
          s
        ), u.subject.manufactured.foundationType = a(
          fe,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeFoundationType",
          s
        ));
        for (const he of Ie($(b, "PROPERTY_UNITS"), "PROPERTY_UNIT")) {
          const me = L(a(he, "PROPERTY_UNIT_DETAIL/MonthlyRentAmount", s)), Oe = a(he, "PROPERTY_UNIT_DETAIL/LeaseTerm", s), Re = a(he, "PROPERTY_UNIT_DETAIL/UnitIdentifier", s);
          (me !== null || Oe || Re) && u.subject.rentSchedule.push({ unit: Re, monthlyRent: me, leaseTerm: Oe });
        }
      }
    }
    const de = u.improvements.structures[0];
    for (const b of we($(C, "PROPERTY_DEFECT"), (J) => J.name === "DEFECT")) {
      const J = Vt(a(b, "DEFECT_DETAIL/DefectItemAffectsSoundnessStructuralIntegrityIndicator", s)), oe = {
        component: a(b, "DEFECT_DETAIL/DefectComponentLabelType", s),
        severity: J === !0 ? "Structural" : "Cosmetic",
        description: a(b, "DEFECT_DETAIL/DefectItemDescription", s),
        costToRepair: L(a(b, "DEFECT_DETAIL/DefectItemEstimatedCostToRepairAmount", s))
      };
      de ? de.defects.push(oe) : u.improvements.structures.push({ structureType: "PrimaryDwelling", defects: [oe] });
    }
    u.assignment.contract.salePrice = L(
      a(C, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractAmount", s)
    ), u.assignment.contract.contractDate = a(
      C,
      "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractDate",
      s
    ), u.assignment.contract.isArmLength = Vt(
      a(C, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/ArmsLengthIndicator", s)
    ), u.assignment.contract.concessionAmount = L(
      a(C, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/TotalSalesConcessionAmount", s)
    );
  }
  const Q = /* @__PURE__ */ new Map();
  le.forEach((m, B) => {
    s.add(m);
    const U = re(m, "PROPERTY_UNIT"), te = U ? L(a(U, "PROPERTY_UNIT_DETAIL/FullBathroomCount", s)) : null, de = U ? L(a(U, "PROPERTY_UNIT_DETAIL/HalfBathroomCount", s)) : null, b = Zn({
      index: L(a(m, "COMPARABLE/COMPARABLE_DETAIL/PropertyOrdinalNumber", s)) ?? B + 1,
      address: {
        street: a(m, "ADDRESS/AddressLineText", s),
        city: a(m, "ADDRESS/CityName", s),
        state: a(m, "ADDRESS/StateCode", s),
        zip: a(m, "ADDRESS/PostalCode", s)
      },
      salePrice: L(
        a(m, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionAmount", s)
      ),
      saleDate: a(m, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferDate", s),
      saleType: a(m, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionType", s),
      glaSqFt: U ? L(a(U, "PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", s)) : null,
      bedrooms: U ? L(a(U, "PROPERTY_UNIT_DETAIL/BedroomCount", s)) : null,
      bathrooms: te === null && de === null ? null : (te || 0) + (de || 0) * 0.5,
      yearBuilt: L(
        a(m, "IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", s)
      ),
      lotSizeSqFt: On(m, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", s),
      garageSpaces: $o(m, s),
      basementFinishedSqFt: U ? L(
        xt(
          U,
          [
            "PROPERTY_UNIT_AREA/UnitStandardBelowGradeFinishedAreaMeasure",
            "PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure"
          ],
          s
        )
      ) : null,
      view: a(m, "SITE/SITE_VIEWS/SITE_VIEW/ViewType", s),
      location: a(m, "COMPARABLE/COMPARABLE_DETAIL/PropertyLocationType", s),
      condition: U ? a(U, "PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", s) : "",
      quality: U ? a(U, "PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", s) : "",
      netAdjustment: L(a(m, "COMPARABLE/COMPARABLE_DETAIL/SalePriceNetTotalAdjustmentAmount", s)),
      adjustedSalePrice: L(a(m, "COMPARABLE/COMPARABLE_DETAIL/AdjustedSalesPriceAmount", s)),
      proximityMiles: L(
        a(m, "COMPARABLE/COMPARABLE_DETAIL/ProximityToSubjectDistanceLinearMeasure", s)
      ),
      weight: a(m, "COMPARABLE/COMPARABLE_DETAIL/ComparableWeightType", s)
    });
    u.salesComparison.comparables.push(b);
    const J = w(m, "xlink:label");
    J && Q.set(J, b);
  });
  const ae = /* @__PURE__ */ new Map(), pe = re(o, "DATA_SOURCES");
  if (pe)
    for (const m of Ie(pe, "DATA_SOURCE")) {
      const B = w(m, "xlink:label");
      B && ae.set(B, {
        node: m,
        type: q(m, "DataSourceType")
      });
    }
  const g = re(o, "RELATIONSHIPS");
  if (g)
    for (const m of Ie(g, "RELATIONSHIP")) {
      if (!(w(m, "xlink:arcrole") || "").endsWith("DATA_SOURCE_IsDataSourceFor_PROPERTY")) continue;
      const U = ae.get(w(m, "xlink:from")), te = Q.get(w(m, "xlink:to"));
      if (!U || !te || !U.type) continue;
      U.type === "ExteriorInspection" || U.type === "PhysicalMeasurement" ? te.verificationSource || (te.verificationSource = U.type) : te.dataSource || (te.dataSource = U.type), s.add(U.node), s.add(m);
    }
  if (g)
    for (const m of Ie(g, "RELATIONSHIP")) {
      const B = w(m, "xlink:arcrole") || "";
      B.endsWith("DATA_SOURCE_IsDataSourceFor_PROPERTY") || (u.relationships.push({
        arcrole: B,
        from: w(m, "xlink:from") || "",
        to: w(m, "xlink:to") || ""
      }), s.add(m));
    }
  const h = $(f, "VALUATION_REPORT"), N = $(h, "APPROACH_TO_VALUE");
  u.salesComparison.comments = a(
    N,
    "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/SalesComparisonCommentDescription",
    s
  ), u.reconciliation.salesComparisonValue = L(
    a(N, "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/ValueIndicatedBySalesComparisonAmount", s)
  ), u.reconciliation.costApproachValue = L(
    a(N, "COST_APPROACH/COST_APPROACH_DETAIL/ValueIndicatedByCostApproachAmount", s)
  ), u.reconciliation.incomeApproachValue = L(
    a(N, "INCOME_APPROACH/INCOME_APPROACH_DETAIL/ValueIndicatedByIncomeApproachAmount", s)
  );
  const K = $(h, "VALUATION_RECONCILIATION");
  u.reconciliation.indicatedValue = L(
    a(K, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/OpinionOfValueAmount", s)
  ), u.reconciliation.asIsCondition = a(
    K,
    "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/PropertyAsIsConditionRatingCode",
    s
  ), u.reconciliation.finalComments = a(
    K,
    "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription",
    s
  );
  for (const m of we(h, (B) => B.name === "VALUATION_COMMENTARY")) {
    s.add(m);
    const B = q(m, "ValuationAnalysisCategoryType") || "General Addendum", U = q(m, "ValuationCommentText");
    u.addenda.push({ title: B, text: U || "" });
  }
  return u.unmappedFields = vn(f, s, {
    format: "3.6",
    excludeAttribute: jo
  }), c.formType = u.metadata.formType, c.message = `Parsed UAD 3.6 (${u.metadata.formType}): ${u.improvements.structures.length} structure(s), ${u.salesComparison.comparables.length} comparable(s), ${u.unmappedFields.length} unmapped field(s), ${i.length} attachment(s).`, n.info(c.message), u.unmappedFields.length && n.debug(`unmapped paths: ${u.unmappedFields.map((m) => m.path).join(", ")}`), {
    sourceFormat: "3.6",
    formType: u.metadata.formType,
    data: u,
    attachments: i,
    report: c
  };
}
const vo = "http://www.mismo.org/residential/2009/schemas", Vo = "http://www.w3.org/1999/xlink", xo = "http://www.datamodelextension.org", Bo = "3.6.0366";
function ko() {
  return ee("MESSAGE", {
    "xmlns:xlink": Vo,
    xmlns: vo,
    "xmlns:gse": xo,
    MISMOReferenceModelIdentifier: Bo
  });
}
function y(e, t) {
  const n = t.split("/");
  let r = e;
  for (const i of n) {
    const o = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(i);
    if (!o) return r;
    const c = o[2] === void 0 ? 0 : Number(o[2]), u = r.children.filter((s) => s.name === o[1]);
    for (; u.length <= c; ) {
      const s = ee(o[1]);
      r.children.push(s), u.push(s);
    }
    r = u[c];
  }
  return r;
}
function x(e, t, n) {
  n == null || n === "" || T(e, t, String(n));
}
function Go(e, t, n) {
  const r = y(e, t);
  for (const [i, o] of Object.entries(n))
    o != null && o !== "" && (r.attrs[i] = String(o));
  return r;
}
function Ho(e, t = {}) {
  var B, U, te, de, b, J, oe, ce, se, Se, Ne, fe, he, me, Oe, Re, Fe, $e, je, Ye, ve, Ve, xe, Be, ke, Ge, He, Xe, qe, ze, We, Ze, Qe, Ke, Je, et, tt, nt, rt, ot, st, it, ut, lt, ct, ft, Tt, pt, Et, at, dt, ht, At, mt, gt, It, St, Nt, Ot, Rt;
  const n = be("compose", t), r = jt({ sourceFormat: ((B = e == null ? void 0 : e.metadata) == null ? void 0 : B.sourceFormat) || "3.6", targetFormat: "3.6" });
  r.formType = t.formType || ((U = e == null ? void 0 : e.metadata) == null ? void 0 : U.formType) || "URAR";
  const i = ko(), o = y(i, Nn), c = Go(o, "PROPERTIES/PROPERTY", { ValuationUseType: "SubjectProperty" });
  if (T(c, "ADDRESS/AddressLineText", (de = (te = e == null ? void 0 : e.subject) == null ? void 0 : te.address) == null ? void 0 : de.street), T(c, "ADDRESS/AddressAdditionalLineText", (J = (b = e == null ? void 0 : e.subject) == null ? void 0 : b.address) == null ? void 0 : J.unit), T(c, "ADDRESS/CityName", (ce = (oe = e == null ? void 0 : e.subject) == null ? void 0 : oe.address) == null ? void 0 : ce.city), T(c, "ADDRESS/StateCode", (Se = (se = e == null ? void 0 : e.subject) == null ? void 0 : se.address) == null ? void 0 : Se.state), T(c, "ADDRESS/PostalCode", (fe = (Ne = e == null ? void 0 : e.subject) == null ? void 0 : Ne.address) == null ? void 0 : fe.zip), T(c, "ADDRESS/CountyName", (me = (he = e == null ? void 0 : e.subject) == null ? void 0 : he.address) == null ? void 0 : me.county), T(c, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", (Oe = e == null ? void 0 : e.subject) == null ? void 0 : Oe.legalDescription), (Re = e == null ? void 0 : e.subject) != null && Re.parcelId) {
    const l = y(c, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION");
    l.attrs.ParcelIdentificationType = "AssessorUnformattedIdentifier", T(l, "ParcelIdentifier", e.subject.parcelId);
  }
  T(c, "PROPERTY_DETAIL/PropertyType", (Fe = e == null ? void 0 : e.subject) == null ? void 0 : Fe.propertyType), x(c, "PROPERTY_DETAIL/PropertyUnitCount", ($e = e == null ? void 0 : e.subject) == null ? void 0 : $e.unitCount);
  const u = ((je = e == null ? void 0 : e.subject) == null ? void 0 : je.condo) || {};
  if ([u.projectName, u.hoaDues, u.hoaPeriod, u.unitsInProject, u.projectPhase].some(
    (l) => l != null && l !== ""
  )) {
    const l = y(c, "PROJECT/PROJECT_DETAIL");
    T(l, "ProjectName", u.projectName), x(l, "ProjectDwellingUnitCount", u.unitsInProject), x(l, "HomeownersAssociationDuesAmount", u.hoaDues), T(l, "HomeownersAssociationDuesPeriodType", u.hoaPeriod), T(l, "ProjectPhaseIdentifier", u.projectPhase);
  }
  x(c, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", (Ye = e == null ? void 0 : e.site) == null ? void 0 : Ye.areaSqFt), T(c, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", (ve = e == null ? void 0 : e.site) == null ? void 0 : ve.zoningCode), T(c, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", (Ve = e == null ? void 0 : e.site) == null ? void 0 : Ve.zoningCompliance), T(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/NeighborhoodName", (xe = e == null ? void 0 : e.neighborhood) == null ? void 0 : xe.name), T(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", (Be = e == null ? void 0 : e.neighborhood) == null ? void 0 : Be.locationType), T(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/BuiltUpRangeType", (ke = e == null ? void 0 : e.neighborhood) == null ? void 0 : ke.builtUp), T(
    c,
    "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyValueTrendType",
    (Ge = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ge.propertyValuesTrend
  );
  const f = ((He = e == null ? void 0 : e.neighborhood) == null ? void 0 : He.marketTrend) || {};
  f.months !== null && f.months !== void 0 && x(c, "MARKET/MARKET_DETAIL/MarketInventoryLookbackMonthsCount", f.months), T(c, "PROPERTY_DETAIL/OverallQualityRatingCode", (Xe = e == null ? void 0 : e.improvements) == null ? void 0 : Xe.overallQuality), T(c, "PROPERTY_DETAIL/OverallConditionRatingCode", (qe = e == null ? void 0 : e.improvements) == null ? void 0 : qe.overallCondition);
  const A = Array.isArray((ze = e == null ? void 0 : e.improvements) == null ? void 0 : ze.structures) ? e.improvements.structures : [];
  if (A.forEach((l, O) => {
    var Ee;
    const I = y(c, `IMPROVEMENTS/IMPROVEMENT[${O}]`), F = y(I, "PROPERTY_UNITS/PROPERTY_UNIT"), G = y(F, "PROPERTY_UNIT_DETAIL"), ne = (l == null ? void 0 : l.structureType) === "ADU";
    if (T(
      y(I, "IMPROVEMENT_DETAIL"),
      "ImprovementType",
      ne || (l == null ? void 0 : l.structureType) === "PrimaryDwelling" ? "Dwelling" : l == null ? void 0 : l.structureType
    ), T(y(I, "IMPROVEMENT_DETAIL"), "PropertyStructureBuiltYear", l == null ? void 0 : l.yearBuilt), x(F, "PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", l == null ? void 0 : l.glaSqFt), T(G, "AccessoryDwellingUnitIndicator", String(ne)), T(G, "BedroomCount", l == null ? void 0 : l.bedrooms), T(G, "RoomCount", l == null ? void 0 : l.totalRooms), T(G, "InteriorConditionRatingCode", l == null ? void 0 : l.conditionRating), T(G, "InteriorQualityRatingCode", l == null ? void 0 : l.qualityRating), (l == null ? void 0 : l.bathrooms) !== null && (l == null ? void 0 : l.bathrooms) !== void 0 && l.bathrooms !== "") {
      const H = Math.floor(Number(l.bathrooms)), Z = Number(l.bathrooms) - H >= 0.5 ? 1 : 0;
      T(G, "FullBathroomCount", String(H)), Z && T(G, "HalfBathroomCount", String(Z));
    }
    if (O === 0) {
      const H = ((Ee = e == null ? void 0 : e.subject) == null ? void 0 : Ee.manufactured) || {};
      if ([
        H.hudTag,
        H.serialNumber,
        H.titleNumber,
        H.foundationType
      ].some((z) => z != null && z !== "")) {
        const z = y(I, "MANUFACTURED_HOME/MANUFACTURED_HOME_DETAIL");
        T(z, "ManufacturedHomeHUDTagIdentifier", H.hudTag), T(z, "ManufacturedHomeSerialNumberIdentifier", H.serialNumber), T(z, "ManufacturedHomeTitleIdentifier", H.titleNumber), T(z, "ManufacturedHomeFoundationType", H.foundationType);
      }
    }
  }), (Array.isArray((We = e == null ? void 0 : e.subject) == null ? void 0 : We.rentSchedule) ? e.subject.rentSchedule : []).forEach((l, O) => {
    const I = y(
      c,
      `IMPROVEMENTS/IMPROVEMENT[0]/PROPERTY_UNITS/PROPERTY_UNIT[${O}]/PROPERTY_UNIT_DETAIL`
    );
    T(I, "UnitIdentifier", l == null ? void 0 : l.unit), x(I, "MonthlyRentAmount", l == null ? void 0 : l.monthlyRent), T(I, "LeaseTerm", l == null ? void 0 : l.leaseTerm);
  }), (((Ze = A[0]) == null ? void 0 : Ze.defects) || []).forEach((l, O) => {
    const I = y(c, `PROPERTY_DEFECT/DEFECTS/DEFECT[${O}]`), F = y(I, "DEFECT_DETAIL");
    T(F, "DefectComponentLabelType", l == null ? void 0 : l.component), T(F, "DefectItemDescription", l == null ? void 0 : l.description), T(F, "DefectItemAffectsSoundnessStructuralIntegrityIndicator", String((l == null ? void 0 : l.severity) === "Structural")), x(F, "DefectItemEstimatedCostToRepairAmount", l == null ? void 0 : l.costToRepair);
  }), ((Ke = (Qe = e == null ? void 0 : e.assignment) == null ? void 0 : Qe.contract) == null ? void 0 : Ke.salePrice) !== null && ((et = (Je = e == null ? void 0 : e.assignment) == null ? void 0 : Je.contract) == null ? void 0 : et.salePrice) !== void 0) {
    const l = y(c, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL");
    T(l, "SalesContractAmount", e.assignment.contract.salePrice), T(l, "SalesContractDate", e.assignment.contract.contractDate), e.assignment.contract.isArmLength !== null && e.assignment.contract.isArmLength !== void 0 && T(l, "ArmsLengthIndicator", String(e.assignment.contract.isArmLength)), e.assignment.contract.concessionAmount !== null && e.assignment.contract.concessionAmount !== void 0 && T(l, "TotalSalesConcessionAmount", e.assignment.contract.concessionAmount);
  }
  const D = Array.isArray((tt = e == null ? void 0 : e.salesComparison) == null ? void 0 : tt.comparables) ? e.salesComparison.comparables : [];
  D.forEach((l, O) => {
    var Ee, H, Z, z;
    const I = y(o, `PROPERTIES/PROPERTY[${O + 1}]`);
    I.attrs.ValuationUseType = "SalesComparable", I.attrs["xlink:label"] = `PROPERTY_SALESCOMP${O + 1}`, T(I, "ADDRESS/AddressLineText", (Ee = l == null ? void 0 : l.address) == null ? void 0 : Ee.street), T(I, "ADDRESS/CityName", (H = l == null ? void 0 : l.address) == null ? void 0 : H.city), T(I, "ADDRESS/StateCode", (Z = l == null ? void 0 : l.address) == null ? void 0 : Z.state), T(I, "ADDRESS/PostalCode", (z = l == null ? void 0 : l.address) == null ? void 0 : z.zip);
    const F = y(I, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL");
    if (x(
      I,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure",
      l == null ? void 0 : l.glaSqFt
    ), x(
      I,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure",
      l == null ? void 0 : l.basementFinishedSqFt
    ), T(F, "InteriorConditionRatingCode", l == null ? void 0 : l.condition), T(F, "InteriorQualityRatingCode", l == null ? void 0 : l.quality), x(F, "BedroomCount", l == null ? void 0 : l.bedrooms), x(F, "GarageCarportCount", l == null ? void 0 : l.garageSpaces), (l == null ? void 0 : l.bathrooms) !== null && (l == null ? void 0 : l.bathrooms) !== void 0 && l.bathrooms !== "") {
      const _e = Math.floor(Number(l.bathrooms)), Pe = Number(l.bathrooms) - _e >= 0.5 ? 1 : 0;
      T(F, "FullBathroomCount", String(_e)), Pe && T(F, "HalfBathroomCount", String(Pe));
    }
    x(
      I,
      "IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear",
      l == null ? void 0 : l.yearBuilt
    ), x(I, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", l == null ? void 0 : l.lotSizeSqFt), T(I, "SITE/SITE_VIEWS/SITE_VIEW/ViewType", l == null ? void 0 : l.view);
    const G = y(I, "SALES_HISTORIES/SALES_HISTORY");
    T(G, "OwnershipTransferTransactionType", l == null ? void 0 : l.saleType), x(G, "OwnershipTransferTransactionAmount", l == null ? void 0 : l.salePrice), T(G, "OwnershipTransferDate", l == null ? void 0 : l.saleDate);
    const ne = y(I, "COMPARABLE/COMPARABLE_DETAIL");
    T(ne, "PropertyOrdinalNumber", (l == null ? void 0 : l.index) ?? O + 1), x(ne, "SalePriceNetTotalAdjustmentAmount", l == null ? void 0 : l.netAdjustment), x(ne, "AdjustedSalesPriceAmount", l == null ? void 0 : l.adjustedSalePrice), x(ne, "ProximityToSubjectDistanceLinearMeasure", l == null ? void 0 : l.proximityMiles), T(ne, "ComparableWeightType", l == null ? void 0 : l.weight), T(ne, "PropertyLocationType", l == null ? void 0 : l.location);
  });
  const M = (l, O) => {
    const I = ee("PARTY");
    I.children.push(ee("ROLES", {}, "", [ee("ROLE", {}, "", [ee("ROLE_DETAIL", {}, "", [ee("PartyRoleType", {}, l)])])])), O(I), y(i, "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/PARTIES").children.push(I);
  };
  (nt = e == null ? void 0 : e.assignment) != null && nt.lenderName && M("Lender", (l) => {
    const O = y(l, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL");
    if (T(O, "FullName", e.assignment.lenderName), e.assignment.lenderAddress) {
      const I = y(l, "ADDRESSES/ADDRESS");
      T(I, "AddressLineText", e.assignment.lenderAddress);
    }
  }), (rt = e == null ? void 0 : e.assignment) != null && rt.amcName && M("ManagementCompany", (l) => {
    T(y(l, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL"), "FullName", e.assignment.amcName);
  }), ((st = (ot = e == null ? void 0 : e.assignment) == null ? void 0 : ot.appraiser) != null && st.name || (ut = (it = e == null ? void 0 : e.assignment) == null ? void 0 : it.appraiser) != null && ut.licenseId) && M("Appraiser", (l) => {
    var F, G, ne, Ee, H;
    const O = String(((F = e.assignment.appraiser) == null ? void 0 : F.name) || "").trim();
    if (O) {
      const Z = O.split(/\s+/), z = Z.length > 1 ? Z[0] : "", _e = Z.length > 1 ? Z.slice(1).join(" ") : O, Pe = y(l, "INDIVIDUAL/NAME");
      T(Pe, "FirstName", z), T(Pe, "LastName", _e);
    }
    const I = y(l, "ROLES/ROLE/LICENSES/LICENSE/LICENSE_DETAIL");
    if (T(I, "LicenseIdentifier", (G = e.assignment.appraiser) == null ? void 0 : G.licenseId), T(I, "LicenseIssuingAuthorityStateCode", (ne = e.assignment.appraiser) == null ? void 0 : ne.state), (Ee = e.assignment.appraiser) != null && Ee.licenseType) {
      const Z = y(l, "ROLES/ROLE/APPRAISER_LICENSE");
      T(Z, "AppraiserLicenseType", e.assignment.appraiser.licenseType);
    }
    (H = e.assignment.appraiser) != null && H.companyName && T(y(l, "ROLES/ROLE/APPRAISER/APPRAISER_DETAIL"), "AppraiserCompanyName", e.assignment.appraiser.companyName);
  });
  for (const l of Array.isArray((lt = e == null ? void 0 : e.assignment) == null ? void 0 : lt.borrowerNames) ? e.assignment.borrowerNames : [])
    M("Borrower", (O) => {
      T(y(O, "INDIVIDUAL/NAME"), "FullName", l);
    });
  const j = y(o, "VALUATION_REPORT");
  T(y(j, "VALUATION_REPORT_DETAIL"), "AppraiserFileIdentifier", (ct = e == null ? void 0 : e.metadata) == null ? void 0 : ct.appraisalId);
  const R = y(j, "APPROACH_TO_VALUE/SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL");
  T(R, "SalesComparisonCommentDescription", (ft = e == null ? void 0 : e.salesComparison) == null ? void 0 : ft.comments), x(R, "ValueIndicatedBySalesComparisonAmount", (Tt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Tt.salesComparisonValue), ((pt = e == null ? void 0 : e.reconciliation) == null ? void 0 : pt.costApproachValue) !== null && ((Et = e == null ? void 0 : e.reconciliation) == null ? void 0 : Et.costApproachValue) !== void 0 && x(
    y(j, "APPROACH_TO_VALUE/COST_APPROACH/COST_APPROACH_DETAIL"),
    "ValueIndicatedByCostApproachAmount",
    e.reconciliation.costApproachValue
  ), ((at = e == null ? void 0 : e.reconciliation) == null ? void 0 : at.incomeApproachValue) !== null && ((dt = e == null ? void 0 : e.reconciliation) == null ? void 0 : dt.incomeApproachValue) !== void 0 && x(
    y(j, "APPROACH_TO_VALUE/INCOME_APPROACH/INCOME_APPROACH_DETAIL"),
    "ValueIndicatedByIncomeApproachAmount",
    e.reconciliation.incomeApproachValue
  );
  const P = y(j, "VALUATION_RECONCILIATION"), v = y(P, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL");
  x(v, "OpinionOfValueAmount", (ht = e == null ? void 0 : e.reconciliation) == null ? void 0 : ht.indicatedValue), T(v, "AppraisalReportEffectiveDate", (At = e == null ? void 0 : e.metadata) == null ? void 0 : At.effectiveDate), T(v, "PropertyAsIsConditionRatingCode", (mt = e == null ? void 0 : e.reconciliation) == null ? void 0 : mt.asIsCondition), T(P, "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription", (gt = e == null ? void 0 : e.reconciliation) == null ? void 0 : gt.finalComments);
  const C = Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : [];
  if (C.length) {
    const l = y(j, "VALUATION_COMMENTARIES");
    for (const O of C) {
      const I = ee("VALUATION_COMMENTARY");
      l.children.push(I), T(I, "ValuationAnalysisCategoryType", (O == null ? void 0 : O.title) || "General Addendum"), T(I, "ValuationCommentText", O == null ? void 0 : O.text);
    }
  }
  T(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    (It = e == null ? void 0 : e.metadata) == null ? void 0 : It.reportDate
  ), T(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DOCUMENT_CLASSIFICATION/DOCUMENT_CLASSES/DOCUMENT_CLASS/DocumentType",
    "AppraisalReport"
  );
  let le = 0;
  const Q = [];
  for (const l of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    if (!(!l || !l.path)) {
      if (l.format && l.format !== "3.6") {
        Q.push(l);
        continue;
      }
      T(o, l.path, l.value) ? le += 1 : Ht(r, {
        sourcePath: l.path,
        reason: "Unmapped 3.6 field could not be rebuilt at its recorded path",
        value: l.value
      });
    }
  if (le && Ft(r, `Restored ${le} unmapped 3.6 field(s) at their original paths.`), f.activeListings !== null && f.activeListings !== void 0 || f.totalSales !== null && f.totalSales !== void 0) {
    const l = y(c, "MARKET/MARKET_INVENTORIES"), O = new Set(
      Ie(l, "MARKET_INVENTORY").map((I) => q(I, "MarketInventoryType"))
    );
    if (f.activeListings !== null && f.activeListings !== void 0 && !O.has("ActiveListings")) {
      const I = ee("MARKET_INVENTORY");
      l.children.push(I), T(I, "MarketInventoryType", "ActiveListings"), x(I, "MarketInventoryCount", f.activeListings), x(I, "MarketInventoryMedianDaysOnMarketCount", f.daysOnMarket);
    }
    if (f.totalSales !== null && f.totalSales !== void 0 && !O.has("TotalSales")) {
      const I = ee("MARKET_INVENTORY");
      l.children.push(I), T(I, "MarketInventoryType", "TotalSales"), x(I, "MarketInventoryCount", f.totalSales), x(I, "MarketInventoryMedianPriceAmount", f.medianSalePrice);
    }
  }
  const ae = Nn.replace(/\/VALUATION_ANALYSIS$/, "");
  if (D.filter(
    (l) => (l == null ? void 0 : l.dataSource) || (l == null ? void 0 : l.verificationSource)
  ).length > 0) {
    let l = $(o, "DATA_SOURCES");
    l || (l = ee("DATA_SOURCES"), o.children.unshift(l));
    const O = y(i, `${ae}/RELATIONSHIPS`), I = (F, G, ne, Ee) => {
      if (!ne) return;
      const H = `DATA_SOURCE_Comp${G + 1}_${Ee}`, Z = ee("DATA_SOURCE");
      Z.attrs["xlink:label"] = H, l.children.push(Z), T(Z, "DataSourceType", ne);
      const z = ee("RELATIONSHIP");
      z.attrs["xlink:arcrole"] = "urn:fdc:mismo.org:2009:residential/DATA_SOURCE_IsDataSourceFor_PROPERTY", z.attrs["xlink:from"] = H, z.attrs["xlink:to"] = `PROPERTY_SALESCOMP${G + 1}`, O.children.push(z);
    };
    D.forEach((F, G) => {
      I(F, G, F == null ? void 0 : F.dataSource, "DataSource"), I(F, G, F == null ? void 0 : F.verificationSource, "Verification");
    });
  }
  const g = Array.isArray(e == null ? void 0 : e.relationships) ? e.relationships : [];
  if (g.length > 0) {
    const l = y(i, `${ae}/RELATIONSHIPS`);
    for (const O of g) {
      const I = ee("RELATIONSHIP");
      I.attrs["xlink:arcrole"] = O.arcrole, I.attrs["xlink:from"] = O.from, I.attrs["xlink:to"] = O.to, l.children.push(I);
    }
  }
  if (Q.length && t.spilloverToAddendum !== !1) {
    const l = Gn(Q);
    if (l) {
      const O = y(j, "VALUATION_COMMENTARIES"), I = ee("VALUATION_COMMENTARY");
      O.children.push(I), T(I, "ValuationAnalysisCategoryType", "OtherSources"), T(I, "ValuationCommentText", l), Bn(r, {
        sourcePaths: Q.map((F) => F.path),
        targetPath: "VALUATION_REPORT/VALUATION_COMMENTARIES/VALUATION_COMMENTARY",
        strategy: "addendum",
        note: `${Q.length} source-format field(s) had no 3.6 data point and were appended as a commentary`
      });
    }
  } else if (Q.length)
    for (const l of Q)
      Ht(r, {
        sourcePath: l.path,
        reason: "No 3.6 representation and spillover disabled",
        value: l.value
      });
  (Nt = (St = e == null ? void 0 : e.subject) == null ? void 0 : St.address) != null && Nt.street || bt(r, { targetPath: "subject.address.street" }), (((Ot = e == null ? void 0 : e.reconciliation) == null ? void 0 : Ot.indicatedValue) === null || ((Rt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Rt.indicatedValue) === void 0) && bt(r, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const h = Array.isArray(t.attachments) ? t.attachments : [], N = jn(i), K = h.filter(
    (l) => (l == null ? void 0 : l.placeholder) && !N.includes(l.placeholder)
  );
  K.length && Ft(
    r,
    `${K.length} attachment(s) were not embedded in the 3.6 output; UAD 3.6 delivers documents as separate files. They remain in attachments[].`
  );
  const m = Vn(N, h);
  return kn(r), n.info(`UAD 3.6 composed: ${r.message}`), r.combined.length && n.debug(`spilled: ${r.combined.map((l) => l.sourcePaths.join(", ")).join(" | ")}`), { xml: m, report: r };
}
function Xo(e) {
  if (typeof e != "string" || e.trim() === "") return "unknown";
  const t = (/<(?!\?|!)([A-Za-z_][\w.:-]*)/.exec(e) || [])[1] || "", n = t.includes(":") ? t.slice(t.indexOf(":") + 1) : t;
  if (n === "VALUATION_RESPONSE") return "2.6";
  if (n === "MESSAGE") {
    const r = /MISMOReferenceModelIdentifier\s*=\s*"([^"]+)"/.exec(e);
    return !r || r[1].startsWith("3.6") ? "3.6" : "custom";
  }
  return "unknown";
}
function qo(e, t = {}) {
  const n = be("detect", t), r = t.sourceFormat || Xo(e);
  if (n.info(`format detected: ${r}`), r === "3.6") return Yo(e, t);
  if (r === "2.6") return bo(e, t);
  throw new Error(`uad.js: unsupported or unknown UAD format (${r}).`);
}
function zo(e) {
  var i, o, c;
  const t = (i = e == null ? void 0 : e.metadata) == null ? void 0 : i.formType;
  if (t && t !== "URAR") return t;
  const n = (o = e == null ? void 0 : e.subject) == null ? void 0 : o.propertyType, r = ((c = e == null ? void 0 : e.subject) == null ? void 0 : c.unitCount) ?? 0;
  return n === "Condo" ? "1073" : n === "ManufacturedHome" ? "1004C" : n === "MultiFamily" || (n === "" || n === "SingleFamily") && r > 1 ? "1025" : "1004";
}
function Wo(e, t = {}) {
  var o, c, u, s;
  const n = t.target || "3.6", r = /* @__PURE__ */ new Set(["FNM1004", "FNM1073", "FNM1025", "FNM1004C", "FNM1004MC"]), i = (o = e == null ? void 0 : e.metadata) == null ? void 0 : o.sourceFormCode;
  if (i && !r.has(i))
    throw new Error(
      `uad.js: source form ${i} is not supported (use 1004, 1073, 1025, 1004C or 1004MC).`
    );
  if (n === "3.6") {
    const f = t.formType || ((c = e == null ? void 0 : e.metadata) == null ? void 0 : c.formType) || "URAR";
    if (((u = e == null ? void 0 : e.metadata) == null ? void 0 : u.sourceFormat) === "3.6" && f !== "URAR")
      throw new Error(`uad.js: UAD 3.6 output supports the URAR only (got "${f}").`);
    return Ho(e, { ...t, formType: "URAR" });
  }
  if (n === "2.6") {
    let f = t.formType || ((s = e == null ? void 0 : e.metadata) == null ? void 0 : s.formType) || "1004";
    if (f === "URAR" && (f = zo(e)), !Wn(f))
      throw new Error(
        `uad.js: unsupported UAD 2.6 form "${f}" (use 1004, 1073, 1025, 1004C or 1004MC).`
      );
    return yo(e, { ...t, formType: f });
  }
  throw new Error(`uad.js: unsupported target format "${n}" (use "2.6" or "3.6").`);
}
function Jo(e, t = {}) {
  const n = qo(e, t), { xml: r, report: i } = Wo(n.data, {
    ...t,
    report: n.report,
    attachments: n.attachments
  });
  return { xml: r, data: n.data, attachments: n.attachments, report: i };
}
export {
  jn as buildXml,
  Wo as composeUad,
  Jo as convertUad,
  be as createLogger,
  jt as createReport,
  Qn as createUad36Record,
  zo as detectUadForm,
  Xo as detectUadFormat,
  kn as finalizeReport,
  qo as parseUad,
  Fn as parseXml,
  Vn as rehydrateBase64,
  Yn as stripBase64,
  Lo as uad36Defaults
};
