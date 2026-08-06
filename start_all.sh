#!/bin/bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

echo "Starting Backend..."
cd "/home/user01001/smart waste/backend"
nohup ./venv/bin/python -m uvicorn app.main:app --reload --port 8000 > backend.log 2>&1 &
echo "Backend started on port 8000"

echo "Starting Mobile Frontend..."
cd "/home/user01001/smart waste/frontend/mobile-user"
nohup bash -c "source ~/.nvm/nvm.sh && npm run dev -- --port 5173" > frontend_mobile.log 2>&1 &
echo "Mobile Frontend started on port 5173"

echo "Starting Web Admin Frontend..."
cd "/home/user01001/smart waste/frontend/web-admin"
nohup bash -c "source ~/.nvm/nvm.sh && npm run dev -- --port 5174" > frontend_admin.log 2>&1 &
echo "Web Admin Frontend started on port 5174"

echo "All services started."
