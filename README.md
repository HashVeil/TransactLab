# TransactLab

### Interactive DBMS Transaction & Concurrency Control Learning Workbench

TransactLab is an interactive learning platform designed to help students understand database transactions and concurrency control through visualizations, simulations and hands-on experiments.

Instead of learning concepts only through theory, students can create transactions, construct schedules, execute operations step by step, analyze conflicts, simulate concurrency protocols and explore recovery scenarios.

---

## 🎯 Project Objectives

- Make DBMS transaction concepts easier to understand through interactive simulations.
- Visualize transaction execution and scheduling.
- Help students analyze conflict and view serializability.
- Demonstrate concurrency-control protocols and locking mechanisms.
- Understand deadlocks, isolation anomalies and transaction recovery.
- Provide a practical environment for experimenting with transaction behaviour.

---

## 📚 Core Modules


| Module | Description |
|---|---|
| 1. Transaction & Schedule Simulator | Create transactions, construct schedules and visualize execution step by step. |
| 2. Serializability Analyzer | Analyze conflicts, precedence graphs and conflict/view serializability. |
| 3. Concurrency Control Laboratory | Experiment with locking, timestamp, validation and multiversion protocols. |
| 4. Deadlock Simulator | Visualize wait-for graphs, detect deadlocks and explore prevention strategies. |
| 5. Recovery Laboratory | Explore recoverability, cascading rollback, strict schedules and recovery scenarios. |
| 6. Advanced Concurrency Experiments | Explore index concurrency, B+ tree protocols, latch-free updates and real-time transactions. |

---

## 🛠️ Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- React Router
- Zustand

### Backend
- Python
- FastAPI
- Pydantic
- SQLAlchemy

### Database
- PostgreSQL

### Visualization
- React Flow

### Development & Testing
- Git
- GitHub
- Pytest
- Vitest

---

## 🏗️ Project Structure

```text
TransactLab/
│
├── frontend/       # React + TypeScript application
│
├── backend/        # Python + FastAPI application
│
├── docs/           # Project documentation
│
├── README.md
└── .gitignore
```

---

## ⚙️ Core Architecture

TransactLab follows a modular monolithic architecture.

- **Frontend:** Provides interactive interfaces and visualizations.
- **Backend:** Handles API requests and coordinates application logic.
- **Simulation Engine:** Independently implements transaction and concurrency-control algorithms.
- **Database:** PostgreSQL stores application data, saved experiments and user information when introduced.

**Important:** Educational transaction simulations are implemented independently in Python. They do not depend on PostgreSQL's internal locking implementation.

---

## 🎓 Learning Approach

TransactLab is designed around experimentation:

1. Create transactions and define operations.
2. Construct serial and concurrent schedules.
3. Execute schedules step by step.
4. Analyze conflicts and serializability.
5. Apply concurrency-control protocols.
6. Observe deadlocks and recovery behaviour.
7. Experiment with advanced concurrency concepts.

Core simulations are intended to be accessible without mandatory registration.

---

## 🚀 Development Status

**Current phase:** Project Foundation

| Component | Status |
|---|---|
| GitHub repository | Completed |
| Local project setup | Completed |
| Frontend initialization | In progress |
| Backend initialization | Pending |
| Simulation engine | Pending |
| Core modules | Pending |

---

## 👥 Project Team

Developed collaboratively as an academic project to make DBMS transaction and concurrency-control concepts more accessible through practical learning.

---

## 📌 Project Scope

TransactLab focuses exclusively on:

- Transaction execution and scheduling
- Serializability
- Concurrency control
- Locking protocols
- Deadlock handling
- Isolation levels and anomalies
- Transaction recovery
- Advanced concurrency experiments

Every feature must directly contribute to understanding or experimenting with transaction and concurrency concepts.

---

**TransactLab — Learn Transactions by Experimenting.**