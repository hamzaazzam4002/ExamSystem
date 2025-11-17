
import React, { useState } from 'react';
import { AppState, User, UserRole, Classroom, AcademicYear } from '../types';

interface StudentManagerProps {
  appState: AppState;
  setAppState: React.Dispatch<React.SetStateAction<AppState>>;
}

const StudentManager: React.FC<StudentManagerProps> = ({ appState, setAppState }) => {
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<User | null>(null);

  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [studentClassroomId, setStudentClassroomId] = useState('');

  const openAddModal = () => {
    setEditingStudent(null);
    setStudentName('');
    setStudentId(`s_${Date.now()}`);
    setStudentPassword(Math.random().toString(36).slice(-8));
    setStudentClassroomId(appState.classrooms[0]?.id || '');
    setShowStudentModal(true);
  };
  
  const openEditModal = (student: User) => {
    setEditingStudent(student);
    setStudentName(student.name);
    setStudentId(student.id);
    setStudentPassword(student.password || '');
    setStudentClassroomId(student.classroomId || '');
    setShowStudentModal(true);
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingStudent) {
      // Edit logic
      setAppState(prev => ({
        ...prev,
        users: prev.users.map(u => u.id === editingStudent.id ? { ...u, name: studentName, classroomId: studentClassroomId, password: studentPassword } : u)
      }));
    } else {
      // Add logic
      const newStudent: User = {
        id: studentId,
        name: studentName,
        password: studentPassword,
        role: UserRole.Student,
        classroomId: studentClassroomId
      };
      setAppState(prev => ({ ...prev, users: [...prev.users, newStudent] }));
    }
    setShowStudentModal(false);
  };

  const deleteStudent = (studentId: string) => {
    if (window.confirm("هل أنت متأكد من حذف هذا الطالب؟")) {
      setAppState(prev => ({
        ...prev,
        users: prev.users.filter(u => u.id !== studentId)
      }));
    }
  };

  const students = appState.users.filter(u => u.role === UserRole.Student);

  return (
    <div className="p-4 bg-white rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">إدارة الطلاب</h2>
        <button onClick={openAddModal} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          إضافة طالب جديد
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-100">
            <tr>
              <th className="py-3 px-4 text-right font-semibold text-gray-600">ID</th>
              <th className="py-3 px-4 text-right font-semibold text-gray-600">الاسم</th>
              <th className="py-3 px-4 text-right font-semibold text-gray-600">الفصل الدراسي</th>
              <th className="py-3 px-4 text-right font-semibold text-gray-600">العام الدراسي</th>
              <th className="py-3 px-4 text-center font-semibold text-gray-600">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {students.map(student => {
              const classroom = appState.classrooms.find(c => c.id === student.classroomId);
              const academicYear = appState.academicYears.find(y => y.id === classroom?.academicYearId);
              return (
                <tr key={student.id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4">{student.id}</td>
                  <td className="py-3 px-4">{student.name}</td>
                  <td className="py-3 px-4">{classroom?.name || 'غير معين'}</td>
                  <td className="py-3 px-4">{academicYear?.name || 'غير معين'}</td>
                  <td className="py-3 px-4 text-center">
                    <button onClick={() => openEditModal(student)} className="text-blue-500 hover:underline mx-2">تعديل</button>
                    <button onClick={() => deleteStudent(student.id)} className="text-red-500 hover:underline mx-2">حذف</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {students.length === 0 && <p className="text-center text-gray-500 py-4">لا يوجد طلاب مسجلون بعد.</p>}
      </div>
      
      {showStudentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-lg">
            <h3 className="text-xl font-bold mb-4">{editingStudent ? 'تعديل بيانات الطالب' : 'إضافة طالب جديد'}</h3>
            <form onSubmit={handleSaveStudent}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">الاسم الكامل</label>
                  <input type="text" value={studentName} onChange={e => setStudentName(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                </div>
                 <div>
                  <label className="block text-sm font-medium text-gray-700">ID (يجب أن يكون فريداً)</label>
                  <input type="text" value={studentId} onChange={e => setStudentId(e.target.value)} required disabled={!!editingStudent} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-100"/>
                </div>
                 <div>
                  <label className="block text-sm font-medium text-gray-700">كلمة المرور</label>
                  <input type="text" value={studentPassword} onChange={e => setStudentPassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"/>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">الفصل الدراسي</label>
                  <select value={studentClassroomId} onChange={e => setStudentClassroomId(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                    <option value="">اختر فصلاً</option>
                    {appState.classrooms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="mt-6 flex justify-end space-x-2 space-x-reverse">
                <button type="button" onClick={() => setShowStudentModal(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">إلغاء</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">حفظ</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default StudentManager;
