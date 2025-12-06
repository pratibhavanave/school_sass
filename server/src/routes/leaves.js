const express = require("express");
const router = express.Router();
const { PrismaClient, LeaveStatus } = require("@prisma/client");

const prisma = new PrismaClient();

// GET /api/leaves/my  (student only)
router.get("/my", async (req, res) => {
  const { id: userId, role } = req.user;

  if (role !== "STUDENT") {
    return res.status(403).json({ message: "Only students can view their leaves" });
  }

  try {
    const student = await prisma.student.findUnique({
      where: { userId },
      include: { class: true, user: true },
    });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const leaves = await prisma.leaveRequest.findMany({
      where: { studentId: student.id },
      orderBy: { createdAt: "desc" },
    });

    res.json({
      student: {
        id: student.id,
        name: student.user.name,
        className: student.class?.name ?? null,
        rollNo: student.rollNo,
      },
      leaves,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load leaves" });
  }
});

// POST /api/leaves/my  (student submit request)
router.post("/my", async (req, res) => {
  const { id: userId, role } = req.user;

  if (role !== "STUDENT") {
    return res.status(403).json({ message: "Only students can request leave" });
  }

  const { fromDate, toDate, reason } = req.body;

  if (!fromDate || !toDate || !reason) {
    return res.status(400).json({ message: "fromDate, toDate and reason are required" });
  }

  try {
    const student = await prisma.student.findUnique({
      where: { userId },
    });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const leave = await prisma.leaveRequest.create({
      data: {
        studentId: student.id,
        fromDate: new Date(fromDate),
        toDate: new Date(toDate),
        reason,
      },
    });

    res.status(201).json(leave);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to submit leave request" });
  }
});

// GET /api/leaves  (admin + teacher)
router.get("/", async (req, res) => {
  const { id: userId, role } = req.user;
  const { status, classId } = req.query;

  if (role !== "ADMIN" && role !== "TEACHER") {
    return res.status(403).json({ message: "Only admin/teacher can view all leaves" });
  }

  try {
    let where = {};

    if (status && Object.values(LeaveStatus).includes(status)) {
      where.status = status;
    }

    // Filter by class
    if (classId) {
      const cid = Number(classId);
      if (!isNaN(cid)) {
        where.student = { classId: cid };
      }
    }

    // If teacher, you might want to filter to their classes; for now show all
    const leaves = await prisma.leaveRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        student: {
          include: {
            user: true,
            class: true,
          },
        },
        actedByUser: {
          select: { id: true, name: true, role: true },
        },
      },
    });

    res.json(leaves);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load leave requests" });
  }
});

// PATCH /api/leaves/:id/status  (admin + teacher approve/reject)
router.patch("/:id/status", async (req, res) => {
  const { id: userId, role } = req.user;
  const leaveId = Number(req.params.id);
  const { status } = req.body;

  if (role !== "ADMIN" && role !== "TEACHER") {
    return res.status(403).json({ message: "Only admin/teacher can update leave status" });
  }

  if (isNaN(leaveId)) {
    return res.status(400).json({ message: "Invalid id" });
  }

  if (!status || !Object.values(LeaveStatus).includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  try {
    const leave = await prisma.leaveRequest.findUnique({ where: { id: leaveId } });
    if (!leave) {
      return res.status(404).json({ message: "Leave request not found" });
    }

    const updated = await prisma.leaveRequest.update({
      where: { id: leaveId },
      data: {
        status,
        actedByUserId: userId,
      },
      include: {
        student: {
          include: { user: true, class: true },
        },
        actedByUser: {
          select: { id: true, name: true, role: true },
        },
      },
    });

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update leave status" });
  }
});

module.exports = router;
