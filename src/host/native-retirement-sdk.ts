import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';

// Production qualification is independent of the SDK under candidate test.
const productionSdkVersion = '0.2.2-rc.3';

/** Locked public npm implementation files for the candidate composition. */
export const nativeRetirementSdkSources = {
  "cordis": {
    "version": "4.2.2-alpha.3",
    "files": {
      "lib/index.js": "e1c06fb64e717b9f8969313879f4396bcbc2bc34a8279e617106f05cc4ed2a0b"
    }
  },
  "dsh-session": {
    "version": "0.4.0-alpha.1",
    "files": {
      "lib/index.js": "4fd9e351238c1493a1adbdb7f714f8094a333c8e8e57464f271e3a75b7acd0f8",
      "lib/types/index.js": "eb0e019cfc2e05f7408febb84db9670b2e313743dfe379d0fb6411d761f30dcb"
    }
  },
  "dsh-session-persistence": {
    "version": "0.4.0-alpha.1",
    "files": {
      "lib/index.js": "17120130c02cb7b9e156fc043c6551ed81856429c7595b6e119efea17c45cea4"
    }
  },
  "dsh-session-persistence-jsonl": {
    "version": "0.4.0-alpha.1",
    "files": {
      "lib/index.js": "89481085c5587d77743d58a0dc7f2fe28fa7457735d9d5900b5765254e2523f3"
    }
  },
  "dsh-session-format-catalog": {
    "version": "0.4.0-alpha.1",
    "files": {
      "lib/index.js": "73283df5e15aeeeddfc6e88572ba82cb95cafabafab309f900163a45b7cf4229",
      "lib/types/index.js": "c7d797760bf2b9bc654751f2f8cb0b8a6b98998c8d9c1e41323c71a4d5f316f2"
    }
  },
  "dsh-storage-domain": {
    "version": "0.4.0-alpha.1",
    "files": {
      "lib/index.js": "778050cc617fc1dd36e6241aa26a7deeb820a6b090e488105f8c64bf564a91b6"
    }
  },
  "dsh-storage-json": {
    "version": "0.4.0-alpha.1",
    "files": {
      "lib/index.js": "49ce49d599866b2fa77452414c9cb95dff38926bc4f6072fafb12a16f5a00f50"
    }
  },
  "dsh-workspace": {
    "version": "0.4.0-alpha.1",
    "files": {
      "lib/index.js": "a7aa19103dfc09981b0e1a1f16587393d3f3b2191822828bcd6d637247809ab1",
      "lib/types/index.js": "4febb866ba35e6e83d1aae8d21153cb3b720f1d8443453cde32a149896acb1cc"
    }
  },
  "dsh-session-query": {
    "version": "0.4.0-alpha.1",
    "files": {
      "lib/index.js": "5bd7c55d47c39dcb131d5fa0dae1f231aa4886d77b75e4e8e950857dbf81f7e2"
    }
  },
  "dsh-session-query-sqlite": {
    "version": "0.4.0-alpha.1",
    "files": {
      "lib/index.js": "30e98a557f7f60502459454e86b21c4cb97632e1be71f477337054eaf986b197"
    }
  },
  "dsh-session-projection-cache": {
    "version": "0.4.0-alpha.1",
    "files": {
      "lib/index.js": "d5b37efb821d1dde1aa5ec4082f8cd1d11f45f1ab99a0a7941e8437cd31445f9"
    }
  },
  "dsh-api-session-controller": {
    "version": "0.4.0-alpha.1",
    "files": {
      "lib/index.js": "21f09ea0038ae70ae6b148c9c26b112b66a4ed41a4a297f9748289f96874d936",
      "lib/types/index.js": "b668dd9bdb4de2ee82e2c3ac14b4c00d9a9ef91e4a7bbb6e5127267626834d0d"
    }
  },
  "dsh-session-store": {
    "files": {
      "lib/index.js": "2b8945fa340e3b22fe29b2c28d9786affc3d1a2cfef283b4affa6ca627f2e2c6"
    },
    "version": "0.4.0-alpha.1"
  },
  "dsh-session-data": {
    "files": {
      "lib/index.js": "e855af0d462880a939c00ac4d70b073e7dd3ec09da9bf535d7f89b5a341a10a0"
    },
    "version": "0.4.0-alpha.1"
  },
  "dsh-session-data-persisted": {
    "files": {
      "lib/index.js": "98a229523b89b8a2063cbfc9ef257b25bf40f11f57278191e9658753b7d99cae"
    },
    "version": "0.4.0-alpha.1"
  },
  "dsh-session-projection": {
    "files": {
      "lib/index.js": "e3c2d80136a62a098c6cf38cf78d9a4f84d8713f2bc84052fe55a2dd37ca52dc"
    },
    "version": "0.4.0-alpha.1"
  }
} as const;

/** Schema-1 resource identity, preserved across the audited runtime upgrade.
 * These are historical wire identifiers, not the installed SDK version. */
export const legacyDurableHostContract = '0.2.0-rc.2';
const legacyDurableContractFingerprint = '2618a33decce99fe8ae893245236273d10ac5536bb9dd582dddd115ef27069f3';

export async function nativeRetirementSdkFingerprint(candidateQualification?: () => boolean): Promise<string | null> {
  const root = createRequire(import.meta.url);
  const hostPath = root.resolve('@deepseek-ai/dsh/package.json');
  const version = JSON.parse(await readFile(hostPath, 'utf8')).version;
  if (version !== productionSdkVersion && !candidateQualification?.()) return null;
  if (version !== nativeRetirementSdkSources['dsh-session'].version) return null;
  const base = createRequire(hostPath);
  const runtime = createRequire(base.resolve('@deepseek-ai/dsh-base/package.json'));
  for (const [name, expected] of Object.entries(nativeRetirementSdkSources)) {
    let path: string;
    try { path = root.resolve(`@deepseek-ai/${name}/package.json`); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'MODULE_NOT_FOUND') throw error;
      try { path = runtime.resolve(`@deepseek-ai/${name}/package.json`); }
      catch (cause) { if ((cause as NodeJS.ErrnoException).code === 'MODULE_NOT_FOUND') return null; throw cause; }
    }
    const meta = JSON.parse(await readFile(path, 'utf8')) as { version?: string };
    if (meta.version !== expected.version) return null;
    for (const [file, digest] of Object.entries(expected.files)) {
      if (createHash('sha256').update(await readFile(join(dirname(path), file))).digest('hex') !== digest) return null;
    }
  }
  // Idle API lifecycle release additionally uses the returned AgentHandle and
  // the driver's phase (maintenance is publicly reported as idle). These extra
  // runtime checks do not change the existing durable resource/journal identity.
  for (const [name, expected] of Object.entries({
    'dsh-agent': 'db13e92994f14c64909089daca2339f52bd515684773d300d9a4b922ea76bcc1',
    'dsh-agent-loop': '4b558910f6f59a3549054dbcaf3575807cd256bb6d2884a8bd17be96442feb3e',
  })) {
    let path: string;
    try { path = runtime.resolve(`@deepseek-ai/${name}/package.json`); }
    catch (error) { if ((error as NodeJS.ErrnoException).code === 'MODULE_NOT_FOUND') return null; throw error; }
    if ((JSON.parse(await readFile(path, 'utf8')) as { version: string }).version !== '0.4.0-alpha.1'
      || createHash('sha256').update(await readFile(join(dirname(path), 'lib/index.js'))).digest('hex') !== expected) return null;
  }
  return legacyDurableContractFingerprint;
}
