const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const Book = require("./models/Book");
const Issue = require("./models/Issue");
const User = require("./models/User");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/college_lms";

let connectPromise = null;

async function seedIfEmpty() {
  // create a default librarian account if none exists
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    await User.create({ username: "admin", password: "admin123" });
  }

  // add a few sample books if collection is empty
  const bookCount = await Book.countDocuments();
  if (bookCount === 0) {
    await Book.insertMany([
      {
        title: "Data Structures & Algorithms",
        author: "Narasimha Karumanchi",
        image: "/covers/dsa.svg",
      },
      {
        title: "Database System Concepts",
        author: "Abraham Silberschatz",
        image: "/covers/dbms.svg",
      },
      {
        title: "Operating System Concepts",
        author: "Peter B. Galvin",
        image: "/covers/os.svg",
      },
    ]);
  }
}

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }
  if (!connectPromise) {
    connectPromise = mongoose
      .connect(MONGO_URI)
      .then(async () => {
        console.log("MongoDB connected");
        await seedIfEmpty();
      })
      .catch((err) => {
        connectPromise = null;
        console.log("DB error:", err.message);
        throw err;
      });
  }
  await connectPromise;
}

const app = express();
app.use(cors());
app.use(express.json());

const router = express.Router();

// register a new user
router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password required" });
    }
    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(400).json({ message: "Username already exists" });
    }
    // simple storage for assessment demo (use bcrypt in production)
    const user = new User({ username, password });
    await user.save();
    res.status(201).json({ username: user.username });
  } catch (err) {
    res.status(500).json({ message: "Failed to register" });
  }
});

// login user
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password required" });
    }
    const user = await User.findOne({ username });
    if (!user || user.password !== password) {
      return res.status(401).json({ message: "Invalid username or password" });
    }
    res.json({ username: user.username });
  } catch (err) {
    res.status(500).json({ message: "Login failed" });
  }
});

// get all books
router.get("/books", async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: "Failed to load books" });
  }
});

// add a book
router.post("/books", async (req, res) => {
  try {
    const { title, author, image } = req.body;
    if (!title || !author) {
      return res.status(400).json({ message: "Title and author are required" });
    }
    const book = new Book({ title, author, image: image || "" });
    await book.save();
    res.status(201).json(book);
  } catch (err) {
    res.status(500).json({ message: "Failed to add book" });
  }
});

// get all issued/returned records
router.get("/issues", async (req, res) => {
  try {
    const issues = await Issue.find().populate("bookId").sort({ issueDate: -1 });
    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: "Failed to load records" });
  }
});

// issue a book
router.post("/issue", async (req, res) => {
  try {
    const { bookId, studentName, rollNo } = req.body;
    if (!bookId || !studentName || !rollNo) {
      return res.status(400).json({ message: "Fill all fields" });
    }

    const book = await Book.findById(bookId);
    if (!book || !book.available) {
      return res.status(400).json({ message: "Book is not available" });
    }

    const issue = new Issue({ bookId, studentName, rollNo });
    await issue.save();

    book.available = false;
    await book.save();

    res.status(201).json(issue);
  } catch (err) {
    res.status(500).json({ message: "Failed to issue book" });
  }
});

// return a book
router.put("/return/:id", async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ message: "Record not found" });
    }
    if (issue.status === "Returned") {
      return res.status(400).json({ message: "Already returned" });
    }

    issue.status = "Returned";
    issue.returnDate = new Date();
    await issue.save();

    const book = await Book.findById(issue.bookId);
    if (book) {
      book.available = true;
      await book.save();
    }

    res.json(issue);
  } catch (err) {
    res.status(500).json({ message: "Failed to return book" });
  }
});

// Mount router for local (/), /api, and Netlify Function paths
app.use("/api", router);
app.use("/.netlify/functions/api", router);
app.use("/", router);

module.exports = { app, connectDB };
