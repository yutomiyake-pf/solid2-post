const apiOrigin = import.meta.env.API_ORIGIN;
if (!apiOrigin) throw new Error("API_ORIGIN is not set");
export { apiOrigin };
