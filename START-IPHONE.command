#!/bin/bash
set -e
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo "Install Node.js 24 LTS from https://nodejs.org/en/download, then run this again."
  read -r -p "Press Return to close. "
  exit 1
fi
if [ ! -d node_modules ]; then
  npm install
fi
if ! npx expo whoami; then
  npx expo login
fi
echo "Open Expo Go on your iPhone, then scan the QR code. Keep this window open."
npm start
