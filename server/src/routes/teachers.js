const express = require("express");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const { requireRole } = require("../middleware/auth");

const prisma = new PrismaClient();
const router = express.Router();

// GET /api/teachers
router.get("/", async (req, res) => {
  const teachers = await prisma.teacher.findMany({
    include: { user: true, classes: true },
    orderBy: { id: "asc" },
  });

  res.json(
    teachers.map((t) => ({
      id: t.id,
      name: t.user.name,
      email: t.user.email,
      subject: t.subject,
      phone: t.phone,
      qualification: t.qualification,
      classesCount: t.classes.length,
    }))
  );
});

// GET /api/teachers/:id (profile)
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const t = await prisma.teacher.findUnique({
    where: { id },
    include: { user: true, classes: true },
  });

  if (!t) {
    return res.status(404).json({ message: "Teacher not found" });
  }

  res.json({
    id: t.id,
    name: t.user.name,
    email: t.user.email,
    subject: t.subject,
    phone: t.phone ?? t.user.phone,
    basePhone: t.user.phone,
    address: t.user.address,
    dob: t.dob,
    qualification: t.qualification,
    classes: t.classes.map((c) => ({
      id: c.id,
      name: c.name,
      section: c.section,
    })),
  });
});

// POST /api/teachers (admin only)
router.post("/", requireRole("ADMIN"), async (req, res) => {
  const {
    name,
    email,
    subject,
    phone,
    address,
    dob,
    qualification,
  } = req.body;

  if (!name || !email) {
    return res.status(400).json({ message: "name and email are required" });
  }

  const hashed = await bcrypt.hash("teacher123", 10);

  const t = await prisma.teacher.create({
    data: {
      subject: subject || null,
      phone: phone || null,
      dob: dob || null,
      qualification: qualification || null,
      user: {
        create: {
          name,
          email,
          password: hashed,
          role: "TEACHER",
          phone: phone || null,
          address: address || null,
        },
      },
    },
    include: { user: true, classes: true },
  });

  res.status(201).json({
    id: t.id,
    name: t.user.name,
    email: t.user.email,
    subject: t.subject,
    phone: t.phone,
    classesCount: t.classes.length,
  });
});

// PUT /api/teachers/:id (admin only - update profile)
router.put("/:id", requireRole("ADMIN"), async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const {
    name,
    email,
    subject,
    phone,
    address,
    dob,
    qualification,
  } = req.body;

  const teacher = await prisma.teacher.findUnique({
    where: { id },
    include: { user: true },
  });

  if (!teacher) {
    return res.status(404).json({ message: "Teacher not found" });
  }

  const updated = await prisma.teacher.update({
    where: { id },
    data: {
      subject: subject ?? teacher.subject,
      phone: phone ?? teacher.phone,
      dob: dob ?? teacher.dob,
      qualification: qualification ?? teacher.qualification,
    },
    include: { user: true, classes: true },
  });

  await prisma.user.update({
    where: { id: teacher.userId },
    data: {
      name: name ?? teacher.user.name,
      email: email ?? teacher.user.email,
      phone: phone ?? teacher.user.phone,
      address: address ?? teacher.user.address,
    },
  });

  res.json({
    id: updated.id,
    name: name ?? teacher.user.name,
    email: email ?? teacher.user.email,
    subject: updated.subject,
    phone: phone ?? teacher.user.phone,
    qualification: updated.qualification,
    classesCount: updated.classes.length,
  });
});

// DELETE /api/teachers/:id
router.delete("/:id", requireRole("ADMIN"), async (req, res) => {
  const id = parseInt(req.params.id, 10);

  const teacher = await prisma.teacher.findUnique({
    where: { id },
  });

  if (!teacher) {
    return res.status(404).json({ message: "Teacher not found" });
  }

  await prisma.teacher.delete({ where: { id } });
  await prisma.user.delete({ where: { id: teacher.userId } });

  res.json({ message: "Teacher deleted" });
});

module.exports = router;
