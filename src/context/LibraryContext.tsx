import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_ADMIN_COVER,
  DEFAULT_BOOKS,
  DEFAULT_BORROWED,
  DEFAULT_NOTIFS,
  DEFAULT_POLICY,
  DEFAULT_REQUESTS,
  DEFAULT_SEATS,
  DEMO_STUDENT,
} from '../data/defaultData';
import { Language } from '../data/i18n';
import {
  AcademicLevel,
  Book,
  BookRequest,
  BorrowedRecord,
  LibraryPolicy,
  NotificationItem,
  SeatState,
  SessionState,
  StudentAccount,
} from '../types/library';

const STORAGE_KEYS = {
  books: 'dpl_app_books_v1',
  students: 'dpl_app_students_v1',
  borrowed: 'dpl_app_borrowed_v1',
  requests: 'dpl_app_requests_v1',
  notifs: 'dpl_app_notifs_v1',
  seats: 'dpl_app_seats_v1',
  policy: 'dpl_app_policy_v1',
  session: 'dpl_app_session_v1',
  searchCounts: 'dpl_app_search_counts_v1',
  lang: 'dpl_app_lang_v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export interface AddBookInput {
  id: string;
  title: string;
  author: string;
  publisher: string;
  category: string;
  price: number;
  total: number;
  level?: AcademicLevel;
  materialType?: string;
}

interface LibraryContextValue {
  books: Book[];
  students: StudentAccount[];
  borrowed: BorrowedRecord[];
  requests: BookRequest[];
  notifs: NotificationItem[];
  seats: SeatState;
  policy: LibraryPolicy;
  session: SessionState | null;
  studentLoggedOut: boolean;
  adminLoggedOut: boolean;
  lang: Language;
  toastMessage: string | null;
  setLang: (lang: Language) => void;
  showToast: (message: string) => void;
  borrowBook: (bookId: string, student: { id: string; name: string }) => void;
  returnBook: (recordId: string) => void;
  requestBook: (title: string, studentId: string) => void;
  updateRequestStatus: (requestId: string, status: 'Approved' | 'Rejected') => void;
  addBook: (input: AddBookInput) => void;
  deleteBook: (bookId: string) => void;
  loginStudent: (email: string, password: string) => { ok: boolean; error?: string };
  registerStudent: (input: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }) => { ok: boolean; error?: string };
  logoutStudent: () => void;
  loginAdmin: (adminId: string, password: string) => { ok: boolean; error?: string };
  logoutAdmin: () => void;
  toggleStudentActive: (studentId: string) => void;
  checkInSeat: () => void;
  checkOutSeat: () => void;
  updateTotalSeats: (total: number) => void;
  publishAnnouncement: (text: string) => void;
  updatePolicy: (next: LibraryPolicy) => void;
  trackSearchQuery: (rawQuery: string, studentId: string) => void;
  getActiveStudent: () => StudentAccount;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

