import React, { useState } from 'react';
import { User, UserRole } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
}

const API_URL = 'http://localhost:5000';

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isLoginView, setIsLoginView] = useState(true);

  // Common state
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Login specific state
  const [role, setRole] = useState<UserRole>(UserRole.Teacher);
  const [identifier, setIdentifier] = useState('');

  // Register specific state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
        const response = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ identifier, password, role }),
        });
        
        const data = await response.json();

        if (response.ok && data.success) {
            onLogin(data.data as User);
        } else {
            setError(data.message || 'بيانات الاعتماد غير صحيحة. يرجى المحاولة مرة أخرى.');
        }

    } catch (err) {
        console.error(err);
        setError('لا يمكن الاتصال بالخادم. يرجى التأكد من تشغيل الواجهة الخلفية.');
    } finally {
        setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('كلمتا المرور غير متطابقتين.');
      return;
    }
    setError('');
    setIsLoading(true);

    try {
        const response = await fetch(`${API_URL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
            // Automatically log in the user after successful registration
            onLogin(data.data as User);
        } else {
            setError(data.message || 'فشل إنشاء الحساب. يرجى المحاولة مرة أخرى.');
        }

    } catch (err) {
        console.error(err);
        setError('لا يمكن الاتصال بالخادم. يرجى التأكد من تشغيل الواجهة الخلفية.');
    } finally {
        setIsLoading(false);
    }
  };
  
  const resetForm = () => {
      setError('');
      setPassword('');
      setIdentifier('');
      setName('');
      setEmail('');
      setConfirmPassword('');
      setRole(UserRole.Teacher);
  };
  
  const toggleView = () => {
      resetForm();
      setIsLoginView(!isLoginView);
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-2xl shadow-lg">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            {isLoginView ? 'تسجيل الدخول إلى النظام' : 'إنشاء حساب مدرس جديد'}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {isLoginView ? 'يرجى تحديد دورك وإدخال بياناتك' : 'يرجى إدخال بياناتك لإنشاء حساب'}
          </p>
        </div>

        {isLoginView ? (
          <>
            <div className="flex border-b">
              <button
                onClick={() => setRole(UserRole.Teacher)}
                className={`w-1/2 py-4 text-sm font-medium text-center transition-colors duration-300 ${role === UserRole.Teacher ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                أنا مدرس
              </button>
              <button
                onClick={() => setRole(UserRole.Student)}
                className={`w-1/2 py-4 text-sm font-medium text-center transition-colors duration-300 ${role === UserRole.Student ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              >
                أنا طالب
              </button>
            </div>
            <form className="mt-8 space-y-6" onSubmit={handleLogin}>
              <div className="space-y-4">
                <div>
                  <label htmlFor="identifier" className="sr-only">
                    {role === UserRole.Teacher ? 'البريد الإلكتروني' : 'ID الطالب'}
                  </label>
                  <input
                    id="identifier" name="identifier"
                    type={role === UserRole.Teacher ? 'email' : 'text'}
                    autoComplete={role === UserRole.Teacher ? 'email' : 'username'}
                    required
                    className="relative block w-full px-3 py-2 text-gray-900 placeholder-gray-500 border border-gray-300 rounded-md appearance-none focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                    placeholder={role === UserRole.Teacher ? 'البريد الإلكتروني' : 'ID الطالب'}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="password-login" className="sr-only">كلمة المرور</label>
                  <input
                    id="password-login" name="password" type="password" autoComplete="current-password"
                    required
                    className="relative block w-full px-3 py-2 text-gray-900 placeholder-gray-500 border border-gray-300 rounded-md appearance-none focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                    placeholder="كلمة المرور"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
              {error && <p className="text-sm text-red-600 text-center">{error}</p>}
              <div>
                <button
                  type="submit" disabled={isLoading}
                  className="relative flex justify-center w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md group hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400"
                >
                  {isLoading ? 'جاري التحقق...' : 'تسجيل الدخول'}
                </button>
              </div>
            </form>
          </>
        ) : (
          <form className="mt-8 space-y-6" onSubmit={handleRegister}>
            <div className="space-y-4">
               <div>
                  <label htmlFor="name-register" className="sr-only">الاسم الكامل</label>
                  <input
                    id="name-register" name="name" type="text" autoComplete="name"
                    required
                    className="relative block w-full px-3 py-2 text-gray-900 placeholder-gray-500 border border-gray-300 rounded-md appearance-none focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                    placeholder="الاسم الكامل"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="email-register" className="sr-only">البريد الإلكتروني</label>
                  <input
                    id="email-register" name="email" type="email" autoComplete="email"
                    required
                    className="relative block w-full px-3 py-2 text-gray-900 placeholder-gray-500 border border-gray-300 rounded-md appearance-none focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                    placeholder="البريد الإلكتروني"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="password-register" className="sr-only">كلمة المرور</label>
                  <input
                    id="password-register" name="password" type="password" autoComplete="new-password"
                    required
                    className="relative block w-full px-3 py-2 text-gray-900 placeholder-gray-500 border border-gray-300 rounded-md appearance-none focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                    placeholder="كلمة المرور"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                 <div>
                  <label htmlFor="confirm-password-register" className="sr-only">تأكيد كلمة المرور</label>
                  <input
                    id="confirm-password-register" name="confirm-password" type="password" autoComplete="new-password"
                    required
                    className="relative block w-full px-3 py-2 text-gray-900 placeholder-gray-500 border border-gray-300 rounded-md appearance-none focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                    placeholder="تأكيد كلمة المرور"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
            </div>
            {error && <p className="text-sm text-red-600 text-center">{error}</p>}
            <div>
              <button
                type="submit" disabled={isLoading}
                className="relative flex justify-center w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md group hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-400"
              >
                {isLoading ? 'جاري الإنشاء...' : 'إنشاء حساب'}
              </button>
            </div>
          </form>
        )}
         <div className="text-sm text-center">
            <button onClick={toggleView} className="font-medium text-blue-600 hover:text-blue-500">
                {isLoginView ? 'ليس لديك حساب؟ إنشاء حساب جديد' : 'لديك حساب بالفعل؟ تسجيل الدخول'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
