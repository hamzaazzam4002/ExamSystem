
import React, { useState } from 'react';
import { AppState, Question, QuestionType, AnswerOption } from '../types';
import { generateQuestionWithAI } from '../services/geminiService';
import { MagicWandIcon } from './icons';

interface QuestionBankProps {
  appState: AppState;
  setAppState: React.Dispatch<React.SetStateAction<AppState>>;
}

const QuestionBank: React.FC<QuestionBankProps> = ({ appState, setAppState }) => {
  const [showModal, setShowModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [questionData, setQuestionData] = useState<Partial<Question>>({});
  const [showAIGenerateModal, setShowAIGenerateModal] = useState(false);
  const [aiTopic, setAiTopic] = useState("");
  const [aiQType, setAiQType] = useState<QuestionType>(QuestionType.MultipleChoice);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState("");

  const resetForm = () => {
    setQuestionData({
      text: '',
      type: QuestionType.MultipleChoice,
      options: [
        { id: `opt1_${Date.now()}`, text: '', isCorrect: true, explanation: '' },
        { id: `opt2_${Date.now()}`, text: '', isCorrect: false, explanation: '' },
      ],
      subject: '',
    });
  };

  const openAddModal = () => {
    setEditingQuestion(null);
    resetForm();
    setShowModal(true);
  };
  
  const openEditModal = (question: Question) => {
    setEditingQuestion(question);
    setQuestionData(JSON.parse(JSON.stringify(question))); // Deep copy
    setShowModal(true);
  };

  const handleSaveQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingQuestion) {
      setAppState(prev => ({ ...prev, questions: prev.questions.map(q => q.id === editingQuestion.id ? questionData as Question : q) }));
    } else {
      const newQuestion: Question = {
        id: `q_${Date.now()}`,
        ...(questionData as Omit<Question, 'id'>)
      };
      setAppState(prev => ({ ...prev, questions: [...prev.questions, newQuestion] }));
    }
    setShowModal(false);
  };

  const deleteQuestion = (questionId: string) => {
    if (window.confirm("هل أنت متأكد من حذف هذا السؤال؟")) {
      setAppState(prev => ({ ...prev, questions: prev.questions.filter(q => q.id !== questionId) }));
    }
  };
  
  const handleGenerateAI = async () => {
    setIsGenerating(true);
    setAiError("");
    try {
      const generatedQ = await generateQuestionWithAI(aiTopic, aiQType);
      setQuestionData(prev => ({...prev, ...generatedQ}));
      setShowAIGenerateModal(false);
    } catch(err) {
      setAiError((err as Error).message);
    } finally {
      setIsGenerating(false);
    }
  };
  
  const handleOptionChange = (index: number, field: keyof AnswerOption, value: any) => {
    const newOptions = [...(questionData.options || [])];
    (newOptions[index] as any)[field] = value;
    if(field === 'isCorrect' && value === true) {
        newOptions.forEach((opt, i) => {
            if(i !== index) opt.isCorrect = false;
        });
    }
    setQuestionData(prev => ({ ...prev, options: newOptions }));
  };

  const addOption = () => {
    const newOptions = [...(questionData.options || [])];
    newOptions.push({id: `opt_${Date.now()}`, text: '', isCorrect: false, explanation: ''});
    setQuestionData(prev => ({ ...prev, options: newOptions }));
  };

  const removeOption = (index: number) => {
    const newOptions = [...(questionData.options || [])];
    newOptions.splice(index, 1);
    setQuestionData(prev => ({ ...prev, options: newOptions }));
  };

  return (
    <div className="p-4 bg-white rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">بنك الأسئلة</h2>
        <button onClick={openAddModal} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          إضافة سؤال جديد
        </button>
      </div>
      {appState.questions.map(q => (
        <div key={q.id} className="border p-4 rounded-lg mb-4">
            <p className="font-semibold">{q.text}</p>
            <div className="flex justify-end space-x-2 space-x-reverse mt-2">
                <button onClick={() => openEditModal(q)} className="text-sm text-blue-500">تعديل</button>
                <button onClick={() => deleteQuestion(q.id)} className="text-sm text-red-500">حذف</button>
            </div>
        </div>
      ))}
      {appState.questions.length === 0 && <p className="text-center text-gray-500 py-4">بنك الأسئلة فارغ.</p>}
      
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto p-4">
          <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-3xl">
            <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold mb-4">{editingQuestion ? 'تعديل السؤال' : 'إضافة سؤال جديد'}</h3>
                <button onClick={() => setShowAIGenerateModal(true)} className="flex items-center space-x-2 space-x-reverse px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm">
                    <MagicWandIcon />
                    <span>إنشاء بواسطة AI</span>
                </button>
            </div>
            <form onSubmit={handleSaveQuestion}>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">نص السؤال</label>
                        <textarea value={questionData.text} onChange={e => setQuestionData(p => ({...p, text: e.target.value}))} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm h-24"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">المادة</label>
                        <input type="text" value={questionData.subject} onChange={e => setQuestionData(p => ({...p, subject: e.target.value}))} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"/>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700">نوع السؤال</label>
                        <select value={questionData.type} onChange={e => setQuestionData(p => ({...p, type: e.target.value as QuestionType}))} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm">
                            <option value={QuestionType.MultipleChoice}>اختيار من متعدد</option>
                            <option value={QuestionType.TrueFalse}>صح وخطأ</option>
                        </select>
                    </div>
                    <div className="border-t pt-4">
                        <h4 className="font-semibold mb-2">الخيارات</h4>
                        {questionData.options?.map((opt, index) => (
                             <div key={opt.id} className="p-3 mb-2 border rounded-md bg-gray-50">
                                <div className="flex items-center space-x-4 space-x-reverse mb-2">
                                    <input type="radio" name="correctAnswer" checked={opt.isCorrect} onChange={(e) => handleOptionChange(index, 'isCorrect', e.target.checked)}/>
                                    <input type="text" placeholder={`نص الخيار ${index + 1}`} value={opt.text} onChange={(e) => handleOptionChange(index, 'text', e.target.value)} className="flex-grow px-2 py-1 border rounded-md" />
                                    {questionData.options && questionData.options.length > 2 && <button type="button" onClick={() => removeOption(index)} className="text-red-500">حذف</button>}
                                </div>
                                <textarea placeholder="الشرح (لماذا هذا الخيار صحيح أو خاطئ)" value={opt.explanation} onChange={(e) => handleOptionChange(index, 'explanation', e.target.value)} className="w-full mt-1 px-2 py-1 border rounded-md text-sm h-16" />
                             </div>
                        ))}
                         {questionData.type === QuestionType.MultipleChoice && <button type="button" onClick={addOption} className="text-sm text-blue-600 hover:underline mt-2">إضافة خيار</button>}
                    </div>
                </div>
                <div className="mt-6 flex justify-end space-x-2 space-x-reverse">
                    <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">إلغاء</button>
                    <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">حفظ</button>
                </div>
            </form>
          </div>
        </div>
      )}
      
      {showAIGenerateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-lg">
            <h3 className="text-xl font-bold mb-4">إنشاء سؤال بواسطة الذكاء الاصطناعي</h3>
            <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">موضوع السؤال</label>
                  <input type="text" value={aiTopic} onChange={e => setAiTopic(e.target.value)} placeholder="مثال: قانون نيوتن الثاني" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"/>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">نوع السؤال</label>
                  <select value={aiQType} onChange={e => setAiQType(e.target.value as QuestionType)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm">
                    <option value={QuestionType.MultipleChoice}>اختيار من متعدد</option>
                    <option value={QuestionType.TrueFalse}>صح وخطأ</option>
                  </select>
                </div>
                {aiError && <p className="text-red-500 text-sm">{aiError}</p>}
            </div>
            <div className="mt-6 flex justify-end space-x-2 space-x-reverse">
                <button type="button" onClick={() => setShowAIGenerateModal(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300" disabled={isGenerating}>إلغاء</button>
                <button type="button" onClick={handleGenerateAI} className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-purple-300" disabled={isGenerating || !aiTopic}>
                    {isGenerating ? 'جاري الإنشاء...' : 'إنشاء السؤال'}
                </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionBank;
