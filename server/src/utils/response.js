/**
 * Formats and sends a success response.
 * @param {Object} res - Express response object
 * @param {string} message - Human-readable success message
 * @param {Object|Array} [data={}] - Response data payload
 * @param {number} [statusCode=200] - HTTP status code
 */
const sendSuccess = (res, message, data = {}, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

/**
 * Formats and sends an error response.
 * @param {Object} res - Express response object
 * @param {string} message - Human-readable error message
 * @param {Array} [errors=[]] - Array of validation or detailed error objects
 * @param {number} [statusCode=500] - HTTP status code
 */
const sendError = (res, message, errors = [], statusCode = 500) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors
  });
};

module.exports = {
  sendSuccess,
  sendError
};
