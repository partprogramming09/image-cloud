import { uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';
import supabase from '../config/supabase.js';

export const uploadAndSaveImage = async (file) => {
  const { url, publicId } = await uploadToCloudinary(file.buffer);

  const { data, error } = await supabase
    .from('images')
    .insert([{
      name: file.originalname,
      url,
      public_id: publicId,
      size: file.size,
      mime_type: file.mimetype,
    }])
    .select();

  if (error) {
    await deleteFromCloudinary(publicId);
    throw new Error('Error al guardar los metadatos en la base de datos');
  }

  return data[0];
};

export const getAllImages = async () => {
  const { data, error } = await supabase
    .from('images')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error('Error al obtener las imágenes');
  }

  return data;
};

export const removeImage = async (id) => {
  const { data: image, error: fetchError } = await supabase
    .from('images')
    .select('public_id')
    .eq('id', id)
    .single();

  if (fetchError || !image) {
    const err = new Error('Imagen no encontrada');
    err.status = 404;
    throw err;
  }

  await deleteFromCloudinary(image.public_id);

  const { error: deleteError } = await supabase
    .from('images')
    .delete()
    .eq('id', id);

  if (deleteError) {
    throw new Error('Error al eliminar el registro de la base de datos');
  }

  return true;
};
