const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Please add a name'] 
  },
  email: { // For teachers
    type: String,
    required: function() { return this.role === 'teacher'; },
    unique: true,
    sparse: true, // Allows multiple documents to have a null value for this field
    match: [ /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please add a valid email' ]
  },
  studentIdentifier: { // Custom, human-readable ID for students
    type: String,
    required: function() { return this.role === 'student'; },
    unique: true,
    sparse: true,
  },
  role: { 
    type: String, 
    enum: ['teacher', 'student'], 
    required: true 
  },
  password: { 
    type: String, 
    required: [true, 'Please add a password'], 
    minlength: 3, 
    select: false // Don't return password by default on queries
  },
  classroomId: { 
    type: String 
  }
});

// Setup a virtual 'id' field to match frontend expectations
UserSchema.virtual('id').get(function(){
    return this._id.toHexString();
});

// Ensure virtuals are included when converting to JSON
UserSchema.set('toJSON', {
    virtuals: true,
    transform: function(doc, ret) {
        delete ret._id; // remove _id
        delete ret.__v; // remove __v
    }
});


// Encrypt password using bcrypt before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Method to match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);