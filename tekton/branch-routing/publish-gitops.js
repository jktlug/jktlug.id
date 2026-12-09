#!/usr/bin/env node

const fs = require("node:fs");
const token = fs.readFileSync("/github-auth/token", "utf8").trim();

const revision = process.env.REVISION;
const digest = process.env.IMAGE_DIGEST;
const branch = process.env.SOURCE_BRANCH;
const repository = "jktlug/jktlug.id";

async function request(url, body) {
  const response = await fetch(url, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + token,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20000)
  });

  const data = await response.json();

  if (!response.ok || data.errors)
    throw new Error(
      JSON.stringify(data.errors || data.message)
    );

  return data;
}

async function main() {
  if (!["dev", "main"].includes(branch))
    throw new Error("Invalid source branch");

  if (!/^[0-9a-f]{40}$/.test(revision))
    throw new Error("Invalid revision");

  if (!/^sha256:[0-9a-f]{64}$/.test(digest))
    throw new Error("Invalid digest");

  const environment = branch === "main" ? "prod" : "dev";
  const file = `gitops/overlays/${environment}/kustomization.yaml`;
  const repo = `https://api.github.com/repos/${repository}`;

  const head = await request(
    `${repo}/git/ref/heads/${branch}`
  );

  if (head.object.sha !== revision)
    throw new Error("Stale build: branch HEAD has changed");

  const current = await request(
    `${repo}/contents/${file}?ref=${revision}`
  );

  const content = Buffer.from(
    current.content, "base64"
  ).toString("utf8");

  const pattern =
    /^([ \t]*digest:[ \t]*)sha256:[0-9a-f]{64}[ \t]*$/gm;

  if ([...content.matchAll(pattern)].length !== 1)
    throw new Error("Expected exactly one image digest");

  const updated = content.replace(
    pattern, (_, prefix) => prefix + digest
  );

  if (content === updated) {
    console.log("Image digest already configured");
    return;
  }

  const result = await request(
    "https://api.github.com/graphql",
    {
      query: `
        mutation($input: CreateCommitOnBranchInput!) {
          createCommitOnBranch(input: $input) {
            commit { oid url }
          }
        }
      `,
      variables: {
        input: {
          branch: {
            repositoryNameWithOwner: repository,
            branchName: branch
          },
          expectedHeadOid: revision,
          message: {
            headline: `chore(gitops): deploy ${environment}`,
            body: `Source: ${revision}\nImage: ${digest}`
          },
          fileChanges: {
            additions: [{
              path: file,
              contents: Buffer.from(updated).toString("base64")
            }]
          }
        }
      }
    }
  );

  console.log(
    "Deployment commit:",
    result.data.createCommitOnBranch.commit.url
  );
}

main().catch(error => {
  console.error(error.message);
  process.exit(1);
});
