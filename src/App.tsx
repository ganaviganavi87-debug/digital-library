import React, { useCallback, useEffect, useState } from 'react';
import { Toast } from './components/Toast';
import { LibraryProvider } from './context/LibraryContext';
import { AdminPortal } from './pages/AdminPortal';
import { HomePage } from './pages/HomePage';
import { StudentPortal, StudentView } from './pages/StudentPortal';
import { PortalRoute } from './types/library';

function parseHashRoute(): PortalRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash.startsWith('student')) return 'student';
  if (hash.startsWith('admin')) return 'admin';
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<PortalRoute>(parseHashRoute);
  const [studentInitialView, setStudentInitialView] = useState<StudentView>('dashboard');

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (route === 'student') {
      document.title = 'Student Portal — Digital Panchayat Library';
    } else if (route === 'admin') {
      document.title = 'Librarian Admin Portal — Digital Panchayat Library';
    } else {
      document.title = 'Digital Panchayat Library — Gram Panchayat Knowledge Centre';
    }
    window.scrollTo({ top: 0 });
  }, [route]);

  const navigate = useCallback(
    (nextRoute: PortalRoute, options?: { studentView?: string }) => {
      if (options?.studentView) {
        setStudentInitialView(options.studentView as StudentView);
      } else if (nextRoute === 'student') {
        setStudentInitialView('dashboard');
      }
      const targetHash = nextRoute === 'home' ? '#/' : `#/${nextRoute}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
      setRoute(nextRoute);
    },
    []
  );

  return (
    <LibraryProvider>
      {route === 'home' && <HomePage onNavigate={navigate} />}
      {route === 'student' && (
        <StudentPortal initialView={studentInitialView} onNavigate={navigate} />
      )}
      {route === 'admin' && <AdminPortal onNavigate={navigate} />}
      <Toast />
    </LibraryProvider>
  );
}
