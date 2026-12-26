import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  orderBy,
  serverTimestamp,
  limit,
  startAfter,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { uploadImageToCloudinary } from "./imageService";
import { resolveAnimalImages } from "../utils/animalImages";
import { normalizeAnimalStatus, sortAnimalsByDate } from "../utils/animalStatus";

const COLLECTION_NAME = "animals";

export const animalService = {
  // El catálogo de la protectora es pequeño: buscamos en todas las fichas,
  // incluso las antiguas que no tengan fecha de creación.
  async getAll() {
    const snapshot = await getDocs(collection(db, COLLECTION_NAME));
    return sortAnimalsByDate(snapshot.docs.map((item) => ({ ...item.data(), id: item.id })));
  },

  async updateStatus(id, status) {
    const estado = normalizeAnimalStatus(status);
    await updateDoc(doc(db, COLLECTION_NAME, id), { estado });
  },
  /**
   * 🔥 PAGINADO: Obtiene animales de forma paginada
   */
  async getPaginated({ limitCount = 8, startAfterDoc = null }) {
    try {
      const q = startAfterDoc
        ? query(
            collection(db, COLLECTION_NAME),
            orderBy("fechaCreacion", "desc"),
            startAfter(startAfterDoc),
            limit(limitCount)
          )
        : query(
            collection(db, COLLECTION_NAME),
            orderBy("fechaCreacion", "desc"),
            limit(limitCount)
          );

      const snapshot = await getDocs(q);
      const lastVisible = snapshot.docs[snapshot.docs.length - 1];

      return {
        data: snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })),
        lastVisible,
      };
    } catch (error) {
      console.error("Error en getPaginated:", error);
      throw error;
    }
  },

  // Subimos todas las fotos antes de modificar el documento.
  async create(animalData, images, onPhotoResolved) {
    try {
      const imagenesURL = await resolveAnimalImages(images, uploadImageToCloudinary, onPhotoResolved);
      const docRef = await addDoc(collection(db, COLLECTION_NAME), {
        nombre: animalData.nombre,
        edad: animalData.edad,
        tamaño: animalData.tamaño,
        descripcion: animalData.descripcion,
        estado: normalizeAnimalStatus(animalData.estado),
        sexo: animalData.sexo || "",
        imagenURL: imagenesURL[0],
        imagenesURL,
        fechaCreacion: serverTimestamp(),
      });
      return docRef.id;
    } catch (error) {
      console.error("Error en animalService.create:", error);
      throw error;
    }
  },

  async update(id, animalData, images, onPhotoResolved) {
    try {
      const imagenesURL = await resolveAnimalImages(images, uploadImageToCloudinary, onPhotoResolved);
      const docRef = doc(db, COLLECTION_NAME, id);
      await updateDoc(docRef, {
        ...animalData,
        estado: normalizeAnimalStatus(animalData.estado),
        imagenURL: imagenesURL[0],
        imagenesURL,
      });
    } catch (error) {
      console.error("Error en animalService.update:", error);
      throw error;
    }
  },

  /**
   * 🔥 DELETE: Elimina el documento de Firestore
   */
  async delete(id) {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error("Error en animalService.delete:", error);
      throw error;
    }
  },
};