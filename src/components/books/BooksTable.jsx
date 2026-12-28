import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import BookCover from "./BookCover";
import { formatCurrency, formatDecimal } from "@/utils/format";
import "./BooksTable.css";

/** Responsive book-card collection. Selecting a card opens its details dialog. */
export default function BooksTable({
  books,
  loading,
  error,
  onRetry,
  onSelect,
  emptyAction,
  isFiltered,
}) {
  if (loading) {
    return (
      <div className="books-grid" aria-label="Loading books">
        {Array.from({ length: 6 }, (_, i) => (
          <div className="book-card book-card--skeleton" key={i}>
            <span />
            <div>
              <i />
              <i />
              <i />
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (error) {
    return (
      <div className="books-state">
        <p>{error.message}</p>
        <Button size="sm" variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }
  if (!books?.length) {
    return (
      <div className="books-state">
        <Icon name="book" size={30} />
        <strong>
          {isFiltered ? "No books match your search" : "No books yet"}
        </strong>
        <p>
          {isFiltered
            ? "Try a different keyword or clear the filters."
            : "Add your first book to start building the library."}
        </p>
        {emptyAction}
      </div>
    );
  }

  return (
    <div className="books-grid">
      {books.map((book) => (
        <button
          type="button"
          className="book-card"
          key={book.id}
          onClick={() => onSelect(book)}
        >
          <BookCover
            src={book.imageUrl}
            alt={`${book.name} cover`}
            width={92}
          />
          <span className="book-card__content">
            <span className="book-card__topline">
              <span className="book-card__category">
                {book.categoryName || "Uncategorized"}
              </span>
              <span className="book-card__id">#{book.id}</span>
            </span>
            <strong className="book-card__title">{book.name}</strong>
            <span className="book-card__author">by {book.author}</span>
            <span className="book-card__description">
              {book.description || "No description available."}
            </span>
            <span className="book-card__meta">
              <strong>{formatCurrency(book.price)}</strong>
              <span>
                {book.quantity === 0 ? (
                  <Badge tone="danger">Out of stock</Badge>
                ) : (
                  `${book.quantity} in stock`
                )}
              </span>
            </span>
            <span className="book-card__rating">
              <Icon name="star" size={14} /> {formatDecimal(book.evaluation)}{" "}
              <span>·</span> View details <Icon name="chevronRight" size={14} />
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
