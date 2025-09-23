# Azure Artifacts (ADO) ➜ GitHub Consumer Demo

This repo demonstrates **consuming a private npm package hosted on Azure DevOps Artifacts** (ADO) from an app whose **code lives in GitHub**. It's designed for isolation tools like **Devin**: you pass registry credentials at machine setup, and the VM can only pull from **your** ADO registry.

> **Demo Note**: This is a test change to verify repository access and PR creation workflow.y.

The demo is intentionally **visual**: the app page shows
- the **scoped registry URL** npm is using, and
- the **tarball URL** from `npm view`,
so you can prove it’s coming from `pkgs.dev.azure.com` (your ADO feed), not elsewhere.

---

## What’s in here?

- `src/server.js` – Express server that imports `@ado-demo/greeter`, displays registry + tarball URL.
- `src/index.js` – CLI loader of the same package.
- `scripts/setup-registry.sh` – Generates a **project** `.npmrc` using env vars (no secrets committed).
- `scripts/show-proof.sh` – Prints proof of the registry + tarball origin.
- `scripts/clean-npmrc.sh` – Clean up the generated `.npmrc`.

> **Note:** The dependency here is `@ado-demo/greeter` just as a placeholder. You should publish a package with this name (or change the name/scope) to your ADO npm feed using the instructions below.

---

## 1) Prepare your ADO npm feed

1. In Azure DevOps ➜ **Artifacts**, create (or identify) an **npm** feed (e.g., `my-feed`).
2. Create a **Personal Access Token (PAT)** with **Packaging: Read & Write** to publish your package, and **Packaging: Read** for consumers.
3. Choose a **scope** for your package (e.g., `@ado-demo` or `@your-scope`).

### Publish your greeter package (one-time)
You can publish any package you want; here’s a minimal example for the ADO feed:

```bash
mkdir -p /tmp/ado-greeter && cd /tmp/ado-greeter
npm init -y
npm pkg set name='@ado-demo/greeter' version='1.0.0' type='module'
cat > index.js <<'EOF'
export function describe() {
  // Include distinctive text that proves provenance when imported.
  return 'Hello from @ado-demo/greeter published to YOUR Azure Artifacts feed.';
}
EOF

# Create a temporary .npmrc pointing at your feed (do NOT commit)
export ADO_ORG="your-org"
export ADO_PROJECT="your-project"
export ADO_FEED="your-feed"
export ADO_PAT="your-publishing-PAT"
cat > .npmrc <<EOF
@ado-demo:registry=https://pkgs.dev.azure.com/${ADO_ORG}/${ADO_PROJECT}/_packaging/${ADO_FEED}/npm/registry/
//pkgs.dev.azure.com/${ADO_ORG}/${ADO_PROJECT}/_packaging/${ADO_FEED}/npm/registry/:_authToken=${ADO_PAT}
always-auth=true
EOF

npm publish --access=restricted
```

> You can change the scope/name; just update `package.json` and env vars accordingly in this consumer repo.

---

## 2) Clone this consumer repo (GitHub)

```bash
git clone <your-fork-or-repo-url> ado-artifacts-consumer
cd ado-artifacts-consumer
```

---

## 3) Provide registry credentials (no secrets committed)

Export these **environment variables** (this is how you pass secrets to Devin’s VM, too):

```bash
export ADO_ORG="your-org"
export ADO_PROJECT="your-project"
export ADO_FEED="your-feed"
export ADO_SCOPE="@ado-demo"         # or your scope, e.g., @my-scope
export ADO_PAT="***"                 # PAT with Packaging Read
```

Then generate a **local project `.npmrc`** that points your scope to ADO:

```bash
npm run setup:registry
```

The script writes:
- `${ADO_SCOPE}:registry=https://pkgs.dev.azure.com/${ADO_ORG}/${ADO_PROJECT}/_packaging/${ADO_FEED}/npm/registry/`
- an auth token for that host
- `always-auth=true`

> **Important:** This `.npmrc` contains a token. Do **not** commit it.

---

## 4) Install & run (visual proof)

```bash
npm install
npm run show:proof
npm start
# open http://localhost:3000
```

You should see:
- the **scoped registry URL** (must be your ADO feed URL);
- the **tarball URL** from `npm view @scope/greeter dist.tarball` (domain should be `pkgs.dev.azure.com`);
- and the greeter’s message (content only your private package would have).

---

## 5) Running this under Devin (isolated VM)

In Devin’s **machine setup**, add the environment variables:

- `ADO_ORG`
- `ADO_PROJECT`
- `ADO_FEED`
- `ADO_SCOPE` (e.g., `@ado-demo`)
- `ADO_PAT` (Packaging **Read** token)

Then have Devin execute:

```bash
npm run setup:registry
npm ci
npm run show:proof
npm start
```

**Why this proves isolation + provenance**

- Without the token/scope config, `npm ci` fails to resolve `@scope/greeter` (private).  
- With the token, `npm config get @scope:registry` resolves to your **ADO feed URL**.  
- `npm view @scope/greeter dist.tarball` prints a **tarball URL on pkgs.dev.azure.com**.  
- The page and logs show both values at runtime.

---

## 6) Rotating tokens / cleaning up

- Rotate your PATs as usual in ADO.
- Run `npm run clean:npmrc` to delete the generated `.npmrc` in the project.
- Prefer **short-lived** tokens for demos.

---

## Troubleshooting

- **404 Not Found for @scope/greeter**: Ensure the package is published to the feed and the scope/name matches `package.json`.
- **401 Unauthorized**: The PAT is missing/expired or has insufficient Packaging permissions.
- **Multiple feeds with same package name**: Verify the **scoped registry** in `.npmrc` points at the intended feed.
- **Corporate proxy**: Set `HTTPS_PROXY`/`HTTP_PROXY` env vars as needed; Azure Artifacts must be reachable.
- **Node version**: Use Node 18+ for this demo (ES modules + fetch defaults).

---

## Security Notes

- Never commit `.npmrc` with real tokens.
- For CI/VMs, inject secrets as environment variables (as shown) and generate `.npmrc` per-run.
- Consider using ADO’s **scoped tokens** with minimal lifetime for demos.
