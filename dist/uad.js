var Xt = {}, pt = {};
(function(e) {
  const t = ":A-Za-z_\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD", n = t + "\\-.\\d\\u00B7\\u0300-\\u036F\\u203F-\\u2040", r = "[" + t + "][" + n + "]*", s = new RegExp("^" + r + "$"), i = function(f, u) {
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
    const u = s.exec(f);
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
  e.isName = c, e.getAllMatches = i, e.nameRegexp = r, e.DANGEROUS_PROPERTY_NAMES = l, e.criticalProperties = o;
})(pt);
const Ct = pt, An = {
  allowBooleanAttributes: !1,
  //A tag can have attributes without any value
  unpairedTags: []
};
Xt.validate = function(e, t) {
  t = Object.assign({}, An, t);
  const n = [];
  let r = !1, s = !1;
  e[0] === "\uFEFF" && (e = e.substr(1));
  for (let i = 0; i < e.length; i++)
    if (e[i] === "<" && e[i + 1] === "?") {
      if (i += 2, i = Vt(e, i), i.err) return i;
    } else if (e[i] === "<") {
      let c = i;
      if (i++, e[i] === "!") {
        i = xt(e, i);
        continue;
      } else {
        let l = !1;
        e[i] === "/" && (l = !0, i++);
        let o = "";
        for (; i < e.length && e[i] !== ">" && e[i] !== " " && e[i] !== "	" && e[i] !== `
` && e[i] !== "\r"; i++)
          o += e[i];
        if (o = o.trim(), o[o.length - 1] === "/" && (o = o.substring(0, o.length - 1), i--), !Rn(o)) {
          let E;
          return o.trim().length === 0 ? E = "Invalid space after '<'." : E = "Tag '" + o + "' is an invalid name.", y("InvalidTag", E, v(e, i));
        }
        const f = gn(e, i);
        if (f === !1)
          return y("InvalidAttr", "Attributes for '" + o + "' have open quote.", v(e, i));
        let u = f.value;
        if (i = f.index, u[u.length - 1] === "/") {
          const E = i - u.length;
          u = u.substring(0, u.length - 1);
          const h = vt(u, t);
          if (h === !0)
            r = !0;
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
              n.length == 0 && (s = !0);
            }
          } else return y("InvalidTag", "Closing tag '" + o + "' doesn't have proper closing.", v(e, i));
        else {
          const E = vt(u, t);
          if (E !== !0)
            return y(E.err.code, E.err.msg, v(e, i - u.length + E.err.line));
          if (s === !0)
            return y("InvalidXml", "Multiple possible root nodes found.", v(e, i));
          t.unpairedTags.indexOf(o) !== -1 || n.push({ tagName: o, tagStartPos: c }), r = !0;
        }
        for (i++; i < e.length; i++)
          if (e[i] === "<")
            if (e[i + 1] === "!") {
              i++, i = xt(e, i);
              continue;
            } else if (e[i + 1] === "?") {
              if (i = Vt(e, ++i), i.err) return i;
            } else
              break;
          else if (e[i] === "&") {
            const E = Sn(e, i);
            if (E == -1)
              return y("InvalidChar", "char '&' is not expected.", v(e, i));
            i = E;
          } else if (s === !0 && !Ft(e[i]))
            return y("InvalidXml", "Extra text at the end", v(e, i));
        e[i] === "<" && i--;
      }
    } else {
      if (Ft(e[i]))
        continue;
      return y("InvalidChar", "char '" + e[i] + "' is not expected.", v(e, i));
    }
  if (r) {
    if (n.length == 1)
      return y("InvalidTag", "Unclosed tag '" + n[0].tagName + "'.", v(e, n[0].tagStartPos));
    if (n.length > 0)
      return y("InvalidXml", "Invalid '" + JSON.stringify(n.map((i) => i.tagName), null, 4).replace(/\r?\n/g, "") + "' found.", { line: 1, col: 1 });
  } else return y("InvalidXml", "Start tag expected.", 1);
  return !0;
};
function Ft(e) {
  return e === " " || e === "	" || e === `
` || e === "\r";
}
function Vt(e, t) {
  const n = t;
  for (; t < e.length; t++)
    if (e[t] == "?" || e[t] == " ") {
      const r = e.substr(n, t - n);
      if (t > 5 && r === "xml")
        return y("InvalidXml", "XML declaration allowed only at the start of the document.", v(e, t));
      if (e[t] == "?" && e[t + 1] == ">") {
        t++;
        break;
      } else
        continue;
    }
  return t;
}
function xt(e, t) {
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
const hn = '"', mn = "'";
function gn(e, t) {
  let n = "", r = "", s = !1;
  for (; t < e.length; t++) {
    if (e[t] === hn || e[t] === mn)
      r === "" ? r = e[t] : r !== e[t] || (r = "");
    else if (e[t] === ">" && r === "") {
      s = !0;
      break;
    }
    n += e[t];
  }
  return r !== "" ? !1 : {
    value: n,
    index: t,
    tagClosed: s
  };
}
const In = new RegExp(`(\\s*)([^\\s=]+)(\\s*=)?(\\s*(['"])(([\\s\\S])*?)\\5)?`, "g");
function vt(e, t) {
  const n = Ct.getAllMatches(e, In), r = {};
  for (let s = 0; s < n.length; s++) {
    if (n[s][1].length === 0)
      return y("InvalidAttr", "Attribute '" + n[s][2] + "' has no space in starting.", ot(n[s]));
    if (n[s][3] !== void 0 && n[s][4] === void 0)
      return y("InvalidAttr", "Attribute '" + n[s][2] + "' is without value.", ot(n[s]));
    if (n[s][3] === void 0 && !t.allowBooleanAttributes)
      return y("InvalidAttr", "boolean attribute '" + n[s][2] + "' is not allowed.", ot(n[s]));
    const i = n[s][2];
    if (!On(i))
      return y("InvalidAttr", "Attribute '" + i + "' is an invalid name.", ot(n[s]));
    if (!r.hasOwnProperty(i))
      r[i] = 1;
    else
      return y("InvalidAttr", "Attribute '" + i + "' is repeated.", ot(n[s]));
  }
  return !0;
}
function Nn(e, t) {
  let n = /\d/;
  for (e[t] === "x" && (t++, n = /[\da-fA-F]/); t < e.length; t++) {
    if (e[t] === ";")
      return t;
    if (!e[t].match(n))
      break;
  }
  return -1;
}
function Sn(e, t) {
  if (t++, e[t] === ";")
    return -1;
  if (e[t] === "#")
    return t++, Nn(e, t);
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
function On(e) {
  return Ct.isName(e);
}
function Rn(e) {
  return Ct.isName(e);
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
const { DANGEROUS_PROPERTY_NAMES: qt, criticalProperties: Pn } = pt, zt = (e) => qt.includes(e) ? "__" + e : e, Zt = {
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
  onDangerousProperty: zt
};
function Cn(e, t) {
  if (typeof e != "string")
    return;
  const n = e.toLowerCase();
  if (qt.some((r) => n === r.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
  if (Pn.some((r) => n === r.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
}
function Wt(e) {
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
  } : Wt(!0);
}
const _n = function(e) {
  const t = Object.assign({}, Zt, e), n = [
    { value: t.attributeNamePrefix, name: "attributeNamePrefix" },
    { value: t.attributesGroupName, name: "attributesGroupName" },
    { value: t.textNodeName, name: "textNodeName" },
    { value: t.cdataPropName, name: "cdataPropName" },
    { value: t.commentPropName, name: "commentPropName" }
  ];
  for (const { value: r, name: s } of n)
    r && Cn(r, s);
  return t.onDangerousProperty === null && (t.onDangerousProperty = zt), t.processEntities = Wt(t.processEntities), t;
};
_t.buildOptions = _n;
_t.defaultOptions = Zt;
class yn {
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
var Ln = yn;
const Qt = pt;
let bn = class {
  constructor(t) {
    this.suppressValidationErr = !t, this.options = t || {};
  }
  readDocType(t, n) {
    const r = /* @__PURE__ */ Object.create(null);
    let s = 0;
    if (t[n + 3] === "O" && t[n + 4] === "C" && t[n + 5] === "T" && t[n + 6] === "Y" && t[n + 7] === "P" && t[n + 8] === "E") {
      n = n + 9;
      let i = 1, c = !1, l = !1, o = "";
      for (; n < t.length; n++)
        if (t[n] === "<" && !l) {
          if (c && oe(t, "!ENTITY", n)) {
            n += 7;
            let f, u;
            if ([f, u, n] = this.readEntityExp(t, n + 1, this.suppressValidationErr), u.indexOf("&") === -1) {
              if (this.options.enabled !== !1 && this.options.maxEntityCount != null && s >= this.options.maxEntityCount)
                throw new Error(
                  `Entity count (${s + 1}) exceeds maximum allowed (${this.options.maxEntityCount})`
                );
              const E = f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
              r[f] = {
                regx: RegExp(`&${E};`, "g"),
                val: u
              }, s++;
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
    return { entities: r, i: n };
  }
  readEntityExp(t, n) {
    n = Y(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]) && t[n] !== '"' && t[n] !== "'"; )
      r += t[n], n++;
    if (lt(r), n = Y(t, n), !this.suppressValidationErr) {
      if (t.substring(n, n + 6).toUpperCase() === "SYSTEM")
        throw new Error("External entities are not supported");
      if (t[n] === "%")
        throw new Error("Parameter entities are not supported");
    }
    let s = "";
    if ([n, s] = this.readIdentifierVal(t, n, "entity"), this.options.enabled !== !1 && this.options.maxEntitySize != null && s.length > this.options.maxEntitySize)
      throw new Error(
        `Entity "${r}" size (${s.length}) exceeds maximum allowed size (${this.options.maxEntitySize})`
      );
    return n--, [r, s, n];
  }
  readNotationExp(t, n) {
    n = Y(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      r += t[n], n++;
    !this.suppressValidationErr && lt(r), n = Y(t, n);
    const s = t.substring(n, n + 6).toUpperCase();
    if (!this.suppressValidationErr && s !== "SYSTEM" && s !== "PUBLIC")
      throw new Error(`Expected SYSTEM or PUBLIC, found "${s}"`);
    n += s.length, n = Y(t, n);
    let i = null, c = null;
    if (s === "PUBLIC")
      [n, i] = this.readIdentifierVal(t, n, "publicIdentifier"), n = Y(t, n), (t[n] === '"' || t[n] === "'") && ([n, c] = this.readIdentifierVal(t, n, "systemIdentifier"));
    else if (s === "SYSTEM" && ([n, c] = this.readIdentifierVal(t, n, "systemIdentifier"), !this.suppressValidationErr && !c))
      throw new Error("Missing mandatory system identifier for SYSTEM notation");
    return { notationName: r, publicIdentifier: i, systemIdentifier: c, index: --n };
  }
  readIdentifierVal(t, n, r) {
    let s = "";
    const i = t[n];
    if (i !== '"' && i !== "'")
      throw new Error(`Expected quoted string, found "${i}"`);
    for (n++; n < t.length && t[n] !== i; )
      s += t[n], n++;
    if (t[n] !== i)
      throw new Error(`Unterminated ${r} value`);
    return n++, [n, s];
  }
  readElementExp(t, n) {
    n = Y(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      r += t[n], n++;
    if (!this.suppressValidationErr && !Qt.isName(r))
      throw new Error(`Invalid element name: "${r}"`);
    n = Y(t, n);
    let s = "";
    if (t[n] === "E" && oe(t, "MPTY", n))
      n += 4;
    else if (t[n] === "A" && oe(t, "NY", n))
      n += 2;
    else if (t[n] === "(") {
      for (n++; n < t.length && t[n] !== ")"; )
        s += t[n], n++;
      if (t[n] !== ")")
        throw new Error("Unterminated content model");
    } else if (!this.suppressValidationErr)
      throw new Error(`Invalid Element Expression, found "${t[n]}"`);
    return {
      elementName: r,
      contentModel: s.trim(),
      index: n
    };
  }
  readAttlistExp(t, n) {
    n = Y(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      r += t[n], n++;
    lt(r), n = Y(t, n);
    let s = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      s += t[n], n++;
    if (!lt(s))
      throw new Error(`Invalid attribute name: "${s}"`);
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
      elementName: r,
      attributeName: s,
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
  for (let r = 0; r < t.length; r++)
    if (t[r] !== e[n + r + 1]) return !1;
  return !0;
}
function lt(e) {
  if (Qt.isName(e))
    return e;
  throw new Error(`Invalid entity name ${e}`);
}
var wn = bn;
const Mn = /^[-+]?0x[a-fA-F0-9]+$/, Un = /^([\-\+])?(0*)([0-9]*(\.[0-9]*)?)$/, Dn = {
  hex: !0,
  // oct: false,
  leadingZeros: !0,
  decimalPoint: ".",
  eNotation: !0
  //skipLike: /regex/
};
function $n(e, t = {}) {
  if (t = Object.assign({}, Dn, t), !e || typeof e != "string") return e;
  let n = e.trim();
  if (t.skipLike !== void 0 && t.skipLike.test(n)) return e;
  if (e === "0") return 0;
  if (t.hex && Mn.test(n))
    return Vn(n, 16);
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
    const r = Un.exec(n);
    if (r) {
      const s = r[1], i = r[2];
      let c = Fn(r[3]);
      if (!t.leadingZeros && i.length > 0 && s && n[2] !== ".") return e;
      if (!t.leadingZeros && i.length > 0 && !s && n[1] !== ".") return e;
      if (t.leadingZeros && i === e) return 0;
      {
        const l = Number(n), o = "" + l;
        return o.search(/[eE]/) !== -1 ? t.eNotation ? l : e : n.indexOf(".") !== -1 ? o === "0" && c === "" || o === c || s && o === "-" + c ? l : e : i ? c === o || s + c === o ? l : e : n === o || n === s + o ? l : e;
      }
    } else
      return e;
  }
}
function Fn(e) {
  return e && e.indexOf(".") !== -1 && (e = e.replace(/0+$/, ""), e === "." ? e = "0" : e[0] === "." ? e = "0" + e : e[e.length - 1] === "." && (e = e.substr(0, e.length - 1))), e;
}
function Vn(e, t) {
  if (parseInt) return parseInt(e, t);
  if (Number.parseInt) return Number.parseInt(e, t);
  if (window && window.parseInt) return window.parseInt(e, t);
  throw new Error("parseInt, Number.parseInt, window.parseInt are not supported");
}
var xn = $n;
function vn(e) {
  return typeof e == "function" ? e : Array.isArray(e) ? (t) => {
    for (const n of e)
      if (typeof n == "string" && t === n || n instanceof RegExp && n.test(t))
        return !0;
  } : () => !1;
}
var Yn = vn;
const Et = pt, ce = Ln, jn = wn, Bn = xn, Gn = Yn;
let Hn = class {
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
      num_dec: { regex: /&#([0-9]{1,7});/g, val: (n, r) => Yt(r, 10, "&#") },
      num_hex: { regex: /&#x([0-9a-fA-F]{1,6});/g, val: (n, r) => Yt(r, 16, "&#x") }
    }, this.addExternalEntities = kn, this.parseXml = Wn, this.parseTextData = Xn, this.resolveNameSpace = qn, this.buildAttributesMap = Zn, this.isItStopNode = er, this.replaceEntitiesValue = Jn, this.readStopNodeData = nr, this.saveTextToParentTag = Kn, this.addChild = Qn, this.ignoreAttributesFn = Gn(this.options.ignoreAttributes), this.entityExpansionCount = 0, this.currentExpandedLength = 0, this.options.stopNodes && this.options.stopNodes.length > 0) {
      this.stopNodesExact = /* @__PURE__ */ new Set(), this.stopNodesWildcard = /* @__PURE__ */ new Set();
      for (let n = 0; n < this.options.stopNodes.length; n++) {
        const r = this.options.stopNodes[n];
        typeof r == "string" && (r.startsWith("*.") ? this.stopNodesWildcard.add(r.substring(2)) : this.stopNodesExact.add(r));
      }
    }
  }
};
function kn(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const r = t[n], s = r.replace(/[.\-+*:]/g, "\\.");
    this.lastEntities[r] = {
      regex: new RegExp("&" + s + ";", "g"),
      val: e[r]
    };
  }
}
function Xn(e, t, n, r, s, i, c) {
  if (e !== void 0 && (this.options.trimValues && !r && (e = e.trim()), e.length > 0)) {
    c || (e = this.replaceEntitiesValue(e, t, n));
    const l = this.options.tagValueProcessor(t, e, n, s, i);
    return l == null ? e : typeof l != typeof e || l !== e ? l : this.options.trimValues ? Ot(e, this.options.parseTagValue, this.options.numberParseOptions) : e.trim() === e ? Ot(e, this.options.parseTagValue, this.options.numberParseOptions) : e;
  }
}
function qn(e) {
  if (this.options.removeNSPrefix) {
    const t = e.split(":"), n = e.charAt(0) === "/" ? "/" : "";
    if (t[0] === "xmlns")
      return "";
    t.length === 2 && (e = n + t[1]);
  }
  return e;
}
const zn = new RegExp(`([^\\s=]+)\\s*(=\\s*(['"])([\\s\\S]*?)\\3)?`, "gm");
function Zn(e, t, n) {
  if (this.options.ignoreAttributes !== !0 && typeof e == "string") {
    const r = Et.getAllMatches(e, zn), s = r.length, i = {};
    for (let c = 0; c < s; c++) {
      const l = this.resolveNameSpace(r[c][1]);
      if (this.ignoreAttributesFn(l, t))
        continue;
      let o = r[c][4], f = this.options.attributeNamePrefix + l;
      if (l.length)
        if (this.options.transformAttributeName && (f = this.options.transformAttributeName(f)), f = rr(f, this.options), o !== void 0) {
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
const Wn = function(e) {
  e = e.replace(/\r\n?/g, `
`);
  const t = new ce("!xml");
  let n = t, r = "", s = "";
  this.entityExpansionCount = 0, this.currentExpandedLength = 0;
  const i = new jn(this.options.processEntities);
  for (let c = 0; c < e.length; c++)
    if (e[c] === "<")
      if (e[c + 1] === "/") {
        const o = le(e, ">", c, "Closing Tag is not closed.");
        let f = e.substring(c + 2, o).trim();
        if (this.options.removeNSPrefix) {
          const h = f.indexOf(":");
          h !== -1 && (f = f.substr(h + 1));
        }
        this.options.transformTagName && (f = this.options.transformTagName(f)), n && (r = this.saveTextToParentTag(r, n, s));
        const u = s.substring(s.lastIndexOf(".") + 1);
        if (f && this.options.unpairedTags.indexOf(f) !== -1)
          throw new Error(`Unpaired tag can not be used as closing tag: </${f}>`);
        let E = 0;
        u && this.options.unpairedTags.indexOf(u) !== -1 ? (E = s.lastIndexOf(".", s.lastIndexOf(".") - 1), this.tagsNodeStack.pop()) : E = s.lastIndexOf("."), s = s.substring(0, E), n = this.tagsNodeStack.pop(), r = "", c = o;
      } else if (e[c + 1] === "?") {
        let o = St(e, c, !1, "?>");
        if (!o) throw new Error("Pi Tag is not closed.");
        if (r = this.saveTextToParentTag(r, n, s), !(this.options.ignoreDeclaration && o.tagName === "?xml" || this.options.ignorePiTags)) {
          const f = new ce(o.tagName);
          f.add(this.options.textNodeName, ""), o.tagName !== o.tagExp && o.attrExpPresent && (f[":@"] = this.buildAttributesMap(o.tagExp, s, o.tagName)), this.addChild(n, f, s, c);
        }
        c = o.closeIndex + 1;
      } else if (e.substr(c + 1, 3) === "!--") {
        const o = le(e, "-->", c + 4, "Comment is not closed.");
        if (this.options.commentPropName) {
          const f = e.substring(c + 4, o - 2);
          r = this.saveTextToParentTag(r, n, s), n.add(this.options.commentPropName, [{ [this.options.textNodeName]: f }]);
        }
        c = o;
      } else if (e.substr(c + 1, 2) === "!D") {
        const o = i.readDocType(e, c);
        this.docTypeEntities = o.entities, c = o.i;
      } else if (e.substr(c + 1, 2) === "![") {
        const o = le(e, "]]>", c, "CDATA is not closed.") - 2, f = e.substring(c + 9, o);
        r = this.saveTextToParentTag(r, n, s);
        let u = this.parseTextData(f, n.tagname, s, !0, !1, !0, !0);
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
        n && r && n.tagname !== "!xml" && (r = this.saveTextToParentTag(r, n, s, !1));
        const O = n;
        O && this.options.unpairedTags.indexOf(O.tagname) !== -1 && (n = this.tagsNodeStack.pop(), s = s.substring(0, s.lastIndexOf("."))), f !== t.tagname && (s += s ? "." + f : f);
        const L = c;
        if (this.isItStopNode(this.stopNodesExact, this.stopNodesWildcard, s, f)) {
          let m = "";
          if (E.length > 0 && E.lastIndexOf("/") === E.length - 1)
            f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), s = s.substr(0, s.length - 1), E = f) : E = E.substr(0, E.length - 1), c = o.closeIndex;
          else if (this.options.unpairedTags.indexOf(f) !== -1)
            c = o.closeIndex;
          else {
            const F = this.readStopNodeData(e, u, _ + 1);
            if (!F) throw new Error(`Unexpected end of ${u}`);
            c = F.i, m = F.tagContent;
          }
          const b = new ce(f);
          f !== E && h && (b[":@"] = this.buildAttributesMap(E, s, f)), m && (m = this.parseTextData(m, f, s, !0, h, !0, !0)), s = s.substr(0, s.lastIndexOf(".")), b.add(this.options.textNodeName, m), this.addChild(n, b, s, L);
        } else {
          if (E.length > 0 && E.lastIndexOf("/") === E.length - 1) {
            if (f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), s = s.substr(0, s.length - 1), E = f) : E = E.substr(0, E.length - 1), this.options.transformTagName) {
              const b = this.options.transformTagName(f);
              E === f && (E = b), f = b;
            }
            const m = new ce(f);
            f !== E && h && (m[":@"] = this.buildAttributesMap(E, s, f)), this.addChild(n, m, s, L), s = s.substr(0, s.lastIndexOf("."));
          } else if (this.options.unpairedTags.indexOf(f) !== -1) {
            const m = new ce(f);
            f !== E && h && (m[":@"] = this.buildAttributesMap(E, s)), this.addChild(n, m, s, L), s = s.substr(0, s.lastIndexOf(".")), c = o.closeIndex;
            continue;
          } else {
            const m = new ce(f);
            if (this.tagsNodeStack.length > this.options.maxNestedTags)
              throw new Error("Maximum nested tags exceeded");
            this.tagsNodeStack.push(n), f !== E && h && (m[":@"] = this.buildAttributesMap(E, s, f)), this.addChild(n, m, s), n = m;
          }
          r = "", c = _;
        }
      }
    else
      r += e[c];
  return t.child;
};
function Qn(e, t, n, r) {
  this.options.captureMetaData || (r = void 0);
  const s = this.options.updateTag(t.tagname, n, t[":@"]);
  s === !1 || (typeof s == "string" && (t.tagname = s), e.addChild(t, r));
}
const Jn = function(e, t, n) {
  if (e.indexOf("&") === -1)
    return e;
  const r = this.options.processEntities;
  if (!r.enabled || r.allowedTags && !r.allowedTags.includes(t) || r.tagFilter && !r.tagFilter(t, n))
    return e;
  for (let s in this.docTypeEntities) {
    const i = this.docTypeEntities[s], c = e.match(i.regx);
    if (c) {
      if (this.entityExpansionCount += c.length, r.maxTotalExpansions && this.entityExpansionCount > r.maxTotalExpansions)
        throw new Error(
          `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${r.maxTotalExpansions}`
        );
      const l = e.length;
      if (e = e.replace(i.regx, i.val), r.maxExpandedLength && (this.currentExpandedLength += e.length - l, this.currentExpandedLength > r.maxExpandedLength))
        throw new Error(
          `Total expanded content size exceeded: ${this.currentExpandedLength} > ${r.maxExpandedLength}`
        );
    }
  }
  if (e.indexOf("&") === -1) return e;
  for (const s of Object.keys(this.lastEntities)) {
    const i = this.lastEntities[s], c = e.match(i.regex);
    if (c && (this.entityExpansionCount += c.length, r.maxTotalExpansions && this.entityExpansionCount > r.maxTotalExpansions))
      throw new Error(
        `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${r.maxTotalExpansions}`
      );
    e = e.replace(i.regex, i.val);
  }
  if (e.indexOf("&") === -1) return e;
  if (this.options.htmlEntities)
    for (const s of Object.keys(this.htmlEntities)) {
      const i = this.htmlEntities[s], c = e.match(i.regex);
      if (c && (this.entityExpansionCount += c.length, r.maxTotalExpansions && this.entityExpansionCount > r.maxTotalExpansions))
        throw new Error(
          `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${r.maxTotalExpansions}`
        );
      e = e.replace(i.regex, i.val);
    }
  return e = e.replace(this.ampEntity.regex, this.ampEntity.val), e;
};
function Kn(e, t, n, r) {
  return e && (r === void 0 && (r = t.child.length === 0), e = this.parseTextData(
    e,
    t.tagname,
    n,
    !1,
    t[":@"] ? Object.keys(t[":@"]).length !== 0 : !1,
    r
  ), e !== void 0 && e !== "" && t.add(this.options.textNodeName, e), e = ""), e;
}
function er(e, t, n, r) {
  return !!(t && t.has(r) || e && e.has(n));
}
function tr(e, t, n = ">") {
  let r, s = "";
  for (let i = t; i < e.length; i++) {
    let c = e[i];
    if (r)
      c === r && (r = "");
    else if (c === '"' || c === "'")
      r = c;
    else if (c === n[0])
      if (n[1]) {
        if (e[i + 1] === n[1])
          return {
            data: s,
            index: i
          };
      } else
        return {
          data: s,
          index: i
        };
    else c === "	" && (c = " ");
    s += c;
  }
}
function le(e, t, n, r) {
  const s = e.indexOf(t, n);
  if (s === -1)
    throw new Error(r);
  return s + t.length - 1;
}
function St(e, t, n, r = ">") {
  const s = tr(e, t + 1, r);
  if (!s) return;
  let i = s.data;
  const c = s.index, l = i.search(/\s/);
  let o = i, f = !0;
  l !== -1 && (o = i.substring(0, l), i = i.substring(l + 1).trimStart());
  const u = o;
  if (n) {
    const E = o.indexOf(":");
    E !== -1 && (o = o.substr(E + 1), f = o !== s.data.substr(E + 1));
  }
  return {
    tagName: o,
    tagExp: i,
    closeIndex: c,
    attrExpPresent: f,
    rawTagName: u
  };
}
function nr(e, t, n) {
  const r = n;
  let s = 1;
  for (; n < e.length; n++)
    if (e[n] === "<")
      if (e[n + 1] === "/") {
        const i = le(e, ">", n, `${t} is not closed`);
        if (e.substring(n + 2, i).trim() === t && (s--, s === 0))
          return {
            tagContent: e.substring(r, n),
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
        i && ((i && i.tagName) === t && i.tagExp[i.tagExp.length - 1] !== "/" && s++, n = i.closeIndex);
      }
}
function Ot(e, t, n) {
  if (t && typeof e == "string") {
    const r = e.trim();
    return r === "true" ? !0 : r === "false" ? !1 : Bn(e, n);
  } else
    return Et.isExist(e) ? e : "";
}
function Yt(e, t, n) {
  const r = Number.parseInt(e, t);
  return r >= 0 && r <= 1114111 ? String.fromCodePoint(r) : n + e + ";";
}
function rr(e, t) {
  if (Et.criticalProperties.includes(e))
    throw new Error(`[SECURITY] Invalid name: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`);
  return Et.DANGEROUS_PROPERTY_NAMES.includes(e) ? t.onDangerousProperty(e) : e;
}
var sr = Hn, Jt = {};
function ir(e, t) {
  return Kt(e, t);
}
function Kt(e, t, n) {
  let r;
  const s = {};
  for (let i = 0; i < e.length; i++) {
    const c = e[i], l = or(c);
    let o = "";
    if (n === void 0 ? o = l : o = n + "." + l, l === t.textNodeName)
      r === void 0 ? r = c[l] : r += "" + c[l];
    else {
      if (l === void 0)
        continue;
      if (c[l]) {
        let f = Kt(c[l], t, o);
        const u = cr(f, t);
        c[":@"] ? lr(f, c[":@"], o, t) : Object.keys(f).length === 1 && f[t.textNodeName] !== void 0 && !t.alwaysCreateTextNode ? f = f[t.textNodeName] : Object.keys(f).length === 0 && (t.alwaysCreateTextNode ? f[t.textNodeName] = "" : f = ""), s[l] !== void 0 && s.hasOwnProperty(l) ? (Array.isArray(s[l]) || (s[l] = [s[l]]), s[l].push(f)) : t.isArray(l, o, u) ? s[l] = [f] : s[l] = f;
      }
    }
  }
  return typeof r == "string" ? r.length > 0 && (s[t.textNodeName] = r) : r !== void 0 && (s[t.textNodeName] = r), s;
}
function or(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const r = t[n];
    if (r !== ":@") return r;
  }
}
function lr(e, t, n, r) {
  if (t) {
    const s = Object.keys(t), i = s.length;
    for (let c = 0; c < i; c++) {
      const l = s[c];
      r.isArray(l, n + "." + l, !0, !0) ? e[l] = [t[l]] : e[l] = t[l];
    }
  }
}
function cr(e, t) {
  const { textNodeName: n } = t, r = Object.keys(e).length;
  return !!(r === 0 || r === 1 && (e[n] || typeof e[n] == "boolean" || e[n] === 0));
}
Jt.prettify = ir;
const { buildOptions: ur } = _t, fr = sr, { prettify: pr } = Jt, ar = Xt;
let Er = class {
  constructor(t) {
    this.externalEntities = {}, this.options = ur(t);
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
      const i = ar.validate(t, n);
      if (i !== !0)
        throw Error(`${i.err.msg}:${i.err.line}:${i.err.col}`);
    }
    const r = new fr(this.options);
    r.addExternalEntities(this.externalEntities);
    const s = r.parseXml(t);
    return this.options.preserveOrder || s === void 0 ? s : pr(s, this.options);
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
var dr = Er;
const Tr = dr;
var Ar = {
  XMLParser: Tr
};
function pe(e, t = {}) {
  const n = t.debug === !0, r = t.silent === !0, s = `[uad-js:${e}]`;
  return {
    /** High-level lifecycle milestone. Always shown unless silent. */
    info(...i) {
      r || console.log(s, ...i);
    },
    /** Field-by-field detail. Only with `options.debug === true`. */
    debug(...i) {
      !r && n && console.log(s, ...i);
    },
    /** Recoverable problem worth a warning. */
    warn(...i) {
      r || console.warn(s, ...i);
    }
  };
}
const hr = pe("codec"), fe = "#text", jt = ":@", Bt = "#comment", mr = "?xml", en = '<?xml version="1.0" encoding="UTF-8"?>', tn = "@@UADJS_B64_", gr = "@@", Ir = /^([^[\]]+)(?:\[(\d+)\])?$/;
function X(e, t = {}, n = "", r = []) {
  return { name: e, attrs: { ...t }, text: n, children: r };
}
function nn(e) {
  const t = [];
  let n = "";
  for (const r of e) {
    if (r === null || typeof r != "object") continue;
    if (r[fe] !== void 0) {
      const c = r[fe];
      typeof c == "string" ? n += c : c && c[fe] !== void 0 && (n += String(c[fe]));
      continue;
    }
    if (r[Bt] !== void 0 || r[mr] !== void 0) continue;
    const s = Object.keys(r).find((c) => c !== jt && c !== fe && c !== Bt);
    if (!s) continue;
    const i = nn(r[s] || []);
    t.push(X(s, r[jt] || {}, i.text, i.elements));
  }
  return { elements: t, text: n };
}
function rn(e) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error("uad.js: XML input must be a non-empty string.");
  const n = new Ar.XMLParser({
    preserveOrder: !0,
    ignoreAttributes: !1,
    attributeNamePrefix: "",
    textNodeName: fe,
    trimValues: !0,
    parseTagValue: !1,
    parseAttributeValue: !1,
    processEntities: !0,
    allowBooleanAttributes: !0
  }).parse(e), s = nn(n).elements[0];
  if (!s) throw new Error("uad.js: malformed payload, no root element found.");
  return { declaration: en, root: s };
}
const Nr = { "&": "&amp;", "<": "&lt;", ">": "&gt;" }, Sr = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
function Or(e) {
  return String(e).replace(/[&<>]/g, (t) => Nr[t]);
}
function Rr(e) {
  return String(e).replace(/[&<>"]/g, (t) => Sr[t]);
}
function gt(e) {
  const t = Object.entries(e.attrs || {}).filter(([, n]) => n != null && n !== "").map(([n, r]) => ` ${n}="${Rr(r)}"`).join("");
  return `<${e.name}${t}`;
}
function sn(e, t, n, r) {
  const s = r.repeat(t);
  if (e.children && e.children.length > 0) {
    n.push(`${s}${gt(e)}>`);
    for (const c of e.children) sn(c, t + 1, n, r);
    n.push(`${s}</${e.name}>`);
    return;
  }
  const i = e.text === void 0 || e.text === null ? "" : String(e.text).trim();
  if (i === "") {
    n.push(`${s}${gt(e)}/>`);
    return;
  }
  n.push(`${s}${gt(e)}>${Or(i)}</${e.name}>`);
}
function on(e, t = {}) {
  const n = t.declaration === void 0 ? en : t.declaration, r = t.pretty !== !1, s = [];
  return n && s.push(n), sn(e, 0, s, r ? "  " : ""), r ? `${s.join(`
`)}
` : s.join("");
}
function yt(e) {
  return e && e.children || [];
}
function B(e, t) {
  return !e || !e.children ? null : e.children.find((n) => n.name === t) || null;
}
function Gt(e, t) {
  return !e || !e.children ? [] : e.children.filter((n) => n.name === t);
}
function te(e, t) {
  if (!e) return null;
  if (e.name === t) return e;
  for (const n of yt(e)) {
    const r = te(n, t);
    if (r) return r;
  }
  return null;
}
function Rt(e, t, n = []) {
  if (!e) return n;
  for (const r of yt(e))
    r.name === t && n.push(r), Rt(r, t, n);
  return n;
}
function ft(e, t, n = []) {
  for (const r of yt(e))
    t(r) && n.push(r), ft(r, t, n);
  return n;
}
function ht(e) {
  return e ? (e.text === void 0 || e.text === null ? "" : String(e.text)).trim() : "";
}
function $(e, t) {
  return ht(B(e, t));
}
function k(e, t, n = "") {
  if (!e || !e.attrs) return n;
  const r = e.attrs[t];
  return r == null ? n : String(r);
}
function Pr(e, t) {
  return e.text = t == null ? "" : String(t), e;
}
function Cr(e, t) {
  const n = Ir.exec(t);
  return n ? { name: n[1], index: n[2] === void 0 ? 0 : Number(n[2]) } : null;
}
function _r(e, t) {
  const n = Cr(e, t);
  if (!n) return null;
  const r = e.children.filter((s) => s.name === n.name);
  for (; r.length <= n.index; ) {
    const s = X(n.name);
    e.children.push(s), r.push(s);
  }
  return r[n.index];
}
function Lt(e) {
  const t = e.lastIndexOf("@");
  return t === -1 ? { segments: e.split("/").filter(Boolean), attribute: null } : { segments: e.slice(0, t).split("/").filter(Boolean), attribute: e.slice(t + 1) };
}
function a(e, t, n) {
  if (n == null || String(n).trim() === "") return !1;
  const { segments: r, attribute: s } = Lt(t);
  let i = e;
  for (const c of r)
    if (i = _r(i, c), !i) return !1;
  return s ? i.attrs[s] = String(n) : Pr(i, n), !0;
}
function yr(e, t) {
  const n = Math.max(0, t - 400), s = [...e.slice(n, t).matchAll(/<MIMETypeIdentifier>\s*([^<]+?)\s*<\/MIMETypeIdentifier>/g)];
  return s.length ? s[s.length - 1][1] : "";
}
function ln(e, t = {}) {
  const n = t.minBase64Length ?? 512, r = [], s = e.replace(/>([A-Za-z0-9+/=\s]{64,})</g, (i, c, l) => {
    if (c.includes(" ")) return i;
    const o = c.replace(/\s+/g, "");
    if (o.length < n || o.length % 4 !== 0) return i;
    const f = (/([A-Za-z_][\w.:-]*)[^<>]*>\s*$/.exec(e.slice(Math.max(0, l - 200), l + 1)) || [])[1] || "";
    if (!(/[+/=]/.test(o) || /(Data|Document|Image|File|Base64|Embedded|Object)/i.test(f))) return i;
    const E = r.length, h = `${tn}${E}${gr}`;
    return r.push({
      id: `attachment-${E + 1}`,
      placeholder: h,
      mimeType: yr(e, l),
      length: o.length,
      base64: o
    }), `>${h}<`;
  });
  return r.length && hr.info(`extracted ${r.length} base64 attachment(s) from XML`), { xml: s, attachments: r };
}
function Ht(e, t) {
  const n = e.children.filter((r) => r.name === t.name);
  return n.length > 1 ? `${t.name}[${n.indexOf(t)}]` : t.name;
}
function cn(e, t, n = {}) {
  const r = n.format || "", s = n.consumedAttributes || null, i = n.excludeAttribute || ((o) => o === "xmlns" || o.startsWith("xmlns:") || o.startsWith("xlink:")), c = [], l = (o, f) => {
    if (!t.has(o)) {
      const u = s ? s.get(o) : null;
      for (const [E, h] of Object.entries(o.attrs || {}))
        i(E) || u && u.has(E) || c.push({ path: `${f}@${E}`, label: E, value: String(h), format: r });
    }
    if (o.children.length === 0) {
      const u = ht(o);
      u && !t.has(o) && c.push({ path: f, label: o.name, value: u, format: r });
      return;
    }
    for (const u of o.children) l(u, `${f}/${Ht(o, u)}`);
  };
  for (const o of e.children) l(o, Ht(e, o));
  return c;
}
function un(e, t = []) {
  if (!t || t.length === 0) return e;
  let n = e;
  for (const r of t)
    !r || !r.placeholder || (n = n.split(r.placeholder).join(r.base64));
  return n;
}
const kt = 120;
function fn(e) {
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
  return t = t.replace(/\s+/g, " ").trim(), t.length > kt ? `${t.slice(0, kt)}…` : t;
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
function Pt(e, { sourcePath: t, reason: n = "No target representation", value: r }) {
  return e.dropped.push({ sourcePath: t, reason: n, valuePreview: fn(r) }), e;
}
function pn(e, { sourcePaths: t, targetPath: n, strategy: r = "addendum", note: s = "" }) {
  return e.combined.push({ sourcePaths: [].concat(t), targetPath: n, strategy: r, note: s }), e;
}
function dt(e, { targetPath: t, severity: n = "warn" }) {
  return e.missing.push({ targetPath: t, severity: n }), e;
}
function Tt(e, t) {
  return e.notes.push(String(t)), e;
}
function an(e) {
  const t = e.sourceFormat ? `UAD ${e.sourceFormat}` : "UAD source", n = e.targetFormat ? `UAD ${e.targetFormat}` : "UAD target", r = e.formType ? ` (${e.formType})` : "";
  return e.message = `Converted ${t} -> ${n}${r}: ${e.dropped.length} dropped, ${e.combined.length} combined/spilled to addendum, ${e.missing.length} missing.`, e;
}
function Lr(e) {
  return e == null ? !0 : typeof e == "string" ? e.trim() === "" : Array.isArray(e) ? e.length === 0 : !1;
}
const br = 2e3;
function wr(e, t) {
  if (Lr(t)) return !0;
  const n = String(t);
  if (n.includes(tn) || n.length > br) return !0;
  const r = String(e).toLowerCase();
  return !!(r.includes("xlink") || r.endsWith("mismoversionid") || r.endsWith(".base64") || r.endsWith(".placeholder") || r.endsWith(".mimetype"));
}
function Mr(e) {
  return (String(e).split(".").pop() || String(e)).replace(/\[\d+\]/g, "").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (r) => r.toUpperCase());
}
function En(e) {
  return e.filter((t) => !wr(t.path, t.value)).map((t) => `${Mr(t.path)}: ${fn(t.value)}`).join(`
`);
}
const ee = {
  formType: "1004",
  formTypeCode: "FNM1004",
  reportContentName: "Uniform Residential Appraisal Report",
  addendumType: "AdditionalFeatures",
  addendumCommentPath: "PROPERTY/PROPERTY_ANALYSIS@_Comment"
}, At = "COMPARISON_DETAIL_EXTENSION/COMPARISON_DETAIL_EXTENSION_SECTION/COMPARISON_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_DETAIL", T = {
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
}, Ur = {
  Over75: "Over75Percent",
  "25To75": "25To75Percent",
  Under25: "Under25Percent"
}, Dr = {
  Over75Percent: "Over75",
  "25To75Percent": "25To75",
  Under25Percent: "Under25"
};
function $r(e) {
  return e !== "PrimaryDwelling";
}
function Fr(e) {
  if (e == null || String(e).trim() === "") return null;
  const t = String(e).trim(), [n, r] = t.split("."), s = Number(n) || 0, i = r && r[0] !== "0" ? 1 : 0;
  return s + i * 0.5;
}
function Vr(e) {
  const t = Number(e);
  if (!Number.isFinite(t)) return "";
  const n = Math.floor(t);
  return (t - n >= 0.5 ? 1 : 0) ? `${n}.1` : String(n);
}
function xr(e) {
  const t = /^(\d{4})-(\d{2})/.exec(String(e || "").trim());
  return t ? `${t[2]}/${t[1].slice(2)}` : "";
}
function vr(e) {
  const t = /^(\d{2})\/(\d{2}|\d{4})$/.exec(String(e || "").trim());
  return t ? `${t[2].length === 2 ? `20${t[2]}` : t[2]}-${t[1]}` : "";
}
const Yr = "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION";
function jr() {
  return X("VALUATION_RESPONSE");
}
function N(e, t) {
  const n = t.split("/").filter(Boolean);
  let r = e;
  for (const s of n) {
    const i = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(s);
    if (!i) return r;
    const c = i[2] === void 0 ? 0 : Number(i[2]), l = r.children.filter((o) => o.name === i[1]);
    for (; l.length <= c; ) {
      const o = X(i[1]);
      r.children.push(o), l.push(o);
    }
    r = l[c];
  }
  return r;
}
function H(e, t, n) {
  n == null || n === "" || a(e, t, String(n));
}
function Br(e) {
  var l, o, f;
  const t = [], n = Array.isArray((l = e == null ? void 0 : e.improvements) == null ? void 0 : l.structures) ? e.improvements.structures : [], r = n.filter(
    (u) => $r((u == null ? void 0 : u.structureType) || "PrimaryDwelling")
  );
  r.length && t.push({
    sourcePaths: r.map(
      (u) => `improvements.structures[${n.indexOf(u)}]`
    ),
    note: `${r.length} structure(s) have no UAD 2.6 data point (ADU, detached garage) and were appended to the addendum`,
    entries: r.flatMap((u) => [
      { path: "improvements.structures.structureType", value: u == null ? void 0 : u.structureType },
      { path: "improvements.structures.yearBuilt", value: u == null ? void 0 : u.yearBuilt },
      { path: "improvements.structures.glaSqFt", value: u == null ? void 0 : u.glaSqFt },
      { path: "improvements.structures.bedrooms", value: u == null ? void 0 : u.bedrooms },
      { path: "improvements.structures.bathrooms", value: u == null ? void 0 : u.bathrooms },
      { path: "improvements.structures.conditionRating", value: u == null ? void 0 : u.conditionRating },
      { path: "improvements.structures.qualityRating", value: u == null ? void 0 : u.qualityRating }
    ])
  });
  const s = ((o = n[0]) == null ? void 0 : o.defects) || [];
  s.length && t.push({
    sourcePaths: s.map((u, E) => `improvements.structures[0].defects[${E}]`),
    note: `${s.length} defect(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: s.flatMap((u) => [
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
function Gr(e, t = {}) {
  var Z, W, ne, re, ae, Ee, de, Te, Ae, he, me, ge, Ie, Ne, Se, Oe, Re, Pe, Ce, _e, ye, Le, be, we, Me, Ue, De, $e, Fe, Ve, xe, ve, Ye, je, Be, Ge, He, ke, Xe, qe, ze, Ze, We, Qe, Je, Ke, et, tt, nt, rt, st, it, p, P, I, U, D, Q, J, K;
  const n = pe("compose", t), r = t.report || mt();
  r.sourceFormat = r.sourceFormat || ((Z = e == null ? void 0 : e.metadata) == null ? void 0 : Z.sourceFormat) || "3.6", r.targetFormat = "2.6", r.formType = t.formType || ee.formType;
  const s = jr(), i = N(s, T.property);
  a(N(s, T.report), "@AppraisalFormType", ee.formTypeCode), a(N(s, T.report), "@AppraiserAdditionalFileIdentifier", (W = e == null ? void 0 : e.metadata) == null ? void 0 : W.appraisalId), a(N(s, T.report), "@AppraiserReportSignedDate", (ne = e == null ? void 0 : e.metadata) == null ? void 0 : ne.reportDate), a(N(s, "REPORT/FORM"), "@AppraisalReportContentName", ee.reportContentName), a(N(s, T.lender), "@_UnparsedName", (re = e == null ? void 0 : e.assignment) == null ? void 0 : re.lenderName), a(N(s, T.lender), "@AppraisalFormsUnparsedAddress", (ae = e == null ? void 0 : e.assignment) == null ? void 0 : ae.lenderAddress), a(N(s, T.amc), "@GSEManagementCompanyName", (Ee = e == null ? void 0 : e.assignment) == null ? void 0 : Ee.amcName);
  const c = N(s, T.appraiser);
  a(c, "@_Name", (Te = (de = e == null ? void 0 : e.assignment) == null ? void 0 : de.appraiser) == null ? void 0 : Te.name);
  const l = N(s, T.appraiserLicense);
  a(l, "@_Type", ((he = (Ae = e == null ? void 0 : e.assignment) == null ? void 0 : Ae.appraiser) == null ? void 0 : he.licenseType) || "License"), a(l, "@_Identifier", (ge = (me = e == null ? void 0 : e.assignment) == null ? void 0 : me.appraiser) == null ? void 0 : ge.licenseId), a(l, "@_State", (Ne = (Ie = e == null ? void 0 : e.assignment) == null ? void 0 : Ie.appraiser) == null ? void 0 : Ne.state), (Array.isArray((Se = e == null ? void 0 : e.assignment) == null ? void 0 : Se.borrowerNames) ? e.assignment.borrowerNames : []).forEach((d, x) => {
    a(N(s, x === 0 ? T.borrowerName : `${T.borrowerName}[${x}]`), "@GSEBorrowerName", d);
  }), a(i, "@_StreetAddress", (Re = (Oe = e == null ? void 0 : e.subject) == null ? void 0 : Oe.address) == null ? void 0 : Re.street), a(i, "@_StreetAddress2", (Ce = (Pe = e == null ? void 0 : e.subject) == null ? void 0 : Pe.address) == null ? void 0 : Ce.unit), a(i, "@_City", (ye = (_e = e == null ? void 0 : e.subject) == null ? void 0 : _e.address) == null ? void 0 : ye.city), a(i, "@_State", (be = (Le = e == null ? void 0 : e.subject) == null ? void 0 : Le.address) == null ? void 0 : be.state), a(i, "@_PostalCode", (Me = (we = e == null ? void 0 : e.subject) == null ? void 0 : we.address) == null ? void 0 : Me.zip), a(i, "@_County", (De = (Ue = e == null ? void 0 : e.subject) == null ? void 0 : Ue.address) == null ? void 0 : De.county), a(N(s, T.legalDescription), "@_TextDescription", ($e = e == null ? void 0 : e.subject) == null ? void 0 : $e.legalDescription), a(N(s, T.parcel), "@GSEAssessorsParcelIdentifier", (Fe = e == null ? void 0 : e.subject) == null ? void 0 : Fe.parcelId);
  const f = N(s, T.salesContract);
  H(f, "@_Amount", (xe = (Ve = e == null ? void 0 : e.assignment) == null ? void 0 : Ve.contract) == null ? void 0 : xe.salePrice), a(f, "@_Date", (Ye = (ve = e == null ? void 0 : e.assignment) == null ? void 0 : ve.contract) == null ? void 0 : Ye.contractDate), ((Be = (je = e == null ? void 0 : e.assignment) == null ? void 0 : je.contract) == null ? void 0 : Be.isArmLength) !== null && ((He = (Ge = e == null ? void 0 : e.assignment) == null ? void 0 : Ge.contract) == null ? void 0 : He.isArmLength) !== void 0 && a(f, "@_ArmsLengthIndicator", e.assignment.contract.isArmLength ? "Y" : "N");
  const u = N(s, T.site);
  a(u, "@_AreaDescription", ((ke = e == null ? void 0 : e.site) == null ? void 0 : ke.areaDescription) || ((Xe = e == null ? void 0 : e.site) == null ? void 0 : Xe.areaSqFt)), a(u, "@_ZoningClassificationIdentifier", (qe = e == null ? void 0 : e.site) == null ? void 0 : qe.zoningCode), a(u, "@_ZoningComplianceType", (ze = e == null ? void 0 : e.site) == null ? void 0 : ze.zoningCompliance);
  const E = N(s, T.neighborhood);
  a(E, "@_Name", (Ze = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ze.name), a(E, "@PropertyNeighborhoodLocationType", (We = e == null ? void 0 : e.neighborhood) == null ? void 0 : We.locationType), a(
    E,
    "@_BuiltupRangeType",
    Ur[(Qe = e == null ? void 0 : e.neighborhood) == null ? void 0 : Qe.builtUp] || ((Je = e == null ? void 0 : e.neighborhood) == null ? void 0 : Je.builtUp)
  ), a(E, "@_PropertyValueTrendType", (Ke = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ke.propertyValuesTrend);
  const h = (Array.isArray((et = e == null ? void 0 : e.improvements) == null ? void 0 : et.structures) ? e.improvements.structures : [])[0] || null, _ = N(s, T.structure);
  H(_, "@PropertyStructureBuiltYear", h == null ? void 0 : h.yearBuilt), H(_, "@GrossLivingAreaSquareFeetCount", h == null ? void 0 : h.glaSqFt), H(_, "@TotalRoomCount", h == null ? void 0 : h.totalRooms), H(_, "@TotalBedroomCount", h == null ? void 0 : h.bedrooms), a(_, "@TotalBathroomCount", Vr(h == null ? void 0 : h.bathrooms));
  const O = N(s, T.salesComparison);
  H(
    O,
    "@ValueIndicatedBySalesComparisonApproachAmount",
    (tt = e == null ? void 0 : e.reconciliation) == null ? void 0 : tt.salesComparisonValue
  );
  const L = N(s, `${T.comparableSale}[0]`);
  L.attrs.PropertySequenceIdentifier = "0";
  const m = N(L, At);
  a(m, "@GSEOverallConditionType", (nt = e == null ? void 0 : e.improvements) == null ? void 0 : nt.overallCondition), a(m, "@GSEQualityOfConstructionRatingType", (rt = e == null ? void 0 : e.improvements) == null ? void 0 : rt.overallQuality), (Array.isArray((st = e == null ? void 0 : e.salesComparison) == null ? void 0 : st.comparables) ? e.salesComparison.comparables : []).forEach((d, x) => {
    var Mt, Ut, Dt, $t;
    const G = N(s, `${T.comparableSale}[${x + 1}]`);
    G.attrs.PropertySequenceIdentifier = String((d == null ? void 0 : d.index) || x + 1), H(G, "@PropertySalesAmount", d == null ? void 0 : d.salePrice), H(G, "@SalePriceTotalAdjustmentAmount", d == null ? void 0 : d.netAdjustment), H(G, "@AdjustedSalesPriceAmount", d == null ? void 0 : d.adjustedSalePrice);
    const ie = N(G, "ADDRESS");
    ie.attrs._StreetAddress = ((Mt = d == null ? void 0 : d.address) == null ? void 0 : Mt.street) || "", ie.attrs._City = ((Ut = d == null ? void 0 : d.address) == null ? void 0 : Ut.city) || "", ie.attrs._State = ((Dt = d == null ? void 0 : d.address) == null ? void 0 : Dt.state) || "", ie.attrs._PostalCode = (($t = d == null ? void 0 : d.address) == null ? void 0 : $t.zip) || "", H(N(G, "STRUCTURE"), "@GrossLivingAreaSquareFeetCount", d == null ? void 0 : d.glaSqFt);
    const wt = N(G, At);
    a(wt, "@GSEOverallConditionType", d == null ? void 0 : d.condition), a(wt, "@GSEQualityOfConstructionRatingType", d == null ? void 0 : d.quality), a(N(G, Yr), "@GSEShortDateDescription", xr(d == null ? void 0 : d.saleDate));
  }), H(N(s, T.costAnalysis), "@ValueIndicatedByCostApproachAmount", (it = e == null ? void 0 : e.reconciliation) == null ? void 0 : it.costApproachValue), H(
    N(s, T.incomeAnalysis),
    "@ValueIndicatedByIncomeApproachAmount",
    (p = e == null ? void 0 : e.reconciliation) == null ? void 0 : p.incomeApproachValue
  ), H(N(s, T.valuation), "@PropertyAppraisedValueAmount", (P = e == null ? void 0 : e.reconciliation) == null ? void 0 : P.indicatedValue), a(N(s, T.valuation), "@AppraisalEffectiveDate", (I = e == null ? void 0 : e.metadata) == null ? void 0 : I.effectiveDate), a(N(s, T.reconciliation), "@_SummaryComment", (U = e == null ? void 0 : e.reconciliation) == null ? void 0 : U.finalComments);
  const F = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).find(
    (d) => (d == null ? void 0 : d.title) === ee.addendumType
  ), V = Br(e), R = V.map((d) => En(d.entries)).filter(Boolean).join(`
`), g = [(F == null ? void 0 : F.text) || "", R].filter(Boolean);
  if (g.length)
    if (t.spilloverToAddendum !== !1) {
      const d = N(s, T.propertyAnalysis);
      d.attrs._Type = ee.addendumType, d.attrs._Comment = g.join(`
`);
      for (const x of V)
        pn(r, {
          sourcePaths: x.sourcePaths,
          targetPath: ee.addendumCommentPath,
          strategy: "addendum",
          note: x.note
        });
      V.length && Tt(r, `Spilled ${V.length} field group(s) into the 1004 Additional Features comment.`);
    } else
      for (const d of V)
        for (const x of d.entries)
          Pt(r, {
            sourcePath: x.path,
            reason: "No UAD 2.6 representation and spillover disabled",
            value: x.value
          });
  let C = 0;
  for (const d of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    (d == null ? void 0 : d.format) !== "2.6" || !d.path || a(s, d.path, d.value) && (C += 1);
  C && Tt(r, `Restored ${C} unmapped 2.6 field(s) at their original paths.`);
  const z = Array.isArray(t.attachments) ? t.attachments : [];
  z.forEach((d, x) => {
    if (!(d != null && d.placeholder)) return;
    const G = N(
      s,
      x === 0 ? "REPORT/EMBEDDED_FILE/DOCUMENT" : `REPORT/EMBEDDED_FILE/DOCUMENT[${x}]`
    );
    d.mimeType && (G.attrs.MIMETypeIdentifier = d.mimeType), G.text = d.placeholder;
  }), (Q = (D = e == null ? void 0 : e.subject) == null ? void 0 : D.address) != null && Q.street || dt(r, { targetPath: "subject.address.street" }), (((J = e == null ? void 0 : e.reconciliation) == null ? void 0 : J.indicatedValue) === null || ((K = e == null ? void 0 : e.reconciliation) == null ? void 0 : K.indicatedValue) === void 0) && dt(r, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const w = un(on(s), z);
  return an(r), n.info(`UAD 2.6 composed: ${r.message}`), r.combined.length && n.debug(`spilled: ${r.combined.map((d) => d.sourcePaths.join(", ")).join(" | ")}`), { xml: w, report: r };
}
function ut(e) {
  if (Array.isArray(e)) return e.map(ut);
  if (e !== null && typeof e == "object") {
    const t = {};
    for (const [n, r] of Object.entries(e)) t[n] = ut(r);
    return t;
  }
  return e;
}
function at(e) {
  return e !== null && typeof e == "object" && !Array.isArray(e);
}
function bt(e, t) {
  if (!at(t)) return t === void 0 ? ut(e) : t;
  const n = at(e) ? ut(e) : {};
  for (const [r, s] of Object.entries(t))
    n[r] = at(s) && at(n[r]) ? bt(n[r], s) : ut(s);
  return n;
}
function Hr() {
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
      // 'SingleFamily' | 'Condo' | 'PUD' | 'MultiFamily' | 'ManufacturedHome'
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
function kr() {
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
function dn(e = {}) {
  return bt(kr(), e);
}
function Tn(e = {}) {
  return bt(Hr(), e);
}
const Xr = /^([^[\]]+)(?:\[(\d+)\])?$/;
function qr(e, t) {
  if (!e || !e.children) return null;
  const n = Xr.exec(t);
  if (!n) return null;
  const r = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((s) => s.name === n[1])[r] || null;
}
function se(e, t, n, r) {
  const { segments: s, attribute: i } = Lt(t);
  let c = e;
  const l = [];
  for (const o of s) {
    if (c = qr(c, o), !c) return "";
    l.push(c);
  }
  if (i) {
    for (const f of l.slice(0, -1)) n.add(f);
    const o = r.get(c) || /* @__PURE__ */ new Set();
    return o.add(i), r.set(c, o), k(c, i);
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
function zr(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function ue(e, t, n, r) {
  for (const s of t) {
    const i = se(e, s, n, r);
    if (i) return i;
  }
  return "";
}
function Zr(e, t = {}) {
  const n = pe("parse", t), { xml: r, attachments: s } = ln(e, t), { root: i } = rn(r);
  if (i.name !== "VALUATION_RESPONSE")
    throw new Error(`uad.js: expected a UAD 2.6 VALUATION_RESPONSE root, found <${i.name}>.`);
  const c = mt({ sourceFormat: "2.6" }), l = Tn({ metadata: { sourceFormat: "2.6", formType: ee.formType } }), o = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Map(), u = (R) => se(i, R, o, f), E = u(`${T.report}@AppraisalFormType`);
  E && E !== ee.formTypeCode && c.notes.push(`Source declares AppraisalFormType "${E}"; parsed with the Form 1004 adapter.`), u("REPORT/FORM@AppraisalReportContentName"), l.metadata.appraisalId = u(`${T.report}@AppraiserAdditionalFileIdentifier`), l.metadata.reportDate = u(`${T.report}@AppraiserReportSignedDate`), l.metadata.effectiveDate = u(`${T.valuation}@AppraisalEffectiveDate`), l.assignment.lenderName = u(`${T.lender}@_UnparsedName`), l.assignment.lenderAddress = u(`${T.lender}@AppraisalFormsUnparsedAddress`), l.assignment.amcName = u(`${T.amc}@GSEManagementCompanyName`), l.assignment.appraiser.name = u(`${T.appraiser}@_Name`), l.assignment.appraiser.licenseId = u(`${T.appraiserLicense}@_Identifier`), l.assignment.appraiser.licenseType = u(`${T.appraiserLicense}@_Type`), l.assignment.appraiser.state = u(`${T.appraiserLicense}@_State`);
  const h = u(`${T.borrowerName}@GSEBorrowerName`);
  h && l.assignment.borrowerNames.push(h), l.subject.address.street = u(`${T.property}@_StreetAddress`), l.subject.address.unit = u(`${T.property}@_StreetAddress2`), l.subject.address.city = u(`${T.property}@_City`), l.subject.address.state = u(`${T.property}@_State`), l.subject.address.zip = u(`${T.property}@_PostalCode`), l.subject.address.county = u(`${T.property}@_County`), u(`${T.legalDescription}@_Type`), u(`${T.legalDescription}@_TypeOtherDescription`), l.subject.legalDescription = u(`${T.legalDescription}@_TextDescription`), l.subject.parcelId = u(`${T.parcel}@GSEAssessorsParcelIdentifier`), l.assignment.contract.salePrice = j(u(`${T.salesContract}@_Amount`)), l.assignment.contract.contractDate = u(`${T.salesContract}@_Date`), l.assignment.contract.isArmLength = zr(u(`${T.salesContract}@_ArmsLengthIndicator`)), l.site.areaDescription = u(`${T.site}@_AreaDescription`), l.site.areaSqFt = j(l.site.areaDescription), l.site.zoningCode = u(`${T.site}@_ZoningClassificationIdentifier`), l.site.zoningCompliance = u(`${T.site}@_ZoningComplianceType`), l.neighborhood.name = u(`${T.neighborhood}@_Name`), l.neighborhood.locationType = u(`${T.neighborhood}@PropertyNeighborhoodLocationType`), l.neighborhood.builtUp = Dr[u(`${T.neighborhood}@_BuiltupRangeType`)] || "", l.neighborhood.propertyValuesTrend = u(`${T.neighborhood}@_PropertyValueTrendType`);
  const _ = B(B(i, "PROPERTY"), "STRUCTURE"), O = Rt(i, "COMPARABLE_SALE").find(
    (R) => k(R, "PropertySequenceIdentifier") === "0"
  );
  O && o.add(O);
  const L = [
    `${At}@GSEOverallConditionType`,
    "COMPARISON_DETAIL@GSEOverallConditionType"
  ], m = [
    `${At}@GSEQualityOfConstructionRatingType`,
    "COMPARISON_DETAIL@GSEQualityOfConstructionRatingType"
  ], b = O ? ue(O, L, o, f) : "", F = O ? ue(O, m, o, f) : "";
  l.improvements.overallQuality = F, l.improvements.overallCondition = b, l.improvements.structures.push({
    structureType: "PrimaryDwelling",
    yearBuilt: j(se(_, "@PropertyStructureBuiltYear", o, f)),
    glaSqFt: j(se(_, "@GrossLivingAreaSquareFeetCount", o, f)),
    totalRooms: j(se(_, "@TotalRoomCount", o, f)),
    bedrooms: j(se(_, "@TotalBedroomCount", o, f)),
    bathrooms: Fr(se(_, "@TotalBathroomCount", o, f)),
    conditionRating: b,
    qualityRating: F,
    defects: []
  });
  for (const R of Rt(i, "COMPARABLE_SALE")) {
    const g = k(R, "PropertySequenceIdentifier");
    if (!g || g === "0") continue;
    const C = B(R, "ADDRESS");
    C && o.add(C), l.salesComparison.comparables.push(dn({
      index: Number(g),
      address: {
        street: k(C, "_StreetAddress"),
        city: k(C, "_City"),
        state: k(C, "_State"),
        zip: k(C, "_PostalCode")
      },
      salePrice: j(k(R, "PropertySalesAmount")),
      saleDate: vr(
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
      glaSqFt: j(se(R, "STRUCTURE@GrossLivingAreaSquareFeetCount", o, f)),
      condition: ue(R, L, o, f),
      quality: ue(R, m, o, f),
      netAdjustment: j(k(R, "SalePriceTotalAdjustmentAmount")),
      adjustedSalePrice: j(k(R, "AdjustedSalesPriceAmount")),
      proximityMiles: null,
      weight: ""
    })), o.add(R);
  }
  l.reconciliation.salesComparisonValue = j(
    u(`${T.salesComparison}@ValueIndicatedBySalesComparisonApproachAmount`)
  ), l.reconciliation.costApproachValue = j(
    u(`${T.costAnalysis}@ValueIndicatedByCostApproachAmount`)
  ), l.reconciliation.incomeApproachValue = j(
    u(`${T.incomeAnalysis}@ValueIndicatedByIncomeApproachAmount`)
  ), l.reconciliation.indicatedValue = j(u(`${T.valuation}@PropertyAppraisedValueAmount`)), l.reconciliation.finalComments = ue(
    i,
    [`${T.reconciliation}@_SummaryComment`],
    o,
    f
  ), u("PROPERTY/PROPERTY_ANALYSIS@_Type");
  const V = u(ee.addendumCommentPath);
  return V && l.addenda.push({ title: ee.addendumType, text: V }), l.unmappedFields = cn(i, o, {
    format: "2.6",
    consumedAttributes: f,
    excludeAttribute: (R) => R === "xmlns" || R.startsWith("xmlns:") || R.startsWith("xlink:")
  }), c.notes.push(
    "UAD 2.6 Form 1004 v1.0 maps the primary grid columns. Comparable rows are taken as fully mapped, so other grid columns are not carried into the model."
  ), c.formType = l.metadata.formType, c.message = `Parsed UAD 2.6 (${l.metadata.formType}): ${l.improvements.structures.length} structure(s), ${l.salesComparison.comparables.length} comparable(s), ${l.unmappedFields.length} unmapped field(s), ${s.length} attachment(s).`, n.info(c.message), l.unmappedFields.length && n.debug(`unmapped paths: ${l.unmappedFields.map((R) => R.path).join(", ")}`), {
    sourceFormat: "2.6",
    formType: l.metadata.formType,
    data: l,
    attachments: s,
    report: c
  };
}
const Wr = /^([^[\]]+)(?:\[(\d+)\])?$/, Qr = "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/VALUATION/VALUATION_RESPONSE/VALUATION_ANALYSES/VALUATION_ANALYSIS";
function Jr(e, t) {
  if (!e || !e.children) return null;
  const n = Wr.exec(t);
  if (!n) return null;
  const r = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((s) => s.name === n[1])[r] || null;
}
function A(e, t, n) {
  const { segments: r, attribute: s } = Lt(t);
  let i = e;
  const c = [];
  for (const l of r) {
    if (i = Jr(i, l), !i) return "";
    c.push(i);
  }
  for (const l of c) n.add(l);
  return s ? k(i, s) : ht(i);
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
function Kr(e) {
  return e === "xmlns" || e.startsWith("xmlns:") || e.startsWith("xlink:") || e.startsWith("gse:") || e === "MISMOReferenceModelIdentifier";
}
function ct(e, t) {
  return ft(e, (r) => r.name === "PARTY").find(
    (r) => ft(r, (s) => s.name === "ROLE_DETAIL").some(
      (s) => $(s, "PartyRoleType") === t
    )
  ) || null;
}
function Nt(e) {
  if (!e) return "";
  const t = te(e, "NAME");
  if (!t) return "";
  const n = $(t, "FullName");
  return n || [$(t, "FirstName"), $(t, "MiddleName"), $(t, "LastName")].filter(Boolean).join(" ").trim();
}
function es(e, t = {}) {
  const n = pe("parse", t), { xml: r, attachments: s } = ln(e, t), { root: i } = rn(r), c = mt({ sourceFormat: "3.6" }), l = Tn(), o = /* @__PURE__ */ new Set(), f = te(i, "VALUATION_ANALYSIS") || i, u = te(i, "DEAL") || i;
  l.metadata.sourceFormat = "3.6", l.metadata.formType = "URAR";
  const E = $(
    B(B(f, "VALUATION_REPORT"), "VALUATION_REPORT_DETAIL"),
    "ValuationReportContentIdentifier"
  );
  E && !/URAR/i.test(E) && c.notes.push(
    `Source report content is "${E}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
  ), l.metadata.appraisalId = A(f, "VALUATION_REPORT/VALUATION_REPORT_DETAIL/AppraiserFileIdentifier", o), l.metadata.effectiveDate = A(
    f,
    "VALUATION_REPORT/VALUATION_RECONCILIATION/VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/AppraisalReportEffectiveDate",
    o
  ), l.metadata.reportDate = A(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    o
  );
  const h = ct(u, "Lender");
  if (h) {
    l.assignment.lenderName = $(te(h, "LEGAL_ENTITY_DETAIL"), "FullName");
    const g = te(h, "ADDRESS");
    l.assignment.lenderAddress = g ? [
      $(g, "AddressLineText"),
      $(g, "CityName"),
      $(g, "StateCode"),
      $(g, "PostalCode")
    ].filter(Boolean).join(", ") : "";
  }
  const _ = ct(u, "ManagementCompany") || ct(u, "AppraisalManagementCompany");
  _ && (l.assignment.amcName = $(te(_, "LEGAL_ENTITY_DETAIL"), "FullName") || Nt(_));
  const O = ct(u, "Appraiser");
  if (O) {
    l.assignment.appraiser.name = Nt(O);
    const g = te(O, "LICENSE_DETAIL");
    g && (l.assignment.appraiser.licenseId = $(g, "LicenseIdentifier"), l.assignment.appraiser.state = $(g, "LicenseIssuingAuthorityStateCode")), l.assignment.appraiser.licenseType = $(te(O, "APPRAISER_LICENSE"), "AppraiserLicenseType"), l.assignment.appraiser.companyName = $(te(O, "APPRAISER_DETAIL"), "AppraiserCompanyName");
  }
  for (const g of ["Borrower", "CoBorrower"]) {
    const C = Nt(ct(u, g));
    C && l.assignment.borrowerNames.push(C);
  }
  const L = Gt(B(f, "PROPERTIES"), "PROPERTY"), m = L.find((g) => k(g, "ValuationUseType") === "SubjectProperty") || L[0] || null, b = L.filter((g) => k(g, "ValuationUseType") === "SalesComparable");
  if (!m)
    c.missing.push({ targetPath: "PROPERTIES/PROPERTY[SubjectProperty]", severity: "error" });
  else {
    o.add(m), l.subject.address.street = A(m, "ADDRESS/AddressLineText", o), l.subject.address.unit = A(m, "ADDRESS/AddressAdditionalLineText", o), l.subject.address.city = A(m, "ADDRESS/CityName", o), l.subject.address.state = A(m, "ADDRESS/StateCode", o), l.subject.address.zip = A(m, "ADDRESS/PostalCode", o), l.subject.address.county = A(m, "ADDRESS/CountyName", o), l.subject.legalDescription = A(m, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", o), l.subject.parcelId = A(m, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION/ParcelIdentifier", o) || A(m, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION[1]/ParcelIdentifier", o);
    const g = B(m, "SITE");
    l.site.areaSqFt = M(A(g, "SITE_SIZE_LAYOUT/LotSizeAreaMeasure", o)), l.site.zoningCode = A(g, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", o), l.site.zoningCompliance = A(g, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", o);
    const C = B(m, "NEIGHBORHOOD");
    l.neighborhood.name = A(C, "NEIGHBORHOOD_DETAIL/NeighborhoodName", o), l.neighborhood.locationType = A(C, "NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", o) || A(C, "NEIGHBORHOOD_DETAIL/NeighborhoodLocationType", o), l.neighborhood.builtUp = A(C, "NEIGHBORHOOD_DETAIL/BuiltUpRangeType", o), l.neighborhood.propertyValuesTrend = A(C, "NEIGHBORHOOD_DETAIL/PropertyValueTrendType", o), l.improvements.overallQuality = A(m, "PROPERTY_DETAIL/OverallQualityRatingCode", o), l.improvements.overallCondition = A(m, "PROPERTY_DETAIL/OverallConditionRatingCode", o);
    for (const w of Gt(B(m, "IMPROVEMENTS"), "IMPROVEMENT")) {
      const Z = It(A(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/AccessoryDwellingUnitIndicator", o)) === !0, W = A(w, "IMPROVEMENT_DETAIL/ImprovementType", o), ne = M(A(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount", o)), re = M(A(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount", o));
      l.improvements.structures.push({
        structureType: Z ? "ADU" : W === "Dwelling" ? "PrimaryDwelling" : W || "PrimaryDwelling",
        yearBuilt: M(A(w, "IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", o)),
        glaSqFt: M(
          A(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", o)
        ),
        totalRooms: M(A(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/RoomCount", o)),
        bedrooms: M(A(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount", o)),
        bathrooms: ne === null && re === null ? null : (ne || 0) + (re || 0) * 0.5,
        conditionRating: A(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", o),
        qualityRating: A(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", o),
        defects: []
      });
    }
    const z = l.improvements.structures[0];
    for (const w of ft(B(m, "PROPERTY_DEFECT"), (Z) => Z.name === "DEFECT")) {
      const Z = It(A(w, "DEFECT_DETAIL/DefectItemAffectsSoundnessStructuralIntegrityIndicator", o)), W = {
        component: A(w, "DEFECT_DETAIL/DefectComponentLabelType", o),
        severity: Z === !0 ? "Structural" : "Cosmetic",
        description: A(w, "DEFECT_DETAIL/DefectItemDescription", o),
        costToRepair: M(A(w, "DEFECT_DETAIL/DefectItemEstimatedCostToRepairAmount", o))
      };
      z ? z.defects.push(W) : l.improvements.structures.push({ structureType: "PrimaryDwelling", defects: [W] });
    }
    l.assignment.contract.salePrice = M(
      A(m, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractAmount", o)
    ), l.assignment.contract.contractDate = A(
      m,
      "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractDate",
      o
    ), l.assignment.contract.isArmLength = It(
      A(m, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/ArmsLengthIndicator", o)
    ), l.assignment.contract.concessionAmount = M(
      A(m, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/TotalSalesConcessionAmount", o)
    );
  }
  b.forEach((g, C) => {
    o.add(g), l.salesComparison.comparables.push(dn({
      index: M(A(g, "COMPARABLE/COMPARABLE_DETAIL/PropertyOrdinalNumber", o)) ?? C + 1,
      address: {
        street: A(g, "ADDRESS/AddressLineText", o),
        city: A(g, "ADDRESS/CityName", o),
        state: A(g, "ADDRESS/StateCode", o),
        zip: A(g, "ADDRESS/PostalCode", o)
      },
      salePrice: M(
        A(g, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionAmount", o)
      ),
      saleDate: A(g, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferDate", o),
      glaSqFt: M(
        A(g, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", o)
      ),
      condition: A(g, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", o),
      quality: A(g, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", o),
      netAdjustment: M(A(g, "COMPARABLE/COMPARABLE_DETAIL/SalePriceNetTotalAdjustmentAmount", o)),
      adjustedSalePrice: M(A(g, "COMPARABLE/COMPARABLE_DETAIL/AdjustedSalesPriceAmount", o)),
      proximityMiles: M(
        A(g, "COMPARABLE/COMPARABLE_DETAIL/ProximityToSubjectDistanceLinearMeasure", o)
      ),
      weight: A(g, "COMPARABLE/COMPARABLE_DETAIL/ComparableWeightType", o)
    }));
  });
  const F = B(f, "VALUATION_REPORT"), V = B(F, "APPROACH_TO_VALUE");
  l.salesComparison.comments = A(
    V,
    "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/SalesComparisonCommentDescription",
    o
  ), l.reconciliation.salesComparisonValue = M(
    A(V, "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/ValueIndicatedBySalesComparisonAmount", o)
  ), l.reconciliation.costApproachValue = M(
    A(V, "COST_APPROACH/COST_APPROACH_DETAIL/ValueIndicatedByCostApproachAmount", o)
  ), l.reconciliation.incomeApproachValue = M(
    A(V, "INCOME_APPROACH/INCOME_APPROACH_DETAIL/ValueIndicatedByIncomeApproachAmount", o)
  );
  const R = B(F, "VALUATION_RECONCILIATION");
  l.reconciliation.indicatedValue = M(
    A(R, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/OpinionOfValueAmount", o)
  ), l.reconciliation.asIsCondition = A(
    R,
    "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/PropertyAsIsConditionRatingCode",
    o
  ), l.reconciliation.finalComments = A(
    R,
    "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription",
    o
  );
  for (const g of ft(F, (C) => C.name === "VALUATION_COMMENTARY")) {
    o.add(g);
    const C = $(g, "ValuationAnalysisCategoryType") || "General Addendum", z = $(g, "ValuationCommentText");
    z && l.addenda.push({ title: C, text: z });
  }
  return l.unmappedFields = cn(f, o, {
    format: "3.6",
    excludeAttribute: Kr
  }), c.formType = l.metadata.formType, c.message = `Parsed UAD 3.6 (${l.metadata.formType}): ${l.improvements.structures.length} structure(s), ${l.salesComparison.comparables.length} comparable(s), ${l.unmappedFields.length} unmapped field(s), ${s.length} attachment(s).`, n.info(c.message), l.unmappedFields.length && n.debug(`unmapped paths: ${l.unmappedFields.map((g) => g.path).join(", ")}`), {
    sourceFormat: "3.6",
    formType: l.metadata.formType,
    data: l,
    attachments: s,
    report: c
  };
}
const ts = "http://www.mismo.org/residential/2009/schemas", ns = "http://www.w3.org/1999/xlink", rs = "http://www.datamodelextension.org", ss = "3.6.0366";
function is() {
  return X("MESSAGE", {
    "xmlns:xlink": ns,
    xmlns: ts,
    "xmlns:gse": rs,
    MISMOReferenceModelIdentifier: ss
  });
}
function S(e, t) {
  const n = t.split("/");
  let r = e;
  for (const s of n) {
    const i = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(s);
    if (!i) return r;
    const c = i[2] === void 0 ? 0 : Number(i[2]), l = r.children.filter((o) => o.name === i[1]);
    for (; l.length <= c; ) {
      const o = X(i[1]);
      r.children.push(o), l.push(o);
    }
    r = l[c];
  }
  return r;
}
function q(e, t, n) {
  n == null || n === "" || a(e, t, String(n));
}
function os(e, t, n) {
  const r = S(e, t);
  for (const [s, i] of Object.entries(n))
    i != null && i !== "" && (r.attrs[s] = String(i));
  return r;
}
function ls(e, t = {}) {
  var C, z, w, Z, W, ne, re, ae, Ee, de, Te, Ae, he, me, ge, Ie, Ne, Se, Oe, Re, Pe, Ce, _e, ye, Le, be, we, Me, Ue, De, $e, Fe, Ve, xe, ve, Ye, je, Be, Ge, He, ke, Xe, qe, ze, Ze, We, Qe, Je, Ke, et, tt, nt, rt, st, it;
  const n = pe("compose", t), r = mt({ sourceFormat: ((C = e == null ? void 0 : e.metadata) == null ? void 0 : C.sourceFormat) || "3.6", targetFormat: "3.6" });
  r.formType = t.formType || ((z = e == null ? void 0 : e.metadata) == null ? void 0 : z.formType) || "URAR";
  const s = is(), i = S(s, Qr), c = os(i, "PROPERTIES/PROPERTY", { ValuationUseType: "SubjectProperty" });
  if (a(c, "ADDRESS/AddressLineText", (Z = (w = e == null ? void 0 : e.subject) == null ? void 0 : w.address) == null ? void 0 : Z.street), a(c, "ADDRESS/AddressAdditionalLineText", (ne = (W = e == null ? void 0 : e.subject) == null ? void 0 : W.address) == null ? void 0 : ne.unit), a(c, "ADDRESS/CityName", (ae = (re = e == null ? void 0 : e.subject) == null ? void 0 : re.address) == null ? void 0 : ae.city), a(c, "ADDRESS/StateCode", (de = (Ee = e == null ? void 0 : e.subject) == null ? void 0 : Ee.address) == null ? void 0 : de.state), a(c, "ADDRESS/PostalCode", (Ae = (Te = e == null ? void 0 : e.subject) == null ? void 0 : Te.address) == null ? void 0 : Ae.zip), a(c, "ADDRESS/CountyName", (me = (he = e == null ? void 0 : e.subject) == null ? void 0 : he.address) == null ? void 0 : me.county), a(c, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", (ge = e == null ? void 0 : e.subject) == null ? void 0 : ge.legalDescription), (Ie = e == null ? void 0 : e.subject) != null && Ie.parcelId) {
    const p = S(c, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION");
    p.attrs.ParcelIdentificationType = "AssessorUnformattedIdentifier", a(p, "ParcelIdentifier", e.subject.parcelId);
  }
  q(c, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", (Ne = e == null ? void 0 : e.site) == null ? void 0 : Ne.areaSqFt), a(c, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", (Se = e == null ? void 0 : e.site) == null ? void 0 : Se.zoningCode), a(c, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", (Oe = e == null ? void 0 : e.site) == null ? void 0 : Oe.zoningCompliance), a(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/NeighborhoodName", (Re = e == null ? void 0 : e.neighborhood) == null ? void 0 : Re.name), a(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", (Pe = e == null ? void 0 : e.neighborhood) == null ? void 0 : Pe.locationType), a(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/BuiltUpRangeType", (Ce = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ce.builtUp), a(
    c,
    "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyValueTrendType",
    (_e = e == null ? void 0 : e.neighborhood) == null ? void 0 : _e.propertyValuesTrend
  ), a(c, "PROPERTY_DETAIL/OverallQualityRatingCode", (ye = e == null ? void 0 : e.improvements) == null ? void 0 : ye.overallQuality), a(c, "PROPERTY_DETAIL/OverallConditionRatingCode", (Le = e == null ? void 0 : e.improvements) == null ? void 0 : Le.overallCondition);
  const l = Array.isArray((be = e == null ? void 0 : e.improvements) == null ? void 0 : be.structures) ? e.improvements.structures : [];
  if (l.forEach((p, P) => {
    const I = S(c, `IMPROVEMENTS/IMPROVEMENT[${P}]`), U = S(I, "PROPERTY_UNITS/PROPERTY_UNIT"), D = S(U, "PROPERTY_UNIT_DETAIL"), Q = (p == null ? void 0 : p.structureType) === "ADU";
    if (a(
      S(I, "IMPROVEMENT_DETAIL"),
      "ImprovementType",
      Q || (p == null ? void 0 : p.structureType) === "PrimaryDwelling" ? "Dwelling" : p == null ? void 0 : p.structureType
    ), a(S(I, "IMPROVEMENT_DETAIL"), "PropertyStructureBuiltYear", p == null ? void 0 : p.yearBuilt), q(U, "PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", p == null ? void 0 : p.glaSqFt), a(D, "AccessoryDwellingUnitIndicator", String(Q)), a(D, "BedroomCount", p == null ? void 0 : p.bedrooms), a(D, "RoomCount", p == null ? void 0 : p.totalRooms), a(D, "InteriorConditionRatingCode", p == null ? void 0 : p.conditionRating), a(D, "InteriorQualityRatingCode", p == null ? void 0 : p.qualityRating), (p == null ? void 0 : p.bathrooms) !== null && (p == null ? void 0 : p.bathrooms) !== void 0 && p.bathrooms !== "") {
      const J = Math.floor(Number(p.bathrooms)), K = Number(p.bathrooms) - J >= 0.5 ? 1 : 0;
      a(D, "FullBathroomCount", String(J)), K && a(D, "HalfBathroomCount", String(K));
    }
  }), (((we = l[0]) == null ? void 0 : we.defects) || []).forEach((p, P) => {
    const I = S(c, `PROPERTY_DEFECT/DEFECTS/DEFECT[${P}]`), U = S(I, "DEFECT_DETAIL");
    a(U, "DefectComponentLabelType", p == null ? void 0 : p.component), a(U, "DefectItemDescription", p == null ? void 0 : p.description), a(U, "DefectItemAffectsSoundnessStructuralIntegrityIndicator", String((p == null ? void 0 : p.severity) === "Structural")), q(U, "DefectItemEstimatedCostToRepairAmount", p == null ? void 0 : p.costToRepair);
  }), ((Ue = (Me = e == null ? void 0 : e.assignment) == null ? void 0 : Me.contract) == null ? void 0 : Ue.salePrice) !== null && (($e = (De = e == null ? void 0 : e.assignment) == null ? void 0 : De.contract) == null ? void 0 : $e.salePrice) !== void 0) {
    const p = S(c, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL");
    a(p, "SalesContractAmount", e.assignment.contract.salePrice), a(p, "SalesContractDate", e.assignment.contract.contractDate), e.assignment.contract.isArmLength !== null && e.assignment.contract.isArmLength !== void 0 && a(p, "ArmsLengthIndicator", String(e.assignment.contract.isArmLength)), e.assignment.contract.concessionAmount !== null && e.assignment.contract.concessionAmount !== void 0 && a(p, "TotalSalesConcessionAmount", e.assignment.contract.concessionAmount);
  }
  (Array.isArray((Fe = e == null ? void 0 : e.salesComparison) == null ? void 0 : Fe.comparables) ? e.salesComparison.comparables : []).forEach((p, P) => {
    var Q, J, K, d;
    const I = S(i, `PROPERTIES/PROPERTY[${P + 1}]`);
    I.attrs.ValuationUseType = "SalesComparable", I.attrs["xlink:label"] = `PROPERTY_SALESCOMP${P + 1}`, a(I, "ADDRESS/AddressLineText", (Q = p == null ? void 0 : p.address) == null ? void 0 : Q.street), a(I, "ADDRESS/CityName", (J = p == null ? void 0 : p.address) == null ? void 0 : J.city), a(I, "ADDRESS/StateCode", (K = p == null ? void 0 : p.address) == null ? void 0 : K.state), a(I, "ADDRESS/PostalCode", (d = p == null ? void 0 : p.address) == null ? void 0 : d.zip), q(
      I,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure",
      p == null ? void 0 : p.glaSqFt
    ), a(I, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", p == null ? void 0 : p.condition), a(I, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", p == null ? void 0 : p.quality);
    const U = S(I, "SALES_HISTORIES/SALES_HISTORY");
    a(U, "OwnershipTransferTransactionType", "Sale"), q(U, "OwnershipTransferTransactionAmount", p == null ? void 0 : p.salePrice), a(U, "OwnershipTransferDate", p == null ? void 0 : p.saleDate);
    const D = S(I, "COMPARABLE/COMPARABLE_DETAIL");
    a(D, "PropertyOrdinalNumber", (p == null ? void 0 : p.index) ?? P + 1), q(D, "SalePriceNetTotalAdjustmentAmount", p == null ? void 0 : p.netAdjustment), q(D, "AdjustedSalesPriceAmount", p == null ? void 0 : p.adjustedSalePrice), q(D, "ProximityToSubjectDistanceLinearMeasure", p == null ? void 0 : p.proximityMiles), a(D, "ComparableWeightType", p == null ? void 0 : p.weight);
  });
  const u = (p, P) => {
    const I = X("PARTY");
    I.children.push(X("ROLES", {}, "", [X("ROLE", {}, "", [X("ROLE_DETAIL", {}, "", [X("PartyRoleType", {}, p)])])])), P(I), S(s, "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/PARTIES").children.push(I);
  };
  (Ve = e == null ? void 0 : e.assignment) != null && Ve.lenderName && u("Lender", (p) => {
    const P = S(p, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL");
    if (a(P, "FullName", e.assignment.lenderName), e.assignment.lenderAddress) {
      const I = S(p, "ADDRESSES/ADDRESS");
      a(I, "AddressLineText", e.assignment.lenderAddress);
    }
  }), (xe = e == null ? void 0 : e.assignment) != null && xe.amcName && u("ManagementCompany", (p) => {
    a(S(p, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL"), "FullName", e.assignment.amcName);
  }), ((Ye = (ve = e == null ? void 0 : e.assignment) == null ? void 0 : ve.appraiser) != null && Ye.name || (Be = (je = e == null ? void 0 : e.assignment) == null ? void 0 : je.appraiser) != null && Be.licenseId) && u("Appraiser", (p) => {
    var U, D, Q, J, K;
    const P = String(((U = e.assignment.appraiser) == null ? void 0 : U.name) || "").trim();
    if (P) {
      const d = P.split(/\s+/), x = d.length > 1 ? d[0] : "", G = d.length > 1 ? d.slice(1).join(" ") : P, ie = S(p, "INDIVIDUAL/NAME");
      a(ie, "FirstName", x), a(ie, "LastName", G);
    }
    const I = S(p, "ROLES/ROLE/LICENSES/LICENSE/LICENSE_DETAIL");
    if (a(I, "LicenseIdentifier", (D = e.assignment.appraiser) == null ? void 0 : D.licenseId), a(I, "LicenseIssuingAuthorityStateCode", (Q = e.assignment.appraiser) == null ? void 0 : Q.state), (J = e.assignment.appraiser) != null && J.licenseType) {
      const d = S(p, "ROLES/ROLE/APPRAISER_LICENSE");
      a(d, "AppraiserLicenseType", e.assignment.appraiser.licenseType);
    }
    (K = e.assignment.appraiser) != null && K.companyName && a(S(p, "ROLES/ROLE/APPRAISER/APPRAISER_DETAIL"), "AppraiserCompanyName", e.assignment.appraiser.companyName);
  });
  for (const p of Array.isArray((Ge = e == null ? void 0 : e.assignment) == null ? void 0 : Ge.borrowerNames) ? e.assignment.borrowerNames : [])
    u("Borrower", (P) => {
      a(S(P, "INDIVIDUAL/NAME"), "FullName", p);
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
    for (const P of L) {
      const I = X("VALUATION_COMMENTARY");
      p.children.push(I), a(I, "ValuationAnalysisCategoryType", (P == null ? void 0 : P.title) || "General Addendum"), a(I, "ValuationCommentText", P == null ? void 0 : P.text);
    }
  }
  a(
    s,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    (tt = e == null ? void 0 : e.metadata) == null ? void 0 : tt.reportDate
  ), a(
    s,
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
      a(i, p.path, p.value) ? m += 1 : Pt(r, {
        sourcePath: p.path,
        reason: "Unmapped 3.6 field could not be rebuilt at its recorded path",
        value: p.value
      });
    }
  if (m && Tt(r, `Restored ${m} unmapped 3.6 field(s) at their original paths.`), b.length && t.spilloverToAddendum !== !1) {
    const p = En(b);
    if (p) {
      const P = S(E, "VALUATION_COMMENTARIES"), I = X("VALUATION_COMMENTARY");
      P.children.push(I), a(I, "ValuationAnalysisCategoryType", "OtherSources"), a(I, "ValuationCommentText", p), pn(r, {
        sourcePaths: b.map((U) => U.path),
        targetPath: "VALUATION_REPORT/VALUATION_COMMENTARIES/VALUATION_COMMENTARY",
        strategy: "addendum",
        note: `${b.length} source-format field(s) had no 3.6 data point and were appended as a commentary`
      });
    }
  } else if (b.length)
    for (const p of b)
      Pt(r, {
        sourcePath: p.path,
        reason: "No 3.6 representation and spillover disabled",
        value: p.value
      });
  (rt = (nt = e == null ? void 0 : e.subject) == null ? void 0 : nt.address) != null && rt.street || dt(r, { targetPath: "subject.address.street" }), (((st = e == null ? void 0 : e.reconciliation) == null ? void 0 : st.indicatedValue) === null || ((it = e == null ? void 0 : e.reconciliation) == null ? void 0 : it.indicatedValue) === void 0) && dt(r, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const F = Array.isArray(t.attachments) ? t.attachments : [], V = on(s), R = F.filter(
    (p) => (p == null ? void 0 : p.placeholder) && !V.includes(p.placeholder)
  );
  R.length && Tt(
    r,
    `${R.length} attachment(s) were not embedded in the 3.6 output; UAD 3.6 delivers documents as separate files. They remain in attachments[].`
  );
  const g = un(V, F);
  return an(r), n.info(`UAD 3.6 composed: ${r.message}`), r.combined.length && n.debug(`spilled: ${r.combined.map((p) => p.sourcePaths.join(", ")).join(" | ")}`), { xml: g, report: r };
}
function cs(e) {
  if (typeof e != "string" || e.trim() === "") return "unknown";
  const t = (/<(?!\?|!)([A-Za-z_][\w.:-]*)/.exec(e) || [])[1] || "";
  if (t === "VALUATION_RESPONSE") return "2.6";
  if (t === "MESSAGE") {
    const n = /MISMOReferenceModelIdentifier\s*=\s*"([^"]+)"/.exec(e);
    return !n || n[1].startsWith("3.6") ? "3.6" : "custom";
  }
  return "unknown";
}
function us(e, t = {}) {
  const n = pe("detect", t), r = t.sourceFormat || cs(e);
  if (n.info(`format detected: ${r}`), r === "3.6") return es(e, t);
  if (r === "2.6") return Zr(e, t);
  throw new Error(`uad.js: unsupported or unknown UAD format (${r}).`);
}
function fs(e, t = {}) {
  var r;
  const n = t.target || "3.6";
  if (n === "3.6") return ls(e, { ...t, formType: "URAR" });
  if (n === "2.6") {
    const s = t.formType || ((r = e == null ? void 0 : e.metadata) == null ? void 0 : r.formType) || "1004";
    if (s !== "1004" && s !== "URAR")
      throw new Error(`uad.js: UAD 2.6 output supports Form 1004 only in v1.0 (got "${s}").`);
    return Gr(e, { ...t, formType: "1004" });
  }
  throw new Error(`uad.js: unsupported target format "${n}" (use "2.6" or "3.6").`);
}
function ds(e, t = {}) {
  const n = us(e, t), { xml: r, report: s } = fs(n.data, {
    ...t,
    report: n.report,
    attachments: n.attachments
  });
  return { xml: r, data: n.data, attachments: n.attachments, report: s };
}
export {
  on as buildXml,
  fs as composeUad,
  ds as convertUad,
  pe as createLogger,
  mt as createReport,
  Tn as createUad36Record,
  cs as detectUadFormat,
  an as finalizeReport,
  us as parseUad,
  rn as parseXml,
  un as rehydrateBase64,
  ln as stripBase64,
  Hr as uad36Defaults
};
