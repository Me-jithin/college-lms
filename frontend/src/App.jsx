import { useEffect, useState } from "react";
import Login from "./components/Login";
import BookCard from "./components/BookCard";

const API =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "/api" : "http://localhost:5000");

function App() {
  const [user, setUser] = useState(localStorage.getItem("lmsUser") || "");

  const [books, setBooks] = useState([]);
  const [issues, setIssues] = useState([]);

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [image, setImage] = useState("");

  const [bookId, setBookId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [rollNo, setRollNo] = useState("");

  const [message, setMessage] = useState("");

  async function loadData() {
    try {
      const booksRes = await fetch(`${API}/books`);
      setBooks(await booksRes.json());

      const issuesRes = await fetch(`${API}/issues`);
      setIssues(await issuesRes.json());
    } catch (err) {
      setMessage("Cannot connect to backend server");
    }
  }

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  function handleLogin(username) {
    localStorage.setItem("lmsUser", username);
    setUser(username);
  }

  function handleLogout() {
    localStorage.removeItem("lmsUser");
    setUser("");
    setMessage("");
  }

  async function addBook(e) {
    e.preventDefault();
    try {
      const res = await fetch(`${API}/books`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, author, image }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.message);
        return;
      }
      setTitle("");
      setAuthor("");
      setImage("");
      setMessage("Book added");
      loadData();
    } catch (err) {
      setMessage("Failed to add book");
    }
  }

  async function issueBook(e) {
    e.preventDefault();
    try {
      const res = await fetch(`${API}/issue`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId, studentName, rollNo }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.message);
        return;
      }
      setBookId("");
      setStudentName("");
      setRollNo("");
      setMessage("Book issued");
      loadData();
    } catch (err) {
      setMessage("Failed to issue book");
    }
  }

  async function returnBook(id) {
    try {
      const res = await fetch(`${API}/return/${id}`, {
        method: "PUT",
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.message);
        return;
      }
      setMessage("Book returned");
      loadData();
    } catch (err) {
      setMessage("Failed to return book");
    }
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const availableBooks = books.filter((b) => b.available);

  return (
    <div className="page">
      <div className="top-bar">
        <h1>College Library Management</h1>
        <div className="user-bar">
          <span>Logged in: {user}</span>
          <button onClick={handleLogout} className="btn-gray">
            Logout
          </button>
        </div>
      </div>

      {message && <p className="msg">{message}</p>}

      <h2>Available Books ({availableBooks.length})</h2>
      {availableBooks.length === 0 ? (
        <p className="empty">No books available right now.</p>
      ) : (
        <div className="book-grid">
          {availableBooks.map((book) => (
            <BookCard key={book._id} book={book} onSelect={setBookId} />
          ))}
        </div>
      )}

      <h2>Add Book</h2>
      <form onSubmit={addBook} className="row">
        <input
          placeholder="Book Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          placeholder="Author"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          required
        />
        <input
          placeholder="Image URL (optional)"
          value={image}
          onChange={(e) => setImage(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>

      <h2>Issue Book</h2>
      <form onSubmit={issueBook} className="row">
        <select value={bookId} onChange={(e) => setBookId(e.target.value)} required>
          <option value="">Select Book</option>
          {availableBooks.map((book) => (
            <option key={book._id} value={book._id}>
              {book.title}
            </option>
          ))}
        </select>
        <input
          placeholder="Student Name"
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          required
        />
        <input
          placeholder="Roll No"
          value={rollNo}
          onChange={(e) => setRollNo(e.target.value)}
          required
        />
        <button type="submit">Issue</button>
      </form>

      <h2>Issued / Returned Books</h2>
      <table>
        <thead>
          <tr>
            <th>Book</th>
            <th>Student</th>
            <th>Roll No</th>
            <th>Issue Date</th>
            <th>Return Date</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {issues.map((item) => (
            <tr key={item._id}>
              <td>{item.bookId ? item.bookId.title : "Deleted"}</td>
              <td>{item.studentName}</td>
              <td>{item.rollNo}</td>
              <td>{new Date(item.issueDate).toLocaleDateString()}</td>
              <td>
                {item.returnDate
                  ? new Date(item.returnDate).toLocaleDateString()
                  : "-"}
              </td>
              <td>{item.status}</td>
              <td>
                {item.status === "Issued" ? (
                  <button onClick={() => returnBook(item._id)}>Return</button>
                ) : (
                  "-"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
