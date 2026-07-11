const User = require('../models/User');
const { generateToken } = require('../middlewares/auth');
const { sendSuccess } = require('../utils/response');
const AppError = require('../utils/AppError');
const { safeLog } = require('../services/activityBridge');

const generateTenantId = () => `tenant_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

const register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, tenantId, companyName } = req.body;

    const existing = await User.findOne({ email });
    if (existing) throw new AppError('Email already registered', 409);

    const newTenantId = tenantId || generateTenantId();

    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
      tenantId: newTenantId,
      role: 'admin',
    });

    await safeLog({
      tenantId: newTenantId,
      entityType: 'Workspace',
      entityId: user._id,
      action: 'Created',
      title: 'Workspace Created',
      description: `Workspace created by ${firstName} ${lastName}`,
      metadata: { companyName: companyName || '' },
      user,
      req,
      visibility: 'System',
      isSystemGenerated: true,
    });

    const token = generateToken(user._id);

    sendSuccess(
      res,
      { user: user.toSafeObject(), token },
      'Registration successful',
      201
    );
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw new AppError('Invalid email or password', 401);
    }

    if (!user.isActive) throw new AppError('Account is deactivated', 401);

    const token = generateToken(user._id);

    await safeLog({
      tenantId: user.tenantId,
      entityType: 'User',
      entityId: user._id,
      action: 'Login',
      title: 'User Login',
      description: `${user.firstName} ${user.lastName} logged in`,
      metadata: {},
      user,
      req,
      visibility: 'System',
      isSystemGenerated: true,
    });

    sendSuccess(res, { user: user.toSafeObject(), token }, 'Login successful');
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res) => {
  sendSuccess(res, { user: req.user.toSafeObject() });
};

const getTenantUsers = async (req, res, next) => {
  try {
    const users = await User.find({ tenantId: req.user.tenantId, isActive: true }).select(
      'firstName lastName email role'
    );
    sendSuccess(res, { users });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, getTenantUsers };
