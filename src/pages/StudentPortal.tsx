import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { useLibrary } from '../context/LibraryContext';
import { STUDENT_I18N } from '../data/i18n';
import { Book, PortalRoute } from '../types/library';

export type StudentView =
  | 'dashboard'
  | 'browse'
  | 'recent'
  | 'borrowed'
  | 'requests'
  | 'notifications'
  | 'profile';

interface StudentPortalProps {
  initialView?: StudentView;
  onNavigate: (route: PortalRoute) => void;
}

const PORTAL_CATEGORIES = ['All', 'KPSC', 'UPSC', 'Engineering', 'Agriculture', 'Regional Novels'];

export const StudentPortal: React.FC<StudentPortalProps> = ({
  initialView = 'dashboard',
  onNavigate,
}) => {
  const {
    books,
    borrowed,
    requests,
    notifs,
    seats,
    policy,
    lang,
    setLang,
    studentLoggedOut,
    getActiveStudent,
    loginStudent,
    registerStudent,
    logoutStudent,
    borrowBook,
    requestBook,
    trackSearchQuery,
  } = useLibrary();

  const [activeView, setActiveView] = useState<StudentView>(initialView);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auth form states
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [loginEmail, setLoginEmail] = useState('rohan.k@village.edu');
  const [loginPass, setLoginPass] = useState('student123');
  const [authError, setAuthError] = useState<string | null>(null);

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPass, setRegPass] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  // Catalogue search & filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [newReqTitle, setNewReqTitle] = useState('');

  const searchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setActiveView(initialView);
  }, [initialView]);

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) window.clearTimeout(searchTimerRef.current);
    };
  }, []);

  const dict = STUDENT_I18N[lang];
  const currentStudent = getActiveStudent();

  const totalCopies = useMemo(
    () => books.reduce((sum, b) => sum + (b.total || 1), 0),
    [books]
  );
  const availCopies = useMemo(
    () => books.reduce((sum, b) => sum + (b.available || 0), 0),
    [books]
  );
  const borrowedCopies = totalCopies - availCopies;
  const freeSeats = Math.max(0, seats.total - seats.occupied);

  const recentBooks = useMemo(() => {
    const flagged = books.filter((b) => b.isRecent);
    return (flagged.length > 0 ? flagged : books.slice(0, 3)).slice(0, 6);
  }, [books]);

  const literaryBooks = useMemo(() => books.filter((b) => b.isLiterary), [books]);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return books.filter((b) => {
      const matchCat =
        selectedCategory === 'All' ||
        b.portalCategory === selectedCategory ||
        b.category === selectedCategory;
      const matchQ =
        !q ||
        b.title.toLowerCase().includes(q) ||
        (b.titleKn && b.titleKn.toLowerCase().includes(q)) ||
        b.author.toLowerCase().includes(q) ||
        (b.authorKn && b.authorKn.toLowerCase().includes(q)) ||
        b.id.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.portalCategory.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [books, searchQuery, selectedCategory]);

  const studentBorrowed = useMemo(
    () =>
      borrowed.filter(
        (b) => b.studentId === currentStudent.id || currentStudent.id === 'STU-2026-001'
      ),
    [borrowed, currentStudent.id]
  );

  const studentRequests = useMemo(
    () =>
      requests.filter(
        (r) => r.studentId === currentStudent.id || currentStudent.id === 'STU-2026-001'
      ),
    [requests, currentStudent.id]
  );

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginStudent(loginEmail, loginPass);
    if (!res.ok) {
      setAuthError(res.error || 'Login failed');
    } else {
      setAuthError(null);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (regPass !== regConfirm) {
      setAuthError('Passwords do not match.');
      return;
    }
    const res = registerStudent({
      name: regName,
      email: regEmail,
      phone: regPhone,
      password: regPass,
    });
    if (!res.ok) {
      setAuthError(res.error || 'Registration failed');
    } else {
      setAuthError(null);
      setRegName('');
      setRegEmail('');
      setRegPhone('');
      setRegPass('');
      setRegConfirm('');
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (searchTimerRef.current) window.clearTimeout(searchTimerRef.current);
    searchTimerRef.current = window.setTimeout(() => {
      trackSearchQuery(value, currentStudent.id);
    }, 800);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (searchTimerRef.current) window.clearTimeout(searchTimerRef.current);
      trackSearchQuery(searchQuery, currentStudent.id);
    }
  };

  const handleNewRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReqTitle.trim()) return;
    requestBook(newReqTitle, currentStudent.id);
    setNewReqTitle('');
  };

  const switchView = (view: StudentView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  };

  const renderBookCover = (b: Book, title: string, aspectClass = 'aspect-[3/4]') => (
    <div
      className={`relative ${aspectClass} rounded overflow-hidden bg-light-surface-container-low border border-light-outline-variant border-l-4 border-l-light-primary shadow-sm`}
    >
      <ResilientImage
        src={b.cover}
        alt={title}
        fallbackTitle={title}
        fallbackSubtitle={b.publisher}
      />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-light-on-surface/85 via-light-on-surface/40 to-transparent px-gutter-sm py-gutter-xs">
        <span className="font-body text-label-sm text-light-on-primary block truncate">
          {b.publisher}
        </span>
      </div>
    </div>
  );

  const renderCatalogueCard = (b: Book) => {
    const isAvail = b.available > 0;
    const title = lang === 'kn' && b.titleKn ? b.titleKn : b.title;
    const author = lang === 'kn' && b.authorKn ? b.authorKn : b.author;
    const edition = (lang === 'kn' && b.editionKn ? b.editionKn : b.edition) || `${b.year} Ed.`;
    const catLabel = dict.cats[b.portalCategory] || b.category;

    return (
      <article
        key={b.id}
        className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md shadow-sm h-full"
      >
        <div className="flex flex-col gap-gutter-xs">
          {renderBookCover(b, title)}
          <div className="flex items-center justify-between pt-gutter-xs gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-on-surface-variant">{b.id}</span>
            <span className="px-gutter-sm py-0.5 rounded-full font-body text-label-sm bg-light-surface-container text-light-on-surface-variant truncate max-w-[140px]">
              {catLabel}
            </span>
          </div>
          <h3 className="font-headline text-title-lg text-light-on-surface">{title}</h3>
          <div className="flex flex-col gap-gutter-xs pt-0.5">
            <p className="font-body text-body-md text-light-on-surface-variant font-bold">
              {author}
            </p>
            <p className="font-body text-label-sm text-light-on-surface-variant">
              {dict.edition_label}: {edition}
            </p>
            <div className="pt-0.5">
              <span
                className={`inline-block px-gutter-sm py-0.5 rounded-full font-body text-label-sm ${
                  isAvail
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-light-error-container text-light-on-error-container'
                }`}
              >
                {isAvail
                  ? `${dict.status_available} (${b.available}/${b.total})`
                  : dict.status_borrowed}
              </span>
            </div>
          </div>
        </div>
        <footer className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
          <span className="font-body text-label-lg text-light-on-surface tabular-nums">
            ₹{b.price}
          </span>
          <button
            type="button"
            onClick={() =>
              isAvail
                ? borrowBook(b.id, { id: currentStudent.id, name: currentStudent.name })
                : requestBook(b.title, currentStudent.id)
            }
            className="px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary rounded font-body text-label-sm hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap"
          >
            {isAvail ? dict.btn_borrow : dict.btn_request}
          </button>
        </footer>
      </article>
    );
  };

  if (studentLoggedOut) {
    return (
      <div className="min-h-screen bg-light-surface-container-low flex items-center justify-center p-gutter-lg">
        <div className="w-full max-w-md bg-light-surface border border-light-outline-variant rounded-lg p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-10 h-10 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined" aria-hidden="true">
                local_library
              </span>
            </div>
            <div>
              <h1 className="font-headline text-headline-md text-light-on-surface">
                Student Portal
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Digital Panchayat Library
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-gutter-xs bg-light-surface-container p-gutter-xs rounded">
            <button
              type="button"
              onClick={() => {
                setAuthTab('login');
                setAuthError(null);
              }}
              className={`py-gutter-xs rounded font-body text-label-lg transition-colors ${
                authTab === 'login'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant'
              }`}
            >
              Student Login
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('register');
                setAuthError(null);
              }}
              className={`py-gutter-xs rounded font-body text-label-lg transition-colors ${
                authTab === 'register'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant'
              }`}
            >
              Register
            </button>
          </div>

          {authError && (
            <p className="font-body text-label-sm bg-light-error-container text-light-on-error-container p-gutter-sm rounded">
              {authError}
            </p>
          )}

          {authTab === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-lg text-light-on-surface">Email ID</span>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                  className="px-gutter-md py-gutter-sm bg-light-surface text-light-on-surface border border-light-outline-variant rounded font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-lg text-light-on-surface">Password</span>
                <input
                  type="password"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  required
                  className="px-gutter-md py-gutter-sm bg-light-surface text-light-on-surface border border-light-outline-variant rounded font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>
              <p className="font-body text-label-sm text-light-on-surface-variant bg-light-surface-container-low p-gutter-sm rounded border border-light-outline-variant">
                Demo Student: <span className="font-mono">rohan.k@village.edu</span> /{' '}
                <span className="font-mono">student123</span>
              </p>
              <button
                type="submit"
                className="w-full py-gutter-sm bg-light-primary text-light-on-primary rounded font-body text-label-lg hover:bg-light-primary-container transition-colors duration-150"
              >
                Sign In to Student Dashboard
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-gutter-sm">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-sm text-light-on-surface">Full Name</span>
                <input
                  type="text"
                  placeholder="Ananya Deshmukh"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  required
                  className="px-gutter-md py-gutter-xs bg-light-surface border border-light-outline-variant rounded font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-sm text-light-on-surface">
                  Email ID (Primary Login)
                </span>
                <input
                  type="email"
                  placeholder="ananya@village.edu"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  required
                  className="px-gutter-md py-gutter-xs bg-light-surface border border-light-outline-variant rounded font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-sm text-light-on-surface">Phone Number</span>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  required
                  className="px-gutter-md py-gutter-xs bg-light-surface border border-light-outline-variant rounded font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </label>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-sm text-light-on-surface">Password</span>
                  <input
                    type="password"
                    value={regPass}
                    onChange={(e) => setRegPass(e.target.value)}
                    required
                    className="px-gutter-md py-gutter-xs bg-light-surface border border-light-outline-variant rounded font-body text-body-md focus:border-light-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-sm text-light-on-surface">
                    Confirm Password
                  </span>
                  <input
                    type="password"
                    value={regConfirm}
                    onChange={(e) => setRegConfirm(e.target.value)}
                    required
                    className="px-gutter-md py-gutter-xs bg-light-surface border border-light-outline-variant rounded font-body text-body-md focus:border-light-primary focus:outline-none"
                  />
                </label>
              </div>
              <button
                type="submit"
                className="w-full mt-gutter-xs py-gutter-sm bg-light-primary text-light-on-primary rounded font-body text-label-lg hover:bg-light-primary-container transition-colors"
              >
                Create Student Account
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="text-center font-body text-label-lg text-light-primary hover:underline"
          >
            ← Back to Library Home
          </button>
        </div>
      </div>
    );
  }

  const navItems: { id: StudentView; icon: string; label: string; badge?: number }[] = [
    { id: 'dashboard', icon: 'dashboard', label: dict.nav_dashboard },
    { id: 'browse', icon: 'menu_book', label: dict.nav_browse },
    { id: 'recent', icon: 'new_releases', label: dict.nav_recent },
    { id: 'borrowed', icon: 'book_2', label: dict.nav_borrowed },
    { id: 'requests', icon: 'assignment', label: dict.nav_requests },
    {
      id: 'notifications',
      icon: 'notifications',
      label: dict.nav_notifications,
      badge: notifs.length,
    },
    { id: 'profile', icon: 'person', label: dict.nav_profile },
  ];

  const firstName = currentStudent.name.split(' ')[0];
  const dynamicSubtitle =
    lang === 'kn'
      ? `ಸ್ವಾಗತ, ${firstName}. ಗ್ರಂಥಾಲಯದ ಪುಸ್ತಕ ಲಭ್ಯತೆ ಮತ್ತು ಓದುವ ಆಸನಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.`
      : `Welcome back, ${firstName}. Track library availability, borrowed books, and reading seats.`;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-background text-light-on-background">
      {/* Sidebar (NO Admin Portal links anywhere) */}
      <aside className="w-full lg:w-64 bg-light-primary-container text-light-on-primary-container shrink-0 flex flex-col justify-between p-gutter-lg lg:min-h-screen">
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-sm pb-gutter-md border-b border-light-primary">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                local_library
              </span>
              <div>
                <p className="font-headline text-title-md">Panchayat Library</p>
                <p className="font-body text-label-sm opacity-90">Student Portal</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-gutter-xs rounded hover:bg-light-primary"
              aria-label="Toggle navigation"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                menu
              </span>
            </button>
          </div>

          <nav
            aria-label="Student navigation"
            className={`${mobileMenuOpen ? 'flex' : 'hidden'} lg:flex flex-col gap-gutter-xs`}
          >
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchView(item.id)}
                  className={`flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded font-body text-label-lg text-left transition-colors duration-150 ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'hover:bg-light-primary/70 text-light-on-primary-container'
                  }`}
                >
                  <span className="flex items-center gap-gutter-sm">
                    <span className="material-symbols-outlined" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && (
                    <span className="px-gutter-sm py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-label-sm tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div
          className={`${
            mobileMenuOpen ? 'flex' : 'hidden'
          } lg:flex flex-col gap-gutter-sm pt-gutter-lg border-t border-light-primary`}
        >
          <div className="px-gutter-sm">
            <p className="font-body text-label-lg">{currentStudent.name}</p>
            <p className="font-mono text-mono-sm opacity-90 truncate">{currentStudent.email}</p>
          </div>
          <button
            type="button"
            onClick={logoutStudent}
            className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded hover:bg-light-primary font-body text-label-lg text-left"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              logout
            </span>
            <span>{dict.nav_logout}</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 bg-light-background p-gutter-lg lg:p-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-xl">
        {/* Top Bar */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {dict.titles[activeView] || 'Student Portal'}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {dynamicSubtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            {/* Bilingual Language Toggle */}
            <div
              className="inline-flex items-center bg-light-surface-container border border-light-outline-variant rounded p-gutter-xs"
              role="group"
              aria-label="Language toggle"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-gutter-md py-gutter-xs rounded font-body text-label-sm transition-colors duration-150 ${
                  lang === 'en'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('kn')}
                className={`px-gutter-md py-gutter-xs rounded font-body text-label-sm transition-colors duration-150 ${
                  lang === 'kn'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                ಕನ್ನಡ
              </button>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-gutter-md py-gutter-sm bg-light-surface border border-light-outline-variant rounded font-body text-label-lg text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap"
            >
              {dict.btn_home}
            </button>
          </div>
        </header>

        {/* VIEW 1: DASHBOARD */}
        {activeView === 'dashboard' && (
          <section className="flex flex-col gap-gutter-xl">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
              <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  {dict.kpi_total_books}
                </span>
                <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  {totalCopies}
                </p>
                <span className="font-body text-label-sm text-light-primary">
                  {dict.kpi_in_catalogue}
                </span>
              </article>
              <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  {dict.kpi_avail_books}
                </span>
                <p className="font-headline text-headline-lg text-light-primary tabular-nums">
                  {availCopies}
                </p>
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  {dict.kpi_ready_borrow}
                </span>
              </article>
              <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  {dict.kpi_borrowed_books}
                </span>
                <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  {borrowedCopies}
                </p>
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  {dict.kpi_currently_issued}
                </span>
              </article>
              <article className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  {dict.kpi_avail_seats}
                </span>
                <p className="font-headline text-headline-lg text-light-primary tabular-nums">
                  {freeSeats} / {seats.total}
                </p>
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  {dict.kpi_walk_in}
                </span>
              </article>
            </div>

            {/* Library Space & Total Seating Capacity */}
            <section
              aria-labelledby="space-heading"
              className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-lg"
            >
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                    domain
                  </span>
                  <h2 id="space-heading" className="font-headline text-headline-md text-light-on-surface">
                    {dict.space_title}
                  </h2>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {dict.space_subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md flex-1 max-w-lg">
                <div className="bg-light-surface border border-light-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-sm text-light-on-surface-variant">
                    {dict.space_dimensions_label}
                  </span>
                  <p className="font-headline text-title-lg text-light-on-surface tabular-nums">
                    {policy.hallAreaSqFt.toLocaleString()} sq. ft.
                  </p>
                  <span className="font-body text-label-sm text-light-on-surface-variant">
                    {dict.space_dimensions_sub}
                  </span>
                </div>

                <div className="bg-light-surface border border-light-primary rounded p-gutter-md flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-sm text-light-on-surface-variant">
                    {dict.space_capacity_label}
                  </span>
                  <p className="font-headline text-title-lg text-light-primary tabular-nums">
                    {seats.total} Seats
                  </p>
                  <span className="font-body text-label-sm text-light-on-surface-variant">
                    {dict.space_hall_sub}
                  </span>
                </div>
              </div>
            </section>

            {/* Recently Added + Latest Notifications */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
              <div className="lg:col-span-7 bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    {dict.sec_recent_books}
                  </h2>
                  <button
                    type="button"
                    onClick={() => switchView('browse')}
                    className="font-body text-label-lg text-light-primary hover:underline shrink-0"
                  >
                    {dict.btn_browse_all}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                  {recentBooks.slice(0, 3).map((b) => {
                    const title = lang === 'kn' && b.titleKn ? b.titleKn : b.title;
                    const author = lang === 'kn' && b.authorKn ? b.authorKn : b.author;
                    const edition =
                      (lang === 'kn' && b.editionKn ? b.editionKn : b.edition) || `${b.year} Ed.`;
                    const isAvail = b.available > 0;
                    return (
                      <article
                        key={b.id}
                        className="flex flex-col justify-between gap-gutter-sm p-gutter-sm rounded-md border border-light-outline-variant bg-light-surface shadow-sm"
                      >
                        <div className="flex flex-col gap-gutter-xs">
                          {renderBookCover(b, title)}
                          <p className="font-headline text-title-md text-light-on-surface pt-gutter-xs">
                            {title}
                          </p>
                          <p className="font-body text-label-sm text-light-on-surface-variant font-bold">
                            {author}
                          </p>
                          <p className="font-body text-label-sm text-light-on-surface-variant text-balance">
                            {edition}
                          </p>
                        </div>
                        <span
                          className={`inline-block w-fit px-gutter-sm py-0.5 rounded-full text-label-sm ${
                            isAvail
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-light-error-container text-light-on-error-container'
                          }`}
                        >
                          {isAvail
                            ? `${dict.status_available} (${b.available})`
                            : dict.status_borrowed}
                        </span>
                      </article>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-5 bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    {dict.sec_latest_notifs}
                  </h2>
                  <button
                    type="button"
                    onClick={() => switchView('notifications')}
                    className="font-body text-label-lg text-light-primary hover:underline shrink-0"
                  >
                    {dict.btn_view_all}
                  </button>
                </div>
                <div className="flex flex-col gap-gutter-sm">
                  {notifs.slice(0, 4).map((n) => (
                    <div
                      key={n.id}
                      className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex items-start justify-between gap-gutter-sm"
                    >
                      <p className="font-body text-body-md text-light-on-surface">
                        {lang === 'kn' && n.textKn ? n.textKn : n.text}
                      </p>
                      <span className="font-body text-label-sm text-light-on-surface-variant shrink-0">
                        {n.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Prominent Kannada Literary Works & Biographies */}
            <section
              aria-labelledby="literary-heading"
              className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
                <div>
                  <h2 id="literary-heading" className="font-headline text-headline-md text-light-on-surface">
                    {dict.sec_literary_works}
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {dict.sec_literary_sub}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => switchView('browse')}
                  className="font-body text-label-lg text-light-primary hover:underline shrink-0 text-left"
                >
                  {dict.btn_browse_all}
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                {literaryBooks.map((b) => {
                  const title = lang === 'kn' && b.titleKn ? b.titleKn : b.title;
                  const author = lang === 'kn' && b.authorKn ? b.authorKn : b.author;
                  const edition =
                    (lang === 'kn' && b.editionKn ? b.editionKn : b.edition) || `${b.year} Ed.`;
                  const isAvail = b.available > 0;
                  return (
                    <article
                      key={b.id}
                      className="flex gap-gutter-md p-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low items-start"
                    >
                      <div className="w-24 shrink-0">{renderBookCover(b, title)}</div>
                      <div className="flex flex-col justify-between gap-gutter-xs flex-1 min-w-0">
                        <div>
                          <p className="font-headline text-title-md text-light-on-surface">
                            {title}
                          </p>
                          <p className="font-body text-label-sm text-light-on-surface-variant font-bold">
                            {author}
                          </p>
                          <p className="font-body text-label-sm text-light-on-surface-variant">
                            {edition}
                          </p>
                        </div>
                        <span
                          className={`inline-block w-fit px-gutter-sm py-0.5 rounded-full text-label-sm ${
                            isAvail
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-light-error-container text-light-on-error-container'
                          }`}
                        >
                          {isAvail
                            ? `${dict.status_available} (${b.available})`
                            : dict.status_borrowed}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Librarian Contact & Library Address */}
            <section
              aria-labelledby="contact-heading"
              className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
            >
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                  contact_mail
                </span>
                <h2 id="contact-heading" className="font-headline text-headline-md text-light-on-surface">
                  {dict.sec_contact_title}
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
                <div className="bg-light-surface border border-light-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-sm text-light-on-surface-variant">
                    {dict.contact_admin_label}
                  </span>
                  <p className="font-body text-body-md text-light-on-surface font-bold">
                    Meera Sharma
                  </p>
                  <span className="font-body text-label-sm text-light-on-surface-variant">
                    Chief Librarian
                  </span>
                </div>
                <div className="bg-light-surface border border-light-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-sm text-light-on-surface-variant">
                    {dict.contact_phone_label}
                  </span>
                  <p className="font-body text-body-md text-light-on-surface font-bold tabular-nums">
                    +91 81552 66155
                  </p>
                  <span className="font-body text-label-sm text-light-on-surface-variant">
                    Mon – Sat, 8:30 AM – 7:00 PM
                  </span>
                </div>
                <div className="bg-light-surface border border-light-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-sm text-light-on-surface-variant">
                    {dict.contact_email_label}
                  </span>
                  <p className="font-body text-body-md text-light-on-surface font-bold break-all">
                    librarian@panchayatlibrary.gov.in
                  </p>
                  <span className="font-body text-label-sm text-light-on-surface-variant">
                    LGD Panchayat Code: 218832
                  </span>
                </div>
                <div className="bg-light-surface border border-light-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-sm text-light-on-surface-variant">
                    {dict.contact_address_label}
                  </span>
                  <p className="font-body text-body-md text-light-on-surface font-bold">
                    Grama Panchayati Gollahalli
                  </p>
                  <span className="font-body text-label-sm text-light-on-surface-variant">
                    GP4M+8M4, Unnamed Road, Gollahalli, Karnataka – 562101, India (Plus Code:
                    GP4M+8M4)
                  </span>
                </div>
              </div>
            </section>
          </section>
        )}

        {/* VIEW 2: BROWSE BOOKS */}
        {activeView === 'browse' && (
          <section className="flex flex-col gap-gutter-lg">
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
              <div className="flex flex-col md:flex-row gap-gutter-md items-stretch md:items-center justify-between">
                <div className="relative flex-1">
                  <span
                    className="material-symbols-outlined absolute left-gutter-md top-2.5 text-light-on-surface-variant pointer-events-none"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    onKeyDown={handleSearchKeyDown}
                    placeholder={dict.search_placeholder}
                    className="w-full pl-10 pr-gutter-md py-gutter-sm bg-light-surface border border-light-outline-variant rounded font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </div>
                <select
                  aria-label="Filter by category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-gutter-md py-gutter-sm bg-light-surface border border-light-outline-variant rounded font-body text-body-md focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                >
                  {PORTAL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {dict.cats[cat] || cat}
                    </option>
                  ))}
                </select>
              </div>
              <div
                className="flex flex-wrap gap-gutter-xs"
                role="group"
                aria-label="Syllabus category quick filters"
              >
                {PORTAL_CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat;
                  const label =
                    cat === 'All' ? (lang === 'kn' ? 'ಎಲ್ಲಾ' : 'All') : dict.cats[cat] || cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-sm transition-colors duration-150 whitespace-nowrap ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface text-light-on-surface-variant border border-light-outline-variant hover:bg-light-secondary-container'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredBooks.length === 0 ? (
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-xl text-center">
                <p className="font-body text-body-lg text-light-on-surface">
                  No books match your search. Searching 3 times automatically logs a book request!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter-lg items-stretch">
                {filteredBooks.map(renderCatalogueCard)}
              </div>
            )}
          </section>
        )}

        {/* VIEW 3: RECENTLY ADDED */}
        {activeView === 'recent' && (
          <section className="flex flex-col gap-gutter-lg">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
              {recentBooks.map(renderCatalogueCard)}
            </div>
          </section>
        )}

        {/* VIEW 4: MY BORROWED BOOKS */}
        {activeView === 'borrowed' && (
          <section className="flex flex-col gap-gutter-lg">
            <div className="bg-light-surface border border-light-outline-variant rounded-md overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Book
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Author
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Borrowing Date
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Due Date
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {studentBorrowed.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-gutter-md py-gutter-lg text-center font-body text-body-md text-light-on-surface-variant"
                      >
                        You have not borrowed any books yet.
                      </td>
                    </tr>
                  ) : (
                    studentBorrowed.map((b) => (
                      <tr key={b.id}>
                        <td className="px-gutter-md py-gutter-sm flex items-center gap-gutter-sm">
                          <div className="w-8 h-10 shrink-0 rounded overflow-hidden border-l-2 border-l-light-primary bg-light-surface-container-low">
                            <ResilientImage src={b.cover} alt={b.title} />
                          </div>
                          <span className="font-body text-body-md text-light-on-surface font-bold">
                            {b.title}
                          </span>
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface-variant">
                          {b.author}
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface-variant tabular-nums">
                          {b.borrowDate}
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface-variant tabular-nums">
                          {b.dueDate}
                        </td>
                        <td className="px-gutter-md py-gutter-sm">
                          <span
                            className={`px-gutter-sm py-gutter-xs rounded-full font-body text-label-sm whitespace-nowrap ${
                              b.status === 'Returned'
                                ? 'bg-light-surface-container text-light-on-surface-variant'
                                : 'bg-success-container text-on-success-container'
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* VIEW 5: BOOK REQUESTS */}
        {activeView === 'requests' && (
          <section className="flex flex-col gap-gutter-lg">
            <form
              onSubmit={handleNewRequestSubmit}
              className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row gap-gutter-md items-end"
            >
              <label className="flex-1 flex flex-col gap-gutter-xs w-full">
                <span className="font-body text-label-lg text-light-on-surface">
                  Request a Book Title
                </span>
                <input
                  type="text"
                  value={newReqTitle}
                  onChange={(e) => setNewReqTitle(e.target.value)}
                  placeholder="Enter book title or ISBN to request..."
                  required
                  className="px-gutter-md py-gutter-sm bg-light-surface border border-light-outline-variant rounded font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </label>
              <button
                type="submit"
                className="px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded font-body text-label-lg hover:bg-light-primary-container shrink-0 whitespace-nowrap"
              >
                Submit Book Request
              </button>
            </form>

            <div className="bg-light-surface border border-light-outline-variant rounded-md overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Requested Book
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Request Date
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Student ID
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Request Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {studentRequests.map((r) => {
                    const cls =
                      r.status === 'Approved'
                        ? 'bg-success-container text-on-success-container'
                        : r.status === 'Rejected'
                          ? 'bg-light-error-container text-light-on-error-container'
                          : 'bg-warning-container text-on-warning-container';
                    return (
                      <tr key={r.id}>
                        <td className="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface font-bold">
                          {r.title}
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface-variant tabular-nums">
                          {r.date}
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant">
                          {r.studentId}
                        </td>
                        <td className="px-gutter-md py-gutter-sm">
                          <span
                            className={`px-gutter-sm py-gutter-xs rounded-full font-body text-label-sm whitespace-nowrap ${cls}`}
                          >
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* VIEW 6: NOTIFICATIONS */}
        {activeView === 'notifications' && (
          <section className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              {notifs.map((n) => (
                <div
                  key={n.id}
                  className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex items-start justify-between gap-gutter-sm"
                >
                  <p className="font-body text-body-md text-light-on-surface">
                    {lang === 'kn' && n.textKn ? n.textKn : n.text}
                  </p>
                  <span className="font-body text-label-sm text-light-on-surface-variant shrink-0">
                    {n.time}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* VIEW 7: MY PROFILE */}
        {activeView === 'profile' && (
          <section>
            <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-xl max-w-xl flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Student Profile
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md font-body text-body-md">
                <div>
                  <span className="text-light-on-surface-variant block text-label-sm">
                    Full Name
                  </span>
                  <span className="text-light-on-surface font-bold">{currentStudent.name}</span>
                </div>
                <div>
                  <span className="text-light-on-surface-variant block text-label-sm">
                    Student ID
                  </span>
                  <span className="font-mono text-light-on-surface">{currentStudent.id}</span>
                </div>
                <div>
                  <span className="text-light-on-surface-variant block text-label-sm">Email</span>
                  <span className="text-light-on-surface break-all">{currentStudent.email}</span>
                </div>
                <div>
                  <span className="text-light-on-surface-variant block text-label-sm">Phone</span>
                  <span className="text-light-on-surface tabular-nums">{currentStudent.phone}</span>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
