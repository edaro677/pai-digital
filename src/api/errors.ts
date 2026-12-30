export function httpErrorMessage(status:number):string{
  switch(status){
    case 0:return 'No pudimos confirmar la respuesta. Comprueba tu conexión. Si estabas guardando, consulta el registro antes de intentarlo de nuevo.';
    case 401:return 'Tu sesión necesita renovarse. Vuelve a confirmar tu cuenta para continuar.';
    case 403:return 'No tienes acceso a esta acción o la autorización ha vencido.';
    case 404:return 'La información no está disponible para tu cuenta.';
    case 409:return 'El borrador ya existe, cambió mientras lo editabas o no reúne las condiciones. Consulta lo guardado antes de continuar.';
    case 400:return 'Revisa los campos indicados antes de continuar.';
    case 413:return 'La solicitud supera el tamaño admitido. Reduce el contenido antes de enviarlo.';
    default:return 'No se pudo completar la operación. El servicio puede estar temporalmente ocupado. Conserva tus cambios y consulta lo guardado antes de repetir.';
  }
}
export class ApiError extends Error {constructor(public readonly status:number,public readonly code:string){super(httpErrorMessage(status));}}
export const resource=(id:string)=>encodeURIComponent(id);
