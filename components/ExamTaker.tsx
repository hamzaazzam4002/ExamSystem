
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AppState, Exam, User, Question, StudentAnswer, ExamAttempt, AnswerOption } from '../types';

interface ExamTakerProps {
  exam: Exam;
  student: User;
  appState: AppState;
  setAppState: React.Dispatch<React.SetStateAction<AppState>>;
  onFinishExam: () => void;
}

const ExamTaker: React.FC<ExamTakerProps> = ({ exam, student, appState, setAppState, onFinishExam }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<StudentAnswer[]>([]);
  const [timeLeft, setTimeLeft] = useState(exam.durationMinutes * 60);
  const [warnings, setWarnings] = useState(0);

  const shuffledQuestions = useMemo(() => {
    const questions = exam.questionIds.map(id => appState.questions.find(q => q.id === id)).filter(Boolean) as Question[];
    return exam.shuffleQuestions ? [...questions].sort(() => Math.random() - 0.5) : questions;
  }, [exam, appState.questions]);
  
  const shuffledOptions = useMemo(() => {
      return (question: Question): AnswerOption[] => {
          return exam.shuffleAnswers ? [...question.options].sort(() => Math.random() - 0.5) : question.options;
      }
  }, [exam.shuffleAnswers]);

  const currentQuestion = shuffledQuestions[currentQuestionIndex];
  
  const submitExam = useCallback(() => {
      const score = calculateScore();
      const newAttempt: ExamAttempt = {
          id: `attempt_${Date.now()}`,
          examId: exam.id,
          studentId: student.id,
          startTime: Date.now() - (exam.durationMinutes * 60 - timeLeft) * 1000,
          endTime: Date.now(),
          answers,
          score,
          warnings
      };

      setAppState(prev => ({ ...prev, attempts: [...prev.attempts, newAttempt] }));
      
      alert(`انتهى الاختبار! نتيجتك هي: ${score}%`);
      onFinishExam();
  }, [answers, exam, student, timeLeft, warnings, setAppState, onFinishExam]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          submitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [submitExam]);
  
  useEffect(() => {
    const handleVisibilityChange = () => {
        if (document.hidden && exam.antiCheating.tabSwitchDetection) {
            setWarnings(w => w + 1);
            alert(`تحذير! لقد غادرت صفحة الاختبار. التحذير رقم ${warnings + 1}.`);
             if (warnings + 1 >= 3) {
                 alert("لقد تجاوزت عدد التحذيرات المسموح به. سيتم إنهاء الاختبار.");
                 submitExam();
             }
        }
    };
    
    const preventAction = (e: Event) => e.preventDefault();
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    if(exam.antiCheating.copyPastePrevention) {
        window.addEventListener('copy', preventAction);
        window.addEventListener('paste', preventAction);
        window.addEventListener('cut', preventAction);
    }
    
    return () => {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
         if(exam.antiCheating.copyPastePrevention) {
            window.removeEventListener('copy', preventAction);
            window.removeEventListener('paste', preventAction);
            window.removeEventListener('cut', preventAction);
        }
    };
  }, [warnings, exam.antiCheating, submitExam]);


  const selectAnswer = (questionId: string, selectedOptionId: string) => {
    setAnswers(prev => {
      const otherAnswers = prev.filter(a => a.questionId !== questionId);
      return [...otherAnswers, { questionId, selectedOptionId }];
    });
  };
  
  const calculateScore = () => {
    let correctCount = 0;
    answers.forEach(answer => {
        const question = appState.questions.find(q => q.id === answer.questionId);
        const correctOption = question?.options.find(o => o.isCorrect);
        if (correctOption?.id === answer.selectedOptionId) {
            correctCount++;
        }
    });
    return Math.round((correctCount / shuffledQuestions.length) * 100);
  };


  const handleFinish = () => {
    if (window.confirm("هل أنت متأكد من رغبتك في إنهاء الاختبار؟")) {
        submitExam();
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl p-8">
        <header className="flex justify-between items-center border-b pb-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold">{exam.title}</h1>
            <p className="text-sm text-gray-500">السؤال {currentQuestionIndex + 1} من {shuffledQuestions.length}</p>
          </div>
          <div className={`text-2xl font-bold p-3 rounded-lg ${timeLeft < 60 ? 'text-red-600 bg-red-100' : 'text-blue-600 bg-blue-100'}`}>
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </div>
        </header>

        <main>
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">{currentQuestion.text}</h2>
            <div className="space-y-3">
              {shuffledOptions(currentQuestion).map(option => (
                <label key={option.id} className="block p-4 border rounded-lg cursor-pointer hover:bg-gray-50 has-[:checked]:bg-blue-50 has-[:checked]:border-blue-500 transition-colors">
                  <input
                    type="radio"
                    name={`q_${currentQuestion.id}`}
                    value={option.id}
                    className="mr-3"
                    checked={answers.some(a => a.questionId === currentQuestion.id && a.selectedOptionId === option.id)}
                    onChange={() => selectAnswer(currentQuestion.id, option.id)}
                  />
                  {option.text}
                </label>
              ))}
            </div>
          </div>
        </main>

        <footer className="flex justify-between items-center pt-6 border-t">
          <button 
            onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
            disabled={currentQuestionIndex === 0}
            className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 disabled:opacity-50"
          >
            السابق
          </button>
          {currentQuestionIndex === shuffledQuestions.length - 1 ? (
            <button 
              onClick={handleFinish}
              className="px-6 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700"
            >
              تسليم الاختبار
            </button>
          ) : (
            <button 
              onClick={() => setCurrentQuestionIndex(prev => Math.min(shuffledQuestions.length - 1, prev + 1))}
              disabled={currentQuestionIndex === shuffledQuestions.length - 1}
              className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
            >
              التالي
            </button>
          )}
        </footer>
      </div>
    </div>
  );
};

export default ExamTaker;
