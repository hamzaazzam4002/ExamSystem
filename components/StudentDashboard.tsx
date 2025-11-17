
import React, { useState } from 'react';
import { AppState, User, Exam } from '../types';
import { LogoutIcon } from './icons';

interface StudentDashboardProps {
  user: User;
  appState: AppState;
  onStartExam: (examId: string) => void;
  onLogout: () => void;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ user, appState, onStartExam, onLogout }) => {
  const [showReview, setShowReview] = useState<{exam: Exam, attempt: any} | null>(null);
  
  const now = new Date();
  const studentExams = appState.exams.filter(exam => exam.assignedClassroomId === user.classroomId);
  const studentAttempts = appState.attempts.filter(attempt => attempt.studentId === user.id);
  
  const availableExams = studentExams.filter(exam => 
    new Date(exam.startTime) <= now && 
    new Date(exam.endTime) >= now &&
    !studentAttempts.some(a => a.examId === exam.id)
  );

  const completedExams = studentAttempts.map(attempt => {
      const exam = studentExams.find(e => e.id === attempt.examId);
      return { exam, attempt };
  }).filter(e => e.exam);

  const classroom = appState.classrooms.find(c => c.id === user.classroomId);
  const academicYear = appState.academicYears.find(y => y.id === classroom?.academicYearId);


  if(showReview && showReview.exam && showReview.attempt){
    return (
       <div className="max-w-4xl mx-auto p-8">
            <button onClick={() => setShowReview(null)} className="mb-4 text-blue-600 hover:underline">&larr; العودة للوحة التحكم</button>
            <div className="bg-white p-6 rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold mb-2">مراجعة اختبار: {showReview.exam.title}</h2>
                <p className="text-lg font-semibold text-green-600 mb-6">نتيجتك: {showReview.attempt.score}%</p>

                {showReview.exam.questionIds.map((qId, index) => {
                    const question = appState.questions.find(q => q.id === qId)!;
                    const studentAnswer = showReview.attempt.answers.find((a: any) => a.questionId === qId);
                    
                    return (
                        <div key={qId} className="mb-6 border-t pt-6">
                            <p className="font-bold text-lg mb-4">{index + 1}. {question.text}</p>
                            <div className="space-y-3">
                                {question.options.map(opt => {
                                    const isSelected = studentAnswer?.selectedOptionId === opt.id;
                                    const isCorrect = opt.isCorrect;
                                    let bgColor = 'bg-gray-100';
                                    if (isSelected && !isCorrect) bgColor = 'bg-red-100 border border-red-400';
                                    if (isCorrect) bgColor = 'bg-green-100 border border-green-400';

                                    return (
                                        <div key={opt.id} className={`p-4 rounded-lg ${bgColor}`}>
                                            <p className="font-medium">{opt.text} {isSelected && <span className="text-sm font-normal text-gray-600">(إجابتك)</span>}</p>
                                            <p className="text-sm text-gray-700 mt-1">{opt.explanation}</p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">مرحباً, {user.name}</h1>
                <p className="text-sm text-gray-500">{classroom?.name} - {academicYear?.name}</p>
            </div>
          <button onClick={onLogout} className="flex items-center space-x-2 space-x-reverse px-4 py-2 text-sm font-medium text-red-600 bg-red-100 rounded-lg hover:bg-red-200 transition-colors">
            <LogoutIcon />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <section>
          <h2 className="text-xl font-semibold mb-4 text-gray-800">الاختبارات المتاحة</h2>
          {availableExams.length > 0 ? (
            <div className="space-y-4">
              {availableExams.map(exam => (
                <div key={exam.id} className="bg-white p-6 rounded-lg shadow-md flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{exam.title}</h3>
                    <p className="text-sm text-gray-600">المدة: {exam.durationMinutes} دقيقة</p>
                    <p className="text-sm text-red-600">ينتهي في: {new Date(exam.endTime).toLocaleString('ar-EG')}</p>
                  </div>
                  <button onClick={() => onStartExam(exam.id)} className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors">
                    بدء الاختبار
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white p-6 rounded-lg shadow-md text-center text-gray-500">
              لا توجد اختبارات متاحة لك حالياً.
            </div>
          )}
        </section>

        <section className="mt-12">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">الاختبارات المكتملة</h2>
           {completedExams.length > 0 ? (
            <div className="space-y-4">
              {completedExams.map(({ exam, attempt }) => exam && (
                <div key={attempt.id} className="bg-white p-6 rounded-lg shadow-md flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{exam.title}</h3>
                    <p className="text-sm text-gray-600">تاريخ الأداء: {new Date(attempt.startTime).toLocaleDateString('ar-EG')}</p>
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-lg text-green-600">النتيجة: {attempt.score}%</p>
                    <button onClick={() => setShowReview({exam, attempt})} className="text-sm text-blue-600 hover:underline mt-1">
                      مراجعة الإجابات
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white p-6 rounded-lg shadow-md text-center text-gray-500">
                لم تكمل أي اختبارات بعد.
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default StudentDashboard;
