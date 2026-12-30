"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Camera,
  CheckCircle2,
  ChevronDown,
  Database,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  MessageCircle,
  Plus,
  Save,
  Search,
  SlidersHorizontal,
  Trash2,
  Upload,
  User,
  Video,
  X,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import {
  ConfirmModal,
  CustomSelect,
  ToggleSwitch,
  type ConfirmState,
} from "./ThemedUI";
import { isCloudinaryConfigured, uploadToCloudinary } from "@/lib/cloudinary";
import {
  fetchDopInquiries,
  fetchDopSnapshot,
  markDopInquiryRead,
  removeDopInquiry,
  removeDopWork,
  removeGearItem,
  reorderDopCollection,
  saveDopProfile,
  seedDopStarterData,
  upsertDopWork,
  upsertGearItem,
} from "@/lib/firebase/dop-service";
import { SEED_DOP_PROFILE } from "@/lib/seed-data";
import { formatShortDate, isDirectVideoUrl } from "@/lib/media";
import type {
  DopInquiry,
  DopProfile,
  DopWork,
  GearCategory,
  GearItem,
  ShootCategory,
} from "@/types/dop";

type AdminTab =
  | "overview"
  | "profile"
  | "works"
  | "content"
  | "gear"
  | "inquiries";

type ProfileSubTab = "identity" | "media" | "bio" | "contact";
type ContentSubTab = "services" | "process" | "marquee";

const SHOOT_CATEGORIES: ShootCategory[] = [
  "Narrative",
  "Commercial",
  "Music Video",
  "Documentary",
  "Spec Reel",
];

const GEAR_CATEGORIES: GearCategory[] = [
  "Cameras",
  "Lenses & Optics",
  "Support & Movement",
  "Lighting & Grip",
  "Monitoring & Workflow",
];

