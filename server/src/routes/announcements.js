const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// Helper: filter by role
function audienceFilter(role) {
  if (role === "ADMIN") {
    // admin sees everything
    return {};
  }
  if (role === "TEACHER") {
    return {
      audience: {
        in: ["ALL", "TEACHERS"],
      },
    };
  }
  if (role === "STUDENT") {
    return {
      audience: {
        in: ["ALL", "STUDENTS"],
      },
    };
  }
  // unknown roles -> only ALL
  return { audience: "ALL" };
}

// GET /api/announcements
router.get("/", async (req, res) => {
  const { role } = req.user;

  try {
    const where = audienceFilter(role);

    const items = await prisma.announcement.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        createdBy: {
          select: { id: true, name: true, role: true },
        },
      },
      take: 50, // last 50 announcements
    });

    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load announcements" });
  }
});

// POST /api/announcements  (admin only)
router.post("/", async (req, res) => {
  const { id: userId, role } = req.user;

  if (role !== "ADMIN") {
    return res.status(403).json({ message: "Only admin can create announcements" });
  }

  const { title, body, audience } = req.body;

  if (!title || !body) {
    return res.status(400).json({ message: "Title and body are required" });
  }

  try {
    const item = await prisma.announcement.create({
      data: {
        title,
        body,
        audience: audience || "ALL",
        createdById: userId,
      },
    });
    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create announcement" });
  }
});

// DELETE /api/announcements/:id  (admin only)
router.delete("/:id", async (req, res) => {
  const { role } = req.user;

  if (role !== "ADMIN") {
    return res.status(403).json({ message: "Only admin can delete announcements" });
  }

  const id = Number(req.params.id);
  if (isNaN(id)) {
    return res.status(400).json({ message: "Invalid id" });
  }

  try {
    await prisma.announcement.delete({ where: { id } });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete announcement" });
  }
});

module.exports = router;
