/** Presentation only: documentary availability never grants a workflow transition. */
export function institutionalFlowMessage(documentVerificationAvailable:boolean):string{
 const documentary=documentVerificationAvailable
  ?'La verificación documental está disponible en Evidencias.'
  :'La verificación documental no está disponible para esta sesión.';
 return documentary+' La política institucional de envío está pendiente de ratificación. El envío, la revisión, la devolución, la validación, la socialización, el cierre y la reapertura permanecen bloqueados.';
}