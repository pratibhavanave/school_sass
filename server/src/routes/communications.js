const express = require("express");
const router = express.Router();
const { PrismaClient, CommunicationVisibility } = require("@prisma/client");

const prisma = new PrismaClient();

/**
 * GET /api/communications/student/:studentId
 * - ADMIN / TEACHER: see all notes for that student
 * - STUDENT: see only visibility = STUDENT for themselves
 */
router.get("/student/:studentId", async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const { role, id: userId } = user;
    const studentId = Number(req.params.studentId);
    if (Number.isNaN(studentId)) {
      return res.status(400).json({ message: "Invalid studentId" });
    }

    // Ensure student exists
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: { user: true },
    });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    let where = { studentId };

    // If logged in as the student, restrict to visibility = STUDENT + matching user
    if (role === "STUDENT") {
      if (student.userId !== userId) {
        return res.status(403).json({ message: "Not allowed" });
      }
      where.visibility = CommunicationVisibility.STUDENT;
    }

    const notes = await prisma.studentCommunication.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        createdBy: {
          select: { id: true, name: true, role: true, email: true },
        },
      },
    });

    res.json(notes);
  } catch (err) {
    console.error("GET /communications/student/:studentId error:", err);
    res.status(500).json({ message: "Failed to load communications" });
  }
});

/**
 * POST /api/communications/student/:studentId
 * Body:
 * {
 *   type?: "NOTE" | "CALL" | "MEETING" | "WHATSAPP" | "EMAIL"
 *   channel?: "PORTAL" | "PHONE" | "WHATSAPP" | "EMAIL" | "OTHER"
 *   subject?: string
 *   body: string
 *   visibility?: "INTERNAL" | "STUDENT"
 *   followUpDate?: string (ISO)
 *   isImportant?: boolean
 * }
 *
 * Only ADMIN / TEACHER can create notes.
 */
router.post("/student/:studentId", async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const { role, id: userId } = user;

    if (role !== "ADMIN" && role !== "TEACHER") {
      return res
        .status(403)
        .json({ message: "Only admin/teacher can add communications" });
    }

    const studentId = Number(req.params.studentId);
    if (Number.isNaN(studentId)) {
      return res.status(400).json({ message: "Invalid studentId" });
    }

    const {
      type = "NOTE",
      channel = "PORTAL",
      subject,
      body,
      visibility = "INTERNAL",
      followUpDate,
      isImportant = false,
    } = req.body || {};

    if (!body || typeof body !== "string" || body.trim().length === 0) {
      return res.status(400).json({ message: "body is required" });
    }

    const followUp =
      followUpDate && followUpDate.trim()
        ? new Date(followUpDate)
        : null;

    const note = await prisma.studentCommunication.create({
      data: {
        studentId,
        createdById: userId,
        type,
        channel,
        subject,
        body: body.trim(),
        visibility,
        followUpDate: followUp,
        isImportant: Boolean(isImportant),
      },
      include: {
        createdBy: {
          select: { id: true, name: true, role: true, email: true },
        },
      },
    });

    res.status(201).json(note);
  } catch (err) {
    console.error("POST /communications/student/:studentId error:", err);
    res.status(500).json({ message: "Failed to add communication" });
  }
});

/**
 * DELETE /api/communications/:id
 * Optional: only ADMIN can delete notes
 */
router.delete("/:id", async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const { role } = user;
    if (role !== "ADMIN") {
      return res
        .status(403)
        .json({ message: "Only admin can delete communications" });
    }

    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    await prisma.studentCommunication.delete({
      where: { id },
    });

    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /communications/:id error:", err);
    res.status(500).json({ message: "Failed to delete communication" });
  }
});

module.exports = router;
