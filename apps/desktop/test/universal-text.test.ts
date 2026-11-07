import { expect, it } from 'vitest';
import { transformAsync } from '@babel/core';
import { transform } from 'esbuild';
import { universalTextPlugin } from '../src/universal-text';

const RUNTIME = '@diffusionstudio/jsx';

/** Compiles `source` as a project file and renders its default export against a host that records text. */
async function render(source: string): Promise<string[]> {
  const jsx = await transformAsync(source, {
    filename: 'fixture.jsx', babelrc: false, configFile: false,
    plugins: [[universalTextPlugin, { moduleName: RUNTIME }]],
    presets: [['babel-preset-solid', { generate: 'universal', moduleName: RUNTIME }]],
  });
  const result = await transform(jsx!.code!, { format: 'cjs' });
  const texts: string[] = [];
  const host = {
    createElement: (tag: string) => ({ tag }),
    createTextNode: (value: string) => { texts.push(value); return { value }; },
    insertNode: () => {},
    // Dynamic children arrive as accessors; a host reads them at runtime.
    insert: (_parent: unknown, value: unknown) => {
      const read = typeof value === 'function' ? (value as () => unknown)() : value;
      if (typeof read === 'string') texts.push(read);
    },
    createComponent: (component: (props: unknown) => unknown, props: unknown) => component(props),
    setProp: () => {},
  };
  const module = { exports: {} as { default: () => unknown } };
  new Function('module', 'exports', 'require', result.code)(module, module.exports, () => host);
  module.exports.default();
  return texts;
}

it('renders static JSX text as the text it says, not as HTML source', async () => {
  const texts = await render(`export default () => (
    <div>
      <span>a &lt; b &amp; c&nbsp;d &copy; {"<x>"} {\`t<\`}</span>
    </div>
  )`);
  expect(texts).toEqual(['a < b & c d © <x> t<']);
}, 15000);

it('keeps entity text that was written to be shown literally', async () => {
  const texts = await render(`export default () => <span>{"&lt;"} &amp;lt;</span>`);
  expect(texts).toEqual(['&lt; &lt;']);
}, 15000);

it('leaves dynamic text exactly as its value', async () => {
  const texts = await render(`const value = () => "&lt;b&gt;"; export default () => <span>{value()}</span>`);
  expect(texts).toEqual(['&lt;b&gt;']);
}, 15000);
