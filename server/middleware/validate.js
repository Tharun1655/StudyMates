const { validationResult } = require('express-validator');

/**
 * Express-validator error aggregator middleware.
 *
 * Place this AFTER your validation chain array in any route:
 *
 *   router.post('/', [body('email').isEmail()], validate, controller);
 *
 * If validation errors exist it returns a 422 response with all
 * field-level messages; otherwise calls next().
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Build a human-readable summary and include the structured array
    const details = errors.array().map((e) => ({
      field: e.path,
      message: e.msg,
      value: e.value,
    }));

    return res.status(422).json({
      success: false,
      data: details,
      message: 'Validation failed',
    });
  }

  next();
};

module.exports = validate;
