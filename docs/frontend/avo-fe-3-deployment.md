# AVO-FE-3 CI/CD and deployment

## Why new frontend work never reached production

1. `deploy.yml` path filters did not include `apps/occult-next/**`, on pull requests or on `master`.
2. A second, separate filter inside the job (`Identify deployment changes`) left it out too.
3. `workflow_dispatch` existed, but `release` only accepted `push`, so a manual run could not deploy.
4. `deploy/frontend.Dockerfile` built only the React application.
5. SvelteKit checks lived in `frontend-next.yml`, which ran on pull requests only and gated nothing.
6. A push was compared with the previous push, so a change could be lost when a queued run was replaced or an earlier release failed.

## The pipeline now

One workflow, `.github/workflows/deploy.yml`. `frontend-next.yml` is removed.

```text
plan ─┬─ test (domain, React, backend) ─┐
      ├─ next (SvelteKit, 3 browsers)   ├─ gate ─ preflight ─ release ─ verify ─ (rollback)
      └─ container (both images)        ┘
```

- `plan` runs `scripts/release-plan.mjs`, the only place that decides what runs. There are no path filters, so every pull request gets a result.
- On a push to `master`, the changes are those between the revision production **serves** (`/version.json`) and the pushed commit. If that cannot be read, it deploys.
- Anything not recognised as documentation or test tooling counts as a deployment input.
- `release` is the shared `build-push-deploy.yml` from `st-mich43l/action-library`, pinned at `f2e42aa87dff492384af3e0a7a67f184ffc7abc1` (previously `e9594acd93be`; it now uses `st-mich43l/ansible-library`).
- Runs that can change production share one concurrency group and are never cancelled while running.

| Event | Checks | Deploy |
| --- | --- | --- |
| Pull request | unless docs only | never |
| Push to `master`, runtime change not yet in production | yes | yes |
| Push to `master`, docs only, production current | no | no |
| Push to `master`, tests only | yes | no |
| Manual `validate` | yes | no |
| Manual `deploy` from `master` | yes | yes |
| Manual `deploy` from another branch | yes | no |
| Manual `rollback` from `master` | no | published images only |

The matrix is tested in `tests/release-plan.test.ts`, which also checks that every file copied into an image counts as a deployment input and that the production jobs are guarded by branch and event.

## Release

`preflight` confirms both secrets exist, records the rollback target and checks that its images are still published. `release` builds, pushes `mich43l/apexvoid-occult-{backend,frontend}:<short sha>` and `latest`, and runs the Ansible playbook. `verify` runs `scripts/smoke-site.mjs` against `https://fate.apexvoid.net` expecting the new revision, then the browser suite, and writes revision and image digests to the run summary.

**The release job rebuilds the images** from the same commit and lockfiles; the images tested in `container` are not the pushed bytes. Closing that gap needs a pre-publish hook in the shared workflow. Post-deploy verification covers it meanwhile.

The deploy recreates all three containers (`--force-recreate`), MongoDB included; its data is on a volume. Expect a short interruption. This is not a zero-downtime deployment.

## Rollback

Automatic when `release` or `verify` does not succeed: if production no longer serves the previous revision, the same playbook redeploys the previous tag with that revision's compose template, and the result is checked.

Manual: **Actions → Build & Deploy → Run workflow** on `master`, `operation=rollback`, `rollback_sha=<full SHA>`.

Before the first release, production runs images `dd17208` (commit `dd172089b3e1e3008c36838b945075a58f9b2ebf`); the old site publishes no revision, so the pipeline uses that as the baseline. Override it with the repository variable `PRODUCTION_BASELINE_SHA` if production changes before this merges.

After an automatic rollback, the next push to `master` deploys `master` again, including the change that failed. Revert or fix it first.

By hand, from an `ansible-library` checkout, if Actions is unavailable:

```bash
ansible-playbook playbooks/deploy.yml -e project=apexvoid-occult \
  -e src_base=<checkout of the target commit> -e image_tag=<short sha> --ask-vault-pass
```

## Infrastructure

No change is needed in `apexvoid-routing` or `ansible-library`, and no new hostname, certificate, port or DNS record.

## Rehearsed locally

With the routing repository's Nginx configuration (over HTTP, without its TLS block) and the real compose template: old production images → new images → old images. The MongoDB document written first survived both switches, and `smoke-site.mjs` passed through the routing Nginx. Ansible, the vault and the VPS were not exercised.
