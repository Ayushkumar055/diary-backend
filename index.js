const express = require("express");
const db = require("./config/prisma");

const app = express();
app.use(express.json());

// Home route
app.get("/", async (req, res) => {
  const allStudentCount = await db.student.count();
  const allEntryCount = await db.diaryEntry.count({ where: { isDeleted: false } });

  return res.send(
    allStudentCount
      ? `Bhai accha product hai! Total students: ${allStudentCount}, Total College Diary entries: ${allEntryCount}`
      : `Bekar product. Koi student nhi hai, band krdo ye College Diary!`,
  );
});

// Get all students
app.get("/students", async (req, res) => {
  const students = await db.student.findMany();
  return res.json(students);
});

// Get single student by id
app.get("/students/:id", async (req, res) => {
  const student = await db.student.findUnique({
    where: { id: Number(req.params.id) },
  });
  if (!student) return res.status(404).json({ message: "Student nahi mila!" });
  return res.json(student);
});

// Get all diary entries
app.get("/entries", async (req, res) => {
  const entries = await db.diaryEntry.findMany({
    where: { isDeleted: false },
  });
  return res.json(entries);
});

// Get all entries of a specific student
app.get("/students/:id/entries", async (req, res) => {
  const entries = await db.diaryEntry.findMany({
    where: {
      student_id: Number(req.params.id),
      isDeleted: false,
    },
  });
  return res.json(entries);
});

// Login
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const student = await db.student.findUnique({
    where: { email },
  });

  if (!student) {
    return res.status(404).json({ message: "Bhai ye email toh hai hi nahi!" });
  }

  if (student.password !== password) {
    return res.status(401).json({ message: "Bhai password galat hai, dimag lagao!" });
  }

  return res.status(200).json({
    message: `Welcome back ${student.name}! College Diary mein aapka swagat hai 🎉`,
    student,
  });
});

// Register
app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await db.student.findUnique({ where: { email } });
  if (existing) {
    return res.status(400).json({ message: "Bhai ye email toh pehle se registered hai!" });
  }

  const student = await db.student.create({
    data: { name, email, password },
  });

  return res.status(201).json({
    message: `Welcome ${student.name}! College Diary mein registration ho gaya 🎉`,
    student,
  });
});

// Soft delete diary entry
app.delete("/entries/:id", async (req, res) => {
  const entry = await db.diaryEntry.findUnique({
    where: { entry_id: Number(req.params.id) },
  });

  if (!entry) {
    return res.status(404).json({ message: "Entry nahi mili!" });
  }

  if (entry.isDeleted) {
    return res.status(400).json({ message: "Bhai ye entry pehle se delete ho chuki hai!" });
  }

  await db.diaryEntry.update({
    where: { entry_id: Number(req.params.id) },
    data: { isDeleted: true },
  });

  return res.status(200).json({ message: "College Diary entry soft delete ho gayi! 🗑️" });
});

app.listen(3000, () => {
  console.log("College Diary server is running on port 3000");
});