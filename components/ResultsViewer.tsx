
import React, { useState } from 'react';
import { AppState, Exam, ExamAttempt, Question } from '../types';

interface ResultsViewerProps {
  appState: AppState;
}

const ResultsViewer: React.FC<ResultsViewerProps> = ({ appState }) => {
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null);
  const [selectedAttempt, setSelectedAttempt] = useState<ExamAttempt | null>(null);

  const finishedExams = appState.exams.filter(e => new Date(e.endTime) < new Date());

  const getStudentName = (studentId: string) => appState.users.find(u => u.id === studentId)?.name || 'طالب غير معروف';

  const viewExamResults = (exam: Exam) => {
    setSelectedExam(exam);
    setSelectedAttempt(null);
  };
  
  const viewStudentAnswers = (attempt: ExamAttempt) => {
    setSelectedAttempt(attempt);
  };

  if (selectedAttempt && selectedExam) {
     const studentName = getStudentName(selectedAttempt.studentId);
     return (
        <div className="p-4 bg-white rounded-lg shadow-md">
            <button onClick={() => setSelectedAttempt(null)} className="mb-4 text-blue-600 hover:underline">&larr; العودة لنتائج الاختبار</button>
            <h3 className="text-xl font-bold">مراجعة إجابات الطالب: {studentName}</h3>
            <p className="text-gray-600">اختبار: {selectedExam.title}</p>
            <p className="font-semibold mt-2">النتيجة النهائية: {selectedAttempt.score}%</p>
            <div className="mt-6 space-y-6">
                {selectedExam.questionIds.map((qId, index) => {
                    const question = appState.questions.find(q => q.id === qId) as Question;
                    const studentAnswer = selectedAttempt.answers.find(a => a.questionId === qId);
                    const correctOption = question.options.find(o => o.isCorrect);

                    return (
                        <div key={qId} className="p-4 border rounded-lg">
                            <p className="font-semibold">{index + 1}. {question.text}</p>
                            <div className="mt-4 space-y-2">
                                {question.options.map(opt => {
                                    const isSelected = studentAnswer?.selectedOptionId === opt.id;
                                    const isCorrect = opt.isCorrect;
                                    let bgColor = 'bg-gray-100';
                                    if(isSelected && !isCorrect) bgColor = 'bg-red-100 border-red-400';
                                    if(isCorrect) bgColor = 'bg-green-100 border-green-400';

                                    return (
                                        <div key={opt.id} className={`p-3 rounded-md border ${bgColor}`}>
                                            <p className="font-medium">{opt.text} {isSelected ? '(إجابتك)' : ''}</p>
                                            <p className="text-sm text-gray-700 mt-1">{opt.explanation}</p>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
     )
  }

  if (selectedExam) {
    const assignedStudents = appState.users.filter(u => u.classroomId === selectedExam.assignedClassroomId);
    const attempts = appState.attempts.filter(a => a.examId === selectedExam.id);
    return (
      <div className="p-4 bg-white rounded-lg shadow-md">
        <button onClick={() => setSelectedExam(null)} className="mb-4 text-blue-600 hover:underline">&larr; العودة لقائمة الاختبارات</button>
        <h3 className="text-xl font-bold">نتائج اختبار: {selectedExam.title}</h3>
        <table className="min-w-full bg-white mt-4">
          <thead className="bg-gray-100">
            <tr>
              <th className="py-2 px-4 text-right">اسم الطالب</th>
              <th className="py-2 px-4 text-right">الحالة</th>
              <th className="py-2 px-4 text-right">الدرجة</th>
              <th className="py-2 px-4 text-center">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {assignedStudents.map(student => {
              const attempt = attempts.find(a => a.studentId === student.id);
              return (
                <tr key={student.id} className="border-b">
                  <td className="py-2 px-4">{student.name}</td>
                  <td className="py-2 px-4">{attempt ? 'أدى الاختبار' : 'لم يؤد الاختبار'}</td>
                  <td className="py-2 px-4">{attempt ? `${attempt.score}%` : '-'}</td>
                  <td className="py-2 px-4 text-center">
                    {attempt ? (
                      <button onClick={() => viewStudentAnswers(attempt)} className="text-blue-500 hover:underline">عرض الإجابات</button>
                    ) : '-'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="p-4 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6">النتائج والتقارير</h2>
      <div className="space-y-4">
        {finishedExams.map(exam => (
          <div key={exam.id} className="p-4 border rounded-lg flex justify-between items-center">
            <div>
              <h3 className="font-bold">{exam.title}</h3>
              <p className="text-sm text-gray-500">انتهى في: {new Date(exam.endTime).toLocaleString('ar-EG')}</p>
            </div>
            <button onClick={() => viewExamResults(exam)} className="px-3 py-1 bg-green-600 text-white rounded-md hover:bg-green-700">
              عرض النتائج
            </button>
          </div>
        ))}
         {finishedExams.length === 0 && <p className="text-center text-gray-500 py-4">لا توجد اختبارات منتهية لعرض نتائجها.</p>}
      </div>
    </div>
  );
};

export default ResultsViewer;
