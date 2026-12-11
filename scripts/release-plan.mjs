/**
 * The single place that decides what a CI run does: which checks it needs and
 * whether it may deploy. The workflow has no path filters of its own.
 *
 * A push to master is compared with the revision production actually serves, not
 * with the previous push, so a change is not lost when a queued run is replaced
 * or an earlier release failed.
 */
import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

/** Never part of an image and never read by a check. */
const DOCS = [/^docs\//, /^[^/]+\.md$/, /^LICENSE$/, /^\.agents\//, /^\.cursor\//];

/** Needs checking, but cannot change what is deployed. */
const CHECKS_ONLY = [
  /^tests\//,
  /^research\//,
  /^scripts\//,
  /^backend\/tests\//,
  /^apps\/occult-next\/(tests|scripts)\//,
  /^apps\/occult-next\/playwright[^/]*\.config\.ts$/,
  /^(apps\/occult-next\/)?src\/(.*\/)?__tests__\//,
  /^(apps\/occult-next\/)?src\/.*\.test\.tsx?$/,
  /^src\/test\//,
  /^docker-compose[^/]*\.yml$/,
  /^knip\.json$/,
  /^\.gitignore$/,
];

/** Anything not listed above is assumed to affect the deployment. */
export function classify(path) {
  if (DOCS.some((rule) => rule.test(path))) return "docs";
  return CHECKS_ONLY.some((rule) => rule.test(path)) ? "checks" : "runtime";
}

const SHA = /^[0-9a-f]{40}$/;

/**
 * @param input.changed files changed by the pull request or push, null if unknown
 * @param input.undeployed files that differ from production, null if unknown
 * @param input.productionIsNewer production serves a descendant of this commit
 * @param input.rollbackKnown the rollback revision is a commit on master
 */
export function plan({ event, ref, operation, rollbackSha, changed, undeployed, productionIsNewer, rollbackKnown }) {
  const onMaster = ref === "refs/heads/master";
  const needsChecks = changed === null || changed.some((path) => classify(path) !== "docs");
  const validate = (checks, reason) => ({ checks, deploy: false, operation: "validate", reason });
  const deploy = (reason) => ({ checks: true, deploy: true, operation: "deploy", reason });

  if (event === "pull_request") return validate(needsChecks, "pull requests are only validated");

  if (event === "workflow_dispatch") {
    if (operation === "rollback") {
      if (!onMaster) throw new Error("rollback can only be run from master");
      if (!SHA.test(rollbackSha ?? "") || !rollbackKnown) throw new Error("rollback_sha must be the full SHA of a commit on master");
      return { checks: false, deploy: false, operation: "rollback", reason: `manual rollback to ${rollbackSha}` };
    }
    if (operation === "deploy" && onMaster) return deploy("manual deployment from master");
    return validate(true, onMaster ? "manual validation" : "only master can be deployed");
  }

  if (event !== "push") throw new Error(`unsupported event: ${event}`);
  if (!onMaster) return validate(needsChecks, "only master can be deployed");
  if (productionIsNewer) return validate(needsChecks, "production already serves a newer commit");
  if (undeployed === null) return deploy("the deployed revision is unknown");
  if (undeployed.some((path) => classify(path) === "runtime")) return deploy("production is missing runtime changes");
  return validate(needsChecks, "production already has every runtime change");
}

function git(...args) {
  try {
    return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return null;
  }
}

const exists = (revision) => SHA.test(revision ?? "") && git("cat-file", "-e", `${revision}^{commit}`) !== null;
const isAncestor = (older, newer) => git("merge-base", "--is-ancestor", older, newer) !== null;
const files = (range) => git("diff", "--name-only", "--no-renames", "-z", range)?.split("\0").filter(Boolean) ?? null;

async function deployedRevision(url) {
  try {
    const response = await fetch(`${url}/version.json`, { signal: AbortSignal.timeout(15_000) });
    const { revision } = await response.json();
    return exists(revision) ? revision : null;
  } catch {
    return null;
  }
}

async function main(env) {
  const { GITHUB_EVENT_NAME: event, GITHUB_REF: ref, GITHUB_SHA: head, PUBLIC_URL } = env;
  const base = event === "pull_request" ? env.BASE_SHA : env.BEFORE_SHA;
  const deployed = event === "push" && PUBLIC_URL ? await deployedRevision(PUBLIC_URL) : null;

  const result = plan({
    event,
    ref,
    operation: env.OPERATION || "validate",
    rollbackSha: env.ROLLBACK_SHA,
    changed: exists(base) ? files(`${base}...${head}`) : null,
    undeployed: deployed ? files(`${deployed}..${head}`) : null,
    productionIsNewer: Boolean(deployed) && deployed !== head && isAncestor(head, deployed),
    rollbackKnown: exists(env.ROLLBACK_SHA) && isAncestor(env.ROLLBACK_SHA, head),
  });

  const lines = Object.entries(result).map(([key, value]) => `${key}=${value}`);
  console.log(`${lines.join("\n")}\ndeployed=${deployed ?? "unknown"}`);
  if (env.GITHUB_OUTPUT) appendFileSync(env.GITHUB_OUTPUT, `${lines.join("\n")}\n`);
  if (env.GITHUB_STEP_SUMMARY) {
    appendFileSync(env.GITHUB_STEP_SUMMARY, `**${result.operation}**: ${result.reason}. Production: \`${deployed ?? "not read"}\`\n`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main(process.env);
