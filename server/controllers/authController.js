const authService = require('../services/authService');
const { validateSignup, validateLogin } = require('../validators/authValidator');

const signup = async (req, res, next) => {
  try {
    const { error, value } = validateSignup(req.body);

    if (error) {
      const errors = error.details.reduce((acc, detail) => {
        acc[detail.context.key] = detail.message;
        return acc;
      }, {});
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }

    const { email, password, name, phone } = value;

    const result = await authService.signup(email, password, name, phone);

    res.status(201).json({
      success: true,
      message: 'Signup successful. Please verify your email.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { error, value } = validateLogin(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: { general: 'Email and password are required' },
      });
    }

    const { email, password } = value;

    const result = await authService.login(email, password);

    res.json({
      success: true,
      message: 'Login successful',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  signup,
  login,
};
