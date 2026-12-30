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
  SEED_AWARDS,
  SEED_PROFILE,
  SEED_SCREENPLAYS,
  SEED_WORKS,
} from "@/lib/seed-data";
import type {
  AwardItem,
  InquiryItem,
  PortfolioSnapshot,
  ProfileData,
  ScreenplayItem,
  WorkItem,
} from "@/types/portfolio";

const PROFILE_DOC_PATH = ["portfolio", "profile"] as const;

export async function fetchPortfolioSnapshot(): Promise<PortfolioSnapshot> {
  const db = getFirebaseDb();
  if (!db) {
    return {
      profile: SEED_PROFILE,
      works: SEED_WORKS,
      screenplays: SEED_SCREENPLAYS,
      awards: SEED_AWARDS,
      source: "seed",
    };
  }

  try {
    const [profileSnap, worksSnap, scriptsSnap, awardsSnap] = await Promise.all([
      getDoc(doc(db, PROFILE_DOC_PATH[0], PROFILE_DOC_PATH[1])),
      getDocs(query(collection(db, "works"), orderBy("order", "asc"))),
      getDocs(query(collection(db, "screenplays"), orderBy("order", "asc"))),
      getDocs(query(collection(db, "awards"), orderBy("order", "asc"))),
    ]);

    const hasAnyFirestoreData =
      profileSnap.exists() ||
      !worksSnap.empty ||
      !scriptsSnap.empty ||
      !awardsSnap.empty;

    if (!hasAnyFirestoreData) {
      return {
        profile: SEED_PROFILE,
        works: SEED_WORKS,
        screenplays: SEED_SCREENPLAYS,
        awards: SEED_AWARDS,
        source: "seed",
      };
    }

    const profile: ProfileData = profileSnap.exists()
      ? {
          ...SEED_PROFILE,
          ...(profileSnap.data() as Partial<ProfileData>),
          socials: {
            ...SEED_PROFILE.socials,
            ...((profileSnap.data() as Partial<ProfileData>)?.socials ?? {}),
          },
        }
      : SEED_PROFILE;

    const works: WorkItem[] = worksSnap.docs.map((d) => ({
      ...(d.data() as Omit<WorkItem, "id">),
      id: d.id,
    }));

    const screenplays: ScreenplayItem[] = scriptsSnap.docs.map((d) => ({
      ...(d.data() as Omit<ScreenplayItem, "id">),
      id: d.id,
    }));

    const awards: AwardItem[] = awardsSnap.docs.map((d) => ({
      ...(d.data() as Omit<AwardItem, "id">),
      id: d.id,
    }));

    return { profile, works, screenplays, awards, source: "firestore" };
  } catch (error) {
    console.warn("Firestore read failed, falling back to starter data:", error);
    return {
      profile: SEED_PROFILE,
      works: SEED_WORKS,
      screenplays: SEED_SCREENPLAYS,
      awards: SEED_AWARDS,
      source: "seed",
    };
  }
}

export async function saveProfile(profile: ProfileData): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  await setDoc(
    doc(db, PROFILE_DOC_PATH[0], PROFILE_DOC_PATH[1]),
    {
      ...profile,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
}

export async function upsertWork(work: WorkItem): Promise<string> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  const { id, ...payload } = work;
  const docId = id && !id.startsWith("new-") ? id : doc(collection(db, "works")).id;
  await setDoc(doc(db, "works", docId), payload, { merge: true });
  return docId;
}

export async function removeWork(id: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  await deleteDoc(doc(db, "works", id));
}

export async function reorderCollectionItems(
  colName: "works" | "screenplays" | "awards",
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

export async function upsertScreenplay(script: ScreenplayItem): Promise<string> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  const { id, ...payload } = script;
  const docId =
    id && !id.startsWith("new-") ? id : doc(collection(db, "screenplays")).id;
  await setDoc(doc(db, "screenplays", docId), payload, { merge: true });
  return docId;
}

export async function removeScreenplay(id: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  await deleteDoc(doc(db, "screenplays", id));
}

export async function upsertAward(award: AwardItem): Promise<string> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  const { id, ...payload } = award;
  const docId =
    id && !id.startsWith("new-") ? id : doc(collection(db, "awards")).id;
  await setDoc(doc(db, "awards", docId), payload, { merge: true });
  return docId;
}

export async function removeAward(id: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  await deleteDoc(doc(db, "awards", id));
}

export async function submitInquiry(
  data: Omit<InquiryItem, "id" | "read" | "createdAt">
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error(
      "Firebase is not configured yet. Please email directly or add your Firebase keys in .env.local."
    );
  }
  await addDoc(collection(db, "inquiries"), {
    ...data,
    read: false,
    createdAt: new Date().toISOString(),
  });
}

export async function fetchInquiries(): Promise<InquiryItem[]> {
  const db = getFirebaseDb();
  if (!db) return [];
  const snap = await getDocs(
    query(collection(db, "inquiries"), orderBy("createdAt", "desc"))
  );
  return snap.docs.map((d) => ({
    ...(d.data() as Omit<InquiryItem, "id">),
    id: d.id,
  }));
}

export async function markInquiryRead(id: string, read: boolean): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  await updateDoc(doc(db, "inquiries", id), { read });
}

export async function removeInquiry(id: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  await deleteDoc(doc(db, "inquiries", id));
}

export async function seedStarterData(): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured.");
  const batch = writeBatch(db);

  batch.set(doc(db, PROFILE_DOC_PATH[0], PROFILE_DOC_PATH[1]), {
    ...SEED_PROFILE,
    updatedAt: new Date().toISOString(),
  });

  for (const work of SEED_WORKS) {
    const { id, ...data } = work;
    batch.set(doc(db, "works", id), data);
  }

  for (const script of SEED_SCREENPLAYS) {
    const { id, ...data } = script;
    batch.set(doc(db, "screenplays", id), data);
  }

  for (const award of SEED_AWARDS) {
    const { id, ...data } = award;
    batch.set(doc(db, "awards", id), data);
  }

  await batch.commit();
}

export async function uploadPortfolioImage(
  file: File,
  folder: "posters" | "portraits"
): Promise<string> {
  const storage = getFirebaseStorage();
  if (!storage) {
    throw new Error(
      "Firebase Storage is not configured. You can paste an image URL instead."
    );
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storageRef = ref(storage, `portfolio/${folder}/${Date.now()}-${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}
