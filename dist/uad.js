var Nn = {}, Ct = {};
(function(e) {
  const t = ":A-Za-z_\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD", n = t + "\\-.\\d\\u00B7\\u0300-\\u036F\\u203F-\\u2040", r = "[" + t + "][" + n + "]*", i = new RegExp("^" + r + "$"), s = function(f, h) {
    const a = [];
    let T = h.exec(f);
    for (; T; ) {
      const M = [];
      M.startIndex = h.lastIndex - T[0].length;
      const _ = T.length;
      for (let D = 0; D < _; D++)
        M.push(T[D]);
      a.push(M), T = h.exec(f);
    }
    return a;
  }, l = function(f) {
    const h = i.exec(f);
    return !(h === null || typeof h > "u");
  };
  e.isExist = function(f) {
    return typeof f < "u";
  }, e.isEmptyObject = function(f) {
    return Object.keys(f).length === 0;
  }, e.merge = function(f, h, a) {
    if (h) {
      const T = Object.keys(h), M = T.length;
      for (let _ = 0; _ < M; _++)
        a === "strict" ? f[T[_]] = [h[T[_]]] : f[T[_]] = h[T[_]];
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
  e.isName = l, e.getAllMatches = s, e.nameRegexp = r, e.DANGEROUS_PROPERTY_NAMES = u, e.criticalProperties = o;
})(Ct);
const Bt = Ct, Zn = {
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
      let l = s;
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
          return o.trim().length === 0 ? a = "Invalid space after '<'." : a = "Tag '" + o + "' is an invalid name.", q("InvalidTag", a, oe(e, s));
        }
        const f = Kn(e, s);
        if (f === !1)
          return q("InvalidAttr", "Attributes for '" + o + "' have open quote.", oe(e, s));
        let h = f.value;
        if (s = f.index, h[h.length - 1] === "/") {
          const a = s - h.length;
          h = h.substring(0, h.length - 1);
          const T = dn(h, t);
          if (T === !0)
            r = !0;
          else
            return q(T.err.code, T.err.msg, oe(e, a + T.err.line));
        } else if (u)
          if (f.tagClosed) {
            if (h.trim().length > 0)
              return q("InvalidTag", "Closing tag '" + o + "' can't have attributes or invalid starting.", oe(e, l));
            if (n.length === 0)
              return q("InvalidTag", "Closing tag '" + o + "' has not been opened.", oe(e, l));
            {
              const a = n.pop();
              if (o !== a.tagName) {
                let T = oe(e, a.tagStartPos);
                return q(
                  "InvalidTag",
                  "Expected closing tag '" + a.tagName + "' (opened in line " + T.line + ", col " + T.col + ") instead of closing tag '" + o + "'.",
                  oe(e, l)
                );
              }
              n.length == 0 && (i = !0);
            }
          } else return q("InvalidTag", "Closing tag '" + o + "' doesn't have proper closing.", oe(e, s));
        else {
          const a = dn(h, t);
          if (a !== !0)
            return q(a.err.code, a.err.msg, oe(e, s - h.length + a.err.line));
          if (i === !0)
            return q("InvalidXml", "Multiple possible root nodes found.", oe(e, s));
          t.unpairedTags.indexOf(o) !== -1 || n.push({ tagName: o, tagStartPos: l }), r = !0;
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
              return q("InvalidChar", "char '&' is not expected.", oe(e, s));
            s = a;
          } else if (i === !0 && !Tn(e[s]))
            return q("InvalidXml", "Extra text at the end", oe(e, s));
        e[s] === "<" && s--;
      }
    } else {
      if (Tn(e[s]))
        continue;
      return q("InvalidChar", "char '" + e[s] + "' is not expected.", oe(e, s));
    }
  if (r) {
    if (n.length == 1)
      return q("InvalidTag", "Unclosed tag '" + n[0].tagName + "'.", oe(e, n[0].tagStartPos));
    if (n.length > 0)
      return q("InvalidXml", "Invalid '" + JSON.stringify(n.map((s) => s.tagName), null, 4).replace(/\r?\n/g, "") + "' found.", { line: 1, col: 1 });
  } else return q("InvalidXml", "Start tag expected.", 1);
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
        return q("InvalidXml", "XML declaration allowed only at the start of the document.", oe(e, t));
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
  const n = Bt.getAllMatches(e, er), r = {};
  for (let i = 0; i < n.length; i++) {
    if (n[i][1].length === 0)
      return q("InvalidAttr", "Attribute '" + n[i][2] + "' has no space in starting.", St(n[i]));
    if (n[i][3] !== void 0 && n[i][4] === void 0)
      return q("InvalidAttr", "Attribute '" + n[i][2] + "' is without value.", St(n[i]));
    if (n[i][3] === void 0 && !t.allowBooleanAttributes)
      return q("InvalidAttr", "boolean attribute '" + n[i][2] + "' is not allowed.", St(n[i]));
    const s = n[i][2];
    if (!rr(s))
      return q("InvalidAttr", "Attribute '" + s + "' is an invalid name.", St(n[i]));
    if (!r.hasOwnProperty(s))
      r[s] = 1;
    else
      return q("InvalidAttr", "Attribute '" + s + "' is repeated.", St(n[i]));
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
function q(e, t, n) {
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
  return Bt.isName(e);
}
function sr(e) {
  return Bt.isName(e);
}
function oe(e, t) {
  const n = e.substring(0, t).split(/\r?\n/);
  return {
    line: n.length,
    // column number is last line's length + 1, because column numbering starts at 1:
    col: n[n.length - 1].length + 1
  };
}
function St(e) {
  return e.startIndex + e[1].length;
}
var Gt = {};
const { DANGEROUS_PROPERTY_NAMES: On, criticalProperties: or } = Ct, Rn = (e) => On.includes(e) ? "__" + e : e, Pn = {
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
Gt.buildOptions = ur;
Gt.defaultOptions = Pn;
class cr {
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
var lr = cr;
const _n = Ct;
let fr = class {
  constructor(t) {
    this.suppressValidationErr = !t, this.options = t || {};
  }
  readDocType(t, n) {
    const r = /* @__PURE__ */ Object.create(null);
    let i = 0;
    if (t[n + 3] === "O" && t[n + 4] === "C" && t[n + 5] === "T" && t[n + 6] === "Y" && t[n + 7] === "P" && t[n + 8] === "E") {
      n = n + 9;
      let s = 1, l = !1, u = !1, o = "";
      for (; n < t.length; n++)
        if (t[n] === "<" && !u) {
          if (l && Re(t, "!ENTITY", n)) {
            n += 7;
            let f, h;
            if ([f, h, n] = this.readEntityExp(t, n + 1, this.suppressValidationErr), h.indexOf("&") === -1) {
              if (this.options.enabled !== !1 && this.options.maxEntityCount != null && i >= this.options.maxEntityCount)
                throw new Error(
                  `Entity count (${i + 1}) exceeds maximum allowed (${this.options.maxEntityCount})`
                );
              const a = f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
              r[f] = {
                regx: RegExp(`&${a};`, "g"),
                val: h
              }, i++;
            }
          } else if (l && Re(t, "!ELEMENT", n)) {
            n += 8;
            const { index: f } = this.readElementExp(t, n + 1);
            n = f;
          } else if (l && Re(t, "!ATTLIST", n))
            n += 8;
          else if (l && Re(t, "!NOTATION", n)) {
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
        } else t[n] === "[" ? l = !0 : o += t[n];
      if (s !== 0)
        throw new Error("Unclosed DOCTYPE");
    } else
      throw new Error("Invalid Tag instead of DOCTYPE");
    return { entities: r, i: n };
  }
  readEntityExp(t, n) {
    n = ue(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]) && t[n] !== '"' && t[n] !== "'"; )
      r += t[n], n++;
    if (Nt(r), n = ue(t, n), !this.suppressValidationErr) {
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
    n = ue(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      r += t[n], n++;
    !this.suppressValidationErr && Nt(r), n = ue(t, n);
    const i = t.substring(n, n + 6).toUpperCase();
    if (!this.suppressValidationErr && i !== "SYSTEM" && i !== "PUBLIC")
      throw new Error(`Expected SYSTEM or PUBLIC, found "${i}"`);
    n += i.length, n = ue(t, n);
    let s = null, l = null;
    if (i === "PUBLIC")
      [n, s] = this.readIdentifierVal(t, n, "publicIdentifier"), n = ue(t, n), (t[n] === '"' || t[n] === "'") && ([n, l] = this.readIdentifierVal(t, n, "systemIdentifier"));
    else if (i === "SYSTEM" && ([n, l] = this.readIdentifierVal(t, n, "systemIdentifier"), !this.suppressValidationErr && !l))
      throw new Error("Missing mandatory system identifier for SYSTEM notation");
    return { notationName: r, publicIdentifier: s, systemIdentifier: l, index: --n };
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
    n = ue(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      r += t[n], n++;
    if (!this.suppressValidationErr && !_n.isName(r))
      throw new Error(`Invalid element name: "${r}"`);
    n = ue(t, n);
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
    n = ue(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      r += t[n], n++;
    Nt(r), n = ue(t, n);
    let i = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      i += t[n], n++;
    if (!Nt(i))
      throw new Error(`Invalid attribute name: "${i}"`);
    n = ue(t, n);
    let s = "";
    if (t.substring(n, n + 8).toUpperCase() === "NOTATION") {
      if (s = "NOTATION", n += 8, n = ue(t, n), t[n] !== "(")
        throw new Error(`Expected '(', found "${t[n]}"`);
      n++;
      let u = [];
      for (; n < t.length && t[n] !== ")"; ) {
        let o = "";
        for (; n < t.length && t[n] !== "|" && t[n] !== ")"; )
          o += t[n], n++;
        if (o = o.trim(), !Nt(o))
          throw new Error(`Invalid notation name: "${o}"`);
        u.push(o), t[n] === "|" && (n++, n = ue(t, n));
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
    n = ue(t, n);
    let l = "";
    return t.substring(n, n + 8).toUpperCase() === "#REQUIRED" ? (l = "#REQUIRED", n += 8) : t.substring(n, n + 7).toUpperCase() === "#IMPLIED" ? (l = "#IMPLIED", n += 7) : [n, l] = this.readIdentifierVal(t, n, "ATTLIST"), {
      elementName: r,
      attributeName: i,
      attributeType: s,
      defaultValue: l,
      index: n
    };
  }
};
const ue = (e, t) => {
  for (; t < e.length && /\s/.test(e[t]); )
    t++;
  return t;
};
function Re(e, t, n) {
  for (let r = 0; r < t.length; r++)
    if (t[r] !== e[n + r + 1]) return !1;
  return !0;
}
function Nt(e) {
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
    return hr(n, 16);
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
      let l = Ar(r[3]);
      if (!t.leadingZeros && s.length > 0 && i && n[2] !== ".") return e;
      if (!t.leadingZeros && s.length > 0 && !i && n[1] !== ".") return e;
      if (t.leadingZeros && s === e) return 0;
      {
        const u = Number(n), o = "" + u;
        return o.search(/[eE]/) !== -1 ? t.eNotation ? u : e : n.indexOf(".") !== -1 ? o === "0" && l === "" || o === l || i && o === "-" + l ? u : e : s ? l === o || i + l === o ? u : e : n === o || n === i + o ? u : e;
      }
    } else
      return e;
  }
}
function Ar(e) {
  return e && e.indexOf(".") !== -1 && (e = e.replace(/0+$/, ""), e === "." ? e = "0" : e[0] === "." ? e = "0" + e : e[e.length - 1] === "." && (e = e.substr(0, e.length - 1))), e;
}
function hr(e, t) {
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
const Lt = Ct, _e = lr, Sr = pr, Nr = mr, Or = Ir;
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
      num_dec: { regex: /&#([0-9]{1,7});/g, val: (n, r) => An(r, 10, "&#") },
      num_hex: { regex: /&#x([0-9a-fA-F]{1,6});/g, val: (n, r) => An(r, 16, "&#x") }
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
function Cr(e, t, n, r, i, s, l) {
  if (e !== void 0 && (this.options.trimValues && !r && (e = e.trim()), e.length > 0)) {
    l || (e = this.replaceEntitiesValue(e, t, n));
    const u = this.options.tagValueProcessor(t, e, n, i, s);
    return u == null ? e : typeof u != typeof e || u !== e ? u : this.options.trimValues ? Vt(e, this.options.parseTagValue, this.options.numberParseOptions) : e.trim() === e ? Vt(e, this.options.parseTagValue, this.options.numberParseOptions) : e;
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
    const r = Lt.getAllMatches(e, yr), i = r.length, s = {};
    for (let l = 0; l < i; l++) {
      const u = this.resolveNameSpace(r[l][1]);
      if (this.ignoreAttributesFn(u, t))
        continue;
      let o = r[l][4], f = this.options.attributeNamePrefix + u;
      if (u.length)
        if (this.options.transformAttributeName && (f = this.options.transformAttributeName(f)), f = jr(f, this.options), o !== void 0) {
          this.options.trimValues && (o = o.trim()), o = this.replaceEntitiesValue(o, n, t);
          const h = this.options.attributeValueProcessor(u, o, t);
          h == null ? s[f] = o : typeof h != typeof o || h !== o ? s[f] = h : s[f] = Vt(
            o,
            this.options.parseAttributeValue,
            this.options.numberParseOptions
          );
        } else this.options.allowBooleanAttributes && (s[f] = !0);
    }
    if (!Object.keys(s).length)
      return;
    if (this.options.attributesGroupName) {
      const l = {};
      return l[this.options.attributesGroupName] = s, l;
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
  for (let l = 0; l < e.length; l++)
    if (e[l] === "<")
      if (e[l + 1] === "/") {
        const o = Pe(e, ">", l, "Closing Tag is not closed.");
        let f = e.substring(l + 2, o).trim();
        if (this.options.removeNSPrefix) {
          const T = f.indexOf(":");
          T !== -1 && (f = f.substr(T + 1));
        }
        this.options.transformTagName && (f = this.options.transformTagName(f)), n && (r = this.saveTextToParentTag(r, n, i));
        const h = i.substring(i.lastIndexOf(".") + 1);
        if (f && this.options.unpairedTags.indexOf(f) !== -1)
          throw new Error(`Unpaired tag can not be used as closing tag: </${f}>`);
        let a = 0;
        h && this.options.unpairedTags.indexOf(h) !== -1 ? (a = i.lastIndexOf(".", i.lastIndexOf(".") - 1), this.tagsNodeStack.pop()) : a = i.lastIndexOf("."), i = i.substring(0, a), n = this.tagsNodeStack.pop(), r = "", l = o;
      } else if (e[l + 1] === "?") {
        let o = Yt(e, l, !1, "?>");
        if (!o) throw new Error("Pi Tag is not closed.");
        if (r = this.saveTextToParentTag(r, n, i), !(this.options.ignoreDeclaration && o.tagName === "?xml" || this.options.ignorePiTags)) {
          const f = new _e(o.tagName);
          f.add(this.options.textNodeName, ""), o.tagName !== o.tagExp && o.attrExpPresent && (f[":@"] = this.buildAttributesMap(o.tagExp, i, o.tagName)), this.addChild(n, f, i, l);
        }
        l = o.closeIndex + 1;
      } else if (e.substr(l + 1, 3) === "!--") {
        const o = Pe(e, "-->", l + 4, "Comment is not closed.");
        if (this.options.commentPropName) {
          const f = e.substring(l + 4, o - 2);
          r = this.saveTextToParentTag(r, n, i), n.add(this.options.commentPropName, [{ [this.options.textNodeName]: f }]);
        }
        l = o;
      } else if (e.substr(l + 1, 2) === "!D") {
        const o = s.readDocType(e, l);
        this.docTypeEntities = o.entities, l = o.i;
      } else if (e.substr(l + 1, 2) === "![") {
        const o = Pe(e, "]]>", l, "CDATA is not closed.") - 2, f = e.substring(l + 9, o);
        r = this.saveTextToParentTag(r, n, i);
        let h = this.parseTextData(f, n.tagname, i, !0, !1, !0, !0);
        h == null && (h = ""), this.options.cdataPropName ? n.add(this.options.cdataPropName, [{ [this.options.textNodeName]: f }]) : n.add(this.options.textNodeName, h), l = o + 2;
      } else {
        let o = Yt(e, l, this.options.removeNSPrefix), f = o.tagName;
        const h = o.rawTagName;
        let a = o.tagExp, T = o.attrExpPresent, M = o.closeIndex;
        if (this.options.transformTagName) {
          const O = this.options.transformTagName(f);
          a === f && (a = O), f = O;
        }
        if (this.options.strictReservedNames && (f === this.options.commentPropName || f === this.options.cdataPropName || f === this.options.textNodeName || f === this.options.attributesGroupName))
          throw new Error(`Invalid tag name: ${f}`);
        n && r && n.tagname !== "!xml" && (r = this.saveTextToParentTag(r, n, i, !1));
        const _ = n;
        _ && this.options.unpairedTags.indexOf(_.tagname) !== -1 && (n = this.tagsNodeStack.pop(), i = i.substring(0, i.lastIndexOf("."))), f !== t.tagname && (i += i ? "." + f : f);
        const D = l;
        if (this.isItStopNode(this.stopNodesExact, this.stopNodesWildcard, i, f)) {
          let O = "";
          if (a.length > 0 && a.lastIndexOf("/") === a.length - 1)
            f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), i = i.substr(0, i.length - 1), a = f) : a = a.substr(0, a.length - 1), l = o.closeIndex;
          else if (this.options.unpairedTags.indexOf(f) !== -1)
            l = o.closeIndex;
          else {
            const $ = this.readStopNodeData(e, h, M + 1);
            if (!$) throw new Error(`Unexpected end of ${h}`);
            l = $.i, O = $.tagContent;
          }
          const R = new _e(f);
          f !== a && T && (R[":@"] = this.buildAttributesMap(a, i, f)), O && (O = this.parseTextData(O, f, i, !0, T, !0, !0)), i = i.substr(0, i.lastIndexOf(".")), R.add(this.options.textNodeName, O), this.addChild(n, R, i, D);
        } else {
          if (a.length > 0 && a.lastIndexOf("/") === a.length - 1) {
            if (f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), i = i.substr(0, i.length - 1), a = f) : a = a.substr(0, a.length - 1), this.options.transformTagName) {
              const R = this.options.transformTagName(f);
              a === f && (a = R), f = R;
            }
            const O = new _e(f);
            f !== a && T && (O[":@"] = this.buildAttributesMap(a, i, f)), this.addChild(n, O, i, D), i = i.substr(0, i.lastIndexOf("."));
          } else if (this.options.unpairedTags.indexOf(f) !== -1) {
            const O = new _e(f);
            f !== a && T && (O[":@"] = this.buildAttributesMap(a, i)), this.addChild(n, O, i, D), i = i.substr(0, i.lastIndexOf(".")), l = o.closeIndex;
            continue;
          } else {
            const O = new _e(f);
            if (this.tagsNodeStack.length > this.options.maxNestedTags)
              throw new Error("Maximum nested tags exceeded");
            this.tagsNodeStack.push(n), f !== a && T && (O[":@"] = this.buildAttributesMap(a, i, f)), this.addChild(n, O, i), n = O;
          }
          r = "", l = M;
        }
      }
    else
      r += e[l];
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
    const s = this.docTypeEntities[i], l = e.match(s.regx);
    if (l) {
      if (this.entityExpansionCount += l.length, r.maxTotalExpansions && this.entityExpansionCount > r.maxTotalExpansions)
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
    const s = this.lastEntities[i], l = e.match(s.regex);
    if (l && (this.entityExpansionCount += l.length, r.maxTotalExpansions && this.entityExpansionCount > r.maxTotalExpansions))
      throw new Error(
        `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${r.maxTotalExpansions}`
      );
    e = e.replace(s.regex, s.val);
  }
  if (e.indexOf("&") === -1) return e;
  if (this.options.htmlEntities)
    for (const i of Object.keys(this.htmlEntities)) {
      const s = this.htmlEntities[i], l = e.match(s.regex);
      if (l && (this.entityExpansionCount += l.length, r.maxTotalExpansions && this.entityExpansionCount > r.maxTotalExpansions))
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
    let l = e[s];
    if (r)
      l === r && (r = "");
    else if (l === '"' || l === "'")
      r = l;
    else if (l === n[0])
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
    else l === "	" && (l = " ");
    i += l;
  }
}
function Pe(e, t, n, r) {
  const i = e.indexOf(t, n);
  if (i === -1)
    throw new Error(r);
  return i + t.length - 1;
}
function Yt(e, t, n, r = ">") {
  const i = Fr(e, t + 1, r);
  if (!i) return;
  let s = i.data;
  const l = i.index, u = s.search(/\s/);
  let o = s, f = !0;
  u !== -1 && (o = s.substring(0, u), s = s.substring(u + 1).trimStart());
  const h = o;
  if (n) {
    const a = o.indexOf(":");
    a !== -1 && (o = o.substr(a + 1), f = o !== i.data.substr(a + 1));
  }
  return {
    tagName: o,
    tagExp: s,
    closeIndex: l,
    attrExpPresent: f,
    rawTagName: h
  };
}
function $r(e, t, n) {
  const r = n;
  let i = 1;
  for (; n < e.length; n++)
    if (e[n] === "<")
      if (e[n + 1] === "/") {
        const s = Pe(e, ">", n, `${t} is not closed`);
        if (e.substring(n + 2, s).trim() === t && (i--, i === 0))
          return {
            tagContent: e.substring(r, n),
            i: s
          };
        n = s;
      } else if (e[n + 1] === "?")
        n = Pe(e, "?>", n + 1, "StopNode is not closed.");
      else if (e.substr(n + 1, 3) === "!--")
        n = Pe(e, "-->", n + 3, "StopNode is not closed.");
      else if (e.substr(n + 1, 2) === "![")
        n = Pe(e, "]]>", n, "StopNode is not closed.") - 2;
      else {
        const s = Yt(e, n, ">");
        s && ((s && s.tagName) === t && s.tagExp[s.tagExp.length - 1] !== "/" && i++, n = s.closeIndex);
      }
}
function Vt(e, t, n) {
  if (t && typeof e == "string") {
    const r = e.trim();
    return r === "true" ? !0 : r === "false" ? !1 : Nr(e, n);
  } else
    return Lt.isExist(e) ? e : "";
}
function An(e, t, n) {
  const r = Number.parseInt(e, t);
  return r >= 0 && r <= 1114111 ? String.fromCodePoint(r) : n + e + ";";
}
function jr(e, t) {
  if (Lt.criticalProperties.includes(e))
    throw new Error(`[SECURITY] Invalid name: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`);
  return Lt.DANGEROUS_PROPERTY_NAMES.includes(e) ? t.onDangerousProperty(e) : e;
}
var Yr = Rr, yn = {};
function Vr(e, t) {
  return Ln(e, t);
}
function Ln(e, t, n) {
  let r;
  const i = {};
  for (let s = 0; s < e.length; s++) {
    const l = e[s], u = xr(l);
    let o = "";
    if (n === void 0 ? o = u : o = n + "." + u, u === t.textNodeName)
      r === void 0 ? r = l[u] : r += "" + l[u];
    else {
      if (u === void 0)
        continue;
      if (l[u]) {
        let f = Ln(l[u], t, o);
        const h = Br(f, t);
        l[":@"] ? vr(f, l[":@"], o, t) : Object.keys(f).length === 1 && f[t.textNodeName] !== void 0 && !t.alwaysCreateTextNode ? f = f[t.textNodeName] : Object.keys(f).length === 0 && (t.alwaysCreateTextNode ? f[t.textNodeName] = "" : f = ""), i[u] !== void 0 && i.hasOwnProperty(u) ? (Array.isArray(i[u]) || (i[u] = [i[u]]), i[u].push(f)) : t.isArray(u, o, h) ? i[u] = [f] : i[u] = f;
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
    for (let l = 0; l < s; l++) {
      const u = i[l];
      r.isArray(u, n + "." + u, !0, !0) ? e[u] = [t[u]] : e[u] = t[u];
    }
  }
}
function Br(e, t) {
  const { textNodeName: n } = t, r = Object.keys(e).length;
  return !!(r === 0 || r === 1 && (e[n] || typeof e[n] == "boolean" || e[n] === 0));
}
yn.prettify = Vr;
const { buildOptions: Gr } = Gt, Hr = Yr, { prettify: kr } = yn, Xr = Nn;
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
function Ue(e, t = {}) {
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
const Qr = Ue("codec"), Me = "#text", hn = ":@", mn = "#comment", Jr = "?xml", Mn = '<?xml version="1.0" encoding="UTF-8"?>', Un = "@@UADJS_B64_", Kr = "@@", es = /^([^[\]]+)(?:\[(\d+)\])?$/;
function le(e, t = {}, n = "", r = []) {
  return { name: e, attrs: { ...t }, text: n, children: r };
}
function Dn(e) {
  const t = [];
  let n = "";
  for (const r of e) {
    if (r === null || typeof r != "object") continue;
    if (r[Me] !== void 0) {
      const u = r[Me];
      typeof u == "string" ? n += u : u && u[Me] !== void 0 && (n += String(u[Me]));
      continue;
    }
    if (r[mn] !== void 0 || r[Jr] !== void 0) continue;
    const i = Object.keys(r).find((u) => u !== hn && u !== Me && u !== mn);
    if (!i) continue;
    const s = i.includes(":") ? i.slice(i.indexOf(":") + 1) : i, l = Dn(r[i] || []);
    t.push(le(s, r[hn] || {}, l.text, l.elements));
  }
  return { elements: t, text: n };
}
function wn(e) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error("uad.js: XML input must be a non-empty string.");
  const t = new Zr.XMLParser({
    preserveOrder: !0,
    ignoreAttributes: !1,
    attributeNamePrefix: "",
    textNodeName: Me,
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
  const i = Dn(n).elements[0];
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
function Ft(e) {
  const t = Object.entries(e.attrs || {}).filter(([, n]) => n != null && n !== "").map(([n, r]) => ` ${n}="${ss(r)}"`).join("");
  return `<${e.name}${t}`;
}
function bn(e, t, n, r) {
  const i = r.repeat(t);
  if (e.children && e.children.length > 0) {
    n.push(`${i}${Ft(e)}>`);
    for (const l of e.children) bn(l, t + 1, n, r);
    n.push(`${i}</${e.name}>`);
    return;
  }
  const s = e.text === void 0 || e.text === null ? "" : String(e.text).trim();
  if (s === "") {
    n.push(`${i}${Ft(e)}/>`);
    return;
  }
  n.push(`${i}${Ft(e)}>${rs(s)}</${e.name}>`);
}
function Fn(e, t = {}) {
  const n = t.declaration === void 0 ? Mn : t.declaration, r = t.pretty !== !1, i = [];
  return n && i.push(n), bn(e, 0, i, r ? "  " : ""), r ? `${i.join(`
`)}
` : i.join("");
}
function Ht(e) {
  return e && e.children || [];
}
function v(e, t) {
  return !e || !e.children ? null : e.children.find((n) => n.name === t) || null;
}
function ye(e, t) {
  return !e || !e.children ? [] : e.children.filter((n) => n.name === t);
}
function ce(e, t) {
  if (!e) return null;
  if (e.name === t) return e;
  for (const n of Ht(e)) {
    const r = ce(n, t);
    if (r) return r;
  }
  return null;
}
function yt(e, t, n = []) {
  if (!e) return n;
  for (const r of Ht(e))
    r.name === t && n.push(r), yt(r, t, n);
  return n;
}
function Pt(e, t, n = []) {
  for (const r of Ht(e))
    t(r) && n.push(r), Pt(r, t, n);
  return n;
}
function Dt(e) {
  return e ? (e.text === void 0 || e.text === null ? "" : String(e.text)).trim() : "";
}
function W(e, t) {
  return Dt(v(e, t));
}
function F(e, t, n = "") {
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
function kt(e) {
  const t = e.lastIndexOf("@");
  return t === -1 ? { segments: e.split("/").filter(Boolean), attribute: null } : { segments: e.slice(0, t).split("/").filter(Boolean), attribute: e.slice(t + 1) };
}
function p(e, t, n) {
  if (n == null || String(n).trim() === "") return !1;
  const { segments: r, attribute: i } = kt(t);
  let s = e;
  for (const l of r)
    if (s = us(s, l), !s) return !1;
  return i ? s.attrs[i] = String(n) : os(s, n), !0;
}
function cs(e, t) {
  const n = Math.max(0, t - 400), i = [...e.slice(n, t).matchAll(/<MIMETypeIdentifier>\s*([^<]+?)\s*<\/MIMETypeIdentifier>/g)];
  return i.length ? i[i.length - 1][1] : "";
}
function $n(e, t = {}) {
  const n = t.minBase64Length ?? 512, r = [], i = e.replace(/>([A-Za-z0-9+/=\s]{64,})</g, (s, l, u) => {
    if (l.includes(" ")) return s;
    const o = l.replace(/\s+/g, "");
    if (o.length < n || o.length % 4 !== 0) return s;
    const f = (/([A-Za-z_][\w.:-]*)[^<>]*>\s*$/.exec(e.slice(Math.max(0, u - 200), u + 1)) || [])[1] || "";
    if (!(/[+/=]/.test(o) || /(Data|Document|Image|File|Base64|Embedded|Object)/i.test(f))) return s;
    const a = r.length, T = `${Un}${a}${Kr}`;
    return r.push({
      id: `attachment-${a + 1}`,
      placeholder: T,
      mimeType: cs(e, u),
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
  const r = n.format || "", i = n.consumedAttributes || null, s = n.excludeAttribute || ((o) => o === "xmlns" || o.startsWith("xmlns:") || o.startsWith("xlink:")), l = [], u = (o, f) => {
    if (!t.has(o)) {
      const h = i ? i.get(o) : null;
      for (const [a, T] of Object.entries(o.attrs || {}))
        s(a) || h && h.has(a) || l.push({ path: `${f}@${a}`, label: a, value: String(T), format: r });
    }
    if (o.children.length === 0) {
      const h = Dt(o);
      h && !t.has(o) && l.push({ path: f, label: o.name, value: h, format: r });
      return;
    }
    for (const h of o.children) u(h, `${f}/${gn(o, h)}`);
  };
  for (const o of e.children) u(o, gn(e, o));
  return l;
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
function wt(e = {}) {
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
function xt(e, { sourcePath: t, reason: n = "No target representation", value: r }) {
  return e.dropped.push({ sourcePath: t, reason: n, valuePreview: Vn(r) }), e;
}
function xn(e, { sourcePaths: t, targetPath: n, strategy: r = "addendum", note: i = "" }) {
  return e.combined.push({ sourcePaths: [].concat(t), targetPath: n, strategy: r, note: i }), e;
}
function Mt(e, { targetPath: t, severity: n = "warn" }) {
  return e.missing.push({ targetPath: t, severity: n }), e;
}
function Ut(e, t) {
  return e.notes.push(String(t)), e;
}
function vn(e) {
  const t = e.sourceFormat ? `UAD ${e.sourceFormat}` : "UAD source", n = e.targetFormat ? `UAD ${e.targetFormat}` : "UAD target", r = e.formType ? ` (${e.formType})` : "";
  return e.message = `Converted ${t} -> ${n}${r}: ${e.dropped.length} dropped, ${e.combined.length} combined/spilled to addendum, ${e.missing.length} missing.`, e;
}
function ls(e) {
  return e == null ? !0 : typeof e == "string" ? e.trim() === "" : Array.isArray(e) ? e.length === 0 : !1;
}
const fs = 2e3;
function ps(e, t) {
  if (ls(t)) return !0;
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
const pe = "COMPARISON_DETAIL_EXTENSION/COMPARISON_DETAIL_EXTENSION_SECTION/COMPARISON_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_DETAIL", vt = "PROPERTY/PROPERTY_EXTENSION/PROPERTY_EXTENSION_SECTION/PROPERTY_EXTENSION_SECTION_DATA/PROPERTY_TYPE", Gn = "COMPARISON_VIEW_DETAIL_EXTENSION/COMPARISON_VIEW_DETAIL_EXTENSION_SECTION/COMPARISON_VIEW_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_VIEW_DETAIL", Hn = "COMPARISON_LOCATION_DETAIL_EXTENSION/COMPARISON_LOCATION_DETAIL_EXTENSION_SECTION/COMPARISON_LOCATION_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_LOCATION_DETAIL", kn = {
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
function As(e) {
  if (e == null || String(e).trim() === "") return null;
  const t = String(e).trim(), [n, r] = t.split("."), i = Number(n) || 0, s = r && r[0] !== "0" ? 1 : 0;
  return i + s * 0.5;
}
function hs(e) {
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
const bt = {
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
  return Object.values(bt).find((t) => t.formTypeCode === e) || null;
}
function qn(e) {
  return bt[e] || null;
}
const Ss = "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION";
function Ns() {
  return le("VALUATION_RESPONSE");
}
function P(e, t) {
  const n = t.split("/").filter(Boolean);
  let r = e;
  for (const i of n) {
    const s = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(i);
    if (!s) return r;
    const l = s[2] === void 0 ? 0 : Number(s[2]), u = r.children.filter((o) => o.name === s[1]);
    for (; u.length <= l; ) {
      const o = le(s[1]);
      r.children.push(o), u.push(o);
    }
    r = u[l];
  }
  return r;
}
function Y(e, t, n) {
  n == null || n === "" || p(e, t, String(n));
}
function Os(e, t) {
  var O, R, $, y, ie, Z, fe, re, g;
  const n = t.formType === "1025", r = t.formType === "1025", i = t.formType === "1004C", s = t.formType === "1004MC", l = t.formType === "1025", u = [], o = Array.isArray((O = e == null ? void 0 : e.improvements) == null ? void 0 : O.structures) ? e.improvements.structures : [], f = o.filter(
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
  const h = ((R = o[0]) == null ? void 0 : R.defects) || [];
  h.length && u.push({
    sourcePaths: h.map((d, N) => `improvements.structures[0].defects[${N}]`),
    note: `${h.length} defect(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: h.flatMap((d) => [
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
  }), ($ = e == null ? void 0 : e.salesComparison) != null && $.comments && u.push({
    sourcePaths: ["salesComparison.comments"],
    note: "UAD 3.6 sales comparison commentary was appended to the addendum",
    entries: [{ path: "salesComparison.comments", value: e.salesComparison.comments }]
  });
  const T = [], M = (d, N) => {
    N != null && N !== "" && T.push({ path: d, value: N });
  }, _ = (e == null ? void 0 : e.subject) || {};
  if (_.propertyType === "MultiFamily" && !l && M("subject.propertyType", _.propertyType), n || M("subject.unitCount", _.unitCount), i || (M("subject.manufactured.hudTag", (y = _.manufactured) == null ? void 0 : y.hudTag), M("subject.manufactured.serialNumber", (ie = _.manufactured) == null ? void 0 : ie.serialNumber), M("subject.manufactured.titleNumber", (Z = _.manufactured) == null ? void 0 : Z.titleNumber), M("subject.manufactured.foundationType", (fe = _.manufactured) == null ? void 0 : fe.foundationType)), !r)
    for (const [d, N] of (Array.isArray(_.rentSchedule) ? _.rentSchedule : []).entries())
      M(`subject.rentSchedule[${d}].unit`, N == null ? void 0 : N.unit), M(`subject.rentSchedule[${d}].monthlyRent`, N == null ? void 0 : N.monthlyRent), M(`subject.rentSchedule[${d}].leaseTerm`, N == null ? void 0 : N.leaseTerm);
  if (!s) {
    const d = ((re = e == null ? void 0 : e.neighborhood) == null ? void 0 : re.marketTrend) || {};
    M("neighborhood.marketTrend.months", d.months), M("neighborhood.marketTrend.medianSalePrice", d.medianSalePrice), M("neighborhood.marketTrend.daysOnMarket", d.daysOnMarket), M("neighborhood.marketTrend.supplyMonths", d.supplyMonths);
  }
  for (const [d, N] of (Array.isArray((g = e == null ? void 0 : e.salesComparison) == null ? void 0 : g.comparables) ? e.salesComparison.comparables : []).entries())
    for (const Q of ["dataSource", "verificationSource"])
      M(`salesComparison.comparables[${d}].${Q}`, N == null ? void 0 : N[Q]);
  T.length && u.push({
    sourcePaths: T.map((d) => d.path),
    note: `${T.length} field(s) from the 0.2.0 model have no UAD 2.6 mapping yet and were appended to the addendum`,
    entries: T
  });
  const D = (Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : []).filter(
    (d) => (d == null ? void 0 : d.format) !== "2.6"
  );
  return D.length && u.push({
    sourcePaths: D.map((d) => d.path),
    note: `${D.length} source field(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: D
  }), u;
}
function Rs(e, t = {}) {
  var V, te, w, ne, Te, me, ge, Ee, he, Ie, Se, Ne, De, we, be, Fe, $e, je, Ye, Ve, xe, ve, Be, Ge, He, ke, Xe, qe, ze, We, Ze, Qe, Je, Ke, et, tt, nt, rt, st, ot, it, ut, ct, lt, ft, pt, Tt, Et, at, dt, At, ht, mt, gt, It, c, L, S, x, z, K, k, j, J, ee, de, ae, Ce, qt, zt, Wt, Zt, Qt, Jt, Kt, en, tn, nn, rn, sn;
  const n = Ue("compose", t), r = t.report || wt(), i = qn(t.formType) || bt[1004];
  r.sourceFormat = r.sourceFormat || ((V = e == null ? void 0 : e.metadata) == null ? void 0 : V.sourceFormat) || "3.6", r.targetFormat = "2.6", r.formType = i.formType;
  const s = Ns(), l = P(s, I.property);
  p(P(s, I.report), "@AppraisalFormType", i.formTypeCode), p(P(s, I.report), "@AppraiserAdditionalFileIdentifier", (te = e == null ? void 0 : e.metadata) == null ? void 0 : te.appraisalId), p(P(s, I.report), "@AppraiserReportSignedDate", (w = e == null ? void 0 : e.metadata) == null ? void 0 : w.reportDate), p(P(s, "REPORT/FORM"), "@AppraisalReportContentName", i.reportContentName), p(P(s, I.lender), "@_UnparsedName", (ne = e == null ? void 0 : e.assignment) == null ? void 0 : ne.lenderName), p(P(s, I.lender), "@AppraisalFormsUnparsedAddress", (Te = e == null ? void 0 : e.assignment) == null ? void 0 : Te.lenderAddress), p(P(s, I.amc), "@GSEManagementCompanyName", (me = e == null ? void 0 : e.assignment) == null ? void 0 : me.amcName);
  const u = P(s, I.appraiser);
  p(u, "@_Name", (Ee = (ge = e == null ? void 0 : e.assignment) == null ? void 0 : ge.appraiser) == null ? void 0 : Ee.name);
  const o = P(s, I.appraiserLicense);
  p(o, "@_Type", ((Ie = (he = e == null ? void 0 : e.assignment) == null ? void 0 : he.appraiser) == null ? void 0 : Ie.licenseType) || "License"), p(o, "@_Identifier", (Ne = (Se = e == null ? void 0 : e.assignment) == null ? void 0 : Se.appraiser) == null ? void 0 : Ne.licenseId), p(o, "@_State", (we = (De = e == null ? void 0 : e.assignment) == null ? void 0 : De.appraiser) == null ? void 0 : we.state), (Array.isArray((be = e == null ? void 0 : e.assignment) == null ? void 0 : be.borrowerNames) ? e.assignment.borrowerNames : []).forEach((E, B) => {
    p(P(s, B === 0 ? I.borrowerName : `${I.borrowerName}[${B}]`), "@GSEBorrowerName", E);
  }), p(l, "@_StreetAddress", ($e = (Fe = e == null ? void 0 : e.subject) == null ? void 0 : Fe.address) == null ? void 0 : $e.street), p(l, "@_StreetAddress2", (Ye = (je = e == null ? void 0 : e.subject) == null ? void 0 : je.address) == null ? void 0 : Ye.unit), p(l, "@_City", (xe = (Ve = e == null ? void 0 : e.subject) == null ? void 0 : Ve.address) == null ? void 0 : xe.city), p(l, "@_State", (Be = (ve = e == null ? void 0 : e.subject) == null ? void 0 : ve.address) == null ? void 0 : Be.state), p(l, "@_PostalCode", (He = (Ge = e == null ? void 0 : e.subject) == null ? void 0 : Ge.address) == null ? void 0 : He.zip), p(l, "@_County", (Xe = (ke = e == null ? void 0 : e.subject) == null ? void 0 : ke.address) == null ? void 0 : Xe.county), p(P(s, I.legalDescription), "@_TextDescription", (qe = e == null ? void 0 : e.subject) == null ? void 0 : qe.legalDescription), p(P(s, I.parcel), "@GSEAssessorsParcelIdentifier", (ze = e == null ? void 0 : e.subject) == null ? void 0 : ze.parcelId);
  const a = (i.propertyTypeMap36 || Xn)[(We = e == null ? void 0 : e.subject) == null ? void 0 : We.propertyType];
  if (a) {
    const E = P(s, vt);
    E.attrs.GSE_PropertyType = a, e.subject.propertyType === "PUD" && (E.attrs.GSE_PUDIndicator = "Y");
  }
  const T = ((Ze = e == null ? void 0 : e.subject) == null ? void 0 : Ze.condo) || {};
  if ([T.projectName, T.hoaDues, T.hoaPeriod, T.unitsInProject, T.projectPhase].some(
    (E) => E != null && E !== ""
  )) {
    const E = P(l, "PROJECT");
    p(E, "@_Name", T.projectName), Y(E, "@_HomeownersAssociationDuesAmount", T.hoaDues), p(E, "@_HomeownersAssociationDuesPeriodType", T.hoaPeriod), Y(E, "@_ProjectDwellingUnitCount", T.unitsInProject), p(E, "@_ProjectPhaseIdentifier", T.projectPhase);
  }
  if (i.formType === "1025" && (Y(l, "@_UnitCount", (Qe = e == null ? void 0 : e.subject) == null ? void 0 : Qe.unitCount), (Array.isArray((Je = e == null ? void 0 : e.subject) == null ? void 0 : Je.rentSchedule) ? e.subject.rentSchedule : []).forEach((B, se) => {
    const Oe = P(s, `PROPERTY/RENT_SCHEDULE/RENT_SCHEDULE_UNIT[${se}]`);
    p(Oe, "@_UnitIdentifier", B == null ? void 0 : B.unit), Y(Oe, "@_MonthlyRentAmount", B == null ? void 0 : B.monthlyRent), p(Oe, "@_LeaseTerm", B == null ? void 0 : B.leaseTerm);
  })), i.formType === "1004C") {
    const E = P(l, "MANUFACTURED_HOME");
    p(E, "@_HUDTagIdentifier", (et = (Ke = e == null ? void 0 : e.subject) == null ? void 0 : Ke.manufactured) == null ? void 0 : et.hudTag), p(E, "@_SerialNumber", (nt = (tt = e == null ? void 0 : e.subject) == null ? void 0 : tt.manufactured) == null ? void 0 : nt.serialNumber), p(E, "@_TitleNumber", (st = (rt = e == null ? void 0 : e.subject) == null ? void 0 : rt.manufactured) == null ? void 0 : st.titleNumber), p(E, "@_FoundationType", (it = (ot = e == null ? void 0 : e.subject) == null ? void 0 : ot.manufactured) == null ? void 0 : it.foundationType);
  }
  if (i.formType === "1004MC") {
    const E = P(l, "NEIGHBORHOOD/MARKET_CONDITIONS");
    Y(E, "@_Months", (ct = (ut = e == null ? void 0 : e.neighborhood) == null ? void 0 : ut.marketTrend) == null ? void 0 : ct.months), Y(E, "@_MedianSalePriceAmount", (ft = (lt = e == null ? void 0 : e.neighborhood) == null ? void 0 : lt.marketTrend) == null ? void 0 : ft.medianSalePrice), Y(E, "@_DaysOnMarketCount", (Tt = (pt = e == null ? void 0 : e.neighborhood) == null ? void 0 : pt.marketTrend) == null ? void 0 : Tt.daysOnMarket), Y(E, "@_SupplyMonthsCount", (at = (Et = e == null ? void 0 : e.neighborhood) == null ? void 0 : Et.marketTrend) == null ? void 0 : at.supplyMonths);
  }
  const _ = P(s, I.salesContract);
  Y(_, "@_Amount", (At = (dt = e == null ? void 0 : e.assignment) == null ? void 0 : dt.contract) == null ? void 0 : At.salePrice), p(_, "@_Date", (mt = (ht = e == null ? void 0 : e.assignment) == null ? void 0 : ht.contract) == null ? void 0 : mt.contractDate), ((It = (gt = e == null ? void 0 : e.assignment) == null ? void 0 : gt.contract) == null ? void 0 : It.isArmLength) !== null && ((L = (c = e == null ? void 0 : e.assignment) == null ? void 0 : c.contract) == null ? void 0 : L.isArmLength) !== void 0 && p(_, "@_ArmsLengthIndicator", e.assignment.contract.isArmLength ? "Y" : "N");
  const D = P(s, I.site);
  p(D, "@_AreaDescription", ((S = e == null ? void 0 : e.site) == null ? void 0 : S.areaDescription) || ((x = e == null ? void 0 : e.site) == null ? void 0 : x.areaSqFt)), p(D, "@_ZoningClassificationIdentifier", (z = e == null ? void 0 : e.site) == null ? void 0 : z.zoningCode), p(D, "@_ZoningComplianceType", (K = e == null ? void 0 : e.site) == null ? void 0 : K.zoningCompliance);
  const O = P(s, I.neighborhood);
  p(O, "@_Name", (k = e == null ? void 0 : e.neighborhood) == null ? void 0 : k.name), p(O, "@PropertyNeighborhoodLocationType", (j = e == null ? void 0 : e.neighborhood) == null ? void 0 : j.locationType), p(
    O,
    "@_BuiltupRangeType",
    Es[(J = e == null ? void 0 : e.neighborhood) == null ? void 0 : J.builtUp] || ((ee = e == null ? void 0 : e.neighborhood) == null ? void 0 : ee.builtUp)
  ), p(O, "@_PropertyValueTrendType", (de = e == null ? void 0 : e.neighborhood) == null ? void 0 : de.propertyValuesTrend);
  const R = (Array.isArray((ae = e == null ? void 0 : e.improvements) == null ? void 0 : ae.structures) ? e.improvements.structures : [])[0] || null, $ = P(s, I.structure);
  Y($, "@PropertyStructureBuiltYear", R == null ? void 0 : R.yearBuilt), Y($, "@GrossLivingAreaSquareFeetCount", R == null ? void 0 : R.glaSqFt), Y($, "@TotalRoomCount", R == null ? void 0 : R.totalRooms), Y($, "@TotalBedroomCount", R == null ? void 0 : R.bedrooms), p($, "@TotalBathroomCount", hs(R == null ? void 0 : R.bathrooms));
  const y = P(s, I.salesComparison);
  Y(
    y,
    "@ValueIndicatedBySalesComparisonApproachAmount",
    (Ce = e == null ? void 0 : e.reconciliation) == null ? void 0 : Ce.salesComparisonValue
  );
  const ie = P(s, `${I.comparableSale}[0]`);
  ie.attrs.PropertySequenceIdentifier = "0";
  const Z = P(ie, pe);
  p(Z, "@GSEOverallConditionType", (qt = e == null ? void 0 : e.improvements) == null ? void 0 : qt.overallCondition), p(Z, "@GSEQualityOfConstructionRatingType", (zt = e == null ? void 0 : e.improvements) == null ? void 0 : zt.overallQuality), (Array.isArray((Wt = e == null ? void 0 : e.salesComparison) == null ? void 0 : Wt.comparables) ? e.salesComparison.comparables : []).forEach((E, B) => {
    var on, un, cn, ln;
    const se = P(s, `${I.comparableSale}[${B + 1}]`);
    se.attrs.PropertySequenceIdentifier = String((E == null ? void 0 : E.index) || B + 1), Y(se, "@PropertySalesAmount", E == null ? void 0 : E.salePrice), Y(se, "@SalePriceTotalAdjustmentAmount", E == null ? void 0 : E.netAdjustment), Y(se, "@AdjustedSalesPriceAmount", E == null ? void 0 : E.adjustedSalePrice);
    const Oe = P(se, "ADDRESS");
    Oe.attrs._StreetAddress = ((on = E == null ? void 0 : E.address) == null ? void 0 : on.street) || "", Oe.attrs._City = ((un = E == null ? void 0 : E.address) == null ? void 0 : un.city) || "", Oe.attrs._State = ((cn = E == null ? void 0 : E.address) == null ? void 0 : cn.state) || "", Oe.attrs._PostalCode = ((ln = E == null ? void 0 : E.address) == null ? void 0 : ln.zip) || "", Y(P(se, "STRUCTURE"), "@GrossLivingAreaSquareFeetCount", E == null ? void 0 : E.glaSqFt);
    const Ae = P(se, pe);
    if (p(Ae, "@GSEOverallConditionType", E == null ? void 0 : E.condition), p(Ae, "@GSEQualityOfConstructionRatingType", E == null ? void 0 : E.quality), p(Ae, "@GSESaleType", E == null ? void 0 : E.saleType), Y(Ae, "@GSEBedroomCount", E == null ? void 0 : E.bedrooms), (E == null ? void 0 : E.bathrooms) !== null && (E == null ? void 0 : E.bathrooms) !== void 0 && E.bathrooms !== "") {
      const fn = Math.floor(Number(E.bathrooms)), pn = Number(E.bathrooms) - fn >= 0.5 ? 1 : 0;
      p(Ae, "@GSEFullBathroomCount", String(fn)), pn && p(Ae, "@GSEHalfBathroomCount", String(pn));
    }
    Y(Ae, "@GSEYearBuilt", E == null ? void 0 : E.yearBuilt), Y(Ae, "@GSELotSizeArea", E == null ? void 0 : E.lotSizeSqFt), Y(Ae, "@GSEGarageCarportCount", E == null ? void 0 : E.garageSpaces), Y(Ae, "@GSEBasementFinishedArea", E == null ? void 0 : E.basementFinishedSqFt), p(P(se, Gn), "@GSEViewType", E == null ? void 0 : E.view), p(P(se, Hn), "@GSELocationType", E == null ? void 0 : E.location), p(P(se, Ss), "@GSEShortDateDescription", ms(E == null ? void 0 : E.saleDate));
  }), Y(P(s, I.costAnalysis), "@ValueIndicatedByCostApproachAmount", (Zt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Zt.costApproachValue), Y(
    P(s, I.incomeAnalysis),
    "@ValueIndicatedByIncomeApproachAmount",
    (Qt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Qt.incomeApproachValue
  ), Y(P(s, I.valuation), "@PropertyAppraisedValueAmount", (Jt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Jt.indicatedValue), p(P(s, I.valuation), "@AppraisalEffectiveDate", (Kt = e == null ? void 0 : e.metadata) == null ? void 0 : Kt.effectiveDate), p(P(s, I.reconciliation), "@_SummaryComment", (en = e == null ? void 0 : e.reconciliation) == null ? void 0 : en.finalComments);
  const re = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).find(
    (E) => (E == null ? void 0 : E.title) === i.addendumType
  ), g = Os(e, i), d = g.map((E) => Bn(E.entries)).filter(Boolean).join(`
`), N = [(re == null ? void 0 : re.text) || "", d].filter(Boolean);
  if (N.length)
    if (t.spilloverToAddendum !== !1) {
      const E = P(s, I.propertyAnalysis);
      E.attrs._Type = i.addendumType, E.attrs._Comment = N.join(`
`);
      for (const B of g)
        xn(r, {
          sourcePaths: B.sourcePaths,
          targetPath: i.addendumCommentPath,
          strategy: "addendum",
          note: B.note
        });
      g.length && Ut(r, `Spilled ${g.length} field group(s) into the 1004 Additional Features comment.`);
    } else
      for (const E of g)
        for (const B of E.entries)
          xt(r, {
            sourcePath: B.path,
            reason: "No UAD 2.6 representation and spillover disabled",
            value: B.value
          });
  let Q = 0;
  for (const E of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    (E == null ? void 0 : E.format) !== "2.6" || !E.path || p(s, E.path, E.value) && (Q += 1);
  Q && Ut(r, `Restored ${Q} unmapped 2.6 field(s) at their original paths.`);
  const m = Array.isArray(t.attachments) ? t.attachments : [];
  m.forEach((E, B) => {
    if (!(E != null && E.placeholder)) return;
    const se = P(
      s,
      B === 0 ? "REPORT/EMBEDDED_FILE/DOCUMENT" : `REPORT/EMBEDDED_FILE/DOCUMENT[${B}]`
    );
    E.mimeType && (se.attrs.MIMETypeIdentifier = E.mimeType), se.text = E.placeholder;
  }), (nn = (tn = e == null ? void 0 : e.subject) == null ? void 0 : tn.address) != null && nn.street || Mt(r, { targetPath: "subject.address.street" }), (((rn = e == null ? void 0 : e.reconciliation) == null ? void 0 : rn.indicatedValue) === null || ((sn = e == null ? void 0 : e.reconciliation) == null ? void 0 : sn.indicatedValue) === void 0) && Mt(r, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const H = Yn(Fn(s), m);
  return vn(r), n.info(`UAD 2.6 composed: ${r.message}`), r.combined.length && n.debug(`spilled: ${r.combined.map((E) => E.sourcePaths.join(", ")).join(" | ")}`), { xml: H, report: r };
}
function Rt(e) {
  if (Array.isArray(e)) return e.map(Rt);
  if (e !== null && typeof e == "object") {
    const t = {};
    for (const [n, r] of Object.entries(e)) t[n] = Rt(r);
    return t;
  }
  return e;
}
function _t(e) {
  return e !== null && typeof e == "object" && !Array.isArray(e);
}
function Xt(e, t) {
  if (!_t(t)) return t === void 0 ? Rt(e) : t;
  const n = _t(e) ? Rt(e) : {};
  for (const [r, i] of Object.entries(t))
    n[r] = _t(i) && _t(n[r]) ? Xt(n[r], i) : Rt(i);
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
  return Xt(Cs(), e);
}
function Wn(e = {}) {
  return Xt(Ps(), e);
}
const _s = /^([^[\]]+)(?:\[(\d+)\])?$/;
function ys(e, t) {
  if (!e || !e.children) return null;
  const n = _s.exec(t);
  if (!n) return null;
  const r = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((i) => i.name === n[1])[r] || null;
}
function G(e, t, n, r) {
  const { segments: i, attribute: s } = kt(t);
  let l = e;
  const u = [];
  for (const o of i) {
    if (l = ys(l, o), !l) return "";
    u.push(l);
  }
  if (s) {
    for (const f of u.slice(0, -1)) n.add(f);
    const o = r.get(l) || /* @__PURE__ */ new Set();
    return o.add(s), r.set(l, o), F(l, s);
  }
  for (const o of u) n.add(o);
  return Dt(l);
}
function b(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function Ls(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function Le(e, t, n, r) {
  for (const i of t) {
    const s = G(e, i, n, r);
    if (s) return s;
  }
  return "";
}
function Ms(e, t = {}) {
  const n = Ue("parse", t), { xml: r, attachments: i } = $n(e, t), { root: s } = wn(r);
  if (s.name !== "VALUATION_RESPONSE")
    throw new Error(`uad.js: expected a UAD 2.6 VALUATION_RESPONSE root, found <${s.name}>.`);
  const l = wt({ sourceFormat: "2.6" }), u = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), f = (g) => G(s, g, u, o), h = f(`${I.report}@AppraisalFormType`), a = Is(h) || bt[1004], T = Wn({ metadata: { sourceFormat: "2.6", formType: a.formType } });
  h && h !== a.formTypeCode && (T.metadata.sourceFormCode = h, l.notes.push(`Source declares AppraisalFormType "${h}"; parsed with the ${a.formType} adapter.`)), f("REPORT/FORM@AppraisalReportContentName"), T.metadata.appraisalId = f(`${I.report}@AppraiserAdditionalFileIdentifier`), T.metadata.reportDate = f(`${I.report}@AppraiserReportSignedDate`), T.metadata.effectiveDate = f(`${I.valuation}@AppraisalEffectiveDate`), T.assignment.lenderName = f(`${I.lender}@_UnparsedName`), T.assignment.lenderAddress = f(`${I.lender}@AppraisalFormsUnparsedAddress`), T.assignment.amcName = f(`${I.amc}@GSEManagementCompanyName`), T.assignment.appraiser.name = f(`${I.appraiser}@_Name`), T.assignment.appraiser.licenseId = f(`${I.appraiserLicense}@_Identifier`), T.assignment.appraiser.licenseType = f(`${I.appraiserLicense}@_Type`), T.assignment.appraiser.state = f(`${I.appraiserLicense}@_State`);
  const M = f(`${I.borrowerName}@GSEBorrowerName`);
  M && T.assignment.borrowerNames.push(M), T.subject.address.street = f(`${I.property}@_StreetAddress`), T.subject.address.unit = f(`${I.property}@_StreetAddress2`), T.subject.address.city = f(`${I.property}@_City`), T.subject.address.state = f(`${I.property}@_State`), T.subject.address.zip = f(`${I.property}@_PostalCode`), T.subject.address.county = f(`${I.property}@_County`), f(`${I.legalDescription}@_Type`), f(`${I.legalDescription}@_TypeOtherDescription`), T.subject.legalDescription = f(`${I.legalDescription}@_TextDescription`), T.subject.parcelId = f(`${I.parcel}@GSEAssessorsParcelIdentifier`);
  const _ = f(`${vt}@GSE_PropertyType`), D = a.propertyTypeMap26 || kn;
  T.subject.propertyType = D[_] || _, !T.subject.propertyType && f(`${vt}@GSE_PUDIndicator`) === "Y" && (T.subject.propertyType = "PUD");
  const O = v(v(s, "PROPERTY"), "PROJECT");
  O && (T.subject.condo.projectName = G(O, "@_Name", u, o), T.subject.condo.hoaDues = b(
    G(O, "@_HomeownersAssociationDuesAmount", u, o)
  ), T.subject.condo.hoaPeriod = G(O, "@_HomeownersAssociationDuesPeriodType", u, o), T.subject.condo.unitsInProject = b(
    G(O, "@_ProjectDwellingUnitCount", u, o)
  ), T.subject.condo.projectPhase = G(O, "@_ProjectPhaseIdentifier", u, o)), T.assignment.contract.salePrice = b(f(`${I.salesContract}@_Amount`)), T.assignment.contract.contractDate = f(`${I.salesContract}@_Date`), T.assignment.contract.isArmLength = Ls(f(`${I.salesContract}@_ArmsLengthIndicator`)), T.site.areaDescription = f(`${I.site}@_AreaDescription`), T.site.areaSqFt = b(T.site.areaDescription), T.site.zoningCode = f(`${I.site}@_ZoningClassificationIdentifier`), T.site.zoningCompliance = f(`${I.site}@_ZoningComplianceType`), T.neighborhood.name = f(`${I.neighborhood}@_Name`), T.neighborhood.locationType = f(`${I.neighborhood}@PropertyNeighborhoodLocationType`), T.neighborhood.builtUp = as[f(`${I.neighborhood}@_BuiltupRangeType`)] || "", T.neighborhood.propertyValuesTrend = f(`${I.neighborhood}@_PropertyValueTrendType`);
  const R = v(v(s, "PROPERTY"), "STRUCTURE"), $ = yt(s, "COMPARABLE_SALE").find(
    (g) => F(g, "PropertySequenceIdentifier") === "0"
  );
  $ && u.add($);
  const y = [
    `${pe}@GSEOverallConditionType`,
    "COMPARISON_DETAIL@GSEOverallConditionType"
  ], ie = [
    `${pe}@GSEQualityOfConstructionRatingType`,
    "COMPARISON_DETAIL@GSEQualityOfConstructionRatingType"
  ], Z = $ ? Le($, y, u, o) : "", fe = $ ? Le($, ie, u, o) : "";
  T.improvements.overallQuality = fe, T.improvements.overallCondition = Z, T.improvements.structures.push({
    structureType: "PrimaryDwelling",
    yearBuilt: b(G(R, "@PropertyStructureBuiltYear", u, o)),
    glaSqFt: b(G(R, "@GrossLivingAreaSquareFeetCount", u, o)),
    totalRooms: b(G(R, "@TotalRoomCount", u, o)),
    bedrooms: b(G(R, "@TotalBedroomCount", u, o)),
    bathrooms: As(G(R, "@TotalBathroomCount", u, o)),
    conditionRating: Z,
    qualityRating: fe,
    defects: []
  });
  for (const g of yt(s, "COMPARABLE_SALE")) {
    const d = F(g, "PropertySequenceIdentifier");
    if (!d || d === "0") continue;
    const N = v(g, "ADDRESS");
    N && u.add(N);
    const Q = b(
      G(g, `${pe}@GSEFullBathroomCount`, u, o)
    ), m = b(
      G(g, `${pe}@GSEHalfBathroomCount`, u, o)
    );
    T.salesComparison.comparables.push(zn({
      index: Number(d),
      address: {
        street: F(N, "_StreetAddress"),
        city: F(N, "_City"),
        state: F(N, "_State"),
        zip: F(N, "_PostalCode")
      },
      salePrice: b(F(g, "PropertySalesAmount")),
      saleDate: gs(
        Le(
          g,
          [
            "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription",
            "COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription"
          ],
          u,
          o
        )
      ),
      glaSqFt: b(G(g, "STRUCTURE@GrossLivingAreaSquareFeetCount", u, o)),
      condition: Le(g, y, u, o),
      quality: Le(g, ie, u, o),
      netAdjustment: b(F(g, "SalePriceTotalAdjustmentAmount")),
      adjustedSalePrice: b(F(g, "AdjustedSalesPriceAmount")),
      saleType: G(g, `${pe}@GSESaleType`, u, o),
      bedrooms: b(
        G(g, `${pe}@GSEBedroomCount`, u, o)
      ),
      bathrooms: Q === null && m === null ? null : (Q || 0) + (m || 0) * 0.5,
      yearBuilt: b(
        G(g, `${pe}@GSEYearBuilt`, u, o)
      ),
      lotSizeSqFt: b(
        G(g, `${pe}@GSELotSizeArea`, u, o)
      ),
      garageSpaces: b(
        G(g, `${pe}@GSEGarageCarportCount`, u, o)
      ),
      basementFinishedSqFt: b(
        G(g, `${pe}@GSEBasementFinishedArea`, u, o)
      ),
      view: G(g, `${Gn}@GSEViewType`, u, o),
      location: G(g, `${Hn}@GSELocationType`, u, o),
      proximityMiles: null,
      weight: ""
    })), u.add(g);
  }
  T.reconciliation.salesComparisonValue = b(
    f(`${I.salesComparison}@ValueIndicatedBySalesComparisonApproachAmount`)
  ), T.reconciliation.costApproachValue = b(
    f(`${I.costAnalysis}@ValueIndicatedByCostApproachAmount`)
  ), T.reconciliation.incomeApproachValue = b(
    f(`${I.incomeAnalysis}@ValueIndicatedByIncomeApproachAmount`)
  ), T.reconciliation.indicatedValue = b(f(`${I.valuation}@PropertyAppraisedValueAmount`)), T.reconciliation.finalComments = Le(
    s,
    [`${I.reconciliation}@_SummaryComment`],
    u,
    o
  ), f("PROPERTY/PROPERTY_ANALYSIS@_Type");
  const re = f(a.addendumCommentPath);
  if (re && T.addenda.push({ title: a.addendumType, text: re }), a.formType === "1025") {
    T.subject.unitCount = b(f("PROPERTY@_UnitCount"));
    for (const g of yt(s, "RENT_SCHEDULE_UNIT")) {
      const d = F(g, "_UnitIdentifier"), N = b(F(g, "_MonthlyRentAmount")), Q = F(g, "_LeaseTerm");
      (d || N !== null || Q) && T.subject.rentSchedule.push({ unit: d, monthlyRent: N, leaseTerm: Q }), u.add(g);
    }
  }
  if (a.formType === "1004C") {
    const g = v(v(s, "PROPERTY"), "MANUFACTURED_HOME");
    g && (T.subject.manufactured.hudTag = F(g, "_HUDTagIdentifier"), T.subject.manufactured.serialNumber = F(g, "_SerialNumber"), T.subject.manufactured.titleNumber = F(g, "_TitleNumber"), T.subject.manufactured.foundationType = F(g, "_FoundationType"), u.add(g));
  }
  if (a.formType === "1004MC") {
    const g = v(v(v(s, "PROPERTY"), "NEIGHBORHOOD"), "MARKET_CONDITIONS");
    g && (T.neighborhood.marketTrend.months = b(F(g, "_Months")), T.neighborhood.marketTrend.medianSalePrice = b(F(g, "_MedianSalePriceAmount")), T.neighborhood.marketTrend.daysOnMarket = b(F(g, "_DaysOnMarketCount")), T.neighborhood.marketTrend.supplyMonths = b(F(g, "_SupplyMonthsCount")), u.add(g));
  }
  return T.unmappedFields = jn(s, u, {
    format: "2.6",
    consumedAttributes: o,
    excludeAttribute: (g) => g === "xmlns" || g.startsWith("xmlns:") || g.startsWith("xlink:")
  }), l.notes.push(
    "UAD 2.6 Form 1004 v1.0 maps the primary grid columns. Comparable rows are taken as fully mapped, so other grid columns are not carried into the model."
  ), l.formType = T.metadata.formType, l.message = `Parsed UAD 2.6 (${T.metadata.formType}): ${T.improvements.structures.length} structure(s), ${T.salesComparison.comparables.length} comparable(s), ${T.unmappedFields.length} unmapped field(s), ${i.length} attachment(s).`, n.info(l.message), T.unmappedFields.length && n.debug(`unmapped paths: ${T.unmappedFields.map((g) => g.path).join(", ")}`), {
    sourceFormat: "2.6",
    formType: T.metadata.formType,
    data: T,
    attachments: i,
    report: l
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
function A(e, t, n) {
  const { segments: r, attribute: i } = kt(t);
  let s = e;
  const l = [];
  for (const u of r) {
    if (s = Ds(s, u), !s) return "";
    l.push(s);
  }
  for (const u of l) n.add(u);
  return i ? F(s, i) : Dt(s);
}
function U(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function $t(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function ws(e) {
  return e === "xmlns" || e.startsWith("xmlns:") || e.startsWith("xlink:") || e.startsWith("gse:") || e === "MISMOReferenceModelIdentifier";
}
function Ot(e, t) {
  return Pt(e, (r) => r.name === "PARTY").find(
    (r) => Pt(r, (i) => i.name === "ROLE_DETAIL").some(
      (i) => W(i, "PartyRoleType") === t
    )
  ) || null;
}
function jt(e) {
  if (!e) return "";
  const t = ce(e, "NAME");
  if (!t) return "";
  const n = W(t, "FullName");
  return n || [W(t, "FirstName"), W(t, "MiddleName"), W(t, "LastName")].filter(Boolean).join(" ").trim();
}
function bs(e, t = {}) {
  const n = Ue("parse", t), { xml: r, attachments: i } = $n(e, t), { root: s } = wn(r), l = wt({ sourceFormat: "3.6" }), u = Wn(), o = /* @__PURE__ */ new Set(), f = ce(s, "VALUATION_ANALYSIS") || s, h = ce(s, "DEAL") || s;
  u.metadata.sourceFormat = "3.6", u.metadata.formType = "URAR";
  const a = W(
    v(v(f, "VALUATION_REPORT"), "VALUATION_REPORT_DETAIL"),
    "ValuationReportContentIdentifier"
  ), T = ce(s, "DOCUMENT_CLASS"), M = T ? W(T, "DocumentType") : "", _ = {
    AppraisalReport: "URAR",
    ValuationUpdate: "AppraisalUpdate",
    ValuationCompletion: "CompletionReport"
  };
  _[M] && (u.metadata.formType = _[M]), u.metadata.formType !== "URAR" ? l.notes.push(
    `Source document type is "${M}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
  ) : a && !/URAR/i.test(a) && l.notes.push(
    `Source report content is "${a}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
  ), u.metadata.appraisalId = A(f, "VALUATION_REPORT/VALUATION_REPORT_DETAIL/AppraiserFileIdentifier", o), u.metadata.effectiveDate = A(
    f,
    "VALUATION_REPORT/VALUATION_RECONCILIATION/VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/AppraisalReportEffectiveDate",
    o
  ), u.metadata.reportDate = A(
    s,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    o
  );
  const D = Ot(h, "Lender");
  if (D) {
    u.assignment.lenderName = W(ce(D, "LEGAL_ENTITY_DETAIL"), "FullName");
    const m = ce(D, "ADDRESS");
    u.assignment.lenderAddress = m ? [
      W(m, "AddressLineText"),
      W(m, "CityName"),
      W(m, "StateCode"),
      W(m, "PostalCode")
    ].filter(Boolean).join(", ") : "";
  }
  const O = Ot(h, "ManagementCompany") || Ot(h, "AppraisalManagementCompany");
  O && (u.assignment.amcName = W(ce(O, "LEGAL_ENTITY_DETAIL"), "FullName") || jt(O));
  const R = Ot(h, "Appraiser");
  if (R) {
    u.assignment.appraiser.name = jt(R);
    const m = ce(R, "LICENSE_DETAIL");
    m && (u.assignment.appraiser.licenseId = W(m, "LicenseIdentifier"), u.assignment.appraiser.state = W(m, "LicenseIssuingAuthorityStateCode")), u.assignment.appraiser.licenseType = W(ce(R, "APPRAISER_LICENSE"), "AppraiserLicenseType"), u.assignment.appraiser.companyName = W(ce(R, "APPRAISER_DETAIL"), "AppraiserCompanyName");
  }
  for (const m of ["Borrower", "CoBorrower"]) {
    const H = jt(Ot(h, m));
    H && u.assignment.borrowerNames.push(H);
  }
  const $ = ye(v(f, "PROPERTIES"), "PROPERTY"), y = $.find((m) => F(m, "ValuationUseType") === "SubjectProperty") || $[0] || null, ie = $.filter((m) => F(m, "ValuationUseType") === "SalesComparable");
  if (!y)
    l.missing.push({ targetPath: "PROPERTIES/PROPERTY[SubjectProperty]", severity: "error" });
  else {
    if (o.add(y), u.subject.address.street = A(y, "ADDRESS/AddressLineText", o), u.subject.address.unit = A(y, "ADDRESS/AddressAdditionalLineText", o), u.subject.address.city = A(y, "ADDRESS/CityName", o), u.subject.address.state = A(y, "ADDRESS/StateCode", o), u.subject.address.zip = A(y, "ADDRESS/PostalCode", o), u.subject.address.county = A(y, "ADDRESS/CountyName", o), u.subject.legalDescription = A(y, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", o), u.subject.parcelId = A(y, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION/ParcelIdentifier", o) || A(y, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION[1]/ParcelIdentifier", o), u.subject.propertyType = A(y, "PROPERTY_DETAIL/PropertyType", o), u.subject.unitCount = U(A(y, "PROPERTY_DETAIL/PropertyUnitCount", o)), u.subject.unitCount === null) {
      const w = ce(y, "PROPERTY_UNITS"), ne = w ? ye(w, "PROPERTY_UNIT") : [];
      ne.length > 1 && (u.subject.unitCount = ne.length);
    }
    const m = v(y, "PROJECT");
    m && (u.subject.propertyType || (u.subject.propertyType = "Condo"), u.subject.condo.projectName = A(m, "PROJECT_DETAIL/ProjectName", o), u.subject.condo.unitsInProject = U(A(m, "PROJECT_DETAIL/ProjectDwellingUnitCount", o)), u.subject.condo.hoaDues = U(A(m, "PROJECT_DETAIL/HomeownersAssociationDuesAmount", o)), u.subject.condo.hoaPeriod = A(m, "PROJECT_DETAIL/HomeownersAssociationDuesPeriodType", o), u.subject.condo.projectPhase = A(m, "PROJECT_DETAIL/ProjectPhaseIdentifier", o));
    const H = v(y, "SITE");
    u.site.areaSqFt = U(A(H, "SITE_SIZE_LAYOUT/LotSizeAreaMeasure", o)), u.site.zoningCode = A(H, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", o), u.site.zoningCompliance = A(H, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", o);
    const V = v(y, "NEIGHBORHOOD");
    u.neighborhood.name = A(V, "NEIGHBORHOOD_DETAIL/NeighborhoodName", o), u.neighborhood.locationType = A(V, "NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", o) || A(V, "NEIGHBORHOOD_DETAIL/NeighborhoodLocationType", o), u.neighborhood.builtUp = A(V, "NEIGHBORHOOD_DETAIL/BuiltUpRangeType", o), u.neighborhood.propertyValuesTrend = A(V, "NEIGHBORHOOD_DETAIL/PropertyValueTrendType", o), u.improvements.overallQuality = A(y, "PROPERTY_DETAIL/OverallQualityRatingCode", o), u.improvements.overallCondition = A(y, "PROPERTY_DETAIL/OverallConditionRatingCode", o);
    for (const w of ye(v(y, "IMPROVEMENTS"), "IMPROVEMENT")) {
      const ne = $t(A(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/AccessoryDwellingUnitIndicator", o)) === !0, Te = A(w, "IMPROVEMENT_DETAIL/ImprovementType", o), me = U(A(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount", o)), ge = U(A(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount", o));
      if (u.improvements.structures.push({
        structureType: ne ? "ADU" : Te === "Dwelling" ? "PrimaryDwelling" : Te || "PrimaryDwelling",
        yearBuilt: U(A(w, "IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", o)),
        glaSqFt: U(
          A(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", o)
        ),
        totalRooms: U(A(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/RoomCount", o)),
        bedrooms: U(A(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount", o)),
        bathrooms: me === null && ge === null ? null : (me || 0) + (ge || 0) * 0.5,
        conditionRating: A(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", o),
        qualityRating: A(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", o),
        defects: []
      }), u.improvements.structures.length === 1) {
        const Ee = v(w, "MANUFACTURED_HOME");
        Ee && (u.subject.propertyType || (u.subject.propertyType = "ManufacturedHome"), u.subject.manufactured.hudTag = A(
          Ee,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeHUDTagIdentifier",
          o
        ), u.subject.manufactured.serialNumber = A(
          Ee,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeSerialNumberIdentifier",
          o
        ), u.subject.manufactured.titleNumber = A(
          Ee,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeTitleIdentifier",
          o
        ), u.subject.manufactured.foundationType = A(
          Ee,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeFoundationType",
          o
        ));
        for (const he of ye(v(w, "PROPERTY_UNITS"), "PROPERTY_UNIT")) {
          const Ie = U(A(he, "PROPERTY_UNIT_DETAIL/MonthlyRentAmount", o)), Se = A(he, "PROPERTY_UNIT_DETAIL/LeaseTerm", o), Ne = A(he, "PROPERTY_UNIT_DETAIL/UnitIdentifier", o);
          (Ie !== null || Se || Ne) && u.subject.rentSchedule.push({ unit: Ne, monthlyRent: Ie, leaseTerm: Se });
        }
      }
    }
    const te = u.improvements.structures[0];
    for (const w of Pt(v(y, "PROPERTY_DEFECT"), (ne) => ne.name === "DEFECT")) {
      const ne = $t(A(w, "DEFECT_DETAIL/DefectItemAffectsSoundnessStructuralIntegrityIndicator", o)), Te = {
        component: A(w, "DEFECT_DETAIL/DefectComponentLabelType", o),
        severity: ne === !0 ? "Structural" : "Cosmetic",
        description: A(w, "DEFECT_DETAIL/DefectItemDescription", o),
        costToRepair: U(A(w, "DEFECT_DETAIL/DefectItemEstimatedCostToRepairAmount", o))
      };
      te ? te.defects.push(Te) : u.improvements.structures.push({ structureType: "PrimaryDwelling", defects: [Te] });
    }
    u.assignment.contract.salePrice = U(
      A(y, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractAmount", o)
    ), u.assignment.contract.contractDate = A(
      y,
      "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractDate",
      o
    ), u.assignment.contract.isArmLength = $t(
      A(y, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/ArmsLengthIndicator", o)
    ), u.assignment.contract.concessionAmount = U(
      A(y, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/TotalSalesConcessionAmount", o)
    );
  }
  const Z = /* @__PURE__ */ new Map();
  ie.forEach((m, H) => {
    o.add(m);
    const V = U(
      A(m, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount", o)
    ), te = U(
      A(m, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount", o)
    ), w = zn({
      index: U(A(m, "COMPARABLE/COMPARABLE_DETAIL/PropertyOrdinalNumber", o)) ?? H + 1,
      address: {
        street: A(m, "ADDRESS/AddressLineText", o),
        city: A(m, "ADDRESS/CityName", o),
        state: A(m, "ADDRESS/StateCode", o),
        zip: A(m, "ADDRESS/PostalCode", o)
      },
      salePrice: U(
        A(m, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionAmount", o)
      ),
      saleDate: A(m, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferDate", o),
      saleType: A(m, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionType", o),
      glaSqFt: U(
        A(m, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", o)
      ),
      bedrooms: U(A(m, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount", o)),
      bathrooms: V === null && te === null ? null : (V || 0) + (te || 0) * 0.5,
      yearBuilt: U(
        A(m, "IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", o)
      ),
      lotSizeSqFt: U(A(m, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", o)),
      garageSpaces: U(
        A(m, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/GarageCarportCount", o)
      ),
      basementFinishedSqFt: U(
        A(m, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure", o)
      ),
      view: A(m, "SITE/SITE_VIEWS/SITE_VIEW/ViewType", o),
      location: A(m, "COMPARABLE/COMPARABLE_DETAIL/PropertyLocationType", o),
      condition: A(m, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", o),
      quality: A(m, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", o),
      netAdjustment: U(A(m, "COMPARABLE/COMPARABLE_DETAIL/SalePriceNetTotalAdjustmentAmount", o)),
      adjustedSalePrice: U(A(m, "COMPARABLE/COMPARABLE_DETAIL/AdjustedSalesPriceAmount", o)),
      proximityMiles: U(
        A(m, "COMPARABLE/COMPARABLE_DETAIL/ProximityToSubjectDistanceLinearMeasure", o)
      ),
      weight: A(m, "COMPARABLE/COMPARABLE_DETAIL/ComparableWeightType", o)
    });
    u.salesComparison.comparables.push(w);
    const ne = F(m, "xlink:label");
    ne && Z.set(ne, w);
  });
  const fe = /* @__PURE__ */ new Map(), re = ce(s, "DATA_SOURCES");
  if (re)
    for (const m of ye(re, "DATA_SOURCE")) {
      const H = F(m, "xlink:label");
      H && fe.set(H, {
        node: m,
        type: W(m, "DataSourceType")
      });
    }
  const g = ce(s, "RELATIONSHIPS");
  if (g)
    for (const m of ye(g, "RELATIONSHIP")) {
      if (!(F(m, "xlink:arcrole") || "").endsWith("DATA_SOURCE_IsDataSourceFor_PROPERTY")) continue;
      const V = fe.get(F(m, "xlink:from")), te = Z.get(F(m, "xlink:to"));
      if (!V || !te || !V.type) continue;
      V.type === "ExteriorInspection" || V.type === "PhysicalMeasurement" ? te.verificationSource || (te.verificationSource = V.type) : te.dataSource || (te.dataSource = V.type), o.add(V.node), o.add(m);
    }
  const d = v(f, "VALUATION_REPORT"), N = v(d, "APPROACH_TO_VALUE");
  u.salesComparison.comments = A(
    N,
    "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/SalesComparisonCommentDescription",
    o
  ), u.reconciliation.salesComparisonValue = U(
    A(N, "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/ValueIndicatedBySalesComparisonAmount", o)
  ), u.reconciliation.costApproachValue = U(
    A(N, "COST_APPROACH/COST_APPROACH_DETAIL/ValueIndicatedByCostApproachAmount", o)
  ), u.reconciliation.incomeApproachValue = U(
    A(N, "INCOME_APPROACH/INCOME_APPROACH_DETAIL/ValueIndicatedByIncomeApproachAmount", o)
  );
  const Q = v(d, "VALUATION_RECONCILIATION");
  u.reconciliation.indicatedValue = U(
    A(Q, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/OpinionOfValueAmount", o)
  ), u.reconciliation.asIsCondition = A(
    Q,
    "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/PropertyAsIsConditionRatingCode",
    o
  ), u.reconciliation.finalComments = A(
    Q,
    "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription",
    o
  );
  for (const m of Pt(d, (H) => H.name === "VALUATION_COMMENTARY")) {
    o.add(m);
    const H = W(m, "ValuationAnalysisCategoryType") || "General Addendum", V = W(m, "ValuationCommentText");
    V && u.addenda.push({ title: H, text: V });
  }
  return u.unmappedFields = jn(f, o, {
    format: "3.6",
    excludeAttribute: ws
  }), l.formType = u.metadata.formType, l.message = `Parsed UAD 3.6 (${u.metadata.formType}): ${u.improvements.structures.length} structure(s), ${u.salesComparison.comparables.length} comparable(s), ${u.unmappedFields.length} unmapped field(s), ${i.length} attachment(s).`, n.info(l.message), u.unmappedFields.length && n.debug(`unmapped paths: ${u.unmappedFields.map((m) => m.path).join(", ")}`), {
    sourceFormat: "3.6",
    formType: u.metadata.formType,
    data: u,
    attachments: i,
    report: l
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
function C(e, t) {
  const n = t.split("/");
  let r = e;
  for (const i of n) {
    const s = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(i);
    if (!s) return r;
    const l = s[2] === void 0 ? 0 : Number(s[2]), u = r.children.filter((o) => o.name === s[1]);
    for (; u.length <= l; ) {
      const o = le(s[1]);
      r.children.push(o), u.push(o);
    }
    r = u[l];
  }
  return r;
}
function X(e, t, n) {
  n == null || n === "" || p(e, t, String(n));
}
function xs(e, t, n) {
  const r = C(e, t);
  for (const [i, s] of Object.entries(n))
    s != null && s !== "" && (r.attrs[i] = String(s));
  return r;
}
function vs(e, t = {}) {
  var N, Q, m, H, V, te, w, ne, Te, me, ge, Ee, he, Ie, Se, Ne, De, we, be, Fe, $e, je, Ye, Ve, xe, ve, Be, Ge, He, ke, Xe, qe, ze, We, Ze, Qe, Je, Ke, et, tt, nt, rt, st, ot, it, ut, ct, lt, ft, pt, Tt, Et, at, dt, At, ht, mt, gt, It;
  const n = Ue("compose", t), r = wt({ sourceFormat: ((N = e == null ? void 0 : e.metadata) == null ? void 0 : N.sourceFormat) || "3.6", targetFormat: "3.6" });
  r.formType = t.formType || ((Q = e == null ? void 0 : e.metadata) == null ? void 0 : Q.formType) || "URAR";
  const i = Vs(), s = C(i, Sn), l = xs(s, "PROPERTIES/PROPERTY", { ValuationUseType: "SubjectProperty" });
  if (p(l, "ADDRESS/AddressLineText", (H = (m = e == null ? void 0 : e.subject) == null ? void 0 : m.address) == null ? void 0 : H.street), p(l, "ADDRESS/AddressAdditionalLineText", (te = (V = e == null ? void 0 : e.subject) == null ? void 0 : V.address) == null ? void 0 : te.unit), p(l, "ADDRESS/CityName", (ne = (w = e == null ? void 0 : e.subject) == null ? void 0 : w.address) == null ? void 0 : ne.city), p(l, "ADDRESS/StateCode", (me = (Te = e == null ? void 0 : e.subject) == null ? void 0 : Te.address) == null ? void 0 : me.state), p(l, "ADDRESS/PostalCode", (Ee = (ge = e == null ? void 0 : e.subject) == null ? void 0 : ge.address) == null ? void 0 : Ee.zip), p(l, "ADDRESS/CountyName", (Ie = (he = e == null ? void 0 : e.subject) == null ? void 0 : he.address) == null ? void 0 : Ie.county), p(l, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", (Se = e == null ? void 0 : e.subject) == null ? void 0 : Se.legalDescription), (Ne = e == null ? void 0 : e.subject) != null && Ne.parcelId) {
    const c = C(l, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION");
    c.attrs.ParcelIdentificationType = "AssessorUnformattedIdentifier", p(c, "ParcelIdentifier", e.subject.parcelId);
  }
  p(l, "PROPERTY_DETAIL/PropertyType", (De = e == null ? void 0 : e.subject) == null ? void 0 : De.propertyType), X(l, "PROPERTY_DETAIL/PropertyUnitCount", (we = e == null ? void 0 : e.subject) == null ? void 0 : we.unitCount);
  const u = ((be = e == null ? void 0 : e.subject) == null ? void 0 : be.condo) || {};
  if ([u.projectName, u.hoaDues, u.hoaPeriod, u.unitsInProject, u.projectPhase].some(
    (c) => c != null && c !== ""
  )) {
    const c = C(l, "PROJECT/PROJECT_DETAIL");
    p(c, "ProjectName", u.projectName), X(c, "ProjectDwellingUnitCount", u.unitsInProject), X(c, "HomeownersAssociationDuesAmount", u.hoaDues), p(c, "HomeownersAssociationDuesPeriodType", u.hoaPeriod), p(c, "ProjectPhaseIdentifier", u.projectPhase);
  }
  X(l, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", (Fe = e == null ? void 0 : e.site) == null ? void 0 : Fe.areaSqFt), p(l, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", ($e = e == null ? void 0 : e.site) == null ? void 0 : $e.zoningCode), p(l, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", (je = e == null ? void 0 : e.site) == null ? void 0 : je.zoningCompliance), p(l, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/NeighborhoodName", (Ye = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ye.name), p(l, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", (Ve = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ve.locationType), p(l, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/BuiltUpRangeType", (xe = e == null ? void 0 : e.neighborhood) == null ? void 0 : xe.builtUp), p(
    l,
    "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyValueTrendType",
    (ve = e == null ? void 0 : e.neighborhood) == null ? void 0 : ve.propertyValuesTrend
  ), p(l, "PROPERTY_DETAIL/OverallQualityRatingCode", (Be = e == null ? void 0 : e.improvements) == null ? void 0 : Be.overallQuality), p(l, "PROPERTY_DETAIL/OverallConditionRatingCode", (Ge = e == null ? void 0 : e.improvements) == null ? void 0 : Ge.overallCondition);
  const f = Array.isArray((He = e == null ? void 0 : e.improvements) == null ? void 0 : He.structures) ? e.improvements.structures : [];
  if (f.forEach((c, L) => {
    var k;
    const S = C(l, `IMPROVEMENTS/IMPROVEMENT[${L}]`), x = C(S, "PROPERTY_UNITS/PROPERTY_UNIT"), z = C(x, "PROPERTY_UNIT_DETAIL"), K = (c == null ? void 0 : c.structureType) === "ADU";
    if (p(
      C(S, "IMPROVEMENT_DETAIL"),
      "ImprovementType",
      K || (c == null ? void 0 : c.structureType) === "PrimaryDwelling" ? "Dwelling" : c == null ? void 0 : c.structureType
    ), p(C(S, "IMPROVEMENT_DETAIL"), "PropertyStructureBuiltYear", c == null ? void 0 : c.yearBuilt), X(x, "PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", c == null ? void 0 : c.glaSqFt), p(z, "AccessoryDwellingUnitIndicator", String(K)), p(z, "BedroomCount", c == null ? void 0 : c.bedrooms), p(z, "RoomCount", c == null ? void 0 : c.totalRooms), p(z, "InteriorConditionRatingCode", c == null ? void 0 : c.conditionRating), p(z, "InteriorQualityRatingCode", c == null ? void 0 : c.qualityRating), (c == null ? void 0 : c.bathrooms) !== null && (c == null ? void 0 : c.bathrooms) !== void 0 && c.bathrooms !== "") {
      const j = Math.floor(Number(c.bathrooms)), J = Number(c.bathrooms) - j >= 0.5 ? 1 : 0;
      p(z, "FullBathroomCount", String(j)), J && p(z, "HalfBathroomCount", String(J));
    }
    if (L === 0) {
      const j = ((k = e == null ? void 0 : e.subject) == null ? void 0 : k.manufactured) || {};
      if ([
        j.hudTag,
        j.serialNumber,
        j.titleNumber,
        j.foundationType
      ].some((ee) => ee != null && ee !== "")) {
        const ee = C(S, "MANUFACTURED_HOME/MANUFACTURED_HOME_DETAIL");
        p(ee, "ManufacturedHomeHUDTagIdentifier", j.hudTag), p(ee, "ManufacturedHomeSerialNumberIdentifier", j.serialNumber), p(ee, "ManufacturedHomeTitleIdentifier", j.titleNumber), p(ee, "ManufacturedHomeFoundationType", j.foundationType);
      }
    }
  }), (Array.isArray((ke = e == null ? void 0 : e.subject) == null ? void 0 : ke.rentSchedule) ? e.subject.rentSchedule : []).forEach((c, L) => {
    const S = C(
      l,
      `IMPROVEMENTS/IMPROVEMENT[0]/PROPERTY_UNITS/PROPERTY_UNIT[${L}]/PROPERTY_UNIT_DETAIL`
    );
    p(S, "UnitIdentifier", c == null ? void 0 : c.unit), X(S, "MonthlyRentAmount", c == null ? void 0 : c.monthlyRent), p(S, "LeaseTerm", c == null ? void 0 : c.leaseTerm);
  }), (((Xe = f[0]) == null ? void 0 : Xe.defects) || []).forEach((c, L) => {
    const S = C(l, `PROPERTY_DEFECT/DEFECTS/DEFECT[${L}]`), x = C(S, "DEFECT_DETAIL");
    p(x, "DefectComponentLabelType", c == null ? void 0 : c.component), p(x, "DefectItemDescription", c == null ? void 0 : c.description), p(x, "DefectItemAffectsSoundnessStructuralIntegrityIndicator", String((c == null ? void 0 : c.severity) === "Structural")), X(x, "DefectItemEstimatedCostToRepairAmount", c == null ? void 0 : c.costToRepair);
  }), ((ze = (qe = e == null ? void 0 : e.assignment) == null ? void 0 : qe.contract) == null ? void 0 : ze.salePrice) !== null && ((Ze = (We = e == null ? void 0 : e.assignment) == null ? void 0 : We.contract) == null ? void 0 : Ze.salePrice) !== void 0) {
    const c = C(l, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL");
    p(c, "SalesContractAmount", e.assignment.contract.salePrice), p(c, "SalesContractDate", e.assignment.contract.contractDate), e.assignment.contract.isArmLength !== null && e.assignment.contract.isArmLength !== void 0 && p(c, "ArmsLengthIndicator", String(e.assignment.contract.isArmLength)), e.assignment.contract.concessionAmount !== null && e.assignment.contract.concessionAmount !== void 0 && p(c, "TotalSalesConcessionAmount", e.assignment.contract.concessionAmount);
  }
  const T = Array.isArray((Qe = e == null ? void 0 : e.salesComparison) == null ? void 0 : Qe.comparables) ? e.salesComparison.comparables : [];
  if (T.forEach((c, L) => {
    var k, j, J, ee;
    const S = C(s, `PROPERTIES/PROPERTY[${L + 1}]`);
    S.attrs.ValuationUseType = "SalesComparable", S.attrs["xlink:label"] = `PROPERTY_SALESCOMP${L + 1}`, p(S, "ADDRESS/AddressLineText", (k = c == null ? void 0 : c.address) == null ? void 0 : k.street), p(S, "ADDRESS/CityName", (j = c == null ? void 0 : c.address) == null ? void 0 : j.city), p(S, "ADDRESS/StateCode", (J = c == null ? void 0 : c.address) == null ? void 0 : J.state), p(S, "ADDRESS/PostalCode", (ee = c == null ? void 0 : c.address) == null ? void 0 : ee.zip);
    const x = C(S, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL");
    if (X(
      S,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure",
      c == null ? void 0 : c.glaSqFt
    ), X(
      S,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure",
      c == null ? void 0 : c.basementFinishedSqFt
    ), p(x, "InteriorConditionRatingCode", c == null ? void 0 : c.condition), p(x, "InteriorQualityRatingCode", c == null ? void 0 : c.quality), X(x, "BedroomCount", c == null ? void 0 : c.bedrooms), X(x, "GarageCarportCount", c == null ? void 0 : c.garageSpaces), (c == null ? void 0 : c.bathrooms) !== null && (c == null ? void 0 : c.bathrooms) !== void 0 && c.bathrooms !== "") {
      const de = Math.floor(Number(c.bathrooms)), ae = Number(c.bathrooms) - de >= 0.5 ? 1 : 0;
      p(x, "FullBathroomCount", String(de)), ae && p(x, "HalfBathroomCount", String(ae));
    }
    X(
      S,
      "IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear",
      c == null ? void 0 : c.yearBuilt
    ), X(S, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", c == null ? void 0 : c.lotSizeSqFt), p(S, "SITE/SITE_VIEWS/SITE_VIEW/ViewType", c == null ? void 0 : c.view);
    const z = C(S, "SALES_HISTORIES/SALES_HISTORY");
    p(z, "OwnershipTransferTransactionType", (c == null ? void 0 : c.saleType) || "Sale"), X(z, "OwnershipTransferTransactionAmount", c == null ? void 0 : c.salePrice), p(z, "OwnershipTransferDate", c == null ? void 0 : c.saleDate);
    const K = C(S, "COMPARABLE/COMPARABLE_DETAIL");
    p(K, "PropertyOrdinalNumber", (c == null ? void 0 : c.index) ?? L + 1), X(K, "SalePriceNetTotalAdjustmentAmount", c == null ? void 0 : c.netAdjustment), X(K, "AdjustedSalesPriceAmount", c == null ? void 0 : c.adjustedSalePrice), X(K, "ProximityToSubjectDistanceLinearMeasure", c == null ? void 0 : c.proximityMiles), p(K, "ComparableWeightType", c == null ? void 0 : c.weight), p(K, "PropertyLocationType", c == null ? void 0 : c.location);
  }), T.filter(
    (c) => (c == null ? void 0 : c.dataSource) || (c == null ? void 0 : c.verificationSource)
  ).length > 0) {
    let c = v(s, "DATA_SOURCES");
    c || (c = le("DATA_SOURCES"), s.children.unshift(c));
    const L = Sn.replace(/\/VALUATION_ANALYSIS$/, ""), S = C(i, `${L}/RELATIONSHIPS`);
    let x = 0, z = 0;
    const K = (k, j, J, ee) => {
      if (!J) return;
      const de = `DATA_SOURCE_Comp${j + 1}_${ee}`, ae = C(c, `DATA_SOURCE[${x}]`);
      ae.attrs["xlink:label"] = de, p(ae, "DataSourceType", J);
      const Ce = C(S, `RELATIONSHIP[${z}]`);
      Ce.attrs["xlink:arcrole"] = "urn:fdc:mismo.org:2009:residential/DATA_SOURCE_IsDataSourceFor_PROPERTY", Ce.attrs["xlink:from"] = de, Ce.attrs["xlink:to"] = `PROPERTY_SALESCOMP${j + 1}`, x += 1, z += 1;
    };
    T.forEach((k, j) => {
      K(k, j, k == null ? void 0 : k.dataSource, "DataSource"), K(k, j, k == null ? void 0 : k.verificationSource, "Verification");
    });
  }
  const _ = (c, L) => {
    const S = le("PARTY");
    S.children.push(le("ROLES", {}, "", [le("ROLE", {}, "", [le("ROLE_DETAIL", {}, "", [le("PartyRoleType", {}, c)])])])), L(S), C(i, "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/PARTIES").children.push(S);
  };
  (Je = e == null ? void 0 : e.assignment) != null && Je.lenderName && _("Lender", (c) => {
    const L = C(c, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL");
    if (p(L, "FullName", e.assignment.lenderName), e.assignment.lenderAddress) {
      const S = C(c, "ADDRESSES/ADDRESS");
      p(S, "AddressLineText", e.assignment.lenderAddress);
    }
  }), (Ke = e == null ? void 0 : e.assignment) != null && Ke.amcName && _("ManagementCompany", (c) => {
    p(C(c, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL"), "FullName", e.assignment.amcName);
  }), ((tt = (et = e == null ? void 0 : e.assignment) == null ? void 0 : et.appraiser) != null && tt.name || (rt = (nt = e == null ? void 0 : e.assignment) == null ? void 0 : nt.appraiser) != null && rt.licenseId) && _("Appraiser", (c) => {
    var x, z, K, k, j;
    const L = String(((x = e.assignment.appraiser) == null ? void 0 : x.name) || "").trim();
    if (L) {
      const J = L.split(/\s+/), ee = J.length > 1 ? J[0] : "", de = J.length > 1 ? J.slice(1).join(" ") : L, ae = C(c, "INDIVIDUAL/NAME");
      p(ae, "FirstName", ee), p(ae, "LastName", de);
    }
    const S = C(c, "ROLES/ROLE/LICENSES/LICENSE/LICENSE_DETAIL");
    if (p(S, "LicenseIdentifier", (z = e.assignment.appraiser) == null ? void 0 : z.licenseId), p(S, "LicenseIssuingAuthorityStateCode", (K = e.assignment.appraiser) == null ? void 0 : K.state), (k = e.assignment.appraiser) != null && k.licenseType) {
      const J = C(c, "ROLES/ROLE/APPRAISER_LICENSE");
      p(J, "AppraiserLicenseType", e.assignment.appraiser.licenseType);
    }
    (j = e.assignment.appraiser) != null && j.companyName && p(C(c, "ROLES/ROLE/APPRAISER/APPRAISER_DETAIL"), "AppraiserCompanyName", e.assignment.appraiser.companyName);
  });
  for (const c of Array.isArray((st = e == null ? void 0 : e.assignment) == null ? void 0 : st.borrowerNames) ? e.assignment.borrowerNames : [])
    _("Borrower", (L) => {
      p(C(L, "INDIVIDUAL/NAME"), "FullName", c);
    });
  const D = C(s, "VALUATION_REPORT");
  p(C(D, "VALUATION_REPORT_DETAIL"), "AppraiserFileIdentifier", (ot = e == null ? void 0 : e.metadata) == null ? void 0 : ot.appraisalId);
  const O = C(D, "APPROACH_TO_VALUE/SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL");
  p(O, "SalesComparisonCommentDescription", (it = e == null ? void 0 : e.salesComparison) == null ? void 0 : it.comments), X(O, "ValueIndicatedBySalesComparisonAmount", (ut = e == null ? void 0 : e.reconciliation) == null ? void 0 : ut.salesComparisonValue), ((ct = e == null ? void 0 : e.reconciliation) == null ? void 0 : ct.costApproachValue) !== null && ((lt = e == null ? void 0 : e.reconciliation) == null ? void 0 : lt.costApproachValue) !== void 0 && X(
    C(D, "APPROACH_TO_VALUE/COST_APPROACH/COST_APPROACH_DETAIL"),
    "ValueIndicatedByCostApproachAmount",
    e.reconciliation.costApproachValue
  ), ((ft = e == null ? void 0 : e.reconciliation) == null ? void 0 : ft.incomeApproachValue) !== null && ((pt = e == null ? void 0 : e.reconciliation) == null ? void 0 : pt.incomeApproachValue) !== void 0 && X(
    C(D, "APPROACH_TO_VALUE/INCOME_APPROACH/INCOME_APPROACH_DETAIL"),
    "ValueIndicatedByIncomeApproachAmount",
    e.reconciliation.incomeApproachValue
  );
  const R = C(D, "VALUATION_RECONCILIATION"), $ = C(R, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL");
  X($, "OpinionOfValueAmount", (Tt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Tt.indicatedValue), p($, "AppraisalReportEffectiveDate", (Et = e == null ? void 0 : e.metadata) == null ? void 0 : Et.effectiveDate), p($, "PropertyAsIsConditionRatingCode", (at = e == null ? void 0 : e.reconciliation) == null ? void 0 : at.asIsCondition), p(R, "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription", (dt = e == null ? void 0 : e.reconciliation) == null ? void 0 : dt.finalComments);
  const y = Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : [];
  if (y.length) {
    const c = C(D, "VALUATION_COMMENTARIES");
    for (const L of y) {
      const S = le("VALUATION_COMMENTARY");
      c.children.push(S), p(S, "ValuationAnalysisCategoryType", (L == null ? void 0 : L.title) || "General Addendum"), p(S, "ValuationCommentText", L == null ? void 0 : L.text);
    }
  }
  p(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    (At = e == null ? void 0 : e.metadata) == null ? void 0 : At.reportDate
  ), p(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DOCUMENT_CLASSIFICATION/DOCUMENT_CLASSES/DOCUMENT_CLASS/DocumentType",
    "AppraisalReport"
  );
  let ie = 0;
  const Z = [];
  for (const c of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    if (!(!c || !c.path)) {
      if (c.format && c.format !== "3.6") {
        Z.push(c);
        continue;
      }
      p(s, c.path, c.value) ? ie += 1 : xt(r, {
        sourcePath: c.path,
        reason: "Unmapped 3.6 field could not be rebuilt at its recorded path",
        value: c.value
      });
    }
  if (ie && Ut(r, `Restored ${ie} unmapped 3.6 field(s) at their original paths.`), Z.length && t.spilloverToAddendum !== !1) {
    const c = Bn(Z);
    if (c) {
      const L = C(D, "VALUATION_COMMENTARIES"), S = le("VALUATION_COMMENTARY");
      L.children.push(S), p(S, "ValuationAnalysisCategoryType", "OtherSources"), p(S, "ValuationCommentText", c), xn(r, {
        sourcePaths: Z.map((x) => x.path),
        targetPath: "VALUATION_REPORT/VALUATION_COMMENTARIES/VALUATION_COMMENTARY",
        strategy: "addendum",
        note: `${Z.length} source-format field(s) had no 3.6 data point and were appended as a commentary`
      });
    }
  } else if (Z.length)
    for (const c of Z)
      xt(r, {
        sourcePath: c.path,
        reason: "No 3.6 representation and spillover disabled",
        value: c.value
      });
  (mt = (ht = e == null ? void 0 : e.subject) == null ? void 0 : ht.address) != null && mt.street || Mt(r, { targetPath: "subject.address.street" }), (((gt = e == null ? void 0 : e.reconciliation) == null ? void 0 : gt.indicatedValue) === null || ((It = e == null ? void 0 : e.reconciliation) == null ? void 0 : It.indicatedValue) === void 0) && Mt(r, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const fe = Array.isArray(t.attachments) ? t.attachments : [], re = Fn(i), g = fe.filter(
    (c) => (c == null ? void 0 : c.placeholder) && !re.includes(c.placeholder)
  );
  g.length && Ut(
    r,
    `${g.length} attachment(s) were not embedded in the 3.6 output; UAD 3.6 delivers documents as separate files. They remain in attachments[].`
  );
  const d = Yn(re, fe);
  return vn(r), n.info(`UAD 3.6 composed: ${r.message}`), r.combined.length && n.debug(`spilled: ${r.combined.map((c) => c.sourcePaths.join(", ")).join(" | ")}`), { xml: d, report: r };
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
  const n = Ue("detect", t), r = t.sourceFormat || Bs(e);
  if (n.info(`format detected: ${r}`), r === "3.6") return bs(e, t);
  if (r === "2.6") return Ms(e, t);
  throw new Error(`uad.js: unsupported or unknown UAD format (${r}).`);
}
function Hs(e) {
  var i, s, l;
  const t = (i = e == null ? void 0 : e.metadata) == null ? void 0 : i.formType;
  if (t && t !== "URAR") return t;
  const n = (s = e == null ? void 0 : e.subject) == null ? void 0 : s.propertyType, r = ((l = e == null ? void 0 : e.subject) == null ? void 0 : l.unitCount) ?? 0;
  return n === "Condo" ? "1073" : n === "ManufacturedHome" ? "1004C" : n === "MultiFamily" || (n === "" || n === "SingleFamily") && r > 1 ? "1025" : "1004";
}
function ks(e, t = {}) {
  var s, l, u, o;
  const n = t.target || "3.6", r = /* @__PURE__ */ new Set(["FNM1004", "FNM1073", "FNM1025", "FNM1004C", "FNM1004MC"]), i = (s = e == null ? void 0 : e.metadata) == null ? void 0 : s.sourceFormCode;
  if (i && !r.has(i))
    throw new Error(
      `uad.js: source form ${i} is not supported (use 1004, 1073, 1025, 1004C or 1004MC).`
    );
  if (n === "3.6") {
    const f = t.formType || ((l = e == null ? void 0 : e.metadata) == null ? void 0 : l.formType) || "URAR";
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
  Ue as createLogger,
  wt as createReport,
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
