import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import vm from 'node:vm';

const require = createRequire(import.meta.url);

// The published 0.4 browser entry registers its chunks before its main factory.
export async function nativeSeed(context, seed) {
  const factories = new Map();
  const previous = context.window.__ModuleLoader__;
  context.window.__ModuleLoader__ = {
    load({ chunk, factory }) { factories.set(chunk ? `./${chunk}` : 'main', factory); },
  };
  try {
    const path = require.resolve('@deepseek-ai/dsh-client-ui-primitives/client');
    new vm.Script(await readFile(path, 'utf8'), { filename: path }).runInContext(context);
    const modules = new Map(Object.entries(seed));
    function load(request) {
      if (!modules.has(request)) {
        assert(factories.has(request), `unexpected native seed request ${request}`);
        modules.set(request, factories.get(request)(load));
      }
      return modules.get(request);
    }
    const primitives = load('main');
    assert(primitives.IconTrashOutlineRegular, 'the official icon export must exist in the shared native seed');
    return primitives;
  } finally {
    context.window.__ModuleLoader__ = previous;
  }
}
