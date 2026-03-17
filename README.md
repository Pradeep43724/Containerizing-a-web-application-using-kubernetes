# Project Report: Containerizing and Deploying a Task Manager Application on Kubernetes and AWS EKS

**Author:** Pradeep  
**Project:** Containerizing a web application using Kubernetes  
**Stack:** React, Node.js, MongoDB, Docker, Kubernetes, AWS EKS, AWS ECR

---

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [Architecture](#2-architecture)
3. [Project Structure](#3-project-structure)
4. [Application Components](#4-application-components)
5. [Containerization](#5-containerization)
6. [Kubernetes Manifests](#6-kubernetes-manifests)
7. [Deployment Flow](#7-deployment-flow)
8. [Cloud Deployment on AWS EKS](#8-cloud-deployment-on-aws-eks)
9. [Live Service Design](#9-live-service-design)
10. [Challenges and Fixes](#10-challenges-and-fixes)
11. [Key Learnings](#11-key-learnings)
12. [Conclusion](#12-conclusion)

---

## 1. Project Overview

This project demonstrates how to containerize and deploy a full-stack task manager application using Docker and Kubernetes. The application has three main parts:

- A React frontend
- A Node.js/Express backend
- A MongoDB database

The application was structured as a multi-container project and then deployed to Kubernetes. After local testing and troubleshooting, it was moved to AWS EKS with container images stored in Amazon ECR.

The final cloud setup allows:

- Public browser access through a frontend load balancer
- Internal communication between frontend and backend
- Internal communication between backend and MongoDB
- A production-style containerized deployment in Kubernetes

---

## 2. Architecture

```text
User Browser
    |
    v
AWS LoadBalancer Service (frontend)
    |
    v
Frontend Pod (React served by Nginx)
    |
    v
Nginx reverse proxy -> Backend Service
    |
    v
Backend Pod (Node.js / Express API)
    |
    v
MongoDB Service
    |
    v
MongoDB Pod
```

### Communication Flow

1. The user opens the frontend URL.
2. The frontend is served by Nginx in the frontend pod.
3. Browser API calls go to `/api/...`.
4. Nginx forwards those requests to the internal Kubernetes `backend` service.
5. The backend connects to MongoDB using the Kubernetes service name `mongodb`.

---

## 3. Project Structure

```text
Project-4 - Containerizing a web application using kubernetes
|
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
|
├── frontend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── src/
|
├── k8s/
│   ├── backend-deployment.yaml
│   ├── backend-service.yaml
│   ├── frontend-deployment.yaml
│   ├── frontend-service.yaml
│   ├── mongo-deployment.yaml
│   └── mongodb-service.yaml
|
├── docker-compose.yml
└── README.md
```

---

## 4. Application Components

### Frontend

- Built using React
- Served through Nginx
- Sends requests to `/api/tasks`
- Exposed publicly through a `LoadBalancer` service in EKS

### Backend

- Built using Node.js and Express
- Exposes:
  - `GET /`
  - `GET /api/tasks`
  - `POST /api/tasks`
- Connects to MongoDB using:

```text
mongodb://mongodb:27017/tasks
```

### Database

- Uses MongoDB
- Exposed internally using a `ClusterIP` service
- Not accessible directly from the browser

---

## 5. Containerization

### Backend Image

The backend is packaged as a Docker image using the Dockerfile in `backend/`.

Responsibilities:

- Install Node.js dependencies
- Copy backend source code
- Expose port `5000`
- Start the API server

### Frontend Image

The frontend uses a multi-stage Docker build:

1. A Node.js stage builds the React app
2. An Nginx stage serves the generated static files

This keeps the final image smaller and more suitable for production use.

### Why Multi-Stage Builds Matter

- Reduce image size
- Remove build tools from the runtime image
- Produce a cleaner production container

---

## 6. Kubernetes Manifests

### Deployments

- `frontend-deployment.yaml`
- `backend-deployment.yaml`
- `mongo-deployment.yaml`

These define:

- Replica count
- Container images
- Labels and selectors
- Container ports
- Startup and health behavior

### Services

- `frontend-service.yaml` -> `LoadBalancer`
- `backend-service.yaml` -> `ClusterIP`
- `mongodb-service.yaml` -> `ClusterIP`

This design ensures:

- Frontend is accessible from outside the cluster
- Backend remains private inside the cluster
- MongoDB remains private inside the cluster

---

## 7. Deployment Flow

### Build and Push Images

Frontend and backend images are built and pushed to Amazon ECR.

Example image names:

```text
518382206478.dkr.ecr.ap-south-1.amazonaws.com/task-frontend:latest
518382206478.dkr.ecr.ap-south-1.amazonaws.com/task-backend:latest
```

### Apply Kubernetes Resources

```bash
kubectl apply -f k8s/
```

### Verify Pods

```bash
kubectl get pods
```

### Verify Services

```bash
kubectl get svc
```

---

## 8. Cloud Deployment on AWS EKS

The final application was deployed on Amazon EKS.

### AWS Services Used

- EKS for Kubernetes cluster management
- ECR for image storage
- Elastic Load Balancer through Kubernetes `LoadBalancer`
- EC2 worker nodes for running Kubernetes pods

### Important Cloud Behavior Observed

- Small EC2 node types have strict pod limits
- Rolling updates may fail if the cluster has no free pod capacity
- Internal services are reachable through Kubernetes DNS
- Browser traffic should enter through the frontend load balancer only

---

## 9. Live Service Design

Final working design:

- `frontend` service:
  - Type: `LoadBalancer`
  - Public entry point for users

- `backend` service:
  - Type: `ClusterIP`
  - Used internally by the frontend Nginx proxy

- `mongodb` service:
  - Type: `ClusterIP`
  - Used internally by the backend

### Why This Design Is Correct

- The browser should not connect directly to MongoDB
- The browser should not depend on backend pod IPs
- Backend and database should stay private inside the cluster
- Frontend acts as the public-facing gateway

---

## 10. Challenges and Fixes

### 1. Pods stuck in `Pending`

**Problem:**  
Frontend, backend, and MongoDB pods remained pending.

**Cause:**  
The EKS worker nodes had reached the maximum supported pod count.

**Fix:**  
- Increased nodegroup capacity
- Reduced pod usage where needed

### 2. Frontend could not call backend in cloud

**Problem:**  
Frontend code used `localhost:5000`, which works only in local development.

**Fix:**  
- Changed frontend API calls to use a relative path
- Added Nginx reverse proxy in the frontend image
- Routed `/api` traffic to the internal `backend` service

### 3. Rolling update blocked by pod capacity

**Problem:**  
The updated frontend pod could not start because the old and new frontend pods could not run at the same time on the small cluster.

**Fix:**  
Updated the deployment strategy:

- `maxSurge: 0`
- `maxUnavailable: 1`

### 4. MongoDB startup timing

**Problem:**  
The backend needed MongoDB to become reachable before starting correctly.

**Fix:**  
Added an init container to the backend deployment to wait until MongoDB is available.

---

## 11. Key Learnings

Through this project, I learned:

- How to build Docker images for frontend and backend applications
- The difference between an image, container, pod, and service
- How Kubernetes services provide stable networking even when pod IPs change
- Why `ClusterIP` is best for internal communication
- Why `LoadBalancer` is best for public cloud access
- How frontend applications should not depend on backend pod IPs
- How Nginx can act as a reverse proxy inside a container
- Why browser-to-database communication is not a correct architecture
- How AWS EKS handles workloads, nodes, and service exposure
- How pod capacity limits affect scheduling and rolling updates
- How to troubleshoot with:
  - `kubectl get pods`
  - `kubectl describe pod`
  - `kubectl get events`
  - `kubectl logs`

---

## 12. Conclusion

This project gave practical experience in taking a full-stack application from source code to a working Kubernetes deployment in the cloud.

It covered:

- Docker-based containerization
- Kubernetes deployments and services
- Internal service discovery
- Cloud deployment in AWS EKS
- Image management in ECR
- Debugging real deployment and networking issues

The final result is a working cloud-hosted task manager application where:

- The frontend is publicly accessible
- The backend is privately reachable inside the cluster
- MongoDB is securely kept internal
- The application components communicate correctly in EKS

