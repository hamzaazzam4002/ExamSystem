
import React, { useState, useEffect } from 'react';
import { User, UserRole, Page, AppState } from './types';
import { mockData } from './constants';
import Login from './components/Login';
import TeacherDashboard from './components/TeacherDashboard';
import StudentDashboard from './components/StudentDashboard';
import ExamTaker from './components/ExamTaker';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(() => {
    const savedState = localStorage.getItem('appState');
    if (savedState) {
        try {
            const parsedState = JSON.parse(savedState);
            // Basic validation to ensure we have some expected structure
            if(parsedState.questions && parsedState.exams) {
                return { ...parsedState, users: [] }; // Users will be managed via auth, not from mock/localStorage
            }
        } catch (e) {
            console.error("Failed to parse state from localStorage", e);
        }
    }
    // FIX: Correctly initialize state. `mockData` does not have a `users` property to destructure.
    // Initialize with mock data but an empty users array.
    return { users: [], ...mockData };
  });

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState<Page>(Page.Login);
  const [activeExamId, setActiveExamId] = useState<string | null>(null);

  useEffect(() => {
    // We don't save users in localStorage anymore
    const { users, ...stateToSave } = appState;
    localStorage.setItem('appState', JSON.stringify(stateToSave));
  }, [appState]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    if (user.role === UserRole.Teacher) {
      setCurrentPage(Page.TeacherDashboard);
    } else {
      setCurrentPage(Page.StudentDashboard);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentPage(Page.Login);
    setActiveExamId(null);
  };

  const startExam = (examId: string) => {
    setActiveExamId(examId);
    setCurrentPage(Page.ExamTaker);
  };

  const finishExam = () => {
    setActiveExamId(null);
    setCurrentPage(Page.StudentDashboard);
  };

  const renderPage = () => {
    if (!currentUser) {
      return <Login onLogin={handleLogin} />;
    }

    switch (currentPage) {
      case Page.TeacherDashboard:
        return <TeacherDashboard user={currentUser} appState={appState} setAppState={setAppState} onLogout={handleLogout} />;
      case Page.StudentDashboard:
        return <StudentDashboard user={currentUser} appState={appState} onStartExam={startExam} onLogout={handleLogout} />;
      case Page.ExamTaker:
        if (activeExamId) {
          const exam = appState.exams.find(e => e.id === activeExamId);
          if (exam) {
            return <ExamTaker exam={exam} student={currentUser} appState={appState} setAppState={setAppState} onFinishExam={finishExam} />;
          }
        }
        // Fallback if something is wrong
        setCurrentPage(Page.StudentDashboard);
        return <StudentDashboard user={currentUser} appState={appState} onStartExam={startExam} onLogout={handleLogout} />;
      default:
        return <Login onLogin={handleLogin} />;
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen text-gray-800">
      {renderPage()}
    </div>
  );
};

export default App;
