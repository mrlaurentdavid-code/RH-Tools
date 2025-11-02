#!/bin/bash

echo "=== Creating Kael ==="
curl -s -b /tmp/cookies.txt -X POST http://localhost:3030/api/employees \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Kael","lastName":"Zagagnoni","planityName":"Kael","baseSalary":2500,"productCommissionRate":0.20}'

echo ""
echo ""
echo "=== Creating Yohan ==="
curl -s -b /tmp/cookies.txt -X POST http://localhost:3030/api/employees \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Yohan","lastName":"Durand","planityName":"Yohan","baseSalary":2500,"productCommissionRate":0.20}'
