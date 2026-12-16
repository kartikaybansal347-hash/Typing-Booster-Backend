#!/usr/bin/env bash

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"

echo "=========================================="
echo "  Starting TypingBooster (Backend + UI)   "
echo "=========================================="

# 1. Check MongoDB (if using local MongoDB instead of Atlas)
if [ -f "$BACKEND_DIR/.env" ] && grep -qE "localhost:27017|127\.0\.0\.1:27017" "$BACKEND_DIR/.env"; then
  echo "[1/3] Checking local MongoDB..."
  if command -v net >/dev/null 2>&1; then
    net start MongoDB >/dev/null 2>&1 || true
  fi
else
  echo "[1/3] Using MongoDB Atlas (from backend/.env)"
fi

# 2. Install dependencies if node_modules are missing
if [ ! -d "$BACKEND_DIR/node_modules" ]; then
  echo "Installing backend dependencies..."
  (cd "$BACKEND_DIR" && npm install)
fi

if [ ! -d "$ROOT_DIR/node_modules" ]; then
  echo "Installing frontend dependencies..."
  (cd "$ROOT_DIR" && npm install)
fi

# Clean up child processes on Ctrl+C / exit
cleanup() {
  echo ""
  echo "Stopping servers..."
  [ -n "$BACKEND_PID" ] && kill "$BACKEND_PID" 2>/dev/null || true
  [ -n "$FRONTEND_PID" ] && kill "$FRONTEND_PID" 2>/dev/null || true
  exit 0
}
trap cleanup INT TERM EXIT

# 3. Start Backend
echo "[2/3] Starting Backend Server (http://localhost:4000)..."
(cd "$BACKEND_DIR" && npm run dev) &
BACKEND_PID=$!

# 4. Start Frontend
echo "[3/3] Starting Frontend Server (http://localhost:5173)..."
(cd "$ROOT_DIR" && npx vite --port 5173) &
FRONTEND_PID=$!

echo ""
echo "Servers started! Press Ctrl+C to stop both."
wait