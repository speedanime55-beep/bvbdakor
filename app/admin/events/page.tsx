"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  Plus,
  Edit2,
  Trash2,
  MapPin,
  Clock,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Input, Textarea } from "@/components/ui/Input";
import { useToast } from "@/components/ui/ToastProvider";
import { EventItem } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function AdminEventsPage() {
  const toast = useToast();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [activeEvent, setActiveEvent] = useState<EventItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    location: "Main Auditorium, BVB Dakor",
    image: "",
  });

  const fetchEvents = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/events");
      const data = await res.json();
      if (data.events) setEvents(data.events);
    } catch (err) {
      toast.error("Failed to load events");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const openAddModal = () => {
    setFormData({
      title: "",
      description: "",
      date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      location: "Main Auditorium, BVB Dakor",
      image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&auto=format&fit=crop&q=80",
    });
    setAddModalOpen(true);
  };

  const openEditModal = (e: EventItem) => {
    setActiveEvent(e);
    setFormData({
      title: e.title,
      description: e.description,
      date: new Date(e.date).toISOString().split("T")[0],
      location: e.location,
      image: e.image || "",
    });
    setEditModalOpen(true);
  };

  const openDeleteDialog = (e: EventItem) => {
    setActiveEvent(e);
    setDeleteDialogOpen(true);
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.date || !formData.location) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error || "Failed to create event");
        setIsSubmitting(false);
        return;
      }

      toast.success("Event Added", "Campus event has been scheduled.");
      setAddModalOpen(false);
      fetchEvents();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/events/${activeEvent.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error("Error", data.error || "Failed to update event");
        setIsSubmitting(false);
        return;
      }

      toast.success("Event Updated", "Event details saved.");
      setEditModalOpen(false);
      fetchEvents();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (!activeEvent) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/events/${activeEvent.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast.error("Error", "Failed to delete event");
        setIsSubmitting(false);
        return;
      }

      toast.success("Event Deleted", "Event removed from schedule.");
      setDeleteDialogOpen(false);
      fetchEvents();
    } catch (err) {
      toast.error("Network error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: Column<EventItem>[] = [
    {
      header: "Event Info",
      cell: (e) => (
        <div className="flex items-center gap-3">
          <img
            src={e.image || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=100"}
            alt={e.title}
            className="w-12 h-10 object-cover rounded-lg shrink-0"
          />
          <div>
            <span className="font-bold text-slate-900 dark:text-white block text-xs">
              {e.title}
            </span>
            <span className="text-[11px] text-slate-400 line-clamp-1">{e.description}</span>
          </div>
        </div>
      ),
    },
    {
      header: "Scheduled Date",
      cell: (e) => (
        <div className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 font-semibold">
          <Calendar className="w-3.5 h-3.5" />
          {formatDate(e.date)}
        </div>
      ),
    },
    {
      header: "Venue",
      cell: (e) => (
        <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300">
          <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>{e.location}</span>
        </div>
      ),
    },
    {
      header: "Actions",
      className: "text-right",
      cell: (e) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            onClick={() => openEditModal(e)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => openDeleteDialog(e)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <Header
        title="Event Management"
        subtitle="Organize symposiums, hackathons, guest lectures, and cultural celebrations"
        breadcrumbs={[
          { label: "Dashboard", href: "/admin/dashboard" },
          { label: "Events" },
        ]}
        user={{ name: "Dr. K. N. Trivedi", email: "admin@college.com", role: "ADMIN" }}
      />

      <DataTable
        data={events}
        columns={columns}
        searchPlaceholder="Search events by title or venue..."
        searchKey={(e) => `${e.title} ${e.location}`}
        isLoading={isLoading}
        emptyMessage="No events scheduled."
        actionButton={
          <Button
            variant="primary"
            onClick={openAddModal}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Schedule Event
          </Button>
        }
      />

      {/* Add Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Schedule Campus Event"
        maxWidth="lg"
      >
        <form onSubmit={handleAddEvent} className="space-y-4">
          <Input
            label="Event Title"
            placeholder="e.g. AI & Robotics National Symposium"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Event Date"
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            />
            <Input
              label="Location / Hall"
              required
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
          </div>
          <Input
            label="Banner Image URL"
            value={formData.image}
            onChange={(e) => setFormData({ ...formData, image: e.target.value })}
          />
          <Textarea
            label="Event Description & Schedule"
            rows={4}
            required
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Schedule Event
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Event"
        maxWidth="lg"
      >
        <form onSubmit={handleEditEvent} className="space-y-4">
          <Input
            label="Event Title"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Event Date"
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            />
            <Input
              label="Location"
              required
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
          </div>
          <Input
            label="Banner Image URL"
            value={formData.image}
            onChange={(e) => setFormData({ ...formData, image: e.target.value })}
          />
          <Textarea
            label="Description"
            rows={4}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Dialog */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteEvent}
        title="Delete Event"
        message={`Are you sure you want to cancel and delete "${activeEvent?.title}"?`}
        confirmText="Yes, Delete"
        isLoading={isSubmitting}
      />
    </div>
  );
}
