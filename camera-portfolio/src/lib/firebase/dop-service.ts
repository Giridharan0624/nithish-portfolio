import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { getFirebaseDb, getFirebaseStorage } from "./client";
import {
  SEED_DOP_GEAR,
  SEED_DOP_PROFILE,
  SEED_DOP_WORKS,
} from "@/lib/seed-data";
import type {
  DopInquiry,
  DopProfile,
  DopSnapshot,
  DopWork,
  GearItem,
} from "@/types/dop";

const PROFILE_PATH = ["dop_profile", "main"] as const;

export async function fetchDopSnapshot(): Promise<DopSnapshot> {
  const db = getFirebaseDb();
  if (!db) {
    return {
      profile: SEED_DOP_PROFILE,
      works: SEED_DOP_WORKS,
      gear: SEED_DOP_GEAR,
      source: "seed",
    };
  }

  try {
    const [profileSnap, worksSnap, gearSnap] = await Promise.all([
      getDoc(doc(db, PROFILE_PATH[0], PROFILE_PATH[1])),
      getDocs(query(collection(db, "dop_works"), orderBy("order", "asc"))),
      getDocs(query(collection(db, "dop_gear"), orderBy("order", "asc"))),
    ]);

    if (!profileSnap.exists() && worksSnap.empty && gearSnap.empty) {
      return {
        profile: SEED_DOP_PROFILE,
        works: SEED_DOP_WORKS,
        gear: SEED_DOP_GEAR,
        source: "seed",
      };
    }

    const rawProfile = profileSnap.exists()
      ? (profileSnap.data() as Partial<DopProfile>)
      : null;

    const profile: DopProfile = rawProfile
      ? {
          ...SEED_DOP_PROFILE,
          ...rawProfile,
          craftTicker:
            rawProfile.craftTicker && rawProfile.craftTicker.length > 0
              ? rawProfile.craftTicker
              : SEED_DOP_PROFILE.craftTicker,
          services:
            rawProfile.services && rawProfile.services.length > 0
              ? rawProfile.services
              : SEED_DOP_PROFILE.services,
          processSteps:
            rawProfile.processSteps && rawProfile.processSteps.length > 0
              ? rawProfile.processSteps
              : SEED_DOP_PROFILE.processSteps,
          socials: {
            ...SEED_DOP_PROFILE.socials,
            ...(rawProfile.socials ?? {}),
          },
        }
      : SEED_DOP_PROFILE;

    const works: DopWork[] = worksSnap.docs.map((d) => ({
      ...(d.data() as Omit<DopWork, "id">),
      id: d.id,
    }));

    const gear: GearItem[] = gearSnap.docs.map((d) => ({
      ...(d.data() as Omit<GearItem, "id">),
      id: d.id,
    }));

    return { profile, works, gear, source: "firestore" };
  } catch (err) {
    console.warn("Firestore read failed, using mock DOP data:", err);
    return {
      profile: SEED_DOP_PROFILE,
      works: SEED_DOP_WORKS,
      gear: SEED_DOP_GEAR,
      source: "seed",
    };
  }
}

export async function saveDopProfile(profile: DopProfile): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  await setDoc(
    doc(db, PROFILE_PATH[0], PROFILE_PATH[1]),
    { ...profile, updatedAt: new Date().toISOString() },
    { merge: true }
  );
}

export async function upsertDopWork(work: DopWork): Promise<string> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  const { id, ...payload } = work;
  const docId =
    id && !id.startsWith("new-") ? id : doc(collection(db, "dop_works")).id;
  await setDoc(doc(db, "dop_works", docId), payload, { merge: true });
  return docId;
}

export async function removeDopWork(id: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  await deleteDoc(doc(db, "dop_works", id));
}

export async function upsertGearItem(item: GearItem): Promise<string> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  const { id, ...payload } = item;
  const docId =
    id && !id.startsWith("new-") ? id : doc(collection(db, "dop_gear")).id;
  await setDoc(doc(db, "dop_gear", docId), payload, { merge: true });
  return docId;
}

export async function removeGearItem(id: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  await deleteDoc(doc(db, "dop_gear", id));
}

export async function reorderDopCollection(
  colName: "dop_works" | "dop_gear",
  items: { id: string; order: number }[]
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  const batch = writeBatch(db);
  for (const item of items) {
    batch.update(doc(db, colName, item.id), { order: item.order });
  }
  await batch.commit();
}

export async function submitDopInquiry(
  data: Omit<DopInquiry, "id" | "read" | "createdAt">
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error(
      "Firebase is not configured yet. Add your keys in .env.local or email directly."
    );
  }
  await addDoc(collection(db, "dop_inquiries"), {
    ...data,
    read: false,
    createdAt: new Date().toISOString(),
  });
}

export async function fetchDopInquiries(): Promise<DopInquiry[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  const snap = await getDocs(
    query(collection(db, "dop_inquiries"), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => ({
    ...(d.data() as Omit<DopInquiry, "id">),
    id: d.id,
  }));
}

export async function markDopInquiryRead(
  id: string,
  read: boolean
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  await updateDoc(doc(db, "dop_inquiries", id), { read });
}

export async function removeDopInquiry(id: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  await deleteDoc(doc(db, "dop_inquiries", id));
}

export async function seedDopStarterData(): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  const batch = writeBatch(db);

  batch.set(doc(db, PROFILE_PATH[0], PROFILE_PATH[1]), {
    ...SEED_DOP_PROFILE,
    updatedAt: new Date().toISOString(),
  });

  for (const w of SEED_DOP_WORKS) {
    const { id, ...data } = w;
    batch.set(doc(db, "dop_works", id), data);
  }

  for (const g of SEED_DOP_GEAR) {
    const { id, ...data } = g;
    batch.set(doc(db, "dop_gear", id), data);
  }

  await batch.commit();
}

export async function uploadDopImage(
  file: File,
  folder: "stills" | "portraits"
): Promise<string> {
  const storage = getFirebaseStorage();
  if (!storage) {
    throw new Error(
      "Firebase Storage is not configured. Paste an image URL instead."
    );
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storageRef = ref(storage, `dop/${folder}/${Date.now()}-${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}
