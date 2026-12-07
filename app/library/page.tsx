"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  BookOpen,
  Library,
  ArrowLeft,
  Search,
  CheckCircle2,
  Shield,
  Clock,
  Layers,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";

export default function PublicLibraryPage() {
  const [books, setBooks] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/library/books")
      .then((res) => res.json())
      .then((data) => {
        if (data.books) setBooks(data.books);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  const categories = Array.from(new Set(books.map((b) => b.category)));

  const filteredBooks = books.filter((b) => {
    if (selectedCategory !== "ALL" && b.category !== selectedCategory) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.isbn.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white">
      {/* Header Banner */}
      <div className="bg-gradient-to-b from-navy-950 via-slate-900 to-slate-900 text-white py-14 px-4 sm:px-6 lg:px-8 relative overflow-hidden border-b border-slate-800">
        <div className="absolute top-0 right-0 opacity-10 pointer-events-none">
          <Library className="w-96 h-96 -mt-16 -mr-16" />
        </div>
        <div className="max-w-6xl mx-auto relative z-10 space-y-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wider border border-blue-500/30">
            <Shield className="w-3.5 h-3.5" />
            <span>Admin Managed Central Repository</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Central College Library & Digital OPAC
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Browse our university catalog of engineering, commerce, computer science, and mathematical literature. Physical copies and circulation loans are administered by the Central Administration.
          </p>
        </div>
      </div>

      {/* Main Catalog Search */}
      <div className="max-w-6xl mx-auto py-10 px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Search and Category Filter Toolbar */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search catalog by book title, author, or ISBN..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftIcon={<Search className="w-4 h-4 text-slate-400" />}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="text-slate-400 font-semibold uppercase tracking-wider text-[11px] shrink-0">
              Categories:
            </span>
            <button
              onClick={() => setSelectedCategory("ALL")}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 ${
                selectedCategory === "ALL"
                  ? "bg-navy-900 text-white dark:bg-blue-600 shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900"
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 ${
                  selectedCategory === cat
                    ? "bg-navy-900 text-white dark:bg-blue-600 shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Books Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Showing {filteredBooks.length} titles in catalog</span>
            <span className="font-semibold text-amber-600">Borrowing managed at Admin Circulation Desk</span>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-44 bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse" />
              ))}
            </div>
          ) : filteredBooks.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 p-12 text-center rounded-3xl border border-slate-200 dark:border-slate-800 text-slate-400 text-sm">
              No books matching your query found in library repository.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBooks.map((book) => (
                <div
                  key={book.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="gold" size="sm">
                        {book.category}
                      </Badge>
                      <span className="text-[10px] font-mono text-slate-400">{book.edition || "General"}</span>
                    </div>

                    <h3 className="font-black text-base text-slate-900 dark:text-white leading-snug">
                      {book.title}
                    </h3>
                    <p className="text-xs text-slate-500">by {book.author}</p>
                    <p className="text-[11px] text-slate-400 font-mono">ISBN: {book.isbn}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>{book.shelfLocation || "General Stack"}</span>
                    </div>

                    <Badge
                      variant={book.availableCopies > 0 ? "success" : "danger"}
                      size="sm"
                    >
                      {book.availableCopies > 0
                        ? `${book.availableCopies} on Shelf`
                        : "All Checked Out"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
