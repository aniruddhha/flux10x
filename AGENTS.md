# flux10x AI Systems — Virtual Factory

These instructions apply throughout this repository. Read them before editing. Follow the user's current instructions and any applicable higher-priority instructions. If the user requests a proposal for approval, provide text only until they approve implementation.

## Preserve the baseline

- Start with the latest user-approved repository or master ZIP. Check the working tree and preserve local changes. Never rebuild from an older standalone simulator.
- Keep every unrelated file byte-identical. Limit changes within edited files to the requested scope. Avoid incidental formatting, line-ending normalization, renames, dependency upgrades or asset regeneration.
- Preserve the existing desktop factory, branding, guided tour, station navigation and controls unless the requested change affects them. Keep the homepage uncluttered. Reveal detail on demand.
- Do not overwrite or remove CNAME, domain settings, DNS records, deployment workflows or unrelated files. Preparing a ZIP does not authorize pushing, publishing or deleting a repository.

## Mobile-first development

- For new UI, start with narrow-screen base styles and add wider layouts with min-width queries. Integrate with existing responsive rules without rewriting unaffected styles.
- Support phones, tablets and desktops in portrait and landscape. Avoid horizontal page overflow, clipping, overlapping controls and trapped scrolling. Ensure content remains usable on small screens, with safe-area insets, dynamic browser bars and zoom.
- Keep primary controls easy to tap. Aim for at least 44 × 44 CSS pixels. Support touch, mouse and keyboard. Never rely on hover alone. Keep accessible names, visible focus, Escape dismissal, focus restoration and reduced-motion support.
- Keep mobile machine details in a bottom sheet and desktop details in a side panel. Keep the capabilities grid readable in one column on narrow phones.
- Frame the machine clear of text and controls. Bound pixel ratio and rendering cost on mobile GPUs. Avoid unnecessary scene rebuilds and animation loops. Preserve a readable fallback when WebGL is unavailable.
- Label simulated data and illustrative predictions. Never present a browser simulation as live telemetry, validated machine control or a safety system.

## One repository and one deployable site

- Keep the factory entry point at index.html and the station directory in stations.js. Existing routes are robot/, vision/ and cnc/. Add future simulators in their own folders with index.html and register them in stations.js.
- Use relative links and local assets. Preserve direct opening from disk, GitHub Pages project hosting under /flux10x/ and custom-domain root hosting. Avoid hardcoded hostnames, absolute site-root paths, new CDN requirements and mandatory build steps.
- Keep shared code in assets/. Preserve vendor files and licenses unless specifically updating them. Keep simulator-specific logic isolated. Do not depend on the retired standalone robot site.

## Verify changes

- For UI or runtime changes, test relevant flows on a narrow phone, a typical phone, a tablet and a desktop. Suggested viewport sizes are 320 × 568, 390 × 844, 768 × 1024 and 1366 × 768. Include a landscape phone. Check for overflow and inspect actual rendered layouts.
- Test affected navigation, station launches and return links, controls, overlays, touch gestures and keyboard use. Check console errors and missing assets. Test relevant paths from disk, a project subpath and the domain root.
- Check WebGL and reduced-motion behavior when affected. Distinguish browser emulation from physical device testing. Report untested platforms, failures and limitations honestly.
- For documentation-only releases, verify archive integrity and unchanged runtime hashes. Do not claim fresh browser tests unless performed.

## Release process

1. Increment the latest release version. Use patch versions for fixes or documentation, minor versions for features and major versions for breaking changes. Use the latest approved artifact or tag as the baseline if older version text remains in documentation.
2. Deliver one complete flux10x-factory-vX.Y.Z.zip containing the homepage, all simulators, shared assets, licenses, documentation and this AGENTS.md at the archive root. Keep index.html directly at the root. Exclude Git metadata, secrets, local caches, temporary tests, screenshots, nested release ZIPs and node_modules.
3. Check the ZIP for corruption, duplicate paths, unsafe paths and missing files. Compare SHA-256 hashes of the extracted file contents against the baseline. Verify all unrelated files are byte-identical. Resolve unintended differences before delivery.
4. Report added, changed and removed paths, the unchanged file count, tests performed and any limitations. Include the exact versioned ZIP link. If deployment instructions are requested, stage only intended files and preserve domain configuration.
