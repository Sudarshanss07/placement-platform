const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
const studentRoutes = require("./routes/studentRoutes");
const jobRoutes = require("./routes/jobRoutes");
const communityRoutes = require("./routes/communityRoutes");

// middleware
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json());

// routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/classes", require("./routes/classRoutes"));
app.use("/api/courses", require("./routes/courseRoutes"));
app.use("/api/students", studentRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/community", communityRoutes);

// database connection
mongoose.connect(process.env.MONGO_URI)
.then(()=> console.log("MongoDB Connected"))
.catch(err => console.log(err));

app.listen(5000, () => console.log("Server running on port 5000"));
app.post("/api/test", (req, res) => {
  res.json({
    message: "API working",
    data: req.body
  });
});
