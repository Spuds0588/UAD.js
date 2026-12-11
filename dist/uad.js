var Nn = {}, Ot = {};
(function(e) {
  const t = ":A-Za-z_\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD", n = t + "\\-.\\d\\u00B7\\u0300-\\u036F\\u203F-\\u2040", s = "[" + t + "][" + n + "]*", i = new RegExp("^" + s + "$"), r = function(f, A) {
    const d = [];
    let p = A.exec(f);
    for (; p; ) {
      const C = [];
      C.startIndex = A.lastIndex - p[0].length;
      const R = p.length;
      for (let b = 0; b < R; b++)
        C.push(p[b]);
      d.push(C), p = A.exec(f);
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
      const p = Object.keys(A), C = p.length;
      for (let R = 0; R < C; R++)
        d === "strict" ? f[p[R]] = [A[p[R]]] : f[p[R]] = A[p[R]];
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
  e.isName = c, e.getAllMatches = r, e.nameRegexp = s, e.DANGEROUS_PROPERTY_NAMES = u, e.criticalProperties = o;
})(Ot);
const xt = Ot, Wn = {
  allowBooleanAttributes: !1,
  //A tag can have attributes without any value
  unpairedTags: []
};
Nn.validate = function(e, t) {
  t = Object.assign({}, Wn, t);
  const n = [];
  let s = !1, i = !1;
  e[0] === "\uFEFF" && (e = e.substr(1));
  for (let r = 0; r < e.length; r++)
    if (e[r] === "<" && e[r + 1] === "?") {
      if (r += 2, r = En(e, r), r.err) return r;
    } else if (e[r] === "<") {
      let c = r;
      if (r++, e[r] === "!") {
        r = an(e, r);
        continue;
      } else {
        let u = !1;
        e[r] === "/" && (u = !0, r++);
        let o = "";
        for (; r < e.length && e[r] !== ">" && e[r] !== " " && e[r] !== "	" && e[r] !== `
` && e[r] !== "\r"; r++)
          o += e[r];
        if (o = o.trim(), o[o.length - 1] === "/" && (o = o.substring(0, o.length - 1), r--), !ss(o)) {
          let d;
          return o.trim().length === 0 ? d = "Invalid space after '<'." : d = "Tag '" + o + "' is an invalid name.", H("InvalidTag", d, ee(e, r));
        }
        const f = Jn(e, r);
        if (f === !1)
          return H("InvalidAttr", "Attributes for '" + o + "' have open quote.", ee(e, r));
        let A = f.value;
        if (r = f.index, A[A.length - 1] === "/") {
          const d = r - A.length;
          A = A.substring(0, A.length - 1);
          const p = dn(A, t);
          if (p === !0)
            s = !0;
          else
            return H(p.err.code, p.err.msg, ee(e, d + p.err.line));
        } else if (u)
          if (f.tagClosed) {
            if (A.trim().length > 0)
              return H("InvalidTag", "Closing tag '" + o + "' can't have attributes or invalid starting.", ee(e, c));
            if (n.length === 0)
              return H("InvalidTag", "Closing tag '" + o + "' has not been opened.", ee(e, c));
            {
              const d = n.pop();
              if (o !== d.tagName) {
                let p = ee(e, d.tagStartPos);
                return H(
                  "InvalidTag",
                  "Expected closing tag '" + d.tagName + "' (opened in line " + p.line + ", col " + p.col + ") instead of closing tag '" + o + "'.",
                  ee(e, c)
                );
              }
              n.length == 0 && (i = !0);
            }
          } else return H("InvalidTag", "Closing tag '" + o + "' doesn't have proper closing.", ee(e, r));
        else {
          const d = dn(A, t);
          if (d !== !0)
            return H(d.err.code, d.err.msg, ee(e, r - A.length + d.err.line));
          if (i === !0)
            return H("InvalidXml", "Multiple possible root nodes found.", ee(e, r));
          t.unpairedTags.indexOf(o) !== -1 || n.push({ tagName: o, tagStartPos: c }), s = !0;
        }
        for (r++; r < e.length; r++)
          if (e[r] === "<")
            if (e[r + 1] === "!") {
              r++, r = an(e, r);
              continue;
            } else if (e[r + 1] === "?") {
              if (r = En(e, ++r), r.err) return r;
            } else
              break;
          else if (e[r] === "&") {
            const d = ts(e, r);
            if (d == -1)
              return H("InvalidChar", "char '&' is not expected.", ee(e, r));
            r = d;
          } else if (i === !0 && !pn(e[r]))
            return H("InvalidXml", "Extra text at the end", ee(e, r));
        e[r] === "<" && r--;
      }
    } else {
      if (pn(e[r]))
        continue;
      return H("InvalidChar", "char '" + e[r] + "' is not expected.", ee(e, r));
    }
  if (s) {
    if (n.length == 1)
      return H("InvalidTag", "Unclosed tag '" + n[0].tagName + "'.", ee(e, n[0].tagStartPos));
    if (n.length > 0)
      return H("InvalidXml", "Invalid '" + JSON.stringify(n.map((r) => r.tagName), null, 4).replace(/\r?\n/g, "") + "' found.", { line: 1, col: 1 });
  } else return H("InvalidXml", "Start tag expected.", 1);
  return !0;
};
function pn(e) {
  return e === " " || e === "	" || e === `
` || e === "\r";
}
function En(e, t) {
  const n = t;
  for (; t < e.length; t++)
    if (e[t] == "?" || e[t] == " ") {
      const s = e.substr(n, t - n);
      if (t > 5 && s === "xml")
        return H("InvalidXml", "XML declaration allowed only at the start of the document.", ee(e, t));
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
const Zn = '"', Qn = "'";
function Jn(e, t) {
  let n = "", s = "", i = !1;
  for (; t < e.length; t++) {
    if (e[t] === Zn || e[t] === Qn)
      s === "" ? s = e[t] : s !== e[t] || (s = "");
    else if (e[t] === ">" && s === "") {
      i = !0;
      break;
    }
    n += e[t];
  }
  return s !== "" ? !1 : {
    value: n,
    index: t,
    tagClosed: i
  };
}
const Kn = new RegExp(`(\\s*)([^\\s=]+)(\\s*=)?(\\s*(['"])(([\\s\\S])*?)\\5)?`, "g");
function dn(e, t) {
  const n = xt.getAllMatches(e, Kn), s = {};
  for (let i = 0; i < n.length; i++) {
    if (n[i][1].length === 0)
      return H("InvalidAttr", "Attribute '" + n[i][2] + "' has no space in starting.", mt(n[i]));
    if (n[i][3] !== void 0 && n[i][4] === void 0)
      return H("InvalidAttr", "Attribute '" + n[i][2] + "' is without value.", mt(n[i]));
    if (n[i][3] === void 0 && !t.allowBooleanAttributes)
      return H("InvalidAttr", "boolean attribute '" + n[i][2] + "' is not allowed.", mt(n[i]));
    const r = n[i][2];
    if (!ns(r))
      return H("InvalidAttr", "Attribute '" + r + "' is an invalid name.", mt(n[i]));
    if (!s.hasOwnProperty(r))
      s[r] = 1;
    else
      return H("InvalidAttr", "Attribute '" + r + "' is repeated.", mt(n[i]));
  }
  return !0;
}
function es(e, t) {
  let n = /\d/;
  for (e[t] === "x" && (t++, n = /[\da-fA-F]/); t < e.length; t++) {
    if (e[t] === ";")
      return t;
    if (!e[t].match(n))
      break;
  }
  return -1;
}
function ts(e, t) {
  if (t++, e[t] === ";")
    return -1;
  if (e[t] === "#")
    return t++, es(e, t);
  let n = 0;
  for (; t < e.length; t++, n++)
    if (!(e[t].match(/\w/) && n < 20)) {
      if (e[t] === ";")
        break;
      return -1;
    }
  return t;
}
function H(e, t, n) {
  return {
    err: {
      code: e,
      msg: t,
      line: n.line || n,
      col: n.col
    }
  };
}
function ns(e) {
  return xt.isName(e);
}
function ss(e) {
  return xt.isName(e);
}
function ee(e, t) {
  const n = e.substring(0, t).split(/\r?\n/);
  return {
    line: n.length,
    // column number is last line's length + 1, because column numbering starts at 1:
    col: n[n.length - 1].length + 1
  };
}
function mt(e) {
  return e.startIndex + e[1].length;
}
var vt = {};
const { DANGEROUS_PROPERTY_NAMES: Sn, criticalProperties: rs } = Ot, On = (e) => Sn.includes(e) ? "__" + e : e, Rn = {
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
  onDangerousProperty: On
};
function os(e, t) {
  if (typeof e != "string")
    return;
  const n = e.toLowerCase();
  if (Sn.some((s) => n === s.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
  if (rs.some((s) => n === s.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
}
function Pn(e) {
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
  } : Pn(!0);
}
const is = function(e) {
  const t = Object.assign({}, Rn, e), n = [
    { value: t.attributeNamePrefix, name: "attributeNamePrefix" },
    { value: t.attributesGroupName, name: "attributesGroupName" },
    { value: t.textNodeName, name: "textNodeName" },
    { value: t.cdataPropName, name: "cdataPropName" },
    { value: t.commentPropName, name: "commentPropName" }
  ];
  for (const { value: s, name: i } of n)
    s && os(s, i);
  return t.onDangerousProperty === null && (t.onDangerousProperty = On), t.processEntities = Pn(t.processEntities), t;
};
vt.buildOptions = is;
vt.defaultOptions = Rn;
class us {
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
var ls = us;
const _n = Ot;
let cs = class {
  constructor(t) {
    this.suppressValidationErr = !t, this.options = t || {};
  }
  readDocType(t, n) {
    const s = /* @__PURE__ */ Object.create(null);
    let i = 0;
    if (t[n + 3] === "O" && t[n + 4] === "C" && t[n + 5] === "T" && t[n + 6] === "Y" && t[n + 7] === "P" && t[n + 8] === "E") {
      n = n + 9;
      let r = 1, c = !1, u = !1, o = "";
      for (; n < t.length; n++)
        if (t[n] === "<" && !u) {
          if (c && Ae(t, "!ENTITY", n)) {
            n += 7;
            let f, A;
            if ([f, A, n] = this.readEntityExp(t, n + 1, this.suppressValidationErr), A.indexOf("&") === -1) {
              if (this.options.enabled !== !1 && this.options.maxEntityCount != null && i >= this.options.maxEntityCount)
                throw new Error(
                  `Entity count (${i + 1}) exceeds maximum allowed (${this.options.maxEntityCount})`
                );
              const d = f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
              s[f] = {
                regx: RegExp(`&${d};`, "g"),
                val: A
              }, i++;
            }
          } else if (c && Ae(t, "!ELEMENT", n)) {
            n += 8;
            const { index: f } = this.readElementExp(t, n + 1);
            n = f;
          } else if (c && Ae(t, "!ATTLIST", n))
            n += 8;
          else if (c && Ae(t, "!NOTATION", n)) {
            n += 9;
            const { index: f } = this.readNotationExp(t, n + 1, this.suppressValidationErr);
            n = f;
          } else if (Ae(t, "!--", n))
            u = !0;
          else
            throw new Error("Invalid DOCTYPE");
          r++, o = "";
        } else if (t[n] === ">") {
          if (u ? t[n - 1] === "-" && t[n - 2] === "-" && (u = !1, r--) : r--, r === 0)
            break;
        } else t[n] === "[" ? c = !0 : o += t[n];
      if (r !== 0)
        throw new Error("Unclosed DOCTYPE");
    } else
      throw new Error("Invalid Tag instead of DOCTYPE");
    return { entities: s, i: n };
  }
  readEntityExp(t, n) {
    n = te(t, n);
    let s = "";
    for (; n < t.length && !/\s/.test(t[n]) && t[n] !== '"' && t[n] !== "'"; )
      s += t[n], n++;
    if (gt(s), n = te(t, n), !this.suppressValidationErr) {
      if (t.substring(n, n + 6).toUpperCase() === "SYSTEM")
        throw new Error("External entities are not supported");
      if (t[n] === "%")
        throw new Error("Parameter entities are not supported");
    }
    let i = "";
    if ([n, i] = this.readIdentifierVal(t, n, "entity"), this.options.enabled !== !1 && this.options.maxEntitySize != null && i.length > this.options.maxEntitySize)
      throw new Error(
        `Entity "${s}" size (${i.length}) exceeds maximum allowed size (${this.options.maxEntitySize})`
      );
    return n--, [s, i, n];
  }
  readNotationExp(t, n) {
    n = te(t, n);
    let s = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      s += t[n], n++;
    !this.suppressValidationErr && gt(s), n = te(t, n);
    const i = t.substring(n, n + 6).toUpperCase();
    if (!this.suppressValidationErr && i !== "SYSTEM" && i !== "PUBLIC")
      throw new Error(`Expected SYSTEM or PUBLIC, found "${i}"`);
    n += i.length, n = te(t, n);
    let r = null, c = null;
    if (i === "PUBLIC")
      [n, r] = this.readIdentifierVal(t, n, "publicIdentifier"), n = te(t, n), (t[n] === '"' || t[n] === "'") && ([n, c] = this.readIdentifierVal(t, n, "systemIdentifier"));
    else if (i === "SYSTEM" && ([n, c] = this.readIdentifierVal(t, n, "systemIdentifier"), !this.suppressValidationErr && !c))
      throw new Error("Missing mandatory system identifier for SYSTEM notation");
    return { notationName: s, publicIdentifier: r, systemIdentifier: c, index: --n };
  }
  readIdentifierVal(t, n, s) {
    let i = "";
    const r = t[n];
    if (r !== '"' && r !== "'")
      throw new Error(`Expected quoted string, found "${r}"`);
    for (n++; n < t.length && t[n] !== r; )
      i += t[n], n++;
    if (t[n] !== r)
      throw new Error(`Unterminated ${s} value`);
    return n++, [n, i];
  }
  readElementExp(t, n) {
    n = te(t, n);
    let s = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      s += t[n], n++;
    if (!this.suppressValidationErr && !_n.isName(s))
      throw new Error(`Invalid element name: "${s}"`);
    n = te(t, n);
    let i = "";
    if (t[n] === "E" && Ae(t, "MPTY", n))
      n += 4;
    else if (t[n] === "A" && Ae(t, "NY", n))
      n += 2;
    else if (t[n] === "(") {
      for (n++; n < t.length && t[n] !== ")"; )
        i += t[n], n++;
      if (t[n] !== ")")
        throw new Error("Unterminated content model");
    } else if (!this.suppressValidationErr)
      throw new Error(`Invalid Element Expression, found "${t[n]}"`);
    return {
      elementName: s,
      contentModel: i.trim(),
      index: n
    };
  }
  readAttlistExp(t, n) {
    n = te(t, n);
    let s = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      s += t[n], n++;
    gt(s), n = te(t, n);
    let i = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      i += t[n], n++;
    if (!gt(i))
      throw new Error(`Invalid attribute name: "${i}"`);
    n = te(t, n);
    let r = "";
    if (t.substring(n, n + 8).toUpperCase() === "NOTATION") {
      if (r = "NOTATION", n += 8, n = te(t, n), t[n] !== "(")
        throw new Error(`Expected '(', found "${t[n]}"`);
      n++;
      let u = [];
      for (; n < t.length && t[n] !== ")"; ) {
        let o = "";
        for (; n < t.length && t[n] !== "|" && t[n] !== ")"; )
          o += t[n], n++;
        if (o = o.trim(), !gt(o))
          throw new Error(`Invalid notation name: "${o}"`);
        u.push(o), t[n] === "|" && (n++, n = te(t, n));
      }
      if (t[n] !== ")")
        throw new Error("Unterminated list of notations");
      n++, r += " (" + u.join("|") + ")";
    } else {
      for (; n < t.length && !/\s/.test(t[n]); )
        r += t[n], n++;
      const u = ["CDATA", "ID", "IDREF", "IDREFS", "ENTITY", "ENTITIES", "NMTOKEN", "NMTOKENS"];
      if (!this.suppressValidationErr && !u.includes(r.toUpperCase()))
        throw new Error(`Invalid attribute type: "${r}"`);
    }
    n = te(t, n);
    let c = "";
    return t.substring(n, n + 8).toUpperCase() === "#REQUIRED" ? (c = "#REQUIRED", n += 8) : t.substring(n, n + 7).toUpperCase() === "#IMPLIED" ? (c = "#IMPLIED", n += 7) : [n, c] = this.readIdentifierVal(t, n, "ATTLIST"), {
      elementName: s,
      attributeName: i,
      attributeType: r,
      defaultValue: c,
      index: n
    };
  }
};
const te = (e, t) => {
  for (; t < e.length && /\s/.test(e[t]); )
    t++;
  return t;
};
function Ae(e, t, n) {
  for (let s = 0; s < t.length; s++)
    if (t[s] !== e[n + s + 1]) return !1;
  return !0;
}
function gt(e) {
  if (_n.isName(e))
    return e;
  throw new Error(`Invalid entity name ${e}`);
}
var fs = cs;
const Ts = /^[-+]?0x[a-fA-F0-9]+$/, ps = /^([\-\+])?(0*)([0-9]*(\.[0-9]*)?)$/, Es = {
  hex: !0,
  // oct: false,
  leadingZeros: !0,
  decimalPoint: ".",
  eNotation: !0
  //skipLike: /regex/
};
function as(e, t = {}) {
  if (t = Object.assign({}, Es, t), !e || typeof e != "string") return e;
  let n = e.trim();
  if (t.skipLike !== void 0 && t.skipLike.test(n)) return e;
  if (e === "0") return 0;
  if (t.hex && Ts.test(n))
    return hs(n, 16);
  if (n.search(/[eE]/) !== -1) {
    const s = n.match(/^([-\+])?(0*)([0-9]*(\.[0-9]*)?[eE][-\+]?[0-9]+)$/);
    if (s) {
      if (t.leadingZeros)
        n = (s[1] || "") + s[3];
      else if (!(s[2] === "0" && s[3][0] === ".")) return e;
      return t.eNotation ? Number(n) : e;
    } else
      return e;
  } else {
    const s = ps.exec(n);
    if (s) {
      const i = s[1], r = s[2];
      let c = ds(s[3]);
      if (!t.leadingZeros && r.length > 0 && i && n[2] !== ".") return e;
      if (!t.leadingZeros && r.length > 0 && !i && n[1] !== ".") return e;
      if (t.leadingZeros && r === e) return 0;
      {
        const u = Number(n), o = "" + u;
        return o.search(/[eE]/) !== -1 ? t.eNotation ? u : e : n.indexOf(".") !== -1 ? o === "0" && c === "" || o === c || i && o === "-" + c ? u : e : r ? c === o || i + c === o ? u : e : n === o || n === i + o ? u : e;
      }
    } else
      return e;
  }
}
function ds(e) {
  return e && e.indexOf(".") !== -1 && (e = e.replace(/0+$/, ""), e === "." ? e = "0" : e[0] === "." ? e = "0" + e : e[e.length - 1] === "." && (e = e.substr(0, e.length - 1))), e;
}
function hs(e, t) {
  if (parseInt) return parseInt(e, t);
  if (Number.parseInt) return Number.parseInt(e, t);
  if (window && window.parseInt) return window.parseInt(e, t);
  throw new Error("parseInt, Number.parseInt, window.parseInt are not supported");
}
var As = as;
function ms(e) {
  return typeof e == "function" ? e : Array.isArray(e) ? (t) => {
    for (const n of e)
      if (typeof n == "string" && t === n || n instanceof RegExp && n.test(t))
        return !0;
  } : () => !1;
}
var gs = ms;
const _t = Ot, ge = ls, Is = fs, Ns = As, Ss = gs;
let Os = class {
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
      num_dec: { regex: /&#([0-9]{1,7});/g, val: (n, s) => hn(s, 10, "&#") },
      num_hex: { regex: /&#x([0-9a-fA-F]{1,6});/g, val: (n, s) => hn(s, 16, "&#x") }
    }, this.addExternalEntities = Rs, this.parseXml = Ls, this.parseTextData = Ps, this.resolveNameSpace = _s, this.buildAttributesMap = ys, this.isItStopNode = ws, this.replaceEntitiesValue = Us, this.readStopNodeData = Fs, this.saveTextToParentTag = Ds, this.addChild = Ms, this.ignoreAttributesFn = Ss(this.options.ignoreAttributes), this.entityExpansionCount = 0, this.currentExpandedLength = 0, this.options.stopNodes && this.options.stopNodes.length > 0) {
      this.stopNodesExact = /* @__PURE__ */ new Set(), this.stopNodesWildcard = /* @__PURE__ */ new Set();
      for (let n = 0; n < this.options.stopNodes.length; n++) {
        const s = this.options.stopNodes[n];
        typeof s == "string" && (s.startsWith("*.") ? this.stopNodesWildcard.add(s.substring(2)) : this.stopNodesExact.add(s));
      }
    }
  }
};
function Rs(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const s = t[n], i = s.replace(/[.\-+*:]/g, "\\.");
    this.lastEntities[s] = {
      regex: new RegExp("&" + i + ";", "g"),
      val: e[s]
    };
  }
}
function Ps(e, t, n, s, i, r, c) {
  if (e !== void 0 && (this.options.trimValues && !s && (e = e.trim()), e.length > 0)) {
    c || (e = this.replaceEntitiesValue(e, t, n));
    const u = this.options.tagValueProcessor(t, e, n, i, r);
    return u == null ? e : typeof u != typeof e || u !== e ? u : this.options.trimValues ? jt(e, this.options.parseTagValue, this.options.numberParseOptions) : e.trim() === e ? jt(e, this.options.parseTagValue, this.options.numberParseOptions) : e;
  }
}
function _s(e) {
  if (this.options.removeNSPrefix) {
    const t = e.split(":"), n = e.charAt(0) === "/" ? "/" : "";
    if (t[0] === "xmlns")
      return "";
    t.length === 2 && (e = n + t[1]);
  }
  return e;
}
const Cs = new RegExp(`([^\\s=]+)\\s*(=\\s*(['"])([\\s\\S]*?)\\3)?`, "gm");
function ys(e, t, n) {
  if (this.options.ignoreAttributes !== !0 && typeof e == "string") {
    const s = _t.getAllMatches(e, Cs), i = s.length, r = {};
    for (let c = 0; c < i; c++) {
      const u = this.resolveNameSpace(s[c][1]);
      if (this.ignoreAttributesFn(u, t))
        continue;
      let o = s[c][4], f = this.options.attributeNamePrefix + u;
      if (u.length)
        if (this.options.transformAttributeName && (f = this.options.transformAttributeName(f)), f = $s(f, this.options), o !== void 0) {
          this.options.trimValues && (o = o.trim()), o = this.replaceEntitiesValue(o, n, t);
          const A = this.options.attributeValueProcessor(u, o, t);
          A == null ? r[f] = o : typeof A != typeof o || A !== o ? r[f] = A : r[f] = jt(
            o,
            this.options.parseAttributeValue,
            this.options.numberParseOptions
          );
        } else this.options.allowBooleanAttributes && (r[f] = !0);
    }
    if (!Object.keys(r).length)
      return;
    if (this.options.attributesGroupName) {
      const c = {};
      return c[this.options.attributesGroupName] = r, c;
    }
    return r;
  }
}
const Ls = function(e) {
  e = e.replace(/\r\n?/g, `
`);
  const t = new ge("!xml");
  let n = t, s = "", i = "";
  this.entityExpansionCount = 0, this.currentExpandedLength = 0;
  const r = new Is(this.options.processEntities);
  for (let c = 0; c < e.length; c++)
    if (e[c] === "<")
      if (e[c + 1] === "/") {
        const o = me(e, ">", c, "Closing Tag is not closed.");
        let f = e.substring(c + 2, o).trim();
        if (this.options.removeNSPrefix) {
          const p = f.indexOf(":");
          p !== -1 && (f = f.substr(p + 1));
        }
        this.options.transformTagName && (f = this.options.transformTagName(f)), n && (s = this.saveTextToParentTag(s, n, i));
        const A = i.substring(i.lastIndexOf(".") + 1);
        if (f && this.options.unpairedTags.indexOf(f) !== -1)
          throw new Error(`Unpaired tag can not be used as closing tag: </${f}>`);
        let d = 0;
        A && this.options.unpairedTags.indexOf(A) !== -1 ? (d = i.lastIndexOf(".", i.lastIndexOf(".") - 1), this.tagsNodeStack.pop()) : d = i.lastIndexOf("."), i = i.substring(0, d), n = this.tagsNodeStack.pop(), s = "", c = o;
      } else if (e[c + 1] === "?") {
        let o = $t(e, c, !1, "?>");
        if (!o) throw new Error("Pi Tag is not closed.");
        if (s = this.saveTextToParentTag(s, n, i), !(this.options.ignoreDeclaration && o.tagName === "?xml" || this.options.ignorePiTags)) {
          const f = new ge(o.tagName);
          f.add(this.options.textNodeName, ""), o.tagName !== o.tagExp && o.attrExpPresent && (f[":@"] = this.buildAttributesMap(o.tagExp, i, o.tagName)), this.addChild(n, f, i, c);
        }
        c = o.closeIndex + 1;
      } else if (e.substr(c + 1, 3) === "!--") {
        const o = me(e, "-->", c + 4, "Comment is not closed.");
        if (this.options.commentPropName) {
          const f = e.substring(c + 4, o - 2);
          s = this.saveTextToParentTag(s, n, i), n.add(this.options.commentPropName, [{ [this.options.textNodeName]: f }]);
        }
        c = o;
      } else if (e.substr(c + 1, 2) === "!D") {
        const o = r.readDocType(e, c);
        this.docTypeEntities = o.entities, c = o.i;
      } else if (e.substr(c + 1, 2) === "![") {
        const o = me(e, "]]>", c, "CDATA is not closed.") - 2, f = e.substring(c + 9, o);
        s = this.saveTextToParentTag(s, n, i);
        let A = this.parseTextData(f, n.tagname, i, !0, !1, !0, !0);
        A == null && (A = ""), this.options.cdataPropName ? n.add(this.options.cdataPropName, [{ [this.options.textNodeName]: f }]) : n.add(this.options.textNodeName, A), c = o + 2;
      } else {
        let o = $t(e, c, this.options.removeNSPrefix), f = o.tagName;
        const A = o.rawTagName;
        let d = o.tagExp, p = o.attrExpPresent, C = o.closeIndex;
        if (this.options.transformTagName) {
          const N = this.options.transformTagName(f);
          d === f && (d = N), f = N;
        }
        if (this.options.strictReservedNames && (f === this.options.commentPropName || f === this.options.cdataPropName || f === this.options.textNodeName || f === this.options.attributesGroupName))
          throw new Error(`Invalid tag name: ${f}`);
        n && s && n.tagname !== "!xml" && (s = this.saveTextToParentTag(s, n, i, !1));
        const R = n;
        R && this.options.unpairedTags.indexOf(R.tagname) !== -1 && (n = this.tagsNodeStack.pop(), i = i.substring(0, i.lastIndexOf("."))), f !== t.tagname && (i += i ? "." + f : f);
        const b = c;
        if (this.isItStopNode(this.stopNodesExact, this.stopNodesWildcard, i, f)) {
          let N = "";
          if (d.length > 0 && d.lastIndexOf("/") === d.length - 1)
            f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), i = i.substr(0, i.length - 1), d = f) : d = d.substr(0, d.length - 1), c = o.closeIndex;
          else if (this.options.unpairedTags.indexOf(f) !== -1)
            c = o.closeIndex;
          else {
            const D = this.readStopNodeData(e, A, C + 1);
            if (!D) throw new Error(`Unexpected end of ${A}`);
            c = D.i, N = D.tagContent;
          }
          const _ = new ge(f);
          f !== d && p && (_[":@"] = this.buildAttributesMap(d, i, f)), N && (N = this.parseTextData(N, f, i, !0, p, !0, !0)), i = i.substr(0, i.lastIndexOf(".")), _.add(this.options.textNodeName, N), this.addChild(n, _, i, b);
        } else {
          if (d.length > 0 && d.lastIndexOf("/") === d.length - 1) {
            if (f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), i = i.substr(0, i.length - 1), d = f) : d = d.substr(0, d.length - 1), this.options.transformTagName) {
              const _ = this.options.transformTagName(f);
              d === f && (d = _), f = _;
            }
            const N = new ge(f);
            f !== d && p && (N[":@"] = this.buildAttributesMap(d, i, f)), this.addChild(n, N, i, b), i = i.substr(0, i.lastIndexOf("."));
          } else if (this.options.unpairedTags.indexOf(f) !== -1) {
            const N = new ge(f);
            f !== d && p && (N[":@"] = this.buildAttributesMap(d, i)), this.addChild(n, N, i, b), i = i.substr(0, i.lastIndexOf(".")), c = o.closeIndex;
            continue;
          } else {
            const N = new ge(f);
            if (this.tagsNodeStack.length > this.options.maxNestedTags)
              throw new Error("Maximum nested tags exceeded");
            this.tagsNodeStack.push(n), f !== d && p && (N[":@"] = this.buildAttributesMap(d, i, f)), this.addChild(n, N, i), n = N;
          }
          s = "", c = C;
        }
      }
    else
      s += e[c];
  return t.child;
};
function Ms(e, t, n, s) {
  this.options.captureMetaData || (s = void 0);
  const i = this.options.updateTag(t.tagname, n, t[":@"]);
  i === !1 || (typeof i == "string" && (t.tagname = i), e.addChild(t, s));
}
const Us = function(e, t, n) {
  if (e.indexOf("&") === -1)
    return e;
  const s = this.options.processEntities;
  if (!s.enabled || s.allowedTags && !s.allowedTags.includes(t) || s.tagFilter && !s.tagFilter(t, n))
    return e;
  for (let i in this.docTypeEntities) {
    const r = this.docTypeEntities[i], c = e.match(r.regx);
    if (c) {
      if (this.entityExpansionCount += c.length, s.maxTotalExpansions && this.entityExpansionCount > s.maxTotalExpansions)
        throw new Error(
          `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${s.maxTotalExpansions}`
        );
      const u = e.length;
      if (e = e.replace(r.regx, r.val), s.maxExpandedLength && (this.currentExpandedLength += e.length - u, this.currentExpandedLength > s.maxExpandedLength))
        throw new Error(
          `Total expanded content size exceeded: ${this.currentExpandedLength} > ${s.maxExpandedLength}`
        );
    }
  }
  if (e.indexOf("&") === -1) return e;
  for (const i of Object.keys(this.lastEntities)) {
    const r = this.lastEntities[i], c = e.match(r.regex);
    if (c && (this.entityExpansionCount += c.length, s.maxTotalExpansions && this.entityExpansionCount > s.maxTotalExpansions))
      throw new Error(
        `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${s.maxTotalExpansions}`
      );
    e = e.replace(r.regex, r.val);
  }
  if (e.indexOf("&") === -1) return e;
  if (this.options.htmlEntities)
    for (const i of Object.keys(this.htmlEntities)) {
      const r = this.htmlEntities[i], c = e.match(r.regex);
      if (c && (this.entityExpansionCount += c.length, s.maxTotalExpansions && this.entityExpansionCount > s.maxTotalExpansions))
        throw new Error(
          `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${s.maxTotalExpansions}`
        );
      e = e.replace(r.regex, r.val);
    }
  return e = e.replace(this.ampEntity.regex, this.ampEntity.val), e;
};
function Ds(e, t, n, s) {
  return e && (s === void 0 && (s = t.child.length === 0), e = this.parseTextData(
    e,
    t.tagname,
    n,
    !1,
    t[":@"] ? Object.keys(t[":@"]).length !== 0 : !1,
    s
  ), e !== void 0 && e !== "" && t.add(this.options.textNodeName, e), e = ""), e;
}
function ws(e, t, n, s) {
  return !!(t && t.has(s) || e && e.has(n));
}
function bs(e, t, n = ">") {
  let s, i = "";
  for (let r = t; r < e.length; r++) {
    let c = e[r];
    if (s)
      c === s && (s = "");
    else if (c === '"' || c === "'")
      s = c;
    else if (c === n[0])
      if (n[1]) {
        if (e[r + 1] === n[1])
          return {
            data: i,
            index: r
          };
      } else
        return {
          data: i,
          index: r
        };
    else c === "	" && (c = " ");
    i += c;
  }
}
function me(e, t, n, s) {
  const i = e.indexOf(t, n);
  if (i === -1)
    throw new Error(s);
  return i + t.length - 1;
}
function $t(e, t, n, s = ">") {
  const i = bs(e, t + 1, s);
  if (!i) return;
  let r = i.data;
  const c = i.index, u = r.search(/\s/);
  let o = r, f = !0;
  u !== -1 && (o = r.substring(0, u), r = r.substring(u + 1).trimStart());
  const A = o;
  if (n) {
    const d = o.indexOf(":");
    d !== -1 && (o = o.substr(d + 1), f = o !== i.data.substr(d + 1));
  }
  return {
    tagName: o,
    tagExp: r,
    closeIndex: c,
    attrExpPresent: f,
    rawTagName: A
  };
}
function Fs(e, t, n) {
  const s = n;
  let i = 1;
  for (; n < e.length; n++)
    if (e[n] === "<")
      if (e[n + 1] === "/") {
        const r = me(e, ">", n, `${t} is not closed`);
        if (e.substring(n + 2, r).trim() === t && (i--, i === 0))
          return {
            tagContent: e.substring(s, n),
            i: r
          };
        n = r;
      } else if (e[n + 1] === "?")
        n = me(e, "?>", n + 1, "StopNode is not closed.");
      else if (e.substr(n + 1, 3) === "!--")
        n = me(e, "-->", n + 3, "StopNode is not closed.");
      else if (e.substr(n + 1, 2) === "![")
        n = me(e, "]]>", n, "StopNode is not closed.") - 2;
      else {
        const r = $t(e, n, ">");
        r && ((r && r.tagName) === t && r.tagExp[r.tagExp.length - 1] !== "/" && i++, n = r.closeIndex);
      }
}
function jt(e, t, n) {
  if (t && typeof e == "string") {
    const s = e.trim();
    return s === "true" ? !0 : s === "false" ? !1 : Ns(e, n);
  } else
    return _t.isExist(e) ? e : "";
}
function hn(e, t, n) {
  const s = Number.parseInt(e, t);
  return s >= 0 && s <= 1114111 ? String.fromCodePoint(s) : n + e + ";";
}
function $s(e, t) {
  if (_t.criticalProperties.includes(e))
    throw new Error(`[SECURITY] Invalid name: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`);
  return _t.DANGEROUS_PROPERTY_NAMES.includes(e) ? t.onDangerousProperty(e) : e;
}
var js = Os, Cn = {};
function Ys(e, t) {
  return yn(e, t);
}
function yn(e, t, n) {
  let s;
  const i = {};
  for (let r = 0; r < e.length; r++) {
    const c = e[r], u = Vs(c);
    let o = "";
    if (n === void 0 ? o = u : o = n + "." + u, u === t.textNodeName)
      s === void 0 ? s = c[u] : s += "" + c[u];
    else {
      if (u === void 0)
        continue;
      if (c[u]) {
        let f = yn(c[u], t, o);
        const A = vs(f, t);
        c[":@"] ? xs(f, c[":@"], o, t) : Object.keys(f).length === 1 && f[t.textNodeName] !== void 0 && !t.alwaysCreateTextNode ? f = f[t.textNodeName] : Object.keys(f).length === 0 && (t.alwaysCreateTextNode ? f[t.textNodeName] = "" : f = ""), i[u] !== void 0 && i.hasOwnProperty(u) ? (Array.isArray(i[u]) || (i[u] = [i[u]]), i[u].push(f)) : t.isArray(u, o, A) ? i[u] = [f] : i[u] = f;
      }
    }
  }
  return typeof s == "string" ? s.length > 0 && (i[t.textNodeName] = s) : s !== void 0 && (i[t.textNodeName] = s), i;
}
function Vs(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const s = t[n];
    if (s !== ":@") return s;
  }
}
function xs(e, t, n, s) {
  if (t) {
    const i = Object.keys(t), r = i.length;
    for (let c = 0; c < r; c++) {
      const u = i[c];
      s.isArray(u, n + "." + u, !0, !0) ? e[u] = [t[u]] : e[u] = t[u];
    }
  }
}
function vs(e, t) {
  const { textNodeName: n } = t, s = Object.keys(e).length;
  return !!(s === 0 || s === 1 && (e[n] || typeof e[n] == "boolean" || e[n] === 0));
}
Cn.prettify = Ys;
const { buildOptions: Bs } = vt, Gs = js, { prettify: Hs } = Cn, ks = Nn;
let Xs = class {
  constructor(t) {
    this.externalEntities = {}, this.options = Bs(t);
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
      const r = ks.validate(t, n);
      if (r !== !0)
        throw Error(`${r.err.msg}:${r.err.line}:${r.err.col}`);
    }
    const s = new Gs(this.options);
    s.addExternalEntities(this.externalEntities);
    const i = s.parseXml(t);
    return this.options.preserveOrder || i === void 0 ? i : Hs(i, this.options);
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
var qs = Xs;
const zs = qs;
var Ws = {
  XMLParser: zs
};
function Se(e, t = {}) {
  const n = t.debug === !0, s = t.silent === !0, i = `[uad-js:${e}]`;
  return {
    /** High-level lifecycle milestone. Always shown unless silent. */
    info(...r) {
      s || console.log(i, ...r);
    },
    /** Field-by-field detail. Only with `options.debug === true`. */
    debug(...r) {
      !s && n && console.log(i, ...r);
    },
    /** Recoverable problem worth a warning. */
    warn(...r) {
      s || console.warn(i, ...r);
    }
  };
}
const Zs = Se("codec"), Ne = "#text", An = ":@", mn = "#comment", Qs = "?xml", Ln = '<?xml version="1.0" encoding="UTF-8"?>', Mn = "@@UADJS_B64_", Js = "@@", Ks = /^([^[\]]+)(?:\[(\d+)\])?$/;
function ne(e, t = {}, n = "", s = []) {
  return { name: e, attrs: { ...t }, text: n, children: s };
}
function Un(e) {
  const t = [];
  let n = "";
  for (const s of e) {
    if (s === null || typeof s != "object") continue;
    if (s[Ne] !== void 0) {
      const c = s[Ne];
      typeof c == "string" ? n += c : c && c[Ne] !== void 0 && (n += String(c[Ne]));
      continue;
    }
    if (s[mn] !== void 0 || s[Qs] !== void 0) continue;
    const i = Object.keys(s).find((c) => c !== An && c !== Ne && c !== mn);
    if (!i) continue;
    const r = Un(s[i] || []);
    t.push(ne(i, s[An] || {}, r.text, r.elements));
  }
  return { elements: t, text: n };
}
function Dn(e) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error("uad.js: XML input must be a non-empty string.");
  const n = new Ws.XMLParser({
    preserveOrder: !0,
    ignoreAttributes: !1,
    attributeNamePrefix: "",
    textNodeName: Ne,
    trimValues: !0,
    parseTagValue: !1,
    parseAttributeValue: !1,
    processEntities: !0,
    allowBooleanAttributes: !0
  }).parse(e), i = Un(n).elements[0];
  if (!i) throw new Error("uad.js: malformed payload, no root element found.");
  return { declaration: Ln, root: i };
}
const er = { "&": "&amp;", "<": "&lt;", ">": "&gt;" }, tr = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
function nr(e) {
  return String(e).replace(/[&<>]/g, (t) => er[t]);
}
function sr(e) {
  return String(e).replace(/[&<>"]/g, (t) => tr[t]);
}
function Dt(e) {
  const t = Object.entries(e.attrs || {}).filter(([, n]) => n != null && n !== "").map(([n, s]) => ` ${n}="${sr(s)}"`).join("");
  return `<${e.name}${t}`;
}
function wn(e, t, n, s) {
  const i = s.repeat(t);
  if (e.children && e.children.length > 0) {
    n.push(`${i}${Dt(e)}>`);
    for (const c of e.children) wn(c, t + 1, n, s);
    n.push(`${i}</${e.name}>`);
    return;
  }
  const r = e.text === void 0 || e.text === null ? "" : String(e.text).trim();
  if (r === "") {
    n.push(`${i}${Dt(e)}/>`);
    return;
  }
  n.push(`${i}${Dt(e)}>${nr(r)}</${e.name}>`);
}
function bn(e, t = {}) {
  const n = t.declaration === void 0 ? Ln : t.declaration, s = t.pretty !== !1, i = [];
  return n && i.push(n), wn(e, 0, i, s ? "  " : ""), s ? `${i.join(`
`)}
` : i.join("");
}
function Bt(e) {
  return e && e.children || [];
}
function Y(e, t) {
  return !e || !e.children ? null : e.children.find((n) => n.name === t) || null;
}
function wt(e, t) {
  return !e || !e.children ? [] : e.children.filter((n) => n.name === t);
}
function le(e, t) {
  if (!e) return null;
  if (e.name === t) return e;
  for (const n of Bt(e)) {
    const s = le(n, t);
    if (s) return s;
  }
  return null;
}
function Pt(e, t, n = []) {
  if (!e) return n;
  for (const s of Bt(e))
    s.name === t && n.push(s), Pt(s, t, n);
  return n;
}
function St(e, t, n = []) {
  for (const s of Bt(e))
    t(s) && n.push(s), St(s, t, n);
  return n;
}
function Lt(e) {
  return e ? (e.text === void 0 || e.text === null ? "" : String(e.text)).trim() : "";
}
function q(e, t) {
  return Lt(Y(e, t));
}
function j(e, t, n = "") {
  if (!e || !e.attrs) return n;
  const s = e.attrs[t];
  return s == null ? n : String(s);
}
function rr(e, t) {
  return e.text = t == null ? "" : String(t), e;
}
function or(e, t) {
  const n = Ks.exec(t);
  return n ? { name: n[1], index: n[2] === void 0 ? 0 : Number(n[2]) } : null;
}
function ir(e, t) {
  const n = or(e, t);
  if (!n) return null;
  const s = e.children.filter((i) => i.name === n.name);
  for (; s.length <= n.index; ) {
    const i = ne(n.name);
    e.children.push(i), s.push(i);
  }
  return s[n.index];
}
function Gt(e) {
  const t = e.lastIndexOf("@");
  return t === -1 ? { segments: e.split("/").filter(Boolean), attribute: null } : { segments: e.slice(0, t).split("/").filter(Boolean), attribute: e.slice(t + 1) };
}
function T(e, t, n) {
  if (n == null || String(n).trim() === "") return !1;
  const { segments: s, attribute: i } = Gt(t);
  let r = e;
  for (const c of s)
    if (r = ir(r, c), !r) return !1;
  return i ? r.attrs[i] = String(n) : rr(r, n), !0;
}
function ur(e, t) {
  const n = Math.max(0, t - 400), i = [...e.slice(n, t).matchAll(/<MIMETypeIdentifier>\s*([^<]+?)\s*<\/MIMETypeIdentifier>/g)];
  return i.length ? i[i.length - 1][1] : "";
}
function Fn(e, t = {}) {
  const n = t.minBase64Length ?? 512, s = [], i = e.replace(/>([A-Za-z0-9+/=\s]{64,})</g, (r, c, u) => {
    if (c.includes(" ")) return r;
    const o = c.replace(/\s+/g, "");
    if (o.length < n || o.length % 4 !== 0) return r;
    const f = (/([A-Za-z_][\w.:-]*)[^<>]*>\s*$/.exec(e.slice(Math.max(0, u - 200), u + 1)) || [])[1] || "";
    if (!(/[+/=]/.test(o) || /(Data|Document|Image|File|Base64|Embedded|Object)/i.test(f))) return r;
    const d = s.length, p = `${Mn}${d}${Js}`;
    return s.push({
      id: `attachment-${d + 1}`,
      placeholder: p,
      mimeType: ur(e, u),
      length: o.length,
      base64: o
    }), `>${p}<`;
  });
  return s.length && Zs.info(`extracted ${s.length} base64 attachment(s) from XML`), { xml: i, attachments: s };
}
function gn(e, t) {
  const n = e.children.filter((s) => s.name === t.name);
  return n.length > 1 ? `${t.name}[${n.indexOf(t)}]` : t.name;
}
function $n(e, t, n = {}) {
  const s = n.format || "", i = n.consumedAttributes || null, r = n.excludeAttribute || ((o) => o === "xmlns" || o.startsWith("xmlns:") || o.startsWith("xlink:")), c = [], u = (o, f) => {
    if (!t.has(o)) {
      const A = i ? i.get(o) : null;
      for (const [d, p] of Object.entries(o.attrs || {}))
        r(d) || A && A.has(d) || c.push({ path: `${f}@${d}`, label: d, value: String(p), format: s });
    }
    if (o.children.length === 0) {
      const A = Lt(o);
      A && !t.has(o) && c.push({ path: f, label: o.name, value: A, format: s });
      return;
    }
    for (const A of o.children) u(A, `${f}/${gn(o, A)}`);
  };
  for (const o of e.children) u(o, gn(e, o));
  return c;
}
function jn(e, t = []) {
  if (!t || t.length === 0) return e;
  let n = e;
  for (const s of t)
    !s || !s.placeholder || (n = n.split(s.placeholder).join(s.base64));
  return n;
}
const In = 120;
function Yn(e) {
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
function Mt(e = {}) {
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
function Yt(e, { sourcePath: t, reason: n = "No target representation", value: s }) {
  return e.dropped.push({ sourcePath: t, reason: n, valuePreview: Yn(s) }), e;
}
function Vn(e, { sourcePaths: t, targetPath: n, strategy: s = "addendum", note: i = "" }) {
  return e.combined.push({ sourcePaths: [].concat(t), targetPath: n, strategy: s, note: i }), e;
}
function Ct(e, { targetPath: t, severity: n = "warn" }) {
  return e.missing.push({ targetPath: t, severity: n }), e;
}
function yt(e, t) {
  return e.notes.push(String(t)), e;
}
function xn(e) {
  const t = e.sourceFormat ? `UAD ${e.sourceFormat}` : "UAD source", n = e.targetFormat ? `UAD ${e.targetFormat}` : "UAD target", s = e.formType ? ` (${e.formType})` : "";
  return e.message = `Converted ${t} -> ${n}${s}: ${e.dropped.length} dropped, ${e.combined.length} combined/spilled to addendum, ${e.missing.length} missing.`, e;
}
function lr(e) {
  return e == null ? !0 : typeof e == "string" ? e.trim() === "" : Array.isArray(e) ? e.length === 0 : !1;
}
const cr = 2e3;
function fr(e, t) {
  if (lr(t)) return !0;
  const n = String(t);
  if (n.includes(Mn) || n.length > cr) return !0;
  const s = String(e).toLowerCase();
  return !!(s.includes("xlink") || s.endsWith("mismoversionid") || s.endsWith(".base64") || s.endsWith(".placeholder") || s.endsWith(".mimetype"));
}
function Tr(e) {
  return (String(e).split(".").pop() || String(e)).replace(/\[\d+\]/g, "").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (s) => s.toUpperCase());
}
function vn(e) {
  return e.filter((t) => !fr(t.path, t.value)).map((t) => `${Tr(t.path)}: ${Yn(t.value)}`).join(`
`);
}
const se = "COMPARISON_DETAIL_EXTENSION/COMPARISON_DETAIL_EXTENSION_SECTION/COMPARISON_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_DETAIL", Vt = "PROPERTY/PROPERTY_EXTENSION/PROPERTY_EXTENSION_SECTION/PROPERTY_EXTENSION_SECTION_DATA/PROPERTY_TYPE", Bn = "COMPARISON_VIEW_DETAIL_EXTENSION/COMPARISON_VIEW_DETAIL_EXTENSION_SECTION/COMPARISON_VIEW_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_VIEW_DETAIL", Gn = "COMPARISON_LOCATION_DETAIL_EXTENSION/COMPARISON_LOCATION_DETAIL_EXTENSION_SECTION/COMPARISON_LOCATION_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_LOCATION_DETAIL", Hn = {
  Detached: "SingleFamily",
  Attached: "SingleFamily",
  Condominium: "Condo",
  Cooperative: "Cooperative",
  PUD: "PUD",
  ManufacturedHome: "ManufacturedHome",
  TwoToFourUnit: "MultiFamily"
}, kn = {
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
}, pr = {
  Over75: "Over75Percent",
  "25To75": "25To75Percent",
  Under25: "Under25Percent"
}, Er = {
  Over75Percent: "Over75",
  "25To75Percent": "25To75",
  Under25Percent: "Under25"
};
function ar(e) {
  return e !== "PrimaryDwelling";
}
function dr(e) {
  if (e == null || String(e).trim() === "") return null;
  const t = String(e).trim(), [n, s] = t.split("."), i = Number(n) || 0, r = s && s[0] !== "0" ? 1 : 0;
  return i + r * 0.5;
}
function hr(e) {
  const t = Number(e);
  if (!Number.isFinite(t)) return "";
  const n = Math.floor(t);
  return (t - n >= 0.5 ? 1 : 0) ? `${n}.1` : String(n);
}
function Ar(e) {
  const t = /^(\d{4})-(\d{2})/.exec(String(e || "").trim());
  return t ? `${t[2]}/${t[1].slice(2)}` : "";
}
function mr(e) {
  const t = /^(\d{2})\/(\d{2}|\d{4})$/.exec(String(e || "").trim());
  return t ? `${t[2].length === 2 ? `20${t[2]}` : t[2]}-${t[1]}` : "";
}
const Ut = {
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
    propertyTypeMap26: { ...Hn, TwoToFourUnit: "MultiFamily" },
    propertyTypeMap36: { ...kn, MultiFamily: "TwoToFourUnit" }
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
function gr(e) {
  return Object.values(Ut).find((t) => t.formTypeCode === e) || null;
}
function Xn(e) {
  return Ut[e] || null;
}
const Ir = "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION";
function Nr() {
  return ne("VALUATION_RESPONSE");
}
function P(e, t) {
  const n = t.split("/").filter(Boolean);
  let s = e;
  for (const i of n) {
    const r = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(i);
    if (!r) return s;
    const c = r[2] === void 0 ? 0 : Number(r[2]), u = s.children.filter((o) => o.name === r[1]);
    for (; u.length <= c; ) {
      const o = ne(r[1]);
      s.children.push(o), u.push(o);
    }
    s = u[c];
  }
  return s;
}
function w(e, t, n) {
  n == null || n === "" || T(e, t, String(n));
}
function Sr(e, t) {
  var N, _, D, W, k, m, x, F, g;
  const n = t.formType === "1025", s = t.formType === "1025", i = t.formType === "1004C", r = t.formType === "1004MC", c = t.formType === "1025", u = [], o = Array.isArray((N = e == null ? void 0 : e.improvements) == null ? void 0 : N.structures) ? e.improvements.structures : [], f = o.filter(
    (a) => ar((a == null ? void 0 : a.structureType) || "PrimaryDwelling")
  );
  f.length && u.push({
    sourcePaths: f.map(
      (a) => `improvements.structures[${o.indexOf(a)}]`
    ),
    note: `${f.length} structure(s) have no UAD 2.6 data point (ADU, detached garage) and were appended to the addendum`,
    entries: f.flatMap((a) => [
      { path: "improvements.structures.structureType", value: a == null ? void 0 : a.structureType },
      { path: "improvements.structures.yearBuilt", value: a == null ? void 0 : a.yearBuilt },
      { path: "improvements.structures.glaSqFt", value: a == null ? void 0 : a.glaSqFt },
      { path: "improvements.structures.bedrooms", value: a == null ? void 0 : a.bedrooms },
      { path: "improvements.structures.bathrooms", value: a == null ? void 0 : a.bathrooms },
      { path: "improvements.structures.conditionRating", value: a == null ? void 0 : a.conditionRating },
      { path: "improvements.structures.qualityRating", value: a == null ? void 0 : a.qualityRating }
    ])
  });
  const A = ((_ = o[0]) == null ? void 0 : _.defects) || [];
  A.length && u.push({
    sourcePaths: A.map((a, O) => `improvements.structures[0].defects[${O}]`),
    note: `${A.length} defect(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: A.flatMap((a) => [
      { path: "improvements.defects.component", value: a == null ? void 0 : a.component },
      { path: "improvements.defects.severity", value: a == null ? void 0 : a.severity },
      { path: "improvements.defects.description", value: a == null ? void 0 : a.description },
      { path: "improvements.defects.costToRepair", value: a == null ? void 0 : a.costToRepair }
    ])
  });
  const d = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).filter(
    (a) => (a == null ? void 0 : a.title) !== t.addendumType
  );
  d.length && u.push({
    sourcePaths: d.map((a, O) => `addenda[${O}]`),
    note: `${d.length} addendum block(s) were appended to the 1004 Additional Features comment`,
    entries: d.map((a) => ({
      path: `addenda.${(a == null ? void 0 : a.title) || "General Addendum"}`,
      value: a == null ? void 0 : a.text
    }))
  }), (D = e == null ? void 0 : e.salesComparison) != null && D.comments && u.push({
    sourcePaths: ["salesComparison.comments"],
    note: "UAD 3.6 sales comparison commentary was appended to the addendum",
    entries: [{ path: "salesComparison.comments", value: e.salesComparison.comments }]
  });
  const p = [], C = (a, O) => {
    O != null && O !== "" && p.push({ path: a, value: O });
  }, R = (e == null ? void 0 : e.subject) || {};
  if (R.propertyType === "MultiFamily" && !c && C("subject.propertyType", R.propertyType), n || C("subject.unitCount", R.unitCount), i || (C("subject.manufactured.hudTag", (W = R.manufactured) == null ? void 0 : W.hudTag), C("subject.manufactured.serialNumber", (k = R.manufactured) == null ? void 0 : k.serialNumber), C("subject.manufactured.titleNumber", (m = R.manufactured) == null ? void 0 : m.titleNumber), C("subject.manufactured.foundationType", (x = R.manufactured) == null ? void 0 : x.foundationType)), !s)
    for (const [a, O] of (Array.isArray(R.rentSchedule) ? R.rentSchedule : []).entries())
      C(`subject.rentSchedule[${a}].unit`, O == null ? void 0 : O.unit), C(`subject.rentSchedule[${a}].monthlyRent`, O == null ? void 0 : O.monthlyRent), C(`subject.rentSchedule[${a}].leaseTerm`, O == null ? void 0 : O.leaseTerm);
  if (!r) {
    const a = ((F = e == null ? void 0 : e.neighborhood) == null ? void 0 : F.marketTrend) || {};
    C("neighborhood.marketTrend.months", a.months), C("neighborhood.marketTrend.medianSalePrice", a.medianSalePrice), C("neighborhood.marketTrend.daysOnMarket", a.daysOnMarket), C("neighborhood.marketTrend.supplyMonths", a.supplyMonths);
  }
  for (const [a, O] of (Array.isArray((g = e == null ? void 0 : e.salesComparison) == null ? void 0 : g.comparables) ? e.salesComparison.comparables : []).entries())
    for (const B of ["dataSource", "verificationSource"])
      C(`salesComparison.comparables[${a}].${B}`, O == null ? void 0 : O[B]);
  p.length && u.push({
    sourcePaths: p.map((a) => a.path),
    note: `${p.length} field(s) from the 0.2.0 model have no UAD 2.6 mapping yet and were appended to the addendum`,
    entries: p
  });
  const b = (Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : []).filter(
    (a) => (a == null ? void 0 : a.format) !== "2.6"
  );
  return b.length && u.push({
    sourcePaths: b.map((a) => a.path),
    note: `${b.length} source field(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: b
  }), u;
}
function Or(e, t = {}) {
  var oe, ce, fe, Te, pe, Oe, Re, Pe, _e, Ce, ye, Le, Me, Ue, De, we, be, Fe, $e, je, Ye, Ve, xe, ve, Be, Ge, He, ke, Xe, qe, ze, We, Ze, Qe, Je, Ke, et, tt, nt, st, rt, ot, it, ut, lt, ct, ft, Tt, pt, Et, at, dt, ht, At, l, L, S, v, z, J, ie, X, Z, Q, he, Ee, kt, Xt, qt, zt, Wt, Zt, Qt, Jt, Kt, en, tn, nn, sn, rn;
  const n = Se("compose", t), s = t.report || Mt(), i = Xn(t.formType) || Ut[1004];
  s.sourceFormat = s.sourceFormat || ((oe = e == null ? void 0 : e.metadata) == null ? void 0 : oe.sourceFormat) || "3.6", s.targetFormat = "2.6", s.formType = i.formType;
  const r = Nr(), c = P(r, I.property);
  T(P(r, I.report), "@AppraisalFormType", i.formTypeCode), T(P(r, I.report), "@AppraiserAdditionalFileIdentifier", (ce = e == null ? void 0 : e.metadata) == null ? void 0 : ce.appraisalId), T(P(r, I.report), "@AppraiserReportSignedDate", (fe = e == null ? void 0 : e.metadata) == null ? void 0 : fe.reportDate), T(P(r, "REPORT/FORM"), "@AppraisalReportContentName", i.reportContentName), T(P(r, I.lender), "@_UnparsedName", (Te = e == null ? void 0 : e.assignment) == null ? void 0 : Te.lenderName), T(P(r, I.lender), "@AppraisalFormsUnparsedAddress", (pe = e == null ? void 0 : e.assignment) == null ? void 0 : pe.lenderAddress), T(P(r, I.amc), "@GSEManagementCompanyName", (Oe = e == null ? void 0 : e.assignment) == null ? void 0 : Oe.amcName);
  const u = P(r, I.appraiser);
  T(u, "@_Name", (Pe = (Re = e == null ? void 0 : e.assignment) == null ? void 0 : Re.appraiser) == null ? void 0 : Pe.name);
  const o = P(r, I.appraiserLicense);
  T(o, "@_Type", ((Ce = (_e = e == null ? void 0 : e.assignment) == null ? void 0 : _e.appraiser) == null ? void 0 : Ce.licenseType) || "License"), T(o, "@_Identifier", (Le = (ye = e == null ? void 0 : e.assignment) == null ? void 0 : ye.appraiser) == null ? void 0 : Le.licenseId), T(o, "@_State", (Ue = (Me = e == null ? void 0 : e.assignment) == null ? void 0 : Me.appraiser) == null ? void 0 : Ue.state), (Array.isArray((De = e == null ? void 0 : e.assignment) == null ? void 0 : De.borrowerNames) ? e.assignment.borrowerNames : []).forEach((E, $) => {
    T(P(r, $ === 0 ? I.borrowerName : `${I.borrowerName}[${$}]`), "@GSEBorrowerName", E);
  }), T(c, "@_StreetAddress", (be = (we = e == null ? void 0 : e.subject) == null ? void 0 : we.address) == null ? void 0 : be.street), T(c, "@_StreetAddress2", ($e = (Fe = e == null ? void 0 : e.subject) == null ? void 0 : Fe.address) == null ? void 0 : $e.unit), T(c, "@_City", (Ye = (je = e == null ? void 0 : e.subject) == null ? void 0 : je.address) == null ? void 0 : Ye.city), T(c, "@_State", (xe = (Ve = e == null ? void 0 : e.subject) == null ? void 0 : Ve.address) == null ? void 0 : xe.state), T(c, "@_PostalCode", (Be = (ve = e == null ? void 0 : e.subject) == null ? void 0 : ve.address) == null ? void 0 : Be.zip), T(c, "@_County", (He = (Ge = e == null ? void 0 : e.subject) == null ? void 0 : Ge.address) == null ? void 0 : He.county), T(P(r, I.legalDescription), "@_TextDescription", (ke = e == null ? void 0 : e.subject) == null ? void 0 : ke.legalDescription), T(P(r, I.parcel), "@GSEAssessorsParcelIdentifier", (Xe = e == null ? void 0 : e.subject) == null ? void 0 : Xe.parcelId);
  const d = (i.propertyTypeMap36 || kn)[(qe = e == null ? void 0 : e.subject) == null ? void 0 : qe.propertyType];
  if (d) {
    const E = P(r, Vt);
    E.attrs.GSE_PropertyType = d, e.subject.propertyType === "PUD" && (E.attrs.GSE_PUDIndicator = "Y");
  }
  const p = ((ze = e == null ? void 0 : e.subject) == null ? void 0 : ze.condo) || {};
  if ([p.projectName, p.hoaDues, p.hoaPeriod, p.unitsInProject, p.projectPhase].some(
    (E) => E != null && E !== ""
  )) {
    const E = P(c, "PROJECT");
    T(E, "@_Name", p.projectName), w(E, "@_HomeownersAssociationDuesAmount", p.hoaDues), T(E, "@_HomeownersAssociationDuesPeriodType", p.hoaPeriod), w(E, "@_ProjectDwellingUnitCount", p.unitsInProject), T(E, "@_ProjectPhaseIdentifier", p.projectPhase);
  }
  if (i.formType === "1025" && (w(c, "@_UnitCount", (We = e == null ? void 0 : e.subject) == null ? void 0 : We.unitCount), (Array.isArray((Ze = e == null ? void 0 : e.subject) == null ? void 0 : Ze.rentSchedule) ? e.subject.rentSchedule : []).forEach(($, K) => {
    const ae = P(r, `PROPERTY/RENT_SCHEDULE/RENT_SCHEDULE_UNIT[${K}]`);
    T(ae, "@_UnitIdentifier", $ == null ? void 0 : $.unit), w(ae, "@_MonthlyRentAmount", $ == null ? void 0 : $.monthlyRent), T(ae, "@_LeaseTerm", $ == null ? void 0 : $.leaseTerm);
  })), i.formType === "1004C") {
    const E = P(c, "MANUFACTURED_HOME");
    T(E, "@_HUDTagIdentifier", (Je = (Qe = e == null ? void 0 : e.subject) == null ? void 0 : Qe.manufactured) == null ? void 0 : Je.hudTag), T(E, "@_SerialNumber", (et = (Ke = e == null ? void 0 : e.subject) == null ? void 0 : Ke.manufactured) == null ? void 0 : et.serialNumber), T(E, "@_TitleNumber", (nt = (tt = e == null ? void 0 : e.subject) == null ? void 0 : tt.manufactured) == null ? void 0 : nt.titleNumber), T(E, "@_FoundationType", (rt = (st = e == null ? void 0 : e.subject) == null ? void 0 : st.manufactured) == null ? void 0 : rt.foundationType);
  }
  if (i.formType === "1004MC") {
    const E = P(c, "NEIGHBORHOOD/MARKET_CONDITIONS");
    w(E, "@_Months", (it = (ot = e == null ? void 0 : e.neighborhood) == null ? void 0 : ot.marketTrend) == null ? void 0 : it.months), w(E, "@_MedianSalePriceAmount", (lt = (ut = e == null ? void 0 : e.neighborhood) == null ? void 0 : ut.marketTrend) == null ? void 0 : lt.medianSalePrice), w(E, "@_DaysOnMarketCount", (ft = (ct = e == null ? void 0 : e.neighborhood) == null ? void 0 : ct.marketTrend) == null ? void 0 : ft.daysOnMarket), w(E, "@_SupplyMonthsCount", (pt = (Tt = e == null ? void 0 : e.neighborhood) == null ? void 0 : Tt.marketTrend) == null ? void 0 : pt.supplyMonths);
  }
  const R = P(r, I.salesContract);
  w(R, "@_Amount", (at = (Et = e == null ? void 0 : e.assignment) == null ? void 0 : Et.contract) == null ? void 0 : at.salePrice), T(R, "@_Date", (ht = (dt = e == null ? void 0 : e.assignment) == null ? void 0 : dt.contract) == null ? void 0 : ht.contractDate), ((l = (At = e == null ? void 0 : e.assignment) == null ? void 0 : At.contract) == null ? void 0 : l.isArmLength) !== null && ((S = (L = e == null ? void 0 : e.assignment) == null ? void 0 : L.contract) == null ? void 0 : S.isArmLength) !== void 0 && T(R, "@_ArmsLengthIndicator", e.assignment.contract.isArmLength ? "Y" : "N");
  const b = P(r, I.site);
  T(b, "@_AreaDescription", ((v = e == null ? void 0 : e.site) == null ? void 0 : v.areaDescription) || ((z = e == null ? void 0 : e.site) == null ? void 0 : z.areaSqFt)), T(b, "@_ZoningClassificationIdentifier", (J = e == null ? void 0 : e.site) == null ? void 0 : J.zoningCode), T(b, "@_ZoningComplianceType", (ie = e == null ? void 0 : e.site) == null ? void 0 : ie.zoningCompliance);
  const N = P(r, I.neighborhood);
  T(N, "@_Name", (X = e == null ? void 0 : e.neighborhood) == null ? void 0 : X.name), T(N, "@PropertyNeighborhoodLocationType", (Z = e == null ? void 0 : e.neighborhood) == null ? void 0 : Z.locationType), T(
    N,
    "@_BuiltupRangeType",
    pr[(Q = e == null ? void 0 : e.neighborhood) == null ? void 0 : Q.builtUp] || ((he = e == null ? void 0 : e.neighborhood) == null ? void 0 : he.builtUp)
  ), T(N, "@_PropertyValueTrendType", (Ee = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ee.propertyValuesTrend);
  const _ = (Array.isArray((kt = e == null ? void 0 : e.improvements) == null ? void 0 : kt.structures) ? e.improvements.structures : [])[0] || null, D = P(r, I.structure);
  w(D, "@PropertyStructureBuiltYear", _ == null ? void 0 : _.yearBuilt), w(D, "@GrossLivingAreaSquareFeetCount", _ == null ? void 0 : _.glaSqFt), w(D, "@TotalRoomCount", _ == null ? void 0 : _.totalRooms), w(D, "@TotalBedroomCount", _ == null ? void 0 : _.bedrooms), T(D, "@TotalBathroomCount", hr(_ == null ? void 0 : _.bathrooms));
  const W = P(r, I.salesComparison);
  w(
    W,
    "@ValueIndicatedBySalesComparisonApproachAmount",
    (Xt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Xt.salesComparisonValue
  );
  const k = P(r, `${I.comparableSale}[0]`);
  k.attrs.PropertySequenceIdentifier = "0";
  const m = P(k, se);
  T(m, "@GSEOverallConditionType", (qt = e == null ? void 0 : e.improvements) == null ? void 0 : qt.overallCondition), T(m, "@GSEQualityOfConstructionRatingType", (zt = e == null ? void 0 : e.improvements) == null ? void 0 : zt.overallQuality), (Array.isArray((Wt = e == null ? void 0 : e.salesComparison) == null ? void 0 : Wt.comparables) ? e.salesComparison.comparables : []).forEach((E, $) => {
    var on, un, ln, cn;
    const K = P(r, `${I.comparableSale}[${$ + 1}]`);
    K.attrs.PropertySequenceIdentifier = String((E == null ? void 0 : E.index) || $ + 1), w(K, "@PropertySalesAmount", E == null ? void 0 : E.salePrice), w(K, "@SalePriceTotalAdjustmentAmount", E == null ? void 0 : E.netAdjustment), w(K, "@AdjustedSalesPriceAmount", E == null ? void 0 : E.adjustedSalePrice);
    const ae = P(K, "ADDRESS");
    ae.attrs._StreetAddress = ((on = E == null ? void 0 : E.address) == null ? void 0 : on.street) || "", ae.attrs._City = ((un = E == null ? void 0 : E.address) == null ? void 0 : un.city) || "", ae.attrs._State = ((ln = E == null ? void 0 : E.address) == null ? void 0 : ln.state) || "", ae.attrs._PostalCode = ((cn = E == null ? void 0 : E.address) == null ? void 0 : cn.zip) || "", w(P(K, "STRUCTURE"), "@GrossLivingAreaSquareFeetCount", E == null ? void 0 : E.glaSqFt);
    const ue = P(K, se);
    if (T(ue, "@GSEOverallConditionType", E == null ? void 0 : E.condition), T(ue, "@GSEQualityOfConstructionRatingType", E == null ? void 0 : E.quality), T(ue, "@GSESaleType", E == null ? void 0 : E.saleType), w(ue, "@GSEBedroomCount", E == null ? void 0 : E.bedrooms), (E == null ? void 0 : E.bathrooms) !== null && (E == null ? void 0 : E.bathrooms) !== void 0 && E.bathrooms !== "") {
      const fn = Math.floor(Number(E.bathrooms)), Tn = Number(E.bathrooms) - fn >= 0.5 ? 1 : 0;
      T(ue, "@GSEFullBathroomCount", String(fn)), Tn && T(ue, "@GSEHalfBathroomCount", String(Tn));
    }
    w(ue, "@GSEYearBuilt", E == null ? void 0 : E.yearBuilt), w(ue, "@GSELotSizeArea", E == null ? void 0 : E.lotSizeSqFt), w(ue, "@GSEGarageCarportCount", E == null ? void 0 : E.garageSpaces), w(ue, "@GSEBasementFinishedArea", E == null ? void 0 : E.basementFinishedSqFt), T(P(K, Bn), "@GSEViewType", E == null ? void 0 : E.view), T(P(K, Gn), "@GSELocationType", E == null ? void 0 : E.location), T(P(K, Ir), "@GSEShortDateDescription", Ar(E == null ? void 0 : E.saleDate));
  }), w(P(r, I.costAnalysis), "@ValueIndicatedByCostApproachAmount", (Zt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Zt.costApproachValue), w(
    P(r, I.incomeAnalysis),
    "@ValueIndicatedByIncomeApproachAmount",
    (Qt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Qt.incomeApproachValue
  ), w(P(r, I.valuation), "@PropertyAppraisedValueAmount", (Jt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Jt.indicatedValue), T(P(r, I.valuation), "@AppraisalEffectiveDate", (Kt = e == null ? void 0 : e.metadata) == null ? void 0 : Kt.effectiveDate), T(P(r, I.reconciliation), "@_SummaryComment", (en = e == null ? void 0 : e.reconciliation) == null ? void 0 : en.finalComments);
  const F = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).find(
    (E) => (E == null ? void 0 : E.title) === i.addendumType
  ), g = Sr(e, i), a = g.map((E) => vn(E.entries)).filter(Boolean).join(`
`), O = [(F == null ? void 0 : F.text) || "", a].filter(Boolean);
  if (O.length)
    if (t.spilloverToAddendum !== !1) {
      const E = P(r, I.propertyAnalysis);
      E.attrs._Type = i.addendumType, E.attrs._Comment = O.join(`
`);
      for (const $ of g)
        Vn(s, {
          sourcePaths: $.sourcePaths,
          targetPath: i.addendumCommentPath,
          strategy: "addendum",
          note: $.note
        });
      g.length && yt(s, `Spilled ${g.length} field group(s) into the 1004 Additional Features comment.`);
    } else
      for (const E of g)
        for (const $ of E.entries)
          Yt(s, {
            sourcePath: $.path,
            reason: "No UAD 2.6 representation and spillover disabled",
            value: $.value
          });
  let B = 0;
  for (const E of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    (E == null ? void 0 : E.format) !== "2.6" || !E.path || T(r, E.path, E.value) && (B += 1);
  B && yt(s, `Restored ${B} unmapped 2.6 field(s) at their original paths.`);
  const re = Array.isArray(t.attachments) ? t.attachments : [];
  re.forEach((E, $) => {
    if (!(E != null && E.placeholder)) return;
    const K = P(
      r,
      $ === 0 ? "REPORT/EMBEDDED_FILE/DOCUMENT" : `REPORT/EMBEDDED_FILE/DOCUMENT[${$}]`
    );
    E.mimeType && (K.attrs.MIMETypeIdentifier = E.mimeType), K.text = E.placeholder;
  }), (nn = (tn = e == null ? void 0 : e.subject) == null ? void 0 : tn.address) != null && nn.street || Ct(s, { targetPath: "subject.address.street" }), (((sn = e == null ? void 0 : e.reconciliation) == null ? void 0 : sn.indicatedValue) === null || ((rn = e == null ? void 0 : e.reconciliation) == null ? void 0 : rn.indicatedValue) === void 0) && Ct(s, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const de = jn(bn(r), re);
  return xn(s), n.info(`UAD 2.6 composed: ${s.message}`), s.combined.length && n.debug(`spilled: ${s.combined.map((E) => E.sourcePaths.join(", ")).join(" | ")}`), { xml: de, report: s };
}
function Nt(e) {
  if (Array.isArray(e)) return e.map(Nt);
  if (e !== null && typeof e == "object") {
    const t = {};
    for (const [n, s] of Object.entries(e)) t[n] = Nt(s);
    return t;
  }
  return e;
}
function Rt(e) {
  return e !== null && typeof e == "object" && !Array.isArray(e);
}
function Ht(e, t) {
  if (!Rt(t)) return t === void 0 ? Nt(e) : t;
  const n = Rt(e) ? Nt(e) : {};
  for (const [s, i] of Object.entries(t))
    n[s] = Rt(i) && Rt(n[s]) ? Ht(n[s], i) : Nt(i);
  return n;
}
function Rr() {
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
function Pr() {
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
function qn(e = {}) {
  return Ht(Pr(), e);
}
function zn(e = {}) {
  return Ht(Rr(), e);
}
const _r = /^([^[\]]+)(?:\[(\d+)\])?$/;
function Cr(e, t) {
  if (!e || !e.children) return null;
  const n = _r.exec(t);
  if (!n) return null;
  const s = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((i) => i.name === n[1])[s] || null;
}
function V(e, t, n, s) {
  const { segments: i, attribute: r } = Gt(t);
  let c = e;
  const u = [];
  for (const o of i) {
    if (c = Cr(c, o), !c) return "";
    u.push(c);
  }
  if (r) {
    for (const f of u.slice(0, -1)) n.add(f);
    const o = s.get(c) || /* @__PURE__ */ new Set();
    return o.add(r), s.set(c, o), j(c, r);
  }
  for (const o of u) n.add(o);
  return Lt(c);
}
function U(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function yr(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function Ie(e, t, n, s) {
  for (const i of t) {
    const r = V(e, i, n, s);
    if (r) return r;
  }
  return "";
}
function Lr(e, t = {}) {
  const n = Se("parse", t), { xml: s, attachments: i } = Fn(e, t), { root: r } = Dn(s);
  if (r.name !== "VALUATION_RESPONSE")
    throw new Error(`uad.js: expected a UAD 2.6 VALUATION_RESPONSE root, found <${r.name}>.`);
  const c = Mt({ sourceFormat: "2.6" }), u = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), f = (g) => V(r, g, u, o), A = f(`${I.report}@AppraisalFormType`), d = gr(A) || Ut[1004], p = zn({ metadata: { sourceFormat: "2.6", formType: d.formType } });
  A && A !== d.formTypeCode && c.notes.push(`Source declares AppraisalFormType "${A}"; parsed with the ${d.formType} adapter.`), f("REPORT/FORM@AppraisalReportContentName"), p.metadata.appraisalId = f(`${I.report}@AppraiserAdditionalFileIdentifier`), p.metadata.reportDate = f(`${I.report}@AppraiserReportSignedDate`), p.metadata.effectiveDate = f(`${I.valuation}@AppraisalEffectiveDate`), p.assignment.lenderName = f(`${I.lender}@_UnparsedName`), p.assignment.lenderAddress = f(`${I.lender}@AppraisalFormsUnparsedAddress`), p.assignment.amcName = f(`${I.amc}@GSEManagementCompanyName`), p.assignment.appraiser.name = f(`${I.appraiser}@_Name`), p.assignment.appraiser.licenseId = f(`${I.appraiserLicense}@_Identifier`), p.assignment.appraiser.licenseType = f(`${I.appraiserLicense}@_Type`), p.assignment.appraiser.state = f(`${I.appraiserLicense}@_State`);
  const C = f(`${I.borrowerName}@GSEBorrowerName`);
  C && p.assignment.borrowerNames.push(C), p.subject.address.street = f(`${I.property}@_StreetAddress`), p.subject.address.unit = f(`${I.property}@_StreetAddress2`), p.subject.address.city = f(`${I.property}@_City`), p.subject.address.state = f(`${I.property}@_State`), p.subject.address.zip = f(`${I.property}@_PostalCode`), p.subject.address.county = f(`${I.property}@_County`), f(`${I.legalDescription}@_Type`), f(`${I.legalDescription}@_TypeOtherDescription`), p.subject.legalDescription = f(`${I.legalDescription}@_TextDescription`), p.subject.parcelId = f(`${I.parcel}@GSEAssessorsParcelIdentifier`);
  const R = f(`${Vt}@GSE_PropertyType`), b = d.propertyTypeMap26 || Hn;
  p.subject.propertyType = b[R] || R, !p.subject.propertyType && f(`${Vt}@GSE_PUDIndicator`) === "Y" && (p.subject.propertyType = "PUD");
  const N = Y(Y(r, "PROPERTY"), "PROJECT");
  N && (p.subject.condo.projectName = V(N, "@_Name", u, o), p.subject.condo.hoaDues = U(
    V(N, "@_HomeownersAssociationDuesAmount", u, o)
  ), p.subject.condo.hoaPeriod = V(N, "@_HomeownersAssociationDuesPeriodType", u, o), p.subject.condo.unitsInProject = U(
    V(N, "@_ProjectDwellingUnitCount", u, o)
  ), p.subject.condo.projectPhase = V(N, "@_ProjectPhaseIdentifier", u, o)), p.assignment.contract.salePrice = U(f(`${I.salesContract}@_Amount`)), p.assignment.contract.contractDate = f(`${I.salesContract}@_Date`), p.assignment.contract.isArmLength = yr(f(`${I.salesContract}@_ArmsLengthIndicator`)), p.site.areaDescription = f(`${I.site}@_AreaDescription`), p.site.areaSqFt = U(p.site.areaDescription), p.site.zoningCode = f(`${I.site}@_ZoningClassificationIdentifier`), p.site.zoningCompliance = f(`${I.site}@_ZoningComplianceType`), p.neighborhood.name = f(`${I.neighborhood}@_Name`), p.neighborhood.locationType = f(`${I.neighborhood}@PropertyNeighborhoodLocationType`), p.neighborhood.builtUp = Er[f(`${I.neighborhood}@_BuiltupRangeType`)] || "", p.neighborhood.propertyValuesTrend = f(`${I.neighborhood}@_PropertyValueTrendType`);
  const _ = Y(Y(r, "PROPERTY"), "STRUCTURE"), D = Pt(r, "COMPARABLE_SALE").find(
    (g) => j(g, "PropertySequenceIdentifier") === "0"
  );
  D && u.add(D);
  const W = [
    `${se}@GSEOverallConditionType`,
    "COMPARISON_DETAIL@GSEOverallConditionType"
  ], k = [
    `${se}@GSEQualityOfConstructionRatingType`,
    "COMPARISON_DETAIL@GSEQualityOfConstructionRatingType"
  ], m = D ? Ie(D, W, u, o) : "", x = D ? Ie(D, k, u, o) : "";
  p.improvements.overallQuality = x, p.improvements.overallCondition = m, p.improvements.structures.push({
    structureType: "PrimaryDwelling",
    yearBuilt: U(V(_, "@PropertyStructureBuiltYear", u, o)),
    glaSqFt: U(V(_, "@GrossLivingAreaSquareFeetCount", u, o)),
    totalRooms: U(V(_, "@TotalRoomCount", u, o)),
    bedrooms: U(V(_, "@TotalBedroomCount", u, o)),
    bathrooms: dr(V(_, "@TotalBathroomCount", u, o)),
    conditionRating: m,
    qualityRating: x,
    defects: []
  });
  for (const g of Pt(r, "COMPARABLE_SALE")) {
    const a = j(g, "PropertySequenceIdentifier");
    if (!a || a === "0") continue;
    const O = Y(g, "ADDRESS");
    O && u.add(O);
    const B = U(
      V(g, `${se}@GSEFullBathroomCount`, u, o)
    ), re = U(
      V(g, `${se}@GSEHalfBathroomCount`, u, o)
    );
    p.salesComparison.comparables.push(qn({
      index: Number(a),
      address: {
        street: j(O, "_StreetAddress"),
        city: j(O, "_City"),
        state: j(O, "_State"),
        zip: j(O, "_PostalCode")
      },
      salePrice: U(j(g, "PropertySalesAmount")),
      saleDate: mr(
        Ie(
          g,
          [
            "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription",
            "COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription"
          ],
          u,
          o
        )
      ),
      glaSqFt: U(V(g, "STRUCTURE@GrossLivingAreaSquareFeetCount", u, o)),
      condition: Ie(g, W, u, o),
      quality: Ie(g, k, u, o),
      netAdjustment: U(j(g, "SalePriceTotalAdjustmentAmount")),
      adjustedSalePrice: U(j(g, "AdjustedSalesPriceAmount")),
      saleType: V(g, `${se}@GSESaleType`, u, o),
      bedrooms: U(
        V(g, `${se}@GSEBedroomCount`, u, o)
      ),
      bathrooms: B === null && re === null ? null : (B || 0) + (re || 0) * 0.5,
      yearBuilt: U(
        V(g, `${se}@GSEYearBuilt`, u, o)
      ),
      lotSizeSqFt: U(
        V(g, `${se}@GSELotSizeArea`, u, o)
      ),
      garageSpaces: U(
        V(g, `${se}@GSEGarageCarportCount`, u, o)
      ),
      basementFinishedSqFt: U(
        V(g, `${se}@GSEBasementFinishedArea`, u, o)
      ),
      view: V(g, `${Bn}@GSEViewType`, u, o),
      location: V(g, `${Gn}@GSELocationType`, u, o),
      proximityMiles: null,
      weight: ""
    })), u.add(g);
  }
  p.reconciliation.salesComparisonValue = U(
    f(`${I.salesComparison}@ValueIndicatedBySalesComparisonApproachAmount`)
  ), p.reconciliation.costApproachValue = U(
    f(`${I.costAnalysis}@ValueIndicatedByCostApproachAmount`)
  ), p.reconciliation.incomeApproachValue = U(
    f(`${I.incomeAnalysis}@ValueIndicatedByIncomeApproachAmount`)
  ), p.reconciliation.indicatedValue = U(f(`${I.valuation}@PropertyAppraisedValueAmount`)), p.reconciliation.finalComments = Ie(
    r,
    [`${I.reconciliation}@_SummaryComment`],
    u,
    o
  ), f("PROPERTY/PROPERTY_ANALYSIS@_Type");
  const F = f(d.addendumCommentPath);
  if (F && p.addenda.push({ title: d.addendumType, text: F }), d.formType === "1025") {
    p.subject.unitCount = U(f("PROPERTY@_UnitCount"));
    for (const g of Pt(r, "RENT_SCHEDULE_UNIT")) {
      const a = j(g, "_UnitIdentifier"), O = U(j(g, "_MonthlyRentAmount")), B = j(g, "_LeaseTerm");
      (a || O !== null || B) && p.subject.rentSchedule.push({ unit: a, monthlyRent: O, leaseTerm: B }), u.add(g);
    }
  }
  if (d.formType === "1004C") {
    const g = Y(Y(r, "PROPERTY"), "MANUFACTURED_HOME");
    g && (p.subject.manufactured.hudTag = j(g, "_HUDTagIdentifier"), p.subject.manufactured.serialNumber = j(g, "_SerialNumber"), p.subject.manufactured.titleNumber = j(g, "_TitleNumber"), p.subject.manufactured.foundationType = j(g, "_FoundationType"), u.add(g));
  }
  if (d.formType === "1004MC") {
    const g = Y(Y(Y(r, "PROPERTY"), "NEIGHBORHOOD"), "MARKET_CONDITIONS");
    g && (p.neighborhood.marketTrend.months = U(j(g, "_Months")), p.neighborhood.marketTrend.medianSalePrice = U(j(g, "_MedianSalePriceAmount")), p.neighborhood.marketTrend.daysOnMarket = U(j(g, "_DaysOnMarketCount")), p.neighborhood.marketTrend.supplyMonths = U(j(g, "_SupplyMonthsCount")), u.add(g));
  }
  return p.unmappedFields = $n(r, u, {
    format: "2.6",
    consumedAttributes: o,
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
const Mr = /^([^[\]]+)(?:\[(\d+)\])?$/, Ur = "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/VALUATION/VALUATION_RESPONSE/VALUATION_ANALYSES/VALUATION_ANALYSIS";
function Dr(e, t) {
  if (!e || !e.children) return null;
  const n = Mr.exec(t);
  if (!n) return null;
  const s = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((i) => i.name === n[1])[s] || null;
}
function h(e, t, n) {
  const { segments: s, attribute: i } = Gt(t);
  let r = e;
  const c = [];
  for (const u of s) {
    if (r = Dr(r, u), !r) return "";
    c.push(r);
  }
  for (const u of c) n.add(u);
  return i ? j(r, i) : Lt(r);
}
function M(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function bt(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function wr(e) {
  return e === "xmlns" || e.startsWith("xmlns:") || e.startsWith("xlink:") || e.startsWith("gse:") || e === "MISMOReferenceModelIdentifier";
}
function It(e, t) {
  return St(e, (s) => s.name === "PARTY").find(
    (s) => St(s, (i) => i.name === "ROLE_DETAIL").some(
      (i) => q(i, "PartyRoleType") === t
    )
  ) || null;
}
function Ft(e) {
  if (!e) return "";
  const t = le(e, "NAME");
  if (!t) return "";
  const n = q(t, "FullName");
  return n || [q(t, "FirstName"), q(t, "MiddleName"), q(t, "LastName")].filter(Boolean).join(" ").trim();
}
function br(e, t = {}) {
  const n = Se("parse", t), { xml: s, attachments: i } = Fn(e, t), { root: r } = Dn(s), c = Mt({ sourceFormat: "3.6" }), u = zn(), o = /* @__PURE__ */ new Set(), f = le(r, "VALUATION_ANALYSIS") || r, A = le(r, "DEAL") || r;
  u.metadata.sourceFormat = "3.6", u.metadata.formType = "URAR";
  const d = q(
    Y(Y(f, "VALUATION_REPORT"), "VALUATION_REPORT_DETAIL"),
    "ValuationReportContentIdentifier"
  );
  d && !/URAR/i.test(d) && c.notes.push(
    `Source report content is "${d}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
  ), u.metadata.appraisalId = h(f, "VALUATION_REPORT/VALUATION_REPORT_DETAIL/AppraiserFileIdentifier", o), u.metadata.effectiveDate = h(
    f,
    "VALUATION_REPORT/VALUATION_RECONCILIATION/VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/AppraisalReportEffectiveDate",
    o
  ), u.metadata.reportDate = h(
    r,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    o
  );
  const p = It(A, "Lender");
  if (p) {
    u.assignment.lenderName = q(le(p, "LEGAL_ENTITY_DETAIL"), "FullName");
    const m = le(p, "ADDRESS");
    u.assignment.lenderAddress = m ? [
      q(m, "AddressLineText"),
      q(m, "CityName"),
      q(m, "StateCode"),
      q(m, "PostalCode")
    ].filter(Boolean).join(", ") : "";
  }
  const C = It(A, "ManagementCompany") || It(A, "AppraisalManagementCompany");
  C && (u.assignment.amcName = q(le(C, "LEGAL_ENTITY_DETAIL"), "FullName") || Ft(C));
  const R = It(A, "Appraiser");
  if (R) {
    u.assignment.appraiser.name = Ft(R);
    const m = le(R, "LICENSE_DETAIL");
    m && (u.assignment.appraiser.licenseId = q(m, "LicenseIdentifier"), u.assignment.appraiser.state = q(m, "LicenseIssuingAuthorityStateCode")), u.assignment.appraiser.licenseType = q(le(R, "APPRAISER_LICENSE"), "AppraiserLicenseType"), u.assignment.appraiser.companyName = q(le(R, "APPRAISER_DETAIL"), "AppraiserCompanyName");
  }
  for (const m of ["Borrower", "CoBorrower"]) {
    const x = Ft(It(A, m));
    x && u.assignment.borrowerNames.push(x);
  }
  const b = wt(Y(f, "PROPERTIES"), "PROPERTY"), N = b.find((m) => j(m, "ValuationUseType") === "SubjectProperty") || b[0] || null, _ = b.filter((m) => j(m, "ValuationUseType") === "SalesComparable");
  if (!N)
    c.missing.push({ targetPath: "PROPERTIES/PROPERTY[SubjectProperty]", severity: "error" });
  else {
    o.add(N), u.subject.address.street = h(N, "ADDRESS/AddressLineText", o), u.subject.address.unit = h(N, "ADDRESS/AddressAdditionalLineText", o), u.subject.address.city = h(N, "ADDRESS/CityName", o), u.subject.address.state = h(N, "ADDRESS/StateCode", o), u.subject.address.zip = h(N, "ADDRESS/PostalCode", o), u.subject.address.county = h(N, "ADDRESS/CountyName", o), u.subject.legalDescription = h(N, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", o), u.subject.parcelId = h(N, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION/ParcelIdentifier", o) || h(N, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION[1]/ParcelIdentifier", o), u.subject.propertyType = h(N, "PROPERTY_DETAIL/PropertyType", o), u.subject.unitCount = M(h(N, "PROPERTY_DETAIL/PropertyUnitCount", o));
    const m = Y(N, "PROJECT");
    m && (u.subject.condo.projectName = h(m, "PROJECT_DETAIL/ProjectName", o), u.subject.condo.unitsInProject = M(h(m, "PROJECT_DETAIL/ProjectDwellingUnitCount", o)), u.subject.condo.hoaDues = M(h(m, "PROJECT_DETAIL/HomeownersAssociationDuesAmount", o)), u.subject.condo.hoaPeriod = h(m, "PROJECT_DETAIL/HomeownersAssociationDuesPeriodType", o), u.subject.condo.projectPhase = h(m, "PROJECT_DETAIL/ProjectPhaseIdentifier", o));
    const x = Y(N, "SITE");
    u.site.areaSqFt = M(h(x, "SITE_SIZE_LAYOUT/LotSizeAreaMeasure", o)), u.site.zoningCode = h(x, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", o), u.site.zoningCompliance = h(x, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", o);
    const F = Y(N, "NEIGHBORHOOD");
    u.neighborhood.name = h(F, "NEIGHBORHOOD_DETAIL/NeighborhoodName", o), u.neighborhood.locationType = h(F, "NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", o) || h(F, "NEIGHBORHOOD_DETAIL/NeighborhoodLocationType", o), u.neighborhood.builtUp = h(F, "NEIGHBORHOOD_DETAIL/BuiltUpRangeType", o), u.neighborhood.propertyValuesTrend = h(F, "NEIGHBORHOOD_DETAIL/PropertyValueTrendType", o), u.improvements.overallQuality = h(N, "PROPERTY_DETAIL/OverallQualityRatingCode", o), u.improvements.overallCondition = h(N, "PROPERTY_DETAIL/OverallConditionRatingCode", o);
    for (const a of wt(Y(N, "IMPROVEMENTS"), "IMPROVEMENT")) {
      const O = bt(h(a, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/AccessoryDwellingUnitIndicator", o)) === !0, B = h(a, "IMPROVEMENT_DETAIL/ImprovementType", o), re = M(h(a, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount", o)), de = M(h(a, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount", o));
      if (u.improvements.structures.push({
        structureType: O ? "ADU" : B === "Dwelling" ? "PrimaryDwelling" : B || "PrimaryDwelling",
        yearBuilt: M(h(a, "IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", o)),
        glaSqFt: M(
          h(a, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", o)
        ),
        totalRooms: M(h(a, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/RoomCount", o)),
        bedrooms: M(h(a, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount", o)),
        bathrooms: re === null && de === null ? null : (re || 0) + (de || 0) * 0.5,
        conditionRating: h(a, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", o),
        qualityRating: h(a, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", o),
        defects: []
      }), u.improvements.structures.length === 1) {
        const oe = Y(a, "MANUFACTURED_HOME");
        oe && (u.subject.manufactured.hudTag = h(
          oe,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeHUDTagIdentifier",
          o
        ), u.subject.manufactured.serialNumber = h(
          oe,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeSerialNumberIdentifier",
          o
        ), u.subject.manufactured.titleNumber = h(
          oe,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeTitleIdentifier",
          o
        ), u.subject.manufactured.foundationType = h(
          oe,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeFoundationType",
          o
        ));
        for (const ce of wt(Y(a, "PROPERTY_UNITS"), "PROPERTY_UNIT")) {
          const fe = M(h(ce, "PROPERTY_UNIT_DETAIL/MonthlyRentAmount", o)), Te = h(ce, "PROPERTY_UNIT_DETAIL/LeaseTerm", o), pe = h(ce, "PROPERTY_UNIT_DETAIL/UnitIdentifier", o);
          (fe !== null || Te || pe) && u.subject.rentSchedule.push({ unit: pe, monthlyRent: fe, leaseTerm: Te });
        }
      }
    }
    const g = u.improvements.structures[0];
    for (const a of St(Y(N, "PROPERTY_DEFECT"), (O) => O.name === "DEFECT")) {
      const O = bt(h(a, "DEFECT_DETAIL/DefectItemAffectsSoundnessStructuralIntegrityIndicator", o)), B = {
        component: h(a, "DEFECT_DETAIL/DefectComponentLabelType", o),
        severity: O === !0 ? "Structural" : "Cosmetic",
        description: h(a, "DEFECT_DETAIL/DefectItemDescription", o),
        costToRepair: M(h(a, "DEFECT_DETAIL/DefectItemEstimatedCostToRepairAmount", o))
      };
      g ? g.defects.push(B) : u.improvements.structures.push({ structureType: "PrimaryDwelling", defects: [B] });
    }
    u.assignment.contract.salePrice = M(
      h(N, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractAmount", o)
    ), u.assignment.contract.contractDate = h(
      N,
      "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractDate",
      o
    ), u.assignment.contract.isArmLength = bt(
      h(N, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/ArmsLengthIndicator", o)
    ), u.assignment.contract.concessionAmount = M(
      h(N, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/TotalSalesConcessionAmount", o)
    );
  }
  _.forEach((m, x) => {
    o.add(m);
    const F = M(
      h(m, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount", o)
    ), g = M(
      h(m, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount", o)
    );
    u.salesComparison.comparables.push(qn({
      index: M(h(m, "COMPARABLE/COMPARABLE_DETAIL/PropertyOrdinalNumber", o)) ?? x + 1,
      address: {
        street: h(m, "ADDRESS/AddressLineText", o),
        city: h(m, "ADDRESS/CityName", o),
        state: h(m, "ADDRESS/StateCode", o),
        zip: h(m, "ADDRESS/PostalCode", o)
      },
      salePrice: M(
        h(m, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionAmount", o)
      ),
      saleDate: h(m, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferDate", o),
      saleType: h(m, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionType", o),
      glaSqFt: M(
        h(m, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", o)
      ),
      bedrooms: M(h(m, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount", o)),
      bathrooms: F === null && g === null ? null : (F || 0) + (g || 0) * 0.5,
      yearBuilt: M(
        h(m, "IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", o)
      ),
      lotSizeSqFt: M(h(m, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", o)),
      garageSpaces: M(
        h(m, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/GarageCarportCount", o)
      ),
      basementFinishedSqFt: M(
        h(m, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure", o)
      ),
      view: h(m, "SITE/SITE_VIEWS/SITE_VIEW/ViewType", o),
      location: h(m, "COMPARABLE/COMPARABLE_DETAIL/PropertyLocationType", o),
      condition: h(m, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", o),
      quality: h(m, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", o),
      netAdjustment: M(h(m, "COMPARABLE/COMPARABLE_DETAIL/SalePriceNetTotalAdjustmentAmount", o)),
      adjustedSalePrice: M(h(m, "COMPARABLE/COMPARABLE_DETAIL/AdjustedSalesPriceAmount", o)),
      proximityMiles: M(
        h(m, "COMPARABLE/COMPARABLE_DETAIL/ProximityToSubjectDistanceLinearMeasure", o)
      ),
      weight: h(m, "COMPARABLE/COMPARABLE_DETAIL/ComparableWeightType", o)
    }));
  });
  const D = Y(f, "VALUATION_REPORT"), W = Y(D, "APPROACH_TO_VALUE");
  u.salesComparison.comments = h(
    W,
    "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/SalesComparisonCommentDescription",
    o
  ), u.reconciliation.salesComparisonValue = M(
    h(W, "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/ValueIndicatedBySalesComparisonAmount", o)
  ), u.reconciliation.costApproachValue = M(
    h(W, "COST_APPROACH/COST_APPROACH_DETAIL/ValueIndicatedByCostApproachAmount", o)
  ), u.reconciliation.incomeApproachValue = M(
    h(W, "INCOME_APPROACH/INCOME_APPROACH_DETAIL/ValueIndicatedByIncomeApproachAmount", o)
  );
  const k = Y(D, "VALUATION_RECONCILIATION");
  u.reconciliation.indicatedValue = M(
    h(k, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/OpinionOfValueAmount", o)
  ), u.reconciliation.asIsCondition = h(
    k,
    "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/PropertyAsIsConditionRatingCode",
    o
  ), u.reconciliation.finalComments = h(
    k,
    "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription",
    o
  );
  for (const m of St(D, (x) => x.name === "VALUATION_COMMENTARY")) {
    o.add(m);
    const x = q(m, "ValuationAnalysisCategoryType") || "General Addendum", F = q(m, "ValuationCommentText");
    F && u.addenda.push({ title: x, text: F });
  }
  return u.unmappedFields = $n(f, o, {
    format: "3.6",
    excludeAttribute: wr
  }), c.formType = u.metadata.formType, c.message = `Parsed UAD 3.6 (${u.metadata.formType}): ${u.improvements.structures.length} structure(s), ${u.salesComparison.comparables.length} comparable(s), ${u.unmappedFields.length} unmapped field(s), ${i.length} attachment(s).`, n.info(c.message), u.unmappedFields.length && n.debug(`unmapped paths: ${u.unmappedFields.map((m) => m.path).join(", ")}`), {
    sourceFormat: "3.6",
    formType: u.metadata.formType,
    data: u,
    attachments: i,
    report: c
  };
}
const Fr = "http://www.mismo.org/residential/2009/schemas", $r = "http://www.w3.org/1999/xlink", jr = "http://www.datamodelextension.org", Yr = "3.6.0366";
function Vr() {
  return ne("MESSAGE", {
    "xmlns:xlink": $r,
    xmlns: Fr,
    "xmlns:gse": jr,
    MISMOReferenceModelIdentifier: Yr
  });
}
function y(e, t) {
  const n = t.split("/");
  let s = e;
  for (const i of n) {
    const r = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(i);
    if (!r) return s;
    const c = r[2] === void 0 ? 0 : Number(r[2]), u = s.children.filter((o) => o.name === r[1]);
    for (; u.length <= c; ) {
      const o = ne(r[1]);
      s.children.push(o), u.push(o);
    }
    s = u[c];
  }
  return s;
}
function G(e, t, n) {
  n == null || n === "" || T(e, t, String(n));
}
function xr(e, t, n) {
  const s = y(e, t);
  for (const [i, r] of Object.entries(n))
    r != null && r !== "" && (s.attrs[i] = String(r));
  return s;
}
function vr(e, t = {}) {
  var a, O, B, re, de, oe, ce, fe, Te, pe, Oe, Re, Pe, _e, Ce, ye, Le, Me, Ue, De, we, be, Fe, $e, je, Ye, Ve, xe, ve, Be, Ge, He, ke, Xe, qe, ze, We, Ze, Qe, Je, Ke, et, tt, nt, st, rt, ot, it, ut, lt, ct, ft, Tt, pt, Et, at, dt, ht, At;
  const n = Se("compose", t), s = Mt({ sourceFormat: ((a = e == null ? void 0 : e.metadata) == null ? void 0 : a.sourceFormat) || "3.6", targetFormat: "3.6" });
  s.formType = t.formType || ((O = e == null ? void 0 : e.metadata) == null ? void 0 : O.formType) || "URAR";
  const i = Vr(), r = y(i, Ur), c = xr(r, "PROPERTIES/PROPERTY", { ValuationUseType: "SubjectProperty" });
  if (T(c, "ADDRESS/AddressLineText", (re = (B = e == null ? void 0 : e.subject) == null ? void 0 : B.address) == null ? void 0 : re.street), T(c, "ADDRESS/AddressAdditionalLineText", (oe = (de = e == null ? void 0 : e.subject) == null ? void 0 : de.address) == null ? void 0 : oe.unit), T(c, "ADDRESS/CityName", (fe = (ce = e == null ? void 0 : e.subject) == null ? void 0 : ce.address) == null ? void 0 : fe.city), T(c, "ADDRESS/StateCode", (pe = (Te = e == null ? void 0 : e.subject) == null ? void 0 : Te.address) == null ? void 0 : pe.state), T(c, "ADDRESS/PostalCode", (Re = (Oe = e == null ? void 0 : e.subject) == null ? void 0 : Oe.address) == null ? void 0 : Re.zip), T(c, "ADDRESS/CountyName", (_e = (Pe = e == null ? void 0 : e.subject) == null ? void 0 : Pe.address) == null ? void 0 : _e.county), T(c, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", (Ce = e == null ? void 0 : e.subject) == null ? void 0 : Ce.legalDescription), (ye = e == null ? void 0 : e.subject) != null && ye.parcelId) {
    const l = y(c, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION");
    l.attrs.ParcelIdentificationType = "AssessorUnformattedIdentifier", T(l, "ParcelIdentifier", e.subject.parcelId);
  }
  T(c, "PROPERTY_DETAIL/PropertyType", (Le = e == null ? void 0 : e.subject) == null ? void 0 : Le.propertyType), G(c, "PROPERTY_DETAIL/PropertyUnitCount", (Me = e == null ? void 0 : e.subject) == null ? void 0 : Me.unitCount);
  const u = ((Ue = e == null ? void 0 : e.subject) == null ? void 0 : Ue.condo) || {};
  if ([u.projectName, u.hoaDues, u.hoaPeriod, u.unitsInProject, u.projectPhase].some(
    (l) => l != null && l !== ""
  )) {
    const l = y(c, "PROJECT/PROJECT_DETAIL");
    T(l, "ProjectName", u.projectName), G(l, "ProjectDwellingUnitCount", u.unitsInProject), G(l, "HomeownersAssociationDuesAmount", u.hoaDues), T(l, "HomeownersAssociationDuesPeriodType", u.hoaPeriod), T(l, "ProjectPhaseIdentifier", u.projectPhase);
  }
  G(c, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", (De = e == null ? void 0 : e.site) == null ? void 0 : De.areaSqFt), T(c, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", (we = e == null ? void 0 : e.site) == null ? void 0 : we.zoningCode), T(c, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", (be = e == null ? void 0 : e.site) == null ? void 0 : be.zoningCompliance), T(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/NeighborhoodName", (Fe = e == null ? void 0 : e.neighborhood) == null ? void 0 : Fe.name), T(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", ($e = e == null ? void 0 : e.neighborhood) == null ? void 0 : $e.locationType), T(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/BuiltUpRangeType", (je = e == null ? void 0 : e.neighborhood) == null ? void 0 : je.builtUp), T(
    c,
    "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyValueTrendType",
    (Ye = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ye.propertyValuesTrend
  ), T(c, "PROPERTY_DETAIL/OverallQualityRatingCode", (Ve = e == null ? void 0 : e.improvements) == null ? void 0 : Ve.overallQuality), T(c, "PROPERTY_DETAIL/OverallConditionRatingCode", (xe = e == null ? void 0 : e.improvements) == null ? void 0 : xe.overallCondition);
  const f = Array.isArray((ve = e == null ? void 0 : e.improvements) == null ? void 0 : ve.structures) ? e.improvements.structures : [];
  if (f.forEach((l, L) => {
    var ie;
    const S = y(c, `IMPROVEMENTS/IMPROVEMENT[${L}]`), v = y(S, "PROPERTY_UNITS/PROPERTY_UNIT"), z = y(v, "PROPERTY_UNIT_DETAIL"), J = (l == null ? void 0 : l.structureType) === "ADU";
    if (T(
      y(S, "IMPROVEMENT_DETAIL"),
      "ImprovementType",
      J || (l == null ? void 0 : l.structureType) === "PrimaryDwelling" ? "Dwelling" : l == null ? void 0 : l.structureType
    ), T(y(S, "IMPROVEMENT_DETAIL"), "PropertyStructureBuiltYear", l == null ? void 0 : l.yearBuilt), G(v, "PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", l == null ? void 0 : l.glaSqFt), T(z, "AccessoryDwellingUnitIndicator", String(J)), T(z, "BedroomCount", l == null ? void 0 : l.bedrooms), T(z, "RoomCount", l == null ? void 0 : l.totalRooms), T(z, "InteriorConditionRatingCode", l == null ? void 0 : l.conditionRating), T(z, "InteriorQualityRatingCode", l == null ? void 0 : l.qualityRating), (l == null ? void 0 : l.bathrooms) !== null && (l == null ? void 0 : l.bathrooms) !== void 0 && l.bathrooms !== "") {
      const X = Math.floor(Number(l.bathrooms)), Z = Number(l.bathrooms) - X >= 0.5 ? 1 : 0;
      T(z, "FullBathroomCount", String(X)), Z && T(z, "HalfBathroomCount", String(Z));
    }
    if (L === 0) {
      const X = ((ie = e == null ? void 0 : e.subject) == null ? void 0 : ie.manufactured) || {};
      if ([
        X.hudTag,
        X.serialNumber,
        X.titleNumber,
        X.foundationType
      ].some((Q) => Q != null && Q !== "")) {
        const Q = y(S, "MANUFACTURED_HOME/MANUFACTURED_HOME_DETAIL");
        T(Q, "ManufacturedHomeHUDTagIdentifier", X.hudTag), T(Q, "ManufacturedHomeSerialNumberIdentifier", X.serialNumber), T(Q, "ManufacturedHomeTitleIdentifier", X.titleNumber), T(Q, "ManufacturedHomeFoundationType", X.foundationType);
      }
    }
  }), (Array.isArray((Be = e == null ? void 0 : e.subject) == null ? void 0 : Be.rentSchedule) ? e.subject.rentSchedule : []).forEach((l, L) => {
    const S = y(
      c,
      `IMPROVEMENTS/IMPROVEMENT[0]/PROPERTY_UNITS/PROPERTY_UNIT[${L}]/PROPERTY_UNIT_DETAIL`
    );
    T(S, "UnitIdentifier", l == null ? void 0 : l.unit), G(S, "MonthlyRentAmount", l == null ? void 0 : l.monthlyRent), T(S, "LeaseTerm", l == null ? void 0 : l.leaseTerm);
  }), (((Ge = f[0]) == null ? void 0 : Ge.defects) || []).forEach((l, L) => {
    const S = y(c, `PROPERTY_DEFECT/DEFECTS/DEFECT[${L}]`), v = y(S, "DEFECT_DETAIL");
    T(v, "DefectComponentLabelType", l == null ? void 0 : l.component), T(v, "DefectItemDescription", l == null ? void 0 : l.description), T(v, "DefectItemAffectsSoundnessStructuralIntegrityIndicator", String((l == null ? void 0 : l.severity) === "Structural")), G(v, "DefectItemEstimatedCostToRepairAmount", l == null ? void 0 : l.costToRepair);
  }), ((ke = (He = e == null ? void 0 : e.assignment) == null ? void 0 : He.contract) == null ? void 0 : ke.salePrice) !== null && ((qe = (Xe = e == null ? void 0 : e.assignment) == null ? void 0 : Xe.contract) == null ? void 0 : qe.salePrice) !== void 0) {
    const l = y(c, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL");
    T(l, "SalesContractAmount", e.assignment.contract.salePrice), T(l, "SalesContractDate", e.assignment.contract.contractDate), e.assignment.contract.isArmLength !== null && e.assignment.contract.isArmLength !== void 0 && T(l, "ArmsLengthIndicator", String(e.assignment.contract.isArmLength)), e.assignment.contract.concessionAmount !== null && e.assignment.contract.concessionAmount !== void 0 && T(l, "TotalSalesConcessionAmount", e.assignment.contract.concessionAmount);
  }
  (Array.isArray((ze = e == null ? void 0 : e.salesComparison) == null ? void 0 : ze.comparables) ? e.salesComparison.comparables : []).forEach((l, L) => {
    var ie, X, Z, Q;
    const S = y(r, `PROPERTIES/PROPERTY[${L + 1}]`);
    S.attrs.ValuationUseType = "SalesComparable", S.attrs["xlink:label"] = `PROPERTY_SALESCOMP${L + 1}`, T(S, "ADDRESS/AddressLineText", (ie = l == null ? void 0 : l.address) == null ? void 0 : ie.street), T(S, "ADDRESS/CityName", (X = l == null ? void 0 : l.address) == null ? void 0 : X.city), T(S, "ADDRESS/StateCode", (Z = l == null ? void 0 : l.address) == null ? void 0 : Z.state), T(S, "ADDRESS/PostalCode", (Q = l == null ? void 0 : l.address) == null ? void 0 : Q.zip);
    const v = y(S, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL");
    if (G(
      S,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure",
      l == null ? void 0 : l.glaSqFt
    ), G(
      S,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure",
      l == null ? void 0 : l.basementFinishedSqFt
    ), T(v, "InteriorConditionRatingCode", l == null ? void 0 : l.condition), T(v, "InteriorQualityRatingCode", l == null ? void 0 : l.quality), G(v, "BedroomCount", l == null ? void 0 : l.bedrooms), G(v, "GarageCarportCount", l == null ? void 0 : l.garageSpaces), (l == null ? void 0 : l.bathrooms) !== null && (l == null ? void 0 : l.bathrooms) !== void 0 && l.bathrooms !== "") {
      const he = Math.floor(Number(l.bathrooms)), Ee = Number(l.bathrooms) - he >= 0.5 ? 1 : 0;
      T(v, "FullBathroomCount", String(he)), Ee && T(v, "HalfBathroomCount", String(Ee));
    }
    G(
      S,
      "IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear",
      l == null ? void 0 : l.yearBuilt
    ), G(S, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", l == null ? void 0 : l.lotSizeSqFt), T(S, "SITE/SITE_VIEWS/SITE_VIEW/ViewType", l == null ? void 0 : l.view);
    const z = y(S, "SALES_HISTORIES/SALES_HISTORY");
    T(z, "OwnershipTransferTransactionType", (l == null ? void 0 : l.saleType) || "Sale"), G(z, "OwnershipTransferTransactionAmount", l == null ? void 0 : l.salePrice), T(z, "OwnershipTransferDate", l == null ? void 0 : l.saleDate);
    const J = y(S, "COMPARABLE/COMPARABLE_DETAIL");
    T(J, "PropertyOrdinalNumber", (l == null ? void 0 : l.index) ?? L + 1), G(J, "SalePriceNetTotalAdjustmentAmount", l == null ? void 0 : l.netAdjustment), G(J, "AdjustedSalesPriceAmount", l == null ? void 0 : l.adjustedSalePrice), G(J, "ProximityToSubjectDistanceLinearMeasure", l == null ? void 0 : l.proximityMiles), T(J, "ComparableWeightType", l == null ? void 0 : l.weight), T(J, "PropertyLocationType", l == null ? void 0 : l.location);
  });
  const C = (l, L) => {
    const S = ne("PARTY");
    S.children.push(ne("ROLES", {}, "", [ne("ROLE", {}, "", [ne("ROLE_DETAIL", {}, "", [ne("PartyRoleType", {}, l)])])])), L(S), y(i, "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/PARTIES").children.push(S);
  };
  (We = e == null ? void 0 : e.assignment) != null && We.lenderName && C("Lender", (l) => {
    const L = y(l, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL");
    if (T(L, "FullName", e.assignment.lenderName), e.assignment.lenderAddress) {
      const S = y(l, "ADDRESSES/ADDRESS");
      T(S, "AddressLineText", e.assignment.lenderAddress);
    }
  }), (Ze = e == null ? void 0 : e.assignment) != null && Ze.amcName && C("ManagementCompany", (l) => {
    T(y(l, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL"), "FullName", e.assignment.amcName);
  }), ((Je = (Qe = e == null ? void 0 : e.assignment) == null ? void 0 : Qe.appraiser) != null && Je.name || (et = (Ke = e == null ? void 0 : e.assignment) == null ? void 0 : Ke.appraiser) != null && et.licenseId) && C("Appraiser", (l) => {
    var v, z, J, ie, X;
    const L = String(((v = e.assignment.appraiser) == null ? void 0 : v.name) || "").trim();
    if (L) {
      const Z = L.split(/\s+/), Q = Z.length > 1 ? Z[0] : "", he = Z.length > 1 ? Z.slice(1).join(" ") : L, Ee = y(l, "INDIVIDUAL/NAME");
      T(Ee, "FirstName", Q), T(Ee, "LastName", he);
    }
    const S = y(l, "ROLES/ROLE/LICENSES/LICENSE/LICENSE_DETAIL");
    if (T(S, "LicenseIdentifier", (z = e.assignment.appraiser) == null ? void 0 : z.licenseId), T(S, "LicenseIssuingAuthorityStateCode", (J = e.assignment.appraiser) == null ? void 0 : J.state), (ie = e.assignment.appraiser) != null && ie.licenseType) {
      const Z = y(l, "ROLES/ROLE/APPRAISER_LICENSE");
      T(Z, "AppraiserLicenseType", e.assignment.appraiser.licenseType);
    }
    (X = e.assignment.appraiser) != null && X.companyName && T(y(l, "ROLES/ROLE/APPRAISER/APPRAISER_DETAIL"), "AppraiserCompanyName", e.assignment.appraiser.companyName);
  });
  for (const l of Array.isArray((tt = e == null ? void 0 : e.assignment) == null ? void 0 : tt.borrowerNames) ? e.assignment.borrowerNames : [])
    C("Borrower", (L) => {
      T(y(L, "INDIVIDUAL/NAME"), "FullName", l);
    });
  const R = y(r, "VALUATION_REPORT");
  T(y(R, "VALUATION_REPORT_DETAIL"), "AppraiserFileIdentifier", (nt = e == null ? void 0 : e.metadata) == null ? void 0 : nt.appraisalId);
  const b = y(R, "APPROACH_TO_VALUE/SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL");
  T(b, "SalesComparisonCommentDescription", (st = e == null ? void 0 : e.salesComparison) == null ? void 0 : st.comments), G(b, "ValueIndicatedBySalesComparisonAmount", (rt = e == null ? void 0 : e.reconciliation) == null ? void 0 : rt.salesComparisonValue), ((ot = e == null ? void 0 : e.reconciliation) == null ? void 0 : ot.costApproachValue) !== null && ((it = e == null ? void 0 : e.reconciliation) == null ? void 0 : it.costApproachValue) !== void 0 && G(
    y(R, "APPROACH_TO_VALUE/COST_APPROACH/COST_APPROACH_DETAIL"),
    "ValueIndicatedByCostApproachAmount",
    e.reconciliation.costApproachValue
  ), ((ut = e == null ? void 0 : e.reconciliation) == null ? void 0 : ut.incomeApproachValue) !== null && ((lt = e == null ? void 0 : e.reconciliation) == null ? void 0 : lt.incomeApproachValue) !== void 0 && G(
    y(R, "APPROACH_TO_VALUE/INCOME_APPROACH/INCOME_APPROACH_DETAIL"),
    "ValueIndicatedByIncomeApproachAmount",
    e.reconciliation.incomeApproachValue
  );
  const N = y(R, "VALUATION_RECONCILIATION"), _ = y(N, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL");
  G(_, "OpinionOfValueAmount", (ct = e == null ? void 0 : e.reconciliation) == null ? void 0 : ct.indicatedValue), T(_, "AppraisalReportEffectiveDate", (ft = e == null ? void 0 : e.metadata) == null ? void 0 : ft.effectiveDate), T(_, "PropertyAsIsConditionRatingCode", (Tt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Tt.asIsCondition), T(N, "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription", (pt = e == null ? void 0 : e.reconciliation) == null ? void 0 : pt.finalComments);
  const D = Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : [];
  if (D.length) {
    const l = y(R, "VALUATION_COMMENTARIES");
    for (const L of D) {
      const S = ne("VALUATION_COMMENTARY");
      l.children.push(S), T(S, "ValuationAnalysisCategoryType", (L == null ? void 0 : L.title) || "General Addendum"), T(S, "ValuationCommentText", L == null ? void 0 : L.text);
    }
  }
  T(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    (Et = e == null ? void 0 : e.metadata) == null ? void 0 : Et.reportDate
  ), T(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DOCUMENT_CLASSIFICATION/DOCUMENT_CLASSES/DOCUMENT_CLASS/DocumentType",
    "AppraisalReport"
  );
  let W = 0;
  const k = [];
  for (const l of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    if (!(!l || !l.path)) {
      if (l.format && l.format !== "3.6") {
        k.push(l);
        continue;
      }
      T(r, l.path, l.value) ? W += 1 : Yt(s, {
        sourcePath: l.path,
        reason: "Unmapped 3.6 field could not be rebuilt at its recorded path",
        value: l.value
      });
    }
  if (W && yt(s, `Restored ${W} unmapped 3.6 field(s) at their original paths.`), k.length && t.spilloverToAddendum !== !1) {
    const l = vn(k);
    if (l) {
      const L = y(R, "VALUATION_COMMENTARIES"), S = ne("VALUATION_COMMENTARY");
      L.children.push(S), T(S, "ValuationAnalysisCategoryType", "OtherSources"), T(S, "ValuationCommentText", l), Vn(s, {
        sourcePaths: k.map((v) => v.path),
        targetPath: "VALUATION_REPORT/VALUATION_COMMENTARIES/VALUATION_COMMENTARY",
        strategy: "addendum",
        note: `${k.length} source-format field(s) had no 3.6 data point and were appended as a commentary`
      });
    }
  } else if (k.length)
    for (const l of k)
      Yt(s, {
        sourcePath: l.path,
        reason: "No 3.6 representation and spillover disabled",
        value: l.value
      });
  (dt = (at = e == null ? void 0 : e.subject) == null ? void 0 : at.address) != null && dt.street || Ct(s, { targetPath: "subject.address.street" }), (((ht = e == null ? void 0 : e.reconciliation) == null ? void 0 : ht.indicatedValue) === null || ((At = e == null ? void 0 : e.reconciliation) == null ? void 0 : At.indicatedValue) === void 0) && Ct(s, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const m = Array.isArray(t.attachments) ? t.attachments : [], x = bn(i), F = m.filter(
    (l) => (l == null ? void 0 : l.placeholder) && !x.includes(l.placeholder)
  );
  F.length && yt(
    s,
    `${F.length} attachment(s) were not embedded in the 3.6 output; UAD 3.6 delivers documents as separate files. They remain in attachments[].`
  );
  const g = jn(x, m);
  return xn(s), n.info(`UAD 3.6 composed: ${s.message}`), s.combined.length && n.debug(`spilled: ${s.combined.map((l) => l.sourcePaths.join(", ")).join(" | ")}`), { xml: g, report: s };
}
function Br(e) {
  if (typeof e != "string" || e.trim() === "") return "unknown";
  const t = (/<(?!\?|!)([A-Za-z_][\w.:-]*)/.exec(e) || [])[1] || "";
  if (t === "VALUATION_RESPONSE") return "2.6";
  if (t === "MESSAGE") {
    const n = /MISMOReferenceModelIdentifier\s*=\s*"([^"]+)"/.exec(e);
    return !n || n[1].startsWith("3.6") ? "3.6" : "custom";
  }
  return "unknown";
}
function Gr(e, t = {}) {
  const n = Se("detect", t), s = t.sourceFormat || Br(e);
  if (n.info(`format detected: ${s}`), s === "3.6") return br(e, t);
  if (s === "2.6") return Lr(e, t);
  throw new Error(`uad.js: unsupported or unknown UAD format (${s}).`);
}
function Hr(e, t = {}) {
  var s;
  const n = t.target || "3.6";
  if (n === "3.6") return vr(e, { ...t, formType: "URAR" });
  if (n === "2.6") {
    let i = t.formType || ((s = e == null ? void 0 : e.metadata) == null ? void 0 : s.formType) || "1004";
    if (i === "URAR" && (i = "1004"), !Xn(i))
      throw new Error(
        `uad.js: unsupported UAD 2.6 form "${i}" (use 1004, 1073, 1025, 1004C or 1004MC).`
      );
    return Or(e, { ...t, formType: i });
  }
  throw new Error(`uad.js: unsupported target format "${n}" (use "2.6" or "3.6").`);
}
function zr(e, t = {}) {
  const n = Gr(e, t), { xml: s, report: i } = Hr(n.data, {
    ...t,
    report: n.report,
    attachments: n.attachments
  });
  return { xml: s, data: n.data, attachments: n.attachments, report: i };
}
export {
  bn as buildXml,
  Hr as composeUad,
  zr as convertUad,
  Se as createLogger,
  Mt as createReport,
  zn as createUad36Record,
  Br as detectUadFormat,
  xn as finalizeReport,
  Gr as parseUad,
  Dn as parseXml,
  jn as rehydrateBase64,
  Fn as stripBase64,
  Rr as uad36Defaults
};
