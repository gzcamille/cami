/* ------------------------------------------------------------------
   engine.js : mini moteur de gabarits (remplace le moteur de Claude Design)

   Il lit le gabarit HTML standard de index.html (<template id="app-template">)
   et le rend dans <div id="app">. Trois conventions seulement :

     {{ chemin.valeur }}                 -> valeur injectée (texte ou attribut)
     <template data-if="cond"> … </template>
                                         -> contenu affiché si cond est vrai
     <template data-for="liste" data-as="p"> … </template>
                                         -> contenu répété pour chaque élément
     data-on-click="fonction"            -> écouteur de clic

   À chaque changement d'état (setState), le gabarit est recalculé et le DOM
   est mis à jour sur place : les noeuds existants sont conservés, ce qui
   garde intacts les animations, vidéos et effets branchés dessus par app.js.
------------------------------------------------------------------- */
(function () {
  'use strict';

  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var WHOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;

  function lookup(expr, scope) {
    expr = expr.trim();
    if (expr === 'true') return true;
    if (expr === 'false') return false;
    var v = scope, parts = expr.split('.');
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }
  function str(v) { return v == null || v === false ? '' : String(v); }

  /* 1) Gabarit + données -> arbre léger (vnodes) */
  function build(nodes, scope, out) {
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.nodeType === 3) {
        var t = n.nodeValue;
        out.push({ text: t.indexOf('{{') < 0 ? t : t.replace(HOLE, function (_, e) { return str(lookup(e, scope)); }) });
      } else if (n.nodeType === 1) {
        if (n.localName === 'template') {
          if (n.hasAttribute('data-if')) {
            if (lookup(n.getAttribute('data-if'), scope)) build(n.content.childNodes, scope, out);
          } else if (n.hasAttribute('data-for')) {
            var list = lookup(n.getAttribute('data-for'), scope) || [];
            var as = n.getAttribute('data-as') || 'item';
            for (var j = 0; j < list.length; j++) {
              var s = Object.create(scope);
              s[as] = list[j]; s.$index = j;
              build(n.content.childNodes, s, out);
            }
          }
        } else {
          out.push(buildEl(n, scope));
        }
      }
    }
  }
  function buildEl(n, scope) {
    var v = { tag: n.localName, ns: n.namespaceURI, attrs: {}, on: null, kids: [] };
    for (var i = 0; i < n.attributes.length; i++) {
      var a = n.attributes[i], val = a.value;
      if (a.name.indexOf('data-on-') === 0) {
        (v.on = v.on || {})[a.name.slice(8)] = lookup(val, scope);
      } else if (val.indexOf('{{') < 0) {
        v.attrs[a.name] = val;
      } else {
        var m = val.match(WHOLE), raw;
        if (m) {
          raw = lookup(m[1], scope);
          if (raw === false || raw == null) { if (a.name.indexOf('aria-') === 0) v.attrs[a.name] = String(raw); continue; }
          v.attrs[a.name] = String(raw);
        } else {
          v.attrs[a.name] = val.replace(HOLE, function (_, e) { return str(lookup(e, scope)); });
        }
      }
    }
    build(n.childNodes, scope, v.kids);
    return v;
  }

  /* 2) Arbre léger -> vrai DOM */
  function create(v) {
    if (v.text !== undefined) return (v.el = document.createTextNode(v.text));
    var el = document.createElementNS(v.ns, v.tag);
    for (var k in v.attrs) el.setAttribute(k, v.attrs[k]);
    if (v.tag === 'video' && 'muted' in v.attrs) el.muted = true;
    bind(el, v.on);
    for (var i = 0; i < v.kids.length; i++) el.appendChild(create(v.kids[i]));
    return (v.el = el);
  }
  function bind(el, on) {
    el.__h = on || {};
    if (!on) return;
    el.__bound = el.__bound || {};
    Object.keys(on).forEach(function (type) {
      if (el.__bound[type]) return;
      el.__bound[type] = 1;
      el.addEventListener(type, function (e) { var f = el.__h[type]; if (f) f(e); });
    });
  }

  /* 3) Mise à jour sur place (on ne touche que ce qui a changé) */
  function same(o, k) {
    return (o.text !== undefined && k.text !== undefined) ||
      (o.tag !== undefined && o.tag === k.tag && o.ns === k.ns);
  }
  function patch(parent, olds, news) {
    var max = Math.max(olds.length, news.length);
    for (var i = 0; i < max; i++) {
      var o = olds[i], k = news[i];
      if (!k) { if (o.el.parentNode) o.el.parentNode.removeChild(o.el); continue; }
      if (!o) { parent.appendChild(create(k)); continue; }
      if (!same(o, k)) {
        var e = create(k);
        if (o.el.parentNode) o.el.parentNode.replaceChild(e, o.el);
        else parent.appendChild(e);
        continue;
      }
      k.el = o.el;
      if (k.text !== undefined) { if (o.text !== k.text) o.el.nodeValue = k.text; continue; }
      var el = o.el, name;
      for (name in k.attrs) if (o.attrs[name] !== k.attrs[name]) el.setAttribute(name, k.attrs[name]);
      for (name in o.attrs) if (!(name in k.attrs)) el.removeAttribute(name);
      bind(el, k.on);
      patch(el, o.kids, k.kids);
    }
  }

  /* 4) Classe de base des composants (équivalent de DCLogic) */
  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (p) {
    Object.assign(this.state, typeof p === 'function' ? p(this.state) : p);
    this._render();
  };

  function mount(Component, opts) {
    var root = document.querySelector(opts.root);
    var tpl = document.querySelector(opts.template);
    var inst = new Component(opts.props || {});
    var tree = [], busy = false, again = false;
    inst._render = function () {
      if (busy) { again = true; return; }
      busy = true;
      try {
        do {
          again = false;
          var next = [];
          build(tpl.content.childNodes, inst.renderVals(), next);
          patch(root, tree, next);
          tree = next;
        } while (again);
      } finally { busy = false; }
    };
    inst._render();
    if (inst.componentDidMount) inst.componentDidMount();
    return inst;
  }

  window.DCLogic = DCLogic;
  window.DC = { mount: mount };
})();
