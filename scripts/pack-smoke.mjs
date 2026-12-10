#!/usr/bin/env node
/**
 * Pack every package, install the tarballs into a throwaway consumer, import every
 * published entry point, and assert the exports resolve.
 *
 * This catches what unit tests cannot: a missing file in "files", a broken "exports"
 * map, an ESM/CJS mismatch, a .d.ts that does not resolve. It reads each tarball
 * itself as well, so a missing LICENSE/NOTICE or a manifest version that disagrees
 * with the exported VERSION fails here rather than at the registry.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, writeFileSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gunzipSync, gzipSync } from "node:zlib";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const PACKAGES = [
  "core",
  "models",
  "tools",
  "exec-quickjs",
  "exec-pyodide",
  "exec-remote",
  "react",
  "react-ui",
  "cli",
  "mcp",
  "retrieval",
  "models-gateway",
];
/** The published name: its tarball is the only one that is not scoped. */
const FACADE = "smolagents-ts";

/** Quote only what needs it, so paths with spaces survive the shell. */
function quote(value) {
  return value.includes(" ") ? '"' + value + '"' : value;
}

/**
 * Pass one already-quoted command string rather than an args array. With shell: true, passing args is
 * deprecated (Node DEP0190) because it is a command-injection surface, and it would also break if a temp
 * path contained a quote. A single string also lets Windows resolve the pnpm/npm .cmd shims with no
 * platform branch.
 */
function run(cmd, args, cwd) {
  const line = [cmd, ...args].map(quote).join(" ");
  return execFileSync(line, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    shell: true,
  });
}

/**
 * Read the members of a .tgz without a tar dependency: a gzipped tar is 512-byte headers
 * with the file's bytes between them, and npm writes the ustar prefix for long names.
 * Returns a Map of member name (npm prefixes every path with "package/") to its bytes.
 */
function readTarballMembers(tarball) {
  const buffer = gunzipSync(readFileSync(tarball));
  const members = new Map();
  let offset = 0;
  while (offset + 512 <= buffer.length) {
    const header = buffer.subarray(offset, offset + 512);
    const field = (start, end) => header.subarray(start, end).toString("utf8").replace(/\0.*$/, "");
    const name = field(0, 100);
    if (name === "") break;
    const size = parseInt(field(124, 136).trim(), 8) || 0;
    const prefix = field(345, 500);
    const contentStart = offset + 512;
    members.set(
      prefix === "" ? name : prefix + "/" + name,
      buffer.subarray(contentStart, contentStart + size),
    );
    offset = contentStart + Math.ceil(size / 512) * 512;
  }
  return members;
}

/** KiB with one decimal, for the size lines. */
function kib(bytes) {
  return (bytes / 1024).toFixed(1) + " KiB";
}

/**
 * The packed size of one entry file: the bytes the tarball carries and the gzip of those
 * bytes. The published artifact is not minified, so the gzip figure is an upper bound on
 * the design's "min+gzip" target rather than a substitute for it.
 */
function packedEntrySize(tarball, member) {
  const bytes = readTarballMembers(tarball).get("package/" + member);
  if (bytes === undefined) throw new Error("no " + member + " in the tarball");
  return { raw: bytes.length, gzip: gzipSync(bytes).length };
}

/**
 * A tarball does not carry its peers, and a package whose optional peer is absent cannot be
 * imported at all. The one peer the published entries need at import time is taken from the
 * workspace's own installed copy, so the smoke stays offline. react-dom is deliberately absent:
 * nothing imports it, and installing it would pull its scheduler dependency from the registry.
 */
function peerSpec() {
  const found = [
    join(ROOT, "packages", "react", "node_modules", "react"),
    join(ROOT, "node_modules", "react"),
  ].find((dir) => existsSync(join(dir, "package.json")));
  if (found === undefined) throw new Error("react is not installed in the workspace");
  return "react@" + pathToFileURL(found).href;
}

/**
 * Pyodide is a regular dependency of exec-pyodide and installs about 13 MiB of wasm and
 * stdlib, so the consumer resolves it from the workspace's own installed copy through a
 * "file:" spec rather than the registry, exactly as react is. The consumer import check
 * only imports each barrel, and the barrel's pyodide import is lazy, so a "file:" install
 * that leaves pyodide's own dependencies unresolved is enough for this smoke.
 */
