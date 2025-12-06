require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");

const authRoutes = require("./routes/auth");
const studentRoutes = require("./routes/students");
const classRoutes = require("./routes/classes");
const { authMiddleware } = require("./middleware/auth");
const teacherRoutes = require("./routes/teachers");
const dashboardRoutes = require("./routes/dashboard");
const attendanceRoutes = require("./routes/attendance");
const accountRoutes = require("./routes/account");
const examsRoutes = require("./routes/exams");
const marksRoutes = require("./routes/marks");
const announcementsRouter = require("./routes/announcements");
const assignmentsRouter = require("./routes/assignments");
const feesRouter = require("./routes/fees");
const timetableRouter = require("./routes/timetable");
const leavesRouter = require("./routes/leaves");
const communicationsRoutes = require("./routes/communications");




const prisma = new PrismaClient();
const app = express();

app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "School Management API" });
});

// Auth routes (no auth required)
app.use("/api/auth", authRoutes);

// Protected routes
app.use("/api/students", authMiddleware, studentRoutes);
app.use("/api/classes", authMiddleware, classRoutes);
app.use("/api/teachers", authMiddleware, teacherRoutes);
app.use("/api/dashboard", authMiddleware, dashboardRoutes);
app.use("/api/attendance", authMiddleware, attendanceRoutes);
app.use("/api/account", authMiddleware, accountRoutes);
app.use("/api/exams", authMiddleware, examsRoutes);
app.use("/api/marks", authMiddleware, marksRoutes);
app.use("/api/announcements", authMiddleware, announcementsRouter);
app.use("/api/assignments", authMiddleware, assignmentsRouter);
app.use("/api/fees", authMiddleware, feesRouter);
app.use("/api/timetable", authMiddleware, timetableRouter);
app.use("/api/leaves", authMiddleware, leavesRouter);
app.use("/api/communications", authMiddleware, communicationsRoutes);



const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
