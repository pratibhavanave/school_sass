const express = require("express");
const router = express.Router();
const { PrismaClient, FeeStatus } = require("@prisma/client");

const prisma = new PrismaClient();

// Helper to compute status
function computeStatus(amountDue, amountPaid) {
  if (amountPaid <= 0) return FeeStatus.PENDING;
  if (amountPaid >= amountDue) return FeeStatus.PAID;
  return FeeStatus.PARTIAL;
}

// GET /api/fees
// ADMIN: all (optional ?studentId, ?classId)
// STUDENT: their own fees
router.get("/", async (req, res) => {
  const { role } = req.user;

  try {
    if (role === "STUDENT") {
      // students should use /my instead, but support anyway
      const { id: userId } = req.user;
      const student = await prisma.student.findUnique({
        where: { userId },
      });
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }

      const fees = await prisma.fee.findMany({
        where: { studentId: student.id },
        orderBy: { dueDate: "asc" },
        include: {
          student: {
            include: {
              user: true,
              class: true,
            },
          },
        },
      });
      return res.json(fees);
    }

    if (role !== "ADMIN") {
      return res.status(403).json({ message: "Only admin can view all fees" });
    }

    const { studentId, classId } = req.query;
    const where = {};

    if (studentId) {
      const sid = Number(studentId);
      if (!isNaN(sid)) where.studentId = sid;
    }

    if (classId) {
      const cid = Number(classId);
      if (!isNaN(cid)) {
        where.student = { classId: cid };
      }
    }

    const fees = await prisma.fee.findMany({
      where,
      orderBy: { dueDate: "asc" },
      include: {
        student: {
          include: {
            user: true,
            class: true,
          },
        },
      },
    });

    res.json(fees);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load fees" });
  }
});

// GET /api/fees/my   (student's own fees)
router.get("/my", async (req, res) => {
  const { id: userId, role } = req.user;

  if (role !== "STUDENT") {
    return res.status(403).json({ message: "Only students can access this" });
  }

  try {
    const student = await prisma.student.findUnique({
      where: { userId },
      include: {
        user: true,
        class: true,
      },
    });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const fees = await prisma.fee.findMany({
      where: { studentId: student.id },
      orderBy: { dueDate: "asc" },
    });

    const totalDue = fees.reduce((sum, f) => sum + f.amountDue, 0);
    const totalPaid = fees.reduce((sum, f) => sum + f.amountPaid, 0);
    const outstanding = totalDue - totalPaid;

    res.json({
      student: {
        id: student.id,
        name: student.user.name,
        className: student.class ? student.class.name : null,
        rollNo: student.rollNo,
      },
      totalDue,
      totalPaid,
      outstanding,
      fees,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load my fees" });
  }
});

// POST /api/fees   (Admin creates or upserts fee record)
router.post("/", async (req, res) => {
  const { role } = req.user;

  if (role !== "ADMIN") {
    return res.status(403).json({ message: "Only admin can create/update fees" });
  }

  const { studentId, academicYear, term, amountDue, amountPaid, dueDate } =
    req.body;

  if (!studentId || !academicYear || !term || amountDue == null) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const sid = Number(studentId);
  if (isNaN(sid)) {
    return res.status(400).json({ message: "Invalid studentId" });
  }

  const due = Number(amountDue);
  const paid = amountPaid != null ? Number(amountPaid) : 0;

  if (isNaN(due) || isNaN(paid)) {
    return res.status(400).json({ message: "Invalid amount" });
  }

  try {
    const status = computeStatus(due, paid);

    const fee = await prisma.fee.upsert({
      where: {
        studentId_academicYear_term: {
          studentId: sid,
          academicYear,
          term,
        },
      },
      update: {
        amountDue: due,
        amountPaid: paid,
        status,
        dueDate: dueDate ? new Date(dueDate) : null,
      },
      create: {
        studentId: sid,
        academicYear,
        term,
        amountDue: due,
        amountPaid: paid,
        status,
        dueDate: dueDate ? new Date(dueDate) : null,
      },
      include: {
        student: {
          include: { user: true, class: true },
        },
      },
    });

    res.status(201).json(fee);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to save fee record" });
  }
});

// PATCH /api/fees/:id   (Admin updates paid amount)
router.patch("/:id", async (req, res) => {
  const { role } = req.user;

  if (role !== "ADMIN") {
    return res.status(403).json({ message: "Only admin can update fees" });
  }

  const id = Number(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ message: "Invalid id" });
  }

  const { amountPaid } = req.body;
  if (amountPaid == null) {
    return res.status(400).json({ message: "amountPaid is required" });
  }

  const paid = Number(amountPaid);
  if (isNaN(paid)) {
    return res.status(400).json({ message: "Invalid amountPaid" });
  }

  try {
    const fee = await prisma.fee.findUnique({ where: { id } });
    if (!fee) {
      return res.status(404).json({ message: "Fee record not found" });
    }

    const status = computeStatus(fee.amountDue, paid);

    const updated = await prisma.fee.update({
      where: { id },
      data: {
        amountPaid: paid,
        status,
      },
      include: {
        student: {
          include: { user: true, class: true },
        },
      },
    });

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update fee record" });
  }
});

module.exports = router;