function pyodideSpec() {
  const found = [
    join(ROOT, "packages", "exec-pyodide", "node_modules", "pyodide"),
    join(ROOT, "node_modules", "pyodide"),
  ].find((dir) => existsSync(join(dir, "package.json")));
  if (found === undefined) throw new Error("pyodide is not installed in the workspace");
  return "pyodide@" + pathToFileURL(found).href;
}

const workspace = mkdtempSync(join(tmpdir(), "smolagents-pack-smoke-"));

try {
  for (const name of [...PACKAGES, FACADE]) {
    run("pnpm", ["pack", "--pack-destination", workspace], join(ROOT, "packages", name));
  }

  const found = readdirSync(workspace).filter((f) => f.endsWith(".tgz"));
  const tarballFor = (pattern) => {
    const match = found.find((f) => pattern.test(f));
    if (!match) {
      throw new Error("no tarball matching " + pattern + "; found: " + found.join(", "));
    }
    return join(workspace, match);
  };
  const packed = [
    ...PACKAGES.map((name) => ({
      name,
      packageName: "@smolagents-ts/" + name,
      tarball: tarballFor(new RegExp("^smolagents-ts-" + name + "-\\d")),
    })),
    // A name is matched up to the version digit, so "models" never takes the models-gateway tarball.
    // The facade's tarball is "smolagents-ts-<version>.tgz": the scoped packages
    // start with the same prefix, so the version digit is what separates them.
    { name: FACADE, packageName: FACADE, tarball: tarballFor(/^smolagents-ts-\d/) },
  ];

  // What the registry would reject, the barrels cannot show: the licence files that
  // "files" promises, and a manifest whose version the code does not admit to.
  const packedVersions = {};
  for (const { name, packageName, tarball } of packed) {
    const members = readTarballMembers(tarball);
    const manifestEntry = members.get("package/package.json");
    if (manifestEntry === undefined)
      throw new Error("the " + name + " tarball carries no package/package.json");
    const manifest = JSON.parse(manifestEntry.toString("utf8"));
    if (manifest.name !== packageName) {
      throw new Error(
        "the " +
          name +
          " tarball names itself " +
          JSON.stringify(manifest.name) +
          ", expected " +
          JSON.stringify(packageName),
      );
    }
    packedVersions[packageName] = manifest.version;
    for (const file of ["LICENSE", "NOTICE"]) {
      const content = members.get("package/" + file);
      if (content === undefined) throw new Error("the " + name + " tarball carries no " + file);
      if (content.toString("utf8").trim().length === 0)
        throw new Error("the " + name + " tarball's " + file + " is empty");
    }
  }

  // The design's size target names the core entry (<10 kB min+gzip excluding zod) and the
  // facade is what a caller installs. The published entries are not minified, so record the
  // packed bytes and their gzip as the measured upper bound, next to the tarball the registry
  // receives: a number that is not printed here is not a number anyone can track.
  const coreTarball = packed.find((entry) => entry.name === "core");
  const facadeTarball = packed.find((entry) => entry.name === FACADE);
  const coreEntry = packedEntrySize(coreTarball.tarball, "dist/index.js");
  const facadeEntry = packedEntrySize(facadeTarball.tarball, "dist/index.js");
  const tarballBytes = packed.reduce((sum, entry) => sum + readFileSync(entry.tarball).length, 0);
  console.log(
    "pack-smoke sizes: " +
      packed.length +
      " tarballs " +
      kib(tarballBytes) +
      " total; core dist/index.js " +
      kib(coreEntry.raw) +
      " raw / " +
      kib(coreEntry.gzip) +
      " gzip (not minified); facade dist/index.js " +
      kib(facadeEntry.raw) +
      " raw / " +
      kib(facadeEntry.gzip) +
      " gzip (re-export barrel, not the engine)",
  );

  // A number that is printed but never bounded regresses silently. These ceilings are ratchets,
  // not the design target: the measured core entry (59.6 KiB gzip, unminified, on 2026-12-04) is
  // far past the design's "<10 kB min+gzip excluding zod" intent, which was never measured or
  // reached; decision 0047 records the correction. The 64 KiB ceiling left about 7% headroom.
  // Raised to 68 KiB on 2026-12-10 for 0.4.0: the configurable condensation policy and its
  // accounting measured 65.0 KiB gzip (+5.4 KiB), still unminified and still far past the design
  // target, so the ratchet moves with the feature and keeps ~4.6% headroom.
  const CORE_GZIP_CEILING = 68 * 1024;
  const FACADE_RAW_CEILING = 8 * 1024;
  if (coreEntry.gzip > CORE_GZIP_CEILING) {
    throw new Error(
      "the packed core entry grew to " +
        kib(coreEntry.gzip) +
        " gzip, past its " +
        kib(CORE_GZIP_CEILING) +
        " ceiling; if the growth is intended, raise the ceiling and record why",
    );
  }
  if (facadeEntry.raw > FACADE_RAW_CEILING) {
    throw new Error(
      "the packed facade entry grew to " +
        kib(facadeEntry.raw) +
        " raw, past its " +
        kib(FACADE_RAW_CEILING) +
        " ceiling; the facade is a re-export barrel, so growth means it inlined an engine",
    );
  }
  console.log(
    "pack-smoke size ratchet: core gzip " +
      kib(CORE_GZIP_CEILING) +
      ", facade raw " +
      kib(FACADE_RAW_CEILING),
  );

  // PyodideWorkerExecutor starts dist/pyodide-worker.js from beside its entry (decision 0041),
  // so a tarball without that file breaks the worker at its first step, not at import.
  const pyodideTarball = packed.find((entry) => entry.name === "exec-pyodide");
  const workerScript =
    pyodideTarball &&
    readTarballMembers(pyodideTarball.tarball).get("package/dist/pyodide-worker.js");
  if (workerScript === undefined || workerScript.toString("utf8").trim().length === 0) {
    throw new Error("the exec-pyodide tarball carries no dist/pyodide-worker.js");
  }

  writeFileSync(
    join(workspace, "package.json"),
    JSON.stringify({ name: "consumer", private: true, type: "module" }, null, 2),
  );

  run(
    "npm",
    [
      "install",
      "--no-audit",
      "--no-fund",
      ...packed.map((entry) => entry.tarball),
      peerSpec(),
      pyodideSpec(),
    ],
    workspace,
  );

  // The styled layer ships its stylesheet as plain text rather than as an imported module, so
  // "files" has to carry it into the tarball and dist/styles.css has to reach the consumer
  // intact. The token block is the theming contract, so each token name is read from the
  // installed copy rather than the workspace source.
  const stylesPath = join(
    workspace,
    "node_modules",
    "@smolagents-ts",
    "react-ui",
    "dist",
    "styles.css",
  );
  if (!existsSync(stylesPath)) {
    throw new Error("the packed react-ui carries no dist/styles.css");
  }
  const styles = readFileSync(stylesPath, "utf8");
  if (styles.trim().length === 0) {
    throw new Error("the packed react-ui dist/styles.css is empty");
  }
  for (const token of [
    "--smol-surface",
    "--smol-text",
    "--smol-accent",
    "--smol-radius",
    "--smol-gap",
  ]) {
    if (!styles.includes(token)) {
      throw new Error("the packed react-ui dist/styles.css is missing " + token);
    }
  }

  const imports = [];
  const assertions = [];
  const versionBindings = [];
  PACKAGES.forEach((name, i) => {
    imports.push("import { VERSION as v" + i + " } from '@smolagents-ts/" + name + "';");
    versionBindings.push(["@smolagents-ts/" + name, "v" + i]);
  });

  // The facade is what a caller installs, so every subpath its exports map
  // promises is imported here, through the published name rather than the
  // workspace link.
  imports.push(
    "import { VERSION as facadeVersion } from 'smolagents-ts';",
    "import * as facadeModels from 'smolagents-ts/models';",
    "import * as facadeTools from 'smolagents-ts/tools';",
    "import * as facadeQuickjs from 'smolagents-ts/exec/quickjs';",
    "import * as facadeReact from 'smolagents-ts/react';",
  );
  versionBindings.push([FACADE, "facadeVersion"]);

  // The internal packages' subpaths are entry points a consumer may import directly,
  // and they were previously untested from a packed install. Each optional vendor peer
  // is loaded lazily by its backend, so importing the subpath needs no peer installed.
  imports.push(
    "import * as mcpStdio from '@smolagents-ts/mcp/stdio';",
    "import * as execRemoteProcess from '@smolagents-ts/exec-remote/process';",
    "import * as execRemoteDocker from '@smolagents-ts/exec-remote/docker';",
    "import * as execRemoteE2b from '@smolagents-ts/exec-remote/e2b';",
  );

  // A tarball whose manifest version disagrees with the VERSION the code exports is
  // a publishable defect: a caller cannot tell which release it is running.
  assertions.push(
    "const versions = { " +
      versionBindings.map(([name, binding]) => JSON.stringify(name) + ": " + binding).join(", ") +
      " };",
    "const expectedVersions = " + JSON.stringify(packedVersions) + ";",
    "for (const [name, expected] of Object.entries(expectedVersions)) {",
    "  const actual = versions[name];",
    "  if (typeof actual !== 'string') throw new Error(name + ' exports no VERSION string');",
    "  if (actual !== expected) throw new Error(name + ' exports VERSION ' + JSON.stringify(actual) + ' but its tarball package.json says ' + JSON.stringify(expected));",
    "}",
    "for (const [name, surface] of Object.entries({ models: facadeModels, tools: facadeTools, quickjs: facadeQuickjs, react: facadeReact })) {",
    "  if (Object.keys(surface).length === 0) throw new Error('smolagents-ts/' + name + ' re-exports nothing');",
    "}",
    "for (const [name, surface] of Object.entries({ 'mcp/stdio': mcpStdio, 'exec-remote/process': execRemoteProcess, 'exec-remote/docker': execRemoteDocker, 'exec-remote/e2b': execRemoteE2b })) {",
    "  if (Object.keys(surface).length === 0) throw new Error('@smolagents-ts/' + name + ' re-exports nothing');",
    "}",
  );

  writeFileSync(
    join(workspace, "check.mjs"),
    imports.join("\n") + "\n" + assertions.join("\n") + "\nconsole.log('pack-smoke OK');\n",
  );

  const output = run("node", ["check.mjs"], workspace);
  if (!output.includes("pack-smoke OK")) {
    throw new Error("consumer check did not report OK");
  }

  // Importing a barrel is not running it. The consumer that matters is the one that
  // builds an agent out of the installed tarballs and executes a real program in the
  // real sandbox, so the smoke does what examples/node-script does, against the packed
  // artifact rather than the workspace source. This is the only check that proves the
  // published package works rather than merely resolves.
  writeFileSync(
    join(workspace, "run.mjs"),
    "import { CODE_FENCE, CodeAgent, MockModel, tool } from 'smolagents-ts';\nimport { QuickJSExecutor } from 'smolagents-ts/exec/quickjs';\nimport { z } from 'zod';\n\nconst greet = tool({\n  name: 'greet',\n  description: 'Greet one person by name.',\n  inputSchema: z.object({ name: z.string() }),\n  execute: ({ name }) => 'Hello, ' + name + '!',\n});\nconst program = \"const message = await greet({ name: \\\"world\\\" });\\nfinal_answer(message);\";\nconst model = new MockModel([\n  \"Thought: greet the caller, then answer with the greeting.\\nCode:\\n\" + CODE_FENCE + \"\\n\" + program + \"\\n\" + CODE_FENCE,\n]);\nconst executor = new QuickJSExecutor();\ntry {\n  const agent = new CodeAgent({ model, executor, tools: [greet] });\n  const result = await agent.run('Greet the world.');\n  if (result.output !== 'Hello, world!') {\n    throw new Error('the installed package returned ' + JSON.stringify(result.output));\n  }\n  console.log('pack-smoke run OK: ' + result.output);\n} finally {\n  await executor.dispose();\n}\n",
  );
  const runOutput = run("node", ["run.mjs"], workspace);
  if (!runOutput.includes("pack-smoke run OK: Hello, world!")) {
    throw new Error("the installed package did not run an agent");
  }

  // The CLI's published entry point is its bin, not its barrel, so the smoke runs the
  // installed bin once. --help exercises the parser and the usage text without a model.
  const cliDir = join(workspace, "node_modules", "@smolagents-ts", "cli");
  const cliManifest = JSON.parse(readFileSync(join(cliDir, "package.json"), "utf8"));
  const binField = cliManifest.bin;
  const binPath = typeof binField === "string" ? binField : binField?.smolagent;
  if (typeof binPath !== "string") {
    throw new Error("the packed cli manifest declares no smolagent bin");
  }
  const help = run("node", [join(cliDir, binPath), "--help"], workspace);
  if (!help.includes("Usage:")) {
    throw new Error("the installed smolagent bin did not print its usage");
  }

  // Name the run's own output in the summary: a silent check that never executed
  // looks exactly like one that passed.
  const runLine = runOutput.trim().split("\n").pop();
  console.log(
    "pack-smoke OK: " +
      packed.length +
      " tarballs packed (LICENSE/NOTICE and manifest versions checked), " +
      "installed and imported; the mcp/stdio and exec-remote/{process,docker,e2b} subpaths imported; the cli bin ran; " +
      runLine,
  );
} finally {
  rmSync(workspace, { recursive: true, force: true });
}
