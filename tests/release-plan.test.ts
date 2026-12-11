// @vitest-environment node
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript CI script without type declarations
import { classify, plan } from "../scripts/release-plan.mjs";

const master = "refs/heads/master";
const branch = "refs/heads/feature/x";
const pr = "refs/pull/1/merge";
const sha = "a".repeat(40);
const svelte = "apps/occult-next/src/routes/+page.svelte";
const shared = "src/lib/ziwei/engine.ts";
const backend = "backend/app/main.py";
const docs = "docs/frontend/readme.md";
const test = "tests/golden/tuvi-nam-phai.json";

type Input = Parameters<typeof plan>[0];
const run = (input: Partial<Input>) =>
  plan({ event: "push", ref: master, operation: "validate", changed: [svelte], undeployed: [svelte], productionIsNewer: false, rollbackKnown: false, ...input });

describe("release plan: event matrix", () => {
  it.each([
    ["Svelte change on master", {}, true, true],
    ["shared domain change on master", { changed: [shared], undeployed: [shared] }, true, true],
    ["legacy React change on master", { changed: ["src/App.tsx"], undeployed: ["src/App.tsx"] }, true, true],
    ["backend change on master", { changed: [backend], undeployed: [backend] }, true, true],
    ["image or ingress input on master", { changed: ["deploy/nginx.conf"], undeployed: ["deploy/nginx.conf"] }, true, true],
    ["docs-only push, production current", { changed: [docs], undeployed: [docs] }, false, false],
    ["test-only push", { changed: [test], undeployed: [test] }, true, false],
    ["docs push while an earlier runtime change is undeployed", { changed: [docs], undeployed: [docs, svelte] }, true, true],
    ["unknown production revision", { changed: [docs], undeployed: null }, true, true],
    ["stale re-run behind production", { productionIsNewer: true }, true, false],
    ["pull request", { event: "pull_request", ref: pr }, true, false],
    ["docs-only pull request", { event: "pull_request", ref: pr, changed: [docs] }, false, false],
    ["pull request with unknown changes", { event: "pull_request", ref: pr, changed: null }, true, false],
    ["push to another branch", { ref: branch }, true, false],
    ["manual validate on master", { event: "workflow_dispatch" }, true, false],
    ["manual deploy on master", { event: "workflow_dispatch", operation: "deploy", changed: null, undeployed: null }, true, true],
    ["manual deploy of another branch", { event: "workflow_dispatch", operation: "deploy", ref: branch }, true, false],
  ] as const)("%s", (_name, input, checks, deploy) => {
    expect(run(input as Partial<Input>)).toMatchObject({ checks, deploy });
  });

  it("rolls back only from master to a commit on master", () => {
    const rollback = { event: "workflow_dispatch", operation: "rollback", rollbackSha: sha, rollbackKnown: true } as const;
    expect(run(rollback)).toMatchObject({ checks: false, deploy: false, operation: "rollback" });
    expect(() => run({ ...rollback, ref: branch })).toThrow(/master/);
    expect(() => run({ ...rollback, rollbackKnown: false })).toThrow(/rollback_sha/);
    expect(() => run({ ...rollback, rollbackSha: "dd17208" })).toThrow(/rollback_sha/);
  });

  it("refuses unknown events", () => {
    expect(() => run({ event: "schedule" })).toThrow(/unsupported/);
  });
});

describe("release plan: classification", () => {
  it("treats every file copied into an image as a deployment input", () => {
    const tracked = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean);
    const images = [["deploy/frontend.Dockerfile", ""], ["backend/Dockerfile", "backend/"]] as const;
    for (const [dockerfile, context] of images) {
      const sources = readFileSync(dockerfile, "utf8")
        .split("\n")
        .filter((line) => line.startsWith("COPY ") && !line.includes("--from="))
        .flatMap((line) => line.split(/\s+/).slice(1, -1));
      expect(sources.length).toBeGreaterThan(0);
      for (const source of sources) {
        const pattern = new RegExp(`^${(context + source).replace(/\./g, "\\.").replace(/\*/g, "[^/]*")}(/|$)`);
        const matches = tracked.filter((path) => pattern.test(path));
        expect(matches, `${dockerfile}: ${source}`).not.toHaveLength(0);
        expect(matches.some((path) => classify(path) === "runtime"), `${dockerfile}: ${source}`).toBe(true);
      }
    }
  });

  it("counts the AI knowledge base markdown as runtime", () => {
    for (const name of readdirSync("backend/app/kb/data/nam_phai")) {
      expect(classify(`backend/app/kb/data/nam_phai/${name}`)).toBe("runtime");
    }
  });

  it.each([
    [".dockerignore", "runtime"],
    [".github/workflows/deploy.yml", "runtime"],
    ["deployment-template/docker-compose.yml.j2", "runtime"],
    ["a-new-top-level-file.toml", "runtime"],
    ["src/lib/ziwei/engine.test.ts", "checks"],
    ["apps/occult-next/tests/e2e/shell.pw.ts", "checks"],
    ["scripts/smoke-site.mjs", "checks"],
    ["CHANGELOG.md", "docs"],
    ["docs/research/palace-overview-score-semantics.md", "docs"],
  ])("%s is %s", (path, kind) => {
    expect(classify(path)).toBe(kind);
  });
});

describe("workflow wiring", () => {
  const workflow = readFileSync(".github/workflows/deploy.yml", "utf8");

  it("has no path filters to drift from the plan", () => {
    expect(workflow).not.toMatch(/^\s+paths(-ignore)?:/m);
    expect(readdirSync(".github/workflows")).toEqual(["deploy.yml"]);
  });

  it("guards every job that can change production", () => {
    const jobs = workflow.slice(workflow.indexOf("\njobs:"));
    for (const name of ["preflight", "release", "rollback"]) {
      const block = jobs.split(/^ {2}(?=[a-z]+:\n)/m).find((part) => part.startsWith(`${name}:`));
      expect(block, name).toContain("github.ref == 'refs/heads/master'");
      expect(block, name).toContain("github.event_name != 'pull_request'");
      expect(block, name).not.toContain("always()");
    }
  });
});
