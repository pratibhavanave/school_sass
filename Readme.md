# School Management System (PERN Stack)

A full-featured **School Management System** built on the **PERN stack** (PostgreSQL, Express, React, Node) with **Prisma ORM** and **Tailwind CSS**.

It supports **Admin**, **Teacher**, and **Student** roles with separate dashboards and permissions. Designed for real-world school workflows and for demoing to school owners / management.

---

## 🚀 Tech Stack

**Backend**
- Node.js + Express
- PostgreSQL
- Prisma ORM
- JWT-based authentication
- bcrypt password hashing
- dotenv for environment variables

**Frontend**
- React (Vite)
- React Router
- Axios
- Tailwind CSS

---

## 📂 Project Structure

```bash
school-management/
  ├── server/               # Node + Express + Prisma API
  │   ├── src/
  │   │   ├── index.js      # Express app entry
  │   │   ├── routes/       # Auth, students, teachers, classes, attendance, marks, leaves, etc.
  │   ├── prisma/
  │   │   └── schema.prisma # Prisma models
  │   ├── package.json
  ├── client/               # React + Vite + Tailwind frontend
  │   ├── src/
  │   │   ├── pages/        # Login, Dashboard, Students, Teachers, Attendance, Marks, etc.
  │   │   ├── components/   # AppLayout, PrivateRoute, etc.
  │   ├── package.json
  └── README.md


Nice, perfect time to wrap this up as a proper repo 👌
I’ll give you:

1. A ready-to-paste **`README.md`**
2. The **Git commands** to push your existing project to GitHub

You just create the file & run the commands.

---

## 1️⃣ Create `README.md` in project root

In your project root (`school-management/`), create a file called **`README.md`** and paste this:

````md
# School Management System (PERN Stack)

A full-featured **School Management System** built on the **PERN stack** (PostgreSQL, Express, React, Node) with **Prisma ORM** and **Tailwind CSS**.

It supports **Admin**, **Teacher**, and **Student** roles with separate dashboards and permissions. Designed for real-world school workflows and for demoing to school owners / management.

---

## 🚀 Tech Stack

**Backend**
- Node.js + Express
- PostgreSQL
- Prisma ORM
- JWT-based authentication
- bcrypt password hashing
- dotenv for environment variables

**Frontend**
- React (Vite)
- React Router
- Axios
- Tailwind CSS

---

## 📂 Project Structure

```bash
school-management/
  ├── server/               # Node + Express + Prisma API
  │   ├── src/
  │   │   ├── index.js      # Express app entry
  │   │   ├── routes/       # Auth, students, teachers, classes, attendance, marks, leaves, etc.
  │   ├── prisma/
  │   │   └── schema.prisma # Prisma models
  │   ├── package.json
  ├── client/               # React + Vite + Tailwind frontend
  │   ├── src/
  │   │   ├── pages/        # Login, Dashboard, Students, Teachers, Attendance, Marks, etc.
  │   │   ├── components/   # AppLayout, PrivateRoute, etc.
  │   ├── package.json
  └── README.md
````

---

## ✅ Features

### 1. Authentication & Roles

* Email/password login
* JWT-based auth, stored in HTTP-only cookies
* Roles:

  * **ADMIN** – full control
  * **TEACHER** – class/attendance/marks for assigned classes
  * **STUDENT** – self-service dashboard
* Change password screen
* Logout from avatar dropdown

### 2. Dashboard

**Admin / Teacher dashboard:**

* High-level stats (students, teachers, classes, attendance)
* Today’s attendance and quick links

**Student dashboard:**

* Quick view of:

  * Overall attendance %
  * Upcoming / recent exams
  * Report card summary

---

### 3. Students Management

* Create / update students

  * Linked to a `User` record with login
  * Default password on creation
* List + search students
* View **Student Detail** page with:

  * Profile info (class, contact, DOB, parents, address)
  * **Attendance summary**
  * **Marks & report card summary**
  * Printable report card page

---

### 4. Teachers Management

* Create / update teachers

  * Linked to a `User` record for login
* List + search teachers
* Teacher detail page:

  * Basic info
  * Related classes (if configured)

---

### 5. Classes

* List all classes
* Assign class name / section
* Class detail page:

  * Students in the class
  * Quick links to attendance, marks, etc.

---

### 6. Attendance

**Admin / Teacher Attendance Page**

* Filter by **Class + Date**
* For each student:

  * Roll No, Name
  * Status: **PRESENT / ABSENT / LEAVE**
  * Badge if **Approved Leave** exists for that date
* Bulk save with Prisma `upsert`
* Saved attendance is reflected across dashboards and student view

**Student “My Attendance” page**

* Attendance summary:

  * Total days, Present, Absent, Leave
  * Attendance %
* Table of daily records
* Leave days are separated from normal attendance status for clarity

---

### 7. Leaves

* Students can request **leave** for a date range
* Admin / Teacher can **approve / reject** leave
* Approved leave appears as:

  * A tag in attendance UI
  * Counted as “Leave” in student’s attendance summary
  * Does **not** silently overwrite attendance status

---

### 8. Exams, Marks & Report Cards

* Create / edit / delete **Exams** (e.g. Unit Test 1, Midterm, Final, etc.)
* Enter **Marks** per student, exam, subject
* Per-student **report card**:

  * Term-wise breakdown
  * Subject-wise marks, percentages
  * Overall percentage
