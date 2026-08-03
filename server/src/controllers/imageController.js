import * as imageService from '../services/imageService.js';

export const uploadImage = async (req, res) => {
  try {
    const data = await imageService.uploadAndSaveImage(req.file);
    res.status(201).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('Error en uploadImage:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Error interno del servidor al procesar la imagen',
    });
  }
};

export const getImages = async (req, res) => {
  try {
    const data = await imageService.getAllImages();
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('Error en getImages:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Error interno del servidor al obtener las imágenes',
    });
  }
};

export const deleteImage = async (req, res) => {
  try {
    const { id } = req.params;
    await imageService.removeImage(id);
    res.status(200).json({
      success: true,
      message: 'Imagen eliminada correctamente',
    });
  } catch (error) {
    console.error('Error en deleteImage:', error);
    const status = error.status || 500;
    res.status(status).json({
      success: false,
      error: error.message || 'Error interno del servidor al eliminar la imagen',
    });
  }
};
