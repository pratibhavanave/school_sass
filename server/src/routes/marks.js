const express = require("express");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const router = express.Router();

/**
 * POST /api/marks/bulk
 * Body: {
 *   examId: number,
 *   marks: [
 *     { studentId: number, obtained: number, maxMarks: number }
 *   ]
 * }
 * Allowed for ADMIN and TEACHER
 */
router.post("/bulk", async (req, res) => {
  const { role } = req.user;
  if (role !== "ADMIN" && role !== "TEACHER") {
    return res
      .status(403)
      .json({ message: "Only admin/teacher can submit marks" });
  }

  const { examId, marks } = req.body;

  if (!examId || !Array.isArray(marks)) {
    return res
      .status(400)
      .json({ message: "examId and marks[] are required" });
  }

  const exam = await prisma.exam.findUnique({
    where: { id: examId },
  });

  if (!exam) {
    return res.status(404).json({ message: "Exam not found" });
  }

  // Collect all student IDs from payload
  const studentIds = Array.from(
    new Set(
      marks
        .map((m) => parseInt(m.studentId, 10))
        .filter((id) => !isNaN(id) && id > 0)
    )
  );

  // Fetch only existing students
  const existingStudents = await prisma.student.findMany({
    where: { id: { in: studentIds } },
    select: { id: true },
  });

  const validStudentIdSet = new Set(existingStudents.map((s) => s.id));

  const results = [];
  const skippedInvalidStudents = [];
  const skippedInvalidData = [];

  for (const m of marks) {
    const studentId = parseInt(m.studentId, 10);
    const obtained = parseInt(m.obtained, 10);
    const maxMarks = parseInt(m.maxMarks, 10);

    // Basic validation
    if (!studentId || isNaN(obtained) || isNaN(maxMarks)) {
      skippedInvalidData.push(m);
      continue;
    }

    // Check if student exists
    if (!validStudentIdSet.has(studentId)) {
      skippedInvalidStudents.push(studentId);
      continue;
    }

    try {
      const saved = await prisma.mark.upsert({
        where: {
          studentId_examId: {
            studentId,
            examId,
          },
        },
        update: {
          obtained,
          maxMarks,
        },
        create: {
          studentId,
          examId,
          obtained,
          maxMarks,
        },
        include: {
          exam: true,
        },
      });

      results.push(saved);
    } catch (err) {
      console.error("Error saving mark for student", studentId, err);
      // don't crash whole request, just skip this one
      skippedInvalidData.push(m);
      continue;
    }
  }

  res.json({
    message: "Marks processed",
    savedCount: results.length,
    skippedInvalidStudents: Array.from(new Set(skippedInvalidStudents)),
    skippedInvalidData,
  });
});

/**
 * GET /api/marks/by-student/:id
 * Full report-card style data for one student
 */
router.get("/by-student/:id", async (req, res) => {
  const studentId = parseInt(req.params.id, 10);

  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: {
      user: true,
      class: true,
    },
  });

  if (!student) {
    return res.status(404).json({ message: "Student not found" });
  }

  const marks = await prisma.mark.findMany({
    where: { studentId },
    include: {
      exam: true,
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  if (marks.length === 0) {
    return res.json({
      student: {
        id: student.id,
        name: student.user.name,
        rollNo: student.rollNo,
        className: student.class ? student.class.name : null,
      },
      terms: [],
      totalMax: 0,
      totalObtained: 0,
      percentage: 0,
    });
  }

  let totalMax = 0;
  let totalObtained = 0;

  const termMap = {}; // term => { exams: [], totalMax, totalObtained }

  for (const m of marks) {
    const term = m.exam.term || "General";
    if (!termMap[term]) {
      termMap[term] = {
        term,
        exams: [],
        totalMax: 0,
        totalObtained: 0,
      };
    }

    const row = {
      examId: m.examId,
      examName: m.exam.name,
      subject: m.exam.subject,
      date: m.exam.date,
      obtained: m.obtained,
      maxMarks: m.maxMarks,
      percentage: m.maxMarks
        ? Math.round((m.obtained / m.maxMarks) * 100)
        : 0,
    };

    termMap[term].exams.push(row);
    termMap[term].totalMax += m.maxMarks;
    termMap[term].totalObtained += m.obtained;

    totalMax += m.maxMarks;
    totalObtained += m.obtained;
  }

  const terms = Object.values(termMap).map((t) => ({
    ...t,
    percentage: t.totalMax
      ? Math.round((t.totalObtained / t.totalMax) * 100)
      : 0,
  }));

  const overallPercentage = totalMax
    ? Math.round((totalObtained / totalMax) * 100)
    : 0;

  res.json({
    student: {
      id: student.id,
      name: student.user.name,
      rollNo: student.rollNo,
      className: student.class ? student.class.name : null,
    },
    terms,
    totalMax,
    totalObtained,
    percentage: overallPercentage,
  });
});


/**
 * GET /api/marks/by-exam/:id
 * Returns marks per student for a given exam, with student basic info
 */
router.get("/by-exam/:id", async (req, res) => {
  const examId = parseInt(req.params.id, 10);

  const exam = await prisma.exam.findUnique({
    where: { id: examId },
  });

  if (!exam) {
    return res.status(404).json({ message: "Exam not found" });
  }

  const marks = await prisma.mark.findMany({
    where: { examId },
    include: {
      student: {
        include: {
          user: true,
          class: true,
        },
      },
    },
    orderBy: {
      studentId: "asc",
    },
  });

  res.json({
    exam: {
      id: exam.id,
      name: exam.name,
      subject: exam.subject,
      term: exam.term,
      date: exam.date,
      classId: exam.classId,
    },
    rows: marks.map((m) => ({
      studentId: m.studentId,
      studentName: m.student.user.name,
      rollNo: m.student.rollNo,
      obtained: m.obtained,
      maxMarks: m.maxMarks,
    })),
  });
});


module.exports = router;
