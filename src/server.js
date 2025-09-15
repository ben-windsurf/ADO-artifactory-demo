import express from 'express';
import { execSync } from 'node:child_process';
import * as greeter from '@ado-demo/greeter';

const app = express();
const PORT = process.env.PORT || 3000;

function safeExec(cmd) {
  try {
    return execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch (e) {
    return `(failed to run: ${cmd})`;
  }
}

// Try to detect the scoped registry and tarball URL used for the dependency
const scope = process.env.ADO_SCOPE || '@ado-demo';
const registryCmd = `npm config get ${scope}:registry`;
const registry = safeExec(registryCmd);

const pkgName = `${scope}/greeter`;
const tarballCmd = `npm view ${pkgName} dist.tarball`;
const tarballUrl = safeExec(tarballCmd);

app.get('/', (_req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(`
    <html>
      <head>
        <meta charset="utf-8" />
        <title>ADO Artifacts Demo – Consumer App</title>
        <style>
          body { font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; margin: 2rem; }
          .card { border: 1px solid #ddd; border-radius: 12px; padding: 1.25rem; box-shadow: 0 1px 3px rgba(0,0,0,0.06); max-width: 900px; }
          .pill { display: inline-block; padding: .25rem .6rem; border-radius: 999px; background: #eef6ff; border: 1px solid #cfe3ff; font-size: .85rem; }
          code, pre { background: #f7f7f9; border: 1px solid #eee; border-radius: 8px; padding: .25rem .4rem; }
          pre { padding: .75rem; overflow-x: auto; }
          h1 { margin-top: 0; }
          a { color: #0b5fff; text-decoration: none; }
          a:hover { text-decoration: underline; }
        </style>
      </head>
      <body>
        <div class="card">
          <h1>ADO Artifacts Demo – Consumer App</h1>
          <p class="pill">Proves the dependency is pulled from your Azure Artifacts registry</p>
          <h2>Imported package</h2>
          <p><code>${pkgName}</code></p>
          <h2>What the package says</h2>
          <pre>${typeof greeter.describe === 'function' ? greeter.describe() : JSON.stringify(greeter)}</pre>
          <h2>Where npm is pulling from (scoped registry)</h2>
          <pre>${registry}</pre>
          <h2>Tarball URL from <code>npm view</code></h2>
          <pre>${tarballUrl}</pre>
          <p>If this URL domain is <code>pkgs.dev.azure.com</code> (or your Azure DevOps domain), you're pulling from your ADO feed—not the public registry.</p>
        </div>
      </body>
    </html>
  `);
});

app.listen(PORT, () => {
  console.log(`Consumer app listening on http://localhost:${PORT}`);
});
