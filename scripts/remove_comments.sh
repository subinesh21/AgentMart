#!/bin/bash

set -e

echo "🧹 Removing all comments from AgentMart project..."

find . -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.jsx" \) \
  ! -path "*/node_modules/*" \
  ! -path "*/.git/*" \
  ! -path "*/dist/*" \
  ! -path "*/build/*" \
  ! -path "*/coverage/*" \
  -print0 | while IFS= read -r -d '' file; do
  echo "Processing: $file"
  
  sed -i '' \
    -e '/^[[:space:]]*\/\//d' \
    -e 's|[[:space:]]*//.*$||' \
    "$file"
done

find . -type f -name "*.sol" \
  ! -path "*/node_modules/*" \
  ! -path "*/.git/*" \
  -print0 | while IFS= read -r -d '' file; do
  echo "Processing Solidity: $file"
  
  sed -i '' \
    -e '2,/^pragma/{ /^[[:space:]]*\/\//d; }' \
    -e '/^[[:space:]]*\/\*/,/\*\//d' \
    -e 's|[[:space:]]*//.*$||' \
    "$file"
done

echo "✅ Comment removal complete!"
