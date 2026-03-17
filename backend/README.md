# Backend API - Task Management

A Node.js/Express backend API for task management with MongoDB integration, fully containerized and ready for Kubernetes deployment.

## Prerequisites

- Docker
- Docker Compose (for local development)
- Node.js 20+ (for local development)

## Local Development (No Docker)

1. Install dependencies:
   ```bash
   npm install
   ```

2. Ensure MongoDB is running on `127.0.0.1:27017`

3. Start the server:
   ```bash
   npm start
   ```

The API will be available at `http://localhost:5000`

## Docker Development

Run both MongoDB and the backend with Docker Compose:

```bash
docker-compose up
```

The API will be available at `http://localhost:5000`

To build only:
```bash
docker-compose build
```

To stop:
```bash
docker-compose down
```

## Docker Production Build

Build the image:
```bash
docker build -t task-backend:latest .
```

Run the container (with MongoDB running):
```bash
docker run -p 5000:5000 \
  -e MONGODB_URI=mongodb://mongo-host:27017/tasks \
  task-backend:latest
```

## API Endpoints

- **GET** `/` - Health check
- **GET** `/api/tasks` - Get all tasks
- **POST** `/api/tasks` - Create a new task
- **DELETE** `/api/tasks/:id` - Delete a task

### Example POST Request

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "taskTitle": "Complete project",
  "description": "Finish the backend API",
  "priority": "high"
}
```

## Environment Variables

- `MONGODB_URI` - MongoDB connection string (default: `mongodb://127.0.0.1:27017/tasks`)
- `PORT` - Server port (default: `5000`)

## Kubernetes Deployment

To deploy on Kubernetes, see the Kubernetes manifests in the deployment folder (create them separately).

### Sample Kubernetes Manifest Structure

You'll need:
- `deployment.yaml` - Backend deployment
- `service.yaml` - Backend service
- `configmap.yaml` - Configuration
- `secret.yaml` - Sensitive data

## Health Check

The container includes a built-in health check that verifies the API is responding on port 5000.

## Notes

- MongoDB container persists data to a Docker volume named `mongo_data`
- The backend automatically waits for MongoDB to be healthy before starting
- Environment-based configuration supports easy deployment across different environments
