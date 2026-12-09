# Development Log

A concise record of project decisions and notable development milestones.

## 2026-12-09 — Project foundation

- Defined TransactLab as a student-focused workbench for learning database transactions and concurrency control through interactive experiments.
- Agreed on React, TypeScript, and Vite for the frontend; Python and FastAPI for the backend; PostgreSQL for persistent application data; and React Flow for graph-based visualizations.
- Kept the educational simulation engine as an independent Python component. It will implement transaction and concurrency-control behavior directly rather than rely on PostgreSQL internals.
- Chose a modular monolith so the frontend-facing backend and simulation capabilities can be developed as clear modules without introducing separate services.
- Agreed that both student teammates will learn and contribute across the frontend, backend, simulation engine, testing, and documentation. Work will be split by feature, with changes proposed through pull requests for teammate review.
- Added the initial project documentation and directory structure. The existing README was preserved.
