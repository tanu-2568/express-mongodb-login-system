const express = require("express");
const path = require("path");
const collection = require("./config"); // MongoDB model
const bcrypt = require("bcrypt");

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Static files
app.use(express.static("public"));

// Set EJS as view engine
app.set("view engine", "ejs");

// Routes
app.get("/", (req, res) => {
  res.render("login");
});

app.get("/signup", (req, res) => {
  res.render("signup");
});

// Register User
app.post("/signup", async (req, res) => {
  const data = {
    name: req.body.username,
    password: req.body.password,
  };

  // Check if username exists
  const existingUser = await collection.findOne({ name: data.name });

  if (existingUser) {
    res.send("User already exists. Please choose a different username.");
  } else {
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(data.password, saltRounds);
    data.password = hashedPassword;

    try {
      const userdata = await collection.insertMany(data);
      console.log(userdata);
      res.send("User registered successfully");
    } catch (err) {
      console.error("Error inserting user:", err);
      res.send("Error registering user");
    }
  }
});

// Login User
app.post("/login", async (req, res) => {
  try {
    const check = await collection.findOne({ name: req.body.username });

    if (!check) {
      return res.send("Username not found");
    }

    const isPasswordMatch = await bcrypt.compare(
      req.body.password,
      check.password
    );

    if (!isPasswordMatch) {
      res.send("Wrong password");
    } else {
      res.render("home");
    }
  } catch (err) {
    console.error("Login error:", err);
    res.send("Wrong details");
  }
});

// Start Server
const port = 5000;
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
