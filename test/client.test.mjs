import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../client.js', import.meta.url), 'utf8');
const loaded = [];
const window = {
  __ModuleLoader__: {
    load(spec) {
      loaded.push(spec);
    },
  },
};

const React = {
  Fragment: Symbol('Fragment'),
  createElement(type, props) {
    return { type, props: Object.assign({}, props) };
  },
  useState(initial) {
    return [typeof initial === 'function' ? initial() : initial, () => {}];
  },
  useEffect() {},
  useRef() {
    return { current: null };
  },
  useCallback(fn) {
    return fn;
  },
};

const sandbox = {
  window,
  console,
  setTimeout,
  clearTimeout,
  fetch: async () => {
    throw new Error('fetch should not run during registration');
  },
  AbortController,
  URL,
};
vm.runInNewContext(source, sandbox, { filename: 'client.js' });

assert.equal(loaded.length, 1);
assert.equal(loaded[0].id, 'session-workspace-cleanup');
assert.equal(typeof loaded[0].factory, 'function');

const exportsObject = loaded[0].factory((name) => {
  if (name === 'react') return React;
  throw new Error('unexpected require: ' + name);
});

assert.deepEqual(Array.from(exportsObject.inject), ['slots', 'locale']);
assert.equal(typeof exportsObject.apply, 'function');

const registrations = [];
const locales = [];
const ctx = {
  locale: {
    register(namespace, dictionaries) {
      locales.push({ namespace, dictionaries });
    },
    bind(namespace) {
      return (key) => namespace + ':' + key;
    },
  },
  slots: {
    inject(owner, factory) {
      return factory();
    },
    register(options, render) {
      registrations.push({ options, render });
      return () => {};
    },
  },
};

exportsObject.apply(ctx);

assert.equal(locales.length, 1);
assert.equal(locales[0].namespace, 'session-workspace-cleanup');
assert.ok(locales[0].dictionaries.zh);
assert.ok(locales[0].dictionaries.en);

assert.equal(registrations.length, 2);
const sidebar = registrations.find((item) => item.options.name === 'sidebar.panellist');
const main = registrations.find((item) => item.options.name === 'main');
assert.ok(sidebar);
assert.ok(main);
assert.equal(sidebar.options.id, 'session-workspace-cleanup');
assert.equal(sidebar.options.order, 40);
assert.equal(sidebar.options.label(), 'session-workspace-cleanup:nav');
assert.equal(main.options.key, 'session-workspace-cleanup');
assert.deepEqual(Array.from(main.options.locale), Array.from('session-workspace-cleanup'));

const icon = sidebar.render();
assert.equal(icon.type.name, 'SidebarIcon');

const ownerProps = main.options.inject();
assert.equal(typeof ownerProps.t, 'function');
assert.equal(ownerProps.t('title'), 'session-workspace-cleanup:title');

const panel = main.render(ownerProps);
assert.equal(panel.type.name, 'Panel');
assert.equal(panel.props.t('title'), 'session-workspace-cleanup:title');

const tree = panel.type(panel.props);
assert.equal(tree.type, 'div');
assert.equal(tree.props.className, 'dswc-root');

console.log('client tests passed');
