export type Language = 'en' | 'kn';

export interface StudentI18n {
  nav_dashboard: string;
  nav_browse: string;
  nav_recent: string;
  nav_borrowed: string;
  nav_requests: string;
  nav_notifications: string;
  nav_profile: string;
  nav_logout: string;
  subtitle_dashboard: string;
  btn_home: string;
  kpi_total_books: string;
  kpi_in_catalogue: string;
  kpi_avail_books: string;
  kpi_ready_borrow: string;
  kpi_borrowed_books: string;
  kpi_currently_issued: string;
  kpi_total_seats: string;
  kpi_study_hall: string;
  kpi_avail_seats: string;
  kpi_walk_in: string;
  sec_recent_books: string;
  btn_browse_all: string;
  sec_latest_notifs: string;
  btn_view_all: string;
  space_title: string;
  space_subtitle: string;
  space_dimensions_label: string;
  space_dimensions_sub: string;
  space_capacity_label: string;
  space_hall_sub: string;
  space_avail_label: string;
  sec_literary_works: string;
  sec_literary_sub: string;
  sec_contact_title: string;
  contact_admin_label: string;
  contact_phone_label: string;
  contact_email_label: string;
  contact_address_label: string;
  search_placeholder: string;
  status_available: string;
  status_borrowed: string;
  btn_borrow: string;
  btn_request: string;
  edition_label: string;
  cats: Record<string, string>;
  titles: Record<string, string>;
}

