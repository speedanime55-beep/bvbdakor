"use client";

import React, { useState, useEffect } from "react";
import {
  Library,
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  RotateCcw,
  UserCheck,
  GraduationCap,
  Calendar,
  Layers,
  Sparkles,
  BookMarked,
  FileSpreadsheet,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/ToastProvider";
import { formatDate } from "@/lib/utils";

interface BookItem {
  id: string;
  isbn: string;
  title: string;
  author: string;
  publisher?: string;
  category: string;
  edition?: string;
  copies: number;
  availableCopies: number;
  shelfLocation?: string;
  coverImage?: string;
  createdAt: string;
}

interface IssueItem {
  id: string;
  bookId: string;
  book: BookItem;
  borrowerType: "STUDENT" | "TEACHER";
  borrowerName: string;
  student?: any;
  teacher?: any;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  status: "ISSUED" | "RETURNED" | "OVERDUE";
  fine: number;
  isOverdue?: boolean;
  computedFine?: number;
}

export default function AdminLibraryPage() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<"catalog" | "circulation">("catalog");

  // Data states
  const [books, setBooks] = useState<BookItem[]>([]);
  const [issues, setIssues] = useState<IssueItem[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [issueStatusFilter, setIssueStatusFilter] = useState("ALL");

  // Modals
  const [addBookModalOpen, setAddBookModalOpen] = useState(false);
  const [editBookModalOpen, setEditBookModalOpen] = useState(false);
  const [deleteBookDialogOpen, setDeleteBookDialogOpen] = useState(false);
  const [issueModalOpen, setIssueModalOpen] = useState(false);
  const [returnModalOpen, setReturnModalOpen] = useState(false);

  const [activeBook, setActiveBook] = useState<BookItem | null>(null);
  const [activeIssue, setActiveIssue] = useState<IssueItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Book Form State
  const [bookForm, setBookForm] = useState({
    isbn: "",
    title: "",
    author: "",
    publisher: "",
    category: "Computer Science",
    edition: "1st Edition",
    copies: 5,
    shelfLocation: "Stack CS-1",
  });

  // Issue Form State
  const [issueForm, setIssueForm] = useState({
    bookId: "",
    borrowerType: "STUDENT" as "STUDENT" | "TEACHER",
    borrowerId: "",
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
  });

  // Return Form State
  const [fineInput, setFineInput] = useState(0);
  const [waiveFine, setWaiveFine] = useState(false);

  const fetchLibraryData = async () => {
    setIsLoading(true);
    try {
      const [bRes, iRes, sRes, tRes] = await Promise.all([
        fetch("/api/admin/library/books"),
        fetch("/api/admin/library/issues"),
        fetch("/api/admin/students"),
        fetch("/api/admin/teachers"),
      ]);

      const bData = await bRes.json();
      const iData = await iRes.json();
      const sData = await sRes.json();
      const tData = await tRes.json();

      if (bData.books) setBooks(bData.books);
      if (iData.issues) setIssues(iData.issues);
      if (sData.students) setStudents(sData.students);
      if (tData.teachers) setTeachers(tData.teachers);
    } catch (err) {
      toast.error("Failed to load library records");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLibraryData();
  }, []);

  const openAddBook = () => {
    setBookForm({
      isbn: `978-0${Math.floor(100000000 + Math.random() * 900000000)}`,
      title: "",
      author: "",
      publisher: "Pearson / McGraw Hill",
      category: "Computer Science",
      edition: "1st Edition",
      copies: 5,
      shelfLocation: "Stack CS-A1",
    });
    setAddBookModalOpen(true);
  };

  const openEditBook = (b: BookItem) => {
    setActiveBook(b);
    setBookForm({
      isbn: b.isbn,
      title: b.title,
      author: b.author,
      publisher: b.publisher || "",
      category: b.category,
      edition: b.edition || "",
      copies: b.copies,
      shelfLocation: b.shelfLocation || "",
    });
    setEditBookModalOpen(true);
  };

  const openDeleteBook = (b: BookItem) => {
    setActiveBook(b);
    setDeleteBookDialogOpen(true);
  };

  const openQuickIssue = (b: BookItem) => {
    setActiveBook(b);
    setIssueForm({
      bookId: b.id,
      borrowerType: "STUDENT",
      borrowerId: students[0]?.id || "",
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    });
    setIssueModalOpen(true);
  };

  const openReturnModal = (issue: IssueItem) => {
    setActiveIssue(issue);
    setFineInput(issue.computedFine || issue.fine || 0);
    setWaiveFine(false);
    setReturnModalOpen(true);
  };

  const handleCreateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookForm.title || !bookForm.isbn || !bookForm.author) {
      toast.error("Please fill required fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/library/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookForm),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error("Error", data.error || "Failed to add book");
        setIsSubmitting(false);
        return;
      }

      toast.success("Book Cataloged", `"${bookForm.title}" added to central library.`);
      setAddBookModalOpen(false);
      fetchLibraryData();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBook) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/library/books/${activeBook.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookForm),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error("Error", data.error || "Failed to update book");
        setIsSubmitting(false);
        return;
      }

      toast.success("Book Updated", "Catalog details saved.");
      setEditBookModalOpen(false);
      fetchLibraryData();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteBook = async () => {
    if (!activeBook) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/library/books/${activeBook.id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error("Error", data.error || "Failed to delete book");
        setIsSubmitting(false);
        return;
      }

      toast.success("Book Deleted", "Removed from catalog.");
      setDeleteBookDialogOpen(false);
      fetchLibraryData();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleIssueBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueForm.bookId || !issueForm.borrowerId || !issueForm.dueDate) {
      toast.error("Please complete the loan form");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/library/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(issueForm),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error("Loan Failed", data.error || "Failed to issue book");
        setIsSubmitting(false);
        return;
      }

      toast.success("Book Issued", data.message || "Loan recorded in circulation desk.");
      setIssueModalOpen(false);
      fetchLibraryData();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReturnBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeIssue) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/library/issues/${activeIssue.id}/return`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fine: fineInput,
          waiveFine,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error("Return Failed", data.error || "Failed to process return");
        setIsSubmitting(false);
        return;
      }

      toast.success("Book Returned", data.message || "Book checked back in.");
      setReturnModalOpen(false);
      fetchLibraryData();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Metrics calculation
  const totalTitles = books.length;
  const totalVolumeCopies = books.reduce((acc, b) => acc + b.copies, 0);
  const activeLoans = issues.filter((i) => i.status === "ISSUED" || i.status === "OVERDUE").length;
  const totalAvailable = books.reduce((acc, b) => acc + b.availableCopies, 0);
  const overdueCount = issues.filter((i) => i.isOverdue || i.status === "OVERDUE").length;

  const categories = Array.from(new Set(books.map((b) => b.category)));

  const filteredBooks = books.filter((b) => {
    if (categoryFilter !== "ALL" && b.category !== categoryFilter) return false;
    return true;
  });

  const filteredIssues = issues.filter((i) => {
    if (issueStatusFilter === "ISSUED") return i.status === "ISSUED" && !i.isOverdue;
    if (issueStatusFilter === "OVERDUE") return i.isOverdue || i.status === "OVERDUE";
    if (issueStatusFilter === "RETURNED") return i.status === "RETURNED";
    return true;
  });

  // Table Columns
  const bookColumns: Column<BookItem>[] = [
    {
      header: "Book Title & Details",
      cell: (b) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-12 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 font-bold shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="max-w-xs">
            <span className="font-bold text-slate-900 dark:text-white block text-xs leading-snug">
              {b.title}
            </span>
            <span className="text-[11px] text-slate-500 block">by {b.author}</span>
            <span className="text-[10px] text-slate-400 font-mono">ISBN: {b.isbn}</span>
          </div>
        </div>
      ),
    },
    {
      header: "Category & Shelf",
      cell: (b) => (
        <div>
          <Badge variant="gold" size="sm">
            {b.category}
          </Badge>
          <span className="block text-[11px] text-slate-500 mt-1 font-mono">
            {b.shelfLocation || "General Stack"}
          </span>
        </div>
      ),
    },
    {
      header: "Inventory Status",
      cell: (b) => (
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <span
              className={
                b.availableCopies > 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }
            >
              {b.availableCopies} Available
            </span>
            <span className="text-slate-400">/ {b.copies} Total</span>
          </div>
          <div className="w-24 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mt-1.5 overflow-hidden">
            <div
              className={`h-full ${
                b.availableCopies > 0 ? "bg-emerald-500" : "bg-rose-500"
              }`}
              style={{ width: `${(b.availableCopies / (b.copies || 1)) * 100}%` }}
            />
          </div>
        </div>
      ),
    },
    {
      header: "Actions",
      className: "text-right",
      cell: (b) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            variant="outline"
            size="sm"
            disabled={b.availableCopies <= 0}
            onClick={() => openQuickIssue(b)}
            className="text-xs"
          >
            Issue
          </Button>
          <button
            onClick={() => openEditBook(b)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => openDeleteBook(b)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const issueColumns: Column<IssueItem>[] = [
    {
      header: "Book & Borrower",
      cell: (i) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white block text-xs">
            {i.book?.title}
          </span>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
            {i.borrowerType === "STUDENT" ? (
              <GraduationCap className="w-3.5 h-3.5 text-blue-500" />
            ) : (
              <UserCheck className="w-3.5 h-3.5 text-amber-500" />
            )}
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {i.borrowerName}
            </span>
          </div>
        </div>
      ),
    },
    {
      header: "Issue & Due Date",
      cell: (i) => (
        <div className="text-xs">
          <span className="text-slate-600 dark:text-slate-400 block">
            Issued: {formatDate(i.issueDate)}
          </span>
          <span className="font-semibold text-slate-900 dark:text-white block">
            Due: {formatDate(i.dueDate)}
          </span>
        </div>
      ),
    },
    {
      header: "Loan Status",
      cell: (i) => {
        if (i.status === "RETURNED") {
          return (
            <Badge variant="success" size="sm">
              RETURNED {i.returnDate ? `(${formatDate(i.returnDate)})` : ""}
            </Badge>
          );
        }
        if (i.isOverdue || i.status === "OVERDUE") {
          return (
            <div className="space-y-1">
              <Badge variant="danger" size="sm">
                OVERDUE
              </Badge>
              {i.computedFine && i.computedFine > 0 && (
                <span className="block text-[10px] font-bold text-rose-600">
                  Fine: ₹{i.computedFine}
                </span>
              )}
            </div>
          );
        }
        return (
          <Badge variant="info" size="sm">
            ACTIVE LOAN
          </Badge>
        );
      },
    },
    {
      header: "Circulation Action",
      className: "text-right",
      cell: (i) => (
        <div className="flex items-center justify-end">
          {i.status !== "RETURNED" ? (
            <Button
              variant="gold"
              size="sm"
              onClick={() => openReturnModal(i)}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            >
              Return Book
            </Button>
          ) : (
            <span className="text-xs text-slate-400 italic">Checked In</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Header
        title="Central Library Management"
        subtitle="Admin-managed cataloging, circulation desk, active student/faculty loans, and overdue monitoring"
        breadcrumbs={[
          { label: "Dashboard", href: "/admin/dashboard" },
          { label: "Library Management" },
        ]}
        user={{ name: "Dr. K. N. Trivedi", email: "admin@college.com", role: "ADMIN" }}
      />

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase text-slate-400">Total Book Titles</span>
            <p className="text-2xl font-black text-slate-900 dark:text-white">
              {totalTitles} <span className="text-xs font-normal text-slate-400">({totalVolumeCopies} vols)</span>
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-500/20 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-300 flex items-center justify-center">
            <BookMarked className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase text-amber-700 dark:text-amber-400">
              Active Loans
            </span>
            <p className="text-2xl font-black text-amber-800 dark:text-amber-200">{activeLoans}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-500/20 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-400">
              Available On Shelves
            </span>
            <p className="text-2xl font-black text-emerald-800 dark:text-emerald-200">{totalAvailable}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-500/20 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-300 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase text-rose-700 dark:text-rose-400">
              Overdue Returns
            </span>
            <p className="text-2xl font-black text-rose-800 dark:text-rose-200">{overdueCount}</p>
          </div>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 w-fit">
          <button
            onClick={() => setActiveTab("catalog")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "catalog"
                ? "bg-navy-900 text-white dark:bg-blue-600 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Book Catalog & Inventory</span>
          </button>
          <button
            onClick={() => setActiveTab("circulation")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "circulation"
                ? "bg-navy-900 text-white dark:bg-blue-600 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>Circulation & Issued Register ({activeLoans})</span>
          </button>
        </div>

        {activeTab === "catalog" ? (
          <Button
            variant="primary"
            onClick={openAddBook}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add New Book
          </Button>
        ) : (
          <Button
            variant="gold"
            onClick={() => {
              const firstAvailable = books.find((b) => b.availableCopies > 0);
              setIssueForm({
                bookId: firstAvailable?.id || books[0]?.id || "",
                borrowerType: "STUDENT",
                borrowerId: students[0]?.id || "",
                dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
              });
              setIssueModalOpen(true);
            }}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Issue Book to Member
          </Button>
        )}
      </div>

      {/* TAB 1: Catalog */}
      {activeTab === "catalog" && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-3">
            <div className="w-60">
              <Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="ALL">All Academic Categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            {categoryFilter !== "ALL" && (
              <Button variant="ghost" size="sm" onClick={() => setCategoryFilter("ALL")}>
                Reset Filter
              </Button>
            )}
          </div>

          <DataTable
            data={filteredBooks}
            columns={bookColumns}
            searchPlaceholder="Search catalog by title, author, or ISBN..."
            searchKey={(b) => `${b.title} ${b.author} ${b.isbn} ${b.category}`}
            isLoading={isLoading}
            emptyMessage="No library books found."
          />
        </div>
      )}

      {/* TAB 2: Circulation & Issues */}
      {activeTab === "circulation" && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-3">
            <div className="w-56">
              <Select
                value={issueStatusFilter}
                onChange={(e) => setIssueStatusFilter(e.target.value)}
              >
                <option value="ALL">All Loan Statuses</option>
                <option value="ISSUED">Active Loans Only</option>
                <option value="OVERDUE">Overdue Only</option>
                <option value="RETURNED">Returned & Archived</option>
              </Select>
            </div>
            {issueStatusFilter !== "ALL" && (
              <Button variant="ghost" size="sm" onClick={() => setIssueStatusFilter("ALL")}>
                Reset Filter
              </Button>
            )}
          </div>

          <DataTable
            data={filteredIssues}
            columns={issueColumns}
            searchPlaceholder="Search loans by book title or borrower name..."
            searchKey={(i) => `${i.book?.title} ${i.borrowerName}`}
            isLoading={isLoading}
            emptyMessage="No book loan records found."
          />
        </div>
      )}

      {/* Add Book Modal */}
      <Modal
        isOpen={addBookModalOpen}
        onClose={() => setAddBookModalOpen(false)}
        title="Add Book to Central Library"
        maxWidth="lg"
      >
        <form onSubmit={handleCreateBook} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="ISBN Number"
              placeholder="e.g. 978-0131103627"
              required
              value={bookForm.isbn}
              onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
            />
            <Input
              label="Academic Category"
              placeholder="e.g. Computer Science"
              required
              value={bookForm.category}
              onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}
            />
          </div>

          <Input
            label="Book Title"
            placeholder="e.g. Operating System Concepts"
            required
            value={bookForm.title}
            onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Author(s)"
              placeholder="e.g. Silberschatz, Galvin, Gagne"
              required
              value={bookForm.author}
              onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
            />
            <Input
              label="Publisher"
              placeholder="e.g. Wiley"
              value={bookForm.publisher}
              onChange={(e) => setBookForm({ ...bookForm, publisher: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Edition"
              placeholder="e.g. 10th Edition"
              value={bookForm.edition}
              onChange={(e) => setBookForm({ ...bookForm, edition: e.target.value })}
            />
            <Input
              label="Total Physical Copies"
              type="number"
              min={1}
              required
              value={bookForm.copies}
              onChange={(e) => setBookForm({ ...bookForm, copies: Number(e.target.value) })}
            />
            <Input
              label="Shelf Location / Rack"
              placeholder="e.g. Stack CS-A2"
              value={bookForm.shelfLocation}
              onChange={(e) => setBookForm({ ...bookForm, shelfLocation: e.target.value })}
            />
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setAddBookModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Add to Catalog
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Book Modal */}
      <Modal
        isOpen={editBookModalOpen}
        onClose={() => setEditBookModalOpen(false)}
        title="Edit Library Book"
        maxWidth="lg"
      >
        <form onSubmit={handleUpdateBook} className="space-y-4">
          <Input
            label="ISBN Number"
            required
            value={bookForm.isbn}
            onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })}
          />
          <Input
            label="Book Title"
            required
            value={bookForm.title}
            onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Author"
              required
              value={bookForm.author}
              onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
            />
            <Input
              label="Category"
              required
              value={bookForm.category}
              onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Total Copies"
              type="number"
              min={1}
              required
              value={bookForm.copies}
              onChange={(e) => setBookForm({ ...bookForm, copies: Number(e.target.value) })}
            />
            <Input
              label="Shelf Location"
              value={bookForm.shelfLocation}
              onChange={(e) => setBookForm({ ...bookForm, shelfLocation: e.target.value })}
            />
          </div>
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setEditBookModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Save Book Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Issue Book Modal */}
      <Modal
        isOpen={issueModalOpen}
        onClose={() => setIssueModalOpen(false)}
        title="Issue Book to Member"
        maxWidth="md"
      >
        <form onSubmit={handleIssueBook} className="space-y-4">
          <Select
            label="Select Book to Issue"
            required
            value={issueForm.bookId}
            onChange={(e) => setIssueForm({ ...issueForm, bookId: e.target.value })}
          >
            {books.map((b) => (
              <option key={b.id} value={b.id} disabled={b.availableCopies <= 0}>
                {b.title} ({b.availableCopies} available on shelf)
              </option>
            ))}
          </Select>

          <Select
            label="Borrower Category"
            value={issueForm.borrowerType}
            onChange={(e) =>
              setIssueForm({
                ...issueForm,
                borrowerType: e.target.value as "STUDENT" | "TEACHER",
                borrowerId:
                  e.target.value === "STUDENT"
                    ? students[0]?.id || ""
                    : teachers[0]?.id || "",
              })
            }
          >
            <option value="STUDENT">Student Member</option>
            <option value="TEACHER">Faculty / Teacher</option>
          </Select>

          {issueForm.borrowerType === "STUDENT" ? (
            <Select
              label="Select Student"
              required
              value={issueForm.borrowerId}
              onChange={(e) => setIssueForm({ ...issueForm, borrowerId: e.target.value })}
            >
              {students.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name} ({st.studentId} - {st.enrollmentNumber})
                </option>
              ))}
            </Select>
          ) : (
            <Select
              label="Select Teacher / Faculty"
              required
              value={issueForm.borrowerId}
              onChange={(e) => setIssueForm({ ...issueForm, borrowerId: e.target.value })}
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.teacherId} - {t.department?.name})
                </option>
              ))}
            </Select>
          )}

          <Input
            label="Return Due Date"
            type="date"
            required
            value={issueForm.dueDate}
            onChange={(e) => setIssueForm({ ...issueForm, dueDate: e.target.value })}
          />

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setIssueModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold" isLoading={isSubmitting}>
              Confirm Book Issue
            </Button>
          </div>
        </form>
      </Modal>

      {/* Return Book Modal */}
      <Modal
        isOpen={returnModalOpen}
        onClose={() => setReturnModalOpen(false)}
        title="Check-In / Return Book"
        maxWidth="md"
      >
        <form onSubmit={handleReturnBook} className="space-y-4">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1 text-xs">
            <p className="font-bold text-slate-900 dark:text-white text-sm">
              {activeIssue?.book?.title}
            </p>
            <p className="text-slate-500">Borrower: {activeIssue?.borrowerName}</p>
            <p className="text-slate-500">
              Due Date: {activeIssue ? formatDate(activeIssue.dueDate) : ""}
            </p>
          </div>

          {(activeIssue?.isOverdue || (activeIssue?.computedFine && activeIssue.computedFine > 0)) && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-500/20 text-xs text-rose-700 dark:text-rose-300 space-y-2">
              <div className="flex items-center gap-2 font-bold">
                <AlertCircle className="w-4 h-4 text-rose-600" />
                <span>Overdue Return Detected</span>
              </div>
              <p>Late fee calculated at ₹5 per day past due date.</p>

              <div className="pt-2 flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-800 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={waiveFine}
                    onChange={(e) => setWaiveFine(e.target.checked)}
                    className="rounded border-slate-400 text-amber-600"
                  />
                  <span>Waive fine for borrower</span>
                </label>
                {!waiveFine && (
                  <span className="font-bold text-rose-600 text-sm">
                    Fine: ₹{fineInput}
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setReturnModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold" isLoading={isSubmitting}>
              Complete Return
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Book Dialog */}
      <ConfirmDialog
        isOpen={deleteBookDialogOpen}
        onClose={() => setDeleteBookDialogOpen(false)}
        onConfirm={handleDeleteBook}
        title="Delete Book from Catalog"
        message={`Are you sure you want to remove "${activeBook?.title}" from the library catalog?`}
        confirmText="Yes, Delete Book"
        isLoading={isSubmitting}
      />
    </div>
  );
}
