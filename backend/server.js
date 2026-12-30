const { app, connectDB } = require("./app");

const PORT = process.env.PORT || 5000;

connectDB().catch(() => {
  // Error already logged inside connectDB
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
