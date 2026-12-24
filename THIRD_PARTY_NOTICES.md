# Third-party notices

## Runtime and bundled code

The released `main.js` is built from the TypeScript sources under `src/` alone. Every dependency in `package.json` is development tooling, type definitions, test tooling, or an API supplied externally by Obsidian at runtime; none of them is bundled into the plugin.

| Dependency | Role | License |
| --- | --- | --- |
| `esbuild` | Bundles `src/` into `main.js` | MIT |
| `typescript` | Type checking | Apache-2.0 |
| `vitest` | Test runner used in the private development workspace | MIT |
| `obsidian` | Obsidian API package; external at build time | MIT |
| `@codemirror/state` | Editor API used through Obsidian; external at build time | MIT |
| `@codemirror/view` | Editor API used through Obsidian; external at build time | MIT |
| `@types/node` | Type definitions | MIT |
| `tslib` | TypeScript helper library; not imported with `importHelpers: false` | 0BSD |

## Copied source code

No source file in Writing Buddy was copied from another project.

## Vendor marks

`src/connections/providerMarks.ts` carries vendor marks so the provider list shows them without a network request. Each mark identifies the vendor a connection reaches; the trademarks remain with their owners.

- Simple Icons — CC0-1.0, no attribution required. https://github.com/simple-icons/simple-icons
- Lobe Icons (`@lobehub/icons-static-svg`) — MIT, Copyright (c) 2023 LobeHub. https://github.com/lobehub/lobe-icons

  Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

  The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

  THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Attribution obligations

The dependency licenses above remain the licenses of their respective projects.
