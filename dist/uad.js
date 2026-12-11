var wn = {}, Vt = {};
(function(e) {
  const t = ":A-Za-z_\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD", n = t + "\\-.\\d\\u00B7\\u0300-\\u036F\\u203F-\\u2040", o = "[" + t + "][" + n + "]*", i = new RegExp("^" + o + "$"), u = function(r, d) {
    const A = [];
    let T = d.exec(r);
    for (; T; ) {
      const B = [];
      B.startIndex = d.lastIndex - T[0].length;
      const P = T.length;
      for (let v = 0; v < P; v++)
        B.push(T[v]);
      A.push(B), T = d.exec(r);
    }
    return A;
  }, c = function(r) {
    const d = i.exec(r);
    return !(d === null || typeof d > "u");
  };
  e.isExist = function(r) {
    return typeof r < "u";
  }, e.isEmptyObject = function(r) {
    return Object.keys(r).length === 0;
  }, e.merge = function(r, d, A) {
    if (d) {
      const T = Object.keys(d), B = T.length;
      for (let P = 0; P < B; P++)
        A === "strict" ? r[T[P]] = [d[T[P]]] : r[T[P]] = d[T[P]];
    }
  }, e.getValue = function(r) {
    return e.isExist(r) ? r : "";
  };
  const p = [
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
  ], s = ["__proto__", "constructor", "prototype"];
  e.isName = c, e.getAllMatches = u, e.nameRegexp = o, e.DANGEROUS_PROPERTY_NAMES = p, e.criticalProperties = s;
})(Vt);
const rn = Vt, co = {
  allowBooleanAttributes: !1,
  //A tag can have attributes without any value
  unpairedTags: []
};
wn.validate = function(e, t) {
  t = Object.assign({}, co, t);
  const n = [];
  let o = !1, i = !1;
  e[0] === "\uFEFF" && (e = e.substr(1));
  for (let u = 0; u < e.length; u++)
    if (e[u] === "<" && e[u + 1] === "?") {
      if (u += 2, u = Nn(e, u), u.err) return u;
    } else if (e[u] === "<") {
      let c = u;
      if (u++, e[u] === "!") {
        u = On(e, u);
        continue;
      } else {
        let p = !1;
        e[u] === "/" && (p = !0, u++);
        let s = "";
        for (; u < e.length && e[u] !== ">" && e[u] !== " " && e[u] !== "	" && e[u] !== `
` && e[u] !== "\r"; u++)
          s += e[u];
        if (s = s.trim(), s[s.length - 1] === "/" && (s = s.substring(0, s.length - 1), u--), !ho(s)) {
          let A;
          return s.trim().length === 0 ? A = "Invalid space after '<'." : A = "Tag '" + s + "' is an invalid name.", K("InvalidTag", A, Ee(e, u));
        }
        const r = To(e, u);
        if (r === !1)
          return K("InvalidAttr", "Attributes for '" + s + "' have open quote.", Ee(e, u));
        let d = r.value;
        if (u = r.index, d[d.length - 1] === "/") {
          const A = u - d.length;
          d = d.substring(0, d.length - 1);
          const T = Pn(d, t);
          if (T === !0)
            o = !0;
          else
            return K(T.err.code, T.err.msg, Ee(e, A + T.err.line));
        } else if (p)
          if (r.tagClosed) {
            if (d.trim().length > 0)
              return K("InvalidTag", "Closing tag '" + s + "' can't have attributes or invalid starting.", Ee(e, c));
            if (n.length === 0)
              return K("InvalidTag", "Closing tag '" + s + "' has not been opened.", Ee(e, c));
            {
              const A = n.pop();
              if (s !== A.tagName) {
                let T = Ee(e, A.tagStartPos);
                return K(
                  "InvalidTag",
                  "Expected closing tag '" + A.tagName + "' (opened in line " + T.line + ", col " + T.col + ") instead of closing tag '" + s + "'.",
                  Ee(e, c)
                );
              }
              n.length == 0 && (i = !0);
            }
          } else return K("InvalidTag", "Closing tag '" + s + "' doesn't have proper closing.", Ee(e, u));
        else {
          const A = Pn(d, t);
          if (A !== !0)
            return K(A.err.code, A.err.msg, Ee(e, u - d.length + A.err.line));
          if (i === !0)
            return K("InvalidXml", "Multiple possible root nodes found.", Ee(e, u));
          t.unpairedTags.indexOf(s) !== -1 || n.push({ tagName: s, tagStartPos: c }), o = !0;
        }
        for (u++; u < e.length; u++)
          if (e[u] === "<")
            if (e[u + 1] === "!") {
              u++, u = On(e, u);
              continue;
            } else if (e[u + 1] === "?") {
              if (u = Nn(e, ++u), u.err) return u;
            } else
              break;
          else if (e[u] === "&") {
            const A = Ao(e, u);
            if (A == -1)
              return K("InvalidChar", "char '&' is not expected.", Ee(e, u));
            u = A;
          } else if (i === !0 && !gn(e[u]))
            return K("InvalidXml", "Extra text at the end", Ee(e, u));
        e[u] === "<" && u--;
      }
    } else {
      if (gn(e[u]))
        continue;
      return K("InvalidChar", "char '" + e[u] + "' is not expected.", Ee(e, u));
    }
  if (o) {
    if (n.length == 1)
      return K("InvalidTag", "Unclosed tag '" + n[0].tagName + "'.", Ee(e, n[0].tagStartPos));
    if (n.length > 0)
      return K("InvalidXml", "Invalid '" + JSON.stringify(n.map((u) => u.tagName), null, 4).replace(/\r?\n/g, "") + "' found.", { line: 1, col: 1 });
  } else return K("InvalidXml", "Start tag expected.", 1);
  return !0;
};
function gn(e) {
  return e === " " || e === "	" || e === `
` || e === "\r";
}
function Nn(e, t) {
  const n = t;
  for (; t < e.length; t++)
    if (e[t] == "?" || e[t] == " ") {
      const o = e.substr(n, t - n);
      if (t > 5 && o === "xml")
        return K("InvalidXml", "XML declaration allowed only at the start of the document.", Ee(e, t));
      if (e[t] == "?" && e[t + 1] == ">") {
        t++;
        break;
      } else
        continue;
    }
  return t;
}
function On(e, t) {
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
const po = '"', fo = "'";
function To(e, t) {
  let n = "", o = "", i = !1;
  for (; t < e.length; t++) {
    if (e[t] === po || e[t] === fo)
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
const ao = new RegExp(`(\\s*)([^\\s=]+)(\\s*=)?(\\s*(['"])(([\\s\\S])*?)\\5)?`, "g");
function Pn(e, t) {
  const n = rn.getAllMatches(e, ao), o = {};
  for (let i = 0; i < n.length; i++) {
    if (n[i][1].length === 0)
      return K("InvalidAttr", "Attribute '" + n[i][2] + "' has no space in starting.", vt(n[i]));
    if (n[i][3] !== void 0 && n[i][4] === void 0)
      return K("InvalidAttr", "Attribute '" + n[i][2] + "' is without value.", vt(n[i]));
    if (n[i][3] === void 0 && !t.allowBooleanAttributes)
      return K("InvalidAttr", "boolean attribute '" + n[i][2] + "' is not allowed.", vt(n[i]));
    const u = n[i][2];
    if (!mo(u))
      return K("InvalidAttr", "Attribute '" + u + "' is an invalid name.", vt(n[i]));
    if (!o.hasOwnProperty(u))
      o[u] = 1;
    else
      return K("InvalidAttr", "Attribute '" + u + "' is repeated.", vt(n[i]));
  }
  return !0;
}
function Eo(e, t) {
  let n = /\d/;
  for (e[t] === "x" && (t++, n = /[\da-fA-F]/); t < e.length; t++) {
    if (e[t] === ";")
      return t;
    if (!e[t].match(n))
      break;
  }
  return -1;
}
function Ao(e, t) {
  if (t++, e[t] === ";")
    return -1;
  if (e[t] === "#")
    return t++, Eo(e, t);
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
function mo(e) {
  return rn.isName(e);
}
function ho(e) {
  return rn.isName(e);
}
function Ee(e, t) {
  const n = e.substring(0, t).split(/\r?\n/);
  return {
    line: n.length,
    // column number is last line's length + 1, because column numbering starts at 1:
    col: n[n.length - 1].length + 1
  };
}
function vt(e) {
  return e.startIndex + e[1].length;
}
var sn = {};
const { DANGEROUS_PROPERTY_NAMES: Fn, criticalProperties: Io } = Vt, vn = (e) => Fn.includes(e) ? "__" + e : e, Yn = {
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
  onDangerousProperty: vn
};
function So(e, t) {
  if (typeof e != "string")
    return;
  const n = e.toLowerCase();
  if (Fn.some((o) => n === o.toLowerCase()))
    throw new Error(
      `[SECURITY] Invalid ${t}: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`
    );
  if (Io.some((o) => n === o.toLowerCase()))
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
const Ro = function(e) {
  const t = Object.assign({}, Yn, e), n = [
    { value: t.attributeNamePrefix, name: "attributeNamePrefix" },
    { value: t.attributesGroupName, name: "attributesGroupName" },
    { value: t.textNodeName, name: "textNodeName" },
    { value: t.cdataPropName, name: "cdataPropName" },
    { value: t.commentPropName, name: "commentPropName" }
  ];
  for (const { value: o, name: i } of n)
    o && So(o, i);
  return t.onDangerousProperty === null && (t.onDangerousProperty = vn), t.processEntities = $n(t.processEntities), t;
};
sn.buildOptions = Ro;
sn.defaultOptions = Yn;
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
var No = go;
const jn = Vt;
let Oo = class {
  constructor(t) {
    this.suppressValidationErr = !t, this.options = t || {};
  }
  readDocType(t, n) {
    const o = /* @__PURE__ */ Object.create(null);
    let i = 0;
    if (t[n + 3] === "O" && t[n + 4] === "C" && t[n + 5] === "T" && t[n + 6] === "Y" && t[n + 7] === "P" && t[n + 8] === "E") {
      n = n + 9;
      let u = 1, c = !1, p = !1, s = "";
      for (; n < t.length; n++)
        if (t[n] === "<" && !p) {
          if (c && Xe(t, "!ENTITY", n)) {
            n += 7;
            let r, d;
            if ([r, d, n] = this.readEntityExp(t, n + 1, this.suppressValidationErr), d.indexOf("&") === -1) {
              if (this.options.enabled !== !1 && this.options.maxEntityCount != null && i >= this.options.maxEntityCount)
                throw new Error(
                  `Entity count (${i + 1}) exceeds maximum allowed (${this.options.maxEntityCount})`
                );
              const A = r.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
              o[r] = {
                regx: RegExp(`&${A};`, "g"),
                val: d
              }, i++;
            }
          } else if (c && Xe(t, "!ELEMENT", n)) {
            n += 8;
            const { index: r } = this.readElementExp(t, n + 1);
            n = r;
          } else if (c && Xe(t, "!ATTLIST", n))
            n += 8;
          else if (c && Xe(t, "!NOTATION", n)) {
            n += 9;
            const { index: r } = this.readNotationExp(t, n + 1, this.suppressValidationErr);
            n = r;
          } else if (Xe(t, "!--", n))
            p = !0;
          else
            throw new Error("Invalid DOCTYPE");
          u++, s = "";
        } else if (t[n] === ">") {
          if (p ? t[n - 1] === "-" && t[n - 2] === "-" && (p = !1, u--) : u--, u === 0)
            break;
        } else t[n] === "[" ? c = !0 : s += t[n];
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
    if (Yt(o), n = he(t, n), !this.suppressValidationErr) {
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
    !this.suppressValidationErr && Yt(o), n = he(t, n);
    const i = t.substring(n, n + 6).toUpperCase();
    if (!this.suppressValidationErr && i !== "SYSTEM" && i !== "PUBLIC")
      throw new Error(`Expected SYSTEM or PUBLIC, found "${i}"`);
    n += i.length, n = he(t, n);
    let u = null, c = null;
    if (i === "PUBLIC")
      [n, u] = this.readIdentifierVal(t, n, "publicIdentifier"), n = he(t, n), (t[n] === '"' || t[n] === "'") && ([n, c] = this.readIdentifierVal(t, n, "systemIdentifier"));
    else if (i === "SYSTEM" && ([n, c] = this.readIdentifierVal(t, n, "systemIdentifier"), !this.suppressValidationErr && !c))
      throw new Error("Missing mandatory system identifier for SYSTEM notation");
    return { notationName: o, publicIdentifier: u, systemIdentifier: c, index: --n };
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
    if (!this.suppressValidationErr && !jn.isName(o))
      throw new Error(`Invalid element name: "${o}"`);
    n = he(t, n);
    let i = "";
    if (t[n] === "E" && Xe(t, "MPTY", n))
      n += 4;
    else if (t[n] === "A" && Xe(t, "NY", n))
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
    Yt(o), n = he(t, n);
    let i = "";
    for (; n < t.length && !/\s/.test(t[n]); )
      i += t[n], n++;
    if (!Yt(i))
      throw new Error(`Invalid attribute name: "${i}"`);
    n = he(t, n);
    let u = "";
    if (t.substring(n, n + 8).toUpperCase() === "NOTATION") {
      if (u = "NOTATION", n += 8, n = he(t, n), t[n] !== "(")
        throw new Error(`Expected '(', found "${t[n]}"`);
      n++;
      let p = [];
      for (; n < t.length && t[n] !== ")"; ) {
        let s = "";
        for (; n < t.length && t[n] !== "|" && t[n] !== ")"; )
          s += t[n], n++;
        if (s = s.trim(), !Yt(s))
          throw new Error(`Invalid notation name: "${s}"`);
        p.push(s), t[n] === "|" && (n++, n = he(t, n));
      }
      if (t[n] !== ")")
        throw new Error("Unterminated list of notations");
      n++, u += " (" + p.join("|") + ")";
    } else {
      for (; n < t.length && !/\s/.test(t[n]); )
        u += t[n], n++;
      const p = ["CDATA", "ID", "IDREF", "IDREFS", "ENTITY", "ENTITIES", "NMTOKEN", "NMTOKENS"];
      if (!this.suppressValidationErr && !p.includes(u.toUpperCase()))
        throw new Error(`Invalid attribute type: "${u}"`);
    }
    n = he(t, n);
    let c = "";
    return t.substring(n, n + 8).toUpperCase() === "#REQUIRED" ? (c = "#REQUIRED", n += 8) : t.substring(n, n + 7).toUpperCase() === "#IMPLIED" ? (c = "#IMPLIED", n += 7) : [n, c] = this.readIdentifierVal(t, n, "ATTLIST"), {
      elementName: o,
      attributeName: i,
      attributeType: u,
      defaultValue: c,
      index: n
    };
  }
};
const he = (e, t) => {
  for (; t < e.length && /\s/.test(e[t]); )
    t++;
  return t;
};
function Xe(e, t, n) {
  for (let o = 0; o < t.length; o++)
    if (t[o] !== e[n + o + 1]) return !1;
  return !0;
}
function Yt(e) {
  if (jn.isName(e))
    return e;
  throw new Error(`Invalid entity name ${e}`);
}
var Po = Oo;
const Co = /^[-+]?0x[a-fA-F0-9]+$/, _o = /^([\-\+])?(0*)([0-9]*(\.[0-9]*)?)$/, yo = {
  hex: !0,
  // oct: false,
  leadingZeros: !0,
  decimalPoint: ".",
  eNotation: !0
  //skipLike: /regex/
};
function Lo(e, t = {}) {
  if (t = Object.assign({}, yo, t), !e || typeof e != "string") return e;
  let n = e.trim();
  if (t.skipLike !== void 0 && t.skipLike.test(n)) return e;
  if (e === "0") return 0;
  if (t.hex && Co.test(n))
    return Uo(n, 16);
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
    const o = _o.exec(n);
    if (o) {
      const i = o[1], u = o[2];
      let c = Mo(o[3]);
      if (!t.leadingZeros && u.length > 0 && i && n[2] !== ".") return e;
      if (!t.leadingZeros && u.length > 0 && !i && n[1] !== ".") return e;
      if (t.leadingZeros && u === e) return 0;
      {
        const p = Number(n), s = "" + p;
        return s.search(/[eE]/) !== -1 ? t.eNotation ? p : e : n.indexOf(".") !== -1 ? s === "0" && c === "" || s === c || i && s === "-" + c ? p : e : u ? c === s || i + c === s ? p : e : n === s || n === i + s ? p : e;
      }
    } else
      return e;
  }
}
function Mo(e) {
  return e && e.indexOf(".") !== -1 && (e = e.replace(/0+$/, ""), e === "." ? e = "0" : e[0] === "." ? e = "0" + e : e[e.length - 1] === "." && (e = e.substr(0, e.length - 1))), e;
}
function Uo(e, t) {
  if (parseInt) return parseInt(e, t);
  if (Number.parseInt) return Number.parseInt(e, t);
  if (window && window.parseInt) return window.parseInt(e, t);
  throw new Error("parseInt, Number.parseInt, window.parseInt are not supported");
}
var Do = Lo;
function bo(e) {
  return typeof e == "function" ? e : Array.isArray(e) ? (t) => {
    for (const n of e)
      if (typeof n == "string" && t === n || n instanceof RegExp && n.test(t))
        return !0;
  } : () => !1;
}
var wo = bo;
const Gt = Vt, Qe = No, Fo = Po, vo = Do, Yo = wo;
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
      num_dec: { regex: /&#([0-9]{1,7});/g, val: (n, o) => Cn(o, 10, "&#") },
      num_hex: { regex: /&#x([0-9a-fA-F]{1,6});/g, val: (n, o) => Cn(o, 16, "&#x") }
    }, this.addExternalEntities = jo, this.parseXml = ko, this.parseTextData = Vo, this.resolveNameSpace = xo, this.buildAttributesMap = Ho, this.isItStopNode = zo, this.replaceEntitiesValue = Xo, this.readStopNodeData = Zo, this.saveTextToParentTag = qo, this.addChild = Go, this.ignoreAttributesFn = Yo(this.options.ignoreAttributes), this.entityExpansionCount = 0, this.currentExpandedLength = 0, this.options.stopNodes && this.options.stopNodes.length > 0) {
      this.stopNodesExact = /* @__PURE__ */ new Set(), this.stopNodesWildcard = /* @__PURE__ */ new Set();
      for (let n = 0; n < this.options.stopNodes.length; n++) {
        const o = this.options.stopNodes[n];
        typeof o == "string" && (o.startsWith("*.") ? this.stopNodesWildcard.add(o.substring(2)) : this.stopNodesExact.add(o));
      }
    }
  }
};
function jo(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const o = t[n], i = o.replace(/[.\-+*:]/g, "\\.");
    this.lastEntities[o] = {
      regex: new RegExp("&" + i + ";", "g"),
      val: e[o]
    };
  }
}
function Vo(e, t, n, o, i, u, c) {
  if (e !== void 0 && (this.options.trimValues && !o && (e = e.trim()), e.length > 0)) {
    c || (e = this.replaceEntitiesValue(e, t, n));
    const p = this.options.tagValueProcessor(t, e, n, i, u);
    return p == null ? e : typeof p != typeof e || p !== e ? p : this.options.trimValues ? en(e, this.options.parseTagValue, this.options.numberParseOptions) : e.trim() === e ? en(e, this.options.parseTagValue, this.options.numberParseOptions) : e;
  }
}
function xo(e) {
  if (this.options.removeNSPrefix) {
    const t = e.split(":"), n = e.charAt(0) === "/" ? "/" : "";
    if (t[0] === "xmlns")
      return "";
    t.length === 2 && (e = n + t[1]);
  }
  return e;
}
const Bo = new RegExp(`([^\\s=]+)\\s*(=\\s*(['"])([\\s\\S]*?)\\3)?`, "gm");
function Ho(e, t, n) {
  if (this.options.ignoreAttributes !== !0 && typeof e == "string") {
    const o = Gt.getAllMatches(e, Bo), i = o.length, u = {};
    for (let c = 0; c < i; c++) {
      const p = this.resolveNameSpace(o[c][1]);
      if (this.ignoreAttributesFn(p, t))
        continue;
      let s = o[c][4], r = this.options.attributeNamePrefix + p;
      if (p.length)
        if (this.options.transformAttributeName && (r = this.options.transformAttributeName(r)), r = Qo(r, this.options), s !== void 0) {
          this.options.trimValues && (s = s.trim()), s = this.replaceEntitiesValue(s, n, t);
          const d = this.options.attributeValueProcessor(p, s, t);
          d == null ? u[r] = s : typeof d != typeof s || d !== s ? u[r] = d : u[r] = en(
            s,
            this.options.parseAttributeValue,
            this.options.numberParseOptions
          );
        } else this.options.allowBooleanAttributes && (u[r] = !0);
    }
    if (!Object.keys(u).length)
      return;
    if (this.options.attributesGroupName) {
      const c = {};
      return c[this.options.attributesGroupName] = u, c;
    }
    return u;
  }
}
const ko = function(e) {
  e = e.replace(/\r\n?/g, `
`);
  const t = new Qe("!xml");
  let n = t, o = "", i = "";
  this.entityExpansionCount = 0, this.currentExpandedLength = 0;
  const u = new Fo(this.options.processEntities);
  for (let c = 0; c < e.length; c++)
    if (e[c] === "<")
      if (e[c + 1] === "/") {
        const s = qe(e, ">", c, "Closing Tag is not closed.");
        let r = e.substring(c + 2, s).trim();
        if (this.options.removeNSPrefix) {
          const T = r.indexOf(":");
          T !== -1 && (r = r.substr(T + 1));
        }
        this.options.transformTagName && (r = this.options.transformTagName(r)), n && (o = this.saveTextToParentTag(o, n, i));
        const d = i.substring(i.lastIndexOf(".") + 1);
        if (r && this.options.unpairedTags.indexOf(r) !== -1)
          throw new Error(`Unpaired tag can not be used as closing tag: </${r}>`);
        let A = 0;
        d && this.options.unpairedTags.indexOf(d) !== -1 ? (A = i.lastIndexOf(".", i.lastIndexOf(".") - 1), this.tagsNodeStack.pop()) : A = i.lastIndexOf("."), i = i.substring(0, A), n = this.tagsNodeStack.pop(), o = "", c = s;
      } else if (e[c + 1] === "?") {
        let s = Jt(e, c, !1, "?>");
        if (!s) throw new Error("Pi Tag is not closed.");
        if (o = this.saveTextToParentTag(o, n, i), !(this.options.ignoreDeclaration && s.tagName === "?xml" || this.options.ignorePiTags)) {
          const r = new Qe(s.tagName);
          r.add(this.options.textNodeName, ""), s.tagName !== s.tagExp && s.attrExpPresent && (r[":@"] = this.buildAttributesMap(s.tagExp, i, s.tagName)), this.addChild(n, r, i, c);
        }
        c = s.closeIndex + 1;
      } else if (e.substr(c + 1, 3) === "!--") {
        const s = qe(e, "-->", c + 4, "Comment is not closed.");
        if (this.options.commentPropName) {
          const r = e.substring(c + 4, s - 2);
          o = this.saveTextToParentTag(o, n, i), n.add(this.options.commentPropName, [{ [this.options.textNodeName]: r }]);
        }
        c = s;
      } else if (e.substr(c + 1, 2) === "!D") {
        const s = u.readDocType(e, c);
        this.docTypeEntities = s.entities, c = s.i;
      } else if (e.substr(c + 1, 2) === "![") {
        const s = qe(e, "]]>", c, "CDATA is not closed.") - 2, r = e.substring(c + 9, s);
        o = this.saveTextToParentTag(o, n, i);
        let d = this.parseTextData(r, n.tagname, i, !0, !1, !0, !0);
        d == null && (d = ""), this.options.cdataPropName ? n.add(this.options.cdataPropName, [{ [this.options.textNodeName]: r }]) : n.add(this.options.textNodeName, d), c = s + 2;
      } else {
        let s = Jt(e, c, this.options.removeNSPrefix), r = s.tagName;
        const d = s.rawTagName;
        let A = s.tagExp, T = s.attrExpPresent, B = s.closeIndex;
        if (this.options.transformTagName) {
          const M = this.options.transformTagName(r);
          A === r && (A = M), r = M;
        }
        if (this.options.strictReservedNames && (r === this.options.commentPropName || r === this.options.cdataPropName || r === this.options.textNodeName || r === this.options.attributesGroupName))
          throw new Error(`Invalid tag name: ${r}`);
        n && o && n.tagname !== "!xml" && (o = this.saveTextToParentTag(o, n, i, !1));
        const P = n;
        P && this.options.unpairedTags.indexOf(P.tagname) !== -1 && (n = this.tagsNodeStack.pop(), i = i.substring(0, i.lastIndexOf("."))), r !== t.tagname && (i += i ? "." + r : r);
        const v = c;
        if (this.isItStopNode(this.stopNodesExact, this.stopNodesWildcard, i, r)) {
          let M = "";
          if (A.length > 0 && A.lastIndexOf("/") === A.length - 1)
            r[r.length - 1] === "/" ? (r = r.substr(0, r.length - 1), i = i.substr(0, i.length - 1), A = r) : A = A.substr(0, A.length - 1), c = s.closeIndex;
          else if (this.options.unpairedTags.indexOf(r) !== -1)
            c = s.closeIndex;
          else {
            const q = this.readStopNodeData(e, d, B + 1);
            if (!q) throw new Error(`Unexpected end of ${d}`);
            c = q.i, M = q.tagContent;
          }
          const X = new Qe(r);
          r !== A && T && (X[":@"] = this.buildAttributesMap(A, i, r)), M && (M = this.parseTextData(M, r, i, !0, T, !0, !0)), i = i.substr(0, i.lastIndexOf(".")), X.add(this.options.textNodeName, M), this.addChild(n, X, i, v);
        } else {
          if (A.length > 0 && A.lastIndexOf("/") === A.length - 1) {
            if (r[r.length - 1] === "/" ? (r = r.substr(0, r.length - 1), i = i.substr(0, i.length - 1), A = r) : A = A.substr(0, A.length - 1), this.options.transformTagName) {
              const X = this.options.transformTagName(r);
              A === r && (A = X), r = X;
            }
            const M = new Qe(r);
            r !== A && T && (M[":@"] = this.buildAttributesMap(A, i, r)), this.addChild(n, M, i, v), i = i.substr(0, i.lastIndexOf("."));
          } else if (this.options.unpairedTags.indexOf(r) !== -1) {
            const M = new Qe(r);
            r !== A && T && (M[":@"] = this.buildAttributesMap(A, i)), this.addChild(n, M, i, v), i = i.substr(0, i.lastIndexOf(".")), c = s.closeIndex;
            continue;
          } else {
            const M = new Qe(r);
            if (this.tagsNodeStack.length > this.options.maxNestedTags)
              throw new Error("Maximum nested tags exceeded");
            this.tagsNodeStack.push(n), r !== A && T && (M[":@"] = this.buildAttributesMap(A, i, r)), this.addChild(n, M, i), n = M;
          }
          o = "", c = B;
        }
      }
    else
      o += e[c];
  return t.child;
};
function Go(e, t, n, o) {
  this.options.captureMetaData || (o = void 0);
  const i = this.options.updateTag(t.tagname, n, t[":@"]);
  i === !1 || (typeof i == "string" && (t.tagname = i), e.addChild(t, o));
}
const Xo = function(e, t, n) {
  if (e.indexOf("&") === -1)
    return e;
  const o = this.options.processEntities;
  if (!o.enabled || o.allowedTags && !o.allowedTags.includes(t) || o.tagFilter && !o.tagFilter(t, n))
    return e;
  for (let i in this.docTypeEntities) {
    const u = this.docTypeEntities[i], c = e.match(u.regx);
    if (c) {
      if (this.entityExpansionCount += c.length, o.maxTotalExpansions && this.entityExpansionCount > o.maxTotalExpansions)
        throw new Error(
          `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${o.maxTotalExpansions}`
        );
      const p = e.length;
      if (e = e.replace(u.regx, u.val), o.maxExpandedLength && (this.currentExpandedLength += e.length - p, this.currentExpandedLength > o.maxExpandedLength))
        throw new Error(
          `Total expanded content size exceeded: ${this.currentExpandedLength} > ${o.maxExpandedLength}`
        );
    }
  }
  if (e.indexOf("&") === -1) return e;
  for (const i of Object.keys(this.lastEntities)) {
    const u = this.lastEntities[i], c = e.match(u.regex);
    if (c && (this.entityExpansionCount += c.length, o.maxTotalExpansions && this.entityExpansionCount > o.maxTotalExpansions))
      throw new Error(
        `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${o.maxTotalExpansions}`
      );
    e = e.replace(u.regex, u.val);
  }
  if (e.indexOf("&") === -1) return e;
  if (this.options.htmlEntities)
    for (const i of Object.keys(this.htmlEntities)) {
      const u = this.htmlEntities[i], c = e.match(u.regex);
      if (c && (this.entityExpansionCount += c.length, o.maxTotalExpansions && this.entityExpansionCount > o.maxTotalExpansions))
        throw new Error(
          `Entity expansion limit exceeded: ${this.entityExpansionCount} > ${o.maxTotalExpansions}`
        );
      e = e.replace(u.regex, u.val);
    }
  return e = e.replace(this.ampEntity.regex, this.ampEntity.val), e;
};
function qo(e, t, n, o) {
  return e && (o === void 0 && (o = t.child.length === 0), e = this.parseTextData(
    e,
    t.tagname,
    n,
    !1,
    t[":@"] ? Object.keys(t[":@"]).length !== 0 : !1,
    o
  ), e !== void 0 && e !== "" && t.add(this.options.textNodeName, e), e = ""), e;
}
function zo(e, t, n, o) {
  return !!(t && t.has(o) || e && e.has(n));
}
function Wo(e, t, n = ">") {
  let o, i = "";
  for (let u = t; u < e.length; u++) {
    let c = e[u];
    if (o)
      c === o && (o = "");
    else if (c === '"' || c === "'")
      o = c;
    else if (c === n[0])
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
    else c === "	" && (c = " ");
    i += c;
  }
}
function qe(e, t, n, o) {
  const i = e.indexOf(t, n);
  if (i === -1)
    throw new Error(o);
  return i + t.length - 1;
}
function Jt(e, t, n, o = ">") {
  const i = Wo(e, t + 1, o);
  if (!i) return;
  let u = i.data;
  const c = i.index, p = u.search(/\s/);
  let s = u, r = !0;
  p !== -1 && (s = u.substring(0, p), u = u.substring(p + 1).trimStart());
  const d = s;
  if (n) {
    const A = s.indexOf(":");
    A !== -1 && (s = s.substr(A + 1), r = s !== i.data.substr(A + 1));
  }
  return {
    tagName: s,
    tagExp: u,
    closeIndex: c,
    attrExpPresent: r,
    rawTagName: d
  };
}
function Zo(e, t, n) {
  const o = n;
  let i = 1;
  for (; n < e.length; n++)
    if (e[n] === "<")
      if (e[n + 1] === "/") {
        const u = qe(e, ">", n, `${t} is not closed`);
        if (e.substring(n + 2, u).trim() === t && (i--, i === 0))
          return {
            tagContent: e.substring(o, n),
            i: u
          };
        n = u;
      } else if (e[n + 1] === "?")
        n = qe(e, "?>", n + 1, "StopNode is not closed.");
      else if (e.substr(n + 1, 3) === "!--")
        n = qe(e, "-->", n + 3, "StopNode is not closed.");
      else if (e.substr(n + 1, 2) === "![")
        n = qe(e, "]]>", n, "StopNode is not closed.") - 2;
      else {
        const u = Jt(e, n, ">");
        u && ((u && u.tagName) === t && u.tagExp[u.tagExp.length - 1] !== "/" && i++, n = u.closeIndex);
      }
}
function en(e, t, n) {
  if (t && typeof e == "string") {
    const o = e.trim();
    return o === "true" ? !0 : o === "false" ? !1 : vo(e, n);
  } else
    return Gt.isExist(e) ? e : "";
}
function Cn(e, t, n) {
  const o = Number.parseInt(e, t);
  return o >= 0 && o <= 1114111 ? String.fromCodePoint(o) : n + e + ";";
}
function Qo(e, t) {
  if (Gt.criticalProperties.includes(e))
    throw new Error(`[SECURITY] Invalid name: "${e}" is a reserved JavaScript keyword that could cause prototype pollution`);
  return Gt.DANGEROUS_PROPERTY_NAMES.includes(e) ? t.onDangerousProperty(e) : e;
}
var Ko = $o, Vn = {};
function Jo(e, t) {
  return xn(e, t);
}
function xn(e, t, n) {
  let o;
  const i = {};
  for (let u = 0; u < e.length; u++) {
    const c = e[u], p = er(c);
    let s = "";
    if (n === void 0 ? s = p : s = n + "." + p, p === t.textNodeName)
      o === void 0 ? o = c[p] : o += "" + c[p];
    else {
      if (p === void 0)
        continue;
      if (c[p]) {
        let r = xn(c[p], t, s);
        const d = nr(r, t);
        c[":@"] ? tr(r, c[":@"], s, t) : Object.keys(r).length === 1 && r[t.textNodeName] !== void 0 && !t.alwaysCreateTextNode ? r = r[t.textNodeName] : Object.keys(r).length === 0 && (t.alwaysCreateTextNode ? r[t.textNodeName] = "" : r = ""), i[p] !== void 0 && i.hasOwnProperty(p) ? (Array.isArray(i[p]) || (i[p] = [i[p]]), i[p].push(r)) : t.isArray(p, s, d) ? i[p] = [r] : i[p] = r;
      }
    }
  }
  return typeof o == "string" ? o.length > 0 && (i[t.textNodeName] = o) : o !== void 0 && (i[t.textNodeName] = o), i;
}
function er(e) {
  const t = Object.keys(e);
  for (let n = 0; n < t.length; n++) {
    const o = t[n];
    if (o !== ":@") return o;
  }
}
function tr(e, t, n, o) {
  if (t) {
    const i = Object.keys(t), u = i.length;
    for (let c = 0; c < u; c++) {
      const p = i[c];
      o.isArray(p, n + "." + p, !0, !0) ? e[p] = [t[p]] : e[p] = t[p];
    }
  }
}
function nr(e, t) {
  const { textNodeName: n } = t, o = Object.keys(e).length;
  return !!(o === 0 || o === 1 && (e[n] || typeof e[n] == "boolean" || e[n] === 0));
}
Vn.prettify = Jo;
const { buildOptions: or } = sn, rr = Ko, { prettify: sr } = Vn, ir = wn;
let ur = class {
  constructor(t) {
    this.externalEntities = {}, this.options = or(t);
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
      const u = ir.validate(t, n);
      if (u !== !0)
        throw Error(`${u.err.msg}:${u.err.line}:${u.err.col}`);
    }
    const o = new rr(this.options);
    o.addExternalEntities(this.externalEntities);
    const i = o.parseXml(t);
    return this.options.preserveOrder || i === void 0 ? i : sr(i, this.options);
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
var lr = ur;
const cr = lr;
var pr = {
  XMLParser: cr
};
function et(e, t = {}) {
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
const fr = et("codec"), Je = "#text", _n = ":@", yn = "#comment", Tr = "?xml", Bn = '<?xml version="1.0" encoding="UTF-8"?>', Hn = "@@UADJS_B64_", ar = "@@", Er = /^([^[\]]+)(?:\[(\d+)\])?$/;
function re(e, t = {}, n = "", o = []) {
  return { name: e, attrs: { ...t }, text: n, children: o };
}
function kn(e) {
  const t = [];
  let n = "";
  for (const o of e) {
    if (o === null || typeof o != "object") continue;
    if (o[Je] !== void 0) {
      const p = o[Je];
      typeof p == "string" ? n += p : p && p[Je] !== void 0 && (n += String(p[Je]));
      continue;
    }
    if (o[yn] !== void 0 || o[Tr] !== void 0) continue;
    const i = Object.keys(o).find((p) => p !== _n && p !== Je && p !== yn);
    if (!i) continue;
    const u = i.includes(":") ? i.slice(i.indexOf(":") + 1) : i, c = kn(o[i] || []);
    t.push(re(u, o[_n] || {}, c.text, c.elements));
  }
  return { elements: t, text: n };
}
function Gn(e) {
  if (typeof e != "string" || e.trim() === "")
    throw new Error("uad.js: XML input must be a non-empty string.");
  if (e.includes("\0"))
    throw new Error("uad.js: malformed XML (null byte in input).");
  const t = new pr.XMLParser({
    preserveOrder: !0,
    ignoreAttributes: !1,
    attributeNamePrefix: "",
    textNodeName: Je,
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
  const o = kn(n);
  if (o.elements.length !== 1)
    throw new Error("uad.js: malformed XML (multiple root elements).");
  const i = o.elements[0];
  if (!i) throw new Error("uad.js: malformed payload, no root element found.");
  return { declaration: Bn, root: i };
}
const Ar = { "&": "&amp;", "<": "&lt;", ">": "&gt;" }, dr = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
function mr(e) {
  return String(e).replace(/[&<>]/g, (t) => Ar[t]);
}
function hr(e) {
  return String(e).replace(/[&<>"]/g, (t) => dr[t]);
}
function Zt(e) {
  const t = Object.entries(e.attrs || {}).filter(([, n]) => n != null && n !== "").map(([n, o]) => ` ${n}="${hr(o)}"`).join("");
  return `<${e.name}${t}`;
}
function Xn(e, t, n, o) {
  const i = o.repeat(t);
  if (e.children && e.children.length > 0) {
    n.push(`${i}${Zt(e)}>`);
    for (const c of e.children) Xn(c, t + 1, n, o);
    n.push(`${i}</${e.name}>`);
    return;
  }
  const u = e.text === void 0 || e.text === null ? "" : String(e.text).trim();
  if (u === "") {
    n.push(`${i}${Zt(e)}/>`);
    return;
  }
  n.push(`${i}${Zt(e)}>${mr(u)}</${e.name}>`);
}
function qn(e, t = {}) {
  const n = t.declaration === void 0 ? Bn : t.declaration, o = t.pretty !== !1, i = [];
  return n && i.push(n), Xn(e, 0, i, o ? "  " : ""), o ? `${i.join(`
`)}
` : i.join("");
}
function un(e) {
  return e && e.children || [];
}
function w(e, t) {
  return !e || !e.children ? null : e.children.find((n) => n.name === t) || null;
}
function Se(e, t) {
  return !e || !e.children ? [] : e.children.filter((n) => n.name === t);
}
function le(e, t) {
  if (!e) return null;
  if (e.name === t) return e;
  for (const n of un(e)) {
    const o = le(n, t);
    if (o) return o;
  }
  return null;
}
function kt(e, t, n = []) {
  if (!e) return n;
  for (const o of un(e))
    o.name === t && n.push(o), kt(o, t, n);
  return n;
}
function ze(e, t, n = []) {
  for (const o of un(e))
    t(o) && n.push(o), ze(o, t, n);
  return n;
}
function xt(e) {
  return e ? (e.text === void 0 || e.text === null ? "" : String(e.text)).trim() : "";
}
function Z(e, t) {
  return xt(w(e, t));
}
function F(e, t, n = "") {
  if (!e || !e.attrs) return n;
  const o = e.attrs[t];
  return o == null ? n : String(o);
}
function Ir(e, t) {
  return e.text = t == null ? "" : String(t), e;
}
function Sr(e, t) {
  const n = Er.exec(t);
  return n ? { name: n[1], index: n[2] === void 0 ? 0 : Number(n[2]) } : null;
}
function Rr(e, t) {
  const n = Sr(e, t);
  if (!n) return null;
  const o = e.children.filter((i) => i.name === n.name);
  for (; o.length <= n.index; ) {
    const i = re(n.name);
    e.children.push(i), o.push(i);
  }
  return o[n.index];
}
function zt(e) {
  const t = e.lastIndexOf("@");
  return t === -1 ? { segments: e.split("/").filter(Boolean), attribute: null } : { segments: e.slice(0, t).split("/").filter(Boolean), attribute: e.slice(t + 1) };
}
function f(e, t, n) {
  if (n == null || String(n).trim() === "") return !1;
  const { segments: o, attribute: i } = zt(t);
  let u = e;
  for (const c of o)
    if (u = Rr(u, c), !u) return !1;
  return i ? u.attrs[i] = String(n) : Ir(u, n), !0;
}
function gr(e, t) {
  const n = Math.max(0, t - 400), i = [...e.slice(n, t).matchAll(/<MIMETypeIdentifier>\s*([^<]+?)\s*<\/MIMETypeIdentifier>/g)];
  return i.length ? i[i.length - 1][1] : "";
}
function zn(e, t = {}) {
  const n = t.minBase64Length ?? 512, o = [], i = e.replace(/>([A-Za-z0-9+/=\s]{64,})</g, (u, c, p) => {
    if (c.includes(" ")) return u;
    const s = c.replace(/\s+/g, "");
    if (s.length < n || s.length % 4 !== 0) return u;
    const r = (/([A-Za-z_][\w.:-]*)[^<>]*>\s*$/.exec(e.slice(Math.max(0, p - 200), p + 1)) || [])[1] || "";
    if (!(/[+/=]/.test(s) || /(Data|Document|Image|File|Base64|Embedded|Object)/i.test(r))) return u;
    const A = o.length, T = `${Hn}${A}${ar}`;
    return o.push({
      id: `attachment-${A + 1}`,
      placeholder: T,
      mimeType: gr(e, p),
      length: s.length,
      base64: s
    }), `>${T}<`;
  });
  return o.length && fr.info(`extracted ${o.length} base64 attachment(s) from XML`), { xml: i, attachments: o };
}
function Ln(e, t) {
  const n = e.children.filter((o) => o.name === t.name);
  return n.length > 1 ? `${t.name}[${n.indexOf(t)}]` : t.name;
}
function Wn(e, t, n = {}) {
  const o = n.format || "", i = n.consumedAttributes || null, u = n.excludeAttribute || ((s) => s === "xmlns" || s.startsWith("xmlns:") || s.startsWith("xlink:")), c = [], p = (s, r) => {
    if (!t.has(s)) {
      const d = i ? i.get(s) : null;
      for (const [A, T] of Object.entries(s.attrs || {}))
        u(A) || d && d.has(A) || c.push({ path: `${r}@${A}`, label: A, value: String(T), format: o });
    }
    if (s.children.length === 0) {
      const d = xt(s);
      d && !t.has(s) && c.push({ path: r, label: s.name, value: d, format: o });
      return;
    }
    for (const d of s.children) p(d, `${r}/${Ln(s, d)}`);
  };
  for (const s of e.children) p(s, Ln(e, s));
  return c;
}
function Zn(e, t = []) {
  if (!t || t.length === 0) return e;
  let n = e;
  for (const o of t)
    !o || !o.placeholder || (n = n.split(o.placeholder).join(o.base64));
  return n;
}
const Mn = 120;
function Qn(e) {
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
  return t = t.replace(/\s+/g, " ").trim(), t.length > Mn ? `${t.slice(0, Mn)}…` : t;
}
function Wt(e = {}) {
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
  return e.dropped.push({ sourcePath: t, reason: n, valuePreview: Qn(o) }), e;
}
function Kn(e, { sourcePaths: t, targetPath: n, strategy: o = "addendum", note: i = "" }) {
  return e.combined.push({ sourcePaths: [].concat(t), targetPath: n, strategy: o, note: i }), e;
}
function Xt(e, { targetPath: t, severity: n = "warn" }) {
  return e.missing.push({ targetPath: t, severity: n }), e;
}
function qt(e, t) {
  return e.notes.push(String(t)), e;
}
function Jn(e) {
  const t = e.sourceFormat ? `UAD ${e.sourceFormat}` : "UAD source", n = e.targetFormat ? `UAD ${e.targetFormat}` : "UAD target", o = e.formType ? ` (${e.formType})` : "";
  return e.message = `Converted ${t} -> ${n}${o}: ${e.dropped.length} dropped, ${e.combined.length} combined/spilled to addendum, ${e.missing.length} missing.`, e;
}
function Nr(e) {
  return e == null ? !0 : typeof e == "string" ? e.trim() === "" : Array.isArray(e) ? e.length === 0 : !1;
}
const Or = 2e3;
function Pr(e, t) {
  if (Nr(t)) return !0;
  const n = String(t);
  if (n.includes(Hn) || n.length > Or) return !0;
  const o = String(e).toLowerCase();
  return !!(o.includes("xlink") || o.endsWith("mismoversionid") || o.endsWith(".base64") || o.endsWith(".placeholder") || o.endsWith(".mimetype"));
}
function Cr(e) {
  return (String(e).split(".").pop() || String(e)).replace(/\[\d+\]/g, "").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (o) => o.toUpperCase());
}
function eo(e) {
  return e.filter((t) => !Pr(t.path, t.value)).map((t) => `${Cr(t.path)}: ${Qn(t.value)}`).join(`
`);
}
const Pe = "COMPARISON_DETAIL_EXTENSION/COMPARISON_DETAIL_EXTENSION_SECTION/COMPARISON_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_DETAIL", nn = "PROPERTY/PROPERTY_EXTENSION/PROPERTY_EXTENSION_SECTION/PROPERTY_EXTENSION_SECTION_DATA/PROPERTY_TYPE", to = "COMPARISON_VIEW_DETAIL_EXTENSION/COMPARISON_VIEW_DETAIL_EXTENSION_SECTION/COMPARISON_VIEW_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_VIEW_DETAIL", no = "COMPARISON_LOCATION_DETAIL_EXTENSION/COMPARISON_LOCATION_DETAIL_EXTENSION_SECTION/COMPARISON_LOCATION_DETAIL_EXTENSION_SECTION_DATA/COMPARISON_LOCATION_DETAIL", oo = {
  Detached: "SingleFamily",
  Attached: "SingleFamily",
  Condominium: "Condo",
  Cooperative: "Cooperative",
  PUD: "PUD",
  ManufacturedHome: "ManufacturedHome",
  TwoToFourUnit: "MultiFamily"
}, ro = {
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
}, _r = {
  Over75: "Over75Percent",
  "25To75": "25To75Percent",
  Under25: "Under25Percent"
}, yr = {
  Over75Percent: "Over75",
  "25To75Percent": "25To75",
  Under25Percent: "Under25"
};
function Lr(e) {
  return e !== "PrimaryDwelling";
}
function Mr(e) {
  if (e == null || String(e).trim() === "") return null;
  const t = String(e).trim(), [n, o] = t.split("."), i = Number(n) || 0, u = o && o[0] !== "0" ? 1 : 0;
  return i + u * 0.5;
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
function br(e) {
  const t = /^(\d{2})\/(\d{2}|\d{4})$/.exec(String(e || "").trim());
  return t ? `${t[2].length === 2 ? `20${t[2]}` : t[2]}-${t[1]}` : "";
}
const Be = {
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
    propertyTypeMap26: { ...oo, TwoToFourUnit: "MultiFamily" },
    propertyTypeMap36: { ...ro, MultiFamily: "TwoToFourUnit" }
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
Be.AppraisalUpdate = { ...Be["1004D"], formType: "1004D" };
Be.CompletionReport = { ...Be["1004D"], formType: "1004D" };
function wr(e) {
  return Object.values(Be).find(
    (t) => {
      var n;
      return t.formTypeCode === e || ((n = t.altFormTypeCodes) == null ? void 0 : n.includes(e));
    }
  ) || null;
}
function so(e) {
  return Be[e] || null;
}
const Fr = "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION";
function vr() {
  return re("VALUATION_RESPONSE");
}
function C(e, t) {
  const n = t.split("/").filter(Boolean);
  let o = e;
  for (const i of n) {
    const u = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(i);
    if (!u) return o;
    const c = u[2] === void 0 ? 0 : Number(u[2]), p = o.children.filter((s) => s.name === u[1]);
    for (; p.length <= c; ) {
      const s = re(u[1]);
      o.children.push(s), p.push(s);
    }
    o = p[c];
  }
  return o;
}
function H(e, t, n) {
  n == null || n === "" || f(e, t, String(n));
}
function Yr(e, t, n = /* @__PURE__ */ new Set()) {
  var X, q, Y, ne, N, Ae, fe, R, J;
  const o = t.formType === "1025", i = t.formType === "1025", u = t.formType === "1004C", c = t.formType === "1004MC", p = t.formType === "1025", s = [], r = Array.isArray((X = e == null ? void 0 : e.improvements) == null ? void 0 : X.structures) ? e.improvements.structures : [], d = r.filter(
    (a) => Lr((a == null ? void 0 : a.structureType) || "PrimaryDwelling")
  );
  d.length && s.push({
    sourcePaths: d.map(
      (a) => `improvements.structures[${r.indexOf(a)}]`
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
  const A = ((q = r[0]) == null ? void 0 : q.defects) || [];
  A.length && t.formType !== "1004D" && s.push({
    sourcePaths: A.map((a, U) => `improvements.structures[0].defects[${U}]`),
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
  T.length && s.push({
    sourcePaths: T.map((a, U) => `addenda[${U}]`),
    note: `${T.length} addendum block(s) were appended to the 1004 Additional Features comment`,
    entries: T.map((a) => ({
      path: `addenda.${(a == null ? void 0 : a.title) || "General Addendum"}`,
      value: a == null ? void 0 : a.text
    }))
  }), (Y = e == null ? void 0 : e.salesComparison) != null && Y.comments && s.push({
    sourcePaths: ["salesComparison.comments"],
    note: "UAD 3.6 sales comparison commentary was appended to the addendum",
    entries: [{ path: "salesComparison.comments", value: e.salesComparison.comments }]
  });
  const B = [], P = (a, U) => {
    U != null && U !== "" && B.push({ path: a, value: U });
  }, v = (e == null ? void 0 : e.subject) || {};
  if (v.propertyType === "MultiFamily" && !p && P("subject.propertyType", v.propertyType), o || P("subject.unitCount", v.unitCount), u || (P("subject.manufactured.hudTag", (ne = v.manufactured) == null ? void 0 : ne.hudTag), P("subject.manufactured.serialNumber", (N = v.manufactured) == null ? void 0 : N.serialNumber), P("subject.manufactured.titleNumber", (Ae = v.manufactured) == null ? void 0 : Ae.titleNumber), P("subject.manufactured.foundationType", (fe = v.manufactured) == null ? void 0 : fe.foundationType)), !i)
    for (const [a, U] of (Array.isArray(v.rentSchedule) ? v.rentSchedule : []).entries())
      P(`subject.rentSchedule[${a}].unit`, U == null ? void 0 : U.unit), P(`subject.rentSchedule[${a}].monthlyRent`, U == null ? void 0 : U.monthlyRent), P(`subject.rentSchedule[${a}].leaseTerm`, U == null ? void 0 : U.leaseTerm);
  if (!c) {
    const a = ((R = e == null ? void 0 : e.neighborhood) == null ? void 0 : R.marketTrend) || {};
    P("neighborhood.marketTrend.months", a.months), P("neighborhood.marketTrend.medianSalePrice", a.medianSalePrice), P("neighborhood.marketTrend.daysOnMarket", a.daysOnMarket), P("neighborhood.marketTrend.supplyMonths", a.supplyMonths);
  }
  for (const [a, U] of (Array.isArray((J = e == null ? void 0 : e.salesComparison) == null ? void 0 : J.comparables) ? e.salesComparison.comparables : []).entries())
    for (const ce of ["dataSource", "verificationSource"])
      P(`salesComparison.comparables[${a}].${ce}`, U == null ? void 0 : U[ce]);
  B.length && s.push({
    sourcePaths: B.map((a) => a.path),
    note: `${B.length} field(s) from the 0.2.0 model have no UAD 2.6 mapping yet and were appended to the addendum`,
    entries: B
  });
  const M = (Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : []).filter(
    (a) => (a == null ? void 0 : a.format) !== "2.6" && !n.has(a.path)
  );
  return M.length && s.push({
    sourcePaths: M.map((a) => a.path),
    note: `${M.length} source field(s) have no UAD 2.6 data point and were appended to the addendum`,
    entries: M
  }), s;
}
function $r(e, t = {}) {
  var Re, m, x, y, se, ge, Ce, _e, ye, Le, Ye, $e, D, $, ie, ee, oe, de, He, We, we, Fe, me, Ne, De, je, Ve, tt, nt, ot, rt, st, it, ut, lt, ct, pt, ft, Tt, at, Et, At, dt, mt, ht, It, St, Rt, gt, Nt, Ot, Pt, Ct, _t, yt, Lt, Mt, Ut, Dt, bt, wt, l, O, I, b, k, ue, Ie, W, te, Q, ke, xe, cn, pn, fn, Tn, an, En, An, dn, mn, hn, In, Sn;
  const n = et("compose", t), o = t.report || Wt(), i = so(t.formType) || Be[1004], u = i.formType === "1004D", c = (Re = e == null ? void 0 : e.metadata) == null ? void 0 : Re.formType;
  o.sourceFormat = o.sourceFormat || ((m = e == null ? void 0 : e.metadata) == null ? void 0 : m.sourceFormat) || "3.6", o.targetFormat = "2.6", o.formType = i.formType;
  const p = vr(), s = C(p, S.property);
  f(C(p, S.report), "@AppraisalFormType", i.formTypeCode), f(C(p, S.report), "@AppraiserAdditionalFileIdentifier", (x = e == null ? void 0 : e.metadata) == null ? void 0 : x.appraisalId), f(C(p, S.report), "@AppraiserReportSignedDate", (y = e == null ? void 0 : e.metadata) == null ? void 0 : y.reportDate), f(C(p, "REPORT/FORM"), "@AppraisalReportContentName", i.reportContentName), f(C(p, S.lender), "@_UnparsedName", (se = e == null ? void 0 : e.assignment) == null ? void 0 : se.lenderName), f(C(p, S.lender), "@AppraisalFormsUnparsedAddress", (ge = e == null ? void 0 : e.assignment) == null ? void 0 : ge.lenderAddress), f(C(p, S.amc), "@GSEManagementCompanyName", (Ce = e == null ? void 0 : e.assignment) == null ? void 0 : Ce.amcName);
  const r = C(p, S.appraiser);
  f(r, "@_Name", (ye = (_e = e == null ? void 0 : e.assignment) == null ? void 0 : _e.appraiser) == null ? void 0 : ye.name);
  const d = C(p, S.appraiserLicense);
  f(d, "@_Type", ((Ye = (Le = e == null ? void 0 : e.assignment) == null ? void 0 : Le.appraiser) == null ? void 0 : Ye.licenseType) || "License"), f(d, "@_Identifier", (D = ($e = e == null ? void 0 : e.assignment) == null ? void 0 : $e.appraiser) == null ? void 0 : D.licenseId), f(d, "@_State", (ie = ($ = e == null ? void 0 : e.assignment) == null ? void 0 : $.appraiser) == null ? void 0 : ie.state), (Array.isArray((ee = e == null ? void 0 : e.assignment) == null ? void 0 : ee.borrowerNames) ? e.assignment.borrowerNames : []).forEach((g, j) => {
    f(C(p, j === 0 ? S.borrowerName : `${S.borrowerName}[${j}]`), "@GSEBorrowerName", g);
  }), f(s, "@_StreetAddress", (de = (oe = e == null ? void 0 : e.subject) == null ? void 0 : oe.address) == null ? void 0 : de.street), f(s, "@_StreetAddress2", (We = (He = e == null ? void 0 : e.subject) == null ? void 0 : He.address) == null ? void 0 : We.unit), f(s, "@_City", (Fe = (we = e == null ? void 0 : e.subject) == null ? void 0 : we.address) == null ? void 0 : Fe.city), f(s, "@_State", (Ne = (me = e == null ? void 0 : e.subject) == null ? void 0 : me.address) == null ? void 0 : Ne.state), f(s, "@_PostalCode", (je = (De = e == null ? void 0 : e.subject) == null ? void 0 : De.address) == null ? void 0 : je.zip), f(s, "@_County", (tt = (Ve = e == null ? void 0 : e.subject) == null ? void 0 : Ve.address) == null ? void 0 : tt.county), f(C(p, S.legalDescription), "@_TextDescription", (nt = e == null ? void 0 : e.subject) == null ? void 0 : nt.legalDescription), f(C(p, S.parcel), "@GSEAssessorsParcelIdentifier", (ot = e == null ? void 0 : e.subject) == null ? void 0 : ot.parcelId);
  const B = (i.propertyTypeMap36 || ro)[(rt = e == null ? void 0 : e.subject) == null ? void 0 : rt.propertyType];
  if (B) {
    const g = C(p, nn);
    g.attrs.GSE_PropertyType = B, e.subject.propertyType === "PUD" && (g.attrs.GSE_PUDIndicator = "Y");
  }
  const P = ((st = e == null ? void 0 : e.subject) == null ? void 0 : st.condo) || {};
  if ([P.projectName, P.hoaDues, P.hoaPeriod, P.unitsInProject, P.projectPhase].some(
    (g) => g != null && g !== ""
  )) {
    const g = C(s, "PROJECT");
    f(g, "@_Name", P.projectName), H(g, "@_HomeownersAssociationDuesAmount", P.hoaDues), f(g, "@_HomeownersAssociationDuesPeriodType", P.hoaPeriod), H(g, "@_ProjectDwellingUnitCount", P.unitsInProject), f(g, "@_ProjectPhaseIdentifier", P.projectPhase);
  }
  if (i.formType === "1025" && (H(s, "@_UnitCount", (it = e == null ? void 0 : e.subject) == null ? void 0 : it.unitCount), (Array.isArray((ut = e == null ? void 0 : e.subject) == null ? void 0 : ut.rentSchedule) ? e.subject.rentSchedule : []).forEach((j, Oe) => {
    const be = C(p, `PROPERTY/RENT_SCHEDULE/RENT_SCHEDULE_UNIT[${Oe}]`);
    f(be, "@_UnitIdentifier", j == null ? void 0 : j.unit), H(be, "@_MonthlyRentAmount", j == null ? void 0 : j.monthlyRent), f(be, "@_LeaseTerm", j == null ? void 0 : j.leaseTerm);
  })), i.formType === "1004C") {
    const g = C(s, "MANUFACTURED_HOME");
    f(g, "@_HUDTagIdentifier", (ct = (lt = e == null ? void 0 : e.subject) == null ? void 0 : lt.manufactured) == null ? void 0 : ct.hudTag), f(g, "@_SerialNumber", (ft = (pt = e == null ? void 0 : e.subject) == null ? void 0 : pt.manufactured) == null ? void 0 : ft.serialNumber), f(g, "@_TitleNumber", (at = (Tt = e == null ? void 0 : e.subject) == null ? void 0 : Tt.manufactured) == null ? void 0 : at.titleNumber), f(g, "@_FoundationType", (At = (Et = e == null ? void 0 : e.subject) == null ? void 0 : Et.manufactured) == null ? void 0 : At.foundationType);
  }
  if (i.formType === "1004MC") {
    const g = C(s, "NEIGHBORHOOD/MARKET_CONDITIONS");
    H(g, "@_Months", (mt = (dt = e == null ? void 0 : e.neighborhood) == null ? void 0 : dt.marketTrend) == null ? void 0 : mt.months), H(g, "@_MedianSalePriceAmount", (It = (ht = e == null ? void 0 : e.neighborhood) == null ? void 0 : ht.marketTrend) == null ? void 0 : It.medianSalePrice), H(g, "@_DaysOnMarketCount", (Rt = (St = e == null ? void 0 : e.neighborhood) == null ? void 0 : St.marketTrend) == null ? void 0 : Rt.daysOnMarket), H(g, "@_SupplyMonthsCount", (Nt = (gt = e == null ? void 0 : e.neighborhood) == null ? void 0 : gt.marketTrend) == null ? void 0 : Nt.supplyMonths);
  }
  const M = C(p, S.salesContract);
  H(M, "@_Amount", (Pt = (Ot = e == null ? void 0 : e.assignment) == null ? void 0 : Ot.contract) == null ? void 0 : Pt.salePrice), f(M, "@_Date", (_t = (Ct = e == null ? void 0 : e.assignment) == null ? void 0 : Ct.contract) == null ? void 0 : _t.contractDate), ((Lt = (yt = e == null ? void 0 : e.assignment) == null ? void 0 : yt.contract) == null ? void 0 : Lt.isArmLength) !== null && ((Ut = (Mt = e == null ? void 0 : e.assignment) == null ? void 0 : Mt.contract) == null ? void 0 : Ut.isArmLength) !== void 0 && f(M, "@_ArmsLengthIndicator", e.assignment.contract.isArmLength ? "Y" : "N");
  const X = C(p, S.site);
  f(X, "@_AreaDescription", ((Dt = e == null ? void 0 : e.site) == null ? void 0 : Dt.areaDescription) || ((bt = e == null ? void 0 : e.site) == null ? void 0 : bt.areaSqFt)), f(X, "@_ZoningClassificationIdentifier", (wt = e == null ? void 0 : e.site) == null ? void 0 : wt.zoningCode), f(X, "@_ZoningComplianceType", (l = e == null ? void 0 : e.site) == null ? void 0 : l.zoningCompliance);
  const q = C(p, S.neighborhood);
  f(q, "@_Name", (O = e == null ? void 0 : e.neighborhood) == null ? void 0 : O.name), f(q, "@PropertyNeighborhoodLocationType", (I = e == null ? void 0 : e.neighborhood) == null ? void 0 : I.locationType), f(
    q,
    "@_BuiltupRangeType",
    _r[(b = e == null ? void 0 : e.neighborhood) == null ? void 0 : b.builtUp] || ((k = e == null ? void 0 : e.neighborhood) == null ? void 0 : k.builtUp)
  ), f(q, "@_PropertyValueTrendType", (ue = e == null ? void 0 : e.neighborhood) == null ? void 0 : ue.propertyValuesTrend);
  const Y = (Array.isArray((Ie = e == null ? void 0 : e.improvements) == null ? void 0 : Ie.structures) ? e.improvements.structures : [])[0] || null, ne = C(p, S.structure);
  if (H(ne, "@PropertyStructureBuiltYear", Y == null ? void 0 : Y.yearBuilt), H(ne, "@GrossLivingAreaSquareFeetCount", Y == null ? void 0 : Y.glaSqFt), H(ne, "@TotalRoomCount", Y == null ? void 0 : Y.totalRooms), H(ne, "@TotalBedroomCount", Y == null ? void 0 : Y.bedrooms), f(ne, "@TotalBathroomCount", Ur(Y == null ? void 0 : Y.bathrooms)), !u) {
    const g = C(p, S.salesComparison);
    H(
      g,
      "@ValueIndicatedBySalesComparisonApproachAmount",
      (W = e == null ? void 0 : e.reconciliation) == null ? void 0 : W.salesComparisonValue
    );
    const j = C(p, `${S.comparableSale}[0]`);
    j.attrs.PropertySequenceIdentifier = "0";
    const Oe = C(j, Pe);
    f(Oe, "@GSEOverallConditionType", (te = e == null ? void 0 : e.improvements) == null ? void 0 : te.overallCondition), f(Oe, "@GSEQualityOfConstructionRatingType", (Q = e == null ? void 0 : e.improvements) == null ? void 0 : Q.overallQuality), (Array.isArray((ke = e == null ? void 0 : e.salesComparison) == null ? void 0 : ke.comparables) ? e.salesComparison.comparables : []).forEach((h, Ge) => {
      var Bt, Ft, ae, ve;
      const pe = C(p, `${S.comparableSale}[${Ge + 1}]`);
      pe.attrs.PropertySequenceIdentifier = String((h == null ? void 0 : h.index) || Ge + 1), H(pe, "@PropertySalesAmount", h == null ? void 0 : h.salePrice), H(pe, "@SalePriceTotalAdjustmentAmount", h == null ? void 0 : h.netAdjustment), H(pe, "@AdjustedSalesPriceAmount", h == null ? void 0 : h.adjustedSalePrice);
      const Me = C(pe, "ADDRESS");
      Me.attrs._StreetAddress = ((Bt = h == null ? void 0 : h.address) == null ? void 0 : Bt.street) || "", Me.attrs._City = ((Ft = h == null ? void 0 : h.address) == null ? void 0 : Ft.city) || "", Me.attrs._State = ((ae = h == null ? void 0 : h.address) == null ? void 0 : ae.state) || "", Me.attrs._PostalCode = ((ve = h == null ? void 0 : h.address) == null ? void 0 : ve.zip) || "", H(C(pe, "STRUCTURE"), "@GrossLivingAreaSquareFeetCount", h == null ? void 0 : h.glaSqFt);
      const Te = C(pe, Pe);
      if (f(Te, "@GSEOverallConditionType", h == null ? void 0 : h.condition), f(Te, "@GSEQualityOfConstructionRatingType", h == null ? void 0 : h.quality), f(Te, "@GSESaleType", h == null ? void 0 : h.saleType), H(Te, "@GSEBedroomCount", h == null ? void 0 : h.bedrooms), (h == null ? void 0 : h.bathrooms) !== null && (h == null ? void 0 : h.bathrooms) !== void 0 && h.bathrooms !== "") {
        const Ze = Math.floor(Number(h.bathrooms)), Rn = Number(h.bathrooms) - Ze >= 0.5 ? 1 : 0;
        f(Te, "@GSEFullBathroomCount", String(Ze)), Rn && f(Te, "@GSEHalfBathroomCount", String(Rn));
      }
      H(Te, "@GSEYearBuilt", h == null ? void 0 : h.yearBuilt), H(Te, "@GSELotSizeArea", h == null ? void 0 : h.lotSizeSqFt), H(Te, "@GSEGarageCarportCount", h == null ? void 0 : h.garageSpaces), H(Te, "@GSEBasementFinishedArea", h == null ? void 0 : h.basementFinishedSqFt), f(C(pe, to), "@GSEViewType", h == null ? void 0 : h.view), f(C(pe, no), "@GSELocationType", h == null ? void 0 : h.location), f(C(pe, Fr), "@GSEShortDateDescription", Dr(h == null ? void 0 : h.saleDate));
    }), H(C(p, S.costAnalysis), "@ValueIndicatedByCostApproachAmount", (xe = e == null ? void 0 : e.reconciliation) == null ? void 0 : xe.costApproachValue), H(
      C(p, S.incomeAnalysis),
      "@ValueIndicatedByIncomeApproachAmount",
      (cn = e == null ? void 0 : e.reconciliation) == null ? void 0 : cn.incomeApproachValue
    );
  }
  H(C(p, S.valuation), "@PropertyAppraisedValueAmount", (pn = e == null ? void 0 : e.reconciliation) == null ? void 0 : pn.indicatedValue), f(C(p, S.valuation), "@AppraisalEffectiveDate", (fn = e == null ? void 0 : e.metadata) == null ? void 0 : fn.effectiveDate), f(C(p, S.reconciliation), "@_SummaryComment", (Tn = e == null ? void 0 : e.reconciliation) == null ? void 0 : Tn.finalComments);
  const N = /* @__PURE__ */ new Set();
  if (u) {
    const g = C(p, "APPRAISAL_UPDATE"), j = c === "CompletionReport";
    g.attrs.AppraisalUpdateIndicator = j ? "N" : "Y", g.attrs.AppraisalCompletionCertificateIndicator = j ? "Y" : "N";
    const Oe = (pe) => (Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : []).find(
      (Me) => {
        var Te;
        return (Me == null ? void 0 : Me.format) === "3.6" && ((Te = Me.path) == null ? void 0 : Te.endsWith(pe));
      }
    ), be = Oe(
      j ? "VALUATION_COMPLETION/VALUATION_COMPLETION_DETAIL/AppraisalCompletionCommentText" : "VALUATION_UPDATE/AppraisalUpdateCommentDescription"
    ), h = Oe(
      j ? "VALUATION_COMPLETION/VALUATION_COMPLETION_DETAIL/AppraisalCompletionReportEffectiveDate" : "VALUATION_UPDATE/AppraisalUpdateReportEffectiveDate"
    );
    be != null && be.value && (f(
      g,
      j ? "@AppraisalCompletionCertificateComment" : "@AppraisalUpdateComment",
      be.value
    ), N.add(be.path)), h != null && h.value && !((an = e == null ? void 0 : e.metadata) != null && an.effectiveDate) && (f(C(p, S.valuation), "@AppraisalEffectiveDate", h.value), N.add(h.path));
    const Ge = ((dn = (An = (En = e == null ? void 0 : e.improvements) == null ? void 0 : En.structures) == null ? void 0 : An[0]) == null ? void 0 : dn.defects) || [];
    if (Ge.length) {
      const pe = C(p, S.reconciliation), Me = Ge.some((ae) => (ae == null ? void 0 : ae.severity) === "Structural") ? "SubjectToRepairs" : "SubjectToCompletion", Te = C(pe, "_CONDITION_OF_APPRAISAL");
      Te.attrs._Type = Me;
      const Bt = C(pe, "REPAIRS"), Ft = Ge.reduce((ae, ve) => ae + (Number(ve == null ? void 0 : ve.costToRepair) || 0), 0);
      Ft && (Bt.attrs._TotalCostAmount = String(Ft)), Ge.forEach((ae, ve) => {
        const Ze = C(pe, `REPAIRS/REPAIR_ITEM[${ve}]`);
        Ze.attrs._SequenceIdentifier = String(ve + 1), f(Ze, "@_Description", ae == null ? void 0 : ae.description), H(Ze, "@_CostAmount", ae == null ? void 0 : ae.costToRepair);
      });
    }
  }
  const Ae = (Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : []).find(
    (g) => (g == null ? void 0 : g.title) === i.addendumType
  ), fe = Yr(e, i, N), R = fe.map((g) => eo(g.entries)).filter(Boolean).join(`
`), J = [(Ae == null ? void 0 : Ae.text) || "", R].filter(Boolean);
  if (J.length)
    if (t.spilloverToAddendum !== !1) {
      const g = C(p, S.propertyAnalysis);
      g.attrs._Type = i.addendumType, g.attrs._Comment = J.join(`
`);
      for (const j of fe)
        Kn(o, {
          sourcePaths: j.sourcePaths,
          targetPath: i.addendumCommentPath,
          strategy: "addendum",
          note: j.note
        });
      fe.length && qt(o, `Spilled ${fe.length} field group(s) into the 1004 Additional Features comment.`);
    } else
      for (const g of fe)
        for (const j of g.entries)
          tn(o, {
            sourcePath: j.path,
            reason: "No UAD 2.6 representation and spillover disabled",
            value: j.value
          });
  let a = 0;
  for (const g of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    (g == null ? void 0 : g.format) !== "2.6" || !g.path || f(p, g.path, g.value) && (a += 1);
  a && qt(o, `Restored ${a} unmapped 2.6 field(s) at their original paths.`);
  const U = Array.isArray(t.attachments) ? t.attachments : [];
  U.forEach((g, j) => {
    if (!(g != null && g.placeholder)) return;
    const Oe = C(
      p,
      j === 0 ? "REPORT/EMBEDDED_FILE/DOCUMENT" : `REPORT/EMBEDDED_FILE/DOCUMENT[${j}]`
    );
    g.mimeType && (Oe.attrs.MIMETypeIdentifier = g.mimeType), Oe.text = g.placeholder;
  }), (hn = (mn = e == null ? void 0 : e.subject) == null ? void 0 : mn.address) != null && hn.street || Xt(o, { targetPath: "subject.address.street" }), (((In = e == null ? void 0 : e.reconciliation) == null ? void 0 : In.indicatedValue) === null || ((Sn = e == null ? void 0 : e.reconciliation) == null ? void 0 : Sn.indicatedValue) === void 0) && Xt(o, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const ce = Zn(qn(p), U);
  return Jn(o), n.info(`UAD 2.6 composed: ${o.message}`), o.combined.length && n.debug(`spilled: ${o.combined.map((g) => g.sourcePaths.join(", ")).join(" | ")}`), { xml: ce, report: o };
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
function Ht(e) {
  return e !== null && typeof e == "object" && !Array.isArray(e);
}
function ln(e, t) {
  if (!Ht(t)) return t === void 0 ? jt(e) : t;
  const n = Ht(e) ? jt(e) : {};
  for (const [o, i] of Object.entries(t))
    n[o] = Ht(i) && Ht(n[o]) ? ln(n[o], i) : jt(i);
  return n;
}
function jr() {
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
function Vr() {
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
function io(e = {}) {
  return ln(Vr(), e);
}
function uo(e = {}) {
  return ln(jr(), e);
}
const xr = /^([^[\]]+)(?:\[(\d+)\])?$/;
function Br(e, t) {
  if (!e || !e.children) return null;
  const n = xr.exec(t);
  if (!n) return null;
  const o = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((i) => i.name === n[1])[o] || null;
}
function z(e, t, n, o) {
  const { segments: i, attribute: u } = zt(t);
  let c = e;
  const p = [];
  for (const s of i) {
    if (c = Br(c, s), !c) return "";
    p.push(c);
  }
  if (u) {
    for (const r of p.slice(0, -1)) n.add(r);
    const s = o.get(c) || /* @__PURE__ */ new Set();
    return s.add(u), o.set(c, s), F(c, u);
  }
  for (const s of p) n.add(s);
  return xt(c);
}
function V(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function Hr(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function Ke(e, t, n, o) {
  for (const i of t) {
    const u = z(e, i, n, o);
    if (u) return u;
  }
  return "";
}
function kr(e, t = {}) {
  const n = et("parse", t), { xml: o, attachments: i } = zn(e, t), { root: u } = Gn(o);
  if (u.name !== "VALUATION_RESPONSE")
    throw new Error(`uad.js: expected a UAD 2.6 VALUATION_RESPONSE root, found <${u.name}>.`);
  const c = Wt({ sourceFormat: "2.6" }), p = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Map(), r = (R) => z(u, R, p, s), d = r(`${S.report}@AppraisalFormType`), A = wr(d) || Be[1004], T = uo({ metadata: { sourceFormat: "2.6", formType: A.formType } });
  d && d !== A.formTypeCode && (T.metadata.sourceFormCode = d, c.notes.push(`Source declares AppraisalFormType "${d}"; parsed with the ${A.formType} adapter.`)), r("REPORT/FORM@AppraisalReportContentName"), T.metadata.appraisalId = r(`${S.report}@AppraiserAdditionalFileIdentifier`), T.metadata.reportDate = r(`${S.report}@AppraiserReportSignedDate`), T.metadata.effectiveDate = r(`${S.valuation}@AppraisalEffectiveDate`), T.assignment.lenderName = r(`${S.lender}@_UnparsedName`), T.assignment.lenderAddress = r(`${S.lender}@AppraisalFormsUnparsedAddress`), T.assignment.amcName = r(`${S.amc}@GSEManagementCompanyName`), T.assignment.appraiser.name = r(`${S.appraiser}@_Name`), T.assignment.appraiser.licenseId = r(`${S.appraiserLicense}@_Identifier`), T.assignment.appraiser.licenseType = r(`${S.appraiserLicense}@_Type`), T.assignment.appraiser.state = r(`${S.appraiserLicense}@_State`);
  const B = r(`${S.borrowerName}@GSEBorrowerName`);
  B && T.assignment.borrowerNames.push(B), T.subject.address.street = r(`${S.property}@_StreetAddress`), T.subject.address.unit = r(`${S.property}@_StreetAddress2`), T.subject.address.city = r(`${S.property}@_City`), T.subject.address.state = r(`${S.property}@_State`), T.subject.address.zip = r(`${S.property}@_PostalCode`), T.subject.address.county = r(`${S.property}@_County`), r(`${S.legalDescription}@_Type`), r(`${S.legalDescription}@_TypeOtherDescription`), T.subject.legalDescription = r(`${S.legalDescription}@_TextDescription`), T.subject.parcelId = r(`${S.parcel}@GSEAssessorsParcelIdentifier`);
  const P = r(`${nn}@GSE_PropertyType`), v = A.propertyTypeMap26 || oo;
  T.subject.propertyType = v[P] || P, !T.subject.propertyType && r(`${nn}@GSE_PUDIndicator`) === "Y" && (T.subject.propertyType = "PUD");
  const M = w(w(u, "PROPERTY"), "PROJECT");
  M && (T.subject.condo.projectName = z(M, "@_Name", p, s), T.subject.condo.hoaDues = V(
    z(M, "@_HomeownersAssociationDuesAmount", p, s)
  ), T.subject.condo.hoaPeriod = z(M, "@_HomeownersAssociationDuesPeriodType", p, s), T.subject.condo.unitsInProject = V(
    z(M, "@_ProjectDwellingUnitCount", p, s)
  ), T.subject.condo.projectPhase = z(M, "@_ProjectPhaseIdentifier", p, s)), T.assignment.contract.salePrice = V(r(`${S.salesContract}@_Amount`)), T.assignment.contract.contractDate = r(`${S.salesContract}@_Date`), T.assignment.contract.isArmLength = Hr(r(`${S.salesContract}@_ArmsLengthIndicator`)), T.site.areaDescription = r(`${S.site}@_AreaDescription`), T.site.areaSqFt = V(T.site.areaDescription), T.site.zoningCode = r(`${S.site}@_ZoningClassificationIdentifier`), T.site.zoningCompliance = r(`${S.site}@_ZoningComplianceType`), T.neighborhood.name = r(`${S.neighborhood}@_Name`), T.neighborhood.locationType = r(`${S.neighborhood}@PropertyNeighborhoodLocationType`), T.neighborhood.builtUp = yr[r(`${S.neighborhood}@_BuiltupRangeType`)] || "", T.neighborhood.propertyValuesTrend = r(`${S.neighborhood}@_PropertyValueTrendType`);
  const X = w(w(u, "PROPERTY"), "STRUCTURE"), q = kt(u, "COMPARABLE_SALE").find(
    (R) => F(R, "PropertySequenceIdentifier") === "0"
  );
  q && p.add(q);
  const Y = [
    `${Pe}@GSEOverallConditionType`,
    "COMPARISON_DETAIL@GSEOverallConditionType"
  ], ne = [
    `${Pe}@GSEQualityOfConstructionRatingType`,
    "COMPARISON_DETAIL@GSEQualityOfConstructionRatingType"
  ], N = q ? Ke(q, Y, p, s) : "", Ae = q ? Ke(q, ne, p, s) : "";
  T.improvements.overallQuality = Ae, T.improvements.overallCondition = N, T.improvements.structures.push({
    structureType: "PrimaryDwelling",
    yearBuilt: V(z(X, "@PropertyStructureBuiltYear", p, s)),
    glaSqFt: V(z(X, "@GrossLivingAreaSquareFeetCount", p, s)),
    totalRooms: V(z(X, "@TotalRoomCount", p, s)),
    bedrooms: V(z(X, "@TotalBedroomCount", p, s)),
    bathrooms: Mr(z(X, "@TotalBathroomCount", p, s)),
    conditionRating: N,
    qualityRating: Ae,
    defects: []
  });
  for (const R of kt(u, "COMPARABLE_SALE")) {
    const J = F(R, "PropertySequenceIdentifier");
    if (!J || J === "0") continue;
    const a = w(R, "ADDRESS");
    a && p.add(a);
    const U = V(
      z(R, `${Pe}@GSEFullBathroomCount`, p, s)
    ), ce = V(
      z(R, `${Pe}@GSEHalfBathroomCount`, p, s)
    );
    T.salesComparison.comparables.push(io({
      index: Number(J),
      address: {
        street: F(a, "_StreetAddress"),
        city: F(a, "_City"),
        state: F(a, "_State"),
        zip: F(a, "_PostalCode")
      },
      salePrice: V(F(R, "PropertySalesAmount")),
      saleDate: br(
        Ke(
          R,
          [
            "COMPARISON_DATE_EXTENSION/COMPARISON_DATE_EXTENSION_SECTION/COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription",
            "COMPARISON_DATE_EXTENSION_SECTION_DATA/OFFERING_DISPOSITION@GSEShortDateDescription"
          ],
          p,
          s
        )
      ),
      glaSqFt: V(z(R, "STRUCTURE@GrossLivingAreaSquareFeetCount", p, s)),
      condition: Ke(R, Y, p, s),
      quality: Ke(R, ne, p, s),
      netAdjustment: V(F(R, "SalePriceTotalAdjustmentAmount")),
      adjustedSalePrice: V(F(R, "AdjustedSalesPriceAmount")),
      saleType: z(R, `${Pe}@GSESaleType`, p, s),
      bedrooms: V(
        z(R, `${Pe}@GSEBedroomCount`, p, s)
      ),
      bathrooms: U === null && ce === null ? null : (U || 0) + (ce || 0) * 0.5,
      yearBuilt: V(
        z(R, `${Pe}@GSEYearBuilt`, p, s)
      ),
      lotSizeSqFt: V(
        z(R, `${Pe}@GSELotSizeArea`, p, s)
      ),
      garageSpaces: V(
        z(R, `${Pe}@GSEGarageCarportCount`, p, s)
      ),
      basementFinishedSqFt: V(
        z(R, `${Pe}@GSEBasementFinishedArea`, p, s)
      ),
      view: z(R, `${to}@GSEViewType`, p, s),
      location: z(R, `${no}@GSELocationType`, p, s),
      proximityMiles: null,
      weight: ""
    })), p.add(R);
  }
  T.reconciliation.salesComparisonValue = V(
    r(`${S.salesComparison}@ValueIndicatedBySalesComparisonApproachAmount`)
  ), T.reconciliation.costApproachValue = V(
    r(`${S.costAnalysis}@ValueIndicatedByCostApproachAmount`)
  ), T.reconciliation.incomeApproachValue = V(
    r(`${S.incomeAnalysis}@ValueIndicatedByIncomeApproachAmount`)
  ), T.reconciliation.indicatedValue = V(r(`${S.valuation}@PropertyAppraisedValueAmount`)), T.reconciliation.finalComments = Ke(
    u,
    [`${S.reconciliation}@_SummaryComment`],
    p,
    s
  ), r("PROPERTY/PROPERTY_ANALYSIS@_Type");
  const fe = r(A.addendumCommentPath);
  if (fe && T.addenda.push({ title: A.addendumType, text: fe }), A.formType === "1025") {
    T.subject.unitCount = V(r("PROPERTY@_UnitCount"));
    for (const R of kt(u, "RENT_SCHEDULE_UNIT")) {
      const J = F(R, "_UnitIdentifier"), a = V(F(R, "_MonthlyRentAmount")), U = F(R, "_LeaseTerm");
      (J || a !== null || U) && T.subject.rentSchedule.push({ unit: J, monthlyRent: a, leaseTerm: U }), p.add(R);
    }
  }
  if (A.formType === "1004C") {
    const R = w(w(u, "PROPERTY"), "MANUFACTURED_HOME");
    R && (T.subject.manufactured.hudTag = F(R, "_HUDTagIdentifier"), T.subject.manufactured.serialNumber = F(R, "_SerialNumber"), T.subject.manufactured.titleNumber = F(R, "_TitleNumber"), T.subject.manufactured.foundationType = F(R, "_FoundationType"), p.add(R));
  }
  if (A.formType === "1004MC") {
    const R = w(w(w(u, "PROPERTY"), "NEIGHBORHOOD"), "MARKET_CONDITIONS");
    R && (T.neighborhood.marketTrend.months = V(F(R, "_Months")), T.neighborhood.marketTrend.medianSalePrice = V(F(R, "_MedianSalePriceAmount")), T.neighborhood.marketTrend.daysOnMarket = V(F(R, "_DaysOnMarketCount")), T.neighborhood.marketTrend.supplyMonths = V(F(R, "_SupplyMonthsCount")), p.add(R));
  }
  if (A.formType === "1004D") {
    const R = w(u, "APPRAISAL_UPDATE"), J = R ? F(R, "AppraisalCompletionCertificateIndicator") : "";
    T.metadata.formType = J === "Y" ? "CompletionReport" : "AppraisalUpdate";
    const a = w(w(u, "VALUATION"), "_RECONCILIATION"), ce = (a ? Se(a, "_CONDITION_OF_APPRAISAL") : []).map((m) => F(m, "_Type")).find(Boolean) || "", Re = a ? w(a, "REPAIRS") : null;
    if (Re)
      for (const m of Se(Re, "REPAIR_ITEM")) {
        const x = z(m, "@_Description", p, s), y = V(z(m, "@_CostAmount", p, s));
        !x && y === null || T.improvements.structures[0].defects.push({
          component: ce || "RepairItem",
          severity: ce === "SubjectToRepairs" ? "Structural" : "Cosmetic",
          description: x,
          costToRepair: y
        });
      }
    c.notes.push(
      "UAD 2.6 Form 1004D update/completion report: the APPRAISAL_UPDATE block is preserved and REPAIR_ITEM entries are mapped to defects."
    );
  }
  return T.unmappedFields = Wn(u, p, {
    format: "2.6",
    consumedAttributes: s,
    excludeAttribute: (R) => R === "xmlns" || R.startsWith("xmlns:") || R.startsWith("xlink:")
  }), c.notes.push(
    "UAD 2.6 Form 1004 v1.0 maps the primary grid columns. Comparable rows are taken as fully mapped, so other grid columns are not carried into the model."
  ), c.formType = T.metadata.formType, c.message = `Parsed UAD 2.6 (${T.metadata.formType}): ${T.improvements.structures.length} structure(s), ${T.salesComparison.comparables.length} comparable(s), ${T.unmappedFields.length} unmapped field(s), ${i.length} attachment(s).`, n.info(c.message), T.unmappedFields.length && n.debug(`unmapped paths: ${T.unmappedFields.map((R) => R.path).join(", ")}`), {
    sourceFormat: "2.6",
    formType: T.metadata.formType,
    data: T,
    attachments: i,
    report: c
  };
}
const Gr = /^([^[\]]+)(?:\[(\d+)\])?$/, Un = "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/VALUATION/VALUATION_RESPONSE/VALUATION_ANALYSES/VALUATION_ANALYSIS";
function lo(e, t) {
  if (!e || !e.children) return null;
  const n = Gr.exec(t);
  if (!n) return null;
  const o = n[2] === void 0 ? 0 : Number(n[2]);
  return e.children.filter((i) => i.name === n[1])[o] || null;
}
function E(e, t, n) {
  const { segments: o, attribute: i } = zt(t);
  let u = e;
  const c = [];
  for (const p of o) {
    if (u = lo(u, p), !u) return "";
    c.push(u);
  }
  for (const p of c) n.add(p);
  return i ? F(u, i) : xt(u);
}
function _(e) {
  if (e == null) return null;
  const t = String(e).replace(/[^0-9.\-]/g, "");
  if (t === "" || t === "-" || t === ".") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
function Qt(e) {
  return e === "true" || e === "Y" || e === "Yes" ? !0 : e === "false" || e === "N" || e === "No" ? !1 : null;
}
function Ue(e, t, n) {
  for (const o of t) {
    const i = E(e, o, n);
    if (i !== "" && i !== null && i !== void 0) return i;
  }
  return "";
}
function Xr(e, t, n) {
  const { segments: o } = zt(t);
  let i = e;
  const u = [];
  for (const s of o) {
    if (i = lo(i, s), !i) return null;
    u.push(i);
  }
  for (const s of u) n.add(s);
  const c = _(xt(i));
  if (c === null) return null;
  const p = F(i, "AreaUnitOfMeasureType") || F(i, "UnitOfMeasureType") || "";
  return p === "Acres" ? c * 43560 : p === "Hectares" ? c * 107639.104 : p === "SquareMeters" ? c * 10.7639 : c;
}
function Dn(e, t, n) {
  for (const o of t) {
    const i = Xr(e, o, n);
    if (i !== null) return i;
  }
  return null;
}
function on(e, t) {
  if (e) {
    t.add(e);
    for (const n of e.children || []) on(n, t);
  }
}
function bn(e) {
  const t = _(e);
  if (t === null) return null;
  const n = Math.floor(t);
  return n + (t - n > 0 ? 0.5 : 0);
}
function qr(e, t) {
  const n = le(e, "CAR_STORAGES");
  let o = null;
  if (n)
    for (const u of Se(n, "CAR_STORAGE")) {
      const c = w(u, "CAR_STORAGE_DETAIL"), p = Z(c, "CarStorageType");
      if (p !== "Garage" && p !== "Carport") continue;
      const s = _(E(u, "CAR_STORAGE_DETAIL/ParkingSpacesCount", t));
      E(u, "CAR_STORAGE_DETAIL/CarStorageType", t), s !== null && (o = (o || 0) + s);
    }
  if (o !== null) return o;
  const i = le(e, "PROPERTY_UNIT");
  return i ? _(E(i, "PROPERTY_UNIT_DETAIL/GarageCarportCount", t)) : null;
}
function zr(e) {
  return e === "xmlns" || e.startsWith("xmlns:") || e.startsWith("xlink:") || e.startsWith("gse:") || e === "MISMOReferenceModelIdentifier";
}
function $t(e, t) {
  return ze(e, (o) => o.name === "PARTY").find(
    (o) => ze(o, (i) => i.name === "ROLE_DETAIL").some(
      (i) => Z(i, "PartyRoleType") === t
    )
  ) || null;
}
function Kt(e) {
  if (!e) return "";
  const t = le(e, "NAME");
  if (!t) return "";
  const n = Z(t, "FullName");
  return n || [Z(t, "FirstName"), Z(t, "MiddleName"), Z(t, "LastName")].filter(Boolean).join(" ").trim();
}
function Wr(e, t = {}) {
  const n = et("parse", t), o = t.sourceFormat || "3.6", { xml: i, attachments: u } = zn(e, t), { root: c } = Gn(i), p = Wt({ sourceFormat: o }), s = uo(), r = /* @__PURE__ */ new Set(), d = le(c, "VALUATION_RESPONSE"), A = le(c, "VALUATION_ANALYSIS") || d || c, T = le(c, "DEAL") || c;
  s.metadata.sourceFormat = o, s.metadata.formType = "URAR";
  const B = Z(
    w(w(A, "VALUATION_REPORT"), "VALUATION_REPORT_DETAIL"),
    "ValuationReportContentIdentifier"
  ), P = le(c, "DOCUMENT_CLASS"), v = P ? Z(P, "DocumentType") : "", M = {
    AppraisalReport: "URAR",
    ValuationUpdate: "AppraisalUpdate",
    ValuationCompletion: "CompletionReport"
  };
  M[v] && (s.metadata.formType = M[v]), s.metadata.formType !== "URAR" ? p.notes.push(
    `Source document type is "${v}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
  ) : B && !/URAR/i.test(B) && p.notes.push(
    `Source report content is "${B}"; parsed with the URAR adapter (v1.0 covers the URAR only).`
  ), o !== "3.6" && p.notes.push(
    `Source is MISMO ${o}. Parsed with the 3.6 adapter; fields that moved between versions are kept in unmappedFields.`
  ), s.metadata.appraisalId = E(A, "VALUATION_REPORT/VALUATION_REPORT_DETAIL/AppraiserFileIdentifier", r), s.metadata.effectiveDate = Ue(
    A,
    [
      "VALUATION_REPORT/VALUATION_RECONCILIATION/VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/AppraisalReportEffectiveDate",
      "VALUATION_REPORT/VALUATION_RECONCILIATION/VALUATION_RECONCILIATION_SUMMARIES/VALUATION_RECONCILIATION_SUMMARY/AppraisalReportEffectiveDate"
    ],
    r
  ), s.metadata.reportDate = E(
    c,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    r
  );
  const X = $t(T, "Lender");
  if (X) {
    s.assignment.lenderName = Z(le(X, "LEGAL_ENTITY_DETAIL"), "FullName");
    const m = le(X, "ADDRESS");
    s.assignment.lenderAddress = m ? [
      Z(m, "AddressLineText"),
      Z(m, "CityName"),
      Z(m, "StateCode"),
      Z(m, "PostalCode")
    ].filter(Boolean).join(", ") : "";
  }
  const q = $t(T, "ManagementCompany") || $t(T, "AppraisalManagementCompany");
  q && (s.assignment.amcName = Z(le(q, "LEGAL_ENTITY_DETAIL"), "FullName") || Kt(q));
  const Y = $t(T, "Appraiser");
  if (Y) {
    s.assignment.appraiser.name = Kt(Y);
    const m = le(Y, "LICENSE_DETAIL");
    m && (s.assignment.appraiser.licenseId = Z(m, "LicenseIdentifier"), s.assignment.appraiser.state = Z(m, "LicenseIssuingAuthorityStateCode")), s.assignment.appraiser.licenseType = Z(le(Y, "APPRAISER_LICENSE"), "AppraiserLicenseType"), s.assignment.appraiser.companyName = Z(le(Y, "APPRAISER_DETAIL"), "AppraiserCompanyName");
  }
  for (const m of ["Borrower", "CoBorrower"]) {
    const x = Kt($t(T, m));
    x && s.assignment.borrowerNames.push(x);
  }
  const ne = Se(w(A, "PROPERTIES"), "PROPERTY"), N = ne.find((m) => F(m, "ValuationUseType") === "SubjectProperty") || ne[0] || null, Ae = ne.filter((m) => F(m, "ValuationUseType") === "SalesComparable");
  if (!N)
    p.missing.push({ targetPath: "PROPERTIES/PROPERTY[SubjectProperty]", severity: "error" });
  else {
    if (r.add(N), s.subject.address.street = E(N, "ADDRESS/AddressLineText", r), s.subject.address.unit = E(N, "ADDRESS/AddressAdditionalLineText", r), s.subject.address.city = E(N, "ADDRESS/CityName", r), s.subject.address.state = E(N, "ADDRESS/StateCode", r), s.subject.address.zip = E(N, "ADDRESS/PostalCode", r), s.subject.address.county = E(N, "ADDRESS/CountyName", r), s.subject.legalDescription = E(N, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", r), s.subject.parcelId = E(N, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION/ParcelIdentifier", r) || E(N, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION[1]/ParcelIdentifier", r), s.subject.propertyType = E(N, "PROPERTY_DETAIL/PropertyType", r), s.subject.unitCount = _(E(N, "PROPERTY_DETAIL/PropertyUnitCount", r)) ?? _(E(N, "PROPERTY_DETAIL/DwellingCount", r)) ?? _(E(N, "PROPERTY_DETAIL/LivingUnitExcludingADUCount", r)), s.subject.unitCount === null) {
      const D = le(N, "PROPERTY_UNITS"), $ = D ? Se(D, "PROPERTY_UNIT") : [];
      $.length > 1 && (s.subject.unitCount = $.length);
    }
    const m = w(N, "PROJECT");
    m && (s.subject.propertyType || (s.subject.propertyType = "Condo"), s.subject.condo.projectName = E(m, "PROJECT_DETAIL/ProjectName", r), s.subject.condo.unitsInProject = _(E(m, "PROJECT_DETAIL/ProjectDwellingUnitCount", r)), s.subject.condo.hoaDues = _(E(m, "PROJECT_DETAIL/HomeownersAssociationDuesAmount", r)), s.subject.condo.hoaPeriod = E(m, "PROJECT_DETAIL/HomeownersAssociationDuesPeriodType", r), s.subject.condo.projectPhase = E(m, "PROJECT_DETAIL/ProjectPhaseIdentifier", r));
    const x = w(N, "SITE");
    s.site.areaSqFt = Dn(
      x,
      ["SITE_SIZE_LAYOUT/LotSizeAreaMeasure", "SITE_SIZE_LAYOUT/LotSizeAreaNumber"],
      r
    ), s.site.areaDescription = Ue(
      x,
      ["SITE_SIZE_LAYOUT/SiteAreaDescription", "SITE_SIZE_LAYOUT/SiteAreaDescriptionType"],
      r
    ), s.site.zoningCode = E(x, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", r), s.site.zoningCompliance = E(x, "SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", r);
    const y = w(N, "NEIGHBORHOOD");
    s.neighborhood.name = E(y, "NEIGHBORHOOD_DETAIL/NeighborhoodName", r), s.neighborhood.locationType = E(y, "NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", r) || E(y, "NEIGHBORHOOD_DETAIL/NeighborhoodLocationType", r), s.neighborhood.builtUp = E(y, "NEIGHBORHOOD_DETAIL/BuiltUpRangeType", r), s.neighborhood.propertyValuesTrend = E(y, "NEIGHBORHOOD_DETAIL/PropertyValueTrendType", r);
    const se = w(N, "MARKET");
    if (se) {
      const D = w(se, "MARKET_DETAIL");
      s.neighborhood.marketTrend.months = _(
        E(D, "MarketInventoryLookbackMonthsCount", r)
      );
      const $ = Se(w(se, "MARKET_INVENTORIES"), "MARKET_INVENTORY");
      let ie = null, ee = null;
      for (const oe of $) {
        const de = Z(oe, "MarketInventoryType");
        de === "ActiveListings" ? (ie = _(E(oe, "MarketInventoryCount", r)), s.neighborhood.marketTrend.daysOnMarket = _(
          E(oe, "MarketInventoryMedianDaysOnMarketCount", r)
        ), E(oe, "MarketInventoryType", r)) : de === "TotalSales" && (ee = _(E(oe, "MarketInventoryCount", r)), s.neighborhood.marketTrend.medianSalePrice = _(
          E(oe, "MarketInventoryMedianPriceAmount", r)
        ), E(oe, "MarketInventoryType", r));
      }
      s.neighborhood.marketTrend.activeListings = ie, s.neighborhood.marketTrend.totalSales = ee, ie !== null && ee !== null && ee > 0 && s.neighborhood.marketTrend.months > 0 && (s.neighborhood.marketTrend.supplyMonths = Math.round(ie / (ee / s.neighborhood.marketTrend.months) * 10) / 10);
    }
    s.improvements.overallQuality = E(N, "PROPERTY_DETAIL/OverallQualityRatingCode", r), s.improvements.overallCondition = E(N, "PROPERTY_DETAIL/OverallConditionRatingCode", r);
    const ge = w(N, "IMPROVEMENTS");
    let Ce = ge ? Se(ge, "IMPROVEMENT") : [];
    Ce.length || (Ce = Se(N, "IMPROVEMENT"));
    const _e = _(E(N, "PROPERTY_DETAIL/GrossLivingAreaSquareFeetNumber", r)), ye = _(E(N, "PROPERTY_DETAIL/PropertyStructureBuiltYear", r));
    for (const D of Ce) {
      const $ = w(D, "PROPERTY_UNITS") ? D : N, ie = Qt(
        E($, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/AccessoryDwellingUnitIndicator", r)
      ) === !0, ee = E(D, "IMPROVEMENT_DETAIL/ImprovementType", r), oe = _(
        E($, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/FullBathroomCount", r)
      ), de = _(
        E($, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/HalfBathroomCount", r)
      ), He = bn(
        E($, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BathroomNumber", r)
      );
      let we = _(
        Ue(
          $,
          [
            "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/RoomCount",
            "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/TotalRoomCount",
            "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/PropertyTotalRoomCount"
          ],
          r
        )
      );
      if (we === null) {
        const me = w(w($, "PROPERTY_UNITS"), "PROPERTY_UNIT"), Ne = me ? ze(me, (De) => De.name === "ROOM") : [];
        Ne.length && (we = Ne.length);
      }
      const Fe = s.improvements.structures.length === 0;
      if (s.improvements.structures.push({
        structureType: ie ? "ADU" : ee === "Dwelling" ? "PrimaryDwelling" : ee || "PrimaryDwelling",
        yearBuilt: _(E(D, "IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", r)) ?? (Fe ? ye : null),
        glaSqFt: _(
          E($, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", r)
        ) ?? (Fe ? _e : null),
        totalRooms: we,
        bedrooms: _(
          E($, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/BedroomCount", r)
        ),
        bathrooms: oe === null && de === null ? He : (oe || 0) + (de || 0) * 0.5,
        conditionRating: E($, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", r) || E(
          D,
          "STRUCTURE/STRUCTURE_ANALYSES/STRUCTURE_ANALYSIS/STRUCTURE_ANALYSIS_DETAIL/OverallConditionRatingIdentifier",
          r
        ),
        qualityRating: E($, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", r) || E(
          D,
          "STRUCTURE/STRUCTURE_ANALYSES/STRUCTURE_ANALYSIS/STRUCTURE_ANALYSIS_DETAIL/OverallQualityRatingIdentifier",
          r
        ),
        defects: []
      }), Fe && (s.improvements.overallCondition || (s.improvements.overallCondition = E(
        D,
        "STRUCTURE/STRUCTURE_ANALYSES/STRUCTURE_ANALYSIS/STRUCTURE_ANALYSIS_DETAIL/OverallConditionRatingIdentifier",
        r
      )), s.improvements.overallQuality || (s.improvements.overallQuality = E(
        D,
        "STRUCTURE/STRUCTURE_ANALYSES/STRUCTURE_ANALYSIS/STRUCTURE_ANALYSIS_DETAIL/OverallQualityRatingIdentifier",
        r
      ))), s.improvements.structures.length === 1) {
        const me = w(D, "MANUFACTURED_HOME");
        me && (s.subject.propertyType || (s.subject.propertyType = "ManufacturedHome"), s.subject.manufactured.hudTag = E(
          me,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeHUDTagIdentifier",
          r
        ), s.subject.manufactured.serialNumber = E(
          me,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeSerialNumberIdentifier",
          r
        ), s.subject.manufactured.titleNumber = E(
          me,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeTitleIdentifier",
          r
        ), s.subject.manufactured.foundationType = E(
          me,
          "MANUFACTURED_HOME_DETAIL/ManufacturedHomeFoundationType",
          r
        ));
        for (const Ne of Se(w($, "PROPERTY_UNITS"), "PROPERTY_UNIT")) {
          const De = _(
            Ue(
              Ne,
              ["PROPERTY_UNIT_DETAIL/MonthlyRentAmount", "PROPERTY_UNIT_DETAIL/PropertyDwellingUnitEligibleRentAmount"],
              r
            )
          ), je = E(Ne, "PROPERTY_UNIT_DETAIL/LeaseTerm", r), Ve = E(Ne, "PROPERTY_UNIT_DETAIL/UnitIdentifier", r);
          (De !== null || je || Ve) && s.subject.rentSchedule.push({ unit: Ve, monthlyRent: De, leaseTerm: je });
        }
      }
    }
    const Le = w(N, "MANUFACTURED_HOME");
    Le && !s.subject.manufactured.hudTag && (s.subject.propertyType || (s.subject.propertyType = "ManufacturedHome"), s.subject.manufactured.hudTag = Ue(
      Le,
      [
        "MANUFACTURED_HOME_DETAIL/ManufacturedHomeHUDTagIdentifier",
        "MANUFACTURED_HOME_DETAIL/ManufacturedHomeHUDDataPlateIdentifier"
      ],
      r
    ), s.subject.manufactured.serialNumber = E(
      Le,
      "MANUFACTURED_HOME_DETAIL/ManufacturedHomeSerialNumberIdentifier",
      r
    ), s.subject.manufactured.titleNumber = E(
      Le,
      "MANUFACTURED_HOME_DETAIL/ManufacturedHomeTitleIdentifier",
      r
    ), s.subject.manufactured.foundationType = Ue(
      Le,
      [
        "MANUFACTURED_HOME_DETAIL/ManufacturedHomeFoundationType",
        "MANUFACTURED_HOME_DETAIL/ManufacturedHomeAttachedToFoundationDescription"
      ],
      r
    ));
    const Ye = ze(N, (D) => D.name === "DEFECT");
    if (Ye.length) {
      let D = s.improvements.structures[0];
      D || (D = {
        structureType: "PrimaryDwelling",
        yearBuilt: null,
        glaSqFt: null,
        totalRooms: null,
        bedrooms: null,
        bathrooms: null,
        conditionRating: "",
        qualityRating: "",
        defects: []
      }, s.improvements.structures.push(D)), Array.isArray(D.defects) || (D.defects = []);
      for (const $ of Ye) {
        const ie = Qt(E($, "DEFECT_DETAIL/DefectItemAffectsSoundnessStructuralIntegrityIndicator", r)), ee = E($, "DEFECT_DETAIL/DefectComponentLabelType", r), oe = E($, "DEFECT_DETAIL/DefectItemDescription", r), de = _(E($, "DEFECT_DETAIL/DefectItemEstimatedCostToRepairAmount", r));
        !ee && !oe && ie === null && de === null || D.defects.push({
          component: ee,
          severity: ie === !0 ? "Structural" : "Cosmetic",
          description: oe,
          costToRepair: de
        });
      }
    }
    const $e = ze(N, (D) => D.name === "REPAIR_ITEM");
    if ($e.length) {
      let D = s.improvements.structures[0];
      D || (D = {
        structureType: "PrimaryDwelling",
        yearBuilt: ye,
        glaSqFt: _e,
        totalRooms: null,
        bedrooms: null,
        bathrooms: null,
        conditionRating: "",
        qualityRating: "",
        defects: []
      }, s.improvements.structures.push(D)), Array.isArray(D.defects) || (D.defects = []);
      for (const $ of $e) {
        const ie = E($, "RepairItemDescription", r), ee = _(E($, "RepairItemCostAmount", r));
        !ie && ee === null || D.defects.push({ component: "", severity: "Cosmetic", description: ie, costToRepair: ee });
      }
    }
    s.assignment.contract.salePrice = _(
      E(N, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractAmount", r)
    ), s.assignment.contract.contractDate = E(
      N,
      "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/SalesContractDate",
      r
    ), s.assignment.contract.isArmLength = Qt(
      E(N, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/ArmsLengthIndicator", r)
    ), s.assignment.contract.concessionAmount = _(
      E(N, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL/TotalSalesConcessionAmount", r)
    );
  }
  const fe = /* @__PURE__ */ new Map();
  Ae.forEach((m, x) => {
    r.add(m);
    const y = le(m, "PROPERTY_UNIT"), se = y ? _(E(y, "PROPERTY_UNIT_DETAIL/FullBathroomCount", r)) : null, ge = y ? _(E(y, "PROPERTY_UNIT_DETAIL/HalfBathroomCount", r)) : null, Ce = y ? bn(E(y, "PROPERTY_UNIT_DETAIL/BathroomNumber", r)) : null, _e = io({
      index: _(E(m, "COMPARABLE/COMPARABLE_DETAIL/PropertyOrdinalNumber", r)) ?? _(E(m, "COMPARABLE/COMPARABLE_DETAIL/ComparableIdentifier", r)) ?? x + 1,
      address: {
        street: E(m, "ADDRESS/AddressLineText", r),
        city: E(m, "ADDRESS/CityName", r),
        state: E(m, "ADDRESS/StateCode", r),
        zip: E(m, "ADDRESS/PostalCode", r)
      },
      salePrice: _(
        E(m, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionAmount", r)
      ),
      saleDate: E(m, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferDate", r),
      saleType: E(m, "SALES_HISTORIES/SALES_HISTORY/OwnershipTransferTransactionType", r),
      glaSqFt: (y ? _(E(y, "PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", r)) : null) ?? _(E(m, "PROPERTY_DETAIL/GrossLivingAreaSquareFeetNumber", r)),
      bedrooms: y ? _(E(y, "PROPERTY_UNIT_DETAIL/BedroomCount", r)) : null,
      bathrooms: se === null && ge === null ? Ce : (se || 0) + (ge || 0) * 0.5,
      yearBuilt: _(
        E(m, "IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear", r)
      ) ?? _(E(m, "PROPERTY_DETAIL/PropertyStructureBuiltYear", r)),
      lotSizeSqFt: Dn(
        m,
        ["SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", "SITE/SITE_SIZE_LAYOUT/LotSizeAreaNumber"],
        r
      ),
      garageSpaces: qr(m, r),
      basementFinishedSqFt: y ? _(
        Ue(
          y,
          [
            "PROPERTY_UNIT_AREA/UnitStandardBelowGradeFinishedAreaMeasure",
            "PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure"
          ],
          r
        )
      ) : null,
      view: E(m, "SITE/SITE_VIEWS/SITE_VIEW/ViewType", r),
      location: E(m, "COMPARABLE/COMPARABLE_DETAIL/PropertyLocationType", r),
      condition: y ? E(y, "PROPERTY_UNIT_DETAIL/InteriorConditionRatingCode", r) : "",
      quality: y ? E(y, "PROPERTY_UNIT_DETAIL/InteriorQualityRatingCode", r) : "",
      netAdjustment: _(
        Ue(
          m,
          [
            "COMPARABLE/COMPARABLE_DETAIL/SalePriceNetTotalAdjustmentAmount",
            "COMPARABLE/COMPARABLE_DETAIL/SalePriceTotalAdjustmentAmount"
          ],
          r
        )
      ),
      adjustedSalePrice: _(E(m, "COMPARABLE/COMPARABLE_DETAIL/AdjustedSalesPriceAmount", r)),
      proximityMiles: _(
        E(m, "COMPARABLE/COMPARABLE_DETAIL/ProximityToSubjectDistanceLinearMeasure", r)
      ),
      weight: E(m, "COMPARABLE/COMPARABLE_DETAIL/ComparableWeightType", r)
    });
    s.salesComparison.comparables.push(_e);
    const ye = F(m, "xlink:label");
    ye && fe.set(ye, _e);
  });
  const R = /* @__PURE__ */ new Map(), J = le(c, "DATA_SOURCES");
  if (J)
    for (const m of Se(J, "DATA_SOURCE")) {
      const x = F(m, "xlink:label");
      x && R.set(x, {
        node: m,
        type: Z(m, "DataSourceType")
      });
    }
  const a = le(c, "RELATIONSHIPS");
  if (a)
    for (const m of Se(a, "RELATIONSHIP")) {
      if (!(F(m, "xlink:arcrole") || "").endsWith("DATA_SOURCE_IsDataSourceFor_PROPERTY")) continue;
      const y = R.get(F(m, "xlink:from")), se = fe.get(F(m, "xlink:to"));
      if (!y || !se || !y.type) continue;
      y.type === "ExteriorInspection" || y.type === "PhysicalMeasurement" ? se.verificationSource || (se.verificationSource = y.type) : se.dataSource || (se.dataSource = y.type), r.add(y.node), r.add(m);
    }
  if (a)
    for (const m of Se(a, "RELATIONSHIP")) {
      const x = F(m, "xlink:arcrole") || "";
      x.endsWith("DATA_SOURCE_IsDataSourceFor_PROPERTY") || (s.relationships.push({
        arcrole: x,
        from: F(m, "xlink:from") || "",
        to: F(m, "xlink:to") || ""
      }), r.add(m));
    }
  const U = w(A, "VALUATION_REPORT"), ce = w(U, "APPROACH_TO_VALUE");
  s.salesComparison.comments = Ue(
    ce,
    [
      "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/SalesComparisonCommentDescription",
      "SALES_COMPARISON_APPROACH/SalesComparisonCommentDescription"
    ],
    r
  ), s.reconciliation.salesComparisonValue = _(
    Ue(
      ce,
      [
        "SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL/ValueIndicatedBySalesComparisonAmount",
        "SALES_COMPARISON_APPROACH/ValueIndicatedBySalesComparisonAmount"
      ],
      r
    )
  ), s.reconciliation.costApproachValue = _(
    E(ce, "COST_APPROACH/COST_APPROACH_DETAIL/ValueIndicatedByCostApproachAmount", r)
  ), s.reconciliation.incomeApproachValue = _(
    E(ce, "INCOME_APPROACH/INCOME_APPROACH_DETAIL/ValueIndicatedByIncomeApproachAmount", r)
  );
  const Re = w(U, "VALUATION_RECONCILIATION");
  s.reconciliation.indicatedValue = _(
    Ue(
      Re,
      [
        "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/OpinionOfValueAmount",
        "VALUATION_RECONCILIATION_SUMMARIES/VALUATION_RECONCILIATION_SUMMARY/OpinionOfValueAmount"
      ],
      r
    )
  ), s.reconciliation.asIsCondition = E(
    Re,
    "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL/PropertyAsIsConditionRatingCode",
    r
  ), s.reconciliation.finalComments = E(
    Re,
    "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription",
    r
  );
  for (const m of ze(U, (x) => x.name === "VALUATION_COMMENTARY")) {
    r.add(m);
    const x = Z(m, "ValuationAnalysisCategoryType") || "General Addendum", y = Z(m, "ValuationCommentText");
    s.addenda.push({ title: x, text: y || "" });
  }
  return o !== "3.6" && (on(w(A, "PARTIES"), r), on(w(A, "DATA_SOURCES"), r)), s.unmappedFields = Wn(A, r, {
    format: o,
    excludeAttribute: zr
  }), p.formType = s.metadata.formType, p.message = `Parsed UAD ${o} (${s.metadata.formType}): ${s.improvements.structures.length} structure(s), ${s.salesComparison.comparables.length} comparable(s), ${s.unmappedFields.length} unmapped field(s), ${u.length} attachment(s).`, n.info(p.message), s.unmappedFields.length && n.debug(`unmapped paths: ${s.unmappedFields.map((m) => m.path).join(", ")}`), {
    sourceFormat: o,
    formType: s.metadata.formType,
    data: s,
    attachments: u,
    report: p
  };
}
const Zr = "http://www.mismo.org/residential/2009/schemas", Qr = "http://www.w3.org/1999/xlink", Kr = "http://www.datamodelextension.org", Jr = "3.6.0366";
function es() {
  return re("MESSAGE", {
    "xmlns:xlink": Qr,
    xmlns: Zr,
    "xmlns:gse": Kr,
    MISMOReferenceModelIdentifier: Jr
  });
}
function L(e, t) {
  const n = t.split("/");
  let o = e;
  for (const i of n) {
    const u = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(i);
    if (!u) return o;
    const c = u[2] === void 0 ? 0 : Number(u[2]), p = o.children.filter((s) => s.name === u[1]);
    for (; p.length <= c; ) {
      const s = re(u[1]);
      o.children.push(s), p.push(s);
    }
    o = p[c];
  }
  return o;
}
function G(e, t, n) {
  n == null || n === "" || f(e, t, String(n));
}
function ts(e, t, n) {
  const o = L(e, t);
  for (const [i, u] of Object.entries(n))
    u != null && u !== "" && (o.attrs[i] = String(u));
  return o;
}
function ns(e, t = {}) {
  var Re, m, x, y, se, ge, Ce, _e, ye, Le, Ye, $e, D, $, ie, ee, oe, de, He, We, we, Fe, me, Ne, De, je, Ve, tt, nt, ot, rt, st, it, ut, lt, ct, pt, ft, Tt, at, Et, At, dt, mt, ht, It, St, Rt, gt, Nt, Ot, Pt, Ct, _t, yt, Lt, Mt, Ut, Dt, bt, wt;
  const n = et("compose", t), o = Wt({ sourceFormat: ((Re = e == null ? void 0 : e.metadata) == null ? void 0 : Re.sourceFormat) || "3.6", targetFormat: "3.6" });
  o.formType = t.formType || ((m = e == null ? void 0 : e.metadata) == null ? void 0 : m.formType) || "URAR";
  const i = es(), u = L(i, Un), c = ts(u, "PROPERTIES/PROPERTY", { ValuationUseType: "SubjectProperty" });
  if (f(c, "ADDRESS/AddressLineText", (y = (x = e == null ? void 0 : e.subject) == null ? void 0 : x.address) == null ? void 0 : y.street), f(c, "ADDRESS/AddressAdditionalLineText", (ge = (se = e == null ? void 0 : e.subject) == null ? void 0 : se.address) == null ? void 0 : ge.unit), f(c, "ADDRESS/CityName", (_e = (Ce = e == null ? void 0 : e.subject) == null ? void 0 : Ce.address) == null ? void 0 : _e.city), f(c, "ADDRESS/StateCode", (Le = (ye = e == null ? void 0 : e.subject) == null ? void 0 : ye.address) == null ? void 0 : Le.state), f(c, "ADDRESS/PostalCode", ($e = (Ye = e == null ? void 0 : e.subject) == null ? void 0 : Ye.address) == null ? void 0 : $e.zip), f(c, "ADDRESS/CountyName", ($ = (D = e == null ? void 0 : e.subject) == null ? void 0 : D.address) == null ? void 0 : $.county), f(c, "PARCEL_SUMMARY/PARCEL_SUMMARY_DETAIL/ParcelsLegalDescription", (ie = e == null ? void 0 : e.subject) == null ? void 0 : ie.legalDescription), (ee = e == null ? void 0 : e.subject) != null && ee.parcelId) {
    const l = L(c, "PARCELS/PARCEL/PARCEL_IDENTIFICATIONS/PARCEL_IDENTIFICATION");
    l.attrs.ParcelIdentificationType = "AssessorUnformattedIdentifier", f(l, "ParcelIdentifier", e.subject.parcelId);
  }
  f(c, "PROPERTY_DETAIL/PropertyType", (oe = e == null ? void 0 : e.subject) == null ? void 0 : oe.propertyType), G(c, "PROPERTY_DETAIL/PropertyUnitCount", (de = e == null ? void 0 : e.subject) == null ? void 0 : de.unitCount);
  const p = ((He = e == null ? void 0 : e.subject) == null ? void 0 : He.condo) || {};
  if ([p.projectName, p.hoaDues, p.hoaPeriod, p.unitsInProject, p.projectPhase].some(
    (l) => l != null && l !== ""
  )) {
    const l = L(c, "PROJECT/PROJECT_DETAIL");
    f(l, "ProjectName", p.projectName), G(l, "ProjectDwellingUnitCount", p.unitsInProject), G(l, "HomeownersAssociationDuesAmount", p.hoaDues), f(l, "HomeownersAssociationDuesPeriodType", p.hoaPeriod), f(l, "ProjectPhaseIdentifier", p.projectPhase);
  }
  G(c, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", (We = e == null ? void 0 : e.site) == null ? void 0 : We.areaSqFt), f(c, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningClassificationIdentifier", (we = e == null ? void 0 : e.site) == null ? void 0 : we.zoningCode), f(c, "SITE/SITE_ZONING/SITE_ZONING_DETAIL/SiteZoningComplianceType", (Fe = e == null ? void 0 : e.site) == null ? void 0 : Fe.zoningCompliance), f(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/NeighborhoodName", (me = e == null ? void 0 : e.neighborhood) == null ? void 0 : me.name), f(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyNeighborhoodLocationType", (Ne = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ne.locationType), f(c, "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/BuiltUpRangeType", (De = e == null ? void 0 : e.neighborhood) == null ? void 0 : De.builtUp), f(
    c,
    "NEIGHBORHOOD/NEIGHBORHOOD_DETAIL/PropertyValueTrendType",
    (je = e == null ? void 0 : e.neighborhood) == null ? void 0 : je.propertyValuesTrend
  );
  const r = ((Ve = e == null ? void 0 : e.neighborhood) == null ? void 0 : Ve.marketTrend) || {};
  r.months !== null && r.months !== void 0 && G(c, "MARKET/MARKET_DETAIL/MarketInventoryLookbackMonthsCount", r.months), f(c, "PROPERTY_DETAIL/OverallQualityRatingCode", (tt = e == null ? void 0 : e.improvements) == null ? void 0 : tt.overallQuality), f(c, "PROPERTY_DETAIL/OverallConditionRatingCode", (nt = e == null ? void 0 : e.improvements) == null ? void 0 : nt.overallCondition);
  const d = Array.isArray((ot = e == null ? void 0 : e.improvements) == null ? void 0 : ot.structures) ? e.improvements.structures : [];
  if (d.forEach((l, O) => {
    var Ie;
    const I = L(c, `IMPROVEMENTS/IMPROVEMENT[${O}]`), b = L(I, "PROPERTY_UNITS/PROPERTY_UNIT"), k = L(b, "PROPERTY_UNIT_DETAIL"), ue = (l == null ? void 0 : l.structureType) === "ADU";
    if (f(
      L(I, "IMPROVEMENT_DETAIL"),
      "ImprovementType",
      ue || (l == null ? void 0 : l.structureType) === "PrimaryDwelling" ? "Dwelling" : l == null ? void 0 : l.structureType
    ), f(L(I, "IMPROVEMENT_DETAIL"), "PropertyStructureBuiltYear", l == null ? void 0 : l.yearBuilt), G(b, "PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure", l == null ? void 0 : l.glaSqFt), f(k, "AccessoryDwellingUnitIndicator", String(ue)), f(k, "BedroomCount", l == null ? void 0 : l.bedrooms), f(k, "RoomCount", l == null ? void 0 : l.totalRooms), f(k, "InteriorConditionRatingCode", l == null ? void 0 : l.conditionRating), f(k, "InteriorQualityRatingCode", l == null ? void 0 : l.qualityRating), (l == null ? void 0 : l.bathrooms) !== null && (l == null ? void 0 : l.bathrooms) !== void 0 && l.bathrooms !== "") {
      const W = Math.floor(Number(l.bathrooms)), te = Number(l.bathrooms) - W >= 0.5 ? 1 : 0;
      f(k, "FullBathroomCount", String(W)), te && f(k, "HalfBathroomCount", String(te));
    }
    if (O === 0) {
      const W = ((Ie = e == null ? void 0 : e.subject) == null ? void 0 : Ie.manufactured) || {};
      if ([
        W.hudTag,
        W.serialNumber,
        W.titleNumber,
        W.foundationType
      ].some((Q) => Q != null && Q !== "")) {
        const Q = L(I, "MANUFACTURED_HOME/MANUFACTURED_HOME_DETAIL");
        f(Q, "ManufacturedHomeHUDTagIdentifier", W.hudTag), f(Q, "ManufacturedHomeSerialNumberIdentifier", W.serialNumber), f(Q, "ManufacturedHomeTitleIdentifier", W.titleNumber), f(Q, "ManufacturedHomeFoundationType", W.foundationType);
      }
    }
  }), (Array.isArray((rt = e == null ? void 0 : e.subject) == null ? void 0 : rt.rentSchedule) ? e.subject.rentSchedule : []).forEach((l, O) => {
    const I = L(
      c,
      `IMPROVEMENTS/IMPROVEMENT[0]/PROPERTY_UNITS/PROPERTY_UNIT[${O}]/PROPERTY_UNIT_DETAIL`
    );
    f(I, "UnitIdentifier", l == null ? void 0 : l.unit), G(I, "MonthlyRentAmount", l == null ? void 0 : l.monthlyRent), f(I, "LeaseTerm", l == null ? void 0 : l.leaseTerm);
  }), (((st = d[0]) == null ? void 0 : st.defects) || []).forEach((l, O) => {
    const I = L(c, `PROPERTY_DEFECT/DEFECTS/DEFECT[${O}]`), b = L(I, "DEFECT_DETAIL");
    f(b, "DefectComponentLabelType", l == null ? void 0 : l.component), f(b, "DefectItemDescription", l == null ? void 0 : l.description), f(b, "DefectItemAffectsSoundnessStructuralIntegrityIndicator", String((l == null ? void 0 : l.severity) === "Structural")), G(b, "DefectItemEstimatedCostToRepairAmount", l == null ? void 0 : l.costToRepair);
  }), ((ut = (it = e == null ? void 0 : e.assignment) == null ? void 0 : it.contract) == null ? void 0 : ut.salePrice) !== null && ((ct = (lt = e == null ? void 0 : e.assignment) == null ? void 0 : lt.contract) == null ? void 0 : ct.salePrice) !== void 0) {
    const l = L(c, "SALES_CONTRACTS/SALES_CONTRACT/SALES_CONTRACT_DETAIL");
    f(l, "SalesContractAmount", e.assignment.contract.salePrice), f(l, "SalesContractDate", e.assignment.contract.contractDate), e.assignment.contract.isArmLength !== null && e.assignment.contract.isArmLength !== void 0 && f(l, "ArmsLengthIndicator", String(e.assignment.contract.isArmLength)), e.assignment.contract.concessionAmount !== null && e.assignment.contract.concessionAmount !== void 0 && f(l, "TotalSalesConcessionAmount", e.assignment.contract.concessionAmount);
  }
  const B = Array.isArray((pt = e == null ? void 0 : e.salesComparison) == null ? void 0 : pt.comparables) ? e.salesComparison.comparables : [];
  B.forEach((l, O) => {
    var Ie, W, te, Q;
    const I = L(u, `PROPERTIES/PROPERTY[${O + 1}]`);
    I.attrs.ValuationUseType = "SalesComparable", I.attrs["xlink:label"] = `PROPERTY_SALESCOMP${O + 1}`, f(I, "ADDRESS/AddressLineText", (Ie = l == null ? void 0 : l.address) == null ? void 0 : Ie.street), f(I, "ADDRESS/CityName", (W = l == null ? void 0 : l.address) == null ? void 0 : W.city), f(I, "ADDRESS/StateCode", (te = l == null ? void 0 : l.address) == null ? void 0 : te.state), f(I, "ADDRESS/PostalCode", (Q = l == null ? void 0 : l.address) == null ? void 0 : Q.zip);
    const b = L(I, "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_DETAIL");
    if (G(
      I,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitStandardAboveGradeFinishedAreaMeasure",
      l == null ? void 0 : l.glaSqFt
    ), G(
      I,
      "PROPERTY_UNITS/PROPERTY_UNIT/PROPERTY_UNIT_AREA/UnitFinishedBelowGradeAreaMeasure",
      l == null ? void 0 : l.basementFinishedSqFt
    ), f(b, "InteriorConditionRatingCode", l == null ? void 0 : l.condition), f(b, "InteriorQualityRatingCode", l == null ? void 0 : l.quality), G(b, "BedroomCount", l == null ? void 0 : l.bedrooms), G(b, "GarageCarportCount", l == null ? void 0 : l.garageSpaces), (l == null ? void 0 : l.bathrooms) !== null && (l == null ? void 0 : l.bathrooms) !== void 0 && l.bathrooms !== "") {
      const ke = Math.floor(Number(l.bathrooms)), xe = Number(l.bathrooms) - ke >= 0.5 ? 1 : 0;
      f(b, "FullBathroomCount", String(ke)), xe && f(b, "HalfBathroomCount", String(xe));
    }
    G(
      I,
      "IMPROVEMENTS/IMPROVEMENT/IMPROVEMENT_DETAIL/PropertyStructureBuiltYear",
      l == null ? void 0 : l.yearBuilt
    ), G(I, "SITE/SITE_SIZE_LAYOUT/LotSizeAreaMeasure", l == null ? void 0 : l.lotSizeSqFt), f(I, "SITE/SITE_VIEWS/SITE_VIEW/ViewType", l == null ? void 0 : l.view);
    const k = L(I, "SALES_HISTORIES/SALES_HISTORY");
    f(k, "OwnershipTransferTransactionType", l == null ? void 0 : l.saleType), G(k, "OwnershipTransferTransactionAmount", l == null ? void 0 : l.salePrice), f(k, "OwnershipTransferDate", l == null ? void 0 : l.saleDate);
    const ue = L(I, "COMPARABLE/COMPARABLE_DETAIL");
    f(ue, "PropertyOrdinalNumber", (l == null ? void 0 : l.index) ?? O + 1), G(ue, "SalePriceNetTotalAdjustmentAmount", l == null ? void 0 : l.netAdjustment), G(ue, "AdjustedSalesPriceAmount", l == null ? void 0 : l.adjustedSalePrice), G(ue, "ProximityToSubjectDistanceLinearMeasure", l == null ? void 0 : l.proximityMiles), f(ue, "ComparableWeightType", l == null ? void 0 : l.weight), f(ue, "PropertyLocationType", l == null ? void 0 : l.location);
  });
  const P = (l, O) => {
    const I = re("PARTY");
    I.children.push(re("ROLES", {}, "", [re("ROLE", {}, "", [re("ROLE_DETAIL", {}, "", [re("PartyRoleType", {}, l)])])])), O(I), L(i, "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DEAL_SETS/DEAL_SET/DEALS/DEAL/SERVICES/SERVICE/PARTIES").children.push(I);
  };
  (ft = e == null ? void 0 : e.assignment) != null && ft.lenderName && P("Lender", (l) => {
    const O = L(l, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL");
    if (f(O, "FullName", e.assignment.lenderName), e.assignment.lenderAddress) {
      const I = L(l, "ADDRESSES/ADDRESS");
      f(I, "AddressLineText", e.assignment.lenderAddress);
    }
  }), (Tt = e == null ? void 0 : e.assignment) != null && Tt.amcName && P("ManagementCompany", (l) => {
    f(L(l, "LEGAL_ENTITY/LEGAL_ENTITY_DETAIL"), "FullName", e.assignment.amcName);
  }), ((Et = (at = e == null ? void 0 : e.assignment) == null ? void 0 : at.appraiser) != null && Et.name || (dt = (At = e == null ? void 0 : e.assignment) == null ? void 0 : At.appraiser) != null && dt.licenseId) && P("Appraiser", (l) => {
    var b, k, ue, Ie, W;
    const O = String(((b = e.assignment.appraiser) == null ? void 0 : b.name) || "").trim();
    if (O) {
      const te = O.split(/\s+/), Q = te.length > 1 ? te[0] : "", ke = te.length > 1 ? te.slice(1).join(" ") : O, xe = L(l, "INDIVIDUAL/NAME");
      f(xe, "FirstName", Q), f(xe, "LastName", ke);
    }
    const I = L(l, "ROLES/ROLE/LICENSES/LICENSE/LICENSE_DETAIL");
    if (f(I, "LicenseIdentifier", (k = e.assignment.appraiser) == null ? void 0 : k.licenseId), f(I, "LicenseIssuingAuthorityStateCode", (ue = e.assignment.appraiser) == null ? void 0 : ue.state), (Ie = e.assignment.appraiser) != null && Ie.licenseType) {
      const te = L(l, "ROLES/ROLE/APPRAISER_LICENSE");
      f(te, "AppraiserLicenseType", e.assignment.appraiser.licenseType);
    }
    (W = e.assignment.appraiser) != null && W.companyName && f(L(l, "ROLES/ROLE/APPRAISER/APPRAISER_DETAIL"), "AppraiserCompanyName", e.assignment.appraiser.companyName);
  });
  for (const l of Array.isArray((mt = e == null ? void 0 : e.assignment) == null ? void 0 : mt.borrowerNames) ? e.assignment.borrowerNames : [])
    P("Borrower", (O) => {
      f(L(O, "INDIVIDUAL/NAME"), "FullName", l);
    });
  const v = L(u, "VALUATION_REPORT");
  if (f(L(v, "VALUATION_REPORT_DETAIL"), "AppraiserFileIdentifier", (ht = e == null ? void 0 : e.metadata) == null ? void 0 : ht.appraisalId), o.formType === "URAR") {
    const l = L(v, "APPROACH_TO_VALUE/SALES_COMPARISON_APPROACH/SALES_COMPARISON_APPROACH_DETAIL");
    f(l, "SalesComparisonCommentDescription", (It = e == null ? void 0 : e.salesComparison) == null ? void 0 : It.comments), G(l, "ValueIndicatedBySalesComparisonAmount", (St = e == null ? void 0 : e.reconciliation) == null ? void 0 : St.salesComparisonValue), ((Rt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Rt.costApproachValue) !== null && ((gt = e == null ? void 0 : e.reconciliation) == null ? void 0 : gt.costApproachValue) !== void 0 && G(
      L(v, "APPROACH_TO_VALUE/COST_APPROACH/COST_APPROACH_DETAIL"),
      "ValueIndicatedByCostApproachAmount",
      e.reconciliation.costApproachValue
    ), ((Nt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Nt.incomeApproachValue) !== null && ((Ot = e == null ? void 0 : e.reconciliation) == null ? void 0 : Ot.incomeApproachValue) !== void 0 && G(
      L(v, "APPROACH_TO_VALUE/INCOME_APPROACH/INCOME_APPROACH_DETAIL"),
      "ValueIndicatedByIncomeApproachAmount",
      e.reconciliation.incomeApproachValue
    );
    const O = L(v, "VALUATION_RECONCILIATION"), I = L(O, "VALUATION_RECONCILIATION_SUMMARY/VALUATION_RECONCILIATION_SUMMARY_DETAIL");
    G(I, "OpinionOfValueAmount", (Pt = e == null ? void 0 : e.reconciliation) == null ? void 0 : Pt.indicatedValue), f(I, "AppraisalReportEffectiveDate", (Ct = e == null ? void 0 : e.metadata) == null ? void 0 : Ct.effectiveDate), f(I, "PropertyAsIsConditionRatingCode", (_t = e == null ? void 0 : e.reconciliation) == null ? void 0 : _t.asIsCondition), f(O, "VALUATION_RECONCILIATION_DETAIL/ValuationReconciliationSummaryCommentDescription", (yt = e == null ? void 0 : e.reconciliation) == null ? void 0 : yt.finalComments);
  }
  const M = Array.isArray(e == null ? void 0 : e.addenda) ? e.addenda : [];
  if (M.length) {
    const l = L(v, "VALUATION_COMMENTARIES");
    for (const O of M) {
      const I = re("VALUATION_COMMENTARY");
      l.children.push(I), f(I, "ValuationAnalysisCategoryType", (O == null ? void 0 : O.title) || "General Addendum"), f(I, "ValuationCommentText", O == null ? void 0 : O.text);
    }
  }
  f(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/SIGNATORIES/SIGNATORY/EXECUTION/EXECUTION_DETAIL/ExecutionDate",
    (Lt = e == null ? void 0 : e.metadata) == null ? void 0 : Lt.reportDate
  );
  const X = o.formType === "AppraisalUpdate" ? "ValuationUpdate" : o.formType === "CompletionReport" ? "ValuationCompletion" : "AppraisalReport";
  f(
    i,
    "DOCUMENT_SETS/DOCUMENT_SET/DOCUMENTS/DOCUMENT/DOCUMENT_CLASSIFICATION/DOCUMENT_CLASSES/DOCUMENT_CLASS/DocumentType",
    X
  );
  const q = /* @__PURE__ */ new Set(), Y = (Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : []).filter(
    (l) => {
      var O;
      return (l == null ? void 0 : l.format) === "2.6" && ((O = l.path) == null ? void 0 : O.startsWith("APPRAISAL_UPDATE@"));
    }
  );
  if (Y.length && (o.formType === "AppraisalUpdate" || o.formType === "CompletionReport")) {
    const l = o.formType === "CompletionReport", O = L(v, l ? "VALUATION_COMPLETION" : "VALUATION_UPDATE"), I = l ? L(O, "VALUATION_COMPLETION_DETAIL") : O, b = Y.find(
      (k) => l ? k.path === "APPRAISAL_UPDATE@AppraisalCompletionCertificateComment" : k.path === "APPRAISAL_UPDATE@AppraisalUpdateComment"
    );
    b != null && b.value && (f(
      I,
      l ? "AppraisalCompletionCommentText" : "AppraisalUpdateCommentDescription",
      b.value
    ), q.add(b.path)), (Mt = e == null ? void 0 : e.metadata) != null && Mt.effectiveDate && f(
      I,
      l ? "AppraisalCompletionReportEffectiveDate" : "AppraisalUpdateReportEffectiveDate",
      e.metadata.effectiveDate
    );
  }
  let ne = 0;
  const N = [];
  for (const l of Array.isArray(e == null ? void 0 : e.unmappedFields) ? e.unmappedFields : [])
    if (!(!l || !l.path)) {
      if (l.format && l.format !== "3.6" && !/^3\.[0-5]$/.test(l.format)) {
        q.has(l.path) || N.push(l);
        continue;
      }
      f(u, l.path, l.value) ? ne += 1 : tn(o, {
        sourcePath: l.path,
        reason: "Unmapped 3.6 field could not be rebuilt at its recorded path",
        value: l.value
      });
    }
  if (ne && qt(o, `Restored ${ne} unmapped source field(s) at their original paths.`), r.activeListings !== null && r.activeListings !== void 0 || r.totalSales !== null && r.totalSales !== void 0) {
    const l = L(c, "MARKET/MARKET_INVENTORIES"), O = new Set(
      Se(l, "MARKET_INVENTORY").map((I) => Z(I, "MarketInventoryType"))
    );
    if (r.activeListings !== null && r.activeListings !== void 0 && !O.has("ActiveListings")) {
      const I = re("MARKET_INVENTORY");
      l.children.push(I), f(I, "MarketInventoryType", "ActiveListings"), G(I, "MarketInventoryCount", r.activeListings), G(I, "MarketInventoryMedianDaysOnMarketCount", r.daysOnMarket);
    }
    if (r.totalSales !== null && r.totalSales !== void 0 && !O.has("TotalSales")) {
      const I = re("MARKET_INVENTORY");
      l.children.push(I), f(I, "MarketInventoryType", "TotalSales"), G(I, "MarketInventoryCount", r.totalSales), G(I, "MarketInventoryMedianPriceAmount", r.medianSalePrice);
    }
  }
  const Ae = Un.replace(/\/VALUATION_ANALYSIS$/, "");
  if (B.filter(
    (l) => (l == null ? void 0 : l.dataSource) || (l == null ? void 0 : l.verificationSource)
  ).length > 0) {
    let l = w(u, "DATA_SOURCES");
    l || (l = re("DATA_SOURCES"), u.children.unshift(l));
    const O = L(i, `${Ae}/RELATIONSHIPS`), I = (b, k, ue, Ie) => {
      if (!ue) return;
      const W = `DATA_SOURCE_Comp${k + 1}_${Ie}`, te = re("DATA_SOURCE");
      te.attrs["xlink:label"] = W, l.children.push(te), f(te, "DataSourceType", ue);
      const Q = re("RELATIONSHIP");
      Q.attrs["xlink:arcrole"] = "urn:fdc:mismo.org:2009:residential/DATA_SOURCE_IsDataSourceFor_PROPERTY", Q.attrs["xlink:from"] = W, Q.attrs["xlink:to"] = `PROPERTY_SALESCOMP${k + 1}`, O.children.push(Q);
    };
    B.forEach((b, k) => {
      I(b, k, b == null ? void 0 : b.dataSource, "DataSource"), I(b, k, b == null ? void 0 : b.verificationSource, "Verification");
    });
  }
  const R = Array.isArray(e == null ? void 0 : e.relationships) ? e.relationships : [];
  if (R.length > 0) {
    const l = L(i, `${Ae}/RELATIONSHIPS`);
    for (const O of R) {
      const I = re("RELATIONSHIP");
      I.attrs["xlink:arcrole"] = O.arcrole, I.attrs["xlink:from"] = O.from, I.attrs["xlink:to"] = O.to, l.children.push(I);
    }
  }
  if (N.length && t.spilloverToAddendum !== !1) {
    const l = eo(N);
    if (l) {
      const O = L(v, "VALUATION_COMMENTARIES"), I = re("VALUATION_COMMENTARY");
      O.children.push(I), f(I, "ValuationAnalysisCategoryType", "OtherSources"), f(I, "ValuationCommentText", l), Kn(o, {
        sourcePaths: N.map((b) => b.path),
        targetPath: "VALUATION_REPORT/VALUATION_COMMENTARIES/VALUATION_COMMENTARY",
        strategy: "addendum",
        note: `${N.length} source-format field(s) had no 3.6 data point and were appended as a commentary`
      });
    }
  } else if (N.length)
    for (const l of N)
      tn(o, {
        sourcePath: l.path,
        reason: "No 3.6 representation and spillover disabled",
        value: l.value
      });
  (Dt = (Ut = e == null ? void 0 : e.subject) == null ? void 0 : Ut.address) != null && Dt.street || Xt(o, { targetPath: "subject.address.street" }), (((bt = e == null ? void 0 : e.reconciliation) == null ? void 0 : bt.indicatedValue) === null || ((wt = e == null ? void 0 : e.reconciliation) == null ? void 0 : wt.indicatedValue) === void 0) && Xt(o, { targetPath: "reconciliation.indicatedValue", severity: "error" });
  const J = Array.isArray(t.attachments) ? t.attachments : [], a = qn(i), U = J.filter(
    (l) => (l == null ? void 0 : l.placeholder) && !a.includes(l.placeholder)
  );
  U.length && qt(
    o,
    `${U.length} attachment(s) were not embedded in the 3.6 output; UAD 3.6 delivers documents as separate files. They remain in attachments[].`
  );
  const ce = Zn(a, J);
  return Jn(o), n.info(`UAD 3.6 composed: ${o.message}`), o.combined.length && n.debug(`spilled: ${o.combined.map((l) => l.sourcePaths.join(", ")).join(" | ")}`), { xml: ce, report: o };
}
function os(e) {
  if (typeof e != "string" || e.trim() === "") return "unknown";
  const t = (/<(?!\?|!)([A-Za-z_][\w.:-]*)/.exec(e) || [])[1] || "", n = t.includes(":") ? t.slice(t.indexOf(":") + 1) : t;
  if (n === "VALUATION_RESPONSE") return "2.6";
  if (n === "MESSAGE") {
    const o = /MISMOReferenceModelIdentifier\s*=\s*"([^"]+)"/.exec(e);
    if (!o) return "3.6";
    const [i, u] = o[1].split("."), c = i === "3" ? Number(u) : NaN;
    return !Number.isInteger(c) || c < 0 || c > 6 ? "custom" : c === 6 ? "3.6" : /<(?:[\w.-]+:)?VALUATION_RESPONSE[\s>]/.test(e) ? `3.${c}` : "custom";
  }
  return "unknown";
}
function rs(e, t = {}) {
  const n = et("detect", t), o = t.sourceFormat || os(e);
  if (n.info(`format detected: ${o}`), o === "3.6" || /^3\.[0-5]$/.test(o))
    return Wr(e, { ...t, sourceFormat: o });
  if (o === "2.6") return kr(e, t);
  throw new Error(`uad.js: unsupported or unknown UAD format (${o}).`);
}
function ss(e) {
  var i, u, c;
  const t = (i = e == null ? void 0 : e.metadata) == null ? void 0 : i.formType;
  if (t && t !== "URAR") return t;
  const n = (u = e == null ? void 0 : e.subject) == null ? void 0 : u.propertyType, o = ((c = e == null ? void 0 : e.subject) == null ? void 0 : c.unitCount) ?? 0;
  return n === "Condo" ? "1073" : n === "ManufacturedHome" ? "1004C" : n === "MultiFamily" || (n === "" || n === "SingleFamily") && o > 1 ? "1025" : "1004";
}
function is(e, t = {}) {
  var u, c, p, s;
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
    const r = (c = e == null ? void 0 : e.metadata) == null ? void 0 : c.formType, d = ((p = e == null ? void 0 : e.metadata) == null ? void 0 : p.sourceFormat) === "2.6" ? r === "AppraisalUpdate" || r === "CompletionReport" ? r : "URAR" : t.formType || r || "URAR";
    return ns(e, { ...t, formType: d });
  }
  if (n === "2.6") {
    let r = t.formType || ((s = e == null ? void 0 : e.metadata) == null ? void 0 : s.formType) || "1004";
    if (r === "URAR" && (r = ss(e)), !so(r))
      throw new Error(
        `uad.js: unsupported UAD 2.6 form "${r}" (use 1004, 1073, 1025, 1004C, 1004MC or 1004D).`
      );
    return $r(e, { ...t, formType: r });
  }
  throw new Error(`uad.js: unsupported target format "${n}" (use "2.6" or "3.6").`);
}
function ps(e, t = {}) {
  const n = rs(e, t), { xml: o, report: i } = is(n.data, {
    ...t,
    report: n.report,
    attachments: n.attachments
  });
  return { xml: o, data: n.data, attachments: n.attachments, report: i };
}
export {
  qn as buildXml,
  is as composeUad,
  ps as convertUad,
  et as createLogger,
  Wt as createReport,
  uo as createUad36Record,
  ss as detectUadForm,
  os as detectUadFormat,
  Jn as finalizeReport,
  rs as parseUad,
  Gn as parseXml,
  Zn as rehydrateBase64,
  zn as stripBase64,
  jr as uad36Defaults
};
