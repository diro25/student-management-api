
const express = require("express");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Temporary student data
let students = [
  { id: 1, name: "Abebe", age: 21, department: "Computer Science" },
  { id: 2, name: "Kebede", age: 22, department: "Software Engineering" }
];

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Student Management API"
  });
});

// READ: Get all students
app.get("/students", (req, res) => {
  res.status(200).json(students);
});

// READ: Get one student
app.get("/students/:id", (req, res) => {
  const student = students.find(s => s.id === Number(req.params.id));

  if (!student) {
    return res.status(404).json({ message: "Student not found" });
  }

  res.status(200).json(student);
});

// CREATE: Add student
app.post("/students", (req, res) => {
  const { name, age, department } = req.body;

  if (!name || !age || !department) {
    return res.status(400).json({
      message: "Name, age, and department are required"
    });
  }

  const newStudent = {
    id: students.length
      ? Math.max(...students.map(s => s.id)) + 1
      : 1,
    name,
    age,
    department
  };

  students.push(newStudent);

  res.status(201).json({
    message: "Student created successfully",
    student: newStudent
  });
});

// UPDATE: Update student
app.put("/students/:id", (req, res) => {
  const student = students.find(s => s.id === Number(req.params.id));

  if (!student) {
    return res.status(404).json({ message: "Student not found" });
  }

  const { name, age, department } = req.body;

  if (!name || !age || !department) {
    return res.status(400).json({
      message: "Name, age, and department are required"
    });
  }

  student.name = name;
  student.age = age;
  student.department = department;

  res.status(200).json({
    message: "Student updated successfully",
    student
  });
});

// DELETE: Delete student
app.delete("/students/:id", (req, res) => {
  const index = students.findIndex(s => s.id === Number(req.params.id));

  if (index === -1) {
    return res.status(404).json({ message: "Student not found" });
  }

  const deletedStudent = students.splice(index, 1)[0];

  res.status(200).json({
    message: "Student deleted successfully",
    student: deletedStudent
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
