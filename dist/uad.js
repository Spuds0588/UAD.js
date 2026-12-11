var zt = {}, At = {};
(function(e) {
  const t = ":A-Za-z_\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD", n = t + "\\-.\\d\\u00B7\\u0300-\\u036F\\u203F-\\u2040", s = "[" + t + "][" + n + "]*", r = new RegExp("^" + s + "$"), i = function(f, a) {
    const h = [];
    let g = a.exec(f);
    for (; g; ) {
      const C = [];
      C.startIndex = a.lastIndex - g[0].length;
      const S = g.length;
      for (let U = 0; U < S; U++)
        C.push(g[U]);
      h.push(C), g = a.exec(f);
    }
    return h;
  }, c = function(f) {
    const a = r.exec(f);
    return !(a === null || typeof a > "u");
  };
  e.isExist = function(f) {
    return typeof f < "u";
  }, e.isEmptyObject = function(f) {
    return Object.keys(f).length === 0;
  }, e.merge = function(f, a, h) {
    if (a) {
      const g = Object.keys(a), C = g.length;
      for (let S = 0; S < C; S++)
        h === "strict" ? f[g[S]] = [a[g[S]]] : f[g[S]] = a[g[S]];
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
  e.isName = c, e.getAllMatches = i, e.nameRegexp = s, e.DANGEROUS_PROPERTY_NAMES = u, e.criticalProperties = o;
})(At);
const Dt = At, mn = {
  allowBooleanAttributes: !1,
  //A tag can have attributes without any value
  unpairedTags: []
};
zt.validate = function(e, t) {
  t = Object.assign({}, mn, t);
  const n = [];
  let s = !1, r = !1;
  e[0] === "\uFEFF" && (e = e.substr(1));
  for (let i = 0; i < e.length; i++)
    if (e[i] === "<" && e[i + 1] === "?") {
      if (i += 2, i = Yt(e, i), i.err) return i;
    } else if (e[i] === "<") {
      let c = i;
      if (i++, e[i] === "!") {
        i = vt(e, i);
        continue;
      } else {
        let u = !1;
        e[i] === "/" && (u = !0, i++);
        let o = "";
        for (; i < e.length && e[i] !== ">" && e[i] !== " " && e[i] !== "	" && e[i] !== `
` && e[i] !== "\r"; i++)
          o += e[i];
        if (o = o.trim(), o[o.length - 1] === "/" && (o = o.substring(0, o.length - 1), i--), !Cn(o)) {
          let h;
          return o.trim().length === 0 ? h = "Invalid space after '<'." : h = "Tag '" + o + "' is an invalid name.", w("InvalidTag", h, k(e, i));
        }
        const f = Nn(e, i);
        if (f === !1)
          return w("InvalidAttr", "Attributes for '" + o + "' have open quote.", k(e, i));
        let a = f.value;
        if (i = f.index, a[a.length - 1] === "/") {
          const h = i - a.length;
          a = a.substring(0, a.length - 1);
          const g = Bt(a, t);
          if (g === !0)
            s = !0;
          else
            return w(g.err.code, g.err.msg, k(e, h + g.err.line));
        } else if (u)
          if (f.tagClosed) {
            if (a.trim().length > 0)
              return w("InvalidTag", "Closing tag '" + o + "' can't have attributes or invalid starting.", k(e, c));
            if (n.length === 0)
              return w("InvalidTag", "Closing tag '" + o + "' has not been opened.", k(e, c));
            {
              const h = n.pop();
              if (o !== h.tagName) {
                let g = k(e, h.tagStartPos);
                return w(
                  "InvalidTag",
                  "Expected closing tag '" + h.tagName + "' (opened in line " + g.line + ", col " + g.col + ") instead of closing tag '" + o + "'.",
                  k(e, c)
                );
              }
              n.length == 0 && (r = !0);
            }
          } else return w("InvalidTag", "Closing tag '" + o + "' doesn't have proper closing.", k(e, i));
        else {
          const h = Bt(a, t);
          if (h !== !0)
            return w(h.err.code, h.err.msg, k(e, i - a.length + h.err.line));
          if (r === !0)
            return w("InvalidXml", "Multiple possible root nodes found.", k(e, i));
          t.unpairedTags.indexOf(o) !== -1 || n.push({ tagName: o, tagStartPos: c }), s = !0;
        }
        for (i++; i < e.length; i++)
          if (e[i] === "<")
            if (e[i + 1] === "!") {
              i++, i = vt(e, i);
              continue;
            } else if (e[i + 1] === "?") {
              if (i = Yt(e, ++i), i.err) return i;
            } else
              break;
          else if (e[i] === "&") {
            const h = Rn(e, i);
            if (h == -1)
              return w("InvalidChar", "char '&' is not expected.", k(e, i));
            i = h;
          } else if (r === !0 && !xt(e[i]))
            return w("InvalidXml", "Extra text at the end", k(e, i));
        e[i] === "<" && i--;
      }
    } else {
      if (xt(e[i]))
        continue;
      return w("InvalidChar", "char '" + e[i] + "' is not expected.", k(e, i));
    }
  if (s) {
    if (n.length == 1)
      return w("InvalidTag", "Unclosed tag '" + n[0].tagName + "'.", k(e, n[0].tagStartPos));
    if (n.length > 0)
      return w("InvalidXml", "Invalid '" + JSON.stringify(n.map((i) => i.tagName), null, 4).replace(/\r?\n/g, "") + "' found.", { line: 1, col: 1 });
  } else return w("InvalidXml", "Start tag expected.", 1);
  return !0;
};
function xt(e) {
  return e === " " || e === "	" || e === `
` || e === "\r";
}
function Yt(e, t) {
  const n = t;
  for (; t < e.length; t++)
    if (e[t] == "?" || e[t] == " ") {
      const s = e.substr(n, t - n);
      if (t > 5 && s === "xml")
        return w("InvalidXml", "XML declaration allowed only at the start of the document.", k(e, t));
      if (e[t] == "?" && e[t + 1] == ">") {
        t++;
        break;
      } else
        continue;
    }
  return t;
}
function vt(e, t) {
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
const gn = '"', In = "'";
function Nn(e, t) {
  let n = "", s = "", r = !1;
  for (; t < e.length; t++) {
    if (e[t] === gn || e[t] === In)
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
const Sn = new RegExp(`(\\s*)([^\\s=]+)(\\s*=)?(\\s*(['"])(([\\s\\S])*?)\\5)?`, "g");
function Bt(e, t) {
  const n = Dt.getAllMatches(e, Sn), s = {};
  for (let r = 0; r < n.length; r++) {
    if (n[r][1].length === 0)
      return w("InvalidAttr", "Attribute '" + n[r][2] + "' has no space in starting.", at(n[r]));
    if (n[r][3] !== void 0 && n[r][4] === void 0)
      return w("InvalidAttr", "Attribute '" + n[r][2] + "' is without value.", at(n[r]));
    if (n[r][3] === void 0 && !t.allowBooleanAttributes)
      return w("InvalidAttr", "boolean attribute '" + n[r][2] + "' is not allowed.", at(n[r]));
    const i = n[r][2];
    if (!Pn(i))
      return w("InvalidAttr", "Attribute '" + i + "' is an invalid name.", at(n[r]));
    if (!s.hasOwnProperty(i))
      s[i] = 1;
    else
      return w("InvalidAttr", "Attribute '" + i + "' is repeated.", at(n[r]));
  }
  return !0;
}
function On(e, t) {
  let n = /\d/;
  for (e[t] === "x" && (t++, n = /[\da-fA-F]/); t < e.length; t++) {
    if (e[t] === ";")
      return t;
    if (!e[t].match(n))
      break;
  }
  return -1;
}
function Rn(e, t) {
  if (t++, e[t] === ";")
    return -1;
  if (e[t] === "#")
    return t++, On(e, t);
  let n = 0;
  for (; t < e.length; t++, n++)
    if (!(e[t].match(/\w/) && n < 20)) {
      if (e[t] === ";")
        break;
      return -1;
    }
  return t;
}
function w(e, t, n) {
  return {
    err: {
      code: e,
      msg: t,
      line: n.line || n,
      col: n.col
    }
  };
}
function Pn(e) {
  return Dt.isName(e);
}
function Cn(e) {
  return Dt.isName(e);
}
function k(e, t) {
  const n = e.substring(0, t).split(/\r?\n/);
  return {
    line: n.length,
    // column number is last line's length + 1, because column numbering starts at 1:
    col: n[n.length - 1].length + 1
  };
}
function at(e) {
  return e.startIndex + e[1].length;
}
var $t = {};
const { DANGEROUS_PROPERTY_NAMES: Zt, criticalProperties: _n } = At, Wt = (e) => Zt.includes(e) ? "__" + e : e, Qt = {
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
  onDangerousProperty: Wt
};
function yn(e, t) {
  if (typeof e != "string")
    return;
  const n = e.toLowerCase();
  if (Zt.some((s) => n === s.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
  if (_n.some((s) => n === s.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
}
function Jt(e) {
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
  } : Jt(!0);
}
const Ln = function(e) {
  const t = Object.assign({}, Qt, e), n = [
    { value: t.attributeNamePrefix, name: "attributeNamePrefix" },
    { value: t.attributesGroupName, name: "attributesGroupName" },
    { value: t.textNodeName, name: "textNodeName" },
    { value: t.cdataPropName, name: "cdataPropName" },
    { value: t.commentPropName, name: "commentPropName" }
  ];
  for (const { value: s, name: r } of n)
    s && yn(s, r);
  return t.onDangerousProperty === null && (t.onDangerousProperty = Wt), t.processEntities = Jt(t.processEntities), t;
};
$t.buildOptions = Ln;
$t.defaultOptions = Qt;
class Mn {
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
var Un = Mn;
const Kt = At;
let bn = class {
  constructor(t) {
    this.suppressValidationErr = !t, this.options = t || {};
  }
  readDocType(t, n) {
    const s = /* @__PURE__ */ Object.create(null);
    let r = 0;
    if (t[n + 3] === "O" && t[n + 4] === "C" && t[n + 5] === "T" && t[n + 6] === "Y" && t[n + 7] === "P" && t[n + 8] === "E") {
      n = n + 9;
      let i = 1, c = !1, u = !1, o = "";
      for (; n < t.length; n++)
        if (t[n] === "<" && !u) {
          if (c && fe(t, "!ENTITY", n)) {
            n += 7;
            let f, a;
            if ([f, a, n] = this.readEntityExp(t, n + 1, this.suppressValidationErr), a.indexOf("&") === -1) {
              if (this.options.enabled !== !1 && this.options.maxEntityCount != null && r >= this.options.maxEntityCount)
                throw new Error(
                  `Entity count (${r + 1}) exceeds maximum allowed (${this.options.maxEntityCount})`
                );
              const h = f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
              s[f] = {
                regx: RegExp(`&${h};`, "g"),
                val: a
              }, r++;
            }
          } else if (c && fe(t, "!ELEMENT", n)) {
            n += 8;
            const { index: f } = this.readElementExp(t, n + 1);
            n = f;
          } else if (c && fe(t, "!ATTLIST", n))
            n += 8;
          else if (c && fe(t, "!NOTATION", n)) {
            n += 9;
            const { index: f } = this.readNotationExp(t, n + 1, this.suppressValidationErr);
            n = f;
          } else if (fe(t, "!--", n))
            u = !0;
          else
            throw new Error("Invalid DOCTYPE");
          i++, o = "";
        } else if (t[n] === ">") {
          if (u ? t[n - 1] === "-" && t[n - 2] === "-" && (u = !1, i--) : i--, i === 0)
            break;
        } else t[n] === "[" ? c = !0 : o += t[n];
      if (i !== 0)
        throw new Error("Unclosed DOCTYPE");
    } else
      throw new Error("Invalid Tag instead of DOCTYPE");
    return { entities: s, i: n };
  }
  readEntityExp(t, n) {
    n = q(t, n);
    let s = "";
    for (; n < t.length && !/\s/.test(t[n]) && t[n] !== '"' && t[n] !== "'"; )
      s += t[n], n++;
    if (Et(s), n = q(t, n), !this.suppressValidationErr) {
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
    n = q(t, n);
    let s = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      s += t[n], n++;
    !this.suppressValidationErr && Et(s), n = q(t, n);
    const r = t.substring(n, n + 6).toUpperCase();
    if (!this.suppressValidationErr && r !== "SYSTEM" && r !== "PUBLIC")
      throw new Error(`Expected SYSTEM or PUBLIC, found "${r}"`);
    n += r.length, n = q(t, n);
    let i = null, c = null;
    if (r === "PUBLIC")
      [n, i] = this.readIdentifierVal(t, n, "publicIdentifier"), n = q(t, n), (t[n] === '"' || t[n] === "'") && ([n, c] = this.readIdentifierVal(t, n, "systemIdentifier"));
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
    n = q(t, n);
    let s = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      s += t[n], n++;
    if (!this.suppressValidationErr && !Kt.isName(s))
      throw new Error(`Invalid element name: "${s}"`);
    n = q(t, n);
    let r = "";
    if (t[n] === "E" && fe(t, "MPTY", n))
      n += 4;
    else if (t[n] === "A" && fe(t, "NY", n))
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
    n = q(t, n);
    let s = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      s += t[n], n++;
    Et(s), n = q(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      r += t[n], n++;
    if (!Et(r))
      throw new Error(`Invalid attribute name: "${r}"`);
    n = q(t, n);
    let i = "";
    if (t.substring(n, n + 8).toUpperCase() === "NOTATION") {
      if (i = "NOTATION", n += 8, n = q(t, n), t[n] !== "(")
        throw new Error(`Expected '(', found "${t[n]}"`);
      n++;
      let u = [];
      for (; n < t.length && t[n] !== ")"; ) {
        let o = "";
        for (; n < t.length && t[n] !== "|" && t[n] !== ")"; )
          o += t[n], n++;
        if (o = o.trim(), !Et(o))
          throw new Error(`Invalid notation name: "${o}"`);
        u.push(o), t[n] === "|" && (n++, n = q(t, n));
      }
      if (t[n] !== ")")
        throw new Error("Unterminated list of notations");
      n++, i += " (" + u.join("|") + ")";
    } else {
      for (; n < t.length && !/\s/.test(t[n]); )
        i += t[n], n++;
      const u = ["CDATA", "ID", "IDREF", "IDREFS", "ENTITY", "ENTITIES", "NMTOKEN", "NMTOKENS"];
      if (!this.suppressValidationErr && !u.includes(i.toUpperCase()))
        throw new Error(`Invalid attribute type: "${i}"`);
    }
    n = q(t, n);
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
const q = (e, t) => {
  for (; t < e.length && /\s/.test(e[t]); )
    t++;
  return t;
};
function fe(e, t, n) {
  for (let s = 0; s < t.length; s++)
    if (t[s] !== e[n + s + 1]) return !1;
  return !0;
}
function Et(e) {
  if (Kt.isName(e))
    return e;
  throw new Error(`Invalid entity name ${e}`);
}
var wn = bn;
const Dn = /^[-+]?0x[a-fA-F0-9]+$/, $n = /^([\-\+])?(0*)([0-9]*(\.[0-9]*)?)$/, Fn = {
  hex: !0,
  // oct: false,
  leadingZeros: !0,
  decimalPoint: ".",
  eNotation: !0
  //skipLike: /regex/
};
function Vn(e, t = {}) {
  if (t = Object.assign({}, Fn, t), !e || typeof e != "string") return e;
  let n = e.trim();
  if (t.skipLike !== void 0 && t.skipLike.test(n)) return e;
  if (e === "0") return 0;
  if (t.hex && Dn.test(n))
    return xn(n, 16);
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
    const s = $n.exec(n);
    if (s) {
      const r = s[1], i = s[2];
      let c = jn(s[3]);
      if (!t.leadingZeros && i.length > 0 && r && n[2] !== ".") return e;
      if (!t.leadingZeros && i.length > 0 && !r && n[1] !== ".") return e;
      if (t.leadingZeros && i === e) return 0;
      {
        const u = Number(n), o = "" + u;
        return o.search(/[eE]/) !== -1 ? t.eNotation ? u : e : n.indexOf(".") !== -1 ? o === "0" && c === "" || o === c || r && o === "-" + c ? u : e : i ? c === o || r + c === o ? u : e : n === o || n === r + o ? u : e;
      }
    } else
      return e;
  }
}
function jn(e) {
  return e && e.indexOf(".") !== -1 && (e = e.replace(/0+$/, ""), e === "." ? e = "0" : e[0] === "." ? e = "0" + e : e[e.length - 1] === "." && (e = e.substr(0, e.length - 1))), e;
}
function xn(e, t) {
  if (parseInt) return parseInt(e, t);
  if (Number.parseInt) return Number.parseInt(e, t);
  if (window && window.parseInt) return window.parseInt(e, t);
  throw new Error("parseInt, Number.parseInt, window.parseInt are not supported");
}
var Yn = Vn;
function vn(e) {
  return typeof e == "function" ? e : Array.isArray(e) ? (t) => {
    for (const n of e)
      if (typeof n == "string" && t === n || n instanceof RegExp && n.test(t))
        return !0;
  } : () => !1;
}
var Bn = vn;
const It = At, ae = Un, Gn = wn, Hn = Yn, kn = Bn;
let Xn = class {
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
      num_dec: { regex: /&#([0-9]{1,7});/g, val: (n, s) => Gt(s, 10, "&#") },
      num_hex: { regex: /&#x([0-9a-fA-F]{1,6});/g, val: (n, s) => Gt(s, 16, "&#x") }
    }, this.addExternalEntities = qn, this.parseXml = Jn, this.parseTextData = zn, this.resolveNameSpace = Zn, this.buildAttributesMap = Qn, this.isItStopNode = ns, this.replaceEntitiesValue = es, this.readStopNodeData = rs, this.saveTextToParentTag = ts, this.addChild = Kn, this.ignoreAttributesFn = kn(this.options.ignoreAttributes), this.entityExpansionCount = 0, this.currentExpandedLength = 0, this.options.stopNodes && this.options.stopNodes.length > 0) {
      this.stopNodesExact = /* @__PURE__ */ new Set(), this.stopNodesWildcard = /* @__PURE__ */ new Set();
      for (let n = 0; n < this.options.stopNodes.length; n++) {
        const s = this.options.stopNodes[n];
        typeof s == "string" && (s.startsWith("*.") ? this.stopNodesWildcard.add(s.substring(2)) : this.stopNodesExact.add(s));
      }
    }
  }
};
function qn(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const s = t[n], r = s.replace(/[.\-+*:]/g, "\\.");
    this.lastEntities[s] = {
      regex: new RegExp("&" + r + ";", "g"),
      val: e[s]
    };
  }
}
function zn(e, t, n, s, r, i, c) {
  if (e !== void 0 && (this.options.trimValues && !s && (e = e.trim()), e.length > 0)) {
    c || (e = this.replaceEntitiesValue(e, t, n));
    const u = this.options.tagValueProcessor(t, e, n, r, i);
    return u == null ? e : typeof u != typeof e || u !== e ? u : this.options.trimValues ? Ut(e, this.options.parseTagValue, this.options.numberParseOptions) : e.trim() === e ? Ut(e, this.options.parseTagValue, this.options.numberParseOptions) : e;
  }
}
function Zn(e) {
  if (this.options.removeNSPrefix) {
    const t = e.split(":"), n = e.charAt(0) === "/" ? "/" : "";
    if (t[0] === "xmlns")
      return "";
    t.length === 2 && (e = n + t[1]);
  }
  return e;
}
const Wn = new RegExp(`([^\\s=]+)\\s*(=\\s*(['"])([\\s\\S]*?)\\3)?`, "gm");
function Qn(e, t, n) {
  if (this.options.ignoreAttributes !== !0 && typeof e == "string") {
    const s = It.getAllMatches(e, Wn), r = s.length, i = {};
    for (let c = 0; c < r; c++) {
      const u = this.resolveNameSpace(s[c][1]);
      if (this.ignoreAttributesFn(u, t))
        continue;
      let o = s[c][4], f = this.options.attributeNamePrefix + u;
      if (u.length)
        if (this.options.transformAttributeName && (f = this.options.transformAttributeName(f)), f = os(f, this.options), o !== void 0) {
          this.options.trimValues && (o = o.trim()), o = this.replaceEntitiesValue(o, n, t);
          const a = this.options.attributeValueProcessor(u, o, t);
          a == null ? i[f] = o : typeof a != typeof o || a !== o ? i[f] = a : i[f] = Ut(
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
const Jn = function(e) {
  e = e.replace(/\r\n?/g, `
`);
  const t = new ae("!xml");
  let n = t, s = "", r = "";
  this.entityExpansionCount = 0, this.currentExpandedLength = 0;
  const i = new Gn(this.options.processEntities);
  for (let c = 0; c < e.length; c++)
    if (e[c] === "<")
      if (e[c + 1] === "/") {
        const o = pe(e, ">", c, "Closing Tag is not closed.");
        let f = e.substring(c + 2, o).trim();
        if (this.options.removeNSPrefix) {
          const g = f.indexOf(":");
          g !== -1 && (f = f.substr(g + 1));
        }
        this.options.transformTagName && (f = this.options.transformTagName(f)), n && (s = this.saveTextToParentTag(s, n, r));
        const a = r.substring(r.lastIndexOf(".") + 1);
        if (f && this.options.unpairedTags.indexOf(f) !== -1)
          throw new Error(`Unpaired tag can not be used as closing tag: </${f}>`);
        let h = 0;
        a && this.options.unpairedTags.indexOf(a) !== -1 ? (h = r.lastIndexOf(".", r.lastIndexOf(".") - 1), this.tagsNodeStack.pop()) : h = r.lastIndexOf("."), r = r.substring(0, h), n = this.tagsNodeStack.pop(), s = "", c = o;
      } else if (e[c + 1] === "?") {
        let o = Mt(e, c, !1, "?>");
        if (!o) throw new Error("Pi Tag is not closed.");
        if (s = this.saveTextToParentTag(s, n, r), !(this.options.ignoreDeclaration && o.tagName === "?xml" || this.options.ignorePiTags)) {
          const f = new ae(o.tagName);
          f.add(this.options.textNodeName, ""), o.tagName !== o.tagExp && o.attrExpPresent && (f[":@"] = this.buildAttributesMap(o.tagExp, r, o.tagName)), this.addChild(n, f, r, c);
        }
        c = o.closeIndex + 1;
      } else if (e.substr(c + 1, 3) === "!--") {
        const o = pe(e, "-->", c + 4, "Comment is not closed.");
        if (this.options.commentPropName) {
          const f = e.substring(c + 4, o - 2);
          s = this.saveTextToParentTag(s, n, r), n.add(this.options.commentPropName, [{ [this.options.textNodeName]: f }]);
        }
        c = o;
      } else if (e.substr(c + 1, 2) === "!D") {
        const o = i.readDocType(e, c);
        this.docTypeEntities = o.entities, c = o.i;
      } else if (e.substr(c + 1, 2) === "![") {
        const o = pe(e, "]]>", c, "CDATA is not closed.") - 2, f = e.substring(c + 9, o);
        s = this.saveTextToParentTag(s, n, r);
        let a = this.parseTextData(f, n.tagname, r, !0, !1, !0, !0);
        a == null && (a = ""), this.options.cdataPropName ? n.add(this.options.cdataPropName, [{ [this.options.textNodeName]: f }]) : n.add(this.options.textNodeName, a), c = o + 2;
      } else {
        let o = Mt(e, c, this.options.removeNSPrefix), f = o.tagName;
        const a = o.rawTagName;
        let h = o.tagExp, g = o.attrExpPresent, C = o.closeIndex;
        if (this.options.transformTagName) {
          const N = this.options.transformTagName(f);
          h === f && (h = N), f = N;
        }
        if (this.options.strictReservedNames && (f === this.options.commentPropName || f === this.options.cdataPropName || f === this.options.textNodeName || f === this.options.attributesGroupName))
          throw new Error(`Invalid tag name: ${f}`);
        n && s && n.tagname !== "!xml" && (s = this.saveTextToParentTag(s, n, r, !1));
        const S = n;
        S && this.options.unpairedTags.indexOf(S.tagname) !== -1 && (n = this.tagsNodeStack.pop(), r = r.substring(0, r.lastIndexOf("."))), f !== t.tagname && (r += r ? "." + f : f);
        const U = c;
        if (this.isItStopNode(this.stopNodesExact, this.stopNodesWildcard, r, f)) {
          let N = "";
          if (h.length > 0 && h.lastIndexOf("/") === h.length - 1)
            f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), r = r.substr(0, r.length - 1), h = f) : h = h.substr(0, h.length - 1), c = o.closeIndex;
          else if (this.options.unpairedTags.indexOf(f) !== -1)
            c = o.closeIndex;
          else {
            const D = this.readStopNodeData(e, a, C + 1);
            if (!D) throw new Error(`Unexpected end of ${a}`);
            c = D.i, N = D.tagContent;
          }
          const j = new ae(f);
          f !== h && g && (j[":@"] = this.buildAttributesMap(h, r, f)), N && (N = this.parseTextData(N, f, r, !0, g, !0, !0)), r = r.substr(0, r.lastIndexOf(".")), j.add(this.options.textNodeName, N), this.addChild(n, j, r, U);
        } else {
          if (h.length > 0 && h.lastIndexOf("/") === h.length - 1) {
            if (f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), r = r.substr(0, r.length - 1), h = f) : h = h.substr(0, h.length - 1), this.options.transformTagName) {
              const j = this.options.transformTagName(f);
              h === f && (h = j), f = j;
            }
            const N = new ae(f);
            f !== h && g && (N[":@"] = this.buildAttributesMap(h, r, f)), this.addChild(n, N, r, U), r = r.substr(0, r.lastIndexOf("."));
          } else if (this.options.unpairedTags.indexOf(f) !== -1) {
            const N = new ae(f);
            f !== h && g && (N[":@"] = this.buildAttributesMap(h, r)), this.addChild(n, N, r, U), r = r.substr(0, r.lastIndexOf(".")), c = o.closeIndex;
            continue;
          } else {
            const N = new ae(f);
            if (this.tagsNodeStack.length > this.options.maxNestedTags)
              throw new Error("Maximum nested tags exceeded");
            this.tagsNodeStack.push(n), f !== h && g && (N[":@"] = this.buildAttributesMap(h, r, f)), this.addChild(n, N, r), n = N;
          }
          s = "", c = C;
        }
      }
    else
      s += e[c];
  return t.child;
};
function Kn(e, t, n, s) {
  this.options.captureMetaData || (s = void 0);
  const r = this.options.updateTag(t.tagname, n, t[":@"]);
  r === !1 || (typeof r == "string" && (t.tagname = r), e.addChild(t, s));
}
const es = function(e, t, n) {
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
      const u = e.length;
      if (e = e.replace(i.regx, i.val), s.maxExpandedLength && (this.currentExpandedLength += e.length - u, this.currentExpandedLength > s.maxExpandedLength))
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
function ts(e, t, n, s) {
  return e && (s === void 0 && (s = t.child.length === 0), e = this.parseTextData(
    e,
    t.tagname,
    n,
    !1,
    t[":@"] ? Object.keys(t[":@"]).length !== 0 : !1,
    s
  ), e !== void 0 && e !== "" && t.add(this.options.textNodeName, e), e = ""), e;
}
function ns(e, t, n, s) {
  return !!(t && t.has(s) || e && e.has(n));
}
function ss(e, t, n = ">") {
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
function pe(e, t, n, s) {
  const r = e.indexOf(t, n);
  if (r === -1)
    throw new Error(s);
  return r + t.length - 1;
}
function Mt(e, t, n, s = ">") {
  const r = ss(e, t + 1, s);
  if (!r) return;
  let i = r.data;
  const c = r.index, u = i.search(/\s/);
  let o = i, f = !0;
  u !== -1 && (o = i.substring(0, u), i = i.substring(u + 1).trimStart());
  const a = o;
  if (n) {
    const h = o.indexOf(":");
    h !== -1 && (o = o.substr(h + 1), f = o !== r.data.substr(h + 1));
  }
  return {
    tagName: o,
    tagExp: i,
    closeIndex: c,
    attrExpPresent: f,
    rawTagName: a
  };
}
function rs(e, t, n) {
  const s = n;
  let r = 1;
  for (; n < e.length; n++)
    if (e[n] === "<")
      if (e[n + 1] === "/") {
        const i = pe(e, ">", n, `${t} is not closed`);
        if (e.substring(n + 2, i).trim() === t && (r--, r === 0))
          return {
            tagContent: e.substring(s, n),
            i
          };
        n = i;
      } else if (e[n + 1] === "?")
        n = pe(e, "?>", n + 1, "StopNode is not closed.");
      else if (e.substr(n + 1, 3) === "!--")
        n = pe(e, "-->", n + 3, "StopNode is not closed.");
      else if (e.substr(n + 1, 2) === "![")
        n = pe(e, "]]>", n, "StopNode is not closed.") - 2;
      else {
        const i = Mt(e, n, ">");
        i && ((i && i.tagName) === t && i.tagExp[i.tagExp.length - 1] !== "/" && r++, n = i.closeIndex);
      }
}
function Ut(e, t, n) {
  if (t && typeof e == "string") {
    const s = e.trim();
    return s === "true" ? !0 : s === "false" ? !1 : Hn(e, n);
  } else
    return It.isExist(e) ? e : "";
}
function Gt(e, t, n) {
  const s = Number.parseInt(e, t);
  return s >= 0 && s <= 1114111 ? String.fromCodePoint(s) : n + e + ";";
}
function os(e, t) {
  if (It.criticalProperties.includes(e))
    throw new Error(`[SECURITY] Invalid name: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`);
  return It.DANGEROUS_PROPERTY_NAMES.includes(e) ? t.onDangerousProperty(e) : e;
}
var is = Xn, en = {};
function us(e, t) {
  return tn(e, t);
}
function tn(e, t, n) {
  let s;
  const r = {};
  for (let i = 0; i < e.length; i++) {
    const c = e[i], u = ls(c);
    let o = "";
    if (n === void 0 ? o = u : o = n + "." + u, u === t.textNodeName)
      s === void 0 ? s = c[u] : s += "" + c[u];
    else {
      if (u === void 0)
        continue;
      if (c[u]) {
        let f = tn(c[u], t, o);
        const a = fs(f, t);
        c[":@"] ? cs(f, c[":@"], o, t) : Object.keys(f).length === 1 && f[t.textNodeName] !== void 0 && !t.alwaysCreateTextNode ? f = f[t.textNodeName] : Object.keys(f).length === 0 && (t.alwaysCreateTextNode ? f[t.textNodeName] = "" : f = ""), r[u] !== void 0 && r.hasOwnProperty(u) ? (Array.isArray(r[u]) || (r[u] = [r[u]]), r[u].push(f)) : t.isArray(u, o, a) ? r[u] = [f] : r[u] = f;
      }
    }
  }
  return typeof s == "string" ? s.length > 0 && (r[t.textNodeName] = s) : s !== void 0 && (r[t.textNodeName] = s), r;
}
function ls(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const s = t[n];
    if (s !== ":@") return s;
  }
}
function cs(e, t, n, s) {
  if (t) {
    const r = Object.keys(t), i = r.length;
    for (let c = 0; c < i; c++) {
      const u = r[c];
      s.isArray(u, n + "." + u, !0, !0) ? e[u] = [t[u]] : e[u] = t[u];
    }
  }
}
function fs(e, t) {
  const { textNodeName: n } = t, s = Object.keys(e).length;
  return !!(s === 0 || s === 1 && (e[n] || typeof e[n] == "boolean" || e[n] === 0));
}
en.prettify = us;
const { buildOptions: ps } = $t, as = is, { prettify: Es } = en, Ts = zt;
let ds = class {
  constructor(t) {
    this.externalEntities = {}, this.options = ps(t);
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
      const i = Ts.validate(t, n);
      if (i !== !0)
        throw Error(`${i.err.msg}:${i.err.line}:${i.err.col}`);
    }
    const s = new as(this.options);
    s.addExternalEntities(this.externalEntities);
    const r = s.parseXml(t);
    return this.options.preserveOrder || r === void 0 ? r : Es(r, this.options);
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
var hs = ds;
const As = hs;
var ms = {
  XMLParser: As
};
function de(e, t = {}) {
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
const gs = de("codec"), Te = "#text", Ht = ":@", kt = "#comment", Is = "?xml", nn = '<?xml version="1.0" encoding="UTF-8"?>', sn = "@@UADJS_B64_", Ns = "@@", Ss = /^([^[\]]+)(?:\[(\d+)\])?$/;
function Q(e, t = {}, n = "", s = []) {
  return { name: e, attrs: { ...t }, text: n, children: s };
}
function rn(e) {
  const t = [];
  let n = "";
  for (const s of e) {
    if (s === null || typeof s != "object") continue;
    if (s[Te] !== void 0) {
      const c = s[Te];
      typeof c == "string" ? n += c : c && c[Te] !== void 0 && (n += String(c[Te]));
      continue;
    }
    if (s[kt] !== void 0 || s[Is] !== void 0) continue;
    const r = Object.keys(s).find((c) => c !== Ht && c !== Te && c !== kt);
    if (!r) continue;
    const i = rn(s[r] || []);
    t.push(Q(r, s[Ht] || {}, i.text, i.elements));
  }
  return { elements: t, text: n };
}
function on(e) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error("uad.js: XML input must be a non-empty string.");
  const n = new ms.XMLParser({
    preserveOrder: !0,
    ignoreAttributes: !1,
    attributeNamePrefix: "",
    textNodeName: Te,
    trimValues: !0,
    parseTagValue: !1,
    parseAttributeValue: !1,
    processEntities: !0,
    allowBooleanAttributes: !0
  }).parse(e), r = rn(n).elements[0];
  if (!r) throw new Error("uad.js: malformed payload, no root element found.");
  return { declaration: nn, root: r };
}
const Os = { "&": "&amp;", "<": "&lt;", ">": "&gt;" }, Rs = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
function Ps(e) {
  return String(e).replace(/[&<>]/g, (t) => Os[t]);
}
function Cs(e) {
  return String(e).replace(/[&<>"]/g, (t) => Rs[t]);
}
function Ct(e) {
  const t = Object.entries(e.attrs || {}).filter(([, n]) => n != null && n !== "").map(([n, s]) => ` ${n}="${Cs(s)}"`).join("");
  return `<${e.name}${t}`;
}
function un(e, t, n, s) {
  const r = s.repeat(t);
  if (e.children && e.children.length > 0) {
    n.push(`${r}${Ct(e)}>`);
    for (const c of e.children) un(c, t + 1, n, s);
    n.push(`${r}</${e.name}>`);
    return;
  }
  const i = e.text === void 0 || e.text === null ? "" : String(e.text).trim();
  if (i === "") {
    n.push(`${r}${Ct(e)}/>`);
    return;
  }
  n.push(`${r}${Ct(e)}>${Ps(i)}</${e.name}>`);
}
function ln(e, t = {}) {
  const n = t.declaration === void 0 ? nn : t.declaration, s = t.pretty !== !1, r = [];
  return n && r.push(n), un(e, 0, r, s ? "  " : ""), s ? `${r.join(`
`)}
` : r.join("");
}
function Ft(e) {
  return e && e.children || [];
}
function v(e, t) {
  return !e || !e.children ? null : e.children.find((n) => n.name === t) || null;
}
function _t(e, t) {
  return !e || !e.children ? [] : e.children.filter((n) => n.name === t);
}
function ne(e, t) {
  if (!e) return null;
  if (e.name === t) return e;
  for (const n of Ft(e)) {
    const s = ne(n, t);
    if (s) return s;
  }
  return null;
}
function bt(e, t, n = []) {
  if (!e) return n;
  for (const s of Ft(e))
    s.name === t && n.push(s), bt(s, t, n);
  return n;
}
function ht(e, t, n = []) {
  for (const s of Ft(e))
    t(s) && n.push(s), ht(s, t, n);
  return n;
}
function Rt(e) {
  return e ? (e.text === void 0 || e.text === null ? "" : String(e.text)).trim() : "";
}
function Y(e, t) {
  return Rt(v(e, t));
}
function W(e, t, n = "") {
  if (!e || !e.attrs) return n;
  const s = e.attrs[t];
  return s == null ? n : String(s);
}
function _s(e, t) {
  return e.text = t == null ? "" : String(t), e;
}
function ys(e, t) {
  const n = Ss.exec(t);
  return n ? { name: n[1], index: n[2] === void 0 ? 0 : Number(n[2]) } : null;
}
function Ls(e, t) {
  const n = ys(e, t);
  if (!n) return null;
  const s = e.children.filter((r) => r.name === n.name);
  for (; s.length <= n.index; ) {
    const r = Q(n.name);
    e.children.push(r), s.push(r);
  }
  return s[n.index];
}
function Vt(e) {
  const t = e.lastIndexOf("@");
  return t === -1 ? { segments: e.split("/").filter(Boolean), attribute: null } : { segments: e.slice(0, t).split("/").filter(Boolean), attribute: e.slice(t + 1) };
}
function p(e, t, n) {
  if (n == null || String(n).trim() === "") return !1;
  const { segments: s, attribute: r } = Vt(t);
  let i = e;
  for (const c of s)
    if (i = Ls(i, c), !i) return !1;
  return r ? i.attrs[r] = String(n) : _s(i, n), !0;
}
function Ms(e, t) {
  const n = Math.max(0, t - 400), r = [...e.slice(n, t).matchAll(/<MIMETypeIdentifier>\s*([^<]+?)\s*<\/MIMETypeIdentifier>/g)];
  return r.length ? r[r.length - 1][1] : "";
}
function cn(e, t = {}) {
  const n = t.minBase64Length ?? 512, s = [], r = e.replace(/>([A-Za-z0-9+/=\s]{64,})</g, (i, c, u) => {
    if (c.includes(" ")) return i;
    const o = c.replace(/\s+/g, "");
    if (o.length < n || o.length % 4 !== 0) return i;
    const f = (/([A-Za-z_][\w.:-]*)[^<>]*>\s*$/.exec(e.slice(Math.max(0, u - 200), u + 1)) || [])[1] || "";
    if (!(/[+/=]/.test(o) || /(Data|Document|Image|File|Base64|Embedded|Object)/i.test(f))) return i;
    const h = s.length, g = `${sn}${h}${Ns}`;
    return s.push({
      id: `attachment-${h + 1}`,
      placeholder: g,
      mimeType: Ms(e, u),
      length: o.length,
      base64: o
    }), `>${g}<`;
  });
  return s.length && gs.info(`extracted ${s.length} base64 attachment(s) from XML`), { xml: r, attachments: s };
}
function Xt(e, t) {
  const n = e.children.filter((s) => s.name === t.name);
  return n.length > 1 ? `${t.name}[${n.indexOf(t)}]` : t.name;
}
function fn(e, t, n = {}) {
  const s = n.format || "", r = n.consumedAttributes || null, i = n.excludeAttribute || ((o) => o === "xmlns" || o.startsWith("xmlns:") || o.startsWith("xlink:")), c = [], u = (o, f) => {
    if (!t.has(o)) {
      const a = r ? r.get(o) : null;
      for (const [h, g] of Object.entries(o.attrs || {}))
        i(h) || a && a.has(h) || c.push({ path: `${f}@${h}`, label: h, value: String(g), format: s });
    }
    if (o.children.length === 0) {
      const a = Rt(o);
      a && !t.has(o) && c.push({ path: f, label: o.name, value: a, format: s });
      return;
    }
    for (const a of o.children) u(a, `${f}/${Xt(o, a)}`);
  };
  for (const o of e.children) u(o, Xt(e, o));
  return c;
}
function pn(e, t = []) {
  if (!t || t.length === 0) return e;
  let n = e;
  for (const s of t)
    !s || !s.placeholder || (n = n.split(s.placeholder).join(s.base64));
  return n;
}
const qt = 120;
function an(e) {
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
  return t = t.replace(/\s+/g, " ").trim(), t.length > qt ? `${t.slice(0, qt)}…` : t;
}
function Pt(e = {}) {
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
function wt(e, { sourcePath: t, reason: n = "No target representation", value: s }) {
  return e.dropped.push({ sourcePath: t, reason: n, valuePreview: an(s) }), e;
}
function En(e, { sourcePaths: t, targetPath: n, strategy: s = "addendum", note: r = "" }) {
  return e.combined.push({ sourcePaths: [].concat(t), targetPath: n, strategy: s, note: r }), e;
}
function Nt(e, { targetPath: t, severity: n = "warn" }) {
  return e.missing.push({ targetPath: t, severity: n }), e;
}
function St(e, t) {
  return e.notes.push(String(t)), e;
}
function Tn(e) {
  const t = e.sourceFormat ? `UAD ${e.sourceFormat}` : "UAD source", n = e.targetFormat ? `UAD ${e.targetFormat}` : "UAD target", s = e.formType ? ` (${e.formType})` : "";
  return e.message = `Converted ${t} -> ${n}${s}: ${e.dropped.length} dropped, ${e.combined.length} combined/spilled to addendum, ${e.missing.length} missing.`, e;
}
function Us(e) {
  return e == null ? !0 : typeof e == "string" ? e.trim() === "" : Array.isArray(e) ? e.length === 0 : !1;
}
const bs = 2e3;
function ws(e, t) {
  if (Us(t)) return !0;
  const n = String(t);
  if (n.includes(sn) || n.length > bs) return !0;
  const s = String(e).toLowerCase();
  return !!(s.includes("xlink") || s.endsWith("mismoversionid") || s.endsWith(".base64") || s.endsWith(".placeholder") || s.endsWith(".mimetype"));
}
function Ds(e) {
  return (String(e).split(".").pop() || String(e)).replace(/\[\d+\]/g, "").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (s) => s.toUpperCase());
}
function dn(e) {
  return e.filter((t) => !ws(t.path, t.value)).map((t) => `${Ds(t.path)}: ${an(t.value)}`).join(`
`);
}
const te = {
  formType: "1004",
  formTypeCode: "FNM1004",
  reportContentName: "Uniform Residential Appraisal Report",
  addendumType: "AdditionalFeatures",
  addendumCommentPath: "PROPERTY/PROPERTY_ANALYSIS@_Comment"
}, Ot = "COMPARISON_DETAIL_EXTENSION/COMPARISON_DETAIL_EXTENSION_SECTION/COMPARISON_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_DETAIL", m = {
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
}, $s = {
  Over75: "Over75Percent",
  "25To75": "25To75Percent",
  Under25: "Under25Percent"
}, Fs = {
  Over75Percent: "Over75",
  "25To75Percent": "25To75",
  Under25Percent: "Under25"
};
function Vs(e) {
  return e !== "PrimaryDwelling";
}
function js(e) {
  if (e == null || String(e).trim() === "") return null;
  const t = String(e).trim(), [n, s] = t.split("."), r = Number(n) || 0, i = s && s[0] !== "0" ? 1 : 0;
  return r + i * 0.5;
}
function xs(e) {
  const t = Number(e);
  if (!Number.isFinite(t)) return "";
  const n = Math.floor(t);
  return (t - n >= 0.5 ? 1 : 0) ? `${n}.1` : String(n);
}
function Ys(e) {
  const t = /^(\d{4})-(\d{2})/.exec(String(e || "").trim());
  return t ? `${t[2]}/${t[1].slice(2)}` : "";
}
function vs(e) {
  const t = /^(\d{2})\/(\d{2}|\d{4})$/.exec(String(e || "").trim());
  return t ? `${t[2].length === 2 ? `20${t[2]}` : t[2]}-${t[1]}` : "";
}
const Bs = "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION";
function Gs() {
  return Q("VALUATION_RESPONSE");
}
function _(e, t) {
  const n = t.split("/").filter(Boolean);
  let s = e;
  for (const r of n) {
    const i = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(r);
    if (!i) return s;
    const c = i[2] === void 0 ? 0 : Number(i[2]), u = s.children.filter((o) => o.name === i[1]);
    for (; u.length <= c; ) {
      const o = Q(i[1]);
      s.children.push(o), u.push(o);
    }
    s = u[c];
  }
  return s;
}
function Z(e, t, n) {
  n == null || n === "" || p(e, t, String(n));
}
function Hs(e) {
  var h, g, C, S, U, N, j, D, $, O, A, M, F, J;
  const t = [], n = Array.isArray((h = e == null ? void 0 : e.improvements) == null ? void 0 : h.structures) ? e.improvements.structures : [], s = n.filter(
    (T) => Vs((T == null ? void 0 : T.structureType) || "PrimaryDwelling")
  );
  s.length && t.push({
    sourcePaths: s.map(
      (T) => `improvements.structures[${n.indexOf(T)}]`
    ),
    note: `${s.length} structure(s) have no UAD 2.6 data point (ADU, detached garage) and were appended to the addendum`,
    entries: s.flatMap((T) => [
      { path: "improvements.structures.structureType", value: T == null ? void 0 : T.structureType },
      { path: "improvements.structures.yearBuilt", value: T == null ? void 0 : T.yearBuilt },
      { path: "improvements.structures.glaSqFt", value: T == null ? void 0 : T.glaSqFt },
      { path: "improvements.structures.bedrooms", value: T == null ? void 0 : T.bedrooms },
      { path: "improvements.structures.bathrooms", value: T == null ? void 0 : T.bathrooms },
      { path: "improvements.structures.conditionRating", value: T == null ? void 0 : T.conditionRating },
      { path: "improvements.structures.qualityRating", value: T == null ? void 0 : T.qualityRating }
    ])
  });
  const r = ((g = n[0]) == null ? void 0 : g.defects) || [];
  r.length && t.push({
    sourcePaths: r.map((T, P) => `improvements.structures[0].defects[${P}]`),
    note: `${r.length} defect(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: r.flatMap((T) => [
      { path: "improvements.defects.component", value: T == null ? void 0 : T.component },
      { path: "improvements.defects.severity", value: T == null ? void 0 : T.severity },
      { path: "improvements.defects.description", value: T == null ? void 0 : T.description },
      { path: "improvements.defects.costToRepair", value: T == null ? void 0 : T.costToRepair }
    ])
  });
  const i = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).filter(
    (T) => (T == null ? void 0 : T.title) !== te.addendumType
  );
  i.length && t.push({
    sourcePaths: i.map((T, P) => `addenda[${P}]`),
    note: `${i.length} addendum block(s) were appended to the 1004 Additional Features comment`,
    entries: i.map((T) => ({
      path: `addenda.${(T == null ? void 0 : T.title) || "General Addendum"}`,
      value: T == null ? void 0 : T.text
    }))
  }), (C = e == null ? void 0 : e.salesComparison) != null && C.comments && t.push({
    sourcePaths: ["salesComparison.comments"],
    note: "UAD 3.6 sales comparison commentary was appended to the addendum",
    entries: [{ path: "salesComparison.comments", value: e.salesComparison.comments }]
  });
  const c = [], u = (T, P) => {
    P != null && P !== "" && c.push({ path: T, value: P });
  }, o = (e == null ? void 0 : e.subject) || {};
  u("subject.propertyType", o.propertyType), u("subject.unitCount", o.unitCount), u("subject.condo.projectName", (S = o.condo) == null ? void 0 : S.projectName), u("subject.condo.hoaDues", (U = o.condo) == null ? void 0 : U.hoaDues), u("subject.condo.hoaPeriod", (N = o.condo) == null ? void 0 : N.hoaPeriod), u("subject.condo.unitsInProject", (j = o.condo) == null ? void 0 : j.unitsInProject), u("subject.condo.projectPhase", (D = o.condo) == null ? void 0 : D.projectPhase), u("subject.manufactured.hudTag", ($ = o.manufactured) == null ? void 0 : $.hudTag), u("subject.manufactured.serialNumber", (O = o.manufactured) == null ? void 0 : O.serialNumber), u("subject.manufactured.titleNumber", (A = o.manufactured) == null ? void 0 : A.titleNumber), u("subject.manufactured.foundationType", (M = o.manufactured) == null ? void 0 : M.foundationType);
  for (const [T, P] of (Array.isArray(o.rentSchedule) ? o.rentSchedule : []).entries())
    u(`subject.rentSchedule[${T}].unit`, P == null ? void 0 : P.unit), u(`subject.rentSchedule[${T}].monthlyRent`, P == null ? void 0 : P.monthlyRent), u(`subject.rentSchedule[${T}].leaseTerm`, P == null ? void 0 : P.leaseTerm);
  const f = ((F = e == null ? void 0 : e.neighborhood) == null ? void 0 : F.marketTrend) || {};
  u("neighborhood.marketTrend.months", f.months), u("neighborhood.marketTrend.medianSalePrice", f.medianSalePrice), u("neighborhood.marketTrend.daysOnMarket", f.daysOnMarket), u("neighborhood.marketTrend.supplyMonths", f.supplyMonths);
  for (const [T, P] of (Array.isArray((J = e == null ? void 0 : e.salesComparison) == null ? void 0 : J.comparables) ? e.salesComparison.comparables : []).entries())
    for (const X of [
      "saleType",
      "dataSource",
      "verificationSource",
      "bedrooms",
      "bathrooms",
      "yearBuilt",
      "lotSizeSqFt",
      "garageSpaces",
      "basementFinishedSqFt",
      "view",
      "location"
    ])
      u(`salesComparison.comparables[${T}].${X}`, P == null ? void 0 : P[X]);
  c.length && t.push({
    sourcePaths: c.map((T) => T.path),
    note: `${c.length} field(s) from the 0.2.0 model have no UAD 2.6 mapping yet and were appended to the addendum`,
    entries: c
  });
  const a = (Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : []).filter(
    (T) => (T == null ? void 0 : T.format) !== "2.6"
  );
  return a.length && t.push({
    sourcePaths: a.map((T) => T.path),
    note: `${a.length} source field(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: a
  }), t;
}
function ks(e, t = {}) {
  var T, P, X, re, oe, K, se, ie, ue, le, he, Ae, me, ge, Ie, Ne, Se, Oe, Re, Pe, Ce, _e, ye, Le, Me, Ue, be, we, De, $e, Fe, Ve, je, xe, Ye, ve, Be, Ge, He, ke, Xe, qe, ze, Ze, We, Qe, Je, Ke, et, tt, nt, st, rt, ot, it, ut, lt, ct, ft, l;
  const n = de("compose", t), s = t.report || Pt();
  s.sourceFormat = s.sourceFormat || ((T = e == null ? void 0 : e.metadata) == null ? void 0 : T.sourceFormat) || "3.6", s.targetFormat = "2.6", s.formType = t.formType || te.formType;
  const r = Gs(), i = _(r, m.property);
  p(_(r, m.report), "@AppraisalFormType", te.formTypeCode), p(_(r, m.report), "@AppraiserAdditionalFileIdentifier", (P = e == null ? void 0 : e.metadata) == null ? void 0 : P.appraisalId), p(_(r, m.report), "@AppraiserReportSignedDate", (X = e == null ? void 0 : e.metadata) == null ? void 0 : X.reportDate), p(_(r, "REPORT/FORM"), "@AppraisalReportContentName", te.reportContentName), p(_(r, m.lender), "@_UnparsedName", (re = e == null ? void 0 : e.assignment) == null ? void 0 : re.lenderName), p(_(r, m.lender), "@AppraisalFormsUnparsedAddress", (oe = e == null ? void 0 : e.assignment) == null ? void 0 : oe.lenderAddress), p(_(r, m.amc), "@GSEManagementCompanyName", (K = e == null ? void 0 : e.assignment) == null ? void 0 : K.amcName);
  const c = _(r, m.appraiser);
  p(c, "@_Name", (ie = (se = e == null ? void 0 : e.assignment) == null ? void 0 : se.appraiser) == null ? void 0 : ie.name);
  const u = _(r, m.appraiserLicense);
  p(u, "@_Type", ((le = (ue = e == null ? void 0 : e.assignment) == null ? void 0 : ue.appraiser) == null ? void 0 : le.licenseType) || "License"), p(u, "@_Identifier", (Ae = (he = e == null ? void 0 : e.assignment) == null ? void 0 : he.appraiser) == null ? void 0 : Ae.licenseId), p(u, "@_State", (ge = (me = e == null ? void 0 : e.assignment) == null ? void 0 : me.appraiser) == null ? void 0 : ge.state), (Array.isArray((Ie = e == null ? void 0 : e.assignment) == null ? void 0 : Ie.borrowerNames) ? e.assignment.borrowerNames : []).forEach((E, I) => {
    p(_(r, I === 0 ? m.borrowerName : `${m.borrowerName}[${I}]`), "@GSEBorrowerName", E);
  }), p(i, "@_StreetAddress", (Se = (Ne = e == null ? void 0 : e.subject) == null ? void 0 : Ne.address) == null ? void 0 : Se.street), p(i, "@_StreetAddress2", (Re = (Oe = e == null ? void 0 : e.subject) == null ? void 0 : Oe.address) == null ? void 0 : Re.unit), p(i, "@_City", (Ce = (Pe = e == null ? void 0 : e.subject) == null ? void 0 : Pe.address) == null ? void 0 : Ce.city), p(i, "@_State", (ye = (_e = e == null ? void 0 : e.subject) == null ? void 0 : _e.address) == null ? void 0 : ye.state), p(i, "@_PostalCode", (Me = (Le = e == null ? void 0 : e.subject) == null ? void 0 : Le.address) == null ? void 0 : Me.zip), p(i, "@_County", (be = (Ue = e == null ? void 0 : e.subject) == null ? void 0 : Ue.address) == null ? void 0 : be.county), p(_(r, m.legalDescription), "@_TextDescription", (we = e == null ? void 0 : e.subject) == null ? void 0 : we.legalDescription), p(_(r, m.parcel), "@GSEAssessorsParcelIdentifier", (De = e == null ? void 0 : e.subject) == null ? void 0 : De.parcelId);
  const f = _(r, m.salesContract);
  Z(f, "@_Amount", (Fe = ($e = e == null ? void 0 : e.assignment) == null ? void 0 : $e.contract) == null ? void 0 : Fe.salePrice), p(f, "@_Date", (je = (Ve = e == null ? void 0 : e.assignment) == null ? void 0 : Ve.contract) == null ? void 0 : je.contractDate), ((Ye = (xe = e == null ? void 0 : e.assignment) == null ? void 0 : xe.contract) == null ? void 0 : Ye.isArmLength) !== null && ((Be = (ve = e == null ? void 0 : e.assignment) == null ? void 0 : ve.contract) == null ? void 0 : Be.isArmLength) !== void 0 && p(f, "@_ArmsLengthIndicator", e.assignment.contract.isArmLength ? "Y" : "N");
  const a = _(r, m.site);
  p(a, "@_AreaDescription", ((Ge = e == null ? void 0 : e.site) == null ? void 0 : Ge.areaDescription) || ((He = e == null ? void 0 : e.site) == null ? void 0 : He.areaSqFt)), p(a, "@_ZoningClassificationIdentifier", (ke = e == null ? void 0 : e.site) == null ? void 0 : ke.zoningCode), p(a, "@_ZoningComplianceType", (Xe = e == null ? void 0 : e.site) == null ? void 0 : Xe.zoningCompliance);
  const h = _(r, m.neighborhood);
  p(h, "@_Name", (qe = e == null ? void 0 : e.neighborhood) == null ? void 0 : qe.name), p(h, "@PropertyNeighborhoodLocationType", (ze = e == null ? void 0 : e.neighborhood) == null ? void 0 : ze.locationType), p(
    h,
    "@_BuiltupRangeType",
    $s[(Ze = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ze.builtUp] || ((We = e == null ? void 0 : e.neighborhood) == null ? void 0 : We.builtUp)
  ), p(h, "@_PropertyValueTrendType", (Qe = e == null ? void 0 : e.neighborhood) == null ? void 0 : Qe.propertyValuesTrend);
  const g = (Array.isArray((Je = e == null ? void 0 : e.improvements) == null ? void 0 : Je.structures) ? e.improvements.structures : [])[0] || null, C = _(r, m.structure);
  Z(C, "@PropertyStructureBuiltYear", g == null ? void 0 : g.yearBuilt), Z(C, "@GrossLivingAreaSquareFeetCount", g == null ? void 0 : g.glaSqFt), Z(C, "@TotalRoomCount", g == null ? void 0 : g.totalRooms), Z(C, "@TotalBedroomCount", g == null ? void 0 : g.bedrooms), p(C, "@TotalBathroomCount", xs(g == null ? void 0 : g.bathrooms));
  const S = _(r, m.salesComparison);
  Z(
    S,
    "@ValueIndicatedBySalesComparisonApproachAmount",
    (Ke = e == null ? void 0 : e.reconciliation) == null ? void 0 : Ke.salesComparisonValue
  );
  const U = _(r, `${m.comparableSale}[0]`);
  U.attrs.PropertySequenceIdentifier = "0";
  const N = _(U, Ot);
  p(N, "@GSEOverallConditionType", (et = e == null ? void 0 : e.improvements) == null ? void 0 : et.overallCondition), p(N, "@GSEQualityOfConstructionRatingType", (tt = e == null ? void 0 : e.improvements) == null ? void 0 : tt.overallQuality), (Array.isArray((nt = e == null ? void 0 : e.salesComparison) == null ? void 0 : nt.comparables) ? e.salesComparison.comparables : []).forEach((E, I) => {
    var ee, V, B, G;
    const y = _(r, `${m.comparableSale}[${I + 1}]`);
    y.attrs.PropertySequenceIdentifier = String((E == null ? void 0 : E.index) || I + 1), Z(y, "@PropertySalesAmount", E == null ? void 0 : E.salePrice), Z(y, "@SalePriceTotalAdjustmentAmount", E == null ? void 0 : E.netAdjustment), Z(y, "@AdjustedSalesPriceAmount", E == null ? void 0 : E.adjustedSalePrice);
    const x = _(y, "ADDRESS");
    x.attrs._StreetAddress = ((ee = E == null ? void 0 : E.address) == null ? void 0 : ee.street) || "", x.attrs._City = ((V = E == null ? void 0 : E.address) == null ? void 0 : V.city) || "", x.attrs._State = ((B = E == null ? void 0 : E.address) == null ? void 0 : B.state) || "", x.attrs._PostalCode = ((G = E == null ? void 0 : E.address) == null ? void 0 : G.zip) || "", Z(_(y, "STRUCTURE"), "@GrossLivingAreaSquareFeetCount", E == null ? void 0 : E.glaSqFt);
    const H = _(y, Ot);
    p(H, "@GSEOverallConditionType", E == null ? void 0 : E.condition), p(H, "@GSEQualityOfConstructionRatingType", E == null ? void 0 : E.quality), p(_(y, Bs), "@GSEShortDateDescription", Ys(E == null ? void 0 : E.saleDate));
  }), Z(_(r, m.costAnalysis), "@ValueIndicatedByCostApproachAmount", (st = e == null ? void 0 : e.reconciliation) == null ? void 0 : st.costApproachValue), Z(
    _(r, m.incomeAnalysis),
    "@ValueIndicatedByIncomeApproachAmount",
    (rt = e == null ? void 0 : e.reconciliation) == null ? void 0 : rt.incomeApproachValue
  ), Z(_(r, m.valuation), "@PropertyAppraisedValueAmount", (ot = e == null ? void 0 : e.reconciliation) == null ? void 0 : ot.indicatedValue), p(_(r, m.valuation), "@AppraisalEffectiveDate", (it = e == null ? void 0 : e.metadata) == null ? void 0 : it.effectiveDate), p(_(r, m.reconciliation), "@_SummaryComment", (ut = e == null ? void 0 : e.reconciliation) == null ? void 0 : ut.finalComments);
  const D = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).find(
    (E) => (E == null ? void 0 : E.title) === te.addendumType
  ), $ = Hs(e), O = $.map((E) => dn(E.entries)).filter(Boolean).join(`
`), A = [(D == null ? void 0 : D.text) || "", O].filter(Boolean);
  if (A.length)
    if (t.spilloverToAddendum !== !1) {
      const E = _(r, m.propertyAnalysis);
      E.attrs._Type = te.addendumType, E.attrs._Comment = A.join(`
`);
      for (const I of $)
        En(s, {
          sourcePaths: I.sourcePaths,
          targetPath: te.addendumCommentPath,
          strategy: "addendum",
          note: I.note
        });
      $.length && St(s, `Spilled ${$.length} field group(s) into the 1004 Additional Features comment.`);
    } else
      for (const E of $)
        for (const I of E.entries)
          wt(s, {
            sourcePath: I.path,
            reason: "No UAD 2.6 representation and spillover disabled",
            value: I.value
          });
  let M = 0;
  for (const E of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    (E == null ? void 0 : E.format) !== "2.6" || !E.path || p(r, E.path, E.value) && (M += 1);
  M && St(s, `Restored ${M} unmapped 2.6 field(s) at their original paths.`);
  const F = Array.isArray(t.attachments) ? t.attachments : [];
  F.forEach((E, I) => {
    if (!(E != null && E.placeholder)) return;
    const y = _(
      r,
      I === 0 ? "REPORT/EMBEDDED_FILE/DOCUMENT" : `REPORT/EMBEDDED_FILE/DOCUMENT[${I}]`
    );
    E.mimeType && (y.attrs.MIMETypeIdentifier = E.mimeType), y.text = E.placeholder;
  }), (ct = (lt = e == null ? void 0 : e.subject) == null ? void 0 : lt.address) != null && ct.street || Nt(s, { targetPath: "subject.address.street" }), (((ft = e == null ? void 0 : e.reconciliation) == null ? void 0 : ft.indicatedValue) === null || ((l = e == null ? void 0 : e.reconciliation) == null ? void 0 : l.indicatedValue) === void 0) && Nt(s, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const J = pn(ln(r), F);
  return Tn(s), n.info(`UAD 2.6 composed: ${s.message}`), s.combined.length && n.debug(`spilled: ${s.combined.map((E) => E.sourcePaths.join(", ")).join(" | ")}`), { xml: J, report: s };
}
function dt(e) {
  if (Array.isArray(e)) return e.map(dt);
  if (e !== null && typeof e == "object") {
    const t = {};
    for (const [n, s] of Object.entries(e)) t[n] = dt(s);
    return t;
  }
  return e;
}
function gt(e) {
  return e !== null && typeof e == "object" && !Array.isArray(e);
}
function jt(e, t) {
  if (!gt(t)) return t === void 0 ? dt(e) : t;
  const n = gt(e) ? dt(e) : {};
  for (const [s, r] of Object.entries(t))
    n[s] = gt(r) && gt(n[s]) ? jt(n[s], r) : dt(r);
  return n;
}
function Xs() {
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
function qs() {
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
function hn(e = {}) {
  return jt(qs(), e);
}
function An(e = {}) {
  return jt(Xs(), e);
}
const zs = /^([^[\]]+)(?:\[(\d+)\])?$/;
function Zs(e, t) {
  if (!e || !e.children) return null;
  const n = zs.exec(t);
  if (!n) return null;
  const s = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((r) => r.name === n[1])[s] || null;
}
function ce(e, t, n, s) {
  const { segments: r, attribute: i } = Vt(t);
  let c = e;
  const u = [];
  for (const o of r) {
    if (c = Zs(c, o), !c) return "";
    u.push(c);
  }
  if (i) {
    for (const f of u.slice(0, -1)) n.add(f);
    const o = s.get(c) || /* @__PURE__ */ new Set();
    return o.add(i), s.set(c, o), W(c, i);
  }
  for (const o of u) n.add(o);
  return Rt(c);
}
function z(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function Ws(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function Ee(e, t, n, s) {
  for (const r of t) {
    const i = ce(e, r, n, s);
    if (i) return i;
  }
  return "";
}
function Qs(e, t = {}) {
  const n = de("parse", t), { xml: s, attachments: r } = cn(e, t), { root: i } = on(s);
  if (i.name !== "VALUATION_RESPONSE")
    throw new Error(`uad.js: expected a UAD 2.6 VALUATION_RESPONSE root, found <${i.name}>.`);
  const c = Pt({ sourceFormat: "2.6" }), u = An({ metadata: { sourceFormat: "2.6", formType: te.formType } }), o = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Map(), a = (O) => ce(i, O, o, f), h = a(`${m.report}@AppraisalFormType`);
  h && h !== te.formTypeCode && c.notes.push(`Source declares AppraisalFormType "${h}"; parsed with the Form 1004 adapter.`), a("REPORT/FORM@AppraisalReportContentName"), u.metadata.appraisalId = a(`${m.report}@AppraiserAdditionalFileIdentifier`), u.metadata.reportDate = a(`${m.report}@AppraiserReportSignedDate`), u.metadata.effectiveDate = a(`${m.valuation}@AppraisalEffectiveDate`), u.assignment.lenderName = a(`${m.lender}@_UnparsedName`), u.assignment.lenderAddress = a(`${m.lender}@AppraisalFormsUnparsedAddress`), u.assignment.amcName = a(`${m.amc}@GSEManagementCompanyName`), u.assignment.appraiser.name = a(`${m.appraiser}@_Name`), u.assignment.appraiser.licenseId = a(`${m.appraiserLicense}@_Identifier`), u.assignment.appraiser.licenseType = a(`${m.appraiserLicense}@_Type`), u.assignment.appraiser.state = a(`${m.appraiserLicense}@_State`);
  const g = a(`${m.borrowerName}@GSEBorrowerName`);
  g && u.assignment.borrowerNames.push(g), u.subject.address.street = a(`${m.property}@_StreetAddress`), u.subject.address.unit = a(`${m.property}@_StreetAddress2`), u.subject.address.city = a(`${m.property}@_City`), u.subject.address.state = a(`${m.property}@_State`), u.subject.address.zip = a(`${m.property}@_PostalCode`), u.subject.address.county = a(`${m.property}@_County`), a(`${m.legalDescription}@_Type`), a(`${m.legalDescription}@_TypeOtherDescription`), u.subject.legalDescription = a(`${m.legalDescription}@_TextDescription`), u.subject.parcelId = a(`${m.parcel}@GSEAssessorsParcelIdentifier`), u.assignment.contract.salePrice = z(a(`${m.salesContract}@_Amount`)), u.assignment.contract.contractDate = a(`${m.salesContract}@_Date`), u.assignment.contract.isArmLength = Ws(a(`${m.salesContract}@_ArmsLengthIndicator`)), u.site.areaDescription = a(`${m.site}@_AreaDescription`), u.site.areaSqFt = z(u.site.areaDescription), u.site.zoningCode = a(`${m.site}@_ZoningClassificationIdentifier`), u.site.zoningCompliance = a(`${m.site}@_ZoningComplianceType`), u.neighborhood.name = a(`${m.neighborhood}@_Name`), u.neighborhood.locationType = a(`${m.neighborhood}@PropertyNeighborhoodLocationType`), u.neighborhood.builtUp = Fs[a(`${m.neighborhood}@_BuiltupRangeType`)] || "", u.neighborhood.propertyValuesTrend = a(`${m.neighborhood}@_PropertyValueTrendType`);
  const C = v(v(i, "PROPERTY"), "STRUCTURE"), S = bt(i, "COMPARABLE_SALE").find(
    (O) => W(O, "PropertySequenceIdentifier") === "0"
  );
  S && o.add(S);
  const U = [
    `${Ot}@GSEOverallConditionType`,
    "COMPARISON_DETAIL@GSEOverallConditionType"
  ], N = [
    `${Ot}@GSEQualityOfConstructionRatingType`,
    "COMPARISON_DETAIL@GSEQualityOfConstructionRatingType"
  ], j = S ? Ee(S, U, o, f) : "", D = S ? Ee(S, N, o, f) : "";
  u.improvements.overallQuality = D, u.improvements.overallCondition = j, u.improvements.structures.push({
    structureType: "PrimaryDwelling",
    yearBuilt: z(ce(C, "@PropertyStructureBuiltYear", o, f)),
    glaSqFt: z(ce(C, "@GrossLivingAreaSquareFeetCount", o, f)),
    totalRooms: z(ce(C, "@TotalRoomCount", o, f)),
    bedrooms: z(ce(C, "@TotalBedroomCount", o, f)),
    bathrooms: js(ce(C, "@TotalBathroomCount", o, f)),
    conditionRating: j,
    qualityRating: D,
    defects: []
  });
  for (const O of bt(i, "COMPARABLE_SALE")) {
    const A = W(O, "PropertySequenceIdentifier");
    if (!A || A === "0") continue;
    const M = v(O, "ADDRESS");
    M && o.add(M), u.salesComparison.comparables.push(hn({
      index: Number(A),
      address: {
        street: W(M, "_StreetAddress"),
        city: W(M, "_City"),
        state: W(M, "_State"),
        zip: W(M, "_PostalCode")
      },
      salePrice: z(W(O, "PropertySalesAmount")),
      saleDate: vs(
        Ee(
          O,
          [
            "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription",
            "COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription"
          ],
          o,
          f
        )
      ),
      glaSqFt: z(ce(O, "STRUCTURE@GrossLivingAreaSquareFeetCount", o, f)),
      condition: Ee(O, U, o, f),
      quality: Ee(O, N, o, f),
      netAdjustment: z(W(O, "SalePriceTotalAdjustmentAmount")),
      adjustedSalePrice: z(W(O, "AdjustedSalesPriceAmount")),
      proximityMiles: null,
      weight: ""
    })), o.add(O);
  }
  u.reconciliation.salesComparisonValue = z(
    a(`${m.salesComparison}@ValueIndicatedBySalesComparisonApproachAmount`)
  ), u.reconciliation.costApproachValue = z(
    a(`${m.costAnalysis}@ValueIndicatedByCostApproachAmount`)
  ), u.reconciliation.incomeApproachValue = z(
    a(`${m.incomeAnalysis}@ValueIndicatedByIncomeApproachAmount`)
  ), u.reconciliation.indicatedValue = z(a(`${m.valuation}@PropertyAppraisedValueAmount`)), u.reconciliation.finalComments = Ee(
    i,
    [`${m.reconciliation}@_SummaryComment`],
    o,
    f
  ), a("PROPERTY/PROPERTY_ANALYSIS@_Type");
  const $ = a(te.addendumCommentPath);
  return $ && u.addenda.push({ title: te.addendumType, text: $ }), u.unmappedFields = fn(i, o, {
    format: "2.6",
    consumedAttributes: f,
    excludeAttribute: (O) => O === "xmlns" || O.startsWith("xmlns:") || O.startsWith("xlink:")
  }), c.notes.push(
    "UAD 2.6 Form 1004 v1.0 maps the primary grid columns. Comparable rows are taken as fully mapped, so other grid columns are not carried into the model."
  ), c.formType = u.metadata.formType, c.message = `Parsed UAD 2.6 (${u.metadata.formType}): ${u.improvements.structures.length} structure(s), ${u.salesComparison.comparables.length} comparable(s), ${u.unmappedFields.length} unmapped field(s), ${r.length} attachment(s).`, n.info(c.message), u.unmappedFields.length && n.debug(`unmapped paths: ${u.unmappedFields.map((O) => O.path).join(", ")}`), {
    sourceFormat: "2.6",
    formType: u.metadata.formType,
    data: u,
    attachments: r,
    report: c
  };
}
const Js = /^([^[\]]+)(?:\[(\d+)\])?$/, Ks = "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/VALUATION/VALUATION_RESPONSE/VALUATION_ANALYSES/VALUATION_ANALYSIS";
function er(e, t) {
  if (!e || !e.children) return null;
  const n = Js.exec(t);
  if (!n) return null;
  const s = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((r) => r.name === n[1])[s] || null;
}
function d(e, t, n) {
  const { segments: s, attribute: r } = Vt(t);
  let i = e;
  const c = [];
  for (const u of s) {
    if (i = er(i, u), !i) return "";
    c.push(i);
  }
  for (const u of c) n.add(u);
  return r ? W(i, r) : Rt(i);
}
function L(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function yt(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function tr(e) {
  return e === "xmlns" || e.startsWith("xmlns:") || e.startsWith("xlink:") || e.startsWith("gse:") || e === "MISMOReferenceModelIdentifier";
}
function Tt(e, t) {
  return ht(e, (s) => s.name === "PARTY").find(
    (s) => ht(s, (r) => r.name === "ROLE_DETAIL").some(
      (r) => Y(r, "PartyRoleType") === t
    )
  ) || null;
}
function Lt(e) {
  if (!e) return "";
  const t = ne(e, "NAME");
  if (!t) return "";
  const n = Y(t, "FullName");
  return n || [Y(t, "FirstName"), Y(t, "MiddleName"), Y(t, "LastName")].filter(Boolean).join(" ").trim();
}
function nr(e, t = {}) {
  const n = de("parse", t), { xml: s, attachments: r } = cn(e, t), { root: i } = on(s), c = Pt({ sourceFormat: "3.6" }), u = An(), o = /* @__PURE__ */ new Set(), f = ne(i, "VALUATION_ANALYSIS") || i, a = ne(i, "DEAL") || i;
  u.metadata.sourceFormat = "3.6", u.metadata.formType = "URAR";
  const h = Y(
    v(v(f, "VALUATION_REPORT"), "VALUATION_REPORT_DETAIL"),
    "ValuationReportContentIdentifier"
  );
  h && !/URAR/i.test(h) && c.notes.push(
    `Source report content is "${h}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
  ), u.metadata.appraisalId = d(f, "VALUATION_REPORT/VALUATION_REPORT_DETAIL/AppraiserFileIdentifier", o), u.metadata.effectiveDate = d(
    f,
    "VALUATION_REPORT/VALUATION_RECONCILIATION/VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/AppraisalReportEffectiveDate",
    o
  ), u.metadata.reportDate = d(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    o
  );
  const g = Tt(a, "Lender");
  if (g) {
    u.assignment.lenderName = Y(ne(g, "LEGAL_ENTITY_DETAIL"), "FullName");
    const A = ne(g, "ADDRESS");
    u.assignment.lenderAddress = A ? [
      Y(A, "AddressLineText"),
      Y(A, "CityName"),
      Y(A, "StateCode"),
      Y(A, "PostalCode")
    ].filter(Boolean).join(", ") : "";
  }
  const C = Tt(a, "ManagementCompany") || Tt(a, "AppraisalManagementCompany");
  C && (u.assignment.amcName = Y(ne(C, "LEGAL_ENTITY_DETAIL"), "FullName") || Lt(C));
  const S = Tt(a, "Appraiser");
  if (S) {
    u.assignment.appraiser.name = Lt(S);
    const A = ne(S, "LICENSE_DETAIL");
    A && (u.assignment.appraiser.licenseId = Y(A, "LicenseIdentifier"), u.assignment.appraiser.state = Y(A, "LicenseIssuingAuthorityStateCode")), u.assignment.appraiser.licenseType = Y(ne(S, "APPRAISER_LICENSE"), "AppraiserLicenseType"), u.assignment.appraiser.companyName = Y(ne(S, "APPRAISER_DETAIL"), "AppraiserCompanyName");
  }
  for (const A of ["Borrower", "CoBorrower"]) {
    const M = Lt(Tt(a, A));
    M && u.assignment.borrowerNames.push(M);
  }
  const U = _t(v(f, "PROPERTIES"), "PROPERTY"), N = U.find((A) => W(A, "ValuationUseType") === "SubjectProperty") || U[0] || null, j = U.filter((A) => W(A, "ValuationUseType") === "SalesComparable");
  if (!N)
    c.missing.push({ targetPath: "PROPERTIES/PROPERTY[SubjectProperty]", severity: "error" });
  else {
    o.add(N), u.subject.address.street = d(N, "ADDRESS/AddressLineText", o), u.subject.address.unit = d(N, "ADDRESS/AddressAdditionalLineText", o), u.subject.address.city = d(N, "ADDRESS/CityName", o), u.subject.address.state = d(N, "ADDRESS/StateCode", o), u.subject.address.zip = d(N, "ADDRESS/PostalCode", o), u.subject.address.county = d(N, "ADDRESS/CountyName", o), u.subject.legalDescription = d(N, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", o), u.subject.parcelId = d(N, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION/ParcelIdentifier", o) || d(N, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION[1]/ParcelIdentifier", o), u.subject.propertyType = d(N, "PROPERTY_DETAIL/PropertyType", o), u.subject.unitCount = L(d(N, "PROPERTY_DETAIL/PropertyUnitCount", o));
    const A = v(N, "PROJECT");
    A && (u.subject.condo.projectName = d(A, "PROJECT_DETAIL/ProjectName", o), u.subject.condo.unitsInProject = L(d(A, "PROJECT_DETAIL/ProjectDwellingUnitCount", o)), u.subject.condo.hoaDues = L(d(A, "PROJECT_DETAIL/HomeownersAssociationDuesAmount", o)), u.subject.condo.hoaPeriod = d(A, "PROJECT_DETAIL/HomeownersAssociationDuesPeriodType", o), u.subject.condo.projectPhase = d(A, "PROJECT_DETAIL/ProjectPhaseIdentifier", o));
    const M = v(N, "SITE");
    u.site.areaSqFt = L(d(M, "SITE_SIZE_LAYOUT/LotSizeAreaMeasure", o)), u.site.zoningCode = d(M, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", o), u.site.zoningCompliance = d(M, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", o);
    const F = v(N, "NEIGHBORHOOD");
    u.neighborhood.name = d(F, "NEIGHBORHOOD_DETAIL/NeighborhoodName", o), u.neighborhood.locationType = d(F, "NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", o) || d(F, "NEIGHBORHOOD_DETAIL/NeighborhoodLocationType", o), u.neighborhood.builtUp = d(F, "NEIGHBORHOOD_DETAIL/BuiltUpRangeType", o), u.neighborhood.propertyValuesTrend = d(F, "NEIGHBORHOOD_DETAIL/PropertyValueTrendType", o), u.improvements.overallQuality = d(N, "PROPERTY_DETAIL/OverallQualityRatingCode", o), u.improvements.overallCondition = d(N, "PROPERTY_DETAIL/OverallConditionRatingCode", o);
    for (const T of _t(v(N, "IMPROVEMENTS"), "IMPROVEMENT")) {
      const P = yt(d(T, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/AccessoryDwellingUnitIndicator", o)) === !0, X = d(T, "IMPROVEMENT_DETAIL/ImprovementType", o), re = L(d(T, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount", o)), oe = L(d(T, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount", o));
      if (u.improvements.structures.push({
        structureType: P ? "ADU" : X === "Dwelling" ? "PrimaryDwelling" : X || "PrimaryDwelling",
        yearBuilt: L(d(T, "IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", o)),
        glaSqFt: L(
          d(T, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", o)
        ),
        totalRooms: L(d(T, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/RoomCount", o)),
        bedrooms: L(d(T, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount", o)),
        bathrooms: re === null && oe === null ? null : (re || 0) + (oe || 0) * 0.5,
        conditionRating: d(T, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", o),
        qualityRating: d(T, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", o),
        defects: []
      }), u.improvements.structures.length === 1) {
        const K = v(T, "MANUFACTURED_HOME");
        K && (u.subject.manufactured.hudTag = d(
          K,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeHUDTagIdentifier",
          o
        ), u.subject.manufactured.serialNumber = d(
          K,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeSerialNumberIdentifier",
          o
        ), u.subject.manufactured.titleNumber = d(
          K,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeTitleIdentifier",
          o
        ), u.subject.manufactured.foundationType = d(
          K,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeFoundationType",
          o
        ));
        for (const se of _t(v(T, "PROPERTY_UNITS"), "PROPERTY_UNIT")) {
          const ie = L(d(se, "PROPERTY_UNIT_DETAIL/MonthlyRentAmount", o)), ue = d(se, "PROPERTY_UNIT_DETAIL/LeaseTerm", o), le = d(se, "PROPERTY_UNIT_DETAIL/UnitIdentifier", o);
          (ie !== null || ue || le) && u.subject.rentSchedule.push({ unit: le, monthlyRent: ie, leaseTerm: ue });
        }
      }
    }
    const J = u.improvements.structures[0];
    for (const T of ht(v(N, "PROPERTY_DEFECT"), (P) => P.name === "DEFECT")) {
      const P = yt(d(T, "DEFECT_DETAIL/DefectItemAffectsSoundnessStructuralIntegrityIndicator", o)), X = {
        component: d(T, "DEFECT_DETAIL/DefectComponentLabelType", o),
        severity: P === !0 ? "Structural" : "Cosmetic",
        description: d(T, "DEFECT_DETAIL/DefectItemDescription", o),
        costToRepair: L(d(T, "DEFECT_DETAIL/DefectItemEstimatedCostToRepairAmount", o))
      };
      J ? J.defects.push(X) : u.improvements.structures.push({ structureType: "PrimaryDwelling", defects: [X] });
    }
    u.assignment.contract.salePrice = L(
      d(N, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractAmount", o)
    ), u.assignment.contract.contractDate = d(
      N,
      "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractDate",
      o
    ), u.assignment.contract.isArmLength = yt(
      d(N, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/ArmsLengthIndicator", o)
    ), u.assignment.contract.concessionAmount = L(
      d(N, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/TotalSalesConcessionAmount", o)
    );
  }
  j.forEach((A, M) => {
    o.add(A);
    const F = L(
      d(A, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount", o)
    ), J = L(
      d(A, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount", o)
    );
    u.salesComparison.comparables.push(hn({
      index: L(d(A, "COMPARABLE/COMPARABLE_DETAIL/PropertyOrdinalNumber", o)) ?? M + 1,
      address: {
        street: d(A, "ADDRESS/AddressLineText", o),
        city: d(A, "ADDRESS/CityName", o),
        state: d(A, "ADDRESS/StateCode", o),
        zip: d(A, "ADDRESS/PostalCode", o)
      },
      salePrice: L(
        d(A, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionAmount", o)
      ),
      saleDate: d(A, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferDate", o),
      saleType: d(A, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionType", o),
      glaSqFt: L(
        d(A, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", o)
      ),
      bedrooms: L(d(A, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount", o)),
      bathrooms: F === null && J === null ? null : (F || 0) + (J || 0) * 0.5,
      yearBuilt: L(
        d(A, "IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", o)
      ),
      lotSizeSqFt: L(d(A, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", o)),
      garageSpaces: L(
        d(A, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/GarageCarportCount", o)
      ),
      basementFinishedSqFt: L(
        d(A, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure", o)
      ),
      view: d(A, "SITE/SITE_VIEWS/SITE_VIEW/ViewType", o),
      location: d(A, "COMPARABLE/COMPARABLE_DETAIL/PropertyLocationType", o),
      condition: d(A, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", o),
      quality: d(A, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", o),
      netAdjustment: L(d(A, "COMPARABLE/COMPARABLE_DETAIL/SalePriceNetTotalAdjustmentAmount", o)),
      adjustedSalePrice: L(d(A, "COMPARABLE/COMPARABLE_DETAIL/AdjustedSalesPriceAmount", o)),
      proximityMiles: L(
        d(A, "COMPARABLE/COMPARABLE_DETAIL/ProximityToSubjectDistanceLinearMeasure", o)
      ),
      weight: d(A, "COMPARABLE/COMPARABLE_DETAIL/ComparableWeightType", o)
    }));
  });
  const D = v(f, "VALUATION_REPORT"), $ = v(D, "APPROACH_TO_VALUE");
  u.salesComparison.comments = d(
    $,
    "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/SalesComparisonCommentDescription",
    o
  ), u.reconciliation.salesComparisonValue = L(
    d($, "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/ValueIndicatedBySalesComparisonAmount", o)
  ), u.reconciliation.costApproachValue = L(
    d($, "COST_APPROACH/COST_APPROACH_DETAIL/ValueIndicatedByCostApproachAmount", o)
  ), u.reconciliation.incomeApproachValue = L(
    d($, "INCOME_APPROACH/INCOME_APPROACH_DETAIL/ValueIndicatedByIncomeApproachAmount", o)
  );
  const O = v(D, "VALUATION_RECONCILIATION");
  u.reconciliation.indicatedValue = L(
    d(O, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/OpinionOfValueAmount", o)
  ), u.reconciliation.asIsCondition = d(
    O,
    "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/PropertyAsIsConditionRatingCode",
    o
  ), u.reconciliation.finalComments = d(
    O,
    "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription",
    o
  );
  for (const A of ht(D, (M) => M.name === "VALUATION_COMMENTARY")) {
    o.add(A);
    const M = Y(A, "ValuationAnalysisCategoryType") || "General Addendum", F = Y(A, "ValuationCommentText");
    F && u.addenda.push({ title: M, text: F });
  }
  return u.unmappedFields = fn(f, o, {
    format: "3.6",
    excludeAttribute: tr
  }), c.formType = u.metadata.formType, c.message = `Parsed UAD 3.6 (${u.metadata.formType}): ${u.improvements.structures.length} structure(s), ${u.salesComparison.comparables.length} comparable(s), ${u.unmappedFields.length} unmapped field(s), ${r.length} attachment(s).`, n.info(c.message), u.unmappedFields.length && n.debug(`unmapped paths: ${u.unmappedFields.map((A) => A.path).join(", ")}`), {
    sourceFormat: "3.6",
    formType: u.metadata.formType,
    data: u,
    attachments: r,
    report: c
  };
}
const sr = "http://www.mismo.org/residential/2009/schemas", rr = "http://www.w3.org/1999/xlink", or = "http://www.datamodelextension.org", ir = "3.6.0366";
function ur() {
  return Q("MESSAGE", {
    "xmlns:xlink": rr,
    xmlns: sr,
    "xmlns:gse": or,
    MISMOReferenceModelIdentifier: ir
  });
}
function R(e, t) {
  const n = t.split("/");
  let s = e;
  for (const r of n) {
    const i = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(r);
    if (!i) return s;
    const c = i[2] === void 0 ? 0 : Number(i[2]), u = s.children.filter((o) => o.name === i[1]);
    for (; u.length <= c; ) {
      const o = Q(i[1]);
      s.children.push(o), u.push(o);
    }
    s = u[c];
  }
  return s;
}
function b(e, t, n) {
  n == null || n === "" || p(e, t, String(n));
}
function lr(e, t, n) {
  const s = R(e, t);
  for (const [r, i] of Object.entries(n))
    i != null && i !== "" && (s.attrs[r] = String(i));
  return s;
}
function cr(e, t = {}) {
  var T, P, X, re, oe, K, se, ie, ue, le, he, Ae, me, ge, Ie, Ne, Se, Oe, Re, Pe, Ce, _e, ye, Le, Me, Ue, be, we, De, $e, Fe, Ve, je, xe, Ye, ve, Be, Ge, He, ke, Xe, qe, ze, Ze, We, Qe, Je, Ke, et, tt, nt, st, rt, ot, it, ut, lt, ct, ft;
  const n = de("compose", t), s = Pt({ sourceFormat: ((T = e == null ? void 0 : e.metadata) == null ? void 0 : T.sourceFormat) || "3.6", targetFormat: "3.6" });
  s.formType = t.formType || ((P = e == null ? void 0 : e.metadata) == null ? void 0 : P.formType) || "URAR";
  const r = ur(), i = R(r, Ks), c = lr(i, "PROPERTIES/PROPERTY", { ValuationUseType: "SubjectProperty" });
  if (p(c, "ADDRESS/AddressLineText", (re = (X = e == null ? void 0 : e.subject) == null ? void 0 : X.address) == null ? void 0 : re.street), p(c, "ADDRESS/AddressAdditionalLineText", (K = (oe = e == null ? void 0 : e.subject) == null ? void 0 : oe.address) == null ? void 0 : K.unit), p(c, "ADDRESS/CityName", (ie = (se = e == null ? void 0 : e.subject) == null ? void 0 : se.address) == null ? void 0 : ie.city), p(c, "ADDRESS/StateCode", (le = (ue = e == null ? void 0 : e.subject) == null ? void 0 : ue.address) == null ? void 0 : le.state), p(c, "ADDRESS/PostalCode", (Ae = (he = e == null ? void 0 : e.subject) == null ? void 0 : he.address) == null ? void 0 : Ae.zip), p(c, "ADDRESS/CountyName", (ge = (me = e == null ? void 0 : e.subject) == null ? void 0 : me.address) == null ? void 0 : ge.county), p(c, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", (Ie = e == null ? void 0 : e.subject) == null ? void 0 : Ie.legalDescription), (Ne = e == null ? void 0 : e.subject) != null && Ne.parcelId) {
    const l = R(c, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION");
    l.attrs.ParcelIdentificationType = "AssessorUnformattedIdentifier", p(l, "ParcelIdentifier", e.subject.parcelId);
  }
  p(c, "PROPERTY_DETAIL/PropertyType", (Se = e == null ? void 0 : e.subject) == null ? void 0 : Se.propertyType), b(c, "PROPERTY_DETAIL/PropertyUnitCount", (Oe = e == null ? void 0 : e.subject) == null ? void 0 : Oe.unitCount);
  const u = ((Re = e == null ? void 0 : e.subject) == null ? void 0 : Re.condo) || {};
  if ([u.projectName, u.hoaDues, u.hoaPeriod, u.unitsInProject, u.projectPhase].some(
    (l) => l != null && l !== ""
  )) {
    const l = R(c, "PROJECT/PROJECT_DETAIL");
    p(l, "ProjectName", u.projectName), b(l, "ProjectDwellingUnitCount", u.unitsInProject), b(l, "HomeownersAssociationDuesAmount", u.hoaDues), p(l, "HomeownersAssociationDuesPeriodType", u.hoaPeriod), p(l, "ProjectPhaseIdentifier", u.projectPhase);
  }
  b(c, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", (Pe = e == null ? void 0 : e.site) == null ? void 0 : Pe.areaSqFt), p(c, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", (Ce = e == null ? void 0 : e.site) == null ? void 0 : Ce.zoningCode), p(c, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", (_e = e == null ? void 0 : e.site) == null ? void 0 : _e.zoningCompliance), p(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/NeighborhoodName", (ye = e == null ? void 0 : e.neighborhood) == null ? void 0 : ye.name), p(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", (Le = e == null ? void 0 : e.neighborhood) == null ? void 0 : Le.locationType), p(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/BuiltUpRangeType", (Me = e == null ? void 0 : e.neighborhood) == null ? void 0 : Me.builtUp), p(
    c,
    "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyValueTrendType",
    (Ue = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ue.propertyValuesTrend
  ), p(c, "PROPERTY_DETAIL/OverallQualityRatingCode", (be = e == null ? void 0 : e.improvements) == null ? void 0 : be.overallQuality), p(c, "PROPERTY_DETAIL/OverallConditionRatingCode", (we = e == null ? void 0 : e.improvements) == null ? void 0 : we.overallCondition);
  const f = Array.isArray((De = e == null ? void 0 : e.improvements) == null ? void 0 : De.structures) ? e.improvements.structures : [];
  if (f.forEach((l, E) => {
    var ee;
    const I = R(c, `IMPROVEMENTS/IMPROVEMENT[${E}]`), y = R(I, "PROPERTY_UNITS/PROPERTY_UNIT"), x = R(y, "PROPERTY_UNIT_DETAIL"), H = (l == null ? void 0 : l.structureType) === "ADU";
    if (p(
      R(I, "IMPROVEMENT_DETAIL"),
      "ImprovementType",
      H || (l == null ? void 0 : l.structureType) === "PrimaryDwelling" ? "Dwelling" : l == null ? void 0 : l.structureType
    ), p(R(I, "IMPROVEMENT_DETAIL"), "PropertyStructureBuiltYear", l == null ? void 0 : l.yearBuilt), b(y, "PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", l == null ? void 0 : l.glaSqFt), p(x, "AccessoryDwellingUnitIndicator", String(H)), p(x, "BedroomCount", l == null ? void 0 : l.bedrooms), p(x, "RoomCount", l == null ? void 0 : l.totalRooms), p(x, "InteriorConditionRatingCode", l == null ? void 0 : l.conditionRating), p(x, "InteriorQualityRatingCode", l == null ? void 0 : l.qualityRating), (l == null ? void 0 : l.bathrooms) !== null && (l == null ? void 0 : l.bathrooms) !== void 0 && l.bathrooms !== "") {
      const V = Math.floor(Number(l.bathrooms)), B = Number(l.bathrooms) - V >= 0.5 ? 1 : 0;
      p(x, "FullBathroomCount", String(V)), B && p(x, "HalfBathroomCount", String(B));
    }
    if (E === 0) {
      const V = ((ee = e == null ? void 0 : e.subject) == null ? void 0 : ee.manufactured) || {};
      if ([
        V.hudTag,
        V.serialNumber,
        V.titleNumber,
        V.foundationType
      ].some((G) => G != null && G !== "")) {
        const G = R(I, "MANUFACTURED_HOME/MANUFACTURED_HOME_DETAIL");
        p(G, "ManufacturedHomeHUDTagIdentifier", V.hudTag), p(G, "ManufacturedHomeSerialNumberIdentifier", V.serialNumber), p(G, "ManufacturedHomeTitleIdentifier", V.titleNumber), p(G, "ManufacturedHomeFoundationType", V.foundationType);
      }
    }
  }), (Array.isArray(($e = e == null ? void 0 : e.subject) == null ? void 0 : $e.rentSchedule) ? e.subject.rentSchedule : []).forEach((l, E) => {
    const I = R(
      c,
      `IMPROVEMENTS/IMPROVEMENT[0]/PROPERTY_UNITS/PROPERTY_UNIT[${E}]/PROPERTY_UNIT_DETAIL`
    );
    p(I, "UnitIdentifier", l == null ? void 0 : l.unit), b(I, "MonthlyRentAmount", l == null ? void 0 : l.monthlyRent), p(I, "LeaseTerm", l == null ? void 0 : l.leaseTerm);
  }), (((Fe = f[0]) == null ? void 0 : Fe.defects) || []).forEach((l, E) => {
    const I = R(c, `PROPERTY_DEFECT/DEFECTS/DEFECT[${E}]`), y = R(I, "DEFECT_DETAIL");
    p(y, "DefectComponentLabelType", l == null ? void 0 : l.component), p(y, "DefectItemDescription", l == null ? void 0 : l.description), p(y, "DefectItemAffectsSoundnessStructuralIntegrityIndicator", String((l == null ? void 0 : l.severity) === "Structural")), b(y, "DefectItemEstimatedCostToRepairAmount", l == null ? void 0 : l.costToRepair);
  }), ((je = (Ve = e == null ? void 0 : e.assignment) == null ? void 0 : Ve.contract) == null ? void 0 : je.salePrice) !== null && ((Ye = (xe = e == null ? void 0 : e.assignment) == null ? void 0 : xe.contract) == null ? void 0 : Ye.salePrice) !== void 0) {
    const l = R(c, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL");
    p(l, "SalesContractAmount", e.assignment.contract.salePrice), p(l, "SalesContractDate", e.assignment.contract.contractDate), e.assignment.contract.isArmLength !== null && e.assignment.contract.isArmLength !== void 0 && p(l, "ArmsLengthIndicator", String(e.assignment.contract.isArmLength)), e.assignment.contract.concessionAmount !== null && e.assignment.contract.concessionAmount !== void 0 && p(l, "TotalSalesConcessionAmount", e.assignment.contract.concessionAmount);
  }
  (Array.isArray((ve = e == null ? void 0 : e.salesComparison) == null ? void 0 : ve.comparables) ? e.salesComparison.comparables : []).forEach((l, E) => {
    var ee, V, B, G;
    const I = R(i, `PROPERTIES/PROPERTY[${E + 1}]`);
    I.attrs.ValuationUseType = "SalesComparable", I.attrs["xlink:label"] = `PROPERTY_SALESCOMP${E + 1}`, p(I, "ADDRESS/AddressLineText", (ee = l == null ? void 0 : l.address) == null ? void 0 : ee.street), p(I, "ADDRESS/CityName", (V = l == null ? void 0 : l.address) == null ? void 0 : V.city), p(I, "ADDRESS/StateCode", (B = l == null ? void 0 : l.address) == null ? void 0 : B.state), p(I, "ADDRESS/PostalCode", (G = l == null ? void 0 : l.address) == null ? void 0 : G.zip);
    const y = R(I, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL");
    if (b(
      I,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure",
      l == null ? void 0 : l.glaSqFt
    ), b(
      I,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure",
      l == null ? void 0 : l.basementFinishedSqFt
    ), p(y, "InteriorConditionRatingCode", l == null ? void 0 : l.condition), p(y, "InteriorQualityRatingCode", l == null ? void 0 : l.quality), b(y, "BedroomCount", l == null ? void 0 : l.bedrooms), b(y, "GarageCarportCount", l == null ? void 0 : l.garageSpaces), (l == null ? void 0 : l.bathrooms) !== null && (l == null ? void 0 : l.bathrooms) !== void 0 && l.bathrooms !== "") {
      const mt = Math.floor(Number(l.bathrooms)), pt = Number(l.bathrooms) - mt >= 0.5 ? 1 : 0;
      p(y, "FullBathroomCount", String(mt)), pt && p(y, "HalfBathroomCount", String(pt));
    }
    b(
      I,
      "IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear",
      l == null ? void 0 : l.yearBuilt
    ), b(I, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", l == null ? void 0 : l.lotSizeSqFt), p(I, "SITE/SITE_VIEWS/SITE_VIEW/ViewType", l == null ? void 0 : l.view);
    const x = R(I, "SALES_HISTORIES/SALES_HISTORY");
    p(x, "OwnershipTransferTransactionType", (l == null ? void 0 : l.saleType) || "Sale"), b(x, "OwnershipTransferTransactionAmount", l == null ? void 0 : l.salePrice), p(x, "OwnershipTransferDate", l == null ? void 0 : l.saleDate);
    const H = R(I, "COMPARABLE/COMPARABLE_DETAIL");
    p(H, "PropertyOrdinalNumber", (l == null ? void 0 : l.index) ?? E + 1), b(H, "SalePriceNetTotalAdjustmentAmount", l == null ? void 0 : l.netAdjustment), b(H, "AdjustedSalesPriceAmount", l == null ? void 0 : l.adjustedSalePrice), b(H, "ProximityToSubjectDistanceLinearMeasure", l == null ? void 0 : l.proximityMiles), p(H, "ComparableWeightType", l == null ? void 0 : l.weight), p(H, "PropertyLocationType", l == null ? void 0 : l.location);
  });
  const C = (l, E) => {
    const I = Q("PARTY");
    I.children.push(Q("ROLES", {}, "", [Q("ROLE", {}, "", [Q("ROLE_DETAIL", {}, "", [Q("PartyRoleType", {}, l)])])])), E(I), R(r, "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/PARTIES").children.push(I);
  };
  (Be = e == null ? void 0 : e.assignment) != null && Be.lenderName && C("Lender", (l) => {
    const E = R(l, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL");
    if (p(E, "FullName", e.assignment.lenderName), e.assignment.lenderAddress) {
      const I = R(l, "ADDRESSES/ADDRESS");
      p(I, "AddressLineText", e.assignment.lenderAddress);
    }
  }), (Ge = e == null ? void 0 : e.assignment) != null && Ge.amcName && C("ManagementCompany", (l) => {
    p(R(l, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL"), "FullName", e.assignment.amcName);
  }), ((ke = (He = e == null ? void 0 : e.assignment) == null ? void 0 : He.appraiser) != null && ke.name || (qe = (Xe = e == null ? void 0 : e.assignment) == null ? void 0 : Xe.appraiser) != null && qe.licenseId) && C("Appraiser", (l) => {
    var y, x, H, ee, V;
    const E = String(((y = e.assignment.appraiser) == null ? void 0 : y.name) || "").trim();
    if (E) {
      const B = E.split(/\s+/), G = B.length > 1 ? B[0] : "", mt = B.length > 1 ? B.slice(1).join(" ") : E, pt = R(l, "INDIVIDUAL/NAME");
      p(pt, "FirstName", G), p(pt, "LastName", mt);
    }
    const I = R(l, "ROLES/ROLE/LICENSES/LICENSE/LICENSE_DETAIL");
    if (p(I, "LicenseIdentifier", (x = e.assignment.appraiser) == null ? void 0 : x.licenseId), p(I, "LicenseIssuingAuthorityStateCode", (H = e.assignment.appraiser) == null ? void 0 : H.state), (ee = e.assignment.appraiser) != null && ee.licenseType) {
      const B = R(l, "ROLES/ROLE/APPRAISER_LICENSE");
      p(B, "AppraiserLicenseType", e.assignment.appraiser.licenseType);
    }
    (V = e.assignment.appraiser) != null && V.companyName && p(R(l, "ROLES/ROLE/APPRAISER/APPRAISER_DETAIL"), "AppraiserCompanyName", e.assignment.appraiser.companyName);
  });
  for (const l of Array.isArray((ze = e == null ? void 0 : e.assignment) == null ? void 0 : ze.borrowerNames) ? e.assignment.borrowerNames : [])
    C("Borrower", (E) => {
      p(R(E, "INDIVIDUAL/NAME"), "FullName", l);
    });
  const S = R(i, "VALUATION_REPORT");
  p(R(S, "VALUATION_REPORT_DETAIL"), "AppraiserFileIdentifier", (Ze = e == null ? void 0 : e.metadata) == null ? void 0 : Ze.appraisalId);
  const U = R(S, "APPROACH_TO_VALUE/SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL");
  p(U, "SalesComparisonCommentDescription", (We = e == null ? void 0 : e.salesComparison) == null ? void 0 : We.comments), b(U, "ValueIndicatedBySalesComparisonAmount", (Qe = e == null ? void 0 : e.reconciliation) == null ? void 0 : Qe.salesComparisonValue), ((Je = e == null ? void 0 : e.reconciliation) == null ? void 0 : Je.costApproachValue) !== null && ((Ke = e == null ? void 0 : e.reconciliation) == null ? void 0 : Ke.costApproachValue) !== void 0 && b(
    R(S, "APPROACH_TO_VALUE/COST_APPROACH/COST_APPROACH_DETAIL"),
    "ValueIndicatedByCostApproachAmount",
    e.reconciliation.costApproachValue
  ), ((et = e == null ? void 0 : e.reconciliation) == null ? void 0 : et.incomeApproachValue) !== null && ((tt = e == null ? void 0 : e.reconciliation) == null ? void 0 : tt.incomeApproachValue) !== void 0 && b(
    R(S, "APPROACH_TO_VALUE/INCOME_APPROACH/INCOME_APPROACH_DETAIL"),
    "ValueIndicatedByIncomeApproachAmount",
    e.reconciliation.incomeApproachValue
  );
  const N = R(S, "VALUATION_RECONCILIATION"), j = R(N, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL");
  b(j, "OpinionOfValueAmount", (nt = e == null ? void 0 : e.reconciliation) == null ? void 0 : nt.indicatedValue), p(j, "AppraisalReportEffectiveDate", (st = e == null ? void 0 : e.metadata) == null ? void 0 : st.effectiveDate), p(j, "PropertyAsIsConditionRatingCode", (rt = e == null ? void 0 : e.reconciliation) == null ? void 0 : rt.asIsCondition), p(N, "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription", (ot = e == null ? void 0 : e.reconciliation) == null ? void 0 : ot.finalComments);
  const D = Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : [];
  if (D.length) {
    const l = R(S, "VALUATION_COMMENTARIES");
    for (const E of D) {
      const I = Q("VALUATION_COMMENTARY");
      l.children.push(I), p(I, "ValuationAnalysisCategoryType", (E == null ? void 0 : E.title) || "General Addendum"), p(I, "ValuationCommentText", E == null ? void 0 : E.text);
    }
  }
  p(
    r,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    (it = e == null ? void 0 : e.metadata) == null ? void 0 : it.reportDate
  ), p(
    r,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DOCUMENT_CLASSIFICATION/DOCUMENT_CLASSES/DOCUMENT_CLASS/DocumentType",
    "AppraisalReport"
  );
  let $ = 0;
  const O = [];
  for (const l of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    if (!(!l || !l.path)) {
      if (l.format && l.format !== "3.6") {
        O.push(l);
        continue;
      }
      p(i, l.path, l.value) ? $ += 1 : wt(s, {
        sourcePath: l.path,
        reason: "Unmapped 3.6 field could not be rebuilt at its recorded path",
        value: l.value
      });
    }
  if ($ && St(s, `Restored ${$} unmapped 3.6 field(s) at their original paths.`), O.length && t.spilloverToAddendum !== !1) {
    const l = dn(O);
    if (l) {
      const E = R(S, "VALUATION_COMMENTARIES"), I = Q("VALUATION_COMMENTARY");
      E.children.push(I), p(I, "ValuationAnalysisCategoryType", "OtherSources"), p(I, "ValuationCommentText", l), En(s, {
        sourcePaths: O.map((y) => y.path),
        targetPath: "VALUATION_REPORT/VALUATION_COMMENTARIES/VALUATION_COMMENTARY",
        strategy: "addendum",
        note: `${O.length} source-format field(s) had no 3.6 data point and were appended as a commentary`
      });
    }
  } else if (O.length)
    for (const l of O)
      wt(s, {
        sourcePath: l.path,
        reason: "No 3.6 representation and spillover disabled",
        value: l.value
      });
  (lt = (ut = e == null ? void 0 : e.subject) == null ? void 0 : ut.address) != null && lt.street || Nt(s, { targetPath: "subject.address.street" }), (((ct = e == null ? void 0 : e.reconciliation) == null ? void 0 : ct.indicatedValue) === null || ((ft = e == null ? void 0 : e.reconciliation) == null ? void 0 : ft.indicatedValue) === void 0) && Nt(s, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const A = Array.isArray(t.attachments) ? t.attachments : [], M = ln(r), F = A.filter(
    (l) => (l == null ? void 0 : l.placeholder) && !M.includes(l.placeholder)
  );
  F.length && St(
    s,
    `${F.length} attachment(s) were not embedded in the 3.6 output; UAD 3.6 delivers documents as separate files. They remain in attachments[].`
  );
  const J = pn(M, A);
  return Tn(s), n.info(`UAD 3.6 composed: ${s.message}`), s.combined.length && n.debug(`spilled: ${s.combined.map((l) => l.sourcePaths.join(", ")).join(" | ")}`), { xml: J, report: s };
}
function fr(e) {
  if (typeof e != "string" || e.trim() === "") return "unknown";
  const t = (/<(?!\?|!)([A-Za-z_][\w.:-]*)/.exec(e) || [])[1] || "";
  if (t === "VALUATION_RESPONSE") return "2.6";
  if (t === "MESSAGE") {
    const n = /MISMOReferenceModelIdentifier\s*=\s*"([^"]+)"/.exec(e);
    return !n || n[1].startsWith("3.6") ? "3.6" : "custom";
  }
  return "unknown";
}
function pr(e, t = {}) {
  const n = de("detect", t), s = t.sourceFormat || fr(e);
  if (n.info(`format detected: ${s}`), s === "3.6") return nr(e, t);
  if (s === "2.6") return Qs(e, t);
  throw new Error(`uad.js: unsupported or unknown UAD format (${s}).`);
}
function ar(e, t = {}) {
  var s;
  const n = t.target || "3.6";
  if (n === "3.6") return cr(e, { ...t, formType: "URAR" });
  if (n === "2.6") {
    const r = t.formType || ((s = e == null ? void 0 : e.metadata) == null ? void 0 : s.formType) || "1004";
    if (r !== "1004" && r !== "URAR")
      throw new Error(`uad.js: UAD 2.6 output supports Form 1004 only in v1.0 (got "${r}").`);
    return ks(e, { ...t, formType: "1004" });
  }
  throw new Error(`uad.js: unsupported target format "${n}" (use "2.6" or "3.6").`);
}
function hr(e, t = {}) {
  const n = pr(e, t), { xml: s, report: r } = ar(n.data, {
    ...t,
    report: n.report,
    attachments: n.attachments
  });
  return { xml: s, data: n.data, attachments: n.attachments, report: r };
}
export {
  ln as buildXml,
  ar as composeUad,
  hr as convertUad,
  de as createLogger,
  Pt as createReport,
  An as createUad36Record,
  fr as detectUadFormat,
  Tn as finalizeReport,
  pr as parseUad,
  on as parseXml,
  pn as rehydrateBase64,
  cn as stripBase64,
  Xs as uad36Defaults
};
