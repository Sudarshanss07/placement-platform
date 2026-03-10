const express = require("express");
const User = require("../models/User");
const { authRequired, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authRequired);

// student self-profile
router.get("/me", requireRole("student"), (req, res) => {
  res.json(req.user.toSafeObject());
});

// admin: list all students
router.get("/", requireRole("admin"), async (req, res) => {
  try {
    const students = await User.find({ role: "student" }).sort({ createdAt: -1 });
    res.json(students.map((student) => student.toSafeObject()));
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch students", error: error.message });
  }
});

// admin: delete student
router.delete("/:id", requireRole("admin"), async (req, res) => {
  try {
    const deletedStudent = await User.findOneAndDelete({
      _id: req.params.id,
      role: "student",
    });

    if (!deletedStudent) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({ message: "Student deleted" });
  } catch (error) {
    res.status(400).json({ message: "Failed to delete student", error: error.message });
  }
});

module.exports = router;
