#!/usr/bin/env bash
# Deploys the site to https://yousef-mohamed-swe.vercel.app (Vercel project "yousef-mohamed-swe").
# Only the built files are uploaded: no source code, no .env.   Usage: npm run deploy
# Needs a one-time "npx vercel login" on this machine.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=dist/YousefPortfolio/browser

npx ng build --configuration=production
cp deploy/vercel.json "$OUT/"
printf '.env*\n.vercel\n' > "$OUT/.vercelignore"

# Project ids are not secret; they just tell the CLI which Vercel project to deploy to.
export VERCEL_ORG_ID=team_wSkxTBivsWHHySbXNVdzjMlw
export VERCEL_PROJECT_ID=prj_2N584oUKox9aijETQPGQmtEvbsAe
npx --yes vercel@68.0.0 deploy "$OUT" --prod --yes > /dev/null
echo "Deployed: https://yousef-mohamed-swe.vercel.app"
