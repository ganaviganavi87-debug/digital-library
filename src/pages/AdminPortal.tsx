import React, { useMemo, useState } from 'react';
import { useLibrary } from '../context/LibraryContext';
import { PortalRoute } from '../types/library';

type AdminView =
  | 'dashboard'
  | 'manage-books'
  | 'add-book'
  | 'borrowed'
  | 'requests'
  | 'students'
  | 'seats'
  | 'notifications'
  | 'reports'
  | 'settings';

interface AdminPortalProps {
  onNavigate: (route: PortalRoute) => void;
}

const ADMIN_VIEW_TITLES: Record<AdminView, string> = {
  dashboard: 'Admin Dashboard',
  'manage-books': 'Manage Books',
  'add-book': 'Add New Book',
  borrowed: 'Borrowed Books',
  requests: 'Book Requests',
  students: 'Student Management',
  seats: 'Seat Management',
  notifications: 'Notifications',
  reports: 'Reports',
  settings: 'Settings',
};

const MONTHLY_BORROW_DATA = [
  { month: 'Jul', count: 16, heightClass: 'h-16', highlight: false },
  { month: 'Aug', count: 21, heightClass: 'h-20', highlight: false },
  { month: 'Sep', count: 25, heightClass: 'h-24', highlight: false },
  { month: 'Oct', count: 14, heightClass: 'h-14', highlight: false },
  { month: 'Nov', count: 29, heightClass: 'h-28', highlight: false },
  { month: 'Dec', count: 34, heightClass: 'h-32', highlight: true },
];

