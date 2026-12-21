// turns ?page=2&limit=10 into safe numbers
export const parsePagination = (query, { defaultLimit = 10, maxLimit = 50 } = {}) => {
  // parseInt turns "2" into 2, and nonsense like "abc" into NaN, which "|| 1" replaces
  const page = Math.max(1, parseInt(query.page, 10) || 1);

  // clamp the limit between 1 and maxLimit, so nobody can ask for 1,000,000 rows
  const limit = Math.min(maxLimit, Math.max(1, parseInt(query.limit, 10) || defaultLimit));

  // page 1 skips 0 rows, page 2 skips one full page, and so on
  return { page, limit, skip: (page - 1) * limit };
};

// the totals the frontend needs to draw "Page 2 of 4" and the buttons
export const buildPagination = (total, page, limit) => {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    total,
    page,
    limit,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
};

// makes search text safe to use inside a regex pattern
export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// trims the search text, and only accepts a plain short string
export const cleanSearch = (value) =>
  typeof value === "string" ? value.trim().slice(0, 50) : "";