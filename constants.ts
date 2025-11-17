import { AppState, UserRole, QuestionType } from './types';

export const mockData: Omit<AppState, 'users'> = {
  academicYears: [
    { id: 'year1', name: '2024-2025' },
    { id: 'year2', name: '2023-2024' },
  ],
  classrooms: [
    { id: 'class1', name: 'الصف الأول الثانوي', academicYearId: 'year1' },
    { id: 'class2', name: 'الصف الثاني الثانوي', academicYearId: 'year1' },
  ],
  questions: [
    {
      id: 'q1',
      text: 'ما هي عاصمة المملكة العربية السعودية؟',
      type: QuestionType.MultipleChoice,
      subject: 'جغرافيا',
      options: [
        { id: 'q1o1', text: 'جدة', isCorrect: false, explanation: 'جدة هي مدينة ساحلية هامة ولكنها ليست العاصمة.' },
        { id: 'q1o2', text: 'الرياض', isCorrect: true, explanation: 'الرياض هي عاصمة المملكة العربية السعودية وأكبر مدنها.' },
        { id: 'q1o3', text: 'الدمام', isCorrect: false, explanation: 'الدمام هي مدينة رئيسية في المنطقة الشرقية.' },
        { id: 'q1o4', text: 'مكة المكرمة', isCorrect: false, explanation: 'مكة المكرمة هي أقدس المدن في الإسلام ولكنها ليست العاصمة السياسية.' },
      ],
    },
    {
      id: 'q2',
      text: 'يدور كوكب الأرض حول الشمس.',
      type: QuestionType.TrueFalse,
      subject: 'علوم',
      options: [
        { id: 'q2o1', text: 'صح', isCorrect: true, explanation: 'الأرض جزء من النظام الشمسي وتدور حول الشمس في مدار إهليلجي.' },
        { id: 'q2o2', text: 'خطأ', isCorrect: false, explanation: 'النظرية القديمة كانت تقول أن الشمس تدور حول الأرض، ولكن تم إثبات العكس.' },
      ],
    },
     {
      id: 'q3',
      text: 'من هو مكتشف قانون الجاذبية؟',
      type: QuestionType.MultipleChoice,
      subject: 'فيزياء',
      options: [
        { id: 'q3o1', text: 'ألبرت أينشتاين', isCorrect: false, explanation: 'أينشتاين مشهور بنظرية النسبية.' },
        { id: 'q3o2', text: 'جاليليو جاليلي', isCorrect: false, explanation: 'جاليليو قدم مساهمات كبيرة في علم الفلك والميكانيكا.' },
        { id: 'q3o3', text: 'إسحاق نيوتن', isCorrect: true, explanation: 'صاغ إسحاق نيوتن قوانين الحركة والجاذبية الكونية.' },
        { id: 'q3o4', text: 'نيكولا تسلا', isCorrect: false, explanation: 'تسلا معروف بإسهاماته في نظام التيار المتردد.' },
      ],
    }
  ],
  exams: [
    {
      id: 'exam1',
      title: 'اختبار منتصف الفصل الدراسي الأول - معلومات عامة',
      startTime: new Date(new Date().getTime() - 60 * 60 * 1000).toISOString(), // started 1 hour ago
      endTime: new Date(new Date().getTime() + 60 * 60 * 1000).toISOString(), // ends in 1 hour
      durationMinutes: 15,
      questionIds: ['q1', 'q2'],
      assignedClassroomId: 'class1',
      shuffleQuestions: true,
      shuffleAnswers: true,
      antiCheating: {
        tabSwitchDetection: true,
        copyPastePrevention: true,
        fullScreenMode: false,
      },
    },
    {
      id: 'exam2',
      title: 'اختبار الفيزياء النهائي',
      startTime: new Date('2025-01-20T10:00:00').toISOString(),
      endTime: new Date('2025-01-20T11:00:00').toISOString(),
      durationMinutes: 60,
      questionIds: ['q3'],
      assignedClassroomId: 'class1',
      shuffleQuestions: false,
      shuffleAnswers: false,
      antiCheating: {
        tabSwitchDetection: true,
        copyPastePrevention: true,
        fullScreenMode: true,
      },
    },
      {
      id: 'exam3',
      title: 'اختبار العلوم - منتهي',
      startTime: new Date(new Date().getTime() - 48 * 60 * 60 * 1000).toISOString(), 
      endTime: new Date(new Date().getTime() - 47 * 60 * 60 * 1000).toISOString(), 
      durationMinutes: 30,
      questionIds: ['q2', 'q3'],
      assignedClassroomId: 'class1',
      shuffleQuestions: true,
      shuffleAnswers: true,
      antiCheating: {
        tabSwitchDetection: true,
        copyPastePrevention: true,
        fullScreenMode: true,
      },
    },
  ],
  attempts: [
    {
        id: 'atmpt1',
        examId: 'exam3',
        studentId: 'student1',
        startTime: new Date(new Date().getTime() - 48 * 60 * 60 * 1000).getTime(),
        endTime: new Date(new Date().getTime() - 47.5 * 60 * 60 * 1000).getTime(),
        answers: [
            { questionId: 'q2', selectedOptionId: 'q2o1' }, // Correct
            { questionId: 'q3', selectedOptionId: 'q3o1' }, // Incorrect
        ],
        score: 50,
        warnings: 1
    }
  ],
};