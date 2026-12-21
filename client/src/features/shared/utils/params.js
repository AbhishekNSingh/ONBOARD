// removes empty values, so we send ?page=1 and not ?page=1&search=&role=
export const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== "" && value != null)
  );