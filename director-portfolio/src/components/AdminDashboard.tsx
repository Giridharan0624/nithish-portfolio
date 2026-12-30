"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Award,
  CheckCircle2,
  Clapperboard,
  Database,
  ExternalLink,
  Film,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Plus,
  Save,
  ScrollText,
  Star,
  Trash2,
  Upload,
  User,
  X,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import {
  fetchInquiries,
  fetchPortfolioSnapshot,
  markInquiryRead,
  removeAward,
  removeInquiry,
  removeScreenplay,
  removeWork,
  reorderCollectionItems,
  saveProfile,
  seedStarterData,
  uploadPortfolioImage,
  upsertAward,
  upsertScreenplay,
  upsertWork,
} from "@/lib/firebase/portfolio-service";
import { formatShortDate } from "@/lib/media";
import {
  SEED_PROFILE,
} from "@/lib/seed-data";
import type {
  AwardItem,
  InquiryItem,
  ProfileData,
  ScreenplayItem,
  ScriptFormat,
  ScriptStatus,
  WorkCategory,
  WorkItem,
  WorkStatus,
} from "@/types/portfolio";

type AdminTab =
  | "overview"
  | "profile"
  | "works"
  | "screenplays"
  | "awards"
  | "inquiries";

const WORK_CATEGORIES: WorkCategory[] = [
  "Short Film",
  "Feature",
  "Documentary",
  "Commercial / Spec",
  "Music Video",
];

const WORK_STATUSES: WorkStatus[] = [
  "Released",
  "Festival Circuit",
  "Post-Production",
  "In Development",
];

const SCRIPT_FORMATS: ScriptFormat[] = [
  "Feature Screenplay",
  "Short Screenplay",
  "Pilot / Series",
  "Stage / Anthology",
];

const SCRIPT_STATUSES: ScriptStatus[] = [
  "Completed",
  "Shooting Script",
  "Second Draft",
  "First Draft",
  "In Development",
];

