// 레지스트리에 아직 없는 버전일 때만 배포하고 git 태그를 남긴다.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const { name, version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
function isPublished() {
  try {
    execFileSync("npm", ["view", `${name}@${version}`, "version"], { stdio: "pipe" });
    return true;
  } catch {
    return false; // E404: 아직 없는 버전
  }
}
const published = isPublished();
if (published) {
  console.log(`${name}@${version} already on npm, skip`);
} else {
  execFileSync("npm", ["publish", "--provenance", "--access", "public"], { stdio: "inherit" });
  execFileSync("git", ["tag", `v${version}`], { stdio: "inherit" });
  execFileSync("git", ["push", "origin", `v${version}`], { stdio: "inherit" });
}
