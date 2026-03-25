KBIDE Performance Checkpoint (2026-03-24)

Scope saved:
- Fixed dev hot-reload transport mismatch by forcing `devServer.transportMode = "ws"` in `vue.config.js`.
- Added adaptive workspace performance tiers in editor runtime.
- Added interaction freeze pipeline during drag/pan to defer heavy sync work until pointer release.
- Added pending-sync replay after interaction settles.
- Reduced expensive mutator/icon refresh work during active interaction.
- Added initial legacy auto-disabled cleanup guard to avoid repeated full-workspace scans.

Completed after checkpoint:
- Added user-facing `Performance Mode` setting toggle in Settings drawer.
- Connected runtime adaptive/freeze behavior to `setting.performanceMode` with live apply.
- Reduced block-search load in extreme workspaces (fewer results + SVG preview fallback).

## 2026-03-25 - Block Design Performance Note
- Changing only block visual style gives minimal performance gain.
- Major gain comes from structural rendering changes:
  - viewport culling / virtualization (render only visible blocks)
  - drag-time lightweight calculation + finalize on drop
  - batch/debounce preview-sync-refresh updates
  - reduce visual complexity of heavy blocks
  - split very large workspace into smaller function/pages
- Priority recommendation: do 1-3 first for biggest impact when workspace has many blocks.