export const STUDENT_I18N: Record<Language, StudentI18n> = {
  en: {
    nav_dashboard: 'Dashboard',
    nav_browse: 'Browse Books',
    nav_recent: 'Recently Added',
    nav_borrowed: 'My Borrowed Books',
    nav_requests: 'Book Requests',
    nav_notifications: 'Notifications',
    nav_profile: 'My Profile',
    nav_logout: 'Logout',
    subtitle_dashboard:
      'Welcome back, Rohan. Track library availability, borrowed books, and reading seats.',
    btn_home: 'Library Home',
    kpi_total_books: 'Total Books',
    kpi_in_catalogue: 'In catalogue',
    kpi_avail_books: 'Available Books',
    kpi_ready_borrow: 'Ready to borrow',
    kpi_borrowed_books: 'Borrowed Books',
    kpi_currently_issued: 'Currently issued',
    kpi_total_seats: 'Total Reading Seats',
    kpi_study_hall: 'Study Hall',
    kpi_avail_seats: 'Available Seats',
    kpi_walk_in: 'Walk-in open',
    sec_recent_books: 'Recently Added Books',
    btn_browse_all: 'Browse All →',
    sec_latest_notifs: 'Latest Notifications',
    btn_view_all: 'View All →',
    space_title: 'Reading Hall & Library Space',
    space_subtitle:
      'Panchayat Central Study Hall — quiet seating with natural lighting and Wi-Fi.',
    space_dimensions_label: 'Floor Area & Dimensions',
    space_dimensions_sub: '60 ft × 40 ft Hall',
    space_capacity_label: 'Total Seat Capacity',
    space_hall_sub: 'Main Study Hall',
    space_avail_label: 'Available Seats Now',
    sec_literary_works: 'Prominent Kannada Literary Works & Biographies',
    sec_literary_sub:
      'Classic writings by Kuvempu and inspiring biographies including Mother Teresa.',
    sec_contact_title: 'Librarian Contact & Library Address',
    contact_admin_label: 'Librarian / Administrator',
    contact_phone_label: 'Phone & Hours',
    contact_email_label: 'Email Desk',
    contact_address_label: 'Physical Location',
    search_placeholder:
      'Search by Book Title, Author Name, Book ID, or Syllabus...',
    status_available: 'Available',
    status_borrowed: 'Borrowed',
    btn_borrow: 'Borrow Book',
    btn_request: 'Request Book',
    edition_label: 'Edition',
    cats: {
      All: 'All Categories',
      KPSC: 'KPSC',
      UPSC: 'UPSC',
      Engineering: 'Engineering',
      Agriculture: 'Agriculture',
      'Regional Novels': 'Regional Novels',
    },
    titles: {
      dashboard: 'Student Dashboard',
      browse: 'Browse Book Catalogue',
      recent: 'Recently Added Books',
      borrowed: 'My Borrowed Books',
      requests: 'Book Requests',
      notifications: 'Library Notifications',
      profile: 'My Profile',
    },
  },
  kn: {
    nav_dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    nav_browse: 'ಪುಸ್ತಕಗಳನ್ನು ಹುಡುಕಿ',
    nav_recent: 'ಹೊಸ ಪುಸ್ತಕಗಳು',
    nav_borrowed: 'ನನ್ನ ಎರವಲು ಪುಸ್ತಕಗಳು',
    nav_requests: 'ಪುಸ್ತಕ ವಿನಂತಿಗಳು',
    nav_notifications: 'ಸೂಚನೆಗಳು',
    nav_profile: 'ನನ್ನ ಪ್ರೊಫೈಲ್',
    nav_logout: 'ಲಾಗ್‌ಔಟ್',
    subtitle_dashboard:
      'ಸ್ವಾಗತ, ರೋಹನ್. ಗ್ರಂಥಾಲಯದ ಪುಸ್ತಕ ಲಭ್ಯತೆ ಮತ್ತು ಓದುವ ಆಸನಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    btn_home: 'ಮುಖಪುಟ',
    kpi_total_books: 'ಒಟ್ಟು ಪುಸ್ತಕಗಳು',
    kpi_in_catalogue: 'ಪಟ್ಟಿಯಲ್ಲಿವೆ',
    kpi_avail_books: 'ಲಭ್ಯವಿರುವ ಪುಸ್ತಕಗಳು',
    kpi_ready_borrow: 'ಪಡೆಯಲು ಸಿದ್ಧ',
    kpi_borrowed_books: 'ಎರವಲು ಪಡೆದವು',
    kpi_currently_issued: 'ಪ್ರಸ್ತುತ ನೀಡಲಾಗಿದೆ',
    kpi_total_seats: 'ಒಟ್ಟು ಆಸನಗಳು',
    kpi_study_hall: 'ಅಧ್ಯಯನ ಕೊಠಡಿ',
    kpi_avail_seats: 'ಲಭ್ಯವಿರುವ ಆಸನಗಳು',
    kpi_walk_in: 'ಪ್ರವೇಶಕ್ಕೆ ಮುಕ್ತ',
    sec_recent_books: 'ಇತ್ತೀಚೆಗೆ ಸೇರಿಸಿದ ಪುಸ್ತಕಗಳು',
    btn_browse_all: 'ಎಲ್ಲಾ ನೋಡಿ →',
    sec_latest_notifs: 'ಇತ್ತೀಚಿನ ಸೂಚನೆಗಳು',
    btn_view_all: 'ಎಲ್ಲಾ ನೋಡಿ →',
    space_title: 'ಓದುವ ಕೊಠಡಿ ಮತ್ತು ಗ್ರಂಥಾಲಯ ವಿಸ್ತೀರ್ಣ',
    space_subtitle:
      'ಪಂಚಾಯತ್ ಕೇಂದ್ರ ಅಧ್ಯಯನ ಕೊಠಡಿ — ಶಾಂತ ವಾತಾವರಣ ಮತ್ತು ವೈ-ಫೈ ಸೌಲಭ್ಯ.',
    space_dimensions_label: 'ವಿಸ್ತೀರ್ಣ ಮತ್ತು ಅಳತೆ',
    space_dimensions_sub: '60 ಅಡಿ × 40 ಅಡಿ ಕೊಠಡಿ',
    space_capacity_label: 'ಒಟ್ಟು ಆಸನ ಸಾಮರ್ಥ್ಯ',
    space_hall_sub: 'ಮುಖ್ಯ ಅಧ್ಯಯನ ಕೊಠಡಿ',
    space_avail_label: 'ಈಗ ಲಭ್ಯವಿರುವ ಆಸನಗಳು',
    sec_literary_works: 'ಪ್ರಮುಖ ಕನ್ನಡ ಸಾಹಿತ್ಯ ಕೃತಿಗಳು ಮತ್ತು ಜೀವನಚರಿತ್ರೆಗಳು',
    sec_literary_sub:
      'ಕುವೆಂಪು ಅವರ ಶ್ರೇಷ್ಠ ಕೃತಿಗಳು ಮತ್ತು ಮದರ್ ತೆರೇಸಾ ಜೀವನಚರಿತ್ರೆ.',
    sec_contact_title: 'ಗ್ರಂಥಪಾಲಕರ ಸಂಪರ್ಕ ಮತ್ತು ಗ್ರಂಥಾಲಯದ ವಿಳಾಸ',
    contact_admin_label: 'ಗ್ರಂಥಪಾಲಕರು / ಆಡಳಿತಾಧಿಕಾರಿ',
    contact_phone_label: 'ದೂರವಾಣಿ ಮತ್ತು ಸಮಯ',
    contact_email_label: 'ಇಮೇಲ್ ಸಂಪರ್ಕ',
    contact_address_label: 'ಗ್ರಂಥಾಲಯದ ವಿಳಾಸ',
    search_placeholder:
      'ಪುಸ್ತಕದ ಹೆಸರು, ಲೇಖಕರು, ಐಡಿ ಅಥವಾ ಪಠ್ಯಕ್ರಮದ ಮೂಲಕ ಹುಡುಕಿ...',
    status_available: 'ಲಭ್ಯವಿದೆ',
    status_borrowed: 'ಎರವಲು',
    btn_borrow: 'ಪುಸ್ತಕ ಪಡೆಯಿರಿ',
    btn_request: 'ವಿನಂತಿಸಿ',
    edition_label: 'ಆವೃತ್ತಿ',
    cats: {
      All: 'ಎಲ್ಲಾ ವಿಭಾಗಗಳು',
      KPSC: 'ಕೆಪಿಎಸ್‌ಸಿ (KPSC)',
      UPSC: 'ಯುಪಿಎಸ್‌ಸಿ (UPSC)',
      Engineering: 'ಎಂಜಿನಿಯರಿಂಗ್',
      Agriculture: 'ಕೃಷಿ ವಿಜ್ಞಾನ',
      'Regional Novels': 'ಪ್ರಾದೇಶಿಕ ಕಾದಂಬರಿಗಳು',
    },
    titles: {
      dashboard: 'ವಿದ್ಯಾರ್ಥಿ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
      browse: 'ಪುಸ್ತಕ ಪಟ್ಟಿ',
      recent: 'ಹೊಸದಾಗಿ ಸೇರಿಸಿದ ಪುಸ್ತಕಗಳು',
      borrowed: 'ನನ್ನ ಎರವಲು ಪುಸ್ತಕಗಳು',
      requests: 'ಪುಸ್ತಕ ವಿನಂತಿಗಳು',
      notifications: 'ಗ್ರಂಥಾಲಯದ ಸೂಚನೆಗಳು',
      profile: 'ನನ್ನ ಪ್ರೊಫೈಲ್',
    },
  },
};
