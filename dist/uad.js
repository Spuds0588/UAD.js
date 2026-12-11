var Dn = {}, Yt = {};
(function(e) {
  const t = ":A-Za-z_\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD", n = t + "\\-.\\d\\u00B7\\u0300-\\u036F\\u203F-\\u2040", o = "[" + t + "][" + n + "]*", i = new RegExp("^" + o + "$"), u = function(c, d) {
    const A = [];
    let T = d.exec(c);
    for (; T; ) {
      const V = [];
      V.startIndex = d.lastIndex - T[0].length;
      const P = T.length;
      for (let $ = 0; $ < P; $++)
        V.push(T[$]);
      A.push(V), T = d.exec(c);
    }
    return A;
  }, p = function(c) {
    const d = i.exec(c);
    return !(d === null || typeof d > "u");
  };
  e.isExist = function(c) {
    return typeof c < "u";
  }, e.isEmptyObject = function(c) {
    return Object.keys(c).length === 0;
  }, e.merge = function(c, d, A) {
    if (d) {
      const T = Object.keys(d), V = T.length;
      for (let P = 0; P < V; P++)
        A === "strict" ? c[T[P]] = [d[T[P]]] : c[T[P]] = d[T[P]];
    }
  }, e.getValue = function(c) {
    return e.isExist(c) ? c : "";
  };
  const s = [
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
  ], r = ["__proto__", "constructor", "prototype"];
  e.isName = p, e.getAllMatches = u, e.nameRegexp = o, e.DANGEROUS_PROPERTY_NAMES = s, e.criticalProperties = r;
})(Yt);
const on = Yt, uo = {
  allowBooleanAttributes: !1,
  //A tag can have attributes without any value
  unpairedTags: []
};
Dn.validate = function(e, t) {
  t = Object.assign({}, uo, t);
  const n = [];
  let o = !1, i = !1;
  e[0] === "\uFEFF" && (e = e.substr(1));
  for (let u = 0; u < e.length; u++)
    if (e[u] === "<" && e[u + 1] === "?") {
      if (u += 2, u = Nn(e, u), u.err) return u;
    } else if (e[u] === "<") {
      let p = u;
      if (u++, e[u] === "!") {
        u = Rn(e, u);
        continue;
      } else {
        let s = !1;
        e[u] === "/" && (s = !0, u++);
        let r = "";
        for (; u < e.length && e[u] !== ">" && e[u] !== " " && e[u] !== "	" && e[u] !== `
` && e[u] !== "\r"; u++)
          r += e[u];
        if (r = r.trim(), r[r.length - 1] === "/" && (r = r.substring(0, r.length - 1), u--), !Ao(r)) {
          let A;
          return r.trim().length === 0 ? A = "Invalid space after '<'." : A = "Tag '" + r + "' is an invalid name.", K("InvalidTag", A, Ae(e, u));
        }
        const c = po(e, u);
        if (c === !1)
          return K("InvalidAttr", "Attributes for '" + r + "' have open quote.", Ae(e, u));
        let d = c.value;
        if (u = c.index, d[d.length - 1] === "/") {
          const A = u - d.length;
          d = d.substring(0, d.length - 1);
          const T = On(d, t);
          if (T === !0)
            o = !0;
          else
            return K(T.err.code, T.err.msg, Ae(e, A + T.err.line));
        } else if (s)
          if (c.tagClosed) {
            if (d.trim().length > 0)
              return K("InvalidTag", "Closing tag '" + r + "' can't have attributes or invalid starting.", Ae(e, p));
            if (n.length === 0)
              return K("InvalidTag", "Closing tag '" + r + "' has not been opened.", Ae(e, p));
            {
              const A = n.pop();
              if (r !== A.tagName) {
                let T = Ae(e, A.tagStartPos);
                return K(
                  "InvalidTag",
                  "Expected closing tag '" + A.tagName + "' (opened in line " + T.line + ", col " + T.col + ") instead of closing tag '" + r + "'.",
                  Ae(e, p)
                );
              }
              n.length == 0 && (i = !0);
            }
          } else return K("InvalidTag", "Closing tag '" + r + "' doesn't have proper closing.", Ae(e, u));
        else {
          const A = On(d, t);
          if (A !== !0)
            return K(A.err.code, A.err.msg, Ae(e, u - d.length + A.err.line));
          if (i === !0)
            return K("InvalidXml", "Multiple possible root nodes found.", Ae(e, u));
          t.unpairedTags.indexOf(r) !== -1 || n.push({ tagName: r, tagStartPos: p }), o = !0;
        }
        for (u++; u < e.length; u++)
          if (e[u] === "<")
            if (e[u + 1] === "!") {
              u++, u = Rn(e, u);
              continue;
            } else if (e[u + 1] === "?") {
              if (u = Nn(e, ++u), u.err) return u;
            } else
              break;
          else if (e[u] === "&") {
            const A = ao(e, u);
            if (A == -1)
              return K("InvalidChar", "char '&' is not expected.", Ae(e, u));
            u = A;
          } else if (i === !0 && !Sn(e[u]))
            return K("InvalidXml", "Extra text at the end", Ae(e, u));
        e[u] === "<" && u--;
      }
    } else {
      if (Sn(e[u]))
        continue;
      return K("InvalidChar", "char '" + e[u] + "' is not expected.", Ae(e, u));
    }
  if (o) {
    if (n.length == 1)
      return K("InvalidTag", "Unclosed tag '" + n[0].tagName + "'.", Ae(e, n[0].tagStartPos));
    if (n.length > 0)
      return K("InvalidXml", "Invalid '" + JSON.stringify(n.map((u) => u.tagName), null, 4).replace(/\r?\n/g, "") + "' found.", { line: 1, col: 1 });
  } else return K("InvalidXml", "Start tag expected.", 1);
  return !0;
};
function Sn(e) {
  return e === " " || e === "	" || e === `
` || e === "\r";
}
function Nn(e, t) {
  const n = t;
  for (; t < e.length; t++)
    if (e[t] == "?" || e[t] == " ") {
      const o = e.substr(n, t - n);
      if (t > 5 && o === "xml")
        return K("InvalidXml", "XML declaration allowed only at the start of the document.", Ae(e, t));
      if (e[t] == "?" && e[t + 1] == ">") {
        t++;
        break;
      } else
        continue;
    }
  return t;
}
function Rn(e, t) {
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
const lo = '"', co = "'";
function po(e, t) {
  let n = "", o = "", i = !1;
  for (; t < e.length; t++) {
    if (e[t] === lo || e[t] === co)
      o === "" ? o = e[t] : o !== e[t] || (o = "");
    else if (e[t] === ">" && o === "") {
      i = !0;
      break;
    }
    n += e[t];
  }
  return o !== "" ? !1 : {
    value: n,
    index: t,
    tagClosed: i
  };
}
const fo = new RegExp(`(\\s*)([^\\s=]+)(\\s*=)?(\\s*(['"])(([\\s\\S])*?)\\5)?`, "g");
function On(e, t) {
  const n = on.getAllMatches(e, fo), o = {};
  for (let i = 0; i < n.length; i++) {
    if (n[i][1].length === 0)
      return K("InvalidAttr", "Attribute '" + n[i][2] + "' has no space in starting.", Ft(n[i]));
    if (n[i][3] !== void 0 && n[i][4] === void 0)
      return K("InvalidAttr", "Attribute '" + n[i][2] + "' is without value.", Ft(n[i]));
    if (n[i][3] === void 0 && !t.allowBooleanAttributes)
      return K("InvalidAttr", "boolean attribute '" + n[i][2] + "' is not allowed.", Ft(n[i]));
    const u = n[i][2];
    if (!Eo(u))
      return K("InvalidAttr", "Attribute '" + u + "' is an invalid name.", Ft(n[i]));
    if (!o.hasOwnProperty(u))
      o[u] = 1;
    else
      return K("InvalidAttr", "Attribute '" + u + "' is repeated.", Ft(n[i]));
  }
  return !0;
}
function To(e, t) {
  let n = /\d/;
  for (e[t] === "x" && (t++, n = /[\da-fA-F]/); t < e.length; t++) {
    if (e[t] === ";")
      return t;
    if (!e[t].match(n))
      break;
  }
  return -1;
}
function ao(e, t) {
  if (t++, e[t] === ";")
    return -1;
  if (e[t] === "#")
    return t++, To(e, t);
  let n = 0;
  for (; t < e.length; t++, n++)
    if (!(e[t].match(/\w/) && n < 20)) {
      if (e[t] === ";")
        break;
      return -1;
    }
  return t;
}
function K(e, t, n) {
  return {
    err: {
      code: e,
      msg: t,
      line: n.line || n,
      col: n.col
    }
  };
}
function Eo(e) {
  return on.isName(e);
}
function Ao(e) {
  return on.isName(e);
}
function Ae(e, t) {
  const n = e.substring(0, t).split(/\r?\n/);
  return {
    line: n.length,
    // column number is last line's length + 1, because column numbering starts at 1:
    col: n[n.length - 1].length + 1
  };
}
function Ft(e) {
  return e.startIndex + e[1].length;
}
var rn = {};
const { DANGEROUS_PROPERTY_NAMES: wn, criticalProperties: ho } = Yt, bn = (e) => wn.includes(e) ? "__" + e : e, Fn = {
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
  onDangerousProperty: bn
};
function mo(e, t) {
  if (typeof e != "string")
    return;
  const n = e.toLowerCase();
  if (wn.some((o) => n === o.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
  if (ho.some((o) => n === o.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
}
function $n(e) {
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
  } : $n(!0);
}
const Io = function(e) {
  const t = Object.assign({}, Fn, e), n = [
    { value: t.attributeNamePrefix, name: "attributeNamePrefix" },
    { value: t.attributesGroupName, name: "attributesGroupName" },
    { value: t.textNodeName, name: "textNodeName" },
    { value: t.cdataPropName, name: "cdataPropName" },
    { value: t.commentPropName, name: "commentPropName" }
  ];
  for (const { value: o, name: i } of n)
    o && mo(o, i);
  return t.onDangerousProperty === null && (t.onDangerousProperty = bn), t.processEntities = $n(t.processEntities), t;
};
rn.buildOptions = Io;
rn.defaultOptions = Fn;
class go {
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
var So = go;
const vn = Yt;
let No = class {
  constructor(t) {
    this.suppressValidationErr = !t, this.options = t || {};
  }
  readDocType(t, n) {
    const o = /* @__PURE__ */ Object.create(null);
    let i = 0;
    if (t[n + 3] === "O" && t[n + 4] === "C" && t[n + 5] === "T" && t[n + 6] === "Y" && t[n + 7] === "P" && t[n + 8] === "E") {
      n = n + 9;
      let u = 1, p = !1, s = !1, r = "";
      for (; n < t.length; n++)
        if (t[n] === "<" && !s) {
          if (p && Fe(t, "!ENTITY", n)) {
            n += 7;
            let c, d;
            if ([c, d, n] = this.readEntityExp(t, n + 1, this.suppressValidationErr), d.indexOf("&") === -1) {
              if (this.options.enabled !== !1 && this.options.maxEntityCount != null && i >= this.options.maxEntityCount)
                throw new Error(
                  `Entity count (${i + 1}) exceeds maximum allowed (${this.options.maxEntityCount})`
                );
              const A = c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
              o[c] = {
                regx: RegExp(`&${A};`, "g"),
                val: d
              }, i++;
            }
          } else if (p && Fe(t, "!ELEMENT", n)) {
            n += 8;
            const { index: c } = this.readElementExp(t, n + 1);
            n = c;
          } else if (p && Fe(t, "!ATTLIST", n))
            n += 8;
          else if (p && Fe(t, "!NOTATION", n)) {
            n += 9;
            const { index: c } = this.readNotationExp(t, n + 1, this.suppressValidationErr);
            n = c;
          } else if (Fe(t, "!--", n))
            s = !0;
          else
            throw new Error("Invalid DOCTYPE");
          u++, r = "";
        } else if (t[n] === ">") {
          if (s ? t[n - 1] === "-" && t[n - 2] === "-" && (s = !1, u--) : u--, u === 0)
            break;
        } else t[n] === "[" ? p = !0 : r += t[n];
      if (u !== 0)
        throw new Error("Unclosed DOCTYPE");
    } else
      throw new Error("Invalid Tag instead of DOCTYPE");
    return { entities: o, i: n };
  }
  readEntityExp(t, n) {
    n = he(t, n);
    let o = "";
    for (; n < t.length && !/\s/.test(t[n]) && t[n] !== '"' && t[n] !== "'"; )
      o += t[n], n++;
    if ($t(o), n = he(t, n), !this.suppressValidationErr) {
      if (t.substring(n, n + 6).toUpperCase() === "SYSTEM")
        throw new Error("External entities are not supported");
      if (t[n] === "%")
        throw new Error("Parameter entities are not supported");
    }
    let i = "";
    if ([n, i] = this.readIdentifierVal(t, n, "entity"), this.options.enabled !== !1 && this.options.maxEntitySize != null && i.length > this.options.maxEntitySize)
      throw new Error(
        `Entity "${o}" size (${i.length}) exceeds maximum allowed size (${this.options.maxEntitySize})`
      );
    return n--, [o, i, n];
  }
  readNotationExp(t, n) {
    n = he(t, n);
    let o = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      o += t[n], n++;
    !this.suppressValidationErr && $t(o), n = he(t, n);
    const i = t.substring(n, n + 6).toUpperCase();
    if (!this.suppressValidationErr && i !== "SYSTEM" && i !== "PUBLIC")
      throw new Error(`Expected SYSTEM or PUBLIC, found "${i}"`);
    n += i.length, n = he(t, n);
    let u = null, p = null;
    if (i === "PUBLIC")
      [n, u] = this.readIdentifierVal(t, n, "publicIdentifier"), n = he(t, n), (t[n] === '"' || t[n] === "'") && ([n, p] = this.readIdentifierVal(t, n, "systemIdentifier"));
    else if (i === "SYSTEM" && ([n, p] = this.readIdentifierVal(t, n, "systemIdentifier"), !this.suppressValidationErr && !p))
      throw new Error("Missing mandatory system identifier for SYSTEM notation");
    return { notationName: o, publicIdentifier: u, systemIdentifier: p, index: --n };
  }
  readIdentifierVal(t, n, o) {
    let i = "";
    const u = t[n];
    if (u !== '"' && u !== "'")
      throw new Error(`Expected quoted string, found "${u}"`);
    for (n++; n < t.length && t[n] !== u; )
      i += t[n], n++;
    if (t[n] !== u)
      throw new Error(`Unterminated ${o} value`);
    return n++, [n, i];
  }
  readElementExp(t, n) {
    n = he(t, n);
    let o = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      o += t[n], n++;
    if (!this.suppressValidationErr && !vn.isName(o))
      throw new Error(`Invalid element name: "${o}"`);
    n = he(t, n);
    let i = "";
    if (t[n] === "E" && Fe(t, "MPTY", n))
      n += 4;
    else if (t[n] === "A" && Fe(t, "NY", n))
      n += 2;
    else if (t[n] === "(") {
      for (n++; n < t.length && t[n] !== ")"; )
        i += t[n], n++;
      if (t[n] !== ")")
        throw new Error("Unterminated content model");
    } else if (!this.suppressValidationErr)
      throw new Error(`Invalid Element Expression, found "${t[n]}"`);
    return {
      elementName: o,
      contentModel: i.trim(),
      index: n
    };
  }
  readAttlistExp(t, n) {
    n = he(t, n);
    let o = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      o += t[n], n++;
    $t(o), n = he(t, n);
    let i = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      i += t[n], n++;
    if (!$t(i))
      throw new Error(`Invalid attribute name: "${i}"`);
    n = he(t, n);
    let u = "";
    if (t.substring(n, n + 8).toUpperCase() === "NOTATION") {
      if (u = "NOTATION", n += 8, n = he(t, n), t[n] !== "(")
        throw new Error(`Expected '(', found "${t[n]}"`);
      n++;
      let s = [];
      for (; n < t.length && t[n] !== ")"; ) {
        let r = "";
        for (; n < t.length && t[n] !== "|" && t[n] !== ")"; )
          r += t[n], n++;
        if (r = r.trim(), !$t(r))
          throw new Error(`Invalid notation name: "${r}"`);
        s.push(r), t[n] === "|" && (n++, n = he(t, n));
      }
      if (t[n] !== ")")
        throw new Error("Unterminated list of notations");
      n++, u += " (" + s.join("|") + ")";
    } else {
      for (; n < t.length && !/\s/.test(t[n]); )
        u += t[n], n++;
      const s = ["CDATA", "ID", "IDREF", "IDREFS", "ENTITY", "ENTITIES", "NMTOKEN", "NMTOKENS"];
      if (!this.suppressValidationErr && !s.includes(u.toUpperCase()))
        throw new Error(`Invalid attribute type: "${u}"`);
    }
    n = he(t, n);
    let p = "";
    return t.substring(n, n + 8).toUpperCase() === "#REQUIRED" ? (p = "#REQUIRED", n += 8) : t.substring(n, n + 7).toUpperCase() === "#IMPLIED" ? (p = "#IMPLIED", n += 7) : [n, p] = this.readIdentifierVal(t, n, "ATTLIST"), {
      elementName: o,
      attributeName: i,
      attributeType: u,
      defaultValue: p,
      index: n
    };
  }
};
const he = (e, t) => {
  for (; t < e.length && /\s/.test(e[t]); )
    t++;
  return t;
};
function Fe(e, t, n) {
  for (let o = 0; o < t.length; o++)
    if (t[o] !== e[n + o + 1]) return !1;
  return !0;
}
function $t(e) {
  if (vn.isName(e))
    return e;
  throw new Error(`Invalid entity name ${e}`);
}
var Ro = No;
const Oo = /^[-+]?0x[a-fA-F0-9]+$/, Po = /^([\-\+])?(0*)([0-9]*(\.[0-9]*)?)$/, Co = {
  hex: !0,
  // oct: false,
  leadingZeros: !0,
  decimalPoint: ".",
  eNotation: !0
  //skipLike: /regex/
};
function _o(e, t = {}) {
  if (t = Object.assign({}, Co, t), !e || typeof e != "string") return e;
  let n = e.trim();
  if (t.skipLike !== void 0 && t.skipLike.test(n)) return e;
  if (e === "0") return 0;
  if (t.hex && Oo.test(n))
    return Lo(n, 16);
  if (n.search(/[eE]/) !== -1) {
    const o = n.match(/^([-\+])?(0*)([0-9]*(\.[0-9]*)?[eE][-\+]?[0-9]+)$/);
    if (o) {
      if (t.leadingZeros)
        n = (o[1] || "") + o[3];
      else if (!(o[2] === "0" && o[3][0] === ".")) return e;
      return t.eNotation ? Number(n) : e;
    } else
      return e;
  } else {
    const o = Po.exec(n);
    if (o) {
      const i = o[1], u = o[2];
      let p = yo(o[3]);
      if (!t.leadingZeros && u.length > 0 && i && n[2] !== ".") return e;
      if (!t.leadingZeros && u.length > 0 && !i && n[1] !== ".") return e;
      if (t.leadingZeros && u === e) return 0;
      {
        const s = Number(n), r = "" + s;
        return r.search(/[eE]/) !== -1 ? t.eNotation ? s : e : n.indexOf(".") !== -1 ? r === "0" && p === "" || r === p || i && r === "-" + p ? s : e : u ? p === r || i + p === r ? s : e : n === r || n === i + r ? s : e;
      }
    } else
      return e;
  }
}
function yo(e) {
  return e && e.indexOf(".") !== -1 && (e = e.replace(/0+$/, ""), e === "." ? e = "0" : e[0] === "." ? e = "0" + e : e[e.length - 1] === "." && (e = e.substr(0, e.length - 1))), e;
}
function Lo(e, t) {
  if (parseInt) return parseInt(e, t);
  if (Number.parseInt) return Number.parseInt(e, t);
  if (window && window.parseInt) return window.parseInt(e, t);
  throw new Error("parseInt, Number.parseInt, window.parseInt are not supported");
}
var Mo = _o;
function Uo(e) {
  return typeof e == "function" ? e : Array.isArray(e) ? (t) => {
    for (const n of e)
      if (typeof n == "string" && t === n || n instanceof RegExp && n.test(t))
        return !0;
  } : () => !1;
}
var Do = Uo;
const Gt = Yt, je = So, wo = Ro, bo = Mo, Fo = Do;
let $o = class {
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
      num_dec: { regex: /&#([0-9]{1,7});/g, val: (n, o) => Pn(o, 10, "&#") },
      num_hex: { regex: /&#x([0-9a-fA-F]{1,6});/g, val: (n, o) => Pn(o, 16, "&#x") }
    }, this.addExternalEntities = vo, this.parseXml = Bo, this.parseTextData = jo, this.resolveNameSpace = Yo, this.buildAttributesMap = xo, this.isItStopNode = Xo, this.replaceEntitiesValue = Go, this.readStopNodeData = zo, this.saveTextToParentTag = Ho, this.addChild = ko, this.ignoreAttributesFn = Fo(this.options.ignoreAttributes), this.entityExpansionCount = 0, this.currentExpandedLength = 0, this.options.stopNodes && this.options.stopNodes.length > 0) {
      this.stopNodesExact = /* @__PURE__ */ new Set(), this.stopNodesWildcard = /* @__PURE__ */ new Set();
      for (let n = 0; n < this.options.stopNodes.length; n++) {
        const o = this.options.stopNodes[n];
        typeof o == "string" && (o.startsWith("*.") ? this.stopNodesWildcard.add(o.substring(2)) : this.stopNodesExact.add(o));
      }
    }
  }
};
function vo(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const o = t[n], i = o.replace(/[.\-+*:]/g, "\\.");
    this.lastEntities[o] = {
      regex: new RegExp("&" + i + ";", "g"),
      val: e[o]
    };
  }
}
function jo(e, t, n, o, i, u, p) {
  if (e !== void 0 && (this.options.trimValues && !o && (e = e.trim()), e.length > 0)) {
    p || (e = this.replaceEntitiesValue(e, t, n));
    const s = this.options.tagValueProcessor(t, e, n, i, u);
    return s == null ? e : typeof s != typeof e || s !== e ? s : this.options.trimValues ? en(e, this.options.parseTagValue, this.options.numberParseOptions) : e.trim() === e ? en(e, this.options.parseTagValue, this.options.numberParseOptions) : e;
  }
}
function Yo(e) {
  if (this.options.removeNSPrefix) {
    const t = e.split(":"), n = e.charAt(0) === "/" ? "/" : "";
    if (t[0] === "xmlns")
      return "";
    t.length === 2 && (e = n + t[1]);
  }
  return e;
}
const Vo = new RegExp(`([^\\s=]+)\\s*(=\\s*(['"])([\\s\\S]*?)\\3)?`, "gm");
function xo(e, t, n) {
  if (this.options.ignoreAttributes !== !0 && typeof e == "string") {
    const o = Gt.getAllMatches(e, Vo), i = o.length, u = {};
    for (let p = 0; p < i; p++) {
      const s = this.resolveNameSpace(o[p][1]);
      if (this.ignoreAttributesFn(s, t))
        continue;
      let r = o[p][4], c = this.options.attributeNamePrefix + s;
      if (s.length)
        if (this.options.transformAttributeName && (c = this.options.transformAttributeName(c)), c = Wo(c, this.options), r !== void 0) {
          this.options.trimValues && (r = r.trim()), r = this.replaceEntitiesValue(r, n, t);
          const d = this.options.attributeValueProcessor(s, r, t);
          d == null ? u[c] = r : typeof d != typeof r || d !== r ? u[c] = d : u[c] = en(
            r,
            this.options.parseAttributeValue,
            this.options.numberParseOptions
          );
        } else this.options.allowBooleanAttributes && (u[c] = !0);
    }
    if (!Object.keys(u).length)
      return;
    if (this.options.attributesGroupName) {
      const p = {};
      return p[this.options.attributesGroupName] = u, p;
    }
    return u;
  }
}
const Bo = function(e) {
  e = e.replace(/\r\n?/g, `
`);
  const t = new je("!xml");
  let n = t, o = "", i = "";
  this.entityExpansionCount = 0, this.currentExpandedLength = 0;
  const u = new wo(this.options.processEntities);
  for (let p = 0; p < e.length; p++)
    if (e[p] === "<")
      if (e[p + 1] === "/") {
        const r = $e(e, ">", p, "Closing Tag is not closed.");
        let c = e.substring(p + 2, r).trim();
        if (this.options.removeNSPrefix) {
          const T = c.indexOf(":");
          T !== -1 && (c = c.substr(T + 1));
        }
        this.options.transformTagName && (c = this.options.transformTagName(c)), n && (o = this.saveTextToParentTag(o, n, i));
        const d = i.substring(i.lastIndexOf(".") + 1);
        if (c && this.options.unpairedTags.indexOf(c) !== -1)
          throw new Error(`Unpaired tag can not be used as closing tag: </${c}>`);
        let A = 0;
        d && this.options.unpairedTags.indexOf(d) !== -1 ? (A = i.lastIndexOf(".", i.lastIndexOf(".") - 1), this.tagsNodeStack.pop()) : A = i.lastIndexOf("."), i = i.substring(0, A), n = this.tagsNodeStack.pop(), o = "", p = r;
      } else if (e[p + 1] === "?") {
        let r = Jt(e, p, !1, "?>");
        if (!r) throw new Error("Pi Tag is not closed.");
        if (o = this.saveTextToParentTag(o, n, i), !(this.options.ignoreDeclaration && r.tagName === "?xml" || this.options.ignorePiTags)) {
          const c = new je(r.tagName);
          c.add(this.options.textNodeName, ""), r.tagName !== r.tagExp && r.attrExpPresent && (c[":@"] = this.buildAttributesMap(r.tagExp, i, r.tagName)), this.addChild(n, c, i, p);
        }
        p = r.closeIndex + 1;
      } else if (e.substr(p + 1, 3) === "!--") {
        const r = $e(e, "-->", p + 4, "Comment is not closed.");
        if (this.options.commentPropName) {
          const c = e.substring(p + 4, r - 2);
          o = this.saveTextToParentTag(o, n, i), n.add(this.options.commentPropName, [{ [this.options.textNodeName]: c }]);
        }
        p = r;
      } else if (e.substr(p + 1, 2) === "!D") {
        const r = u.readDocType(e, p);
        this.docTypeEntities = r.entities, p = r.i;
      } else if (e.substr(p + 1, 2) === "![") {
        const r = $e(e, "]]>", p, "CDATA is not closed.") - 2, c = e.substring(p + 9, r);
        o = this.saveTextToParentTag(o, n, i);
        let d = this.parseTextData(c, n.tagname, i, !0, !1, !0, !0);
        d == null && (d = ""), this.options.cdataPropName ? n.add(this.options.cdataPropName, [{ [this.options.textNodeName]: c }]) : n.add(this.options.textNodeName, d), p = r + 2;
      } else {
        let r = Jt(e, p, this.options.removeNSPrefix), c = r.tagName;
        const d = r.rawTagName;
        let A = r.tagExp, T = r.attrExpPresent, V = r.closeIndex;
        if (this.options.transformTagName) {
          const _ = this.options.transformTagName(c);
          A === c && (A = _), c = _;
        }
        if (this.options.strictReservedNames && (c === this.options.commentPropName || c === this.options.cdataPropName || c === this.options.textNodeName || c === this.options.attributesGroupName))
          throw new Error(`Invalid tag name: ${c}`);
        n && o && n.tagname !== "!xml" && (o = this.saveTextToParentTag(o, n, i, !1));
        const P = n;
        P && this.options.unpairedTags.indexOf(P.tagname) !== -1 && (n = this.tagsNodeStack.pop(), i = i.substring(0, i.lastIndexOf("."))), c !== t.tagname && (i += i ? "." + c : c);
        const $ = p;
        if (this.isItStopNode(this.stopNodesExact, this.stopNodesWildcard, i, c)) {
          let _ = "";
          if (A.length > 0 && A.lastIndexOf("/") === A.length - 1)
            c[c.length - 1] === "/" ? (c = c.substr(0, c.length - 1), i = i.substr(0, i.length - 1), A = c) : A = A.substr(0, A.length - 1), p = r.closeIndex;
          else if (this.options.unpairedTags.indexOf(c) !== -1)
            p = r.closeIndex;
          else {
            const H = this.readStopNodeData(e, d, V + 1);
            if (!H) throw new Error(`Unexpected end of ${d}`);
            p = H.i, _ = H.tagContent;
          }
          const x = new je(c);
          c !== A && T && (x[":@"] = this.buildAttributesMap(A, i, c)), _ && (_ = this.parseTextData(_, c, i, !0, T, !0, !0)), i = i.substr(0, i.lastIndexOf(".")), x.add(this.options.textNodeName, _), this.addChild(n, x, i, $);
        } else {
          if (A.length > 0 && A.lastIndexOf("/") === A.length - 1) {
            if (c[c.length - 1] === "/" ? (c = c.substr(0, c.length - 1), i = i.substr(0, i.length - 1), A = c) : A = A.substr(0, A.length - 1), this.options.transformTagName) {
              const x = this.options.transformTagName(c);
              A === c && (A = x), c = x;
            }
            const _ = new je(c);
            c !== A && T && (_[":@"] = this.buildAttributesMap(A, i, c)), this.addChild(n, _, i, $), i = i.substr(0, i.lastIndexOf("."));
          } else if (this.options.unpairedTags.indexOf(c) !== -1) {
            const _ = new je(c);
            c !== A && T && (_[":@"] = this.buildAttributesMap(A, i)), this.addChild(n, _, i, $), i = i.substr(0, i.lastIndexOf(".")), p = r.closeIndex;
            continue;
          } else {
            const _ = new je(c);
            if (this.tagsNodeStack.length > this.options.maxNestedTags)
              throw new Error("Maximum nested tags exceeded");
            this.tagsNodeStack.push(n), c !== A && T && (_[":@"] = this.buildAttributesMap(A, i, c)), this.addChild(n, _, i), n = _;
          }
          o = "", p = V;
        }
      }
    else
      o += e[p];
  return t.child;
};
function ko(e, t, n, o) {
  this.options.captureMetaData || (o = void 0);
  const i = this.options.updateTag(t.tagname, n, t[":@"]);
  i === !1 || (typeof i == "string" && (t.tagname = i), e.addChild(t, o));
}
const Go = function(e, t, n) {
  if (e.indexOf("&") === -1)
    return e;
  const o = this.options.processEntities;
  if (!o.enabled || o.allowedTags && !o.allowedTags.includes(t) || o.tagFilter && !o.tagFilter(t, n))
    return e;
  for (let i in this.docTypeEntities) {
    const u = this.docTypeEntities[i], p = e.match(u.regx);
    if (p) {
      if (this.entityExpansionCount += p.length, o.maxTotalExpansions && this.entityExpansionCount > o.maxTotalExpansions)
        throw new Error(
          `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${o.maxTotalExpansions}`
        );
      const s = e.length;
      if (e = e.replace(u.regx, u.val), o.maxExpandedLength && (this.currentExpandedLength += e.length - s, this.currentExpandedLength > o.maxExpandedLength))
        throw new Error(
          `Total expanded content size exceeded: ${this.currentExpandedLength} > ${o.maxExpandedLength}`
        );
    }
  }
  if (e.indexOf("&") === -1) return e;
  for (const i of Object.keys(this.lastEntities)) {
    const u = this.lastEntities[i], p = e.match(u.regex);
    if (p && (this.entityExpansionCount += p.length, o.maxTotalExpansions && this.entityExpansionCount > o.maxTotalExpansions))
      throw new Error(
        `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${o.maxTotalExpansions}`
      );
    e = e.replace(u.regex, u.val);
  }
  if (e.indexOf("&") === -1) return e;
  if (this.options.htmlEntities)
    for (const i of Object.keys(this.htmlEntities)) {
      const u = this.htmlEntities[i], p = e.match(u.regex);
      if (p && (this.entityExpansionCount += p.length, o.maxTotalExpansions && this.entityExpansionCount > o.maxTotalExpansions))
        throw new Error(
          `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${o.maxTotalExpansions}`
        );
      e = e.replace(u.regex, u.val);
    }
  return e = e.replace(this.ampEntity.regex, this.ampEntity.val), e;
};
function Ho(e, t, n, o) {
  return e && (o === void 0 && (o = t.child.length === 0), e = this.parseTextData(
    e,
    t.tagname,
    n,
    !1,
    t[":@"] ? Object.keys(t[":@"]).length !== 0 : !1,
    o
  ), e !== void 0 && e !== "" && t.add(this.options.textNodeName, e), e = ""), e;
}
function Xo(e, t, n, o) {
  return !!(t && t.has(o) || e && e.has(n));
}
function qo(e, t, n = ">") {
  let o, i = "";
  for (let u = t; u < e.length; u++) {
    let p = e[u];
    if (o)
      p === o && (o = "");
    else if (p === '"' || p === "'")
      o = p;
    else if (p === n[0])
      if (n[1]) {
        if (e[u + 1] === n[1])
          return {
            data: i,
            index: u
          };
      } else
        return {
          data: i,
          index: u
        };
    else p === "	" && (p = " ");
    i += p;
  }
}
function $e(e, t, n, o) {
  const i = e.indexOf(t, n);
  if (i === -1)
    throw new Error(o);
  return i + t.length - 1;
}
function Jt(e, t, n, o = ">") {
  const i = qo(e, t + 1, o);
  if (!i) return;
  let u = i.data;
  const p = i.index, s = u.search(/\s/);
  let r = u, c = !0;
  s !== -1 && (r = u.substring(0, s), u = u.substring(s + 1).trimStart());
  const d = r;
  if (n) {
    const A = r.indexOf(":");
    A !== -1 && (r = r.substr(A + 1), c = r !== i.data.substr(A + 1));
  }
  return {
    tagName: r,
    tagExp: u,
    closeIndex: p,
    attrExpPresent: c,
    rawTagName: d
  };
}
function zo(e, t, n) {
  const o = n;
  let i = 1;
  for (; n < e.length; n++)
    if (e[n] === "<")
      if (e[n + 1] === "/") {
        const u = $e(e, ">", n, `${t} is not closed`);
        if (e.substring(n + 2, u).trim() === t && (i--, i === 0))
          return {
            tagContent: e.substring(o, n),
            i: u
          };
        n = u;
      } else if (e[n + 1] === "?")
        n = $e(e, "?>", n + 1, "StopNode is not closed.");
      else if (e.substr(n + 1, 3) === "!--")
        n = $e(e, "-->", n + 3, "StopNode is not closed.");
      else if (e.substr(n + 1, 2) === "![")
        n = $e(e, "]]>", n, "StopNode is not closed.") - 2;
      else {
        const u = Jt(e, n, ">");
        u && ((u && u.tagName) === t && u.tagExp[u.tagExp.length - 1] !== "/" && i++, n = u.closeIndex);
      }
}
function en(e, t, n) {
  if (t && typeof e == "string") {
    const o = e.trim();
    return o === "true" ? !0 : o === "false" ? !1 : bo(e, n);
  } else
    return Gt.isExist(e) ? e : "";
}
function Pn(e, t, n) {
  const o = Number.parseInt(e, t);
  return o >= 0 && o <= 1114111 ? String.fromCodePoint(o) : n + e + ";";
}
function Wo(e, t) {
  if (Gt.criticalProperties.includes(e))
    throw new Error(`[SECURITY] Invalid name: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`);
  return Gt.DANGEROUS_PROPERTY_NAMES.includes(e) ? t.onDangerousProperty(e) : e;
}
var Zo = $o, jn = {};
function Qo(e, t) {
  return Yn(e, t);
}
function Yn(e, t, n) {
  let o;
  const i = {};
  for (let u = 0; u < e.length; u++) {
    const p = e[u], s = Ko(p);
    let r = "";
    if (n === void 0 ? r = s : r = n + "." + s, s === t.textNodeName)
      o === void 0 ? o = p[s] : o += "" + p[s];
    else {
      if (s === void 0)
        continue;
      if (p[s]) {
        let c = Yn(p[s], t, r);
        const d = er(c, t);
        p[":@"] ? Jo(c, p[":@"], r, t) : Object.keys(c).length === 1 && c[t.textNodeName] !== void 0 && !t.alwaysCreateTextNode ? c = c[t.textNodeName] : Object.keys(c).length === 0 && (t.alwaysCreateTextNode ? c[t.textNodeName] = "" : c = ""), i[s] !== void 0 && i.hasOwnProperty(s) ? (Array.isArray(i[s]) || (i[s] = [i[s]]), i[s].push(c)) : t.isArray(s, r, d) ? i[s] = [c] : i[s] = c;
      }
    }
  }
  return typeof o == "string" ? o.length > 0 && (i[t.textNodeName] = o) : o !== void 0 && (i[t.textNodeName] = o), i;
}
function Ko(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const o = t[n];
    if (o !== ":@") return o;
  }
}
function Jo(e, t, n, o) {
  if (t) {
    const i = Object.keys(t), u = i.length;
    for (let p = 0; p < u; p++) {
      const s = i[p];
      o.isArray(s, n + "." + s, !0, !0) ? e[s] = [t[s]] : e[s] = t[s];
    }
  }
}
function er(e, t) {
  const { textNodeName: n } = t, o = Object.keys(e).length;
  return !!(o === 0 || o === 1 && (e[n] || typeof e[n] == "boolean" || e[n] === 0));
}
jn.prettify = Qo;
const { buildOptions: tr } = rn, nr = Zo, { prettify: or } = jn, rr = Dn;
let sr = class {
  constructor(t) {
    this.externalEntities = {}, this.options = tr(t);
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
      const u = rr.validate(t, n);
      if (u !== !0)
        throw Error(`${u.err.msg}:${u.err.line}:${u.err.col}`);
    }
    const o = new nr(this.options);
    o.addExternalEntities(this.externalEntities);
    const i = o.parseXml(t);
    return this.options.preserveOrder || i === void 0 ? i : or(i, this.options);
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
var ir = sr;
const ur = ir;
var lr = {
  XMLParser: ur
};
function Be(e, t = {}) {
  const n = t.debug === !0, o = t.silent === !0, i = `[uad-js:${e}]`;
  return {
    /** High-level lifecycle milestone. Always shown unless silent. */
    info(...u) {
      o || console.log(i, ...u);
    },
    /** Field-by-field detail. Only with `options.debug === true`. */
    debug(...u) {
      !o && n && console.log(i, ...u);
    },
    /** Recoverable problem worth a warning. */
    warn(...u) {
      o || console.warn(i, ...u);
    }
  };
}
const cr = Be("codec"), Ve = "#text", Cn = ":@", _n = "#comment", pr = "?xml", Vn = '<?xml version="1.0" encoding="UTF-8"?>', xn = "@@UADJS_B64_", fr = "@@", Tr = /^([^[\]]+)(?:\[(\d+)\])?$/;
function oe(e, t = {}, n = "", o = []) {
  return { name: e, attrs: { ...t }, text: n, children: o };
}
function Bn(e) {
  const t = [];
  let n = "";
  for (const o of e) {
    if (o === null || typeof o != "object") continue;
    if (o[Ve] !== void 0) {
      const s = o[Ve];
      typeof s == "string" ? n += s : s && s[Ve] !== void 0 && (n += String(s[Ve]));
      continue;
    }
    if (o[_n] !== void 0 || o[pr] !== void 0) continue;
    const i = Object.keys(o).find((s) => s !== Cn && s !== Ve && s !== _n);
    if (!i) continue;
    const u = i.includes(":") ? i.slice(i.indexOf(":") + 1) : i, p = Bn(o[i] || []);
    t.push(oe(u, o[Cn] || {}, p.text, p.elements));
  }
  return { elements: t, text: n };
}
function kn(e) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error("uad.js: XML input must be a non-empty string.");
  if (e.includes("\0"))
    throw new Error("uad.js: malformed XML (null byte in input).");
  const t = new lr.XMLParser({
    preserveOrder: !0,
    ignoreAttributes: !1,
    attributeNamePrefix: "",
    textNodeName: Ve,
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
  } catch (u) {
    throw new Error(`uad.js: malformed XML (${u.message}).`);
  }
  const o = Bn(n);
  if (o.elements.length !== 1)
    throw new Error("uad.js: malformed XML (multiple root elements).");
  const i = o.elements[0];
  if (!i) throw new Error("uad.js: malformed payload, no root element found.");
  return { declaration: Vn, root: i };
}
const ar = { "&": "&amp;", "<": "&lt;", ">": "&gt;" }, Er = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
function Ar(e) {
  return String(e).replace(/[&<>]/g, (t) => ar[t]);
}
function dr(e) {
  return String(e).replace(/[&<>"]/g, (t) => Er[t]);
}
function Wt(e) {
  const t = Object.entries(e.attrs || {}).filter(([, n]) => n != null && n !== "").map(([n, o]) => ` ${n}="${dr(o)}"`).join("");
  return `<${e.name}${t}`;
}
function Gn(e, t, n, o) {
  const i = o.repeat(t);
  if (e.children && e.children.length > 0) {
    n.push(`${i}${Wt(e)}>`);
    for (const p of e.children) Gn(p, t + 1, n, o);
    n.push(`${i}</${e.name}>`);
    return;
  }
  const u = e.text === void 0 || e.text === null ? "" : String(e.text).trim();
  if (u === "") {
    n.push(`${i}${Wt(e)}/>`);
    return;
  }
  n.push(`${i}${Wt(e)}>${Ar(u)}</${e.name}>`);
}
function Hn(e, t = {}) {
  const n = t.declaration === void 0 ? Vn : t.declaration, o = t.pretty !== !1, i = [];
  return n && i.push(n), Gn(e, 0, i, o ? "  " : ""), o ? `${i.join(`
`)}
` : i.join("");
}
function sn(e) {
  return e && e.children || [];
}
function F(e, t) {
  return !e || !e.children ? null : e.children.find((n) => n.name === t) || null;
}
function Re(e, t) {
  return !e || !e.children ? [] : e.children.filter((n) => n.name === t);
}
function ue(e, t) {
  if (!e) return null;
  if (e.name === t) return e;
  for (const n of sn(e)) {
    const o = ue(n, t);
    if (o) return o;
  }
  return null;
}
function kt(e, t, n = []) {
  if (!e) return n;
  for (const o of sn(e))
    o.name === t && n.push(o), kt(o, t, n);
  return n;
}
function xe(e, t, n = []) {
  for (const o of sn(e))
    t(o) && n.push(o), xe(o, t, n);
  return n;
}
function Vt(e) {
  return e ? (e.text === void 0 || e.text === null ? "" : String(e.text)).trim() : "";
}
function z(e, t) {
  return Vt(F(e, t));
}
function b(e, t, n = "") {
  if (!e || !e.attrs) return n;
  const o = e.attrs[t];
  return o == null ? n : String(o);
}
function hr(e, t) {
  return e.text = t == null ? "" : String(t), e;
}
function mr(e, t) {
  const n = Tr.exec(t);
  return n ? { name: n[1], index: n[2] === void 0 ? 0 : Number(n[2]) } : null;
}
function Ir(e, t) {
  const n = mr(e, t);
  if (!n) return null;
  const o = e.children.filter((i) => i.name === n.name);
  for (; o.length <= n.index; ) {
    const i = oe(n.name);
    e.children.push(i), o.push(i);
  }
  return o[n.index];
}
function qt(e) {
  const t = e.lastIndexOf("@");
  return t === -1 ? { segments: e.split("/").filter(Boolean), attribute: null } : { segments: e.slice(0, t).split("/").filter(Boolean), attribute: e.slice(t + 1) };
}
function f(e, t, n) {
  if (n == null || String(n).trim() === "") return !1;
  const { segments: o, attribute: i } = qt(t);
  let u = e;
  for (const p of o)
    if (u = Ir(u, p), !u) return !1;
  return i ? u.attrs[i] = String(n) : hr(u, n), !0;
}
function gr(e, t) {
  const n = Math.max(0, t - 400), i = [...e.slice(n, t).matchAll(/<MIMETypeIdentifier>\s*([^<]+?)\s*<\/MIMETypeIdentifier>/g)];
  return i.length ? i[i.length - 1][1] : "";
}
function Xn(e, t = {}) {
  const n = t.minBase64Length ?? 512, o = [], i = e.replace(/>([A-Za-z0-9+/=\s]{64,})</g, (u, p, s) => {
    if (p.includes(" ")) return u;
    const r = p.replace(/\s+/g, "");
    if (r.length < n || r.length % 4 !== 0) return u;
    const c = (/([A-Za-z_][\w.:-]*)[^<>]*>\s*$/.exec(e.slice(Math.max(0, s - 200), s + 1)) || [])[1] || "";
    if (!(/[+/=]/.test(r) || /(Data|Document|Image|File|Base64|Embedded|Object)/i.test(c))) return u;
    const A = o.length, T = `${xn}${A}${fr}`;
    return o.push({
      id: `attachment-${A + 1}`,
      placeholder: T,
      mimeType: gr(e, s),
      length: r.length,
      base64: r
    }), `>${T}<`;
  });
  return o.length && cr.info(`extracted ${o.length} base64 attachment(s) from XML`), { xml: i, attachments: o };
}
function yn(e, t) {
  const n = e.children.filter((o) => o.name === t.name);
  return n.length > 1 ? `${t.name}[${n.indexOf(t)}]` : t.name;
}
function qn(e, t, n = {}) {
  const o = n.format || "", i = n.consumedAttributes || null, u = n.excludeAttribute || ((r) => r === "xmlns" || r.startsWith("xmlns:") || r.startsWith("xlink:")), p = [], s = (r, c) => {
    if (!t.has(r)) {
      const d = i ? i.get(r) : null;
      for (const [A, T] of Object.entries(r.attrs || {}))
        u(A) || d && d.has(A) || p.push({ path: `${c}@${A}`, label: A, value: String(T), format: o });
    }
    if (r.children.length === 0) {
      const d = Vt(r);
      d && !t.has(r) && p.push({ path: c, label: r.name, value: d, format: o });
      return;
    }
    for (const d of r.children) s(d, `${c}/${yn(r, d)}`);
  };
  for (const r of e.children) s(r, yn(e, r));
  return p;
}
function zn(e, t = []) {
  if (!t || t.length === 0) return e;
  let n = e;
  for (const o of t)
    !o || !o.placeholder || (n = n.split(o.placeholder).join(o.base64));
  return n;
}
const Ln = 120;
function Wn(e) {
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
  return t = t.replace(/\s+/g, " ").trim(), t.length > Ln ? `${t.slice(0, Ln)}…` : t;
}
function zt(e = {}) {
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
function tn(e, { sourcePath: t, reason: n = "No target representation", value: o }) {
  return e.dropped.push({ sourcePath: t, reason: n, valuePreview: Wn(o) }), e;
}
function Zn(e, { sourcePaths: t, targetPath: n, strategy: o = "addendum", note: i = "" }) {
  return e.combined.push({ sourcePaths: [].concat(t), targetPath: n, strategy: o, note: i }), e;
}
function Ht(e, { targetPath: t, severity: n = "warn" }) {
  return e.missing.push({ targetPath: t, severity: n }), e;
}
function Xt(e, t) {
  return e.notes.push(String(t)), e;
}
function Qn(e) {
  const t = e.sourceFormat ? `UAD ${e.sourceFormat}` : "UAD source", n = e.targetFormat ? `UAD ${e.targetFormat}` : "UAD target", o = e.formType ? ` (${e.formType})` : "";
  return e.message = `Converted ${t} -> ${n}${o}: ${e.dropped.length} dropped, ${e.combined.length} combined/spilled to addendum, ${e.missing.length} missing.`, e;
}
function Sr(e) {
  return e == null ? !0 : typeof e == "string" ? e.trim() === "" : Array.isArray(e) ? e.length === 0 : !1;
}
const Nr = 2e3;
function Rr(e, t) {
  if (Sr(t)) return !0;
  const n = String(t);
  if (n.includes(xn) || n.length > Nr) return !0;
  const o = String(e).toLowerCase();
  return !!(o.includes("xlink") || o.endsWith("mismoversionid") || o.endsWith(".base64") || o.endsWith(".placeholder") || o.endsWith(".mimetype"));
}
function Or(e) {
  return (String(e).split(".").pop() || String(e)).replace(/\[\d+\]/g, "").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (o) => o.toUpperCase());
}
function Kn(e) {
  return e.filter((t) => !Rr(t.path, t.value)).map((t) => `${Or(t.path)}: ${Wn(t.value)}`).join(`
`);
}
const Ne = "COMPARISON_DETAIL_EXTENSION/COMPARISON_DETAIL_EXTENSION_SECTION/COMPARISON_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_DETAIL", nn = "PROPERTY/PROPERTY_EXTENSION/PROPERTY_EXTENSION_SECTION/PROPERTY_EXTENSION_SECTION_DATA/PROPERTY_TYPE", Jn = "COMPARISON_VIEW_DETAIL_EXTENSION/COMPARISON_VIEW_DETAIL_EXTENSION_SECTION/COMPARISON_VIEW_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_VIEW_DETAIL", eo = "COMPARISON_LOCATION_DETAIL_EXTENSION/COMPARISON_LOCATION_DETAIL_EXTENSION_SECTION/COMPARISON_LOCATION_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_LOCATION_DETAIL", to = {
  Detached: "SingleFamily",
  Attached: "SingleFamily",
  Condominium: "Condo",
  Cooperative: "Cooperative",
  PUD: "PUD",
  ManufacturedHome: "ManufacturedHome",
  TwoToFourUnit: "MultiFamily"
}, no = {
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
}, Pr = {
  Over75: "Over75Percent",
  "25To75": "25To75Percent",
  Under25: "Under25Percent"
}, Cr = {
  Over75Percent: "Over75",
  "25To75Percent": "25To75",
  Under25Percent: "Under25"
};
function _r(e) {
  return e !== "PrimaryDwelling";
}
function yr(e) {
  if (e == null || String(e).trim() === "") return null;
  const t = String(e).trim(), [n, o] = t.split("."), i = Number(n) || 0, u = o && o[0] !== "0" ? 1 : 0;
  return i + u * 0.5;
}
function Lr(e) {
  const t = Number(e);
  if (!Number.isFinite(t)) return "";
  const n = Math.floor(t);
  return (t - n >= 0.5 ? 1 : 0) ? `${n}.1` : String(n);
}
function Mr(e) {
  const t = /^(\d{4})-(\d{2})/.exec(String(e || "").trim());
  return t ? `${t[2]}/${t[1].slice(2)}` : "";
}
function Ur(e) {
  const t = /^(\d{2})\/(\d{2}|\d{4})$/.exec(String(e || "").trim());
  return t ? `${t[2].length === 2 ? `20${t[2]}` : t[2]}-${t[1]}` : "";
}
const De = {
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
    propertyTypeMap26: { ...to, TwoToFourUnit: "MultiFamily" },
    propertyTypeMap36: { ...no, MultiFamily: "TwoToFourUnit" }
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
  },
  "1004D": {
    formType: "1004D",
    formTypeCode: "FNM1004D",
    altFormTypeCodes: ["FNM442"],
    reportContentName: "Appraisal Update and/or Completion Report",
    addendumType: "AdditionalFeatures",
    addendumCommentPath: "PROPERTY/PROPERTY_ANALYSIS@_Comment",
    isUpdateOrCompletion: !0
  }
};
De.AppraisalUpdate = { ...De["1004D"], formType: "1004D" };
De.CompletionReport = { ...De["1004D"], formType: "1004D" };
function Dr(e) {
  return Object.values(De).find(
    (t) => {
      var n;
      return t.formTypeCode === e || ((n = t.altFormTypeCodes) == null ? void 0 : n.includes(e));
    }
  ) || null;
}
function oo(e) {
  return De[e] || null;
}
const wr = "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION";
function br() {
  return oe("VALUATION_RESPONSE");
}
function C(e, t) {
  const n = t.split("/").filter(Boolean);
  let o = e;
  for (const i of n) {
    const u = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(i);
    if (!u) return o;
    const p = u[2] === void 0 ? 0 : Number(u[2]), s = o.children.filter((r) => r.name === u[1]);
    for (; s.length <= p; ) {
      const r = oe(u[1]);
      o.children.push(r), s.push(r);
    }
    o = s[p];
  }
  return o;
}
function B(e, t, n) {
  n == null || n === "" || f(e, t, String(n));
}
function Fr(e, t, n = /* @__PURE__ */ new Set()) {
  var x, H, R, se, J, pe, fe, g, W;
  const o = t.formType === "1025", i = t.formType === "1025", u = t.formType === "1004C", p = t.formType === "1004MC", s = t.formType === "1025", r = [], c = Array.isArray((x = e == null ? void 0 : e.improvements) == null ? void 0 : x.structures) ? e.improvements.structures : [], d = c.filter(
    (a) => _r((a == null ? void 0 : a.structureType) || "PrimaryDwelling")
  );
  d.length && r.push({
    sourcePaths: d.map(
      (a) => `improvements.structures[${c.indexOf(a)}]`
    ),
    note: `${d.length} structure(s) have no UAD 2.6 data point (ADU, detached garage) and were appended to the addendum`,
    entries: d.flatMap((a) => [
      { path: "improvements.structures.structureType", value: a == null ? void 0 : a.structureType },
      { path: "improvements.structures.yearBuilt", value: a == null ? void 0 : a.yearBuilt },
      { path: "improvements.structures.glaSqFt", value: a == null ? void 0 : a.glaSqFt },
      { path: "improvements.structures.bedrooms", value: a == null ? void 0 : a.bedrooms },
      { path: "improvements.structures.bathrooms", value: a == null ? void 0 : a.bathrooms },
      { path: "improvements.structures.conditionRating", value: a == null ? void 0 : a.conditionRating },
      { path: "improvements.structures.qualityRating", value: a == null ? void 0 : a.qualityRating }
    ])
  });
  const A = ((H = c[0]) == null ? void 0 : H.defects) || [];
  A.length && t.formType !== "1004D" && r.push({
    sourcePaths: A.map((a, M) => `improvements.structures[0].defects[${M}]`),
    note: `${A.length} defect(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: A.flatMap((a) => [
      { path: "improvements.defects.component", value: a == null ? void 0 : a.component },
      { path: "improvements.defects.severity", value: a == null ? void 0 : a.severity },
      { path: "improvements.defects.description", value: a == null ? void 0 : a.description },
      { path: "improvements.defects.costToRepair", value: a == null ? void 0 : a.costToRepair }
    ])
  });
  const T = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).filter(
    (a) => (a == null ? void 0 : a.title) !== t.addendumType
  );
  T.length && r.push({
    sourcePaths: T.map((a, M) => `addenda[${M}]`),
    note: `${T.length} addendum block(s) were appended to the 1004 Additional Features comment`,
    entries: T.map((a) => ({
      path: `addenda.${(a == null ? void 0 : a.title) || "General Addendum"}`,
      value: a == null ? void 0 : a.text
    }))
  }), (R = e == null ? void 0 : e.salesComparison) != null && R.comments && r.push({
    sourcePaths: ["salesComparison.comments"],
    note: "UAD 3.6 sales comparison commentary was appended to the addendum",
    entries: [{ path: "salesComparison.comments", value: e.salesComparison.comments }]
  });
  const V = [], P = (a, M) => {
    M != null && M !== "" && V.push({ path: a, value: M });
  }, $ = (e == null ? void 0 : e.subject) || {};
  if ($.propertyType === "MultiFamily" && !s && P("subject.propertyType", $.propertyType), o || P("subject.unitCount", $.unitCount), u || (P("subject.manufactured.hudTag", (se = $.manufactured) == null ? void 0 : se.hudTag), P("subject.manufactured.serialNumber", (J = $.manufactured) == null ? void 0 : J.serialNumber), P("subject.manufactured.titleNumber", (pe = $.manufactured) == null ? void 0 : pe.titleNumber), P("subject.manufactured.foundationType", (fe = $.manufactured) == null ? void 0 : fe.foundationType)), !i)
    for (const [a, M] of (Array.isArray($.rentSchedule) ? $.rentSchedule : []).entries())
      P(`subject.rentSchedule[${a}].unit`, M == null ? void 0 : M.unit), P(`subject.rentSchedule[${a}].monthlyRent`, M == null ? void 0 : M.monthlyRent), P(`subject.rentSchedule[${a}].leaseTerm`, M == null ? void 0 : M.leaseTerm);
  if (!p) {
    const a = ((g = e == null ? void 0 : e.neighborhood) == null ? void 0 : g.marketTrend) || {};
    P("neighborhood.marketTrend.months", a.months), P("neighborhood.marketTrend.medianSalePrice", a.medianSalePrice), P("neighborhood.marketTrend.daysOnMarket", a.daysOnMarket), P("neighborhood.marketTrend.supplyMonths", a.supplyMonths);
  }
  for (const [a, M] of (Array.isArray((W = e == null ? void 0 : e.salesComparison) == null ? void 0 : W.comparables) ? e.salesComparison.comparables : []).entries())
    for (const h of ["dataSource", "verificationSource"])
      P(`salesComparison.comparables[${a}].${h}`, M == null ? void 0 : M[h]);
  V.length && r.push({
    sourcePaths: V.map((a) => a.path),
    note: `${V.length} field(s) from the 0.2.0 model have no UAD 2.6 mapping yet and were appended to the addendum`,
    entries: V
  });
  const _ = (Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : []).filter(
    (a) => (a == null ? void 0 : a.format) !== "2.6" && !n.has(a.path)
  );
  return _.length && r.push({
    sourcePaths: _.map((a) => a.path),
    note: `${_.length} source field(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: _
  }), r;
}
function $r(e, t = {}) {
  var Y, y, Z, Te, w, ee, le, ie, ne, Ie, _e, de, ge, Pe, Le, Me, ke, Ge, He, Xe, qe, ze, We, Ze, Qe, Ke, Je, et, tt, nt, ot, rt, st, it, ut, lt, ct, pt, ft, Tt, at, Et, At, dt, ht, mt, It, gt, St, Nt, Rt, Ot, Pt, Ct, _t, yt, Lt, Mt, Ut, Dt, wt, l, O, I, U, k, re, me, q, te, Q, we, Ue, ln, cn, pn, fn, Tn, an, En, An, dn, hn, mn, In;
  const n = Be("compose", t), o = t.report || zt(), i = oo(t.formType) || De[1004], u = i.formType === "1004D", p = (Y = e == null ? void 0 : e.metadata) == null ? void 0 : Y.formType;
  o.sourceFormat = o.sourceFormat || ((y = e == null ? void 0 : e.metadata) == null ? void 0 : y.sourceFormat) || "3.6", o.targetFormat = "2.6", o.formType = i.formType;
  const s = br(), r = C(s, S.property);
  f(C(s, S.report), "@AppraisalFormType", i.formTypeCode), f(C(s, S.report), "@AppraiserAdditionalFileIdentifier", (Z = e == null ? void 0 : e.metadata) == null ? void 0 : Z.appraisalId), f(C(s, S.report), "@AppraiserReportSignedDate", (Te = e == null ? void 0 : e.metadata) == null ? void 0 : Te.reportDate), f(C(s, "REPORT/FORM"), "@AppraisalReportContentName", i.reportContentName), f(C(s, S.lender), "@_UnparsedName", (w = e == null ? void 0 : e.assignment) == null ? void 0 : w.lenderName), f(C(s, S.lender), "@AppraisalFormsUnparsedAddress", (ee = e == null ? void 0 : e.assignment) == null ? void 0 : ee.lenderAddress), f(C(s, S.amc), "@GSEManagementCompanyName", (le = e == null ? void 0 : e.assignment) == null ? void 0 : le.amcName);
  const c = C(s, S.appraiser);
  f(c, "@_Name", (ne = (ie = e == null ? void 0 : e.assignment) == null ? void 0 : ie.appraiser) == null ? void 0 : ne.name);
  const d = C(s, S.appraiserLicense);
  f(d, "@_Type", ((_e = (Ie = e == null ? void 0 : e.assignment) == null ? void 0 : Ie.appraiser) == null ? void 0 : _e.licenseType) || "License"), f(d, "@_Identifier", (ge = (de = e == null ? void 0 : e.assignment) == null ? void 0 : de.appraiser) == null ? void 0 : ge.licenseId), f(d, "@_State", (Le = (Pe = e == null ? void 0 : e.assignment) == null ? void 0 : Pe.appraiser) == null ? void 0 : Le.state), (Array.isArray((Me = e == null ? void 0 : e.assignment) == null ? void 0 : Me.borrowerNames) ? e.assignment.borrowerNames : []).forEach((N, v) => {
    f(C(s, v === 0 ? S.borrowerName : `${S.borrowerName}[${v}]`), "@GSEBorrowerName", N);
  }), f(r, "@_StreetAddress", (Ge = (ke = e == null ? void 0 : e.subject) == null ? void 0 : ke.address) == null ? void 0 : Ge.street), f(r, "@_StreetAddress2", (Xe = (He = e == null ? void 0 : e.subject) == null ? void 0 : He.address) == null ? void 0 : Xe.unit), f(r, "@_City", (ze = (qe = e == null ? void 0 : e.subject) == null ? void 0 : qe.address) == null ? void 0 : ze.city), f(r, "@_State", (Ze = (We = e == null ? void 0 : e.subject) == null ? void 0 : We.address) == null ? void 0 : Ze.state), f(r, "@_PostalCode", (Ke = (Qe = e == null ? void 0 : e.subject) == null ? void 0 : Qe.address) == null ? void 0 : Ke.zip), f(r, "@_County", (et = (Je = e == null ? void 0 : e.subject) == null ? void 0 : Je.address) == null ? void 0 : et.county), f(C(s, S.legalDescription), "@_TextDescription", (tt = e == null ? void 0 : e.subject) == null ? void 0 : tt.legalDescription), f(C(s, S.parcel), "@GSEAssessorsParcelIdentifier", (nt = e == null ? void 0 : e.subject) == null ? void 0 : nt.parcelId);
  const V = (i.propertyTypeMap36 || no)[(ot = e == null ? void 0 : e.subject) == null ? void 0 : ot.propertyType];
  if (V) {
    const N = C(s, nn);
    N.attrs.GSE_PropertyType = V, e.subject.propertyType === "PUD" && (N.attrs.GSE_PUDIndicator = "Y");
  }
  const P = ((rt = e == null ? void 0 : e.subject) == null ? void 0 : rt.condo) || {};
  if ([P.projectName, P.hoaDues, P.hoaPeriod, P.unitsInProject, P.projectPhase].some(
    (N) => N != null && N !== ""
  )) {
    const N = C(r, "PROJECT");
    f(N, "@_Name", P.projectName), B(N, "@_HomeownersAssociationDuesAmount", P.hoaDues), f(N, "@_HomeownersAssociationDuesPeriodType", P.hoaPeriod), B(N, "@_ProjectDwellingUnitCount", P.unitsInProject), f(N, "@_ProjectPhaseIdentifier", P.projectPhase);
  }
  if (i.formType === "1025" && (B(r, "@_UnitCount", (st = e == null ? void 0 : e.subject) == null ? void 0 : st.unitCount), (Array.isArray((it = e == null ? void 0 : e.subject) == null ? void 0 : it.rentSchedule) ? e.subject.rentSchedule : []).forEach((v, Se) => {
    const Ce = C(s, `PROPERTY/RENT_SCHEDULE/RENT_SCHEDULE_UNIT[${Se}]`);
    f(Ce, "@_UnitIdentifier", v == null ? void 0 : v.unit), B(Ce, "@_MonthlyRentAmount", v == null ? void 0 : v.monthlyRent), f(Ce, "@_LeaseTerm", v == null ? void 0 : v.leaseTerm);
  })), i.formType === "1004C") {
    const N = C(r, "MANUFACTURED_HOME");
    f(N, "@_HUDTagIdentifier", (lt = (ut = e == null ? void 0 : e.subject) == null ? void 0 : ut.manufactured) == null ? void 0 : lt.hudTag), f(N, "@_SerialNumber", (pt = (ct = e == null ? void 0 : e.subject) == null ? void 0 : ct.manufactured) == null ? void 0 : pt.serialNumber), f(N, "@_TitleNumber", (Tt = (ft = e == null ? void 0 : e.subject) == null ? void 0 : ft.manufactured) == null ? void 0 : Tt.titleNumber), f(N, "@_FoundationType", (Et = (at = e == null ? void 0 : e.subject) == null ? void 0 : at.manufactured) == null ? void 0 : Et.foundationType);
  }
  if (i.formType === "1004MC") {
    const N = C(r, "NEIGHBORHOOD/MARKET_CONDITIONS");
    B(N, "@_Months", (dt = (At = e == null ? void 0 : e.neighborhood) == null ? void 0 : At.marketTrend) == null ? void 0 : dt.months), B(N, "@_MedianSalePriceAmount", (mt = (ht = e == null ? void 0 : e.neighborhood) == null ? void 0 : ht.marketTrend) == null ? void 0 : mt.medianSalePrice), B(N, "@_DaysOnMarketCount", (gt = (It = e == null ? void 0 : e.neighborhood) == null ? void 0 : It.marketTrend) == null ? void 0 : gt.daysOnMarket), B(N, "@_SupplyMonthsCount", (Nt = (St = e == null ? void 0 : e.neighborhood) == null ? void 0 : St.marketTrend) == null ? void 0 : Nt.supplyMonths);
  }
  const _ = C(s, S.salesContract);
  B(_, "@_Amount", (Ot = (Rt = e == null ? void 0 : e.assignment) == null ? void 0 : Rt.contract) == null ? void 0 : Ot.salePrice), f(_, "@_Date", (Ct = (Pt = e == null ? void 0 : e.assignment) == null ? void 0 : Pt.contract) == null ? void 0 : Ct.contractDate), ((yt = (_t = e == null ? void 0 : e.assignment) == null ? void 0 : _t.contract) == null ? void 0 : yt.isArmLength) !== null && ((Mt = (Lt = e == null ? void 0 : e.assignment) == null ? void 0 : Lt.contract) == null ? void 0 : Mt.isArmLength) !== void 0 && f(_, "@_ArmsLengthIndicator", e.assignment.contract.isArmLength ? "Y" : "N");
  const x = C(s, S.site);
  f(x, "@_AreaDescription", ((Ut = e == null ? void 0 : e.site) == null ? void 0 : Ut.areaDescription) || ((Dt = e == null ? void 0 : e.site) == null ? void 0 : Dt.areaSqFt)), f(x, "@_ZoningClassificationIdentifier", (wt = e == null ? void 0 : e.site) == null ? void 0 : wt.zoningCode), f(x, "@_ZoningComplianceType", (l = e == null ? void 0 : e.site) == null ? void 0 : l.zoningCompliance);
  const H = C(s, S.neighborhood);
  f(H, "@_Name", (O = e == null ? void 0 : e.neighborhood) == null ? void 0 : O.name), f(H, "@PropertyNeighborhoodLocationType", (I = e == null ? void 0 : e.neighborhood) == null ? void 0 : I.locationType), f(
    H,
    "@_BuiltupRangeType",
    Pr[(U = e == null ? void 0 : e.neighborhood) == null ? void 0 : U.builtUp] || ((k = e == null ? void 0 : e.neighborhood) == null ? void 0 : k.builtUp)
  ), f(H, "@_PropertyValueTrendType", (re = e == null ? void 0 : e.neighborhood) == null ? void 0 : re.propertyValuesTrend);
  const R = (Array.isArray((me = e == null ? void 0 : e.improvements) == null ? void 0 : me.structures) ? e.improvements.structures : [])[0] || null, se = C(s, S.structure);
  if (B(se, "@PropertyStructureBuiltYear", R == null ? void 0 : R.yearBuilt), B(se, "@GrossLivingAreaSquareFeetCount", R == null ? void 0 : R.glaSqFt), B(se, "@TotalRoomCount", R == null ? void 0 : R.totalRooms), B(se, "@TotalBedroomCount", R == null ? void 0 : R.bedrooms), f(se, "@TotalBathroomCount", Lr(R == null ? void 0 : R.bathrooms)), !u) {
    const N = C(s, S.salesComparison);
    B(
      N,
      "@ValueIndicatedBySalesComparisonApproachAmount",
      (q = e == null ? void 0 : e.reconciliation) == null ? void 0 : q.salesComparisonValue
    );
    const v = C(s, `${S.comparableSale}[0]`);
    v.attrs.PropertySequenceIdentifier = "0";
    const Se = C(v, Ne);
    f(Se, "@GSEOverallConditionType", (te = e == null ? void 0 : e.improvements) == null ? void 0 : te.overallCondition), f(Se, "@GSEQualityOfConstructionRatingType", (Q = e == null ? void 0 : e.improvements) == null ? void 0 : Q.overallQuality), (Array.isArray((we = e == null ? void 0 : e.salesComparison) == null ? void 0 : we.comparables) ? e.salesComparison.comparables : []).forEach((m, be) => {
      var xt, bt, Ee, ye;
      const ce = C(s, `${S.comparableSale}[${be + 1}]`);
      ce.attrs.PropertySequenceIdentifier = String((m == null ? void 0 : m.index) || be + 1), B(ce, "@PropertySalesAmount", m == null ? void 0 : m.salePrice), B(ce, "@SalePriceTotalAdjustmentAmount", m == null ? void 0 : m.netAdjustment), B(ce, "@AdjustedSalesPriceAmount", m == null ? void 0 : m.adjustedSalePrice);
      const Oe = C(ce, "ADDRESS");
      Oe.attrs._StreetAddress = ((xt = m == null ? void 0 : m.address) == null ? void 0 : xt.street) || "", Oe.attrs._City = ((bt = m == null ? void 0 : m.address) == null ? void 0 : bt.city) || "", Oe.attrs._State = ((Ee = m == null ? void 0 : m.address) == null ? void 0 : Ee.state) || "", Oe.attrs._PostalCode = ((ye = m == null ? void 0 : m.address) == null ? void 0 : ye.zip) || "", B(C(ce, "STRUCTURE"), "@GrossLivingAreaSquareFeetCount", m == null ? void 0 : m.glaSqFt);
      const ae = C(ce, Ne);
      if (f(ae, "@GSEOverallConditionType", m == null ? void 0 : m.condition), f(ae, "@GSEQualityOfConstructionRatingType", m == null ? void 0 : m.quality), f(ae, "@GSESaleType", m == null ? void 0 : m.saleType), B(ae, "@GSEBedroomCount", m == null ? void 0 : m.bedrooms), (m == null ? void 0 : m.bathrooms) !== null && (m == null ? void 0 : m.bathrooms) !== void 0 && m.bathrooms !== "") {
        const ve = Math.floor(Number(m.bathrooms)), gn = Number(m.bathrooms) - ve >= 0.5 ? 1 : 0;
        f(ae, "@GSEFullBathroomCount", String(ve)), gn && f(ae, "@GSEHalfBathroomCount", String(gn));
      }
      B(ae, "@GSEYearBuilt", m == null ? void 0 : m.yearBuilt), B(ae, "@GSELotSizeArea", m == null ? void 0 : m.lotSizeSqFt), B(ae, "@GSEGarageCarportCount", m == null ? void 0 : m.garageSpaces), B(ae, "@GSEBasementFinishedArea", m == null ? void 0 : m.basementFinishedSqFt), f(C(ce, Jn), "@GSEViewType", m == null ? void 0 : m.view), f(C(ce, eo), "@GSELocationType", m == null ? void 0 : m.location), f(C(ce, wr), "@GSEShortDateDescription", Mr(m == null ? void 0 : m.saleDate));
    }), B(C(s, S.costAnalysis), "@ValueIndicatedByCostApproachAmount", (Ue = e == null ? void 0 : e.reconciliation) == null ? void 0 : Ue.costApproachValue), B(
      C(s, S.incomeAnalysis),
      "@ValueIndicatedByIncomeApproachAmount",
      (ln = e == null ? void 0 : e.reconciliation) == null ? void 0 : ln.incomeApproachValue
    );
  }
  B(C(s, S.valuation), "@PropertyAppraisedValueAmount", (cn = e == null ? void 0 : e.reconciliation) == null ? void 0 : cn.indicatedValue), f(C(s, S.valuation), "@AppraisalEffectiveDate", (pn = e == null ? void 0 : e.metadata) == null ? void 0 : pn.effectiveDate), f(C(s, S.reconciliation), "@_SummaryComment", (fn = e == null ? void 0 : e.reconciliation) == null ? void 0 : fn.finalComments);
  const J = /* @__PURE__ */ new Set();
  if (u) {
    const N = C(s, "APPRAISAL_UPDATE"), v = p === "CompletionReport";
    N.attrs.AppraisalUpdateIndicator = v ? "N" : "Y", N.attrs.AppraisalCompletionCertificateIndicator = v ? "Y" : "N";
    const Se = (ce) => (Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : []).find(
      (Oe) => {
        var ae;
        return (Oe == null ? void 0 : Oe.format) === "3.6" && ((ae = Oe.path) == null ? void 0 : ae.endsWith(ce));
      }
    ), Ce = Se(
      v ? "VALUATION_COMPLETION/VALUATION_COMPLETION_DETAIL/AppraisalCompletionCommentText" : "VALUATION_UPDATE/AppraisalUpdateCommentDescription"
    ), m = Se(
      v ? "VALUATION_COMPLETION/VALUATION_COMPLETION_DETAIL/AppraisalCompletionReportEffectiveDate" : "VALUATION_UPDATE/AppraisalUpdateReportEffectiveDate"
    );
    Ce != null && Ce.value && (f(
      N,
      v ? "@AppraisalCompletionCertificateComment" : "@AppraisalUpdateComment",
      Ce.value
    ), J.add(Ce.path)), m != null && m.value && !((Tn = e == null ? void 0 : e.metadata) != null && Tn.effectiveDate) && (f(C(s, S.valuation), "@AppraisalEffectiveDate", m.value), J.add(m.path));
    const be = ((An = (En = (an = e == null ? void 0 : e.improvements) == null ? void 0 : an.structures) == null ? void 0 : En[0]) == null ? void 0 : An.defects) || [];
    if (be.length) {
      const ce = C(s, S.reconciliation), Oe = be.some((Ee) => (Ee == null ? void 0 : Ee.severity) === "Structural") ? "SubjectToRepairs" : "SubjectToCompletion", ae = C(ce, "_CONDITION_OF_APPRAISAL");
      ae.attrs._Type = Oe;
      const xt = C(ce, "REPAIRS"), bt = be.reduce((Ee, ye) => Ee + (Number(ye == null ? void 0 : ye.costToRepair) || 0), 0);
      bt && (xt.attrs._TotalCostAmount = String(bt)), be.forEach((Ee, ye) => {
        const ve = C(ce, `REPAIRS/REPAIR_ITEM[${ye}]`);
        ve.attrs._SequenceIdentifier = String(ye + 1), f(ve, "@_Description", Ee == null ? void 0 : Ee.description), B(ve, "@_CostAmount", Ee == null ? void 0 : Ee.costToRepair);
      });
    }
  }
  const pe = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).find(
    (N) => (N == null ? void 0 : N.title) === i.addendumType
  ), fe = Fr(e, i, J), g = fe.map((N) => Kn(N.entries)).filter(Boolean).join(`
`), W = [(pe == null ? void 0 : pe.text) || "", g].filter(Boolean);
  if (W.length)
    if (t.spilloverToAddendum !== !1) {
      const N = C(s, S.propertyAnalysis);
      N.attrs._Type = i.addendumType, N.attrs._Comment = W.join(`
`);
      for (const v of fe)
        Zn(o, {
          sourcePaths: v.sourcePaths,
          targetPath: i.addendumCommentPath,
          strategy: "addendum",
          note: v.note
        });
      fe.length && Xt(o, `Spilled ${fe.length} field group(s) into the 1004 Additional Features comment.`);
    } else
      for (const N of fe)
        for (const v of N.entries)
          tn(o, {
            sourcePath: v.path,
            reason: "No UAD 2.6 representation and spillover disabled",
            value: v.value
          });
  let a = 0;
  for (const N of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    (N == null ? void 0 : N.format) !== "2.6" || !N.path || f(s, N.path, N.value) && (a += 1);
  a && Xt(o, `Restored ${a} unmapped 2.6 field(s) at their original paths.`);
  const M = Array.isArray(t.attachments) ? t.attachments : [];
  M.forEach((N, v) => {
    if (!(N != null && N.placeholder)) return;
    const Se = C(
      s,
      v === 0 ? "REPORT/EMBEDDED_FILE/DOCUMENT" : `REPORT/EMBEDDED_FILE/DOCUMENT[${v}]`
    );
    N.mimeType && (Se.attrs.MIMETypeIdentifier = N.mimeType), Se.text = N.placeholder;
  }), (hn = (dn = e == null ? void 0 : e.subject) == null ? void 0 : dn.address) != null && hn.street || Ht(o, { targetPath: "subject.address.street" }), (((mn = e == null ? void 0 : e.reconciliation) == null ? void 0 : mn.indicatedValue) === null || ((In = e == null ? void 0 : e.reconciliation) == null ? void 0 : In.indicatedValue) === void 0) && Ht(o, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const h = zn(Hn(s), M);
  return Qn(o), n.info(`UAD 2.6 composed: ${o.message}`), o.combined.length && n.debug(`spilled: ${o.combined.map((N) => N.sourcePaths.join(", ")).join(" | ")}`), { xml: h, report: o };
}
function jt(e) {
  if (Array.isArray(e)) return e.map(jt);
  if (e !== null && typeof e == "object") {
    const t = {};
    for (const [n, o] of Object.entries(e)) t[n] = jt(o);
    return t;
  }
  return e;
}
function Bt(e) {
  return e !== null && typeof e == "object" && !Array.isArray(e);
}
function un(e, t) {
  if (!Bt(t)) return t === void 0 ? jt(e) : t;
  const n = Bt(e) ? jt(e) : {};
  for (const [o, i] of Object.entries(t))
    n[o] = Bt(i) && Bt(n[o]) ? un(n[o], i) : jt(i);
  return n;
}
function vr() {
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
function jr() {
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
function ro(e = {}) {
  return un(jr(), e);
}
function so(e = {}) {
  return un(vr(), e);
}
const Yr = /^([^[\]]+)(?:\[(\d+)\])?$/;
function Vr(e, t) {
  if (!e || !e.children) return null;
  const n = Yr.exec(t);
  if (!n) return null;
  const o = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((i) => i.name === n[1])[o] || null;
}
function X(e, t, n, o) {
  const { segments: i, attribute: u } = qt(t);
  let p = e;
  const s = [];
  for (const r of i) {
    if (p = Vr(p, r), !p) return "";
    s.push(p);
  }
  if (u) {
    for (const c of s.slice(0, -1)) n.add(c);
    const r = o.get(p) || /* @__PURE__ */ new Set();
    return r.add(u), o.set(p, r), b(p, u);
  }
  for (const r of s) n.add(r);
  return Vt(p);
}
function j(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function xr(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function Ye(e, t, n, o) {
  for (const i of t) {
    const u = X(e, i, n, o);
    if (u) return u;
  }
  return "";
}
function Br(e, t = {}) {
  const n = Be("parse", t), { xml: o, attachments: i } = Xn(e, t), { root: u } = kn(o);
  if (u.name !== "VALUATION_RESPONSE")
    throw new Error(`uad.js: expected a UAD 2.6 VALUATION_RESPONSE root, found <${u.name}>.`);
  const p = zt({ sourceFormat: "2.6" }), s = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Map(), c = (g) => X(u, g, s, r), d = c(`${S.report}@AppraisalFormType`), A = Dr(d) || De[1004], T = so({ metadata: { sourceFormat: "2.6", formType: A.formType } });
  d && d !== A.formTypeCode && (T.metadata.sourceFormCode = d, p.notes.push(`Source declares AppraisalFormType "${d}"; parsed with the ${A.formType} adapter.`)), c("REPORT/FORM@AppraisalReportContentName"), T.metadata.appraisalId = c(`${S.report}@AppraiserAdditionalFileIdentifier`), T.metadata.reportDate = c(`${S.report}@AppraiserReportSignedDate`), T.metadata.effectiveDate = c(`${S.valuation}@AppraisalEffectiveDate`), T.assignment.lenderName = c(`${S.lender}@_UnparsedName`), T.assignment.lenderAddress = c(`${S.lender}@AppraisalFormsUnparsedAddress`), T.assignment.amcName = c(`${S.amc}@GSEManagementCompanyName`), T.assignment.appraiser.name = c(`${S.appraiser}@_Name`), T.assignment.appraiser.licenseId = c(`${S.appraiserLicense}@_Identifier`), T.assignment.appraiser.licenseType = c(`${S.appraiserLicense}@_Type`), T.assignment.appraiser.state = c(`${S.appraiserLicense}@_State`);
  const V = c(`${S.borrowerName}@GSEBorrowerName`);
  V && T.assignment.borrowerNames.push(V), T.subject.address.street = c(`${S.property}@_StreetAddress`), T.subject.address.unit = c(`${S.property}@_StreetAddress2`), T.subject.address.city = c(`${S.property}@_City`), T.subject.address.state = c(`${S.property}@_State`), T.subject.address.zip = c(`${S.property}@_PostalCode`), T.subject.address.county = c(`${S.property}@_County`), c(`${S.legalDescription}@_Type`), c(`${S.legalDescription}@_TypeOtherDescription`), T.subject.legalDescription = c(`${S.legalDescription}@_TextDescription`), T.subject.parcelId = c(`${S.parcel}@GSEAssessorsParcelIdentifier`);
  const P = c(`${nn}@GSE_PropertyType`), $ = A.propertyTypeMap26 || to;
  T.subject.propertyType = $[P] || P, !T.subject.propertyType && c(`${nn}@GSE_PUDIndicator`) === "Y" && (T.subject.propertyType = "PUD");
  const _ = F(F(u, "PROPERTY"), "PROJECT");
  _ && (T.subject.condo.projectName = X(_, "@_Name", s, r), T.subject.condo.hoaDues = j(
    X(_, "@_HomeownersAssociationDuesAmount", s, r)
  ), T.subject.condo.hoaPeriod = X(_, "@_HomeownersAssociationDuesPeriodType", s, r), T.subject.condo.unitsInProject = j(
    X(_, "@_ProjectDwellingUnitCount", s, r)
  ), T.subject.condo.projectPhase = X(_, "@_ProjectPhaseIdentifier", s, r)), T.assignment.contract.salePrice = j(c(`${S.salesContract}@_Amount`)), T.assignment.contract.contractDate = c(`${S.salesContract}@_Date`), T.assignment.contract.isArmLength = xr(c(`${S.salesContract}@_ArmsLengthIndicator`)), T.site.areaDescription = c(`${S.site}@_AreaDescription`), T.site.areaSqFt = j(T.site.areaDescription), T.site.zoningCode = c(`${S.site}@_ZoningClassificationIdentifier`), T.site.zoningCompliance = c(`${S.site}@_ZoningComplianceType`), T.neighborhood.name = c(`${S.neighborhood}@_Name`), T.neighborhood.locationType = c(`${S.neighborhood}@PropertyNeighborhoodLocationType`), T.neighborhood.builtUp = Cr[c(`${S.neighborhood}@_BuiltupRangeType`)] || "", T.neighborhood.propertyValuesTrend = c(`${S.neighborhood}@_PropertyValueTrendType`);
  const x = F(F(u, "PROPERTY"), "STRUCTURE"), H = kt(u, "COMPARABLE_SALE").find(
    (g) => b(g, "PropertySequenceIdentifier") === "0"
  );
  H && s.add(H);
  const R = [
    `${Ne}@GSEOverallConditionType`,
    "COMPARISON_DETAIL@GSEOverallConditionType"
  ], se = [
    `${Ne}@GSEQualityOfConstructionRatingType`,
    "COMPARISON_DETAIL@GSEQualityOfConstructionRatingType"
  ], J = H ? Ye(H, R, s, r) : "", pe = H ? Ye(H, se, s, r) : "";
  T.improvements.overallQuality = pe, T.improvements.overallCondition = J, T.improvements.structures.push({
    structureType: "PrimaryDwelling",
    yearBuilt: j(X(x, "@PropertyStructureBuiltYear", s, r)),
    glaSqFt: j(X(x, "@GrossLivingAreaSquareFeetCount", s, r)),
    totalRooms: j(X(x, "@TotalRoomCount", s, r)),
    bedrooms: j(X(x, "@TotalBedroomCount", s, r)),
    bathrooms: yr(X(x, "@TotalBathroomCount", s, r)),
    conditionRating: J,
    qualityRating: pe,
    defects: []
  });
  for (const g of kt(u, "COMPARABLE_SALE")) {
    const W = b(g, "PropertySequenceIdentifier");
    if (!W || W === "0") continue;
    const a = F(g, "ADDRESS");
    a && s.add(a);
    const M = j(
      X(g, `${Ne}@GSEFullBathroomCount`, s, r)
    ), h = j(
      X(g, `${Ne}@GSEHalfBathroomCount`, s, r)
    );
    T.salesComparison.comparables.push(ro({
      index: Number(W),
      address: {
        street: b(a, "_StreetAddress"),
        city: b(a, "_City"),
        state: b(a, "_State"),
        zip: b(a, "_PostalCode")
      },
      salePrice: j(b(g, "PropertySalesAmount")),
      saleDate: Ur(
        Ye(
          g,
          [
            "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription",
            "COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription"
          ],
          s,
          r
        )
      ),
      glaSqFt: j(X(g, "STRUCTURE@GrossLivingAreaSquareFeetCount", s, r)),
      condition: Ye(g, R, s, r),
      quality: Ye(g, se, s, r),
      netAdjustment: j(b(g, "SalePriceTotalAdjustmentAmount")),
      adjustedSalePrice: j(b(g, "AdjustedSalesPriceAmount")),
      saleType: X(g, `${Ne}@GSESaleType`, s, r),
      bedrooms: j(
        X(g, `${Ne}@GSEBedroomCount`, s, r)
      ),
      bathrooms: M === null && h === null ? null : (M || 0) + (h || 0) * 0.5,
      yearBuilt: j(
        X(g, `${Ne}@GSEYearBuilt`, s, r)
      ),
      lotSizeSqFt: j(
        X(g, `${Ne}@GSELotSizeArea`, s, r)
      ),
      garageSpaces: j(
        X(g, `${Ne}@GSEGarageCarportCount`, s, r)
      ),
      basementFinishedSqFt: j(
        X(g, `${Ne}@GSEBasementFinishedArea`, s, r)
      ),
      view: X(g, `${Jn}@GSEViewType`, s, r),
      location: X(g, `${eo}@GSELocationType`, s, r),
      proximityMiles: null,
      weight: ""
    })), s.add(g);
  }
  T.reconciliation.salesComparisonValue = j(
    c(`${S.salesComparison}@ValueIndicatedBySalesComparisonApproachAmount`)
  ), T.reconciliation.costApproachValue = j(
    c(`${S.costAnalysis}@ValueIndicatedByCostApproachAmount`)
  ), T.reconciliation.incomeApproachValue = j(
    c(`${S.incomeAnalysis}@ValueIndicatedByIncomeApproachAmount`)
  ), T.reconciliation.indicatedValue = j(c(`${S.valuation}@PropertyAppraisedValueAmount`)), T.reconciliation.finalComments = Ye(
    u,
    [`${S.reconciliation}@_SummaryComment`],
    s,
    r
  ), c("PROPERTY/PROPERTY_ANALYSIS@_Type");
  const fe = c(A.addendumCommentPath);
  if (fe && T.addenda.push({ title: A.addendumType, text: fe }), A.formType === "1025") {
    T.subject.unitCount = j(c("PROPERTY@_UnitCount"));
    for (const g of kt(u, "RENT_SCHEDULE_UNIT")) {
      const W = b(g, "_UnitIdentifier"), a = j(b(g, "_MonthlyRentAmount")), M = b(g, "_LeaseTerm");
      (W || a !== null || M) && T.subject.rentSchedule.push({ unit: W, monthlyRent: a, leaseTerm: M }), s.add(g);
    }
  }
  if (A.formType === "1004C") {
    const g = F(F(u, "PROPERTY"), "MANUFACTURED_HOME");
    g && (T.subject.manufactured.hudTag = b(g, "_HUDTagIdentifier"), T.subject.manufactured.serialNumber = b(g, "_SerialNumber"), T.subject.manufactured.titleNumber = b(g, "_TitleNumber"), T.subject.manufactured.foundationType = b(g, "_FoundationType"), s.add(g));
  }
  if (A.formType === "1004MC") {
    const g = F(F(F(u, "PROPERTY"), "NEIGHBORHOOD"), "MARKET_CONDITIONS");
    g && (T.neighborhood.marketTrend.months = j(b(g, "_Months")), T.neighborhood.marketTrend.medianSalePrice = j(b(g, "_MedianSalePriceAmount")), T.neighborhood.marketTrend.daysOnMarket = j(b(g, "_DaysOnMarketCount")), T.neighborhood.marketTrend.supplyMonths = j(b(g, "_SupplyMonthsCount")), s.add(g));
  }
  if (A.formType === "1004D") {
    const g = F(u, "APPRAISAL_UPDATE"), W = g ? b(g, "AppraisalCompletionCertificateIndicator") : "";
    T.metadata.formType = W === "Y" ? "CompletionReport" : "AppraisalUpdate";
    const a = F(F(u, "VALUATION"), "_RECONCILIATION"), h = (a ? Re(a, "_CONDITION_OF_APPRAISAL") : []).map((y) => b(y, "_Type")).find(Boolean) || "", Y = a ? F(a, "REPAIRS") : null;
    if (Y)
      for (const y of Re(Y, "REPAIR_ITEM")) {
        const Z = X(y, "@_Description", s, r), Te = j(X(y, "@_CostAmount", s, r));
        !Z && Te === null || T.improvements.structures[0].defects.push({
          component: h || "RepairItem",
          severity: h === "SubjectToRepairs" ? "Structural" : "Cosmetic",
          description: Z,
          costToRepair: Te
        });
      }
    p.notes.push(
      "UAD 2.6 Form 1004D update/completion report: the APPRAISAL_UPDATE block is preserved and REPAIR_ITEM entries are mapped to defects."
    );
  }
  return T.unmappedFields = qn(u, s, {
    format: "2.6",
    consumedAttributes: r,
    excludeAttribute: (g) => g === "xmlns" || g.startsWith("xmlns:") || g.startsWith("xlink:")
  }), p.notes.push(
    "UAD 2.6 Form 1004 v1.0 maps the primary grid columns. Comparable rows are taken as fully mapped, so other grid columns are not carried into the model."
  ), p.formType = T.metadata.formType, p.message = `Parsed UAD 2.6 (${T.metadata.formType}): ${T.improvements.structures.length} structure(s), ${T.salesComparison.comparables.length} comparable(s), ${T.unmappedFields.length} unmapped field(s), ${i.length} attachment(s).`, n.info(p.message), T.unmappedFields.length && n.debug(`unmapped paths: ${T.unmappedFields.map((g) => g.path).join(", ")}`), {
    sourceFormat: "2.6",
    formType: T.metadata.formType,
    data: T,
    attachments: i,
    report: p
  };
}
const kr = /^([^[\]]+)(?:\[(\d+)\])?$/, Mn = "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/VALUATION/VALUATION_RESPONSE/VALUATION_ANALYSES/VALUATION_ANALYSIS";
function io(e, t) {
  if (!e || !e.children) return null;
  const n = kr.exec(t);
  if (!n) return null;
  const o = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((i) => i.name === n[1])[o] || null;
}
function E(e, t, n) {
  const { segments: o, attribute: i } = qt(t);
  let u = e;
  const p = [];
  for (const s of o) {
    if (u = io(u, s), !u) return "";
    p.push(u);
  }
  for (const s of p) n.add(s);
  return i ? b(u, i) : Vt(u);
}
function D(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function Zt(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function Qt(e, t, n) {
  for (const o of t) {
    const i = E(e, o, n);
    if (i !== "" && i !== null && i !== void 0) return i;
  }
  return "";
}
function Un(e, t, n) {
  const { segments: o } = qt(t);
  let i = e;
  const u = [];
  for (const r of o) {
    if (i = io(i, r), !i) return null;
    u.push(i);
  }
  for (const r of u) n.add(r);
  const p = D(Vt(i));
  if (p === null) return null;
  const s = b(i, "AreaUnitOfMeasureType") || "";
  return s === "Acres" ? p * 43560 : s === "Hectares" ? p * 107639.104 : s === "SquareMeters" ? p * 10.7639 : p;
}
function Gr(e, t) {
  const n = ue(e, "CAR_STORAGES");
  let o = null;
  if (n)
    for (const u of Re(n, "CAR_STORAGE")) {
      const p = F(u, "CAR_STORAGE_DETAIL"), s = z(p, "CarStorageType");
      if (s !== "Garage" && s !== "Carport") continue;
      const r = D(E(u, "CAR_STORAGE_DETAIL/ParkingSpacesCount", t));
      E(u, "CAR_STORAGE_DETAIL/CarStorageType", t), r !== null && (o = (o || 0) + r);
    }
  if (o !== null) return o;
  const i = ue(e, "PROPERTY_UNIT");
  return i ? D(E(i, "PROPERTY_UNIT_DETAIL/GarageCarportCount", t)) : null;
}
function Hr(e) {
  return e === "xmlns" || e.startsWith("xmlns:") || e.startsWith("xlink:") || e.startsWith("gse:") || e === "MISMOReferenceModelIdentifier";
}
function vt(e, t) {
  return xe(e, (o) => o.name === "PARTY").find(
    (o) => xe(o, (i) => i.name === "ROLE_DETAIL").some(
      (i) => z(i, "PartyRoleType") === t
    )
  ) || null;
}
function Kt(e) {
  if (!e) return "";
  const t = ue(e, "NAME");
  if (!t) return "";
  const n = z(t, "FullName");
  return n || [z(t, "FirstName"), z(t, "MiddleName"), z(t, "LastName")].filter(Boolean).join(" ").trim();
}
function Xr(e, t = {}) {
  const n = Be("parse", t), { xml: o, attachments: i } = Xn(e, t), { root: u } = kn(o), p = zt({ sourceFormat: "3.6" }), s = so(), r = /* @__PURE__ */ new Set(), c = ue(u, "VALUATION_ANALYSIS") || u, d = ue(u, "DEAL") || u;
  s.metadata.sourceFormat = "3.6", s.metadata.formType = "URAR";
  const A = z(
    F(F(c, "VALUATION_REPORT"), "VALUATION_REPORT_DETAIL"),
    "ValuationReportContentIdentifier"
  ), T = ue(u, "DOCUMENT_CLASS"), V = T ? z(T, "DocumentType") : "", P = {
    AppraisalReport: "URAR",
    ValuationUpdate: "AppraisalUpdate",
    ValuationCompletion: "CompletionReport"
  };
  P[V] && (s.metadata.formType = P[V]), s.metadata.formType !== "URAR" ? p.notes.push(
    `Source document type is "${V}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
  ) : A && !/URAR/i.test(A) && p.notes.push(
    `Source report content is "${A}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
  ), s.metadata.appraisalId = E(c, "VALUATION_REPORT/VALUATION_REPORT_DETAIL/AppraiserFileIdentifier", r), s.metadata.effectiveDate = E(
    c,
    "VALUATION_REPORT/VALUATION_RECONCILIATION/VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/AppraisalReportEffectiveDate",
    r
  ), s.metadata.reportDate = E(
    u,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    r
  );
  const $ = vt(d, "Lender");
  if ($) {
    s.assignment.lenderName = z(ue($, "LEGAL_ENTITY_DETAIL"), "FullName");
    const h = ue($, "ADDRESS");
    s.assignment.lenderAddress = h ? [
      z(h, "AddressLineText"),
      z(h, "CityName"),
      z(h, "StateCode"),
      z(h, "PostalCode")
    ].filter(Boolean).join(", ") : "";
  }
  const _ = vt(d, "ManagementCompany") || vt(d, "AppraisalManagementCompany");
  _ && (s.assignment.amcName = z(ue(_, "LEGAL_ENTITY_DETAIL"), "FullName") || Kt(_));
  const x = vt(d, "Appraiser");
  if (x) {
    s.assignment.appraiser.name = Kt(x);
    const h = ue(x, "LICENSE_DETAIL");
    h && (s.assignment.appraiser.licenseId = z(h, "LicenseIdentifier"), s.assignment.appraiser.state = z(h, "LicenseIssuingAuthorityStateCode")), s.assignment.appraiser.licenseType = z(ue(x, "APPRAISER_LICENSE"), "AppraiserLicenseType"), s.assignment.appraiser.companyName = z(ue(x, "APPRAISER_DETAIL"), "AppraiserCompanyName");
  }
  for (const h of ["Borrower", "CoBorrower"]) {
    const Y = Kt(vt(d, h));
    Y && s.assignment.borrowerNames.push(Y);
  }
  const H = Re(F(c, "PROPERTIES"), "PROPERTY"), R = H.find((h) => b(h, "ValuationUseType") === "SubjectProperty") || H[0] || null, se = H.filter((h) => b(h, "ValuationUseType") === "SalesComparable");
  if (!R)
    p.missing.push({ targetPath: "PROPERTIES/PROPERTY[SubjectProperty]", severity: "error" });
  else {
    if (r.add(R), s.subject.address.street = E(R, "ADDRESS/AddressLineText", r), s.subject.address.unit = E(R, "ADDRESS/AddressAdditionalLineText", r), s.subject.address.city = E(R, "ADDRESS/CityName", r), s.subject.address.state = E(R, "ADDRESS/StateCode", r), s.subject.address.zip = E(R, "ADDRESS/PostalCode", r), s.subject.address.county = E(R, "ADDRESS/CountyName", r), s.subject.legalDescription = E(R, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", r), s.subject.parcelId = E(R, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION/ParcelIdentifier", r) || E(R, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION[1]/ParcelIdentifier", r), s.subject.propertyType = E(R, "PROPERTY_DETAIL/PropertyType", r), s.subject.unitCount = D(E(R, "PROPERTY_DETAIL/PropertyUnitCount", r)) ?? D(E(R, "PROPERTY_DETAIL/DwellingCount", r)) ?? D(E(R, "PROPERTY_DETAIL/LivingUnitExcludingADUCount", r)), s.subject.unitCount === null) {
      const w = ue(R, "PROPERTY_UNITS"), ee = w ? Re(w, "PROPERTY_UNIT") : [];
      ee.length > 1 && (s.subject.unitCount = ee.length);
    }
    const h = F(R, "PROJECT");
    h && (s.subject.propertyType || (s.subject.propertyType = "Condo"), s.subject.condo.projectName = E(h, "PROJECT_DETAIL/ProjectName", r), s.subject.condo.unitsInProject = D(E(h, "PROJECT_DETAIL/ProjectDwellingUnitCount", r)), s.subject.condo.hoaDues = D(E(h, "PROJECT_DETAIL/HomeownersAssociationDuesAmount", r)), s.subject.condo.hoaPeriod = E(h, "PROJECT_DETAIL/HomeownersAssociationDuesPeriodType", r), s.subject.condo.projectPhase = E(h, "PROJECT_DETAIL/ProjectPhaseIdentifier", r));
    const Y = F(R, "SITE");
    s.site.areaSqFt = Un(Y, "SITE_SIZE_LAYOUT/LotSizeAreaMeasure", r), s.site.areaDescription = Qt(
      Y,
      ["SITE_SIZE_LAYOUT/SiteAreaDescription", "SITE_SIZE_LAYOUT/SiteAreaDescriptionType"],
      r
    ), s.site.zoningCode = E(Y, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", r), s.site.zoningCompliance = E(Y, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", r);
    const y = F(R, "NEIGHBORHOOD");
    s.neighborhood.name = E(y, "NEIGHBORHOOD_DETAIL/NeighborhoodName", r), s.neighborhood.locationType = E(y, "NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", r) || E(y, "NEIGHBORHOOD_DETAIL/NeighborhoodLocationType", r), s.neighborhood.builtUp = E(y, "NEIGHBORHOOD_DETAIL/BuiltUpRangeType", r), s.neighborhood.propertyValuesTrend = E(y, "NEIGHBORHOOD_DETAIL/PropertyValueTrendType", r);
    const Z = F(R, "MARKET");
    if (Z) {
      const w = F(Z, "MARKET_DETAIL");
      s.neighborhood.marketTrend.months = D(
        E(w, "MarketInventoryLookbackMonthsCount", r)
      );
      const ee = Re(F(Z, "MARKET_INVENTORIES"), "MARKET_INVENTORY");
      let le = null, ie = null;
      for (const ne of ee) {
        const Ie = z(ne, "MarketInventoryType");
        Ie === "ActiveListings" ? (le = D(E(ne, "MarketInventoryCount", r)), s.neighborhood.marketTrend.daysOnMarket = D(
          E(ne, "MarketInventoryMedianDaysOnMarketCount", r)
        ), E(ne, "MarketInventoryType", r)) : Ie === "TotalSales" && (ie = D(E(ne, "MarketInventoryCount", r)), s.neighborhood.marketTrend.medianSalePrice = D(
          E(ne, "MarketInventoryMedianPriceAmount", r)
        ), E(ne, "MarketInventoryType", r));
      }
      s.neighborhood.marketTrend.activeListings = le, s.neighborhood.marketTrend.totalSales = ie, le !== null && ie !== null && ie > 0 && s.neighborhood.marketTrend.months > 0 && (s.neighborhood.marketTrend.supplyMonths = Math.round(le / (ie / s.neighborhood.marketTrend.months) * 10) / 10);
    }
    s.improvements.overallQuality = E(R, "PROPERTY_DETAIL/OverallQualityRatingCode", r), s.improvements.overallCondition = E(R, "PROPERTY_DETAIL/OverallConditionRatingCode", r);
    for (const w of Re(F(R, "IMPROVEMENTS"), "IMPROVEMENT")) {
      const ee = Zt(E(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/AccessoryDwellingUnitIndicator", r)) === !0, le = E(w, "IMPROVEMENT_DETAIL/ImprovementType", r), ie = D(E(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount", r)), ne = D(E(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount", r));
      let _e = D(
        Qt(
          w,
          [
            "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/RoomCount",
            "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/TotalRoomCount",
            "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/PropertyTotalRoomCount"
          ],
          r
        )
      );
      if (_e === null) {
        const de = F(F(w, "PROPERTY_UNITS"), "PROPERTY_UNIT"), ge = de ? xe(de, (Pe) => Pe.name === "ROOM") : [];
        ge.length && (_e = ge.length);
      }
      if (s.improvements.structures.push({
        structureType: ee ? "ADU" : le === "Dwelling" ? "PrimaryDwelling" : le || "PrimaryDwelling",
        yearBuilt: D(E(w, "IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", r)),
        glaSqFt: D(
          E(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", r)
        ),
        totalRooms: _e,
        bedrooms: D(E(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount", r)),
        bathrooms: ie === null && ne === null ? null : (ie || 0) + (ne || 0) * 0.5,
        conditionRating: E(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", r),
        qualityRating: E(w, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", r),
        defects: []
      }), s.improvements.structures.length === 1) {
        const de = F(w, "MANUFACTURED_HOME");
        de && (s.subject.propertyType || (s.subject.propertyType = "ManufacturedHome"), s.subject.manufactured.hudTag = E(
          de,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeHUDTagIdentifier",
          r
        ), s.subject.manufactured.serialNumber = E(
          de,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeSerialNumberIdentifier",
          r
        ), s.subject.manufactured.titleNumber = E(
          de,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeTitleIdentifier",
          r
        ), s.subject.manufactured.foundationType = E(
          de,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeFoundationType",
          r
        ));
        for (const ge of Re(F(w, "PROPERTY_UNITS"), "PROPERTY_UNIT")) {
          const Pe = D(E(ge, "PROPERTY_UNIT_DETAIL/MonthlyRentAmount", r)), Le = E(ge, "PROPERTY_UNIT_DETAIL/LeaseTerm", r), Me = E(ge, "PROPERTY_UNIT_DETAIL/UnitIdentifier", r);
          (Pe !== null || Le || Me) && s.subject.rentSchedule.push({ unit: Me, monthlyRent: Pe, leaseTerm: Le });
        }
      }
    }
    const Te = xe(R, (w) => w.name === "DEFECT");
    if (Te.length) {
      let w = s.improvements.structures[0];
      w || (w = {
        structureType: "PrimaryDwelling",
        yearBuilt: null,
        glaSqFt: null,
        totalRooms: null,
        bedrooms: null,
        bathrooms: null,
        conditionRating: "",
        qualityRating: "",
        defects: []
      }, s.improvements.structures.push(w)), Array.isArray(w.defects) || (w.defects = []);
      for (const ee of Te) {
        const le = Zt(E(ee, "DEFECT_DETAIL/DefectItemAffectsSoundnessStructuralIntegrityIndicator", r)), ie = E(ee, "DEFECT_DETAIL/DefectComponentLabelType", r), ne = E(ee, "DEFECT_DETAIL/DefectItemDescription", r), Ie = D(E(ee, "DEFECT_DETAIL/DefectItemEstimatedCostToRepairAmount", r));
        !ie && !ne && le === null && Ie === null || w.defects.push({
          component: ie,
          severity: le === !0 ? "Structural" : "Cosmetic",
          description: ne,
          costToRepair: Ie
        });
      }
    }
    s.assignment.contract.salePrice = D(
      E(R, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractAmount", r)
    ), s.assignment.contract.contractDate = E(
      R,
      "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractDate",
      r
    ), s.assignment.contract.isArmLength = Zt(
      E(R, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/ArmsLengthIndicator", r)
    ), s.assignment.contract.concessionAmount = D(
      E(R, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/TotalSalesConcessionAmount", r)
    );
  }
  const J = /* @__PURE__ */ new Map();
  se.forEach((h, Y) => {
    r.add(h);
    const y = ue(h, "PROPERTY_UNIT"), Z = y ? D(E(y, "PROPERTY_UNIT_DETAIL/FullBathroomCount", r)) : null, Te = y ? D(E(y, "PROPERTY_UNIT_DETAIL/HalfBathroomCount", r)) : null, w = ro({
      index: D(E(h, "COMPARABLE/COMPARABLE_DETAIL/PropertyOrdinalNumber", r)) ?? Y + 1,
      address: {
        street: E(h, "ADDRESS/AddressLineText", r),
        city: E(h, "ADDRESS/CityName", r),
        state: E(h, "ADDRESS/StateCode", r),
        zip: E(h, "ADDRESS/PostalCode", r)
      },
      salePrice: D(
        E(h, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionAmount", r)
      ),
      saleDate: E(h, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferDate", r),
      saleType: E(h, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionType", r),
      glaSqFt: y ? D(E(y, "PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", r)) : null,
      bedrooms: y ? D(E(y, "PROPERTY_UNIT_DETAIL/BedroomCount", r)) : null,
      bathrooms: Z === null && Te === null ? null : (Z || 0) + (Te || 0) * 0.5,
      yearBuilt: D(
        E(h, "IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", r)
      ),
      lotSizeSqFt: Un(h, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", r),
      garageSpaces: Gr(h, r),
      basementFinishedSqFt: y ? D(
        Qt(
          y,
          [
            "PROPERTY_UNIT_AREA/UnitStandardBelowGradeFinishedAreaMeasure",
            "PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure"
          ],
          r
        )
      ) : null,
      view: E(h, "SITE/SITE_VIEWS/SITE_VIEW/ViewType", r),
      location: E(h, "COMPARABLE/COMPARABLE_DETAIL/PropertyLocationType", r),
      condition: y ? E(y, "PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", r) : "",
      quality: y ? E(y, "PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", r) : "",
      netAdjustment: D(E(h, "COMPARABLE/COMPARABLE_DETAIL/SalePriceNetTotalAdjustmentAmount", r)),
      adjustedSalePrice: D(E(h, "COMPARABLE/COMPARABLE_DETAIL/AdjustedSalesPriceAmount", r)),
      proximityMiles: D(
        E(h, "COMPARABLE/COMPARABLE_DETAIL/ProximityToSubjectDistanceLinearMeasure", r)
      ),
      weight: E(h, "COMPARABLE/COMPARABLE_DETAIL/ComparableWeightType", r)
    });
    s.salesComparison.comparables.push(w);
    const ee = b(h, "xlink:label");
    ee && J.set(ee, w);
  });
  const pe = /* @__PURE__ */ new Map(), fe = ue(u, "DATA_SOURCES");
  if (fe)
    for (const h of Re(fe, "DATA_SOURCE")) {
      const Y = b(h, "xlink:label");
      Y && pe.set(Y, {
        node: h,
        type: z(h, "DataSourceType")
      });
    }
  const g = ue(u, "RELATIONSHIPS");
  if (g)
    for (const h of Re(g, "RELATIONSHIP")) {
      if (!(b(h, "xlink:arcrole") || "").endsWith("DATA_SOURCE_IsDataSourceFor_PROPERTY")) continue;
      const y = pe.get(b(h, "xlink:from")), Z = J.get(b(h, "xlink:to"));
      if (!y || !Z || !y.type) continue;
      y.type === "ExteriorInspection" || y.type === "PhysicalMeasurement" ? Z.verificationSource || (Z.verificationSource = y.type) : Z.dataSource || (Z.dataSource = y.type), r.add(y.node), r.add(h);
    }
  if (g)
    for (const h of Re(g, "RELATIONSHIP")) {
      const Y = b(h, "xlink:arcrole") || "";
      Y.endsWith("DATA_SOURCE_IsDataSourceFor_PROPERTY") || (s.relationships.push({
        arcrole: Y,
        from: b(h, "xlink:from") || "",
        to: b(h, "xlink:to") || ""
      }), r.add(h));
    }
  const W = F(c, "VALUATION_REPORT"), a = F(W, "APPROACH_TO_VALUE");
  s.salesComparison.comments = E(
    a,
    "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/SalesComparisonCommentDescription",
    r
  ), s.reconciliation.salesComparisonValue = D(
    E(a, "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/ValueIndicatedBySalesComparisonAmount", r)
  ), s.reconciliation.costApproachValue = D(
    E(a, "COST_APPROACH/COST_APPROACH_DETAIL/ValueIndicatedByCostApproachAmount", r)
  ), s.reconciliation.incomeApproachValue = D(
    E(a, "INCOME_APPROACH/INCOME_APPROACH_DETAIL/ValueIndicatedByIncomeApproachAmount", r)
  );
  const M = F(W, "VALUATION_RECONCILIATION");
  s.reconciliation.indicatedValue = D(
    E(M, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/OpinionOfValueAmount", r)
  ), s.reconciliation.asIsCondition = E(
    M,
    "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/PropertyAsIsConditionRatingCode",
    r
  ), s.reconciliation.finalComments = E(
    M,
    "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription",
    r
  );
  for (const h of xe(W, (Y) => Y.name === "VALUATION_COMMENTARY")) {
    r.add(h);
    const Y = z(h, "ValuationAnalysisCategoryType") || "General Addendum", y = z(h, "ValuationCommentText");
    s.addenda.push({ title: Y, text: y || "" });
  }
  return s.unmappedFields = qn(c, r, {
    format: "3.6",
    excludeAttribute: Hr
  }), p.formType = s.metadata.formType, p.message = `Parsed UAD 3.6 (${s.metadata.formType}): ${s.improvements.structures.length} structure(s), ${s.salesComparison.comparables.length} comparable(s), ${s.unmappedFields.length} unmapped field(s), ${i.length} attachment(s).`, n.info(p.message), s.unmappedFields.length && n.debug(`unmapped paths: ${s.unmappedFields.map((h) => h.path).join(", ")}`), {
    sourceFormat: "3.6",
    formType: s.metadata.formType,
    data: s,
    attachments: i,
    report: p
  };
}
const qr = "http://www.mismo.org/residential/2009/schemas", zr = "http://www.w3.org/1999/xlink", Wr = "http://www.datamodelextension.org", Zr = "3.6.0366";
function Qr() {
  return oe("MESSAGE", {
    "xmlns:xlink": zr,
    xmlns: qr,
    "xmlns:gse": Wr,
    MISMOReferenceModelIdentifier: Zr
  });
}
function L(e, t) {
  const n = t.split("/");
  let o = e;
  for (const i of n) {
    const u = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(i);
    if (!u) return o;
    const p = u[2] === void 0 ? 0 : Number(u[2]), s = o.children.filter((r) => r.name === u[1]);
    for (; s.length <= p; ) {
      const r = oe(u[1]);
      o.children.push(r), s.push(r);
    }
    o = s[p];
  }
  return o;
}
function G(e, t, n) {
  n == null || n === "" || f(e, t, String(n));
}
function Kr(e, t, n) {
  const o = L(e, t);
  for (const [i, u] of Object.entries(n))
    u != null && u !== "" && (o.attrs[i] = String(u));
  return o;
}
function Jr(e, t = {}) {
  var Y, y, Z, Te, w, ee, le, ie, ne, Ie, _e, de, ge, Pe, Le, Me, ke, Ge, He, Xe, qe, ze, We, Ze, Qe, Ke, Je, et, tt, nt, ot, rt, st, it, ut, lt, ct, pt, ft, Tt, at, Et, At, dt, ht, mt, It, gt, St, Nt, Rt, Ot, Pt, Ct, _t, yt, Lt, Mt, Ut, Dt, wt;
  const n = Be("compose", t), o = zt({ sourceFormat: ((Y = e == null ? void 0 : e.metadata) == null ? void 0 : Y.sourceFormat) || "3.6", targetFormat: "3.6" });
  o.formType = t.formType || ((y = e == null ? void 0 : e.metadata) == null ? void 0 : y.formType) || "URAR";
  const i = Qr(), u = L(i, Mn), p = Kr(u, "PROPERTIES/PROPERTY", { ValuationUseType: "SubjectProperty" });
  if (f(p, "ADDRESS/AddressLineText", (Te = (Z = e == null ? void 0 : e.subject) == null ? void 0 : Z.address) == null ? void 0 : Te.street), f(p, "ADDRESS/AddressAdditionalLineText", (ee = (w = e == null ? void 0 : e.subject) == null ? void 0 : w.address) == null ? void 0 : ee.unit), f(p, "ADDRESS/CityName", (ie = (le = e == null ? void 0 : e.subject) == null ? void 0 : le.address) == null ? void 0 : ie.city), f(p, "ADDRESS/StateCode", (Ie = (ne = e == null ? void 0 : e.subject) == null ? void 0 : ne.address) == null ? void 0 : Ie.state), f(p, "ADDRESS/PostalCode", (de = (_e = e == null ? void 0 : e.subject) == null ? void 0 : _e.address) == null ? void 0 : de.zip), f(p, "ADDRESS/CountyName", (Pe = (ge = e == null ? void 0 : e.subject) == null ? void 0 : ge.address) == null ? void 0 : Pe.county), f(p, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", (Le = e == null ? void 0 : e.subject) == null ? void 0 : Le.legalDescription), (Me = e == null ? void 0 : e.subject) != null && Me.parcelId) {
    const l = L(p, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION");
    l.attrs.ParcelIdentificationType = "AssessorUnformattedIdentifier", f(l, "ParcelIdentifier", e.subject.parcelId);
  }
  f(p, "PROPERTY_DETAIL/PropertyType", (ke = e == null ? void 0 : e.subject) == null ? void 0 : ke.propertyType), G(p, "PROPERTY_DETAIL/PropertyUnitCount", (Ge = e == null ? void 0 : e.subject) == null ? void 0 : Ge.unitCount);
  const s = ((He = e == null ? void 0 : e.subject) == null ? void 0 : He.condo) || {};
  if ([s.projectName, s.hoaDues, s.hoaPeriod, s.unitsInProject, s.projectPhase].some(
    (l) => l != null && l !== ""
  )) {
    const l = L(p, "PROJECT/PROJECT_DETAIL");
    f(l, "ProjectName", s.projectName), G(l, "ProjectDwellingUnitCount", s.unitsInProject), G(l, "HomeownersAssociationDuesAmount", s.hoaDues), f(l, "HomeownersAssociationDuesPeriodType", s.hoaPeriod), f(l, "ProjectPhaseIdentifier", s.projectPhase);
  }
  G(p, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", (Xe = e == null ? void 0 : e.site) == null ? void 0 : Xe.areaSqFt), f(p, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", (qe = e == null ? void 0 : e.site) == null ? void 0 : qe.zoningCode), f(p, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", (ze = e == null ? void 0 : e.site) == null ? void 0 : ze.zoningCompliance), f(p, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/NeighborhoodName", (We = e == null ? void 0 : e.neighborhood) == null ? void 0 : We.name), f(p, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", (Ze = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ze.locationType), f(p, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/BuiltUpRangeType", (Qe = e == null ? void 0 : e.neighborhood) == null ? void 0 : Qe.builtUp), f(
    p,
    "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyValueTrendType",
    (Ke = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ke.propertyValuesTrend
  );
  const c = ((Je = e == null ? void 0 : e.neighborhood) == null ? void 0 : Je.marketTrend) || {};
  c.months !== null && c.months !== void 0 && G(p, "MARKET/MARKET_DETAIL/MarketInventoryLookbackMonthsCount", c.months), f(p, "PROPERTY_DETAIL/OverallQualityRatingCode", (et = e == null ? void 0 : e.improvements) == null ? void 0 : et.overallQuality), f(p, "PROPERTY_DETAIL/OverallConditionRatingCode", (tt = e == null ? void 0 : e.improvements) == null ? void 0 : tt.overallCondition);
  const d = Array.isArray((nt = e == null ? void 0 : e.improvements) == null ? void 0 : nt.structures) ? e.improvements.structures : [];
  if (d.forEach((l, O) => {
    var me;
    const I = L(p, `IMPROVEMENTS/IMPROVEMENT[${O}]`), U = L(I, "PROPERTY_UNITS/PROPERTY_UNIT"), k = L(U, "PROPERTY_UNIT_DETAIL"), re = (l == null ? void 0 : l.structureType) === "ADU";
    if (f(
      L(I, "IMPROVEMENT_DETAIL"),
      "ImprovementType",
      re || (l == null ? void 0 : l.structureType) === "PrimaryDwelling" ? "Dwelling" : l == null ? void 0 : l.structureType
    ), f(L(I, "IMPROVEMENT_DETAIL"), "PropertyStructureBuiltYear", l == null ? void 0 : l.yearBuilt), G(U, "PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", l == null ? void 0 : l.glaSqFt), f(k, "AccessoryDwellingUnitIndicator", String(re)), f(k, "BedroomCount", l == null ? void 0 : l.bedrooms), f(k, "RoomCount", l == null ? void 0 : l.totalRooms), f(k, "InteriorConditionRatingCode", l == null ? void 0 : l.conditionRating), f(k, "InteriorQualityRatingCode", l == null ? void 0 : l.qualityRating), (l == null ? void 0 : l.bathrooms) !== null && (l == null ? void 0 : l.bathrooms) !== void 0 && l.bathrooms !== "") {
      const q = Math.floor(Number(l.bathrooms)), te = Number(l.bathrooms) - q >= 0.5 ? 1 : 0;
      f(k, "FullBathroomCount", String(q)), te && f(k, "HalfBathroomCount", String(te));
    }
    if (O === 0) {
      const q = ((me = e == null ? void 0 : e.subject) == null ? void 0 : me.manufactured) || {};
      if ([
        q.hudTag,
        q.serialNumber,
        q.titleNumber,
        q.foundationType
      ].some((Q) => Q != null && Q !== "")) {
        const Q = L(I, "MANUFACTURED_HOME/MANUFACTURED_HOME_DETAIL");
        f(Q, "ManufacturedHomeHUDTagIdentifier", q.hudTag), f(Q, "ManufacturedHomeSerialNumberIdentifier", q.serialNumber), f(Q, "ManufacturedHomeTitleIdentifier", q.titleNumber), f(Q, "ManufacturedHomeFoundationType", q.foundationType);
      }
    }
  }), (Array.isArray((ot = e == null ? void 0 : e.subject) == null ? void 0 : ot.rentSchedule) ? e.subject.rentSchedule : []).forEach((l, O) => {
    const I = L(
      p,
      `IMPROVEMENTS/IMPROVEMENT[0]/PROPERTY_UNITS/PROPERTY_UNIT[${O}]/PROPERTY_UNIT_DETAIL`
    );
    f(I, "UnitIdentifier", l == null ? void 0 : l.unit), G(I, "MonthlyRentAmount", l == null ? void 0 : l.monthlyRent), f(I, "LeaseTerm", l == null ? void 0 : l.leaseTerm);
  }), (((rt = d[0]) == null ? void 0 : rt.defects) || []).forEach((l, O) => {
    const I = L(p, `PROPERTY_DEFECT/DEFECTS/DEFECT[${O}]`), U = L(I, "DEFECT_DETAIL");
    f(U, "DefectComponentLabelType", l == null ? void 0 : l.component), f(U, "DefectItemDescription", l == null ? void 0 : l.description), f(U, "DefectItemAffectsSoundnessStructuralIntegrityIndicator", String((l == null ? void 0 : l.severity) === "Structural")), G(U, "DefectItemEstimatedCostToRepairAmount", l == null ? void 0 : l.costToRepair);
  }), ((it = (st = e == null ? void 0 : e.assignment) == null ? void 0 : st.contract) == null ? void 0 : it.salePrice) !== null && ((lt = (ut = e == null ? void 0 : e.assignment) == null ? void 0 : ut.contract) == null ? void 0 : lt.salePrice) !== void 0) {
    const l = L(p, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL");
    f(l, "SalesContractAmount", e.assignment.contract.salePrice), f(l, "SalesContractDate", e.assignment.contract.contractDate), e.assignment.contract.isArmLength !== null && e.assignment.contract.isArmLength !== void 0 && f(l, "ArmsLengthIndicator", String(e.assignment.contract.isArmLength)), e.assignment.contract.concessionAmount !== null && e.assignment.contract.concessionAmount !== void 0 && f(l, "TotalSalesConcessionAmount", e.assignment.contract.concessionAmount);
  }
  const V = Array.isArray((ct = e == null ? void 0 : e.salesComparison) == null ? void 0 : ct.comparables) ? e.salesComparison.comparables : [];
  V.forEach((l, O) => {
    var me, q, te, Q;
    const I = L(u, `PROPERTIES/PROPERTY[${O + 1}]`);
    I.attrs.ValuationUseType = "SalesComparable", I.attrs["xlink:label"] = `PROPERTY_SALESCOMP${O + 1}`, f(I, "ADDRESS/AddressLineText", (me = l == null ? void 0 : l.address) == null ? void 0 : me.street), f(I, "ADDRESS/CityName", (q = l == null ? void 0 : l.address) == null ? void 0 : q.city), f(I, "ADDRESS/StateCode", (te = l == null ? void 0 : l.address) == null ? void 0 : te.state), f(I, "ADDRESS/PostalCode", (Q = l == null ? void 0 : l.address) == null ? void 0 : Q.zip);
    const U = L(I, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL");
    if (G(
      I,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure",
      l == null ? void 0 : l.glaSqFt
    ), G(
      I,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure",
      l == null ? void 0 : l.basementFinishedSqFt
    ), f(U, "InteriorConditionRatingCode", l == null ? void 0 : l.condition), f(U, "InteriorQualityRatingCode", l == null ? void 0 : l.quality), G(U, "BedroomCount", l == null ? void 0 : l.bedrooms), G(U, "GarageCarportCount", l == null ? void 0 : l.garageSpaces), (l == null ? void 0 : l.bathrooms) !== null && (l == null ? void 0 : l.bathrooms) !== void 0 && l.bathrooms !== "") {
      const we = Math.floor(Number(l.bathrooms)), Ue = Number(l.bathrooms) - we >= 0.5 ? 1 : 0;
      f(U, "FullBathroomCount", String(we)), Ue && f(U, "HalfBathroomCount", String(Ue));
    }
    G(
      I,
      "IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear",
      l == null ? void 0 : l.yearBuilt
    ), G(I, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", l == null ? void 0 : l.lotSizeSqFt), f(I, "SITE/SITE_VIEWS/SITE_VIEW/ViewType", l == null ? void 0 : l.view);
    const k = L(I, "SALES_HISTORIES/SALES_HISTORY");
    f(k, "OwnershipTransferTransactionType", l == null ? void 0 : l.saleType), G(k, "OwnershipTransferTransactionAmount", l == null ? void 0 : l.salePrice), f(k, "OwnershipTransferDate", l == null ? void 0 : l.saleDate);
    const re = L(I, "COMPARABLE/COMPARABLE_DETAIL");
    f(re, "PropertyOrdinalNumber", (l == null ? void 0 : l.index) ?? O + 1), G(re, "SalePriceNetTotalAdjustmentAmount", l == null ? void 0 : l.netAdjustment), G(re, "AdjustedSalesPriceAmount", l == null ? void 0 : l.adjustedSalePrice), G(re, "ProximityToSubjectDistanceLinearMeasure", l == null ? void 0 : l.proximityMiles), f(re, "ComparableWeightType", l == null ? void 0 : l.weight), f(re, "PropertyLocationType", l == null ? void 0 : l.location);
  });
  const P = (l, O) => {
    const I = oe("PARTY");
    I.children.push(oe("ROLES", {}, "", [oe("ROLE", {}, "", [oe("ROLE_DETAIL", {}, "", [oe("PartyRoleType", {}, l)])])])), O(I), L(i, "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/PARTIES").children.push(I);
  };
  (pt = e == null ? void 0 : e.assignment) != null && pt.lenderName && P("Lender", (l) => {
    const O = L(l, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL");
    if (f(O, "FullName", e.assignment.lenderName), e.assignment.lenderAddress) {
      const I = L(l, "ADDRESSES/ADDRESS");
      f(I, "AddressLineText", e.assignment.lenderAddress);
    }
  }), (ft = e == null ? void 0 : e.assignment) != null && ft.amcName && P("ManagementCompany", (l) => {
    f(L(l, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL"), "FullName", e.assignment.amcName);
  }), ((at = (Tt = e == null ? void 0 : e.assignment) == null ? void 0 : Tt.appraiser) != null && at.name || (At = (Et = e == null ? void 0 : e.assignment) == null ? void 0 : Et.appraiser) != null && At.licenseId) && P("Appraiser", (l) => {
    var U, k, re, me, q;
    const O = String(((U = e.assignment.appraiser) == null ? void 0 : U.name) || "").trim();
    if (O) {
      const te = O.split(/\s+/), Q = te.length > 1 ? te[0] : "", we = te.length > 1 ? te.slice(1).join(" ") : O, Ue = L(l, "INDIVIDUAL/NAME");
      f(Ue, "FirstName", Q), f(Ue, "LastName", we);
    }
    const I = L(l, "ROLES/ROLE/LICENSES/LICENSE/LICENSE_DETAIL");
    if (f(I, "LicenseIdentifier", (k = e.assignment.appraiser) == null ? void 0 : k.licenseId), f(I, "LicenseIssuingAuthorityStateCode", (re = e.assignment.appraiser) == null ? void 0 : re.state), (me = e.assignment.appraiser) != null && me.licenseType) {
      const te = L(l, "ROLES/ROLE/APPRAISER_LICENSE");
      f(te, "AppraiserLicenseType", e.assignment.appraiser.licenseType);
    }
    (q = e.assignment.appraiser) != null && q.companyName && f(L(l, "ROLES/ROLE/APPRAISER/APPRAISER_DETAIL"), "AppraiserCompanyName", e.assignment.appraiser.companyName);
  });
  for (const l of Array.isArray((dt = e == null ? void 0 : e.assignment) == null ? void 0 : dt.borrowerNames) ? e.assignment.borrowerNames : [])
    P("Borrower", (O) => {
      f(L(O, "INDIVIDUAL/NAME"), "FullName", l);
    });
  const $ = L(u, "VALUATION_REPORT");
  if (f(L($, "VALUATION_REPORT_DETAIL"), "AppraiserFileIdentifier", (ht = e == null ? void 0 : e.metadata) == null ? void 0 : ht.appraisalId), o.formType === "URAR") {
    const l = L($, "APPROACH_TO_VALUE/SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL");
    f(l, "SalesComparisonCommentDescription", (mt = e == null ? void 0 : e.salesComparison) == null ? void 0 : mt.comments), G(l, "ValueIndicatedBySalesComparisonAmount", (It = e == null ? void 0 : e.reconciliation) == null ? void 0 : It.salesComparisonValue), ((gt = e == null ? void 0 : e.reconciliation) == null ? void 0 : gt.costApproachValue) !== null && ((St = e == null ? void 0 : e.reconciliation) == null ? void 0 : St.costApproachValue) !== void 0 && G(
      L($, "APPROACH_TO_VALUE/COST_APPROACH/COST_APPROACH_DETAIL"),
      "ValueIndicatedByCostApproachAmount",
      e.reconciliation.costApproachValue
    ), ((Nt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Nt.incomeApproachValue) !== null && ((Rt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Rt.incomeApproachValue) !== void 0 && G(
      L($, "APPROACH_TO_VALUE/INCOME_APPROACH/INCOME_APPROACH_DETAIL"),
      "ValueIndicatedByIncomeApproachAmount",
      e.reconciliation.incomeApproachValue
    );
    const O = L($, "VALUATION_RECONCILIATION"), I = L(O, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL");
    G(I, "OpinionOfValueAmount", (Ot = e == null ? void 0 : e.reconciliation) == null ? void 0 : Ot.indicatedValue), f(I, "AppraisalReportEffectiveDate", (Pt = e == null ? void 0 : e.metadata) == null ? void 0 : Pt.effectiveDate), f(I, "PropertyAsIsConditionRatingCode", (Ct = e == null ? void 0 : e.reconciliation) == null ? void 0 : Ct.asIsCondition), f(O, "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription", (_t = e == null ? void 0 : e.reconciliation) == null ? void 0 : _t.finalComments);
  }
  const _ = Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : [];
  if (_.length) {
    const l = L($, "VALUATION_COMMENTARIES");
    for (const O of _) {
      const I = oe("VALUATION_COMMENTARY");
      l.children.push(I), f(I, "ValuationAnalysisCategoryType", (O == null ? void 0 : O.title) || "General Addendum"), f(I, "ValuationCommentText", O == null ? void 0 : O.text);
    }
  }
  f(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    (yt = e == null ? void 0 : e.metadata) == null ? void 0 : yt.reportDate
  );
  const x = o.formType === "AppraisalUpdate" ? "ValuationUpdate" : o.formType === "CompletionReport" ? "ValuationCompletion" : "AppraisalReport";
  f(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DOCUMENT_CLASSIFICATION/DOCUMENT_CLASSES/DOCUMENT_CLASS/DocumentType",
    x
  );
  const H = /* @__PURE__ */ new Set(), R = (Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : []).filter(
    (l) => {
      var O;
      return (l == null ? void 0 : l.format) === "2.6" && ((O = l.path) == null ? void 0 : O.startsWith("APPRAISAL_UPDATE@"));
    }
  );
  if (R.length && (o.formType === "AppraisalUpdate" || o.formType === "CompletionReport")) {
    const l = o.formType === "CompletionReport", O = L($, l ? "VALUATION_COMPLETION" : "VALUATION_UPDATE"), I = l ? L(O, "VALUATION_COMPLETION_DETAIL") : O, U = R.find(
      (k) => l ? k.path === "APPRAISAL_UPDATE@AppraisalCompletionCertificateComment" : k.path === "APPRAISAL_UPDATE@AppraisalUpdateComment"
    );
    U != null && U.value && (f(
      I,
      l ? "AppraisalCompletionCommentText" : "AppraisalUpdateCommentDescription",
      U.value
    ), H.add(U.path)), (Lt = e == null ? void 0 : e.metadata) != null && Lt.effectiveDate && f(
      I,
      l ? "AppraisalCompletionReportEffectiveDate" : "AppraisalUpdateReportEffectiveDate",
      e.metadata.effectiveDate
    );
  }
  let se = 0;
  const J = [];
  for (const l of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    if (!(!l || !l.path)) {
      if (l.format && l.format !== "3.6") {
        H.has(l.path) || J.push(l);
        continue;
      }
      f(u, l.path, l.value) ? se += 1 : tn(o, {
        sourcePath: l.path,
        reason: "Unmapped 3.6 field could not be rebuilt at its recorded path",
        value: l.value
      });
    }
  if (se && Xt(o, `Restored ${se} unmapped 3.6 field(s) at their original paths.`), c.activeListings !== null && c.activeListings !== void 0 || c.totalSales !== null && c.totalSales !== void 0) {
    const l = L(p, "MARKET/MARKET_INVENTORIES"), O = new Set(
      Re(l, "MARKET_INVENTORY").map((I) => z(I, "MarketInventoryType"))
    );
    if (c.activeListings !== null && c.activeListings !== void 0 && !O.has("ActiveListings")) {
      const I = oe("MARKET_INVENTORY");
      l.children.push(I), f(I, "MarketInventoryType", "ActiveListings"), G(I, "MarketInventoryCount", c.activeListings), G(I, "MarketInventoryMedianDaysOnMarketCount", c.daysOnMarket);
    }
    if (c.totalSales !== null && c.totalSales !== void 0 && !O.has("TotalSales")) {
      const I = oe("MARKET_INVENTORY");
      l.children.push(I), f(I, "MarketInventoryType", "TotalSales"), G(I, "MarketInventoryCount", c.totalSales), G(I, "MarketInventoryMedianPriceAmount", c.medianSalePrice);
    }
  }
  const pe = Mn.replace(/\/VALUATION_ANALYSIS$/, "");
  if (V.filter(
    (l) => (l == null ? void 0 : l.dataSource) || (l == null ? void 0 : l.verificationSource)
  ).length > 0) {
    let l = F(u, "DATA_SOURCES");
    l || (l = oe("DATA_SOURCES"), u.children.unshift(l));
    const O = L(i, `${pe}/RELATIONSHIPS`), I = (U, k, re, me) => {
      if (!re) return;
      const q = `DATA_SOURCE_Comp${k + 1}_${me}`, te = oe("DATA_SOURCE");
      te.attrs["xlink:label"] = q, l.children.push(te), f(te, "DataSourceType", re);
      const Q = oe("RELATIONSHIP");
      Q.attrs["xlink:arcrole"] = "urn:fdc:mismo.org:2009:residential/DATA_SOURCE_IsDataSourceFor_PROPERTY", Q.attrs["xlink:from"] = q, Q.attrs["xlink:to"] = `PROPERTY_SALESCOMP${k + 1}`, O.children.push(Q);
    };
    V.forEach((U, k) => {
      I(U, k, U == null ? void 0 : U.dataSource, "DataSource"), I(U, k, U == null ? void 0 : U.verificationSource, "Verification");
    });
  }
  const g = Array.isArray(e == null ? void 0 : e.relationships) ? e.relationships : [];
  if (g.length > 0) {
    const l = L(i, `${pe}/RELATIONSHIPS`);
    for (const O of g) {
      const I = oe("RELATIONSHIP");
      I.attrs["xlink:arcrole"] = O.arcrole, I.attrs["xlink:from"] = O.from, I.attrs["xlink:to"] = O.to, l.children.push(I);
    }
  }
  if (J.length && t.spilloverToAddendum !== !1) {
    const l = Kn(J);
    if (l) {
      const O = L($, "VALUATION_COMMENTARIES"), I = oe("VALUATION_COMMENTARY");
      O.children.push(I), f(I, "ValuationAnalysisCategoryType", "OtherSources"), f(I, "ValuationCommentText", l), Zn(o, {
        sourcePaths: J.map((U) => U.path),
        targetPath: "VALUATION_REPORT/VALUATION_COMMENTARIES/VALUATION_COMMENTARY",
        strategy: "addendum",
        note: `${J.length} source-format field(s) had no 3.6 data point and were appended as a commentary`
      });
    }
  } else if (J.length)
    for (const l of J)
      tn(o, {
        sourcePath: l.path,
        reason: "No 3.6 representation and spillover disabled",
        value: l.value
      });
  (Ut = (Mt = e == null ? void 0 : e.subject) == null ? void 0 : Mt.address) != null && Ut.street || Ht(o, { targetPath: "subject.address.street" }), (((Dt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Dt.indicatedValue) === null || ((wt = e == null ? void 0 : e.reconciliation) == null ? void 0 : wt.indicatedValue) === void 0) && Ht(o, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const W = Array.isArray(t.attachments) ? t.attachments : [], a = Hn(i), M = W.filter(
    (l) => (l == null ? void 0 : l.placeholder) && !a.includes(l.placeholder)
  );
  M.length && Xt(
    o,
    `${M.length} attachment(s) were not embedded in the 3.6 output; UAD 3.6 delivers documents as separate files. They remain in attachments[].`
  );
  const h = zn(a, W);
  return Qn(o), n.info(`UAD 3.6 composed: ${o.message}`), o.combined.length && n.debug(`spilled: ${o.combined.map((l) => l.sourcePaths.join(", ")).join(" | ")}`), { xml: h, report: o };
}
function es(e) {
  if (typeof e != "string" || e.trim() === "") return "unknown";
  const t = (/<(?!\?|!)([A-Za-z_][\w.:-]*)/.exec(e) || [])[1] || "", n = t.includes(":") ? t.slice(t.indexOf(":") + 1) : t;
  if (n === "VALUATION_RESPONSE") return "2.6";
  if (n === "MESSAGE") {
    const o = /MISMOReferenceModelIdentifier\s*=\s*"([^"]+)"/.exec(e);
    return !o || o[1].startsWith("3.6") ? "3.6" : "custom";
  }
  return "unknown";
}
function ts(e, t = {}) {
  const n = Be("detect", t), o = t.sourceFormat || es(e);
  if (n.info(`format detected: ${o}`), o === "3.6") return Xr(e, t);
  if (o === "2.6") return Br(e, t);
  throw new Error(`uad.js: unsupported or unknown UAD format (${o}).`);
}
function ns(e) {
  var i, u, p;
  const t = (i = e == null ? void 0 : e.metadata) == null ? void 0 : i.formType;
  if (t && t !== "URAR") return t;
  const n = (u = e == null ? void 0 : e.subject) == null ? void 0 : u.propertyType, o = ((p = e == null ? void 0 : e.subject) == null ? void 0 : p.unitCount) ?? 0;
  return n === "Condo" ? "1073" : n === "ManufacturedHome" ? "1004C" : n === "MultiFamily" || (n === "" || n === "SingleFamily") && o > 1 ? "1025" : "1004";
}
function os(e, t = {}) {
  var u, p, s, r;
  const n = t.target || "3.6", o = /* @__PURE__ */ new Set([
    "FNM1004",
    "FNM1073",
    "FNM1025",
    "FNM1004C",
    "FNM1004MC",
    "FNM1004D",
    "FNM442"
  ]), i = (u = e == null ? void 0 : e.metadata) == null ? void 0 : u.sourceFormCode;
  if (i && !o.has(i))
    throw new Error(
      `uad.js: source form ${i} is not supported (use 1004, 1073, 1025, 1004C, 1004MC or 1004D).`
    );
  if (n === "3.6") {
    const c = (p = e == null ? void 0 : e.metadata) == null ? void 0 : p.formType, d = ((s = e == null ? void 0 : e.metadata) == null ? void 0 : s.sourceFormat) === "2.6" ? c === "AppraisalUpdate" || c === "CompletionReport" ? c : "URAR" : t.formType || c || "URAR";
    return Jr(e, { ...t, formType: d });
  }
  if (n === "2.6") {
    let c = t.formType || ((r = e == null ? void 0 : e.metadata) == null ? void 0 : r.formType) || "1004";
    if (c === "URAR" && (c = ns(e)), !oo(c))
      throw new Error(
        `uad.js: unsupported UAD 2.6 form "${c}" (use 1004, 1073, 1025, 1004C, 1004MC or 1004D).`
      );
    return $r(e, { ...t, formType: c });
  }
  throw new Error(`uad.js: unsupported target format "${n}" (use "2.6" or "3.6").`);
}
function us(e, t = {}) {
  const n = ts(e, t), { xml: o, report: i } = os(n.data, {
    ...t,
    report: n.report,
    attachments: n.attachments
  });
  return { xml: o, data: n.data, attachments: n.attachments, report: i };
}
export {
  Hn as buildXml,
  os as composeUad,
  us as convertUad,
  Be as createLogger,
  zt as createReport,
  so as createUad36Record,
  ns as detectUadForm,
  es as detectUadFormat,
  Qn as finalizeReport,
  ts as parseUad,
  kn as parseXml,
  zn as rehydrateBase64,
  Xn as stripBase64,
  vr as uad36Defaults
};
