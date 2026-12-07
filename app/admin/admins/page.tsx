"use client";

import React, { useState, useEffect } from "react";
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Plus,
  Trash2,
  Lock,
  Mail,
  User,
  Calendar,
  CheckCircle2,
  KeyRound,
  AlertTriangle,
} from "lucide-react";
import { Header } from "@/components/layout/Header";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/ToastProvider";
import { formatDate } from "@/lib/utils";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  profileImage?: string;
  createdAt: string;
  updatedAt: string;
}

export default function AdminUsersManagementPage() {
  const toast = useToast();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [newPasswordAdmin, setNewPasswordAdmin] = useState("");
  const [activeAdmin, setActiveAdmin] = useState<AdminUser | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const fetchAdmins = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/admins");
      const data = await res.json();
      if (data.admins) {
        setAdmins(data.admins);
      }
      if (data.currentUserId) {
        setCurrentUserId(data.currentUserId);
      }
    } catch (err) {
      toast.error("Failed to load administrator accounts");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const openAddModal = () => {
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setAddModalOpen(true);
  };

  const openDeleteDialog = (admin: AdminUser) => {
    if (admin.id === currentUserId) {
      toast.warning("You cannot delete your own active administrator account.");
      return;
    }
    if (admins.length <= 1) {
      toast.error("Cannot delete the last remaining administrator account.");
      return;
    }
    setActiveAdmin(admin);
    setDeleteDialogOpen(true);
  };


  const openPasswordModal = (admin: AdminUser) => {
    setActiveAdmin(admin);
    setNewPasswordAdmin("");
    setPasswordModalOpen(true);
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPasswordAdmin || !activeAdmin?.id) return;
    
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/users/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: activeAdmin.id, newPassword: newPasswordAdmin }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Password Updated", "Administrator password changed successfully.");
        setPasswordModalOpen(false);
      } else {
        toast.error("Failed to change password", data.error);
      }
    } catch (err) {
      toast.error("Network error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match. Please verify.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error("Creation Failed", data.error || "Failed to create admin.");
        setIsSubmitting(false);
        return;
      }

      toast.success(
        "Administrator Created",
        `New admin account for ${data.admin.name} has been activated.`
      );
      setAddModalOpen(false);
      fetchAdmins();
    } catch (err) {
      toast.error("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAdmin = async () => {
    if (!activeAdmin) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/admins/${activeAdmin.id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error("Deletion Failed", data.error || "Failed to delete admin.");
        setIsSubmitting(false);
        return;
      }

      toast.success("Administrator Deleted", data.message || "Admin account removed.");
      setDeleteDialogOpen(false);
      fetchAdmins();
    } catch (err) {
      toast.error("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns: Column<AdminUser>[] = [
    {
      header: "Administrator Profile",
      cell: (admin) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center text-xs shadow-sm shrink-0">
            {admin.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 dark:text-white text-xs">
                {admin.name}
              </span>
              {admin.id === currentUserId && (
                <span className="px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 text-[10px] font-bold uppercase tracking-wider border border-blue-500/20">
                  You (Current Session)
                </span>
              )}
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              {admin.email}
            </span>
          </div>
        </div>
      ),
    },
    {
      header: "System Authority",
      cell: () => (
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
          <span>Full Access (Super Admin)</span>
        </div>
      ),
    },
    {
      header: "Created Date",
      cell: (admin) => (
        <div className="flex items-center gap-1 text-xs text-slate-500">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>{formatDate(admin.createdAt)}</span>
        </div>
      ),
    },
    {
      header: "Actions",
      className: "text-right",
      cell: (admin) => {
        const isSelf = admin.id === currentUserId;
        const isOnlyAdmin = admins.length <= 1;
        const cannotDelete = isSelf || isOnlyAdmin;

        return (
          <div className="flex items-center justify-end gap-1.5">
            <button
              onClick={() => openPasswordModal(admin)}
              className="p-2 rounded-xl text-slate-500 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors"
              title="Change Password"
            >
              <Lock className="w-4 h-4" />
            </button>
            <button
              onClick={() => openDeleteDialog(admin)}
              disabled={cannotDelete}
              title={
                isSelf
                  ? "You cannot delete your own active account"
                  : isOnlyAdmin
                  ? "At least one administrator must exist"
                  : "Delete administrator account"
              }
              className={`p-2 rounded-xl transition-colors ${
                cannotDelete
                  ? "opacity-30 cursor-not-allowed text-slate-400"
                  : "text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              }`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <Header
        title="Administrator Accounts"
        subtitle="Manage executive administrators, provision new admin credentials, and regulate system access"
        breadcrumbs={[
          { label: "Dashboard", href: "/admin/dashboard" },
          { label: "Admin Accounts" },
        ]}
        user={{ name: "Dr. K. N. Trivedi", email: "admin@college.com", role: "ADMIN" }}
      />

      {/* Summary Banner Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase text-slate-400">Total Administrators</span>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{admins.length}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-500/20 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase text-emerald-700 dark:text-emerald-400">
              Active Security Status
            </span>
            <p className="text-sm font-black text-emerald-800 dark:text-emerald-200">
              Role-Based Access Protected
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-500/20 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-300 flex items-center justify-center">
            <KeyRound className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase text-amber-700 dark:text-amber-400">
              Authentication Engine
            </span>
            <p className="text-sm font-black text-amber-800 dark:text-amber-200">
              Bcrypt Hashed & JWT Secured
            </p>
          </div>
        </div>
      </div>

      {/* Admin Accounts Table */}
      <DataTable
        data={admins}
        columns={columns}
        searchPlaceholder="Search administrator by name or email..."
        searchKey={(a) => `${a.name} ${a.email}`}
        isLoading={isLoading}
        emptyMessage="No administrators found."
        actionButton={
          <Button
            variant="primary"
            onClick={openAddModal}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Create New Admin
          </Button>
        }
      />

      {/* Create New Admin Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Create New Administrator Account"
        maxWidth="md"
      >
        <form onSubmit={handleCreateAdmin} className="space-y-4">
          <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-500/20 text-xs text-blue-700 dark:text-blue-300 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Security Notice:</strong> Administrators have unrestricted access to institutional data, faculty rosters, student records, fee ledgers, and system configurations.
            </p>
          </div>

          <Input
            label="Full Name"
            placeholder="e.g. Dr. Ramesh V. Mehta (Vice Principal)"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            leftIcon={<User className="w-4 h-4" />}
          />

          <Input
            label="Official College Email Address"
            type="email"
            placeholder="e.g. viceprincipal@college.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="w-4 h-4" />}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Master Password"
              type="password"
              placeholder="Minimum 6 chars"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
            />
            <Input
              label="Confirm Password"
              type="password"
              placeholder="Re-type password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
            />
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Create Administrator
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Admin Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteAdmin}
        title="Revoke & Delete Administrator Account"
        message={`Are you sure you want to permanently delete the administrator account for "${activeAdmin?.name}" (${activeAdmin?.email})? This user will immediately lose all access to the College Management System.`}
        confirmText="Yes, Delete Admin Account"
        isLoading={isSubmitting}
      />
      {/* PASSWORD RESET MODAL */}
      <Modal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Change Admin Password"
      >
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm mb-4">
            <span className="font-bold">Administrator:</span> {activeAdmin?.name}
          </div>
          <Input
            label="New Password"
            type="text"
            value={newPasswordAdmin}
            onChange={(e) => setNewPasswordAdmin(e.target.value)}
            required
            placeholder="Enter new password"
          />
          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setPasswordModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Update Password
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
