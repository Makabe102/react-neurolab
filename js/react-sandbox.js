/**
 * React NeuroLab — Офлайн JSX-транспілятор + Міні-рушій React 19 (MiniReactEngine)
 * + 12 практичних завдань у форматі Ultralearning Blank-Page Coding!
 *
 * Підтримує у браузері та Node без жодних зовнішніх CDN:
 * - JSX-теги, фрагменти <>...</>, self-closing, пропси, {...spread}, вкладені вирази {}
 * - Хуки: useState, useReducer, useEffect (з cleanup!), useRef, useMemo, useCallback,
 *   useContext, useId, useOptimistic, useActionState, use()
 * - Живий інтерактивний DOM-рендер у браузері + Headless тестування кліків, інпутів та форм!
 */
(function () {
  /* ==================== 1. LIGHTWEIGHT JSX -> React.createElement TRANSPILER ==================== */

  function transpileJsx(code) {
    const n = code.length;
    let i = 0;

    function isIdentStart(c) {
      return Boolean(c) && /[A-Za-z_$]/.test(c);
    }
    function isIdentChar(c) {
      return Boolean(c) && /[A-Za-z0-9_$-]/.test(c);
    }

    function prevNonWsChar(str) {
      for (let k = str.length - 1; k >= 0; k--) {
        if (!/\s/.test(str[k])) return str[k];
      }
      return '';
    }

    function prevWord(str) {
      const m = str.match(/([A-Za-z_$][A-Za-z0-9_$]*)\s*$/);
      return m ? m[1] : '';
    }

    function canStartJsx(outSoFar) {
      const ch = prevNonWsChar(outSoFar);
      if (!ch) return true;
      if (['(', '[', '{', ',', ':', '?', '=', '&', '|', '!', ';', '>'].includes(ch)) return true;
      const w = prevWord(outSoFar);
      if (['return', 'case', 'yield', 'await', 'default', 'export', 'else'].includes(w)) return true;
      return false;
    }

    function skipWs() {
      while (i < n && /\s/.test(code[i])) i++;
    }

    function parseJsExprUntil(stopChar) {
      let out = '';
      let paren = 0, brace = 0, bracket = 0;
      while (i < n) {
        const ch = code[i];
        const next = code[i + 1];

        if (ch === '/' && next === '/') {
          while (i < n && code[i] !== '\n') out += code[i++];
          continue;
        }
        if (ch === '/' && next === '*') {
          out += code[i++] + code[i++];
          while (i < n && !(code[i] === '*' && code[i + 1] === '/')) out += code[i++];
          if (i < n) out += code[i++] + code[i++];
          continue;
        }
        if (ch === '"' || ch === "'") {
          const q = ch;
          out += code[i++];
          while (i < n) {
            if (code[i] === '\\') {
              out += code[i++] + (code[i++] || '');
              continue;
            }
            const c = code[i++];
            out += c;
            if (c === q) break;
          }
          continue;
        }
        if (ch === '`') {
          out += code[i++];
          let tDepth = 0;
          while (i < n) {
            if (code[i] === '\\') {
              out += code[i++] + (code[i++] || '');
              continue;
            }
            if (tDepth === 0 && code[i] === '`') {
              out += code[i++];
              break;
            }
            if (code[i] === '$' && code[i + 1] === '{') {
              tDepth++;
              out += code[i++] + code[i++];
              continue;
            }
            if (tDepth > 0 && code[i] === '{') tDepth++;
            else if (tDepth > 0 && code[i] === '}') tDepth--;
            out += code[i++];
          }
          continue;
        }

        if (paren === 0 && brace === 0 && bracket === 0 && stopChar && ch === stopChar) {
          return out;
        }

        // Nested JSX inside expression!
        if (ch === '<' && canStartJsx(out) && isJsxStartAt(i)) {
          out += parseJsxElement();
          continue;
        }

        if (ch === '(') paren++;
        else if (ch === ')') paren--;
        else if (ch === '{') brace++;
        else if (ch === '}') brace--;
        else if (ch === '[') bracket++;
        else if (ch === ']') bracket--;

        out += code[i++];
      }
      return out;
    }

    function isJsxStartAt(pos) {
      if (code[pos] !== '<') return false;
      const nxt = code[pos + 1];
      if (nxt === '>') return true; // Fragment <>
      if (!isIdentStart(nxt)) return false;
      // Look ahead to make sure it isn't `a < b` comparison:
      // JSX tag starts with `<TagName` followed by whitespace, `/`, `>`, or `.`
      let k = pos + 1;
      while (k < n && (isIdentChar(code[k]) || code[k] === '.')) k++;
      const after = code[k];
      return after === '>' || after === '/' || /\s/.test(after || '');
    }

    function parseJsxElement() {
      // Consume '<'
      i++;
      let isFragment = false;
      let tagName = '';

      if (code[i] === '>') {
        isFragment = true;
        i++;
      } else {
        const start = i;
        while (i < n && (isIdentChar(code[i]) || code[i] === '.')) i++;
        tagName = code.slice(start, i);
      }

      // Parse attributes
      const propParts = [];
      let selfClosing = false;

      if (!isFragment) {
        while (i < n) {
          skipWs();
          if (code[i] === '/' && code[i + 1] === '>') {
            selfClosing = true;
            i += 2;
            break;
          }
          if (code[i] === '>') {
            i++;
            break;
          }
          if (code[i] === '{' && code.slice(i, i + 4) === '{...') {
            i += 4;
            const spreadExpr = parseJsExprUntil('}');
            i++; // consume '}'
            propParts.push(`...(${spreadExpr})`);
            continue;
          }
          const attrStart = i;
          while (i < n && isIdentChar(code[i])) i++;
          const attrName = code.slice(attrStart, i);
          if (!attrName) {
            i++;
            continue;
          }
          skipWs();
          if (code[i] === '=') {
            i++;
            skipWs();
            if (code[i] === '"' || code[i] === "'") {
              const q = code[i++];
              let val = '';
              while (i < n && code[i] !== q) {
                if (code[i] === '\\') val += code[i++] + (code[i++] || '');
                else val += code[i++];
              }
              if (i < n) i++;
              propParts.push(`${JSON.stringify(attrName)}: ${JSON.stringify(val)}`);
            } else if (code[i] === '{') {
              i++;
              const expr = parseJsExprUntil('}');
              if (code[i] === '}') i++;
              propParts.push(`${JSON.stringify(attrName)}: (${expr})`);
            }
          } else {
            propParts.push(`${JSON.stringify(attrName)}: true`);
          }
        }
      }

      // Parse children
      const children = [];
      if (!selfClosing) {
        while (i < n) {
          // Closing tag `</...>`
          if (code[i] === '<' && code[i + 1] === '/') {
            i += 2;
            while (i < n && code[i] !== '>') i++;
            if (code[i] === '>') i++;
            break;
          }
          // Child JSX element
          if (code[i] === '<' && isJsxStartAt(i)) {
            children.push(parseJsxElement());
            continue;
          }
          // Expression `{...}`
          if (code[i] === '{') {
            i++;
            const expr = parseJsExprUntil('}').trim();
            if (code[i] === '}') i++;
            if (expr && !/^\/\*[\s\S]*\*\/$/.test(expr)) {
              children.push(`(${expr})`);
            }
            continue;
          }
          // Text node
          const tStart = i;
          while (i < n && code[i] !== '<' && code[i] !== '{') i++;
          const rawText = code.slice(tStart, i);
          const collapsed = rawText.replace(/\r?\n\s*/g, ' ');
          if (collapsed.trim().length > 0) {
            children.push(JSON.stringify(collapsed.replace(/^\s+/, rawText.startsWith(' ') ? ' ' : '').replace(/\s+$/, rawText.endsWith(' ') ? ' ' : '')));
          }
        }
      }

      const typeExpr = isFragment
        ? 'React.Fragment'
        : /^[A-Z]/.test(tagName) || tagName.includes('.')
          ? tagName
          : JSON.stringify(tagName);
      const propsExpr = propParts.length ? `{ ${propParts.join(', ')} }` : 'null';
      const args = [typeExpr, propsExpr, ...children];
      return `React.createElement(${args.join(', ')})`;
    }

    return parseJsExprUntil(null);
  }

  /* ==================== 2. MINI REACT 19 RUNTIME (VDOM + HOOKS + LIVE DOM + HEADLESS TEST) ==================== */

  function createMiniReactRuntime() {
    const Fragment = Symbol('React.Fragment');
    const hookStores = new Map(); // componentPath -> hooks[]
    const activeEffects = new Map(); // componentPath -> Map<hookIdx, { deps, cleanup }>
    const contextStack = new Map(); // ContextObj -> stack of values
    let pendingEffects = [];
    let currentPath = null;
    let currentHookIndex = 0;
    let idCounter = 0;
    let scheduleRerender = () => {};

    function createElement(type, props, ...rawChildren) {
      const children = [];
      const pushChild = (c) => {
        if (c === null || c === undefined || typeof c === 'boolean') return;
        if (Array.isArray(c)) {
          for (const item of c) pushChild(item);
        } else {
          children.push(c);
        }
      };
      for (const ch of rawChildren) pushChild(ch);
      const finalProps = Object.assign({}, props || {});
      if (children.length === 1) finalProps.children = children[0];
      else if (children.length > 1) finalProps.children = children;
      return { $$vdom: true, type, props: finalProps, children };
    }

    function createContext(defaultValue) {
      const ctx = {
        $$context: true,
        _defaultValue: defaultValue
      };
      ctx.Provider = function ContextProvider(props) {
        return createElement(ctx, props, ...(Array.isArray(props.children) ? props.children : [props.children]));
      };
      return ctx;
    }

    function getHookSlot() {
      if (!currentPath) throw new Error('Хуки можна викликати лише всередині React-компонента!');
      let list = hookStores.get(currentPath);
      if (!list) {
        list = [];
        hookStores.set(currentPath, list);
      }
      const idx = currentHookIndex++;
      return { list, idx, path: currentPath };
    }

    function depsChanged(prev, next) {
      if (!prev || !next) return true;
      if (prev.length !== next.length) return true;
      for (let i = 0; i < prev.length; i++) {
        if (!Object.is(prev[i], next[i])) return true;
      }
      return false;
    }

    function useState(initial) {
      const { list, idx } = getHookSlot();
      if (!(idx in list)) {
        const val = typeof initial === 'function' ? initial() : initial;
        const slot = { value: val };
        slot.setter = (next) => {
          const nextVal = typeof next === 'function' ? next(slot.value) : next;
          if (!Object.is(slot.value, nextVal)) {
            slot.value = nextVal;
            scheduleRerender();
          }
        };
        list[idx] = slot;
      }
      return [list[idx].value, list[idx].setter];
    }

    function useReducer(reducer, initialArg, initFn) {
      const { list, idx } = getHookSlot();
      if (!(idx in list)) {
        const val = typeof initFn === 'function' ? initFn(initialArg) : initialArg;
        const slot = { value: val, reducer };
        slot.dispatch = (action) => {
          const nextVal = slot.reducer(slot.value, action);
          if (!Object.is(slot.value, nextVal)) {
            slot.value = nextVal;
            scheduleRerender();
          }
        };
        list[idx] = slot;
      } else {
        list[idx].reducer = reducer;
      }
      return [list[idx].value, list[idx].dispatch];
    }

    function useRef(initial) {
      const { list, idx } = getHookSlot();
      if (!(idx in list)) {
        list[idx] = { current: initial };
      }
      return list[idx];
    }

    function useMemo(factory, deps) {
      const { list, idx } = getHookSlot();
      if (!(idx in list) || depsChanged(list[idx].deps, deps)) {
        list[idx] = { value: factory(), deps };
      }
      return list[idx].value;
    }

    function useCallback(fn, deps) {
      return useMemo(() => fn, deps);
    }

    function useEffect(effectFn, deps) {
      const { idx, path } = getHookSlot();
      pendingEffects.push({ path, idx, effectFn, deps });
    }

    function useContext(ctx) {
      const stack = contextStack.get(ctx);
      if (stack && stack.length > 0) return stack[stack.length - 1];
      return ctx._defaultValue;
    }

    function use(resource) {
      if (resource && resource.$$context) {
        return useContext(resource);
      }
      return resource;
    }

    function useId() {
      const { list, idx } = getHookSlot();
      if (!(idx in list)) {
        list[idx] = `:r${++idCounter}:`;
      }
      return list[idx];
    }

    function useOptimistic(passthrough, reducer) {
      const { list, idx } = getHookSlot();
      if (!(idx in list)) {
        const slot = { active: false, value: passthrough, base: passthrough };
        slot.add = (optimisticVal) => {
          slot.active = true;
          slot.value = typeof reducer === 'function' ? reducer(slot.value, optimisticVal) : optimisticVal;
          scheduleRerender();
        };
        slot.clear = () => {
          slot.active = false;
          slot.value = slot.base;
        };
        list[idx] = slot;
      }
      const slot = list[idx];
      if (!Object.is(slot.base, passthrough)) {
        slot.base = passthrough;
        slot.active = false;
        slot.value = passthrough;
      }
      return [slot.active ? slot.value : passthrough, slot.add];
    }

    function useActionState(actionFn, initialState) {
      const [state, setState] = useState(initialState);
      const [isPending, setIsPending] = useState(false);
      const actionRef = useRef(actionFn);
      actionRef.current = actionFn;
      const stateRef = useRef(state);
      stateRef.current = state;

      const formAction = useCallback((payload) => {
        setIsPending(true);
        return Promise.resolve(actionRef.current(stateRef.current, payload)).then(
          (nextState) => {
            setState(nextState);
            setIsPending(false);
            return nextState;
          },
          (err) => {
            setIsPending(false);
            throw err;
          }
        );
      }, []);

      return [state, formAction, isPending];
    }

    function memo(Component) {
      return Component;
    }

    function renderNode(vnode, path, mountedPaths) {
      if (vnode === null || vnode === undefined || typeof vnode === 'boolean') return null;
      if (typeof vnode === 'string' || typeof vnode === 'number') {
        return { kind: 'text', text: String(vnode) };
      }
      if (Array.isArray(vnode)) {
        return {
          kind: 'fragment',
          children: vnode.map((c, idx) => renderNode(c, `${path}/arr_${c && c.props && c.props.key != null ? c.props.key : idx}`, mountedPaths)).filter(Boolean)
        };
      }
      if (!vnode.$$vdom) return { kind: 'text', text: String(vnode) };

      if (vnode.type === Fragment) {
        return {
          kind: 'fragment',
          children: vnode.children.map((c, idx) => renderNode(c, `${path}/f_${c && c.props && c.props.key != null ? c.props.key : idx}`, mountedPaths)).filter(Boolean)
        };
      }

      // Context provider (supports React 19 `<Ctx value={...}>` and `<Ctx.Provider value={...}>`)
      if (vnode.type && vnode.type.$$context) {
        const ctx = vnode.type;
        let stack = contextStack.get(ctx);
        if (!stack) {
          stack = [];
          contextStack.set(ctx, stack);
        }
        stack.push(vnode.props.value);
        const renderedChildren = vnode.children
          .map((c, idx) => renderNode(c, `${path}/ctx_${c && c.props && c.props.key != null ? c.props.key : idx}`, mountedPaths))
          .filter(Boolean);
        stack.pop();
        return { kind: 'fragment', children: renderedChildren };
      }

      // Function component
      if (typeof vnode.type === 'function') {
        const compKey = vnode.props && vnode.props.key != null ? `k_${vnode.props.key}` : vnode.type.name || 'Comp';
        const compPath = `${path}/${compKey}`;
        mountedPaths.add(compPath);
        const prevPath = currentPath;
        const prevIdx = currentHookIndex;
        currentPath = compPath;
        currentHookIndex = 0;
        let output;
        try {
          output = vnode.type(vnode.props || {});
        } finally {
          currentPath = prevPath;
          currentHookIndex = prevIdx;
        }
        return renderNode(output, compPath, mountedPaths);
      }

      // Intrinsic HTML element
      const children = vnode.children
        .map((c, idx) => renderNode(c, `${path}/${vnode.type}_${c && c.props && c.props.key != null ? c.props.key : idx}`, mountedPaths))
        .filter(Boolean);

      return {
        kind: 'element',
        tag: vnode.type,
        props: vnode.props || {},
        children
      };
    }

    function flushEffects(mountedPaths) {
      // Cleanup unmounted components
      for (const [path, effMap] of activeEffects.entries()) {
        if (!mountedPaths.has(path)) {
          for (const rec of effMap.values()) {
            if (typeof rec.cleanup === 'function') rec.cleanup();
          }
          activeEffects.delete(path);
          hookStores.delete(path);
        }
      }

      const toRun = pendingEffects;
      pendingEffects = [];
      for (const item of toRun) {
        let effMap = activeEffects.get(item.path);
        if (!effMap) {
          effMap = new Map();
          activeEffects.set(item.path, effMap);
        }
        const prev = effMap.get(item.idx);
        if (!prev || item.deps === undefined || depsChanged(prev.deps, item.deps)) {
          if (prev && typeof prev.cleanup === 'function') {
            prev.cleanup();
          }
          const cleanup = item.effectFn();
          effMap.set(item.idx, { deps: item.deps, cleanup: typeof cleanup === 'function' ? cleanup : null });
        }
      }
    }

    function unmountAll() {
      for (const effMap of activeEffects.values()) {
        for (const rec of effMap.values()) {
          if (typeof rec.cleanup === 'function') rec.cleanup();
        }
      }
      activeEffects.clear();
      hookStores.clear();
      pendingEffects = [];
    }

    const React = {
      createElement,
      Fragment,
      createContext,
      useState,
      useReducer,
      useEffect,
      useLayoutEffect: useEffect,
      useRef,
      useMemo,
      useCallback,
      useContext,
      useId,
      useOptimistic,
      useActionState,
      use,
      memo
    };

    return {
      React,
      renderTree(Component, props, onRerender) {
        let isRendering = true;
        let needsRerender = false;
        scheduleRerender = () => {
          if (isRendering) {
            needsRerender = true;
          } else if (onRerender) {
            onRerender();
          }
        };

        let tree = null;
        let guard = 0;
        try {
          do {
            needsRerender = false;
            const mountedPaths = new Set();
            tree = renderNode(createElement(Component, props || {}), 'root', mountedPaths);
            flushEffects(mountedPaths);
            guard++;
          } while (needsRerender && guard < 20);
        } finally {
          isRendering = false;
        }
        return tree;
      },
      unmountAll
    };
  }

  /* ==================== 3. HEADLESS TREE QUERY & LIVE BROWSER DOM MOUNTER ==================== */

  function collectText(node) {
    if (!node) return '';
    if (node.kind === 'text') return node.text;
    return (node.children || []).map(collectText).join('');
  }

  function findAll(node, predicate, acc = []) {
    if (!node) return acc;
    if (node.kind === 'element' && predicate(node)) acc.push(node);
    for (const ch of node.children || []) findAll(ch, predicate, acc);
    return acc;
  }

  function compileUserComponent(jsxCode, exportName) {
    const rt = createMiniReactRuntime();
    const logs = [];
    const fakeConsole = {
      log: (...args) => logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ')),
      warn: (...args) => logs.push('⚠ ' + args.join(' ')),
      error: (...args) => logs.push('✕ ' + args.join(' '))
    };

    let js;
    try {
      js = transpileJsx(jsxCode);
    } catch (err) {
      return { ok: false, error: `JSX Error: ${err.message}`, logs, rt };
    }

    const hookPreamble = `const { useState, useReducer, useEffect, useLayoutEffect, useRef, useMemo, useCallback, useContext, useId, useOptimistic, useActionState, use, createContext, Fragment, memo } = React;`;
    const wrapped = `"use strict";\n${hookPreamble}\n${js}\n; return typeof ${exportName} !== 'undefined' ? ${exportName} : null;`;
    try {
      const factory = new Function('React', 'console', wrapped);
      const Component = factory(rt.React, fakeConsole);
      if (typeof Component !== 'function') {
        return { ok: false, error: `Компонент «${exportName}» не знайдено. Перевірте назву функції.`, logs, rt };
      }
      return { ok: true, Component, logs, rt, error: null };
    } catch (err) {
      return { ok: false, error: `${err.name}: ${err.message}`, logs, rt };
    }
  }

  function createHeadlessHarness(jsxCode, exportName, initialProps = {}) {
    const compiled = compileUserComponent(jsxCode, exportName);
    if (!compiled.ok) return { ok: false, error: compiled.error, logs: compiled.logs };

    let currentProps = initialProps;
    let renderCount = 0;
    let tree = null;
    let rerenderQueued = false;

    function render() {
      renderCount++;
      tree = compiled.rt.renderTree(compiled.Component, currentProps, () => {
        if (!rerenderQueued) {
          rerenderQueued = true;
          rerenderQueued = false;
          render();
        }
      });
    }

    render();

    return {
      ok: true,
      logs: compiled.logs,
      getRenderCount: () => renderCount,
      getTree: () => tree,
      text: () => collectText(tree),
      textOf: (node) => collectText(node),
      queryAll: (tag) => findAll(tree, (el) => el.tag === tag),
      query: (tag) => findAll(tree, (el) => el.tag === tag)[0] || null,
      findButtonByText: (sub) =>
        findAll(tree, (el) => el.tag === 'button' && collectText(el).toLowerCase().includes(sub.toLowerCase()))[0] || null,
      click: (el) => {
        if (!el || !el.props || typeof el.props.onClick !== 'function') return false;
        el.props.onClick({ preventDefault() {}, stopPropagation() {}, target: el.props });
        return true;
      },
      input: (el, value) => {
        if (!el || !el.props || typeof el.props.onChange !== 'function') return false;
        el.props.onChange({ target: { value, checked: Boolean(value) }, preventDefault() {} });
        return true;
      },
      submitForm: (formEl, fields = {}) => {
        if (!formEl || !formEl.props) return false;
        const fd = {
          get: (k) => (Object.prototype.hasOwnProperty.call(fields, k) ? fields[k] : null)
        };
        if (typeof formEl.props.action === 'function') {
          return formEl.props.action(fd);
        }
        if (typeof formEl.props.onSubmit === 'function') {
          formEl.props.onSubmit({ preventDefault() {}, target: formEl.props });
          return true;
        }
        return false;
      },
      rerender: (nextProps) => {
        currentProps = nextProps;
        render();
      },
      unmount: () => compiled.rt.unmountAll()
    };
  }

  function buildDomFromTree(node) {
    if (!node) return document.createTextNode('');
    if (node.kind === 'text') return document.createTextNode(node.text);
    if (node.kind === 'fragment') {
      const frag = document.createDocumentFragment();
      for (const ch of node.children) frag.appendChild(buildDomFromTree(ch));
      return frag;
    }
    const el = document.createElement(node.tag);
    const props = node.props || {};
    for (const [k, v] of Object.entries(props)) {
      if (k === 'children' || k === 'key') continue;
      if (k === 'ref' && v) {
        if (typeof v === 'function') v(el);
        else if (typeof v === 'object') v.current = el;
        continue;
      }
      if (k === 'className') {
        el.setAttribute('class', String(v || ''));
      } else if (k === 'htmlFor') {
        el.setAttribute('for', String(v || ''));
      } else if (k === 'style' && v && typeof v === 'object') {
        Object.assign(el.style, v);
      } else if (k === 'value') {
        el.value = v == null ? '' : String(v);
      } else if (k === 'checked') {
        el.checked = Boolean(v);
      } else if (k === 'disabled') {
        el.disabled = Boolean(v);
      } else if (k === 'action' && node.tag === 'form' && typeof v === 'function') {
        el.addEventListener('submit', (e) => {
          e.preventDefault();
          v(new FormData(el));
        });
      } else if (k.startsWith('on') && typeof v === 'function') {
        const evt = k.slice(2).toLowerCase();
        const domEvt = evt === 'change' && (node.tag === 'input' || node.tag === 'textarea') && props.type !== 'checkbox' ? 'input' : evt;
        el.addEventListener(domEvt, v);
      } else if (v !== false && v !== null && v !== undefined) {
        el.setAttribute(k, v === true ? '' : String(v));
      }
    }
    for (const ch of node.children || []) {
      el.appendChild(buildDomFromTree(ch));
    }
    return el;
  }

  function mountLivePreview(jsxCode, exportName, container, demoProps = {}) {
    if (!container) return { ok: false, error: 'Немає контейнера' };
    if (container._cleanupReact) {
      container._cleanupReact();
      container._cleanupReact = null;
    }
    const compiled = compileUserComponent(jsxCode, exportName);
    if (!compiled.ok) {
      container.innerHTML = `<div class="preview-err">${compiled.error}</div>`;
      return { ok: false, error: compiled.error, logs: compiled.logs };
    }

    function renderToDom() {
      // Preserve focus on active input if possible
      const activeTag = document.activeElement && container.contains(document.activeElement) ? document.activeElement.tagName : null;
      const activeIdx = activeTag ? Array.from(container.querySelectorAll(activeTag)).indexOf(document.activeElement) : -1;
      const selStart = activeTag === 'INPUT' ? document.activeElement.selectionStart : null;

      try {
        const tree = compiled.rt.renderTree(compiled.Component, demoProps, () => {
          renderToDom();
        });
        container.innerHTML = '';
        container.appendChild(buildDomFromTree(tree));

        if (activeTag && activeIdx >= 0) {
          const el = container.querySelectorAll(activeTag)[activeIdx];
          if (el && typeof el.focus === 'function') {
            el.focus();
            if (selStart != null && typeof el.setSelectionRange === 'function') {
              try { el.setSelectionRange(selStart, selStart); } catch {}
            }
          }
        }
      } catch (err) {
        container.innerHTML = `<div class="preview-err">${err.name}: ${err.message}</div>`;
      }
    }

    renderToDom();
    container._cleanupReact = () => compiled.rt.unmountAll();
    return { ok: true, error: null, logs: compiled.logs };
  }

  async function evaluateLab(lab, code) {
    const results = [];
    let firstError = null;
    for (let i = 0; i < lab.checks.length; i++) {
      try {
        const ok = await lab.checks[i].test(code, createHeadlessHarness);
        results.push(Boolean(ok));
      } catch (err) {
        results.push(false);
        if (!firstError) firstError = `${err.name}: ${err.message}`;
      }
    }
    return { results, error: firstError };
  }

  window.MiniReactEngine = {
    transpileJsx,
    createHeadlessHarness,
    mountLivePreview,
    evaluateLab
  };

  /* ==================== 4. 12 PROGRESSIVE ULTRALEARNING REACT CODING LABS ==================== */

  window.REACT_LABS = [
    {
      id: 'rl1',
      number: 1,
      phase: 'Фаза 1 · JSX і Props',
      title: 'Профільна картка студента (JSX + Props)',
      methodTag: 'Directness (Ultralearning)',
      description:
        'Створіть компонент `ProfileCard({ name, role, verified })`. Він має рендерити `<article>` із заголовком `<h3>{name}</h3>`, параграфом `<p>{role}</p>` і бейджем `<span>Верифіковано</span>`, який показується ЛИШЕ коли `verified === true`.',
      exportName: 'ProfileCard',
      demoProps: { name: 'Олена Коваль', role: 'Frontend Developer', verified: true },
      starterCode: `function ProfileCard({ name, role, verified }) {
  // Поверніть <article> з <h3>, <p> та умовним <span>Верифіковано</span>
  return (
    <article className="demo-card">
      <h3>Ім’я</h3>
    </article>
  );
}`,
      hints: [
        'Використайте деструктуризацію пропсів `{ name, role, verified }` і виведіть їх через `{name}` та `{role}`.',
        'Для умовного бейджа напишіть `{verified && <span className="demo-badge">Верифіковано</span>}`.'
      ],
      solution: `function ProfileCard({ name, role, verified }) {
  return (
    <article className="demo-card">
      <h3>{name}</h3>
      <p>{role}</p>
      {verified && <span className="demo-badge">Верифіковано</span>}
    </article>
  );
}`,
      checks: [
        {
          label: 'Рендерить передані name у <h3> та role у <p>',
          test: (code, mount) => {
            const h = mount(code, 'ProfileCard', { name: 'Максим', role: 'React Dev', verified: true });
            return h.ok && h.query('h3') && h.text().includes('Максим') && h.text().includes('React Dev');
          }
        },
        {
          label: 'Показує бейдж «Верифіковано» коли verified: true',
          test: (code, mount) => {
            const h = mount(code, 'ProfileCard', { name: 'А', role: 'B', verified: true });
            return h.ok && h.text().includes('Верифіковано');
          }
        },
        {
          label: 'Приховує бейдж, коли verified: false',
          test: (code, mount) => {
            const h = mount(code, 'ProfileCard', { name: 'А', role: 'B', verified: false });
            return h.ok && !h.text().includes('Верифіковано');
          }
        }
      ]
    },
    {
      id: 'rl2',
      number: 2,
      phase: 'Фаза 1 · useState & Batching',
      title: 'Лічильник із пакетним +3 (Functional Updater)',
      methodTag: 'Active Recall (Make It Stick)',
      description:
        'Створіть компонент `BatchCounter`, який зберігає `count` (початкове 0) через `useState`, показує поточне число в `<strong>{count}</strong>` та має 3 кнопки: «+1», «+3» (використовуйте функціональне оновлення `setCount(c => c + 1)` тричі або `c => c + 3`) і «Скинути» (ставить 0).',
      exportName: 'BatchCounter',
      demoProps: {},
      starterCode: `function BatchCounter() {
  const [count, setCount] = useState(0);
  return (
    <div className="demo-card">
      <p>Рахунок: <strong>{count}</strong></p>
      <div className="demo-row">
        <button onClick={() => {}}>+1</button>
        <button onClick={() => {}}>+3</button>
        <button onClick={() => {}}>Скинути</button>
      </div>
    </div>
  );
}`,
      hints: [
        'Для кнопки +3 викличте `setCount(c => c + 1)` тричі поспіль — переконайтеся, що функціональне оновлення коректно додає 3!',
        'Для «Скинути» викличте `setCount(0)`.'
      ],
      solution: `function BatchCounter() {
  const [count, setCount] = useState(0);
  function addThree() {
    setCount((c) => c + 1);
    setCount((c) => c + 1);
    setCount((c) => c + 1);
  }
  return (
    <div className="demo-card">
      <p>Рахунок: <strong>{count}</strong></p>
      <div className="demo-row">
        <button onClick={() => setCount((c) => c + 1)}>+1</button>
        <button onClick={addThree}>+3</button>
        <button onClick={() => setCount(0)}>Скинути</button>
      </div>
    </div>
  );
}`,
      checks: [
        {
          label: 'Початковий стан дорівнює 0',
          test: (code, mount) => {
            const h = mount(code, 'BatchCounter');
            return h.ok && h.query('strong') && h.textOf(h.query('strong')).trim() === '0';
          }
        },
        {
          label: 'Кнопка «+1» додає 1, а «+3» додає рівно 3 за один клік',
          test: (code, mount) => {
            const h = mount(code, 'BatchCounter');
            if (!h.ok) return false;
            h.click(h.findButtonByText('+1'));
            if (h.textOf(h.query('strong')).trim() !== '1') return false;
            h.click(h.findButtonByText('+3'));
            return h.textOf(h.query('strong')).trim() === '4';
          }
        },
        {
          label: 'Кнопка «Скинути» повертає лічильник до 0',
          test: (code, mount) => {
            const h = mount(code, 'BatchCounter');
            if (!h.ok) return false;
            h.click(h.findButtonByText('+3'));
            if (h.textOf(h.query('strong')).trim() !== '3') return false;
            h.click(h.findButtonByText('Скинути'));
            return h.textOf(h.query('strong')).trim() === '0';
          }
        }
      ]
    },
    {
      id: 'rl3',
      number: 3,
      phase: 'Фаза 2 · Імутабельність і Keys',
      title: 'Список задач без мутації (Add + Toggle + Delete)',
      methodTag: 'Blank-Page Coding',
      description:
        'Створіть компонент `MiniTodo` із початковим масивом `[{ id: 1, text: "Вивчити JSX", done: false }]`. Додайте керований `<input>` + кнопку «Додати» (додає нову задачу і очищає інпут, ігноруючи порожній текст), клік по тексту задачі або кнопці «Готово» перемикає `done`, а кнопка «×» видаляє задачу імутабельно через `.filter()`.',
      exportName: 'MiniTodo',
      demoProps: {},
      starterCode: `function MiniTodo() {
  const [items, setItems] = useState([{ id: 1, text: 'Вивчити JSX', done: false }]);
  const [draft, setDraft] = useState('');

  return (
    <div className="demo-card">
      <div className="demo-row">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Нова задача..." />
        <button onClick={() => {}}>Додати</button>
      </div>
      <ul className="demo-list">
        {items.map((item) => (
          <li key={item.id}>{item.text}</li>
        ))}
      </ul>
    </div>
  );
}`,
      hints: [
        'Додавання: `if (!draft.trim()) return; setItems(prev => [...prev, { id: Date.now(), text: draft.trim(), done: false }]); setDraft("");`.',
        'Видалення: `setItems(prev => prev.filter(x => x.id !== id))` — переконайтеся, що в <li> є `key={item.id}` та кнопка «×».'
      ],
      solution: `function MiniTodo() {
  const [items, setItems] = useState([{ id: 1, text: 'Вивчити JSX', done: false }]);
  const [draft, setDraft] = useState('');

  function add() {
    const clean = draft.trim();
    if (!clean) return;
    setItems((prev) => [...prev, { id: Date.now() + prev.length, text: clean, done: false }]);
    setDraft('');
  }

  function remove(id) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div className="demo-card">
      <div className="demo-row">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Нова задача..." />
        <button onClick={add}>Додати</button>
      </div>
      <ul className="demo-list">
        {items.map((item) => (
          <li key={item.id}>
            <span>{item.text}</span>
            <button onClick={() => remove(item.id)}>×</button>
          </li>
        ))}
      </ul>
    </div>
  );
}`,
      checks: [
        {
          label: 'Додає нову задачу імутабельно (без .push) і очищає інпут',
          test: (code, mount) => {
            if (/\.push\s*\(/.test(code)) return false;
            const h = mount(code, 'MiniTodo');
            if (!h.ok) return false;
            h.input(h.query('input'), 'Опанувати хуки');
            h.click(h.findButtonByText('Додати'));
            return h.queryAll('li').length === 2 && h.text().includes('Опанувати хуки') && h.query('input').props.value === '';
          }
        },
        {
          label: 'Ігнорує порожній ввід із пробілами',
          test: (code, mount) => {
            const h = mount(code, 'MiniTodo');
            if (!h.ok) return false;
            h.input(h.query('input'), '   ');
            h.click(h.findButtonByText('Додати'));
            return h.queryAll('li').length === 1;
          }
        },
        {
          label: 'Кнопка «×» видаляє відповідну задачу зі списку',
          test: (code, mount) => {
            const h = mount(code, 'MiniTodo');
            if (!h.ok) return false;
            h.click(h.findButtonByText('×'));
            return h.queryAll('li').length === 0;
          }
        }
      ]
    },
    {
      id: 'rl4',
      number: 4,
      phase: 'Фаза 2 · Derived State',
      title: 'Живий пошук без зайвого useState (Derived State)',
      methodTag: 'Elaborative Practice',
      description:
        'Компонент `HookFilter({ hooks })` приймає масив рядків `hooks`. Зберігайте у `useState` ТІЛЬКИ рядок пошуку `query`. Відфільтрований список `visible` обчислюйте напряму під час рендера (регістронезалежно). Якщо нічого не знайдено — покажіть `<p>Нічого не знайдено</p>`.',
      exportName: 'HookFilter',
      demoProps: { hooks: ['useState', 'useEffect', 'useRef', 'useOptimistic', 'useActionState'] },
      starterCode: `function HookFilter({ hooks }) {
  const [query, setQuery] = useState('');
  // Обчисліть visible без створення другого useState!
  const visible = hooks;

  return (
    <div className="demo-card">
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Пошук хука..." />
      <ul className="demo-list">
        {visible.map((h) => <li key={h}>{h}</li>)}
      </ul>
    </div>
  );
}`,
      hints: [
        'Обчисліть `const visible = hooks.filter(h => h.toLowerCase().includes(query.trim().toLowerCase()));`.',
        'Додайте умовний рендер `{visible.length === 0 ? <p>Нічого не знайдено</p> : <ul>...</ul>}`.'
      ],
      solution: `function HookFilter({ hooks }) {
  const [query, setQuery] = useState('');
  const visible = hooks.filter((h) =>
    h.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="demo-card">
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Пошук хука..."
      />
      {visible.length === 0 ? (
        <p>Нічого не знайдено</p>
      ) : (
        <ul className="demo-list">
          {visible.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      )}
    </div>
  );
}`,
      checks: [
        {
          label: 'Використовує лише 1 useState (для query) — без зайвого derived state',
          test: (code) => (code.match(/useState\s*\(/g) || []).length === 1
        },
        {
          label: 'Регістронезалежно фільтрує список при вводі в інпут',
          test: (code, mount) => {
            const h = mount(code, 'HookFilter', { hooks: ['useState', 'useEffect', 'useOptimistic'] });
            if (!h.ok) return false;
            h.input(h.query('input'), 'OPT');
            return h.queryAll('li').length === 1 && h.text().includes('useOptimistic');
          }
        },
        {
          label: 'Показує «Нічого не знайдено», коли збігів немає',
          test: (code, mount) => {
            const h = mount(code, 'HookFilter', { hooks: ['useState', 'useRef'] });
            if (!h.ok) return false;
            h.input(h.query('input'), 'xyz999');
            return h.queryAll('li').length === 0 && h.text().includes('Нічого не знайдено');
          }
        }
      ]
    },
    {
      id: 'rl5',
      number: 5,
      phase: 'Фаза 2 · Lifting State Up',
      title: 'Акордеон із єдиним активним пунктом (Lifting State)',
      methodTag: 'Chunking',
      description:
        'Компонент `Accordion({ items })` приймає масив `[{ id, title, content }]`. Піднятий стан `openId` у батьку гарантує, що одночасно відкрита максимум одна секція. Клік по заголовку відкриває секцію (а повторний клік по відкритій — закриває її, ставлячи `null`).',
      exportName: 'Accordion',
      demoProps: {
        items: [
          { id: 'a', title: 'Що таке JSX?', content: 'Синтаксис, що компілюється у React.createElement.' },
          { id: 'b', title: 'Що таке State?', content: 'Незмінний знімок даних компонента між рендерами.' }
        ]
      },
      starterCode: `function Accordion({ items }) {
  const [openId, setOpenId] = useState(null);

  return (
    <div className="demo-card">
      {items.map((item) => (
        <div key={item.id}>
          <button onClick={() => {}}>{item.title}</button>
        </div>
      ))}
    </div>
  );
}`,
      hints: [
        'При кліку викликайте `setOpenId(prev => prev === item.id ? null : item.id)`.',
        'Рендерьте контент лише коли `openId === item.id`: `{openId === item.id && <p>{item.content}</p>}`.'
      ],
      solution: `function Accordion({ items }) {
  const [openId, setOpenId] = useState(null);

  return (
    <div className="demo-card">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="demo-acc-item">
            <button onClick={() => setOpenId((prev) => (prev === item.id ? null : item.id))}>
              {item.title}
            </button>
            {isOpen && <p>{item.content}</p>}
          </div>
        );
      })}
    </div>
  );
}`,
      checks: [
        {
          label: 'Спочатку всі секції згорнуті',
          test: (code, mount) => {
            const h = mount(code, 'Accordion', {
              items: [
                { id: '1', title: 'Перша', content: 'Контент 1' },
                { id: '2', title: 'Друга', content: 'Контент 2' }
              ]
            });
            return h.ok && !h.text().includes('Контент 1') && !h.text().includes('Контент 2');
          }
        },
        {
          label: 'Відкриття другої секції автоматично закриває першу',
          test: (code, mount) => {
            const h = mount(code, 'Accordion', {
              items: [
                { id: '1', title: 'Перша', content: 'Контент 1' },
                { id: '2', title: 'Друга', content: 'Контент 2' }
              ]
            });
            if (!h.ok) return false;
            h.click(h.findButtonByText('Перша'));
            if (!h.text().includes('Контент 1')) return false;
            h.click(h.findButtonByText('Друга'));
            return !h.text().includes('Контент 1') && h.text().includes('Контент 2');
          }
        },
        {
          label: 'Повторний клік по відкритій секції закриває її',
          test: (code, mount) => {
            const h = mount(code, 'Accordion', {
              items: [{ id: '1', title: 'Перша', content: 'Контент 1' }]
            });
            if (!h.ok) return false;
            h.click(h.findButtonByText('Перша'));
            h.click(h.findButtonByText('Перша'));
            return !h.text().includes('Контент 1');
          }
        }
      ]
    },
    {
      id: 'rl6',
      number: 6,
      phase: 'Фаза 3 · useEffect + Cleanup',
      title: 'Підписка на канал із правильним Cleanup',
      methodTag: 'Палац пам’яті: Кран на кухні',
      description:
        'Компонент `ChannelListener({ channel, subscribe })` викликає `subscribe(channel, (msg) => setLastMsg(msg))` всередині `useEffect` із залежністю `[channel]`. Функція `subscribe` повертає `unsubscribe`, яку ОБОВ’ЯЗКОВО треба повернути як cleanup-функцію з `useEffect`! Покажіть `<p>{lastMsg}</p>`.',
      exportName: 'ChannelListener',
      demoProps: {
        channel: 'react-19',
        subscribe: (ch, cb) => {
          cb(`Підключено до #${ch}`);
          return () => {};
        }
      },
      starterCode: `function ChannelListener({ channel, subscribe }) {
  const [lastMsg, setLastMsg] = useState('Очікування...');

  // Підключіть useEffect із [channel] та поверніть функцію відписки (cleanup)

  return (
    <div className="demo-card">
      <strong>#{channel}</strong>
      <p>{lastMsg}</p>
    </div>
  );
}`,
      hints: [
        'Усередині `useEffect(() => { const unsub = subscribe(channel, setLastMsg); return () => unsub(); }, [channel]);`.',
        'Перевірте, що при зміні `channel` спочатку викликається старий `unsub`, а при `unmount` — поточний.'
      ],
      solution: `function ChannelListener({ channel, subscribe }) {
  const [lastMsg, setLastMsg] = useState('Очікування...');

  useEffect(() => {
    const unsub = subscribe(channel, (msg) => setLastMsg(msg));
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [channel]);

  return (
    <div className="demo-card">
      <strong>#{channel}</strong>
      <p>{lastMsg}</p>
    </div>
  );
}`,
      checks: [
        {
          label: 'Підписується на канал через useEffect і оновлює повідомлення',
          test: (code, mount) => {
            let emit = null;
            const subscribe = (ch, cb) => {
              emit = cb;
              cb('ready:' + ch);
              return () => {};
            };
            const h = mount(code, 'ChannelListener', { channel: 'hooks', subscribe });
            if (!h.ok || !h.text().includes('ready:hooks')) return false;
            emit('new-msg');
            return h.text().includes('new-msg');
          }
        },
        {
          label: 'Викликає cleanup-відписку при зміні channel і при розмонтуванні',
          test: (code, mount) => {
            const log = [];
            const subscribe = (ch) => {
              log.push('sub:' + ch);
              return () => log.push('unsub:' + ch);
            };
            const h = mount(code, 'ChannelListener', { channel: 'a', subscribe });
            if (!h.ok) return false;
            h.rerender({ channel: 'b', subscribe });
            h.unmount();
            return log.join(',') === 'sub:a,unsub:a,sub:b,unsub:b';
          }
        }
      ]
    },
    {
      id: 'rl7',
      number: 7,
      phase: 'Фаза 3 · useRef',
      title: 'Трекер кліків із useRef без зайвих ре-рендерів',
      methodTag: 'Палац пам’яті: Блокнот без дзвіночка',
      description:
        'Створіть `SecretClicks`, який використовує `useRef(0)` для таємного підрахунку кліків по кнопці «Таємний клік» (БЕЗ запуску ре-рендера!), а кнопка «Показати» копіює `clicksRef.current` у `useState(0)` і виводить `<strong>Показано: {shown}</strong>`.',
      exportName: 'SecretClicks',
      demoProps: {},
      starterCode: `function SecretClicks() {
  const clicksRef = useRef(0);
  const [shown, setShown] = useState(0);

  return (
    <div className="demo-card">
      <strong>Показано: {shown}</strong>
      <div className="demo-row">
        <button onClick={() => {}}>Таємний клік</button>
        <button onClick={() => {}}>Показати</button>
      </div>
    </div>
  );
}`,
      hints: [
        'Кнопка «Таємний клік»: `clicksRef.current += 1` — це НЕ викликає ре-рендер!',
        'Кнопка «Показати»: `setShown(clicksRef.current)`.'
      ],
      solution: `function SecretClicks() {
  const clicksRef = useRef(0);
  const [shown, setShown] = useState(0);

  return (
    <div className="demo-card">
      <strong>Показано: {shown}</strong>
      <div className="demo-row">
        <button onClick={() => { clicksRef.current += 1; }}>Таємний клік</button>
        <button onClick={() => setShown(clicksRef.current)}>Показати</button>
      </div>
    </div>
  );
}`,
      checks: [
        {
          label: 'Клік по «Таємний клік» НЕ викликає зайвих ре-рендерів',
          test: (code, mount) => {
            const h = mount(code, 'SecretClicks');
            if (!h.ok) return false;
            const before = h.getRenderCount();
            h.click(h.findButtonByText('Таємний'));
            h.click(h.findButtonByText('Таємний'));
            h.click(h.findButtonByText('Таємний'));
            return h.getRenderCount() === before && h.text().includes('Показано: 0');
          }
        },
        {
          label: 'Кнопка «Показати» відображає накопичену в ref кількість кліків',
          test: (code, mount) => {
            const h = mount(code, 'SecretClicks');
            if (!h.ok) return false;
            h.click(h.findButtonByText('Таємний'));
            h.click(h.findButtonByText('Таємний'));
            h.click(h.findButtonByText('Показати'));
            return h.text().includes('Показано: 2');
          }
        }
      ]
    },
    {
      id: 'rl8',
      number: 8,
      phase: 'Фаза 4 · useReducer',
      title: 'Міні-кошик на useReducer (dispatch команд)',
      methodTag: 'Палац пам’яті: Конвеєр у Майстерні',
      description:
        'Напишіть чисту функцію `cartReducer(state, action)` (дії `ADD` збільшує `qty` на 1 і `total` на `action.price`, `RESET` обнуляє `{ qty: 0, total: 0 }`) і компонент `MiniCart`, що використовує `useReducer` із кнопками «Додати курс (200)» та «Очистити». Виведіть `Товарів: {state.qty} · Сума: {state.total}`.',
      exportName: 'MiniCart',
      demoProps: {},
      starterCode: `function cartReducer(state, action) {
  // Обробіть action.type === 'ADD' та 'RESET' імутабельно
  return state;
}

function MiniCart() {
  const [state, dispatch] = useReducer(cartReducer, { qty: 0, total: 0 });
  return (
    <div className="demo-card">
      <p>Товарів: {state.qty} · Сума: {state.total}</p>
      <div className="demo-row">
        <button onClick={() => dispatch({ type: 'ADD', price: 200 })}>Додати курс (200)</button>
        <button onClick={() => dispatch({ type: 'RESET' })}>Очистити</button>
      </div>
    </div>
  );
}`,
      hints: [
        'У `case "ADD"`: поверніть `{ qty: state.qty + 1, total: state.total + action.price }`.',
        'У `case "RESET"`: поверніть `{ qty: 0, total: 0 }`.'
      ],
      solution: `function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD':
      return { qty: state.qty + 1, total: state.total + action.price };
    case 'RESET':
      return { qty: 0, total: 0 };
    default:
      return state;
  }
}

function MiniCart() {
  const [state, dispatch] = useReducer(cartReducer, { qty: 0, total: 0 });
  return (
    <div className="demo-card">
      <p>Товарів: {state.qty} · Сума: {state.total}</p>
      <div className="demo-row">
        <button onClick={() => dispatch({ type: 'ADD', price: 200 })}>Додати курс (200)</button>
        <button onClick={() => dispatch({ type: 'RESET' })}>Очистити</button>
      </div>
    </div>
  );
}`,
      checks: [
        {
          label: 'Використовує useReducer без прямої мутації state',
          test: (code) => /useReducer\s*\(/.test(code) && !/state\.qty\s*\+=|state\.qty\+\+/.test(code)
        },
        {
          label: 'Додає товари та рахує суму коректно',
          test: (code, mount) => {
            const h = mount(code, 'MiniCart');
            if (!h.ok) return false;
            h.click(h.findButtonByText('Додати'));
            h.click(h.findButtonByText('Додати'));
            return h.text().includes('Товарів: 2') && h.text().includes('Сума: 400');
          }
        },
        {
          label: 'Кнопка «Очистити» скидає стан до { qty: 0, total: 0 }',
          test: (code, mount) => {
            const h = mount(code, 'MiniCart');
            if (!h.ok) return false;
            h.click(h.findButtonByText('Додати'));
            h.click(h.findButtonByText('Очистити'));
            return h.text().includes('Товарів: 0') && h.text().includes('Сума: 0');
          }
        }
      ]
    },
    {
      id: 'rl9',
      number: 9,
      phase: 'Фаза 4 · Context API (React 19)',
      title: 'Перемикач теми через React 19 Context',
      methodTag: 'Палац пам’яті: Wi-Fi Роутер',
      description:
        'Створіть `const ThemeCtx = createContext("light")`. У батьківському компоненті `ThemeApp` зберігайте `theme` (`"light"` / `"dark"`), передавайте його через `<ThemeCtx value={theme}>` (синтаксис React 19!) та рендерьте дочірній `<ThemeLabel />` (без пропсів!), який читає тему через `useContext(ThemeCtx)` або `use(ThemeCtx)` і показує `Тема: {theme}`.',
      exportName: 'ThemeApp',
      demoProps: {},
      starterCode: `const ThemeCtx = createContext('light');

function ThemeLabel() {
  // Прочитайте тему з ThemeCtx через useContext або use()
  return <p>Тема: ...</p>;
}

function ThemeApp() {
  const [theme, setTheme] = useState('light');
  return (
    <div className="demo-card">
      <ThemeLabel />
      <button onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}>
        Змінити тему
      </button>
    </div>
  );
}`,
      hints: [
        'Огорніть `<ThemeLabel />` у `<ThemeCtx value={theme}><ThemeLabel /></ThemeCtx>` (або `<ThemeCtx.Provider value={theme}>`).',
        'У `ThemeLabel` викличте `const theme = useContext(ThemeCtx);` (або React 19 `use(ThemeCtx)`).'
      ],
      solution: `const ThemeCtx = createContext('light');

function ThemeLabel() {
  const theme = use(ThemeCtx);
  return <p>Тема: {theme}</p>;
}

function ThemeApp() {
  const [theme, setTheme] = useState('light');
  return (
    <ThemeCtx value={theme}>
      <div className="demo-card">
        <ThemeLabel />
        <button onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}>
          Змінити тему
        </button>
      </div>
    </ThemeCtx>
  );
}`,
      checks: [
        {
          label: 'Використовує createContext і useContext / use() без передачі пропсів у ThemeLabel',
          test: (code) => /createContext\s*\(/.test(code) && /use(?:Context)?\s*\(\s*ThemeCtx\s*\)/.test(code) && !/<ThemeLabel\s+theme=/.test(code)
        },
        {
          label: 'Кнопка перемикає тему між light і dark, і ThemeLabel миттєво оновлюється',
          test: (code, mount) => {
            const h = mount(code, 'ThemeApp');
            if (!h.ok || !h.text().includes('Тема: light')) return false;
            h.click(h.findButtonByText('Змінити'));
            if (!h.text().includes('Тема: dark')) return false;
            h.click(h.findButtonByText('Змінити'));
            return h.text().includes('Тема: light');
          }
        }
      ]
    },
    {
      id: 'rl10',
      number: 10,
      phase: 'Фаза 5 · Custom Hooks',
      title: 'Власний хук useToggle з ізольованим станом',
      methodTag: 'Deliberate Practice (Peak)',
      description:
        'Напишіть Custom Hook `useToggle(initial = false)`, який повертає `[value, toggle]`. Використайте його двічі в компоненті `ToggleDemo`: для кнопки «Wi-Fi: Увімк/Вимк» і для кнопки «Звук: Увімк/Вимк», щоб переконатися, що обидва виклики мають повністю незалежний стан.',
      exportName: 'ToggleDemo',
      demoProps: {},
      starterCode: `function useToggle(initial = false) {
  // Поверніть [value, toggle]
  return [false, () => {}];
}

function ToggleDemo() {
  const [wifi, toggleWifi] = useToggle(true);
  const [sound, toggleSound] = useToggle(false);
  return (
    <div className="demo-card demo-row">
      <button onClick={toggleWifi}>Wi-Fi: {wifi ? 'Увімк' : 'Вимк'}</button>
      <button onClick={toggleSound}>Звук: {sound ? 'Увімк' : 'Вимк'}</button>
    </div>
  );
}`,
      hints: [
        'У `useToggle`: `const [on, setOn] = useState(initial); const toggle = useCallback(() => setOn(v => !v), []); return [on, toggle];`.'
      ],
      solution: `function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => setOn((v) => !v), []);
  return [on, toggle];
}

function ToggleDemo() {
  const [wifi, toggleWifi] = useToggle(true);
  const [sound, toggleSound] = useToggle(false);
  return (
    <div className="demo-card demo-row">
      <button onClick={toggleWifi}>Wi-Fi: {wifi ? 'Увімк' : 'Вимк'}</button>
      <button onClick={toggleSound}>Звук: {sound ? 'Увімк' : 'Вимк'}</button>
    </div>
  );
}`,
      checks: [
        {
          label: 'Оголошено Custom Hook useToggle, що викликає useState',
          test: (code) => /function\s+useToggle\b[\s\S]*useState\s*\(/.test(code)
        },
        {
          label: 'Обидва виклики useToggle працюють із повністю ізольованим станом',
          test: (code, mount) => {
            const h = mount(code, 'ToggleDemo');
            if (!h.ok) return false;
            if (!h.text().includes('Wi-Fi: Увімк') || !h.text().includes('Звук: Вимк')) return false;
            h.click(h.findButtonByText('Звук'));
            return h.text().includes('Wi-Fi: Увімк') && h.text().includes('Звук: Увімк');
          }
        }
      ]
    },
    {
      id: 'rl11',
      number: 11,
      phase: 'Фаза 5 · Мемоізація та чистота',
      title: 'Мемоізована статистика з useMemo (без мутації масиву)',
      methodTag: 'Mental Model: Purity',
      description:
        'Компонент `Leaderboard({ scores })` приймає масив `[{ id, name, pts }]`. Обчисліть відсортований за спаданням `pts` масив `ranked` усередині `useMemo(..., [scores])` БЕЗ мутації вхідного пропса `scores` (спочатку зробіть копію `[...scores].sort(...)`) і додайте кнопку перемикання теми/лічильника, яка не перезапускає сортування.',
      exportName: 'Leaderboard',
      demoProps: {
        scores: [
          { id: 1, name: 'Ігор', pts: 60 },
          { id: 2, name: 'Анна', pts: 95 },
          { id: 3, name: 'Олег', pts: 80 }
        ]
      },
      starterCode: `function Leaderboard({ scores }) {
  const [highlight, setHighlight] = useState(false);
  // Використайте useMemo та імутабельне сортування [...scores].sort(...)
  const ranked = scores;

  return (
    <div className="demo-card">
      <button onClick={() => setHighlight((v) => !v)}>
        Підсвітка: {highlight ? 'Так' : 'Ні'}
      </button>
      <ol className="demo-list">
        {ranked.map((s) => (
          <li key={s.id}>{s.name} — {s.pts}</li>
        ))}
      </ol>
    </div>
  );
}`,
      hints: [
        'Огорніть сортування: `const ranked = useMemo(() => [...scores].sort((a, b) => b.pts - a.pts), [scores]);`.'
      ],
      solution: `function Leaderboard({ scores }) {
  const [highlight, setHighlight] = useState(false);
  const ranked = useMemo(
    () => [...scores].sort((a, b) => b.pts - a.pts),
    [scores]
  );

  return (
    <div className="demo-card">
      <button onClick={() => setHighlight((v) => !v)}>
        Підсвітка: {highlight ? 'Так' : 'Ні'}
      </button>
      <ol className="demo-list">
        {ranked.map((s) => (
          <li key={s.id}>{s.name} — {s.pts}</li>
        ))}
      </ol>
    </div>
  );
}`,
      checks: [
        {
          label: 'Використовує useMemo із залежністю [scores]',
          test: (code) => /useMemo\s*\([\s\S]*\[\s*scores\s*\]\s*\)/.test(code)
        },
        {
          label: 'Сортує за спаданням pts і НЕ мутує вхідний проп scores',
          test: (code, mount) => {
            const orig = [
              { id: 1, name: 'А', pts: 40 },
              { id: 2, name: 'Б', pts: 100 },
              { id: 3, name: 'В', pts: 70 }
            ];
            const h = mount(code, 'Leaderboard', { scores: orig });
            if (!h.ok) return false;
            const items = h.queryAll('li').map((li) => li.children.map((c) => c.text || '').join(''));
            return orig[0].pts === 40 && items[0].includes('Б') && items[1].includes('В') && items[2].includes('А');
          }
        }
      ]
    },
    {
      id: 'rl12',
      number: 12,
      phase: 'Фаза 6 · React 19 Pro',
      title: 'React 19 Форма на useActionState + <form action={...}>',
      methodTag: 'React 19 Mastery',
      description:
        'Створіть компонент `FeedbackForm({ submitFn })` у стилі React 19: використайте `const [status, formAction, isPending] = useActionState(async (_prev, formData) => { ... }, "")`. Прочитайте `formData.get("note")`: якщо порожній — поверніть `"Введіть повідомлення"`, інакше викличте `await submitFn(note)` і поверніть `"Надіслано: " + note`. Прив’яжіть `<form action={formAction}>` та відобразіть `<p>{status}</p>`.',
      exportName: 'FeedbackForm',
      demoProps: {
        submitFn: async (note) => note
      },
      starterCode: `function FeedbackForm({ submitFn }) {
  const [status, formAction, isPending] = useActionState(
    async (_prev, formData) => {
      // Перевірте formData.get('note') та викличте await submitFn(note)
      return '';
    },
    ''
  );

  return (
    <form action={formAction} className="demo-card">
      <div className="demo-row">
        <input name="note" placeholder="Ваш відгук про React 19..." />
        <button type="submit" disabled={isPending}>
          {isPending ? 'Надсилання...' : 'Надіслати'}
        </button>
      </div>
      {status && <p>{status}</p>}
    </form>
  );
}`,
      hints: [
        'Отримайте текст: `const note = String(formData.get("note") || "").trim();`.',
        'Якщо `!note` — поверніть `"Введіть повідомлення"`; інакше `await submitFn(note); return "Надіслано: " + note;`.'
      ],
      solution: `function FeedbackForm({ submitFn }) {
  const [status, formAction, isPending] = useActionState(
    async (_prev, formData) => {
      const note = String(formData.get('note') || '').trim();
      if (!note) return 'Введіть повідомлення';
      await submitFn(note);
      return 'Надіслано: ' + note;
    },
    ''
  );

  return (
    <form action={formAction} className="demo-card">
      <div className="demo-row">
        <input name="note" placeholder="Ваш відгук про React 19..." />
        <button type="submit" disabled={isPending}>
          {isPending ? 'Надсилання...' : 'Надіслати'}
        </button>
      </div>
      {status && <p>{status}</p>}
    </form>
  );
}`,
      checks: [
        {
          label: 'Використовує React 19 хук useActionState та <form action={...}>',
          test: (code) => /useActionState\s*\(/.test(code) && /<form[^>]*action=\{/.test(code)
        },
        {
          label: 'Повертає «Введіть повідомлення» для порожньої форми',
          test: async (code, mount) => {
            const h = mount(code, 'FeedbackForm', { submitFn: async () => {} });
            if (!h.ok) return false;
            await h.submitForm(h.query('form'), { note: '   ' });
            return h.text().includes('Введіть повідомлення');
          }
        },
        {
          label: 'Викликає async submitFn і відображає «Надіслано: ...»',
          test: async (code, mount) => {
            let received = null;
            const h = mount(code, 'FeedbackForm', {
              submitFn: async (txt) => { received = txt; }
            });
            if (!h.ok) return false;
            await h.submitForm(h.query('form'), { note: 'React 19 супер!' });
            return received === 'React 19 супер!' && h.text().includes('Надіслано: React 19 супер!');
          }
        }
      ]
    }
  ];
})();
