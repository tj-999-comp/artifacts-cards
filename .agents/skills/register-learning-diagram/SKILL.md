---
name: register-learning-diagram
description: Prepare supplied learning diagram HTML and local assets for this gallery, register its metadata, and publish an authorized change to GitHub Pages hosting workflows.
---

# Register a learning diagram

Use this skill when the requester supplies a diagram and asks to add it to this repository's gallery.

## Workflow

1. Inspect all supplied HTML and related assets. Identify external dependencies, relative paths, scripts, and the diagram's existing title and subject. Preserve its educational content and visual intent.
2. Read the repository README and inspect current examples before editing. Place one diagram and its local assets in `diagrams/<lowercase-url-friendly-slug>/`, with its entry document named `index.html`.
3. Create `meta.json` with exactly the gallery fields `title`, `description`, `createdAt`, and `tags`. Use a concise, accurate description, a real `YYYY-MM-DD` creation date, and useful tags. Do not make up unknown metadata; ask the requester for missing facts that cannot be established from their instructions or supplied files. Keep tag labels as strings.
4. Adapt only what is needed for the shared gallery: keep the entry page self-contained within its folder, fix asset references, and ensure it renders at its natural size inside the gallery's sandboxed iframe. Preserve the diagram's meaning. Do not add scripts or external resources that are unnecessary to the supplied artifact.
5. Run `npm run build`. Resolve validation or build failures. Inspect the built listing and the diagram at desktop and narrow viewport sizes; verify title, description, date, tags, keyword search, tag filter, newest-first ordering, and popup open/close (button, Escape, and backdrop).
6. Review `git diff` and `git status`. Ensure only the intended diagram and required files are included. Never overwrite or discard unrelated user changes.
7. Commit and push to `main` only when the requester has authorized publication for this task. Confirm the current branch and remote before pushing. Use a descriptive commit message. If the branch is not `main`, the remote is unavailable, or the push is rejected, stop and report the exact condition; do not force push, change branches while carrying uncommitted unrelated work, or silently redirect publication.
8. After a successful push, check the Cloudflare Pages deployment associated with that commit using available authorized repository/Cloudflare access. Report the deployment state, public URL, and any failure. Do not claim deployment succeeded based only on a successful push. If no deployment access is configured, say that the status could not be verified and direct the requester to the Pages project deployments.

## Repository contract

- Source directory: `diagrams/<slug>/`
- Required files: `index.html`, `meta.json`
- Metadata shape:

  ```json
  {
    "title": "Diagram title",
    "description": "What the reader will learn",
    "createdAt": "YYYY-MM-DD",
    "tags": ["topic"]
  }
  ```

- Build: `npm run build`
- Cloudflare Pages output directory: `dist`