export function AdminDashboard() {
  const router = useRouter();
  const { user, loading: authLoading, isAuthorizedAdmin, logout } = useAuth();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [dataLoading, setDataLoading] = useState(true);
  const [source, setSource] = useState<"firestore" | "seed">("seed");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [profile, setProfile] = useState<ProfileData>(SEED_PROFILE);
  const [works, setWorks] = useState<WorkItem[]>([]);
  const [screenplays, setScreenplays] = useState<ScreenplayItem[]>([]);
  const [awards, setAwards] = useState<AwardItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);

  // Modal editors
  const [editingWork, setEditingWork] = useState<WorkItem | null>(null);
  const [creditsText, setCreditsText] = useState("");
  const [laurelsText, setLaurelsText] = useState("");

  const [editingScript, setEditingScript] = useState<ScreenplayItem | null>(
    null
  );
  const [editingAward, setEditingAward] = useState<AwardItem | null>(null);

  const showToast = useCallback(
    (type: "success" | "error", text: string) => {
      setToast({ type, text });
      setTimeout(() => setToast(null), 3500);
    },
    []
  );

  const loadAll = useCallback(async () => {
    setDataLoading(true);
    try {
      const [snapshot, inbox] = await Promise.all([
        fetchPortfolioSnapshot(),
        fetchInquiries().catch(() => []),
      ]);
      setProfile(snapshot.profile);
      setWorks(snapshot.works);
      setScreenplays(snapshot.screenplays);
      setAwards(snapshot.awards);
      setSource(snapshot.source);
      setInquiries(inbox);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Could not load Firestore data."
      );
    } finally {
      setDataLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!authLoading && (!user || !isAuthorizedAdmin)) {
      router.replace("/admin/login");
    }
  }, [authLoading, user, isAuthorizedAdmin, router]);

  useEffect(() => {
    if (!authLoading && user && isAuthorizedAdmin) {
      loadAll();
    }
  }, [authLoading, user, isAuthorizedAdmin, loadAll]);

  async function handleSeedData() {
    if (
      !window.confirm(
        "Seed Firestore with the starter profile, films, screenplays, and awards? Existing items with matching IDs will be updated."
      )
    ) {
      return;
    }
    setSaving(true);
    try {
      await seedStarterData();
      showToast("success", "Starter data seeded to Firestore.");
      await loadAll();
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to seed Firestore."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await saveProfile(profile);
      setSource("firestore");
      showToast("success", "Profile & hero details saved to Firestore.");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to save profile."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleImageUpload(
    file: File,
    folder: "posters" | "portraits",
    onSuccess: (url: string) => void
  ) {
    setUploading(true);
    try {
      const url = await uploadPortfolioImage(file, folder);
      onSuccess(url);
      showToast("success", "Image uploaded to Firebase Storage.");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Image upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  // Work actions
  function openNewWork() {
    setEditingWork({
      id: `new-${Date.now()}`,
      title: "",
      category: "Short Film",
      year: String(new Date().getFullYear()),
      runtime: "12 MIN",
      role: "Writer & Director",
      language: "Tamil · English Sub",
      status: "In Development",
      logline: "",
      synopsis: "",
      directorNote: "",
      posterUrl: "",
      videoUrl: "",
      aspectRatio: "2.39:1",
      format: "Digital · 4K",
      laurels: [],
      credits: [{ role: "Writer & Director", name: profile.name }],
      featured: false,
      order: works.length,
    });
    setCreditsText(`Writer & Director: ${profile.name}`);
    setLaurelsText("");
  }

  function openEditWork(work: WorkItem) {
    setEditingWork({ ...work });
    setCreditsText(
      (work.credits || []).map((c) => `${c.role}: ${c.name}`).join("\n")
    );
    setLaurelsText((work.laurels || []).join("\n"));
  }

  async function handleSaveWork(e: React.FormEvent) {
    e.preventDefault();
    if (!editingWork) return;
    setSaving(true);
    try {
      const credits = creditsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [role, ...rest] = line.split(":");
          return {
            role: role?.trim() || "Credit",
            name: rest.join(":").trim() || "",
          };
        });
      const laurels = laurelsText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);

      await upsertWork({ ...editingWork, credits, laurels });
      setEditingWork(null);
      showToast("success", "Film / project saved.");
      await loadAll();
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Could not save project."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteWork(id: string) {
    if (!window.confirm("Delete this project permanently from Firestore?")) return;
    try {
      await removeWork(id);
      showToast("success", "Project deleted.");
      await loadAll();
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Delete failed."
      );
    }
  }

  async function moveItem<T extends { id: string; order: number }>(
    list: T[],
    index: number,
    direction: -1 | 1,
    col: "works" | "screenplays" | "awards"
  ) {
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    const copy = [...list];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    const updates = copy.map((item, idx) => ({ id: item.id, order: idx }));
    try {
      await reorderCollectionItems(col, updates);
      await loadAll();
      showToast("success", "Order updated.");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Reorder failed."
      );
    }
  }

  // Screenplay actions
  function openNewScript() {
    setEditingScript({
      id: `new-${Date.now()}`,
      title: "",
      format: "Feature Screenplay",
      genre: "Drama",
      pages: 90,
      year: String(new Date().getFullYear()),
      status: "First Draft",
      logline: "",
      synopsis: "",
      excerpt: "",
      coWriters: "",
      order: screenplays.length,
    });
  }

  async function handleSaveScript(e: React.FormEvent) {
    e.preventDefault();
    if (!editingScript) return;
    setSaving(true);
    try {
      await upsertScreenplay({
        ...editingScript,
        title: editingScript.title.toUpperCase(),
      });
      setEditingScript(null);
      showToast("success", "Screenplay saved.");
      await loadAll();
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Could not save screenplay."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteScript(id: string) {
    if (!window.confirm("Delete this screenplay permanently?")) return;
    try {
      await removeScreenplay(id);
      showToast("success", "Screenplay deleted.");
      await loadAll();
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Delete failed."
      );
    }
  }

  // Award actions
  function openNewAward() {
    setEditingAward({
      id: `new-${Date.now()}`,
      year: String(new Date().getFullYear()),
      festival: "",
      honor: "",
      projectTitle: "",
      category: "",
      order: awards.length,
    });
  }

  async function handleSaveAward(e: React.FormEvent) {
    e.preventDefault();
    if (!editingAward) return;
    setSaving(true);
    try {
      await upsertAward(editingAward);
      setEditingAward(null);
      showToast("success", "Award / recognition saved.");
      await loadAll();
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Could not save recognition."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAward(id: string) {
    if (!window.confirm("Delete this recognition entry?")) return;
    try {
      await removeAward(id);
      showToast("success", "Entry deleted.");
      await loadAll();
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Delete failed."
      );
    }
  }

  const unreadCount = inquiries.filter((i) => !i.read).length;

  if (authLoading || (!user && !authLoading)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090b] text-[#d4a359]">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "profile",
      label: "Profile & Hero",
      icon: <User className="h-4 w-4" />,
    },
    {
      id: "works",
      label: "Works / Films",
      icon: <Film className="h-4 w-4" />,
      badge: works.length,
    },
    {
      id: "screenplays",
      label: "Screenplays",
      icon: <ScrollText className="h-4 w-4" />,
      badge: screenplays.length,
    },
    {
      id: "awards",
      label: "Recognition",
      icon: <Award className="h-4 w-4" />,
      badge: awards.length,
    },
    {
      id: "inquiries",
      label: "Inquiries",
      icon: <Inbox className="h-4 w-4" />,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
  ];

  return (
    <div className="min-h-screen bg-[#09090b] text-[#f5f0e8] flex flex-col lg:flex-row">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-sm border px-5 py-3 text-xs font-mono-script uppercase tracking-[0.16em] shadow-2xl ${
            toast.type === "success"
              ? "border-[#d4a359]/50 bg-[#141418] text-[#f5f0e8]"
              : "border-red-500/40 bg-red-950/90 text-red-100"
          }`}
        >
          <CheckCircle2
            className={`h-4 w-4 ${
              toast.type === "success" ? "text-[#d4a359]" : "text-red-400"
            }`}
          />
          {toast.text}
        </div>
      )}

      {/* Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-[#f5f0e8]/10 bg-[#0d0d11] p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 pb-6 border-b border-[#f5f0e8]/10">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#d4a359]/50 bg-[#d4a359]/10 text-[#d4a359]">
              <Clapperboard className="h-4 w-4" />
            </span>
            <div>
              <p className="font-mono-script text-[10px] uppercase tracking-[0.25em] text-[#d4a359]">
                Admin Studio
              </p>
              <p className="text-xs font-medium text-[#f5f0e8] truncate max-w-[140px]">
                {profile.name}
              </p>
            </div>
          </div>

          <nav className="mt-6 flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex items-center justify-between gap-3 rounded-sm px-3.5 py-2.5 text-xs font-mono-script uppercase tracking-[0.15em] transition whitespace-nowrap cursor-pointer ${
                  tab === item.id
                    ? "bg-[#d4a359] text-[#09090b] font-medium"
                    : "text-[#a19d94] hover:bg-[#16161c] hover:text-[#f5f0e8]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-sm px-1.5 py-0.5 text-[10px] ${
                      tab === item.id
                        ? "bg-black/20 text-[#09090b]"
                        : "bg-[#f5f0e8]/10 text-[#f5f0e8]/80"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-6 pt-6 border-t border-[#f5f0e8]/10 space-y-3">
          <p className="text-[11px] text-[#6e6a62] truncate" title={user?.email || ""}>
            {user?.email}
          </p>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-sm border border-[#f5f0e8]/15 px-3 py-2 font-mono-script text-[10px] uppercase tracking-[0.16em] text-[#f5f0e8] transition hover:border-[#d4a359] hover:text-[#d4a359]"
            >
              <ExternalLink className="h-3 w-3" /> Live Site
            </Link>
            <button
              onClick={async () => {
                await logout();
                router.replace("/admin/login");
              }}
              className="inline-flex items-center justify-center rounded-sm border border-[#f5f0e8]/15 p-2 text-[#a19d94] transition hover:border-red-400/50 hover:text-red-300 cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 md:p-10">
        {dataLoading ? (
          <div className="flex items-center justify-center py-28 text-[#d4a359]">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : (
          <div className="mx-auto max-w-5xl space-y-8">
            {/* OVERVIEW TAB */}
            {tab === "overview" && (
              <div className="space-y-8">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f5f0e8]/10 pb-6">
                  <div>
                    <p className="font-mono-script text-[10px] uppercase tracking-[0.28em] text-[#d4a359]">
                      Dashboard
                    </p>
                    <h1 className="font-display mt-1 text-4xl font-light text-[#f5f0e8]">
                      Welcome back, {profile.name.split(" ")[0]}
                    </h1>
                  </div>

                  <span
                    className={`inline-flex items-center gap-2 rounded-sm border px-3.5 py-1.5 font-mono-script text-[10px] uppercase tracking-[0.2em] ${
                      source === "firestore"
                        ? "border-emerald-500/40 bg-emerald-950/30 text-emerald-300"
                        : "border-[#d4a359]/40 bg-[#d4a359]/10 text-[#d4a359]"
                    }`}
                  >
                    <Database className="h-3 w-3" />
                    {source === "firestore"
                      ? "Connected to Firestore"
                      : "Showing Starter Data"}
                  </span>
                </div>

                {source === "seed" && (
                  <div className="rounded-sm border border-[#d4a359]/40 bg-[#d4a359]/10 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="space-y-1">
                      <h3 className="font-mono-script text-xs uppercase tracking-[0.2em] text-[#d4a359]">
                        Initialize Your Firestore Database
                      </h3>
                      <p className="text-xs text-[#a19d94] max-w-xl">
                        Your Firestore database is currently empty. Click below to
                        seed it with Nithish&apos;s starter profile, films,
                        screenplays, and awards so you can edit them directly.
                      </p>
                    </div>
                    <button
                      onClick={handleSeedData}
                      disabled={saving}
                      className="shrink-0 inline-flex items-center gap-2 rounded-sm bg-[#d4a359] px-5 py-2.5 font-mono-script text-[11px] font-medium uppercase tracking-[0.18em] text-[#09090b] hover:bg-[#e3b771] disabled:opacity-50 cursor-pointer"
                    >
                      <Database className="h-3.5 w-3.5" />
                      {saving ? "Seeding..." : "Seed Starter Data"}
                    </button>
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    {
                      label: "Works / Films",
                      value: works.length,
                      target: "works" as AdminTab,
                    },
                    {
                      label: "Screenplays",
                      value: screenplays.length,
                      target: "screenplays" as AdminTab,
                    },
                    {
                      label: "Recognitions",
                      value: awards.length,
                      target: "awards" as AdminTab,
                    },
                    {
                      label: "Unread Inquiries",
                      value: unreadCount,
                      target: "inquiries" as AdminTab,
                    },
                  ].map((stat) => (
                    <button
                      key={stat.label}
                      onClick={() => setTab(stat.target)}
                      className="rounded-sm border border-[#f5f0e8]/12 bg-[#111114] p-6 text-left transition hover:border-[#d4a359]/50 cursor-pointer"
                    >
                      <p className="font-mono-script text-[10px] uppercase tracking-[0.22em] text-[#a19d94]">
                        {stat.label}
                      </p>
                      <p className="font-display mt-3 text-5xl font-light text-[#f5f0e8]">
                        {stat.value}
                      </p>
                    </button>
                  ))}
                </div>

                <div className="rounded-sm border border-[#f5f0e8]/12 bg-[#111114] p-6 space-y-3">
                  <h3 className="font-mono-script text-[11px] uppercase tracking-[0.22em] text-[#d4a359]">
                    Quick Actions
                  </h3>
                  <div className="flex flex-wrap gap-3">
                    <button
                      onClick={() => {
                        setTab("works");
                        openNewWork();
                      }}
                      className="inline-flex items-center gap-2 rounded-sm border border-[#f5f0e8]/20 px-4 py-2 font-mono-script text-[10px] uppercase tracking-[0.18em] hover:border-[#d4a359] hover:text-[#d4a359] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Film
                    </button>
                    <button
                      onClick={() => {
                        setTab("screenplays");
                        openNewScript();
                      }}
                      className="inline-flex items-center gap-2 rounded-sm border border-[#f5f0e8]/20 px-4 py-2 font-mono-script text-[10px] uppercase tracking-[0.18em] hover:border-[#d4a359] hover:text-[#d4a359] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Screenplay
                    </button>
                    <button
                      onClick={() => setTab("profile")}
                      className="inline-flex items-center gap-2 rounded-sm border border-[#f5f0e8]/20 px-4 py-2 font-mono-script text-[10px] uppercase tracking-[0.18em] hover:border-[#d4a359] hover:text-[#d4a359] cursor-pointer"
                    >
                      <User className="h-3.5 w-3.5" /> Update Bio &amp; Hero
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* PROFILE TAB */}
            {tab === "profile" && (
              <form onSubmit={handleSaveProfile} className="space-y-8">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f5f0e8]/10 pb-6">
                  <div>
                    <p className="font-mono-script text-[10px] uppercase tracking-[0.28em] text-[#d4a359]">
                      Identity &amp; Copy
                    </p>
                    <h1 className="font-display mt-1 text-4xl font-light">
                      Profile &amp; Hero
                    </h1>
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-sm bg-[#d4a359] px-6 py-2.5 font-mono-script text-[11px] font-medium uppercase tracking-[0.2em] text-[#09090b] hover:bg-[#e3b771] disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {saving ? "Saving..." : "Save Profile"}
                  </button>
                </div>

                <div className="grid gap-6 md:grid-cols-2 rounded-sm border border-[#f5f0e8]/12 bg-[#111114] p-6">
                  <Field
                    label="Full Name"
                    value={profile.name}
                    onChange={(v) => setProfile({ ...profile, name: v })}
                  />
                  <Field
                    label="Monogram (Short)"
                    value={profile.shortName}
                    onChange={(v) => setProfile({ ...profile, shortName: v })}
                  />
                  <Field
                    label="Tagline"
                    value={profile.tagline}
                    onChange={(v) => setProfile({ ...profile, tagline: v })}
                  />
                  <Field
                    label="Roles (comma-separated)"
                    value={profile.roles.join(", ")}
                    onChange={(v) =>
                      setProfile({
                        ...profile,
                        roles: v
                          .split(",")
                          .map((r) => r.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                  <div className="md:col-span-2">
                    <Field
                      label="Hero Headline"
                      value={profile.heroHeadline}
                      onChange={(v) =>
                        setProfile({ ...profile, heroHeadline: v })
                      }
                    />
                  </div>
                  <div className="md:col-span-2">
                    <TextArea
                      label="Hero Subheadline"
                      rows={3}
                      value={profile.heroSubheadline}
                      onChange={(v) =>
                        setProfile({ ...profile, heroSubheadline: v })
                      }
                    />
                  </div>
                  <Field
                    label="Availability Banner"
                    value={profile.availability}
                    onChange={(v) =>
                      setProfile({ ...profile, availability: v })
                    }
                  />
                  <Field
                    label="Showreel URL (YouTube / Vimeo)"
                    value={profile.showreelUrl}
                    onChange={(v) => setProfile({ ...profile, showreelUrl: v })}
                  />
                </div>

                <div className="grid gap-6 md:grid-cols-2 rounded-sm border border-[#f5f0e8]/12 bg-[#111114] p-6">
                  <div className="md:col-span-2 flex flex-col sm:flex-row gap-4 sm:items-end">
                    <div className="flex-1">
                      <Field
                        label="Portrait Image URL"
                        value={profile.portraitUrl}
                        onChange={(v) =>
                          setProfile({ ...profile, portraitUrl: v })
                        }
                        placeholder="https://..."
                      />
                    </div>
                    <label className="inline-flex items-center gap-2 rounded-sm border border-[#f5f0e8]/20 px-4 py-3 font-mono-script text-[10px] uppercase tracking-[0.18em] text-[#f5f0e8] hover:border-[#d4a359] hover:text-[#d4a359] cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      {uploading ? "Uploading..." : "Upload Photo"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleImageUpload(file, "portraits", (url) =>
                              setProfile((p) => ({ ...p, portraitUrl: url }))
                            );
                          }
                        }}
                      />
                    </label>
                  </div>

                  <div className="md:col-span-2">
                    <TextArea
                      label="Director's Statement"
                      rows={3}
                      value={profile.directorStatement}
                      onChange={(v) =>
                        setProfile({ ...profile, directorStatement: v })
                      }
                    />
                  </div>
                  <div className="md:col-span-2">
                    <TextArea
                      label="Full Biography"
                      rows={6}
                      value={profile.fullBio}
                      onChange={(v) => setProfile({ ...profile, fullBio: v })}
                    />
                  </div>
                  <TextArea
                    label="Disciplines (one per line)"
                    rows={5}
                    value={profile.disciplines.join("\n")}
                    onChange={(v) =>
                      setProfile({
                        ...profile,
                        disciplines: v
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                  <TextArea
                    label="Cinematic Influences (one per line)"
                    rows={5}
                    value={profile.influences.join("\n")}
                    onChange={(v) =>
                      setProfile({
                        ...profile,
                        influences: v
                          .split("\n")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </div>

                <div className="grid gap-6 md:grid-cols-2 rounded-sm border border-[#f5f0e8]/12 bg-[#111114] p-6">
                  <Field
                    label="Email"
                    value={profile.email}
                    onChange={(v) => setProfile({ ...profile, email: v })}
                  />
                  <Field
                    label="Phone"
                    value={profile.phone}
                    onChange={(v) => setProfile({ ...profile, phone: v })}
                  />
                  <Field
                    label="Location"
                    value={profile.location}
                    onChange={(v) => setProfile({ ...profile, location: v })}
                  />
                  <Field
                    label="Representation"
                    value={profile.representation}
                    onChange={(v) =>
                      setProfile({ ...profile, representation: v })
                    }
                  />
                  <Field
                    label="Instagram URL"
                    value={profile.socials.instagram}
                    onChange={(v) =>
                      setProfile({
                        ...profile,
                        socials: { ...profile.socials, instagram: v },
                      })
                    }
                  />
                  <Field
                    label="IMDb URL"
                    value={profile.socials.imdb}
                    onChange={(v) =>
                      setProfile({
                        ...profile,
                        socials: { ...profile.socials, imdb: v },
                      })
                    }
                  />
                  <Field
                    label="Letterboxd URL"
                    value={profile.socials.letterboxd}
                    onChange={(v) =>
                      setProfile({
                        ...profile,
                        socials: { ...profile.socials, letterboxd: v },
                      })
                    }
                  />
                  <Field
                    label="YouTube URL"
                    value={profile.socials.youtube}
                    onChange={(v) =>
                      setProfile({
                        ...profile,
                        socials: { ...profile.socials, youtube: v },
                      })
                    }
                  />
                  <Field
                    label="Vimeo URL"
                    value={profile.socials.vimeo}
                    onChange={(v) =>
                      setProfile({
                        ...profile,
                        socials: { ...profile.socials, vimeo: v },
                      })
                    }
                  />
                  <Field
                    label="LinkedIn URL"
                    value={profile.socials.linkedin}
                    onChange={(v) =>
                      setProfile({
                        ...profile,
                        socials: { ...profile.socials, linkedin: v },
                      })
                    }
                  />
                  <Field
                    label="X / Twitter URL"
                    value={profile.socials.twitter}
                    onChange={(v) =>
                      setProfile({
                        ...profile,
                        socials: { ...profile.socials, twitter: v },
                      })
                    }
                  />
                </div>
              </form>
            )}

            {/* WORKS TAB */}
            {tab === "works" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f5f0e8]/10 pb-6">
                  <div>
                    <p className="font-mono-script text-[10px] uppercase tracking-[0.28em] text-[#d4a359]">
                      Filmography Manager
                    </p>
                    <h1 className="font-display mt-1 text-4xl font-light">
                      Works &amp; Films
                    </h1>
                  </div>
                  <button
                    onClick={openNewWork}
                    className="inline-flex items-center gap-2 rounded-sm bg-[#d4a359] px-5 py-2.5 font-mono-script text-[11px] font-medium uppercase tracking-[0.2em] text-[#09090b] hover:bg-[#e3b771] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Film
                  </button>
                </div>

                <div className="space-y-3">
                  {works.map((work, idx) => (
                    <div
                      key={work.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-sm border border-[#f5f0e8]/12 bg-[#111114] p-5"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 font-mono-script text-[10px] uppercase tracking-[0.18em] text-[#d4a359]">
                          <span>{work.category}</span>
                          <span className="text-[#6e6a62]">·</span>
                          <span className="text-[#a19d94]">{work.year}</span>
                          <span className="text-[#6e6a62]">·</span>
                          <span className="text-[#a19d94]">{work.status}</span>
                          {work.featured && (
                            <Star className="h-3 w-3 fill-[#d4a359] text-[#d4a359]" />
                          )}
                        </div>
                        <h3 className="font-display text-2xl text-[#f5f0e8]">
                          {work.title}
                        </h3>
                        <p className="text-xs text-[#a19d94] line-clamp-1 max-w-xl">
                          {work.logline}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => moveItem(works, idx, -1, "works")}
                          disabled={idx === 0}
                          className="p-2 border border-[#f5f0e8]/15 rounded-sm text-[#a19d94] hover:text-[#f5f0e8] disabled:opacity-30 cursor-pointer"
                          title="Move up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => moveItem(works, idx, 1, "works")}
                          disabled={idx === works.length - 1}
                          className="p-2 border border-[#f5f0e8]/15 rounded-sm text-[#a19d94] hover:text-[#f5f0e8] disabled:opacity-30 cursor-pointer"
                          title="Move down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => openEditWork(work)}
                          className="rounded-sm border border-[#f5f0e8]/20 px-4 py-1.5 font-mono-script text-[10px] uppercase tracking-[0.18em] hover:border-[#d4a359] hover:text-[#d4a359] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteWork(work.id)}
                          className="p-2 border border-[#f5f0e8]/15 rounded-sm text-[#a19d94] hover:border-red-500/40 hover:text-red-300 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SCREENPLAYS TAB */}
            {tab === "screenplays" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f5f0e8]/10 pb-6">
                  <div>
                    <p className="font-mono-script text-[10px] uppercase tracking-[0.28em] text-[#d4a359]">
                      Script Library
                    </p>
                    <h1 className="font-display mt-1 text-4xl font-light">
                      Screenplays
                    </h1>
                  </div>
                  <button
                    onClick={openNewScript}
                    className="inline-flex items-center gap-2 rounded-sm bg-[#d4a359] px-5 py-2.5 font-mono-script text-[11px] font-medium uppercase tracking-[0.2em] text-[#09090b] hover:bg-[#e3b771] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Screenplay
                  </button>
                </div>

                <div className="space-y-3">
                  {screenplays.map((script, idx) => (
                    <div
                      key={script.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-sm border border-[#f5f0e8]/12 bg-[#111114] p-5"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 font-mono-script text-[10px] uppercase tracking-[0.18em] text-[#d4a359]">
                          <span>{script.format}</span>
                          <span className="text-[#6e6a62]">·</span>
                          <span className="text-[#a19d94]">
                            {script.pages} Pages
                          </span>
                          <span className="text-[#6e6a62]">·</span>
                          <span className="text-[#a19d94]">
                            {script.status}
                          </span>
                        </div>
                        <h3 className="font-mono-script text-lg tracking-widest text-[#f5f0e8]">
                          {script.title}
                        </h3>
                        <p className="text-xs text-[#a19d94] line-clamp-1 max-w-xl">
                          {script.logline}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            moveItem(screenplays, idx, -1, "screenplays")
                          }
                          disabled={idx === 0}
                          className="p-2 border border-[#f5f0e8]/15 rounded-sm text-[#a19d94] hover:text-[#f5f0e8] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() =>
                            moveItem(screenplays, idx, 1, "screenplays")
                          }
                          disabled={idx === screenplays.length - 1}
                          className="p-2 border border-[#f5f0e8]/15 rounded-sm text-[#a19d94] hover:text-[#f5f0e8] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setEditingScript({ ...script })}
                          className="rounded-sm border border-[#f5f0e8]/20 px-4 py-1.5 font-mono-script text-[10px] uppercase tracking-[0.18em] hover:border-[#d4a359] hover:text-[#d4a359] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteScript(script.id)}
                          className="p-2 border border-[#f5f0e8]/15 rounded-sm text-[#a19d94] hover:border-red-500/40 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AWARDS TAB */}
            {tab === "awards" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#f5f0e8]/10 pb-6">
                  <div>
                    <p className="font-mono-script text-[10px] uppercase tracking-[0.28em] text-[#d4a359]">
                      Laurels &amp; Festivals
                    </p>
                    <h1 className="font-display mt-1 text-4xl font-light">
                      Recognition
                    </h1>
                  </div>
                  <button
                    onClick={openNewAward}
                    className="inline-flex items-center gap-2 rounded-sm bg-[#d4a359] px-5 py-2.5 font-mono-script text-[11px] font-medium uppercase tracking-[0.2em] text-[#09090b] hover:bg-[#e3b771] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Recognition
                  </button>
                </div>

                <div className="space-y-3">
                  {awards.map((award) => (
                    <div
                      key={award.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-sm border border-[#f5f0e8]/12 bg-[#111114] p-5"
                    >
                      <div className="space-y-1">
                        <p className="font-mono-script text-[10px] uppercase tracking-[0.2em] text-[#d4a359]">
                          {award.year} · {award.projectTitle}
                        </p>
                        <h3 className="text-base font-medium text-[#f5f0e8]">
                          {award.festival}
                        </h3>
                        <p className="text-xs text-[#a19d94]">{award.honor}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditingAward({ ...award })}
                          className="rounded-sm border border-[#f5f0e8]/20 px-4 py-1.5 font-mono-script text-[10px] uppercase tracking-[0.18em] hover:border-[#d4a359] hover:text-[#d4a359] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteAward(award.id)}
                          className="p-2 border border-[#f5f0e8]/15 rounded-sm text-[#a19d94] hover:border-red-500/40 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* INQUIRIES TAB */}
            {tab === "inquiries" && (
              <div className="space-y-6">
                <div className="border-b border-[#f5f0e8]/10 pb-6">
                  <p className="font-mono-script text-[10px] uppercase tracking-[0.28em] text-[#d4a359]">
                    Inbox
                  </p>
                  <h1 className="font-display mt-1 text-4xl font-light">
                    Inquiries ({inquiries.length})
                  </h1>
                </div>

                {inquiries.length === 0 ? (
                  <div className="rounded-sm border border-[#f5f0e8]/10 bg-[#111114] p-12 text-center text-sm text-[#a19d94]">
                    No inquiries received yet. Messages sent through the Contact
                    form will appear here in real time.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {inquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className={`rounded-sm border p-6 space-y-3 ${
                          inq.read
                            ? "border-[#f5f0e8]/10 bg-[#111114]"
                            : "border-[#d4a359]/45 bg-[#151412]"
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2">
                              {!inq.read && (
                                <span className="h-2 w-2 rounded-full bg-[#d4a359]" />
                              )}
                              <h3 className="text-base font-medium text-[#f5f0e8]">
                                {inq.subject || "Portfolio Inquiry"}
                              </h3>
                              <span className="rounded-sm border border-[#f5f0e8]/15 px-2 py-0.5 font-mono-script text-[9px] uppercase tracking-[0.18em] text-[#a19d94]">
                                {inq.projectType}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-[#a19d94]">
                              From{" "}
                              <span className="text-[#f5f0e8]">{inq.name}</span>{" "}
                              ({inq.email}) · {formatShortDate(inq.createdAt)}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <a
                              href={`mailto:${inq.email}?subject=${encodeURIComponent("Re: " + (inq.subject || "Portfolio Inquiry"))}`}
                              className="inline-flex items-center gap-1.5 rounded-sm border border-[#d4a359]/40 px-3 py-1.5 font-mono-script text-[10px] uppercase tracking-[0.16em] text-[#d4a359] hover:bg-[#d4a359] hover:text-[#09090b]"
                            >
                              <Mail className="h-3 w-3" /> Reply
                            </a>
                            <button
                              onClick={async () => {
                                await markInquiryRead(inq.id, !inq.read);
                                await loadAll();
                              }}
                              className="rounded-sm border border-[#f5f0e8]/15 px-3 py-1.5 font-mono-script text-[10px] uppercase tracking-[0.16em] text-[#a19d94] hover:text-[#f5f0e8] cursor-pointer"
                            >
                              {inq.read ? "Mark Unread" : "Mark Read"}
                            </button>
                            <button
                              onClick={async () => {
                                if (!window.confirm("Delete this inquiry?"))
                                  return;
                                await removeInquiry(inq.id);
                                await loadAll();
                              }}
                              className="p-1.5 rounded-sm border border-[#f5f0e8]/15 text-[#a19d94] hover:text-red-300 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm leading-relaxed text-[#f5f0e8]/85 whitespace-pre-wrap">
                          {inq.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* WORK EDITOR MODAL */}
      {editingWork && (
        <ModalShell
          title={editingWork.id.startsWith("new-") ? "Add Film / Work" : "Edit Film / Work"}
          onClose={() => setEditingWork(null)}
        >
          <form onSubmit={handleSaveWork} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Title *"
                required
                value={editingWork.title}
                onChange={(v) => setEditingWork({ ...editingWork, title: v })}
              />
              <SelectField
                label="Category"
                value={editingWork.category}
                options={WORK_CATEGORIES}
                onChange={(v) =>
                  setEditingWork({
                    ...editingWork,
                    category: v as WorkCategory,
                  })
                }
              />
              <Field
                label="Year"
                value={editingWork.year}
                onChange={(v) => setEditingWork({ ...editingWork, year: v })}
              />
              <Field
                label="Runtime (e.g. 14 MIN)"
                value={editingWork.runtime}
                onChange={(v) => setEditingWork({ ...editingWork, runtime: v })}
              />
              <Field
                label="Your Role"
                value={editingWork.role}
                onChange={(v) => setEditingWork({ ...editingWork, role: v })}
              />
              <SelectField
                label="Status"
                value={editingWork.status}
                options={WORK_STATUSES}
                onChange={(v) =>
                  setEditingWork({ ...editingWork, status: v as WorkStatus })
                }
              />
              <Field
                label="Language"
                value={editingWork.language}
                onChange={(v) =>
                  setEditingWork({ ...editingWork, language: v })
                }
              />
              <Field
                label="Aspect Ratio (e.g. 2.39:1)"
                value={editingWork.aspectRatio}
                onChange={(v) =>
                  setEditingWork({ ...editingWork, aspectRatio: v })
                }
              />
              <div className="sm:col-span-2">
                <Field
                  label="Camera / Format (e.g. Digital · 4K Anamorphic)"
                  value={editingWork.format}
                  onChange={(v) =>
                    setEditingWork({ ...editingWork, format: v })
                  }
                />
              </div>

              <div className="sm:col-span-2 flex flex-col sm:flex-row gap-3 sm:items-end">
                <div className="flex-1">
                  <Field
                    label="Poster / Still URL"
                    value={editingWork.posterUrl}
                    onChange={(v) =>
                      setEditingWork({ ...editingWork, posterUrl: v })
                    }
                    placeholder="https://..."
                  />
                </div>
                <label className="inline-flex items-center gap-2 rounded-sm border border-[#f5f0e8]/20 px-4 py-3 font-mono-script text-[10px] uppercase tracking-[0.16em] hover:border-[#d4a359] hover:text-[#d4a359] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? "Uploading..." : "Upload Poster"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleImageUpload(file, "posters", (url) =>
                          setEditingWork((w) =>
                            w ? { ...w, posterUrl: url } : w
                          )
                        );
                      }
                    }}
                  />
                </label>
              </div>

              <div className="sm:col-span-2">
                <Field
                  label="Trailer / Film URL (YouTube or Vimeo auto-embeds)"
                  value={editingWork.videoUrl}
                  onChange={(v) =>
                    setEditingWork({ ...editingWork, videoUrl: v })
                  }
                  placeholder="https://youtube.com/watch?v=..."
                />
              </div>
            </div>

            <TextArea
              label="Logline *"
              rows={2}
              required
              value={editingWork.logline}
              onChange={(v) => setEditingWork({ ...editingWork, logline: v })}
            />
            <TextArea
              label="Synopsis"
              rows={3}
              value={editingWork.synopsis}
              onChange={(v) => setEditingWork({ ...editingWork, synopsis: v })}
            />
            <TextArea
              label="Director's Note"
              rows={2}
              value={editingWork.directorNote}
              onChange={(v) =>
                setEditingWork({ ...editingWork, directorNote: v })
              }
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <TextArea
                label="Credits (Role: Name, one per line)"
                rows={4}
                value={creditsText}
                onChange={setCreditsText}
              />
              <TextArea
                label="Laurels / Selections (one per line)"
                rows={4}
                value={laurelsText}
                onChange={setLaurelsText}
              />
            </div>

            <label className="inline-flex items-center gap-2.5 text-xs text-[#f5f0e8] cursor-pointer">
              <input
                type="checkbox"
                checked={editingWork.featured}
                onChange={(e) =>
                  setEditingWork({ ...editingWork, featured: e.target.checked })
                }
                className="accent-[#d4a359]"
              />
              Mark as Featured project
            </label>

            <div className="flex justify-end gap-3 pt-4 border-t border-[#f5f0e8]/10">
              <button
                type="button"
                onClick={() => setEditingWork(null)}
                className="rounded-sm border border-[#f5f0e8]/20 px-5 py-2.5 font-mono-script text-[11px] uppercase tracking-[0.18em] text-[#a19d94] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-sm bg-[#d4a359] px-6 py-2.5 font-mono-script text-[11px] font-medium uppercase tracking-[0.2em] text-[#09090b] cursor-pointer"
              >
                {saving ? "Saving..." : "Save Film"}
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {/* SCREENPLAY EDITOR MODAL */}
      {editingScript && (
        <ModalShell
          title={
            editingScript.id.startsWith("new-")
              ? "Add Screenplay"
              : "Edit Screenplay"
          }
          onClose={() => setEditingScript(null)}
        >
          <form onSubmit={handleSaveScript} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Script Title *"
                required
                value={editingScript.title}
                onChange={(v) =>
                  setEditingScript({ ...editingScript, title: v })
                }
              />
              <SelectField
                label="Format"
                value={editingScript.format}
                options={SCRIPT_FORMATS}
                onChange={(v) =>
                  setEditingScript({
                    ...editingScript,
                    format: v as ScriptFormat,
                  })
                }
              />
              <Field
                label="Genre"
                value={editingScript.genre}
                onChange={(v) =>
                  setEditingScript({ ...editingScript, genre: v })
                }
              />
              <Field
                label="Page Count"
                type="number"
                value={String(editingScript.pages)}
                onChange={(v) =>
                  setEditingScript({
                    ...editingScript,
                    pages: Number(v) || 0,
                  })
                }
              />
              <Field
                label="Year"
                value={editingScript.year}
                onChange={(v) =>
                  setEditingScript({ ...editingScript, year: v })
                }
              />
              <SelectField
                label="Status"
                value={editingScript.status}
                options={SCRIPT_STATUSES}
                onChange={(v) =>
                  setEditingScript({
                    ...editingScript,
                    status: v as ScriptStatus,
                  })
                }
              />
              <div className="sm:col-span-2">
                <Field
                  label="Co-Writers (optional)"
                  value={editingScript.coWriters || ""}
                  onChange={(v) =>
                    setEditingScript({ ...editingScript, coWriters: v })
                  }
                />
              </div>
            </div>
            <TextArea
              label="Logline *"
              rows={2}
              required
              value={editingScript.logline}
              onChange={(v) =>
                setEditingScript({ ...editingScript, logline: v })
              }
            />
            <TextArea
              label="Story Overview / Synopsis"
              rows={3}
              value={editingScript.synopsis}
              onChange={(v) =>
                setEditingScript({ ...editingScript, synopsis: v })
              }
            />
            <TextArea
              label="Sample Opening Slugline / Excerpt"
              rows={7}
              mono
              value={editingScript.excerpt}
              onChange={(v) =>
                setEditingScript({ ...editingScript, excerpt: v })
              }
            />
            <div className="flex justify-end gap-3 pt-4 border-t border-[#f5f0e8]/10">
              <button
                type="button"
                onClick={() => setEditingScript(null)}
                className="rounded-sm border border-[#f5f0e8]/20 px-5 py-2.5 font-mono-script text-[11px] uppercase tracking-[0.18em] text-[#a19d94] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-sm bg-[#d4a359] px-6 py-2.5 font-mono-script text-[11px] font-medium uppercase tracking-[0.2em] text-[#09090b] cursor-pointer"
              >
                {saving ? "Saving..." : "Save Screenplay"}
              </button>
            </div>
          </form>
        </ModalShell>
      )}

      {/* AWARD EDITOR MODAL */}
      {editingAward && (
        <ModalShell
          title={
            editingAward.id.startsWith("new-")
              ? "Add Recognition"
              : "Edit Recognition"
          }
          onClose={() => setEditingAward(null)}
        >
          <form onSubmit={handleSaveAward} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Year"
                value={editingAward.year}
                onChange={(v) => setEditingAward({ ...editingAward, year: v })}
              />
              <Field
                label="Project Title *"
                required
                value={editingAward.projectTitle}
                onChange={(v) =>
                  setEditingAward({ ...editingAward, projectTitle: v })
                }
              />
              <div className="sm:col-span-2">
                <Field
                  label="Festival / Organization *"
                  required
                  value={editingAward.festival}
                  onChange={(v) =>
                    setEditingAward({ ...editingAward, festival: v })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Field
                  label="Honor / Selection *"
                  required
                  value={editingAward.honor}
                  onChange={(v) =>
                    setEditingAward({ ...editingAward, honor: v })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Field
                  label="Category"
                  value={editingAward.category}
                  onChange={(v) =>
                    setEditingAward({ ...editingAward, category: v })
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-[#f5f0e8]/10">
              <button
                type="button"
                onClick={() => setEditingAward(null)}
                className="rounded-sm border border-[#f5f0e8]/20 px-5 py-2.5 font-mono-script text-[11px] uppercase tracking-[0.18em] text-[#a19d94] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-sm bg-[#d4a359] px-6 py-2.5 font-mono-script text-[11px] font-medium uppercase tracking-[0.2em] text-[#09090b] cursor-pointer"
              >
                {saving ? "Saving..." : "Save Entry"}
              </button>
            </div>
          </form>
        </ModalShell>
      )}
    </div>
  );
}

function ModalShell({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-sm border border-[#f5f0e8]/15 bg-[#111114] p-6 md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#f5f0e8]/10 pb-4 mb-6">
          <h2 className="font-display text-3xl font-light text-[#f5f0e8]">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-[#a19d94] hover:text-[#f5f0e8] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block font-mono-script text-[10px] uppercase tracking-[0.2em] text-[#a19d94] mb-1.5">
        {label}
      </label>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-sm border border-[#f5f0e8]/15 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#f5f0e8] placeholder-[#6e6a62] outline-none transition focus:border-[#d4a359]"
      />
    </div>
  );
}

function TextArea({
  label,
  value,
  onChange,
  rows = 3,
  required = false,
  mono = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  required?: boolean;
  mono?: boolean;
}) {
  return (
    <div>
      <label className="block font-mono-script text-[10px] uppercase tracking-[0.2em] text-[#a19d94] mb-1.5">
        {label}
      </label>
      <textarea
        rows={rows}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-sm border border-[#f5f0e8]/15 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#f5f0e8] placeholder-[#6e6a62] outline-none transition focus:border-[#d4a359] resize-y ${
          mono ? "font-mono-script text-xs leading-relaxed" : ""
        }`}
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="block font-mono-script text-[10px] uppercase tracking-[0.2em] text-[#a19d94] mb-1.5">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-sm border border-[#f5f0e8]/15 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#f5f0e8] outline-none transition focus:border-[#d4a359]"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}
