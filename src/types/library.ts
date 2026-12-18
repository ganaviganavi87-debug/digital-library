export type PortalRoute = 'home' | 'student' | 'admin';

export type AcademicLevel =
  | 'School (SSLC)'
  | 'PUC (11–12)'
  | 'Undergraduate & VTU'
  | 'Competitive & General';

export interface Book {
  id: string;
  isbn: string;
  isRecent?: boolean;
  isLiterary?: boolean;
  level: AcademicLevel;
  materialType: string;
  title: string;
  titleKn?: string;
  author: string;
  authorKn?: string;
  edition?: string;
  editionKn?: string;
  publisher: string;
  year: number;
  category: string;
  portalCategory: string;
  price: number;
  total: number;
  available: number;
  cover: string;
}

export interface StudentAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  active: boolean;
  role: 'student';
}

export interface BorrowedRecord {
  id: string;
  studentName: string;
  studentId: string;
  bookId: string;
  title: string;
  author: string;
  cover: string;
  borrowDate: string;
  dueDate: string;
  status: 'Borrowed' | 'Returned';
}

export interface BookRequest {
  id: string;
  title: string;
  date: string;
  studentId: string;
  status: 'Pending' | 'Pending (Auto-Requested)' | 'Approved' | 'Rejected';
}

export interface NotificationItem {
  id: string;
  text: string;
  textKn?: string;
  time: string;
  type: 'info' | 'warning' | 'success';
}

export interface SeatState {
  total: number;
  occupied: number;
}

export interface LibraryPolicy {
  borrowDays: number;
  maxBooksPerStudent: number;
  hallAreaSqFt: number;
  hallDimensions: string;
}

export interface SessionState {
  role: 'student' | 'admin';
  id: string;
  name: string;
  email?: string;
  phone?: string;
}