function formatDueDate(daysFromNow: number): string {
  const base = new Date(2026, 11, 18); // 18 Dec 2026 matching design timeline
  base.setDate(base.getDate() + daysFromNow);
  return base.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function mapCategoryToPortal(category: string): string {
  switch (category) {
    case 'Computer Science':
    case 'Mathematics':
    case 'Engineering':
      return 'Engineering';
    case 'Science':
    case 'Agriculture':
      return 'Agriculture';
    case 'Competitive Exams':
    case 'General Knowledge':
      return 'KPSC';
    case 'History':
      return 'UPSC';
    case 'Kannada Literature':
    case 'Regional Textbooks':
    case 'Literature':
    case 'Education':
    default:
      return 'Regional Novels';
  }
}

export const LibraryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [books, setBooks] = useState<Book[]>(() => safeRead(STORAGE_KEYS.books, DEFAULT_BOOKS));
  const [students, setStudents] = useState<StudentAccount[]>(() =>
    safeRead(STORAGE_KEYS.students, [])
  );
  const [borrowed, setBorrowed] = useState<BorrowedRecord[]>(() =>
    safeRead(STORAGE_KEYS.borrowed, DEFAULT_BORROWED)
  );
  const [requests, setRequests] = useState<BookRequest[]>(() =>
    safeRead(STORAGE_KEYS.requests, DEFAULT_REQUESTS)
  );
  const [notifs, setNotifs] = useState<NotificationItem[]>(() =>
    safeRead(STORAGE_KEYS.notifs, DEFAULT_NOTIFS)
  );
  const [seats, setSeats] = useState<SeatState>(() => safeRead(STORAGE_KEYS.seats, DEFAULT_SEATS));
  const [policy, setPolicy] = useState<LibraryPolicy>(() =>
    safeRead(STORAGE_KEYS.policy, DEFAULT_POLICY)
  );
  const [session, setSession] = useState<SessionState | null>(() =>
    safeRead<SessionState | null>(STORAGE_KEYS.session, null)
  );
  const [studentLoggedOut, setStudentLoggedOut] = useState(false);
  const [adminLoggedOut, setAdminLoggedOut] = useState(false);
  const [lang, setLangState] = useState<Language>(() => safeRead<Language>(STORAGE_KEYS.lang, 'en'));
  const [searchCounts, setSearchCounts] = useState<Record<string, number>>(() =>
    safeRead(STORAGE_KEYS.searchCounts, {})
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.books) setBooks(safeRead(STORAGE_KEYS.books, DEFAULT_BOOKS));
      if (e.key === STORAGE_KEYS.students) setStudents(safeRead(STORAGE_KEYS.students, []));
      if (e.key === STORAGE_KEYS.borrowed) setBorrowed(safeRead(STORAGE_KEYS.borrowed, DEFAULT_BORROWED));
      if (e.key === STORAGE_KEYS.requests) setRequests(safeRead(STORAGE_KEYS.requests, DEFAULT_REQUESTS));
      if (e.key === STORAGE_KEYS.notifs) setNotifs(safeRead(STORAGE_KEYS.notifs, DEFAULT_NOTIFS));
      if (e.key === STORAGE_KEYS.seats) setSeats(safeRead(STORAGE_KEYS.seats, DEFAULT_SEATS));
      if (e.key === STORAGE_KEYS.policy) setPolicy(safeRead(STORAGE_KEYS.policy, DEFAULT_POLICY));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    safeWrite(STORAGE_KEYS.lang, nextLang);
    document.documentElement.lang = nextLang;
  }, []);

  const getActiveStudent = useCallback((): StudentAccount => {
    if (session && session.role === 'student') {
      const found = [DEMO_STUDENT, ...students].find((s) => s.id === session.id);
      if (found) return found;
      return {
        id: session.id,
        name: session.name,
        email: session.email || DEMO_STUDENT.email,
        phone: session.phone || DEMO_STUDENT.phone,
        password: '',
        active: true,
        role: 'student',
      };
    }
    return DEMO_STUDENT;
  }, [session, students]);

  const borrowBook = useCallback(
    (bookId: string, student: { id: string; name: string }) => {
      const target = books.find((b) => b.id === bookId);
      if (!target || target.available <= 0) {
        showToast('No copies currently available to borrow.');
        return;
      }
      const activeBorrowedCount = borrowed.filter(
        (r) => r.studentId === student.id && r.status === 'Borrowed'
      ).length;
      if (activeBorrowedCount >= policy.maxBooksPerStudent) {
        showToast(`Borrowing limit reached (${policy.maxBooksPerStudent} books max per student).`);
        return;
      }

      const dueDate = formatDueDate(policy.borrowDays);
      const nextBooks = books.map((b) =>
        b.id === bookId ? { ...b, available: Math.max(0, b.available - 1) } : b
      );
      const nextRecord: BorrowedRecord = {
        id: 'BR-' + Date.now(),
        studentName: student.name,
        studentId: student.id,
        bookId: target.id,
        title: target.title,
        author: target.author,
        cover: target.cover,
        borrowDate: '18 Dec 2026',
        dueDate,
        status: 'Borrowed',
      };
      const nextNotif: NotificationItem = {
        id: 'NOTIF-' + Date.now(),
        text: `Borrowed "${target.title}". Due on ${dueDate}.`,
        textKn: `"${target.titleKn || target.title}" ಎರವಲು ಪಡೆಯಲಾಗಿದೆ. ಕೊನೆಯ ದಿನಾಂಕ ${dueDate}.`,
        time: 'Just now',
        type: 'info',
      };

      const nextBorrowed = [nextRecord, ...borrowed];
      const nextNotifs = [nextNotif, ...notifs];
      setBooks(nextBooks);
      setBorrowed(nextBorrowed);
      setNotifs(nextNotifs);
      safeWrite(STORAGE_KEYS.books, nextBooks);
      safeWrite(STORAGE_KEYS.borrowed, nextBorrowed);
      safeWrite(STORAGE_KEYS.notifs, nextNotifs);
      showToast(`Borrowed "${target.title}"!`);
    },
    [books, borrowed, notifs, policy.borrowDays, policy.maxBooksPerStudent, showToast]
  );

  const returnBook = useCallback(
    (recordId: string) => {
      const rec = borrowed.find((r) => r.id === recordId);
      if (!rec || rec.status === 'Returned') return;

      const nextBorrowed = borrowed.map((r) =>
        r.id === recordId ? { ...r, status: 'Returned' as const } : r
      );
      const nextBooks = books.map((b) =>
        b.id === rec.bookId ? { ...b, available: Math.min(b.total, b.available + 1) } : b
      );
      const nextNotif: NotificationItem = {
        id: 'NOTIF-' + Date.now(),
        text: `Book Returned: "${rec.title}" (${rec.studentName}) has been checked back into inventory.`,
        textKn: `ಪುಸ್ತಕ ಹಿಂತಿರುಗಿಸಲಾಗಿದೆ: "${rec.title}" ಗ್ರಂಥಾಲಯಕ್ಕೆ ಮರಳಿದೆ.`,
        time: 'Just now',
        type: 'success',
      };
      const nextNotifs = [nextNotif, ...notifs];

      setBorrowed(nextBorrowed);
      setBooks(nextBooks);
      setNotifs(nextNotifs);
      safeWrite(STORAGE_KEYS.borrowed, nextBorrowed);
      safeWrite(STORAGE_KEYS.books, nextBooks);
      safeWrite(STORAGE_KEYS.notifs, nextNotifs);
      showToast('Book return recorded');
    },
    [books, borrowed, notifs, showToast]
  );

  const requestBook = useCallback(
    (title: string, studentId: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const nextReq: BookRequest = {
        id: 'REQ-' + Date.now(),
        title: trimmed,
        date: '18 Dec 2026',
        studentId,
        status: 'Pending',
      };
      const nextRequests = [nextReq, ...requests];
      setRequests(nextRequests);
      safeWrite(STORAGE_KEYS.requests, nextRequests);
      showToast(`Request submitted for "${trimmed}"`);
    },
    [requests, showToast]
  );

  const updateRequestStatus = useCallback(
    (requestId: string, status: 'Approved' | 'Rejected') => {
      const target = requests.find((r) => r.id === requestId);
      if (!target) return;
      const nextRequests = requests.map((r) => (r.id === requestId ? { ...r, status } : r));
      const nextNotif: NotificationItem = {
        id: 'NOTIF-' + Date.now(),
        text: `Request ${status}: Your request for "${target.title}" was ${status.toLowerCase()} by the librarian.`,
        textKn: `ವಿನಂತಿ ${status === 'Approved' ? 'ಅನುಮೋದನೆ' : 'ತಿರಸ್ಕಾರ'}: "${target.title}" ಪುಸ್ತಕದ ವಿನಂತಿ ${status === 'Approved' ? 'ಅನುಮೋದಿಸಲಾಗಿದೆ' : 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ'}.`,
        time: 'Just now',
        type: status === 'Approved' ? 'success' : 'warning',
      };
      const nextNotifs = [nextNotif, ...notifs];
      setRequests(nextRequests);
      setNotifs(nextNotifs);
      safeWrite(STORAGE_KEYS.requests, nextRequests);
      safeWrite(STORAGE_KEYS.notifs, nextNotifs);
      showToast(`Request ${status} — student notified`);
    },
    [notifs, requests, showToast]
  );

  const addBook = useCallback(
    (input: AddBookInput) => {
      const newBook: Book = {
        id: input.id.trim(),
        isbn: '978' + String(Date.now()).slice(-10),
        isRecent: true,
        level: input.level || 'Undergraduate & VTU',
        materialType: input.materialType || 'Textbook',
        title: input.title.trim(),
        author: input.author.trim(),
        edition: '2026 Edition',
        publisher: input.publisher.trim(),
        year: 2026,
        category: input.category,
        portalCategory: mapCategoryToPortal(input.category),
        price: Number(input.price) || 400,
        total: Math.max(1, Number(input.total) || 1),
        available: Math.max(1, Number(input.total) || 1),
        cover: DEFAULT_ADMIN_COVER,
      };
      const nextBooks = [newBook, ...books];
      setBooks(nextBooks);
      safeWrite(STORAGE_KEYS.books, nextBooks);
      showToast('New book added to catalogue');
    },
    [books, showToast]
  );

  const deleteBook = useCallback(
    (bookId: string) => {
      const nextBooks = books.filter((b) => b.id !== bookId);
      setBooks(nextBooks);
      safeWrite(STORAGE_KEYS.books, nextBooks);
      showToast('Book removed from catalogue');
    },
    [books, showToast]
  );

  const loginStudent = useCallback(
    (email: string, password: string): { ok: boolean; error?: string } => {
      const normalized = email.trim().toLowerCase();
      if (normalized.includes('librarian@') || normalized.startsWith('lib-admin')) {
        const error = 'Use the restricted Librarian Portal for staff accounts.';
        showToast(error);
        return { ok: false, error };
      }
      const allAccounts = [DEMO_STUDENT, ...students];
      const found = allAccounts.find(
        (s) => s.email.toLowerCase() === normalized && s.active !== false
      );
      if (!found || found.password !== password) {
        const error = 'Invalid Email ID or password. Please register if you are a new student.';
        showToast(error);
        return { ok: false, error };
      }
      const nextSession: SessionState = {
        role: 'student',
        id: found.id,
        name: found.name,
        email: found.email,
        phone: found.phone,
      };
      setSession(nextSession);
      setStudentLoggedOut(false);
      safeWrite(STORAGE_KEYS.session, nextSession);
      showToast(`Signed in as ${found.name}`);
      return { ok: true };
    },
    [showToast, students]
  );

  const registerStudent = useCallback(
    (input: {
      name: string;
      email: string;
      phone: string;
      password: string;
    }): { ok: boolean; error?: string } => {
      const normalized = input.email.trim().toLowerCase();
      if (normalized.includes('librarian@') || normalized.startsWith('lib-admin')) {
        const error = 'Reserved staff email. Please use your student email ID.';
        showToast(error);
        return { ok: false, error };
      }
      if ([DEMO_STUDENT, ...students].some((s) => s.email.toLowerCase() === normalized)) {
        const error = 'An account with this Email ID already exists. Please sign in.';
        showToast(error);
        return { ok: false, error };
      }
      const id = 'STU-2026-' + String(students.length + 101).padStart(3, '0');
      const newStudent: StudentAccount = {
        id,
        name: input.name.trim(),
        email: normalized,
        phone: input.phone.trim(),
        password: input.password,
        active: true,
        role: 'student',
      };
      const nextStudents = [...students, newStudent];
      const nextSession: SessionState = {
        role: 'student',
        id,
        name: newStudent.name,
        email: newStudent.email,
        phone: newStudent.phone,
      };
      setStudents(nextStudents);
      setSession(nextSession);
      setStudentLoggedOut(false);
      safeWrite(STORAGE_KEYS.students, nextStudents);
      safeWrite(STORAGE_KEYS.session, nextSession);
      showToast('Account registered & signed in!');
      return { ok: true };
    },
    [showToast, students]
  );

  const logoutStudent = useCallback(() => {
    setSession(null);
    setStudentLoggedOut(true);
    safeWrite(STORAGE_KEYS.session, null);
  }, []);

  const loginAdmin = useCallback(
    (adminId: string, password: string): { ok: boolean; error?: string } => {
      if (adminId.trim() !== 'LIB-ADMIN-01' || password !== 'admin123') {
        const error =
          'Access denied: Librarian Portal is restricted exclusively to the authorized admin profile.';
        return { ok: false, error };
      }
      const nextSession: SessionState = {
        role: 'admin',
        id: 'LIB-ADMIN-01',
        name: 'ರವಿ',
      };
      setSession(nextSession);
      setAdminLoggedOut(false);
      safeWrite(STORAGE_KEYS.session, nextSession);
      showToast('Signed in as Librarian');
      return { ok: true };
    },
    [showToast]
  );

  const logoutAdmin = useCallback(() => {
    setSession(null);
    setAdminLoggedOut(true);
    safeWrite(STORAGE_KEYS.session, null);
  }, []);

  const toggleStudentActive = useCallback(
    (studentId: string) => {
      const nextStudents = students.map((s) =>
        s.id === studentId ? { ...s, active: !s.active } : s
      );
      setStudents(nextStudents);
      safeWrite(STORAGE_KEYS.students, nextStudents);
      showToast('Student status updated');
    },
    [showToast, students]
  );

  const checkInSeat = useCallback(() => {
    setSeats((prev) => {
      const next = {
        ...prev,
        occupied: prev.occupied < prev.total ? prev.occupied + 1 : prev.occupied,
      };
      safeWrite(STORAGE_KEYS.seats, next);
      return next;
    });
    showToast('Student checked in to reading seat');
  }, [showToast]);

  const checkOutSeat = useCallback(() => {
    setSeats((prev) => {
      const next = {
        ...prev,
        occupied: prev.occupied > 0 ? prev.occupied - 1 : 0,
      };
      safeWrite(STORAGE_KEYS.seats, next);
      return next;
    });
    showToast('Student checked out from reading seat');
  }, [showToast]);

  const updateTotalSeats = useCallback(
    (total: number) => {
      const cleanTotal = Math.max(1, Math.floor(total) || 48);
      setSeats((prev) => {
        const next = {
          total: cleanTotal,
          occupied: Math.min(prev.occupied, cleanTotal),
        };
        safeWrite(STORAGE_KEYS.seats, next);
        return next;
      });
      showToast('Total library seats updated');
    },
    [showToast]
  );

  const publishAnnouncement = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const nextNotif: NotificationItem = {
        id: 'NOTIF-' + Date.now(),
        text: 'Announcement: ' + trimmed,
        textKn: 'ಪ್ರಕಟಣೆ: ' + trimmed,
        time: 'Just now',
        type: 'info',
      };
      const nextNotifs = [nextNotif, ...notifs];
      setNotifs(nextNotifs);
      safeWrite(STORAGE_KEYS.notifs, nextNotifs);
      showToast('Announcement published to Student Portal');
    },
    [notifs, showToast]
  );

  const updatePolicy = useCallback(
    (next: LibraryPolicy) => {
      setPolicy(next);
      safeWrite(STORAGE_KEYS.policy, next);
      showToast('Library policy settings updated');
    },
    [showToast]
  );

  const trackSearchQuery = useCallback(
    (rawQuery: string, studentId: string) => {
      const clean = rawQuery.trim();
      if (clean.length < 3) return;
      const key = clean.toLowerCase();
      const alreadyBorrowed = borrowed.some(
        (b) => b.status === 'Borrowed' && b.title.toLowerCase().includes(key)
      );
      if (alreadyBorrowed) return;

      const nextCount = (searchCounts[key] || 0) + 1;
      const nextCounts = { ...searchCounts, [key]: nextCount };
      setSearchCounts(nextCounts);
      safeWrite(STORAGE_KEYS.searchCounts, nextCounts);

      if (nextCount >= 3) {
        const matchedBook = books.find(
          (b) =>
            b.title.toLowerCase().includes(key) ||
            (b.titleKn && b.titleKn.toLowerCase().includes(key))
        );
        const reqTitle = matchedBook ? matchedBook.title : clean;
        const alreadyRequested = requests.some(
          (r) => r.title.toLowerCase() === reqTitle.toLowerCase()
        );
        if (!alreadyRequested) {
          const nextReq: BookRequest = {
            id: 'REQ-' + Date.now(),
            title: reqTitle,
            date: '18 Dec 2026',
            studentId,
            status: 'Pending (Auto-Requested)',
          };
          const nextNotif: NotificationItem = {
            id: 'NOTIF-' + Date.now(),
            text: `Auto-Request Created: "${reqTitle}" was added to Requested Books after 3 searches.`,
            textKn: `ಸ್ವಯಂ ವಿನಂತಿ: "${reqTitle}" 3 ಬಾರಿ ಹುಡುಕಿದ ನಂತರ ವಿನಂತಿಸಿದ ಪುಸ್ತಕಗಳಿಗೆ ಸೇರಿಸಲಾಗಿದೆ.`,
            time: 'Just now',
            type: 'info',
          };
          const nextRequests = [nextReq, ...requests];
          const nextNotifs = [nextNotif, ...notifs];
          setRequests(nextRequests);
          setNotifs(nextNotifs);
          safeWrite(STORAGE_KEYS.requests, nextRequests);
          safeWrite(STORAGE_KEYS.notifs, nextNotifs);
          showToast(`Auto-requested "${reqTitle}" after 3 searches`);
        }
      }
    },
    [books, borrowed, notifs, requests, searchCounts, showToast]
  );

  return (
    <LibraryContext.Provider
      value={{
        books,
        students,
        borrowed,
        requests,
        notifs,
        seats,
        policy,
        session,
        studentLoggedOut,
        adminLoggedOut,
        lang,
        toastMessage,
        setLang,
        showToast,
        borrowBook,
        returnBook,
        requestBook,
        updateRequestStatus,
        addBook,
        deleteBook,
        loginStudent,
        registerStudent,
        logoutStudent,
        loginAdmin,
        logoutAdmin,
        toggleStudentActive,
        checkInSeat,
        checkOutSeat,
        updateTotalSeats,
        publishAnnouncement,
        updatePolicy,
        trackSearchQuery,
        getActiveStudent,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
};

export function useLibrary(): LibraryContextValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used within LibraryProvider');
  return ctx;
}
