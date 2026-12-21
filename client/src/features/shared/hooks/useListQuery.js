import { useCallback, useEffect, useState } from "react";
import { useDebounce } from "./useDebounce";

// keeps page, search and filters in ONE object, so any change makes exactly one request
export const useListQuery = (initialFilters = {}, pagination = null) => {
  const [query, setQuery] = useState({ page: 1, search: "", ...initialFilters });
  const [searchText, setSearchText] = useState(""); // what is typed right now
  const debouncedSearch = useDebounce(searchText, 400);

  // when the typing settles, apply it, and go back to page 1
  useEffect(() => {
    setQuery((q) => (q.search === debouncedSearch ? q : { ...q, search: debouncedSearch, page: 1 }));
  }, [debouncedSearch]);

  const setPage = useCallback((page) => setQuery((q) => ({ ...q, page })), []);

  // changing a filter always goes back to page 1
  const setFilter = useCallback(
    (name, value) => setQuery((q) => ({ ...q, [name]: value, page: 1 })),
    []
  );

  // if the page we asked for no longer exists (rows were removed), step back to the last one
  useEffect(() => {
  if (pagination && pagination.page > Math.max(1, pagination.totalPages)) {
    setQuery((q) => ({ ...q, page: Math.max(1, pagination.totalPages) }));
  }
}, [pagination]);

  return { query, searchText, setSearchText, setPage, setFilter };
};