const User = require('../models/User');

// @desc    Register a new teacher
// @route   POST /api/auth/register
// @access  Public
exports.registerUser = async (req, res, next) => {
  const { name, email, password } = req.body;

  try {
    // Check if user already exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ success: false, message: 'هذا البريد الإلكتروني مسجل بالفعل' });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: 'teacher', // Only teachers can register
    });

    if (user) {
      res.status(201).json({
        success: true,
        data: user.toJSON(),
      });
    } else {
      res.status(400).json({ success: false, message: 'بيانات المستخدم غير صالحة' });
    }
  } catch (err) {
    console.error('Register Error:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};


// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.loginUser = async (req, res, next) => {
  const { identifier, password, role } = req.body;

  // Basic validation
  if (!identifier || !password || !role) {
    return res.status(400).json({ success: false, message: 'Please provide an identifier, password, and role' });
  }

  try {
    let user;

    // Find user by email if teacher, or by studentIdentifier if student
    if (role === 'teacher') {
      user = await User.findOne({ email: identifier }).select('+password');
    } else {
      user = await User.findOne({ studentIdentifier: identifier }).select('+password');
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'بيانات الاعتماد غير صحيحة' });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'بيانات الاعتماد غير صحيحة' });
    }
    
    // User is authenticated, send back user data (without password)
    res.status(200).json({ 
        success: true, 
        data: user.toJSON() // Use toJSON() to apply virtuals and transforms
    });

  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};