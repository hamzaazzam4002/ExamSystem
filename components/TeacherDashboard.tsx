
import React, { useState } from 'react';
import { AppState, User } from '../types';
import { LogoutIcon, DashboardIcon, StudentsIcon, QuestionBankIcon, ExamsIcon, ResultsIcon } from './icons';
import StudentManager from './StudentManager';
import QuestionBank from './QuestionBank';
import ExamBuilder from './ExamBuilder';
import ResultsViewer from './ResultsViewer';

interface TeacherDashboardProps {
  user: User;
  appState: AppState;
  setAppState: React.Dispatch<React.SetStateAction<AppState>>;
  onLogout: () => void;
}

type TeacherPage = 'dashboard' | 'students' | 'questions' | 'exams' | 'results';

const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ user, appState, setAppState, onLogout }) => {
  const [activePage, setActivePage] = useState<TeacherPage>('dashboard');

  const upcomingExams = appState.exams.filter(e => new Date(e.startTime) > new Date()).length;
  const ongoingExams = appState.exams.filter(e => new Date(e.startTime) <= new Date() && new Date(e.endTime) >= new Date()).length;
  const finishedExams = appState.exams.filter(e => new Date(e.endTime) < new Date()).length;

  const renderContent = () => {
    switch (activePage) {
      case 'dashboard':
        return (
          <div>
            <h2 className="text-3xl font-bold mb-6 text-gray-800">لوحة التحكم الرئيسية</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4 space-x-reverse">
                    <div className="bg-blue-100 text-blue-600 p-3 rounded-full"><StudentsIcon /></div>
                    <div>
                        <p className="text-gray-500">مجموع الطلاب</p>
                        <p className="text-2xl font-bold">{appState.users.filter(u => u.role === 'student').length}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4 space-x-reverse">
                    <div className="bg-green-100 text-green-600 p-3 rounded-full"><ExamsIcon /></div>
                    <div>
                        <p className="text-gray-500">الاختبارات القادمة</p>
                        <p className="text-2xl font-bold">{upcomingExams}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4 space-x-reverse">
                    <div className="bg-yellow-100 text-yellow-600 p-3 rounded-full"><ExamsIcon /></div>
                    <div>
                        <p className="text-gray-500">الاختبارات الجارية</p>
                        <p className="text-2xl font-bold">{ongoingExams}</p>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4 space-x-reverse">
                    <div className="bg-red-100 text-red-600 p-3 rounded-full"><ResultsIcon /></div>
                    <div>
                        <p className="text-gray-500">الاختبارات المنتهية</p>
                        <p className="text-2xl font-bold">{finishedExams}</p>
                    </div>
                </div>
            </div>
            <div className="mt-8 bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-xl font-bold mb-4">مرحباً بك، {user.name}</h3>
                <p className="text-gray-600">
                    من هنا يمكنك إدارة كل جوانب نظام الاختبارات. استخدم القائمة الجانبية للتنقل بين إدارة الطلاب، بنك الأسئلة، إنشاء الاختبارات، ومراجعة النتائج.
                </p>
            </div>
          </div>
        );
      case 'students':
        return <StudentManager appState={appState} setAppState={setAppState} />;
      case 'questions':
        return <QuestionBank appState={appState} setAppState={setAppState} />;
      case 'exams':
        return <ExamBuilder appState={appState} setAppState={setAppState} />;
      case 'results':
        return <ResultsViewer appState={appState} />;
      default:
        return null;
    }
  };
  
  const NavItem: React.FC<{
      page: TeacherPage;
      icon: React.ReactNode;
      label: string;
      isActive: boolean;
      onClick: (page: TeacherPage) => void;
    }> = ({ page, icon, label, isActive, onClick }) => (
        <li>
            <a href="#" onClick={(e) => { e.preventDefault(); onClick(page); }} 
                className={`flex items-center p-3 rounded-lg transition-colors ${isActive ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-200'}`}>
                {icon}
                <span className="mr-3">{label}</span>
            </a>
        </li>
    );

  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="w-64 bg-white shadow-lg p-4 flex flex-col">
        <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-blue-600">نظام الاختبارات</h1>
            <p className="text-sm text-gray-500">لوحة تحكم المدرس</p>
        </div>
        <nav className="flex-grow">
          <ul className="space-y-2">
            <NavItem page="dashboard" icon={<DashboardIcon />} label="لوحة التحكم" isActive={activePage === 'dashboard'} onClick={setActivePage} />
            <NavItem page="students" icon={<StudentsIcon />} label="إدارة الطلاب" isActive={activePage === 'students'} onClick={setActivePage} />
            <NavItem page="questions" icon={<QuestionBankIcon />} label="بنك الأسئلة" isActive={activePage === 'questions'} onClick={setActivePage} />
            <NavItem page="exams" icon={<ExamsIcon />} label="إنشاء الاختبارات" isActive={activePage === 'exams'} onClick={setActivePage} />
            <NavItem page="results" icon={<ResultsIcon />} label="النتائج والتقارير" isActive={activePage === 'results'} onClick={setActivePage} />
          </ul>
        </nav>
        <div className="mt-auto">
            <button onClick={onLogout} className="flex items-center w-full p-3 text-red-500 rounded-lg hover:bg-red-100 transition-colors">
                <LogoutIcon />
                <span className="mr-3 font-medium">تسجيل الخروج</span>
            </button>
        </div>
      </aside>
      <main className="flex-1 p-8 overflow-y-auto">
        {renderContent()}
      </main>
    </div>
  );
};

export default TeacherDashboard;
