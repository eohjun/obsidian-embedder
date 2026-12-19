# Drive upload reliability

No inference model. The desktop uploader uses Drive v3 and OAuth, including
the existing sharing step. Scope and account settings are unchanged.
[files.list](https://developers.google.com/workspace/drive/api/reference/rest/v3/files/list)
can return an empty page with a continuation token. Only create after a
complete negative search. Concurrent uploads share folder resolution within
one uploader and a rejected lookup can be retried. Native Buffer encoding
avoids building a second binary string in JavaScript.

Isolated npm ci --ignore-scripts, npm run build, npm run lint and
node regression.mjs cover type checking, bundling and mocked upload flows.
Five negative cases issue only GETs. Two concurrent uploads share one
folder creation. The multipart payload matches the 8193-byte fixture.

## Build verification

2026-12-19, Node 22.22.3. Public npm registry metadata and packages only.
Direct versions are pinned. TypeScript 6.0.3 matches typescript-eslint 8.76.0
(peer range below 6.1), with bundler resolution and explicit Node 22 types.
The existing noImplicitAny and strictNullChecks checks remain enabled.
The build targets CommonJS ES2018 with Obsidian and Electron external.
No live host, credentials, external service, installation or release was tested.

## BRAT patch 1.0.16

2026-12-19. Synchronized the manifest, package and minimum app mapping.
Reinstalled the checkout from the lock with lifecycle scripts disabled.
Verified direct pins, type checking, lint, production build and offline
regressions. Root main.js matches the reviewed bundle byte for byte.
Checked the non-empty stylesheet and manifest and loaded settings with
a synthetic Obsidian host. GitHub publication is a separate step.
