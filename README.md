# Fullstack Comments App

A simple fullstack comments application (similar to YouTube / Reddit comments).

Built with **Django REST Framework** for the backend and **React (Vite)** for the frontend.

---

## Tech Stack

- **Backend:** Django, Django REST Framework, SQLite
- **Frontend:** React, Vite
- **Language:** Python, JavaScript

---

## Features

### Backend
- RESTful API for comments
- List / add / edit / delete comments
- Data initialized from a JSON file
- Admin-only logic assumed (no auth for simplicity)

### Frontend
- Fetch comments from backend API
- Display author, text, date, likes, and image
- Clean card-based layout
- Add, edit, and delete comments
- Refresh comments from backend

---

## Setup

### Backend
```bash
python -m venv .venv
.venv\Scripts\activate        # Windows
pip install -r requirements.txt
python manage.py migrate
python manage.py load_comments comments.json
python manage.py runserver

API runs at:

http://127.0.0.1:8000/api/comments/

---

Frontend
cd frontend
npm install
npm run dev

Frontend runs at:

http://localhost:5173

---

Notes

node_modules, virtual environment, and database file are intentionally not committed.
Database can be fully reconstructed from comments.json.
Focused on clarity, correctness, and reproducibility.