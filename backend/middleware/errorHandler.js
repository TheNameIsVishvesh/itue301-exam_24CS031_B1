function errorHandler(err, req, res, next) {
  // Mongoose ValidationError -> 400
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join('; ') || 'Validation error.',
    });
  }

  // Mongoose Duplicate Key Error (11000) -> 409
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${field}. Record already exists.`,
    });
  }

  // Mongoose CastError (e.g., invalid ObjectId) -> 400
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid identifier format for ${err.path || 'parameter'}.`,
    });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? 'Internal server error.'
        : err.message || 'Request failed.',
  });
}

module.exports = errorHandler;
