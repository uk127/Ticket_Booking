const { registerUser, loginUser } = require('../services/authService');

const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email and password are required' });
    }

    const result = await registerUser({ name, email, password, role });
    return res.status(201).json({
      message: 'Registered successfully',
      token: result.token,
      user: result.user,
    });
  } catch (err) {
    const status = err.statusCode || 500;
    return res.status(status).json({ error: err.message || 'Registration failed' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const result = await loginUser({ email, password });
    return res.status(200).json({
      message: 'Logged in successfully',
      token: result.token,
      user: result.user,
    });
  } catch (err) {
    const status = err.statusCode || 500;
    return res.status(status).json({ error: err.message || 'Login failed' });
  }
};

const me = async (req, res) => {
  return res.status(200).json({ user: req.user });
};

module.exports = { register, login, me };
