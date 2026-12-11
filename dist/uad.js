var Nn = {}, yt = {};
(function(e) {
  const t = ":A-Za-z_\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD", n = t + "\\-.\\d\\u00B7\\u0300-\\u036F\\u203F-\\u2040", r = "[" + t + "][" + n + "]*", i = new RegExp("^" + r + "$"), s = function(f, m) {
    const a = [];
    let T = m.exec(f);
    for (; T; ) {
      const M = [];
      M.startIndex = m.lastIndex - T[0].length;
      const y = T.length;
      for (let G = 0; G < y; G++)
        M.push(T[G]);
      a.push(M), T = m.exec(f);
    }
    return a;
  }, c = function(f) {
    const m = i.exec(f);
    return !(m === null || typeof m > "u");
  };
  e.isExist = function(f) {
    return typeof f < "u";
  }, e.isEmptyObject = function(f) {
    return Object.keys(f).length === 0;
  }, e.merge = function(f, m, a) {
    if (m) {
      const T = Object.keys(m), M = T.length;
      for (let y = 0; y < M; y++)
        a === "strict" ? f[T[y]] = [m[T[y]]] : f[T[y]] = m[T[y]];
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
  ], o = ["__proto__", "constructor", "prototype"];
  e.isName = c, e.getAllMatches = s, e.nameRegexp = r, e.DANGEROUS_PROPERTY_NAMES = u, e.criticalProperties = o;
})(yt);
const Ht = yt, Zn = {
  allowBooleanAttributes: !1,
  //A tag can have attributes without any value
  unpairedTags: []
};
Nn.validate = function(e, t) {
  t = Object.assign({}, Zn, t);
  const n = [];
  let r = !1, i = !1;
  e[0] === "\uFEFF" && (e = e.substr(1));
  for (let s = 0; s < e.length; s++)
    if (e[s] === "<" && e[s + 1] === "?") {
      if (s += 2, s = En(e, s), s.err) return s;
    } else if (e[s] === "<") {
      let c = s;
      if (s++, e[s] === "!") {
        s = an(e, s);
        continue;
      } else {
        let u = !1;
        e[s] === "/" && (u = !0, s++);
        let o = "";
        for (; s < e.length && e[s] !== ">" && e[s] !== " " && e[s] !== "	" && e[s] !== `
` && e[s] !== "\r"; s++)
          o += e[s];
        if (o = o.trim(), o[o.length - 1] === "/" && (o = o.substring(0, o.length - 1), s--), !sr(o)) {
          let a;
          return o.trim().length === 0 ? a = "Invalid space after '<'." : a = "Tag '" + o + "' is an invalid name.", z("InvalidTag", a, se(e, s));
        }
        const f = Kn(e, s);
        if (f === !1)
          return z("InvalidAttr", "Attributes for '" + o + "' have open quote.", se(e, s));
        let m = f.value;
        if (s = f.index, m[m.length - 1] === "/") {
          const a = s - m.length;
          m = m.substring(0, m.length - 1);
          const T = dn(m, t);
          if (T === !0)
            r = !0;
          else
            return z(T.err.code, T.err.msg, se(e, a + T.err.line));
        } else if (u)
          if (f.tagClosed) {
            if (m.trim().length > 0)
              return z("InvalidTag", "Closing tag '" + o + "' can't have attributes or invalid starting.", se(e, c));
            if (n.length === 0)
              return z("InvalidTag", "Closing tag '" + o + "' has not been opened.", se(e, c));
            {
              const a = n.pop();
              if (o !== a.tagName) {
                let T = se(e, a.tagStartPos);
                return z(
                  "InvalidTag",
                  "Expected closing tag '" + a.tagName + "' (opened in line " + T.line + ", col " + T.col + ") instead of closing tag '" + o + "'.",
                  se(e, c)
                );
              }
              n.length == 0 && (i = !0);
            }
          } else return z("InvalidTag", "Closing tag '" + o + "' doesn't have proper closing.", se(e, s));
        else {
          const a = dn(m, t);
          if (a !== !0)
            return z(a.err.code, a.err.msg, se(e, s - m.length + a.err.line));
          if (i === !0)
            return z("InvalidXml", "Multiple possible root nodes found.", se(e, s));
          t.unpairedTags.indexOf(o) !== -1 || n.push({ tagName: o, tagStartPos: c }), r = !0;
        }
        for (s++; s < e.length; s++)
          if (e[s] === "<")
            if (e[s + 1] === "!") {
              s++, s = an(e, s);
              continue;
            } else if (e[s + 1] === "?") {
              if (s = En(e, ++s), s.err) return s;
            } else
              break;
          else if (e[s] === "&") {
            const a = nr(e, s);
            if (a == -1)
              return z("InvalidChar", "char '&' is not expected.", se(e, s));
            s = a;
          } else if (i === !0 && !Tn(e[s]))
            return z("InvalidXml", "Extra text at the end", se(e, s));
        e[s] === "<" && s--;
      }
    } else {
      if (Tn(e[s]))
        continue;
      return z("InvalidChar", "char '" + e[s] + "' is not expected.", se(e, s));
    }
  if (r) {
    if (n.length == 1)
      return z("InvalidTag", "Unclosed tag '" + n[0].tagName + "'.", se(e, n[0].tagStartPos));
    if (n.length > 0)
      return z("InvalidXml", "Invalid '" + JSON.stringify(n.map((s) => s.tagName), null, 4).replace(/\r?\n/g, "") + "' found.", { line: 1, col: 1 });
  } else return z("InvalidXml", "Start tag expected.", 1);
  return !0;
};
function Tn(e) {
  return e === " " || e === "	" || e === `
` || e === "\r";
}
function En(e, t) {
  const n = t;
  for (; t < e.length; t++)
    if (e[t] == "?" || e[t] == " ") {
      const r = e.substr(n, t - n);
      if (t > 5 && r === "xml")
        return z("InvalidXml", "XML declaration allowed only at the start of the document.", se(e, t));
      if (e[t] == "?" && e[t + 1] == ">") {
        t++;
        break;
      } else
        continue;
    }
  return t;
}
function an(e, t) {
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
const Qn = '"', Jn = "'";
function Kn(e, t) {
  let n = "", r = "", i = !1;
  for (; t < e.length; t++) {
    if (e[t] === Qn || e[t] === Jn)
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
const er = new RegExp(`(\\s*)([^\\s=]+)(\\s*=)?(\\s*(['"])(([\\s\\S])*?)\\5)?`, "g");
function dn(e, t) {
  const n = Ht.getAllMatches(e, er), r = {};
  for (let i = 0; i < n.length; i++) {
    if (n[i][1].length === 0)
      return z("InvalidAttr", "Attribute '" + n[i][2] + "' has no space in starting.", Ot(n[i]));
    if (n[i][3] !== void 0 && n[i][4] === void 0)
      return z("InvalidAttr", "Attribute '" + n[i][2] + "' is without value.", Ot(n[i]));
    if (n[i][3] === void 0 && !t.allowBooleanAttributes)
      return z("InvalidAttr", "boolean attribute '" + n[i][2] + "' is not allowed.", Ot(n[i]));
    const s = n[i][2];
    if (!rr(s))
      return z("InvalidAttr", "Attribute '" + s + "' is an invalid name.", Ot(n[i]));
    if (!r.hasOwnProperty(s))
      r[s] = 1;
    else
      return z("InvalidAttr", "Attribute '" + s + "' is repeated.", Ot(n[i]));
  }
  return !0;
}
function tr(e, t) {
  let n = /\d/;
  for (e[t] === "x" && (t++, n = /[\da-fA-F]/); t < e.length; t++) {
    if (e[t] === ";")
      return t;
    if (!e[t].match(n))
      break;
  }
  return -1;
}
function nr(e, t) {
  if (t++, e[t] === ";")
    return -1;
  if (e[t] === "#")
    return t++, tr(e, t);
  let n = 0;
  for (; t < e.length; t++, n++)
    if (!(e[t].match(/\w/) && n < 20)) {
      if (e[t] === ";")
        break;
      return -1;
    }
  return t;
}
function z(e, t, n) {
  return {
    err: {
      code: e,
      msg: t,
      line: n.line || n,
      col: n.col
    }
  };
}
function rr(e) {
  return Ht.isName(e);
}
function sr(e) {
  return Ht.isName(e);
}
function se(e, t) {
  const n = e.substring(0, t).split(/\r?\n/);
  return {
    line: n.length,
    // column number is last line's length + 1, because column numbering starts at 1:
    col: n[n.length - 1].length + 1
  };
}
function Ot(e) {
  return e.startIndex + e[1].length;
}
var kt = {};
const { DANGEROUS_PROPERTY_NAMES: On, criticalProperties: or } = yt, Rn = (e) => On.includes(e) ? "__" + e : e, Pn = {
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
  onDangerousProperty: Rn
};
function ir(e, t) {
  if (typeof e != "string")
    return;
  const n = e.toLowerCase();
  if (On.some((r) => n === r.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
  if (or.some((r) => n === r.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
}
function Cn(e) {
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
  } : Cn(!0);
}
const ur = function(e) {
  const t = Object.assign({}, Pn, e), n = [
    { value: t.attributeNamePrefix, name: "attributeNamePrefix" },
    { value: t.attributesGroupName, name: "attributesGroupName" },
    { value: t.textNodeName, name: "textNodeName" },
    { value: t.cdataPropName, name: "cdataPropName" },
    { value: t.commentPropName, name: "commentPropName" }
  ];
  for (const { value: r, name: i } of n)
    r && ir(r, i);
  return t.onDangerousProperty === null && (t.onDangerousProperty = Rn), t.processEntities = Cn(t.processEntities), t;
};
kt.buildOptions = ur;
kt.defaultOptions = Pn;
class lr {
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
var cr = lr;
const _n = yt;
let fr = class {
  constructor(t) {
    this.suppressValidationErr = !t, this.options = t || {};
  }
  readDocType(t, n) {
    const r = /* @__PURE__ */ Object.create(null);
    let i = 0;
    if (t[n + 3] === "O" && t[n + 4] === "C" && t[n + 5] === "T" && t[n + 6] === "Y" && t[n + 7] === "P" && t[n + 8] === "E") {
      n = n + 9;
      let s = 1, c = !1, u = !1, o = "";
      for (; n < t.length; n++)
        if (t[n] === "<" && !u) {
          if (c && Re(t, "!ENTITY", n)) {
            n += 7;
            let f, m;
            if ([f, m, n] = this.readEntityExp(t, n + 1, this.suppressValidationErr), m.indexOf("&") === -1) {
              if (this.options.enabled !== !1 && this.options.maxEntityCount != null && i >= this.options.maxEntityCount)
                throw new Error(
                  `Entity count (${i + 1}) exceeds maximum allowed (${this.options.maxEntityCount})`
                );
              const a = f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
              r[f] = {
                regx: RegExp(`&${a};`, "g"),
                val: m
              }, i++;
            }
          } else if (c && Re(t, "!ELEMENT", n)) {
            n += 8;
            const { index: f } = this.readElementExp(t, n + 1);
            n = f;
          } else if (c && Re(t, "!ATTLIST", n))
            n += 8;
          else if (c && Re(t, "!NOTATION", n)) {
            n += 9;
            const { index: f } = this.readNotationExp(t, n + 1, this.suppressValidationErr);
            n = f;
          } else if (Re(t, "!--", n))
            u = !0;
          else
            throw new Error("Invalid DOCTYPE");
          s++, o = "";
        } else if (t[n] === ">") {
          if (u ? t[n - 1] === "-" && t[n - 2] === "-" && (u = !1, s--) : s--, s === 0)
            break;
        } else t[n] === "[" ? c = !0 : o += t[n];
      if (s !== 0)
        throw new Error("Unclosed DOCTYPE");
    } else
      throw new Error("Invalid Tag instead of DOCTYPE");
    return { entities: r, i: n };
  }
  readEntityExp(t, n) {
    n = ie(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]) && t[n] !== '"' && t[n] !== "'"; )
      r += t[n], n++;
    if (Rt(r), n = ie(t, n), !this.suppressValidationErr) {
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
    n = ie(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      r += t[n], n++;
    !this.suppressValidationErr && Rt(r), n = ie(t, n);
    const i = t.substring(n, n + 6).toUpperCase();
    if (!this.suppressValidationErr && i !== "SYSTEM" && i !== "PUBLIC")
      throw new Error(`Expected SYSTEM or PUBLIC, found "${i}"`);
    n += i.length, n = ie(t, n);
    let s = null, c = null;
    if (i === "PUBLIC")
      [n, s] = this.readIdentifierVal(t, n, "publicIdentifier"), n = ie(t, n), (t[n] === '"' || t[n] === "'") && ([n, c] = this.readIdentifierVal(t, n, "systemIdentifier"));
    else if (i === "SYSTEM" && ([n, c] = this.readIdentifierVal(t, n, "systemIdentifier"), !this.suppressValidationErr && !c))
      throw new Error("Missing mandatory system identifier for SYSTEM notation");
    return { notationName: r, publicIdentifier: s, systemIdentifier: c, index: --n };
  }
  readIdentifierVal(t, n, r) {
    let i = "";
    const s = t[n];
    if (s !== '"' && s !== "'")
      throw new Error(`Expected quoted string, found "${s}"`);
    for (n++; n < t.length && t[n] !== s; )
      i += t[n], n++;
    if (t[n] !== s)
      throw new Error(`Unterminated ${r} value`);
    return n++, [n, i];
  }
  readElementExp(t, n) {
    n = ie(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      r += t[n], n++;
    if (!this.suppressValidationErr && !_n.isName(r))
      throw new Error(`Invalid element name: "${r}"`);
    n = ie(t, n);
    let i = "";
    if (t[n] === "E" && Re(t, "MPTY", n))
      n += 4;
    else if (t[n] === "A" && Re(t, "NY", n))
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
    n = ie(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      r += t[n], n++;
    Rt(r), n = ie(t, n);
    let i = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      i += t[n], n++;
    if (!Rt(i))
      throw new Error(`Invalid attribute name: "${i}"`);
    n = ie(t, n);
    let s = "";
    if (t.substring(n, n + 8).toUpperCase() === "NOTATION") {
      if (s = "NOTATION", n += 8, n = ie(t, n), t[n] !== "(")
        throw new Error(`Expected '(', found "${t[n]}"`);
      n++;
      let u = [];
      for (; n < t.length && t[n] !== ")"; ) {
        let o = "";
        for (; n < t.length && t[n] !== "|" && t[n] !== ")"; )
          o += t[n], n++;
        if (o = o.trim(), !Rt(o))
          throw new Error(`Invalid notation name: "${o}"`);
        u.push(o), t[n] === "|" && (n++, n = ie(t, n));
      }
      if (t[n] !== ")")
        throw new Error("Unterminated list of notations");
      n++, s += " (" + u.join("|") + ")";
    } else {
      for (; n < t.length && !/\s/.test(t[n]); )
        s += t[n], n++;
      const u = ["CDATA", "ID", "IDREF", "IDREFS", "ENTITY", "ENTITIES", "NMTOKEN", "NMTOKENS"];
      if (!this.suppressValidationErr && !u.includes(s.toUpperCase()))
        throw new Error(`Invalid attribute type: "${s}"`);
    }
    n = ie(t, n);
    let c = "";
    return t.substring(n, n + 8).toUpperCase() === "#REQUIRED" ? (c = "#REQUIRED", n += 8) : t.substring(n, n + 7).toUpperCase() === "#IMPLIED" ? (c = "#IMPLIED", n += 7) : [n, c] = this.readIdentifierVal(t, n, "ATTLIST"), {
      elementName: r,
      attributeName: i,
      attributeType: s,
      defaultValue: c,
      index: n
    };
  }
};
const ie = (e, t) => {
  for (; t < e.length && /\s/.test(e[t]); )
    t++;
  return t;
};
function Re(e, t, n) {
  for (let r = 0; r < t.length; r++)
    if (t[r] !== e[n + r + 1]) return !1;
  return !0;
}
function Rt(e) {
  if (_n.isName(e))
    return e;
  throw new Error(`Invalid entity name ${e}`);
}
var pr = fr;
const Tr = /^[-+]?0x[a-fA-F0-9]+$/, Er = /^([\-\+])?(0*)([0-9]*(\.[0-9]*)?)$/, ar = {
  hex: !0,
  // oct: false,
  leadingZeros: !0,
  decimalPoint: ".",
  eNotation: !0
  //skipLike: /regex/
};
function dr(e, t = {}) {
  if (t = Object.assign({}, ar, t), !e || typeof e != "string") return e;
  let n = e.trim();
  if (t.skipLike !== void 0 && t.skipLike.test(n)) return e;
  if (e === "0") return 0;
  if (t.hex && Tr.test(n))
    return Ar(n, 16);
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
    const r = Er.exec(n);
    if (r) {
      const i = r[1], s = r[2];
      let c = hr(r[3]);
      if (!t.leadingZeros && s.length > 0 && i && n[2] !== ".") return e;
      if (!t.leadingZeros && s.length > 0 && !i && n[1] !== ".") return e;
      if (t.leadingZeros && s === e) return 0;
      {
        const u = Number(n), o = "" + u;
        return o.search(/[eE]/) !== -1 ? t.eNotation ? u : e : n.indexOf(".") !== -1 ? o === "0" && c === "" || o === c || i && o === "-" + c ? u : e : s ? c === o || i + c === o ? u : e : n === o || n === i + o ? u : e;
      }
    } else
      return e;
  }
}
function hr(e) {
  return e && e.indexOf(".") !== -1 && (e = e.replace(/0+$/, ""), e === "." ? e = "0" : e[0] === "." ? e = "0" + e : e[e.length - 1] === "." && (e = e.substr(0, e.length - 1))), e;
}
function Ar(e, t) {
  if (parseInt) return parseInt(e, t);
  if (Number.parseInt) return Number.parseInt(e, t);
  if (window && window.parseInt) return window.parseInt(e, t);
  throw new Error("parseInt, Number.parseInt, window.parseInt are not supported");
}
var mr = dr;
function gr(e) {
  return typeof e == "function" ? e : Array.isArray(e) ? (t) => {
    for (const n of e)
      if (typeof n == "string" && t === n || n instanceof RegExp && n.test(t))
        return !0;
  } : () => !1;
}
var Ir = gr;
const Ut = yt, _e = cr, Sr = pr, Nr = mr, Or = Ir;
let Rr = class {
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
      num_dec: { regex: /&#([0-9]{1,7});/g, val: (n, r) => hn(r, 10, "&#") },
      num_hex: { regex: /&#x([0-9a-fA-F]{1,6});/g, val: (n, r) => hn(r, 16, "&#x") }
    }, this.addExternalEntities = Pr, this.parseXml = Mr, this.parseTextData = Cr, this.resolveNameSpace = _r, this.buildAttributesMap = Lr, this.isItStopNode = br, this.replaceEntitiesValue = Dr, this.readStopNodeData = $r, this.saveTextToParentTag = wr, this.addChild = Ur, this.ignoreAttributesFn = Or(this.options.ignoreAttributes), this.entityExpansionCount = 0, this.currentExpandedLength = 0, this.options.stopNodes && this.options.stopNodes.length > 0) {
      this.stopNodesExact = /* @__PURE__ */ new Set(), this.stopNodesWildcard = /* @__PURE__ */ new Set();
      for (let n = 0; n < this.options.stopNodes.length; n++) {
        const r = this.options.stopNodes[n];
        typeof r == "string" && (r.startsWith("*.") ? this.stopNodesWildcard.add(r.substring(2)) : this.stopNodesExact.add(r));
      }
    }
  }
};
function Pr(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const r = t[n], i = r.replace(/[.\-+*:]/g, "\\.");
    this.lastEntities[r] = {
      regex: new RegExp("&" + i + ";", "g"),
      val: e[r]
    };
  }
}
function Cr(e, t, n, r, i, s, c) {
  if (e !== void 0 && (this.options.trimValues && !r && (e = e.trim()), e.length > 0)) {
    c || (e = this.replaceEntitiesValue(e, t, n));
    const u = this.options.tagValueProcessor(t, e, n, i, s);
    return u == null ? e : typeof u != typeof e || u !== e ? u : this.options.trimValues ? vt(e, this.options.parseTagValue, this.options.numberParseOptions) : e.trim() === e ? vt(e, this.options.parseTagValue, this.options.numberParseOptions) : e;
  }
}
function _r(e) {
  if (this.options.removeNSPrefix) {
    const t = e.split(":"), n = e.charAt(0) === "/" ? "/" : "";
    if (t[0] === "xmlns")
      return "";
    t.length === 2 && (e = n + t[1]);
  }
  return e;
}
const yr = new RegExp(`([^\\s=]+)\\s*(=\\s*(['"])([\\s\\S]*?)\\3)?`, "gm");
function Lr(e, t, n) {
  if (this.options.ignoreAttributes !== !0 && typeof e == "string") {
    const r = Ut.getAllMatches(e, yr), i = r.length, s = {};
    for (let c = 0; c < i; c++) {
      const u = this.resolveNameSpace(r[c][1]);
      if (this.ignoreAttributesFn(u, t))
        continue;
      let o = r[c][4], f = this.options.attributeNamePrefix + u;
      if (u.length)
        if (this.options.transformAttributeName && (f = this.options.transformAttributeName(f)), f = jr(f, this.options), o !== void 0) {
          this.options.trimValues && (o = o.trim()), o = this.replaceEntitiesValue(o, n, t);
          const m = this.options.attributeValueProcessor(u, o, t);
          m == null ? s[f] = o : typeof m != typeof o || m !== o ? s[f] = m : s[f] = vt(
            o,
            this.options.parseAttributeValue,
            this.options.numberParseOptions
          );
        } else this.options.allowBooleanAttributes && (s[f] = !0);
    }
    if (!Object.keys(s).length)
      return;
    if (this.options.attributesGroupName) {
      const c = {};
      return c[this.options.attributesGroupName] = s, c;
    }
    return s;
  }
}
const Mr = function(e) {
  e = e.replace(/\r\n?/g, `
`);
  const t = new _e("!xml");
  let n = t, r = "", i = "";
  this.entityExpansionCount = 0, this.currentExpandedLength = 0;
  const s = new Sr(this.options.processEntities);
  for (let c = 0; c < e.length; c++)
    if (e[c] === "<")
      if (e[c + 1] === "/") {
        const o = Ce(e, ">", c, "Closing Tag is not closed.");
        let f = e.substring(c + 2, o).trim();
        if (this.options.removeNSPrefix) {
          const T = f.indexOf(":");
          T !== -1 && (f = f.substr(T + 1));
        }
        this.options.transformTagName && (f = this.options.transformTagName(f)), n && (r = this.saveTextToParentTag(r, n, i));
        const m = i.substring(i.lastIndexOf(".") + 1);
        if (f && this.options.unpairedTags.indexOf(f) !== -1)
          throw new Error(`Unpaired tag can not be used as closing tag: </${f}>`);
        let a = 0;
        m && this.options.unpairedTags.indexOf(m) !== -1 ? (a = i.lastIndexOf(".", i.lastIndexOf(".") - 1), this.tagsNodeStack.pop()) : a = i.lastIndexOf("."), i = i.substring(0, a), n = this.tagsNodeStack.pop(), r = "", c = o;
      } else if (e[c + 1] === "?") {
        let o = xt(e, c, !1, "?>");
        if (!o) throw new Error("Pi Tag is not closed.");
        if (r = this.saveTextToParentTag(r, n, i), !(this.options.ignoreDeclaration && o.tagName === "?xml" || this.options.ignorePiTags)) {
          const f = new _e(o.tagName);
          f.add(this.options.textNodeName, ""), o.tagName !== o.tagExp && o.attrExpPresent && (f[":@"] = this.buildAttributesMap(o.tagExp, i, o.tagName)), this.addChild(n, f, i, c);
        }
        c = o.closeIndex + 1;
      } else if (e.substr(c + 1, 3) === "!--") {
        const o = Ce(e, "-->", c + 4, "Comment is not closed.");
        if (this.options.commentPropName) {
          const f = e.substring(c + 4, o - 2);
          r = this.saveTextToParentTag(r, n, i), n.add(this.options.commentPropName, [{ [this.options.textNodeName]: f }]);
        }
        c = o;
      } else if (e.substr(c + 1, 2) === "!D") {
        const o = s.readDocType(e, c);
        this.docTypeEntities = o.entities, c = o.i;
      } else if (e.substr(c + 1, 2) === "![") {
        const o = Ce(e, "]]>", c, "CDATA is not closed.") - 2, f = e.substring(c + 9, o);
        r = this.saveTextToParentTag(r, n, i);
        let m = this.parseTextData(f, n.tagname, i, !0, !1, !0, !0);
        m == null && (m = ""), this.options.cdataPropName ? n.add(this.options.cdataPropName, [{ [this.options.textNodeName]: f }]) : n.add(this.options.textNodeName, m), c = o + 2;
      } else {
        let o = xt(e, c, this.options.removeNSPrefix), f = o.tagName;
        const m = o.rawTagName;
        let a = o.tagExp, T = o.attrExpPresent, M = o.closeIndex;
        if (this.options.transformTagName) {
          const P = this.options.transformTagName(f);
          a === f && (a = P), f = P;
        }
        if (this.options.strictReservedNames && (f === this.options.commentPropName || f === this.options.cdataPropName || f === this.options.textNodeName || f === this.options.attributesGroupName))
          throw new Error(`Invalid tag name: ${f}`);
        n && r && n.tagname !== "!xml" && (r = this.saveTextToParentTag(r, n, i, !1));
        const y = n;
        y && this.options.unpairedTags.indexOf(y.tagname) !== -1 && (n = this.tagsNodeStack.pop(), i = i.substring(0, i.lastIndexOf("."))), f !== t.tagname && (i += i ? "." + f : f);
        const G = c;
        if (this.isItStopNode(this.stopNodesExact, this.stopNodesWildcard, i, f)) {
          let P = "";
          if (a.length > 0 && a.lastIndexOf("/") === a.length - 1)
            f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), i = i.substr(0, i.length - 1), a = f) : a = a.substr(0, a.length - 1), c = o.closeIndex;
          else if (this.options.unpairedTags.indexOf(f) !== -1)
            c = o.closeIndex;
          else {
            const D = this.readStopNodeData(e, m, M + 1);
            if (!D) throw new Error(`Unexpected end of ${m}`);
            c = D.i, P = D.tagContent;
          }
          const O = new _e(f);
          f !== a && T && (O[":@"] = this.buildAttributesMap(a, i, f)), P && (P = this.parseTextData(P, f, i, !0, T, !0, !0)), i = i.substr(0, i.lastIndexOf(".")), O.add(this.options.textNodeName, P), this.addChild(n, O, i, G);
        } else {
          if (a.length > 0 && a.lastIndexOf("/") === a.length - 1) {
            if (f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), i = i.substr(0, i.length - 1), a = f) : a = a.substr(0, a.length - 1), this.options.transformTagName) {
              const O = this.options.transformTagName(f);
              a === f && (a = O), f = O;
            }
            const P = new _e(f);
            f !== a && T && (P[":@"] = this.buildAttributesMap(a, i, f)), this.addChild(n, P, i, G), i = i.substr(0, i.lastIndexOf("."));
          } else if (this.options.unpairedTags.indexOf(f) !== -1) {
            const P = new _e(f);
            f !== a && T && (P[":@"] = this.buildAttributesMap(a, i)), this.addChild(n, P, i, G), i = i.substr(0, i.lastIndexOf(".")), c = o.closeIndex;
            continue;
          } else {
            const P = new _e(f);
            if (this.tagsNodeStack.length > this.options.maxNestedTags)
              throw new Error("Maximum nested tags exceeded");
            this.tagsNodeStack.push(n), f !== a && T && (P[":@"] = this.buildAttributesMap(a, i, f)), this.addChild(n, P, i), n = P;
          }
          r = "", c = M;
        }
      }
    else
      r += e[c];
  return t.child;
};
function Ur(e, t, n, r) {
  this.options.captureMetaData || (r = void 0);
  const i = this.options.updateTag(t.tagname, n, t[":@"]);
  i === !1 || (typeof i == "string" && (t.tagname = i), e.addChild(t, r));
}
const Dr = function(e, t, n) {
  if (e.indexOf("&") === -1)
    return e;
  const r = this.options.processEntities;
  if (!r.enabled || r.allowedTags && !r.allowedTags.includes(t) || r.tagFilter && !r.tagFilter(t, n))
    return e;
  for (let i in this.docTypeEntities) {
    const s = this.docTypeEntities[i], c = e.match(s.regx);
    if (c) {
      if (this.entityExpansionCount += c.length, r.maxTotalExpansions && this.entityExpansionCount > r.maxTotalExpansions)
        throw new Error(
          `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${r.maxTotalExpansions}`
        );
      const u = e.length;
      if (e = e.replace(s.regx, s.val), r.maxExpandedLength && (this.currentExpandedLength += e.length - u, this.currentExpandedLength > r.maxExpandedLength))
        throw new Error(
          `Total expanded content size exceeded: ${this.currentExpandedLength} > ${r.maxExpandedLength}`
        );
    }
  }
  if (e.indexOf("&") === -1) return e;
  for (const i of Object.keys(this.lastEntities)) {
    const s = this.lastEntities[i], c = e.match(s.regex);
    if (c && (this.entityExpansionCount += c.length, r.maxTotalExpansions && this.entityExpansionCount > r.maxTotalExpansions))
      throw new Error(
        `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${r.maxTotalExpansions}`
      );
    e = e.replace(s.regex, s.val);
  }
  if (e.indexOf("&") === -1) return e;
  if (this.options.htmlEntities)
    for (const i of Object.keys(this.htmlEntities)) {
      const s = this.htmlEntities[i], c = e.match(s.regex);
      if (c && (this.entityExpansionCount += c.length, r.maxTotalExpansions && this.entityExpansionCount > r.maxTotalExpansions))
        throw new Error(
          `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${r.maxTotalExpansions}`
        );
      e = e.replace(s.regex, s.val);
    }
  return e = e.replace(this.ampEntity.regex, this.ampEntity.val), e;
};
function wr(e, t, n, r) {
  return e && (r === void 0 && (r = t.child.length === 0), e = this.parseTextData(
    e,
    t.tagname,
    n,
    !1,
    t[":@"] ? Object.keys(t[":@"]).length !== 0 : !1,
    r
  ), e !== void 0 && e !== "" && t.add(this.options.textNodeName, e), e = ""), e;
}
function br(e, t, n, r) {
  return !!(t && t.has(r) || e && e.has(n));
}
function Fr(e, t, n = ">") {
  let r, i = "";
  for (let s = t; s < e.length; s++) {
    let c = e[s];
    if (r)
      c === r && (r = "");
    else if (c === '"' || c === "'")
      r = c;
    else if (c === n[0])
      if (n[1]) {
        if (e[s + 1] === n[1])
          return {
            data: i,
            index: s
          };
      } else
        return {
          data: i,
          index: s
        };
    else c === "	" && (c = " ");
    i += c;
  }
}
function Ce(e, t, n, r) {
  const i = e.indexOf(t, n);
  if (i === -1)
    throw new Error(r);
  return i + t.length - 1;
}
function xt(e, t, n, r = ">") {
  const i = Fr(e, t + 1, r);
  if (!i) return;
  let s = i.data;
  const c = i.index, u = s.search(/\s/);
  let o = s, f = !0;
  u !== -1 && (o = s.substring(0, u), s = s.substring(u + 1).trimStart());
  const m = o;
  if (n) {
    const a = o.indexOf(":");
    a !== -1 && (o = o.substr(a + 1), f = o !== i.data.substr(a + 1));
  }
  return {
    tagName: o,
    tagExp: s,
    closeIndex: c,
    attrExpPresent: f,
    rawTagName: m
  };
}
function $r(e, t, n) {
  const r = n;
  let i = 1;
  for (; n < e.length; n++)
    if (e[n] === "<")
      if (e[n + 1] === "/") {
        const s = Ce(e, ">", n, `${t} is not closed`);
        if (e.substring(n + 2, s).trim() === t && (i--, i === 0))
          return {
            tagContent: e.substring(r, n),
            i: s
          };
        n = s;
      } else if (e[n + 1] === "?")
        n = Ce(e, "?>", n + 1, "StopNode is not closed.");
      else if (e.substr(n + 1, 3) === "!--")
        n = Ce(e, "-->", n + 3, "StopNode is not closed.");
      else if (e.substr(n + 1, 2) === "![")
        n = Ce(e, "]]>", n, "StopNode is not closed.") - 2;
      else {
        const s = xt(e, n, ">");
        s && ((s && s.tagName) === t && s.tagExp[s.tagExp.length - 1] !== "/" && i++, n = s.closeIndex);
      }
}
function vt(e, t, n) {
  if (t && typeof e == "string") {
    const r = e.trim();
    return r === "true" ? !0 : r === "false" ? !1 : Nr(e, n);
  } else
    return Ut.isExist(e) ? e : "";
}
function hn(e, t, n) {
  const r = Number.parseInt(e, t);
  return r >= 0 && r <= 1114111 ? String.fromCodePoint(r) : n + e + ";";
}
function jr(e, t) {
  if (Ut.criticalProperties.includes(e))
    throw new Error(`[SECURITY] Invalid name: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`);
  return Ut.DANGEROUS_PROPERTY_NAMES.includes(e) ? t.onDangerousProperty(e) : e;
}
var Yr = Rr, yn = {};
function Vr(e, t) {
  return Ln(e, t);
}
function Ln(e, t, n) {
  let r;
  const i = {};
  for (let s = 0; s < e.length; s++) {
    const c = e[s], u = xr(c);
    let o = "";
    if (n === void 0 ? o = u : o = n + "." + u, u === t.textNodeName)
      r === void 0 ? r = c[u] : r += "" + c[u];
    else {
      if (u === void 0)
        continue;
      if (c[u]) {
        let f = Ln(c[u], t, o);
        const m = Br(f, t);
        c[":@"] ? vr(f, c[":@"], o, t) : Object.keys(f).length === 1 && f[t.textNodeName] !== void 0 && !t.alwaysCreateTextNode ? f = f[t.textNodeName] : Object.keys(f).length === 0 && (t.alwaysCreateTextNode ? f[t.textNodeName] = "" : f = ""), i[u] !== void 0 && i.hasOwnProperty(u) ? (Array.isArray(i[u]) || (i[u] = [i[u]]), i[u].push(f)) : t.isArray(u, o, m) ? i[u] = [f] : i[u] = f;
      }
    }
  }
  return typeof r == "string" ? r.length > 0 && (i[t.textNodeName] = r) : r !== void 0 && (i[t.textNodeName] = r), i;
}
function xr(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const r = t[n];
    if (r !== ":@") return r;
  }
}
function vr(e, t, n, r) {
  if (t) {
    const i = Object.keys(t), s = i.length;
    for (let c = 0; c < s; c++) {
      const u = i[c];
      r.isArray(u, n + "." + u, !0, !0) ? e[u] = [t[u]] : e[u] = t[u];
    }
  }
}
function Br(e, t) {
  const { textNodeName: n } = t, r = Object.keys(e).length;
  return !!(r === 0 || r === 1 && (e[n] || typeof e[n] == "boolean" || e[n] === 0));
}
yn.prettify = Vr;
const { buildOptions: Gr } = kt, Hr = Yr, { prettify: kr } = yn, Xr = Nn;
let qr = class {
  constructor(t) {
    this.externalEntities = {}, this.options = Gr(t);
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
      const s = Xr.validate(t, n);
      if (s !== !0)
        throw Error(`${s.err.msg}:${s.err.line}:${s.err.col}`);
    }
    const r = new Hr(this.options);
    r.addExternalEntities(this.externalEntities);
    const i = r.parseXml(t);
    return this.options.preserveOrder || i === void 0 ? i : kr(i, this.options);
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
var zr = qr;
const Wr = zr;
var Zr = {
  XMLParser: Wr
};
function Me(e, t = {}) {
  const n = t.debug === !0, r = t.silent === !0, i = `[uad-js:${e}]`;
  return {
    /** High-level lifecycle milestone. Always shown unless silent. */
    info(...s) {
      r || console.log(i, ...s);
    },
    /** Field-by-field detail. Only with `options.debug === true`. */
    debug(...s) {
      !r && n && console.log(i, ...s);
    },
    /** Recoverable problem worth a warning. */
    warn(...s) {
      r || console.warn(i, ...s);
    }
  };
}
const Qr = Me("codec"), Le = "#text", An = ":@", mn = "#comment", Jr = "?xml", Mn = '<?xml version="1.0" encoding="UTF-8"?>', Un = "@@UADJS_B64_", Kr = "@@", es = /^([^[\]]+)(?:\[(\d+)\])?$/;
function le(e, t = {}, n = "", r = []) {
  return { name: e, attrs: { ...t }, text: n, children: r };
}
function Dn(e) {
  const t = [];
  let n = "";
  for (const r of e) {
    if (r === null || typeof r != "object") continue;
    if (r[Le] !== void 0) {
      const u = r[Le];
      typeof u == "string" ? n += u : u && u[Le] !== void 0 && (n += String(u[Le]));
      continue;
    }
    if (r[mn] !== void 0 || r[Jr] !== void 0) continue;
    const i = Object.keys(r).find((u) => u !== An && u !== Le && u !== mn);
    if (!i) continue;
    const s = i.includes(":") ? i.slice(i.indexOf(":") + 1) : i, c = Dn(r[i] || []);
    t.push(le(s, r[An] || {}, c.text, c.elements));
  }
  return { elements: t, text: n };
}
function wn(e) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error("uad.js: XML input must be a non-empty string.");
  if (e.includes("\0"))
    throw new Error("uad.js: malformed XML (null byte in input).");
  const t = new Zr.XMLParser({
    preserveOrder: !0,
    ignoreAttributes: !1,
    attributeNamePrefix: "",
    textNodeName: Le,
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
  } catch (s) {
    throw new Error(`uad.js: malformed XML (${s.message}).`);
  }
  const r = Dn(n);
  if (r.elements.length !== 1)
    throw new Error("uad.js: malformed XML (multiple root elements).");
  const i = r.elements[0];
  if (!i) throw new Error("uad.js: malformed payload, no root element found.");
  return { declaration: Mn, root: i };
}
const ts = { "&": "&amp;", "<": "&lt;", ">": "&gt;" }, ns = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
function rs(e) {
  return String(e).replace(/[&<>]/g, (t) => ts[t]);
}
function ss(e) {
  return String(e).replace(/[&<>"]/g, (t) => ns[t]);
}
function jt(e) {
  const t = Object.entries(e.attrs || {}).filter(([, n]) => n != null && n !== "").map(([n, r]) => ` ${n}="${ss(r)}"`).join("");
  return `<${e.name}${t}`;
}
function bn(e, t, n, r) {
  const i = r.repeat(t);
  if (e.children && e.children.length > 0) {
    n.push(`${i}${jt(e)}>`);
    for (const c of e.children) bn(c, t + 1, n, r);
    n.push(`${i}</${e.name}>`);
    return;
  }
  const s = e.text === void 0 || e.text === null ? "" : String(e.text).trim();
  if (s === "") {
    n.push(`${i}${jt(e)}/>`);
    return;
  }
  n.push(`${i}${jt(e)}>${rs(s)}</${e.name}>`);
}
function Fn(e, t = {}) {
  const n = t.declaration === void 0 ? Mn : t.declaration, r = t.pretty !== !1, i = [];
  return n && i.push(n), bn(e, 0, i, r ? "  " : ""), r ? `${i.join(`
`)}
` : i.join("");
}
function Xt(e) {
  return e && e.children || [];
}
function x(e, t) {
  return !e || !e.children ? null : e.children.find((n) => n.name === t) || null;
}
function Pe(e, t) {
  return !e || !e.children ? [] : e.children.filter((n) => n.name === t);
}
function ue(e, t) {
  if (!e) return null;
  if (e.name === t) return e;
  for (const n of Xt(e)) {
    const r = ue(n, t);
    if (r) return r;
  }
  return null;
}
function Mt(e, t, n = []) {
  if (!e) return n;
  for (const r of Xt(e))
    r.name === t && n.push(r), Mt(r, t, n);
  return n;
}
function _t(e, t, n = []) {
  for (const r of Xt(e))
    t(r) && n.push(r), _t(r, t, n);
  return n;
}
function bt(e) {
  return e ? (e.text === void 0 || e.text === null ? "" : String(e.text)).trim() : "";
}
function W(e, t) {
  return bt(x(e, t));
}
function U(e, t, n = "") {
  if (!e || !e.attrs) return n;
  const r = e.attrs[t];
  return r == null ? n : String(r);
}
function os(e, t) {
  return e.text = t == null ? "" : String(t), e;
}
function is(e, t) {
  const n = es.exec(t);
  return n ? { name: n[1], index: n[2] === void 0 ? 0 : Number(n[2]) } : null;
}
function us(e, t) {
  const n = is(e, t);
  if (!n) return null;
  const r = e.children.filter((i) => i.name === n.name);
  for (; r.length <= n.index; ) {
    const i = le(n.name);
    e.children.push(i), r.push(i);
  }
  return r[n.index];
}
function qt(e) {
  const t = e.lastIndexOf("@");
  return t === -1 ? { segments: e.split("/").filter(Boolean), attribute: null } : { segments: e.slice(0, t).split("/").filter(Boolean), attribute: e.slice(t + 1) };
}
function p(e, t, n) {
  if (n == null || String(n).trim() === "") return !1;
  const { segments: r, attribute: i } = qt(t);
  let s = e;
  for (const c of r)
    if (s = us(s, c), !s) return !1;
  return i ? s.attrs[i] = String(n) : os(s, n), !0;
}
function ls(e, t) {
  const n = Math.max(0, t - 400), i = [...e.slice(n, t).matchAll(/<MIMETypeIdentifier>\s*([^<]+?)\s*<\/MIMETypeIdentifier>/g)];
  return i.length ? i[i.length - 1][1] : "";
}
function $n(e, t = {}) {
  const n = t.minBase64Length ?? 512, r = [], i = e.replace(/>([A-Za-z0-9+/=\s]{64,})</g, (s, c, u) => {
    if (c.includes(" ")) return s;
    const o = c.replace(/\s+/g, "");
    if (o.length < n || o.length % 4 !== 0) return s;
    const f = (/([A-Za-z_][\w.:-]*)[^<>]*>\s*$/.exec(e.slice(Math.max(0, u - 200), u + 1)) || [])[1] || "";
    if (!(/[+/=]/.test(o) || /(Data|Document|Image|File|Base64|Embedded|Object)/i.test(f))) return s;
    const a = r.length, T = `${Un}${a}${Kr}`;
    return r.push({
      id: `attachment-${a + 1}`,
      placeholder: T,
      mimeType: ls(e, u),
      length: o.length,
      base64: o
    }), `>${T}<`;
  });
  return r.length && Qr.info(`extracted ${r.length} base64 attachment(s) from XML`), { xml: i, attachments: r };
}
function gn(e, t) {
  const n = e.children.filter((r) => r.name === t.name);
  return n.length > 1 ? `${t.name}[${n.indexOf(t)}]` : t.name;
}
function jn(e, t, n = {}) {
  const r = n.format || "", i = n.consumedAttributes || null, s = n.excludeAttribute || ((o) => o === "xmlns" || o.startsWith("xmlns:") || o.startsWith("xlink:")), c = [], u = (o, f) => {
    if (!t.has(o)) {
      const m = i ? i.get(o) : null;
      for (const [a, T] of Object.entries(o.attrs || {}))
        s(a) || m && m.has(a) || c.push({ path: `${f}@${a}`, label: a, value: String(T), format: r });
    }
    if (o.children.length === 0) {
      const m = bt(o);
      m && !t.has(o) && c.push({ path: f, label: o.name, value: m, format: r });
      return;
    }
    for (const m of o.children) u(m, `${f}/${gn(o, m)}`);
  };
  for (const o of e.children) u(o, gn(e, o));
  return c;
}
function Yn(e, t = []) {
  if (!t || t.length === 0) return e;
  let n = e;
  for (const r of t)
    !r || !r.placeholder || (n = n.split(r.placeholder).join(r.base64));
  return n;
}
const In = 120;
function Vn(e) {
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
  return t = t.replace(/\s+/g, " ").trim(), t.length > In ? `${t.slice(0, In)}…` : t;
}
function Ft(e = {}) {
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
function Bt(e, { sourcePath: t, reason: n = "No target representation", value: r }) {
  return e.dropped.push({ sourcePath: t, reason: n, valuePreview: Vn(r) }), e;
}
function xn(e, { sourcePaths: t, targetPath: n, strategy: r = "addendum", note: i = "" }) {
  return e.combined.push({ sourcePaths: [].concat(t), targetPath: n, strategy: r, note: i }), e;
}
function Dt(e, { targetPath: t, severity: n = "warn" }) {
  return e.missing.push({ targetPath: t, severity: n }), e;
}
function wt(e, t) {
  return e.notes.push(String(t)), e;
}
function vn(e) {
  const t = e.sourceFormat ? `UAD ${e.sourceFormat}` : "UAD source", n = e.targetFormat ? `UAD ${e.targetFormat}` : "UAD target", r = e.formType ? ` (${e.formType})` : "";
  return e.message = `Converted ${t} -> ${n}${r}: ${e.dropped.length} dropped, ${e.combined.length} combined/spilled to addendum, ${e.missing.length} missing.`, e;
}
function cs(e) {
  return e == null ? !0 : typeof e == "string" ? e.trim() === "" : Array.isArray(e) ? e.length === 0 : !1;
}
const fs = 2e3;
function ps(e, t) {
  if (cs(t)) return !0;
  const n = String(t);
  if (n.includes(Un) || n.length > fs) return !0;
  const r = String(e).toLowerCase();
  return !!(r.includes("xlink") || r.endsWith("mismoversionid") || r.endsWith(".base64") || r.endsWith(".placeholder") || r.endsWith(".mimetype"));
}
function Ts(e) {
  return (String(e).split(".").pop() || String(e)).replace(/\[\d+\]/g, "").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (r) => r.toUpperCase());
}
function Bn(e) {
  return e.filter((t) => !ps(t.path, t.value)).map((t) => `${Ts(t.path)}: ${Vn(t.value)}`).join(`
`);
}
const pe = "COMPARISON_DETAIL_EXTENSION/COMPARISON_DETAIL_EXTENSION_SECTION/COMPARISON_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_DETAIL", Gt = "PROPERTY/PROPERTY_EXTENSION/PROPERTY_EXTENSION_SECTION/PROPERTY_EXTENSION_SECTION_DATA/PROPERTY_TYPE", Gn = "COMPARISON_VIEW_DETAIL_EXTENSION/COMPARISON_VIEW_DETAIL_EXTENSION_SECTION/COMPARISON_VIEW_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_VIEW_DETAIL", Hn = "COMPARISON_LOCATION_DETAIL_EXTENSION/COMPARISON_LOCATION_DETAIL_EXTENSION_SECTION/COMPARISON_LOCATION_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_LOCATION_DETAIL", kn = {
  Detached: "SingleFamily",
  Attached: "SingleFamily",
  Condominium: "Condo",
  Cooperative: "Cooperative",
  PUD: "PUD",
  ManufacturedHome: "ManufacturedHome",
  TwoToFourUnit: "MultiFamily"
}, Xn = {
  SingleFamily: "Detached",
  Condo: "Condominium",
  Cooperative: "Cooperative",
  PUD: "PUD",
  ManufacturedHome: "ManufacturedHome",
  MultiFamily: "TwoToFourUnit"
}, I = {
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
}, Es = {
  Over75: "Over75Percent",
  "25To75": "25To75Percent",
  Under25: "Under25Percent"
}, as = {
  Over75Percent: "Over75",
  "25To75Percent": "25To75",
  Under25Percent: "Under25"
};
function ds(e) {
  return e !== "PrimaryDwelling";
}
function hs(e) {
  if (e == null || String(e).trim() === "") return null;
  const t = String(e).trim(), [n, r] = t.split("."), i = Number(n) || 0, s = r && r[0] !== "0" ? 1 : 0;
  return i + s * 0.5;
}
function As(e) {
  const t = Number(e);
  if (!Number.isFinite(t)) return "";
  const n = Math.floor(t);
  return (t - n >= 0.5 ? 1 : 0) ? `${n}.1` : String(n);
}
function ms(e) {
  const t = /^(\d{4})-(\d{2})/.exec(String(e || "").trim());
  return t ? `${t[2]}/${t[1].slice(2)}` : "";
}
function gs(e) {
  const t = /^(\d{2})\/(\d{2}|\d{4})$/.exec(String(e || "").trim());
  return t ? `${t[2].length === 2 ? `20${t[2]}` : t[2]}-${t[1]}` : "";
}
const $t = {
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
    propertyTypeMap26: { ...kn, TwoToFourUnit: "MultiFamily" },
    propertyTypeMap36: { ...Xn, MultiFamily: "TwoToFourUnit" }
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
function Is(e) {
  return Object.values($t).find((t) => t.formTypeCode === e) || null;
}
function qn(e) {
  return $t[e] || null;
}
const Ss = "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION";
function Ns() {
  return le("VALUATION_RESPONSE");
}
function C(e, t) {
  const n = t.split("/").filter(Boolean);
  let r = e;
  for (const i of n) {
    const s = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(i);
    if (!s) return r;
    const c = s[2] === void 0 ? 0 : Number(s[2]), u = r.children.filter((o) => o.name === s[1]);
    for (; u.length <= c; ) {
      const o = le(s[1]);
      r.children.push(o), u.push(o);
    }
    r = u[c];
  }
  return r;
}
function j(e, t, n) {
  n == null || n === "" || p(e, t, String(n));
}
function Os(e, t) {
  var P, O, D, L, ce, ne, fe, te, g;
  const n = t.formType === "1025", r = t.formType === "1025", i = t.formType === "1004C", s = t.formType === "1004MC", c = t.formType === "1025", u = [], o = Array.isArray((P = e == null ? void 0 : e.improvements) == null ? void 0 : P.structures) ? e.improvements.structures : [], f = o.filter(
    (d) => ds((d == null ? void 0 : d.structureType) || "PrimaryDwelling")
  );
  f.length && u.push({
    sourcePaths: f.map(
      (d) => `improvements.structures[${o.indexOf(d)}]`
    ),
    note: `${f.length} structure(s) have no UAD 2.6 data point (ADU, detached garage) and were appended to the addendum`,
    entries: f.flatMap((d) => [
      { path: "improvements.structures.structureType", value: d == null ? void 0 : d.structureType },
      { path: "improvements.structures.yearBuilt", value: d == null ? void 0 : d.yearBuilt },
      { path: "improvements.structures.glaSqFt", value: d == null ? void 0 : d.glaSqFt },
      { path: "improvements.structures.bedrooms", value: d == null ? void 0 : d.bedrooms },
      { path: "improvements.structures.bathrooms", value: d == null ? void 0 : d.bathrooms },
      { path: "improvements.structures.conditionRating", value: d == null ? void 0 : d.conditionRating },
      { path: "improvements.structures.qualityRating", value: d == null ? void 0 : d.qualityRating }
    ])
  });
  const m = ((O = o[0]) == null ? void 0 : O.defects) || [];
  m.length && u.push({
    sourcePaths: m.map((d, N) => `improvements.structures[0].defects[${N}]`),
    note: `${m.length} defect(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: m.flatMap((d) => [
      { path: "improvements.defects.component", value: d == null ? void 0 : d.component },
      { path: "improvements.defects.severity", value: d == null ? void 0 : d.severity },
      { path: "improvements.defects.description", value: d == null ? void 0 : d.description },
      { path: "improvements.defects.costToRepair", value: d == null ? void 0 : d.costToRepair }
    ])
  });
  const a = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).filter(
    (d) => (d == null ? void 0 : d.title) !== t.addendumType
  );
  a.length && u.push({
    sourcePaths: a.map((d, N) => `addenda[${N}]`),
    note: `${a.length} addendum block(s) were appended to the 1004 Additional Features comment`,
    entries: a.map((d) => ({
      path: `addenda.${(d == null ? void 0 : d.title) || "General Addendum"}`,
      value: d == null ? void 0 : d.text
    }))
  }), (D = e == null ? void 0 : e.salesComparison) != null && D.comments && u.push({
    sourcePaths: ["salesComparison.comments"],
    note: "UAD 3.6 sales comparison commentary was appended to the addendum",
    entries: [{ path: "salesComparison.comments", value: e.salesComparison.comments }]
  });
  const T = [], M = (d, N) => {
    N != null && N !== "" && T.push({ path: d, value: N });
  }, y = (e == null ? void 0 : e.subject) || {};
  if (y.propertyType === "MultiFamily" && !c && M("subject.propertyType", y.propertyType), n || M("subject.unitCount", y.unitCount), i || (M("subject.manufactured.hudTag", (L = y.manufactured) == null ? void 0 : L.hudTag), M("subject.manufactured.serialNumber", (ce = y.manufactured) == null ? void 0 : ce.serialNumber), M("subject.manufactured.titleNumber", (ne = y.manufactured) == null ? void 0 : ne.titleNumber), M("subject.manufactured.foundationType", (fe = y.manufactured) == null ? void 0 : fe.foundationType)), !r)
    for (const [d, N] of (Array.isArray(y.rentSchedule) ? y.rentSchedule : []).entries())
      M(`subject.rentSchedule[${d}].unit`, N == null ? void 0 : N.unit), M(`subject.rentSchedule[${d}].monthlyRent`, N == null ? void 0 : N.monthlyRent), M(`subject.rentSchedule[${d}].leaseTerm`, N == null ? void 0 : N.leaseTerm);
  if (!s) {
    const d = ((te = e == null ? void 0 : e.neighborhood) == null ? void 0 : te.marketTrend) || {};
    M("neighborhood.marketTrend.months", d.months), M("neighborhood.marketTrend.medianSalePrice", d.medianSalePrice), M("neighborhood.marketTrend.daysOnMarket", d.daysOnMarket), M("neighborhood.marketTrend.supplyMonths", d.supplyMonths);
  }
  for (const [d, N] of (Array.isArray((g = e == null ? void 0 : e.salesComparison) == null ? void 0 : g.comparables) ? e.salesComparison.comparables : []).entries())
    for (const Z of ["dataSource", "verificationSource"])
      M(`salesComparison.comparables[${d}].${Z}`, N == null ? void 0 : N[Z]);
  T.length && u.push({
    sourcePaths: T.map((d) => d.path),
    note: `${T.length} field(s) from the 0.2.0 model have no UAD 2.6 mapping yet and were appended to the addendum`,
    entries: T
  });
  const G = (Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : []).filter(
    (d) => (d == null ? void 0 : d.format) !== "2.6"
  );
  return G.length && u.push({
    sourcePaths: G.map((d) => d.path),
    note: `${G.length} source field(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: G
  }), u;
}
function Rs(e, t = {}) {
  var Y, K, b, ee, Te, Ae, me, Ee, he, ge, Ie, Se, Ue, De, we, be, Fe, $e, je, Ye, Ve, xe, ve, Be, Ge, He, ke, Xe, qe, ze, We, Ze, Qe, Je, Ke, et, tt, nt, rt, st, ot, it, ut, lt, ct, ft, pt, Tt, Et, at, dt, ht, At, mt, gt, It, St, Nt, l, _, S, V, $, X, oe, k, Q, J, ae, Ne, Wt, Zt, Qt, Jt, Kt, en, tn, nn, rn, sn;
  const n = Me("compose", t), r = t.report || Ft(), i = qn(t.formType) || $t[1004];
  r.sourceFormat = r.sourceFormat || ((Y = e == null ? void 0 : e.metadata) == null ? void 0 : Y.sourceFormat) || "3.6", r.targetFormat = "2.6", r.formType = i.formType;
  const s = Ns(), c = C(s, I.property);
  p(C(s, I.report), "@AppraisalFormType", i.formTypeCode), p(C(s, I.report), "@AppraiserAdditionalFileIdentifier", (K = e == null ? void 0 : e.metadata) == null ? void 0 : K.appraisalId), p(C(s, I.report), "@AppraiserReportSignedDate", (b = e == null ? void 0 : e.metadata) == null ? void 0 : b.reportDate), p(C(s, "REPORT/FORM"), "@AppraisalReportContentName", i.reportContentName), p(C(s, I.lender), "@_UnparsedName", (ee = e == null ? void 0 : e.assignment) == null ? void 0 : ee.lenderName), p(C(s, I.lender), "@AppraisalFormsUnparsedAddress", (Te = e == null ? void 0 : e.assignment) == null ? void 0 : Te.lenderAddress), p(C(s, I.amc), "@GSEManagementCompanyName", (Ae = e == null ? void 0 : e.assignment) == null ? void 0 : Ae.amcName);
  const u = C(s, I.appraiser);
  p(u, "@_Name", (Ee = (me = e == null ? void 0 : e.assignment) == null ? void 0 : me.appraiser) == null ? void 0 : Ee.name);
  const o = C(s, I.appraiserLicense);
  p(o, "@_Type", ((ge = (he = e == null ? void 0 : e.assignment) == null ? void 0 : he.appraiser) == null ? void 0 : ge.licenseType) || "License"), p(o, "@_Identifier", (Se = (Ie = e == null ? void 0 : e.assignment) == null ? void 0 : Ie.appraiser) == null ? void 0 : Se.licenseId), p(o, "@_State", (De = (Ue = e == null ? void 0 : e.assignment) == null ? void 0 : Ue.appraiser) == null ? void 0 : De.state), (Array.isArray((we = e == null ? void 0 : e.assignment) == null ? void 0 : we.borrowerNames) ? e.assignment.borrowerNames : []).forEach((E, B) => {
    p(C(s, B === 0 ? I.borrowerName : `${I.borrowerName}[${B}]`), "@GSEBorrowerName", E);
  }), p(c, "@_StreetAddress", (Fe = (be = e == null ? void 0 : e.subject) == null ? void 0 : be.address) == null ? void 0 : Fe.street), p(c, "@_StreetAddress2", (je = ($e = e == null ? void 0 : e.subject) == null ? void 0 : $e.address) == null ? void 0 : je.unit), p(c, "@_City", (Ve = (Ye = e == null ? void 0 : e.subject) == null ? void 0 : Ye.address) == null ? void 0 : Ve.city), p(c, "@_State", (ve = (xe = e == null ? void 0 : e.subject) == null ? void 0 : xe.address) == null ? void 0 : ve.state), p(c, "@_PostalCode", (Ge = (Be = e == null ? void 0 : e.subject) == null ? void 0 : Be.address) == null ? void 0 : Ge.zip), p(c, "@_County", (ke = (He = e == null ? void 0 : e.subject) == null ? void 0 : He.address) == null ? void 0 : ke.county), p(C(s, I.legalDescription), "@_TextDescription", (Xe = e == null ? void 0 : e.subject) == null ? void 0 : Xe.legalDescription), p(C(s, I.parcel), "@GSEAssessorsParcelIdentifier", (qe = e == null ? void 0 : e.subject) == null ? void 0 : qe.parcelId);
  const a = (i.propertyTypeMap36 || Xn)[(ze = e == null ? void 0 : e.subject) == null ? void 0 : ze.propertyType];
  if (a) {
    const E = C(s, Gt);
    E.attrs.GSE_PropertyType = a, e.subject.propertyType === "PUD" && (E.attrs.GSE_PUDIndicator = "Y");
  }
  const T = ((We = e == null ? void 0 : e.subject) == null ? void 0 : We.condo) || {};
  if ([T.projectName, T.hoaDues, T.hoaPeriod, T.unitsInProject, T.projectPhase].some(
    (E) => E != null && E !== ""
  )) {
    const E = C(c, "PROJECT");
    p(E, "@_Name", T.projectName), j(E, "@_HomeownersAssociationDuesAmount", T.hoaDues), p(E, "@_HomeownersAssociationDuesPeriodType", T.hoaPeriod), j(E, "@_ProjectDwellingUnitCount", T.unitsInProject), p(E, "@_ProjectPhaseIdentifier", T.projectPhase);
  }
  if (i.formType === "1025" && (j(c, "@_UnitCount", (Ze = e == null ? void 0 : e.subject) == null ? void 0 : Ze.unitCount), (Array.isArray((Qe = e == null ? void 0 : e.subject) == null ? void 0 : Qe.rentSchedule) ? e.subject.rentSchedule : []).forEach((B, re) => {
    const Oe = C(s, `PROPERTY/RENT_SCHEDULE/RENT_SCHEDULE_UNIT[${re}]`);
    p(Oe, "@_UnitIdentifier", B == null ? void 0 : B.unit), j(Oe, "@_MonthlyRentAmount", B == null ? void 0 : B.monthlyRent), p(Oe, "@_LeaseTerm", B == null ? void 0 : B.leaseTerm);
  })), i.formType === "1004C") {
    const E = C(c, "MANUFACTURED_HOME");
    p(E, "@_HUDTagIdentifier", (Ke = (Je = e == null ? void 0 : e.subject) == null ? void 0 : Je.manufactured) == null ? void 0 : Ke.hudTag), p(E, "@_SerialNumber", (tt = (et = e == null ? void 0 : e.subject) == null ? void 0 : et.manufactured) == null ? void 0 : tt.serialNumber), p(E, "@_TitleNumber", (rt = (nt = e == null ? void 0 : e.subject) == null ? void 0 : nt.manufactured) == null ? void 0 : rt.titleNumber), p(E, "@_FoundationType", (ot = (st = e == null ? void 0 : e.subject) == null ? void 0 : st.manufactured) == null ? void 0 : ot.foundationType);
  }
  if (i.formType === "1004MC") {
    const E = C(c, "NEIGHBORHOOD/MARKET_CONDITIONS");
    j(E, "@_Months", (ut = (it = e == null ? void 0 : e.neighborhood) == null ? void 0 : it.marketTrend) == null ? void 0 : ut.months), j(E, "@_MedianSalePriceAmount", (ct = (lt = e == null ? void 0 : e.neighborhood) == null ? void 0 : lt.marketTrend) == null ? void 0 : ct.medianSalePrice), j(E, "@_DaysOnMarketCount", (pt = (ft = e == null ? void 0 : e.neighborhood) == null ? void 0 : ft.marketTrend) == null ? void 0 : pt.daysOnMarket), j(E, "@_SupplyMonthsCount", (Et = (Tt = e == null ? void 0 : e.neighborhood) == null ? void 0 : Tt.marketTrend) == null ? void 0 : Et.supplyMonths);
  }
  const y = C(s, I.salesContract);
  j(y, "@_Amount", (dt = (at = e == null ? void 0 : e.assignment) == null ? void 0 : at.contract) == null ? void 0 : dt.salePrice), p(y, "@_Date", (At = (ht = e == null ? void 0 : e.assignment) == null ? void 0 : ht.contract) == null ? void 0 : At.contractDate), ((gt = (mt = e == null ? void 0 : e.assignment) == null ? void 0 : mt.contract) == null ? void 0 : gt.isArmLength) !== null && ((St = (It = e == null ? void 0 : e.assignment) == null ? void 0 : It.contract) == null ? void 0 : St.isArmLength) !== void 0 && p(y, "@_ArmsLengthIndicator", e.assignment.contract.isArmLength ? "Y" : "N");
  const G = C(s, I.site);
  p(G, "@_AreaDescription", ((Nt = e == null ? void 0 : e.site) == null ? void 0 : Nt.areaDescription) || ((l = e == null ? void 0 : e.site) == null ? void 0 : l.areaSqFt)), p(G, "@_ZoningClassificationIdentifier", (_ = e == null ? void 0 : e.site) == null ? void 0 : _.zoningCode), p(G, "@_ZoningComplianceType", (S = e == null ? void 0 : e.site) == null ? void 0 : S.zoningCompliance);
  const P = C(s, I.neighborhood);
  p(P, "@_Name", (V = e == null ? void 0 : e.neighborhood) == null ? void 0 : V.name), p(P, "@PropertyNeighborhoodLocationType", ($ = e == null ? void 0 : e.neighborhood) == null ? void 0 : $.locationType), p(
    P,
    "@_BuiltupRangeType",
    Es[(X = e == null ? void 0 : e.neighborhood) == null ? void 0 : X.builtUp] || ((oe = e == null ? void 0 : e.neighborhood) == null ? void 0 : oe.builtUp)
  ), p(P, "@_PropertyValueTrendType", (k = e == null ? void 0 : e.neighborhood) == null ? void 0 : k.propertyValuesTrend);
  const O = (Array.isArray((Q = e == null ? void 0 : e.improvements) == null ? void 0 : Q.structures) ? e.improvements.structures : [])[0] || null, D = C(s, I.structure);
  j(D, "@PropertyStructureBuiltYear", O == null ? void 0 : O.yearBuilt), j(D, "@GrossLivingAreaSquareFeetCount", O == null ? void 0 : O.glaSqFt), j(D, "@TotalRoomCount", O == null ? void 0 : O.totalRooms), j(D, "@TotalBedroomCount", O == null ? void 0 : O.bedrooms), p(D, "@TotalBathroomCount", As(O == null ? void 0 : O.bathrooms));
  const L = C(s, I.salesComparison);
  j(
    L,
    "@ValueIndicatedBySalesComparisonApproachAmount",
    (J = e == null ? void 0 : e.reconciliation) == null ? void 0 : J.salesComparisonValue
  );
  const ce = C(s, `${I.comparableSale}[0]`);
  ce.attrs.PropertySequenceIdentifier = "0";
  const ne = C(ce, pe);
  p(ne, "@GSEOverallConditionType", (ae = e == null ? void 0 : e.improvements) == null ? void 0 : ae.overallCondition), p(ne, "@GSEQualityOfConstructionRatingType", (Ne = e == null ? void 0 : e.improvements) == null ? void 0 : Ne.overallQuality), (Array.isArray((Wt = e == null ? void 0 : e.salesComparison) == null ? void 0 : Wt.comparables) ? e.salesComparison.comparables : []).forEach((E, B) => {
    var on, un, ln, cn;
    const re = C(s, `${I.comparableSale}[${B + 1}]`);
    re.attrs.PropertySequenceIdentifier = String((E == null ? void 0 : E.index) || B + 1), j(re, "@PropertySalesAmount", E == null ? void 0 : E.salePrice), j(re, "@SalePriceTotalAdjustmentAmount", E == null ? void 0 : E.netAdjustment), j(re, "@AdjustedSalesPriceAmount", E == null ? void 0 : E.adjustedSalePrice);
    const Oe = C(re, "ADDRESS");
    Oe.attrs._StreetAddress = ((on = E == null ? void 0 : E.address) == null ? void 0 : on.street) || "", Oe.attrs._City = ((un = E == null ? void 0 : E.address) == null ? void 0 : un.city) || "", Oe.attrs._State = ((ln = E == null ? void 0 : E.address) == null ? void 0 : ln.state) || "", Oe.attrs._PostalCode = ((cn = E == null ? void 0 : E.address) == null ? void 0 : cn.zip) || "", j(C(re, "STRUCTURE"), "@GrossLivingAreaSquareFeetCount", E == null ? void 0 : E.glaSqFt);
    const de = C(re, pe);
    if (p(de, "@GSEOverallConditionType", E == null ? void 0 : E.condition), p(de, "@GSEQualityOfConstructionRatingType", E == null ? void 0 : E.quality), p(de, "@GSESaleType", E == null ? void 0 : E.saleType), j(de, "@GSEBedroomCount", E == null ? void 0 : E.bedrooms), (E == null ? void 0 : E.bathrooms) !== null && (E == null ? void 0 : E.bathrooms) !== void 0 && E.bathrooms !== "") {
      const fn = Math.floor(Number(E.bathrooms)), pn = Number(E.bathrooms) - fn >= 0.5 ? 1 : 0;
      p(de, "@GSEFullBathroomCount", String(fn)), pn && p(de, "@GSEHalfBathroomCount", String(pn));
    }
    j(de, "@GSEYearBuilt", E == null ? void 0 : E.yearBuilt), j(de, "@GSELotSizeArea", E == null ? void 0 : E.lotSizeSqFt), j(de, "@GSEGarageCarportCount", E == null ? void 0 : E.garageSpaces), j(de, "@GSEBasementFinishedArea", E == null ? void 0 : E.basementFinishedSqFt), p(C(re, Gn), "@GSEViewType", E == null ? void 0 : E.view), p(C(re, Hn), "@GSELocationType", E == null ? void 0 : E.location), p(C(re, Ss), "@GSEShortDateDescription", ms(E == null ? void 0 : E.saleDate));
  }), j(C(s, I.costAnalysis), "@ValueIndicatedByCostApproachAmount", (Zt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Zt.costApproachValue), j(
    C(s, I.incomeAnalysis),
    "@ValueIndicatedByIncomeApproachAmount",
    (Qt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Qt.incomeApproachValue
  ), j(C(s, I.valuation), "@PropertyAppraisedValueAmount", (Jt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Jt.indicatedValue), p(C(s, I.valuation), "@AppraisalEffectiveDate", (Kt = e == null ? void 0 : e.metadata) == null ? void 0 : Kt.effectiveDate), p(C(s, I.reconciliation), "@_SummaryComment", (en = e == null ? void 0 : e.reconciliation) == null ? void 0 : en.finalComments);
  const te = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).find(
    (E) => (E == null ? void 0 : E.title) === i.addendumType
  ), g = Os(e, i), d = g.map((E) => Bn(E.entries)).filter(Boolean).join(`
`), N = [(te == null ? void 0 : te.text) || "", d].filter(Boolean);
  if (N.length)
    if (t.spilloverToAddendum !== !1) {
      const E = C(s, I.propertyAnalysis);
      E.attrs._Type = i.addendumType, E.attrs._Comment = N.join(`
`);
      for (const B of g)
        xn(r, {
          sourcePaths: B.sourcePaths,
          targetPath: i.addendumCommentPath,
          strategy: "addendum",
          note: B.note
        });
      g.length && wt(r, `Spilled ${g.length} field group(s) into the 1004 Additional Features comment.`);
    } else
      for (const E of g)
        for (const B of E.entries)
          Bt(r, {
            sourcePath: B.path,
            reason: "No UAD 2.6 representation and spillover disabled",
            value: B.value
          });
  let Z = 0;
  for (const E of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    (E == null ? void 0 : E.format) !== "2.6" || !E.path || p(s, E.path, E.value) && (Z += 1);
  Z && wt(r, `Restored ${Z} unmapped 2.6 field(s) at their original paths.`);
  const A = Array.isArray(t.attachments) ? t.attachments : [];
  A.forEach((E, B) => {
    if (!(E != null && E.placeholder)) return;
    const re = C(
      s,
      B === 0 ? "REPORT/EMBEDDED_FILE/DOCUMENT" : `REPORT/EMBEDDED_FILE/DOCUMENT[${B}]`
    );
    E.mimeType && (re.attrs.MIMETypeIdentifier = E.mimeType), re.text = E.placeholder;
  }), (nn = (tn = e == null ? void 0 : e.subject) == null ? void 0 : tn.address) != null && nn.street || Dt(r, { targetPath: "subject.address.street" }), (((rn = e == null ? void 0 : e.reconciliation) == null ? void 0 : rn.indicatedValue) === null || ((sn = e == null ? void 0 : e.reconciliation) == null ? void 0 : sn.indicatedValue) === void 0) && Dt(r, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const v = Yn(Fn(s), A);
  return vn(r), n.info(`UAD 2.6 composed: ${r.message}`), r.combined.length && n.debug(`spilled: ${r.combined.map((E) => E.sourcePaths.join(", ")).join(" | ")}`), { xml: v, report: r };
}
function Ct(e) {
  if (Array.isArray(e)) return e.map(Ct);
  if (e !== null && typeof e == "object") {
    const t = {};
    for (const [n, r] of Object.entries(e)) t[n] = Ct(r);
    return t;
  }
  return e;
}
function Lt(e) {
  return e !== null && typeof e == "object" && !Array.isArray(e);
}
function zt(e, t) {
  if (!Lt(t)) return t === void 0 ? Ct(e) : t;
  const n = Lt(e) ? Ct(e) : {};
  for (const [r, i] of Object.entries(t))
    n[r] = Lt(i) && Lt(n[r]) ? zt(n[r], i) : Ct(i);
  return n;
}
function Ps() {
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
      marketTrend: { months: null, medianSalePrice: null, daysOnMarket: null, supplyMonths: null }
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
function Cs() {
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
function zn(e = {}) {
  return zt(Cs(), e);
}
function Wn(e = {}) {
  return zt(Ps(), e);
}
const _s = /^([^[\]]+)(?:\[(\d+)\])?$/;
function ys(e, t) {
  if (!e || !e.children) return null;
  const n = _s.exec(t);
  if (!n) return null;
  const r = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((i) => i.name === n[1])[r] || null;
}
function H(e, t, n, r) {
  const { segments: i, attribute: s } = qt(t);
  let c = e;
  const u = [];
  for (const o of i) {
    if (c = ys(c, o), !c) return "";
    u.push(c);
  }
  if (s) {
    for (const f of u.slice(0, -1)) n.add(f);
    const o = r.get(c) || /* @__PURE__ */ new Set();
    return o.add(s), r.set(c, o), U(c, s);
  }
  for (const o of u) n.add(o);
  return bt(c);
}
function F(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function Ls(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function ye(e, t, n, r) {
  for (const i of t) {
    const s = H(e, i, n, r);
    if (s) return s;
  }
  return "";
}
function Ms(e, t = {}) {
  const n = Me("parse", t), { xml: r, attachments: i } = $n(e, t), { root: s } = wn(r);
  if (s.name !== "VALUATION_RESPONSE")
    throw new Error(`uad.js: expected a UAD 2.6 VALUATION_RESPONSE root, found <${s.name}>.`);
  const c = Ft({ sourceFormat: "2.6" }), u = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), f = (g) => H(s, g, u, o), m = f(`${I.report}@AppraisalFormType`), a = Is(m) || $t[1004], T = Wn({ metadata: { sourceFormat: "2.6", formType: a.formType } });
  m && m !== a.formTypeCode && (T.metadata.sourceFormCode = m, c.notes.push(`Source declares AppraisalFormType "${m}"; parsed with the ${a.formType} adapter.`)), f("REPORT/FORM@AppraisalReportContentName"), T.metadata.appraisalId = f(`${I.report}@AppraiserAdditionalFileIdentifier`), T.metadata.reportDate = f(`${I.report}@AppraiserReportSignedDate`), T.metadata.effectiveDate = f(`${I.valuation}@AppraisalEffectiveDate`), T.assignment.lenderName = f(`${I.lender}@_UnparsedName`), T.assignment.lenderAddress = f(`${I.lender}@AppraisalFormsUnparsedAddress`), T.assignment.amcName = f(`${I.amc}@GSEManagementCompanyName`), T.assignment.appraiser.name = f(`${I.appraiser}@_Name`), T.assignment.appraiser.licenseId = f(`${I.appraiserLicense}@_Identifier`), T.assignment.appraiser.licenseType = f(`${I.appraiserLicense}@_Type`), T.assignment.appraiser.state = f(`${I.appraiserLicense}@_State`);
  const M = f(`${I.borrowerName}@GSEBorrowerName`);
  M && T.assignment.borrowerNames.push(M), T.subject.address.street = f(`${I.property}@_StreetAddress`), T.subject.address.unit = f(`${I.property}@_StreetAddress2`), T.subject.address.city = f(`${I.property}@_City`), T.subject.address.state = f(`${I.property}@_State`), T.subject.address.zip = f(`${I.property}@_PostalCode`), T.subject.address.county = f(`${I.property}@_County`), f(`${I.legalDescription}@_Type`), f(`${I.legalDescription}@_TypeOtherDescription`), T.subject.legalDescription = f(`${I.legalDescription}@_TextDescription`), T.subject.parcelId = f(`${I.parcel}@GSEAssessorsParcelIdentifier`);
  const y = f(`${Gt}@GSE_PropertyType`), G = a.propertyTypeMap26 || kn;
  T.subject.propertyType = G[y] || y, !T.subject.propertyType && f(`${Gt}@GSE_PUDIndicator`) === "Y" && (T.subject.propertyType = "PUD");
  const P = x(x(s, "PROPERTY"), "PROJECT");
  P && (T.subject.condo.projectName = H(P, "@_Name", u, o), T.subject.condo.hoaDues = F(
    H(P, "@_HomeownersAssociationDuesAmount", u, o)
  ), T.subject.condo.hoaPeriod = H(P, "@_HomeownersAssociationDuesPeriodType", u, o), T.subject.condo.unitsInProject = F(
    H(P, "@_ProjectDwellingUnitCount", u, o)
  ), T.subject.condo.projectPhase = H(P, "@_ProjectPhaseIdentifier", u, o)), T.assignment.contract.salePrice = F(f(`${I.salesContract}@_Amount`)), T.assignment.contract.contractDate = f(`${I.salesContract}@_Date`), T.assignment.contract.isArmLength = Ls(f(`${I.salesContract}@_ArmsLengthIndicator`)), T.site.areaDescription = f(`${I.site}@_AreaDescription`), T.site.areaSqFt = F(T.site.areaDescription), T.site.zoningCode = f(`${I.site}@_ZoningClassificationIdentifier`), T.site.zoningCompliance = f(`${I.site}@_ZoningComplianceType`), T.neighborhood.name = f(`${I.neighborhood}@_Name`), T.neighborhood.locationType = f(`${I.neighborhood}@PropertyNeighborhoodLocationType`), T.neighborhood.builtUp = as[f(`${I.neighborhood}@_BuiltupRangeType`)] || "", T.neighborhood.propertyValuesTrend = f(`${I.neighborhood}@_PropertyValueTrendType`);
  const O = x(x(s, "PROPERTY"), "STRUCTURE"), D = Mt(s, "COMPARABLE_SALE").find(
    (g) => U(g, "PropertySequenceIdentifier") === "0"
  );
  D && u.add(D);
  const L = [
    `${pe}@GSEOverallConditionType`,
    "COMPARISON_DETAIL@GSEOverallConditionType"
  ], ce = [
    `${pe}@GSEQualityOfConstructionRatingType`,
    "COMPARISON_DETAIL@GSEQualityOfConstructionRatingType"
  ], ne = D ? ye(D, L, u, o) : "", fe = D ? ye(D, ce, u, o) : "";
  T.improvements.overallQuality = fe, T.improvements.overallCondition = ne, T.improvements.structures.push({
    structureType: "PrimaryDwelling",
    yearBuilt: F(H(O, "@PropertyStructureBuiltYear", u, o)),
    glaSqFt: F(H(O, "@GrossLivingAreaSquareFeetCount", u, o)),
    totalRooms: F(H(O, "@TotalRoomCount", u, o)),
    bedrooms: F(H(O, "@TotalBedroomCount", u, o)),
    bathrooms: hs(H(O, "@TotalBathroomCount", u, o)),
    conditionRating: ne,
    qualityRating: fe,
    defects: []
  });
  for (const g of Mt(s, "COMPARABLE_SALE")) {
    const d = U(g, "PropertySequenceIdentifier");
    if (!d || d === "0") continue;
    const N = x(g, "ADDRESS");
    N && u.add(N);
    const Z = F(
      H(g, `${pe}@GSEFullBathroomCount`, u, o)
    ), A = F(
      H(g, `${pe}@GSEHalfBathroomCount`, u, o)
    );
    T.salesComparison.comparables.push(zn({
      index: Number(d),
      address: {
        street: U(N, "_StreetAddress"),
        city: U(N, "_City"),
        state: U(N, "_State"),
        zip: U(N, "_PostalCode")
      },
      salePrice: F(U(g, "PropertySalesAmount")),
      saleDate: gs(
        ye(
          g,
          [
            "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription",
            "COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription"
          ],
          u,
          o
        )
      ),
      glaSqFt: F(H(g, "STRUCTURE@GrossLivingAreaSquareFeetCount", u, o)),
      condition: ye(g, L, u, o),
      quality: ye(g, ce, u, o),
      netAdjustment: F(U(g, "SalePriceTotalAdjustmentAmount")),
      adjustedSalePrice: F(U(g, "AdjustedSalesPriceAmount")),
      saleType: H(g, `${pe}@GSESaleType`, u, o),
      bedrooms: F(
        H(g, `${pe}@GSEBedroomCount`, u, o)
      ),
      bathrooms: Z === null && A === null ? null : (Z || 0) + (A || 0) * 0.5,
      yearBuilt: F(
        H(g, `${pe}@GSEYearBuilt`, u, o)
      ),
      lotSizeSqFt: F(
        H(g, `${pe}@GSELotSizeArea`, u, o)
      ),
      garageSpaces: F(
        H(g, `${pe}@GSEGarageCarportCount`, u, o)
      ),
      basementFinishedSqFt: F(
        H(g, `${pe}@GSEBasementFinishedArea`, u, o)
      ),
      view: H(g, `${Gn}@GSEViewType`, u, o),
      location: H(g, `${Hn}@GSELocationType`, u, o),
      proximityMiles: null,
      weight: ""
    })), u.add(g);
  }
  T.reconciliation.salesComparisonValue = F(
    f(`${I.salesComparison}@ValueIndicatedBySalesComparisonApproachAmount`)
  ), T.reconciliation.costApproachValue = F(
    f(`${I.costAnalysis}@ValueIndicatedByCostApproachAmount`)
  ), T.reconciliation.incomeApproachValue = F(
    f(`${I.incomeAnalysis}@ValueIndicatedByIncomeApproachAmount`)
  ), T.reconciliation.indicatedValue = F(f(`${I.valuation}@PropertyAppraisedValueAmount`)), T.reconciliation.finalComments = ye(
    s,
    [`${I.reconciliation}@_SummaryComment`],
    u,
    o
  ), f("PROPERTY/PROPERTY_ANALYSIS@_Type");
  const te = f(a.addendumCommentPath);
  if (te && T.addenda.push({ title: a.addendumType, text: te }), a.formType === "1025") {
    T.subject.unitCount = F(f("PROPERTY@_UnitCount"));
    for (const g of Mt(s, "RENT_SCHEDULE_UNIT")) {
      const d = U(g, "_UnitIdentifier"), N = F(U(g, "_MonthlyRentAmount")), Z = U(g, "_LeaseTerm");
      (d || N !== null || Z) && T.subject.rentSchedule.push({ unit: d, monthlyRent: N, leaseTerm: Z }), u.add(g);
    }
  }
  if (a.formType === "1004C") {
    const g = x(x(s, "PROPERTY"), "MANUFACTURED_HOME");
    g && (T.subject.manufactured.hudTag = U(g, "_HUDTagIdentifier"), T.subject.manufactured.serialNumber = U(g, "_SerialNumber"), T.subject.manufactured.titleNumber = U(g, "_TitleNumber"), T.subject.manufactured.foundationType = U(g, "_FoundationType"), u.add(g));
  }
  if (a.formType === "1004MC") {
    const g = x(x(x(s, "PROPERTY"), "NEIGHBORHOOD"), "MARKET_CONDITIONS");
    g && (T.neighborhood.marketTrend.months = F(U(g, "_Months")), T.neighborhood.marketTrend.medianSalePrice = F(U(g, "_MedianSalePriceAmount")), T.neighborhood.marketTrend.daysOnMarket = F(U(g, "_DaysOnMarketCount")), T.neighborhood.marketTrend.supplyMonths = F(U(g, "_SupplyMonthsCount")), u.add(g));
  }
  return T.unmappedFields = jn(s, u, {
    format: "2.6",
    consumedAttributes: o,
    excludeAttribute: (g) => g === "xmlns" || g.startsWith("xmlns:") || g.startsWith("xlink:")
  }), c.notes.push(
    "UAD 2.6 Form 1004 v1.0 maps the primary grid columns. Comparable rows are taken as fully mapped, so other grid columns are not carried into the model."
  ), c.formType = T.metadata.formType, c.message = `Parsed UAD 2.6 (${T.metadata.formType}): ${T.improvements.structures.length} structure(s), ${T.salesComparison.comparables.length} comparable(s), ${T.unmappedFields.length} unmapped field(s), ${i.length} attachment(s).`, n.info(c.message), T.unmappedFields.length && n.debug(`unmapped paths: ${T.unmappedFields.map((g) => g.path).join(", ")}`), {
    sourceFormat: "2.6",
    formType: T.metadata.formType,
    data: T,
    attachments: i,
    report: c
  };
}
const Us = /^([^[\]]+)(?:\[(\d+)\])?$/, Sn = "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/VALUATION/VALUATION_RESPONSE/VALUATION_ANALYSES/VALUATION_ANALYSIS";
function Ds(e, t) {
  if (!e || !e.children) return null;
  const n = Us.exec(t);
  if (!n) return null;
  const r = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((i) => i.name === n[1])[r] || null;
}
function h(e, t, n) {
  const { segments: r, attribute: i } = qt(t);
  let s = e;
  const c = [];
  for (const u of r) {
    if (s = Ds(s, u), !s) return "";
    c.push(s);
  }
  for (const u of c) n.add(u);
  return i ? U(s, i) : bt(s);
}
function w(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function Yt(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function ws(e) {
  return e === "xmlns" || e.startsWith("xmlns:") || e.startsWith("xlink:") || e.startsWith("gse:") || e === "MISMOReferenceModelIdentifier";
}
function Pt(e, t) {
  return _t(e, (r) => r.name === "PARTY").find(
    (r) => _t(r, (i) => i.name === "ROLE_DETAIL").some(
      (i) => W(i, "PartyRoleType") === t
    )
  ) || null;
}
function Vt(e) {
  if (!e) return "";
  const t = ue(e, "NAME");
  if (!t) return "";
  const n = W(t, "FullName");
  return n || [W(t, "FirstName"), W(t, "MiddleName"), W(t, "LastName")].filter(Boolean).join(" ").trim();
}
function bs(e, t = {}) {
  const n = Me("parse", t), { xml: r, attachments: i } = $n(e, t), { root: s } = wn(r), c = Ft({ sourceFormat: "3.6" }), u = Wn(), o = /* @__PURE__ */ new Set(), f = ue(s, "VALUATION_ANALYSIS") || s, m = ue(s, "DEAL") || s;
  u.metadata.sourceFormat = "3.6", u.metadata.formType = "URAR";
  const a = W(
    x(x(f, "VALUATION_REPORT"), "VALUATION_REPORT_DETAIL"),
    "ValuationReportContentIdentifier"
  ), T = ue(s, "DOCUMENT_CLASS"), M = T ? W(T, "DocumentType") : "", y = {
    AppraisalReport: "URAR",
    ValuationUpdate: "AppraisalUpdate",
    ValuationCompletion: "CompletionReport"
  };
  y[M] && (u.metadata.formType = y[M]), u.metadata.formType !== "URAR" ? c.notes.push(
    `Source document type is "${M}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
  ) : a && !/URAR/i.test(a) && c.notes.push(
    `Source report content is "${a}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
  ), u.metadata.appraisalId = h(f, "VALUATION_REPORT/VALUATION_REPORT_DETAIL/AppraiserFileIdentifier", o), u.metadata.effectiveDate = h(
    f,
    "VALUATION_REPORT/VALUATION_RECONCILIATION/VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/AppraisalReportEffectiveDate",
    o
  ), u.metadata.reportDate = h(
    s,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    o
  );
  const G = Pt(m, "Lender");
  if (G) {
    u.assignment.lenderName = W(ue(G, "LEGAL_ENTITY_DETAIL"), "FullName");
    const A = ue(G, "ADDRESS");
    u.assignment.lenderAddress = A ? [
      W(A, "AddressLineText"),
      W(A, "CityName"),
      W(A, "StateCode"),
      W(A, "PostalCode")
    ].filter(Boolean).join(", ") : "";
  }
  const P = Pt(m, "ManagementCompany") || Pt(m, "AppraisalManagementCompany");
  P && (u.assignment.amcName = W(ue(P, "LEGAL_ENTITY_DETAIL"), "FullName") || Vt(P));
  const O = Pt(m, "Appraiser");
  if (O) {
    u.assignment.appraiser.name = Vt(O);
    const A = ue(O, "LICENSE_DETAIL");
    A && (u.assignment.appraiser.licenseId = W(A, "LicenseIdentifier"), u.assignment.appraiser.state = W(A, "LicenseIssuingAuthorityStateCode")), u.assignment.appraiser.licenseType = W(ue(O, "APPRAISER_LICENSE"), "AppraiserLicenseType"), u.assignment.appraiser.companyName = W(ue(O, "APPRAISER_DETAIL"), "AppraiserCompanyName");
  }
  for (const A of ["Borrower", "CoBorrower"]) {
    const v = Vt(Pt(m, A));
    v && u.assignment.borrowerNames.push(v);
  }
  const D = Pe(x(f, "PROPERTIES"), "PROPERTY"), L = D.find((A) => U(A, "ValuationUseType") === "SubjectProperty") || D[0] || null, ce = D.filter((A) => U(A, "ValuationUseType") === "SalesComparable");
  if (!L)
    c.missing.push({ targetPath: "PROPERTIES/PROPERTY[SubjectProperty]", severity: "error" });
  else {
    if (o.add(L), u.subject.address.street = h(L, "ADDRESS/AddressLineText", o), u.subject.address.unit = h(L, "ADDRESS/AddressAdditionalLineText", o), u.subject.address.city = h(L, "ADDRESS/CityName", o), u.subject.address.state = h(L, "ADDRESS/StateCode", o), u.subject.address.zip = h(L, "ADDRESS/PostalCode", o), u.subject.address.county = h(L, "ADDRESS/CountyName", o), u.subject.legalDescription = h(L, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", o), u.subject.parcelId = h(L, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION/ParcelIdentifier", o) || h(L, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION[1]/ParcelIdentifier", o), u.subject.propertyType = h(L, "PROPERTY_DETAIL/PropertyType", o), u.subject.unitCount = w(h(L, "PROPERTY_DETAIL/PropertyUnitCount", o)), u.subject.unitCount === null) {
      const b = ue(L, "PROPERTY_UNITS"), ee = b ? Pe(b, "PROPERTY_UNIT") : [];
      ee.length > 1 && (u.subject.unitCount = ee.length);
    }
    const A = x(L, "PROJECT");
    A && (u.subject.propertyType || (u.subject.propertyType = "Condo"), u.subject.condo.projectName = h(A, "PROJECT_DETAIL/ProjectName", o), u.subject.condo.unitsInProject = w(h(A, "PROJECT_DETAIL/ProjectDwellingUnitCount", o)), u.subject.condo.hoaDues = w(h(A, "PROJECT_DETAIL/HomeownersAssociationDuesAmount", o)), u.subject.condo.hoaPeriod = h(A, "PROJECT_DETAIL/HomeownersAssociationDuesPeriodType", o), u.subject.condo.projectPhase = h(A, "PROJECT_DETAIL/ProjectPhaseIdentifier", o));
    const v = x(L, "SITE");
    u.site.areaSqFt = w(h(v, "SITE_SIZE_LAYOUT/LotSizeAreaMeasure", o)), u.site.zoningCode = h(v, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", o), u.site.zoningCompliance = h(v, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", o);
    const Y = x(L, "NEIGHBORHOOD");
    u.neighborhood.name = h(Y, "NEIGHBORHOOD_DETAIL/NeighborhoodName", o), u.neighborhood.locationType = h(Y, "NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", o) || h(Y, "NEIGHBORHOOD_DETAIL/NeighborhoodLocationType", o), u.neighborhood.builtUp = h(Y, "NEIGHBORHOOD_DETAIL/BuiltUpRangeType", o), u.neighborhood.propertyValuesTrend = h(Y, "NEIGHBORHOOD_DETAIL/PropertyValueTrendType", o), u.improvements.overallQuality = h(L, "PROPERTY_DETAIL/OverallQualityRatingCode", o), u.improvements.overallCondition = h(L, "PROPERTY_DETAIL/OverallConditionRatingCode", o);
    for (const b of Pe(x(L, "IMPROVEMENTS"), "IMPROVEMENT")) {
      const ee = Yt(h(b, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/AccessoryDwellingUnitIndicator", o)) === !0, Te = h(b, "IMPROVEMENT_DETAIL/ImprovementType", o), Ae = w(h(b, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount", o)), me = w(h(b, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount", o));
      if (u.improvements.structures.push({
        structureType: ee ? "ADU" : Te === "Dwelling" ? "PrimaryDwelling" : Te || "PrimaryDwelling",
        yearBuilt: w(h(b, "IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", o)),
        glaSqFt: w(
          h(b, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", o)
        ),
        totalRooms: w(h(b, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/RoomCount", o)),
        bedrooms: w(h(b, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount", o)),
        bathrooms: Ae === null && me === null ? null : (Ae || 0) + (me || 0) * 0.5,
        conditionRating: h(b, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", o),
        qualityRating: h(b, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", o),
        defects: []
      }), u.improvements.structures.length === 1) {
        const Ee = x(b, "MANUFACTURED_HOME");
        Ee && (u.subject.propertyType || (u.subject.propertyType = "ManufacturedHome"), u.subject.manufactured.hudTag = h(
          Ee,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeHUDTagIdentifier",
          o
        ), u.subject.manufactured.serialNumber = h(
          Ee,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeSerialNumberIdentifier",
          o
        ), u.subject.manufactured.titleNumber = h(
          Ee,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeTitleIdentifier",
          o
        ), u.subject.manufactured.foundationType = h(
          Ee,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeFoundationType",
          o
        ));
        for (const he of Pe(x(b, "PROPERTY_UNITS"), "PROPERTY_UNIT")) {
          const ge = w(h(he, "PROPERTY_UNIT_DETAIL/MonthlyRentAmount", o)), Ie = h(he, "PROPERTY_UNIT_DETAIL/LeaseTerm", o), Se = h(he, "PROPERTY_UNIT_DETAIL/UnitIdentifier", o);
          (ge !== null || Ie || Se) && u.subject.rentSchedule.push({ unit: Se, monthlyRent: ge, leaseTerm: Ie });
        }
      }
    }
    const K = u.improvements.structures[0];
    for (const b of _t(x(L, "PROPERTY_DEFECT"), (ee) => ee.name === "DEFECT")) {
      const ee = Yt(h(b, "DEFECT_DETAIL/DefectItemAffectsSoundnessStructuralIntegrityIndicator", o)), Te = {
        component: h(b, "DEFECT_DETAIL/DefectComponentLabelType", o),
        severity: ee === !0 ? "Structural" : "Cosmetic",
        description: h(b, "DEFECT_DETAIL/DefectItemDescription", o),
        costToRepair: w(h(b, "DEFECT_DETAIL/DefectItemEstimatedCostToRepairAmount", o))
      };
      K ? K.defects.push(Te) : u.improvements.structures.push({ structureType: "PrimaryDwelling", defects: [Te] });
    }
    u.assignment.contract.salePrice = w(
      h(L, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractAmount", o)
    ), u.assignment.contract.contractDate = h(
      L,
      "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractDate",
      o
    ), u.assignment.contract.isArmLength = Yt(
      h(L, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/ArmsLengthIndicator", o)
    ), u.assignment.contract.concessionAmount = w(
      h(L, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/TotalSalesConcessionAmount", o)
    );
  }
  const ne = /* @__PURE__ */ new Map();
  ce.forEach((A, v) => {
    o.add(A);
    const Y = w(
      h(A, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount", o)
    ), K = w(
      h(A, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount", o)
    ), b = zn({
      index: w(h(A, "COMPARABLE/COMPARABLE_DETAIL/PropertyOrdinalNumber", o)) ?? v + 1,
      address: {
        street: h(A, "ADDRESS/AddressLineText", o),
        city: h(A, "ADDRESS/CityName", o),
        state: h(A, "ADDRESS/StateCode", o),
        zip: h(A, "ADDRESS/PostalCode", o)
      },
      salePrice: w(
        h(A, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionAmount", o)
      ),
      saleDate: h(A, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferDate", o),
      saleType: h(A, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionType", o),
      glaSqFt: w(
        h(A, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", o)
      ),
      bedrooms: w(h(A, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount", o)),
      bathrooms: Y === null && K === null ? null : (Y || 0) + (K || 0) * 0.5,
      yearBuilt: w(
        h(A, "IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", o)
      ),
      lotSizeSqFt: w(h(A, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", o)),
      garageSpaces: w(
        h(A, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/GarageCarportCount", o)
      ),
      basementFinishedSqFt: w(
        h(A, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure", o)
      ),
      view: h(A, "SITE/SITE_VIEWS/SITE_VIEW/ViewType", o),
      location: h(A, "COMPARABLE/COMPARABLE_DETAIL/PropertyLocationType", o),
      condition: h(A, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", o),
      quality: h(A, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", o),
      netAdjustment: w(h(A, "COMPARABLE/COMPARABLE_DETAIL/SalePriceNetTotalAdjustmentAmount", o)),
      adjustedSalePrice: w(h(A, "COMPARABLE/COMPARABLE_DETAIL/AdjustedSalesPriceAmount", o)),
      proximityMiles: w(
        h(A, "COMPARABLE/COMPARABLE_DETAIL/ProximityToSubjectDistanceLinearMeasure", o)
      ),
      weight: h(A, "COMPARABLE/COMPARABLE_DETAIL/ComparableWeightType", o)
    });
    u.salesComparison.comparables.push(b);
    const ee = U(A, "xlink:label");
    ee && ne.set(ee, b);
  });
  const fe = /* @__PURE__ */ new Map(), te = ue(s, "DATA_SOURCES");
  if (te)
    for (const A of Pe(te, "DATA_SOURCE")) {
      const v = U(A, "xlink:label");
      v && fe.set(v, {
        node: A,
        type: W(A, "DataSourceType")
      });
    }
  const g = ue(s, "RELATIONSHIPS");
  if (g)
    for (const A of Pe(g, "RELATIONSHIP")) {
      if (!(U(A, "xlink:arcrole") || "").endsWith("DATA_SOURCE_IsDataSourceFor_PROPERTY")) continue;
      const Y = fe.get(U(A, "xlink:from")), K = ne.get(U(A, "xlink:to"));
      if (!Y || !K || !Y.type) continue;
      Y.type === "ExteriorInspection" || Y.type === "PhysicalMeasurement" ? K.verificationSource || (K.verificationSource = Y.type) : K.dataSource || (K.dataSource = Y.type), o.add(Y.node), o.add(A);
    }
  if (g)
    for (const A of Pe(g, "RELATIONSHIP")) {
      const v = U(A, "xlink:arcrole") || "";
      v.endsWith("DATA_SOURCE_IsDataSourceFor_PROPERTY") || (u.relationships.push({
        arcrole: v,
        from: U(A, "xlink:from") || "",
        to: U(A, "xlink:to") || ""
      }), o.add(A));
    }
  const d = x(f, "VALUATION_REPORT"), N = x(d, "APPROACH_TO_VALUE");
  u.salesComparison.comments = h(
    N,
    "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/SalesComparisonCommentDescription",
    o
  ), u.reconciliation.salesComparisonValue = w(
    h(N, "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/ValueIndicatedBySalesComparisonAmount", o)
  ), u.reconciliation.costApproachValue = w(
    h(N, "COST_APPROACH/COST_APPROACH_DETAIL/ValueIndicatedByCostApproachAmount", o)
  ), u.reconciliation.incomeApproachValue = w(
    h(N, "INCOME_APPROACH/INCOME_APPROACH_DETAIL/ValueIndicatedByIncomeApproachAmount", o)
  );
  const Z = x(d, "VALUATION_RECONCILIATION");
  u.reconciliation.indicatedValue = w(
    h(Z, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/OpinionOfValueAmount", o)
  ), u.reconciliation.asIsCondition = h(
    Z,
    "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/PropertyAsIsConditionRatingCode",
    o
  ), u.reconciliation.finalComments = h(
    Z,
    "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription",
    o
  );
  for (const A of _t(d, (v) => v.name === "VALUATION_COMMENTARY")) {
    o.add(A);
    const v = W(A, "ValuationAnalysisCategoryType") || "General Addendum", Y = W(A, "ValuationCommentText");
    Y && u.addenda.push({ title: v, text: Y });
  }
  return u.unmappedFields = jn(f, o, {
    format: "3.6",
    excludeAttribute: ws
  }), c.formType = u.metadata.formType, c.message = `Parsed UAD 3.6 (${u.metadata.formType}): ${u.improvements.structures.length} structure(s), ${u.salesComparison.comparables.length} comparable(s), ${u.unmappedFields.length} unmapped field(s), ${i.length} attachment(s).`, n.info(c.message), u.unmappedFields.length && n.debug(`unmapped paths: ${u.unmappedFields.map((A) => A.path).join(", ")}`), {
    sourceFormat: "3.6",
    formType: u.metadata.formType,
    data: u,
    attachments: i,
    report: c
  };
}
const Fs = "http://www.mismo.org/residential/2009/schemas", $s = "http://www.w3.org/1999/xlink", js = "http://www.datamodelextension.org", Ys = "3.6.0366";
function Vs() {
  return le("MESSAGE", {
    "xmlns:xlink": $s,
    xmlns: Fs,
    "xmlns:gse": js,
    MISMOReferenceModelIdentifier: Ys
  });
}
function R(e, t) {
  const n = t.split("/");
  let r = e;
  for (const i of n) {
    const s = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(i);
    if (!s) return r;
    const c = s[2] === void 0 ? 0 : Number(s[2]), u = r.children.filter((o) => o.name === s[1]);
    for (; u.length <= c; ) {
      const o = le(s[1]);
      r.children.push(o), u.push(o);
    }
    r = u[c];
  }
  return r;
}
function q(e, t, n) {
  n == null || n === "" || p(e, t, String(n));
}
function xs(e, t, n) {
  const r = R(e, t);
  for (const [i, s] of Object.entries(n))
    s != null && s !== "" && (r.attrs[i] = String(s));
  return r;
}
function vs(e, t = {}) {
  var v, Y, K, b, ee, Te, Ae, me, Ee, he, ge, Ie, Se, Ue, De, we, be, Fe, $e, je, Ye, Ve, xe, ve, Be, Ge, He, ke, Xe, qe, ze, We, Ze, Qe, Je, Ke, et, tt, nt, rt, st, ot, it, ut, lt, ct, ft, pt, Tt, Et, at, dt, ht, At, mt, gt, It, St, Nt;
  const n = Me("compose", t), r = Ft({ sourceFormat: ((v = e == null ? void 0 : e.metadata) == null ? void 0 : v.sourceFormat) || "3.6", targetFormat: "3.6" });
  r.formType = t.formType || ((Y = e == null ? void 0 : e.metadata) == null ? void 0 : Y.formType) || "URAR";
  const i = Vs(), s = R(i, Sn), c = xs(s, "PROPERTIES/PROPERTY", { ValuationUseType: "SubjectProperty" });
  if (p(c, "ADDRESS/AddressLineText", (b = (K = e == null ? void 0 : e.subject) == null ? void 0 : K.address) == null ? void 0 : b.street), p(c, "ADDRESS/AddressAdditionalLineText", (Te = (ee = e == null ? void 0 : e.subject) == null ? void 0 : ee.address) == null ? void 0 : Te.unit), p(c, "ADDRESS/CityName", (me = (Ae = e == null ? void 0 : e.subject) == null ? void 0 : Ae.address) == null ? void 0 : me.city), p(c, "ADDRESS/StateCode", (he = (Ee = e == null ? void 0 : e.subject) == null ? void 0 : Ee.address) == null ? void 0 : he.state), p(c, "ADDRESS/PostalCode", (Ie = (ge = e == null ? void 0 : e.subject) == null ? void 0 : ge.address) == null ? void 0 : Ie.zip), p(c, "ADDRESS/CountyName", (Ue = (Se = e == null ? void 0 : e.subject) == null ? void 0 : Se.address) == null ? void 0 : Ue.county), p(c, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", (De = e == null ? void 0 : e.subject) == null ? void 0 : De.legalDescription), (we = e == null ? void 0 : e.subject) != null && we.parcelId) {
    const l = R(c, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION");
    l.attrs.ParcelIdentificationType = "AssessorUnformattedIdentifier", p(l, "ParcelIdentifier", e.subject.parcelId);
  }
  p(c, "PROPERTY_DETAIL/PropertyType", (be = e == null ? void 0 : e.subject) == null ? void 0 : be.propertyType), q(c, "PROPERTY_DETAIL/PropertyUnitCount", (Fe = e == null ? void 0 : e.subject) == null ? void 0 : Fe.unitCount);
  const u = (($e = e == null ? void 0 : e.subject) == null ? void 0 : $e.condo) || {};
  if ([u.projectName, u.hoaDues, u.hoaPeriod, u.unitsInProject, u.projectPhase].some(
    (l) => l != null && l !== ""
  )) {
    const l = R(c, "PROJECT/PROJECT_DETAIL");
    p(l, "ProjectName", u.projectName), q(l, "ProjectDwellingUnitCount", u.unitsInProject), q(l, "HomeownersAssociationDuesAmount", u.hoaDues), p(l, "HomeownersAssociationDuesPeriodType", u.hoaPeriod), p(l, "ProjectPhaseIdentifier", u.projectPhase);
  }
  q(c, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", (je = e == null ? void 0 : e.site) == null ? void 0 : je.areaSqFt), p(c, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", (Ye = e == null ? void 0 : e.site) == null ? void 0 : Ye.zoningCode), p(c, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", (Ve = e == null ? void 0 : e.site) == null ? void 0 : Ve.zoningCompliance), p(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/NeighborhoodName", (xe = e == null ? void 0 : e.neighborhood) == null ? void 0 : xe.name), p(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", (ve = e == null ? void 0 : e.neighborhood) == null ? void 0 : ve.locationType), p(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/BuiltUpRangeType", (Be = e == null ? void 0 : e.neighborhood) == null ? void 0 : Be.builtUp), p(
    c,
    "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyValueTrendType",
    (Ge = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ge.propertyValuesTrend
  ), p(c, "PROPERTY_DETAIL/OverallQualityRatingCode", (He = e == null ? void 0 : e.improvements) == null ? void 0 : He.overallQuality), p(c, "PROPERTY_DETAIL/OverallConditionRatingCode", (ke = e == null ? void 0 : e.improvements) == null ? void 0 : ke.overallCondition);
  const f = Array.isArray((Xe = e == null ? void 0 : e.improvements) == null ? void 0 : Xe.structures) ? e.improvements.structures : [];
  if (f.forEach((l, _) => {
    var oe;
    const S = R(c, `IMPROVEMENTS/IMPROVEMENT[${_}]`), V = R(S, "PROPERTY_UNITS/PROPERTY_UNIT"), $ = R(V, "PROPERTY_UNIT_DETAIL"), X = (l == null ? void 0 : l.structureType) === "ADU";
    if (p(
      R(S, "IMPROVEMENT_DETAIL"),
      "ImprovementType",
      X || (l == null ? void 0 : l.structureType) === "PrimaryDwelling" ? "Dwelling" : l == null ? void 0 : l.structureType
    ), p(R(S, "IMPROVEMENT_DETAIL"), "PropertyStructureBuiltYear", l == null ? void 0 : l.yearBuilt), q(V, "PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", l == null ? void 0 : l.glaSqFt), p($, "AccessoryDwellingUnitIndicator", String(X)), p($, "BedroomCount", l == null ? void 0 : l.bedrooms), p($, "RoomCount", l == null ? void 0 : l.totalRooms), p($, "InteriorConditionRatingCode", l == null ? void 0 : l.conditionRating), p($, "InteriorQualityRatingCode", l == null ? void 0 : l.qualityRating), (l == null ? void 0 : l.bathrooms) !== null && (l == null ? void 0 : l.bathrooms) !== void 0 && l.bathrooms !== "") {
      const k = Math.floor(Number(l.bathrooms)), Q = Number(l.bathrooms) - k >= 0.5 ? 1 : 0;
      p($, "FullBathroomCount", String(k)), Q && p($, "HalfBathroomCount", String(Q));
    }
    if (_ === 0) {
      const k = ((oe = e == null ? void 0 : e.subject) == null ? void 0 : oe.manufactured) || {};
      if ([
        k.hudTag,
        k.serialNumber,
        k.titleNumber,
        k.foundationType
      ].some((J) => J != null && J !== "")) {
        const J = R(S, "MANUFACTURED_HOME/MANUFACTURED_HOME_DETAIL");
        p(J, "ManufacturedHomeHUDTagIdentifier", k.hudTag), p(J, "ManufacturedHomeSerialNumberIdentifier", k.serialNumber), p(J, "ManufacturedHomeTitleIdentifier", k.titleNumber), p(J, "ManufacturedHomeFoundationType", k.foundationType);
      }
    }
  }), (Array.isArray((qe = e == null ? void 0 : e.subject) == null ? void 0 : qe.rentSchedule) ? e.subject.rentSchedule : []).forEach((l, _) => {
    const S = R(
      c,
      `IMPROVEMENTS/IMPROVEMENT[0]/PROPERTY_UNITS/PROPERTY_UNIT[${_}]/PROPERTY_UNIT_DETAIL`
    );
    p(S, "UnitIdentifier", l == null ? void 0 : l.unit), q(S, "MonthlyRentAmount", l == null ? void 0 : l.monthlyRent), p(S, "LeaseTerm", l == null ? void 0 : l.leaseTerm);
  }), (((ze = f[0]) == null ? void 0 : ze.defects) || []).forEach((l, _) => {
    const S = R(c, `PROPERTY_DEFECT/DEFECTS/DEFECT[${_}]`), V = R(S, "DEFECT_DETAIL");
    p(V, "DefectComponentLabelType", l == null ? void 0 : l.component), p(V, "DefectItemDescription", l == null ? void 0 : l.description), p(V, "DefectItemAffectsSoundnessStructuralIntegrityIndicator", String((l == null ? void 0 : l.severity) === "Structural")), q(V, "DefectItemEstimatedCostToRepairAmount", l == null ? void 0 : l.costToRepair);
  }), ((Ze = (We = e == null ? void 0 : e.assignment) == null ? void 0 : We.contract) == null ? void 0 : Ze.salePrice) !== null && ((Je = (Qe = e == null ? void 0 : e.assignment) == null ? void 0 : Qe.contract) == null ? void 0 : Je.salePrice) !== void 0) {
    const l = R(c, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL");
    p(l, "SalesContractAmount", e.assignment.contract.salePrice), p(l, "SalesContractDate", e.assignment.contract.contractDate), e.assignment.contract.isArmLength !== null && e.assignment.contract.isArmLength !== void 0 && p(l, "ArmsLengthIndicator", String(e.assignment.contract.isArmLength)), e.assignment.contract.concessionAmount !== null && e.assignment.contract.concessionAmount !== void 0 && p(l, "TotalSalesConcessionAmount", e.assignment.contract.concessionAmount);
  }
  const T = Array.isArray((Ke = e == null ? void 0 : e.salesComparison) == null ? void 0 : Ke.comparables) ? e.salesComparison.comparables : [];
  T.forEach((l, _) => {
    var oe, k, Q, J;
    const S = R(s, `PROPERTIES/PROPERTY[${_ + 1}]`);
    S.attrs.ValuationUseType = "SalesComparable", S.attrs["xlink:label"] = `PROPERTY_SALESCOMP${_ + 1}`, p(S, "ADDRESS/AddressLineText", (oe = l == null ? void 0 : l.address) == null ? void 0 : oe.street), p(S, "ADDRESS/CityName", (k = l == null ? void 0 : l.address) == null ? void 0 : k.city), p(S, "ADDRESS/StateCode", (Q = l == null ? void 0 : l.address) == null ? void 0 : Q.state), p(S, "ADDRESS/PostalCode", (J = l == null ? void 0 : l.address) == null ? void 0 : J.zip);
    const V = R(S, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL");
    if (q(
      S,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure",
      l == null ? void 0 : l.glaSqFt
    ), q(
      S,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure",
      l == null ? void 0 : l.basementFinishedSqFt
    ), p(V, "InteriorConditionRatingCode", l == null ? void 0 : l.condition), p(V, "InteriorQualityRatingCode", l == null ? void 0 : l.quality), q(V, "BedroomCount", l == null ? void 0 : l.bedrooms), q(V, "GarageCarportCount", l == null ? void 0 : l.garageSpaces), (l == null ? void 0 : l.bathrooms) !== null && (l == null ? void 0 : l.bathrooms) !== void 0 && l.bathrooms !== "") {
      const ae = Math.floor(Number(l.bathrooms)), Ne = Number(l.bathrooms) - ae >= 0.5 ? 1 : 0;
      p(V, "FullBathroomCount", String(ae)), Ne && p(V, "HalfBathroomCount", String(Ne));
    }
    q(
      S,
      "IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear",
      l == null ? void 0 : l.yearBuilt
    ), q(S, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", l == null ? void 0 : l.lotSizeSqFt), p(S, "SITE/SITE_VIEWS/SITE_VIEW/ViewType", l == null ? void 0 : l.view);
    const $ = R(S, "SALES_HISTORIES/SALES_HISTORY");
    p($, "OwnershipTransferTransactionType", l == null ? void 0 : l.saleType), q($, "OwnershipTransferTransactionAmount", l == null ? void 0 : l.salePrice), p($, "OwnershipTransferDate", l == null ? void 0 : l.saleDate);
    const X = R(S, "COMPARABLE/COMPARABLE_DETAIL");
    p(X, "PropertyOrdinalNumber", (l == null ? void 0 : l.index) ?? _ + 1), q(X, "SalePriceNetTotalAdjustmentAmount", l == null ? void 0 : l.netAdjustment), q(X, "AdjustedSalesPriceAmount", l == null ? void 0 : l.adjustedSalePrice), q(X, "ProximityToSubjectDistanceLinearMeasure", l == null ? void 0 : l.proximityMiles), p(X, "ComparableWeightType", l == null ? void 0 : l.weight), p(X, "PropertyLocationType", l == null ? void 0 : l.location);
  });
  const M = Sn.replace(/\/VALUATION_ANALYSIS$/, "");
  let y = 0;
  if (T.filter(
    (l) => (l == null ? void 0 : l.dataSource) || (l == null ? void 0 : l.verificationSource)
  ).length > 0) {
    let l = x(s, "DATA_SOURCES");
    l || (l = le("DATA_SOURCES"), s.children.unshift(l));
    const _ = R(i, `${M}/RELATIONSHIPS`);
    let S = 0;
    const V = ($, X, oe, k) => {
      if (!oe) return;
      const Q = `DATA_SOURCE_Comp${X + 1}_${k}`, J = R(l, `DATA_SOURCE[${S}]`);
      J.attrs["xlink:label"] = Q, p(J, "DataSourceType", oe);
      const ae = R(_, `RELATIONSHIP[${y}]`);
      ae.attrs["xlink:arcrole"] = "urn:fdc:mismo.org:2009:residential/DATA_SOURCE_IsDataSourceFor_PROPERTY", ae.attrs["xlink:from"] = Q, ae.attrs["xlink:to"] = `PROPERTY_SALESCOMP${X + 1}`, S += 1, y += 1;
    };
    T.forEach(($, X) => {
      V($, X, $ == null ? void 0 : $.dataSource, "DataSource"), V($, X, $ == null ? void 0 : $.verificationSource, "Verification");
    });
  }
  const P = Array.isArray(e == null ? void 0 : e.relationships) ? e.relationships : [];
  if (P.length > 0) {
    const l = R(i, `${M}/RELATIONSHIPS`);
    for (const _ of P) {
      const S = R(l, `RELATIONSHIP[${y}]`);
      S.attrs["xlink:arcrole"] = _.arcrole, S.attrs["xlink:from"] = _.from, S.attrs["xlink:to"] = _.to, y += 1;
    }
  }
  const O = (l, _) => {
    const S = le("PARTY");
    S.children.push(le("ROLES", {}, "", [le("ROLE", {}, "", [le("ROLE_DETAIL", {}, "", [le("PartyRoleType", {}, l)])])])), _(S), R(i, "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/PARTIES").children.push(S);
  };
  (et = e == null ? void 0 : e.assignment) != null && et.lenderName && O("Lender", (l) => {
    const _ = R(l, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL");
    if (p(_, "FullName", e.assignment.lenderName), e.assignment.lenderAddress) {
      const S = R(l, "ADDRESSES/ADDRESS");
      p(S, "AddressLineText", e.assignment.lenderAddress);
    }
  }), (tt = e == null ? void 0 : e.assignment) != null && tt.amcName && O("ManagementCompany", (l) => {
    p(R(l, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL"), "FullName", e.assignment.amcName);
  }), ((rt = (nt = e == null ? void 0 : e.assignment) == null ? void 0 : nt.appraiser) != null && rt.name || (ot = (st = e == null ? void 0 : e.assignment) == null ? void 0 : st.appraiser) != null && ot.licenseId) && O("Appraiser", (l) => {
    var V, $, X, oe, k;
    const _ = String(((V = e.assignment.appraiser) == null ? void 0 : V.name) || "").trim();
    if (_) {
      const Q = _.split(/\s+/), J = Q.length > 1 ? Q[0] : "", ae = Q.length > 1 ? Q.slice(1).join(" ") : _, Ne = R(l, "INDIVIDUAL/NAME");
      p(Ne, "FirstName", J), p(Ne, "LastName", ae);
    }
    const S = R(l, "ROLES/ROLE/LICENSES/LICENSE/LICENSE_DETAIL");
    if (p(S, "LicenseIdentifier", ($ = e.assignment.appraiser) == null ? void 0 : $.licenseId), p(S, "LicenseIssuingAuthorityStateCode", (X = e.assignment.appraiser) == null ? void 0 : X.state), (oe = e.assignment.appraiser) != null && oe.licenseType) {
      const Q = R(l, "ROLES/ROLE/APPRAISER_LICENSE");
      p(Q, "AppraiserLicenseType", e.assignment.appraiser.licenseType);
    }
    (k = e.assignment.appraiser) != null && k.companyName && p(R(l, "ROLES/ROLE/APPRAISER/APPRAISER_DETAIL"), "AppraiserCompanyName", e.assignment.appraiser.companyName);
  });
  for (const l of Array.isArray((it = e == null ? void 0 : e.assignment) == null ? void 0 : it.borrowerNames) ? e.assignment.borrowerNames : [])
    O("Borrower", (_) => {
      p(R(_, "INDIVIDUAL/NAME"), "FullName", l);
    });
  const D = R(s, "VALUATION_REPORT");
  p(R(D, "VALUATION_REPORT_DETAIL"), "AppraiserFileIdentifier", (ut = e == null ? void 0 : e.metadata) == null ? void 0 : ut.appraisalId);
  const L = R(D, "APPROACH_TO_VALUE/SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL");
  p(L, "SalesComparisonCommentDescription", (lt = e == null ? void 0 : e.salesComparison) == null ? void 0 : lt.comments), q(L, "ValueIndicatedBySalesComparisonAmount", (ct = e == null ? void 0 : e.reconciliation) == null ? void 0 : ct.salesComparisonValue), ((ft = e == null ? void 0 : e.reconciliation) == null ? void 0 : ft.costApproachValue) !== null && ((pt = e == null ? void 0 : e.reconciliation) == null ? void 0 : pt.costApproachValue) !== void 0 && q(
    R(D, "APPROACH_TO_VALUE/COST_APPROACH/COST_APPROACH_DETAIL"),
    "ValueIndicatedByCostApproachAmount",
    e.reconciliation.costApproachValue
  ), ((Tt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Tt.incomeApproachValue) !== null && ((Et = e == null ? void 0 : e.reconciliation) == null ? void 0 : Et.incomeApproachValue) !== void 0 && q(
    R(D, "APPROACH_TO_VALUE/INCOME_APPROACH/INCOME_APPROACH_DETAIL"),
    "ValueIndicatedByIncomeApproachAmount",
    e.reconciliation.incomeApproachValue
  );
  const ce = R(D, "VALUATION_RECONCILIATION"), ne = R(ce, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL");
  q(ne, "OpinionOfValueAmount", (at = e == null ? void 0 : e.reconciliation) == null ? void 0 : at.indicatedValue), p(ne, "AppraisalReportEffectiveDate", (dt = e == null ? void 0 : e.metadata) == null ? void 0 : dt.effectiveDate), p(ne, "PropertyAsIsConditionRatingCode", (ht = e == null ? void 0 : e.reconciliation) == null ? void 0 : ht.asIsCondition), p(ce, "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription", (At = e == null ? void 0 : e.reconciliation) == null ? void 0 : At.finalComments);
  const fe = Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : [];
  if (fe.length) {
    const l = R(D, "VALUATION_COMMENTARIES");
    for (const _ of fe) {
      const S = le("VALUATION_COMMENTARY");
      l.children.push(S), p(S, "ValuationAnalysisCategoryType", (_ == null ? void 0 : _.title) || "General Addendum"), p(S, "ValuationCommentText", _ == null ? void 0 : _.text);
    }
  }
  p(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    (mt = e == null ? void 0 : e.metadata) == null ? void 0 : mt.reportDate
  ), p(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DOCUMENT_CLASSIFICATION/DOCUMENT_CLASSES/DOCUMENT_CLASS/DocumentType",
    "AppraisalReport"
  );
  let te = 0;
  const g = [];
  for (const l of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    if (!(!l || !l.path)) {
      if (l.format && l.format !== "3.6") {
        g.push(l);
        continue;
      }
      p(s, l.path, l.value) ? te += 1 : Bt(r, {
        sourcePath: l.path,
        reason: "Unmapped 3.6 field could not be rebuilt at its recorded path",
        value: l.value
      });
    }
  if (te && wt(r, `Restored ${te} unmapped 3.6 field(s) at their original paths.`), g.length && t.spilloverToAddendum !== !1) {
    const l = Bn(g);
    if (l) {
      const _ = R(D, "VALUATION_COMMENTARIES"), S = le("VALUATION_COMMENTARY");
      _.children.push(S), p(S, "ValuationAnalysisCategoryType", "OtherSources"), p(S, "ValuationCommentText", l), xn(r, {
        sourcePaths: g.map((V) => V.path),
        targetPath: "VALUATION_REPORT/VALUATION_COMMENTARIES/VALUATION_COMMENTARY",
        strategy: "addendum",
        note: `${g.length} source-format field(s) had no 3.6 data point and were appended as a commentary`
      });
    }
  } else if (g.length)
    for (const l of g)
      Bt(r, {
        sourcePath: l.path,
        reason: "No 3.6 representation and spillover disabled",
        value: l.value
      });
  (It = (gt = e == null ? void 0 : e.subject) == null ? void 0 : gt.address) != null && It.street || Dt(r, { targetPath: "subject.address.street" }), (((St = e == null ? void 0 : e.reconciliation) == null ? void 0 : St.indicatedValue) === null || ((Nt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Nt.indicatedValue) === void 0) && Dt(r, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const d = Array.isArray(t.attachments) ? t.attachments : [], N = Fn(i), Z = d.filter(
    (l) => (l == null ? void 0 : l.placeholder) && !N.includes(l.placeholder)
  );
  Z.length && wt(
    r,
    `${Z.length} attachment(s) were not embedded in the 3.6 output; UAD 3.6 delivers documents as separate files. They remain in attachments[].`
  );
  const A = Yn(N, d);
  return vn(r), n.info(`UAD 3.6 composed: ${r.message}`), r.combined.length && n.debug(`spilled: ${r.combined.map((l) => l.sourcePaths.join(", ")).join(" | ")}`), { xml: A, report: r };
}
function Bs(e) {
  if (typeof e != "string" || e.trim() === "") return "unknown";
  const t = (/<(?!\?|!)([A-Za-z_][\w.:-]*)/.exec(e) || [])[1] || "", n = t.includes(":") ? t.slice(t.indexOf(":") + 1) : t;
  if (n === "VALUATION_RESPONSE") return "2.6";
  if (n === "MESSAGE") {
    const r = /MISMOReferenceModelIdentifier\s*=\s*"([^"]+)"/.exec(e);
    return !r || r[1].startsWith("3.6") ? "3.6" : "custom";
  }
  return "unknown";
}
function Gs(e, t = {}) {
  const n = Me("detect", t), r = t.sourceFormat || Bs(e);
  if (n.info(`format detected: ${r}`), r === "3.6") return bs(e, t);
  if (r === "2.6") return Ms(e, t);
  throw new Error(`uad.js: unsupported or unknown UAD format (${r}).`);
}
function Hs(e) {
  var i, s, c;
  const t = (i = e == null ? void 0 : e.metadata) == null ? void 0 : i.formType;
  if (t && t !== "URAR") return t;
  const n = (s = e == null ? void 0 : e.subject) == null ? void 0 : s.propertyType, r = ((c = e == null ? void 0 : e.subject) == null ? void 0 : c.unitCount) ?? 0;
  return n === "Condo" ? "1073" : n === "ManufacturedHome" ? "1004C" : n === "MultiFamily" || (n === "" || n === "SingleFamily") && r > 1 ? "1025" : "1004";
}
function ks(e, t = {}) {
  var s, c, u, o;
  const n = t.target || "3.6", r = /* @__PURE__ */ new Set(["FNM1004", "FNM1073", "FNM1025", "FNM1004C", "FNM1004MC"]), i = (s = e == null ? void 0 : e.metadata) == null ? void 0 : s.sourceFormCode;
  if (i && !r.has(i))
    throw new Error(
      `uad.js: source form ${i} is not supported (use 1004, 1073, 1025, 1004C or 1004MC).`
    );
  if (n === "3.6") {
    const f = t.formType || ((c = e == null ? void 0 : e.metadata) == null ? void 0 : c.formType) || "URAR";
    if (((u = e == null ? void 0 : e.metadata) == null ? void 0 : u.sourceFormat) === "3.6" && f !== "URAR")
      throw new Error(`uad.js: UAD 3.6 output supports the URAR only (got "${f}").`);
    return vs(e, { ...t, formType: "URAR" });
  }
  if (n === "2.6") {
    let f = t.formType || ((o = e == null ? void 0 : e.metadata) == null ? void 0 : o.formType) || "1004";
    if (f === "URAR" && (f = Hs(e)), !qn(f))
      throw new Error(
        `uad.js: unsupported UAD 2.6 form "${f}" (use 1004, 1073, 1025, 1004C or 1004MC).`
      );
    return Rs(e, { ...t, formType: f });
  }
  throw new Error(`uad.js: unsupported target format "${n}" (use "2.6" or "3.6").`);
}
function Ws(e, t = {}) {
  const n = Gs(e, t), { xml: r, report: i } = ks(n.data, {
    ...t,
    report: n.report,
    attachments: n.attachments
  });
  return { xml: r, data: n.data, attachments: n.attachments, report: i };
}
export {
  Fn as buildXml,
  ks as composeUad,
  Ws as convertUad,
  Me as createLogger,
  Ft as createReport,
  Wn as createUad36Record,
  Hs as detectUadForm,
  Bs as detectUadFormat,
  vn as finalizeReport,
  Gs as parseUad,
  wn as parseXml,
  Yn as rehydrateBase64,
  $n as stripBase64,
  Ps as uad36Defaults
};
