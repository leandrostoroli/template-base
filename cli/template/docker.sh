#!/bin/bash

# Docker management script for local development

set -e

PROJECT_NAME=$(basename "$PWD")

# Detect docker compose command (v1: docker-compose, v2: docker compose)
if command -v docker-compose &> /dev/null; then
  DOCKER_COMPOSE="docker-compose"
elif docker compose version &> /dev/null; then
  DOCKER_COMPOSE="docker compose"
else
  echo "❌ Error: Docker Compose is not installed"
  echo "Please install Docker Desktop or Docker Compose"
  exit 1
fi

case "$1" in
  start)
    echo "🚀 Starting Docker services..."
    $DOCKER_COMPOSE up -d
    echo "✅ Services started!"
    echo ""
    echo "PostgreSQL is running on localhost:5432"
    echo "Database: ${POSTGRES_DB:-myapp}"
    echo "User: ${POSTGRES_USER:-postgres}"
    echo "Password: ${POSTGRES_PASSWORD:-postgres}"
    ;;
  
  stop)
    echo "🛑 Stopping Docker services..."
    $DOCKER_COMPOSE down
    echo "✅ Services stopped!"
    ;;
  
  restart)
    echo "🔄 Restarting Docker services..."
    $DOCKER_COMPOSE restart
    echo "✅ Services restarted!"
    ;;
  
  logs)
    echo "📋 Showing logs (Ctrl+C to exit)..."
    $DOCKER_COMPOSE logs -f
    ;;
  
  status)
    echo "📊 Service status:"
    $DOCKER_COMPOSE ps
    ;;
  
  reset)
    echo "⚠️  WARNING: This will delete all data!"
    read -p "Are you sure? (yes/no): " confirm
    if [ "$confirm" = "yes" ]; then
      echo "🗑️  Stopping and removing containers and volumes..."
      $DOCKER_COMPOSE down -v
      echo "✅ All data has been reset!"
    else
      echo "❌ Reset cancelled."
    fi
    ;;
  
  psql)
    echo "🐘 Connecting to PostgreSQL..."
    $DOCKER_COMPOSE exec postgres psql -U ${POSTGRES_USER:-postgres} -d ${POSTGRES_DB:-myapp}
    ;;
  
  *)
    echo "Docker Management Script"
    echo ""
    echo "Usage: ./docker.sh [command]"
    echo ""
    echo "Commands:"
    echo "  start    - Start all services"
    echo "  stop     - Stop all services"
    echo "  restart  - Restart all services"
    echo "  logs     - Show service logs"
    echo "  status   - Show service status"
    echo "  reset    - Reset all data (WARNING: deletes everything)"
    echo "  psql     - Connect to PostgreSQL CLI"
    echo ""
    exit 1
    ;;
esac
