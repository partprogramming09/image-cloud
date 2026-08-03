import { ACCEPTED_TYPES, MAX_SIZE_MB } from '../config/constants.js';

/**
 * Valida que el archivo sea de un formato aceptado.
 *
 * @param {File} file - Archivo a validar
 * @returns {boolean} - true si el formato es válido
 */
export const isValidType = (file) => ACCEPTED_TYPES.includes(file.type);

/**
 * Valida que el archivo no exceda el tamaño máximo.
 *
 * @param {File} file - Archivo a validar
 * @returns {boolean} - true si el peso es válido
 */
export const isValidSize = (file) => file.size <= MAX_SIZE_MB * 1024 * 1024;
