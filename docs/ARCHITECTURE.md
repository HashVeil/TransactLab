# Architecture

## Goal

TransactLab is a student-focused workbench for exploring database transactions and concurrency control through interactive schedules, simulations, and visualizations.

## Architecture style

The project uses a modular monolith. The backend and simulation capabilities have clear module boundaries and are developed as one application rather than as separate services.

## Components

- **Frontend:** React with TypeScript and Vite. It provides the learning interface and uses React Flow to display graph-based concepts such as dependencies or waits.
- **Backend:** Python with FastAPI. It exposes application APIs and coordinates requests between the interface, simulation engine, and persistence.
- **Simulation engine:** An independent Python component for educational transaction and concurrency-control algorithms. Its results come from the project's own simulation logic, not PostgreSQL's internal locking behavior.
- **Database:** PostgreSQL for application data when persistence is introduced. It is not the source of truth for educational simulation outcomes.

## Request flow

The frontend sends a learner's inputs to the FastAPI backend. The backend passes simulation requests to the Python engine and returns results for the interface to present. PostgreSQL stores application data that needs persistence; it does not execute the educational simulations.

## Technology decisions

- Frontend: React, TypeScript, Vite, React Flow
- Backend and simulation engine: Python, FastAPI
- Database: PostgreSQL

## Team workflow

Both student teammates learn and contribute across the frontend, backend, engine, testing, and documentation. Work is divided by feature and integrated through pull requests with teammate review.
