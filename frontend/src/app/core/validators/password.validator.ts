/**
 * Archivo: core/validators/password.validator.ts
 * Propósito: valida la fortaleza de la contraseña y que las dos contraseñas coincidan.
 * Miembros y comunicación:
 *  - passwordValidator
 *  - passwordsCoinciden
 * Se comunica con: login.component.ts:63, registro.component.ts:85 y :69 y usuarios.component.ts:106 y :86.
 */
import { AbstractControl, ValidationErrors } from '@angular/forms';

// Valida la fortaleza de la contraseña; usado en login.component.ts:63, registro.component.ts:85 y usuarios.component.ts:106. ((S1))
export function passwordValidator( // validador de contraseña
  control: AbstractControl, // recibe el control del formulario (S1)
): ValidationErrors | null { // devuelve errores o null
  const valor = control.value as string; // lee el valor
  if (!valor) { // si está vacío
    return null; // no valida
  } // cierra el if
  const errores: ValidationErrors = {}; // acumula errores
  if (valor.length < 8) { // si tiene menos de 8 caracteres
    errores['largo'] = true; // marca error de largo
  } // cierra el if
  if (!/[A-Z]/.test(valor)) { // si no tiene mayúscula
    errores['mayuscula'] = true; // marca error de mayúscula
  } // cierra el if
  if (!/\d/.test(valor)) { // si no tiene número
    errores['numero'] = true; // marca error de número
  } // cierra el if
  return Object.keys(errores).length > 0 ? errores : null; // devuelve los errores o null
} // cierra la función

// Valida que las contraseñas coincidan; usado en registro.component.ts:90 y usuarios.component.ts:112. ((S1))
export function passwordsCoinciden( // validador de coincidencia de contraseñas
  control: AbstractControl, // recibe el grupo del formulario (S1)
): ValidationErrors | null { // devuelve errores o null
  const password = control.get('password')?.value; // lee la contraseña
  const repetir = control.get('repetirPassword')?.value; // lee la repetición
  if (password && repetir && password !== repetir) { // si ambas existen y difieren
    control.get('repetirPassword')?.setErrors({ noCoinciden: true }); // marca error en el campo de repetición
    return { noCoinciden: true }; // devuelve el error de no coincidencia
  } // cierra el if
  return null; // sin errores
} // cierra la función
