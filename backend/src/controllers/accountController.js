import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Order from '../models/Order.js';

// PUT /api/account/password (JWT required)
async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: 'Current and new password are required' });
    }

    if (newPassword.length < 6) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 6 characters long' });
    }

    if (currentPassword === newPassword) {
      return res
        .status(400)
        .json({
          message: 'New password must be different from the current one',
        });
    }

    const user = await User.findById(req.user.id).select('+passwordHash');
    if (!user)
      return res.status(401).json({ message: 'User no longer exists' });

    // 400 (not 401) so the mobile app does not treat it as an expired session
    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.status(200).json({ message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/account (JWT required, password confirmation in the body)
async function deleteAccount(req, res, next) {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ message: 'Password is required' });
    }

    const user = await User.findById(req.user.id).select('+passwordHash');
    if (!user)
      return res.status(401).json({ message: 'User no longer exists' });

    if (!(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(400).json({ message: 'Password is incorrect' });
    }

    await Order.deleteMany({ user: user._id });
    await User.deleteOne({ _id: user._id });

    res.status(200).json({ message: 'Account deleted' });
  } catch (error) {
    next(error);
  }
}

export { changePassword, deleteAccount };
