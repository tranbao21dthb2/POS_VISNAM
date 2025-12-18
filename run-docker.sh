#!/bin/bash

echo "Building Docker image..."
docker build -t pos-visnam .

echo ""
echo "Stopping existing containers..."
docker stop pos-visnam 2>/dev/null
docker rm pos-visnam 2>/dev/null

echo ""
echo "Starting container on fixed port 8080 (HTTP only)..."
docker run -d --name pos-visnam -p 8080:8080 -e ASPNETCORE_URLS=http://+:8080 -e ASPNETCORE_ENVIRONMENT=Production pos-visnam

echo ""
echo "Container started!"
echo "API available at: http://localhost:8080/swagger"
echo ""
echo "To view logs: docker logs -f pos-visnam"
echo "To stop: docker stop pos-visnam"

