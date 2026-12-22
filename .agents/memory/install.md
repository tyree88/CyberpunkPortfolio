---
name: Clean installs
description: Why to install from the lockfile before testing
---
Use `npm ci` before local checks and keep generated dependency churn out of feature changes.
**Why:** The original checked-in dependency tree includes platform-specific binaries and a Vite release rejected by the package registry. The lockfile is authoritative.
**How to apply:** Run checks against a clean install; the production workflow already does this.