export function DopAdminDashboard() {
  const router = useRouter();
  const { user, loading: authLoading, configured, isAuthorizedAdmin, logout } =
    useAuth();
  const isPreviewMode = !configured;
  const cloudinaryReady = isCloudinaryConfigured();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [profileSub, setProfileSub] = useState<ProfileSubTab>("identity");
  const [contentSub, setContentSub] = useState<ContentSubTab>("services");
  const [expandedServiceIdx, setExpandedServiceIdx] = useState<number | null>(0);
  const [expandedProcessIdx, setExpandedProcessIdx] = useState<number | null>(0);

  const [dataLoading, setDataLoading] = useState(true);
  const [source, setSource] = useState<"firestore" | "seed">("seed");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadLabel, setUploadLabel] = useState("");
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [profile, setProfile] = useState<DopProfile>(SEED_DOP_PROFILE);
  const [works, setWorks] = useState<DopWork[]>([]);
  const [gear, setGear] = useState<GearItem[]>([]);
  const [inquiries, setInquiries] = useState<DopInquiry[]>([]);

  // Filters
  const [workSearch, setWorkSearch] = useState("");
  const [workFilter, setWorkFilter] = useState("All");
  const [gearFilter, setGearFilter] = useState("All");
  const [inquiryFilter, setInquiryFilter] = useState<"all" | "unread">("all");

  // Modal editors
  const [editingWork, setEditingWork] = useState<DopWork | null>(null);
  const [creditsText, setCreditsText] = useState("");
  const [editingGear, setEditingGear] = useState<GearItem | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  const showToast = useCallback((type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadAll = useCallback(async () => {
    setDataLoading(true);
    try {
      const [snap, inbox] = await Promise.all([
        fetchDopSnapshot(),
        fetchDopInquiries().catch(() => []),
      ]);
      setProfile(snap.profile);
      setWorks(snap.works);
      setGear(snap.gear);
      setSource(snap.source);
      setInquiries(inbox);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to load data."
      );
    } finally {
      setDataLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!authLoading && !isPreviewMode && (!user || !isAuthorizedAdmin)) {
      router.replace("/admin/login");
    }
  }, [authLoading, isPreviewMode, user, isAuthorizedAdmin, router]);

  useEffect(() => {
    if (!authLoading && (isPreviewMode || (user && isAuthorizedAdmin))) {
      loadAll();
    }
  }, [authLoading, isPreviewMode, user, isAuthorizedAdmin, loadAll]);

  async function handleSaveProfile(e?: React.FormEvent) {
    e?.preventDefault();
    if (isPreviewMode) {
      showToast("error", "Connect Firebase in .env.local to save changes.");
      return;
    }
    setSaving(true);
    try {
      await saveDopProfile(profile);
      setSource("firestore");
      showToast("success", "Saved to Firestore.");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  function handleSeed() {
    setConfirmState({
      title: "Initialize Firestore Profile",
      message:
        "Save the base profile, Services, and Process stages into Firestore now?",
      confirmLabel: "Initialize",
      onConfirm: async () => {
        setSaving(true);
        try {
          await seedDopStarterData();
          showToast("success", "Initialized Firestore profile.");
          await loadAll();
        } catch (err) {
          showToast(
            "error",
            err instanceof Error ? err.message : "Seed failed."
          );
        } finally {
          setSaving(false);
        }
      },
    });
  }

  async function handleUpload(
    file: File,
    resourceType: "image" | "video",
    folder: string,
    cb: (url: string) => void
  ) {
    setUploading(true);
    setUploadProgress(0);
    setUploadLabel(
      resourceType === "video" ? "Uploading video…" : "Uploading image…"
    );
    try {
      const result = await uploadToCloudinary(file, {
        resourceType,
        folder,
        onProgress: (pct) => setUploadProgress(pct),
      });
      cb(result.secureUrl);
      showToast(
        "success",
        `${resourceType === "video" ? "Video" : "Image"} uploaded to Cloudinary.`
      );
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Upload failed."
      );
    } finally {
      setUploading(false);
      setUploadProgress(0);
      setUploadLabel("");
    }
  }

  function openNewWork() {
    setEditingWork({
      id: `new-${Date.now()}`,
      title: "",
      clientOrProduction: "",
      category: "Narrative",
      year: String(new Date().getFullYear()),
      runtime: "03:00",
      role: "Cinematographer & Editor",
      director: "",
      camera: "",
      lenses: "",
      aspectRatio: "2.39:1",
      fpsAndShutter: "24 FPS · 180°",
      colorPipeline: "DaVinci Resolve",
      logline: "",
      lightingNotes: "",
      stillUrl: "",
      videoUrl: "",
      galleryUrls: [],
      credits: [{ role: "Cinematographer & Editor", name: profile.name }],
      featured: false,
      order: works.length,
    });
    setCreditsText(`Cinematographer & Editor: ${profile.name}`);
  }

  async function handleSaveWork(e: React.FormEvent) {
    e.preventDefault();
    if (!editingWork) return;
    setSaving(true);
    try {
      const credits = creditsText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
        .map((l) => {
          const [role, ...rest] = l.split(":");
          return { role: role?.trim() || "Crew", name: rest.join(":").trim() };
        });
      await upsertDopWork({ ...editingWork, credits });
      setEditingWork(null);
      showToast("success", "Project saved.");
      await loadAll();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveGear(e: React.FormEvent) {
    e.preventDefault();
    if (!editingGear) return;
    setSaving(true);
    try {
      await upsertGearItem(editingGear);
      setEditingGear(null);
      showToast("success", "Equipment saved.");
      await loadAll();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleGearOwned(item: GearItem) {
    try {
      await upsertGearItem({ ...item, owned: !item.owned });
      setGear((prev) =>
        prev.map((g) => (g.id === item.id ? { ...g, owned: !g.owned } : g))
      );
      showToast(
        "success",
        `${item.name} marked as ${!item.owned ? "Owned" : "Rental"}.`
      );
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Update failed.");
    }
  }

  async function moveRow<T extends { id: string; order: number }>(
    list: T[],
    idx: number,
    dir: -1 | 1,
    col: "dop_works" | "dop_gear"
  ) {
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const copy = [...list];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    try {
      await reorderDopCollection(
        col,
        copy.map((item, order) => ({ id: item.id, order }))
      );
      await loadAll();
      showToast("success", "Order updated.");
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Reorder failed.");
    }
  }

  const unread = inquiries.filter((i) => !i.read).length;

  const filteredWorks = useMemo(() => {
    return works.filter((w) => {
      const catOk = workFilter === "All" || w.category === workFilter;
      const q = workSearch.trim().toLowerCase();
      const qOk =
        !q ||
        w.title.toLowerCase().includes(q) ||
        w.camera.toLowerCase().includes(q) ||
        w.clientOrProduction.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [works, workFilter, workSearch]);

  const filteredGear = useMemo(() => {
    return gearFilter === "All"
      ? gear
      : gear.filter((g) => g.category === gearFilter);
  }, [gear, gearFilter]);

  const filteredInquiries = useMemo(() => {
    return inquiryFilter === "unread"
      ? inquiries.filter((i) => !i.read)
      : inquiries;
  }, [inquiries, inquiryFilter]);

  const whatsappPreview = (profile.phone || "").replace(/\D/g, "");

  if (authLoading || (!isPreviewMode && !user)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090a0c] text-[#c8a96b]">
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
      label: "Profile & Reel",
      icon: <User className="h-4 w-4" />,
    },
    {
      id: "works",
      label: "Projects",
      icon: <Film className="h-4 w-4" />,
      badge: works.length,
    },
    {
      id: "content",
      label: "Services & Flow",
      icon: <Layers className="h-4 w-4" />,
    },
    {
      id: "gear",
      label: "Camera Kit",
      icon: <Camera className="h-4 w-4" />,
      badge: gear.length,
    },
    {
      id: "inquiries",
      label: "Bookings",
      icon: <Inbox className="h-4 w-4" />,
      badge: unread > 0 ? unread : undefined,
    },
  ];

  return (
    <div className="min-h-screen bg-[#090a0c] text-[#f2f0ec] flex flex-col lg:flex-row">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-lg border px-4 py-3 text-xs font-medium shadow-2xl backdrop-blur-md ${
            toast.type === "success"
              ? "border-[#c8a96b]/40 bg-[#141518]/95 text-[#f2f0ec]"
              : "border-red-500/40 bg-red-950/95 text-red-100"
          }`}
        >
          <CheckCircle2
            className={`h-4 w-4 shrink-0 ${
              toast.type === "success" ? "text-[#c8a96b]" : "text-red-400"
            }`}
          />
          {toast.text}
        </div>
      )}

      {/* Upload Progress Floating Banner */}
      {uploading && (
        <div className="fixed top-5 right-5 z-50 w-72 rounded-lg border border-[#c8a96b]/40 bg-[#121316]/95 p-4 shadow-2xl backdrop-blur-md space-y-2">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[#f2f0ec]">{uploadLabel}</span>
            <span className="text-[#c8a96b]">{uploadProgress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full bg-[#c8a96b] transition-all duration-200"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Clean Fixed Sidebar (Desktop) / Top Header Bar (Mobile) */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#0d0e11] p-4 lg:p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between lg:justify-start gap-3 pb-4 lg:pb-6 border-b border-white/[0.08]">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={profile.portraitUrl || "/images/IMG_8581.PNG"}
                alt={profile.name}
                className="h-9 w-9 rounded-full object-cover object-top border border-[#c8a96b]/50 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#f2f0ec] truncate">
                  {profile.name}
                </p>
                <p className="text-[11px] text-[#8d9098]">Admin Studio</p>
              </div>
            </div>
            <Link
              href="/"
              target="_blank"
              className="lg:hidden inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1.5 text-[11px] font-medium text-[#f2f0ec]"
            >
              <ExternalLink className="h-3 w-3" /> Site
            </Link>
          </div>

          <nav className="mt-4 lg:mt-6 flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`flex items-center justify-between gap-2.5 rounded-lg px-3.5 py-2.5 text-xs font-medium transition whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-[#c8a96b] text-[#090a0c]"
                      : "text-[#9ca0a8] hover:bg-white/[0.05] hover:text-[#f2f0ec]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        active
                          ? "bg-black/20 text-[#090a0c]"
                          : "bg-white/10 text-[#d8dadf]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block pt-6 border-t border-white/[0.08] space-y-3">
          <p className="text-[11px] text-[#6d7078] truncate">
            {isPreviewMode ? "Preview Mode" : user?.email}
          </p>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-xs font-medium text-[#f2f0ec] transition hover:border-[#c8a96b]/60 hover:text-[#c8a96b]"
            >
              <ExternalLink className="h-3.5 w-3.5" /> View Live Site
            </Link>
            {!isPreviewMode && (
              <button
                onClick={async () => {
                  await logout();
                  router.replace("/admin/login");
                }}
                className="rounded-lg border border-white/10 p-2 text-[#9ca0a8] transition hover:border-red-500/40 hover:text-red-300 cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-5 sm:p-8 lg:p-10">
        {dataLoading ? (
          <div className="flex items-center justify-center py-32 text-[#c8a96b]">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : (
          <div className="mx-auto max-w-5xl space-y-6">
            {/* ================ OVERVIEW ================ */}
            {tab === "overview" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#f2f0ec]">
                      Welcome back
                    </h1>
                    <p className="mt-1 text-sm text-[#8d9098]">
                      Manage everything on your portfolio from one clean studio.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill
                      ok={source === "firestore"}
                      label={
                        source === "firestore"
                          ? "Firestore Live"
                          : "Firestore Empty"
                      }
                    />
                    <StatusPill
                      ok={cloudinaryReady}
                      label={
                        cloudinaryReady
                          ? "Cloudinary Ready"
                          : "Cloudinary Needed"
                      }
                    />
                  </div>
                </div>

                {source === "seed" && !isPreviewMode && (
                  <div className="rounded-xl border border-[#c8a96b]/30 bg-[#c8a96b]/[0.06] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-semibold text-[#e0c790]">
                        Initialize your Firestore profile
                      </h3>
                      <p className="mt-0.5 text-xs text-[#a9a49c]">
                        Save the base profile document once so changes reflect
                        live immediately.
                      </p>
                    </div>
                    <button
                      onClick={handleSeed}
                      disabled={saving}
                      className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-[#c8a96b] px-4 py-2 text-xs font-semibold text-[#090a0c] hover:bg-[#e0c790] cursor-pointer"
                    >
                      <Database className="h-3.5 w-3.5" />
                      {saving ? "Saving…" : "Initialize Profile"}
                    </button>
                  </div>
                )}

                {/* Quick Stats */}
                <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
                  <StatCard
                    label="Projects"
                    value={works.length}
                    onClick={() => setTab("works")}
                  />
                  <StatCard
                    label="Camera Kit"
                    value={gear.length}
                    onClick={() => setTab("gear")}
                  />
                  <StatCard
                    label="Services"
                    value={profile.services?.length || 0}
                    onClick={() => {
                      setTab("content");
                      setContentSub("services");
                    }}
                  />
                  <StatCard
                    label="Unread Bookings"
                    value={unread}
                    accent={unread > 0}
                    onClick={() => setTab("inquiries")}
                  />
                </div>

                {/* Quick Actions */}
                <div className="rounded-xl border border-white/[0.08] bg-[#101114] p-6 space-y-4">
                  <h2 className="text-sm font-semibold text-[#f2f0ec]">
                    Quick Actions
                  </h2>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <QuickBtn
                      icon={<Plus className="h-4 w-4" />}
                      label="Add Project"
                      desc="New film, reel, or edit"
                      onClick={() => {
                        setTab("works");
                        openNewWork();
                      }}
                    />
                    <QuickBtn
                      icon={<Camera className="h-4 w-4" />}
                      label="Add Gear"
                      desc="Camera, lens, or suite"
                      onClick={() => {
                        setTab("gear");
                        setEditingGear({
                          id: `new-${Date.now()}`,
                          category: "Cameras",
                          name: "",
                          specs: "",
                          owned: true,
                          order: gear.length,
                        });
                      }}
                    />
                    <QuickBtn
                      icon={<ImageIcon className="h-4 w-4" />}
                      label="Portrait & Reel"
                      desc="Upload via Cloudinary"
                      onClick={() => {
                        setTab("profile");
                        setProfileSub("media");
                      }}
                    />
                    <QuickBtn
                      icon={<Layers className="h-4 w-4" />}
                      label="Services & Process"
                      desc="Edit flow & marquee"
                      onClick={() => setTab("content")}
                    />
                  </div>
                </div>

                {/* Recent Bookings Preview */}
                <div className="rounded-xl border border-white/[0.08] bg-[#101114] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-[#f2f0ec]">
                      Recent Bookings
                    </h2>
                    <button
                      onClick={() => setTab("inquiries")}
                      className="text-xs font-medium text-[#c8a96b] hover:underline cursor-pointer"
                    >
                      View all →
                    </button>
                  </div>
                  {inquiries.length === 0 ? (
                    <p className="text-xs text-[#6d7078] py-4">
                      No booking inquiries yet. Messages from your Contact form
                      will appear here.
                    </p>
                  ) : (
                    <div className="divide-y divide-white/[0.06]">
                      {inquiries.slice(0, 3).map((inq) => (
                        <div
                          key={inq.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#f2f0ec] flex items-center gap-2">
                              {!inq.read && (
                                <span className="h-2 w-2 rounded-full bg-[#c8a96b]" />
                              )}
                              {inq.name} —{" "}
                              <span className="text-[#9ca0a8] font-normal">
                                {inq.shootType}
                              </span>
                            </p>
                            <p className="text-xs text-[#6d7078] truncate max-w-lg">
                              {inq.message}
                            </p>
                          </div>
                          <span className="text-[11px] text-[#6d7078]">
                            {formatShortDate(inq.createdAt)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ================ PROFILE & REEL ================ */}
            {tab === "profile" && (
              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-semibold">Profile &amp; Reel</h1>
                    <p className="text-sm text-[#8d9098]">
                      Organized into clean sections — edit and click Save.
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#c8a96b] px-5 py-2.5 text-xs font-semibold text-[#090a0c] hover:bg-[#e0c790] disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {saving ? "Saving…" : "Save Changes"}
                  </button>
                </div>

                {/* Clean Sub-Tabs */}
                <SubTabBar
                  value={profileSub}
                  onChange={setProfileSub}
                  options={[
                    { id: "identity", label: "Identity & Hero" },
                    { id: "media", label: "Portrait & Showreel" },
                    { id: "bio", label: "Bio & Philosophy" },
                    { id: "contact", label: "Contact & Socials" },
                  ]}
                />

                <div className="rounded-xl border border-white/[0.08] bg-[#101114] p-6 space-y-5">
                  {profileSub === "identity" && (
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field
                        label="Full Name"
                        value={profile.name}
                        onChange={(v) => setProfile({ ...profile, name: v })}
                      />
                      <Field
                        label="Title / Role"
                        value={profile.title}
                        onChange={(v) => setProfile({ ...profile, title: v })}
                      />
                      <Field
                        label="Base Location"
                        value={profile.baseLocation}
                        onChange={(v) =>
                          setProfile({ ...profile, baseLocation: v })
                        }
                      />
                      <Field
                        label="Travel Availability"
                        value={profile.travelReady}
                        onChange={(v) =>
                          setProfile({ ...profile, travelReady: v })
                        }
                      />
                      <div className="sm:col-span-2">
                        <Field
                          label="Technical Telemetry Line"
                          value={profile.telemetryLine}
                          onChange={(v) =>
                            setProfile({ ...profile, telemetryLine: v })
                          }
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <TextArea
                          label="Hero Subheadline (short intro)"
                          rows={2}
                          value={profile.heroSubheadline}
                          onChange={(v) =>
                            setProfile({ ...profile, heroSubheadline: v })
                          }
                        />
                      </div>
                    </div>
                  )}

                  {profileSub === "media" && (
                    <div className="space-y-6">
                      {/* Portrait */}
                      <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center rounded-lg border border-white/[0.07] bg-[#0a0b0e] p-5">
                        <img
                          src={profile.portraitUrl || "/images/IMG_8581.PNG"}
                          alt="Portrait preview"
                          className="h-20 w-20 rounded-full object-cover object-top border border-[#c8a96b]/50 shrink-0"
                        />
                        <div className="flex-1 w-full space-y-3">
                          <Field
                            label="Portrait Image URL"
                            value={profile.portraitUrl}
                            onChange={(v) =>
                              setProfile({ ...profile, portraitUrl: v })
                            }
                            placeholder="https://res.cloudinary.com/..."
                          />
                          <label className="inline-flex items-center gap-2 rounded-lg border border-[#c8a96b]/45 bg-[#c8a96b]/10 px-4 py-2 text-xs font-medium text-[#e0c790] hover:bg-[#c8a96b] hover:text-[#090a0c] transition cursor-pointer">
                            <Upload className="h-3.5 w-3.5" />
                            Upload Portrait (Cloudinary)
                            <input
                              type="file"
                              accept="image/*"
                              disabled={uploading}
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f)
                                  handleUpload(
                                    f,
                                    "image",
                                    "nithish-dop/portraits",
                                    (url) =>
                                      setProfile((p) => ({
                                        ...p,
                                        portraitUrl: url,
                                      }))
                                  );
                              }}
                            />
                          </label>
                        </div>
                      </div>

                      {/* Showreel */}
                      <div className="space-y-4 rounded-lg border border-white/[0.07] bg-[#0a0b0e] p-5">
                        <div className="grid gap-4 sm:grid-cols-3">
                          <div className="sm:col-span-2">
                            <Field
                              label="Showreel URL (Cloudinary / YouTube / Vimeo)"
                              value={profile.reelUrl}
                              onChange={(v) =>
                                setProfile({ ...profile, reelUrl: v })
                              }
                              placeholder="https://..."
                            />
                          </div>
                          <div className="flex items-end">
                            <label className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-[#c8a96b]/45 bg-[#c8a96b]/10 px-4 py-2.5 text-xs font-medium text-[#e0c790] hover:bg-[#c8a96b] hover:text-[#090a0c] transition cursor-pointer">
                              <Video className="h-3.5 w-3.5" />
                              Upload Reel Video
                              <input
                                type="file"
                                accept="video/*"
                                disabled={uploading}
                                className="hidden"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f)
                                    handleUpload(
                                      f,
                                      "video",
                                      "nithish-dop/reels",
                                      (url) =>
                                        setProfile((p) => ({
                                          ...p,
                                          reelUrl: url,
                                        }))
                                    );
                                }}
                              />
                            </label>
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field
                            label="Reel Year (e.g. 2026)"
                            value={profile.reelYear}
                            onChange={(v) =>
                              setProfile({ ...profile, reelYear: v })
                            }
                          />
                          <Field
                            label="Reel Duration (e.g. 02:14)"
                            value={profile.reelRuntime}
                            onChange={(v) =>
                              setProfile({ ...profile, reelRuntime: v })
                            }
                          />
                        </div>

                        {profile.reelUrl && isDirectVideoUrl(profile.reelUrl) && (
                          <video
                            src={profile.reelUrl}
                            controls
                            className="mt-2 max-h-56 w-full rounded-lg bg-black"
                          />
                        )}
                      </div>
                    </div>
                  )}

                  {profileSub === "bio" && (
                    <div className="space-y-5">
                      <TextArea
                        label="Visual Philosophy (Quote)"
                        rows={3}
                        value={profile.visualPhilosophy}
                        onChange={(v) =>
                          setProfile({ ...profile, visualPhilosophy: v })
                        }
                      />
                      <TextArea
                        label="About Biography"
                        rows={6}
                        value={profile.bio}
                        onChange={(v) => setProfile({ ...profile, bio: v })}
                      />
                    </div>
                  )}

                  {profileSub === "contact" && (
                    <div className="space-y-5">
                      <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                          label="Public Email"
                          value={profile.email}
                          onChange={(v) => setProfile({ ...profile, email: v })}
                        />
                        <div>
                          <Field
                            label="Phone / WhatsApp Number"
                            value={profile.phone}
                            onChange={(v) =>
                              setProfile({ ...profile, phone: v })
                            }
                            placeholder="+91 98765 43210"
                          />
                          {whatsappPreview && (
                            <p className="mt-1.5 text-[11px] text-emerald-400 flex items-center gap-1">
                              <MessageCircle className="h-3 w-3" /> WhatsApp
                              button auto-links to wa.me/{whatsappPreview}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="border-t border-white/[0.07] pt-5 grid gap-4 sm:grid-cols-2">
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
                          label="Behance URL"
                          value={profile.socials.behance}
                          onChange={(v) =>
                            setProfile({
                              ...profile,
                              socials: { ...profile.socials, behance: v },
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
                      </div>
                    </div>
                  )}
                </div>
              </form>
            )}

            {/* ================ PROJECTS (WORK) ================ */}
            {tab === "works" && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-semibold">
                      Projects ({works.length})
                    </h1>
                    <p className="text-sm text-[#8d9098]">
                      Add films, commercials, music videos &amp; upload clips.
                    </p>
                  </div>
                  <button
                    onClick={openNewWork}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#c8a96b] px-4 py-2.5 text-xs font-semibold text-[#090a0c] hover:bg-[#e0c790] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" /> Add Project
                  </button>
                </div>

                {/* Search & Category Filter */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6d7078]" />
                    <input
                      type="text"
                      value={workSearch}
                      onChange={(e) => setWorkSearch(e.target.value)}
                      placeholder="Search by title, camera, or client…"
                      className="w-full rounded-lg border border-white/10 bg-[#101114] pl-10 pr-4 py-2.5 text-sm text-[#f2f0ec] placeholder-[#6d7078] outline-none focus:border-[#c8a96b]"
                    />
                  </div>
                  <CustomSelect
                    className="sm:w-52"
                    value={workFilter}
                    onChange={setWorkFilter}
                    options={[
                      { value: "All", label: "All Categories" },
                      ...SHOOT_CATEGORIES.map((c) => ({ value: c, label: c })),
                    ]}
                  />
                </div>

                {filteredWorks.length === 0 ? (
                  <div className="rounded-xl border border-white/[0.08] bg-[#101114] p-12 text-center text-sm text-[#8d9098]">
                    No projects found. Click <strong>Add Project</strong> to
                    create your first entry.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredWorks.map((w, idx) => (
                      <div
                        key={w.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#101114] p-4 transition hover:border-white/20"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#090a0c] flex items-center justify-center">
                            {w.stillUrl ? (
                              <img
                                src={w.stillUrl}
                                alt={w.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Film className="h-5 w-5 text-[#c8a96b]/50" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[11px] font-medium text-[#c8a96b]">
                              {w.category} · {w.year}
                            </p>
                            <h3 className="text-base font-semibold text-[#f2f0ec] truncate">
                              {w.title}
                            </h3>
                            <p className="text-xs text-[#8d9098] truncate">
                              {w.camera || "No camera set"}
                              {w.videoUrl ? " · Video attached" : ""}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <IconBtn
                            disabled={idx === 0 || workFilter !== "All"}
                            onClick={() => moveRow(works, idx, -1, "dop_works")}
                            title="Move up"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </IconBtn>
                          <IconBtn
                            disabled={
                              idx === works.length - 1 || workFilter !== "All"
                            }
                            onClick={() => moveRow(works, idx, 1, "dop_works")}
                            title="Move down"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </IconBtn>
                          <button
                            onClick={() => {
                              setEditingWork({ ...w });
                              setCreditsText(
                                (w.credits || [])
                                  .map((c) => `${c.role}: ${c.name}`)
                                  .join("\n")
                              );
                            }}
                            className="rounded-lg border border-white/12 px-3.5 py-2 text-xs font-medium text-[#f2f0ec] hover:border-[#c8a96b] hover:text-[#c8a96b] cursor-pointer"
                          >
                            Edit
                          </button>
                          <IconBtn
                            danger
                            onClick={() =>
                              setConfirmState({
                                title: "Delete Project",
                                message: `Permanently delete "${w.title}" from Firestore? This cannot be undone.`,
                                confirmLabel: "Delete Project",
                                danger: true,
                                onConfirm: async () => {
                                  await removeDopWork(w.id);
                                  showToast("success", "Project deleted.");
                                  await loadAll();
                                },
                              })
                            }
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </IconBtn>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ================ SERVICES & FLOW ================ */}
            {tab === "content" && (
              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-semibold">
                      Services &amp; Flow
                    </h1>
                    <p className="text-sm text-[#8d9098]">
                      Edit your Capabilities accordion, Process timeline, and
                      opening ticker.
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#c8a96b] px-5 py-2.5 text-xs font-semibold text-[#090a0c] hover:bg-[#e0c790] cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {saving ? "Saving…" : "Save Changes"}
                  </button>
                </div>

                <SubTabBar
                  value={contentSub}
                  onChange={setContentSub}
                  options={[
                    { id: "services", label: `What I Do (${profile.services?.length || 0})` },
                    { id: "process", label: `Process Timeline (${profile.processSteps?.length || 0})` },
                    { id: "marquee", label: "Hero Marquee" },
                  ]}
                />

                {contentSub === "services" && (
                  <div className="space-y-3">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          const nextIdx = profile.services?.length || 0;
                          setProfile({
                            ...profile,
                            services: [
                              ...(profile.services || []),
                              {
                                num: String(nextIdx + 1).padStart(2, "0"),
                                title: "New Service",
                                tag: "Craft",
                                desc: "",
                                deliverables: [],
                              },
                            ],
                          });
                          setExpandedServiceIdx(nextIdx);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#c8a96b]/45 px-3.5 py-2 text-xs font-medium text-[#e0c790] hover:bg-[#c8a96b]/10 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Service
                      </button>
                    </div>

                    {(profile.services || []).map((svc, idx) => {
                      const open = expandedServiceIdx === idx;
                      return (
                        <div
                          key={idx}
                          className="rounded-xl border border-white/[0.08] bg-[#101114] overflow-hidden"
                        >
                          <div
                            onClick={() =>
                              setExpandedServiceIdx(open ? null : idx)
                            }
                            className="flex items-center justify-between gap-4 p-4 cursor-pointer hover:bg-white/[0.02]"
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-xs font-semibold text-[#c8a96b]">
                                {svc.num}
                              </span>
                              <span className="text-sm font-medium">
                                {svc.title || "Untitled"}
                              </span>
                              <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[10px] text-[#9ca0a8]">
                                {svc.tag}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <IconBtn
                                danger
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setProfile({
                                    ...profile,
                                    services: profile.services.filter(
                                      (_, i) => i !== idx
                                    ),
                                  });
                                }}
                                title="Delete service"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </IconBtn>
                              <ChevronDown
                                className={`h-4 w-4 text-[#8d9098] transition-transform ${
                                  open ? "rotate-180" : ""
                                }`}
                              />
                            </div>
                          </div>

                          {open && (
                            <div className="border-t border-white/[0.07] p-5 space-y-4 bg-[#0b0c0f]">
                              <div className="grid gap-4 sm:grid-cols-3">
                                <Field
                                  label="Number"
                                  value={svc.num}
                                  onChange={(v) => {
                                    const next = [...profile.services];
                                    next[idx] = { ...svc, num: v };
                                    setProfile({ ...profile, services: next });
                                  }}
                                />
                                <Field
                                  label="Title"
                                  value={svc.title}
                                  onChange={(v) => {
                                    const next = [...profile.services];
                                    next[idx] = { ...svc, title: v };
                                    setProfile({ ...profile, services: next });
                                  }}
                                />
                                <Field
                                  label="Tag (e.g. On Set)"
                                  value={svc.tag}
                                  onChange={(v) => {
                                    const next = [...profile.services];
                                    next[idx] = { ...svc, tag: v };
                                    setProfile({ ...profile, services: next });
                                  }}
                                />
                              </div>
                              <TextArea
                                label="Description"
                                rows={2}
                                value={svc.desc}
                                onChange={(v) => {
                                  const next = [...profile.services];
                                  next[idx] = { ...svc, desc: v };
                                  setProfile({ ...profile, services: next });
                                }}
                              />
                              <Field
                                label="Deliverables (comma-separated)"
                                value={(svc.deliverables || []).join(", ")}
                                onChange={(v) => {
                                  const next = [...profile.services];
                                  next[idx] = {
                                    ...svc,
                                    deliverables: v
                                      .split(",")
                                      .map((s) => s.trim())
                                      .filter(Boolean),
                                  };
                                  setProfile({ ...profile, services: next });
                                }}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {contentSub === "process" && (
                  <div className="space-y-3">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          const nextIdx = profile.processSteps?.length || 0;
                          setProfile({
                            ...profile,
                            processSteps: [
                              ...(profile.processSteps || []),
                              {
                                step: String(nextIdx + 1).padStart(2, "0"),
                                title: "New Stage",
                                desc: "",
                              },
                            ],
                          });
                          setExpandedProcessIdx(nextIdx);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#c8a96b]/45 px-3.5 py-2 text-xs font-medium text-[#e0c790] hover:bg-[#c8a96b]/10 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Stage
                      </button>
                    </div>

                    {(profile.processSteps || []).map((st, idx) => {
                      const open = expandedProcessIdx === idx;
                      return (
                        <div
                          key={idx}
                          className="rounded-xl border border-white/[0.08] bg-[#101114] overflow-hidden"
                        >
                          <div
                            onClick={() =>
                              setExpandedProcessIdx(open ? null : idx)
                            }
                            className="flex items-center justify-between gap-4 p-4 cursor-pointer hover:bg-white/[0.02]"
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-xs font-semibold text-[#c8a96b]">
                                {st.step}
                              </span>
                              <span className="text-sm font-medium">
                                {st.title || "Untitled Stage"}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <IconBtn
                                danger
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setProfile({
                                    ...profile,
                                    processSteps: profile.processSteps.filter(
                                      (_, i) => i !== idx
                                    ),
                                  });
                                }}
                                title="Delete stage"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </IconBtn>
                              <ChevronDown
                                className={`h-4 w-4 text-[#8d9098] transition-transform ${
                                  open ? "rotate-180" : ""
                                }`}
                              />
                            </div>
                          </div>

                          {open && (
                            <div className="border-t border-white/[0.07] p-5 space-y-4 bg-[#0b0c0f]">
                              <div className="grid gap-4 sm:grid-cols-3">
                                <Field
                                  label="Stage #"
                                  value={st.step}
                                  onChange={(v) => {
                                    const next = [...profile.processSteps];
                                    next[idx] = { ...st, step: v };
                                    setProfile({
                                      ...profile,
                                      processSteps: next,
                                    });
                                  }}
                                />
                                <div className="sm:col-span-2">
                                  <Field
                                    label="Stage Title"
                                    value={st.title}
                                    onChange={(v) => {
                                      const next = [...profile.processSteps];
                                      next[idx] = { ...st, title: v };
                                      setProfile({
                                        ...profile,
                                        processSteps: next,
                                      });
                                    }}
                                  />
                                </div>
                              </div>
                              <TextArea
                                label="Description"
                                rows={2}
                                value={st.desc}
                                onChange={(v) => {
                                  const next = [...profile.processSteps];
                                  next[idx] = { ...st, desc: v };
                                  setProfile({
                                    ...profile,
                                    processSteps: next,
                                  });
                                }}
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {contentSub === "marquee" && (
                  <div className="rounded-xl border border-white/[0.08] bg-[#101114] p-6 space-y-3">
                    <TextArea
                      label="Scrolling Marquee Keywords (one per line)"
                      rows={7}
                      value={(profile.craftTicker || []).join("\n")}
                      onChange={(v) =>
                        setProfile({
                          ...profile,
                          craftTicker: v
                            .split("\n")
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </div>
                )}
              </form>
            )}

            {/* ================ CAMERA KIT ================ */}
            {tab === "gear" && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-semibold">
                      Camera Kit ({gear.length})
                    </h1>
                    <p className="text-sm text-[#8d9098]">
                      Wireframe blueprint schematics update automatically by
                      category.
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      setEditingGear({
                        id: `new-${Date.now()}`,
                        category: "Cameras",
                        name: "",
                        specs: "",
                        owned: true,
                        order: gear.length,
                      })
                    }
                    className="inline-flex items-center gap-2 rounded-lg bg-[#c8a96b] px-4 py-2.5 text-xs font-semibold text-[#090a0c] hover:bg-[#e0c790] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" /> Add Equipment
                  </button>
                </div>

                {/* Filter Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {["All", ...GEAR_CATEGORIES].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setGearFilter(cat)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                        gearFilter === cat
                          ? "bg-[#c8a96b] text-[#090a0c]"
                          : "border border-white/10 text-[#9ca0a8] hover:text-[#f2f0ec]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {filteredGear.length === 0 ? (
                  <div className="rounded-xl border border-white/[0.08] bg-[#101114] p-12 text-center text-sm text-[#8d9098]">
                    No gear items yet. Click <strong>Add Equipment</strong> to
                    build your kit.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredGear.map((g, idx) => (
                      <div
                        key={g.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#101114] p-4"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-[#c8a96b]">
                            {g.category}
                          </p>
                          <h3 className="text-base font-semibold text-[#f2f0ec]">
                            {g.name}
                          </h3>
                          <p className="text-xs text-[#8d9098] truncate">
                            {g.specs}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            onClick={() => toggleGearOwned(g)}
                            className={`rounded-full px-3 py-1 text-[11px] font-medium transition cursor-pointer ${
                              g.owned
                                ? "border border-[#c8a96b]/45 bg-[#c8a96b]/15 text-[#e0c790]"
                                : "border border-white/15 bg-white/[0.04] text-[#9ca0a8]"
                            }`}
                            title="Click to toggle Owned / Rental"
                          >
                            {g.owned ? "Owned" : "Rental"}
                          </button>
                          <IconBtn
                            disabled={idx === 0 || gearFilter !== "All"}
                            onClick={() => moveRow(gear, idx, -1, "dop_gear")}
                            title="Move up"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </IconBtn>
                          <IconBtn
                            disabled={
                              idx === gear.length - 1 || gearFilter !== "All"
                            }
                            onClick={() => moveRow(gear, idx, 1, "dop_gear")}
                            title="Move down"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </IconBtn>
                          <button
                            onClick={() => setEditingGear({ ...g })}
                            className="rounded-lg border border-white/12 px-3.5 py-2 text-xs font-medium hover:border-[#c8a96b] hover:text-[#c8a96b] cursor-pointer"
                          >
                            Edit
                          </button>
                          <IconBtn
                            danger
                            onClick={() =>
                              setConfirmState({
                                title: "Delete Equipment",
                                message: `Remove "${g.name}" from Firestore? This cannot be undone.`,
                                confirmLabel: "Delete",
                                danger: true,
                                onConfirm: async () => {
                                  await removeGearItem(g.id);
                                  showToast("success", "Equipment deleted.");
                                  await loadAll();
                                },
                              })
                            }
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </IconBtn>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ================ BOOKINGS ================ */}
            {tab === "inquiries" && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-semibold">
                      Bookings ({inquiries.length})
                    </h1>
                    <p className="text-sm text-[#8d9098]">
                      Client shoot requests submitted via your portfolio.
                    </p>
                  </div>
                  <div className="flex gap-1.5 rounded-lg border border-white/10 bg-[#101114] p-1">
                    <button
                      onClick={() => setInquiryFilter("all")}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                        inquiryFilter === "all"
                          ? "bg-[#c8a96b] text-[#090a0c]"
                          : "text-[#9ca0a8]"
                      }`}
                    >
                      All ({inquiries.length})
                    </button>
                    <button
                      onClick={() => setInquiryFilter("unread")}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                        inquiryFilter === "unread"
                          ? "bg-[#c8a96b] text-[#090a0c]"
                          : "text-[#9ca0a8]"
                      }`}
                    >
                      Unread ({unread})
                    </button>
                  </div>
                </div>

                {filteredInquiries.length === 0 ? (
                  <div className="rounded-xl border border-white/[0.08] bg-[#101114] p-12 text-center text-sm text-[#8d9098]">
                    No {inquiryFilter === "unread" ? "unread " : ""}bookings yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredInquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className={`rounded-xl border p-5 space-y-3 ${
                          inq.read
                            ? "border-white/[0.08] bg-[#101114]"
                            : "border-[#c8a96b]/40 bg-[#141310]"
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <h3 className="text-base font-semibold flex items-center gap-2">
                              {!inq.read && (
                                <span className="h-2 w-2 rounded-full bg-[#c8a96b]" />
                              )}
                              {inq.shootType} — {inq.name}
                            </h3>
                            <p className="text-xs text-[#8d9098] mt-1">
                              {inq.email}
                              {inq.productionHouse
                                ? ` · ${inq.productionHouse}`
                                : ""}
                              {inq.shootDates ? ` · ${inq.shootDates}` : ""} ·{" "}
                              {formatShortDate(inq.createdAt)}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={`mailto:${inq.email}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#c8a96b]/40 px-3 py-1.5 text-xs font-medium text-[#e0c790] hover:bg-[#c8a96b] hover:text-[#090a0c]"
                            >
                              <Mail className="h-3.5 w-3.5" /> Reply
                            </a>
                            <button
                              onClick={async () => {
                                await markDopInquiryRead(inq.id, !inq.read);
                                await loadAll();
                              }}
                              className="rounded-lg border border-white/12 px-3 py-1.5 text-xs text-[#9ca0a8] hover:text-[#f2f0ec] cursor-pointer"
                            >
                              {inq.read ? "Mark Unread" : "Mark Read"}
                            </button>
                            <IconBtn
                              danger
                              onClick={() =>
                                setConfirmState({
                                  title: "Delete Booking",
                                  message: `Permanently delete the booking inquiry from ${inq.name}?`,
                                  confirmLabel: "Delete",
                                  danger: true,
                                  onConfirm: async () => {
                                    await removeDopInquiry(inq.id);
                                    showToast("success", "Booking deleted.");
                                    await loadAll();
                                  },
                                })
                              }
                              title="Delete"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </IconBtn>
                          </div>
                        </div>
                        <p className="text-sm leading-relaxed text-[#d8dadf] whitespace-pre-wrap">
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

      {/* ================ WORK MODAL ================ */}
      {editingWork && (
        <Modal
          title={
            editingWork.id.startsWith("new-") ? "Add Project" : "Edit Project"
          }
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
              <Select
                label="Category"
                value={editingWork.category}
                options={SHOOT_CATEGORIES}
                onChange={(v) =>
                  setEditingWork({
                    ...editingWork,
                    category: v as ShootCategory,
                  })
                }
              />
              <Field
                label="Camera Body"
                value={editingWork.camera}
                onChange={(v) => setEditingWork({ ...editingWork, camera: v })}
              />
              <Field
                label="Lenses / Optics"
                value={editingWork.lenses}
                onChange={(v) => setEditingWork({ ...editingWork, lenses: v })}
              />
              <Field
                label="Aspect Ratio"
                value={editingWork.aspectRatio}
                onChange={(v) =>
                  setEditingWork({ ...editingWork, aspectRatio: v })
                }
              />
              <Field
                label="FPS & Shutter"
                value={editingWork.fpsAndShutter}
                onChange={(v) =>
                  setEditingWork({ ...editingWork, fpsAndShutter: v })
                }
              />
              <Field
                label="Color Pipeline / LUT"
                value={editingWork.colorPipeline}
                onChange={(v) =>
                  setEditingWork({ ...editingWork, colorPipeline: v })
                }
              />
              <Field
                label="Director / Client"
                value={editingWork.director}
                onChange={(v) =>
                  setEditingWork({ ...editingWork, director: v })
                }
              />
              <Field
                label="Year"
                value={editingWork.year}
                onChange={(v) => setEditingWork({ ...editingWork, year: v })}
              />
              <Field
                label="Runtime"
                value={editingWork.runtime}
                onChange={(v) => setEditingWork({ ...editingWork, runtime: v })}
              />
            </div>

            {/* Cloudinary Media Uploads */}
            <div className="rounded-lg border border-white/[0.08] bg-[#0a0b0e] p-4 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
                <div className="flex-1">
                  <Field
                    label="Frame Still Image URL"
                    value={editingWork.stillUrl}
                    onChange={(v) =>
                      setEditingWork({ ...editingWork, stillUrl: v })
                    }
                  />
                </div>
                <label className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-xs font-medium hover:border-[#c8a96b] hover:text-[#c8a96b] cursor-pointer whitespace-nowrap">
                  <Upload className="h-3.5 w-3.5" /> Upload Still
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploading}
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f)
                        handleUpload(f, "image", "nithish-dop/stills", (url) =>
                          setEditingWork((w) =>
                            w ? { ...w, stillUrl: url } : w
                          )
                        );
                    }}
                  />
                </label>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
                <div className="flex-1">
                  <Field
                    label="Video / Clip URL (Cloudinary / YouTube / Vimeo)"
                    value={editingWork.videoUrl}
                    onChange={(v) =>
                      setEditingWork({ ...editingWork, videoUrl: v })
                    }
                  />
                </div>
                <label className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#c8a96b]/45 bg-[#c8a96b]/10 px-4 py-2.5 text-xs font-medium text-[#e0c790] hover:bg-[#c8a96b] hover:text-[#090a0c] cursor-pointer whitespace-nowrap">
                  <Video className="h-3.5 w-3.5" /> Upload Video
                  <input
                    type="file"
                    accept="video/*"
                    disabled={uploading}
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f)
                        handleUpload(f, "video", "nithish-dop/videos", (url) =>
                          setEditingWork((w) =>
                            w ? { ...w, videoUrl: url } : w
                          )
                        );
                    }}
                  />
                </label>
              </div>
            </div>

            <TextArea
              label="Visual Summary / Logline"
              value={editingWork.logline}
              onChange={(v) => setEditingWork({ ...editingWork, logline: v })}
            />
            <TextArea
              label="Lighting & Editing Notes"
              value={editingWork.lightingNotes}
              onChange={(v) =>
                setEditingWork({ ...editingWork, lightingNotes: v })
              }
            />
            <TextArea
              label="Credits (Role: Name, one per line)"
              rows={3}
              value={creditsText}
              onChange={setCreditsText}
            />

            <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setEditingWork(null)}
                className="rounded-lg border border-white/15 px-5 py-2.5 text-xs font-medium text-[#9ca0a8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#c8a96b] px-6 py-2.5 text-xs font-semibold text-[#090a0c] cursor-pointer"
              >
                {saving ? "Saving…" : "Save Project"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ================ GEAR MODAL ================ */}
      {editingGear && (
        <Modal
          title={
            editingGear.id.startsWith("new-") ? "Add Equipment" : "Edit Equipment"
          }
          onClose={() => setEditingGear(null)}
        >
          <form onSubmit={handleSaveGear} className="space-y-4">
            <Select
              label="Category"
              value={editingGear.category}
              options={GEAR_CATEGORIES}
              onChange={(v) =>
                setEditingGear({ ...editingGear, category: v as GearCategory })
              }
            />
            <Field
              label="Equipment Name *"
              required
              value={editingGear.name}
              onChange={(v) => setEditingGear({ ...editingGear, name: v })}
            />
            <TextArea
              label="Specs (separate with · to show as chips)"
              value={editingGear.specs}
              onChange={(v) => setEditingGear({ ...editingGear, specs: v })}
            />
            <ToggleSwitch
              checked={editingGear.owned}
              onChange={(checked) =>
                setEditingGear({ ...editingGear, owned: checked })
              }
              label="Owner-Operator Owned Kit"
              description="Toggle off if this is a production rental item."
            />
            <div className="flex justify-end gap-3 pt-4 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setEditingGear(null)}
                className="rounded-lg border border-white/15 px-5 py-2.5 text-xs font-medium text-[#9ca0a8] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#c8a96b] px-6 py-2.5 text-xs font-semibold text-[#090a0c] cursor-pointer"
              >
                {saving ? "Saving…" : "Save Equipment"}
              </button>
            </div>
          </form>
        </Modal>
      )}
      <ConfirmModal
        state={confirmState}
        onClose={() => setConfirmState(null)}
      />
    </div>
  );
}

/* ---------- Reusable Clean UI Primitives ---------- */

function StatusPill({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium ${
        ok
          ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
          : "border-[#c8a96b]/35 bg-[#c8a96b]/10 text-[#e0c790]"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          ok ? "bg-emerald-400" : "bg-[#c8a96b]"
        }`}
      />
      {label}
    </span>
  );
}

function StatCard({
  label,
  value,
  accent,
  onClick,
}: {
  label: string;
  value: number;
  accent?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-xl border p-5 text-left transition hover:-translate-y-0.5 cursor-pointer ${
        accent
          ? "border-[#c8a96b]/45 bg-[#c8a96b]/[0.07]"
          : "border-white/[0.08] bg-[#101114] hover:border-white/20"
      }`}
    >
      <p className="text-xs font-medium text-[#8d9098]">{label}</p>
      <p
        className={`mt-2 text-3xl font-semibold ${
          accent ? "text-[#e0c790]" : "text-[#f2f0ec]"
        }`}
      >
        {value}
      </p>
    </button>
  );
}

function QuickBtn({
  icon,
  label,
  desc,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  desc: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-start gap-2 rounded-lg border border-white/[0.08] bg-[#0a0b0e] p-4 text-left transition hover:border-[#c8a96b]/50 hover:bg-[#141417] cursor-pointer"
    >
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#c8a96b]/15 text-[#e0c790]">
        {icon}
      </span>
      <div>
        <p className="text-xs font-semibold text-[#f2f0ec]">{label}</p>
        <p className="text-[11px] text-[#6d7078]">{desc}</p>
      </div>
    </button>
  );
}

function SubTabBar<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (val: T) => void;
  options: { id: T; label: string }[];
}) {
  return (
    <div className="flex flex-wrap gap-1.5 rounded-lg border border-white/[0.08] bg-[#0d0e11] p-1 w-fit max-w-full">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className={`rounded-md px-3.5 py-2 text-xs font-medium transition cursor-pointer whitespace-nowrap ${
            value === opt.id
              ? "bg-[#c8a96b] text-[#090a0c]"
              : "text-[#9ca0a8] hover:text-[#f2f0ec]"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  disabled,
  danger,
  title,
}: {
  children: React.ReactNode;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  danger?: boolean;
  title?: string;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      title={title}
      className={`rounded-lg border p-2 transition disabled:opacity-30 cursor-pointer ${
        danger
          ? "border-white/10 text-[#9ca0a8] hover:border-red-500/40 hover:text-red-300"
          : "border-white/10 text-[#9ca0a8] hover:border-white/25 hover:text-[#f2f0ec]"
      }`}
    >
      {children}
    </button>
  );
}

function Modal({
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl border border-white/12 bg-[#101114] p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 mb-6">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#9ca0a8] hover:bg-white/10 hover:text-[#f2f0ec] cursor-pointer"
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
  required = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#b5b8c0] mb-1.5">
        {label}
      </label>
      <input
        type="text"
        required={required}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-white/10 bg-[#090a0c] px-3.5 py-2.5 text-sm text-[#f2f0ec] placeholder-[#585b63] outline-none transition focus:border-[#c8a96b]"
      />
    </div>
  );
}

function TextArea({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#b5b8c0] mb-1.5">
        {label}
      </label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-white/10 bg-[#090a0c] px-3.5 py-2.5 text-sm text-[#f2f0ec] outline-none transition focus:border-[#c8a96b] resize-y"
      />
    </div>
  );
}

function Select({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#b5b8c0] mb-1.5">
        {label}
      </label>
      <CustomSelect value={value} options={options} onChange={onChange} />
    </div>
  );
}
