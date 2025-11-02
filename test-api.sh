#!/bin/bash

echo "=== Testing Login ==="
LOGIN_RESPONSE=$(curl -s -c /tmp/cookies.txt -X POST http://localhost:3030/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@los-greengos.com","password":"LosGreengos2025!"}')
echo "$LOGIN_RESPONSE"

echo ""
echo "=== Testing Employees API (authenticated) ==="
EMPLOYEES_RESPONSE=$(curl -s -b /tmp/cookies.txt http://localhost:3030/api/employees)
echo "$EMPLOYEES_RESPONSE"

echo ""
echo "=== Testing Dashboard Page ==="
curl -s -b /tmp/cookies.txt http://localhost:3030/dashboard/employees | grep -o '<title>[^<]*</title>'
