const express = require("express");

const router = express.Router();

// ---------- Data (kept in memory, so it resets when the server restarts) ----------
let students = [
  { id: 1, name: "Hana Bekele", email: "hana.bekele@example.com", age: 21, course: "Frontend Development" },
  { id: 2, name: "Dawit Alemu", email: "dawit.alemu@example.com", age: 22, course: "Backend Development" },
  { id: 3, name: "Sara Tadesse", email: "sara.tadesse@example.com", age: 20, course: "Data Science" },
];
let nextId = 4;

// ---------- Helpers ----------
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isNonEmptyString = (value) => typeof value === "string" && value.trim() !== "";

// Always work with a plain object, even when the client sends no body or an array
const getBody = (req) =>
  req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};

// Returns a list of problems (an empty list means the data is valid).
// With partial = true (PATCH) only the fields that were sent are checked.
const validateStudent = (data, partial = false) => {
  const errors = [];
  const sent = (field) => data[field] !== undefined;

  if (!partial || sent("name")) {
    if (!isNonEmptyString(data.name) || data.name.trim().length < 2) {
      errors.push("name is required and must have at least 2 characters");
    }
  }
  if (!partial || sent("email")) {
    if (typeof data.email !== "string" || !EMAIL_PATTERN.test(data.email.trim())) {
      errors.push("email is required and must be a valid email address");
    }
  }
  if (!partial || sent("age")) {
    if (!Number.isInteger(data.age) || data.age < 15 || data.age > 100) {
      errors.push("age is required and must be a whole number between 15 and 100");
    }
  }
  if (!partial || sent("course")) {
    if (!isNonEmptyString(data.course)) {
      errors.push("course is required and must be a non-empty text");
    }
  }
  return errors;
};

const emailTaken = (email, ignoreIndex = -1) =>
  students.some((student, index) => index !== ignoreIndex && student.email === email);

// ---------- Runs for every route that has :id ----------
// Checks the id, finds the student, and stops with 400 or 404 when it cannot continue.
router.param("id", (req, res, next, value) => {
  if (!/^\d+$/.test(value)) {
    return res.status(400).json({ error: "Student id must be a positive whole number." });
  }

  const id = Number(value);
  const index = students.findIndex((student) => student.id === id);

  if (index === -1) {
    return res.status(404).json({ error: `Student with id ${id} not found.` });
  }

  req.studentIndex = index;
  next();
});

// ---------- READ: all students (optional ?course= and ?search=) ----------
router.get("/", (req, res) => {
  const { course, search } = req.query;
  let result = students;

  if (course) {
    result = result.filter((s) => s.course.toLowerCase() === String(course).toLowerCase());
  }
  if (search) {
    result = result.filter((s) => s.name.toLowerCase().includes(String(search).toLowerCase()));
  }

  res.json({ count: result.length, students: result });
});

// ---------- READ: one student ----------
router.get("/:id", (req, res) => {
  res.json(students[req.studentIndex]);
});

// ---------- CREATE ----------
router.post("/", (req, res) => {
  const data = getBody(req);
  const errors = validateStudent(data);

  if (errors.length > 0) {
    return res.status(400).json({ error: "Validation failed.", details: errors });
  }

  const email = data.email.trim().toLowerCase();
  if (emailTaken(email)) {
    return res.status(409).json({ error: "A student with this email already exists." });
  }

  const student = {
    id: nextId++,
    name: data.name.trim(),
    email,
    age: data.age,
    course: data.course.trim(),
  };
  students.push(student);

  res.status(201).location(`/students/${student.id}`).json(student);
});

// ---------- UPDATE: replace all fields ----------
router.put("/:id", (req, res) => {
  const data = getBody(req);
  const errors = validateStudent(data);

  if (errors.length > 0) {
    return res.status(400).json({ error: "Validation failed.", details: errors });
  }

  const email = data.email.trim().toLowerCase();
  if (emailTaken(email, req.studentIndex)) {
    return res.status(409).json({ error: "A student with this email already exists." });
  }

  const updated = {
    id: students[req.studentIndex].id,
    name: data.name.trim(),
    email,
    age: data.age,
    course: data.course.trim(),
  };
  students[req.studentIndex] = updated;

  res.json(updated);
});

// ---------- UPDATE: change only some fields ----------
router.patch("/:id", (req, res) => {
  const data = getBody(req);
  const allowed = ["name", "email", "age", "course"];

  if (!allowed.some((field) => data[field] !== undefined)) {
    return res.status(400).json({
      error: `Send at least one field to update: ${allowed.join(", ")}.`,
    });
  }

  const errors = validateStudent(data, true);
  if (errors.length > 0) {
    return res.status(400).json({ error: "Validation failed.", details: errors });
  }

  const current = students[req.studentIndex];
  const email = data.email !== undefined ? data.email.trim().toLowerCase() : current.email;

  if (emailTaken(email, req.studentIndex)) {
    return res.status(409).json({ error: "A student with this email already exists." });
  }

  const updated = {
    ...current,
    name: data.name !== undefined ? data.name.trim() : current.name,
    email,
    age: data.age !== undefined ? data.age : current.age,
    course: data.course !== undefined ? data.course.trim() : current.course,
  };
  students[req.studentIndex] = updated;

  res.json(updated);
});

// ---------- DELETE ----------
router.delete("/:id", (req, res) => {
  const [removed] = students.splice(req.studentIndex, 1);
  res.json({ message: "Student deleted successfully.", student: removed });
});

module.exports = router;
