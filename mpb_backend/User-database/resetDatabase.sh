#!/bin/bash

# Navigate to the directory where this script is located (the 'database' folder)
cd "$(dirname "$0")"

# Load the .env file from the parent directory
if [ ! -f ../.env ]; then
  echo "Error: .env file not found in mpb_backend!"
  exit 1
fi

# Load variables
export $(grep -v '^#' ../.env | xargs)

echo "WARNING: You are about to DESTROY all data in '$DB_NAME'."
echo "This will drop the database and recreate it using schema.sql and seed.sql."
read -p "Are you sure you want to proceed? (y/n): " -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]
then
    echo "Disconnecting users and dropping database '$DB_NAME'..."
    
    # Terminate active connections so the database can be dropped
    docker exec -i $CONTAINER_NAME psql -U postgres -c "
        SELECT pg_terminate_backend(pg_stat_activity.pid)
        FROM pg_stat_activity
        WHERE pg_stat_activity.datname = '$DB_NAME'
        AND pid <> pg_backend_pid();" > /dev/null 2>&1

    # Drop and recreate
    docker exec -i $CONTAINER_NAME psql -U postgres -c "DROP DATABASE IF EXISTS $DB_NAME;"
    echo " Database dropped. Re-running setup..."

    # Simply call your existing setup script to handle user/db creation and schema application
    bash ./setupDatabase.sh
else
    echo "Reset cancelled."
fi