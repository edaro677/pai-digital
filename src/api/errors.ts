export function httpErrorMessage(status:number):string{
  switch(status){
    case 0:return 'No se pudo confirmar la respuesta del backend. Comprueba la conexión. La solicitud no se repitió automáticamente.';
    case 401:return 'El backend requiere autenticación válida. No se sustituyó la identidad ni se usaron datos locales alternativos.';
    case 403:return 'La solicitud no cumple las restricciones de acceso del entorno. No se ampliaron permisos.';
    case 404:return 'Recurso no disponible para esta identidad.';
    case 409:return 'El borrador ya existe, su versión cambió o no se cumplen las condiciones. Revisa la versión actual antes de continuar.';
    case 400:return 'Revisa los campos: el servidor rechazó la solicitud.';
    case 413:return 'La solicitud supera el tamaño admitido. Reduce el contenido antes de enviarlo.';
    default:return 'No fue posible completar la operación. Comprueba la disponibilidad de la API configurada.';
  }
}
export class ApiError extends Error {constructor(public readonly status:number,public readonly code:string){super(httpErrorMessage(status));}}
export const resource=(id:string)=>encodeURIComponent(id);
