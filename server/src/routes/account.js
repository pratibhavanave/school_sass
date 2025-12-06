const express = require("express");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const { requireRole } = require("../middleware/auth");

const prisma = new PrismaClient();
const router = express.Router();

/**
 * POST /api/account/change-password
 * Body: { currentPassword, newPassword }
 * Uses req.user.id from JWT
 */
router.post("/change-password", async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.id;

  if (!currentPassword || !newPassword) {
    return res
      .status(400)
      .json({ message: "currentPassword and newPassword are required" });
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const match = await bcrypt.compare(currentPassword, user.password);
  if (!match) {
    return res.status(400).json({ message: "Current password is incorrect" });
  }

  const hashed = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: userId },
    data: { password: hashed },
  });

  res.json({ message: "Password updated successfully" });
});

/**
 * POST /api/account/reset-password
 * Admin only.
 * Body: { userId, newPassword? }
 * If newPassword not provided, uses role-based default.
 */
router.post("/reset-password", requireRole("ADMIN"), async (req, res) => {
  const { userId, newPassword } = req.body;

  if (!userId) {
    return res.status(400).json({ message: "userId is required" });
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  let defaultPwd = "password123";
  if (user.role === "TEACHER") defaultPwd = "teacher123";
  if (user.role === "STUDENT") defaultPwd = "student123";

  const pwdToUse = newPassword || defaultPwd;
  const hashed = await bcrypt.hash(pwdToUse, 10);

  await prisma.user.update({
    where: { id: userId },
    data: { password: hashed },
  });

  res.json({
    message: "Password reset successfully",
    defaultPasswordUsed: !newPassword,
    role: user.role,
  });
});

module.exports = router;
