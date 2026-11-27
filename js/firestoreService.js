import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import { MAX_MENU_ITEMS } from './config.js';
import { db, handleFirestoreError, OperationType } from './firebase.js';
import { isValidSlug } from './validation.js';

function mapRestaurantDoc(slug, data) {
  const contact = (data && data.contact) || {};
  return {
    slug,
    ownerUid: String(data.ownerUid || ''),
    name: String(data.name || ''),
    description: String(data.description || ''),
    city: String(data.city || ''),
    currency: data.currency || 'IQD',
    logo: String(data.logo || ''),
    contact: {
      phone: String(contact.phone || ''),
      instagram: String(contact.instagram || ''),
      telegram: String(contact.telegram || ''),
      facebook: String(contact.facebook || ''),
      tiktok: String(contact.tiktok || ''),
    },
    published: Boolean(data.published),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

function mapMenuItemDoc(id, data) {
  return {
    id,
    name: String(data.name || ''),
    category: String(data.category || ''),
    price: Number(data.price || 0),
    description: String(data.description || ''),
    available: Boolean(data.available),
    image: String(data.image || ''),
    sortOrder: Number(data.sortOrder || 0),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

function sortItemsClient(items) {
  return [...items].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    const aTime = a.createdAt && typeof a.createdAt.toMillis === 'function' ? a.createdAt.toMillis() : 0;
    const bTime = b.createdAt && typeof b.createdAt.toMillis === 'function' ? b.createdAt.toMillis() : 0;
    return aTime - bTime;
  });
}

export async function checkSlugAvailability(slug, currentUid) {
  if (!isValidSlug(slug)) return 'invalid';

  try {
    const snap = await getDoc(doc(db, 'restaurants', slug));
    if (!snap.exists()) {
      return 'available';
    }
    const data = snap.data();
    if (currentUid && data && data.ownerUid === currentUid) {
      return 'owned';
    }
    return 'taken';
  } catch (err) {
    const code = (err && err.code) || '';
    if (code === 'permission-denied') {
      return 'taken';
    }
    throw err;
  }
}

export async function getOwnerRestaurant(uid) {
  const ownerPath = `owners/${uid}`;
  let ownerSnap;
  try {
    ownerSnap = await getDoc(doc(db, 'owners', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, ownerPath);
  }

  if (!ownerSnap.exists()) {
    return null;
  }

  const ownerData = ownerSnap.data();
  const slug = String((ownerData && ownerData.slug) || '');
  if (!slug) return null;

  const restPath = `restaurants/${slug}`;
  try {
    const restSnap = await getDoc(doc(db, 'restaurants', slug));
    if (!restSnap.exists()) return null;
    return mapRestaurantDoc(slug, restSnap.data() || {});
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, restPath);
  }
}

export async function createRestaurant(uid, values) {
  const batch = writeBatch(db);
  const ownerRef = doc(db, 'owners', uid);
  const restRef = doc(db, 'restaurants', values.slug);

  batch.set(ownerRef, {
    slug: values.slug,
    createdAt: serverTimestamp(),
  });

  batch.set(restRef, {
    ownerUid: uid,
    name: values.name,
    description: values.description,
    city: values.city,
    currency: values.currency,
    logo: values.logo,
    contact: values.contact,
    published: values.published,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `restaurants/${values.slug}`);
  }

  const created = await getOwnerRestaurant(uid);
  if (created) return created;

  return {
    slug: values.slug,
    ownerUid: uid,
    name: values.name,
    description: values.description,
    city: values.city,
    currency: values.currency,
    logo: values.logo,
    contact: values.contact,
    published: values.published,
  };
}

export async function updateRestaurant(slug, values) {
  const path = `restaurants/${slug}`;
  try {
    await updateDoc(doc(db, 'restaurants', slug), {
      name: values.name,
      description: values.description,
      city: values.city,
      currency: values.currency,
      logo: values.logo,
      contact: values.contact,
      published: values.published,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleRestaurantPublished(slug, published) {
  const path = `restaurants/${slug}`;
  try {
    await updateDoc(doc(db, 'restaurants', slug), {
      published,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function getPublicRestaurant(slug) {
  if (!isValidSlug(slug)) return null;
  try {
    const snap = await getDoc(doc(db, 'restaurants', slug));
    if (!snap.exists()) return null;
    const mapped = mapRestaurantDoc(slug, snap.data() || {});
    if (!mapped.published) return null;
    return mapped;
  } catch (err) {
    const code = (err && err.code) || '';
    if (code === 'permission-denied') {
      return null;
    }
    throw err;
  }
}

export async function getPublicMenuItems(slug) {
  if (!isValidSlug(slug)) return [];
  try {
    const q = query(
      collection(db, 'restaurants', slug, 'items'),
      orderBy('sortOrder', 'asc')
    );
    const snap = await getDocs(q);
    return sortItemsClient(
      snap.docs.map((d) => mapMenuItemDoc(d.id, d.data() || {}))
    );
  } catch (err) {
    const code = (err && err.code) || '';
    if (code === 'permission-denied') {
      return [];
    }
    throw err;
  }
}

export function subscribeOwnerMenuItems(slug, onData, onError) {
  const path = `restaurants/${slug}/items`;
  const q = query(
    collection(db, 'restaurants', slug, 'items'),
    orderBy('sortOrder', 'asc')
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = sortItemsClient(
        snap.docs.map((d) => mapMenuItemDoc(d.id, d.data() || {}))
      );
      onData(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError) onError(wrapped);
      }
    }
  );
}

export async function addMenuItem(slug, input, currentCount) {
  if (currentCount >= MAX_MENU_ITEMS) {
    throw new Error('MENU_LIMIT_REACHED');
  }
  const colRef = collection(db, 'restaurants', slug, 'items');
  const newDocRef = doc(colRef);
  const path = `restaurants/${slug}/items/${newDocRef.id}`;

  try {
    await setDoc(newDocRef, {
      name: input.name,
      category: input.category,
      price: input.price,
      description: input.description,
      available: input.available,
      image: input.image,
      sortOrder: input.sortOrder,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newDocRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateMenuItem(slug, itemId, input) {
  const path = `restaurants/${slug}/items/${itemId}`;
  try {
    await updateDoc(doc(db, 'restaurants', slug, 'items', itemId), {
      name: input.name,
      category: input.category,
      price: input.price,
      description: input.description,
      available: input.available,
      image: input.image,
      sortOrder: input.sortOrder,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleMenuItemAvailable(slug, itemId, available) {
  const path = `restaurants/${slug}/items/${itemId}`;
  try {
    await updateDoc(doc(db, 'restaurants', slug, 'items', itemId), {
      available,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMenuItem(slug, itemId) {
  const path = `restaurants/${slug}/items/${itemId}`;
  try {
    await deleteDoc(doc(db, 'restaurants', slug, 'items', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
