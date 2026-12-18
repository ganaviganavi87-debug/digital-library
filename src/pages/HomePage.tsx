import React, { useMemo, useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { useLibrary } from '../context/LibraryContext';
import { HERO_LIBRARY_IMAGE } from '../data/defaultData';
import { Book, PortalRoute } from '../types/library';

interface HomePageProps {
  onNavigate: (route: PortalRoute, options?: { studentView?: string }) => void;
}

const LEVEL_FILTERS = [
  { value: 'All', label: 'All Levels' },
  { value: 'School (SSLC)', label: 'School (SSLC)' },
  { value: 'PUC (11–12)', label: 'PUC (11–12)' },
  { value: 'Undergraduate & VTU', label: 'Undergraduate & VTU' },
  { value: 'Competitive & General', label: 'Competitive & General' },
];

const CATEGORY_FILTERS = [
  'All',
  'Kannada Literature',
  'Regional Textbooks',
  'Competitive Exams',
  'Computer Science',
  'Mathematics',
  'Science',
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { books, seats, students, policy } = useLibrary();

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [activeLevel, setActiveLevel] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const freeSeats = Math.max(0, seats.total - seats.occupied);
  const recentBooks = useMemo(() => books.filter((b) => b.isRecent).slice(0, 8), [books]);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return books.filter((b) => {
      const matchCat = activeCategory === 'All' || b.category === activeCategory;
      const matchLevel = activeLevel === 'All' || b.level === activeLevel;
      const matchQ =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.level.toLowerCase().includes(q) ||
        b.materialType.toLowerCase().includes(q);
      return matchCat && matchLevel && matchQ;
    });
  }, [activeCategory, activeLevel, books, searchQuery]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    scrollToSection('catalogue');
  };

  const renderBookCard = (book: Book) => {
    const isAvail = book.available > 0;
    return (
      <article
        key={book.id}
        className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md shadow-sm h-full"
      >
        <div className="flex flex-col gap-gutter-sm">
          <div className="relative aspect-[3/4] rounded overflow-hidden bg-light-surface-container-low border border-light-outline-variant border-l-4 border-l-light-primary shadow-sm">
            <ResilientImage
              src={book.cover}
              alt={`${book.title} cover`}
              fallbackTitle={book.title}
              fallbackSubtitle={book.author}
            />
          </div>
          <div className="flex items-center justify-between gap-gutter-xs">
            <span className="font-mono text-mono-sm text-light-on-surface-variant">{book.id}</span>
            <span
              className={`px-gutter-sm py-gutter-xs rounded-full font-body text-label-sm whitespace-nowrap ${
                isAvail
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-light-error-container text-light-on-error-container'
              }`}
            >
              {isAvail ? `Available (${book.available})` : 'Borrowed'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <span className="px-gutter-sm py-gutter-xs rounded bg-light-secondary-container text-light-on-secondary-container font-body text-label-sm">
              {book.level}
            </span>
            <span className="px-gutter-sm py-gutter-xs rounded bg-light-surface-container text-light-on-surface-variant font-body text-label-sm">
              {book.materialType}
            </span>
          </div>
          <h3 className="font-headline text-title-lg text-light-on-surface">{book.title}</h3>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {book.author} · {book.category}
          </p>
        </div>
        <footer className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-gutter-sm">
          <span className="font-body text-label-lg text-light-on-surface tabular-nums">
            ₹{book.price}
          </span>
          <button
            type="button"
            onClick={() =>
              onNavigate('student', { studentView: isAvail ? 'browse' : 'requests' })
            }
            className="px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary rounded font-body text-label-sm hover:bg-light-primary-container transition-colors duration-150 whitespace-nowrap"
          >
            {isAvail ? 'Borrow' : 'Request'}
          </button>
        </footer>
      </article>
    );
  };

  return (
    <div className="bg-light-background text-light-on-background font-body min-h-screen flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => scrollToSection('top')}
            className="flex items-center gap-gutter-sm text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary rounded"
          >
            <div className="w-10 h-10 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined" aria-hidden="true">
                local_library
              </span>
            </div>
            <div>
              <span className="font-headline text-title-md sm:text-title-lg text-light-on-surface block whitespace-nowrap">
                Digital Panchayat Library
              </span>
              <span className="font-body text-label-sm text-light-on-surface-variant hidden sm:block">
                Gram Panchayat Knowledge Centre
              </span>
            </div>
          </button>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-gutter-lg">
            <button
              type="button"
              onClick={() => scrollToSection('catalogue')}
              className="font-body text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-150 whitespace-nowrap"
            >
              Latest Books
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('library-info')}
              className="font-body text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-150 whitespace-nowrap"
            >
              Library Info
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="font-body text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-150 whitespace-nowrap"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="font-body text-label-lg text-light-on-surface-variant hover:text-light-primary transition-colors duration-150 whitespace-nowrap"
            >
              Contact
            </button>
          </nav>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('student')}
              className="inline-flex items-center justify-center gap-gutter-xs sm:gap-gutter-sm px-gutter-md sm:px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded font-body text-label-lg transition-colors duration-150 hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary shrink-0 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-md sm:text-title-lg" aria-hidden="true">
                login
              </span>
              <span>Student Login</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="bg-light-surface-container-low border-b border-light-outline-variant py-section">
          <div className="max-w-7xl mx-auto px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
              <div className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container w-fit">
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                  eco
                </span>
                <span className="font-body text-label-sm">
                  Open Daily · 8:00 AM – 8:00 PM · {seats.total} Reading Seats
                </span>
              </div>

              <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
                Knowledge &amp; Reading Access for Every Student in the Panchayat
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                Search our digitized catalogue, check live reading room seat availability, borrow
                academic textbooks, and track your book requests from anywhere in the village.
              </p>

              {/* Search Bar */}
              <form
                onSubmit={handleSearchSubmit}
                className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-sm flex flex-col sm:flex-row gap-gutter-sm shadow-sm max-w-2xl"
              >
                <div className="relative flex-1 flex items-center">
                  <span
                    className="material-symbols-outlined absolute left-gutter-md text-light-on-surface-variant pointer-events-none"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by book title, author, ISBN, or category..."
                    aria-label="Search books"
                    className="w-full pl-10 pr-gutter-md py-gutter-sm bg-light-surface text-light-on-surface border-0 rounded font-body text-body-md placeholder:text-light-on-surface-variant focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded font-body text-label-lg hover:bg-light-primary-container transition-colors duration-150 shrink-0 whitespace-nowrap"
                >
                  <span>Search Catalogue</span>
                </button>
              </form>

              {/* Live Quick Stats */}
              <div className="grid grid-cols-3 gap-gutter-md max-w-lg pt-gutter-sm">
                <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
                  <p className="font-headline text-headline-md text-light-primary tabular-nums">
                    {(1400 + books.length).toLocaleString()}
                  </p>
                  <p className="font-body text-label-sm text-light-on-surface-variant">Total Books</p>
                </div>
                <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
                  <p className="font-headline text-headline-md text-light-primary tabular-nums">
                    {freeSeats} / {seats.total}
                  </p>
                  <p className="font-body text-label-sm text-light-on-surface-variant">
                    Seats Available
                  </p>
                </div>
                <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md">
                  <p className="font-headline text-headline-md text-light-primary tabular-nums">
                    {312 + students.length}
                  </p>
                  <p className="font-body text-label-sm text-light-on-surface-variant">
                    Active Students
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-lg overflow-hidden border border-light-outline-variant bg-light-surface shadow-sm">
                <div className="w-full h-80 bg-light-surface-container">
                  <ResilientImage
                    src={HERO_LIBRARY_IMAGE}
                    alt="Digital Panchayat Library sunlit reading room with bookshelves and study tables"
                    className="w-full h-80 object-cover"
                    fallbackTitle="Gollahalli Study Hall"
                    fallbackSubtitle="48 Quiet Reading Desks"
                    iconName="local_library"
                  />
                </div>
                <div className="p-gutter-md bg-light-surface flex items-center justify-between gap-gutter-md border-t border-light-outline-variant">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                      event_seat
                    </span>
                    <span className="font-body text-body-md text-light-on-surface">
                      Quiet Study Hall · Ground Floor
                    </span>
                  </div>
                  <span className="px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container font-body text-label-sm whitespace-nowrap">
                    Open Now
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Recently Added & Full Catalogue Section */}
        <section id="catalogue" className="py-section bg-light-background">
          <div className="max-w-7xl mx-auto px-gutter-lg flex flex-col gap-gutter-xl">
            {/* Recently Added */}
            <div className="flex flex-col gap-gutter-md">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
                <div>
                  <h2 className="font-headline text-headline-lg text-light-on-surface">
                    Recently Added
                  </h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Newly catalogued school question banks, PUC science textbooks, VTU engineering
                    manuals, and competitive exam study guides.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('student', { studentView: 'recent' })}
                  className="font-body text-label-lg text-light-primary hover:underline shrink-0 text-left"
                >
                  View in Student Portal →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
                {recentBooks.map(renderBookCard)}
              </div>
            </div>

            {/* Full Catalogue */}
            <div className="flex flex-col gap-gutter-lg pt-gutter-lg border-t border-light-outline-variant">
              <div className="flex flex-col gap-gutter-md">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
                  <div>
                    <h2 className="font-headline text-headline-lg text-light-on-surface">
                      Latest Books in Catalogue
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {books.length} student-focused textbooks, study guides, and literary works
                      across all academic levels. Sign in as a student to borrow or request a copy.
                    </p>
                  </div>
                  <div
                    className="flex flex-wrap gap-gutter-xs"
                    role="group"
                    aria-label="Filter by academic level"
                  >
                    {LEVEL_FILTERS.map((lvl) => {
                      const active = activeLevel === lvl.value;
                      return (
                        <button
                          key={lvl.value}
                          type="button"
                          onClick={() => setActiveLevel(lvl.value)}
                          className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-sm transition-colors duration-150 whitespace-nowrap ${
                            active
                              ? 'bg-light-primary text-light-on-primary'
                              : 'bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant hover:bg-light-secondary-container'
                          }`}
                        >
                          {lvl.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div
                  className="flex flex-wrap items-center gap-gutter-xs"
                  role="group"
                  aria-label="Filter by subject category"
                >
                  <span className="font-body text-label-sm text-light-on-surface-variant mr-gutter-xs">
                    Subject:
                  </span>
                  {CATEGORY_FILTERS.map((cat) => {
                    const active = activeCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setActiveCategory(cat)}
                        className={`px-gutter-md py-gutter-xs rounded-full font-body text-label-sm transition-colors duration-150 whitespace-nowrap ${
                          active
                            ? 'bg-light-primary text-light-on-primary'
                            : 'bg-light-surface-container text-light-on-surface-variant border border-light-outline-variant hover:bg-light-secondary-container'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
                {filteredBooks.length === 0 ? (
                  <div className="col-span-full bg-light-surface-container-low border border-light-outline-variant rounded-md p-gutter-xl text-center">
                    <p className="font-body text-body-lg text-light-on-surface">
                      No books match your search or academic level filter. Try another title,
                      subject, or level.
                    </p>
                  </div>
                ) : (
                  filteredBooks.map(renderBookCard)
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Library Information & Facilities */}
        <section
          id="library-info"
          className="py-section bg-light-surface-container-low border-y border-light-outline-variant"
        >
          <div className="max-w-7xl mx-auto px-gutter-lg grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl items-start">
            <div className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                Library Information &amp; Reading Hall
              </h2>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                Established to bridge the rural-urban academic divide, the Digital Panchayat Library
                provides free textbook lending, competitive exam references, and quiet study seating
                for school and college students.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-sm">
                <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                    schedule
                  </span>
                  <div>
                    <h3 className="font-body text-title-md text-light-on-surface">Reading Hours</h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Mon – Sat: 8:00 AM – 8:00 PM
                    </p>
                  </div>
                </div>
                <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                    chair_alt
                  </span>
                  <div>
                    <h3 className="font-body text-title-md text-light-on-surface">Seat Capacity</h3>
                    <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                      {seats.total} Desks · {policy.hallAreaSqFt.toLocaleString()} sq. ft. Hall
                    </p>
                  </div>
                </div>
                <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                    menu_book
                  </span>
                  <div>
                    <h3 className="font-body text-title-md text-light-on-surface">
                      Borrowing Limit
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                      Up to {policy.maxBooksPerStudent} books for {policy.borrowDays} days
                    </p>
                  </div>
                </div>
                <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-md flex items-start gap-gutter-sm">
                  <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
                    notifications_active
                  </span>
                  <div>
                    <h3 className="font-body text-title-md text-light-on-surface">Instant Alerts</h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Due-date &amp; book arrival notices
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div
              id="about"
              className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-md"
            >
              <h2 className="font-headline text-headline-md text-light-on-surface">
                About the Gollahalli Digital Panchayat Initiative
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Housed at the Grama Panchayati Gollahalli office on Isha Road in Gollahalli,
                Chikkaballapura, Karnataka, our Panchayat library has been digitized so students no
                longer need to travel just to check whether a textbook is on the shelf or if a
                reading seat is free.
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Registered students can browse the full catalogue, request out-of-stock titles, and
                track return dates from their personal dashboard, while the Gollahalli Panchayat
                librarian manages inventory, seat check-ins, and reports in real time (LGD
                Panchayat Code: 218832).
              </p>
              <div className="pt-gutter-sm flex flex-wrap gap-gutter-md">
                <button
                  type="button"
                  onClick={() => onNavigate('student')}
                  className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded font-body text-label-lg hover:bg-light-primary-container transition-colors duration-150"
                >
                  <span>Open Student Portal</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="py-section bg-light-background">
          <div className="max-w-7xl mx-auto px-gutter-lg grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
              <span
                className="material-symbols-outlined text-light-primary text-headline-md"
                aria-hidden="true"
              >
                location_on
              </span>
              <h3 className="font-body text-title-md text-light-on-surface">Library Address</h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Grama Panchayati Gollahalli, Isha Road, Gollahalli, Chikkaballapura, Karnataka –
                562101 (Plus Code: GP4M+8M4 · LGD Code: 218832)
              </p>
            </div>
            <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
              <span
                className="material-symbols-outlined text-light-primary text-headline-md"
                aria-hidden="true"
              >
                call
              </span>
              <h3 className="font-body text-title-md text-light-on-surface">
                Helpdesk &amp; Librarian
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant tabular-nums text-balance">
                +91 81552 66155 · librarian@panchayatlibrary.gov.in
              </p>
            </div>
            <div className="bg-light-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
              <span
                className="material-symbols-outlined text-light-primary text-headline-md"
                aria-hidden="true"
              >
                shield_person
              </span>
              <h3 className="font-body text-title-md text-light-on-surface">
                Staff &amp; Librarian Access
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant mb-gutter-sm">
                Authorized Panchayat librarians only.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="inline-flex items-center gap-gutter-xs font-body text-label-lg text-light-primary hover:underline w-fit"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  lock
                </span>
                <span>Admin Login Entry</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-light-primary-container text-light-on-primary-container py-gutter-lg">
        <div className="max-w-7xl mx-auto px-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <p className="font-body text-body-md">
            © 2026 Digital Panchayat Library Management System. All rights reserved.
          </p>
          <div className="flex items-center gap-gutter-lg">
            <button
              type="button"
              onClick={() => onNavigate('student')}
              className="font-body text-label-lg hover:underline"
            >
              Student Portal
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="font-body text-label-lg hover:underline"
            >
              Librarian Portal
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
