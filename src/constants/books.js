export const BOOK_LIMITS = {
  nameMax: 150,
  authorMax: 100,
  descriptionMax: 2000,
  quantityMax: 100000,
  priceMax: 1000000,
  evaluationMin: 0,
  evaluationMax: 5,
  imageMaxMb: 2,
};

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const BOOK_SEARCH_FIELDS = [
  { value: 'all', label: 'All fields' },
  { value: 'name', label: 'Name' },
  { value: 'author', label: 'Author' },
  { value: 'quantity', label: 'Quantity' },
  { value: 'price', label: 'Price' },
  { value: 'id', label: 'ID' },
];

// Search fields that accept only numbers (the search box filters out letters for them)
export const NUMERIC_SEARCH_FIELDS = ['quantity', 'price', 'id'];
