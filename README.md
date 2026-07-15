# Task Manager Backend

Backend API untuk aplikasi Task Manager menggunakan Node.js dan Express.

## Struktur Project

```
task-manager-belajar/
├── controllers/         # Controller untuk handle logic
│   ├── healthController.js
│   └── taskController.js
├── middleware/          # Custom middleware
│   ├── errorHandler.js
│   └── validateTask.js
├── models/             # Model dan database
│   ├── db.js
│   └── taskModel.js
├── routes/             # Routing endpoint
│   ├── healthRoutes.js
│   └── taskRoutes.js
├── public/             # Frontend static files
│   ├── index.html
│   ├── style.css
│   └── app.js
├── tests/              # Test files
│   ├── setup.js
│   └── tasks.test.js
├── .env                # Environment variables
├── .gitignore         # Git ignore file
├── package.json       # Dependencies dan scripts
├── server.js          # Entry point aplikasi
└── database.db        # SQLite database file
```

## Setup

1. Install dependencies:
```bash
npm install
```

2. Konfigurasi environment variables di `.env`:
```
PORT=3000
DB_PATH=./database.db
```

## Menjalankan Server

### Development Mode (dengan nodemon):
```bash
npm run dev
```

### Production Mode:
```bash
npm start
```

## Endpoints

### Health Check
**GET** `/api/health`

Mengecek status server dan koneksi database.

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2026-07-15T21:18:27.914Z",
  "server": {
    "running": true,
    "port": "3000"
  },
  "database": {
    "connected": true,
    "type": "SQLite",
    "path": "./database.db"
  }
}
```

### Tasks CRUD

#### Get All Tasks
**GET** `/api/tasks`

Mengambil semua task yang ada. Mendukung pencarian dan pengurutan.

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `search` | string | Cari task berdasarkan judul atau deskripsi (case-insensitive) |
| `sort` | string | Field untuk diurutkan: `due_date` atau `created_at` |
| `order` | string | Arah pengurutan: `asc` (ascending) atau `desc` (descending), default: `asc` |

**Contoh penggunaan:**
- `GET /api/tasks?search=Belajar` - Cari task dengan kata "Belajar"
- `GET /api/tasks?sort=due_date&order=asc` - Urutkan berdasarkan due_date ascending
- `GET /api/tasks?search=Node&sort=due_date&order=desc` - Gabungan pencarian dan pengurutan

**Response:**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": 1,
      "title": "Belajar Node.js",
      "description": "Membuat REST API dengan Express",
      "status": "in-progress",
      "due_date": "2026-07-20",
      "created_at": "2026-07-15 21:27:38",
      "updated_at": "2026-07-15 21:27:38"
    }
  ]
}
```

#### Get Task by ID
**GET** `/api/tasks/:id`

Mengambil satu task berdasarkan ID.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Belajar Node.js",
    "description": "Membuat REST API dengan Express",
    "status": "in-progress",
    "due_date": "2026-07-20",
    "created_at": "2026-07-15 21:27:38",
    "updated_at": "2026-07-15 21:27:38"
  }
}
```

#### Create Task
**POST** `/api/tasks`

Membuat task baru.

**Request Body:**
```json
{
  "title": "Belajar Node.js",
  "description": "Membuat REST API dengan Express",
  "status": "todo",
  "due_date": "2026-07-20"
}
```

**Field Requirements:**
- `title` (required): Judul task
- `description` (optional): Deskripsi detail task
- `status` (optional): Status task - "todo", "in-progress", atau "done" (default: "todo")
- `due_date` (optional): Tanggal deadline task

**Response:**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": 1,
    "title": "Belajar Node.js",
    "description": "Membuat REST API dengan Express",
    "status": "todo",
    "due_date": "2026-07-20",
    "created_at": "2026-07-15 21:27:38",
    "updated_at": "2026-07-15 21:27:38"
  }
}
```

#### Update Task
**PUT** `/api/tasks/:id`

Update task yang sudah ada. Semua field bersifat optional.

**Request Body:**
```json
{
  "title": "Belajar Node.js - Updated",
  "description": "Membuat REST API CRUD lengkap",
  "status": "done",
  "due_date": "2026-07-25"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": {
    "id": 1,
    "title": "Belajar Node.js - Updated",
    "description": "Membuat REST API CRUD lengkap",
    "status": "done",
    "due_date": "2026-07-25",
    "created_at": "2026-07-15 21:27:38",
    "updated_at": "2026-07-15 21:28:43"
  }
}
```

#### Delete Task
**DELETE** `/api/tasks/:id`

Menghapus task berdasarkan ID.

**Response:**
```json
{
  "success": true,
  "message": "Task deleted successfully",
  "data": {
    "id": 1,
    "title": "Belajar Node.js",
    "description": "Membuat REST API dengan Express",
    "status": "done",
    "due_date": "2026-07-20",
    "created_at": "2026-07-15 21:27:38",
    "updated_at": "2026-07-15 21:28:43"
  }
}
```

### Root
**GET** `/`

Informasi dasar API.

**Response:**
```json
{
  "message": "Task Manager API",
  "version": "1.0.0",
  "endpoints": {
    "health": "/api/health",
    "tasks": "/api/tasks"
  }
}
```

## Frontend

Aplikasi juga menyertakan frontend sederhana di folder `public/` yang dapat diakses via browser di `http://localhost:3000`.

Fitur frontend:
- Daftar task dengan tampilan card
- Form tambah/edit task (modal)
- **Pencarian task** (title/description)
- **Pengurutan task** (by due_date asc/desc, created_at asc/desc)
- Filter status (All, Todo, In Progress, Done)
- Responsive design

## Testing

Menjalankan test suite:
```bash
npm test
```

Test coverage:
```bash
npm run test:coverage
```

## Database

Menggunakan SQLite dengan library `better-sqlite3`.

Database akan otomatis dibuat saat server pertama kali dijalankan.

## Dependencies

- **express**: Web framework
- **better-sqlite3**: SQLite database (fast, synchronous)
- **dotenv**: Environment variables management
- **nodemon**: Auto-restart development server (dev dependency)
- **jest**: Testing framework (dev dependency)
- **supertest**: HTTP assertions for testing (dev dependency)

## Scripts

```json
{
  "start": "node server.js",
  "dev": "nodemon server.js",
  "test": "jest --coverage=false",
  "test:coverage": "jest --coverage"
}