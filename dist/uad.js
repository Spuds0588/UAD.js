var en = {}, gt = {};
(function(e) {
  const t = ":A-Za-z_\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD", n = t + "\\-.\\d\\u00B7\\u0300-\\u036F\\u203F-\\u2040", s = "[" + t + "][" + n + "]*", r = new RegExp("^" + s + "$"), i = function(f, p) {
    const h = [];
    let N = p.exec(f);
    for (; N; ) {
      const M = [];
      M.startIndex = p.lastIndex - N[0].length;
      const O = N.length;
      for (let P = 0; P < O; P++)
        M.push(N[P]);
      h.push(M), N = p.exec(f);
    }
    return h;
  }, c = function(f) {
    const p = r.exec(f);
    return !(p === null || typeof p > "u");
  };
  e.isExist = function(f) {
    return typeof f < "u";
  }, e.isEmptyObject = function(f) {
    return Object.keys(f).length === 0;
  }, e.merge = function(f, p, h) {
    if (p) {
      const N = Object.keys(p), M = N.length;
      for (let O = 0; O < M; O++)
        h === "strict" ? f[N[O]] = [p[N[O]]] : f[N[O]] = p[N[O]];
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
})(gt);
const $t = gt, _n = {
  allowBooleanAttributes: !1,
  //A tag can have attributes without any value
  unpairedTags: []
};
en.validate = function(e, t) {
  t = Object.assign({}, _n, t);
  const n = [];
  let s = !1, r = !1;
  e[0] === "\uFEFF" && (e = e.substr(1));
  for (let i = 0; i < e.length; i++)
    if (e[i] === "<" && e[i + 1] === "?") {
      if (i += 2, i = Xt(e, i), i.err) return i;
    } else if (e[i] === "<") {
      let c = i;
      if (i++, e[i] === "!") {
        i = qt(e, i);
        continue;
      } else {
        let u = !1;
        e[i] === "/" && (u = !0, i++);
        let o = "";
        for (; i < e.length && e[i] !== ">" && e[i] !== " " && e[i] !== "	" && e[i] !== `
` && e[i] !== "\r"; i++)
          o += e[i];
        if (o = o.trim(), o[o.length - 1] === "/" && (o = o.substring(0, o.length - 1), i--), !bn(o)) {
          let h;
          return o.trim().length === 0 ? h = "Invalid space after '<'." : h = "Tag '" + o + "' is an invalid name.", j("InvalidTag", h, Z(e, i));
        }
        const f = Ln(e, i);
        if (f === !1)
          return j("InvalidAttr", "Attributes for '" + o + "' have open quote.", Z(e, i));
        let p = f.value;
        if (i = f.index, p[p.length - 1] === "/") {
          const h = i - p.length;
          p = p.substring(0, p.length - 1);
          const N = zt(p, t);
          if (N === !0)
            s = !0;
          else
            return j(N.err.code, N.err.msg, Z(e, h + N.err.line));
        } else if (u)
          if (f.tagClosed) {
            if (p.trim().length > 0)
              return j("InvalidTag", "Closing tag '" + o + "' can't have attributes or invalid starting.", Z(e, c));
            if (n.length === 0)
              return j("InvalidTag", "Closing tag '" + o + "' has not been opened.", Z(e, c));
            {
              const h = n.pop();
              if (o !== h.tagName) {
                let N = Z(e, h.tagStartPos);
                return j(
                  "InvalidTag",
                  "Expected closing tag '" + h.tagName + "' (opened in line " + N.line + ", col " + N.col + ") instead of closing tag '" + o + "'.",
                  Z(e, c)
                );
              }
              n.length == 0 && (r = !0);
            }
          } else return j("InvalidTag", "Closing tag '" + o + "' doesn't have proper closing.", Z(e, i));
        else {
          const h = zt(p, t);
          if (h !== !0)
            return j(h.err.code, h.err.msg, Z(e, i - p.length + h.err.line));
          if (r === !0)
            return j("InvalidXml", "Multiple possible root nodes found.", Z(e, i));
          t.unpairedTags.indexOf(o) !== -1 || n.push({ tagName: o, tagStartPos: c }), s = !0;
        }
        for (i++; i < e.length; i++)
          if (e[i] === "<")
            if (e[i + 1] === "!") {
              i++, i = qt(e, i);
              continue;
            } else if (e[i + 1] === "?") {
              if (i = Xt(e, ++i), i.err) return i;
            } else
              break;
          else if (e[i] === "&") {
            const h = Dn(e, i);
            if (h == -1)
              return j("InvalidChar", "char '&' is not expected.", Z(e, i));
            i = h;
          } else if (r === !0 && !kt(e[i]))
            return j("InvalidXml", "Extra text at the end", Z(e, i));
        e[i] === "<" && i--;
      }
    } else {
      if (kt(e[i]))
        continue;
      return j("InvalidChar", "char '" + e[i] + "' is not expected.", Z(e, i));
    }
  if (s) {
    if (n.length == 1)
      return j("InvalidTag", "Unclosed tag '" + n[0].tagName + "'.", Z(e, n[0].tagStartPos));
    if (n.length > 0)
      return j("InvalidXml", "Invalid '" + JSON.stringify(n.map((i) => i.tagName), null, 4).replace(/\r?\n/g, "") + "' found.", { line: 1, col: 1 });
  } else return j("InvalidXml", "Start tag expected.", 1);
  return !0;
};
function kt(e) {
  return e === " " || e === "	" || e === `
` || e === "\r";
}
function Xt(e, t) {
  const n = t;
  for (; t < e.length; t++)
    if (e[t] == "?" || e[t] == " ") {
      const s = e.substr(n, t - n);
      if (t > 5 && s === "xml")
        return j("InvalidXml", "XML declaration allowed only at the start of the document.", Z(e, t));
      if (e[t] == "?" && e[t + 1] == ">") {
        t++;
        break;
      } else
        continue;
    }
  return t;
}
function qt(e, t) {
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
const Cn = '"', yn = "'";
function Ln(e, t) {
  let n = "", s = "", r = !1;
  for (; t < e.length; t++) {
    if (e[t] === Cn || e[t] === yn)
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
const Mn = new RegExp(`(\\s*)([^\\s=]+)(\\s*=)?(\\s*(['"])(([\\s\\S])*?)\\5)?`, "g");
function zt(e, t) {
  const n = $t.getAllMatches(e, Mn), s = {};
  for (let r = 0; r < n.length; r++) {
    if (n[r][1].length === 0)
      return j("InvalidAttr", "Attribute '" + n[r][2] + "' has no space in starting.", at(n[r]));
    if (n[r][3] !== void 0 && n[r][4] === void 0)
      return j("InvalidAttr", "Attribute '" + n[r][2] + "' is without value.", at(n[r]));
    if (n[r][3] === void 0 && !t.allowBooleanAttributes)
      return j("InvalidAttr", "boolean attribute '" + n[r][2] + "' is not allowed.", at(n[r]));
    const i = n[r][2];
    if (!wn(i))
      return j("InvalidAttr", "Attribute '" + i + "' is an invalid name.", at(n[r]));
    if (!s.hasOwnProperty(i))
      s[i] = 1;
    else
      return j("InvalidAttr", "Attribute '" + i + "' is repeated.", at(n[r]));
  }
  return !0;
}
function Un(e, t) {
  let n = /\d/;
  for (e[t] === "x" && (t++, n = /[\da-fA-F]/); t < e.length; t++) {
    if (e[t] === ";")
      return t;
    if (!e[t].match(n))
      break;
  }
  return -1;
}
function Dn(e, t) {
  if (t++, e[t] === ";")
    return -1;
  if (e[t] === "#")
    return t++, Un(e, t);
  let n = 0;
  for (; t < e.length; t++, n++)
    if (!(e[t].match(/\w/) && n < 20)) {
      if (e[t] === ";")
        break;
      return -1;
    }
  return t;
}
function j(e, t, n) {
  return {
    err: {
      code: e,
      msg: t,
      line: n.line || n,
      col: n.col
    }
  };
}
function wn(e) {
  return $t.isName(e);
}
function bn(e) {
  return $t.isName(e);
}
function Z(e, t) {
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
var Ft = {};
const { DANGEROUS_PROPERTY_NAMES: tn, criticalProperties: $n } = gt, nn = (e) => tn.includes(e) ? "__" + e : e, sn = {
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
  onDangerousProperty: nn
};
function Fn(e, t) {
  if (typeof e != "string")
    return;
  const n = e.toLowerCase();
  if (tn.some((s) => n === s.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
  if ($n.some((s) => n === s.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
}
function rn(e) {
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
  } : rn(!0);
}
const jn = function(e) {
  const t = Object.assign({}, sn, e), n = [
    { value: t.attributeNamePrefix, name: "attributeNamePrefix" },
    { value: t.attributesGroupName, name: "attributesGroupName" },
    { value: t.textNodeName, name: "textNodeName" },
    { value: t.cdataPropName, name: "cdataPropName" },
    { value: t.commentPropName, name: "commentPropName" }
  ];
  for (const { value: s, name: r } of n)
    s && Fn(s, r);
  return t.onDangerousProperty === null && (t.onDangerousProperty = nn), t.processEntities = rn(t.processEntities), t;
};
Ft.buildOptions = jn;
Ft.defaultOptions = sn;
class Vn {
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
var Yn = Vn;
const on = gt;
let xn = class {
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
          if (c && Te(t, "!ENTITY", n)) {
            n += 7;
            let f, p;
            if ([f, p, n] = this.readEntityExp(t, n + 1, this.suppressValidationErr), p.indexOf("&") === -1) {
              if (this.options.enabled !== !1 && this.options.maxEntityCount != null && r >= this.options.maxEntityCount)
                throw new Error(
                  `Entity count (${r + 1}) exceeds maximum allowed (${this.options.maxEntityCount})`
                );
              const h = f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
              s[f] = {
                regx: RegExp(`&${h};`, "g"),
                val: p
              }, r++;
            }
          } else if (c && Te(t, "!ELEMENT", n)) {
            n += 8;
            const { index: f } = this.readElementExp(t, n + 1);
            n = f;
          } else if (c && Te(t, "!ATTLIST", n))
            n += 8;
          else if (c && Te(t, "!NOTATION", n)) {
            n += 9;
            const { index: f } = this.readNotationExp(t, n + 1, this.suppressValidationErr);
            n = f;
          } else if (Te(t, "!--", n))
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
    n = J(t, n);
    let s = "";
    for (; n < t.length && !/\s/.test(t[n]) && t[n] !== '"' && t[n] !== "'"; )
      s += t[n], n++;
    if (dt(s), n = J(t, n), !this.suppressValidationErr) {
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
    n = J(t, n);
    let s = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      s += t[n], n++;
    !this.suppressValidationErr && dt(s), n = J(t, n);
    const r = t.substring(n, n + 6).toUpperCase();
    if (!this.suppressValidationErr && r !== "SYSTEM" && r !== "PUBLIC")
      throw new Error(`Expected SYSTEM or PUBLIC, found "${r}"`);
    n += r.length, n = J(t, n);
    let i = null, c = null;
    if (r === "PUBLIC")
      [n, i] = this.readIdentifierVal(t, n, "publicIdentifier"), n = J(t, n), (t[n] === '"' || t[n] === "'") && ([n, c] = this.readIdentifierVal(t, n, "systemIdentifier"));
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
    n = J(t, n);
    let s = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      s += t[n], n++;
    if (!this.suppressValidationErr && !on.isName(s))
      throw new Error(`Invalid element name: "${s}"`);
    n = J(t, n);
    let r = "";
    if (t[n] === "E" && Te(t, "MPTY", n))
      n += 4;
    else if (t[n] === "A" && Te(t, "NY", n))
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
    n = J(t, n);
    let s = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      s += t[n], n++;
    dt(s), n = J(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      r += t[n], n++;
    if (!dt(r))
      throw new Error(`Invalid attribute name: "${r}"`);
    n = J(t, n);
    let i = "";
    if (t.substring(n, n + 8).toUpperCase() === "NOTATION") {
      if (i = "NOTATION", n += 8, n = J(t, n), t[n] !== "(")
        throw new Error(`Expected '(', found "${t[n]}"`);
      n++;
      let u = [];
      for (; n < t.length && t[n] !== ")"; ) {
        let o = "";
        for (; n < t.length && t[n] !== "|" && t[n] !== ")"; )
          o += t[n], n++;
        if (o = o.trim(), !dt(o))
          throw new Error(`Invalid notation name: "${o}"`);
        u.push(o), t[n] === "|" && (n++, n = J(t, n));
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
    n = J(t, n);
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
const J = (e, t) => {
  for (; t < e.length && /\s/.test(e[t]); )
    t++;
  return t;
};
function Te(e, t, n) {
  for (let s = 0; s < t.length; s++)
    if (t[s] !== e[n + s + 1]) return !1;
  return !0;
}
function dt(e) {
  if (on.isName(e))
    return e;
  throw new Error(`Invalid entity name ${e}`);
}
var vn = xn;
const Bn = /^[-+]?0x[a-fA-F0-9]+$/, Gn = /^([\-\+])?(0*)([0-9]*(\.[0-9]*)?)$/, Hn = {
  hex: !0,
  // oct: false,
  leadingZeros: !0,
  decimalPoint: ".",
  eNotation: !0
  //skipLike: /regex/
};
function kn(e, t = {}) {
  if (t = Object.assign({}, Hn, t), !e || typeof e != "string") return e;
  let n = e.trim();
  if (t.skipLike !== void 0 && t.skipLike.test(n)) return e;
  if (e === "0") return 0;
  if (t.hex && Bn.test(n))
    return qn(n, 16);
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
    const s = Gn.exec(n);
    if (s) {
      const r = s[1], i = s[2];
      let c = Xn(s[3]);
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
function Xn(e) {
  return e && e.indexOf(".") !== -1 && (e = e.replace(/0+$/, ""), e === "." ? e = "0" : e[0] === "." ? e = "0" + e : e[e.length - 1] === "." && (e = e.substr(0, e.length - 1))), e;
}
function qn(e, t) {
  if (parseInt) return parseInt(e, t);
  if (Number.parseInt) return Number.parseInt(e, t);
  if (window && window.parseInt) return window.parseInt(e, t);
  throw new Error("parseInt, Number.parseInt, window.parseInt are not supported");
}
var zn = kn;
function Wn(e) {
  return typeof e == "function" ? e : Array.isArray(e) ? (t) => {
    for (const n of e)
      if (typeof n == "string" && t === n || n instanceof RegExp && n.test(t))
        return !0;
  } : () => !1;
}
var Zn = Wn;
const Nt = gt, de = Yn, Qn = vn, Jn = zn, Kn = Zn;
let es = class {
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
      num_dec: { regex: /&#([0-9]{1,7});/g, val: (n, s) => Wt(s, 10, "&#") },
      num_hex: { regex: /&#x([0-9a-fA-F]{1,6});/g, val: (n, s) => Wt(s, 16, "&#x") }
    }, this.addExternalEntities = ts, this.parseXml = is, this.parseTextData = ns, this.resolveNameSpace = ss, this.buildAttributesMap = os, this.isItStopNode = fs, this.replaceEntitiesValue = ls, this.readStopNodeData = ps, this.saveTextToParentTag = cs, this.addChild = us, this.ignoreAttributesFn = Kn(this.options.ignoreAttributes), this.entityExpansionCount = 0, this.currentExpandedLength = 0, this.options.stopNodes && this.options.stopNodes.length > 0) {
      this.stopNodesExact = /* @__PURE__ */ new Set(), this.stopNodesWildcard = /* @__PURE__ */ new Set();
      for (let n = 0; n < this.options.stopNodes.length; n++) {
        const s = this.options.stopNodes[n];
        typeof s == "string" && (s.startsWith("*.") ? this.stopNodesWildcard.add(s.substring(2)) : this.stopNodesExact.add(s));
      }
    }
  }
};
function ts(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const s = t[n], r = s.replace(/[.\-+*:]/g, "\\.");
    this.lastEntities[s] = {
      regex: new RegExp("&" + r + ";", "g"),
      val: e[s]
    };
  }
}
function ns(e, t, n, s, r, i, c) {
  if (e !== void 0 && (this.options.trimValues && !s && (e = e.trim()), e.length > 0)) {
    c || (e = this.replaceEntitiesValue(e, t, n));
    const u = this.options.tagValueProcessor(t, e, n, r, i);
    return u == null ? e : typeof u != typeof e || u !== e ? u : this.options.trimValues ? Ut(e, this.options.parseTagValue, this.options.numberParseOptions) : e.trim() === e ? Ut(e, this.options.parseTagValue, this.options.numberParseOptions) : e;
  }
}
function ss(e) {
  if (this.options.removeNSPrefix) {
    const t = e.split(":"), n = e.charAt(0) === "/" ? "/" : "";
    if (t[0] === "xmlns")
      return "";
    t.length === 2 && (e = n + t[1]);
  }
  return e;
}
const rs = new RegExp(`([^\\s=]+)\\s*(=\\s*(['"])([\\s\\S]*?)\\3)?`, "gm");
function os(e, t, n) {
  if (this.options.ignoreAttributes !== !0 && typeof e == "string") {
    const s = Nt.getAllMatches(e, rs), r = s.length, i = {};
    for (let c = 0; c < r; c++) {
      const u = this.resolveNameSpace(s[c][1]);
      if (this.ignoreAttributesFn(u, t))
        continue;
      let o = s[c][4], f = this.options.attributeNamePrefix + u;
      if (u.length)
        if (this.options.transformAttributeName && (f = this.options.transformAttributeName(f)), f = Ts(f, this.options), o !== void 0) {
          this.options.trimValues && (o = o.trim()), o = this.replaceEntitiesValue(o, n, t);
          const p = this.options.attributeValueProcessor(u, o, t);
          p == null ? i[f] = o : typeof p != typeof o || p !== o ? i[f] = p : i[f] = Ut(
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
const is = function(e) {
  e = e.replace(/\r\n?/g, `
`);
  const t = new de("!xml");
  let n = t, s = "", r = "";
  this.entityExpansionCount = 0, this.currentExpandedLength = 0;
  const i = new Qn(this.options.processEntities);
  for (let c = 0; c < e.length; c++)
    if (e[c] === "<")
      if (e[c + 1] === "/") {
        const o = ae(e, ">", c, "Closing Tag is not closed.");
        let f = e.substring(c + 2, o).trim();
        if (this.options.removeNSPrefix) {
          const N = f.indexOf(":");
          N !== -1 && (f = f.substr(N + 1));
        }
        this.options.transformTagName && (f = this.options.transformTagName(f)), n && (s = this.saveTextToParentTag(s, n, r));
        const p = r.substring(r.lastIndexOf(".") + 1);
        if (f && this.options.unpairedTags.indexOf(f) !== -1)
          throw new Error(`Unpaired tag can not be used as closing tag: </${f}>`);
        let h = 0;
        p && this.options.unpairedTags.indexOf(p) !== -1 ? (h = r.lastIndexOf(".", r.lastIndexOf(".") - 1), this.tagsNodeStack.pop()) : h = r.lastIndexOf("."), r = r.substring(0, h), n = this.tagsNodeStack.pop(), s = "", c = o;
      } else if (e[c + 1] === "?") {
        let o = Mt(e, c, !1, "?>");
        if (!o) throw new Error("Pi Tag is not closed.");
        if (s = this.saveTextToParentTag(s, n, r), !(this.options.ignoreDeclaration && o.tagName === "?xml" || this.options.ignorePiTags)) {
          const f = new de(o.tagName);
          f.add(this.options.textNodeName, ""), o.tagName !== o.tagExp && o.attrExpPresent && (f[":@"] = this.buildAttributesMap(o.tagExp, r, o.tagName)), this.addChild(n, f, r, c);
        }
        c = o.closeIndex + 1;
      } else if (e.substr(c + 1, 3) === "!--") {
        const o = ae(e, "-->", c + 4, "Comment is not closed.");
        if (this.options.commentPropName) {
          const f = e.substring(c + 4, o - 2);
          s = this.saveTextToParentTag(s, n, r), n.add(this.options.commentPropName, [{ [this.options.textNodeName]: f }]);
        }
        c = o;
      } else if (e.substr(c + 1, 2) === "!D") {
        const o = i.readDocType(e, c);
        this.docTypeEntities = o.entities, c = o.i;
      } else if (e.substr(c + 1, 2) === "![") {
        const o = ae(e, "]]>", c, "CDATA is not closed.") - 2, f = e.substring(c + 9, o);
        s = this.saveTextToParentTag(s, n, r);
        let p = this.parseTextData(f, n.tagname, r, !0, !1, !0, !0);
        p == null && (p = ""), this.options.cdataPropName ? n.add(this.options.cdataPropName, [{ [this.options.textNodeName]: f }]) : n.add(this.options.textNodeName, p), c = o + 2;
      } else {
        let o = Mt(e, c, this.options.removeNSPrefix), f = o.tagName;
        const p = o.rawTagName;
        let h = o.tagExp, N = o.attrExpPresent, M = o.closeIndex;
        if (this.options.transformTagName) {
          const g = this.options.transformTagName(f);
          h === f && (h = g), f = g;
        }
        if (this.options.strictReservedNames && (f === this.options.commentPropName || f === this.options.cdataPropName || f === this.options.textNodeName || f === this.options.attributesGroupName))
          throw new Error(`Invalid tag name: ${f}`);
        n && s && n.tagname !== "!xml" && (s = this.saveTextToParentTag(s, n, r, !1));
        const O = n;
        O && this.options.unpairedTags.indexOf(O.tagname) !== -1 && (n = this.tagsNodeStack.pop(), r = r.substring(0, r.lastIndexOf("."))), f !== t.tagname && (r += r ? "." + f : f);
        const P = c;
        if (this.isItStopNode(this.stopNodesExact, this.stopNodesWildcard, r, f)) {
          let g = "";
          if (h.length > 0 && h.lastIndexOf("/") === h.length - 1)
            f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), r = r.substr(0, r.length - 1), h = f) : h = h.substr(0, h.length - 1), c = o.closeIndex;
          else if (this.options.unpairedTags.indexOf(f) !== -1)
            c = o.closeIndex;
          else {
            const v = this.readStopNodeData(e, p, M + 1);
            if (!v) throw new Error(`Unexpected end of ${p}`);
            c = v.i, g = v.tagContent;
          }
          const V = new de(f);
          f !== h && N && (V[":@"] = this.buildAttributesMap(h, r, f)), g && (g = this.parseTextData(g, f, r, !0, N, !0, !0)), r = r.substr(0, r.lastIndexOf(".")), V.add(this.options.textNodeName, g), this.addChild(n, V, r, P);
        } else {
          if (h.length > 0 && h.lastIndexOf("/") === h.length - 1) {
            if (f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), r = r.substr(0, r.length - 1), h = f) : h = h.substr(0, h.length - 1), this.options.transformTagName) {
              const V = this.options.transformTagName(f);
              h === f && (h = V), f = V;
            }
            const g = new de(f);
            f !== h && N && (g[":@"] = this.buildAttributesMap(h, r, f)), this.addChild(n, g, r, P), r = r.substr(0, r.lastIndexOf("."));
          } else if (this.options.unpairedTags.indexOf(f) !== -1) {
            const g = new de(f);
            f !== h && N && (g[":@"] = this.buildAttributesMap(h, r)), this.addChild(n, g, r, P), r = r.substr(0, r.lastIndexOf(".")), c = o.closeIndex;
            continue;
          } else {
            const g = new de(f);
            if (this.tagsNodeStack.length > this.options.maxNestedTags)
              throw new Error("Maximum nested tags exceeded");
            this.tagsNodeStack.push(n), f !== h && N && (g[":@"] = this.buildAttributesMap(h, r, f)), this.addChild(n, g, r), n = g;
          }
          s = "", c = M;
        }
      }
    else
      s += e[c];
  return t.child;
};
function us(e, t, n, s) {
  this.options.captureMetaData || (s = void 0);
  const r = this.options.updateTag(t.tagname, n, t[":@"]);
  r === !1 || (typeof r == "string" && (t.tagname = r), e.addChild(t, s));
}
const ls = function(e, t, n) {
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
function cs(e, t, n, s) {
  return e && (s === void 0 && (s = t.child.length === 0), e = this.parseTextData(
    e,
    t.tagname,
    n,
    !1,
    t[":@"] ? Object.keys(t[":@"]).length !== 0 : !1,
    s
  ), e !== void 0 && e !== "" && t.add(this.options.textNodeName, e), e = ""), e;
}
function fs(e, t, n, s) {
  return !!(t && t.has(s) || e && e.has(n));
}
function Es(e, t, n = ">") {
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
function ae(e, t, n, s) {
  const r = e.indexOf(t, n);
  if (r === -1)
    throw new Error(s);
  return r + t.length - 1;
}
function Mt(e, t, n, s = ">") {
  const r = Es(e, t + 1, s);
  if (!r) return;
  let i = r.data;
  const c = r.index, u = i.search(/\s/);
  let o = i, f = !0;
  u !== -1 && (o = i.substring(0, u), i = i.substring(u + 1).trimStart());
  const p = o;
  if (n) {
    const h = o.indexOf(":");
    h !== -1 && (o = o.substr(h + 1), f = o !== r.data.substr(h + 1));
  }
  return {
    tagName: o,
    tagExp: i,
    closeIndex: c,
    attrExpPresent: f,
    rawTagName: p
  };
}
function ps(e, t, n) {
  const s = n;
  let r = 1;
  for (; n < e.length; n++)
    if (e[n] === "<")
      if (e[n + 1] === "/") {
        const i = ae(e, ">", n, `${t} is not closed`);
        if (e.substring(n + 2, i).trim() === t && (r--, r === 0))
          return {
            tagContent: e.substring(s, n),
            i
          };
        n = i;
      } else if (e[n + 1] === "?")
        n = ae(e, "?>", n + 1, "StopNode is not closed.");
      else if (e.substr(n + 1, 3) === "!--")
        n = ae(e, "-->", n + 3, "StopNode is not closed.");
      else if (e.substr(n + 1, 2) === "![")
        n = ae(e, "]]>", n, "StopNode is not closed.") - 2;
      else {
        const i = Mt(e, n, ">");
        i && ((i && i.tagName) === t && i.tagExp[i.tagExp.length - 1] !== "/" && r++, n = i.closeIndex);
      }
}
function Ut(e, t, n) {
  if (t && typeof e == "string") {
    const s = e.trim();
    return s === "true" ? !0 : s === "false" ? !1 : Jn(e, n);
  } else
    return Nt.isExist(e) ? e : "";
}
function Wt(e, t, n) {
  const s = Number.parseInt(e, t);
  return s >= 0 && s <= 1114111 ? String.fromCodePoint(s) : n + e + ";";
}
function Ts(e, t) {
  if (Nt.criticalProperties.includes(e))
    throw new Error(`[SECURITY] Invalid name: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`);
  return Nt.DANGEROUS_PROPERTY_NAMES.includes(e) ? t.onDangerousProperty(e) : e;
}
var as = es, un = {};
function ds(e, t) {
  return ln(e, t);
}
function ln(e, t, n) {
  let s;
  const r = {};
  for (let i = 0; i < e.length; i++) {
    const c = e[i], u = As(c);
    let o = "";
    if (n === void 0 ? o = u : o = n + "." + u, u === t.textNodeName)
      s === void 0 ? s = c[u] : s += "" + c[u];
    else {
      if (u === void 0)
        continue;
      if (c[u]) {
        let f = ln(c[u], t, o);
        const p = ms(f, t);
        c[":@"] ? hs(f, c[":@"], o, t) : Object.keys(f).length === 1 && f[t.textNodeName] !== void 0 && !t.alwaysCreateTextNode ? f = f[t.textNodeName] : Object.keys(f).length === 0 && (t.alwaysCreateTextNode ? f[t.textNodeName] = "" : f = ""), r[u] !== void 0 && r.hasOwnProperty(u) ? (Array.isArray(r[u]) || (r[u] = [r[u]]), r[u].push(f)) : t.isArray(u, o, p) ? r[u] = [f] : r[u] = f;
      }
    }
  }
  return typeof s == "string" ? s.length > 0 && (r[t.textNodeName] = s) : s !== void 0 && (r[t.textNodeName] = s), r;
}
function As(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const s = t[n];
    if (s !== ":@") return s;
  }
}
function hs(e, t, n, s) {
  if (t) {
    const r = Object.keys(t), i = r.length;
    for (let c = 0; c < i; c++) {
      const u = r[c];
      s.isArray(u, n + "." + u, !0, !0) ? e[u] = [t[u]] : e[u] = t[u];
    }
  }
}
function ms(e, t) {
  const { textNodeName: n } = t, s = Object.keys(e).length;
  return !!(s === 0 || s === 1 && (e[n] || typeof e[n] == "boolean" || e[n] === 0));
}
un.prettify = ds;
const { buildOptions: gs } = Ft, Is = as, { prettify: Ns } = un, Ss = en;
let Os = class {
  constructor(t) {
    this.externalEntities = {}, this.options = gs(t);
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
      const i = Ss.validate(t, n);
      if (i !== !0)
        throw Error(`${i.err.msg}:${i.err.line}:${i.err.col}`);
    }
    const s = new Is(this.options);
    s.addExternalEntities(this.externalEntities);
    const r = s.parseXml(t);
    return this.options.preserveOrder || r === void 0 ? r : Ns(r, this.options);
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
var Ps = Os;
const Rs = Ps;
var _s = {
  XMLParser: Rs
};
function me(e, t = {}) {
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
const Cs = me("codec"), he = "#text", Zt = ":@", Qt = "#comment", ys = "?xml", cn = '<?xml version="1.0" encoding="UTF-8"?>', fn = "@@UADJS_B64_", Ls = "@@", Ms = /^([^[\]]+)(?:\[(\d+)\])?$/;
function ee(e, t = {}, n = "", s = []) {
  return { name: e, attrs: { ...t }, text: n, children: s };
}
function En(e) {
  const t = [];
  let n = "";
  for (const s of e) {
    if (s === null || typeof s != "object") continue;
    if (s[he] !== void 0) {
      const c = s[he];
      typeof c == "string" ? n += c : c && c[he] !== void 0 && (n += String(c[he]));
      continue;
    }
    if (s[Qt] !== void 0 || s[ys] !== void 0) continue;
    const r = Object.keys(s).find((c) => c !== Zt && c !== he && c !== Qt);
    if (!r) continue;
    const i = En(s[r] || []);
    t.push(ee(r, s[Zt] || {}, i.text, i.elements));
  }
  return { elements: t, text: n };
}
function pn(e) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error("uad.js: XML input must be a non-empty string.");
  const n = new _s.XMLParser({
    preserveOrder: !0,
    ignoreAttributes: !1,
    attributeNamePrefix: "",
    textNodeName: he,
    trimValues: !0,
    parseTagValue: !1,
    parseAttributeValue: !1,
    processEntities: !0,
    allowBooleanAttributes: !0
  }).parse(e), r = En(n).elements[0];
  if (!r) throw new Error("uad.js: malformed payload, no root element found.");
  return { declaration: cn, root: r };
}
const Us = { "&": "&amp;", "<": "&lt;", ">": "&gt;" }, Ds = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
function ws(e) {
  return String(e).replace(/[&<>]/g, (t) => Us[t]);
}
function bs(e) {
  return String(e).replace(/[&<>"]/g, (t) => Ds[t]);
}
function _t(e) {
  const t = Object.entries(e.attrs || {}).filter(([, n]) => n != null && n !== "").map(([n, s]) => ` ${n}="${bs(s)}"`).join("");
  return `<${e.name}${t}`;
}
function Tn(e, t, n, s) {
  const r = s.repeat(t);
  if (e.children && e.children.length > 0) {
    n.push(`${r}${_t(e)}>`);
    for (const c of e.children) Tn(c, t + 1, n, s);
    n.push(`${r}</${e.name}>`);
    return;
  }
  const i = e.text === void 0 || e.text === null ? "" : String(e.text).trim();
  if (i === "") {
    n.push(`${r}${_t(e)}/>`);
    return;
  }
  n.push(`${r}${_t(e)}>${ws(i)}</${e.name}>`);
}
function an(e, t = {}) {
  const n = t.declaration === void 0 ? cn : t.declaration, s = t.pretty !== !1, r = [];
  return n && r.push(n), Tn(e, 0, r, s ? "  " : ""), s ? `${r.join(`
`)}
` : r.join("");
}
function jt(e) {
  return e && e.children || [];
}
function B(e, t) {
  return !e || !e.children ? null : e.children.find((n) => n.name === t) || null;
}
function Ct(e, t) {
  return !e || !e.children ? [] : e.children.filter((n) => n.name === t);
}
function oe(e, t) {
  if (!e) return null;
  if (e.name === t) return e;
  for (const n of jt(e)) {
    const s = oe(n, t);
    if (s) return s;
  }
  return null;
}
function Dt(e, t, n = []) {
  if (!e) return n;
  for (const s of jt(e))
    s.name === t && n.push(s), Dt(s, t, n);
  return n;
}
function mt(e, t, n = []) {
  for (const s of jt(e))
    t(s) && n.push(s), mt(s, t, n);
  return n;
}
function Pt(e) {
  return e ? (e.text === void 0 || e.text === null ? "" : String(e.text)).trim() : "";
}
function H(e, t) {
  return Pt(B(e, t));
}
function K(e, t, n = "") {
  if (!e || !e.attrs) return n;
  const s = e.attrs[t];
  return s == null ? n : String(s);
}
function $s(e, t) {
  return e.text = t == null ? "" : String(t), e;
}
function Fs(e, t) {
  const n = Ms.exec(t);
  return n ? { name: n[1], index: n[2] === void 0 ? 0 : Number(n[2]) } : null;
}
function js(e, t) {
  const n = Fs(e, t);
  if (!n) return null;
  const s = e.children.filter((r) => r.name === n.name);
  for (; s.length <= n.index; ) {
    const r = ee(n.name);
    e.children.push(r), s.push(r);
  }
  return s[n.index];
}
function Vt(e) {
  const t = e.lastIndexOf("@");
  return t === -1 ? { segments: e.split("/").filter(Boolean), attribute: null } : { segments: e.slice(0, t).split("/").filter(Boolean), attribute: e.slice(t + 1) };
}
function E(e, t, n) {
  if (n == null || String(n).trim() === "") return !1;
  const { segments: s, attribute: r } = Vt(t);
  let i = e;
  for (const c of s)
    if (i = js(i, c), !i) return !1;
  return r ? i.attrs[r] = String(n) : $s(i, n), !0;
}
function Vs(e, t) {
  const n = Math.max(0, t - 400), r = [...e.slice(n, t).matchAll(/<MIMETypeIdentifier>\s*([^<]+?)\s*<\/MIMETypeIdentifier>/g)];
  return r.length ? r[r.length - 1][1] : "";
}
function dn(e, t = {}) {
  const n = t.minBase64Length ?? 512, s = [], r = e.replace(/>([A-Za-z0-9+/=\s]{64,})</g, (i, c, u) => {
    if (c.includes(" ")) return i;
    const o = c.replace(/\s+/g, "");
    if (o.length < n || o.length % 4 !== 0) return i;
    const f = (/([A-Za-z_][\w.:-]*)[^<>]*>\s*$/.exec(e.slice(Math.max(0, u - 200), u + 1)) || [])[1] || "";
    if (!(/[+/=]/.test(o) || /(Data|Document|Image|File|Base64|Embedded|Object)/i.test(f))) return i;
    const h = s.length, N = `${fn}${h}${Ls}`;
    return s.push({
      id: `attachment-${h + 1}`,
      placeholder: N,
      mimeType: Vs(e, u),
      length: o.length,
      base64: o
    }), `>${N}<`;
  });
  return s.length && Cs.info(`extracted ${s.length} base64 attachment(s) from XML`), { xml: r, attachments: s };
}
function Jt(e, t) {
  const n = e.children.filter((s) => s.name === t.name);
  return n.length > 1 ? `${t.name}[${n.indexOf(t)}]` : t.name;
}
function An(e, t, n = {}) {
  const s = n.format || "", r = n.consumedAttributes || null, i = n.excludeAttribute || ((o) => o === "xmlns" || o.startsWith("xmlns:") || o.startsWith("xlink:")), c = [], u = (o, f) => {
    if (!t.has(o)) {
      const p = r ? r.get(o) : null;
      for (const [h, N] of Object.entries(o.attrs || {}))
        i(h) || p && p.has(h) || c.push({ path: `${f}@${h}`, label: h, value: String(N), format: s });
    }
    if (o.children.length === 0) {
      const p = Pt(o);
      p && !t.has(o) && c.push({ path: f, label: o.name, value: p, format: s });
      return;
    }
    for (const p of o.children) u(p, `${f}/${Jt(o, p)}`);
  };
  for (const o of e.children) u(o, Jt(e, o));
  return c;
}
function hn(e, t = []) {
  if (!t || t.length === 0) return e;
  let n = e;
  for (const s of t)
    !s || !s.placeholder || (n = n.split(s.placeholder).join(s.base64));
  return n;
}
const Kt = 120;
function mn(e) {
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
  return t = t.replace(/\s+/g, " ").trim(), t.length > Kt ? `${t.slice(0, Kt)}…` : t;
}
function Rt(e = {}) {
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
  return e.dropped.push({ sourcePath: t, reason: n, valuePreview: mn(s) }), e;
}
function gn(e, { sourcePaths: t, targetPath: n, strategy: s = "addendum", note: r = "" }) {
  return e.combined.push({ sourcePaths: [].concat(t), targetPath: n, strategy: s, note: r }), e;
}
function St(e, { targetPath: t, severity: n = "warn" }) {
  return e.missing.push({ targetPath: t, severity: n }), e;
}
function Ot(e, t) {
  return e.notes.push(String(t)), e;
}
function In(e) {
  const t = e.sourceFormat ? `UAD ${e.sourceFormat}` : "UAD source", n = e.targetFormat ? `UAD ${e.targetFormat}` : "UAD target", s = e.formType ? ` (${e.formType})` : "";
  return e.message = `Converted ${t} -> ${n}${s}: ${e.dropped.length} dropped, ${e.combined.length} combined/spilled to addendum, ${e.missing.length} missing.`, e;
}
function Ys(e) {
  return e == null ? !0 : typeof e == "string" ? e.trim() === "" : Array.isArray(e) ? e.length === 0 : !1;
}
const xs = 2e3;
function vs(e, t) {
  if (Ys(t)) return !0;
  const n = String(t);
  if (n.includes(fn) || n.length > xs) return !0;
  const s = String(e).toLowerCase();
  return !!(s.includes("xlink") || s.endsWith("mismoversionid") || s.endsWith(".base64") || s.endsWith(".placeholder") || s.endsWith(".mimetype"));
}
function Bs(e) {
  return (String(e).split(".").pop() || String(e)).replace(/\[\d+\]/g, "").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (s) => s.toUpperCase());
}
function Nn(e) {
  return e.filter((t) => !vs(t.path, t.value)).map((t) => `${Bs(t.path)}: ${mn(t.value)}`).join(`
`);
}
const se = {
  formType: "1004",
  formTypeCode: "FNM1004",
  reportContentName: "Uniform Residential Appraisal Report",
  addendumType: "AdditionalFeatures",
  addendumCommentPath: "PROPERTY/PROPERTY_ANALYSIS@_Comment"
}, te = "COMPARISON_DETAIL_EXTENSION/COMPARISON_DETAIL_EXTENSION_SECTION/COMPARISON_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_DETAIL", bt = "PROPERTY/PROPERTY_EXTENSION/PROPERTY_EXTENSION_SECTION/PROPERTY_EXTENSION_SECTION_DATA/PROPERTY_TYPE", Sn = "COMPARISON_VIEW_DETAIL_EXTENSION/COMPARISON_VIEW_DETAIL_EXTENSION_SECTION/COMPARISON_VIEW_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_VIEW_DETAIL", On = "COMPARISON_LOCATION_DETAIL_EXTENSION/COMPARISON_LOCATION_DETAIL_EXTENSION_SECTION/COMPARISON_LOCATION_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_LOCATION_DETAIL", Gs = {
  Detached: "SingleFamily",
  Attached: "SingleFamily",
  Condominium: "Condo",
  Cooperative: "Cooperative",
  PUD: "PUD",
  ManufacturedHome: "ManufacturedHome"
}, Hs = {
  SingleFamily: "Detached",
  Condo: "Condominium",
  Cooperative: "Cooperative",
  PUD: "PUD",
  ManufacturedHome: "ManufacturedHome"
}, m = {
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
}, ks = {
  Over75: "Over75Percent",
  "25To75": "25To75Percent",
  Under25: "Under25Percent"
}, Xs = {
  Over75Percent: "Over75",
  "25To75Percent": "25To75",
  Under25Percent: "Under25"
};
function qs(e) {
  return e !== "PrimaryDwelling";
}
function zs(e) {
  if (e == null || String(e).trim() === "") return null;
  const t = String(e).trim(), [n, s] = t.split("."), r = Number(n) || 0, i = s && s[0] !== "0" ? 1 : 0;
  return r + i * 0.5;
}
function Ws(e) {
  const t = Number(e);
  if (!Number.isFinite(t)) return "";
  const n = Math.floor(t);
  return (t - n >= 0.5 ? 1 : 0) ? `${n}.1` : String(n);
}
function Zs(e) {
  const t = /^(\d{4})-(\d{2})/.exec(String(e || "").trim());
  return t ? `${t[2]}/${t[1].slice(2)}` : "";
}
function Qs(e) {
  const t = /^(\d{2})\/(\d{2}|\d{4})$/.exec(String(e || "").trim());
  return t ? `${t[2].length === 2 ? `20${t[2]}` : t[2]}-${t[1]}` : "";
}
const Js = "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION";
function Ks() {
  return ee("VALUATION_RESPONSE");
}
function R(e, t) {
  const n = t.split("/").filter(Boolean);
  let s = e;
  for (const r of n) {
    const i = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(r);
    if (!i) return s;
    const c = i[2] === void 0 ? 0 : Number(i[2]), u = s.children.filter((o) => o.name === i[1]);
    for (; u.length <= c; ) {
      const o = ee(i[1]);
      s.children.push(o), u.push(o);
    }
    s = u[c];
  }
  return s;
}
function x(e, t, n) {
  n == null || n === "" || E(e, t, String(n));
}
function er(e) {
  var h, N, M, O, P, g, V, v, k;
  const t = [], n = Array.isArray((h = e == null ? void 0 : e.improvements) == null ? void 0 : h.structures) ? e.improvements.structures : [], s = n.filter(
    (d) => qs((d == null ? void 0 : d.structureType) || "PrimaryDwelling")
  );
  s.length && t.push({
    sourcePaths: s.map(
      (d) => `improvements.structures[${n.indexOf(d)}]`
    ),
    note: `${s.length} structure(s) have no UAD 2.6 data point (ADU, detached garage) and were appended to the addendum`,
    entries: s.flatMap((d) => [
      { path: "improvements.structures.structureType", value: d == null ? void 0 : d.structureType },
      { path: "improvements.structures.yearBuilt", value: d == null ? void 0 : d.yearBuilt },
      { path: "improvements.structures.glaSqFt", value: d == null ? void 0 : d.glaSqFt },
      { path: "improvements.structures.bedrooms", value: d == null ? void 0 : d.bedrooms },
      { path: "improvements.structures.bathrooms", value: d == null ? void 0 : d.bathrooms },
      { path: "improvements.structures.conditionRating", value: d == null ? void 0 : d.conditionRating },
      { path: "improvements.structures.qualityRating", value: d == null ? void 0 : d.qualityRating }
    ])
  });
  const r = ((N = n[0]) == null ? void 0 : N.defects) || [];
  r.length && t.push({
    sourcePaths: r.map((d, a) => `improvements.structures[0].defects[${a}]`),
    note: `${r.length} defect(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: r.flatMap((d) => [
      { path: "improvements.defects.component", value: d == null ? void 0 : d.component },
      { path: "improvements.defects.severity", value: d == null ? void 0 : d.severity },
      { path: "improvements.defects.description", value: d == null ? void 0 : d.description },
      { path: "improvements.defects.costToRepair", value: d == null ? void 0 : d.costToRepair }
    ])
  });
  const i = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).filter(
    (d) => (d == null ? void 0 : d.title) !== se.addendumType
  );
  i.length && t.push({
    sourcePaths: i.map((d, a) => `addenda[${a}]`),
    note: `${i.length} addendum block(s) were appended to the 1004 Additional Features comment`,
    entries: i.map((d) => ({
      path: `addenda.${(d == null ? void 0 : d.title) || "General Addendum"}`,
      value: d == null ? void 0 : d.text
    }))
  }), (M = e == null ? void 0 : e.salesComparison) != null && M.comments && t.push({
    sourcePaths: ["salesComparison.comments"],
    note: "UAD 3.6 sales comparison commentary was appended to the addendum",
    entries: [{ path: "salesComparison.comments", value: e.salesComparison.comments }]
  });
  const c = [], u = (d, a) => {
    a != null && a !== "" && c.push({ path: d, value: a });
  }, o = (e == null ? void 0 : e.subject) || {};
  o.propertyType === "MultiFamily" && u("subject.propertyType", o.propertyType), u("subject.unitCount", o.unitCount), u("subject.manufactured.hudTag", (O = o.manufactured) == null ? void 0 : O.hudTag), u("subject.manufactured.serialNumber", (P = o.manufactured) == null ? void 0 : P.serialNumber), u("subject.manufactured.titleNumber", (g = o.manufactured) == null ? void 0 : g.titleNumber), u("subject.manufactured.foundationType", (V = o.manufactured) == null ? void 0 : V.foundationType);
  for (const [d, a] of (Array.isArray(o.rentSchedule) ? o.rentSchedule : []).entries())
    u(`subject.rentSchedule[${d}].unit`, a == null ? void 0 : a.unit), u(`subject.rentSchedule[${d}].monthlyRent`, a == null ? void 0 : a.monthlyRent), u(`subject.rentSchedule[${d}].leaseTerm`, a == null ? void 0 : a.leaseTerm);
  const f = ((v = e == null ? void 0 : e.neighborhood) == null ? void 0 : v.marketTrend) || {};
  u("neighborhood.marketTrend.months", f.months), u("neighborhood.marketTrend.medianSalePrice", f.medianSalePrice), u("neighborhood.marketTrend.daysOnMarket", f.daysOnMarket), u("neighborhood.marketTrend.supplyMonths", f.supplyMonths);
  for (const [d, a] of (Array.isArray((k = e == null ? void 0 : e.salesComparison) == null ? void 0 : k.comparables) ? e.salesComparison.comparables : []).entries())
    for (const I of ["dataSource", "verificationSource"])
      u(`salesComparison.comparables[${d}].${I}`, a == null ? void 0 : a[I]);
  c.length && t.push({
    sourcePaths: c.map((d) => d.path),
    note: `${c.length} field(s) from the 0.2.0 model have no UAD 2.6 mapping yet and were appended to the addendum`,
    entries: c
  });
  const p = (Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : []).filter(
    (d) => (d == null ? void 0 : d.format) !== "2.6"
  );
  return p.length && t.push({
    sourcePaths: p.map((d) => d.path),
    note: `${p.length} source field(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: p
  }), t;
}
function tr(e, t = {}) {
  var ue, le, ne, ie, ce, fe, Ee, ge, Ie, Ne, Se, Oe, Pe, Re, _e, Ce, ye, Le, Me, Ue, De, we, be, $e, Fe, je, Ve, Ye, xe, ve, Be, Ge, He, ke, Xe, qe, ze, We, Ze, Qe, Je, Ke, et, tt, nt, st, rt, ot, it, ut, lt, ct, ft, Et, pt, Tt, l, C, S, $, q, z;
  const n = me("compose", t), s = t.report || Rt();
  s.sourceFormat = s.sourceFormat || ((ue = e == null ? void 0 : e.metadata) == null ? void 0 : ue.sourceFormat) || "3.6", s.targetFormat = "2.6", s.formType = t.formType || se.formType;
  const r = Ks(), i = R(r, m.property);
  E(R(r, m.report), "@AppraisalFormType", se.formTypeCode), E(R(r, m.report), "@AppraiserAdditionalFileIdentifier", (le = e == null ? void 0 : e.metadata) == null ? void 0 : le.appraisalId), E(R(r, m.report), "@AppraiserReportSignedDate", (ne = e == null ? void 0 : e.metadata) == null ? void 0 : ne.reportDate), E(R(r, "REPORT/FORM"), "@AppraisalReportContentName", se.reportContentName), E(R(r, m.lender), "@_UnparsedName", (ie = e == null ? void 0 : e.assignment) == null ? void 0 : ie.lenderName), E(R(r, m.lender), "@AppraisalFormsUnparsedAddress", (ce = e == null ? void 0 : e.assignment) == null ? void 0 : ce.lenderAddress), E(R(r, m.amc), "@GSEManagementCompanyName", (fe = e == null ? void 0 : e.assignment) == null ? void 0 : fe.amcName);
  const c = R(r, m.appraiser);
  E(c, "@_Name", (ge = (Ee = e == null ? void 0 : e.assignment) == null ? void 0 : Ee.appraiser) == null ? void 0 : ge.name);
  const u = R(r, m.appraiserLicense);
  E(u, "@_Type", ((Ne = (Ie = e == null ? void 0 : e.assignment) == null ? void 0 : Ie.appraiser) == null ? void 0 : Ne.licenseType) || "License"), E(u, "@_Identifier", (Oe = (Se = e == null ? void 0 : e.assignment) == null ? void 0 : Se.appraiser) == null ? void 0 : Oe.licenseId), E(u, "@_State", (Re = (Pe = e == null ? void 0 : e.assignment) == null ? void 0 : Pe.appraiser) == null ? void 0 : Re.state), (Array.isArray((_e = e == null ? void 0 : e.assignment) == null ? void 0 : _e.borrowerNames) ? e.assignment.borrowerNames : []).forEach((T, y) => {
    E(R(r, y === 0 ? m.borrowerName : `${m.borrowerName}[${y}]`), "@GSEBorrowerName", T);
  }), E(i, "@_StreetAddress", (ye = (Ce = e == null ? void 0 : e.subject) == null ? void 0 : Ce.address) == null ? void 0 : ye.street), E(i, "@_StreetAddress2", (Me = (Le = e == null ? void 0 : e.subject) == null ? void 0 : Le.address) == null ? void 0 : Me.unit), E(i, "@_City", (De = (Ue = e == null ? void 0 : e.subject) == null ? void 0 : Ue.address) == null ? void 0 : De.city), E(i, "@_State", (be = (we = e == null ? void 0 : e.subject) == null ? void 0 : we.address) == null ? void 0 : be.state), E(i, "@_PostalCode", (Fe = ($e = e == null ? void 0 : e.subject) == null ? void 0 : $e.address) == null ? void 0 : Fe.zip), E(i, "@_County", (Ve = (je = e == null ? void 0 : e.subject) == null ? void 0 : je.address) == null ? void 0 : Ve.county), E(R(r, m.legalDescription), "@_TextDescription", (Ye = e == null ? void 0 : e.subject) == null ? void 0 : Ye.legalDescription), E(R(r, m.parcel), "@GSEAssessorsParcelIdentifier", (xe = e == null ? void 0 : e.subject) == null ? void 0 : xe.parcelId);
  const f = Hs[(ve = e == null ? void 0 : e.subject) == null ? void 0 : ve.propertyType];
  if (f) {
    const T = R(r, bt);
    T.attrs.GSE_PropertyType = f, e.subject.propertyType === "PUD" && (T.attrs.GSE_PUDIndicator = "Y");
  }
  const p = ((Be = e == null ? void 0 : e.subject) == null ? void 0 : Be.condo) || {};
  if ([p.projectName, p.hoaDues, p.hoaPeriod, p.unitsInProject, p.projectPhase].some(
    (T) => T != null && T !== ""
  )) {
    const T = R(i, "PROJECT");
    E(T, "@_Name", p.projectName), x(T, "@_HomeownersAssociationDuesAmount", p.hoaDues), E(T, "@_HomeownersAssociationDuesPeriodType", p.hoaPeriod), x(T, "@_ProjectDwellingUnitCount", p.unitsInProject), E(T, "@_ProjectPhaseIdentifier", p.projectPhase);
  }
  const N = R(r, m.salesContract);
  x(N, "@_Amount", (He = (Ge = e == null ? void 0 : e.assignment) == null ? void 0 : Ge.contract) == null ? void 0 : He.salePrice), E(N, "@_Date", (Xe = (ke = e == null ? void 0 : e.assignment) == null ? void 0 : ke.contract) == null ? void 0 : Xe.contractDate), ((ze = (qe = e == null ? void 0 : e.assignment) == null ? void 0 : qe.contract) == null ? void 0 : ze.isArmLength) !== null && ((Ze = (We = e == null ? void 0 : e.assignment) == null ? void 0 : We.contract) == null ? void 0 : Ze.isArmLength) !== void 0 && E(N, "@_ArmsLengthIndicator", e.assignment.contract.isArmLength ? "Y" : "N");
  const M = R(r, m.site);
  E(M, "@_AreaDescription", ((Qe = e == null ? void 0 : e.site) == null ? void 0 : Qe.areaDescription) || ((Je = e == null ? void 0 : e.site) == null ? void 0 : Je.areaSqFt)), E(M, "@_ZoningClassificationIdentifier", (Ke = e == null ? void 0 : e.site) == null ? void 0 : Ke.zoningCode), E(M, "@_ZoningComplianceType", (et = e == null ? void 0 : e.site) == null ? void 0 : et.zoningCompliance);
  const O = R(r, m.neighborhood);
  E(O, "@_Name", (tt = e == null ? void 0 : e.neighborhood) == null ? void 0 : tt.name), E(O, "@PropertyNeighborhoodLocationType", (nt = e == null ? void 0 : e.neighborhood) == null ? void 0 : nt.locationType), E(
    O,
    "@_BuiltupRangeType",
    ks[(st = e == null ? void 0 : e.neighborhood) == null ? void 0 : st.builtUp] || ((rt = e == null ? void 0 : e.neighborhood) == null ? void 0 : rt.builtUp)
  ), E(O, "@_PropertyValueTrendType", (ot = e == null ? void 0 : e.neighborhood) == null ? void 0 : ot.propertyValuesTrend);
  const P = (Array.isArray((it = e == null ? void 0 : e.improvements) == null ? void 0 : it.structures) ? e.improvements.structures : [])[0] || null, g = R(r, m.structure);
  x(g, "@PropertyStructureBuiltYear", P == null ? void 0 : P.yearBuilt), x(g, "@GrossLivingAreaSquareFeetCount", P == null ? void 0 : P.glaSqFt), x(g, "@TotalRoomCount", P == null ? void 0 : P.totalRooms), x(g, "@TotalBedroomCount", P == null ? void 0 : P.bedrooms), E(g, "@TotalBathroomCount", Ws(P == null ? void 0 : P.bathrooms));
  const V = R(r, m.salesComparison);
  x(
    V,
    "@ValueIndicatedBySalesComparisonApproachAmount",
    (ut = e == null ? void 0 : e.reconciliation) == null ? void 0 : ut.salesComparisonValue
  );
  const v = R(r, `${m.comparableSale}[0]`);
  v.attrs.PropertySequenceIdentifier = "0";
  const k = R(v, te);
  E(k, "@GSEOverallConditionType", (lt = e == null ? void 0 : e.improvements) == null ? void 0 : lt.overallCondition), E(k, "@GSEQualityOfConstructionRatingType", (ct = e == null ? void 0 : e.improvements) == null ? void 0 : ct.overallQuality), (Array.isArray((ft = e == null ? void 0 : e.salesComparison) == null ? void 0 : ft.comparables) ? e.salesComparison.comparables : []).forEach((T, y) => {
    var pe, xt, vt, Bt;
    const D = R(r, `${m.comparableSale}[${y + 1}]`);
    D.attrs.PropertySequenceIdentifier = String((T == null ? void 0 : T.index) || y + 1), x(D, "@PropertySalesAmount", T == null ? void 0 : T.salePrice), x(D, "@SalePriceTotalAdjustmentAmount", T == null ? void 0 : T.netAdjustment), x(D, "@AdjustedSalesPriceAmount", T == null ? void 0 : T.adjustedSalePrice);
    const G = R(D, "ADDRESS");
    G.attrs._StreetAddress = ((pe = T == null ? void 0 : T.address) == null ? void 0 : pe.street) || "", G.attrs._City = ((xt = T == null ? void 0 : T.address) == null ? void 0 : xt.city) || "", G.attrs._State = ((vt = T == null ? void 0 : T.address) == null ? void 0 : vt.state) || "", G.attrs._PostalCode = ((Bt = T == null ? void 0 : T.address) == null ? void 0 : Bt.zip) || "", x(R(D, "STRUCTURE"), "@GrossLivingAreaSquareFeetCount", T == null ? void 0 : T.glaSqFt);
    const W = R(D, te);
    if (E(W, "@GSEOverallConditionType", T == null ? void 0 : T.condition), E(W, "@GSEQualityOfConstructionRatingType", T == null ? void 0 : T.quality), E(W, "@GSESaleType", T == null ? void 0 : T.saleType), x(W, "@GSEBedroomCount", T == null ? void 0 : T.bedrooms), (T == null ? void 0 : T.bathrooms) !== null && (T == null ? void 0 : T.bathrooms) !== void 0 && T.bathrooms !== "") {
      const Gt = Math.floor(Number(T.bathrooms)), Ht = Number(T.bathrooms) - Gt >= 0.5 ? 1 : 0;
      E(W, "@GSEFullBathroomCount", String(Gt)), Ht && E(W, "@GSEHalfBathroomCount", String(Ht));
    }
    x(W, "@GSEYearBuilt", T == null ? void 0 : T.yearBuilt), x(W, "@GSELotSizeArea", T == null ? void 0 : T.lotSizeSqFt), x(W, "@GSEGarageCarportCount", T == null ? void 0 : T.garageSpaces), x(W, "@GSEBasementFinishedArea", T == null ? void 0 : T.basementFinishedSqFt), E(R(D, Sn), "@GSEViewType", T == null ? void 0 : T.view), E(R(D, On), "@GSELocationType", T == null ? void 0 : T.location), E(R(D, Js), "@GSEShortDateDescription", Zs(T == null ? void 0 : T.saleDate));
  }), x(R(r, m.costAnalysis), "@ValueIndicatedByCostApproachAmount", (Et = e == null ? void 0 : e.reconciliation) == null ? void 0 : Et.costApproachValue), x(
    R(r, m.incomeAnalysis),
    "@ValueIndicatedByIncomeApproachAmount",
    (pt = e == null ? void 0 : e.reconciliation) == null ? void 0 : pt.incomeApproachValue
  ), x(R(r, m.valuation), "@PropertyAppraisedValueAmount", (Tt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Tt.indicatedValue), E(R(r, m.valuation), "@AppraisalEffectiveDate", (l = e == null ? void 0 : e.metadata) == null ? void 0 : l.effectiveDate), E(R(r, m.reconciliation), "@_SummaryComment", (C = e == null ? void 0 : e.reconciliation) == null ? void 0 : C.finalComments);
  const a = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).find(
    (T) => (T == null ? void 0 : T.title) === se.addendumType
  ), I = er(e), Y = I.map((T) => Nn(T.entries)).filter(Boolean).join(`
`), X = [(a == null ? void 0 : a.text) || "", Y].filter(Boolean);
  if (X.length)
    if (t.spilloverToAddendum !== !1) {
      const T = R(r, m.propertyAnalysis);
      T.attrs._Type = se.addendumType, T.attrs._Comment = X.join(`
`);
      for (const y of I)
        gn(s, {
          sourcePaths: y.sourcePaths,
          targetPath: se.addendumCommentPath,
          strategy: "addendum",
          note: y.note
        });
      I.length && Ot(s, `Spilled ${I.length} field group(s) into the 1004 Additional Features comment.`);
    } else
      for (const T of I)
        for (const y of T.entries)
          wt(s, {
            sourcePath: y.path,
            reason: "No UAD 2.6 representation and spillover disabled",
            value: y.value
          });
  let U = 0;
  for (const T of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    (T == null ? void 0 : T.format) !== "2.6" || !T.path || E(r, T.path, T.value) && (U += 1);
  U && Ot(s, `Restored ${U} unmapped 2.6 field(s) at their original paths.`);
  const Q = Array.isArray(t.attachments) ? t.attachments : [];
  Q.forEach((T, y) => {
    if (!(T != null && T.placeholder)) return;
    const D = R(
      r,
      y === 0 ? "REPORT/EMBEDDED_FILE/DOCUMENT" : `REPORT/EMBEDDED_FILE/DOCUMENT[${y}]`
    );
    T.mimeType && (D.attrs.MIMETypeIdentifier = T.mimeType), D.text = T.placeholder;
  }), ($ = (S = e == null ? void 0 : e.subject) == null ? void 0 : S.address) != null && $.street || St(s, { targetPath: "subject.address.street" }), (((q = e == null ? void 0 : e.reconciliation) == null ? void 0 : q.indicatedValue) === null || ((z = e == null ? void 0 : e.reconciliation) == null ? void 0 : z.indicatedValue) === void 0) && St(s, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const re = hn(an(r), Q);
  return In(s), n.info(`UAD 2.6 composed: ${s.message}`), s.combined.length && n.debug(`spilled: ${s.combined.map((T) => T.sourcePaths.join(", ")).join(" | ")}`), { xml: re, report: s };
}
function ht(e) {
  if (Array.isArray(e)) return e.map(ht);
  if (e !== null && typeof e == "object") {
    const t = {};
    for (const [n, s] of Object.entries(e)) t[n] = ht(s);
    return t;
  }
  return e;
}
function It(e) {
  return e !== null && typeof e == "object" && !Array.isArray(e);
}
function Yt(e, t) {
  if (!It(t)) return t === void 0 ? ht(e) : t;
  const n = It(e) ? ht(e) : {};
  for (const [s, r] of Object.entries(t))
    n[s] = It(r) && It(n[s]) ? Yt(n[s], r) : ht(r);
  return n;
}
function nr() {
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
function sr() {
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
function Pn(e = {}) {
  return Yt(sr(), e);
}
function Rn(e = {}) {
  return Yt(nr(), e);
}
const rr = /^([^[\]]+)(?:\[(\d+)\])?$/;
function or(e, t) {
  if (!e || !e.children) return null;
  const n = rr.exec(t);
  if (!n) return null;
  const s = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((r) => r.name === n[1])[s] || null;
}
function b(e, t, n, s) {
  const { segments: r, attribute: i } = Vt(t);
  let c = e;
  const u = [];
  for (const o of r) {
    if (c = or(c, o), !c) return "";
    u.push(c);
  }
  if (i) {
    for (const f of u.slice(0, -1)) n.add(f);
    const o = s.get(c) || /* @__PURE__ */ new Set();
    return o.add(i), s.set(c, o), K(c, i);
  }
  for (const o of u) n.add(o);
  return Pt(c);
}
function w(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function ir(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function Ae(e, t, n, s) {
  for (const r of t) {
    const i = b(e, r, n, s);
    if (i) return i;
  }
  return "";
}
function ur(e, t = {}) {
  const n = me("parse", t), { xml: s, attachments: r } = dn(e, t), { root: i } = pn(s);
  if (i.name !== "VALUATION_RESPONSE")
    throw new Error(`uad.js: expected a UAD 2.6 VALUATION_RESPONSE root, found <${i.name}>.`);
  const c = Rt({ sourceFormat: "2.6" }), u = Rn({ metadata: { sourceFormat: "2.6", formType: se.formType } }), o = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Map(), p = (I) => b(i, I, o, f), h = p(`${m.report}@AppraisalFormType`);
  h && h !== se.formTypeCode && c.notes.push(`Source declares AppraisalFormType "${h}"; parsed with the Form 1004 adapter.`), p("REPORT/FORM@AppraisalReportContentName"), u.metadata.appraisalId = p(`${m.report}@AppraiserAdditionalFileIdentifier`), u.metadata.reportDate = p(`${m.report}@AppraiserReportSignedDate`), u.metadata.effectiveDate = p(`${m.valuation}@AppraisalEffectiveDate`), u.assignment.lenderName = p(`${m.lender}@_UnparsedName`), u.assignment.lenderAddress = p(`${m.lender}@AppraisalFormsUnparsedAddress`), u.assignment.amcName = p(`${m.amc}@GSEManagementCompanyName`), u.assignment.appraiser.name = p(`${m.appraiser}@_Name`), u.assignment.appraiser.licenseId = p(`${m.appraiserLicense}@_Identifier`), u.assignment.appraiser.licenseType = p(`${m.appraiserLicense}@_Type`), u.assignment.appraiser.state = p(`${m.appraiserLicense}@_State`);
  const N = p(`${m.borrowerName}@GSEBorrowerName`);
  N && u.assignment.borrowerNames.push(N), u.subject.address.street = p(`${m.property}@_StreetAddress`), u.subject.address.unit = p(`${m.property}@_StreetAddress2`), u.subject.address.city = p(`${m.property}@_City`), u.subject.address.state = p(`${m.property}@_State`), u.subject.address.zip = p(`${m.property}@_PostalCode`), u.subject.address.county = p(`${m.property}@_County`), p(`${m.legalDescription}@_Type`), p(`${m.legalDescription}@_TypeOtherDescription`), u.subject.legalDescription = p(`${m.legalDescription}@_TextDescription`), u.subject.parcelId = p(`${m.parcel}@GSEAssessorsParcelIdentifier`);
  const M = p(`${bt}@GSE_PropertyType`);
  u.subject.propertyType = Gs[M] || M, !u.subject.propertyType && p(`${bt}@GSE_PUDIndicator`) === "Y" && (u.subject.propertyType = "PUD");
  const O = B(B(i, "PROPERTY"), "PROJECT");
  O && (u.subject.condo.projectName = b(O, "@_Name", o, f), u.subject.condo.hoaDues = w(
    b(O, "@_HomeownersAssociationDuesAmount", o, f)
  ), u.subject.condo.hoaPeriod = b(O, "@_HomeownersAssociationDuesPeriodType", o, f), u.subject.condo.unitsInProject = w(
    b(O, "@_ProjectDwellingUnitCount", o, f)
  ), u.subject.condo.projectPhase = b(O, "@_ProjectPhaseIdentifier", o, f)), u.assignment.contract.salePrice = w(p(`${m.salesContract}@_Amount`)), u.assignment.contract.contractDate = p(`${m.salesContract}@_Date`), u.assignment.contract.isArmLength = ir(p(`${m.salesContract}@_ArmsLengthIndicator`)), u.site.areaDescription = p(`${m.site}@_AreaDescription`), u.site.areaSqFt = w(u.site.areaDescription), u.site.zoningCode = p(`${m.site}@_ZoningClassificationIdentifier`), u.site.zoningCompliance = p(`${m.site}@_ZoningComplianceType`), u.neighborhood.name = p(`${m.neighborhood}@_Name`), u.neighborhood.locationType = p(`${m.neighborhood}@PropertyNeighborhoodLocationType`), u.neighborhood.builtUp = Xs[p(`${m.neighborhood}@_BuiltupRangeType`)] || "", u.neighborhood.propertyValuesTrend = p(`${m.neighborhood}@_PropertyValueTrendType`);
  const P = B(B(i, "PROPERTY"), "STRUCTURE"), g = Dt(i, "COMPARABLE_SALE").find(
    (I) => K(I, "PropertySequenceIdentifier") === "0"
  );
  g && o.add(g);
  const V = [
    `${te}@GSEOverallConditionType`,
    "COMPARISON_DETAIL@GSEOverallConditionType"
  ], v = [
    `${te}@GSEQualityOfConstructionRatingType`,
    "COMPARISON_DETAIL@GSEQualityOfConstructionRatingType"
  ], k = g ? Ae(g, V, o, f) : "", d = g ? Ae(g, v, o, f) : "";
  u.improvements.overallQuality = d, u.improvements.overallCondition = k, u.improvements.structures.push({
    structureType: "PrimaryDwelling",
    yearBuilt: w(b(P, "@PropertyStructureBuiltYear", o, f)),
    glaSqFt: w(b(P, "@GrossLivingAreaSquareFeetCount", o, f)),
    totalRooms: w(b(P, "@TotalRoomCount", o, f)),
    bedrooms: w(b(P, "@TotalBedroomCount", o, f)),
    bathrooms: zs(b(P, "@TotalBathroomCount", o, f)),
    conditionRating: k,
    qualityRating: d,
    defects: []
  });
  for (const I of Dt(i, "COMPARABLE_SALE")) {
    const Y = K(I, "PropertySequenceIdentifier");
    if (!Y || Y === "0") continue;
    const X = B(I, "ADDRESS");
    X && o.add(X);
    const U = w(
      b(I, `${te}@GSEFullBathroomCount`, o, f)
    ), Q = w(
      b(I, `${te}@GSEHalfBathroomCount`, o, f)
    );
    u.salesComparison.comparables.push(Pn({
      index: Number(Y),
      address: {
        street: K(X, "_StreetAddress"),
        city: K(X, "_City"),
        state: K(X, "_State"),
        zip: K(X, "_PostalCode")
      },
      salePrice: w(K(I, "PropertySalesAmount")),
      saleDate: Qs(
        Ae(
          I,
          [
            "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription",
            "COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription"
          ],
          o,
          f
        )
      ),
      glaSqFt: w(b(I, "STRUCTURE@GrossLivingAreaSquareFeetCount", o, f)),
      condition: Ae(I, V, o, f),
      quality: Ae(I, v, o, f),
      netAdjustment: w(K(I, "SalePriceTotalAdjustmentAmount")),
      adjustedSalePrice: w(K(I, "AdjustedSalesPriceAmount")),
      saleType: b(I, `${te}@GSESaleType`, o, f),
      bedrooms: w(
        b(I, `${te}@GSEBedroomCount`, o, f)
      ),
      bathrooms: U === null && Q === null ? null : (U || 0) + (Q || 0) * 0.5,
      yearBuilt: w(
        b(I, `${te}@GSEYearBuilt`, o, f)
      ),
      lotSizeSqFt: w(
        b(I, `${te}@GSELotSizeArea`, o, f)
      ),
      garageSpaces: w(
        b(I, `${te}@GSEGarageCarportCount`, o, f)
      ),
      basementFinishedSqFt: w(
        b(I, `${te}@GSEBasementFinishedArea`, o, f)
      ),
      view: b(I, `${Sn}@GSEViewType`, o, f),
      location: b(I, `${On}@GSELocationType`, o, f),
      proximityMiles: null,
      weight: ""
    })), o.add(I);
  }
  u.reconciliation.salesComparisonValue = w(
    p(`${m.salesComparison}@ValueIndicatedBySalesComparisonApproachAmount`)
  ), u.reconciliation.costApproachValue = w(
    p(`${m.costAnalysis}@ValueIndicatedByCostApproachAmount`)
  ), u.reconciliation.incomeApproachValue = w(
    p(`${m.incomeAnalysis}@ValueIndicatedByIncomeApproachAmount`)
  ), u.reconciliation.indicatedValue = w(p(`${m.valuation}@PropertyAppraisedValueAmount`)), u.reconciliation.finalComments = Ae(
    i,
    [`${m.reconciliation}@_SummaryComment`],
    o,
    f
  ), p("PROPERTY/PROPERTY_ANALYSIS@_Type");
  const a = p(se.addendumCommentPath);
  return a && u.addenda.push({ title: se.addendumType, text: a }), u.unmappedFields = An(i, o, {
    format: "2.6",
    consumedAttributes: f,
    excludeAttribute: (I) => I === "xmlns" || I.startsWith("xmlns:") || I.startsWith("xlink:")
  }), c.notes.push(
    "UAD 2.6 Form 1004 v1.0 maps the primary grid columns. Comparable rows are taken as fully mapped, so other grid columns are not carried into the model."
  ), c.formType = u.metadata.formType, c.message = `Parsed UAD 2.6 (${u.metadata.formType}): ${u.improvements.structures.length} structure(s), ${u.salesComparison.comparables.length} comparable(s), ${u.unmappedFields.length} unmapped field(s), ${r.length} attachment(s).`, n.info(c.message), u.unmappedFields.length && n.debug(`unmapped paths: ${u.unmappedFields.map((I) => I.path).join(", ")}`), {
    sourceFormat: "2.6",
    formType: u.metadata.formType,
    data: u,
    attachments: r,
    report: c
  };
}
const lr = /^([^[\]]+)(?:\[(\d+)\])?$/, cr = "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/VALUATION/VALUATION_RESPONSE/VALUATION_ANALYSES/VALUATION_ANALYSIS";
function fr(e, t) {
  if (!e || !e.children) return null;
  const n = lr.exec(t);
  if (!n) return null;
  const s = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((r) => r.name === n[1])[s] || null;
}
function A(e, t, n) {
  const { segments: s, attribute: r } = Vt(t);
  let i = e;
  const c = [];
  for (const u of s) {
    if (i = fr(i, u), !i) return "";
    c.push(i);
  }
  for (const u of c) n.add(u);
  return r ? K(i, r) : Pt(i);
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
function Er(e) {
  return e === "xmlns" || e.startsWith("xmlns:") || e.startsWith("xlink:") || e.startsWith("gse:") || e === "MISMOReferenceModelIdentifier";
}
function At(e, t) {
  return mt(e, (s) => s.name === "PARTY").find(
    (s) => mt(s, (r) => r.name === "ROLE_DETAIL").some(
      (r) => H(r, "PartyRoleType") === t
    )
  ) || null;
}
function Lt(e) {
  if (!e) return "";
  const t = oe(e, "NAME");
  if (!t) return "";
  const n = H(t, "FullName");
  return n || [H(t, "FirstName"), H(t, "MiddleName"), H(t, "LastName")].filter(Boolean).join(" ").trim();
}
function pr(e, t = {}) {
  const n = me("parse", t), { xml: s, attachments: r } = dn(e, t), { root: i } = pn(s), c = Rt({ sourceFormat: "3.6" }), u = Rn(), o = /* @__PURE__ */ new Set(), f = oe(i, "VALUATION_ANALYSIS") || i, p = oe(i, "DEAL") || i;
  u.metadata.sourceFormat = "3.6", u.metadata.formType = "URAR";
  const h = H(
    B(B(f, "VALUATION_REPORT"), "VALUATION_REPORT_DETAIL"),
    "ValuationReportContentIdentifier"
  );
  h && !/URAR/i.test(h) && c.notes.push(
    `Source report content is "${h}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
  ), u.metadata.appraisalId = A(f, "VALUATION_REPORT/VALUATION_REPORT_DETAIL/AppraiserFileIdentifier", o), u.metadata.effectiveDate = A(
    f,
    "VALUATION_REPORT/VALUATION_RECONCILIATION/VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/AppraisalReportEffectiveDate",
    o
  ), u.metadata.reportDate = A(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    o
  );
  const N = At(p, "Lender");
  if (N) {
    u.assignment.lenderName = H(oe(N, "LEGAL_ENTITY_DETAIL"), "FullName");
    const a = oe(N, "ADDRESS");
    u.assignment.lenderAddress = a ? [
      H(a, "AddressLineText"),
      H(a, "CityName"),
      H(a, "StateCode"),
      H(a, "PostalCode")
    ].filter(Boolean).join(", ") : "";
  }
  const M = At(p, "ManagementCompany") || At(p, "AppraisalManagementCompany");
  M && (u.assignment.amcName = H(oe(M, "LEGAL_ENTITY_DETAIL"), "FullName") || Lt(M));
  const O = At(p, "Appraiser");
  if (O) {
    u.assignment.appraiser.name = Lt(O);
    const a = oe(O, "LICENSE_DETAIL");
    a && (u.assignment.appraiser.licenseId = H(a, "LicenseIdentifier"), u.assignment.appraiser.state = H(a, "LicenseIssuingAuthorityStateCode")), u.assignment.appraiser.licenseType = H(oe(O, "APPRAISER_LICENSE"), "AppraiserLicenseType"), u.assignment.appraiser.companyName = H(oe(O, "APPRAISER_DETAIL"), "AppraiserCompanyName");
  }
  for (const a of ["Borrower", "CoBorrower"]) {
    const I = Lt(At(p, a));
    I && u.assignment.borrowerNames.push(I);
  }
  const P = Ct(B(f, "PROPERTIES"), "PROPERTY"), g = P.find((a) => K(a, "ValuationUseType") === "SubjectProperty") || P[0] || null, V = P.filter((a) => K(a, "ValuationUseType") === "SalesComparable");
  if (!g)
    c.missing.push({ targetPath: "PROPERTIES/PROPERTY[SubjectProperty]", severity: "error" });
  else {
    o.add(g), u.subject.address.street = A(g, "ADDRESS/AddressLineText", o), u.subject.address.unit = A(g, "ADDRESS/AddressAdditionalLineText", o), u.subject.address.city = A(g, "ADDRESS/CityName", o), u.subject.address.state = A(g, "ADDRESS/StateCode", o), u.subject.address.zip = A(g, "ADDRESS/PostalCode", o), u.subject.address.county = A(g, "ADDRESS/CountyName", o), u.subject.legalDescription = A(g, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", o), u.subject.parcelId = A(g, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION/ParcelIdentifier", o) || A(g, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION[1]/ParcelIdentifier", o), u.subject.propertyType = A(g, "PROPERTY_DETAIL/PropertyType", o), u.subject.unitCount = L(A(g, "PROPERTY_DETAIL/PropertyUnitCount", o));
    const a = B(g, "PROJECT");
    a && (u.subject.condo.projectName = A(a, "PROJECT_DETAIL/ProjectName", o), u.subject.condo.unitsInProject = L(A(a, "PROJECT_DETAIL/ProjectDwellingUnitCount", o)), u.subject.condo.hoaDues = L(A(a, "PROJECT_DETAIL/HomeownersAssociationDuesAmount", o)), u.subject.condo.hoaPeriod = A(a, "PROJECT_DETAIL/HomeownersAssociationDuesPeriodType", o), u.subject.condo.projectPhase = A(a, "PROJECT_DETAIL/ProjectPhaseIdentifier", o));
    const I = B(g, "SITE");
    u.site.areaSqFt = L(A(I, "SITE_SIZE_LAYOUT/LotSizeAreaMeasure", o)), u.site.zoningCode = A(I, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", o), u.site.zoningCompliance = A(I, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", o);
    const Y = B(g, "NEIGHBORHOOD");
    u.neighborhood.name = A(Y, "NEIGHBORHOOD_DETAIL/NeighborhoodName", o), u.neighborhood.locationType = A(Y, "NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", o) || A(Y, "NEIGHBORHOOD_DETAIL/NeighborhoodLocationType", o), u.neighborhood.builtUp = A(Y, "NEIGHBORHOOD_DETAIL/BuiltUpRangeType", o), u.neighborhood.propertyValuesTrend = A(Y, "NEIGHBORHOOD_DETAIL/PropertyValueTrendType", o), u.improvements.overallQuality = A(g, "PROPERTY_DETAIL/OverallQualityRatingCode", o), u.improvements.overallCondition = A(g, "PROPERTY_DETAIL/OverallConditionRatingCode", o);
    for (const U of Ct(B(g, "IMPROVEMENTS"), "IMPROVEMENT")) {
      const Q = yt(A(U, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/AccessoryDwellingUnitIndicator", o)) === !0, re = A(U, "IMPROVEMENT_DETAIL/ImprovementType", o), ue = L(A(U, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount", o)), le = L(A(U, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount", o));
      if (u.improvements.structures.push({
        structureType: Q ? "ADU" : re === "Dwelling" ? "PrimaryDwelling" : re || "PrimaryDwelling",
        yearBuilt: L(A(U, "IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", o)),
        glaSqFt: L(
          A(U, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", o)
        ),
        totalRooms: L(A(U, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/RoomCount", o)),
        bedrooms: L(A(U, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount", o)),
        bathrooms: ue === null && le === null ? null : (ue || 0) + (le || 0) * 0.5,
        conditionRating: A(U, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", o),
        qualityRating: A(U, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", o),
        defects: []
      }), u.improvements.structures.length === 1) {
        const ne = B(U, "MANUFACTURED_HOME");
        ne && (u.subject.manufactured.hudTag = A(
          ne,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeHUDTagIdentifier",
          o
        ), u.subject.manufactured.serialNumber = A(
          ne,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeSerialNumberIdentifier",
          o
        ), u.subject.manufactured.titleNumber = A(
          ne,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeTitleIdentifier",
          o
        ), u.subject.manufactured.foundationType = A(
          ne,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeFoundationType",
          o
        ));
        for (const ie of Ct(B(U, "PROPERTY_UNITS"), "PROPERTY_UNIT")) {
          const ce = L(A(ie, "PROPERTY_UNIT_DETAIL/MonthlyRentAmount", o)), fe = A(ie, "PROPERTY_UNIT_DETAIL/LeaseTerm", o), Ee = A(ie, "PROPERTY_UNIT_DETAIL/UnitIdentifier", o);
          (ce !== null || fe || Ee) && u.subject.rentSchedule.push({ unit: Ee, monthlyRent: ce, leaseTerm: fe });
        }
      }
    }
    const X = u.improvements.structures[0];
    for (const U of mt(B(g, "PROPERTY_DEFECT"), (Q) => Q.name === "DEFECT")) {
      const Q = yt(A(U, "DEFECT_DETAIL/DefectItemAffectsSoundnessStructuralIntegrityIndicator", o)), re = {
        component: A(U, "DEFECT_DETAIL/DefectComponentLabelType", o),
        severity: Q === !0 ? "Structural" : "Cosmetic",
        description: A(U, "DEFECT_DETAIL/DefectItemDescription", o),
        costToRepair: L(A(U, "DEFECT_DETAIL/DefectItemEstimatedCostToRepairAmount", o))
      };
      X ? X.defects.push(re) : u.improvements.structures.push({ structureType: "PrimaryDwelling", defects: [re] });
    }
    u.assignment.contract.salePrice = L(
      A(g, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractAmount", o)
    ), u.assignment.contract.contractDate = A(
      g,
      "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractDate",
      o
    ), u.assignment.contract.isArmLength = yt(
      A(g, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/ArmsLengthIndicator", o)
    ), u.assignment.contract.concessionAmount = L(
      A(g, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/TotalSalesConcessionAmount", o)
    );
  }
  V.forEach((a, I) => {
    o.add(a);
    const Y = L(
      A(a, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount", o)
    ), X = L(
      A(a, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount", o)
    );
    u.salesComparison.comparables.push(Pn({
      index: L(A(a, "COMPARABLE/COMPARABLE_DETAIL/PropertyOrdinalNumber", o)) ?? I + 1,
      address: {
        street: A(a, "ADDRESS/AddressLineText", o),
        city: A(a, "ADDRESS/CityName", o),
        state: A(a, "ADDRESS/StateCode", o),
        zip: A(a, "ADDRESS/PostalCode", o)
      },
      salePrice: L(
        A(a, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionAmount", o)
      ),
      saleDate: A(a, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferDate", o),
      saleType: A(a, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionType", o),
      glaSqFt: L(
        A(a, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", o)
      ),
      bedrooms: L(A(a, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount", o)),
      bathrooms: Y === null && X === null ? null : (Y || 0) + (X || 0) * 0.5,
      yearBuilt: L(
        A(a, "IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", o)
      ),
      lotSizeSqFt: L(A(a, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", o)),
      garageSpaces: L(
        A(a, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/GarageCarportCount", o)
      ),
      basementFinishedSqFt: L(
        A(a, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure", o)
      ),
      view: A(a, "SITE/SITE_VIEWS/SITE_VIEW/ViewType", o),
      location: A(a, "COMPARABLE/COMPARABLE_DETAIL/PropertyLocationType", o),
      condition: A(a, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", o),
      quality: A(a, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", o),
      netAdjustment: L(A(a, "COMPARABLE/COMPARABLE_DETAIL/SalePriceNetTotalAdjustmentAmount", o)),
      adjustedSalePrice: L(A(a, "COMPARABLE/COMPARABLE_DETAIL/AdjustedSalesPriceAmount", o)),
      proximityMiles: L(
        A(a, "COMPARABLE/COMPARABLE_DETAIL/ProximityToSubjectDistanceLinearMeasure", o)
      ),
      weight: A(a, "COMPARABLE/COMPARABLE_DETAIL/ComparableWeightType", o)
    }));
  });
  const v = B(f, "VALUATION_REPORT"), k = B(v, "APPROACH_TO_VALUE");
  u.salesComparison.comments = A(
    k,
    "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/SalesComparisonCommentDescription",
    o
  ), u.reconciliation.salesComparisonValue = L(
    A(k, "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/ValueIndicatedBySalesComparisonAmount", o)
  ), u.reconciliation.costApproachValue = L(
    A(k, "COST_APPROACH/COST_APPROACH_DETAIL/ValueIndicatedByCostApproachAmount", o)
  ), u.reconciliation.incomeApproachValue = L(
    A(k, "INCOME_APPROACH/INCOME_APPROACH_DETAIL/ValueIndicatedByIncomeApproachAmount", o)
  );
  const d = B(v, "VALUATION_RECONCILIATION");
  u.reconciliation.indicatedValue = L(
    A(d, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/OpinionOfValueAmount", o)
  ), u.reconciliation.asIsCondition = A(
    d,
    "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/PropertyAsIsConditionRatingCode",
    o
  ), u.reconciliation.finalComments = A(
    d,
    "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription",
    o
  );
  for (const a of mt(v, (I) => I.name === "VALUATION_COMMENTARY")) {
    o.add(a);
    const I = H(a, "ValuationAnalysisCategoryType") || "General Addendum", Y = H(a, "ValuationCommentText");
    Y && u.addenda.push({ title: I, text: Y });
  }
  return u.unmappedFields = An(f, o, {
    format: "3.6",
    excludeAttribute: Er
  }), c.formType = u.metadata.formType, c.message = `Parsed UAD 3.6 (${u.metadata.formType}): ${u.improvements.structures.length} structure(s), ${u.salesComparison.comparables.length} comparable(s), ${u.unmappedFields.length} unmapped field(s), ${r.length} attachment(s).`, n.info(c.message), u.unmappedFields.length && n.debug(`unmapped paths: ${u.unmappedFields.map((a) => a.path).join(", ")}`), {
    sourceFormat: "3.6",
    formType: u.metadata.formType,
    data: u,
    attachments: r,
    report: c
  };
}
const Tr = "http://www.mismo.org/residential/2009/schemas", ar = "http://www.w3.org/1999/xlink", dr = "http://www.datamodelextension.org", Ar = "3.6.0366";
function hr() {
  return ee("MESSAGE", {
    "xmlns:xlink": ar,
    xmlns: Tr,
    "xmlns:gse": dr,
    MISMOReferenceModelIdentifier: Ar
  });
}
function _(e, t) {
  const n = t.split("/");
  let s = e;
  for (const r of n) {
    const i = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(r);
    if (!i) return s;
    const c = i[2] === void 0 ? 0 : Number(i[2]), u = s.children.filter((o) => o.name === i[1]);
    for (; u.length <= c; ) {
      const o = ee(i[1]);
      s.children.push(o), u.push(o);
    }
    s = u[c];
  }
  return s;
}
function F(e, t, n) {
  n == null || n === "" || E(e, t, String(n));
}
function mr(e, t, n) {
  const s = _(e, t);
  for (const [r, i] of Object.entries(n))
    i != null && i !== "" && (s.attrs[r] = String(i));
  return s;
}
function gr(e, t = {}) {
  var U, Q, re, ue, le, ne, ie, ce, fe, Ee, ge, Ie, Ne, Se, Oe, Pe, Re, _e, Ce, ye, Le, Me, Ue, De, we, be, $e, Fe, je, Ve, Ye, xe, ve, Be, Ge, He, ke, Xe, qe, ze, We, Ze, Qe, Je, Ke, et, tt, nt, st, rt, ot, it, ut, lt, ct, ft, Et, pt, Tt;
  const n = me("compose", t), s = Rt({ sourceFormat: ((U = e == null ? void 0 : e.metadata) == null ? void 0 : U.sourceFormat) || "3.6", targetFormat: "3.6" });
  s.formType = t.formType || ((Q = e == null ? void 0 : e.metadata) == null ? void 0 : Q.formType) || "URAR";
  const r = hr(), i = _(r, cr), c = mr(i, "PROPERTIES/PROPERTY", { ValuationUseType: "SubjectProperty" });
  if (E(c, "ADDRESS/AddressLineText", (ue = (re = e == null ? void 0 : e.subject) == null ? void 0 : re.address) == null ? void 0 : ue.street), E(c, "ADDRESS/AddressAdditionalLineText", (ne = (le = e == null ? void 0 : e.subject) == null ? void 0 : le.address) == null ? void 0 : ne.unit), E(c, "ADDRESS/CityName", (ce = (ie = e == null ? void 0 : e.subject) == null ? void 0 : ie.address) == null ? void 0 : ce.city), E(c, "ADDRESS/StateCode", (Ee = (fe = e == null ? void 0 : e.subject) == null ? void 0 : fe.address) == null ? void 0 : Ee.state), E(c, "ADDRESS/PostalCode", (Ie = (ge = e == null ? void 0 : e.subject) == null ? void 0 : ge.address) == null ? void 0 : Ie.zip), E(c, "ADDRESS/CountyName", (Se = (Ne = e == null ? void 0 : e.subject) == null ? void 0 : Ne.address) == null ? void 0 : Se.county), E(c, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", (Oe = e == null ? void 0 : e.subject) == null ? void 0 : Oe.legalDescription), (Pe = e == null ? void 0 : e.subject) != null && Pe.parcelId) {
    const l = _(c, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION");
    l.attrs.ParcelIdentificationType = "AssessorUnformattedIdentifier", E(l, "ParcelIdentifier", e.subject.parcelId);
  }
  E(c, "PROPERTY_DETAIL/PropertyType", (Re = e == null ? void 0 : e.subject) == null ? void 0 : Re.propertyType), F(c, "PROPERTY_DETAIL/PropertyUnitCount", (_e = e == null ? void 0 : e.subject) == null ? void 0 : _e.unitCount);
  const u = ((Ce = e == null ? void 0 : e.subject) == null ? void 0 : Ce.condo) || {};
  if ([u.projectName, u.hoaDues, u.hoaPeriod, u.unitsInProject, u.projectPhase].some(
    (l) => l != null && l !== ""
  )) {
    const l = _(c, "PROJECT/PROJECT_DETAIL");
    E(l, "ProjectName", u.projectName), F(l, "ProjectDwellingUnitCount", u.unitsInProject), F(l, "HomeownersAssociationDuesAmount", u.hoaDues), E(l, "HomeownersAssociationDuesPeriodType", u.hoaPeriod), E(l, "ProjectPhaseIdentifier", u.projectPhase);
  }
  F(c, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", (ye = e == null ? void 0 : e.site) == null ? void 0 : ye.areaSqFt), E(c, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", (Le = e == null ? void 0 : e.site) == null ? void 0 : Le.zoningCode), E(c, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", (Me = e == null ? void 0 : e.site) == null ? void 0 : Me.zoningCompliance), E(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/NeighborhoodName", (Ue = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ue.name), E(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", (De = e == null ? void 0 : e.neighborhood) == null ? void 0 : De.locationType), E(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/BuiltUpRangeType", (we = e == null ? void 0 : e.neighborhood) == null ? void 0 : we.builtUp), E(
    c,
    "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyValueTrendType",
    (be = e == null ? void 0 : e.neighborhood) == null ? void 0 : be.propertyValuesTrend
  ), E(c, "PROPERTY_DETAIL/OverallQualityRatingCode", ($e = e == null ? void 0 : e.improvements) == null ? void 0 : $e.overallQuality), E(c, "PROPERTY_DETAIL/OverallConditionRatingCode", (Fe = e == null ? void 0 : e.improvements) == null ? void 0 : Fe.overallCondition);
  const f = Array.isArray((je = e == null ? void 0 : e.improvements) == null ? void 0 : je.structures) ? e.improvements.structures : [];
  if (f.forEach((l, C) => {
    var T;
    const S = _(c, `IMPROVEMENTS/IMPROVEMENT[${C}]`), $ = _(S, "PROPERTY_UNITS/PROPERTY_UNIT"), q = _($, "PROPERTY_UNIT_DETAIL"), z = (l == null ? void 0 : l.structureType) === "ADU";
    if (E(
      _(S, "IMPROVEMENT_DETAIL"),
      "ImprovementType",
      z || (l == null ? void 0 : l.structureType) === "PrimaryDwelling" ? "Dwelling" : l == null ? void 0 : l.structureType
    ), E(_(S, "IMPROVEMENT_DETAIL"), "PropertyStructureBuiltYear", l == null ? void 0 : l.yearBuilt), F($, "PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", l == null ? void 0 : l.glaSqFt), E(q, "AccessoryDwellingUnitIndicator", String(z)), E(q, "BedroomCount", l == null ? void 0 : l.bedrooms), E(q, "RoomCount", l == null ? void 0 : l.totalRooms), E(q, "InteriorConditionRatingCode", l == null ? void 0 : l.conditionRating), E(q, "InteriorQualityRatingCode", l == null ? void 0 : l.qualityRating), (l == null ? void 0 : l.bathrooms) !== null && (l == null ? void 0 : l.bathrooms) !== void 0 && l.bathrooms !== "") {
      const y = Math.floor(Number(l.bathrooms)), D = Number(l.bathrooms) - y >= 0.5 ? 1 : 0;
      E(q, "FullBathroomCount", String(y)), D && E(q, "HalfBathroomCount", String(D));
    }
    if (C === 0) {
      const y = ((T = e == null ? void 0 : e.subject) == null ? void 0 : T.manufactured) || {};
      if ([
        y.hudTag,
        y.serialNumber,
        y.titleNumber,
        y.foundationType
      ].some((G) => G != null && G !== "")) {
        const G = _(S, "MANUFACTURED_HOME/MANUFACTURED_HOME_DETAIL");
        E(G, "ManufacturedHomeHUDTagIdentifier", y.hudTag), E(G, "ManufacturedHomeSerialNumberIdentifier", y.serialNumber), E(G, "ManufacturedHomeTitleIdentifier", y.titleNumber), E(G, "ManufacturedHomeFoundationType", y.foundationType);
      }
    }
  }), (Array.isArray((Ve = e == null ? void 0 : e.subject) == null ? void 0 : Ve.rentSchedule) ? e.subject.rentSchedule : []).forEach((l, C) => {
    const S = _(
      c,
      `IMPROVEMENTS/IMPROVEMENT[0]/PROPERTY_UNITS/PROPERTY_UNIT[${C}]/PROPERTY_UNIT_DETAIL`
    );
    E(S, "UnitIdentifier", l == null ? void 0 : l.unit), F(S, "MonthlyRentAmount", l == null ? void 0 : l.monthlyRent), E(S, "LeaseTerm", l == null ? void 0 : l.leaseTerm);
  }), (((Ye = f[0]) == null ? void 0 : Ye.defects) || []).forEach((l, C) => {
    const S = _(c, `PROPERTY_DEFECT/DEFECTS/DEFECT[${C}]`), $ = _(S, "DEFECT_DETAIL");
    E($, "DefectComponentLabelType", l == null ? void 0 : l.component), E($, "DefectItemDescription", l == null ? void 0 : l.description), E($, "DefectItemAffectsSoundnessStructuralIntegrityIndicator", String((l == null ? void 0 : l.severity) === "Structural")), F($, "DefectItemEstimatedCostToRepairAmount", l == null ? void 0 : l.costToRepair);
  }), ((ve = (xe = e == null ? void 0 : e.assignment) == null ? void 0 : xe.contract) == null ? void 0 : ve.salePrice) !== null && ((Ge = (Be = e == null ? void 0 : e.assignment) == null ? void 0 : Be.contract) == null ? void 0 : Ge.salePrice) !== void 0) {
    const l = _(c, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL");
    E(l, "SalesContractAmount", e.assignment.contract.salePrice), E(l, "SalesContractDate", e.assignment.contract.contractDate), e.assignment.contract.isArmLength !== null && e.assignment.contract.isArmLength !== void 0 && E(l, "ArmsLengthIndicator", String(e.assignment.contract.isArmLength)), e.assignment.contract.concessionAmount !== null && e.assignment.contract.concessionAmount !== void 0 && E(l, "TotalSalesConcessionAmount", e.assignment.contract.concessionAmount);
  }
  (Array.isArray((He = e == null ? void 0 : e.salesComparison) == null ? void 0 : He.comparables) ? e.salesComparison.comparables : []).forEach((l, C) => {
    var T, y, D, G;
    const S = _(i, `PROPERTIES/PROPERTY[${C + 1}]`);
    S.attrs.ValuationUseType = "SalesComparable", S.attrs["xlink:label"] = `PROPERTY_SALESCOMP${C + 1}`, E(S, "ADDRESS/AddressLineText", (T = l == null ? void 0 : l.address) == null ? void 0 : T.street), E(S, "ADDRESS/CityName", (y = l == null ? void 0 : l.address) == null ? void 0 : y.city), E(S, "ADDRESS/StateCode", (D = l == null ? void 0 : l.address) == null ? void 0 : D.state), E(S, "ADDRESS/PostalCode", (G = l == null ? void 0 : l.address) == null ? void 0 : G.zip);
    const $ = _(S, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL");
    if (F(
      S,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure",
      l == null ? void 0 : l.glaSqFt
    ), F(
      S,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure",
      l == null ? void 0 : l.basementFinishedSqFt
    ), E($, "InteriorConditionRatingCode", l == null ? void 0 : l.condition), E($, "InteriorQualityRatingCode", l == null ? void 0 : l.quality), F($, "BedroomCount", l == null ? void 0 : l.bedrooms), F($, "GarageCarportCount", l == null ? void 0 : l.garageSpaces), (l == null ? void 0 : l.bathrooms) !== null && (l == null ? void 0 : l.bathrooms) !== void 0 && l.bathrooms !== "") {
      const W = Math.floor(Number(l.bathrooms)), pe = Number(l.bathrooms) - W >= 0.5 ? 1 : 0;
      E($, "FullBathroomCount", String(W)), pe && E($, "HalfBathroomCount", String(pe));
    }
    F(
      S,
      "IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear",
      l == null ? void 0 : l.yearBuilt
    ), F(S, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", l == null ? void 0 : l.lotSizeSqFt), E(S, "SITE/SITE_VIEWS/SITE_VIEW/ViewType", l == null ? void 0 : l.view);
    const q = _(S, "SALES_HISTORIES/SALES_HISTORY");
    E(q, "OwnershipTransferTransactionType", (l == null ? void 0 : l.saleType) || "Sale"), F(q, "OwnershipTransferTransactionAmount", l == null ? void 0 : l.salePrice), E(q, "OwnershipTransferDate", l == null ? void 0 : l.saleDate);
    const z = _(S, "COMPARABLE/COMPARABLE_DETAIL");
    E(z, "PropertyOrdinalNumber", (l == null ? void 0 : l.index) ?? C + 1), F(z, "SalePriceNetTotalAdjustmentAmount", l == null ? void 0 : l.netAdjustment), F(z, "AdjustedSalesPriceAmount", l == null ? void 0 : l.adjustedSalePrice), F(z, "ProximityToSubjectDistanceLinearMeasure", l == null ? void 0 : l.proximityMiles), E(z, "ComparableWeightType", l == null ? void 0 : l.weight), E(z, "PropertyLocationType", l == null ? void 0 : l.location);
  });
  const M = (l, C) => {
    const S = ee("PARTY");
    S.children.push(ee("ROLES", {}, "", [ee("ROLE", {}, "", [ee("ROLE_DETAIL", {}, "", [ee("PartyRoleType", {}, l)])])])), C(S), _(r, "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/PARTIES").children.push(S);
  };
  (ke = e == null ? void 0 : e.assignment) != null && ke.lenderName && M("Lender", (l) => {
    const C = _(l, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL");
    if (E(C, "FullName", e.assignment.lenderName), e.assignment.lenderAddress) {
      const S = _(l, "ADDRESSES/ADDRESS");
      E(S, "AddressLineText", e.assignment.lenderAddress);
    }
  }), (Xe = e == null ? void 0 : e.assignment) != null && Xe.amcName && M("ManagementCompany", (l) => {
    E(_(l, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL"), "FullName", e.assignment.amcName);
  }), ((ze = (qe = e == null ? void 0 : e.assignment) == null ? void 0 : qe.appraiser) != null && ze.name || (Ze = (We = e == null ? void 0 : e.assignment) == null ? void 0 : We.appraiser) != null && Ze.licenseId) && M("Appraiser", (l) => {
    var $, q, z, T, y;
    const C = String((($ = e.assignment.appraiser) == null ? void 0 : $.name) || "").trim();
    if (C) {
      const D = C.split(/\s+/), G = D.length > 1 ? D[0] : "", W = D.length > 1 ? D.slice(1).join(" ") : C, pe = _(l, "INDIVIDUAL/NAME");
      E(pe, "FirstName", G), E(pe, "LastName", W);
    }
    const S = _(l, "ROLES/ROLE/LICENSES/LICENSE/LICENSE_DETAIL");
    if (E(S, "LicenseIdentifier", (q = e.assignment.appraiser) == null ? void 0 : q.licenseId), E(S, "LicenseIssuingAuthorityStateCode", (z = e.assignment.appraiser) == null ? void 0 : z.state), (T = e.assignment.appraiser) != null && T.licenseType) {
      const D = _(l, "ROLES/ROLE/APPRAISER_LICENSE");
      E(D, "AppraiserLicenseType", e.assignment.appraiser.licenseType);
    }
    (y = e.assignment.appraiser) != null && y.companyName && E(_(l, "ROLES/ROLE/APPRAISER/APPRAISER_DETAIL"), "AppraiserCompanyName", e.assignment.appraiser.companyName);
  });
  for (const l of Array.isArray((Qe = e == null ? void 0 : e.assignment) == null ? void 0 : Qe.borrowerNames) ? e.assignment.borrowerNames : [])
    M("Borrower", (C) => {
      E(_(C, "INDIVIDUAL/NAME"), "FullName", l);
    });
  const O = _(i, "VALUATION_REPORT");
  E(_(O, "VALUATION_REPORT_DETAIL"), "AppraiserFileIdentifier", (Je = e == null ? void 0 : e.metadata) == null ? void 0 : Je.appraisalId);
  const P = _(O, "APPROACH_TO_VALUE/SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL");
  E(P, "SalesComparisonCommentDescription", (Ke = e == null ? void 0 : e.salesComparison) == null ? void 0 : Ke.comments), F(P, "ValueIndicatedBySalesComparisonAmount", (et = e == null ? void 0 : e.reconciliation) == null ? void 0 : et.salesComparisonValue), ((tt = e == null ? void 0 : e.reconciliation) == null ? void 0 : tt.costApproachValue) !== null && ((nt = e == null ? void 0 : e.reconciliation) == null ? void 0 : nt.costApproachValue) !== void 0 && F(
    _(O, "APPROACH_TO_VALUE/COST_APPROACH/COST_APPROACH_DETAIL"),
    "ValueIndicatedByCostApproachAmount",
    e.reconciliation.costApproachValue
  ), ((st = e == null ? void 0 : e.reconciliation) == null ? void 0 : st.incomeApproachValue) !== null && ((rt = e == null ? void 0 : e.reconciliation) == null ? void 0 : rt.incomeApproachValue) !== void 0 && F(
    _(O, "APPROACH_TO_VALUE/INCOME_APPROACH/INCOME_APPROACH_DETAIL"),
    "ValueIndicatedByIncomeApproachAmount",
    e.reconciliation.incomeApproachValue
  );
  const g = _(O, "VALUATION_RECONCILIATION"), V = _(g, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL");
  F(V, "OpinionOfValueAmount", (ot = e == null ? void 0 : e.reconciliation) == null ? void 0 : ot.indicatedValue), E(V, "AppraisalReportEffectiveDate", (it = e == null ? void 0 : e.metadata) == null ? void 0 : it.effectiveDate), E(V, "PropertyAsIsConditionRatingCode", (ut = e == null ? void 0 : e.reconciliation) == null ? void 0 : ut.asIsCondition), E(g, "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription", (lt = e == null ? void 0 : e.reconciliation) == null ? void 0 : lt.finalComments);
  const v = Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : [];
  if (v.length) {
    const l = _(O, "VALUATION_COMMENTARIES");
    for (const C of v) {
      const S = ee("VALUATION_COMMENTARY");
      l.children.push(S), E(S, "ValuationAnalysisCategoryType", (C == null ? void 0 : C.title) || "General Addendum"), E(S, "ValuationCommentText", C == null ? void 0 : C.text);
    }
  }
  E(
    r,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    (ct = e == null ? void 0 : e.metadata) == null ? void 0 : ct.reportDate
  ), E(
    r,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DOCUMENT_CLASSIFICATION/DOCUMENT_CLASSES/DOCUMENT_CLASS/DocumentType",
    "AppraisalReport"
  );
  let k = 0;
  const d = [];
  for (const l of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    if (!(!l || !l.path)) {
      if (l.format && l.format !== "3.6") {
        d.push(l);
        continue;
      }
      E(i, l.path, l.value) ? k += 1 : wt(s, {
        sourcePath: l.path,
        reason: "Unmapped 3.6 field could not be rebuilt at its recorded path",
        value: l.value
      });
    }
  if (k && Ot(s, `Restored ${k} unmapped 3.6 field(s) at their original paths.`), d.length && t.spilloverToAddendum !== !1) {
    const l = Nn(d);
    if (l) {
      const C = _(O, "VALUATION_COMMENTARIES"), S = ee("VALUATION_COMMENTARY");
      C.children.push(S), E(S, "ValuationAnalysisCategoryType", "OtherSources"), E(S, "ValuationCommentText", l), gn(s, {
        sourcePaths: d.map(($) => $.path),
        targetPath: "VALUATION_REPORT/VALUATION_COMMENTARIES/VALUATION_COMMENTARY",
        strategy: "addendum",
        note: `${d.length} source-format field(s) had no 3.6 data point and were appended as a commentary`
      });
    }
  } else if (d.length)
    for (const l of d)
      wt(s, {
        sourcePath: l.path,
        reason: "No 3.6 representation and spillover disabled",
        value: l.value
      });
  (Et = (ft = e == null ? void 0 : e.subject) == null ? void 0 : ft.address) != null && Et.street || St(s, { targetPath: "subject.address.street" }), (((pt = e == null ? void 0 : e.reconciliation) == null ? void 0 : pt.indicatedValue) === null || ((Tt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Tt.indicatedValue) === void 0) && St(s, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const a = Array.isArray(t.attachments) ? t.attachments : [], I = an(r), Y = a.filter(
    (l) => (l == null ? void 0 : l.placeholder) && !I.includes(l.placeholder)
  );
  Y.length && Ot(
    s,
    `${Y.length} attachment(s) were not embedded in the 3.6 output; UAD 3.6 delivers documents as separate files. They remain in attachments[].`
  );
  const X = hn(I, a);
  return In(s), n.info(`UAD 3.6 composed: ${s.message}`), s.combined.length && n.debug(`spilled: ${s.combined.map((l) => l.sourcePaths.join(", ")).join(" | ")}`), { xml: X, report: s };
}
function Ir(e) {
  if (typeof e != "string" || e.trim() === "") return "unknown";
  const t = (/<(?!\?|!)([A-Za-z_][\w.:-]*)/.exec(e) || [])[1] || "";
  if (t === "VALUATION_RESPONSE") return "2.6";
  if (t === "MESSAGE") {
    const n = /MISMOReferenceModelIdentifier\s*=\s*"([^"]+)"/.exec(e);
    return !n || n[1].startsWith("3.6") ? "3.6" : "custom";
  }
  return "unknown";
}
function Nr(e, t = {}) {
  const n = me("detect", t), s = t.sourceFormat || Ir(e);
  if (n.info(`format detected: ${s}`), s === "3.6") return pr(e, t);
  if (s === "2.6") return ur(e, t);
  throw new Error(`uad.js: unsupported or unknown UAD format (${s}).`);
}
function Sr(e, t = {}) {
  var s;
  const n = t.target || "3.6";
  if (n === "3.6") return gr(e, { ...t, formType: "URAR" });
  if (n === "2.6") {
    const r = t.formType || ((s = e == null ? void 0 : e.metadata) == null ? void 0 : s.formType) || "1004";
    if (r !== "1004" && r !== "URAR")
      throw new Error(`uad.js: UAD 2.6 output supports Form 1004 only in v1.0 (got "${r}").`);
    return tr(e, { ...t, formType: "1004" });
  }
  throw new Error(`uad.js: unsupported target format "${n}" (use "2.6" or "3.6").`);
}
function _r(e, t = {}) {
  const n = Nr(e, t), { xml: s, report: r } = Sr(n.data, {
    ...t,
    report: n.report,
    attachments: n.attachments
  });
  return { xml: s, data: n.data, attachments: n.attachments, report: r };
}
export {
  an as buildXml,
  Sr as composeUad,
  _r as convertUad,
  me as createLogger,
  Rt as createReport,
  Rn as createUad36Record,
  Ir as detectUadFormat,
  In as finalizeReport,
  Nr as parseUad,
  pn as parseXml,
  hn as rehydrateBase64,
  dn as stripBase64,
  nr as uad36Defaults
};
