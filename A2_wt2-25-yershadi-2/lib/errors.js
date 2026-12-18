// Errors that carry an HTTP status. The central error handler understands them.
export class AppError extends Error {
  constructor(status, errorName, message, details = []) {
    super(message);
    this.status = status;
    this.errorName = errorName;
    this.details = details; // [{ field, message }]
  }
}

export class BadRequestError extends AppError {
  constructor(message = "Bad request", details = []) {
    super(400, "BadRequest", message, details);
  }
}

export class ValidationError extends AppError {
  constructor(details = [], message = "Validation failed") {
    super(400, "ValidationError", message, details);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Not found") {
    super(404, "NotFound", message);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Conflict", details = []) {
    super(409, "Conflict", message, details);
  }
}
