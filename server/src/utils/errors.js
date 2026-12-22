export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}
export const badRequest = (msg) => new ApiError(400, 'VALIDATION_ERROR', msg);
export const unauthorized = (msg = 'Please log in to continue.') => new ApiError(401, 'UNAUTHORIZED', msg);
export const forbidden = (msg = 'You do not have permission to do this.') => new ApiError(403, 'FORBIDDEN', msg);
export const notFound = (msg = 'Not found.') => new ApiError(404, 'NOT_FOUND', msg);
export const conflict = (code, msg) => new ApiError(409, code, msg);
export const unprocessable = (code, msg) => new ApiError(422, code, msg);
