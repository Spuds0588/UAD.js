var Nn = {}, Ot = {};
(function(e) {
  const t = ":A-Za-z_\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD", n = t + "\\-.\\d\\u00B7\\u0300-\\u036F\\u203F-\\u2040", r = "[" + t + "][" + n + "]*", i = new RegExp("^" + r + "$"), s = function(f, m) {
    const h = [];
    let T = m.exec(f);
    for (; T; ) {
      const _ = [];
      _.startIndex = m.lastIndex - T[0].length;
      const R = T.length;
      for (let F = 0; F < R; F++)
        _.push(T[F]);
      h.push(_), T = m.exec(f);
    }
    return h;
  }, c = function(f) {
    const m = i.exec(f);
    return !(m === null || typeof m > "u");
  };
  e.isExist = function(f) {
    return typeof f < "u";
  }, e.isEmptyObject = function(f) {
    return Object.keys(f).length === 0;
  }, e.merge = function(f, m, h) {
    if (m) {
      const T = Object.keys(m), _ = T.length;
      for (let R = 0; R < _; R++)
        h === "strict" ? f[T[R]] = [m[T[R]]] : f[T[R]] = m[T[R]];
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
})(Ot);
const xt = Ot, Wn = {
  allowBooleanAttributes: !1,
  //A tag can have attributes without any value
  unpairedTags: []
};
Nn.validate = function(e, t) {
  t = Object.assign({}, Wn, t);
  const n = [];
  let r = !1, i = !1;
  e[0] === "\uFEFF" && (e = e.substr(1));
  for (let s = 0; s < e.length; s++)
    if (e[s] === "<" && e[s + 1] === "?") {
      if (s += 2, s = En(e, s), s.err) return s;
    } else if (e[s] === "<") {
      let c = s;
      if (s++, e[s] === "!") {
        s = dn(e, s);
        continue;
      } else {
        let u = !1;
        e[s] === "/" && (u = !0, s++);
        let o = "";
        for (; s < e.length && e[s] !== ">" && e[s] !== " " && e[s] !== "	" && e[s] !== `
` && e[s] !== "\r"; s++)
          o += e[s];
        if (o = o.trim(), o[o.length - 1] === "/" && (o = o.substring(0, o.length - 1), s--), !rr(o)) {
          let h;
          return o.trim().length === 0 ? h = "Invalid space after '<'." : h = "Tag '" + o + "' is an invalid name.", G("InvalidTag", h, ee(e, s));
        }
        const f = Jn(e, s);
        if (f === !1)
          return G("InvalidAttr", "Attributes for '" + o + "' have open quote.", ee(e, s));
        let m = f.value;
        if (s = f.index, m[m.length - 1] === "/") {
          const h = s - m.length;
          m = m.substring(0, m.length - 1);
          const T = an(m, t);
          if (T === !0)
            r = !0;
          else
            return G(T.err.code, T.err.msg, ee(e, h + T.err.line));
        } else if (u)
          if (f.tagClosed) {
            if (m.trim().length > 0)
              return G("InvalidTag", "Closing tag '" + o + "' can't have attributes or invalid starting.", ee(e, c));
            if (n.length === 0)
              return G("InvalidTag", "Closing tag '" + o + "' has not been opened.", ee(e, c));
            {
              const h = n.pop();
              if (o !== h.tagName) {
                let T = ee(e, h.tagStartPos);
                return G(
                  "InvalidTag",
                  "Expected closing tag '" + h.tagName + "' (opened in line " + T.line + ", col " + T.col + ") instead of closing tag '" + o + "'.",
                  ee(e, c)
                );
              }
              n.length == 0 && (i = !0);
            }
          } else return G("InvalidTag", "Closing tag '" + o + "' doesn't have proper closing.", ee(e, s));
        else {
          const h = an(m, t);
          if (h !== !0)
            return G(h.err.code, h.err.msg, ee(e, s - m.length + h.err.line));
          if (i === !0)
            return G("InvalidXml", "Multiple possible root nodes found.", ee(e, s));
          t.unpairedTags.indexOf(o) !== -1 || n.push({ tagName: o, tagStartPos: c }), r = !0;
        }
        for (s++; s < e.length; s++)
          if (e[s] === "<")
            if (e[s + 1] === "!") {
              s++, s = dn(e, s);
              continue;
            } else if (e[s + 1] === "?") {
              if (s = En(e, ++s), s.err) return s;
            } else
              break;
          else if (e[s] === "&") {
            const h = tr(e, s);
            if (h == -1)
              return G("InvalidChar", "char '&' is not expected.", ee(e, s));
            s = h;
          } else if (i === !0 && !Tn(e[s]))
            return G("InvalidXml", "Extra text at the end", ee(e, s));
        e[s] === "<" && s--;
      }
    } else {
      if (Tn(e[s]))
        continue;
      return G("InvalidChar", "char '" + e[s] + "' is not expected.", ee(e, s));
    }
  if (r) {
    if (n.length == 1)
      return G("InvalidTag", "Unclosed tag '" + n[0].tagName + "'.", ee(e, n[0].tagStartPos));
    if (n.length > 0)
      return G("InvalidXml", "Invalid '" + JSON.stringify(n.map((s) => s.tagName), null, 4).replace(/\r?\n/g, "") + "' found.", { line: 1, col: 1 });
  } else return G("InvalidXml", "Start tag expected.", 1);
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
        return G("InvalidXml", "XML declaration allowed only at the start of the document.", ee(e, t));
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
const Zn = '"', Qn = "'";
function Jn(e, t) {
  let n = "", r = "", i = !1;
  for (; t < e.length; t++) {
    if (e[t] === Zn || e[t] === Qn)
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
const Kn = new RegExp(`(\\s*)([^\\s=]+)(\\s*=)?(\\s*(['"])(([\\s\\S])*?)\\5)?`, "g");
function an(e, t) {
  const n = xt.getAllMatches(e, Kn), r = {};
  for (let i = 0; i < n.length; i++) {
    if (n[i][1].length === 0)
      return G("InvalidAttr", "Attribute '" + n[i][2] + "' has no space in starting.", mt(n[i]));
    if (n[i][3] !== void 0 && n[i][4] === void 0)
      return G("InvalidAttr", "Attribute '" + n[i][2] + "' is without value.", mt(n[i]));
    if (n[i][3] === void 0 && !t.allowBooleanAttributes)
      return G("InvalidAttr", "boolean attribute '" + n[i][2] + "' is not allowed.", mt(n[i]));
    const s = n[i][2];
    if (!nr(s))
      return G("InvalidAttr", "Attribute '" + s + "' is an invalid name.", mt(n[i]));
    if (!r.hasOwnProperty(s))
      r[s] = 1;
    else
      return G("InvalidAttr", "Attribute '" + s + "' is repeated.", mt(n[i]));
  }
  return !0;
}
function er(e, t) {
  let n = /\d/;
  for (e[t] === "x" && (t++, n = /[\da-fA-F]/); t < e.length; t++) {
    if (e[t] === ";")
      return t;
    if (!e[t].match(n))
      break;
  }
  return -1;
}
function tr(e, t) {
  if (t++, e[t] === ";")
    return -1;
  if (e[t] === "#")
    return t++, er(e, t);
  let n = 0;
  for (; t < e.length; t++, n++)
    if (!(e[t].match(/\w/) && n < 20)) {
      if (e[t] === ";")
        break;
      return -1;
    }
  return t;
}
function G(e, t, n) {
  return {
    err: {
      code: e,
      msg: t,
      line: n.line || n,
      col: n.col
    }
  };
}
function nr(e) {
  return xt.isName(e);
}
function rr(e) {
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
const { DANGEROUS_PROPERTY_NAMES: Sn, criticalProperties: sr } = Ot, On = (e) => Sn.includes(e) ? "__" + e : e, Rn = {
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
function or(e, t) {
  if (typeof e != "string")
    return;
  const n = e.toLowerCase();
  if (Sn.some((r) => n === r.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
  if (sr.some((r) => n === r.toLowerCase()))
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
const ir = function(e) {
  const t = Object.assign({}, Rn, e), n = [
    { value: t.attributeNamePrefix, name: "attributeNamePrefix" },
    { value: t.attributesGroupName, name: "attributesGroupName" },
    { value: t.textNodeName, name: "textNodeName" },
    { value: t.cdataPropName, name: "cdataPropName" },
    { value: t.commentPropName, name: "commentPropName" }
  ];
  for (const { value: r, name: i } of n)
    r && or(r, i);
  return t.onDangerousProperty === null && (t.onDangerousProperty = On), t.processEntities = Pn(t.processEntities), t;
};
vt.buildOptions = ir;
vt.defaultOptions = Rn;
class ur {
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
var lr = ur;
const Cn = Ot;
let cr = class {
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
          if (c && Ie(t, "!ENTITY", n)) {
            n += 7;
            let f, m;
            if ([f, m, n] = this.readEntityExp(t, n + 1, this.suppressValidationErr), m.indexOf("&") === -1) {
              if (this.options.enabled !== !1 && this.options.maxEntityCount != null && i >= this.options.maxEntityCount)
                throw new Error(
                  `Entity count (${i + 1}) exceeds maximum allowed (${this.options.maxEntityCount})`
                );
              const h = f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
              r[f] = {
                regx: RegExp(`&${h};`, "g"),
                val: m
              }, i++;
            }
          } else if (c && Ie(t, "!ELEMENT", n)) {
            n += 8;
            const { index: f } = this.readElementExp(t, n + 1);
            n = f;
          } else if (c && Ie(t, "!ATTLIST", n))
            n += 8;
          else if (c && Ie(t, "!NOTATION", n)) {
            n += 9;
            const { index: f } = this.readNotationExp(t, n + 1, this.suppressValidationErr);
            n = f;
          } else if (Ie(t, "!--", n))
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
    n = ne(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]) && t[n] !== '"' && t[n] !== "'"; )
      r += t[n], n++;
    if (gt(r), n = ne(t, n), !this.suppressValidationErr) {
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
    n = ne(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      r += t[n], n++;
    !this.suppressValidationErr && gt(r), n = ne(t, n);
    const i = t.substring(n, n + 6).toUpperCase();
    if (!this.suppressValidationErr && i !== "SYSTEM" && i !== "PUBLIC")
      throw new Error(`Expected SYSTEM or PUBLIC, found "${i}"`);
    n += i.length, n = ne(t, n);
    let s = null, c = null;
    if (i === "PUBLIC")
      [n, s] = this.readIdentifierVal(t, n, "publicIdentifier"), n = ne(t, n), (t[n] === '"' || t[n] === "'") && ([n, c] = this.readIdentifierVal(t, n, "systemIdentifier"));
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
    n = ne(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      r += t[n], n++;
    if (!this.suppressValidationErr && !Cn.isName(r))
      throw new Error(`Invalid element name: "${r}"`);
    n = ne(t, n);
    let i = "";
    if (t[n] === "E" && Ie(t, "MPTY", n))
      n += 4;
    else if (t[n] === "A" && Ie(t, "NY", n))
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
    n = ne(t, n);
    let r = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      r += t[n], n++;
    gt(r), n = ne(t, n);
    let i = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      i += t[n], n++;
    if (!gt(i))
      throw new Error(`Invalid attribute name: "${i}"`);
    n = ne(t, n);
    let s = "";
    if (t.substring(n, n + 8).toUpperCase() === "NOTATION") {
      if (s = "NOTATION", n += 8, n = ne(t, n), t[n] !== "(")
        throw new Error(`Expected '(', found "${t[n]}"`);
      n++;
      let u = [];
      for (; n < t.length && t[n] !== ")"; ) {
        let o = "";
        for (; n < t.length && t[n] !== "|" && t[n] !== ")"; )
          o += t[n], n++;
        if (o = o.trim(), !gt(o))
          throw new Error(`Invalid notation name: "${o}"`);
        u.push(o), t[n] === "|" && (n++, n = ne(t, n));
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
    n = ne(t, n);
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
const ne = (e, t) => {
  for (; t < e.length && /\s/.test(e[t]); )
    t++;
  return t;
};
function Ie(e, t, n) {
  for (let r = 0; r < t.length; r++)
    if (t[r] !== e[n + r + 1]) return !1;
  return !0;
}
function gt(e) {
  if (Cn.isName(e))
    return e;
  throw new Error(`Invalid entity name ${e}`);
}
var fr = cr;
const pr = /^[-+]?0x[a-fA-F0-9]+$/, Tr = /^([\-\+])?(0*)([0-9]*(\.[0-9]*)?)$/, Er = {
  hex: !0,
  // oct: false,
  leadingZeros: !0,
  decimalPoint: ".",
  eNotation: !0
  //skipLike: /regex/
};
function dr(e, t = {}) {
  if (t = Object.assign({}, Er, t), !e || typeof e != "string") return e;
  let n = e.trim();
  if (t.skipLike !== void 0 && t.skipLike.test(n)) return e;
  if (e === "0") return 0;
  if (t.hex && pr.test(n))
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
    const r = Tr.exec(n);
    if (r) {
      const i = r[1], s = r[2];
      let c = ar(r[3]);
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
function ar(e) {
  return e && e.indexOf(".") !== -1 && (e = e.replace(/0+$/, ""), e === "." ? e = "0" : e[0] === "." ? e = "0" + e : e[e.length - 1] === "." && (e = e.substr(0, e.length - 1))), e;
}
function hr(e, t) {
  if (parseInt) return parseInt(e, t);
  if (Number.parseInt) return Number.parseInt(e, t);
  if (window && window.parseInt) return window.parseInt(e, t);
  throw new Error("parseInt, Number.parseInt, window.parseInt are not supported");
}
var Ar = dr;
function mr(e) {
  return typeof e == "function" ? e : Array.isArray(e) ? (t) => {
    for (const n of e)
      if (typeof n == "string" && t === n || n instanceof RegExp && n.test(t))
        return !0;
  } : () => !1;
}
var gr = mr;
const _t = Ot, Se = lr, Ir = fr, Nr = Ar, Sr = gr;
let Or = class {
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
    }, this.addExternalEntities = Rr, this.parseXml = Lr, this.parseTextData = Pr, this.resolveNameSpace = Cr, this.buildAttributesMap = yr, this.isItStopNode = wr, this.replaceEntitiesValue = Ur, this.readStopNodeData = Fr, this.saveTextToParentTag = Dr, this.addChild = Mr, this.ignoreAttributesFn = Sr(this.options.ignoreAttributes), this.entityExpansionCount = 0, this.currentExpandedLength = 0, this.options.stopNodes && this.options.stopNodes.length > 0) {
      this.stopNodesExact = /* @__PURE__ */ new Set(), this.stopNodesWildcard = /* @__PURE__ */ new Set();
      for (let n = 0; n < this.options.stopNodes.length; n++) {
        const r = this.options.stopNodes[n];
        typeof r == "string" && (r.startsWith("*.") ? this.stopNodesWildcard.add(r.substring(2)) : this.stopNodesExact.add(r));
      }
    }
  }
};
function Rr(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const r = t[n], i = r.replace(/[.\-+*:]/g, "\\.");
    this.lastEntities[r] = {
      regex: new RegExp("&" + i + ";", "g"),
      val: e[r]
    };
  }
}
function Pr(e, t, n, r, i, s, c) {
  if (e !== void 0 && (this.options.trimValues && !r && (e = e.trim()), e.length > 0)) {
    c || (e = this.replaceEntitiesValue(e, t, n));
    const u = this.options.tagValueProcessor(t, e, n, i, s);
    return u == null ? e : typeof u != typeof e || u !== e ? u : this.options.trimValues ? jt(e, this.options.parseTagValue, this.options.numberParseOptions) : e.trim() === e ? jt(e, this.options.parseTagValue, this.options.numberParseOptions) : e;
  }
}
function Cr(e) {
  if (this.options.removeNSPrefix) {
    const t = e.split(":"), n = e.charAt(0) === "/" ? "/" : "";
    if (t[0] === "xmlns")
      return "";
    t.length === 2 && (e = n + t[1]);
  }
  return e;
}
const _r = new RegExp(`([^\\s=]+)\\s*(=\\s*(['"])([\\s\\S]*?)\\3)?`, "gm");
function yr(e, t, n) {
  if (this.options.ignoreAttributes !== !0 && typeof e == "string") {
    const r = _t.getAllMatches(e, _r), i = r.length, s = {};
    for (let c = 0; c < i; c++) {
      const u = this.resolveNameSpace(r[c][1]);
      if (this.ignoreAttributesFn(u, t))
        continue;
      let o = r[c][4], f = this.options.attributeNamePrefix + u;
      if (u.length)
        if (this.options.transformAttributeName && (f = this.options.transformAttributeName(f)), f = $r(f, this.options), o !== void 0) {
          this.options.trimValues && (o = o.trim()), o = this.replaceEntitiesValue(o, n, t);
          const m = this.options.attributeValueProcessor(u, o, t);
          m == null ? s[f] = o : typeof m != typeof o || m !== o ? s[f] = m : s[f] = jt(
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
const Lr = function(e) {
  e = e.replace(/\r\n?/g, `
`);
  const t = new Se("!xml");
  let n = t, r = "", i = "";
  this.entityExpansionCount = 0, this.currentExpandedLength = 0;
  const s = new Ir(this.options.processEntities);
  for (let c = 0; c < e.length; c++)
    if (e[c] === "<")
      if (e[c + 1] === "/") {
        const o = Ne(e, ">", c, "Closing Tag is not closed.");
        let f = e.substring(c + 2, o).trim();
        if (this.options.removeNSPrefix) {
          const T = f.indexOf(":");
          T !== -1 && (f = f.substr(T + 1));
        }
        this.options.transformTagName && (f = this.options.transformTagName(f)), n && (r = this.saveTextToParentTag(r, n, i));
        const m = i.substring(i.lastIndexOf(".") + 1);
        if (f && this.options.unpairedTags.indexOf(f) !== -1)
          throw new Error(`Unpaired tag can not be used as closing tag: </${f}>`);
        let h = 0;
        m && this.options.unpairedTags.indexOf(m) !== -1 ? (h = i.lastIndexOf(".", i.lastIndexOf(".") - 1), this.tagsNodeStack.pop()) : h = i.lastIndexOf("."), i = i.substring(0, h), n = this.tagsNodeStack.pop(), r = "", c = o;
      } else if (e[c + 1] === "?") {
        let o = $t(e, c, !1, "?>");
        if (!o) throw new Error("Pi Tag is not closed.");
        if (r = this.saveTextToParentTag(r, n, i), !(this.options.ignoreDeclaration && o.tagName === "?xml" || this.options.ignorePiTags)) {
          const f = new Se(o.tagName);
          f.add(this.options.textNodeName, ""), o.tagName !== o.tagExp && o.attrExpPresent && (f[":@"] = this.buildAttributesMap(o.tagExp, i, o.tagName)), this.addChild(n, f, i, c);
        }
        c = o.closeIndex + 1;
      } else if (e.substr(c + 1, 3) === "!--") {
        const o = Ne(e, "-->", c + 4, "Comment is not closed.");
        if (this.options.commentPropName) {
          const f = e.substring(c + 4, o - 2);
          r = this.saveTextToParentTag(r, n, i), n.add(this.options.commentPropName, [{ [this.options.textNodeName]: f }]);
        }
        c = o;
      } else if (e.substr(c + 1, 2) === "!D") {
        const o = s.readDocType(e, c);
        this.docTypeEntities = o.entities, c = o.i;
      } else if (e.substr(c + 1, 2) === "![") {
        const o = Ne(e, "]]>", c, "CDATA is not closed.") - 2, f = e.substring(c + 9, o);
        r = this.saveTextToParentTag(r, n, i);
        let m = this.parseTextData(f, n.tagname, i, !0, !1, !0, !0);
        m == null && (m = ""), this.options.cdataPropName ? n.add(this.options.cdataPropName, [{ [this.options.textNodeName]: f }]) : n.add(this.options.textNodeName, m), c = o + 2;
      } else {
        let o = $t(e, c, this.options.removeNSPrefix), f = o.tagName;
        const m = o.rawTagName;
        let h = o.tagExp, T = o.attrExpPresent, _ = o.closeIndex;
        if (this.options.transformTagName) {
          const O = this.options.transformTagName(f);
          h === f && (h = O), f = O;
        }
        if (this.options.strictReservedNames && (f === this.options.commentPropName || f === this.options.cdataPropName || f === this.options.textNodeName || f === this.options.attributesGroupName))
          throw new Error(`Invalid tag name: ${f}`);
        n && r && n.tagname !== "!xml" && (r = this.saveTextToParentTag(r, n, i, !1));
        const R = n;
        R && this.options.unpairedTags.indexOf(R.tagname) !== -1 && (n = this.tagsNodeStack.pop(), i = i.substring(0, i.lastIndexOf("."))), f !== t.tagname && (i += i ? "." + f : f);
        const F = c;
        if (this.isItStopNode(this.stopNodesExact, this.stopNodesWildcard, i, f)) {
          let O = "";
          if (h.length > 0 && h.lastIndexOf("/") === h.length - 1)
            f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), i = i.substr(0, i.length - 1), h = f) : h = h.substr(0, h.length - 1), c = o.closeIndex;
          else if (this.options.unpairedTags.indexOf(f) !== -1)
            c = o.closeIndex;
          else {
            const w = this.readStopNodeData(e, m, _ + 1);
            if (!w) throw new Error(`Unexpected end of ${m}`);
            c = w.i, O = w.tagContent;
          }
          const S = new Se(f);
          f !== h && T && (S[":@"] = this.buildAttributesMap(h, i, f)), O && (O = this.parseTextData(O, f, i, !0, T, !0, !0)), i = i.substr(0, i.lastIndexOf(".")), S.add(this.options.textNodeName, O), this.addChild(n, S, i, F);
        } else {
          if (h.length > 0 && h.lastIndexOf("/") === h.length - 1) {
            if (f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), i = i.substr(0, i.length - 1), h = f) : h = h.substr(0, h.length - 1), this.options.transformTagName) {
              const S = this.options.transformTagName(f);
              h === f && (h = S), f = S;
            }
            const O = new Se(f);
            f !== h && T && (O[":@"] = this.buildAttributesMap(h, i, f)), this.addChild(n, O, i, F), i = i.substr(0, i.lastIndexOf("."));
          } else if (this.options.unpairedTags.indexOf(f) !== -1) {
            const O = new Se(f);
            f !== h && T && (O[":@"] = this.buildAttributesMap(h, i)), this.addChild(n, O, i, F), i = i.substr(0, i.lastIndexOf(".")), c = o.closeIndex;
            continue;
          } else {
            const O = new Se(f);
            if (this.tagsNodeStack.length > this.options.maxNestedTags)
              throw new Error("Maximum nested tags exceeded");
            this.tagsNodeStack.push(n), f !== h && T && (O[":@"] = this.buildAttributesMap(h, i, f)), this.addChild(n, O, i), n = O;
          }
          r = "", c = _;
        }
      }
    else
      r += e[c];
  return t.child;
};
function Mr(e, t, n, r) {
  this.options.captureMetaData || (r = void 0);
  const i = this.options.updateTag(t.tagname, n, t[":@"]);
  i === !1 || (typeof i == "string" && (t.tagname = i), e.addChild(t, r));
}
const Ur = function(e, t, n) {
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
function Dr(e, t, n, r) {
  return e && (r === void 0 && (r = t.child.length === 0), e = this.parseTextData(
    e,
    t.tagname,
    n,
    !1,
    t[":@"] ? Object.keys(t[":@"]).length !== 0 : !1,
    r
  ), e !== void 0 && e !== "" && t.add(this.options.textNodeName, e), e = ""), e;
}
function wr(e, t, n, r) {
  return !!(t && t.has(r) || e && e.has(n));
}
function br(e, t, n = ">") {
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
function Ne(e, t, n, r) {
  const i = e.indexOf(t, n);
  if (i === -1)
    throw new Error(r);
  return i + t.length - 1;
}
function $t(e, t, n, r = ">") {
  const i = br(e, t + 1, r);
  if (!i) return;
  let s = i.data;
  const c = i.index, u = s.search(/\s/);
  let o = s, f = !0;
  u !== -1 && (o = s.substring(0, u), s = s.substring(u + 1).trimStart());
  const m = o;
  if (n) {
    const h = o.indexOf(":");
    h !== -1 && (o = o.substr(h + 1), f = o !== i.data.substr(h + 1));
  }
  return {
    tagName: o,
    tagExp: s,
    closeIndex: c,
    attrExpPresent: f,
    rawTagName: m
  };
}
function Fr(e, t, n) {
  const r = n;
  let i = 1;
  for (; n < e.length; n++)
    if (e[n] === "<")
      if (e[n + 1] === "/") {
        const s = Ne(e, ">", n, `${t} is not closed`);
        if (e.substring(n + 2, s).trim() === t && (i--, i === 0))
          return {
            tagContent: e.substring(r, n),
            i: s
          };
        n = s;
      } else if (e[n + 1] === "?")
        n = Ne(e, "?>", n + 1, "StopNode is not closed.");
      else if (e.substr(n + 1, 3) === "!--")
        n = Ne(e, "-->", n + 3, "StopNode is not closed.");
      else if (e.substr(n + 1, 2) === "![")
        n = Ne(e, "]]>", n, "StopNode is not closed.") - 2;
      else {
        const s = $t(e, n, ">");
        s && ((s && s.tagName) === t && s.tagExp[s.tagExp.length - 1] !== "/" && i++, n = s.closeIndex);
      }
}
function jt(e, t, n) {
  if (t && typeof e == "string") {
    const r = e.trim();
    return r === "true" ? !0 : r === "false" ? !1 : Nr(e, n);
  } else
    return _t.isExist(e) ? e : "";
}
function hn(e, t, n) {
  const r = Number.parseInt(e, t);
  return r >= 0 && r <= 1114111 ? String.fromCodePoint(r) : n + e + ";";
}
function $r(e, t) {
  if (_t.criticalProperties.includes(e))
    throw new Error(`[SECURITY] Invalid name: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`);
  return _t.DANGEROUS_PROPERTY_NAMES.includes(e) ? t.onDangerousProperty(e) : e;
}
var jr = Or, _n = {};
function Yr(e, t) {
  return yn(e, t);
}
function yn(e, t, n) {
  let r;
  const i = {};
  for (let s = 0; s < e.length; s++) {
    const c = e[s], u = Vr(c);
    let o = "";
    if (n === void 0 ? o = u : o = n + "." + u, u === t.textNodeName)
      r === void 0 ? r = c[u] : r += "" + c[u];
    else {
      if (u === void 0)
        continue;
      if (c[u]) {
        let f = yn(c[u], t, o);
        const m = vr(f, t);
        c[":@"] ? xr(f, c[":@"], o, t) : Object.keys(f).length === 1 && f[t.textNodeName] !== void 0 && !t.alwaysCreateTextNode ? f = f[t.textNodeName] : Object.keys(f).length === 0 && (t.alwaysCreateTextNode ? f[t.textNodeName] = "" : f = ""), i[u] !== void 0 && i.hasOwnProperty(u) ? (Array.isArray(i[u]) || (i[u] = [i[u]]), i[u].push(f)) : t.isArray(u, o, m) ? i[u] = [f] : i[u] = f;
      }
    }
  }
  return typeof r == "string" ? r.length > 0 && (i[t.textNodeName] = r) : r !== void 0 && (i[t.textNodeName] = r), i;
}
function Vr(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const r = t[n];
    if (r !== ":@") return r;
  }
}
function xr(e, t, n, r) {
  if (t) {
    const i = Object.keys(t), s = i.length;
    for (let c = 0; c < s; c++) {
      const u = i[c];
      r.isArray(u, n + "." + u, !0, !0) ? e[u] = [t[u]] : e[u] = t[u];
    }
  }
}
function vr(e, t) {
  const { textNodeName: n } = t, r = Object.keys(e).length;
  return !!(r === 0 || r === 1 && (e[n] || typeof e[n] == "boolean" || e[n] === 0));
}
_n.prettify = Yr;
const { buildOptions: Br } = vt, Gr = jr, { prettify: Hr } = _n, kr = Nn;
let Xr = class {
  constructor(t) {
    this.externalEntities = {}, this.options = Br(t);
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
      const s = kr.validate(t, n);
      if (s !== !0)
        throw Error(`${s.err.msg}:${s.err.line}:${s.err.col}`);
    }
    const r = new Gr(this.options);
    r.addExternalEntities(this.externalEntities);
    const i = r.parseXml(t);
    return this.options.preserveOrder || i === void 0 ? i : Hr(i, this.options);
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
var qr = Xr;
const zr = qr;
var Wr = {
  XMLParser: zr
};
function Pe(e, t = {}) {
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
const Zr = Pe("codec"), Re = "#text", An = ":@", mn = "#comment", Qr = "?xml", Ln = '<?xml version="1.0" encoding="UTF-8"?>', Mn = "@@UADJS_B64_", Jr = "@@", Kr = /^([^[\]]+)(?:\[(\d+)\])?$/;
function se(e, t = {}, n = "", r = []) {
  return { name: e, attrs: { ...t }, text: n, children: r };
}
function Un(e) {
  const t = [];
  let n = "";
  for (const r of e) {
    if (r === null || typeof r != "object") continue;
    if (r[Re] !== void 0) {
      const u = r[Re];
      typeof u == "string" ? n += u : u && u[Re] !== void 0 && (n += String(u[Re]));
      continue;
    }
    if (r[mn] !== void 0 || r[Qr] !== void 0) continue;
    const i = Object.keys(r).find((u) => u !== An && u !== Re && u !== mn);
    if (!i) continue;
    const s = i.includes(":") ? i.slice(i.indexOf(":") + 1) : i, c = Un(r[i] || []);
    t.push(se(s, r[An] || {}, c.text, c.elements));
  }
  return { elements: t, text: n };
}
function Dn(e) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error("uad.js: XML input must be a non-empty string.");
  const t = new Wr.XMLParser({
    preserveOrder: !0,
    ignoreAttributes: !1,
    attributeNamePrefix: "",
    textNodeName: Re,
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
  const i = Un(n).elements[0];
  if (!i) throw new Error("uad.js: malformed payload, no root element found.");
  return { declaration: Ln, root: i };
}
const es = { "&": "&amp;", "<": "&lt;", ">": "&gt;" }, ts = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
function ns(e) {
  return String(e).replace(/[&<>]/g, (t) => es[t]);
}
function rs(e) {
  return String(e).replace(/[&<>"]/g, (t) => ts[t]);
}
function wt(e) {
  const t = Object.entries(e.attrs || {}).filter(([, n]) => n != null && n !== "").map(([n, r]) => ` ${n}="${rs(r)}"`).join("");
  return `<${e.name}${t}`;
}
function wn(e, t, n, r) {
  const i = r.repeat(t);
  if (e.children && e.children.length > 0) {
    n.push(`${i}${wt(e)}>`);
    for (const c of e.children) wn(c, t + 1, n, r);
    n.push(`${i}</${e.name}>`);
    return;
  }
  const s = e.text === void 0 || e.text === null ? "" : String(e.text).trim();
  if (s === "") {
    n.push(`${i}${wt(e)}/>`);
    return;
  }
  n.push(`${i}${wt(e)}>${ns(s)}</${e.name}>`);
}
function bn(e, t = {}) {
  const n = t.declaration === void 0 ? Ln : t.declaration, r = t.pretty !== !1, i = [];
  return n && i.push(n), wn(e, 0, i, r ? "  " : ""), r ? `${i.join(`
`)}
` : i.join("");
}
function Bt(e) {
  return e && e.children || [];
}
function Y(e, t) {
  return !e || !e.children ? null : e.children.find((n) => n.name === t) || null;
}
function Rt(e, t) {
  return !e || !e.children ? [] : e.children.filter((n) => n.name === t);
}
function oe(e, t) {
  if (!e) return null;
  if (e.name === t) return e;
  for (const n of Bt(e)) {
    const r = oe(n, t);
    if (r) return r;
  }
  return null;
}
function Ct(e, t, n = []) {
  if (!e) return n;
  for (const r of Bt(e))
    r.name === t && n.push(r), Ct(r, t, n);
  return n;
}
function St(e, t, n = []) {
  for (const r of Bt(e))
    t(r) && n.push(r), St(r, t, n);
  return n;
}
function Mt(e) {
  return e ? (e.text === void 0 || e.text === null ? "" : String(e.text)).trim() : "";
}
function k(e, t) {
  return Mt(Y(e, t));
}
function j(e, t, n = "") {
  if (!e || !e.attrs) return n;
  const r = e.attrs[t];
  return r == null ? n : String(r);
}
function ss(e, t) {
  return e.text = t == null ? "" : String(t), e;
}
function os(e, t) {
  const n = Kr.exec(t);
  return n ? { name: n[1], index: n[2] === void 0 ? 0 : Number(n[2]) } : null;
}
function is(e, t) {
  const n = os(e, t);
  if (!n) return null;
  const r = e.children.filter((i) => i.name === n.name);
  for (; r.length <= n.index; ) {
    const i = se(n.name);
    e.children.push(i), r.push(i);
  }
  return r[n.index];
}
function Gt(e) {
  const t = e.lastIndexOf("@");
  return t === -1 ? { segments: e.split("/").filter(Boolean), attribute: null } : { segments: e.slice(0, t).split("/").filter(Boolean), attribute: e.slice(t + 1) };
}
function p(e, t, n) {
  if (n == null || String(n).trim() === "") return !1;
  const { segments: r, attribute: i } = Gt(t);
  let s = e;
  for (const c of r)
    if (s = is(s, c), !s) return !1;
  return i ? s.attrs[i] = String(n) : ss(s, n), !0;
}
function us(e, t) {
  const n = Math.max(0, t - 400), i = [...e.slice(n, t).matchAll(/<MIMETypeIdentifier>\s*([^<]+?)\s*<\/MIMETypeIdentifier>/g)];
  return i.length ? i[i.length - 1][1] : "";
}
function Fn(e, t = {}) {
  const n = t.minBase64Length ?? 512, r = [], i = e.replace(/>([A-Za-z0-9+/=\s]{64,})</g, (s, c, u) => {
    if (c.includes(" ")) return s;
    const o = c.replace(/\s+/g, "");
    if (o.length < n || o.length % 4 !== 0) return s;
    const f = (/([A-Za-z_][\w.:-]*)[^<>]*>\s*$/.exec(e.slice(Math.max(0, u - 200), u + 1)) || [])[1] || "";
    if (!(/[+/=]/.test(o) || /(Data|Document|Image|File|Base64|Embedded|Object)/i.test(f))) return s;
    const h = r.length, T = `${Mn}${h}${Jr}`;
    return r.push({
      id: `attachment-${h + 1}`,
      placeholder: T,
      mimeType: us(e, u),
      length: o.length,
      base64: o
    }), `>${T}<`;
  });
  return r.length && Zr.info(`extracted ${r.length} base64 attachment(s) from XML`), { xml: i, attachments: r };
}
function gn(e, t) {
  const n = e.children.filter((r) => r.name === t.name);
  return n.length > 1 ? `${t.name}[${n.indexOf(t)}]` : t.name;
}
function $n(e, t, n = {}) {
  const r = n.format || "", i = n.consumedAttributes || null, s = n.excludeAttribute || ((o) => o === "xmlns" || o.startsWith("xmlns:") || o.startsWith("xlink:")), c = [], u = (o, f) => {
    if (!t.has(o)) {
      const m = i ? i.get(o) : null;
      for (const [h, T] of Object.entries(o.attrs || {}))
        s(h) || m && m.has(h) || c.push({ path: `${f}@${h}`, label: h, value: String(T), format: r });
    }
    if (o.children.length === 0) {
      const m = Mt(o);
      m && !t.has(o) && c.push({ path: f, label: o.name, value: m, format: r });
      return;
    }
    for (const m of o.children) u(m, `${f}/${gn(o, m)}`);
  };
  for (const o of e.children) u(o, gn(e, o));
  return c;
}
function jn(e, t = []) {
  if (!t || t.length === 0) return e;
  let n = e;
  for (const r of t)
    !r || !r.placeholder || (n = n.split(r.placeholder).join(r.base64));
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
function Ut(e = {}) {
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
function Yt(e, { sourcePath: t, reason: n = "No target representation", value: r }) {
  return e.dropped.push({ sourcePath: t, reason: n, valuePreview: Yn(r) }), e;
}
function Vn(e, { sourcePaths: t, targetPath: n, strategy: r = "addendum", note: i = "" }) {
  return e.combined.push({ sourcePaths: [].concat(t), targetPath: n, strategy: r, note: i }), e;
}
function yt(e, { targetPath: t, severity: n = "warn" }) {
  return e.missing.push({ targetPath: t, severity: n }), e;
}
function Lt(e, t) {
  return e.notes.push(String(t)), e;
}
function xn(e) {
  const t = e.sourceFormat ? `UAD ${e.sourceFormat}` : "UAD source", n = e.targetFormat ? `UAD ${e.targetFormat}` : "UAD target", r = e.formType ? ` (${e.formType})` : "";
  return e.message = `Converted ${t} -> ${n}${r}: ${e.dropped.length} dropped, ${e.combined.length} combined/spilled to addendum, ${e.missing.length} missing.`, e;
}
function ls(e) {
  return e == null ? !0 : typeof e == "string" ? e.trim() === "" : Array.isArray(e) ? e.length === 0 : !1;
}
const cs = 2e3;
function fs(e, t) {
  if (ls(t)) return !0;
  const n = String(t);
  if (n.includes(Mn) || n.length > cs) return !0;
  const r = String(e).toLowerCase();
  return !!(r.includes("xlink") || r.endsWith("mismoversionid") || r.endsWith(".base64") || r.endsWith(".placeholder") || r.endsWith(".mimetype"));
}
function ps(e) {
  return (String(e).split(".").pop() || String(e)).replace(/\[\d+\]/g, "").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (r) => r.toUpperCase());
}
function vn(e) {
  return e.filter((t) => !fs(t.path, t.value)).map((t) => `${ps(t.path)}: ${Yn(t.value)}`).join(`
`);
}
const ie = "COMPARISON_DETAIL_EXTENSION/COMPARISON_DETAIL_EXTENSION_SECTION/COMPARISON_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_DETAIL", Vt = "PROPERTY/PROPERTY_EXTENSION/PROPERTY_EXTENSION_SECTION/PROPERTY_EXTENSION_SECTION_DATA/PROPERTY_TYPE", Bn = "COMPARISON_VIEW_DETAIL_EXTENSION/COMPARISON_VIEW_DETAIL_EXTENSION_SECTION/COMPARISON_VIEW_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_VIEW_DETAIL", Gn = "COMPARISON_LOCATION_DETAIL_EXTENSION/COMPARISON_LOCATION_DETAIL_EXTENSION_SECTION/COMPARISON_LOCATION_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_LOCATION_DETAIL", Hn = {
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
}, g = {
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
}, Ts = {
  Over75: "Over75Percent",
  "25To75": "25To75Percent",
  Under25: "Under25Percent"
}, Es = {
  Over75Percent: "Over75",
  "25To75Percent": "25To75",
  Under25Percent: "Under25"
};
function ds(e) {
  return e !== "PrimaryDwelling";
}
function as(e) {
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
function As(e) {
  const t = /^(\d{4})-(\d{2})/.exec(String(e || "").trim());
  return t ? `${t[2]}/${t[1].slice(2)}` : "";
}
function ms(e) {
  const t = /^(\d{2})\/(\d{2}|\d{4})$/.exec(String(e || "").trim());
  return t ? `${t[2].length === 2 ? `20${t[2]}` : t[2]}-${t[1]}` : "";
}
const Dt = {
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
function gs(e) {
  return Object.values(Dt).find((t) => t.formTypeCode === e) || null;
}
function Xn(e) {
  return Dt[e] || null;
}
const Is = "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION";
function Ns() {
  return se("VALUATION_RESPONSE");
}
function P(e, t) {
  const n = t.split("/").filter(Boolean);
  let r = e;
  for (const i of n) {
    const s = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(i);
    if (!s) return r;
    const c = s[2] === void 0 ? 0 : Number(s[2]), u = r.children.filter((o) => o.name === s[1]);
    for (; u.length <= c; ) {
      const o = se(s[1]);
      r.children.push(o), u.push(o);
    }
    r = u[c];
  }
  return r;
}
function b(e, t, n) {
  n == null || n === "" || p(e, t, String(n));
}
function Ss(e, t) {
  var O, S, w, C, X, Q, te, z, d;
  const n = t.formType === "1025", r = t.formType === "1025", i = t.formType === "1004C", s = t.formType === "1004MC", c = t.formType === "1025", u = [], o = Array.isArray((O = e == null ? void 0 : e.improvements) == null ? void 0 : O.structures) ? e.improvements.structures : [], f = o.filter(
    (a) => ds((a == null ? void 0 : a.structureType) || "PrimaryDwelling")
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
  const m = ((S = o[0]) == null ? void 0 : S.defects) || [];
  m.length && u.push({
    sourcePaths: m.map((a, I) => `improvements.structures[0].defects[${I}]`),
    note: `${m.length} defect(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: m.flatMap((a) => [
      { path: "improvements.defects.component", value: a == null ? void 0 : a.component },
      { path: "improvements.defects.severity", value: a == null ? void 0 : a.severity },
      { path: "improvements.defects.description", value: a == null ? void 0 : a.description },
      { path: "improvements.defects.costToRepair", value: a == null ? void 0 : a.costToRepair }
    ])
  });
  const h = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).filter(
    (a) => (a == null ? void 0 : a.title) !== t.addendumType
  );
  h.length && u.push({
    sourcePaths: h.map((a, I) => `addenda[${I}]`),
    note: `${h.length} addendum block(s) were appended to the 1004 Additional Features comment`,
    entries: h.map((a) => ({
      path: `addenda.${(a == null ? void 0 : a.title) || "General Addendum"}`,
      value: a == null ? void 0 : a.text
    }))
  }), (w = e == null ? void 0 : e.salesComparison) != null && w.comments && u.push({
    sourcePaths: ["salesComparison.comments"],
    note: "UAD 3.6 sales comparison commentary was appended to the addendum",
    entries: [{ path: "salesComparison.comments", value: e.salesComparison.comments }]
  });
  const T = [], _ = (a, I) => {
    I != null && I !== "" && T.push({ path: a, value: I });
  }, R = (e == null ? void 0 : e.subject) || {};
  if (R.propertyType === "MultiFamily" && !c && _("subject.propertyType", R.propertyType), n || _("subject.unitCount", R.unitCount), i || (_("subject.manufactured.hudTag", (C = R.manufactured) == null ? void 0 : C.hudTag), _("subject.manufactured.serialNumber", (X = R.manufactured) == null ? void 0 : X.serialNumber), _("subject.manufactured.titleNumber", (Q = R.manufactured) == null ? void 0 : Q.titleNumber), _("subject.manufactured.foundationType", (te = R.manufactured) == null ? void 0 : te.foundationType)), !r)
    for (const [a, I] of (Array.isArray(R.rentSchedule) ? R.rentSchedule : []).entries())
      _(`subject.rentSchedule[${a}].unit`, I == null ? void 0 : I.unit), _(`subject.rentSchedule[${a}].monthlyRent`, I == null ? void 0 : I.monthlyRent), _(`subject.rentSchedule[${a}].leaseTerm`, I == null ? void 0 : I.leaseTerm);
  if (!s) {
    const a = ((z = e == null ? void 0 : e.neighborhood) == null ? void 0 : z.marketTrend) || {};
    _("neighborhood.marketTrend.months", a.months), _("neighborhood.marketTrend.medianSalePrice", a.medianSalePrice), _("neighborhood.marketTrend.daysOnMarket", a.daysOnMarket), _("neighborhood.marketTrend.supplyMonths", a.supplyMonths);
  }
  for (const [a, I] of (Array.isArray((d = e == null ? void 0 : e.salesComparison) == null ? void 0 : d.comparables) ? e.salesComparison.comparables : []).entries())
    for (const v of ["dataSource", "verificationSource"])
      _(`salesComparison.comparables[${a}].${v}`, I == null ? void 0 : I[v]);
  T.length && u.push({
    sourcePaths: T.map((a) => a.path),
    note: `${T.length} field(s) from the 0.2.0 model have no UAD 2.6 mapping yet and were appended to the addendum`,
    entries: T
  });
  const F = (Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : []).filter(
    (a) => (a == null ? void 0 : a.format) !== "2.6"
  );
  return F.length && u.push({
    sourcePaths: F.map((a) => a.path),
    note: `${F.length} source field(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: F
  }), u;
}
function Os(e, t = {}) {
  var ue, Te, Ee, le, pe, de, ae, he, Ce, _e, ye, Le, Me, Ue, De, we, be, Fe, $e, je, Ye, Ve, xe, ve, Be, Ge, He, ke, Xe, qe, ze, We, Ze, Qe, Je, Ke, et, tt, nt, rt, st, ot, it, ut, lt, ct, ft, pt, Tt, Et, dt, at, ht, At, l, L, N, x, q, J, ce, H, W, Z, ge, Ae, kt, Xt, qt, zt, Wt, Zt, Qt, Jt, Kt, en, tn, nn, rn, sn;
  const n = Pe("compose", t), r = t.report || Ut(), i = Xn(t.formType) || Dt[1004];
  r.sourceFormat = r.sourceFormat || ((ue = e == null ? void 0 : e.metadata) == null ? void 0 : ue.sourceFormat) || "3.6", r.targetFormat = "2.6", r.formType = i.formType;
  const s = Ns(), c = P(s, g.property);
  p(P(s, g.report), "@AppraisalFormType", i.formTypeCode), p(P(s, g.report), "@AppraiserAdditionalFileIdentifier", (Te = e == null ? void 0 : e.metadata) == null ? void 0 : Te.appraisalId), p(P(s, g.report), "@AppraiserReportSignedDate", (Ee = e == null ? void 0 : e.metadata) == null ? void 0 : Ee.reportDate), p(P(s, "REPORT/FORM"), "@AppraisalReportContentName", i.reportContentName), p(P(s, g.lender), "@_UnparsedName", (le = e == null ? void 0 : e.assignment) == null ? void 0 : le.lenderName), p(P(s, g.lender), "@AppraisalFormsUnparsedAddress", (pe = e == null ? void 0 : e.assignment) == null ? void 0 : pe.lenderAddress), p(P(s, g.amc), "@GSEManagementCompanyName", (de = e == null ? void 0 : e.assignment) == null ? void 0 : de.amcName);
  const u = P(s, g.appraiser);
  p(u, "@_Name", (he = (ae = e == null ? void 0 : e.assignment) == null ? void 0 : ae.appraiser) == null ? void 0 : he.name);
  const o = P(s, g.appraiserLicense);
  p(o, "@_Type", ((_e = (Ce = e == null ? void 0 : e.assignment) == null ? void 0 : Ce.appraiser) == null ? void 0 : _e.licenseType) || "License"), p(o, "@_Identifier", (Le = (ye = e == null ? void 0 : e.assignment) == null ? void 0 : ye.appraiser) == null ? void 0 : Le.licenseId), p(o, "@_State", (Ue = (Me = e == null ? void 0 : e.assignment) == null ? void 0 : Me.appraiser) == null ? void 0 : Ue.state), (Array.isArray((De = e == null ? void 0 : e.assignment) == null ? void 0 : De.borrowerNames) ? e.assignment.borrowerNames : []).forEach((E, $) => {
    p(P(s, $ === 0 ? g.borrowerName : `${g.borrowerName}[${$}]`), "@GSEBorrowerName", E);
  }), p(c, "@_StreetAddress", (be = (we = e == null ? void 0 : e.subject) == null ? void 0 : we.address) == null ? void 0 : be.street), p(c, "@_StreetAddress2", ($e = (Fe = e == null ? void 0 : e.subject) == null ? void 0 : Fe.address) == null ? void 0 : $e.unit), p(c, "@_City", (Ye = (je = e == null ? void 0 : e.subject) == null ? void 0 : je.address) == null ? void 0 : Ye.city), p(c, "@_State", (xe = (Ve = e == null ? void 0 : e.subject) == null ? void 0 : Ve.address) == null ? void 0 : xe.state), p(c, "@_PostalCode", (Be = (ve = e == null ? void 0 : e.subject) == null ? void 0 : ve.address) == null ? void 0 : Be.zip), p(c, "@_County", (He = (Ge = e == null ? void 0 : e.subject) == null ? void 0 : Ge.address) == null ? void 0 : He.county), p(P(s, g.legalDescription), "@_TextDescription", (ke = e == null ? void 0 : e.subject) == null ? void 0 : ke.legalDescription), p(P(s, g.parcel), "@GSEAssessorsParcelIdentifier", (Xe = e == null ? void 0 : e.subject) == null ? void 0 : Xe.parcelId);
  const h = (i.propertyTypeMap36 || kn)[(qe = e == null ? void 0 : e.subject) == null ? void 0 : qe.propertyType];
  if (h) {
    const E = P(s, Vt);
    E.attrs.GSE_PropertyType = h, e.subject.propertyType === "PUD" && (E.attrs.GSE_PUDIndicator = "Y");
  }
  const T = ((ze = e == null ? void 0 : e.subject) == null ? void 0 : ze.condo) || {};
  if ([T.projectName, T.hoaDues, T.hoaPeriod, T.unitsInProject, T.projectPhase].some(
    (E) => E != null && E !== ""
  )) {
    const E = P(c, "PROJECT");
    p(E, "@_Name", T.projectName), b(E, "@_HomeownersAssociationDuesAmount", T.hoaDues), p(E, "@_HomeownersAssociationDuesPeriodType", T.hoaPeriod), b(E, "@_ProjectDwellingUnitCount", T.unitsInProject), p(E, "@_ProjectPhaseIdentifier", T.projectPhase);
  }
  if (i.formType === "1025" && (b(c, "@_UnitCount", (We = e == null ? void 0 : e.subject) == null ? void 0 : We.unitCount), (Array.isArray((Ze = e == null ? void 0 : e.subject) == null ? void 0 : Ze.rentSchedule) ? e.subject.rentSchedule : []).forEach(($, K) => {
    const me = P(s, `PROPERTY/RENT_SCHEDULE/RENT_SCHEDULE_UNIT[${K}]`);
    p(me, "@_UnitIdentifier", $ == null ? void 0 : $.unit), b(me, "@_MonthlyRentAmount", $ == null ? void 0 : $.monthlyRent), p(me, "@_LeaseTerm", $ == null ? void 0 : $.leaseTerm);
  })), i.formType === "1004C") {
    const E = P(c, "MANUFACTURED_HOME");
    p(E, "@_HUDTagIdentifier", (Je = (Qe = e == null ? void 0 : e.subject) == null ? void 0 : Qe.manufactured) == null ? void 0 : Je.hudTag), p(E, "@_SerialNumber", (et = (Ke = e == null ? void 0 : e.subject) == null ? void 0 : Ke.manufactured) == null ? void 0 : et.serialNumber), p(E, "@_TitleNumber", (nt = (tt = e == null ? void 0 : e.subject) == null ? void 0 : tt.manufactured) == null ? void 0 : nt.titleNumber), p(E, "@_FoundationType", (st = (rt = e == null ? void 0 : e.subject) == null ? void 0 : rt.manufactured) == null ? void 0 : st.foundationType);
  }
  if (i.formType === "1004MC") {
    const E = P(c, "NEIGHBORHOOD/MARKET_CONDITIONS");
    b(E, "@_Months", (it = (ot = e == null ? void 0 : e.neighborhood) == null ? void 0 : ot.marketTrend) == null ? void 0 : it.months), b(E, "@_MedianSalePriceAmount", (lt = (ut = e == null ? void 0 : e.neighborhood) == null ? void 0 : ut.marketTrend) == null ? void 0 : lt.medianSalePrice), b(E, "@_DaysOnMarketCount", (ft = (ct = e == null ? void 0 : e.neighborhood) == null ? void 0 : ct.marketTrend) == null ? void 0 : ft.daysOnMarket), b(E, "@_SupplyMonthsCount", (Tt = (pt = e == null ? void 0 : e.neighborhood) == null ? void 0 : pt.marketTrend) == null ? void 0 : Tt.supplyMonths);
  }
  const R = P(s, g.salesContract);
  b(R, "@_Amount", (dt = (Et = e == null ? void 0 : e.assignment) == null ? void 0 : Et.contract) == null ? void 0 : dt.salePrice), p(R, "@_Date", (ht = (at = e == null ? void 0 : e.assignment) == null ? void 0 : at.contract) == null ? void 0 : ht.contractDate), ((l = (At = e == null ? void 0 : e.assignment) == null ? void 0 : At.contract) == null ? void 0 : l.isArmLength) !== null && ((N = (L = e == null ? void 0 : e.assignment) == null ? void 0 : L.contract) == null ? void 0 : N.isArmLength) !== void 0 && p(R, "@_ArmsLengthIndicator", e.assignment.contract.isArmLength ? "Y" : "N");
  const F = P(s, g.site);
  p(F, "@_AreaDescription", ((x = e == null ? void 0 : e.site) == null ? void 0 : x.areaDescription) || ((q = e == null ? void 0 : e.site) == null ? void 0 : q.areaSqFt)), p(F, "@_ZoningClassificationIdentifier", (J = e == null ? void 0 : e.site) == null ? void 0 : J.zoningCode), p(F, "@_ZoningComplianceType", (ce = e == null ? void 0 : e.site) == null ? void 0 : ce.zoningCompliance);
  const O = P(s, g.neighborhood);
  p(O, "@_Name", (H = e == null ? void 0 : e.neighborhood) == null ? void 0 : H.name), p(O, "@PropertyNeighborhoodLocationType", (W = e == null ? void 0 : e.neighborhood) == null ? void 0 : W.locationType), p(
    O,
    "@_BuiltupRangeType",
    Ts[(Z = e == null ? void 0 : e.neighborhood) == null ? void 0 : Z.builtUp] || ((ge = e == null ? void 0 : e.neighborhood) == null ? void 0 : ge.builtUp)
  ), p(O, "@_PropertyValueTrendType", (Ae = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ae.propertyValuesTrend);
  const S = (Array.isArray((kt = e == null ? void 0 : e.improvements) == null ? void 0 : kt.structures) ? e.improvements.structures : [])[0] || null, w = P(s, g.structure);
  b(w, "@PropertyStructureBuiltYear", S == null ? void 0 : S.yearBuilt), b(w, "@GrossLivingAreaSquareFeetCount", S == null ? void 0 : S.glaSqFt), b(w, "@TotalRoomCount", S == null ? void 0 : S.totalRooms), b(w, "@TotalBedroomCount", S == null ? void 0 : S.bedrooms), p(w, "@TotalBathroomCount", hs(S == null ? void 0 : S.bathrooms));
  const C = P(s, g.salesComparison);
  b(
    C,
    "@ValueIndicatedBySalesComparisonApproachAmount",
    (Xt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Xt.salesComparisonValue
  );
  const X = P(s, `${g.comparableSale}[0]`);
  X.attrs.PropertySequenceIdentifier = "0";
  const Q = P(X, ie);
  p(Q, "@GSEOverallConditionType", (qt = e == null ? void 0 : e.improvements) == null ? void 0 : qt.overallCondition), p(Q, "@GSEQualityOfConstructionRatingType", (zt = e == null ? void 0 : e.improvements) == null ? void 0 : zt.overallQuality), (Array.isArray((Wt = e == null ? void 0 : e.salesComparison) == null ? void 0 : Wt.comparables) ? e.salesComparison.comparables : []).forEach((E, $) => {
    var on, un, ln, cn;
    const K = P(s, `${g.comparableSale}[${$ + 1}]`);
    K.attrs.PropertySequenceIdentifier = String((E == null ? void 0 : E.index) || $ + 1), b(K, "@PropertySalesAmount", E == null ? void 0 : E.salePrice), b(K, "@SalePriceTotalAdjustmentAmount", E == null ? void 0 : E.netAdjustment), b(K, "@AdjustedSalesPriceAmount", E == null ? void 0 : E.adjustedSalePrice);
    const me = P(K, "ADDRESS");
    me.attrs._StreetAddress = ((on = E == null ? void 0 : E.address) == null ? void 0 : on.street) || "", me.attrs._City = ((un = E == null ? void 0 : E.address) == null ? void 0 : un.city) || "", me.attrs._State = ((ln = E == null ? void 0 : E.address) == null ? void 0 : ln.state) || "", me.attrs._PostalCode = ((cn = E == null ? void 0 : E.address) == null ? void 0 : cn.zip) || "", b(P(K, "STRUCTURE"), "@GrossLivingAreaSquareFeetCount", E == null ? void 0 : E.glaSqFt);
    const fe = P(K, ie);
    if (p(fe, "@GSEOverallConditionType", E == null ? void 0 : E.condition), p(fe, "@GSEQualityOfConstructionRatingType", E == null ? void 0 : E.quality), p(fe, "@GSESaleType", E == null ? void 0 : E.saleType), b(fe, "@GSEBedroomCount", E == null ? void 0 : E.bedrooms), (E == null ? void 0 : E.bathrooms) !== null && (E == null ? void 0 : E.bathrooms) !== void 0 && E.bathrooms !== "") {
      const fn = Math.floor(Number(E.bathrooms)), pn = Number(E.bathrooms) - fn >= 0.5 ? 1 : 0;
      p(fe, "@GSEFullBathroomCount", String(fn)), pn && p(fe, "@GSEHalfBathroomCount", String(pn));
    }
    b(fe, "@GSEYearBuilt", E == null ? void 0 : E.yearBuilt), b(fe, "@GSELotSizeArea", E == null ? void 0 : E.lotSizeSqFt), b(fe, "@GSEGarageCarportCount", E == null ? void 0 : E.garageSpaces), b(fe, "@GSEBasementFinishedArea", E == null ? void 0 : E.basementFinishedSqFt), p(P(K, Bn), "@GSEViewType", E == null ? void 0 : E.view), p(P(K, Gn), "@GSELocationType", E == null ? void 0 : E.location), p(P(K, Is), "@GSEShortDateDescription", As(E == null ? void 0 : E.saleDate));
  }), b(P(s, g.costAnalysis), "@ValueIndicatedByCostApproachAmount", (Zt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Zt.costApproachValue), b(
    P(s, g.incomeAnalysis),
    "@ValueIndicatedByIncomeApproachAmount",
    (Qt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Qt.incomeApproachValue
  ), b(P(s, g.valuation), "@PropertyAppraisedValueAmount", (Jt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Jt.indicatedValue), p(P(s, g.valuation), "@AppraisalEffectiveDate", (Kt = e == null ? void 0 : e.metadata) == null ? void 0 : Kt.effectiveDate), p(P(s, g.reconciliation), "@_SummaryComment", (en = e == null ? void 0 : e.reconciliation) == null ? void 0 : en.finalComments);
  const z = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).find(
    (E) => (E == null ? void 0 : E.title) === i.addendumType
  ), d = Ss(e, i), a = d.map((E) => vn(E.entries)).filter(Boolean).join(`
`), I = [(z == null ? void 0 : z.text) || "", a].filter(Boolean);
  if (I.length)
    if (t.spilloverToAddendum !== !1) {
      const E = P(s, g.propertyAnalysis);
      E.attrs._Type = i.addendumType, E.attrs._Comment = I.join(`
`);
      for (const $ of d)
        Vn(r, {
          sourcePaths: $.sourcePaths,
          targetPath: i.addendumCommentPath,
          strategy: "addendum",
          note: $.note
        });
      d.length && Lt(r, `Spilled ${d.length} field group(s) into the 1004 Additional Features comment.`);
    } else
      for (const E of d)
        for (const $ of E.entries)
          Yt(r, {
            sourcePath: $.path,
            reason: "No UAD 2.6 representation and spillover disabled",
            value: $.value
          });
  let v = 0;
  for (const E of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    (E == null ? void 0 : E.format) !== "2.6" || !E.path || p(s, E.path, E.value) && (v += 1);
  v && Lt(r, `Restored ${v} unmapped 2.6 field(s) at their original paths.`);
  const U = Array.isArray(t.attachments) ? t.attachments : [];
  U.forEach((E, $) => {
    if (!(E != null && E.placeholder)) return;
    const K = P(
      s,
      $ === 0 ? "REPORT/EMBEDDED_FILE/DOCUMENT" : `REPORT/EMBEDDED_FILE/DOCUMENT[${$}]`
    );
    E.mimeType && (K.attrs.MIMETypeIdentifier = E.mimeType), K.text = E.placeholder;
  }), (nn = (tn = e == null ? void 0 : e.subject) == null ? void 0 : tn.address) != null && nn.street || yt(r, { targetPath: "subject.address.street" }), (((rn = e == null ? void 0 : e.reconciliation) == null ? void 0 : rn.indicatedValue) === null || ((sn = e == null ? void 0 : e.reconciliation) == null ? void 0 : sn.indicatedValue) === void 0) && yt(r, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const re = jn(bn(s), U);
  return xn(r), n.info(`UAD 2.6 composed: ${r.message}`), r.combined.length && n.debug(`spilled: ${r.combined.map((E) => E.sourcePaths.join(", ")).join(" | ")}`), { xml: re, report: r };
}
function Nt(e) {
  if (Array.isArray(e)) return e.map(Nt);
  if (e !== null && typeof e == "object") {
    const t = {};
    for (const [n, r] of Object.entries(e)) t[n] = Nt(r);
    return t;
  }
  return e;
}
function Pt(e) {
  return e !== null && typeof e == "object" && !Array.isArray(e);
}
function Ht(e, t) {
  if (!Pt(t)) return t === void 0 ? Nt(e) : t;
  const n = Pt(e) ? Nt(e) : {};
  for (const [r, i] of Object.entries(t))
    n[r] = Pt(i) && Pt(n[r]) ? Ht(n[r], i) : Nt(i);
  return n;
}
function Rs() {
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
function Ps() {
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
  return Ht(Ps(), e);
}
function zn(e = {}) {
  return Ht(Rs(), e);
}
const Cs = /^([^[\]]+)(?:\[(\d+)\])?$/;
function _s(e, t) {
  if (!e || !e.children) return null;
  const n = Cs.exec(t);
  if (!n) return null;
  const r = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((i) => i.name === n[1])[r] || null;
}
function V(e, t, n, r) {
  const { segments: i, attribute: s } = Gt(t);
  let c = e;
  const u = [];
  for (const o of i) {
    if (c = _s(c, o), !c) return "";
    u.push(c);
  }
  if (s) {
    for (const f of u.slice(0, -1)) n.add(f);
    const o = r.get(c) || /* @__PURE__ */ new Set();
    return o.add(s), r.set(c, o), j(c, s);
  }
  for (const o of u) n.add(o);
  return Mt(c);
}
function D(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function ys(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function Oe(e, t, n, r) {
  for (const i of t) {
    const s = V(e, i, n, r);
    if (s) return s;
  }
  return "";
}
function Ls(e, t = {}) {
  const n = Pe("parse", t), { xml: r, attachments: i } = Fn(e, t), { root: s } = Dn(r);
  if (s.name !== "VALUATION_RESPONSE")
    throw new Error(`uad.js: expected a UAD 2.6 VALUATION_RESPONSE root, found <${s.name}>.`);
  const c = Ut({ sourceFormat: "2.6" }), u = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), f = (d) => V(s, d, u, o), m = f(`${g.report}@AppraisalFormType`), h = gs(m) || Dt[1004], T = zn({ metadata: { sourceFormat: "2.6", formType: h.formType } });
  m && m !== h.formTypeCode && (T.metadata.sourceFormCode = m, c.notes.push(`Source declares AppraisalFormType "${m}"; parsed with the ${h.formType} adapter.`)), f("REPORT/FORM@AppraisalReportContentName"), T.metadata.appraisalId = f(`${g.report}@AppraiserAdditionalFileIdentifier`), T.metadata.reportDate = f(`${g.report}@AppraiserReportSignedDate`), T.metadata.effectiveDate = f(`${g.valuation}@AppraisalEffectiveDate`), T.assignment.lenderName = f(`${g.lender}@_UnparsedName`), T.assignment.lenderAddress = f(`${g.lender}@AppraisalFormsUnparsedAddress`), T.assignment.amcName = f(`${g.amc}@GSEManagementCompanyName`), T.assignment.appraiser.name = f(`${g.appraiser}@_Name`), T.assignment.appraiser.licenseId = f(`${g.appraiserLicense}@_Identifier`), T.assignment.appraiser.licenseType = f(`${g.appraiserLicense}@_Type`), T.assignment.appraiser.state = f(`${g.appraiserLicense}@_State`);
  const _ = f(`${g.borrowerName}@GSEBorrowerName`);
  _ && T.assignment.borrowerNames.push(_), T.subject.address.street = f(`${g.property}@_StreetAddress`), T.subject.address.unit = f(`${g.property}@_StreetAddress2`), T.subject.address.city = f(`${g.property}@_City`), T.subject.address.state = f(`${g.property}@_State`), T.subject.address.zip = f(`${g.property}@_PostalCode`), T.subject.address.county = f(`${g.property}@_County`), f(`${g.legalDescription}@_Type`), f(`${g.legalDescription}@_TypeOtherDescription`), T.subject.legalDescription = f(`${g.legalDescription}@_TextDescription`), T.subject.parcelId = f(`${g.parcel}@GSEAssessorsParcelIdentifier`);
  const R = f(`${Vt}@GSE_PropertyType`), F = h.propertyTypeMap26 || Hn;
  T.subject.propertyType = F[R] || R, !T.subject.propertyType && f(`${Vt}@GSE_PUDIndicator`) === "Y" && (T.subject.propertyType = "PUD");
  const O = Y(Y(s, "PROPERTY"), "PROJECT");
  O && (T.subject.condo.projectName = V(O, "@_Name", u, o), T.subject.condo.hoaDues = D(
    V(O, "@_HomeownersAssociationDuesAmount", u, o)
  ), T.subject.condo.hoaPeriod = V(O, "@_HomeownersAssociationDuesPeriodType", u, o), T.subject.condo.unitsInProject = D(
    V(O, "@_ProjectDwellingUnitCount", u, o)
  ), T.subject.condo.projectPhase = V(O, "@_ProjectPhaseIdentifier", u, o)), T.assignment.contract.salePrice = D(f(`${g.salesContract}@_Amount`)), T.assignment.contract.contractDate = f(`${g.salesContract}@_Date`), T.assignment.contract.isArmLength = ys(f(`${g.salesContract}@_ArmsLengthIndicator`)), T.site.areaDescription = f(`${g.site}@_AreaDescription`), T.site.areaSqFt = D(T.site.areaDescription), T.site.zoningCode = f(`${g.site}@_ZoningClassificationIdentifier`), T.site.zoningCompliance = f(`${g.site}@_ZoningComplianceType`), T.neighborhood.name = f(`${g.neighborhood}@_Name`), T.neighborhood.locationType = f(`${g.neighborhood}@PropertyNeighborhoodLocationType`), T.neighborhood.builtUp = Es[f(`${g.neighborhood}@_BuiltupRangeType`)] || "", T.neighborhood.propertyValuesTrend = f(`${g.neighborhood}@_PropertyValueTrendType`);
  const S = Y(Y(s, "PROPERTY"), "STRUCTURE"), w = Ct(s, "COMPARABLE_SALE").find(
    (d) => j(d, "PropertySequenceIdentifier") === "0"
  );
  w && u.add(w);
  const C = [
    `${ie}@GSEOverallConditionType`,
    "COMPARISON_DETAIL@GSEOverallConditionType"
  ], X = [
    `${ie}@GSEQualityOfConstructionRatingType`,
    "COMPARISON_DETAIL@GSEQualityOfConstructionRatingType"
  ], Q = w ? Oe(w, C, u, o) : "", te = w ? Oe(w, X, u, o) : "";
  T.improvements.overallQuality = te, T.improvements.overallCondition = Q, T.improvements.structures.push({
    structureType: "PrimaryDwelling",
    yearBuilt: D(V(S, "@PropertyStructureBuiltYear", u, o)),
    glaSqFt: D(V(S, "@GrossLivingAreaSquareFeetCount", u, o)),
    totalRooms: D(V(S, "@TotalRoomCount", u, o)),
    bedrooms: D(V(S, "@TotalBedroomCount", u, o)),
    bathrooms: as(V(S, "@TotalBathroomCount", u, o)),
    conditionRating: Q,
    qualityRating: te,
    defects: []
  });
  for (const d of Ct(s, "COMPARABLE_SALE")) {
    const a = j(d, "PropertySequenceIdentifier");
    if (!a || a === "0") continue;
    const I = Y(d, "ADDRESS");
    I && u.add(I);
    const v = D(
      V(d, `${ie}@GSEFullBathroomCount`, u, o)
    ), U = D(
      V(d, `${ie}@GSEHalfBathroomCount`, u, o)
    );
    T.salesComparison.comparables.push(qn({
      index: Number(a),
      address: {
        street: j(I, "_StreetAddress"),
        city: j(I, "_City"),
        state: j(I, "_State"),
        zip: j(I, "_PostalCode")
      },
      salePrice: D(j(d, "PropertySalesAmount")),
      saleDate: ms(
        Oe(
          d,
          [
            "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription",
            "COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription"
          ],
          u,
          o
        )
      ),
      glaSqFt: D(V(d, "STRUCTURE@GrossLivingAreaSquareFeetCount", u, o)),
      condition: Oe(d, C, u, o),
      quality: Oe(d, X, u, o),
      netAdjustment: D(j(d, "SalePriceTotalAdjustmentAmount")),
      adjustedSalePrice: D(j(d, "AdjustedSalesPriceAmount")),
      saleType: V(d, `${ie}@GSESaleType`, u, o),
      bedrooms: D(
        V(d, `${ie}@GSEBedroomCount`, u, o)
      ),
      bathrooms: v === null && U === null ? null : (v || 0) + (U || 0) * 0.5,
      yearBuilt: D(
        V(d, `${ie}@GSEYearBuilt`, u, o)
      ),
      lotSizeSqFt: D(
        V(d, `${ie}@GSELotSizeArea`, u, o)
      ),
      garageSpaces: D(
        V(d, `${ie}@GSEGarageCarportCount`, u, o)
      ),
      basementFinishedSqFt: D(
        V(d, `${ie}@GSEBasementFinishedArea`, u, o)
      ),
      view: V(d, `${Bn}@GSEViewType`, u, o),
      location: V(d, `${Gn}@GSELocationType`, u, o),
      proximityMiles: null,
      weight: ""
    })), u.add(d);
  }
  T.reconciliation.salesComparisonValue = D(
    f(`${g.salesComparison}@ValueIndicatedBySalesComparisonApproachAmount`)
  ), T.reconciliation.costApproachValue = D(
    f(`${g.costAnalysis}@ValueIndicatedByCostApproachAmount`)
  ), T.reconciliation.incomeApproachValue = D(
    f(`${g.incomeAnalysis}@ValueIndicatedByIncomeApproachAmount`)
  ), T.reconciliation.indicatedValue = D(f(`${g.valuation}@PropertyAppraisedValueAmount`)), T.reconciliation.finalComments = Oe(
    s,
    [`${g.reconciliation}@_SummaryComment`],
    u,
    o
  ), f("PROPERTY/PROPERTY_ANALYSIS@_Type");
  const z = f(h.addendumCommentPath);
  if (z && T.addenda.push({ title: h.addendumType, text: z }), h.formType === "1025") {
    T.subject.unitCount = D(f("PROPERTY@_UnitCount"));
    for (const d of Ct(s, "RENT_SCHEDULE_UNIT")) {
      const a = j(d, "_UnitIdentifier"), I = D(j(d, "_MonthlyRentAmount")), v = j(d, "_LeaseTerm");
      (a || I !== null || v) && T.subject.rentSchedule.push({ unit: a, monthlyRent: I, leaseTerm: v }), u.add(d);
    }
  }
  if (h.formType === "1004C") {
    const d = Y(Y(s, "PROPERTY"), "MANUFACTURED_HOME");
    d && (T.subject.manufactured.hudTag = j(d, "_HUDTagIdentifier"), T.subject.manufactured.serialNumber = j(d, "_SerialNumber"), T.subject.manufactured.titleNumber = j(d, "_TitleNumber"), T.subject.manufactured.foundationType = j(d, "_FoundationType"), u.add(d));
  }
  if (h.formType === "1004MC") {
    const d = Y(Y(Y(s, "PROPERTY"), "NEIGHBORHOOD"), "MARKET_CONDITIONS");
    d && (T.neighborhood.marketTrend.months = D(j(d, "_Months")), T.neighborhood.marketTrend.medianSalePrice = D(j(d, "_MedianSalePriceAmount")), T.neighborhood.marketTrend.daysOnMarket = D(j(d, "_DaysOnMarketCount")), T.neighborhood.marketTrend.supplyMonths = D(j(d, "_SupplyMonthsCount")), u.add(d));
  }
  return T.unmappedFields = $n(s, u, {
    format: "2.6",
    consumedAttributes: o,
    excludeAttribute: (d) => d === "xmlns" || d.startsWith("xmlns:") || d.startsWith("xlink:")
  }), c.notes.push(
    "UAD 2.6 Form 1004 v1.0 maps the primary grid columns. Comparable rows are taken as fully mapped, so other grid columns are not carried into the model."
  ), c.formType = T.metadata.formType, c.message = `Parsed UAD 2.6 (${T.metadata.formType}): ${T.improvements.structures.length} structure(s), ${T.salesComparison.comparables.length} comparable(s), ${T.unmappedFields.length} unmapped field(s), ${i.length} attachment(s).`, n.info(c.message), T.unmappedFields.length && n.debug(`unmapped paths: ${T.unmappedFields.map((d) => d.path).join(", ")}`), {
    sourceFormat: "2.6",
    formType: T.metadata.formType,
    data: T,
    attachments: i,
    report: c
  };
}
const Ms = /^([^[\]]+)(?:\[(\d+)\])?$/, Us = "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/VALUATION/VALUATION_RESPONSE/VALUATION_ANALYSES/VALUATION_ANALYSIS";
function Ds(e, t) {
  if (!e || !e.children) return null;
  const n = Ms.exec(t);
  if (!n) return null;
  const r = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((i) => i.name === n[1])[r] || null;
}
function A(e, t, n) {
  const { segments: r, attribute: i } = Gt(t);
  let s = e;
  const c = [];
  for (const u of r) {
    if (s = Ds(s, u), !s) return "";
    c.push(s);
  }
  for (const u of c) n.add(u);
  return i ? j(s, i) : Mt(s);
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
function ws(e) {
  return e === "xmlns" || e.startsWith("xmlns:") || e.startsWith("xlink:") || e.startsWith("gse:") || e === "MISMOReferenceModelIdentifier";
}
function It(e, t) {
  return St(e, (r) => r.name === "PARTY").find(
    (r) => St(r, (i) => i.name === "ROLE_DETAIL").some(
      (i) => k(i, "PartyRoleType") === t
    )
  ) || null;
}
function Ft(e) {
  if (!e) return "";
  const t = oe(e, "NAME");
  if (!t) return "";
  const n = k(t, "FullName");
  return n || [k(t, "FirstName"), k(t, "MiddleName"), k(t, "LastName")].filter(Boolean).join(" ").trim();
}
function bs(e, t = {}) {
  const n = Pe("parse", t), { xml: r, attachments: i } = Fn(e, t), { root: s } = Dn(r), c = Ut({ sourceFormat: "3.6" }), u = zn(), o = /* @__PURE__ */ new Set(), f = oe(s, "VALUATION_ANALYSIS") || s, m = oe(s, "DEAL") || s;
  u.metadata.sourceFormat = "3.6", u.metadata.formType = "URAR";
  const h = k(
    Y(Y(f, "VALUATION_REPORT"), "VALUATION_REPORT_DETAIL"),
    "ValuationReportContentIdentifier"
  ), T = oe(s, "DOCUMENT_CLASS"), _ = T ? k(T, "DocumentType") : "", R = {
    AppraisalReport: "URAR",
    ValuationUpdate: "AppraisalUpdate",
    ValuationCompletion: "CompletionReport"
  };
  R[_] && (u.metadata.formType = R[_]), u.metadata.formType !== "URAR" ? c.notes.push(
    `Source document type is "${_}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
  ) : h && !/URAR/i.test(h) && c.notes.push(
    `Source report content is "${h}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
  ), u.metadata.appraisalId = A(f, "VALUATION_REPORT/VALUATION_REPORT_DETAIL/AppraiserFileIdentifier", o), u.metadata.effectiveDate = A(
    f,
    "VALUATION_REPORT/VALUATION_RECONCILIATION/VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/AppraisalReportEffectiveDate",
    o
  ), u.metadata.reportDate = A(
    s,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    o
  );
  const F = It(m, "Lender");
  if (F) {
    u.assignment.lenderName = k(oe(F, "LEGAL_ENTITY_DETAIL"), "FullName");
    const d = oe(F, "ADDRESS");
    u.assignment.lenderAddress = d ? [
      k(d, "AddressLineText"),
      k(d, "CityName"),
      k(d, "StateCode"),
      k(d, "PostalCode")
    ].filter(Boolean).join(", ") : "";
  }
  const O = It(m, "ManagementCompany") || It(m, "AppraisalManagementCompany");
  O && (u.assignment.amcName = k(oe(O, "LEGAL_ENTITY_DETAIL"), "FullName") || Ft(O));
  const S = It(m, "Appraiser");
  if (S) {
    u.assignment.appraiser.name = Ft(S);
    const d = oe(S, "LICENSE_DETAIL");
    d && (u.assignment.appraiser.licenseId = k(d, "LicenseIdentifier"), u.assignment.appraiser.state = k(d, "LicenseIssuingAuthorityStateCode")), u.assignment.appraiser.licenseType = k(oe(S, "APPRAISER_LICENSE"), "AppraiserLicenseType"), u.assignment.appraiser.companyName = k(oe(S, "APPRAISER_DETAIL"), "AppraiserCompanyName");
  }
  for (const d of ["Borrower", "CoBorrower"]) {
    const a = Ft(It(m, d));
    a && u.assignment.borrowerNames.push(a);
  }
  const w = Rt(Y(f, "PROPERTIES"), "PROPERTY"), C = w.find((d) => j(d, "ValuationUseType") === "SubjectProperty") || w[0] || null, X = w.filter((d) => j(d, "ValuationUseType") === "SalesComparable");
  if (!C)
    c.missing.push({ targetPath: "PROPERTIES/PROPERTY[SubjectProperty]", severity: "error" });
  else {
    if (o.add(C), u.subject.address.street = A(C, "ADDRESS/AddressLineText", o), u.subject.address.unit = A(C, "ADDRESS/AddressAdditionalLineText", o), u.subject.address.city = A(C, "ADDRESS/CityName", o), u.subject.address.state = A(C, "ADDRESS/StateCode", o), u.subject.address.zip = A(C, "ADDRESS/PostalCode", o), u.subject.address.county = A(C, "ADDRESS/CountyName", o), u.subject.legalDescription = A(C, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", o), u.subject.parcelId = A(C, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION/ParcelIdentifier", o) || A(C, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION[1]/ParcelIdentifier", o), u.subject.propertyType = A(C, "PROPERTY_DETAIL/PropertyType", o), u.subject.unitCount = M(A(C, "PROPERTY_DETAIL/PropertyUnitCount", o)), u.subject.unitCount === null) {
      const U = oe(C, "PROPERTY_UNITS"), re = U ? Rt(U, "PROPERTY_UNIT") : [];
      re.length > 1 && (u.subject.unitCount = re.length);
    }
    const d = Y(C, "PROJECT");
    d && (u.subject.propertyType || (u.subject.propertyType = "Condo"), u.subject.condo.projectName = A(d, "PROJECT_DETAIL/ProjectName", o), u.subject.condo.unitsInProject = M(A(d, "PROJECT_DETAIL/ProjectDwellingUnitCount", o)), u.subject.condo.hoaDues = M(A(d, "PROJECT_DETAIL/HomeownersAssociationDuesAmount", o)), u.subject.condo.hoaPeriod = A(d, "PROJECT_DETAIL/HomeownersAssociationDuesPeriodType", o), u.subject.condo.projectPhase = A(d, "PROJECT_DETAIL/ProjectPhaseIdentifier", o));
    const a = Y(C, "SITE");
    u.site.areaSqFt = M(A(a, "SITE_SIZE_LAYOUT/LotSizeAreaMeasure", o)), u.site.zoningCode = A(a, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", o), u.site.zoningCompliance = A(a, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", o);
    const I = Y(C, "NEIGHBORHOOD");
    u.neighborhood.name = A(I, "NEIGHBORHOOD_DETAIL/NeighborhoodName", o), u.neighborhood.locationType = A(I, "NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", o) || A(I, "NEIGHBORHOOD_DETAIL/NeighborhoodLocationType", o), u.neighborhood.builtUp = A(I, "NEIGHBORHOOD_DETAIL/BuiltUpRangeType", o), u.neighborhood.propertyValuesTrend = A(I, "NEIGHBORHOOD_DETAIL/PropertyValueTrendType", o), u.improvements.overallQuality = A(C, "PROPERTY_DETAIL/OverallQualityRatingCode", o), u.improvements.overallCondition = A(C, "PROPERTY_DETAIL/OverallConditionRatingCode", o);
    for (const U of Rt(Y(C, "IMPROVEMENTS"), "IMPROVEMENT")) {
      const re = bt(A(U, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/AccessoryDwellingUnitIndicator", o)) === !0, ue = A(U, "IMPROVEMENT_DETAIL/ImprovementType", o), Te = M(A(U, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount", o)), Ee = M(A(U, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount", o));
      if (u.improvements.structures.push({
        structureType: re ? "ADU" : ue === "Dwelling" ? "PrimaryDwelling" : ue || "PrimaryDwelling",
        yearBuilt: M(A(U, "IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", o)),
        glaSqFt: M(
          A(U, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", o)
        ),
        totalRooms: M(A(U, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/RoomCount", o)),
        bedrooms: M(A(U, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount", o)),
        bathrooms: Te === null && Ee === null ? null : (Te || 0) + (Ee || 0) * 0.5,
        conditionRating: A(U, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", o),
        qualityRating: A(U, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", o),
        defects: []
      }), u.improvements.structures.length === 1) {
        const le = Y(U, "MANUFACTURED_HOME");
        le && (u.subject.propertyType || (u.subject.propertyType = "ManufacturedHome"), u.subject.manufactured.hudTag = A(
          le,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeHUDTagIdentifier",
          o
        ), u.subject.manufactured.serialNumber = A(
          le,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeSerialNumberIdentifier",
          o
        ), u.subject.manufactured.titleNumber = A(
          le,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeTitleIdentifier",
          o
        ), u.subject.manufactured.foundationType = A(
          le,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeFoundationType",
          o
        ));
        for (const pe of Rt(Y(U, "PROPERTY_UNITS"), "PROPERTY_UNIT")) {
          const de = M(A(pe, "PROPERTY_UNIT_DETAIL/MonthlyRentAmount", o)), ae = A(pe, "PROPERTY_UNIT_DETAIL/LeaseTerm", o), he = A(pe, "PROPERTY_UNIT_DETAIL/UnitIdentifier", o);
          (de !== null || ae || he) && u.subject.rentSchedule.push({ unit: he, monthlyRent: de, leaseTerm: ae });
        }
      }
    }
    const v = u.improvements.structures[0];
    for (const U of St(Y(C, "PROPERTY_DEFECT"), (re) => re.name === "DEFECT")) {
      const re = bt(A(U, "DEFECT_DETAIL/DefectItemAffectsSoundnessStructuralIntegrityIndicator", o)), ue = {
        component: A(U, "DEFECT_DETAIL/DefectComponentLabelType", o),
        severity: re === !0 ? "Structural" : "Cosmetic",
        description: A(U, "DEFECT_DETAIL/DefectItemDescription", o),
        costToRepair: M(A(U, "DEFECT_DETAIL/DefectItemEstimatedCostToRepairAmount", o))
      };
      v ? v.defects.push(ue) : u.improvements.structures.push({ structureType: "PrimaryDwelling", defects: [ue] });
    }
    u.assignment.contract.salePrice = M(
      A(C, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractAmount", o)
    ), u.assignment.contract.contractDate = A(
      C,
      "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractDate",
      o
    ), u.assignment.contract.isArmLength = bt(
      A(C, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/ArmsLengthIndicator", o)
    ), u.assignment.contract.concessionAmount = M(
      A(C, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/TotalSalesConcessionAmount", o)
    );
  }
  X.forEach((d, a) => {
    o.add(d);
    const I = M(
      A(d, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount", o)
    ), v = M(
      A(d, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount", o)
    );
    u.salesComparison.comparables.push(qn({
      index: M(A(d, "COMPARABLE/COMPARABLE_DETAIL/PropertyOrdinalNumber", o)) ?? a + 1,
      address: {
        street: A(d, "ADDRESS/AddressLineText", o),
        city: A(d, "ADDRESS/CityName", o),
        state: A(d, "ADDRESS/StateCode", o),
        zip: A(d, "ADDRESS/PostalCode", o)
      },
      salePrice: M(
        A(d, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionAmount", o)
      ),
      saleDate: A(d, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferDate", o),
      saleType: A(d, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionType", o),
      glaSqFt: M(
        A(d, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", o)
      ),
      bedrooms: M(A(d, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount", o)),
      bathrooms: I === null && v === null ? null : (I || 0) + (v || 0) * 0.5,
      yearBuilt: M(
        A(d, "IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", o)
      ),
      lotSizeSqFt: M(A(d, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", o)),
      garageSpaces: M(
        A(d, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/GarageCarportCount", o)
      ),
      basementFinishedSqFt: M(
        A(d, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure", o)
      ),
      view: A(d, "SITE/SITE_VIEWS/SITE_VIEW/ViewType", o),
      location: A(d, "COMPARABLE/COMPARABLE_DETAIL/PropertyLocationType", o),
      condition: A(d, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", o),
      quality: A(d, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", o),
      netAdjustment: M(A(d, "COMPARABLE/COMPARABLE_DETAIL/SalePriceNetTotalAdjustmentAmount", o)),
      adjustedSalePrice: M(A(d, "COMPARABLE/COMPARABLE_DETAIL/AdjustedSalesPriceAmount", o)),
      proximityMiles: M(
        A(d, "COMPARABLE/COMPARABLE_DETAIL/ProximityToSubjectDistanceLinearMeasure", o)
      ),
      weight: A(d, "COMPARABLE/COMPARABLE_DETAIL/ComparableWeightType", o)
    }));
  });
  const Q = Y(f, "VALUATION_REPORT"), te = Y(Q, "APPROACH_TO_VALUE");
  u.salesComparison.comments = A(
    te,
    "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/SalesComparisonCommentDescription",
    o
  ), u.reconciliation.salesComparisonValue = M(
    A(te, "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/ValueIndicatedBySalesComparisonAmount", o)
  ), u.reconciliation.costApproachValue = M(
    A(te, "COST_APPROACH/COST_APPROACH_DETAIL/ValueIndicatedByCostApproachAmount", o)
  ), u.reconciliation.incomeApproachValue = M(
    A(te, "INCOME_APPROACH/INCOME_APPROACH_DETAIL/ValueIndicatedByIncomeApproachAmount", o)
  );
  const z = Y(Q, "VALUATION_RECONCILIATION");
  u.reconciliation.indicatedValue = M(
    A(z, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/OpinionOfValueAmount", o)
  ), u.reconciliation.asIsCondition = A(
    z,
    "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/PropertyAsIsConditionRatingCode",
    o
  ), u.reconciliation.finalComments = A(
    z,
    "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription",
    o
  );
  for (const d of St(Q, (a) => a.name === "VALUATION_COMMENTARY")) {
    o.add(d);
    const a = k(d, "ValuationAnalysisCategoryType") || "General Addendum", I = k(d, "ValuationCommentText");
    I && u.addenda.push({ title: a, text: I });
  }
  return u.unmappedFields = $n(f, o, {
    format: "3.6",
    excludeAttribute: ws
  }), c.formType = u.metadata.formType, c.message = `Parsed UAD 3.6 (${u.metadata.formType}): ${u.improvements.structures.length} structure(s), ${u.salesComparison.comparables.length} comparable(s), ${u.unmappedFields.length} unmapped field(s), ${i.length} attachment(s).`, n.info(c.message), u.unmappedFields.length && n.debug(`unmapped paths: ${u.unmappedFields.map((d) => d.path).join(", ")}`), {
    sourceFormat: "3.6",
    formType: u.metadata.formType,
    data: u,
    attachments: i,
    report: c
  };
}
const Fs = "http://www.mismo.org/residential/2009/schemas", $s = "http://www.w3.org/1999/xlink", js = "http://www.datamodelextension.org", Ys = "3.6.0366";
function Vs() {
  return se("MESSAGE", {
    "xmlns:xlink": $s,
    xmlns: Fs,
    "xmlns:gse": js,
    MISMOReferenceModelIdentifier: Ys
  });
}
function y(e, t) {
  const n = t.split("/");
  let r = e;
  for (const i of n) {
    const s = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(i);
    if (!s) return r;
    const c = s[2] === void 0 ? 0 : Number(s[2]), u = r.children.filter((o) => o.name === s[1]);
    for (; u.length <= c; ) {
      const o = se(s[1]);
      r.children.push(o), u.push(o);
    }
    r = u[c];
  }
  return r;
}
function B(e, t, n) {
  n == null || n === "" || p(e, t, String(n));
}
function xs(e, t, n) {
  const r = y(e, t);
  for (const [i, s] of Object.entries(n))
    s != null && s !== "" && (r.attrs[i] = String(s));
  return r;
}
function vs(e, t = {}) {
  var a, I, v, U, re, ue, Te, Ee, le, pe, de, ae, he, Ce, _e, ye, Le, Me, Ue, De, we, be, Fe, $e, je, Ye, Ve, xe, ve, Be, Ge, He, ke, Xe, qe, ze, We, Ze, Qe, Je, Ke, et, tt, nt, rt, st, ot, it, ut, lt, ct, ft, pt, Tt, Et, dt, at, ht, At;
  const n = Pe("compose", t), r = Ut({ sourceFormat: ((a = e == null ? void 0 : e.metadata) == null ? void 0 : a.sourceFormat) || "3.6", targetFormat: "3.6" });
  r.formType = t.formType || ((I = e == null ? void 0 : e.metadata) == null ? void 0 : I.formType) || "URAR";
  const i = Vs(), s = y(i, Us), c = xs(s, "PROPERTIES/PROPERTY", { ValuationUseType: "SubjectProperty" });
  if (p(c, "ADDRESS/AddressLineText", (U = (v = e == null ? void 0 : e.subject) == null ? void 0 : v.address) == null ? void 0 : U.street), p(c, "ADDRESS/AddressAdditionalLineText", (ue = (re = e == null ? void 0 : e.subject) == null ? void 0 : re.address) == null ? void 0 : ue.unit), p(c, "ADDRESS/CityName", (Ee = (Te = e == null ? void 0 : e.subject) == null ? void 0 : Te.address) == null ? void 0 : Ee.city), p(c, "ADDRESS/StateCode", (pe = (le = e == null ? void 0 : e.subject) == null ? void 0 : le.address) == null ? void 0 : pe.state), p(c, "ADDRESS/PostalCode", (ae = (de = e == null ? void 0 : e.subject) == null ? void 0 : de.address) == null ? void 0 : ae.zip), p(c, "ADDRESS/CountyName", (Ce = (he = e == null ? void 0 : e.subject) == null ? void 0 : he.address) == null ? void 0 : Ce.county), p(c, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", (_e = e == null ? void 0 : e.subject) == null ? void 0 : _e.legalDescription), (ye = e == null ? void 0 : e.subject) != null && ye.parcelId) {
    const l = y(c, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION");
    l.attrs.ParcelIdentificationType = "AssessorUnformattedIdentifier", p(l, "ParcelIdentifier", e.subject.parcelId);
  }
  p(c, "PROPERTY_DETAIL/PropertyType", (Le = e == null ? void 0 : e.subject) == null ? void 0 : Le.propertyType), B(c, "PROPERTY_DETAIL/PropertyUnitCount", (Me = e == null ? void 0 : e.subject) == null ? void 0 : Me.unitCount);
  const u = ((Ue = e == null ? void 0 : e.subject) == null ? void 0 : Ue.condo) || {};
  if ([u.projectName, u.hoaDues, u.hoaPeriod, u.unitsInProject, u.projectPhase].some(
    (l) => l != null && l !== ""
  )) {
    const l = y(c, "PROJECT/PROJECT_DETAIL");
    p(l, "ProjectName", u.projectName), B(l, "ProjectDwellingUnitCount", u.unitsInProject), B(l, "HomeownersAssociationDuesAmount", u.hoaDues), p(l, "HomeownersAssociationDuesPeriodType", u.hoaPeriod), p(l, "ProjectPhaseIdentifier", u.projectPhase);
  }
  B(c, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", (De = e == null ? void 0 : e.site) == null ? void 0 : De.areaSqFt), p(c, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", (we = e == null ? void 0 : e.site) == null ? void 0 : we.zoningCode), p(c, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", (be = e == null ? void 0 : e.site) == null ? void 0 : be.zoningCompliance), p(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/NeighborhoodName", (Fe = e == null ? void 0 : e.neighborhood) == null ? void 0 : Fe.name), p(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", ($e = e == null ? void 0 : e.neighborhood) == null ? void 0 : $e.locationType), p(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/BuiltUpRangeType", (je = e == null ? void 0 : e.neighborhood) == null ? void 0 : je.builtUp), p(
    c,
    "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyValueTrendType",
    (Ye = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ye.propertyValuesTrend
  ), p(c, "PROPERTY_DETAIL/OverallQualityRatingCode", (Ve = e == null ? void 0 : e.improvements) == null ? void 0 : Ve.overallQuality), p(c, "PROPERTY_DETAIL/OverallConditionRatingCode", (xe = e == null ? void 0 : e.improvements) == null ? void 0 : xe.overallCondition);
  const f = Array.isArray((ve = e == null ? void 0 : e.improvements) == null ? void 0 : ve.structures) ? e.improvements.structures : [];
  if (f.forEach((l, L) => {
    var ce;
    const N = y(c, `IMPROVEMENTS/IMPROVEMENT[${L}]`), x = y(N, "PROPERTY_UNITS/PROPERTY_UNIT"), q = y(x, "PROPERTY_UNIT_DETAIL"), J = (l == null ? void 0 : l.structureType) === "ADU";
    if (p(
      y(N, "IMPROVEMENT_DETAIL"),
      "ImprovementType",
      J || (l == null ? void 0 : l.structureType) === "PrimaryDwelling" ? "Dwelling" : l == null ? void 0 : l.structureType
    ), p(y(N, "IMPROVEMENT_DETAIL"), "PropertyStructureBuiltYear", l == null ? void 0 : l.yearBuilt), B(x, "PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", l == null ? void 0 : l.glaSqFt), p(q, "AccessoryDwellingUnitIndicator", String(J)), p(q, "BedroomCount", l == null ? void 0 : l.bedrooms), p(q, "RoomCount", l == null ? void 0 : l.totalRooms), p(q, "InteriorConditionRatingCode", l == null ? void 0 : l.conditionRating), p(q, "InteriorQualityRatingCode", l == null ? void 0 : l.qualityRating), (l == null ? void 0 : l.bathrooms) !== null && (l == null ? void 0 : l.bathrooms) !== void 0 && l.bathrooms !== "") {
      const H = Math.floor(Number(l.bathrooms)), W = Number(l.bathrooms) - H >= 0.5 ? 1 : 0;
      p(q, "FullBathroomCount", String(H)), W && p(q, "HalfBathroomCount", String(W));
    }
    if (L === 0) {
      const H = ((ce = e == null ? void 0 : e.subject) == null ? void 0 : ce.manufactured) || {};
      if ([
        H.hudTag,
        H.serialNumber,
        H.titleNumber,
        H.foundationType
      ].some((Z) => Z != null && Z !== "")) {
        const Z = y(N, "MANUFACTURED_HOME/MANUFACTURED_HOME_DETAIL");
        p(Z, "ManufacturedHomeHUDTagIdentifier", H.hudTag), p(Z, "ManufacturedHomeSerialNumberIdentifier", H.serialNumber), p(Z, "ManufacturedHomeTitleIdentifier", H.titleNumber), p(Z, "ManufacturedHomeFoundationType", H.foundationType);
      }
    }
  }), (Array.isArray((Be = e == null ? void 0 : e.subject) == null ? void 0 : Be.rentSchedule) ? e.subject.rentSchedule : []).forEach((l, L) => {
    const N = y(
      c,
      `IMPROVEMENTS/IMPROVEMENT[0]/PROPERTY_UNITS/PROPERTY_UNIT[${L}]/PROPERTY_UNIT_DETAIL`
    );
    p(N, "UnitIdentifier", l == null ? void 0 : l.unit), B(N, "MonthlyRentAmount", l == null ? void 0 : l.monthlyRent), p(N, "LeaseTerm", l == null ? void 0 : l.leaseTerm);
  }), (((Ge = f[0]) == null ? void 0 : Ge.defects) || []).forEach((l, L) => {
    const N = y(c, `PROPERTY_DEFECT/DEFECTS/DEFECT[${L}]`), x = y(N, "DEFECT_DETAIL");
    p(x, "DefectComponentLabelType", l == null ? void 0 : l.component), p(x, "DefectItemDescription", l == null ? void 0 : l.description), p(x, "DefectItemAffectsSoundnessStructuralIntegrityIndicator", String((l == null ? void 0 : l.severity) === "Structural")), B(x, "DefectItemEstimatedCostToRepairAmount", l == null ? void 0 : l.costToRepair);
  }), ((ke = (He = e == null ? void 0 : e.assignment) == null ? void 0 : He.contract) == null ? void 0 : ke.salePrice) !== null && ((qe = (Xe = e == null ? void 0 : e.assignment) == null ? void 0 : Xe.contract) == null ? void 0 : qe.salePrice) !== void 0) {
    const l = y(c, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL");
    p(l, "SalesContractAmount", e.assignment.contract.salePrice), p(l, "SalesContractDate", e.assignment.contract.contractDate), e.assignment.contract.isArmLength !== null && e.assignment.contract.isArmLength !== void 0 && p(l, "ArmsLengthIndicator", String(e.assignment.contract.isArmLength)), e.assignment.contract.concessionAmount !== null && e.assignment.contract.concessionAmount !== void 0 && p(l, "TotalSalesConcessionAmount", e.assignment.contract.concessionAmount);
  }
  (Array.isArray((ze = e == null ? void 0 : e.salesComparison) == null ? void 0 : ze.comparables) ? e.salesComparison.comparables : []).forEach((l, L) => {
    var ce, H, W, Z;
    const N = y(s, `PROPERTIES/PROPERTY[${L + 1}]`);
    N.attrs.ValuationUseType = "SalesComparable", N.attrs["xlink:label"] = `PROPERTY_SALESCOMP${L + 1}`, p(N, "ADDRESS/AddressLineText", (ce = l == null ? void 0 : l.address) == null ? void 0 : ce.street), p(N, "ADDRESS/CityName", (H = l == null ? void 0 : l.address) == null ? void 0 : H.city), p(N, "ADDRESS/StateCode", (W = l == null ? void 0 : l.address) == null ? void 0 : W.state), p(N, "ADDRESS/PostalCode", (Z = l == null ? void 0 : l.address) == null ? void 0 : Z.zip);
    const x = y(N, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL");
    if (B(
      N,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure",
      l == null ? void 0 : l.glaSqFt
    ), B(
      N,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure",
      l == null ? void 0 : l.basementFinishedSqFt
    ), p(x, "InteriorConditionRatingCode", l == null ? void 0 : l.condition), p(x, "InteriorQualityRatingCode", l == null ? void 0 : l.quality), B(x, "BedroomCount", l == null ? void 0 : l.bedrooms), B(x, "GarageCarportCount", l == null ? void 0 : l.garageSpaces), (l == null ? void 0 : l.bathrooms) !== null && (l == null ? void 0 : l.bathrooms) !== void 0 && l.bathrooms !== "") {
      const ge = Math.floor(Number(l.bathrooms)), Ae = Number(l.bathrooms) - ge >= 0.5 ? 1 : 0;
      p(x, "FullBathroomCount", String(ge)), Ae && p(x, "HalfBathroomCount", String(Ae));
    }
    B(
      N,
      "IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear",
      l == null ? void 0 : l.yearBuilt
    ), B(N, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", l == null ? void 0 : l.lotSizeSqFt), p(N, "SITE/SITE_VIEWS/SITE_VIEW/ViewType", l == null ? void 0 : l.view);
    const q = y(N, "SALES_HISTORIES/SALES_HISTORY");
    p(q, "OwnershipTransferTransactionType", (l == null ? void 0 : l.saleType) || "Sale"), B(q, "OwnershipTransferTransactionAmount", l == null ? void 0 : l.salePrice), p(q, "OwnershipTransferDate", l == null ? void 0 : l.saleDate);
    const J = y(N, "COMPARABLE/COMPARABLE_DETAIL");
    p(J, "PropertyOrdinalNumber", (l == null ? void 0 : l.index) ?? L + 1), B(J, "SalePriceNetTotalAdjustmentAmount", l == null ? void 0 : l.netAdjustment), B(J, "AdjustedSalesPriceAmount", l == null ? void 0 : l.adjustedSalePrice), B(J, "ProximityToSubjectDistanceLinearMeasure", l == null ? void 0 : l.proximityMiles), p(J, "ComparableWeightType", l == null ? void 0 : l.weight), p(J, "PropertyLocationType", l == null ? void 0 : l.location);
  });
  const _ = (l, L) => {
    const N = se("PARTY");
    N.children.push(se("ROLES", {}, "", [se("ROLE", {}, "", [se("ROLE_DETAIL", {}, "", [se("PartyRoleType", {}, l)])])])), L(N), y(i, "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/PARTIES").children.push(N);
  };
  (We = e == null ? void 0 : e.assignment) != null && We.lenderName && _("Lender", (l) => {
    const L = y(l, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL");
    if (p(L, "FullName", e.assignment.lenderName), e.assignment.lenderAddress) {
      const N = y(l, "ADDRESSES/ADDRESS");
      p(N, "AddressLineText", e.assignment.lenderAddress);
    }
  }), (Ze = e == null ? void 0 : e.assignment) != null && Ze.amcName && _("ManagementCompany", (l) => {
    p(y(l, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL"), "FullName", e.assignment.amcName);
  }), ((Je = (Qe = e == null ? void 0 : e.assignment) == null ? void 0 : Qe.appraiser) != null && Je.name || (et = (Ke = e == null ? void 0 : e.assignment) == null ? void 0 : Ke.appraiser) != null && et.licenseId) && _("Appraiser", (l) => {
    var x, q, J, ce, H;
    const L = String(((x = e.assignment.appraiser) == null ? void 0 : x.name) || "").trim();
    if (L) {
      const W = L.split(/\s+/), Z = W.length > 1 ? W[0] : "", ge = W.length > 1 ? W.slice(1).join(" ") : L, Ae = y(l, "INDIVIDUAL/NAME");
      p(Ae, "FirstName", Z), p(Ae, "LastName", ge);
    }
    const N = y(l, "ROLES/ROLE/LICENSES/LICENSE/LICENSE_DETAIL");
    if (p(N, "LicenseIdentifier", (q = e.assignment.appraiser) == null ? void 0 : q.licenseId), p(N, "LicenseIssuingAuthorityStateCode", (J = e.assignment.appraiser) == null ? void 0 : J.state), (ce = e.assignment.appraiser) != null && ce.licenseType) {
      const W = y(l, "ROLES/ROLE/APPRAISER_LICENSE");
      p(W, "AppraiserLicenseType", e.assignment.appraiser.licenseType);
    }
    (H = e.assignment.appraiser) != null && H.companyName && p(y(l, "ROLES/ROLE/APPRAISER/APPRAISER_DETAIL"), "AppraiserCompanyName", e.assignment.appraiser.companyName);
  });
  for (const l of Array.isArray((tt = e == null ? void 0 : e.assignment) == null ? void 0 : tt.borrowerNames) ? e.assignment.borrowerNames : [])
    _("Borrower", (L) => {
      p(y(L, "INDIVIDUAL/NAME"), "FullName", l);
    });
  const R = y(s, "VALUATION_REPORT");
  p(y(R, "VALUATION_REPORT_DETAIL"), "AppraiserFileIdentifier", (nt = e == null ? void 0 : e.metadata) == null ? void 0 : nt.appraisalId);
  const F = y(R, "APPROACH_TO_VALUE/SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL");
  p(F, "SalesComparisonCommentDescription", (rt = e == null ? void 0 : e.salesComparison) == null ? void 0 : rt.comments), B(F, "ValueIndicatedBySalesComparisonAmount", (st = e == null ? void 0 : e.reconciliation) == null ? void 0 : st.salesComparisonValue), ((ot = e == null ? void 0 : e.reconciliation) == null ? void 0 : ot.costApproachValue) !== null && ((it = e == null ? void 0 : e.reconciliation) == null ? void 0 : it.costApproachValue) !== void 0 && B(
    y(R, "APPROACH_TO_VALUE/COST_APPROACH/COST_APPROACH_DETAIL"),
    "ValueIndicatedByCostApproachAmount",
    e.reconciliation.costApproachValue
  ), ((ut = e == null ? void 0 : e.reconciliation) == null ? void 0 : ut.incomeApproachValue) !== null && ((lt = e == null ? void 0 : e.reconciliation) == null ? void 0 : lt.incomeApproachValue) !== void 0 && B(
    y(R, "APPROACH_TO_VALUE/INCOME_APPROACH/INCOME_APPROACH_DETAIL"),
    "ValueIndicatedByIncomeApproachAmount",
    e.reconciliation.incomeApproachValue
  );
  const O = y(R, "VALUATION_RECONCILIATION"), S = y(O, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL");
  B(S, "OpinionOfValueAmount", (ct = e == null ? void 0 : e.reconciliation) == null ? void 0 : ct.indicatedValue), p(S, "AppraisalReportEffectiveDate", (ft = e == null ? void 0 : e.metadata) == null ? void 0 : ft.effectiveDate), p(S, "PropertyAsIsConditionRatingCode", (pt = e == null ? void 0 : e.reconciliation) == null ? void 0 : pt.asIsCondition), p(O, "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription", (Tt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Tt.finalComments);
  const w = Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : [];
  if (w.length) {
    const l = y(R, "VALUATION_COMMENTARIES");
    for (const L of w) {
      const N = se("VALUATION_COMMENTARY");
      l.children.push(N), p(N, "ValuationAnalysisCategoryType", (L == null ? void 0 : L.title) || "General Addendum"), p(N, "ValuationCommentText", L == null ? void 0 : L.text);
    }
  }
  p(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    (Et = e == null ? void 0 : e.metadata) == null ? void 0 : Et.reportDate
  ), p(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DOCUMENT_CLASSIFICATION/DOCUMENT_CLASSES/DOCUMENT_CLASS/DocumentType",
    "AppraisalReport"
  );
  let C = 0;
  const X = [];
  for (const l of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    if (!(!l || !l.path)) {
      if (l.format && l.format !== "3.6") {
        X.push(l);
        continue;
      }
      p(s, l.path, l.value) ? C += 1 : Yt(r, {
        sourcePath: l.path,
        reason: "Unmapped 3.6 field could not be rebuilt at its recorded path",
        value: l.value
      });
    }
  if (C && Lt(r, `Restored ${C} unmapped 3.6 field(s) at their original paths.`), X.length && t.spilloverToAddendum !== !1) {
    const l = vn(X);
    if (l) {
      const L = y(R, "VALUATION_COMMENTARIES"), N = se("VALUATION_COMMENTARY");
      L.children.push(N), p(N, "ValuationAnalysisCategoryType", "OtherSources"), p(N, "ValuationCommentText", l), Vn(r, {
        sourcePaths: X.map((x) => x.path),
        targetPath: "VALUATION_REPORT/VALUATION_COMMENTARIES/VALUATION_COMMENTARY",
        strategy: "addendum",
        note: `${X.length} source-format field(s) had no 3.6 data point and were appended as a commentary`
      });
    }
  } else if (X.length)
    for (const l of X)
      Yt(r, {
        sourcePath: l.path,
        reason: "No 3.6 representation and spillover disabled",
        value: l.value
      });
  (at = (dt = e == null ? void 0 : e.subject) == null ? void 0 : dt.address) != null && at.street || yt(r, { targetPath: "subject.address.street" }), (((ht = e == null ? void 0 : e.reconciliation) == null ? void 0 : ht.indicatedValue) === null || ((At = e == null ? void 0 : e.reconciliation) == null ? void 0 : At.indicatedValue) === void 0) && yt(r, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const Q = Array.isArray(t.attachments) ? t.attachments : [], te = bn(i), z = Q.filter(
    (l) => (l == null ? void 0 : l.placeholder) && !te.includes(l.placeholder)
  );
  z.length && Lt(
    r,
    `${z.length} attachment(s) were not embedded in the 3.6 output; UAD 3.6 delivers documents as separate files. They remain in attachments[].`
  );
  const d = jn(te, Q);
  return xn(r), n.info(`UAD 3.6 composed: ${r.message}`), r.combined.length && n.debug(`spilled: ${r.combined.map((l) => l.sourcePaths.join(", ")).join(" | ")}`), { xml: d, report: r };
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
  const n = Pe("detect", t), r = t.sourceFormat || Bs(e);
  if (n.info(`format detected: ${r}`), r === "3.6") return bs(e, t);
  if (r === "2.6") return Ls(e, t);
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
    if (f === "URAR" && (f = Hs(e)), !Xn(f))
      throw new Error(
        `uad.js: unsupported UAD 2.6 form "${f}" (use 1004, 1073, 1025, 1004C or 1004MC).`
      );
    return Os(e, { ...t, formType: f });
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
  bn as buildXml,
  ks as composeUad,
  Ws as convertUad,
  Pe as createLogger,
  Ut as createReport,
  zn as createUad36Record,
  Hs as detectUadForm,
  Bs as detectUadFormat,
  xn as finalizeReport,
  Gs as parseUad,
  Dn as parseXml,
  jn as rehydrateBase64,
  Fn as stripBase64,
  Rs as uad36Defaults
};
