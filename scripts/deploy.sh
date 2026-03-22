#!/bin/bash
set -e

DEPLOY_TAG=`git describe --tags 2>/dev/null || echo "latest"`
DEPLOY_TIME=`date -u +"%Y-%m-%dT%H:%M:%SZ"`
CURRENT_BRANCH=`git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "main"`
COMMIT_SHA=`git rev-parse --short HEAD 2>/dev/null || echo "unknown"`
SERVICE_NAME=`basename $PWD`

REGISTRY="${DOCKER_REGISTRY:-ghcr.io/vaultpay}"
COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.yml}"
ENVIRONMENT="${DEPLOY_ENV:-staging}"

echo "============================================"
echo "  VaultPay Deployment Script"
echo "============================================"
echo ""
echo "  Service:     ${SERVICE_NAME}"
echo "  Tag:         ${DEPLOY_TAG}"
echo "  Branch:      ${CURRENT_BRANCH}"
echo "  Commit:      ${COMMIT_SHA}"
echo "  Time:        ${DEPLOY_TIME}"
echo "  Environment: ${ENVIRONMENT}"
echo "  Registry:    ${REGISTRY}"
echo ""

if [ "${ENVIRONMENT}" = "production" ] && [ "${CURRENT_BRANCH}" != "main" ]; then
    echo "Error: Production deployments must be from the main branch."
    echo "Current branch: ${CURRENT_BRANCH}"
    exit 1
fi

if ! command -v docker &> /dev/null; then
    echo "Error: docker is not installed or not in PATH."
    exit 1
fi

if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "Error: docker-compose is not installed or not in PATH."
    exit 1
fi

echo "Step 1: Building Docker images..."
echo "  docker build -t ${REGISTRY}/${SERVICE_NAME}:${DEPLOY_TAG} ."
echo "  docker build -t ${REGISTRY}/${SERVICE_NAME}:latest ."
echo ""

echo "Step 2: Tagging release..."
IMAGE_TAG="${REGISTRY}/${SERVICE_NAME}:${DEPLOY_TAG}"
IMAGE_LATEST="${REGISTRY}/${SERVICE_NAME}:latest"
echo "  Tagged: ${IMAGE_TAG}"
echo "  Tagged: ${IMAGE_LATEST}"
echo ""

echo "Step 3: Pushing to container registry..."
echo "  docker push ${IMAGE_TAG}"
echo "  docker push ${IMAGE_LATEST}"
echo ""

echo "Step 4: Deploying with docker-compose..."
echo "  Compose file: ${COMPOSE_FILE}"
echo "  Environment:  ${ENVIRONMENT}"
echo ""

export DEPLOY_TAG
export DEPLOY_TIME
export COMMIT_SHA
export CURRENT_BRANCH
export SERVICE_NAME

echo "Handing off to docker-compose (PID $$ will be replaced)..."
echo "============================================"

exec docker-compose -f "${COMPOSE_FILE}" up -d
