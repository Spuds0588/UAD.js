var kt = {}, pt = {};
(function(e) {
  const t = ":A-Za-z_\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD", n = t + "\\-.\\d\\u00B7\\u0300-\\u036F\\u203F-\\u2040", s = "[" + t + "][" + n + "]*", r = new RegExp("^" + s + "$"), i = function(f, u) {
    const E = [];
    let h = u.exec(f);
    for (; h; ) {
      const _ = [];
      _.startIndex = u.lastIndex - h[0].length;
      const O = h.length;
      for (let L = 0; L < O; L++)
        _.push(h[L]);
      E.push(_), h = u.exec(f);
    }
    return E;
  }, c = function(f) {
    const u = r.exec(f);
    return !(u === null || typeof u > "u");
  };
  e.isExist = function(f) {
    return typeof f < "u";
  }, e.isEmptyObject = function(f) {
    return Object.keys(f).length === 0;
  }, e.merge = function(f, u, E) {
    if (u) {
      const h = Object.keys(u), _ = h.length;
      for (let O = 0; O < _; O++)
        E === "strict" ? f[h[O]] = [u[h[O]]] : f[h[O]] = u[h[O]];
    }
  }, e.getValue = function(f) {
    return e.isExist(f) ? f : "";
  };
  const l = [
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
  e.isName = c, e.getAllMatches = i, e.nameRegexp = s, e.DANGEROUS_PROPERTY_NAMES = l, e.criticalProperties = o;
})(pt);
const Pt = pt, An = {
  allowBooleanAttributes: !1,
  //A tag can have attributes without any value
  unpairedTags: []
};
kt.validate = function(e, t) {
  t = Object.assign({}, An, t);
  const n = [];
  let s = !1, r = !1;
  e[0] === "\uFEFF" && (e = e.substr(1));
  for (let i = 0; i < e.length; i++)
    if (e[i] === "<" && e[i + 1] === "?") {
      if (i += 2, i = Vt(e, i), i.err) return i;
    } else if (e[i] === "<") {
      let c = i;
      if (i++, e[i] === "!") {
        i = Ft(e, i);
        continue;
      } else {
        let l = !1;
        e[i] === "/" && (l = !0, i++);
        let o = "";
        for (; i < e.length && e[i] !== ">" && e[i] !== " " && e[i] !== "	" && e[i] !== `
` && e[i] !== "\r"; i++)
          o += e[i];
        if (o = o.trim(), o[o.length - 1] === "/" && (o = o.substring(0, o.length - 1), i--), !On(o)) {
          let E;
          return o.trim().length === 0 ? E = "Invalid space after '<'." : E = "Tag '" + o + "' is an invalid name.", y("InvalidTag", E, v(e, i));
        }
        const f = mn(e, i);
        if (f === !1)
          return y("InvalidAttr", "Attributes for '" + o + "' have open quote.", v(e, i));
        let u = f.value;
        if (i = f.index, u[u.length - 1] === "/") {
          const E = i - u.length;
          u = u.substring(0, u.length - 1);
          const h = xt(u, t);
          if (h === !0)
            s = !0;
          else
            return y(h.err.code, h.err.msg, v(e, E + h.err.line));
        } else if (l)
          if (f.tagClosed) {
            if (u.trim().length > 0)
              return y("InvalidTag", "Closing tag '" + o + "' can't have attributes or invalid starting.", v(e, c));
            if (n.length === 0)
              return y("InvalidTag", "Closing tag '" + o + "' has not been opened.", v(e, c));
            {
              const E = n.pop();
              if (o !== E.tagName) {
                let h = v(e, E.tagStartPos);
                return y(
                  "InvalidTag",
                  "Expected closing tag '" + E.tagName + "' (opened in line " + h.line + ", col " + h.col + ") instead of closing tag '" + o + "'.",
                  v(e, c)
                );
              }
              n.length == 0 && (r = !0);
            }
          } else return y("InvalidTag", "Closing tag '" + o + "' doesn't have proper closing.", v(e, i));
        else {
          const E = xt(u, t);
          if (E !== !0)
            return y(E.err.code, E.err.msg, v(e, i - u.length + E.err.line));
          if (r === !0)
            return y("InvalidXml", "Multiple possible root nodes found.", v(e, i));
          t.unpairedTags.indexOf(o) !== -1 || n.push({ tagName: o, tagStartPos: c }), s = !0;
        }
        for (i++; i < e.length; i++)
          if (e[i] === "<")
            if (e[i + 1] === "!") {
              i++, i = Ft(e, i);
              continue;
            } else if (e[i + 1] === "?") {
              if (i = Vt(e, ++i), i.err) return i;
            } else
              break;
          else if (e[i] === "&") {
            const E = Nn(e, i);
            if (E == -1)
              return y("InvalidChar", "char '&' is not expected.", v(e, i));
            i = E;
          } else if (r === !0 && !Dt(e[i]))
            return y("InvalidXml", "Extra text at the end", v(e, i));
        e[i] === "<" && i--;
      }
    } else {
      if (Dt(e[i]))
        continue;
      return y("InvalidChar", "char '" + e[i] + "' is not expected.", v(e, i));
    }
  if (s) {
    if (n.length == 1)
      return y("InvalidTag", "Unclosed tag '" + n[0].tagName + "'.", v(e, n[0].tagStartPos));
    if (n.length > 0)
      return y("InvalidXml", "Invalid '" + JSON.stringify(n.map((i) => i.tagName), null, 4).replace(/\r?\n/g, "") + "' found.", { line: 1, col: 1 });
  } else return y("InvalidXml", "Start tag expected.", 1);
  return !0;
};
function Dt(e) {
  return e === " " || e === "	" || e === `
` || e === "\r";
}
function Vt(e, t) {
  const n = t;
  for (; t < e.length; t++)
    if (e[t] == "?" || e[t] == " ") {
      const s = e.substr(n, t - n);
      if (t > 5 && s === "xml")
        return y("InvalidXml", "XML declaration allowed only at the start of the document.", v(e, t));
      if (e[t] == "?" && e[t + 1] == ">") {
        t++;
        break;
      } else
        continue;
    }
  return t;
}
function Ft(e, t) {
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
const Tn = '"', hn = "'";
function mn(e, t) {
  let n = "", s = "", r = !1;
  for (; t < e.length; t++) {
    if (e[t] === Tn || e[t] === hn)
      s === "" ? s = e[t] : s !== e[t] || (s = "");
    else if (e[t] === ">" && s === "") {
      r = !0;
      break;
    }
    n += e[t];
  }
  return s !== "" ? !1 : {
    value: n,
    index: t,
    tagClosed: r
  };
}
const gn = new RegExp(`(\\s*)([^\\s=]+)(\\s*=)?(\\s*(['"])(([\\s\\S])*?)\\5)?`, "g");
function xt(e, t) {
  const n = Pt.getAllMatches(e, gn), s = {};
  for (let r = 0; r < n.length; r++) {
    if (n[r][1].length === 0)
      return y("InvalidAttr", "Attribute '" + n[r][2] + "' has no space in starting.", ot(n[r]));
    if (n[r][3] !== void 0 && n[r][4] === void 0)
      return y("InvalidAttr", "Attribute '" + n[r][2] + "' is without value.", ot(n[r]));
    if (n[r][3] === void 0 && !t.allowBooleanAttributes)
      return y("InvalidAttr", "boolean attribute '" + n[r][2] + "' is not allowed.", ot(n[r]));
    const i = n[r][2];
    if (!Sn(i))
      return y("InvalidAttr", "Attribute '" + i + "' is an invalid name.", ot(n[r]));
    if (!s.hasOwnProperty(i))
      s[i] = 1;
    else
      return y("InvalidAttr", "Attribute '" + i + "' is repeated.", ot(n[r]));
  }
  return !0;
}
function In(e, t) {
  let n = /\d/;
  for (e[t] === "x" && (t++, n = /[\da-fA-F]/); t < e.length; t++) {
    if (e[t] === ";")
      return t;
    if (!e[t].match(n))
      break;
  }
  return -1;
}
function Nn(e, t) {
  if (t++, e[t] === ";")
    return -1;
  if (e[t] === "#")
    return t++, In(e, t);
  let n = 0;
  for (; t < e.length; t++, n++)
    if (!(e[t].match(/\w/) && n < 20)) {
      if (e[t] === ";")
        break;
      return -1;
    }
  return t;
}
function y(e, t, n) {
  return {
    err: {
      code: e,
      msg: t,
      line: n.line || n,
      col: n.col
    }
  };
}
function Sn(e) {
  return Pt.isName(e);
}
function On(e) {
  return Pt.isName(e);
}
function v(e, t) {
  const n = e.substring(0, t).split(/\r?\n/);
  return {
    line: n.length,
    // column number is last line's length + 1, because column numbering starts at 1:
    col: n[n.length - 1].length + 1
  };
}
function ot(e) {
  return e.startIndex + e[1].length;
}
var _t = {};
const { DANGEROUS_PROPERTY_NAMES: Xt, criticalProperties: Rn } = pt, qt = (e) => Xt.includes(e) ? "__" + e : e, zt = {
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
  onDangerousProperty: qt
};
function Cn(e, t) {
  if (typeof e != "string")
    return;
  const n = e.toLowerCase();
  if (Xt.some((s) => n === s.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
  if (Rn.some((s) => n === s.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
}
function Zt(e) {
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
  } : Zt(!0);
}
const Pn = function(e) {
  const t = Object.assign({}, zt, e), n = [
    { value: t.attributeNamePrefix, name: "attributeNamePrefix" },
    { value: t.attributesGroupName, name: "attributesGroupName" },
    { value: t.textNodeName, name: "textNodeName" },
    { value: t.cdataPropName, name: "cdataPropName" },
    { value: t.commentPropName, name: "commentPropName" }
  ];
  for (const { value: s, name: r } of n)
    s && Cn(s, r);
  return t.onDangerousProperty === null && (t.onDangerousProperty = qt), t.processEntities = Zt(t.processEntities), t;
};
_t.buildOptions = Pn;
_t.defaultOptions = zt;
class _n {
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
var yn = _n;
const Wt = pt;
let Ln = class {
  constructor(t) {
    this.suppressValidationErr = !t, this.options = t || {};
  }
  readDocType(t, n) {
    const s = /* @__PURE__ */ Object.create(null);
    let r = 0;
    if (t[n + 3] === "O" && t[n + 4] === "C" && t[n + 5] === "T" && t[n + 6] === "Y" && t[n + 7] === "P" && t[n + 8] === "E") {
      n = n + 9;
      let i = 1, c = !1, l = !1, o = "";
      for (; n < t.length; n++)
        if (t[n] === "<" && !l) {
          if (c && oe(t, "!ENTITY", n)) {
            n += 7;
            let f, u;
            if ([f, u, n] = this.readEntityExp(t, n + 1, this.suppressValidationErr), u.indexOf("&") === -1) {
              if (this.options.enabled !== !1 && this.options.maxEntityCount != null && r >= this.options.maxEntityCount)
                throw new Error(
                  `Entity count (${r + 1}) exceeds maximum allowed (${this.options.maxEntityCount})`
                );
              const E = f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
              s[f] = {
                regx: RegExp(`&${E};`, "g"),
                val: u
              }, r++;
            }
          } else if (c && oe(t, "!ELEMENT", n)) {
            n += 8;
            const { index: f } = this.readElementExp(t, n + 1);
            n = f;
          } else if (c && oe(t, "!ATTLIST", n))
            n += 8;
          else if (c && oe(t, "!NOTATION", n)) {
            n += 9;
            const { index: f } = this.readNotationExp(t, n + 1, this.suppressValidationErr);
            n = f;
          } else if (oe(t, "!--", n))
            l = !0;
          else
            throw new Error("Invalid DOCTYPE");
          i++, o = "";
        } else if (t[n] === ">") {
          if (l ? t[n - 1] === "-" && t[n - 2] === "-" && (l = !1, i--) : i--, i === 0)
            break;
        } else t[n] === "[" ? c = !0 : o += t[n];
      if (i !== 0)
        throw new Error("Unclosed DOCTYPE");
    } else
      throw new Error("Invalid Tag instead of DOCTYPE");
    return { entities: s, i: n };
  }
  readEntityExp(t, n) {
    n = Y(t, n);
    let s = "";
    for (; n < t.length && !/\s/.test(t[n]) && t[n] !== '"' && t[n] !== "'"; )
      s += t[n], n++;
    if (lt(s), n = Y(t, n), !this.suppressValidationErr) {
      if (t.substring(n, n + 6).toUpperCase() === "SYSTEM")
        throw new Error("External entities are not supported");
      if (t[n] === "%")
        throw new Error("Parameter entities are not supported");
    }
    let r = "";
    if ([n, r] = this.readIdentifierVal(t, n, "entity"), this.options.enabled !== !1 && this.options.maxEntitySize != null && r.length > this.options.maxEntitySize)
      throw new Error(
        `Entity "${s}" size (${r.length}) exceeds maximum allowed size (${this.options.maxEntitySize})`
      );
    return n--, [s, r, n];
  }
  readNotationExp(t, n) {
    n = Y(t, n);
    let s = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      s += t[n], n++;
    !this.suppressValidationErr && lt(s), n = Y(t, n);
    const r = t.substring(n, n + 6).toUpperCase();
    if (!this.suppressValidationErr && r !== "SYSTEM" && r !== "PUBLIC")
      throw new Error(`Expected SYSTEM or PUBLIC, found "${r}"`);
    n += r.length, n = Y(t, n);
    let i = null, c = null;
    if (r === "PUBLIC")
      [n, i] = this.readIdentifierVal(t, n, "publicIdentifier"), n = Y(t, n), (t[n] === '"' || t[n] === "'") && ([n, c] = this.readIdentifierVal(t, n, "systemIdentifier"));
    else if (r === "SYSTEM" && ([n, c] = this.readIdentifierVal(t, n, "systemIdentifier"), !this.suppressValidationErr && !c))
      throw new Error("Missing mandatory system identifier for SYSTEM notation");
    return { notationName: s, publicIdentifier: i, systemIdentifier: c, index: --n };
  }
  readIdentifierVal(t, n, s) {
    let r = "";
    const i = t[n];
    if (i !== '"' && i !== "'")
      throw new Error(`Expected quoted string, found "${i}"`);
    for (n++; n < t.length && t[n] !== i; )
      r += t[n], n++;
    if (t[n] !== i)
      throw new Error(`Unterminated ${s} value`);
    return n++, [n, r];
  }
  readElementExp(t, n) {
    n = Y(t, n);
    let s = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      s += t[n], n++;
    if (!this.suppressValidationErr && !Wt.isName(s))
      throw new Error(`Invalid element name: "${s}"`);
    n = Y(t, n);
    let r = "";
    if (t[n] === "E" && oe(t, "MPTY", n))
      n += 4;
    else if (t[n] === "A" && oe(t, "NY", n))
      n += 2;
    else if (t[n] === "(") {
      for (n++; n < t.length && t[n] !== ")"; )
        r += t[n], n++;
      if (t[n] !== ")")
        throw new Error("Unterminated content model");
    } else if (!this.suppressValidationErr)
      throw new Error(`Invalid Element Expression, found "${t[n]}"`);
    return {
      elementName: s,
      contentModel: r.trim(),
      index: n
    };
  }
  readAttlistExp(t, n) {
    n = Y(t, n);
    let s = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      s += t[n], n++;
    lt(s), n = Y(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      r += t[n], n++;
    if (!lt(r))
      throw new Error(`Invalid attribute name: "${r}"`);
    n = Y(t, n);
    let i = "";
    if (t.substring(n, n + 8).toUpperCase() === "NOTATION") {
      if (i = "NOTATION", n += 8, n = Y(t, n), t[n] !== "(")
        throw new Error(`Expected '(', found "${t[n]}"`);
      n++;
      let l = [];
      for (; n < t.length && t[n] !== ")"; ) {
        let o = "";
        for (; n < t.length && t[n] !== "|" && t[n] !== ")"; )
          o += t[n], n++;
        if (o = o.trim(), !lt(o))
          throw new Error(`Invalid notation name: "${o}"`);
        l.push(o), t[n] === "|" && (n++, n = Y(t, n));
      }
      if (t[n] !== ")")
        throw new Error("Unterminated list of notations");
      n++, i += " (" + l.join("|") + ")";
    } else {
      for (; n < t.length && !/\s/.test(t[n]); )
        i += t[n], n++;
      const l = ["CDATA", "ID", "IDREF", "IDREFS", "ENTITY", "ENTITIES", "NMTOKEN", "NMTOKENS"];
      if (!this.suppressValidationErr && !l.includes(i.toUpperCase()))
        throw new Error(`Invalid attribute type: "${i}"`);
    }
    n = Y(t, n);
    let c = "";
    return t.substring(n, n + 8).toUpperCase() === "#REQUIRED" ? (c = "#REQUIRED", n += 8) : t.substring(n, n + 7).toUpperCase() === "#IMPLIED" ? (c = "#IMPLIED", n += 7) : [n, c] = this.readIdentifierVal(t, n, "ATTLIST"), {
      elementName: s,
      attributeName: r,
      attributeType: i,
      defaultValue: c,
      index: n
    };
  }
};
const Y = (e, t) => {
  for (; t < e.length && /\s/.test(e[t]); )
    t++;
  return t;
};
function oe(e, t, n) {
  for (let s = 0; s < t.length; s++)
    if (t[s] !== e[n + s + 1]) return !1;
  return !0;
}
function lt(e) {
  if (Wt.isName(e))
    return e;
  throw new Error(`Invalid entity name ${e}`);
}
var bn = Ln;
const wn = /^[-+]?0x[a-fA-F0-9]+$/, Mn = /^([\-\+])?(0*)([0-9]*(\.[0-9]*)?)$/, Un = {
  hex: !0,
  // oct: false,
  leadingZeros: !0,
  decimalPoint: ".",
  eNotation: !0
  //skipLike: /regex/
};
function $n(e, t = {}) {
  if (t = Object.assign({}, Un, t), !e || typeof e != "string") return e;
  let n = e.trim();
  if (t.skipLike !== void 0 && t.skipLike.test(n)) return e;
  if (e === "0") return 0;
  if (t.hex && wn.test(n))
    return Vn(n, 16);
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
    const s = Mn.exec(n);
    if (s) {
      const r = s[1], i = s[2];
      let c = Dn(s[3]);
      if (!t.leadingZeros && i.length > 0 && r && n[2] !== ".") return e;
      if (!t.leadingZeros && i.length > 0 && !r && n[1] !== ".") return e;
      if (t.leadingZeros && i === e) return 0;
      {
        const l = Number(n), o = "" + l;
        return o.search(/[eE]/) !== -1 ? t.eNotation ? l : e : n.indexOf(".") !== -1 ? o === "0" && c === "" || o === c || r && o === "-" + c ? l : e : i ? c === o || r + c === o ? l : e : n === o || n === r + o ? l : e;
      }
    } else
      return e;
  }
}
function Dn(e) {
  return e && e.indexOf(".") !== -1 && (e = e.replace(/0+$/, ""), e === "." ? e = "0" : e[0] === "." ? e = "0" + e : e[e.length - 1] === "." && (e = e.substr(0, e.length - 1))), e;
}
function Vn(e, t) {
  if (parseInt) return parseInt(e, t);
  if (Number.parseInt) return Number.parseInt(e, t);
  if (window && window.parseInt) return window.parseInt(e, t);
  throw new Error("parseInt, Number.parseInt, window.parseInt are not supported");
}
var Fn = $n;
function xn(e) {
  return typeof e == "function" ? e : Array.isArray(e) ? (t) => {
    for (const n of e)
      if (typeof n == "string" && t === n || n instanceof RegExp && n.test(t))
        return !0;
  } : () => !1;
}
var vn = xn;
const Et = pt, ce = yn, Yn = bn, jn = Fn, Bn = vn;
let Gn = class {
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
      num_dec: { regex: /&#([0-9]{1,7});/g, val: (n, s) => vt(s, 10, "&#") },
      num_hex: { regex: /&#x([0-9a-fA-F]{1,6});/g, val: (n, s) => vt(s, 16, "&#x") }
    }, this.addExternalEntities = Hn, this.parseXml = Zn, this.parseTextData = kn, this.resolveNameSpace = Xn, this.buildAttributesMap = zn, this.isItStopNode = Kn, this.replaceEntitiesValue = Qn, this.readStopNodeData = ts, this.saveTextToParentTag = Jn, this.addChild = Wn, this.ignoreAttributesFn = Bn(this.options.ignoreAttributes), this.entityExpansionCount = 0, this.currentExpandedLength = 0, this.options.stopNodes && this.options.stopNodes.length > 0) {
      this.stopNodesExact = /* @__PURE__ */ new Set(), this.stopNodesWildcard = /* @__PURE__ */ new Set();
      for (let n = 0; n < this.options.stopNodes.length; n++) {
        const s = this.options.stopNodes[n];
        typeof s == "string" && (s.startsWith("*.") ? this.stopNodesWildcard.add(s.substring(2)) : this.stopNodesExact.add(s));
      }
    }
  }
};
function Hn(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const s = t[n], r = s.replace(/[.\-+*:]/g, "\\.");
    this.lastEntities[s] = {
      regex: new RegExp("&" + r + ";", "g"),
      val: e[s]
    };
  }
}
function kn(e, t, n, s, r, i, c) {
  if (e !== void 0 && (this.options.trimValues && !s && (e = e.trim()), e.length > 0)) {
    c || (e = this.replaceEntitiesValue(e, t, n));
    const l = this.options.tagValueProcessor(t, e, n, r, i);
    return l == null ? e : typeof l != typeof e || l !== e ? l : this.options.trimValues ? Ot(e, this.options.parseTagValue, this.options.numberParseOptions) : e.trim() === e ? Ot(e, this.options.parseTagValue, this.options.numberParseOptions) : e;
  }
}
function Xn(e) {
  if (this.options.removeNSPrefix) {
    const t = e.split(":"), n = e.charAt(0) === "/" ? "/" : "";
    if (t[0] === "xmlns")
      return "";
    t.length === 2 && (e = n + t[1]);
  }
  return e;
}
const qn = new RegExp(`([^\\s=]+)\\s*(=\\s*(['"])([\\s\\S]*?)\\3)?`, "gm");
function zn(e, t, n) {
  if (this.options.ignoreAttributes !== !0 && typeof e == "string") {
    const s = Et.getAllMatches(e, qn), r = s.length, i = {};
    for (let c = 0; c < r; c++) {
      const l = this.resolveNameSpace(s[c][1]);
      if (this.ignoreAttributesFn(l, t))
        continue;
      let o = s[c][4], f = this.options.attributeNamePrefix + l;
      if (l.length)
        if (this.options.transformAttributeName && (f = this.options.transformAttributeName(f)), f = ns(f, this.options), o !== void 0) {
          this.options.trimValues && (o = o.trim()), o = this.replaceEntitiesValue(o, n, t);
          const u = this.options.attributeValueProcessor(l, o, t);
          u == null ? i[f] = o : typeof u != typeof o || u !== o ? i[f] = u : i[f] = Ot(
            o,
            this.options.parseAttributeValue,
            this.options.numberParseOptions
          );
        } else this.options.allowBooleanAttributes && (i[f] = !0);
    }
    if (!Object.keys(i).length)
      return;
    if (this.options.attributesGroupName) {
      const c = {};
      return c[this.options.attributesGroupName] = i, c;
    }
    return i;
  }
}
const Zn = function(e) {
  e = e.replace(/\r\n?/g, `
`);
  const t = new ce("!xml");
  let n = t, s = "", r = "";
  this.entityExpansionCount = 0, this.currentExpandedLength = 0;
  const i = new Yn(this.options.processEntities);
  for (let c = 0; c < e.length; c++)
    if (e[c] === "<")
      if (e[c + 1] === "/") {
        const o = le(e, ">", c, "Closing Tag is not closed.");
        let f = e.substring(c + 2, o).trim();
        if (this.options.removeNSPrefix) {
          const h = f.indexOf(":");
          h !== -1 && (f = f.substr(h + 1));
        }
        this.options.transformTagName && (f = this.options.transformTagName(f)), n && (s = this.saveTextToParentTag(s, n, r));
        const u = r.substring(r.lastIndexOf(".") + 1);
        if (f && this.options.unpairedTags.indexOf(f) !== -1)
          throw new Error(`Unpaired tag can not be used as closing tag: </${f}>`);
        let E = 0;
        u && this.options.unpairedTags.indexOf(u) !== -1 ? (E = r.lastIndexOf(".", r.lastIndexOf(".") - 1), this.tagsNodeStack.pop()) : E = r.lastIndexOf("."), r = r.substring(0, E), n = this.tagsNodeStack.pop(), s = "", c = o;
      } else if (e[c + 1] === "?") {
        let o = St(e, c, !1, "?>");
        if (!o) throw new Error("Pi Tag is not closed.");
        if (s = this.saveTextToParentTag(s, n, r), !(this.options.ignoreDeclaration && o.tagName === "?xml" || this.options.ignorePiTags)) {
          const f = new ce(o.tagName);
          f.add(this.options.textNodeName, ""), o.tagName !== o.tagExp && o.attrExpPresent && (f[":@"] = this.buildAttributesMap(o.tagExp, r, o.tagName)), this.addChild(n, f, r, c);
        }
        c = o.closeIndex + 1;
      } else if (e.substr(c + 1, 3) === "!--") {
        const o = le(e, "-->", c + 4, "Comment is not closed.");
        if (this.options.commentPropName) {
          const f = e.substring(c + 4, o - 2);
          s = this.saveTextToParentTag(s, n, r), n.add(this.options.commentPropName, [{ [this.options.textNodeName]: f }]);
        }
        c = o;
      } else if (e.substr(c + 1, 2) === "!D") {
        const o = i.readDocType(e, c);
        this.docTypeEntities = o.entities, c = o.i;
      } else if (e.substr(c + 1, 2) === "![") {
        const o = le(e, "]]>", c, "CDATA is not closed.") - 2, f = e.substring(c + 9, o);
        s = this.saveTextToParentTag(s, n, r);
        let u = this.parseTextData(f, n.tagname, r, !0, !1, !0, !0);
        u == null && (u = ""), this.options.cdataPropName ? n.add(this.options.cdataPropName, [{ [this.options.textNodeName]: f }]) : n.add(this.options.textNodeName, u), c = o + 2;
      } else {
        let o = St(e, c, this.options.removeNSPrefix), f = o.tagName;
        const u = o.rawTagName;
        let E = o.tagExp, h = o.attrExpPresent, _ = o.closeIndex;
        if (this.options.transformTagName) {
          const m = this.options.transformTagName(f);
          E === f && (E = m), f = m;
        }
        if (this.options.strictReservedNames && (f === this.options.commentPropName || f === this.options.cdataPropName || f === this.options.textNodeName || f === this.options.attributesGroupName))
          throw new Error(`Invalid tag name: ${f}`);
        n && s && n.tagname !== "!xml" && (s = this.saveTextToParentTag(s, n, r, !1));
        const O = n;
        O && this.options.unpairedTags.indexOf(O.tagname) !== -1 && (n = this.tagsNodeStack.pop(), r = r.substring(0, r.lastIndexOf("."))), f !== t.tagname && (r += r ? "." + f : f);
        const L = c;
        if (this.isItStopNode(this.stopNodesExact, this.stopNodesWildcard, r, f)) {
          let m = "";
          if (E.length > 0 && E.lastIndexOf("/") === E.length - 1)
            f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), r = r.substr(0, r.length - 1), E = f) : E = E.substr(0, E.length - 1), c = o.closeIndex;
          else if (this.options.unpairedTags.indexOf(f) !== -1)
            c = o.closeIndex;
          else {
            const V = this.readStopNodeData(e, u, _ + 1);
            if (!V) throw new Error(`Unexpected end of ${u}`);
            c = V.i, m = V.tagContent;
          }
          const b = new ce(f);
          f !== E && h && (b[":@"] = this.buildAttributesMap(E, r, f)), m && (m = this.parseTextData(m, f, r, !0, h, !0, !0)), r = r.substr(0, r.lastIndexOf(".")), b.add(this.options.textNodeName, m), this.addChild(n, b, r, L);
        } else {
          if (E.length > 0 && E.lastIndexOf("/") === E.length - 1) {
            if (f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), r = r.substr(0, r.length - 1), E = f) : E = E.substr(0, E.length - 1), this.options.transformTagName) {
              const b = this.options.transformTagName(f);
              E === f && (E = b), f = b;
            }
            const m = new ce(f);
            f !== E && h && (m[":@"] = this.buildAttributesMap(E, r, f)), this.addChild(n, m, r, L), r = r.substr(0, r.lastIndexOf("."));
          } else if (this.options.unpairedTags.indexOf(f) !== -1) {
            const m = new ce(f);
            f !== E && h && (m[":@"] = this.buildAttributesMap(E, r)), this.addChild(n, m, r, L), r = r.substr(0, r.lastIndexOf(".")), c = o.closeIndex;
            continue;
          } else {
            const m = new ce(f);
            if (this.tagsNodeStack.length > this.options.maxNestedTags)
              throw new Error("Maximum nested tags exceeded");
            this.tagsNodeStack.push(n), f !== E && h && (m[":@"] = this.buildAttributesMap(E, r, f)), this.addChild(n, m, r), n = m;
          }
          s = "", c = _;
        }
      }
    else
      s += e[c];
  return t.child;
};
function Wn(e, t, n, s) {
  this.options.captureMetaData || (s = void 0);
  const r = this.options.updateTag(t.tagname, n, t[":@"]);
  r === !1 || (typeof r == "string" && (t.tagname = r), e.addChild(t, s));
}
const Qn = function(e, t, n) {
  if (e.indexOf("&") === -1)
    return e;
  const s = this.options.processEntities;
  if (!s.enabled || s.allowedTags && !s.allowedTags.includes(t) || s.tagFilter && !s.tagFilter(t, n))
    return e;
  for (let r in this.docTypeEntities) {
    const i = this.docTypeEntities[r], c = e.match(i.regx);
    if (c) {
      if (this.entityExpansionCount += c.length, s.maxTotalExpansions && this.entityExpansionCount > s.maxTotalExpansions)
        throw new Error(
          `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${s.maxTotalExpansions}`
        );
      const l = e.length;
      if (e = e.replace(i.regx, i.val), s.maxExpandedLength && (this.currentExpandedLength += e.length - l, this.currentExpandedLength > s.maxExpandedLength))
        throw new Error(
          `Total expanded content size exceeded: ${this.currentExpandedLength} > ${s.maxExpandedLength}`
        );
    }
  }
  if (e.indexOf("&") === -1) return e;
  for (const r of Object.keys(this.lastEntities)) {
    const i = this.lastEntities[r], c = e.match(i.regex);
    if (c && (this.entityExpansionCount += c.length, s.maxTotalExpansions && this.entityExpansionCount > s.maxTotalExpansions))
      throw new Error(
        `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${s.maxTotalExpansions}`
      );
    e = e.replace(i.regex, i.val);
  }
  if (e.indexOf("&") === -1) return e;
  if (this.options.htmlEntities)
    for (const r of Object.keys(this.htmlEntities)) {
      const i = this.htmlEntities[r], c = e.match(i.regex);
      if (c && (this.entityExpansionCount += c.length, s.maxTotalExpansions && this.entityExpansionCount > s.maxTotalExpansions))
        throw new Error(
          `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${s.maxTotalExpansions}`
        );
      e = e.replace(i.regex, i.val);
    }
  return e = e.replace(this.ampEntity.regex, this.ampEntity.val), e;
};
function Jn(e, t, n, s) {
  return e && (s === void 0 && (s = t.child.length === 0), e = this.parseTextData(
    e,
    t.tagname,
    n,
    !1,
    t[":@"] ? Object.keys(t[":@"]).length !== 0 : !1,
    s
  ), e !== void 0 && e !== "" && t.add(this.options.textNodeName, e), e = ""), e;
}
function Kn(e, t, n, s) {
  return !!(t && t.has(s) || e && e.has(n));
}
function es(e, t, n = ">") {
  let s, r = "";
  for (let i = t; i < e.length; i++) {
    let c = e[i];
    if (s)
      c === s && (s = "");
    else if (c === '"' || c === "'")
      s = c;
    else if (c === n[0])
      if (n[1]) {
        if (e[i + 1] === n[1])
          return {
            data: r,
            index: i
          };
      } else
        return {
          data: r,
          index: i
        };
    else c === "	" && (c = " ");
    r += c;
  }
}
function le(e, t, n, s) {
  const r = e.indexOf(t, n);
  if (r === -1)
    throw new Error(s);
  return r + t.length - 1;
}
function St(e, t, n, s = ">") {
  const r = es(e, t + 1, s);
  if (!r) return;
  let i = r.data;
  const c = r.index, l = i.search(/\s/);
  let o = i, f = !0;
  l !== -1 && (o = i.substring(0, l), i = i.substring(l + 1).trimStart());
  const u = o;
  if (n) {
    const E = o.indexOf(":");
    E !== -1 && (o = o.substr(E + 1), f = o !== r.data.substr(E + 1));
  }
  return {
    tagName: o,
    tagExp: i,
    closeIndex: c,
    attrExpPresent: f,
    rawTagName: u
  };
}
function ts(e, t, n) {
  const s = n;
  let r = 1;
  for (; n < e.length; n++)
    if (e[n] === "<")
      if (e[n + 1] === "/") {
        const i = le(e, ">", n, `${t} is not closed`);
        if (e.substring(n + 2, i).trim() === t && (r--, r === 0))
          return {
            tagContent: e.substring(s, n),
            i
          };
        n = i;
      } else if (e[n + 1] === "?")
        n = le(e, "?>", n + 1, "StopNode is not closed.");
      else if (e.substr(n + 1, 3) === "!--")
        n = le(e, "-->", n + 3, "StopNode is not closed.");
      else if (e.substr(n + 1, 2) === "![")
        n = le(e, "]]>", n, "StopNode is not closed.") - 2;
      else {
        const i = St(e, n, ">");
        i && ((i && i.tagName) === t && i.tagExp[i.tagExp.length - 1] !== "/" && r++, n = i.closeIndex);
      }
}
function Ot(e, t, n) {
  if (t && typeof e == "string") {
    const s = e.trim();
    return s === "true" ? !0 : s === "false" ? !1 : jn(e, n);
  } else
    return Et.isExist(e) ? e : "";
}
function vt(e, t, n) {
  const s = Number.parseInt(e, t);
  return s >= 0 && s <= 1114111 ? String.fromCodePoint(s) : n + e + ";";
}
function ns(e, t) {
  if (Et.criticalProperties.includes(e))
    throw new Error(`[SECURITY] Invalid name: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`);
  return Et.DANGEROUS_PROPERTY_NAMES.includes(e) ? t.onDangerousProperty(e) : e;
}
var ss = Gn, Qt = {};
function rs(e, t) {
  return Jt(e, t);
}
function Jt(e, t, n) {
  let s;
  const r = {};
  for (let i = 0; i < e.length; i++) {
    const c = e[i], l = is(c);
    let o = "";
    if (n === void 0 ? o = l : o = n + "." + l, l === t.textNodeName)
      s === void 0 ? s = c[l] : s += "" + c[l];
    else {
      if (l === void 0)
        continue;
      if (c[l]) {
        let f = Jt(c[l], t, o);
        const u = ls(f, t);
        c[":@"] ? os(f, c[":@"], o, t) : Object.keys(f).length === 1 && f[t.textNodeName] !== void 0 && !t.alwaysCreateTextNode ? f = f[t.textNodeName] : Object.keys(f).length === 0 && (t.alwaysCreateTextNode ? f[t.textNodeName] = "" : f = ""), r[l] !== void 0 && r.hasOwnProperty(l) ? (Array.isArray(r[l]) || (r[l] = [r[l]]), r[l].push(f)) : t.isArray(l, o, u) ? r[l] = [f] : r[l] = f;
      }
    }
  }
  return typeof s == "string" ? s.length > 0 && (r[t.textNodeName] = s) : s !== void 0 && (r[t.textNodeName] = s), r;
}
function is(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const s = t[n];
    if (s !== ":@") return s;
  }
}
function os(e, t, n, s) {
  if (t) {
    const r = Object.keys(t), i = r.length;
    for (let c = 0; c < i; c++) {
      const l = r[c];
      s.isArray(l, n + "." + l, !0, !0) ? e[l] = [t[l]] : e[l] = t[l];
    }
  }
}
function ls(e, t) {
  const { textNodeName: n } = t, s = Object.keys(e).length;
  return !!(s === 0 || s === 1 && (e[n] || typeof e[n] == "boolean" || e[n] === 0));
}
Qt.prettify = rs;
const { buildOptions: cs } = _t, us = ss, { prettify: fs } = Qt, ps = kt;
let as = class {
  constructor(t) {
    this.externalEntities = {}, this.options = cs(t);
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
      const i = ps.validate(t, n);
      if (i !== !0)
        throw Error(`${i.err.msg}:${i.err.line}:${i.err.col}`);
    }
    const s = new us(this.options);
    s.addExternalEntities(this.externalEntities);
    const r = s.parseXml(t);
    return this.options.preserveOrder || r === void 0 ? r : fs(r, this.options);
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
var Es = as;
const ds = Es;
var As = {
  XMLParser: ds
};
function pe(e, t = {}) {
  const n = t.debug === !0, s = t.silent === !0, r = `[uad-js:${e}]`;
  return {
    /** High-level lifecycle milestone. Always shown unless silent. */
    info(...i) {
      s || console.log(r, ...i);
    },
    /** Field-by-field detail. Only with `options.debug === true`. */
    debug(...i) {
      !s && n && console.log(r, ...i);
    },
    /** Recoverable problem worth a warning. */
    warn(...i) {
      s || console.warn(r, ...i);
    }
  };
}
const Ts = pe("codec"), fe = "#text", Yt = ":@", jt = "#comment", hs = "?xml", Kt = '<?xml version="1.0" encoding="UTF-8"?>', en = "@@UADJS_B64_", ms = "@@", gs = /^([^[\]]+)(?:\[(\d+)\])?$/;
function X(e, t = {}, n = "", s = []) {
  return { name: e, attrs: { ...t }, text: n, children: s };
}
function tn(e) {
  const t = [];
  let n = "";
  for (const s of e) {
    if (s === null || typeof s != "object") continue;
    if (s[fe] !== void 0) {
      const c = s[fe];
      typeof c == "string" ? n += c : c && c[fe] !== void 0 && (n += String(c[fe]));
      continue;
    }
    if (s[jt] !== void 0 || s[hs] !== void 0) continue;
    const r = Object.keys(s).find((c) => c !== Yt && c !== fe && c !== jt);
    if (!r) continue;
    const i = tn(s[r] || []);
    t.push(X(r, s[Yt] || {}, i.text, i.elements));
  }
  return { elements: t, text: n };
}
function nn(e) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error("uad.js: XML input must be a non-empty string.");
  const n = new As.XMLParser({
    preserveOrder: !0,
    ignoreAttributes: !1,
    attributeNamePrefix: "",
    textNodeName: fe,
    trimValues: !0,
    parseTagValue: !1,
    parseAttributeValue: !1,
    processEntities: !0,
    allowBooleanAttributes: !0
  }).parse(e), r = tn(n).elements[0];
  if (!r) throw new Error("uad.js: malformed payload, no root element found.");
  return { declaration: Kt, root: r };
}
const Is = { "&": "&amp;", "<": "&lt;", ">": "&gt;" }, Ns = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
function Ss(e) {
  return String(e).replace(/[&<>]/g, (t) => Is[t]);
}
function Os(e) {
  return String(e).replace(/[&<>"]/g, (t) => Ns[t]);
}
function gt(e) {
  const t = Object.entries(e.attrs || {}).filter(([, n]) => n != null && n !== "").map(([n, s]) => ` ${n}="${Os(s)}"`).join("");
  return `<${e.name}${t}`;
}
function sn(e, t, n, s) {
  const r = s.repeat(t);
  if (e.children && e.children.length > 0) {
    n.push(`${r}${gt(e)}>`);
    for (const c of e.children) sn(c, t + 1, n, s);
    n.push(`${r}</${e.name}>`);
    return;
  }
  const i = e.text === void 0 || e.text === null ? "" : String(e.text).trim();
  if (i === "") {
    n.push(`${r}${gt(e)}/>`);
    return;
  }
  n.push(`${r}${gt(e)}>${Ss(i)}</${e.name}>`);
}
function rn(e, t = {}) {
  const n = t.declaration === void 0 ? Kt : t.declaration, s = t.pretty !== !1, r = [];
  return n && r.push(n), sn(e, 0, r, s ? "  " : ""), s ? `${r.join(`
`)}
` : r.join("");
}
function yt(e) {
  return e && e.children || [];
}
function B(e, t) {
  return !e || !e.children ? null : e.children.find((n) => n.name === t) || null;
}
function Bt(e, t) {
  return !e || !e.children ? [] : e.children.filter((n) => n.name === t);
}
function te(e, t) {
  if (!e) return null;
  if (e.name === t) return e;
  for (const n of yt(e)) {
    const s = te(n, t);
    if (s) return s;
  }
  return null;
}
function Rt(e, t, n = []) {
  if (!e) return n;
  for (const s of yt(e))
    s.name === t && n.push(s), Rt(s, t, n);
  return n;
}
function ft(e, t, n = []) {
  for (const s of yt(e))
    t(s) && n.push(s), ft(s, t, n);
  return n;
}
function ht(e) {
  return e ? (e.text === void 0 || e.text === null ? "" : String(e.text)).trim() : "";
}
function D(e, t) {
  return ht(B(e, t));
}
function k(e, t, n = "") {
  if (!e || !e.attrs) return n;
  const s = e.attrs[t];
  return s == null ? n : String(s);
}
function Rs(e, t) {
  return e.text = t == null ? "" : String(t), e;
}
function Cs(e, t) {
  const n = gs.exec(t);
  return n ? { name: n[1], index: n[2] === void 0 ? 0 : Number(n[2]) } : null;
}
function Ps(e, t) {
  const n = Cs(e, t);
  if (!n) return null;
  const s = e.children.filter((r) => r.name === n.name);
  for (; s.length <= n.index; ) {
    const r = X(n.name);
    e.children.push(r), s.push(r);
  }
  return s[n.index];
}
function Lt(e) {
  const t = e.lastIndexOf("@");
  return t === -1 ? { segments: e.split("/").filter(Boolean), attribute: null } : { segments: e.slice(0, t).split("/").filter(Boolean), attribute: e.slice(t + 1) };
}
function a(e, t, n) {
  if (n == null || String(n).trim() === "") return !1;
  const { segments: s, attribute: r } = Lt(t);
  let i = e;
  for (const c of s)
    if (i = Ps(i, c), !i) return !1;
  return r ? i.attrs[r] = String(n) : Rs(i, n), !0;
}
function _s(e, t) {
  const n = Math.max(0, t - 400), r = [...e.slice(n, t).matchAll(/<MIMETypeIdentifier>\s*([^<]+?)\s*<\/MIMETypeIdentifier>/g)];
  return r.length ? r[r.length - 1][1] : "";
}
function on(e, t = {}) {
  const n = t.minBase64Length ?? 512, s = [], r = e.replace(/>([A-Za-z0-9+/=\s]{64,})</g, (i, c, l) => {
    if (c.includes(" ")) return i;
    const o = c.replace(/\s+/g, "");
    if (o.length < n || o.length % 4 !== 0) return i;
    const f = (/([A-Za-z_][\w.:-]*)[^<>]*>\s*$/.exec(e.slice(Math.max(0, l - 200), l + 1)) || [])[1] || "";
    if (!(/[+/=]/.test(o) || /(Data|Document|Image|File|Base64|Embedded|Object)/i.test(f))) return i;
    const E = s.length, h = `${en}${E}${ms}`;
    return s.push({
      id: `attachment-${E + 1}`,
      placeholder: h,
      mimeType: _s(e, l),
      length: o.length,
      base64: o
    }), `>${h}<`;
  });
  return s.length && Ts.info(`extracted ${s.length} base64 attachment(s) from XML`), { xml: r, attachments: s };
}
function Gt(e, t) {
  const n = e.children.filter((s) => s.name === t.name);
  return n.length > 1 ? `${t.name}[${n.indexOf(t)}]` : t.name;
}
function ln(e, t, n = {}) {
  const s = n.format || "", r = n.consumedAttributes || null, i = n.excludeAttribute || ((o) => o === "xmlns" || o.startsWith("xmlns:") || o.startsWith("xlink:")), c = [], l = (o, f) => {
    if (!t.has(o)) {
      const u = r ? r.get(o) : null;
      for (const [E, h] of Object.entries(o.attrs || {}))
        i(E) || u && u.has(E) || c.push({ path: `${f}@${E}`, label: E, value: String(h), format: s });
    }
    if (o.children.length === 0) {
      const u = ht(o);
      u && !t.has(o) && c.push({ path: f, label: o.name, value: u, format: s });
      return;
    }
    for (const u of o.children) l(u, `${f}/${Gt(o, u)}`);
  };
  for (const o of e.children) l(o, Gt(e, o));
  return c;
}
function cn(e, t = []) {
  if (!t || t.length === 0) return e;
  let n = e;
  for (const s of t)
    !s || !s.placeholder || (n = n.split(s.placeholder).join(s.base64));
  return n;
}
const Ht = 120;
function un(e) {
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
  return t = t.replace(/\s+/g, " ").trim(), t.length > Ht ? `${t.slice(0, Ht)}…` : t;
}
function mt(e = {}) {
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
function Ct(e, { sourcePath: t, reason: n = "No target representation", value: s }) {
  return e.dropped.push({ sourcePath: t, reason: n, valuePreview: un(s) }), e;
}
function fn(e, { sourcePaths: t, targetPath: n, strategy: s = "addendum", note: r = "" }) {
  return e.combined.push({ sourcePaths: [].concat(t), targetPath: n, strategy: s, note: r }), e;
}
function dt(e, { targetPath: t, severity: n = "warn" }) {
  return e.missing.push({ targetPath: t, severity: n }), e;
}
function At(e, t) {
  return e.notes.push(String(t)), e;
}
function pn(e) {
  const t = e.sourceFormat ? `UAD ${e.sourceFormat}` : "UAD source", n = e.targetFormat ? `UAD ${e.targetFormat}` : "UAD target", s = e.formType ? ` (${e.formType})` : "";
  return e.message = `Converted ${t} -> ${n}${s}: ${e.dropped.length} dropped, ${e.combined.length} combined/spilled to addendum, ${e.missing.length} missing.`, e;
}
function ys(e) {
  return e == null ? !0 : typeof e == "string" ? e.trim() === "" : Array.isArray(e) ? e.length === 0 : !1;
}
const Ls = 2e3;
function bs(e, t) {
  if (ys(t)) return !0;
  const n = String(t);
  if (n.includes(en) || n.length > Ls) return !0;
  const s = String(e).toLowerCase();
  return !!(s.includes("xlink") || s.endsWith("mismoversionid") || s.endsWith(".base64") || s.endsWith(".placeholder") || s.endsWith(".mimetype"));
}
function ws(e) {
  return (String(e).split(".").pop() || String(e)).replace(/\[\d+\]/g, "").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (s) => s.toUpperCase());
}
function an(e) {
  return e.filter((t) => !bs(t.path, t.value)).map((t) => `${ws(t.path)}: ${un(t.value)}`).join(`
`);
}
const ee = {
  formType: "1004",
  formTypeCode: "FNM1004",
  reportContentName: "Uniform Residential Appraisal Report",
  addendumType: "AdditionalFeatures",
  addendumCommentPath: "PROPERTY/PROPERTY_ANALYSIS@_Comment"
}, Tt = "COMPARISON_DETAIL_EXTENSION/COMPARISON_DETAIL_EXTENSION_SECTION/COMPARISON_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_DETAIL", A = {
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
}, Ms = {
  Over75: "Over75Percent",
  "25To75": "25To75Percent",
  Under25: "Under25Percent"
}, Us = {
  Over75Percent: "Over75",
  "25To75Percent": "25To75",
  Under25Percent: "Under25"
};
function $s(e) {
  return e !== "PrimaryDwelling";
}
function Ds(e) {
  if (e == null || String(e).trim() === "") return null;
  const t = String(e).trim(), [n, s] = t.split("."), r = Number(n) || 0, i = s && s[0] !== "0" ? 1 : 0;
  return r + i * 0.5;
}
function Vs(e) {
  const t = Number(e);
  if (!Number.isFinite(t)) return "";
  const n = Math.floor(t);
  return (t - n >= 0.5 ? 1 : 0) ? `${n}.1` : String(n);
}
function Fs(e) {
  const t = /^(\d{4})-(\d{2})/.exec(String(e || "").trim());
  return t ? `${t[2]}/${t[1].slice(2)}` : "";
}
function xs(e) {
  const t = /^(\d{2})\/(\d{2}|\d{4})$/.exec(String(e || "").trim());
  return t ? `${t[2].length === 2 ? `20${t[2]}` : t[2]}-${t[1]}` : "";
}
const vs = "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION";
function Ys() {
  return X("VALUATION_RESPONSE");
}
function N(e, t) {
  const n = t.split("/").filter(Boolean);
  let s = e;
  for (const r of n) {
    const i = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(r);
    if (!i) return s;
    const c = i[2] === void 0 ? 0 : Number(i[2]), l = s.children.filter((o) => o.name === i[1]);
    for (; l.length <= c; ) {
      const o = X(i[1]);
      s.children.push(o), l.push(o);
    }
    s = l[c];
  }
  return s;
}
function H(e, t, n) {
  n == null || n === "" || a(e, t, String(n));
}
function js(e) {
  var l, o, f;
  const t = [], n = Array.isArray((l = e == null ? void 0 : e.improvements) == null ? void 0 : l.structures) ? e.improvements.structures : [], s = n.filter(
    (u) => $s((u == null ? void 0 : u.structureType) || "PrimaryDwelling")
  );
  s.length && t.push({
    sourcePaths: s.map(
      (u) => `improvements.structures[${n.indexOf(u)}]`
    ),
    note: `${s.length} structure(s) have no UAD 2.6 data point (ADU, detached garage) and were appended to the addendum`,
    entries: s.flatMap((u) => [
      { path: "improvements.structures.structureType", value: u == null ? void 0 : u.structureType },
      { path: "improvements.structures.yearBuilt", value: u == null ? void 0 : u.yearBuilt },
      { path: "improvements.structures.glaSqFt", value: u == null ? void 0 : u.glaSqFt },
      { path: "improvements.structures.bedrooms", value: u == null ? void 0 : u.bedrooms },
      { path: "improvements.structures.bathrooms", value: u == null ? void 0 : u.bathrooms },
      { path: "improvements.structures.conditionRating", value: u == null ? void 0 : u.conditionRating },
      { path: "improvements.structures.qualityRating", value: u == null ? void 0 : u.qualityRating }
    ])
  });
  const r = ((o = n[0]) == null ? void 0 : o.defects) || [];
  r.length && t.push({
    sourcePaths: r.map((u, E) => `improvements.structures[0].defects[${E}]`),
    note: `${r.length} defect(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: r.flatMap((u) => [
      { path: "improvements.defects.component", value: u == null ? void 0 : u.component },
      { path: "improvements.defects.severity", value: u == null ? void 0 : u.severity },
      { path: "improvements.defects.description", value: u == null ? void 0 : u.description },
      { path: "improvements.defects.costToRepair", value: u == null ? void 0 : u.costToRepair }
    ])
  });
  const i = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).filter(
    (u) => (u == null ? void 0 : u.title) !== ee.addendumType
  );
  i.length && t.push({
    sourcePaths: i.map((u, E) => `addenda[${E}]`),
    note: `${i.length} addendum block(s) were appended to the 1004 Additional Features comment`,
    entries: i.map((u) => ({
      path: `addenda.${(u == null ? void 0 : u.title) || "General Addendum"}`,
      value: u == null ? void 0 : u.text
    }))
  }), (f = e == null ? void 0 : e.salesComparison) != null && f.comments && t.push({
    sourcePaths: ["salesComparison.comments"],
    note: "UAD 3.6 sales comparison commentary was appended to the addendum",
    entries: [{ path: "salesComparison.comments", value: e.salesComparison.comments }]
  });
  const c = (Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : []).filter(
    (u) => (u == null ? void 0 : u.format) !== "2.6"
  );
  return c.length && t.push({
    sourcePaths: c.map((u) => u.path),
    note: `${c.length} source field(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: c
  }), t;
}
function Bs(e, t = {}) {
  var Z, W, ne, se, ae, Ee, de, Ae, Te, he, me, ge, Ie, Ne, Se, Oe, Re, Ce, Pe, _e, ye, Le, be, we, Me, Ue, $e, De, Ve, Fe, xe, ve, Ye, je, Be, Ge, He, ke, Xe, qe, ze, Ze, We, Qe, Je, Ke, et, tt, nt, st, rt, it, p, C, I, U, $, Q, J, K;
  const n = pe("compose", t), s = t.report || mt();
  s.sourceFormat = s.sourceFormat || ((Z = e == null ? void 0 : e.metadata) == null ? void 0 : Z.sourceFormat) || "3.6", s.targetFormat = "2.6", s.formType = t.formType || ee.formType;
  const r = Ys(), i = N(r, A.property);
  a(N(r, A.report), "@AppraisalFormType", ee.formTypeCode), a(N(r, A.report), "@AppraiserAdditionalFileIdentifier", (W = e == null ? void 0 : e.metadata) == null ? void 0 : W.appraisalId), a(N(r, A.report), "@AppraiserReportSignedDate", (ne = e == null ? void 0 : e.metadata) == null ? void 0 : ne.reportDate), a(N(r, "REPORT/FORM"), "@AppraisalReportContentName", ee.reportContentName), a(N(r, A.lender), "@_UnparsedName", (se = e == null ? void 0 : e.assignment) == null ? void 0 : se.lenderName), a(N(r, A.lender), "@AppraisalFormsUnparsedAddress", (ae = e == null ? void 0 : e.assignment) == null ? void 0 : ae.lenderAddress), a(N(r, A.amc), "@GSEManagementCompanyName", (Ee = e == null ? void 0 : e.assignment) == null ? void 0 : Ee.amcName);
  const c = N(r, A.appraiser);
  a(c, "@_Name", (Ae = (de = e == null ? void 0 : e.assignment) == null ? void 0 : de.appraiser) == null ? void 0 : Ae.name);
  const l = N(r, A.appraiserLicense);
  a(l, "@_Type", ((he = (Te = e == null ? void 0 : e.assignment) == null ? void 0 : Te.appraiser) == null ? void 0 : he.licenseType) || "License"), a(l, "@_Identifier", (ge = (me = e == null ? void 0 : e.assignment) == null ? void 0 : me.appraiser) == null ? void 0 : ge.licenseId), a(l, "@_State", (Ne = (Ie = e == null ? void 0 : e.assignment) == null ? void 0 : Ie.appraiser) == null ? void 0 : Ne.state), (Array.isArray((Se = e == null ? void 0 : e.assignment) == null ? void 0 : Se.borrowerNames) ? e.assignment.borrowerNames : []).forEach((d, x) => {
    a(N(r, x === 0 ? A.borrowerName : `${A.borrowerName}[${x}]`), "@GSEBorrowerName", d);
  }), a(i, "@_StreetAddress", (Re = (Oe = e == null ? void 0 : e.subject) == null ? void 0 : Oe.address) == null ? void 0 : Re.street), a(i, "@_StreetAddress2", (Pe = (Ce = e == null ? void 0 : e.subject) == null ? void 0 : Ce.address) == null ? void 0 : Pe.unit), a(i, "@_City", (ye = (_e = e == null ? void 0 : e.subject) == null ? void 0 : _e.address) == null ? void 0 : ye.city), a(i, "@_State", (be = (Le = e == null ? void 0 : e.subject) == null ? void 0 : Le.address) == null ? void 0 : be.state), a(i, "@_PostalCode", (Me = (we = e == null ? void 0 : e.subject) == null ? void 0 : we.address) == null ? void 0 : Me.zip), a(i, "@_County", ($e = (Ue = e == null ? void 0 : e.subject) == null ? void 0 : Ue.address) == null ? void 0 : $e.county), a(N(r, A.legalDescription), "@_TextDescription", (De = e == null ? void 0 : e.subject) == null ? void 0 : De.legalDescription), a(N(r, A.parcel), "@GSEAssessorsParcelIdentifier", (Ve = e == null ? void 0 : e.subject) == null ? void 0 : Ve.parcelId);
  const f = N(r, A.salesContract);
  H(f, "@_Amount", (xe = (Fe = e == null ? void 0 : e.assignment) == null ? void 0 : Fe.contract) == null ? void 0 : xe.salePrice), a(f, "@_Date", (Ye = (ve = e == null ? void 0 : e.assignment) == null ? void 0 : ve.contract) == null ? void 0 : Ye.contractDate), ((Be = (je = e == null ? void 0 : e.assignment) == null ? void 0 : je.contract) == null ? void 0 : Be.isArmLength) !== null && ((He = (Ge = e == null ? void 0 : e.assignment) == null ? void 0 : Ge.contract) == null ? void 0 : He.isArmLength) !== void 0 && a(f, "@_ArmsLengthIndicator", e.assignment.contract.isArmLength ? "Y" : "N");
  const u = N(r, A.site);
  a(u, "@_AreaDescription", ((ke = e == null ? void 0 : e.site) == null ? void 0 : ke.areaDescription) || ((Xe = e == null ? void 0 : e.site) == null ? void 0 : Xe.areaSqFt)), a(u, "@_ZoningClassificationIdentifier", (qe = e == null ? void 0 : e.site) == null ? void 0 : qe.zoningCode), a(u, "@_ZoningComplianceType", (ze = e == null ? void 0 : e.site) == null ? void 0 : ze.zoningCompliance);
  const E = N(r, A.neighborhood);
  a(E, "@_Name", (Ze = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ze.name), a(E, "@PropertyNeighborhoodLocationType", (We = e == null ? void 0 : e.neighborhood) == null ? void 0 : We.locationType), a(
    E,
    "@_BuiltupRangeType",
    Ms[(Qe = e == null ? void 0 : e.neighborhood) == null ? void 0 : Qe.builtUp] || ((Je = e == null ? void 0 : e.neighborhood) == null ? void 0 : Je.builtUp)
  ), a(E, "@_PropertyValueTrendType", (Ke = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ke.propertyValuesTrend);
  const h = (Array.isArray((et = e == null ? void 0 : e.improvements) == null ? void 0 : et.structures) ? e.improvements.structures : [])[0] || null, _ = N(r, A.structure);
  H(_, "@PropertyStructureBuiltYear", h == null ? void 0 : h.yearBuilt), H(_, "@GrossLivingAreaSquareFeetCount", h == null ? void 0 : h.glaSqFt), H(_, "@TotalRoomCount", h == null ? void 0 : h.totalRooms), H(_, "@TotalBedroomCount", h == null ? void 0 : h.bedrooms), a(_, "@TotalBathroomCount", Vs(h == null ? void 0 : h.bathrooms));
  const O = N(r, A.salesComparison);
  H(
    O,
    "@ValueIndicatedBySalesComparisonApproachAmount",
    (tt = e == null ? void 0 : e.reconciliation) == null ? void 0 : tt.salesComparisonValue
  );
  const L = N(r, `${A.comparableSale}[0]`);
  L.attrs.PropertySequenceIdentifier = "0";
  const m = N(L, Tt);
  a(m, "@GSEOverallConditionType", (nt = e == null ? void 0 : e.improvements) == null ? void 0 : nt.overallCondition), a(m, "@GSEQualityOfConstructionRatingType", (st = e == null ? void 0 : e.improvements) == null ? void 0 : st.overallQuality), (Array.isArray((rt = e == null ? void 0 : e.salesComparison) == null ? void 0 : rt.comparables) ? e.salesComparison.comparables : []).forEach((d, x) => {
    var wt, Mt, Ut, $t;
    const G = N(r, `${A.comparableSale}[${x + 1}]`);
    G.attrs.PropertySequenceIdentifier = String((d == null ? void 0 : d.index) || x + 1), H(G, "@PropertySalesAmount", d == null ? void 0 : d.salePrice), H(G, "@SalePriceTotalAdjustmentAmount", d == null ? void 0 : d.netAdjustment), H(G, "@AdjustedSalesPriceAmount", d == null ? void 0 : d.adjustedSalePrice);
    const ie = N(G, "ADDRESS");
    ie.attrs._StreetAddress = ((wt = d == null ? void 0 : d.address) == null ? void 0 : wt.street) || "", ie.attrs._City = ((Mt = d == null ? void 0 : d.address) == null ? void 0 : Mt.city) || "", ie.attrs._State = ((Ut = d == null ? void 0 : d.address) == null ? void 0 : Ut.state) || "", ie.attrs._PostalCode = (($t = d == null ? void 0 : d.address) == null ? void 0 : $t.zip) || "", H(N(G, "STRUCTURE"), "@GrossLivingAreaSquareFeetCount", d == null ? void 0 : d.glaSqFt);
    const bt = N(G, Tt);
    a(bt, "@GSEOverallConditionType", d == null ? void 0 : d.condition), a(bt, "@GSEQualityOfConstructionRatingType", d == null ? void 0 : d.quality), a(N(G, vs), "@GSEShortDateDescription", Fs(d == null ? void 0 : d.saleDate));
  }), H(N(r, A.costAnalysis), "@ValueIndicatedByCostApproachAmount", (it = e == null ? void 0 : e.reconciliation) == null ? void 0 : it.costApproachValue), H(
    N(r, A.incomeAnalysis),
    "@ValueIndicatedByIncomeApproachAmount",
    (p = e == null ? void 0 : e.reconciliation) == null ? void 0 : p.incomeApproachValue
  ), H(N(r, A.valuation), "@PropertyAppraisedValueAmount", (C = e == null ? void 0 : e.reconciliation) == null ? void 0 : C.indicatedValue), a(N(r, A.valuation), "@AppraisalEffectiveDate", (I = e == null ? void 0 : e.metadata) == null ? void 0 : I.effectiveDate), a(N(r, A.reconciliation), "@_SummaryComment", (U = e == null ? void 0 : e.reconciliation) == null ? void 0 : U.finalComments);
  const V = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).find(
    (d) => (d == null ? void 0 : d.title) === ee.addendumType
  ), F = js(e), R = F.map((d) => an(d.entries)).filter(Boolean).join(`
`), g = [(V == null ? void 0 : V.text) || "", R].filter(Boolean);
  if (g.length)
    if (t.spilloverToAddendum !== !1) {
      const d = N(r, A.propertyAnalysis);
      d.attrs._Type = ee.addendumType, d.attrs._Comment = g.join(`
`);
      for (const x of F)
        fn(s, {
          sourcePaths: x.sourcePaths,
          targetPath: ee.addendumCommentPath,
          strategy: "addendum",
          note: x.note
        });
      F.length && At(s, `Spilled ${F.length} field group(s) into the 1004 Additional Features comment.`);
    } else
      for (const d of F)
        for (const x of d.entries)
          Ct(s, {
            sourcePath: x.path,
            reason: "No UAD 2.6 representation and spillover disabled",
            value: x.value
          });
  let P = 0;
  for (const d of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    (d == null ? void 0 : d.format) !== "2.6" || !d.path || a(r, d.path, d.value) && (P += 1);
  P && At(s, `Restored ${P} unmapped 2.6 field(s) at their original paths.`);
  const z = Array.isArray(t.attachments) ? t.attachments : [];
  z.forEach((d, x) => {
    if (!(d != null && d.placeholder)) return;
    const G = N(
      r,
      x === 0 ? "REPORT/EMBEDDED_FILE/DOCUMENT" : `REPORT/EMBEDDED_FILE/DOCUMENT[${x}]`
    );
    d.mimeType && (G.attrs.MIMETypeIdentifier = d.mimeType), G.text = d.placeholder;
  }), (Q = ($ = e == null ? void 0 : e.subject) == null ? void 0 : $.address) != null && Q.street || dt(s, { targetPath: "subject.address.street" }), (((J = e == null ? void 0 : e.reconciliation) == null ? void 0 : J.indicatedValue) === null || ((K = e == null ? void 0 : e.reconciliation) == null ? void 0 : K.indicatedValue) === void 0) && dt(s, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const w = cn(rn(r), z);
  return pn(s), n.info(`UAD 2.6 composed: ${s.message}`), s.combined.length && n.debug(`spilled: ${s.combined.map((d) => d.sourcePaths.join(", ")).join(" | ")}`), { xml: w, report: s };
}
function ut(e) {
  if (Array.isArray(e)) return e.map(ut);
  if (e !== null && typeof e == "object") {
    const t = {};
    for (const [n, s] of Object.entries(e)) t[n] = ut(s);
    return t;
  }
  return e;
}
function at(e) {
  return e !== null && typeof e == "object" && !Array.isArray(e);
}
function En(e, t) {
  if (!at(t)) return t === void 0 ? ut(e) : t;
  const n = at(e) ? ut(e) : {};
  for (const [s, r] of Object.entries(t))
    n[s] = at(r) && at(n[s]) ? En(n[s], r) : ut(r);
  return n;
}
function Gs() {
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
      parcelId: ""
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
      propertyValuesTrend: ""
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
function dn(e = {}) {
  return En(Gs(), e);
}
const Hs = /^([^[\]]+)(?:\[(\d+)\])?$/;
function ks(e, t) {
  if (!e || !e.children) return null;
  const n = Hs.exec(t);
  if (!n) return null;
  const s = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((r) => r.name === n[1])[s] || null;
}
function re(e, t, n, s) {
  const { segments: r, attribute: i } = Lt(t);
  let c = e;
  const l = [];
  for (const o of r) {
    if (c = ks(c, o), !c) return "";
    l.push(c);
  }
  if (i) {
    for (const f of l.slice(0, -1)) n.add(f);
    const o = s.get(c) || /* @__PURE__ */ new Set();
    return o.add(i), s.set(c, o), k(c, i);
  }
  for (const o of l) n.add(o);
  return ht(c);
}
function j(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function Xs(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function ue(e, t, n, s) {
  for (const r of t) {
    const i = re(e, r, n, s);
    if (i) return i;
  }
  return "";
}
function qs(e, t = {}) {
  const n = pe("parse", t), { xml: s, attachments: r } = on(e, t), { root: i } = nn(s);
  if (i.name !== "VALUATION_RESPONSE")
    throw new Error(`uad.js: expected a UAD 2.6 VALUATION_RESPONSE root, found <${i.name}>.`);
  const c = mt({ sourceFormat: "2.6" }), l = dn({ metadata: { sourceFormat: "2.6", formType: ee.formType } }), o = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Map(), u = (R) => re(i, R, o, f), E = u(`${A.report}@AppraisalFormType`);
  E && E !== ee.formTypeCode && c.notes.push(`Source declares AppraisalFormType "${E}"; parsed with the Form 1004 adapter.`), u("REPORT/FORM@AppraisalReportContentName"), l.metadata.appraisalId = u(`${A.report}@AppraiserAdditionalFileIdentifier`), l.metadata.reportDate = u(`${A.report}@AppraiserReportSignedDate`), l.metadata.effectiveDate = u(`${A.valuation}@AppraisalEffectiveDate`), l.assignment.lenderName = u(`${A.lender}@_UnparsedName`), l.assignment.lenderAddress = u(`${A.lender}@AppraisalFormsUnparsedAddress`), l.assignment.amcName = u(`${A.amc}@GSEManagementCompanyName`), l.assignment.appraiser.name = u(`${A.appraiser}@_Name`), l.assignment.appraiser.licenseId = u(`${A.appraiserLicense}@_Identifier`), l.assignment.appraiser.licenseType = u(`${A.appraiserLicense}@_Type`), l.assignment.appraiser.state = u(`${A.appraiserLicense}@_State`);
  const h = u(`${A.borrowerName}@GSEBorrowerName`);
  h && l.assignment.borrowerNames.push(h), l.subject.address.street = u(`${A.property}@_StreetAddress`), l.subject.address.unit = u(`${A.property}@_StreetAddress2`), l.subject.address.city = u(`${A.property}@_City`), l.subject.address.state = u(`${A.property}@_State`), l.subject.address.zip = u(`${A.property}@_PostalCode`), l.subject.address.county = u(`${A.property}@_County`), u(`${A.legalDescription}@_Type`), u(`${A.legalDescription}@_TypeOtherDescription`), l.subject.legalDescription = u(`${A.legalDescription}@_TextDescription`), l.subject.parcelId = u(`${A.parcel}@GSEAssessorsParcelIdentifier`), l.assignment.contract.salePrice = j(u(`${A.salesContract}@_Amount`)), l.assignment.contract.contractDate = u(`${A.salesContract}@_Date`), l.assignment.contract.isArmLength = Xs(u(`${A.salesContract}@_ArmsLengthIndicator`)), l.site.areaDescription = u(`${A.site}@_AreaDescription`), l.site.areaSqFt = j(l.site.areaDescription), l.site.zoningCode = u(`${A.site}@_ZoningClassificationIdentifier`), l.site.zoningCompliance = u(`${A.site}@_ZoningComplianceType`), l.neighborhood.name = u(`${A.neighborhood}@_Name`), l.neighborhood.locationType = u(`${A.neighborhood}@PropertyNeighborhoodLocationType`), l.neighborhood.builtUp = Us[u(`${A.neighborhood}@_BuiltupRangeType`)] || "", l.neighborhood.propertyValuesTrend = u(`${A.neighborhood}@_PropertyValueTrendType`);
  const _ = B(B(i, "PROPERTY"), "STRUCTURE"), O = Rt(i, "COMPARABLE_SALE").find(
    (R) => k(R, "PropertySequenceIdentifier") === "0"
  );
  O && o.add(O);
  const L = [
    `${Tt}@GSEOverallConditionType`,
    "COMPARISON_DETAIL@GSEOverallConditionType"
  ], m = [
    `${Tt}@GSEQualityOfConstructionRatingType`,
    "COMPARISON_DETAIL@GSEQualityOfConstructionRatingType"
  ], b = O ? ue(O, L, o, f) : "", V = O ? ue(O, m, o, f) : "";
  l.improvements.overallQuality = V, l.improvements.overallCondition = b, l.improvements.structures.push({
    structureType: "PrimaryDwelling",
    yearBuilt: j(re(_, "@PropertyStructureBuiltYear", o, f)),
    glaSqFt: j(re(_, "@GrossLivingAreaSquareFeetCount", o, f)),
    totalRooms: j(re(_, "@TotalRoomCount", o, f)),
    bedrooms: j(re(_, "@TotalBedroomCount", o, f)),
    bathrooms: Ds(re(_, "@TotalBathroomCount", o, f)),
    conditionRating: b,
    qualityRating: V,
    defects: []
  });
  for (const R of Rt(i, "COMPARABLE_SALE")) {
    const g = k(R, "PropertySequenceIdentifier");
    if (!g || g === "0") continue;
    const P = B(R, "ADDRESS");
    P && o.add(P), l.salesComparison.comparables.push({
      index: Number(g),
      address: {
        street: k(P, "_StreetAddress"),
        city: k(P, "_City"),
        state: k(P, "_State"),
        zip: k(P, "_PostalCode")
      },
      salePrice: j(k(R, "PropertySalesAmount")),
      saleDate: xs(
        ue(
          R,
          [
            "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription",
            "COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription"
          ],
          o,
          f
        )
      ),
      glaSqFt: j(re(R, "STRUCTURE@GrossLivingAreaSquareFeetCount", o, f)),
      condition: ue(R, L, o, f),
      quality: ue(R, m, o, f),
      netAdjustment: j(k(R, "SalePriceTotalAdjustmentAmount")),
      adjustedSalePrice: j(k(R, "AdjustedSalesPriceAmount")),
      proximityMiles: null,
      weight: ""
    }), o.add(R);
  }
  l.reconciliation.salesComparisonValue = j(
    u(`${A.salesComparison}@ValueIndicatedBySalesComparisonApproachAmount`)
  ), l.reconciliation.costApproachValue = j(
    u(`${A.costAnalysis}@ValueIndicatedByCostApproachAmount`)
  ), l.reconciliation.incomeApproachValue = j(
    u(`${A.incomeAnalysis}@ValueIndicatedByIncomeApproachAmount`)
  ), l.reconciliation.indicatedValue = j(u(`${A.valuation}@PropertyAppraisedValueAmount`)), l.reconciliation.finalComments = ue(
    i,
    [`${A.reconciliation}@_SummaryComment`],
    o,
    f
  ), u("PROPERTY/PROPERTY_ANALYSIS@_Type");
  const F = u(ee.addendumCommentPath);
  return F && l.addenda.push({ title: ee.addendumType, text: F }), l.unmappedFields = ln(i, o, {
    format: "2.6",
    consumedAttributes: f,
    excludeAttribute: (R) => R === "xmlns" || R.startsWith("xmlns:") || R.startsWith("xlink:")
  }), c.notes.push(
    "UAD 2.6 Form 1004 v1.0 maps the primary grid columns. Comparable rows are taken as fully mapped, so other grid columns are not carried into the model."
  ), c.formType = l.metadata.formType, c.message = `Parsed UAD 2.6 (${l.metadata.formType}): ${l.improvements.structures.length} structure(s), ${l.salesComparison.comparables.length} comparable(s), ${l.unmappedFields.length} unmapped field(s), ${r.length} attachment(s).`, n.info(c.message), l.unmappedFields.length && n.debug(`unmapped paths: ${l.unmappedFields.map((R) => R.path).join(", ")}`), {
    sourceFormat: "2.6",
    formType: l.metadata.formType,
    data: l,
    attachments: r,
    report: c
  };
}
const zs = /^([^[\]]+)(?:\[(\d+)\])?$/, Zs = "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/VALUATION/VALUATION_RESPONSE/VALUATION_ANALYSES/VALUATION_ANALYSIS";
function Ws(e, t) {
  if (!e || !e.children) return null;
  const n = zs.exec(t);
  if (!n) return null;
  const s = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((r) => r.name === n[1])[s] || null;
}
function T(e, t, n) {
  const { segments: s, attribute: r } = Lt(t);
  let i = e;
  const c = [];
  for (const l of s) {
    if (i = Ws(i, l), !i) return "";
    c.push(i);
  }
  for (const l of c) n.add(l);
  return r ? k(i, r) : ht(i);
}
function M(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function It(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function Qs(e) {
  return e === "xmlns" || e.startsWith("xmlns:") || e.startsWith("xlink:") || e.startsWith("gse:") || e === "MISMOReferenceModelIdentifier";
}
function ct(e, t) {
  return ft(e, (s) => s.name === "PARTY").find(
    (s) => ft(s, (r) => r.name === "ROLE_DETAIL").some(
      (r) => D(r, "PartyRoleType") === t
    )
  ) || null;
}
function Nt(e) {
  if (!e) return "";
  const t = te(e, "NAME");
  if (!t) return "";
  const n = D(t, "FullName");
  return n || [D(t, "FirstName"), D(t, "MiddleName"), D(t, "LastName")].filter(Boolean).join(" ").trim();
}
function Js(e, t = {}) {
  const n = pe("parse", t), { xml: s, attachments: r } = on(e, t), { root: i } = nn(s), c = mt({ sourceFormat: "3.6" }), l = dn(), o = /* @__PURE__ */ new Set(), f = te(i, "VALUATION_ANALYSIS") || i, u = te(i, "DEAL") || i;
  l.metadata.sourceFormat = "3.6", l.metadata.formType = "URAR";
  const E = D(
    B(B(f, "VALUATION_REPORT"), "VALUATION_REPORT_DETAIL"),
    "ValuationReportContentIdentifier"
  );
  E && !/URAR/i.test(E) && c.notes.push(
    `Source report content is "${E}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
  ), l.metadata.appraisalId = T(f, "VALUATION_REPORT/VALUATION_REPORT_DETAIL/AppraiserFileIdentifier", o), l.metadata.effectiveDate = T(
    f,
    "VALUATION_REPORT/VALUATION_RECONCILIATION/VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/AppraisalReportEffectiveDate",
    o
  ), l.metadata.reportDate = T(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    o
  );
  const h = ct(u, "Lender");
  if (h) {
    l.assignment.lenderName = D(te(h, "LEGAL_ENTITY_DETAIL"), "FullName");
    const g = te(h, "ADDRESS");
    l.assignment.lenderAddress = g ? [
      D(g, "AddressLineText"),
      D(g, "CityName"),
      D(g, "StateCode"),
      D(g, "PostalCode")
    ].filter(Boolean).join(", ") : "";
  }
  const _ = ct(u, "ManagementCompany") || ct(u, "AppraisalManagementCompany");
  _ && (l.assignment.amcName = D(te(_, "LEGAL_ENTITY_DETAIL"), "FullName") || Nt(_));
  const O = ct(u, "Appraiser");
  if (O) {
    l.assignment.appraiser.name = Nt(O);
    const g = te(O, "LICENSE_DETAIL");
    g && (l.assignment.appraiser.licenseId = D(g, "LicenseIdentifier"), l.assignment.appraiser.state = D(g, "LicenseIssuingAuthorityStateCode")), l.assignment.appraiser.licenseType = D(te(O, "APPRAISER_LICENSE"), "AppraiserLicenseType"), l.assignment.appraiser.companyName = D(te(O, "APPRAISER_DETAIL"), "AppraiserCompanyName");
  }
  for (const g of ["Borrower", "CoBorrower"]) {
    const P = Nt(ct(u, g));
    P && l.assignment.borrowerNames.push(P);
  }
  const L = Bt(B(f, "PROPERTIES"), "PROPERTY"), m = L.find((g) => k(g, "ValuationUseType") === "SubjectProperty") || L[0] || null, b = L.filter((g) => k(g, "ValuationUseType") === "SalesComparable");
  if (!m)
    c.missing.push({ targetPath: "PROPERTIES/PROPERTY[SubjectProperty]", severity: "error" });
  else {
    o.add(m), l.subject.address.street = T(m, "ADDRESS/AddressLineText", o), l.subject.address.unit = T(m, "ADDRESS/AddressAdditionalLineText", o), l.subject.address.city = T(m, "ADDRESS/CityName", o), l.subject.address.state = T(m, "ADDRESS/StateCode", o), l.subject.address.zip = T(m, "ADDRESS/PostalCode", o), l.subject.address.county = T(m, "ADDRESS/CountyName", o), l.subject.legalDescription = T(m, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", o), l.subject.parcelId = T(m, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION/ParcelIdentifier", o) || T(m, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION[1]/ParcelIdentifier", o);
    const g = B(m, "SITE");
    l.site.areaSqFt = M(T(g, "SITE_SIZE_LAYOUT/LotSizeAreaMeasure", o)), l.site.zoningCode = T(g, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", o), l.site.zoningCompliance = T(g, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", o);
    const P = B(m, "NEIGHBORHOOD");
    l.neighborhood.name = T(P, "NEIGHBORHOOD_DETAIL/NeighborhoodName", o), l.neighborhood.locationType = T(P, "NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", o) || T(P, "NEIGHBORHOOD_DETAIL/NeighborhoodLocationType", o), l.neighborhood.builtUp = T(P, "NEIGHBORHOOD_DETAIL/BuiltUpRangeType", o), l.neighborhood.propertyValuesTrend = T(P, "NEIGHBORHOOD_DETAIL/PropertyValueTrendType", o), l.improvements.overallQuality = T(m, "PROPERTY_DETAIL/OverallQualityRatingCode", o), l.improvements.overallCondition = T(m, "PROPERTY_DETAIL/OverallConditionRatingCode", o);
    for (const w of Bt(B(m, "IMPROVEMENTS"), "IMPROVEMENT")) {
      const Z = It(T(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/AccessoryDwellingUnitIndicator", o)) === !0, W = T(w, "IMPROVEMENT_DETAIL/ImprovementType", o), ne = M(T(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount", o)), se = M(T(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount", o));
      l.improvements.structures.push({
        structureType: Z ? "ADU" : W === "Dwelling" ? "PrimaryDwelling" : W || "PrimaryDwelling",
        yearBuilt: M(T(w, "IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", o)),
        glaSqFt: M(
          T(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", o)
        ),
        totalRooms: M(T(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/RoomCount", o)),
        bedrooms: M(T(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount", o)),
        bathrooms: ne === null && se === null ? null : (ne || 0) + (se || 0) * 0.5,
        conditionRating: T(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", o),
        qualityRating: T(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", o),
        defects: []
      });
    }
    const z = l.improvements.structures[0];
    for (const w of ft(B(m, "PROPERTY_DEFECT"), (Z) => Z.name === "DEFECT")) {
      const Z = It(T(w, "DEFECT_DETAIL/DefectItemAffectsSoundnessStructuralIntegrityIndicator", o)), W = {
        component: T(w, "DEFECT_DETAIL/DefectComponentLabelType", o),
        severity: Z === !0 ? "Structural" : "Cosmetic",
        description: T(w, "DEFECT_DETAIL/DefectItemDescription", o),
        costToRepair: M(T(w, "DEFECT_DETAIL/DefectItemEstimatedCostToRepairAmount", o))
      };
      z ? z.defects.push(W) : l.improvements.structures.push({ structureType: "PrimaryDwelling", defects: [W] });
    }
    l.assignment.contract.salePrice = M(
      T(m, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractAmount", o)
    ), l.assignment.contract.contractDate = T(
      m,
      "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractDate",
      o
    ), l.assignment.contract.isArmLength = It(
      T(m, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/ArmsLengthIndicator", o)
    ), l.assignment.contract.concessionAmount = M(
      T(m, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/TotalSalesConcessionAmount", o)
    );
  }
  b.forEach((g, P) => {
    o.add(g), l.salesComparison.comparables.push({
      index: M(T(g, "COMPARABLE/COMPARABLE_DETAIL/PropertyOrdinalNumber", o)) ?? P + 1,
      address: {
        street: T(g, "ADDRESS/AddressLineText", o),
        city: T(g, "ADDRESS/CityName", o),
        state: T(g, "ADDRESS/StateCode", o),
        zip: T(g, "ADDRESS/PostalCode", o)
      },
      salePrice: M(
        T(g, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionAmount", o)
      ),
      saleDate: T(g, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferDate", o),
      glaSqFt: M(
        T(g, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", o)
      ),
      condition: T(g, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", o),
      quality: T(g, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", o),
      netAdjustment: M(T(g, "COMPARABLE/COMPARABLE_DETAIL/SalePriceNetTotalAdjustmentAmount", o)),
      adjustedSalePrice: M(T(g, "COMPARABLE/COMPARABLE_DETAIL/AdjustedSalesPriceAmount", o)),
      proximityMiles: M(
        T(g, "COMPARABLE/COMPARABLE_DETAIL/ProximityToSubjectDistanceLinearMeasure", o)
      ),
      weight: T(g, "COMPARABLE/COMPARABLE_DETAIL/ComparableWeightType", o)
    });
  });
  const V = B(f, "VALUATION_REPORT"), F = B(V, "APPROACH_TO_VALUE");
  l.salesComparison.comments = T(
    F,
    "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/SalesComparisonCommentDescription",
    o
  ), l.reconciliation.salesComparisonValue = M(
    T(F, "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/ValueIndicatedBySalesComparisonAmount", o)
  ), l.reconciliation.costApproachValue = M(
    T(F, "COST_APPROACH/COST_APPROACH_DETAIL/ValueIndicatedByCostApproachAmount", o)
  ), l.reconciliation.incomeApproachValue = M(
    T(F, "INCOME_APPROACH/INCOME_APPROACH_DETAIL/ValueIndicatedByIncomeApproachAmount", o)
  );
  const R = B(V, "VALUATION_RECONCILIATION");
  l.reconciliation.indicatedValue = M(
    T(R, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/OpinionOfValueAmount", o)
  ), l.reconciliation.asIsCondition = T(
    R,
    "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/PropertyAsIsConditionRatingCode",
    o
  ), l.reconciliation.finalComments = T(
    R,
    "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription",
    o
  );
  for (const g of ft(V, (P) => P.name === "VALUATION_COMMENTARY")) {
    o.add(g);
    const P = D(g, "ValuationAnalysisCategoryType") || "General Addendum", z = D(g, "ValuationCommentText");
    z && l.addenda.push({ title: P, text: z });
  }
  return l.unmappedFields = ln(f, o, {
    format: "3.6",
    excludeAttribute: Qs
  }), c.formType = l.metadata.formType, c.message = `Parsed UAD 3.6 (${l.metadata.formType}): ${l.improvements.structures.length} structure(s), ${l.salesComparison.comparables.length} comparable(s), ${l.unmappedFields.length} unmapped field(s), ${r.length} attachment(s).`, n.info(c.message), l.unmappedFields.length && n.debug(`unmapped paths: ${l.unmappedFields.map((g) => g.path).join(", ")}`), {
    sourceFormat: "3.6",
    formType: l.metadata.formType,
    data: l,
    attachments: r,
    report: c
  };
}
const Ks = "http://www.mismo.org/residential/2009/schemas", er = "http://www.w3.org/1999/xlink", tr = "http://www.datamodelextension.org", nr = "3.6.0366";
function sr() {
  return X("MESSAGE", {
    "xmlns:xlink": er,
    xmlns: Ks,
    "xmlns:gse": tr,
    MISMOReferenceModelIdentifier: nr
  });
}
function S(e, t) {
  const n = t.split("/");
  let s = e;
  for (const r of n) {
    const i = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(r);
    if (!i) return s;
    const c = i[2] === void 0 ? 0 : Number(i[2]), l = s.children.filter((o) => o.name === i[1]);
    for (; l.length <= c; ) {
      const o = X(i[1]);
      s.children.push(o), l.push(o);
    }
    s = l[c];
  }
  return s;
}
function q(e, t, n) {
  n == null || n === "" || a(e, t, String(n));
}
function rr(e, t, n) {
  const s = S(e, t);
  for (const [r, i] of Object.entries(n))
    i != null && i !== "" && (s.attrs[r] = String(i));
  return s;
}
function ir(e, t = {}) {
  var P, z, w, Z, W, ne, se, ae, Ee, de, Ae, Te, he, me, ge, Ie, Ne, Se, Oe, Re, Ce, Pe, _e, ye, Le, be, we, Me, Ue, $e, De, Ve, Fe, xe, ve, Ye, je, Be, Ge, He, ke, Xe, qe, ze, Ze, We, Qe, Je, Ke, et, tt, nt, st, rt, it;
  const n = pe("compose", t), s = mt({ sourceFormat: ((P = e == null ? void 0 : e.metadata) == null ? void 0 : P.sourceFormat) || "3.6", targetFormat: "3.6" });
  s.formType = t.formType || ((z = e == null ? void 0 : e.metadata) == null ? void 0 : z.formType) || "URAR";
  const r = sr(), i = S(r, Zs), c = rr(i, "PROPERTIES/PROPERTY", { ValuationUseType: "SubjectProperty" });
  if (a(c, "ADDRESS/AddressLineText", (Z = (w = e == null ? void 0 : e.subject) == null ? void 0 : w.address) == null ? void 0 : Z.street), a(c, "ADDRESS/AddressAdditionalLineText", (ne = (W = e == null ? void 0 : e.subject) == null ? void 0 : W.address) == null ? void 0 : ne.unit), a(c, "ADDRESS/CityName", (ae = (se = e == null ? void 0 : e.subject) == null ? void 0 : se.address) == null ? void 0 : ae.city), a(c, "ADDRESS/StateCode", (de = (Ee = e == null ? void 0 : e.subject) == null ? void 0 : Ee.address) == null ? void 0 : de.state), a(c, "ADDRESS/PostalCode", (Te = (Ae = e == null ? void 0 : e.subject) == null ? void 0 : Ae.address) == null ? void 0 : Te.zip), a(c, "ADDRESS/CountyName", (me = (he = e == null ? void 0 : e.subject) == null ? void 0 : he.address) == null ? void 0 : me.county), a(c, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", (ge = e == null ? void 0 : e.subject) == null ? void 0 : ge.legalDescription), (Ie = e == null ? void 0 : e.subject) != null && Ie.parcelId) {
    const p = S(c, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION");
    p.attrs.ParcelIdentificationType = "AssessorUnformattedIdentifier", a(p, "ParcelIdentifier", e.subject.parcelId);
  }
  q(c, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", (Ne = e == null ? void 0 : e.site) == null ? void 0 : Ne.areaSqFt), a(c, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", (Se = e == null ? void 0 : e.site) == null ? void 0 : Se.zoningCode), a(c, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", (Oe = e == null ? void 0 : e.site) == null ? void 0 : Oe.zoningCompliance), a(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/NeighborhoodName", (Re = e == null ? void 0 : e.neighborhood) == null ? void 0 : Re.name), a(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", (Ce = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ce.locationType), a(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/BuiltUpRangeType", (Pe = e == null ? void 0 : e.neighborhood) == null ? void 0 : Pe.builtUp), a(
    c,
    "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyValueTrendType",
    (_e = e == null ? void 0 : e.neighborhood) == null ? void 0 : _e.propertyValuesTrend
  ), a(c, "PROPERTY_DETAIL/OverallQualityRatingCode", (ye = e == null ? void 0 : e.improvements) == null ? void 0 : ye.overallQuality), a(c, "PROPERTY_DETAIL/OverallConditionRatingCode", (Le = e == null ? void 0 : e.improvements) == null ? void 0 : Le.overallCondition);
  const l = Array.isArray((be = e == null ? void 0 : e.improvements) == null ? void 0 : be.structures) ? e.improvements.structures : [];
  if (l.forEach((p, C) => {
    const I = S(c, `IMPROVEMENTS/IMPROVEMENT[${C}]`), U = S(I, "PROPERTY_UNITS/PROPERTY_UNIT"), $ = S(U, "PROPERTY_UNIT_DETAIL"), Q = (p == null ? void 0 : p.structureType) === "ADU";
    if (a(
      S(I, "IMPROVEMENT_DETAIL"),
      "ImprovementType",
      Q || (p == null ? void 0 : p.structureType) === "PrimaryDwelling" ? "Dwelling" : p == null ? void 0 : p.structureType
    ), a(S(I, "IMPROVEMENT_DETAIL"), "PropertyStructureBuiltYear", p == null ? void 0 : p.yearBuilt), q(U, "PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", p == null ? void 0 : p.glaSqFt), a($, "AccessoryDwellingUnitIndicator", String(Q)), a($, "BedroomCount", p == null ? void 0 : p.bedrooms), a($, "RoomCount", p == null ? void 0 : p.totalRooms), a($, "InteriorConditionRatingCode", p == null ? void 0 : p.conditionRating), a($, "InteriorQualityRatingCode", p == null ? void 0 : p.qualityRating), (p == null ? void 0 : p.bathrooms) !== null && (p == null ? void 0 : p.bathrooms) !== void 0 && p.bathrooms !== "") {
      const J = Math.floor(Number(p.bathrooms)), K = Number(p.bathrooms) - J >= 0.5 ? 1 : 0;
      a($, "FullBathroomCount", String(J)), K && a($, "HalfBathroomCount", String(K));
    }
  }), (((we = l[0]) == null ? void 0 : we.defects) || []).forEach((p, C) => {
    const I = S(c, `PROPERTY_DEFECT/DEFECTS/DEFECT[${C}]`), U = S(I, "DEFECT_DETAIL");
    a(U, "DefectComponentLabelType", p == null ? void 0 : p.component), a(U, "DefectItemDescription", p == null ? void 0 : p.description), a(U, "DefectItemAffectsSoundnessStructuralIntegrityIndicator", String((p == null ? void 0 : p.severity) === "Structural")), q(U, "DefectItemEstimatedCostToRepairAmount", p == null ? void 0 : p.costToRepair);
  }), ((Ue = (Me = e == null ? void 0 : e.assignment) == null ? void 0 : Me.contract) == null ? void 0 : Ue.salePrice) !== null && ((De = ($e = e == null ? void 0 : e.assignment) == null ? void 0 : $e.contract) == null ? void 0 : De.salePrice) !== void 0) {
    const p = S(c, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL");
    a(p, "SalesContractAmount", e.assignment.contract.salePrice), a(p, "SalesContractDate", e.assignment.contract.contractDate), e.assignment.contract.isArmLength !== null && e.assignment.contract.isArmLength !== void 0 && a(p, "ArmsLengthIndicator", String(e.assignment.contract.isArmLength)), e.assignment.contract.concessionAmount !== null && e.assignment.contract.concessionAmount !== void 0 && a(p, "TotalSalesConcessionAmount", e.assignment.contract.concessionAmount);
  }
  (Array.isArray((Ve = e == null ? void 0 : e.salesComparison) == null ? void 0 : Ve.comparables) ? e.salesComparison.comparables : []).forEach((p, C) => {
    var Q, J, K, d;
    const I = S(i, `PROPERTIES/PROPERTY[${C + 1}]`);
    I.attrs.ValuationUseType = "SalesComparable", I.attrs["xlink:label"] = `PROPERTY_SALESCOMP${C + 1}`, a(I, "ADDRESS/AddressLineText", (Q = p == null ? void 0 : p.address) == null ? void 0 : Q.street), a(I, "ADDRESS/CityName", (J = p == null ? void 0 : p.address) == null ? void 0 : J.city), a(I, "ADDRESS/StateCode", (K = p == null ? void 0 : p.address) == null ? void 0 : K.state), a(I, "ADDRESS/PostalCode", (d = p == null ? void 0 : p.address) == null ? void 0 : d.zip), q(
      I,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure",
      p == null ? void 0 : p.glaSqFt
    ), a(I, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", p == null ? void 0 : p.condition), a(I, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", p == null ? void 0 : p.quality);
    const U = S(I, "SALES_HISTORIES/SALES_HISTORY");
    a(U, "OwnershipTransferTransactionType", "Sale"), q(U, "OwnershipTransferTransactionAmount", p == null ? void 0 : p.salePrice), a(U, "OwnershipTransferDate", p == null ? void 0 : p.saleDate);
    const $ = S(I, "COMPARABLE/COMPARABLE_DETAIL");
    a($, "PropertyOrdinalNumber", (p == null ? void 0 : p.index) ?? C + 1), q($, "SalePriceNetTotalAdjustmentAmount", p == null ? void 0 : p.netAdjustment), q($, "AdjustedSalesPriceAmount", p == null ? void 0 : p.adjustedSalePrice), q($, "ProximityToSubjectDistanceLinearMeasure", p == null ? void 0 : p.proximityMiles), a($, "ComparableWeightType", p == null ? void 0 : p.weight);
  });
  const u = (p, C) => {
    const I = X("PARTY");
    I.children.push(X("ROLES", {}, "", [X("ROLE", {}, "", [X("ROLE_DETAIL", {}, "", [X("PartyRoleType", {}, p)])])])), C(I), S(r, "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/PARTIES").children.push(I);
  };
  (Fe = e == null ? void 0 : e.assignment) != null && Fe.lenderName && u("Lender", (p) => {
    const C = S(p, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL");
    if (a(C, "FullName", e.assignment.lenderName), e.assignment.lenderAddress) {
      const I = S(p, "ADDRESSES/ADDRESS");
      a(I, "AddressLineText", e.assignment.lenderAddress);
    }
  }), (xe = e == null ? void 0 : e.assignment) != null && xe.amcName && u("ManagementCompany", (p) => {
    a(S(p, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL"), "FullName", e.assignment.amcName);
  }), ((Ye = (ve = e == null ? void 0 : e.assignment) == null ? void 0 : ve.appraiser) != null && Ye.name || (Be = (je = e == null ? void 0 : e.assignment) == null ? void 0 : je.appraiser) != null && Be.licenseId) && u("Appraiser", (p) => {
    var U, $, Q, J, K;
    const C = String(((U = e.assignment.appraiser) == null ? void 0 : U.name) || "").trim();
    if (C) {
      const d = C.split(/\s+/), x = d.length > 1 ? d[0] : "", G = d.length > 1 ? d.slice(1).join(" ") : C, ie = S(p, "INDIVIDUAL/NAME");
      a(ie, "FirstName", x), a(ie, "LastName", G);
    }
    const I = S(p, "ROLES/ROLE/LICENSES/LICENSE/LICENSE_DETAIL");
    if (a(I, "LicenseIdentifier", ($ = e.assignment.appraiser) == null ? void 0 : $.licenseId), a(I, "LicenseIssuingAuthorityStateCode", (Q = e.assignment.appraiser) == null ? void 0 : Q.state), (J = e.assignment.appraiser) != null && J.licenseType) {
      const d = S(p, "ROLES/ROLE/APPRAISER_LICENSE");
      a(d, "AppraiserLicenseType", e.assignment.appraiser.licenseType);
    }
    (K = e.assignment.appraiser) != null && K.companyName && a(S(p, "ROLES/ROLE/APPRAISER/APPRAISER_DETAIL"), "AppraiserCompanyName", e.assignment.appraiser.companyName);
  });
  for (const p of Array.isArray((Ge = e == null ? void 0 : e.assignment) == null ? void 0 : Ge.borrowerNames) ? e.assignment.borrowerNames : [])
    u("Borrower", (C) => {
      a(S(C, "INDIVIDUAL/NAME"), "FullName", p);
    });
  const E = S(i, "VALUATION_REPORT");
  a(S(E, "VALUATION_REPORT_DETAIL"), "AppraiserFileIdentifier", (He = e == null ? void 0 : e.metadata) == null ? void 0 : He.appraisalId);
  const h = S(E, "APPROACH_TO_VALUE/SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL");
  a(h, "SalesComparisonCommentDescription", (ke = e == null ? void 0 : e.salesComparison) == null ? void 0 : ke.comments), q(h, "ValueIndicatedBySalesComparisonAmount", (Xe = e == null ? void 0 : e.reconciliation) == null ? void 0 : Xe.salesComparisonValue), ((qe = e == null ? void 0 : e.reconciliation) == null ? void 0 : qe.costApproachValue) !== null && ((ze = e == null ? void 0 : e.reconciliation) == null ? void 0 : ze.costApproachValue) !== void 0 && q(
    S(E, "APPROACH_TO_VALUE/COST_APPROACH/COST_APPROACH_DETAIL"),
    "ValueIndicatedByCostApproachAmount",
    e.reconciliation.costApproachValue
  ), ((Ze = e == null ? void 0 : e.reconciliation) == null ? void 0 : Ze.incomeApproachValue) !== null && ((We = e == null ? void 0 : e.reconciliation) == null ? void 0 : We.incomeApproachValue) !== void 0 && q(
    S(E, "APPROACH_TO_VALUE/INCOME_APPROACH/INCOME_APPROACH_DETAIL"),
    "ValueIndicatedByIncomeApproachAmount",
    e.reconciliation.incomeApproachValue
  );
  const _ = S(E, "VALUATION_RECONCILIATION"), O = S(_, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL");
  q(O, "OpinionOfValueAmount", (Qe = e == null ? void 0 : e.reconciliation) == null ? void 0 : Qe.indicatedValue), a(O, "AppraisalReportEffectiveDate", (Je = e == null ? void 0 : e.metadata) == null ? void 0 : Je.effectiveDate), a(O, "PropertyAsIsConditionRatingCode", (Ke = e == null ? void 0 : e.reconciliation) == null ? void 0 : Ke.asIsCondition), a(_, "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription", (et = e == null ? void 0 : e.reconciliation) == null ? void 0 : et.finalComments);
  const L = Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : [];
  if (L.length) {
    const p = S(E, "VALUATION_COMMENTARIES");
    for (const C of L) {
      const I = X("VALUATION_COMMENTARY");
      p.children.push(I), a(I, "ValuationAnalysisCategoryType", (C == null ? void 0 : C.title) || "General Addendum"), a(I, "ValuationCommentText", C == null ? void 0 : C.text);
    }
  }
  a(
    r,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    (tt = e == null ? void 0 : e.metadata) == null ? void 0 : tt.reportDate
  ), a(
    r,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DOCUMENT_CLASSIFICATION/DOCUMENT_CLASSES/DOCUMENT_CLASS/DocumentType",
    "AppraisalReport"
  );
  let m = 0;
  const b = [];
  for (const p of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    if (!(!p || !p.path)) {
      if (p.format && p.format !== "3.6") {
        b.push(p);
        continue;
      }
      a(i, p.path, p.value) ? m += 1 : Ct(s, {
        sourcePath: p.path,
        reason: "Unmapped 3.6 field could not be rebuilt at its recorded path",
        value: p.value
      });
    }
  if (m && At(s, `Restored ${m} unmapped 3.6 field(s) at their original paths.`), b.length && t.spilloverToAddendum !== !1) {
    const p = an(b);
    if (p) {
      const C = S(E, "VALUATION_COMMENTARIES"), I = X("VALUATION_COMMENTARY");
      C.children.push(I), a(I, "ValuationAnalysisCategoryType", "OtherSources"), a(I, "ValuationCommentText", p), fn(s, {
        sourcePaths: b.map((U) => U.path),
        targetPath: "VALUATION_REPORT/VALUATION_COMMENTARIES/VALUATION_COMMENTARY",
        strategy: "addendum",
        note: `${b.length} source-format field(s) had no 3.6 data point and were appended as a commentary`
      });
    }
  } else if (b.length)
    for (const p of b)
      Ct(s, {
        sourcePath: p.path,
        reason: "No 3.6 representation and spillover disabled",
        value: p.value
      });
  (st = (nt = e == null ? void 0 : e.subject) == null ? void 0 : nt.address) != null && st.street || dt(s, { targetPath: "subject.address.street" }), (((rt = e == null ? void 0 : e.reconciliation) == null ? void 0 : rt.indicatedValue) === null || ((it = e == null ? void 0 : e.reconciliation) == null ? void 0 : it.indicatedValue) === void 0) && dt(s, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const V = Array.isArray(t.attachments) ? t.attachments : [], F = rn(r), R = V.filter(
    (p) => (p == null ? void 0 : p.placeholder) && !F.includes(p.placeholder)
  );
  R.length && At(
    s,
    `${R.length} attachment(s) were not embedded in the 3.6 output; UAD 3.6 delivers documents as separate files. They remain in attachments[].`
  );
  const g = cn(F, V);
  return pn(s), n.info(`UAD 3.6 composed: ${s.message}`), s.combined.length && n.debug(`spilled: ${s.combined.map((p) => p.sourcePaths.join(", ")).join(" | ")}`), { xml: g, report: s };
}
function or(e) {
  if (typeof e != "string" || e.trim() === "") return "unknown";
  const t = (/<(?!\?|!)([A-Za-z_][\w.:-]*)/.exec(e) || [])[1] || "";
  if (t === "VALUATION_RESPONSE") return "2.6";
  if (t === "MESSAGE") {
    const n = /MISMOReferenceModelIdentifier\s*=\s*"([^"]+)"/.exec(e);
    return !n || n[1].startsWith("3.6") ? "3.6" : "custom";
  }
  return "unknown";
}
function lr(e, t = {}) {
  const n = pe("detect", t), s = t.sourceFormat || or(e);
  if (n.info(`format detected: ${s}`), s === "3.6") return Js(e, t);
  if (s === "2.6") return qs(e, t);
  throw new Error(`uad.js: unsupported or unknown UAD format (${s}).`);
}
function cr(e, t = {}) {
  var s;
  const n = t.target || "3.6";
  if (n === "3.6") return ir(e, { ...t, formType: "URAR" });
  if (n === "2.6") {
    const r = t.formType || ((s = e == null ? void 0 : e.metadata) == null ? void 0 : s.formType) || "1004";
    if (r !== "1004" && r !== "URAR")
      throw new Error(`uad.js: UAD 2.6 output supports Form 1004 only in v1.0 (got "${r}").`);
    return Bs(e, { ...t, formType: "1004" });
  }
  throw new Error(`uad.js: unsupported target format "${n}" (use "2.6" or "3.6").`);
}
function ar(e, t = {}) {
  const n = lr(e, t), { xml: s, report: r } = cr(n.data, {
    ...t,
    report: n.report,
    attachments: n.attachments
  });
  return { xml: s, data: n.data, attachments: n.attachments, report: r };
}
export {
  rn as buildXml,
  cr as composeUad,
  ar as convertUad,
  pe as createLogger,
  mt as createReport,
  dn as createUad36Record,
  or as detectUadFormat,
  pn as finalizeReport,
  lr as parseUad,
  nn as parseXml,
  cn as rehydrateBase64,
  on as stripBase64,
  Gs as uad36Defaults
};
