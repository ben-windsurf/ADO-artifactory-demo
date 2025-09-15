  #!/usr/bin/env bash
  set -euo pipefail
  : "${ADO_ORG?Must set ADO_ORG (e.g., my-org)}"
  : "${ADO_PROJECT?Must set ADO_PROJECT (e.g., my-project)}"
  : "${ADO_FEED?Must set ADO_FEED (e.g., my-feed)}"
  : "${ADO_SCOPE?Must set ADO_SCOPE (e.g., @ado-demo or @my-scope)}"
  : "${ADO_PAT?Must set ADO_PAT (Azure DevOps PAT with Packaging Read scope)}"

  FEED_URL="https://pkgs.dev.azure.com/${ADO_ORG}/${ADO_PROJECT}/_packaging/${ADO_FEED}/npm/registry/"

  cat > .npmrc <<EOF
registry=https://registry.npmjs.org/
${ADO_SCOPE}:registry=${FEED_URL}
//pkgs.dev.azure.com/${ADO_ORG}/${ADO_PROJECT}/_packaging/${ADO_FEED}/npm/registry/:_authToken=${ADO_PAT}
always-auth=true
EOF

  echo "Wrote project .npmrc pointing ${ADO_SCOPE} to ${FEED_URL}"
  echo "NEVER commit this file if it includes a real token."
