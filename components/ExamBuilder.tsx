
import React, { useState } from 'react';
import { AppState, Exam, Question } from '../types';

interface ExamBuilderProps {
  appState: AppState;
  setAppState: React.Dispatch<React.SetStateAction<AppState>>;
}

const ExamBuilder: React.FC<ExamBuilderProps> = ({ appState, setAppState }) => {
  const [showModal, setShowModal] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [examData, setExamData] = useState<Partial<Exam>>({});

  const resetForm = () => {
    setExamData({
      title: '',
      startTime: new Date().toISOString().slice(0, 16),
      endTime: new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16),
      durationMinutes: 60,
      assignedClassroomId: appState.classrooms[0]?.id || '',
      questionIds: [],
      shuffleQuestions: true,
      shuffleAnswers: true,
      antiCheating: {
        tabSwitchDetection: true,
        copyPastePrevention: true,
        fullScreenMode: false,
      }
    });
  };

  const openAddModal = () => {
    setEditingExam(null);
    resetForm();
    setShowModal(true);
  };

  const handleSaveExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingExam) {
       setAppState(prev => ({ ...prev, exams: prev.exams.map(ex => ex.id === editingExam.id ? examData as Exam : ex) }));
    } else {
        const newExam: Exam = {
            id: `exam_${Date.now()}`,
            ...(examData as Omit<Exam, 'id'>)
        };
        setAppState(prev => ({ ...prev, exams: [...prev.exams, newExam] }));
    }
    setShowModal(false);
  };
  
  const handleQuestionToggle = (questionId: string) => {
    const currentIds = examData.questionIds || [];
    if(currentIds.includes(questionId)) {
        setExamData(p => ({...p, questionIds: currentIds.filter(id => id !== questionId)}));
    } else {
        setExamData(p => ({...p, questionIds: [...currentIds, questionId]}));
    }
  };

  return (
    <div className="p-4 bg-white rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">إنشاء الاختبارات</h2>
        <button onClick={openAddModal} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          إنشاء اختبار جديد
        </button>
      </div>

      <div className="space-y-4">
        {appState.exams.map(exam => (
          <div key={exam.id} className="p-4 border rounded-lg">
            <h3 className="font-bold">{exam.title}</h3>
            <p className="text-sm text-gray-600">
              الفصل: {appState.classrooms.find(c => c.id === exam.assignedClassroomId)?.name || 'N/A'}
            </p>
             <p className="text-sm text-gray-600">
              يبدأ في: {new Date(exam.startTime).toLocaleString('ar-EG')}
            </p>
          </div>
        ))}
        {appState.exams.length === 0 && <p className="text-center text-gray-500 py-4">لم يتم إنشاء أي اختبارات بعد.</p>}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto p-4">
          <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-4xl max-h-screen overflow-y-auto">
            <h3 className="text-xl font-bold mb-6">{editingExam ? 'تعديل الاختبار' : 'إنشاء اختبار جديد'}</h3>
            <form onSubmit={handleSaveExam}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Exam Settings */}
                <div className="space-y-4">
                  <h4 className="font-semibold text-lg border-b pb-2">إعدادات الاختبار</h4>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">عنوان الاختبار</label>
                    <input type="text" value={examData.title} onChange={e => setExamData(p => ({...p, title: e.target.value}))} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"/>
                  </div>
                   <div>
                    <label className="block text-sm font-medium text-gray-700">موعد البدء</label>
                    <input type="datetime-local" value={examData.startTime} onChange={e => setExamData(p => ({...p, startTime: e.target.value}))} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"/>
                  </div>
                   <div>
                    <label className="block text-sm font-medium text-gray-700">موعد الانتهاء</label>
                    <input type="datetime-local" value={examData.endTime} onChange={e => setExamData(p => ({...p, endTime: e.target.value}))} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"/>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">مدة الاختبار (بالدقائق)</label>
                    <input type="number" value={examData.durationMinutes} onChange={e => setExamData(p => ({...p, durationMinutes: parseInt(e.target.value, 10)}))} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"/>
                  </div>
                   <div>
                    <label className="block text-sm font-medium text-gray-700">تعيين للفصل</label>
                    <select value={examData.assignedClassroomId} onChange={e => setExamData(p => ({...p, assignedClassroomId: e.target.value}))} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm">
                      {appState.classrooms.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="border-t pt-4">
                    <h5 className="font-semibold mb-2">إعدادات الأمان</h5>
                     <label className="flex items-center space-x-2 space-x-reverse">
                        <input type="checkbox" checked={examData.shuffleQuestions} onChange={e => setExamData(p => ({...p, shuffleQuestions: e.target.checked}))} />
                        <span>خلط ترتيب الأسئلة</span>
                    </label>
                    <label className="flex items-center space-x-2 space-x-reverse">
                        <input type="checkbox" checked={examData.shuffleAnswers} onChange={e => setExamData(p => ({...p, shuffleAnswers: e.target.checked}))} />
                        <span>خلط ترتيب الإجابات</span>
                    </label>
                     <label className="flex items-center space-x-2 space-x-reverse">
                        <input type="checkbox" checked={examData.antiCheating?.tabSwitchDetection} onChange={e => setExamData(p => ({...p, antiCheating: {...p.antiCheating!, tabSwitchDetection: e.target.checked}}))} />
                        <span>رصد مغادرة المتصفح</span>
                    </label>
                    <label className="flex items-center space-x-2 space-x-reverse">
                        <input type="checkbox" checked={examData.antiCheating?.copyPastePrevention} onChange={e => setExamData(p => ({...p, antiCheating: {...p.antiCheating!, copyPastePrevention: e.target.checked}}))} />
                        <span>منع النسخ واللصق</span>
                    </label>
                  </div>
                </div>

                {/* Question Selection */}
                <div className="space-y-4">
                    <h4 className="font-semibold text-lg border-b pb-2">اختيار الأسئلة ({examData.questionIds?.length || 0})</h4>
                    <div className="h-96 overflow-y-auto border rounded-md p-2 space-y-2">
                        {appState.questions.map(q => (
                            <div key={q.id} className="flex items-start space-x-2 space-x-reverse p-2 rounded hover:bg-gray-100">
                                <input type="checkbox" checked={examData.questionIds?.includes(q.id)} onChange={() => handleQuestionToggle(q.id)} className="mt-1"/>
                                <div>
                                    <p className="font-medium">{q.text}</p>
                                    <p className="text-xs text-gray-500">{q.subject}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
              </div>
              <div className="mt-8 flex justify-end space-x-2 space-x-reverse">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">إلغاء</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">حفظ الاختبار</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamBuilder;
