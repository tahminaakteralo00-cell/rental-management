import ApiError from "../utils/ApiError.js";

export const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

export const globalErrorHandler = (err, req, res, next) => {
  let error = err;

  if (err.name === "CastError") error = new ApiError(400, "Invalid resource ID.");
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "Field";
    error = new ApiError(409, `${field} already exists.`);
  }
  if (err.name === "ValidationError") {
    error = new ApiError(400, Object.values(err.errors).map((e) => e.message).join(", "));
  }
  if (err.name === "JsonWebTokenError") error = new ApiError(401, "Invalid token.");

  const statusCode = error.statusCode || 500;
  const message = statusCode === 500 && process.env.NODE_ENV === "production"
    ? "Internal server error."
    : error.message || "Something went wrong.";

  if (process.env.NODE_ENV !== "production") console.error(err);
  res.status(statusCode).json({
    success: false,
    message,
    ...(error.errors?.length ? { errors: error.errors } : {}),
  });
};