* Printable report card page styled for A4

---

### 9. Fees / Homework / Timetable / Announcements

*(These modules exist in basic MVP form; you can extend them further.)*

* **Fees** – basic structure for tracking fee records per student
* **Homework / Assignments** – teachers can create assignments for classes
* **Timetable** – simple weekly schedule per class
* **Announcements / Noticeboard** – admin/teacher can post announcements visible on dashboards

---

### 10. Student Communications / Notes (Messaging)

* **Per-student communications log**:

  * Types: NOTE, CALL, MEETING, WHATSAPP, EMAIL
  * Channels: PORTAL, PHONE, WHATSAPP, EMAIL, OTHER
* Admin/Teacher can:

  * Log interactions with parents/students
  * Mark notes as **Internal** or **Visible to Student**
  * Mark as **Important**
  * Set optional **Follow-up date**
* Students can see only notes marked **Visible to Student** on their profile.

---

## 🛠️ Setup Instructions

### 0. Prerequisites

* Node.js (v18+ recommended)
* npm or yarn
* PostgreSQL running locally (or in Docker)

---

### 1. Clone & install dependencies

```bash
# clone your repo
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>

# install server deps
cd server
npm install

# install client deps
cd ../client
npm install
```

---

### 2. Configure environment variables

#### Backend (`server/.env`)

Create a `.env` file in `server/` folder:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/school_db?schema=public"

JWT_SECRET="super_secret_jwt_key_change_me"

# For CORS / cookies
CLIENT_URL="http://localhost:5173"
PORT=4000
```

Adjust `DATABASE_URL` for your local Postgres credentials.

#### Frontend (`client/.env`)

Create a `.env` file in `client/` folder:

```env
VITE_API_BASE_URL="http://localhost:4000/api"
```

---

### 3. Database & Prisma

From the `server/` folder:

```bash
# Push/migrate schema to database
npx prisma migrate dev --name init

# (optional) Open Prisma Studio to inspect data
npx prisma studio
```

If migrations already exist in the repo, `migrate dev` will apply them all.

---

### 4. Create an admin user

There are several options:

* Use **Prisma Studio**:

  ```bash
  npx prisma studio
  ```

  * Open the `User` table
  * Create a new row with:

    * `email`: `admin@school.com`
    * `password`: a bcrypt hash
    * `role`: `ADMIN`
    * `name`: e.g. `Super Admin`

* Or manually insert using SQL / a seed script.

> For demo purposes, it’s common to set:
>
> * Email: `admin@school.com`
> * Password: `admin123`
>   Just make sure the **password is hashed** in the database.

---

### 5. Run the backend

From `server/`:

```bash
npm run dev
```

This will start the API at:

```text
http://localhost:4000
```

---

### 6. Run the frontend

From `client/`:

```bash
npm run dev
```

Then open:

```text
http://localhost:5173
```

Login using your seeded admin / teacher / student credentials.

---

## 🔐 Default Roles & Usage

* **Admin**

  * Can manage students, teachers, classes, attendance, exams, marks, leaves, fees, etc.
  * Has access to communication notes and dashboards.

* **Teacher**

  * Limited to operational features for teaching:

    * Taking attendance
    * Entering marks
    * Viewing students in assigned classes
    * Logging communications

* **Student**

  * View-only access to:

    * Own profile
    * My attendance
    * My report card
    * Announcements
    * Notes marked as visible to student

---

## 📌 Scripts

From `server/`:

* `npm run dev` – start backend with nodemon
* `npx prisma migrate dev` – apply migrations
* `npx prisma studio` – web UI for DB

From `client/`:

* `npm run dev` – start frontend (Vite)
* `npm run build` – production build
* `npm run preview` – preview production build

---

## 🧭 Future Improvements

* Richer fee management (invoices, receipts, partial payments)
* Parent-specific login role
* File uploads (TC, marksheets, documents)
* Advanced analytics dashboard
* Multi-school / multi-branch support

---

## 👨‍💻 Author / Credits

* Built as a PERN stack School Management System sample
* Intended for real-world school demos & further customization

````

Feel free to tweak wording / feature list based on exactly what you have.

---

## 2️⃣ Push code to GitHub

Assuming you’re in the **root folder**: `C:\Users\admin\Desktop\school-management`

### A. Initialize git (if not already)

```bash
cd C:\Users\admin\Desktop\school-management

git init
````

### B. Add a `.gitignore` (important!)

Create **`.gitignore`** in the root (if you don’t already have one):

```gitignore
# dependencies
node_modules/
server/node_modules/
client/node_modules/

# env files
.env
*/.env

# build
dist/
client/dist/
server/dist/

# prisma
server/prisma/dev.db
```

> Most important: **never commit `.env`** or actual secrets.

### C. Stage and commit

```bash
git add .
git commit -m "Initial commit: School Management PERN app"
```

### D. Create GitHub repo & push

1. Go to GitHub → New Repository
   e.g. name it: `school-management-pern`

2. Follow their instructions, but in your terminal it’ll be roughly:

```bash
git remote add origin https://github.com/<your-username>/school-management-pern.git
git branch -M main
git push -u origin main
```

Replace `<your-username>` and repo name as appropriate.

---

If you want, you can paste your final GitHub repo URL here and I can suggest a polished one-paragraph description + tags for the repo as well.
