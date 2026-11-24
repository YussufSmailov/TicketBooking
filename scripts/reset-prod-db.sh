#!/bin/sh
set -e
cd "$(dirname "$0")/.."
printf "This deletes ALL production data (users, bookings, reviews) and restores the demo data. Type RESET to continue: "
read answer
if [ "$answer" != "RESET" ]; then
  echo "Cancelled."
  exit 1
fi
railway variable set -s backend "APP_DB_RESET_TOKEN=$(date +%Y%m%d-%H%M%S)"
echo "Backend is restarting with a fresh database. It takes about a minute."
