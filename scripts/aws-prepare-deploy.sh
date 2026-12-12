#!/usr/bin/env bash
# Prepare AWS deploy artifacts. Does not create billed resources unless
# CONFIRM_AWS_SPEND=yes is set AND AWS credentials are present.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "==> Installing and building production bundle"
npm ci
npm run typecheck
npm run lint
npm run test
npm run build

echo
echo "Build output: $ROOT/dist"
echo "Static hosting options:"
echo "  1) S3 + CloudFront via infra/aws/static-site.yaml"
echo "  2) Container via Dockerfile (nginx SPA fallback)"
echo
echo "Required before any paid create:"
echo "  - AWS CLI installed and configured (aws sts get-caller-identity)"
echo "  - Explicit spend confirmation"
echo "  - Unique S3 bucket name"
echo "  - Region (for example ap-east-1 Hong Kong)"
echo

if [[ "${CONFIRM_AWS_SPEND:-}" != "yes" ]]; then
  echo "STOP: CONFIRM_AWS_SPEND is not yes. No AWS resources were created."
  exit 0
fi

if ! command -v aws >/dev/null 2>&1; then
  echo "ERROR: aws CLI is not installed." >&2
  exit 1
fi

aws sts get-caller-identity >/dev/null

: "${AWS_REGION:?Set AWS_REGION}"
: "${S3_BUCKET:?Set S3_BUCKET}"
STACK_NAME="${STACK_NAME:-zero2-school-crm}"

echo "==> Deploying CloudFormation stack $STACK_NAME (paid resources)"
aws cloudformation deploy \
  --region "$AWS_REGION" \
  --stack-name "$STACK_NAME" \
  --template-file infra/aws/static-site.yaml \
  --parameter-overrides "BucketName=$S3_BUCKET"

echo "==> Uploading dist/ to s3://$S3_BUCKET"
aws s3 sync dist/ "s3://$S3_BUCKET/" --delete --region "$AWS_REGION"
echo "Done. Invalidate CloudFront if this is an update."
