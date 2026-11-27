#!/usr/bin/env bash
#
# 在 qflow-miniapp 目录执行：构建 embed 包并同步到 qflow-wxmini/pages/qflow
#
#   cd qflow-miniapp
#   npm ci
#   ./scripts/sync-embed-to-wxmini.sh
#
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WXMINI="${WXMINI_ROOT:-$(cd "${ROOT}/../qflow-wxmini" && pwd)}"
DIST="${ROOT}/dist/prod/weapp-embed"

cd "${ROOT}"
echo "==> taro build --type weapp --blended"
npm run build:weapp-embed

if [[ ! -d "${DIST}" ]]; then
  echo "错误: 未找到 ${DIST}" >&2
  exit 1
fi

echo "==> 同步到 ${WXMINI}/pages/qflow"
rm -rf "${WXMINI}/pages/qflow"
mkdir -p "${WXMINI}/pages"
cp -R "${DIST}" "${WXMINI}/pages/qflow"

echo "==> 完成。下一步："
echo "  1. 改 ${WXMINI}/project.config.json 的 appid 为新小程序"
echo "  2. 用微信开发者工具打开 ${WXMINI}，上传代码"
echo "  3. 企微管理后台发布体验版/正式版"
