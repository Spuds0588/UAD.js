var Bt = {}, lt = {};
(function(e) {
  const t = ":A-Za-z_\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD", n = t + "\\-.\\d\\u00B7\\u0300-\\u036F\\u203F-\\u2040", r = "[" + t + "][" + n + "]*", s = new RegExp("^" + r + "$"), i = function(f, c) {
    const E = [];
    let A = c.exec(f);
    for (; A; ) {
      const R = [];
      R.startIndex = c.lastIndex - A[0].length;
      const P = A.length;
      for (let g = 0; g < P; g++)
        R.push(A[g]);
      E.push(R), A = c.exec(f);
    }
    return E;
  }, u = function(f) {
    const c = s.exec(f);
    return !(c === null || typeof c > "u");
  };
  e.isExist = function(f) {
    return typeof f < "u";
  }, e.isEmptyObject = function(f) {
    return Object.keys(f).length === 0;
  }, e.merge = function(f, c, E) {
    if (c) {
      const A = Object.keys(c), R = A.length;
      for (let P = 0; P < R; P++)
        E === "strict" ? f[A[P]] = [c[A[P]]] : f[A[P]] = c[A[P]];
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
  e.isName = u, e.getAllMatches = i, e.nameRegexp = r, e.DANGEROUS_PROPERTY_NAMES = l, e.criticalProperties = o;
})(lt);
const Ot = lt, an = {
  allowBooleanAttributes: !1,
  //A tag can have attributes without any value
  unpairedTags: []
};
Bt.validate = function(e, t) {
  t = Object.assign({}, an, t);
  const n = [];
  let r = !1, s = !1;
  e[0] === "\uFEFF" && (e = e.substr(1));
  for (let i = 0; i < e.length; i++)
    if (e[i] === "<" && e[i + 1] === "?") {
      if (i += 2, i = wt(e, i), i.err) return i;
    } else if (e[i] === "<") {
      let u = i;
      if (i++, e[i] === "!") {
        i = Ut(e, i);
        continue;
      } else {
        let l = !1;
        e[i] === "/" && (l = !0, i++);
        let o = "";
        for (; i < e.length && e[i] !== ">" && e[i] !== " " && e[i] !== "	" && e[i] !== `
` && e[i] !== "\r"; i++)
          o += e[i];
        if (o = o.trim(), o[o.length - 1] === "/" && (o = o.substring(0, o.length - 1), i--), !In(o)) {
          let E;
          return o.trim().length === 0 ? E = "Invalid space after '<'." : E = "Tag '" + o + "' is an invalid name.", M("InvalidTag", E, F(e, i));
        }
        const f = An(e, i);
        if (f === !1)
          return M("InvalidAttr", "Attributes for '" + o + "' have open quote.", F(e, i));
        let c = f.value;
        if (i = f.index, c[c.length - 1] === "/") {
          const E = i - c.length;
          c = c.substring(0, c.length - 1);
          const A = Dt(c, t);
          if (A === !0)
            r = !0;
          else
            return M(A.err.code, A.err.msg, F(e, E + A.err.line));
        } else if (l)
          if (f.tagClosed) {
            if (c.trim().length > 0)
              return M("InvalidTag", "Closing tag '" + o + "' can't have attributes or invalid starting.", F(e, u));
            if (n.length === 0)
              return M("InvalidTag", "Closing tag '" + o + "' has not been opened.", F(e, u));
            {
              const E = n.pop();
              if (o !== E.tagName) {
                let A = F(e, E.tagStartPos);
                return M(
                  "InvalidTag",
                  "Expected closing tag '" + E.tagName + "' (opened in line " + A.line + ", col " + A.col + ") instead of closing tag '" + o + "'.",
                  F(e, u)
                );
              }
              n.length == 0 && (s = !0);
            }
          } else return M("InvalidTag", "Closing tag '" + o + "' doesn't have proper closing.", F(e, i));
        else {
          const E = Dt(c, t);
          if (E !== !0)
            return M(E.err.code, E.err.msg, F(e, i - c.length + E.err.line));
          if (s === !0)
            return M("InvalidXml", "Multiple possible root nodes found.", F(e, i));
          t.unpairedTags.indexOf(o) !== -1 || n.push({ tagName: o, tagStartPos: u }), r = !0;
        }
        for (i++; i < e.length; i++)
          if (e[i] === "<")
            if (e[i + 1] === "!") {
              i++, i = Ut(e, i);
              continue;
            } else if (e[i + 1] === "?") {
              if (i = wt(e, ++i), i.err) return i;
            } else
              break;
          else if (e[i] === "&") {
            const E = mn(e, i);
            if (E == -1)
              return M("InvalidChar", "char '&' is not expected.", F(e, i));
            i = E;
          } else if (s === !0 && !bt(e[i]))
            return M("InvalidXml", "Extra text at the end", F(e, i));
        e[i] === "<" && i--;
      }
    } else {
      if (bt(e[i]))
        continue;
      return M("InvalidChar", "char '" + e[i] + "' is not expected.", F(e, i));
    }
  if (r) {
    if (n.length == 1)
      return M("InvalidTag", "Unclosed tag '" + n[0].tagName + "'.", F(e, n[0].tagStartPos));
    if (n.length > 0)
      return M("InvalidXml", "Invalid '" + JSON.stringify(n.map((i) => i.tagName), null, 4).replace(/\r?\n/g, "") + "' found.", { line: 1, col: 1 });
  } else return M("InvalidXml", "Start tag expected.", 1);
  return !0;
};
function bt(e) {
  return e === " " || e === "	" || e === `
` || e === "\r";
}
function wt(e, t) {
  const n = t;
  for (; t < e.length; t++)
    if (e[t] == "?" || e[t] == " ") {
      const r = e.substr(n, t - n);
      if (t > 5 && r === "xml")
        return M("InvalidXml", "XML declaration allowed only at the start of the document.", F(e, t));
      if (e[t] == "?" && e[t + 1] == ">") {
        t++;
        break;
      } else
        continue;
    }
  return t;
}
function Ut(e, t) {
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
const En = '"', Tn = "'";
function An(e, t) {
  let n = "", r = "", s = !1;
  for (; t < e.length; t++) {
    if (e[t] === En || e[t] === Tn)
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
const dn = new RegExp(`(\\s*)([^\\s=]+)(\\s*=)?(\\s*(['"])(([\\s\\S])*?)\\5)?`, "g");
function Dt(e, t) {
  const n = Ot.getAllMatches(e, dn), r = {};
  for (let s = 0; s < n.length; s++) {
    if (n[s][1].length === 0)
      return M("InvalidAttr", "Attribute '" + n[s][2] + "' has no space in starting.", nt(n[s]));
    if (n[s][3] !== void 0 && n[s][4] === void 0)
      return M("InvalidAttr", "Attribute '" + n[s][2] + "' is without value.", nt(n[s]));
    if (n[s][3] === void 0 && !t.allowBooleanAttributes)
      return M("InvalidAttr", "boolean attribute '" + n[s][2] + "' is not allowed.", nt(n[s]));
    const i = n[s][2];
    if (!gn(i))
      return M("InvalidAttr", "Attribute '" + i + "' is an invalid name.", nt(n[s]));
    if (!r.hasOwnProperty(i))
      r[i] = 1;
    else
      return M("InvalidAttr", "Attribute '" + i + "' is repeated.", nt(n[s]));
  }
  return !0;
}
function hn(e, t) {
  let n = /\d/;
  for (e[t] === "x" && (t++, n = /[\da-fA-F]/); t < e.length; t++) {
    if (e[t] === ";")
      return t;
    if (!e[t].match(n))
      break;
  }
  return -1;
}
function mn(e, t) {
  if (t++, e[t] === ";")
    return -1;
  if (e[t] === "#")
    return t++, hn(e, t);
  let n = 0;
  for (; t < e.length; t++, n++)
    if (!(e[t].match(/\w/) && n < 20)) {
      if (e[t] === ";")
        break;
      return -1;
    }
  return t;
}
function M(e, t, n) {
  return {
    err: {
      code: e,
      msg: t,
      line: n.line || n,
      col: n.col
    }
  };
}
function gn(e) {
  return Ot.isName(e);
}
function In(e) {
  return Ot.isName(e);
}
function F(e, t) {
  const n = e.substring(0, t).split(/\r?\n/);
  return {
    line: n.length,
    // column number is last line's length + 1, because column numbering starts at 1:
    col: n[n.length - 1].length + 1
  };
}
function nt(e) {
  return e.startIndex + e[1].length;
}
var Rt = {};
const { DANGEROUS_PROPERTY_NAMES: jt, criticalProperties: Nn } = lt, Gt = (e) => jt.includes(e) ? "__" + e : e, Ht = {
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
  onDangerousProperty: Gt
};
function Sn(e, t) {
  if (typeof e != "string")
    return;
  const n = e.toLowerCase();
  if (jt.some((r) => n === r.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
  if (Nn.some((r) => n === r.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
}
function kt(e) {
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
  } : kt(!0);
}
const On = function(e) {
  const t = Object.assign({}, Ht, e), n = [
    { value: t.attributeNamePrefix, name: "attributeNamePrefix" },
    { value: t.attributesGroupName, name: "attributesGroupName" },
    { value: t.textNodeName, name: "textNodeName" },
    { value: t.cdataPropName, name: "cdataPropName" },
    { value: t.commentPropName, name: "commentPropName" }
  ];
  for (const { value: r, name: s } of n)
    r && Sn(r, s);
  return t.onDangerousProperty === null && (t.onDangerousProperty = Gt), t.processEntities = kt(t.processEntities), t;
};
Rt.buildOptions = On;
Rt.defaultOptions = Ht;
class Rn {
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
var Cn = Rn;
const Xt = lt;
let Pn = class {
  constructor(t) {
    this.suppressValidationErr = !t, this.options = t || {};
  }
  readDocType(t, n) {
    const r = /* @__PURE__ */ Object.create(null);
    let s = 0;
    if (t[n + 3] === "O" && t[n + 4] === "C" && t[n + 5] === "T" && t[n + 6] === "Y" && t[n + 7] === "P" && t[n + 8] === "E") {
      n = n + 9;
      let i = 1, u = !1, l = !1, o = "";
      for (; n < t.length; n++)
        if (t[n] === "<" && !l) {
          if (u && ie(t, "!ENTITY", n)) {
            n += 7;
            let f, c;
            if ([f, c, n] = this.readEntityExp(t, n + 1, this.suppressValidationErr), c.indexOf("&") === -1) {
              if (this.options.enabled !== !1 && this.options.maxEntityCount != null && s >= this.options.maxEntityCount)
                throw new Error(
                  `Entity count (${s + 1}) exceeds maximum allowed (${this.options.maxEntityCount})`
                );
              const E = f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
              r[f] = {
                regx: RegExp(`&${E};`, "g"),
                val: c
              }, s++;
            }
          } else if (u && ie(t, "!ELEMENT", n)) {
            n += 8;
            const { index: f } = this.readElementExp(t, n + 1);
            n = f;
          } else if (u && ie(t, "!ATTLIST", n))
            n += 8;
          else if (u && ie(t, "!NOTATION", n)) {
            n += 9;
            const { index: f } = this.readNotationExp(t, n + 1, this.suppressValidationErr);
            n = f;
          } else if (ie(t, "!--", n))
            l = !0;
          else
            throw new Error("Invalid DOCTYPE");
          i++, o = "";
        } else if (t[n] === ">") {
          if (l ? t[n - 1] === "-" && t[n - 2] === "-" && (l = !1, i--) : i--, i === 0)
            break;
        } else t[n] === "[" ? u = !0 : o += t[n];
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
    if (rt(r), n = Y(t, n), !this.suppressValidationErr) {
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
    !this.suppressValidationErr && rt(r), n = Y(t, n);
    const s = t.substring(n, n + 6).toUpperCase();
    if (!this.suppressValidationErr && s !== "SYSTEM" && s !== "PUBLIC")
      throw new Error(`Expected SYSTEM or PUBLIC, found "${s}"`);
    n += s.length, n = Y(t, n);
    let i = null, u = null;
    if (s === "PUBLIC")
      [n, i] = this.readIdentifierVal(t, n, "publicIdentifier"), n = Y(t, n), (t[n] === '"' || t[n] === "'") && ([n, u] = this.readIdentifierVal(t, n, "systemIdentifier"));
    else if (s === "SYSTEM" && ([n, u] = this.readIdentifierVal(t, n, "systemIdentifier"), !this.suppressValidationErr && !u))
      throw new Error("Missing mandatory system identifier for SYSTEM notation");
    return { notationName: r, publicIdentifier: i, systemIdentifier: u, index: --n };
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
    if (!this.suppressValidationErr && !Xt.isName(r))
      throw new Error(`Invalid element name: "${r}"`);
    n = Y(t, n);
    let s = "";
    if (t[n] === "E" && ie(t, "MPTY", n))
      n += 4;
    else if (t[n] === "A" && ie(t, "NY", n))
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
    rt(r), n = Y(t, n);
    let s = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      s += t[n], n++;
    if (!rt(s))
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
        if (o = o.trim(), !rt(o))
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
    let u = "";
    return t.substring(n, n + 8).toUpperCase() === "#REQUIRED" ? (u = "#REQUIRED", n += 8) : t.substring(n, n + 7).toUpperCase() === "#IMPLIED" ? (u = "#IMPLIED", n += 7) : [n, u] = this.readIdentifierVal(t, n, "ATTLIST"), {
      elementName: r,
      attributeName: s,
      attributeType: i,
      defaultValue: u,
      index: n
    };
  }
};
const Y = (e, t) => {
  for (; t < e.length && /\s/.test(e[t]); )
    t++;
  return t;
};
function ie(e, t, n) {
  for (let r = 0; r < t.length; r++)
    if (t[r] !== e[n + r + 1]) return !1;
  return !0;
}
function rt(e) {
  if (Xt.isName(e))
    return e;
  throw new Error(`Invalid entity name ${e}`);
}
var _n = Pn;
const yn = /^[-+]?0x[a-fA-F0-9]+$/, Ln = /^([\-\+])?(0*)([0-9]*(\.[0-9]*)?)$/, Mn = {
  hex: !0,
  // oct: false,
  leadingZeros: !0,
  decimalPoint: ".",
  eNotation: !0
  //skipLike: /regex/
};
function bn(e, t = {}) {
  if (t = Object.assign({}, Mn, t), !e || typeof e != "string") return e;
  let n = e.trim();
  if (t.skipLike !== void 0 && t.skipLike.test(n)) return e;
  if (e === "0") return 0;
  if (t.hex && yn.test(n))
    return Un(n, 16);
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
    const r = Ln.exec(n);
    if (r) {
      const s = r[1], i = r[2];
      let u = wn(r[3]);
      if (!t.leadingZeros && i.length > 0 && s && n[2] !== ".") return e;
      if (!t.leadingZeros && i.length > 0 && !s && n[1] !== ".") return e;
      if (t.leadingZeros && i === e) return 0;
      {
        const l = Number(n), o = "" + l;
        return o.search(/[eE]/) !== -1 ? t.eNotation ? l : e : n.indexOf(".") !== -1 ? o === "0" && u === "" || o === u || s && o === "-" + u ? l : e : i ? u === o || s + u === o ? l : e : n === o || n === s + o ? l : e;
      }
    } else
      return e;
  }
}
function wn(e) {
  return e && e.indexOf(".") !== -1 && (e = e.replace(/0+$/, ""), e === "." ? e = "0" : e[0] === "." ? e = "0" + e : e[e.length - 1] === "." && (e = e.substr(0, e.length - 1))), e;
}
function Un(e, t) {
  if (parseInt) return parseInt(e, t);
  if (Number.parseInt) return Number.parseInt(e, t);
  if (window && window.parseInt) return window.parseInt(e, t);
  throw new Error("parseInt, Number.parseInt, window.parseInt are not supported");
}
var Dn = bn;
function $n(e) {
  return typeof e == "function" ? e : Array.isArray(e) ? (t) => {
    for (const n of e)
      if (typeof n == "string" && t === n || n instanceof RegExp && n.test(t))
        return !0;
  } : () => !1;
}
var xn = $n;
const ft = lt, le = Cn, Vn = _n, Fn = Dn, vn = xn;
let Yn = class {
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
      num_dec: { regex: /&#([0-9]{1,7});/g, val: (n, r) => $t(r, 10, "&#") },
      num_hex: { regex: /&#x([0-9a-fA-F]{1,6});/g, val: (n, r) => $t(r, 16, "&#x") }
    }, this.addExternalEntities = Bn, this.parseXml = Xn, this.parseTextData = jn, this.resolveNameSpace = Gn, this.buildAttributesMap = kn, this.isItStopNode = Wn, this.replaceEntitiesValue = zn, this.readStopNodeData = Jn, this.saveTextToParentTag = Zn, this.addChild = qn, this.ignoreAttributesFn = vn(this.options.ignoreAttributes), this.entityExpansionCount = 0, this.currentExpandedLength = 0, this.options.stopNodes && this.options.stopNodes.length > 0) {
      this.stopNodesExact = /* @__PURE__ */ new Set(), this.stopNodesWildcard = /* @__PURE__ */ new Set();
      for (let n = 0; n < this.options.stopNodes.length; n++) {
        const r = this.options.stopNodes[n];
        typeof r == "string" && (r.startsWith("*.") ? this.stopNodesWildcard.add(r.substring(2)) : this.stopNodesExact.add(r));
      }
    }
  }
};
function Bn(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const r = t[n], s = r.replace(/[.\-+*:]/g, "\\.");
    this.lastEntities[r] = {
      regex: new RegExp("&" + s + ";", "g"),
      val: e[r]
    };
  }
}
function jn(e, t, n, r, s, i, u) {
  if (e !== void 0 && (this.options.trimValues && !r && (e = e.trim()), e.length > 0)) {
    u || (e = this.replaceEntitiesValue(e, t, n));
    const l = this.options.tagValueProcessor(t, e, n, s, i);
    return l == null ? e : typeof l != typeof e || l !== e ? l : this.options.trimValues ? gt(e, this.options.parseTagValue, this.options.numberParseOptions) : e.trim() === e ? gt(e, this.options.parseTagValue, this.options.numberParseOptions) : e;
  }
}
function Gn(e) {
  if (this.options.removeNSPrefix) {
    const t = e.split(":"), n = e.charAt(0) === "/" ? "/" : "";
    if (t[0] === "xmlns")
      return "";
    t.length === 2 && (e = n + t[1]);
  }
  return e;
}
const Hn = new RegExp(`([^\\s=]+)\\s*(=\\s*(['"])([\\s\\S]*?)\\3)?`, "gm");
function kn(e, t, n) {
  if (this.options.ignoreAttributes !== !0 && typeof e == "string") {
    const r = ft.getAllMatches(e, Hn), s = r.length, i = {};
    for (let u = 0; u < s; u++) {
      const l = this.resolveNameSpace(r[u][1]);
      if (this.ignoreAttributesFn(l, t))
        continue;
      let o = r[u][4], f = this.options.attributeNamePrefix + l;
      if (l.length)
        if (this.options.transformAttributeName && (f = this.options.transformAttributeName(f)), f = Kn(f, this.options), o !== void 0) {
          this.options.trimValues && (o = o.trim()), o = this.replaceEntitiesValue(o, n, t);
          const c = this.options.attributeValueProcessor(l, o, t);
          c == null ? i[f] = o : typeof c != typeof o || c !== o ? i[f] = c : i[f] = gt(
            o,
            this.options.parseAttributeValue,
            this.options.numberParseOptions
          );
        } else this.options.allowBooleanAttributes && (i[f] = !0);
    }
    if (!Object.keys(i).length)
      return;
    if (this.options.attributesGroupName) {
      const u = {};
      return u[this.options.attributesGroupName] = i, u;
    }
    return i;
  }
}
const Xn = function(e) {
  e = e.replace(/\r\n?/g, `
`);
  const t = new le("!xml");
  let n = t, r = "", s = "";
  this.entityExpansionCount = 0, this.currentExpandedLength = 0;
  const i = new Vn(this.options.processEntities);
  for (let u = 0; u < e.length; u++)
    if (e[u] === "<")
      if (e[u + 1] === "/") {
        const o = oe(e, ">", u, "Closing Tag is not closed.");
        let f = e.substring(u + 2, o).trim();
        if (this.options.removeNSPrefix) {
          const A = f.indexOf(":");
          A !== -1 && (f = f.substr(A + 1));
        }
        this.options.transformTagName && (f = this.options.transformTagName(f)), n && (r = this.saveTextToParentTag(r, n, s));
        const c = s.substring(s.lastIndexOf(".") + 1);
        if (f && this.options.unpairedTags.indexOf(f) !== -1)
          throw new Error(`Unpaired tag can not be used as closing tag: </${f}>`);
        let E = 0;
        c && this.options.unpairedTags.indexOf(c) !== -1 ? (E = s.lastIndexOf(".", s.lastIndexOf(".") - 1), this.tagsNodeStack.pop()) : E = s.lastIndexOf("."), s = s.substring(0, E), n = this.tagsNodeStack.pop(), r = "", u = o;
      } else if (e[u + 1] === "?") {
        let o = mt(e, u, !1, "?>");
        if (!o) throw new Error("Pi Tag is not closed.");
        if (r = this.saveTextToParentTag(r, n, s), !(this.options.ignoreDeclaration && o.tagName === "?xml" || this.options.ignorePiTags)) {
          const f = new le(o.tagName);
          f.add(this.options.textNodeName, ""), o.tagName !== o.tagExp && o.attrExpPresent && (f[":@"] = this.buildAttributesMap(o.tagExp, s, o.tagName)), this.addChild(n, f, s, u);
        }
        u = o.closeIndex + 1;
      } else if (e.substr(u + 1, 3) === "!--") {
        const o = oe(e, "-->", u + 4, "Comment is not closed.");
        if (this.options.commentPropName) {
          const f = e.substring(u + 4, o - 2);
          r = this.saveTextToParentTag(r, n, s), n.add(this.options.commentPropName, [{ [this.options.textNodeName]: f }]);
        }
        u = o;
      } else if (e.substr(u + 1, 2) === "!D") {
        const o = i.readDocType(e, u);
        this.docTypeEntities = o.entities, u = o.i;
      } else if (e.substr(u + 1, 2) === "![") {
        const o = oe(e, "]]>", u, "CDATA is not closed.") - 2, f = e.substring(u + 9, o);
        r = this.saveTextToParentTag(r, n, s);
        let c = this.parseTextData(f, n.tagname, s, !0, !1, !0, !0);
        c == null && (c = ""), this.options.cdataPropName ? n.add(this.options.cdataPropName, [{ [this.options.textNodeName]: f }]) : n.add(this.options.textNodeName, c), u = o + 2;
      } else {
        let o = mt(e, u, this.options.removeNSPrefix), f = o.tagName;
        const c = o.rawTagName;
        let E = o.tagExp, A = o.attrExpPresent, R = o.closeIndex;
        if (this.options.transformTagName) {
          const C = this.options.transformTagName(f);
          E === f && (E = C), f = C;
        }
        if (this.options.strictReservedNames && (f === this.options.commentPropName || f === this.options.cdataPropName || f === this.options.textNodeName || f === this.options.attributesGroupName))
          throw new Error(`Invalid tag name: ${f}`);
        n && r && n.tagname !== "!xml" && (r = this.saveTextToParentTag(r, n, s, !1));
        const P = n;
        P && this.options.unpairedTags.indexOf(P.tagname) !== -1 && (n = this.tagsNodeStack.pop(), s = s.substring(0, s.lastIndexOf("."))), f !== t.tagname && (s += s ? "." + f : f);
        const g = u;
        if (this.isItStopNode(this.stopNodesExact, this.stopNodesWildcard, s, f)) {
          let C = "";
          if (E.length > 0 && E.lastIndexOf("/") === E.length - 1)
            f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), s = s.substr(0, s.length - 1), E = f) : E = E.substr(0, E.length - 1), u = o.closeIndex;
          else if (this.options.unpairedTags.indexOf(f) !== -1)
            u = o.closeIndex;
          else {
            const y = this.readStopNodeData(e, c, R + 1);
            if (!y) throw new Error(`Unexpected end of ${c}`);
            u = y.i, C = y.tagContent;
          }
          const $ = new le(f);
          f !== E && A && ($[":@"] = this.buildAttributesMap(E, s, f)), C && (C = this.parseTextData(C, f, s, !0, A, !0, !0)), s = s.substr(0, s.lastIndexOf(".")), $.add(this.options.textNodeName, C), this.addChild(n, $, s, g);
        } else {
          if (E.length > 0 && E.lastIndexOf("/") === E.length - 1) {
            if (f[f.length - 1] === "/" ? (f = f.substr(0, f.length - 1), s = s.substr(0, s.length - 1), E = f) : E = E.substr(0, E.length - 1), this.options.transformTagName) {
              const $ = this.options.transformTagName(f);
              E === f && (E = $), f = $;
            }
            const C = new le(f);
            f !== E && A && (C[":@"] = this.buildAttributesMap(E, s, f)), this.addChild(n, C, s, g), s = s.substr(0, s.lastIndexOf("."));
          } else if (this.options.unpairedTags.indexOf(f) !== -1) {
            const C = new le(f);
            f !== E && A && (C[":@"] = this.buildAttributesMap(E, s)), this.addChild(n, C, s, g), s = s.substr(0, s.lastIndexOf(".")), u = o.closeIndex;
            continue;
          } else {
            const C = new le(f);
            if (this.tagsNodeStack.length > this.options.maxNestedTags)
              throw new Error("Maximum nested tags exceeded");
            this.tagsNodeStack.push(n), f !== E && A && (C[":@"] = this.buildAttributesMap(E, s, f)), this.addChild(n, C, s), n = C;
          }
          r = "", u = R;
        }
      }
    else
      r += e[u];
  return t.child;
};
function qn(e, t, n, r) {
  this.options.captureMetaData || (r = void 0);
  const s = this.options.updateTag(t.tagname, n, t[":@"]);
  s === !1 || (typeof s == "string" && (t.tagname = s), e.addChild(t, r));
}
const zn = function(e, t, n) {
  if (e.indexOf("&") === -1)
    return e;
  const r = this.options.processEntities;
  if (!r.enabled || r.allowedTags && !r.allowedTags.includes(t) || r.tagFilter && !r.tagFilter(t, n))
    return e;
  for (let s in this.docTypeEntities) {
    const i = this.docTypeEntities[s], u = e.match(i.regx);
    if (u) {
      if (this.entityExpansionCount += u.length, r.maxTotalExpansions && this.entityExpansionCount > r.maxTotalExpansions)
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
    const i = this.lastEntities[s], u = e.match(i.regex);
    if (u && (this.entityExpansionCount += u.length, r.maxTotalExpansions && this.entityExpansionCount > r.maxTotalExpansions))
      throw new Error(
        `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${r.maxTotalExpansions}`
      );
    e = e.replace(i.regex, i.val);
  }
  if (e.indexOf("&") === -1) return e;
  if (this.options.htmlEntities)
    for (const s of Object.keys(this.htmlEntities)) {
      const i = this.htmlEntities[s], u = e.match(i.regex);
      if (u && (this.entityExpansionCount += u.length, r.maxTotalExpansions && this.entityExpansionCount > r.maxTotalExpansions))
        throw new Error(
          `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${r.maxTotalExpansions}`
        );
      e = e.replace(i.regex, i.val);
    }
  return e = e.replace(this.ampEntity.regex, this.ampEntity.val), e;
};
function Zn(e, t, n, r) {
  return e && (r === void 0 && (r = t.child.length === 0), e = this.parseTextData(
    e,
    t.tagname,
    n,
    !1,
    t[":@"] ? Object.keys(t[":@"]).length !== 0 : !1,
    r
  ), e !== void 0 && e !== "" && t.add(this.options.textNodeName, e), e = ""), e;
}
function Wn(e, t, n, r) {
  return !!(t && t.has(r) || e && e.has(n));
}
function Qn(e, t, n = ">") {
  let r, s = "";
  for (let i = t; i < e.length; i++) {
    let u = e[i];
    if (r)
      u === r && (r = "");
    else if (u === '"' || u === "'")
      r = u;
    else if (u === n[0])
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
    else u === "	" && (u = " ");
    s += u;
  }
}
function oe(e, t, n, r) {
  const s = e.indexOf(t, n);
  if (s === -1)
    throw new Error(r);
  return s + t.length - 1;
}
function mt(e, t, n, r = ">") {
  const s = Qn(e, t + 1, r);
  if (!s) return;
  let i = s.data;
  const u = s.index, l = i.search(/\s/);
  let o = i, f = !0;
  l !== -1 && (o = i.substring(0, l), i = i.substring(l + 1).trimStart());
  const c = o;
  if (n) {
    const E = o.indexOf(":");
    E !== -1 && (o = o.substr(E + 1), f = o !== s.data.substr(E + 1));
  }
  return {
    tagName: o,
    tagExp: i,
    closeIndex: u,
    attrExpPresent: f,
    rawTagName: c
  };
}
function Jn(e, t, n) {
  const r = n;
  let s = 1;
  for (; n < e.length; n++)
    if (e[n] === "<")
      if (e[n + 1] === "/") {
        const i = oe(e, ">", n, `${t} is not closed`);
        if (e.substring(n + 2, i).trim() === t && (s--, s === 0))
          return {
            tagContent: e.substring(r, n),
            i
          };
        n = i;
      } else if (e[n + 1] === "?")
        n = oe(e, "?>", n + 1, "StopNode is not closed.");
      else if (e.substr(n + 1, 3) === "!--")
        n = oe(e, "-->", n + 3, "StopNode is not closed.");
      else if (e.substr(n + 1, 2) === "![")
        n = oe(e, "]]>", n, "StopNode is not closed.") - 2;
      else {
        const i = mt(e, n, ">");
        i && ((i && i.tagName) === t && i.tagExp[i.tagExp.length - 1] !== "/" && s++, n = i.closeIndex);
      }
}
function gt(e, t, n) {
  if (t && typeof e == "string") {
    const r = e.trim();
    return r === "true" ? !0 : r === "false" ? !1 : Fn(e, n);
  } else
    return ft.isExist(e) ? e : "";
}
function $t(e, t, n) {
  const r = Number.parseInt(e, t);
  return r >= 0 && r <= 1114111 ? String.fromCodePoint(r) : n + e + ";";
}
function Kn(e, t) {
  if (ft.criticalProperties.includes(e))
    throw new Error(`[SECURITY] Invalid name: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`);
  return ft.DANGEROUS_PROPERTY_NAMES.includes(e) ? t.onDangerousProperty(e) : e;
}
var er = Yn, qt = {};
function tr(e, t) {
  return zt(e, t);
}
function zt(e, t, n) {
  let r;
  const s = {};
  for (let i = 0; i < e.length; i++) {
    const u = e[i], l = nr(u);
    let o = "";
    if (n === void 0 ? o = l : o = n + "." + l, l === t.textNodeName)
      r === void 0 ? r = u[l] : r += "" + u[l];
    else {
      if (l === void 0)
        continue;
      if (u[l]) {
        let f = zt(u[l], t, o);
        const c = sr(f, t);
        u[":@"] ? rr(f, u[":@"], o, t) : Object.keys(f).length === 1 && f[t.textNodeName] !== void 0 && !t.alwaysCreateTextNode ? f = f[t.textNodeName] : Object.keys(f).length === 0 && (t.alwaysCreateTextNode ? f[t.textNodeName] = "" : f = ""), s[l] !== void 0 && s.hasOwnProperty(l) ? (Array.isArray(s[l]) || (s[l] = [s[l]]), s[l].push(f)) : t.isArray(l, o, c) ? s[l] = [f] : s[l] = f;
      }
    }
  }
  return typeof r == "string" ? r.length > 0 && (s[t.textNodeName] = r) : r !== void 0 && (s[t.textNodeName] = r), s;
}
function nr(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const r = t[n];
    if (r !== ":@") return r;
  }
}
function rr(e, t, n, r) {
  if (t) {
    const s = Object.keys(t), i = s.length;
    for (let u = 0; u < i; u++) {
      const l = s[u];
      r.isArray(l, n + "." + l, !0, !0) ? e[l] = [t[l]] : e[l] = t[l];
    }
  }
}
function sr(e, t) {
  const { textNodeName: n } = t, r = Object.keys(e).length;
  return !!(r === 0 || r === 1 && (e[n] || typeof e[n] == "boolean" || e[n] === 0));
}
qt.prettify = tr;
const { buildOptions: ir } = Rt, or = er, { prettify: lr } = qt, cr = Bt;
let ur = class {
  constructor(t) {
    this.externalEntities = {}, this.options = ir(t);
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
      const i = cr.validate(t, n);
      if (i !== !0)
        throw Error(`${i.err.msg}:${i.err.line}:${i.err.col}`);
    }
    const r = new or(this.options);
    r.addExternalEntities(this.externalEntities);
    const s = r.parseXml(t);
    return this.options.preserveOrder || s === void 0 ? s : lr(s, this.options);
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
var fr = ur;
const pr = fr;
var ar = {
  XMLParser: pr
};
function fe(e, t = {}) {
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
const Er = fe("codec"), ue = "#text", xt = ":@", Vt = "#comment", Tr = "?xml", Zt = '<?xml version="1.0" encoding="UTF-8"?>', Wt = "@@UADJS_B64_", Ar = "@@", dr = /^([^[\]]+)(?:\[(\d+)\])?$/;
function X(e, t = {}, n = "", r = []) {
  return { name: e, attrs: { ...t }, text: n, children: r };
}
function Qt(e) {
  const t = [];
  let n = "";
  for (const r of e) {
    if (r === null || typeof r != "object") continue;
    if (r[ue] !== void 0) {
      const u = r[ue];
      typeof u == "string" ? n += u : u && u[ue] !== void 0 && (n += String(u[ue]));
      continue;
    }
    if (r[Vt] !== void 0 || r[Tr] !== void 0) continue;
    const s = Object.keys(r).find((u) => u !== xt && u !== ue && u !== Vt);
    if (!s) continue;
    const i = Qt(r[s] || []);
    t.push(X(s, r[xt] || {}, i.text, i.elements));
  }
  return { elements: t, text: n };
}
function Jt(e) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error("uad.js: XML input must be a non-empty string.");
  const n = new ar.XMLParser({
    preserveOrder: !0,
    ignoreAttributes: !1,
    attributeNamePrefix: "",
    textNodeName: ue,
    trimValues: !0,
    parseTagValue: !1,
    parseAttributeValue: !1,
    processEntities: !0,
    allowBooleanAttributes: !0
  }).parse(e), s = Qt(n).elements[0];
  if (!s) throw new Error("uad.js: malformed payload, no root element found.");
  return { declaration: Zt, root: s };
}
const hr = { "&": "&amp;", "<": "&lt;", ">": "&gt;" }, mr = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
function gr(e) {
  return String(e).replace(/[&<>]/g, (t) => hr[t]);
}
function Ir(e) {
  return String(e).replace(/[&<>"]/g, (t) => mr[t]);
}
function At(e) {
  const t = Object.entries(e.attrs || {}).filter(([, n]) => n != null && n !== "").map(([n, r]) => ` ${n}="${Ir(r)}"`).join("");
  return `<${e.name}${t}`;
}
function Kt(e, t, n, r) {
  const s = r.repeat(t);
  if (e.children && e.children.length > 0) {
    n.push(`${s}${At(e)}>`);
    for (const u of e.children) Kt(u, t + 1, n, r);
    n.push(`${s}</${e.name}>`);
    return;
  }
  const i = e.text === void 0 || e.text === null ? "" : String(e.text).trim();
  if (i === "") {
    n.push(`${s}${At(e)}/>`);
    return;
  }
  n.push(`${s}${At(e)}>${gr(i)}</${e.name}>`);
}
function en(e, t = {}) {
  const n = t.declaration === void 0 ? Zt : t.declaration, r = t.pretty !== !1, s = [];
  return n && s.push(n), Kt(e, 0, s, r ? "  " : ""), r ? `${s.join(`
`)}
` : s.join("");
}
function Ct(e) {
  return e && e.children || [];
}
function k(e, t) {
  return !e || !e.children ? null : e.children.find((n) => n.name === t) || null;
}
function Ft(e, t) {
  return !e || !e.children ? [] : e.children.filter((n) => n.name === t);
}
function ee(e, t) {
  if (!e) return null;
  if (e.name === t) return e;
  for (const n of Ct(e)) {
    const r = ee(n, t);
    if (r) return r;
  }
  return null;
}
function It(e, t, n = []) {
  if (!e) return n;
  for (const r of Ct(e))
    r.name === t && n.push(r), It(r, t, n);
  return n;
}
function ot(e, t, n = []) {
  for (const r of Ct(e))
    t(r) && n.push(r), ot(r, t, n);
  return n;
}
function ct(e) {
  return e ? (e.text === void 0 || e.text === null ? "" : String(e.text)).trim() : "";
}
function x(e, t) {
  return ct(k(e, t));
}
function H(e, t, n = "") {
  if (!e || !e.attrs) return n;
  const r = e.attrs[t];
  return r == null ? n : String(r);
}
function Nr(e, t) {
  return e.text = t == null ? "" : String(t), e;
}
function tn(e, t) {
  const n = dr.exec(t);
  return n ? { name: n[1], index: n[2] === void 0 ? 0 : Number(n[2]) } : null;
}
function Sr(e, t) {
  const n = tn(e, t);
  if (!n) return null;
  const r = e.children.filter((s) => s.name === n.name);
  for (; r.length <= n.index; ) {
    const s = X(n.name);
    e.children.push(s), r.push(s);
  }
  return r[n.index];
}
function Et(e) {
  const t = e.lastIndexOf("@");
  return t === -1 ? { segments: e.split("/").filter(Boolean), attribute: null } : { segments: e.slice(0, t).split("/").filter(Boolean), attribute: e.slice(t + 1) };
}
function Or(e, t) {
  const { segments: n, attribute: r } = Et(t);
  let s = e;
  for (const i of n) {
    const u = tn(s, i);
    if (!u || (s = s.children.filter((o) => o.name === u.name)[u.index], !s)) return null;
  }
  return r ? s.attrs[r] ?? null : ct(s);
}
function a(e, t, n) {
  if (n == null || String(n).trim() === "") return !1;
  const { segments: r, attribute: s } = Et(t);
  let i = e;
  for (const u of r)
    if (i = Sr(i, u), !i) return !1;
  return s ? i.attrs[s] = String(n) : Nr(i, n), !0;
}
function Rr(e, t) {
  const n = Math.max(0, t - 400), s = [...e.slice(n, t).matchAll(/<MIMETypeIdentifier>\s*([^<]+?)\s*<\/MIMETypeIdentifier>/g)];
  return s.length ? s[s.length - 1][1] : "";
}
function nn(e, t = {}) {
  const n = t.minBase64Length ?? 512, r = [], s = e.replace(/>([A-Za-z0-9+/=\s]{64,})</g, (i, u, l) => {
    if (u.includes(" ")) return i;
    const o = u.replace(/\s+/g, "");
    if (o.length < n || o.length % 4 !== 0) return i;
    const f = (/([A-Za-z_][\w.:-]*)[^<>]*>\s*$/.exec(e.slice(Math.max(0, l - 200), l + 1)) || [])[1] || "";
    if (!(/[+/=]/.test(o) || /(Data|Document|Image|File|Base64|Embedded|Object)/i.test(f))) return i;
    const E = r.length, A = `${Wt}${E}${Ar}`;
    return r.push({
      id: `attachment-${E + 1}`,
      placeholder: A,
      mimeType: Rr(e, l),
      length: o.length,
      base64: o
    }), `>${A}<`;
  });
  return r.length && Er.info(`extracted ${r.length} base64 attachment(s) from XML`), { xml: s, attachments: r };
}
function vt(e, t) {
  const n = e.children.filter((r) => r.name === t.name);
  return n.length > 1 ? `${t.name}[${n.indexOf(t)}]` : t.name;
}
function rn(e, t, n = {}) {
  const r = n.format || "", s = n.consumedAttributes || null, i = n.excludeAttribute || ((o) => o === "xmlns" || o.startsWith("xmlns:") || o.startsWith("xlink:")), u = [], l = (o, f) => {
    if (!t.has(o)) {
      const c = s ? s.get(o) : null;
      for (const [E, A] of Object.entries(o.attrs || {}))
        i(E) || c && c.has(E) || u.push({ path: `${f}@${E}`, label: E, value: String(A), format: r });
    }
    if (o.children.length === 0) {
      const c = ct(o);
      c && !t.has(o) && u.push({ path: f, label: o.name, value: c, format: r });
      return;
    }
    for (const c of o.children) l(c, `${f}/${vt(o, c)}`);
  };
  for (const o of e.children) l(o, vt(e, o));
  return u;
}
function sn(e, t = []) {
  if (!t || t.length === 0) return e;
  let n = e;
  for (const r of t)
    !r || !r.placeholder || (n = n.split(r.placeholder).join(r.base64));
  return n;
}
const Yt = 120;
function on(e) {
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
  return t = t.replace(/\s+/g, " ").trim(), t.length > Yt ? `${t.slice(0, Yt)}…` : t;
}
function Tt(e = {}) {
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
function Nt(e, { sourcePath: t, reason: n = "No target representation", value: r }) {
  return e.dropped.push({ sourcePath: t, reason: n, valuePreview: on(r) }), e;
}
function ln(e, { sourcePaths: t, targetPath: n, strategy: r = "addendum", note: s = "" }) {
  return e.combined.push({ sourcePaths: [].concat(t), targetPath: n, strategy: r, note: s }), e;
}
function pt(e, { targetPath: t, severity: n = "warn" }) {
  return e.missing.push({ targetPath: t, severity: n }), e;
}
function St(e, t) {
  return e.notes.push(String(t)), e;
}
function cn(e) {
  const t = e.sourceFormat ? `UAD ${e.sourceFormat}` : "UAD source", n = e.targetFormat ? `UAD ${e.targetFormat}` : "UAD target", r = e.formType ? ` (${e.formType})` : "", s = e.combined.filter((l) => l.strategy === "addendum").length, i = e.combined.length - s, u = [
    `${e.dropped.length} dropped`,
    `${s} spilled to addendum`,
    `${i} combined`,
    `${e.missing.length} missing`
  ];
  return e.message = `Converted ${t} -> ${n}${r}: ${u.join(", ")}.`, e;
}
function Cr(e) {
  return e == null ? !0 : typeof e == "string" ? e.trim() === "" : Array.isArray(e) ? e.length === 0 : !1;
}
const Pr = 2e3;
function _r(e, t) {
  if (Cr(t)) return !0;
  const n = String(t);
  if (n.includes(Wt) || n.length > Pr) return !0;
  const r = String(e).toLowerCase();
  return !!(r.includes("xlink") || r.endsWith("mismoversionid") || r.endsWith(".base64") || r.endsWith(".placeholder") || r.endsWith(".mimetype"));
}
function yr(e) {
  return (String(e).split(".").pop() || String(e)).replace(/\[\d+\]/g, "").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (r) => r.toUpperCase());
}
function un(e) {
  return e.filter((t) => !_r(t.path, t.value)).map((t) => `${yr(t.path)}: ${on(t.value)}`).join(`
`);
}
const J = {
  formType: "1004",
  formTypeCode: "FNM1004",
  reportContentName: "Uniform Residential Appraisal Report",
  addendumType: "AdditionalFeatures",
  addendumCommentPath: "PROPERTY/PROPERTY_ANALYSIS@_Comment"
}, at = "COMPARISON_DETAIL_EXTENSION/COMPARISON_DETAIL_EXTENSION_SECTION/COMPARISON_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_DETAIL", h = {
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
}, Lr = {
  Over75: "Over75Percent",
  "25To75": "25To75Percent",
  Under25: "Under25Percent"
}, Mr = {
  Over75Percent: "Over75",
  "25To75Percent": "25To75",
  Under25Percent: "Under25"
};
function br(e) {
  return e !== "PrimaryDwelling";
}
function wr(e) {
  if (e == null || String(e).trim() === "") return null;
  const t = String(e).trim(), [n, r] = t.split("."), s = Number(n) || 0, i = r && r[0] !== "0" ? 1 : 0;
  return s + i * 0.5;
}
function Ur(e) {
  const t = Number(e);
  if (!Number.isFinite(t)) return "";
  const n = Math.floor(t);
  return (t - n >= 0.5 ? 1 : 0) ? `${n}.1` : String(n);
}
function Dr(e) {
  const t = /^(\d{4})-(\d{2})/.exec(String(e || "").trim());
  return t ? `${t[2]}/${t[1].slice(2)}` : "";
}
function $r(e) {
  const t = /^(\d{2})\/(\d{2}|\d{4})$/.exec(String(e || "").trim());
  return t ? `${t[2].length === 2 ? `20${t[2]}` : t[2]}-${t[1]}` : "";
}
const xr = "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION";
function Vr() {
  return X("VALUATION_RESPONSE");
}
function N(e, t) {
  const n = t.split("/").filter(Boolean);
  let r = e;
  for (const s of n) {
    const i = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(s);
    if (!i) return r;
    const u = i[2] === void 0 ? 0 : Number(i[2]), l = r.children.filter((o) => o.name === i[1]);
    for (; l.length <= u; ) {
      const o = X(i[1]);
      r.children.push(o), l.push(o);
    }
    r = l[u];
  }
  return r;
}
function G(e, t, n) {
  n == null || n === "" || a(e, t, String(n));
}
function Fr(e) {
  var l, o, f;
  const t = [], n = Array.isArray((l = e == null ? void 0 : e.improvements) == null ? void 0 : l.structures) ? e.improvements.structures : [], r = n.filter(
    (c) => br((c == null ? void 0 : c.structureType) || "PrimaryDwelling")
  );
  r.length && t.push({
    sourcePaths: r.map(
      (c) => `improvements.structures[${n.indexOf(c)}]`
    ),
    note: `${r.length} structure(s) have no UAD 2.6 data point (ADU, detached garage) and were appended to the addendum`,
    entries: r.flatMap((c) => [
      { path: "improvements.structures.structureType", value: c == null ? void 0 : c.structureType },
      { path: "improvements.structures.yearBuilt", value: c == null ? void 0 : c.yearBuilt },
      { path: "improvements.structures.glaSqFt", value: c == null ? void 0 : c.glaSqFt },
      { path: "improvements.structures.bedrooms", value: c == null ? void 0 : c.bedrooms },
      { path: "improvements.structures.bathrooms", value: c == null ? void 0 : c.bathrooms },
      { path: "improvements.structures.conditionRating", value: c == null ? void 0 : c.conditionRating },
      { path: "improvements.structures.qualityRating", value: c == null ? void 0 : c.qualityRating }
    ])
  });
  const s = ((o = n[0]) == null ? void 0 : o.defects) || [];
  s.length && t.push({
    sourcePaths: s.map((c, E) => `improvements.structures[0].defects[${E}]`),
    note: `${s.length} defect(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: s.flatMap((c) => [
      { path: "improvements.defects.component", value: c == null ? void 0 : c.component },
      { path: "improvements.defects.severity", value: c == null ? void 0 : c.severity },
      { path: "improvements.defects.description", value: c == null ? void 0 : c.description },
      { path: "improvements.defects.costToRepair", value: c == null ? void 0 : c.costToRepair }
    ])
  });
  const i = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).filter(
    (c) => (c == null ? void 0 : c.title) !== J.addendumType
  );
  i.length && t.push({
    sourcePaths: i.map((c, E) => `addenda[${E}]`),
    note: `${i.length} addendum block(s) were appended to the 1004 Additional Features comment`,
    entries: i.map((c) => ({
      path: `addenda.${(c == null ? void 0 : c.title) || "General Addendum"}`,
      value: c == null ? void 0 : c.text
    }))
  }), (f = e == null ? void 0 : e.salesComparison) != null && f.comments && t.push({
    sourcePaths: ["salesComparison.comments"],
    note: "UAD 3.6 sales comparison commentary was appended to the addendum",
    entries: [{ path: "salesComparison.comments", value: e.salesComparison.comments }]
  });
  const u = (Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : []).filter(
    (c) => (c == null ? void 0 : c.format) !== "2.6"
  );
  return u.length && t.push({
    sourcePaths: u.map((c) => c.path),
    note: `${u.length} source field(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: u
  }), t;
}
function vr(e, t = {}) {
  var z, te, ne, pe, ae, Ee, Te, Ae, de, he, me, ge, Ie, Ne, Se, Oe, Re, Ce, Pe, _e, ye, Le, Me, be, we, Ue, De, $e, xe, Ve, Fe, ve, Ye, Be, je, Ge, He, ke, Xe, qe, ze, Ze, We, Qe, Je, Ke, et, tt, p, O, I, U, D, Z, W, Q;
  const n = fe("compose", t), r = t.report || Tt();
  r.sourceFormat = r.sourceFormat || ((z = e == null ? void 0 : e.metadata) == null ? void 0 : z.sourceFormat) || "3.6", r.targetFormat = "2.6", r.formType = t.formType || J.formType;
  const s = Vr(), i = N(s, h.property);
  a(N(s, h.report), "@AppraisalFormType", J.formTypeCode), a(N(s, h.report), "@AppraiserAdditionalFileIdentifier", (te = e == null ? void 0 : e.metadata) == null ? void 0 : te.appraisalId), a(N(s, h.report), "@AppraiserReportSignedDate", (ne = e == null ? void 0 : e.metadata) == null ? void 0 : ne.reportDate), a(N(s, "REPORT/FORM"), "@AppraisalReportContentName", J.reportContentName), a(N(s, h.lender), "@_UnparsedName", (pe = e == null ? void 0 : e.assignment) == null ? void 0 : pe.lenderName), a(N(s, h.lender), "@AppraisalFormsUnparsedAddress", (ae = e == null ? void 0 : e.assignment) == null ? void 0 : ae.lenderAddress), a(N(s, h.amc), "@GSEManagementCompanyName", (Ee = e == null ? void 0 : e.assignment) == null ? void 0 : Ee.amcName);
  const u = N(s, h.appraiser);
  a(u, "@_Name", (Ae = (Te = e == null ? void 0 : e.assignment) == null ? void 0 : Te.appraiser) == null ? void 0 : Ae.name);
  const l = N(s, h.appraiserLicense);
  a(l, "@_Type", ((he = (de = e == null ? void 0 : e.assignment) == null ? void 0 : de.appraiser) == null ? void 0 : he.licenseType) || "License"), a(l, "@_Identifier", (ge = (me = e == null ? void 0 : e.assignment) == null ? void 0 : me.appraiser) == null ? void 0 : ge.licenseId), a(l, "@_State", (Ne = (Ie = e == null ? void 0 : e.assignment) == null ? void 0 : Ie.appraiser) == null ? void 0 : Ne.state), (Array.isArray((Se = e == null ? void 0 : e.assignment) == null ? void 0 : Se.borrowerNames) ? e.assignment.borrowerNames : []).forEach((T, V) => {
    a(N(s, V === 0 ? h.borrowerName : `${h.borrowerName}[${V}]`), "@GSEBorrowerName", T);
  }), a(i, "@_StreetAddress", (Re = (Oe = e == null ? void 0 : e.subject) == null ? void 0 : Oe.address) == null ? void 0 : Re.street), a(i, "@_StreetAddress2", (Pe = (Ce = e == null ? void 0 : e.subject) == null ? void 0 : Ce.address) == null ? void 0 : Pe.unit), a(i, "@_City", (ye = (_e = e == null ? void 0 : e.subject) == null ? void 0 : _e.address) == null ? void 0 : ye.city), a(i, "@_State", (Me = (Le = e == null ? void 0 : e.subject) == null ? void 0 : Le.address) == null ? void 0 : Me.state), a(i, "@_PostalCode", (we = (be = e == null ? void 0 : e.subject) == null ? void 0 : be.address) == null ? void 0 : we.zip), a(i, "@_County", (De = (Ue = e == null ? void 0 : e.subject) == null ? void 0 : Ue.address) == null ? void 0 : De.county), a(N(s, h.legalDescription), "@_TextDescription", ($e = e == null ? void 0 : e.subject) == null ? void 0 : $e.legalDescription), a(N(s, h.parcel), "@GSEAssessorsParcelIdentifier", (xe = e == null ? void 0 : e.subject) == null ? void 0 : xe.parcelId);
  const f = N(s, h.salesContract);
  G(f, "@_Amount", (Fe = (Ve = e == null ? void 0 : e.assignment) == null ? void 0 : Ve.contract) == null ? void 0 : Fe.salePrice), a(f, "@_Date", (Ye = (ve = e == null ? void 0 : e.assignment) == null ? void 0 : ve.contract) == null ? void 0 : Ye.contractDate), ((je = (Be = e == null ? void 0 : e.assignment) == null ? void 0 : Be.contract) == null ? void 0 : je.isArmLength) !== null && ((He = (Ge = e == null ? void 0 : e.assignment) == null ? void 0 : Ge.contract) == null ? void 0 : He.isArmLength) !== void 0 && a(f, "@_ArmsLengthIndicator", e.assignment.contract.isArmLength ? "Y" : "N");
  const c = N(s, h.site);
  a(c, "@_AreaDescription", ((ke = e == null ? void 0 : e.site) == null ? void 0 : ke.areaDescription) || ((Xe = e == null ? void 0 : e.site) == null ? void 0 : Xe.areaSqFt)), a(c, "@_ZoningClassificationIdentifier", (qe = e == null ? void 0 : e.site) == null ? void 0 : qe.zoningCode), a(c, "@_ZoningComplianceType", (ze = e == null ? void 0 : e.site) == null ? void 0 : ze.zoningCompliance);
  const E = N(s, h.neighborhood);
  a(E, "@_Name", (Ze = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ze.name), a(E, "@PropertyNeighborhoodLocationType", (We = e == null ? void 0 : e.neighborhood) == null ? void 0 : We.locationType), a(
    E,
    "@_BuiltupRangeType",
    Lr[(Qe = e == null ? void 0 : e.neighborhood) == null ? void 0 : Qe.builtUp] || ((Je = e == null ? void 0 : e.neighborhood) == null ? void 0 : Je.builtUp)
  ), a(E, "@_PropertyValueTrendType", (Ke = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ke.propertyValuesTrend);
  const A = (Array.isArray((et = e == null ? void 0 : e.improvements) == null ? void 0 : et.structures) ? e.improvements.structures : [])[0] || null, R = N(s, h.structure);
  G(R, "@PropertyStructureBuiltYear", A == null ? void 0 : A.yearBuilt), G(R, "@GrossLivingAreaSquareFeetCount", A == null ? void 0 : A.glaSqFt), G(R, "@TotalRoomCount", A == null ? void 0 : A.totalRooms), G(R, "@TotalBedroomCount", A == null ? void 0 : A.bedrooms), a(R, "@TotalBathroomCount", Ur(A == null ? void 0 : A.bathrooms));
  const P = N(s, h.salesComparison);
  G(
    P,
    "@ValueIndicatedBySalesComparisonApproachAmount",
    (tt = e == null ? void 0 : e.reconciliation) == null ? void 0 : tt.salesComparisonValue
  );
  const g = N(s, `${h.comparableSale}[0]`);
  g.attrs.PropertySequenceIdentifier = "0";
  const C = N(g, at);
  a(C, "@GSEOverallConditionType", (p = e == null ? void 0 : e.improvements) == null ? void 0 : p.overallCondition), a(C, "@GSEQualityOfConstructionRatingType", (O = e == null ? void 0 : e.improvements) == null ? void 0 : O.overallQuality), (Array.isArray((I = e == null ? void 0 : e.salesComparison) == null ? void 0 : I.comparables) ? e.salesComparison.comparables : []).forEach((T, V) => {
    var _t, yt, Lt, Mt;
    const j = N(s, `${h.comparableSale}[${V + 1}]`);
    j.attrs.PropertySequenceIdentifier = String((T == null ? void 0 : T.index) || V + 1), G(j, "@PropertySalesAmount", T == null ? void 0 : T.salePrice), G(j, "@SalePriceTotalAdjustmentAmount", T == null ? void 0 : T.netAdjustment), G(j, "@AdjustedSalesPriceAmount", T == null ? void 0 : T.adjustedSalePrice);
    const se = N(j, "ADDRESS");
    se.attrs._StreetAddress = ((_t = T == null ? void 0 : T.address) == null ? void 0 : _t.street) || "", se.attrs._City = ((yt = T == null ? void 0 : T.address) == null ? void 0 : yt.city) || "", se.attrs._State = ((Lt = T == null ? void 0 : T.address) == null ? void 0 : Lt.state) || "", se.attrs._PostalCode = ((Mt = T == null ? void 0 : T.address) == null ? void 0 : Mt.zip) || "", G(N(j, "STRUCTURE"), "@GrossLivingAreaSquareFeetCount", T == null ? void 0 : T.glaSqFt);
    const Pt = N(j, at);
    a(Pt, "@GSEOverallConditionType", T == null ? void 0 : T.condition), a(Pt, "@GSEQualityOfConstructionRatingType", T == null ? void 0 : T.quality), a(N(j, xr), "@GSEShortDateDescription", Dr(T == null ? void 0 : T.saleDate));
  }), G(N(s, h.costAnalysis), "@ValueIndicatedByCostApproachAmount", (U = e == null ? void 0 : e.reconciliation) == null ? void 0 : U.costApproachValue), G(
    N(s, h.incomeAnalysis),
    "@ValueIndicatedByIncomeApproachAmount",
    (D = e == null ? void 0 : e.reconciliation) == null ? void 0 : D.incomeApproachValue
  ), G(N(s, h.valuation), "@PropertyAppraisedValueAmount", (Z = e == null ? void 0 : e.reconciliation) == null ? void 0 : Z.indicatedValue), a(N(s, h.valuation), "@AppraisalEffectiveDate", (W = e == null ? void 0 : e.metadata) == null ? void 0 : W.effectiveDate), a(N(s, h.reconciliation), "@_SummaryComment", (Q = e == null ? void 0 : e.reconciliation) == null ? void 0 : Q.finalComments);
  const y = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).find(
    (T) => (T == null ? void 0 : T.title) === J.addendumType
  ), v = Fr(e), d = v.map((T) => un(T.entries)).filter(Boolean).join(`
`), _ = [(y == null ? void 0 : y.text) || "", d].filter(Boolean);
  if (_.length)
    if (t.spilloverToAddendum !== !1) {
      const T = N(s, h.propertyAnalysis);
      T.attrs._Type = J.addendumType, T.attrs._Comment = _.join(`
`);
      for (const V of v)
        ln(r, {
          sourcePaths: V.sourcePaths,
          targetPath: J.addendumCommentPath,
          strategy: "addendum",
          note: V.note
        });
      v.length && St(r, `Spilled ${v.length} field group(s) into the 1004 Additional Features comment.`);
    } else
      for (const T of v)
        for (const V of T.entries)
          Nt(r, {
            sourcePath: V.path,
            reason: "No UAD 2.6 representation and spillover disabled",
            value: V.value
          });
  let w = 0;
  for (const T of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    (T == null ? void 0 : T.format) !== "2.6" || !T.path || a(s, T.path, T.value) && (w += 1);
  w && St(r, `Restored ${w} unmapped 2.6 field(s) at their original paths.`);
  const L = Array.isArray(t.attachments) ? t.attachments : [];
  L.forEach((T, V) => {
    if (!(T != null && T.placeholder)) return;
    const j = N(
      s,
      V === 0 ? "REPORT/EMBEDDED_FILE/DOCUMENT" : `REPORT/EMBEDDED_FILE/DOCUMENT[${V}]`
    );
    T.mimeType && (j.attrs.MIMETypeIdentifier = T.mimeType), j.text = T.placeholder;
  }), k(i, "STRUCTURE") || pt(r, { targetPath: "PROPERTY/STRUCTURE", severity: "error" }), i.attrs._City || pt(r, { targetPath: "PROPERTY@_City" });
  const K = sn(en(s), L);
  return cn(r), n.info(`UAD 2.6 composed: ${r.message}`), { xml: K, report: r };
}
function it(e) {
  if (Array.isArray(e)) return e.map(it);
  if (e !== null && typeof e == "object") {
    const t = {};
    for (const [n, r] of Object.entries(e)) t[n] = it(r);
    return t;
  }
  return e;
}
function ut(e) {
  return e !== null && typeof e == "object" && !Array.isArray(e);
}
function fn(e, t) {
  if (!ut(t)) return t === void 0 ? it(e) : t;
  const n = ut(e) ? it(e) : {};
  for (const [r, s] of Object.entries(t))
    n[r] = ut(s) && ut(n[r]) ? fn(n[r], s) : it(s);
  return n;
}
function Yr() {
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
function pn(e = {}) {
  return fn(Yr(), e);
}
const Br = /^([^[\]]+)(?:\[(\d+)\])?$/;
function jr(e, t) {
  if (!e || !e.children) return null;
  const n = Br.exec(t);
  if (!n) return null;
  const r = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((s) => s.name === n[1])[r] || null;
}
function re(e, t, n, r) {
  const { segments: s, attribute: i } = Et(t);
  let u = e;
  const l = [];
  for (const o of s) {
    if (u = jr(u, o), !u) return "";
    l.push(u);
  }
  if (i) {
    for (const f of l.slice(0, -1)) n.add(f);
    const o = r.get(u) || /* @__PURE__ */ new Set();
    return o.add(i), r.set(u, o), H(u, i);
  }
  for (const o of l) n.add(o);
  return ct(u);
}
function B(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function Gr(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function ce(e, t, n, r) {
  for (const s of t) {
    const i = re(e, s, n, r);
    if (i) return i;
  }
  return "";
}
function Hr(e, t = {}) {
  const n = fe("parse", t), { xml: r, attachments: s } = nn(e, t), { root: i } = Jt(r);
  if (i.name !== "VALUATION_RESPONSE")
    throw new Error(`uad.js: expected a UAD 2.6 VALUATION_RESPONSE root, found <${i.name}>.`);
  const u = Tt({ sourceFormat: "2.6" }), l = pn({ metadata: { sourceFormat: "2.6", formType: J.formType } }), o = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Map(), c = (d) => re(i, d, o, f), E = c(`${h.report}@AppraisalFormType`);
  E && E !== J.formTypeCode && u.notes.push(`Source declares AppraisalFormType "${E}"; parsed with the Form 1004 adapter.`), c("REPORT/FORM@AppraisalReportContentName"), l.metadata.appraisalId = c(`${h.report}@AppraiserAdditionalFileIdentifier`), l.metadata.reportDate = c(`${h.report}@AppraiserReportSignedDate`), l.metadata.effectiveDate = c(`${h.valuation}@AppraisalEffectiveDate`), l.assignment.lenderName = c(`${h.lender}@_UnparsedName`), l.assignment.lenderAddress = c(`${h.lender}@AppraisalFormsUnparsedAddress`), l.assignment.amcName = c(`${h.amc}@GSEManagementCompanyName`), l.assignment.appraiser.name = c(`${h.appraiser}@_Name`), l.assignment.appraiser.licenseId = c(`${h.appraiserLicense}@_Identifier`), l.assignment.appraiser.licenseType = c(`${h.appraiserLicense}@_Type`), l.assignment.appraiser.state = c(`${h.appraiserLicense}@_State`);
  const A = c(`${h.borrowerName}@GSEBorrowerName`);
  A && l.assignment.borrowerNames.push(A), l.subject.address.street = c(`${h.property}@_StreetAddress`), l.subject.address.unit = c(`${h.property}@_StreetAddress2`), l.subject.address.city = c(`${h.property}@_City`), l.subject.address.state = c(`${h.property}@_State`), l.subject.address.zip = c(`${h.property}@_PostalCode`), l.subject.address.county = c(`${h.property}@_County`), c(`${h.legalDescription}@_Type`), c(`${h.legalDescription}@_TypeOtherDescription`), l.subject.legalDescription = c(`${h.legalDescription}@_TextDescription`), l.subject.parcelId = c(`${h.parcel}@GSEAssessorsParcelIdentifier`), l.assignment.contract.salePrice = B(c(`${h.salesContract}@_Amount`)), l.assignment.contract.contractDate = c(`${h.salesContract}@_Date`), l.assignment.contract.isArmLength = Gr(c(`${h.salesContract}@_ArmsLengthIndicator`)), l.site.areaDescription = c(`${h.site}@_AreaDescription`), l.site.areaSqFt = B(l.site.areaDescription), l.site.zoningCode = c(`${h.site}@_ZoningClassificationIdentifier`), l.site.zoningCompliance = c(`${h.site}@_ZoningComplianceType`), l.neighborhood.name = c(`${h.neighborhood}@_Name`), l.neighborhood.locationType = c(`${h.neighborhood}@PropertyNeighborhoodLocationType`), l.neighborhood.builtUp = Mr[c(`${h.neighborhood}@_BuiltupRangeType`)] || "", l.neighborhood.propertyValuesTrend = c(`${h.neighborhood}@_PropertyValueTrendType`);
  const R = k(k(i, "PROPERTY"), "STRUCTURE"), P = It(i, "COMPARABLE_SALE").find(
    (d) => H(d, "PropertySequenceIdentifier") === "0"
  );
  P && o.add(P);
  const g = [
    `${at}@GSEOverallConditionType`,
    "COMPARISON_DETAIL@GSEOverallConditionType"
  ], C = [
    `${at}@GSEQualityOfConstructionRatingType`,
    "COMPARISON_DETAIL@GSEQualityOfConstructionRatingType"
  ], $ = P ? ce(P, g, o, f) : "", y = P ? ce(P, C, o, f) : "";
  l.improvements.overallQuality = y, l.improvements.overallCondition = $, l.improvements.structures.push({
    structureType: "PrimaryDwelling",
    yearBuilt: B(re(R, "@PropertyStructureBuiltYear", o, f)),
    glaSqFt: B(re(R, "@GrossLivingAreaSquareFeetCount", o, f)),
    totalRooms: B(re(R, "@TotalRoomCount", o, f)),
    bedrooms: B(re(R, "@TotalBedroomCount", o, f)),
    bathrooms: wr(re(R, "@TotalBathroomCount", o, f)),
    conditionRating: $,
    qualityRating: y,
    defects: []
  });
  for (const d of It(i, "COMPARABLE_SALE")) {
    const _ = H(d, "PropertySequenceIdentifier");
    if (!_ || _ === "0") continue;
    const w = k(d, "ADDRESS");
    w && o.add(w), l.salesComparison.comparables.push({
      index: Number(_),
      address: {
        street: H(w, "_StreetAddress"),
        city: H(w, "_City"),
        state: H(w, "_State"),
        zip: H(w, "_PostalCode")
      },
      salePrice: B(H(d, "PropertySalesAmount")),
      saleDate: $r(
        ce(
          d,
          [
            "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription",
            "COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription"
          ],
          o,
          f
        )
      ),
      glaSqFt: B(re(d, "STRUCTURE@GrossLivingAreaSquareFeetCount", o, f)),
      condition: ce(d, g, o, f),
      quality: ce(d, C, o, f),
      netAdjustment: B(H(d, "SalePriceTotalAdjustmentAmount")),
      adjustedSalePrice: B(H(d, "AdjustedSalesPriceAmount")),
      proximityMiles: null,
      weight: ""
    }), o.add(d);
  }
  l.reconciliation.salesComparisonValue = B(
    c(`${h.salesComparison}@ValueIndicatedBySalesComparisonApproachAmount`)
  ), l.reconciliation.costApproachValue = B(
    c(`${h.costAnalysis}@ValueIndicatedByCostApproachAmount`)
  ), l.reconciliation.incomeApproachValue = B(
    c(`${h.incomeAnalysis}@ValueIndicatedByIncomeApproachAmount`)
  ), l.reconciliation.indicatedValue = B(c(`${h.valuation}@PropertyAppraisedValueAmount`)), l.reconciliation.finalComments = ce(
    i,
    [`${h.reconciliation}@_SummaryComment`],
    o,
    f
  ), c("PROPERTY/PROPERTY_ANALYSIS@_Type");
  const v = c(J.addendumCommentPath);
  return v && l.addenda.push({ title: J.addendumType, text: v }), l.unmappedFields = rn(i, o, {
    format: "2.6",
    consumedAttributes: f,
    excludeAttribute: (d) => d === "xmlns" || d.startsWith("xmlns:") || d.startsWith("xlink:")
  }), u.notes.push(
    "UAD 2.6 Form 1004 v1.0 maps the primary grid columns. Comparable rows are taken as fully mapped, so other grid columns are not carried into the model."
  ), n.info(
    `UAD 2.6 parsed: form ${l.metadata.formType}, ${l.improvements.structures.length} structure(s), ${l.salesComparison.comparables.length} comparable(s), ${l.unmappedFields.length} unmapped field(s), ${s.length} attachment(s)`
  ), {
    sourceFormat: "2.6",
    formType: l.metadata.formType,
    data: l,
    attachments: s,
    report: u
  };
}
const kr = /^([^[\]]+)(?:\[(\d+)\])?$/, Xr = "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/VALUATION/VALUATION_RESPONSE/VALUATION_ANALYSES/VALUATION_ANALYSIS";
function qr(e, t) {
  if (!e || !e.children) return null;
  const n = kr.exec(t);
  if (!n) return null;
  const r = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((s) => s.name === n[1])[r] || null;
}
function m(e, t, n) {
  const { segments: r, attribute: s } = Et(t);
  let i = e;
  const u = [];
  for (const l of r) {
    if (i = qr(i, l), !i) return "";
    u.push(i);
  }
  for (const l of u) n.add(l);
  return s ? H(i, s) : ct(i);
}
function b(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function dt(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function zr(e) {
  return e === "xmlns" || e.startsWith("xmlns:") || e.startsWith("xlink:") || e.startsWith("gse:") || e === "MISMOReferenceModelIdentifier";
}
function st(e, t) {
  return ot(e, (r) => r.name === "PARTY").find(
    (r) => ot(r, (s) => s.name === "ROLE_DETAIL").some(
      (s) => x(s, "PartyRoleType") === t
    )
  ) || null;
}
function ht(e) {
  if (!e) return "";
  const t = ee(e, "NAME");
  if (!t) return "";
  const n = x(t, "FullName");
  return n || [x(t, "FirstName"), x(t, "MiddleName"), x(t, "LastName")].filter(Boolean).join(" ").trim();
}
function Zr(e, t = {}) {
  const n = fe("parse", t), { xml: r, attachments: s } = nn(e, t), { root: i } = Jt(r), u = Tt({ sourceFormat: "3.6" }), l = pn(), o = /* @__PURE__ */ new Set(), f = ee(i, "VALUATION_ANALYSIS") || i, c = ee(i, "DEAL") || i;
  l.metadata.sourceFormat = "3.6", l.metadata.formType = "URAR", l.metadata.appraisalId = m(f, "VALUATION_REPORT/VALUATION_REPORT_DETAIL/AppraiserFileIdentifier", o), l.metadata.effectiveDate = m(
    f,
    "VALUATION_REPORT/VALUATION_RECONCILIATION/VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/AppraisalReportEffectiveDate",
    o
  ), l.metadata.reportDate = m(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    o
  );
  const E = st(c, "Lender");
  if (E) {
    l.assignment.lenderName = x(ee(E, "LEGAL_ENTITY_DETAIL"), "FullName");
    const d = ee(E, "ADDRESS");
    l.assignment.lenderAddress = d ? [
      x(d, "AddressLineText"),
      x(d, "CityName"),
      x(d, "StateCode"),
      x(d, "PostalCode")
    ].filter(Boolean).join(", ") : "";
  }
  const A = st(c, "ManagementCompany") || st(c, "AppraisalManagementCompany");
  A && (l.assignment.amcName = x(ee(A, "LEGAL_ENTITY_DETAIL"), "FullName") || ht(A));
  const R = st(c, "Appraiser");
  if (R) {
    l.assignment.appraiser.name = ht(R);
    const d = ee(R, "LICENSE_DETAIL");
    d && (l.assignment.appraiser.licenseId = x(d, "LicenseIdentifier"), l.assignment.appraiser.state = x(d, "LicenseIssuingAuthorityStateCode")), l.assignment.appraiser.licenseType = x(ee(R, "APPRAISER_LICENSE"), "AppraiserLicenseType"), l.assignment.appraiser.companyName = x(ee(R, "APPRAISER_DETAIL"), "AppraiserCompanyName");
  }
  for (const d of ["Borrower", "CoBorrower"]) {
    const _ = ht(st(c, d));
    _ && l.assignment.borrowerNames.push(_);
  }
  const P = Ft(k(f, "PROPERTIES"), "PROPERTY"), g = P.find((d) => H(d, "ValuationUseType") === "SubjectProperty") || P[0] || null, C = P.filter((d) => H(d, "ValuationUseType") === "SalesComparable");
  if (!g)
    u.missing.push({ targetPath: "PROPERTIES/PROPERTY[SubjectProperty]", severity: "error" });
  else {
    o.add(g), l.subject.address.street = m(g, "ADDRESS/AddressLineText", o), l.subject.address.unit = m(g, "ADDRESS/AddressAdditionalLineText", o), l.subject.address.city = m(g, "ADDRESS/CityName", o), l.subject.address.state = m(g, "ADDRESS/StateCode", o), l.subject.address.zip = m(g, "ADDRESS/PostalCode", o), l.subject.address.county = m(g, "ADDRESS/CountyName", o), l.subject.legalDescription = m(g, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", o), l.subject.parcelId = m(g, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION/ParcelIdentifier", o) || m(g, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION[1]/ParcelIdentifier", o);
    const d = k(g, "SITE");
    l.site.areaSqFt = b(m(d, "SITE_SIZE_LAYOUT/LotSizeAreaMeasure", o)), l.site.zoningCode = m(d, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", o), l.site.zoningCompliance = m(d, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", o);
    const _ = k(g, "NEIGHBORHOOD");
    l.neighborhood.name = m(_, "NEIGHBORHOOD_DETAIL/NeighborhoodName", o), l.neighborhood.locationType = m(_, "NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", o) || m(_, "NEIGHBORHOOD_DETAIL/NeighborhoodLocationType", o), l.neighborhood.builtUp = m(_, "NEIGHBORHOOD_DETAIL/BuiltUpRangeType", o), l.neighborhood.propertyValuesTrend = m(_, "NEIGHBORHOOD_DETAIL/PropertyValueTrendType", o), l.improvements.overallQuality = m(g, "PROPERTY_DETAIL/OverallQualityRatingCode", o), l.improvements.overallCondition = m(g, "PROPERTY_DETAIL/OverallConditionRatingCode", o);
    for (const L of Ft(k(g, "IMPROVEMENTS"), "IMPROVEMENT")) {
      const K = dt(m(L, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/AccessoryDwellingUnitIndicator", o)) === !0, z = m(L, "IMPROVEMENT_DETAIL/ImprovementType", o), te = b(m(L, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount", o)), ne = b(m(L, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount", o));
      l.improvements.structures.push({
        structureType: K ? "ADU" : z === "Dwelling" ? "PrimaryDwelling" : z || "PrimaryDwelling",
        yearBuilt: b(m(L, "IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", o)),
        glaSqFt: b(
          m(L, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", o)
        ),
        totalRooms: b(m(L, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/RoomCount", o)),
        bedrooms: b(m(L, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount", o)),
        bathrooms: te === null && ne === null ? null : (te || 0) + (ne || 0) * 0.5,
        conditionRating: m(L, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", o),
        qualityRating: m(L, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", o),
        defects: []
      });
    }
    const w = l.improvements.structures[0];
    for (const L of ot(k(g, "PROPERTY_DEFECT"), (K) => K.name === "DEFECT")) {
      const K = dt(m(L, "DEFECT_DETAIL/DefectItemAffectsSoundnessStructuralIntegrityIndicator", o)), z = {
        component: m(L, "DEFECT_DETAIL/DefectComponentLabelType", o),
        severity: K === !0 ? "Structural" : "Cosmetic",
        description: m(L, "DEFECT_DETAIL/DefectItemDescription", o),
        costToRepair: b(m(L, "DEFECT_DETAIL/DefectItemEstimatedCostToRepairAmount", o))
      };
      w ? w.defects.push(z) : l.improvements.structures.push({ structureType: "PrimaryDwelling", defects: [z] });
    }
    l.assignment.contract.salePrice = b(
      m(g, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractAmount", o)
    ), l.assignment.contract.contractDate = m(
      g,
      "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractDate",
      o
    ), l.assignment.contract.isArmLength = dt(
      m(g, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/ArmsLengthIndicator", o)
    ), l.assignment.contract.concessionAmount = b(
      m(g, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/TotalSalesConcessionAmount", o)
    );
  }
  C.forEach((d, _) => {
    o.add(d), l.salesComparison.comparables.push({
      index: b(m(d, "COMPARABLE/COMPARABLE_DETAIL/PropertyOrdinalNumber", o)) ?? _ + 1,
      address: {
        street: m(d, "ADDRESS/AddressLineText", o),
        city: m(d, "ADDRESS/CityName", o),
        state: m(d, "ADDRESS/StateCode", o),
        zip: m(d, "ADDRESS/PostalCode", o)
      },
      salePrice: b(
        m(d, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionAmount", o)
      ),
      saleDate: m(d, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferDate", o),
      glaSqFt: b(
        m(d, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", o)
      ),
      condition: m(d, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", o),
      quality: m(d, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", o),
      netAdjustment: b(m(d, "COMPARABLE/COMPARABLE_DETAIL/SalePriceNetTotalAdjustmentAmount", o)),
      adjustedSalePrice: b(m(d, "COMPARABLE/COMPARABLE_DETAIL/AdjustedSalesPriceAmount", o)),
      proximityMiles: b(
        m(d, "COMPARABLE/COMPARABLE_DETAIL/ProximityToSubjectDistanceLinearMeasure", o)
      ),
      weight: m(d, "COMPARABLE/COMPARABLE_DETAIL/ComparableWeightType", o)
    });
  });
  const $ = k(f, "VALUATION_REPORT"), y = k($, "APPROACH_TO_VALUE");
  l.salesComparison.comments = m(
    y,
    "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/SalesComparisonCommentDescription",
    o
  ), l.reconciliation.salesComparisonValue = b(
    m(y, "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/ValueIndicatedBySalesComparisonAmount", o)
  ), l.reconciliation.costApproachValue = b(
    m(y, "COST_APPROACH/COST_APPROACH_DETAIL/ValueIndicatedByCostApproachAmount", o)
  ), l.reconciliation.incomeApproachValue = b(
    m(y, "INCOME_APPROACH/INCOME_APPROACH_DETAIL/ValueIndicatedByIncomeApproachAmount", o)
  );
  const v = k($, "VALUATION_RECONCILIATION");
  l.reconciliation.indicatedValue = b(
    m(v, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/OpinionOfValueAmount", o)
  ), l.reconciliation.asIsCondition = m(
    v,
    "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/PropertyAsIsConditionRatingCode",
    o
  ), l.reconciliation.finalComments = m(
    v,
    "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription",
    o
  );
  for (const d of ot($, (_) => _.name === "VALUATION_COMMENTARY")) {
    o.add(d);
    const _ = x(d, "ValuationAnalysisCategoryType") || "General Addendum", w = x(d, "ValuationCommentText");
    w && l.addenda.push({ title: _, text: w });
  }
  return l.unmappedFields = rn(f, o, {
    format: "3.6",
    excludeAttribute: zr
  }), n.info(
    `UAD 3.6 parsed: form ${l.metadata.formType}, ${l.improvements.structures.length} structure(s), ${l.salesComparison.comparables.length} comparable(s), ${l.unmappedFields.length} unmapped field(s), ${s.length} attachment(s)`
  ), {
    sourceFormat: "3.6",
    formType: l.metadata.formType,
    data: l,
    attachments: s,
    report: u
  };
}
const Wr = "http://www.mismo.org/residential/2009/schemas", Qr = "http://www.w3.org/1999/xlink", Jr = "http://www.datamodelextension.org", Kr = "3.6.0366";
function es() {
  return X("MESSAGE", {
    "xmlns:xlink": Qr,
    xmlns: Wr,
    "xmlns:gse": Jr,
    MISMOReferenceModelIdentifier: Kr
  });
}
function S(e, t) {
  const n = t.split("/");
  let r = e;
  for (const s of n) {
    const i = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(s);
    if (!i) return r;
    const u = i[2] === void 0 ? 0 : Number(i[2]), l = r.children.filter((o) => o.name === i[1]);
    for (; l.length <= u; ) {
      const o = X(i[1]);
      r.children.push(o), l.push(o);
    }
    r = l[u];
  }
  return r;
}
function q(e, t, n) {
  n == null || n === "" || a(e, t, String(n));
}
function ts(e, t, n) {
  const r = S(e, t);
  for (const [s, i] of Object.entries(n))
    i != null && i !== "" && (r.attrs[s] = String(i));
  return r;
}
function ns(e, t = {}) {
  var d, _, w, L, K, z, te, ne, pe, ae, Ee, Te, Ae, de, he, me, ge, Ie, Ne, Se, Oe, Re, Ce, Pe, _e, ye, Le, Me, be, we, Ue, De, $e, xe, Ve, Fe, ve, Ye, Be, je, Ge, He, ke, Xe, qe, ze, Ze, We, Qe, Je, Ke, et, tt;
  const n = fe("compose", t), r = Tt({ sourceFormat: ((d = e == null ? void 0 : e.metadata) == null ? void 0 : d.sourceFormat) || "3.6", targetFormat: "3.6" });
  r.formType = t.formType || ((_ = e == null ? void 0 : e.metadata) == null ? void 0 : _.formType) || "URAR";
  const s = es(), i = S(s, Xr), u = (p, O = "") => Or(i, p) || O, l = ts(i, "PROPERTIES/PROPERTY", { ValuationUseType: "SubjectProperty" });
  if (a(l, "ADDRESS/AddressLineText", (L = (w = e == null ? void 0 : e.subject) == null ? void 0 : w.address) == null ? void 0 : L.street), a(l, "ADDRESS/AddressAdditionalLineText", (z = (K = e == null ? void 0 : e.subject) == null ? void 0 : K.address) == null ? void 0 : z.unit), a(l, "ADDRESS/CityName", (ne = (te = e == null ? void 0 : e.subject) == null ? void 0 : te.address) == null ? void 0 : ne.city), a(l, "ADDRESS/StateCode", (ae = (pe = e == null ? void 0 : e.subject) == null ? void 0 : pe.address) == null ? void 0 : ae.state), a(l, "ADDRESS/PostalCode", (Te = (Ee = e == null ? void 0 : e.subject) == null ? void 0 : Ee.address) == null ? void 0 : Te.zip), a(l, "ADDRESS/CountyName", (de = (Ae = e == null ? void 0 : e.subject) == null ? void 0 : Ae.address) == null ? void 0 : de.county), a(l, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", (he = e == null ? void 0 : e.subject) == null ? void 0 : he.legalDescription), (me = e == null ? void 0 : e.subject) != null && me.parcelId) {
    const p = S(l, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION");
    p.attrs.ParcelIdentificationType = "AssessorUnformattedIdentifier", a(p, "ParcelIdentifier", e.subject.parcelId);
  }
  q(l, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", (ge = e == null ? void 0 : e.site) == null ? void 0 : ge.areaSqFt), a(l, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", (Ie = e == null ? void 0 : e.site) == null ? void 0 : Ie.zoningCode), a(l, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", (Ne = e == null ? void 0 : e.site) == null ? void 0 : Ne.zoningCompliance), a(l, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/NeighborhoodName", (Se = e == null ? void 0 : e.neighborhood) == null ? void 0 : Se.name), a(l, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", (Oe = e == null ? void 0 : e.neighborhood) == null ? void 0 : Oe.locationType), a(l, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/BuiltUpRangeType", (Re = e == null ? void 0 : e.neighborhood) == null ? void 0 : Re.builtUp), a(
    l,
    "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyValueTrendType",
    (Ce = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ce.propertyValuesTrend
  ), a(l, "PROPERTY_DETAIL/OverallQualityRatingCode", (Pe = e == null ? void 0 : e.improvements) == null ? void 0 : Pe.overallQuality), a(l, "PROPERTY_DETAIL/OverallConditionRatingCode", (_e = e == null ? void 0 : e.improvements) == null ? void 0 : _e.overallCondition);
  const o = Array.isArray((ye = e == null ? void 0 : e.improvements) == null ? void 0 : ye.structures) ? e.improvements.structures : [];
  if (o.forEach((p, O) => {
    const I = S(l, `IMPROVEMENTS/IMPROVEMENT[${O}]`), U = S(I, "PROPERTY_UNITS/PROPERTY_UNIT"), D = S(U, "PROPERTY_UNIT_DETAIL"), Z = (p == null ? void 0 : p.structureType) === "ADU";
    if (a(
      S(I, "IMPROVEMENT_DETAIL"),
      "ImprovementType",
      Z || (p == null ? void 0 : p.structureType) === "PrimaryDwelling" ? "Dwelling" : p == null ? void 0 : p.structureType
    ), a(S(I, "IMPROVEMENT_DETAIL"), "PropertyStructureBuiltYear", p == null ? void 0 : p.yearBuilt), q(U, "PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", p == null ? void 0 : p.glaSqFt), a(D, "AccessoryDwellingUnitIndicator", String(Z)), a(D, "BedroomCount", p == null ? void 0 : p.bedrooms), a(D, "RoomCount", p == null ? void 0 : p.totalRooms), a(D, "InteriorConditionRatingCode", p == null ? void 0 : p.conditionRating), a(D, "InteriorQualityRatingCode", p == null ? void 0 : p.qualityRating), (p == null ? void 0 : p.bathrooms) !== null && (p == null ? void 0 : p.bathrooms) !== void 0 && p.bathrooms !== "") {
      const W = Math.floor(Number(p.bathrooms)), Q = Number(p.bathrooms) - W >= 0.5 ? 1 : 0;
      a(D, "FullBathroomCount", String(W)), Q && a(D, "HalfBathroomCount", String(Q));
    }
  }), (((Le = o[0]) == null ? void 0 : Le.defects) || []).forEach((p, O) => {
    const I = S(l, `PROPERTY_DEFECT/DEFECTS/DEFECT[${O}]`), U = S(I, "DEFECT_DETAIL");
    a(U, "DefectComponentLabelType", p == null ? void 0 : p.component), a(U, "DefectItemDescription", p == null ? void 0 : p.description), a(U, "DefectItemAffectsSoundnessStructuralIntegrityIndicator", String((p == null ? void 0 : p.severity) === "Structural")), q(U, "DefectItemEstimatedCostToRepairAmount", p == null ? void 0 : p.costToRepair);
  }), ((be = (Me = e == null ? void 0 : e.assignment) == null ? void 0 : Me.contract) == null ? void 0 : be.salePrice) !== null && ((Ue = (we = e == null ? void 0 : e.assignment) == null ? void 0 : we.contract) == null ? void 0 : Ue.salePrice) !== void 0) {
    const p = S(l, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL");
    a(p, "SalesContractAmount", e.assignment.contract.salePrice), a(p, "SalesContractDate", e.assignment.contract.contractDate), e.assignment.contract.isArmLength !== null && e.assignment.contract.isArmLength !== void 0 && a(p, "ArmsLengthIndicator", String(e.assignment.contract.isArmLength)), e.assignment.contract.concessionAmount !== null && e.assignment.contract.concessionAmount !== void 0 && a(p, "TotalSalesConcessionAmount", e.assignment.contract.concessionAmount);
  }
  (Array.isArray((De = e == null ? void 0 : e.salesComparison) == null ? void 0 : De.comparables) ? e.salesComparison.comparables : []).forEach((p, O) => {
    var Z, W, Q, T;
    const I = S(i, `PROPERTIES/PROPERTY[${O + 1}]`);
    I.attrs.ValuationUseType = "SalesComparable", I.attrs["xlink:label"] = `PROPERTY_SALESCOMP${O + 1}`, a(I, "ADDRESS/AddressLineText", (Z = p == null ? void 0 : p.address) == null ? void 0 : Z.street), a(I, "ADDRESS/CityName", (W = p == null ? void 0 : p.address) == null ? void 0 : W.city), a(I, "ADDRESS/StateCode", (Q = p == null ? void 0 : p.address) == null ? void 0 : Q.state), a(I, "ADDRESS/PostalCode", (T = p == null ? void 0 : p.address) == null ? void 0 : T.zip), q(
      I,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure",
      p == null ? void 0 : p.glaSqFt
    ), a(I, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", p == null ? void 0 : p.condition), a(I, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", p == null ? void 0 : p.quality);
    const U = S(I, "SALES_HISTORIES/SALES_HISTORY");
    a(U, "OwnershipTransferTransactionType", "Sale"), q(U, "OwnershipTransferTransactionAmount", p == null ? void 0 : p.salePrice), a(U, "OwnershipTransferDate", p == null ? void 0 : p.saleDate);
    const D = S(I, "COMPARABLE/COMPARABLE_DETAIL");
    a(D, "PropertyOrdinalNumber", (p == null ? void 0 : p.index) ?? O + 1), q(D, "SalePriceNetTotalAdjustmentAmount", p == null ? void 0 : p.netAdjustment), q(D, "AdjustedSalesPriceAmount", p == null ? void 0 : p.adjustedSalePrice), q(D, "ProximityToSubjectDistanceLinearMeasure", p == null ? void 0 : p.proximityMiles), a(D, "ComparableWeightType", p == null ? void 0 : p.weight);
  });
  const E = (p, O) => {
    const I = X("PARTY");
    I.children.push(X("ROLES", {}, "", [X("ROLE", {}, "", [X("ROLE_DETAIL", {}, "", [X("PartyRoleType", {}, p)])])])), O(I), S(s, "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/PARTIES").children.push(I);
  };
  ($e = e == null ? void 0 : e.assignment) != null && $e.lenderName && E("Lender", (p) => {
    const O = S(p, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL");
    if (a(O, "FullName", e.assignment.lenderName), e.assignment.lenderAddress) {
      const I = S(p, "ADDRESSES/ADDRESS");
      a(I, "AddressLineText", e.assignment.lenderAddress);
    }
  }), (xe = e == null ? void 0 : e.assignment) != null && xe.amcName && E("ManagementCompany", (p) => {
    a(S(p, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL"), "FullName", e.assignment.amcName);
  }), ((Fe = (Ve = e == null ? void 0 : e.assignment) == null ? void 0 : Ve.appraiser) != null && Fe.name || (Ye = (ve = e == null ? void 0 : e.assignment) == null ? void 0 : ve.appraiser) != null && Ye.licenseId) && E("Appraiser", (p) => {
    var U, D, Z, W, Q;
    const O = String(((U = e.assignment.appraiser) == null ? void 0 : U.name) || "").trim();
    if (O) {
      const T = O.split(/\s+/), V = T.length > 1 ? T[0] : "", j = T.length > 1 ? T.slice(1).join(" ") : O, se = S(p, "INDIVIDUAL/NAME");
      a(se, "FirstName", V), a(se, "LastName", j);
    }
    const I = S(p, "ROLES/ROLE/LICENSES/LICENSE/LICENSE_DETAIL");
    if (a(I, "LicenseIdentifier", (D = e.assignment.appraiser) == null ? void 0 : D.licenseId), a(I, "LicenseIssuingAuthorityStateCode", (Z = e.assignment.appraiser) == null ? void 0 : Z.state), (W = e.assignment.appraiser) != null && W.licenseType) {
      const T = S(p, "ROLES/ROLE/APPRAISER_LICENSE");
      a(T, "AppraiserLicenseType", e.assignment.appraiser.licenseType);
    }
    (Q = e.assignment.appraiser) != null && Q.companyName && a(S(p, "ROLES/ROLE/APPRAISER/APPRAISER_DETAIL"), "AppraiserCompanyName", e.assignment.appraiser.companyName);
  });
  for (const p of Array.isArray((Be = e == null ? void 0 : e.assignment) == null ? void 0 : Be.borrowerNames) ? e.assignment.borrowerNames : [])
    E("Borrower", (O) => {
      a(S(O, "INDIVIDUAL/NAME"), "FullName", p);
    });
  const A = S(i, "VALUATION_REPORT");
  a(S(A, "VALUATION_REPORT_DETAIL"), "AppraiserFileIdentifier", (je = e == null ? void 0 : e.metadata) == null ? void 0 : je.appraisalId);
  const R = S(A, "APPROACH_TO_VALUE/SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL");
  a(R, "SalesComparisonCommentDescription", (Ge = e == null ? void 0 : e.salesComparison) == null ? void 0 : Ge.comments), q(R, "ValueIndicatedBySalesComparisonAmount", (He = e == null ? void 0 : e.reconciliation) == null ? void 0 : He.salesComparisonValue), ((ke = e == null ? void 0 : e.reconciliation) == null ? void 0 : ke.costApproachValue) !== null && ((Xe = e == null ? void 0 : e.reconciliation) == null ? void 0 : Xe.costApproachValue) !== void 0 && q(
    S(A, "APPROACH_TO_VALUE/COST_APPROACH/COST_APPROACH_DETAIL"),
    "ValueIndicatedByCostApproachAmount",
    e.reconciliation.costApproachValue
  ), ((qe = e == null ? void 0 : e.reconciliation) == null ? void 0 : qe.incomeApproachValue) !== null && ((ze = e == null ? void 0 : e.reconciliation) == null ? void 0 : ze.incomeApproachValue) !== void 0 && q(
    S(A, "APPROACH_TO_VALUE/INCOME_APPROACH/INCOME_APPROACH_DETAIL"),
    "ValueIndicatedByIncomeApproachAmount",
    e.reconciliation.incomeApproachValue
  );
  const P = S(A, "VALUATION_RECONCILIATION"), g = S(P, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL");
  q(g, "OpinionOfValueAmount", (Ze = e == null ? void 0 : e.reconciliation) == null ? void 0 : Ze.indicatedValue), a(g, "AppraisalReportEffectiveDate", (We = e == null ? void 0 : e.metadata) == null ? void 0 : We.effectiveDate), a(g, "PropertyAsIsConditionRatingCode", (Qe = e == null ? void 0 : e.reconciliation) == null ? void 0 : Qe.asIsCondition), a(P, "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription", (Je = e == null ? void 0 : e.reconciliation) == null ? void 0 : Je.finalComments);
  const C = Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : [];
  if (C.length) {
    const p = S(A, "VALUATION_COMMENTARIES");
    for (const O of C) {
      const I = X("VALUATION_COMMENTARY");
      p.children.push(I), a(I, "ValuationAnalysisCategoryType", (O == null ? void 0 : O.title) || "General Addendum"), a(I, "ValuationCommentText", O == null ? void 0 : O.text);
    }
  }
  a(
    s,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    (Ke = e == null ? void 0 : e.metadata) == null ? void 0 : Ke.reportDate
  ), a(
    s,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DOCUMENT_CLASSIFICATION/DOCUMENT_CLASSES/DOCUMENT_CLASS/DocumentType",
    "AppraisalReport"
  );
  let $ = 0;
  const y = [];
  for (const p of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    if (!(!p || !p.path)) {
      if (p.format && p.format !== "3.6") {
        y.push(p);
        continue;
      }
      a(i, p.path, p.value) ? $ += 1 : Nt(r, {
        sourcePath: p.path,
        reason: "Unmapped 3.6 field could not be rebuilt at its recorded path",
        value: p.value
      });
    }
  if ($ && St(r, `Restored ${$} unmapped 3.6 field(s) at their original paths.`), y.length && t.spilloverToAddendum !== !1) {
    const p = un(y);
    if (p) {
      const O = S(A, "VALUATION_COMMENTARIES"), I = X("VALUATION_COMMENTARY");
      O.children.push(I), a(I, "ValuationAnalysisCategoryType", "OtherSources"), a(I, "ValuationCommentText", p), ln(r, {
        sourcePaths: y.map((U) => U.path),
        targetPath: "VALUATION_REPORT/VALUATION_COMMENTARIES/VALUATION_COMMENTARY",
        strategy: "addendum",
        note: `${y.length} source-format field(s) had no 3.6 data point and were appended as a commentary`
      });
    }
  } else if (y.length)
    for (const p of y)
      Nt(r, {
        sourcePath: p.path,
        reason: "No 3.6 representation and spillover disabled",
        value: p.value
      });
  u("PROPERTIES/PROPERTY/ADDRESS/AddressLineText") || pt(r, { targetPath: "PROPERTIES/PROPERTY/ADDRESS/AddressLineText" }), (((et = e == null ? void 0 : e.reconciliation) == null ? void 0 : et.indicatedValue) === null || ((tt = e == null ? void 0 : e.reconciliation) == null ? void 0 : tt.indicatedValue) === void 0) && pt(r, { targetPath: "VALUATION_RECONCILIATION_SUMMARY_DETAIL/OpinionOfValueAmount", severity: "error" });
  const v = sn(en(s), t.attachments || []);
  return cn(r), n.info(`UAD 3.6 composed: ${r.message}`), { xml: v, report: r };
}
function rs(e) {
  if (typeof e != "string" || e.trim() === "") return "unknown";
  const t = (/<(?!\?|!)([A-Za-z_][\w.:-]*)/.exec(e) || [])[1] || "";
  if (t === "VALUATION_RESPONSE") return "2.6";
  if (t === "MESSAGE") {
    const n = /MISMOReferenceModelIdentifier\s*=\s*"([^"]+)"/.exec(e);
    return !n || n[1].startsWith("3.6") ? "3.6" : "custom";
  }
  return "unknown";
}
function ss(e, t = {}) {
  const n = fe("detect", t), r = t.sourceFormat || rs(e);
  if (n.info(`format detected: ${r}`), r === "3.6") return Zr(e, t);
  if (r === "2.6") return Hr(e, t);
  throw new Error(`uad.js: unsupported or unknown UAD format (${r}).`);
}
function is(e, t = {}) {
  var r;
  const n = t.target || "3.6";
  if (n === "3.6") return ns(e, { ...t, formType: t.formType || "URAR" });
  if (n === "2.6") {
    const s = t.formType || ((r = e == null ? void 0 : e.metadata) == null ? void 0 : r.formType) || "1004";
    if (s !== "1004" && s !== "URAR")
      throw new Error(`uad.js: UAD 2.6 output supports Form 1004 only in v1.0 (got "${s}").`);
    return vr(e, { ...t, formType: "1004" });
  }
  throw new Error(`uad.js: unsupported target format "${n}" (use "2.6" or "3.6").`);
}
function us(e, t = {}) {
  const n = ss(e, t), { xml: r, report: s } = is(n.data, {
    ...t,
    report: n.report,
    attachments: n.attachments
  });
  return { xml: r, data: n.data, attachments: n.attachments, report: s };
}
export {
  en as buildXml,
  is as composeUad,
  us as convertUad,
  fe as createLogger,
  Tt as createReport,
  pn as createUad36Record,
  rs as detectUadFormat,
  cn as finalizeReport,
  ss as parseUad,
  Jt as parseXml,
  sn as rehydrateBase64,
  nn as stripBase64,
  Yr as uad36Defaults
};
