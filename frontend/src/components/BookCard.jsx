function BookCard({ book, onSelect }) {
  const imageSrc = book.image ? book.image : "/covers/default.svg";

  return (
    <div className="book-card">
      <img
        src={imageSrc}
        alt={book.title}
        className="book-img"
        onError={(e) => {
          e.target.src = "/covers/default.svg";
        }}
      />
      <div className="book-info">
        <h3>{book.title}</h3>
        <p className="author">{book.author}</p>
        <p className={book.available ? "status ok" : "status out"}>
          {book.available ? "Available" : "Issued"}
        </p>
        {book.available && onSelect && (
          <button type="button" onClick={() => onSelect(book._id)}>
            Select to Issue
          </button>
        )}
      </div>
    </div>
  );
}

export default BookCard;
