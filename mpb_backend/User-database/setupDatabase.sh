#!/bin/bash

# Navigate to the database directory
cd "$(dirname "$0")"

# Load the .env file from the parent directory (mpb_backend)
if [ ! -f ../.env ]; then
  echo "Error: .env file not found in mpb_backend!"
  exit 1
fi

export $(grep -v '^#' ../.env | xargs)

if [ ! -f ./schema.sql ]; then
  echo "Error: schema.sql file not found!"
  exit 1
fi

if [ ! -f ./seed.sql ]; then
  echo "Error: seed.sql file not found!"
  exit 1
fi

echo "Starting database setup for $DB_NAME..."

echo "---- 1. Setting up User & Database ----"
docker exec -i $CONTAINER_NAME psql -U postgres -d postgres -c "CREATE USER $DB_USER WITH SUPERUSER PASSWORD '$DB_PASSWORD';" || echo "User might already exist, continuing..."
sleep 1
docker exec -i $CONTAINER_NAME psql -U postgres -d postgres -c "CREATE DATABASE $DB_NAME OWNER $DB_USER;" || echo "Database might already exist, continuing..."
sleep 2

echo "---- 2. Applying Schema (schema.sql) ----"
cat ./schema.sql | docker exec -i $CONTAINER_NAME psql -U $DB_USER -d $DB_NAME

echo "---- 3. Seeding Data (seed.sql) ----"
cat ./seed.sql | docker exec -i $CONTAINER_NAME psql -U $DB_USER -d $DB_NAME

echo "Database setup complete!"