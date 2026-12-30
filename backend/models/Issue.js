const mongoose = require("mongoose");

const issueSchema = new mongoose.Schema({
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
  studentName: { type: String, required: true },
  rollNo: { type: String, required: true },
  issueDate: { type: Date, default: Date.now },
  returnDate: { type: Date, default: null },
  status: { type: String, default: "Issued" },
});

module.exports = mongoose.model("Issue", issueSchema);
