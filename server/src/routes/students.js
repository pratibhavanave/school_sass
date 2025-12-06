const express = require("express");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const { requireRole } = require("../middleware/auth");

const prisma = new PrismaClient();
const router = express.Router();



// GET /api/students/me  (current logged-in student)
router.get("/me", async (req, res) => {
  const { id: userId, role } = req.user;

  if (role !== "STUDENT") {
    return res.status(403).json({ message: "Only students can access this" });
  }

  const student = await prisma.student.findUnique({
    where: { userId },
    include: {
      user: true,
      class: true,
    },
  });

  if (!student) {
    return res.status(404).json({ message: "Student profile not found" });
  }

  res.json({
    id: student.id,
    name: student.user.name,
    email: student.user.email,
    rollNo: student.rollNo,
    classId: student.classId,
    className: student.class ? student.class.name : null,
    dob: student.dob,
    gender: student.gender,
    phone: student.phone,
    address: student.address,
    parentName: student.parentName,
    parentPhone: student.parentPhone,
  });
});


// GET /api/students?classId=1 (optional filter)
router.get("/", async (req, res) => {
  const { classId } = req.query;

  const where = {};
  if (classId) {
    where.classId = parseInt(classId, 10);
  }

  const students = await prisma.student.findMany({
    where,
    include: {
      user: true,
      class: true,
    },
    orderBy: { id: "asc" },
  });

  res.json(
    students.map((s) => ({
      id: s.id,
      name: s.user.name,
      email: s.user.email,
      rollNo: s.rollNo,
      classId: s.classId,
      className: s.class ? s.class.name : null,
      dob: s.dob,
      gender: s.gender,
    }))
  );
});


// GET /api/students/:id (full profile)
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const s = await prisma.student.findUnique({
    where: { id },
    include: {
      user: true,
      class: true,
      Attendance: true,
    },
  });

  if (!s) {
    return res.status(404).json({ message: "Student not found" });
  }

  res.json({
    id: s.id,
    rollNo: s.rollNo,
    classId: s.classId,
    className: s.class ? s.class.name : null,
    name: s.user.name,
    email: s.user.email,
    phone: s.user.phone,
    address: s.user.address,
    dob: s.dob,
    gender: s.gender,
    parentName: s.parentName,
    parentPhone: s.parentPhone,
  });
});

// POST /api/students (admin only)
router.post("/", requireRole("ADMIN"), async (req, res) => {
  const {
    name,
    email,
    rollNo,
    classId,
    // profile fields
    phone,
    address,
    dob,
    gender,
    parentName,
    parentPhone,
  } = req.body;

  if (!name || !email || !rollNo) {
    return res.status(400).json({ message: "name, email, rollNo are required" });
  }

  const hashed = await bcrypt.hash("student123", 10);

  const data = {
    rollNo,
    dob: dob || null,
    gender: gender || null,
    parentName: parentName || null,
    parentPhone: parentPhone || null,
    user: {
      create: {
        email,
        password: hashed,
        name,
        role: "STUDENT",
        phone: phone || null,
        address: address || null,
      },
    },
  };

  if (classId) {
    data.class = {
      connect: { id: parseInt(classId, 10) },
    };
  }

  const s = await prisma.student.create({
    data,
    include: { user: true, class: true },
  });

  res.status(201).json({
    id: s.id,
    name: s.user.name,
    email: s.user.email,
    rollNo: s.rollNo,
    classId: s.classId,
    className: s.class ? s.class.name : null,
  });
});

// PUT /api/students/:id (admin only - update profile)
router.put("/:id", requireRole("ADMIN"), async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const {
    name,
    email,
    rollNo,
    classId,
    phone,
    address,
    dob,
    gender,
    parentName,
    parentPhone,
  } = req.body;

  const student = await prisma.student.findUnique({
    where: { id },
    include: { user: true },
  });

  if (!student) {
    return res.status(404).json({ message: "Student not found" });
  }

  const data = {
    rollNo: rollNo ?? student.rollNo,
    dob: dob ?? student.dob,
    gender: gender ?? student.gender,
    parentName: parentName ?? student.parentName,
    parentPhone: parentPhone ?? student.parentPhone,
  };

  if (classId !== undefined) {
    if (classId === null) {
      data.class = { disconnect: true };
    } else {
      data.class = { connect: { id: parseInt(classId, 10) } };
    }
  }

  const updated = await prisma.student.update({
    where: { id },
    data,
    include: {
      user: true,
      class: true,
    },
  });

  // update user base fields
  await prisma.user.update({
    where: { id: student.userId },
    data: {
      name: name ?? student.user.name,
      email: email ?? student.user.email,
      phone: phone ?? student.user.phone,
      address: address ?? student.user.address,
    },
  });

  res.json({
    id: updated.id,
    name: updated.user.name,
    email: updated.user.email,
    rollNo: updated.rollNo,
    classId: updated.classId,
    className: updated.class ? updated.class.name : null,
    phone: phone ?? student.user.phone,
    address: address ?? student.user.address,
    dob: updated.dob,
    gender: updated.gender,
    parentName: updated.parentName,
    parentPhone: updated.parentPhone,
  });
});

// DELETE /api/students/:id
router.delete("/:id", requireRole("ADMIN"), async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const student = await prisma.student.findUnique({
    where: { id },
  });

  if (!student) {
    return res.status(404).json({ message: "Student not found" });
  }

  await prisma.student.delete({ where: { id } });
  await prisma.user.delete({ where: { id: student.userId } });

  res.json({ message: "Student deleted" });
});

module.exports = router;
