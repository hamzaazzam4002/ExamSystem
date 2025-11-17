const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const usersData = [
    { name: 'أ. محمد علي', email: 'teacher@example.com', password: 'password', role: 'teacher' },
    { name: 'أ. فاطمة أحمد', email: 'fatima.teacher@example.com', password: 'strongpassword123', role: 'teacher' },
    { studentIdentifier: 'student1', name: 'أحمد محمود', password: '123', role: 'student', classroomId: 'class1' },
    { studentIdentifier: 'student2', name: 'فاطمة الزهراء', password: '123', role: 'student', classroomId: 'class1' },
    { studentIdentifier: 'student3', name: 'خالد وليد', password: '123', role: 'student', classroomId: 'class2' },
];

const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    console.log('Database connected...');

    await User.deleteMany();
    console.log('Existing users destroyed...');

    // The 'save' middleware for password hashing is triggered by 'create', not 'insertMany'
    for (const userData of usersData) {
        await User.create(userData);
    }

    console.log('Data Imported successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error during data import: ${error}`);
    process.exit(1);
  }
};

importData();