export const AdminPortal: React.FC<AdminPortalProps> = ({ onNavigate }) => {
  const {
    books,
    students,
    borrowed,
    requests,
    seats,
    policy,
    adminLoggedOut,
    session,
    loginAdmin,
    logoutAdmin,
    addBook,
    deleteBook,
    returnBook,
    updateRequestStatus,
    toggleStudentActive,
    checkInSeat,
    checkOutSeat,
    updateTotalSeats,
    publishAnnouncement,
    updatePolicy,
    showToast,
  } = useLibrary();

  const [activeView, setActiveView] = useState<AdminView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Auth gate
  const [adminIdInput, setAdminIdInput] = useState('LIB-ADMIN-01');
  const [adminPassInput, setAdminPassInput] = useState('admin123');
  const [authError, setAuthError] = useState<string | null>(null);

  // Add book form
  const [bookTitle, setBookTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookId, setBookId] = useState('');
  const [bookPub, setBookPub] = useState('');
  const [bookCat, setBookCat] = useState('Computer Science');
  const [bookPrice, setBookPrice] = useState(550);
  const [bookCopies, setBookCopies] = useState(3);

  // Seat update
  const [seatTotalInput, setSeatTotalInput] = useState(String(seats.total));

  // Announcement
  const [announceText, setAnnounceText] = useState('');

  // Policy settings
  const [borrowDaysInput, setBorrowDaysInput] = useState(String(policy.borrowDays));
  const [maxBooksInput, setMaxBooksInput] = useState(String(policy.maxBooksPerStudent));

  const isRestrictedStudentSession = session?.role === 'student';
  const showAuthGate = adminLoggedOut || isRestrictedStudentSession;

  const totalCopies = useMemo(
    () => books.reduce((sum, b) => sum + (b.total || 1), 0),
    [books]
  );
  const availCopies = useMemo(
    () => books.reduce((sum, b) => sum + (b.available || 0), 0),
    [books]
  );
  const borrowedCopies = totalCopies - availCopies;
  const pendingCount = useMemo(
    () => requests.filter((r) => r.status.startsWith('Pending')).length,
    [requests]
  );
  const freeSeats = Math.max(0, seats.total - seats.occupied);

  const availPct = totalCopies > 0 ? Math.round((availCopies / totalCopies) * 100) : 0;
  const borrPct = 100 - availPct;
  // Circle r=24 => circumference = 2 * pi * 24 ≈ 150.8
  const dashAvail = ((availPct / 100) * 150.8).toFixed(1);

  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginAdmin(adminIdInput, adminPassInput);
    if (!res.ok) {
      setAuthError(res.error || 'Access denied');
    } else {
      setAuthError(null);
    }
  };

  const handleAddBookSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addBook({
      id: bookId,
      title: bookTitle,
      author: bookAuthor,
      publisher: bookPub,
      category: bookCat,
      price: bookPrice,
      total: bookCopies,
    });
    setBookTitle('');
    setBookAuthor('');
    setBookId('');
    setBookPub('');
    setBookCat('Computer Science');
    setBookPrice(550);
    setBookCopies(3);
    setActiveView('manage-books');
  };

  const handleAnnounceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announceText.trim()) return;
    publishAnnouncement(announceText);
    setAnnounceText('');
  };

  const handleExportCsv = () => {
    const header = ['Book ID', 'ISBN', 'Title', 'Author', 'Category', 'Price (INR)', 'Available', 'Total'];
    const rows = books.map((b) => [
      b.id,
      b.isbn,
      `"${b.title.replace(/"/g, '""')}"`,
      `"${b.author.replace(/"/g, '""')}"`,
      `"${b.category.replace(/"/g, '""')}"`,
      String(b.price),
      String(b.available),
      String(b.total),
    ]);
    const csvContent = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'panchayat-library-circulation-report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('CSV report downloaded');
  };

  const handleSavePolicy = (e: React.FormEvent) => {
    e.preventDefault();
    updatePolicy({
      ...policy,
      borrowDays: Math.max(1, Number(borrowDaysInput) || 14),
      maxBooksPerStudent: Math.max(1, Number(maxBooksInput) || 3),
    });
  };

  if (showAuthGate) {
    return (
      <div className="min-h-screen bg-light-surface-container-low flex items-center justify-center p-gutter-lg">
        <div className="w-full max-w-md bg-light-surface border border-light-outline-variant rounded-lg p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
          <div className="flex items-center gap-gutter-sm">
            <div className="w-10 h-10 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined" aria-hidden="true">
                admin_panel_settings
              </span>
            </div>
            <div>
              <h1 className="font-headline text-headline-md text-light-on-surface">
                Librarian / Admin Login
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Restricted Staff Access Only
              </p>
            </div>
          </div>

          <form onSubmit={handleAdminLoginSubmit} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-lg text-light-on-surface">Librarian ID</span>
              <input
                type="text"
                value={adminIdInput}
                onChange={(e) => setAdminIdInput(e.target.value)}
                required
                className="px-gutter-md py-gutter-sm bg-light-surface border border-light-outline-variant rounded font-body text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-lg text-light-on-surface">Password</span>
              <input
                type="password"
                value={adminPassInput}
                onChange={(e) => setAdminPassInput(e.target.value)}
                required
                className="px-gutter-md py-gutter-sm bg-light-surface border border-light-outline-variant rounded font-body text-body-md focus:border-light-primary focus:outline-none"
              />
            </label>
            <p className="font-body text-label-sm text-light-on-surface-variant bg-light-surface-container-low p-gutter-sm rounded border border-light-outline-variant">
              Demo Librarian: <span className="font-mono">LIB-ADMIN-01</span> /{' '}
              <span className="font-mono">admin123</span>
            </p>
            {(authError || isRestrictedStudentSession) && (
              <p className="font-body text-label-sm bg-light-error-container text-light-on-error-container p-gutter-sm rounded">
                {authError ||
                  'Restricted: Student accounts cannot access the Librarian Portal. Sign in with Librarian credentials.'}
              </p>
            )}
            <button
              type="submit"
              className="w-full py-gutter-sm bg-light-primary text-light-on-primary rounded font-body text-label-lg hover:bg-light-primary-container transition-colors"
            >
              Sign In to Admin Portal
            </button>
          </form>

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

  const navItems: { id: AdminView; icon: string; label: string }[] = [
    { id: 'dashboard', icon: 'dashboard', label: 'Dashboard' },
    { id: 'manage-books', icon: 'library_books', label: 'Manage Books' },
    { id: 'add-book', icon: 'add_box', label: 'Add New Book' },
    { id: 'borrowed', icon: 'assignment_return', label: 'Borrowed Books' },
    { id: 'requests', icon: 'pending_actions', label: 'Book Requests' },
    { id: 'students', icon: 'group', label: 'Student Management' },
    { id: 'seats', icon: 'event_seat', label: 'Seat Management' },
    { id: 'notifications', icon: 'campaign', label: 'Notifications' },
    { id: 'reports', icon: 'bar_chart', label: 'Reports' },
    { id: 'settings', icon: 'settings', label: 'Settings' },
  ];

  const switchView = (view: AdminView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-background text-light-on-background">
      {/* Admin Sidebar */}
      <aside className="w-full lg:w-64 bg-light-primary-container text-light-on-primary-container shrink-0 flex flex-col justify-between p-gutter-lg lg:min-h-screen">
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between gap-gutter-sm pb-gutter-md border-b border-light-primary">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                admin_panel_settings
              </span>
              <div>
                <p className="font-headline text-title-md">Librarian Console</p>
                <p className="font-body text-label-sm opacity-90">Panchayat Admin</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-gutter-xs rounded hover:bg-light-primary"
              aria-label="Toggle menu"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                menu
              </span>
            </button>
          </div>

          <nav
            aria-label="Admin navigation"
            className={`${mobileMenuOpen ? 'flex' : 'hidden'} lg:flex flex-col gap-gutter-xs`}
          >
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchView(item.id)}
                  className={`flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded font-body text-label-lg text-left transition-colors duration-150 ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'hover:bg-light-primary/70 text-light-on-primary-container'
                  }`}
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div
          className={`${
            mobileMenuOpen ? 'flex' : 'hidden'
          } lg:flex flex-col gap-gutter-xs pt-gutter-md border-t border-light-primary`}
        >
          <p className="font-body text-label-lg px-gutter-sm">ರವಿ (Librarian)</p>
          <button
            type="button"
            onClick={logoutAdmin}
            className="flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded hover:bg-light-primary font-body text-label-lg text-left"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              logout
            </span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Admin Workspace */}
      <main className="flex-1 bg-light-background p-gutter-lg lg:p-gutter-xl max-w-7xl w-full mx-auto flex flex-col gap-gutter-xl">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-md border-b border-light-outline-variant">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {ADMIN_VIEW_TITLES[activeView]}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Real-time Panchayat Library inventory, seat occupancy, and circulation analytics.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-gutter-md py-gutter-sm bg-light-surface border border-light-outline-variant rounded font-body text-label-lg text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap"
            >
              Library Home
            </button>
            <button
              type="button"
              onClick={() => switchView('add-book')}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm bg-light-primary text-light-on-primary rounded font-body text-label-lg hover:bg-light-primary-container whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span>Add New Book</span>
            </button>
          </div>
        </header>

        {/* VIEW: DASHBOARD */}
        {activeView === 'dashboard' && (
          <section className="flex flex-col gap-gutter-xl">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-md">
              <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Students
                </span>
                <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  {students.length}
                </p>
              </article>
              <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Total Books
                </span>
                <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  {totalCopies}
                </p>
              </article>
              <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Available
                </span>
                <p className="font-headline text-headline-lg text-light-primary tabular-nums">
                  {availCopies}
                </p>
              </article>
              <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Borrowed
                </span>
                <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  {borrowedCopies}
                </p>
              </article>
              <article className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Pending Req.
                </span>
                <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  {pendingCount}
                </p>
              </article>
              <article className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Seats Free
                </span>
                <p className="font-headline text-headline-lg text-light-primary tabular-nums">
                  {freeSeats} / {seats.total}
                </p>
              </article>
            </div>

            {/* Graphical Representations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
              <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Books Available vs Borrowed
                </h2>
                <div className="flex items-center gap-gutter-xl">
                  <svg
                    viewBox="0 0 120 120"
                    className="w-36 h-36 shrink-0"
                    role="img"
                    aria-label="Available versus Borrowed Books Pie Chart"
                  >
                    <circle cx="60" cy="60" r="48" fill="#DCE5D6" />
                    <circle
                      cx="60"
                      cy="60"
                      r="24"
                      fill="transparent"
                      stroke="#00450D"
                      strokeWidth="48"
                      strokeDasharray={`${dashAvail} 150.8`}
                      transform="rotate(-90 60 60)"
                    />
                  </svg>
                  <div className="flex flex-col gap-gutter-sm font-body text-body-md">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-3 h-3 rounded-full bg-light-primary inline-block" />
                      <span>
                        Available Books (<span className="tabular-nums font-bold">{availPct}%</span>)
                      </span>
                    </div>
                    <div className="flex items-center gap-gutter-sm">
                      <span className="w-3 h-3 rounded-full bg-light-surface-variant inline-block" />
                      <span>
                        Borrowed Books (<span className="tabular-nums font-bold">{borrPct}%</span>)
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Monthly Book Borrowing Activity
                </h2>
                <div className="grid grid-cols-6 gap-gutter-sm items-end h-36 pt-gutter-md">
                  {MONTHLY_BORROW_DATA.map((m) => (
                    <div key={m.month} className="flex flex-col items-center gap-1 h-full justify-end">
                      <div
                        className={`w-full rounded-t ${m.heightClass} ${
                          m.highlight ? 'bg-light-primary' : 'bg-light-secondary-container'
                        }`}
                        title={`${m.month}: ${m.count} books`}
                      />
                      <span
                        className={`text-label-sm ${
                          m.highlight
                            ? 'text-light-on-surface font-bold'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {m.month}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* VIEW: MANAGE BOOKS */}
        {activeView === 'manage-books' && (
          <section className="flex flex-col gap-gutter-md">
            <div className="bg-light-surface border border-light-outline-variant rounded-md overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Book ID
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Title &amp; Author
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Category
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Price
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Copies (Avail/Total)
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {books.map((b) => (
                    <tr key={b.id}>
                      <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant">
                        {b.id}
                      </td>
                      <td className="px-gutter-md py-gutter-sm">
                        <span className="font-body text-body-md font-bold text-light-on-surface block">
                          {b.title}
                        </span>
                        <span className="font-body text-label-sm text-light-on-surface-variant">
                          {b.author}
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface-variant">
                        {b.category}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-md tabular-nums">
                        ₹{b.price}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-md tabular-nums">
                        {b.available} / {b.total}
                      </td>
                      <td className="px-gutter-md py-gutter-sm">
                        <button
                          type="button"
                          onClick={() => deleteBook(b.id)}
                          className="px-gutter-sm py-gutter-xs bg-light-error-container text-light-on-error-container rounded font-body text-label-sm hover:opacity-90"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* VIEW: ADD NEW BOOK */}
        {activeView === 'add-book' && (
          <section>
            <form
              onSubmit={handleAddBookSubmit}
              className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-xl max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
            >
              <label className="flex flex-col gap-gutter-xs sm:col-span-2">
                <span className="font-body text-label-lg text-light-on-surface">Book Title</span>
                <input
                  type="text"
                  required
                  value={bookTitle}
                  onChange={(e) => setBookTitle(e.target.value)}
                  placeholder="e.g. Computer Networking: A Top-Down Approach"
                  className="px-gutter-md py-gutter-sm bg-light-surface border border-light-outline-variant rounded font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-lg text-light-on-surface">Author Name</span>
                <input
                  type="text"
                  required
                  value={bookAuthor}
                  onChange={(e) => setBookAuthor(e.target.value)}
                  placeholder="James F. Kurose"
                  className="px-gutter-md py-gutter-sm bg-light-surface border border-light-outline-variant rounded font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-lg text-light-on-surface">
                  Book ID / ISBN
                </span>
                <input
                  type="text"
                  required
                  value={bookId}
                  onChange={(e) => setBookId(e.target.value)}
                  placeholder="BK-1021"
                  className="px-gutter-md py-gutter-sm bg-light-surface border border-light-outline-variant rounded font-mono text-body-md focus:border-light-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-lg text-light-on-surface">Publisher</span>
                <input
                  type="text"
                  required
                  value={bookPub}
                  onChange={(e) => setBookPub(e.target.value)}
                  placeholder="Pearson"
                  className="px-gutter-md py-gutter-sm bg-light-surface border border-light-outline-variant rounded font-body text-body-md focus:border-light-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-lg text-light-on-surface">Category</span>
                <select
                  value={bookCat}
                  onChange={(e) => setBookCat(e.target.value)}
                  className="px-gutter-md py-gutter-sm bg-light-surface border border-light-outline-variant rounded font-body text-body-md focus:border-light-primary focus:outline-none"
                >
                  <option>Computer Science</option>
                  <option>Mathematics</option>
                  <option>Science</option>
                  <option>Competitive Exams</option>
                  <option>Kannada Literature</option>
                  <option>Regional Textbooks</option>
                </select>
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-lg text-light-on-surface">Price (₹)</span>
                <input
                  type="number"
                  value={bookPrice}
                  onChange={(e) => setBookPrice(Number(e.target.value))}
                  required
                  className="px-gutter-md py-gutter-sm bg-light-surface border border-light-outline-variant rounded font-body text-body-md tabular-nums focus:border-light-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-lg text-light-on-surface">Total Copies</span>
                <input
                  type="number"
                  value={bookCopies}
                  onChange={(e) => setBookCopies(Number(e.target.value))}
                  min={1}
                  required
                  className="px-gutter-md py-gutter-sm bg-light-surface border border-light-outline-variant rounded font-body text-body-md tabular-nums focus:border-light-primary focus:outline-none"
                />
              </label>
              <div className="sm:col-span-2 pt-gutter-sm">
                <button
                  type="submit"
                  className="px-gutter-xl py-gutter-sm bg-light-primary text-light-on-primary rounded font-body text-label-lg hover:bg-light-primary-container transition-colors"
                >
                  Save Book to Catalogue
                </button>
              </div>
            </form>
          </section>
        )}

        {/* VIEW: BORROWED BOOKS */}
        {activeView === 'borrowed' && (
          <section>
            <div className="bg-light-surface border border-light-outline-variant rounded-md overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Student
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Book Title
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Due Date
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Return Status
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {borrowed.map((b) => (
                    <tr key={b.id}>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-md">
                        {b.studentName}{' '}
                        <span className="font-mono text-mono-sm text-light-on-surface-variant">
                          ({b.studentId})
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-md font-bold">
                        {b.title}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-md tabular-nums">
                        {b.dueDate}
                      </td>
                      <td className="px-gutter-md py-gutter-sm">
                        <span
                          className={`px-gutter-sm py-0.5 rounded-full text-label-sm whitespace-nowrap ${
                            b.status === 'Returned'
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-warning-container text-on-warning-container'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm">
                        {b.status === 'Borrowed' ? (
                          <button
                            type="button"
                            onClick={() => returnBook(b.id)}
                            className="px-gutter-sm py-gutter-xs bg-light-primary text-light-on-primary rounded text-label-sm whitespace-nowrap hover:bg-light-primary-container"
                          >
                            Mark Returned
                          </button>
                        ) : (
                          <span className="text-label-sm text-light-on-surface-variant">
                            Completed
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* VIEW: BOOK REQUESTS */}
        {activeView === 'requests' && (
          <section>
            <div className="bg-light-surface border border-light-outline-variant rounded-md overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Student ID
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Requested Book
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Date
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Status
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Decision
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {requests.map((r) => (
                    <tr key={r.id}>
                      <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm">
                        {r.studentId}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-md font-bold">
                        {r.title}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-md tabular-nums">
                        {r.date}
                      </td>
                      <td className="px-gutter-md py-gutter-sm">
                        <span
                          className={`px-gutter-sm py-0.5 rounded-full text-label-sm whitespace-nowrap ${
                            r.status === 'Approved'
                              ? 'bg-success-container text-on-success-container'
                              : r.status === 'Rejected'
                                ? 'bg-light-error-container text-light-on-error-container'
                                : 'bg-warning-container text-on-warning-container'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm flex gap-gutter-xs">
                        <button
                          type="button"
                          onClick={() => updateRequestStatus(r.id, 'Approved')}
                          className="px-gutter-sm py-gutter-xs bg-light-primary text-light-on-primary rounded text-label-sm hover:bg-light-primary-container"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => updateRequestStatus(r.id, 'Rejected')}
                          className="px-gutter-sm py-gutter-xs bg-light-error-container text-light-on-error-container rounded text-label-sm hover:opacity-90"
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* VIEW: STUDENT MANAGEMENT */}
        {activeView === 'students' && (
          <section>
            <div className="bg-light-surface border border-light-outline-variant rounded-md overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Student ID
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Full Name
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Email
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Status
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-body text-label-sm text-light-on-surface-variant">
                      Account
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {students.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-gutter-md py-gutter-lg text-center font-body text-body-md text-light-on-surface-variant"
                      >
                        No registered student profiles yet.
                      </td>
                    </tr>
                  ) : (
                    students.map((s) => (
                      <tr key={s.id}>
                        <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm">
                          {s.id}
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-body text-body-md font-bold">
                          {s.name}
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface-variant">
                          {s.email}
                        </td>
                        <td className="px-gutter-md py-gutter-sm">
                          <span
                            className={`px-gutter-sm py-0.5 rounded-full text-label-sm whitespace-nowrap ${
                              s.active
                                ? 'bg-success-container text-on-success-container'
                                : 'bg-light-error-container text-light-on-error-container'
                            }`}
                          >
                            {s.active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-gutter-md py-gutter-sm">
                          <button
                            type="button"
                            onClick={() => toggleStudentActive(s.id)}
                            className="px-gutter-sm py-gutter-xs border border-light-outline-variant rounded text-label-sm hover:bg-light-surface-container-low"
                          >
                            {s.active ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* VIEW: SEAT MANAGEMENT */}
        {activeView === 'seats' && (
          <section className="flex flex-col gap-gutter-lg">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-gutter-md">
              <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Total Reading Seats
                </span>
                <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  {seats.total}
                </p>
              </div>
              <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Occupied Seats
                </span>
                <p className="font-headline text-headline-lg text-light-on-surface tabular-nums">
                  {seats.occupied}
                </p>
              </div>
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-md">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Available Seats
                </span>
                <p className="font-headline text-headline-lg text-light-primary tabular-nums">
                  {freeSeats}
                </p>
              </div>
              <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Floor Dimensions
                </span>
                <p className="font-headline text-headline-md text-light-on-surface">
                  {policy.hallAreaSqFt.toLocaleString()} sq. ft.
                </p>
              </div>
            </div>

            <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-wrap items-center gap-gutter-md">
              <button
                type="button"
                onClick={checkInSeat}
                className="px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded font-body text-label-lg hover:bg-light-primary-container whitespace-nowrap"
              >
                Check In Student (+1 Occupied)
              </button>
              <button
                type="button"
                onClick={checkOutSeat}
                className="px-gutter-lg py-gutter-sm bg-light-secondary-container text-light-on-secondary-container rounded font-body text-label-lg hover:bg-light-surface-container-highest whitespace-nowrap"
              >
                Check Out Student (-1 Occupied)
              </button>
              <div className="flex items-center gap-gutter-sm ml-auto">
                <label
                  className="font-body text-label-lg text-light-on-surface whitespace-nowrap"
                  htmlFor="seat-total-input"
                >
                  Update Total Seats:
                </label>
                <input
                  id="seat-total-input"
                  type="number"
                  value={seatTotalInput}
                  onChange={(e) => setSeatTotalInput(e.target.value)}
                  min={1}
                  className="w-24 px-gutter-sm py-gutter-xs border border-light-outline-variant rounded font-body text-body-md tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => updateTotalSeats(Number(seatTotalInput))}
                  className="px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary rounded font-body text-label-lg hover:bg-light-primary-container"
                >
                  Update
                </button>
              </div>
            </div>
          </section>
        )}

        {/* VIEW: NOTIFICATIONS */}
        {activeView === 'notifications' && (
          <section>
            <form
              onSubmit={handleAnnounceSubmit}
              className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg max-w-xl flex flex-col gap-gutter-md"
            >
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Publish Library Announcement
              </h2>
              <textarea
                rows={3}
                required
                value={announceText}
                onChange={(e) => setAnnounceText(e.target.value)}
                placeholder="Write an announcement for all students..."
                className="px-gutter-md py-gutter-sm bg-light-surface border border-light-outline-variant rounded font-body text-body-md focus:border-light-primary focus:outline-none"
              />
              <button
                type="submit"
                className="px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded font-body text-label-lg w-fit hover:bg-light-primary-container"
              >
                Publish Notification
              </button>
            </form>
          </section>
        )}

        {/* VIEW: REPORTS */}
        {activeView === 'reports' && (
          <section className="flex flex-col gap-gutter-lg">
            <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
              <div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  Library Circulation Reports
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Download complete inventory and borrowing analytics.
                </p>
              </div>
              <div className="flex gap-gutter-sm">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded font-body text-label-lg hover:bg-light-primary-container whitespace-nowrap"
                >
                  Export CSV Report
                </button>
              </div>
            </div>
          </section>
        )}

        {/* VIEW: SETTINGS */}
        {activeView === 'settings' && (
          <section>
            <form
              onSubmit={handleSavePolicy}
              className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg max-w-xl flex flex-col gap-gutter-md"
            >
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Library Policy Settings
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                Default borrowing period: {policy.borrowDays} days · Max books per student:{' '}
                {policy.maxBooksPerStudent} · Panchayat Hall Capacity: {seats.total} seats.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-xs">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-sm text-light-on-surface">
                    Borrowing Period (Days)
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={borrowDaysInput}
                    onChange={(e) => setBorrowDaysInput(e.target.value)}
                    className="px-gutter-md py-gutter-xs border border-light-outline-variant rounded font-body text-body-md tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-sm text-light-on-surface">
                    Max Books Per Student
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={maxBooksInput}
                    onChange={(e) => setMaxBooksInput(e.target.value)}
                    className="px-gutter-md py-gutter-xs border border-light-outline-variant rounded font-body text-body-md tabular-nums"
                  />
                </label>
              </div>
              <button
                type="submit"
                className="px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded font-body text-label-lg w-fit hover:bg-light-primary-container"
              >
                Save Policy Settings
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
};
