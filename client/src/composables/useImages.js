import { ref } from 'vue';
import { getImages, deleteImage } from '../services/imageService.js';
import { toast } from 'vue-sonner';

export function useImages() {
  const images = ref([]);
  const isLoading = ref(true);

  const loadImages = async () => {
    isLoading.value = true;
    try {
      const response = await getImages();
      images.value = response.data.data;
    } catch (error) {
      toast.error('Error al cargar las imágenes. Verifica que el servidor esté activo.');
      console.error('Error loading images:', error);
    } finally {
      isLoading.value = false;
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm('¿Estás seguro de que quieres eliminar esta imagen?');
    if (!confirmed) return;

    try {
      await deleteImage(id);
      images.value = images.value.filter((img) => img.id !== id);
      toast.success('Imagen eliminada correctamente');
    } catch (error) {
      toast.error('Error al eliminar la imagen');
      console.error('Error deleting image:', error);
    }
  };

  return {
    images,
    isLoading,
    loadImages,
    handleDelete
  };
}
