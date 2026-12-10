export type FieldErrors=Record<string,string>;
export type WorkspacePage='Inicio'|'Fichas'|'Detalle'|'Avances'|'Evidencias'|'Seguimiento'|'Reporte';
export function matches(query:string,...values:(string|null|undefined)[]):boolean{
  const normalize=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es').trim();
  const words=normalize(query).split(/\s+/).filter(Boolean),text=normalize(values.filter(Boolean).join(' '));
  return words.every(word=>text.includes(word));
}
function boundedText(value:string,max:number):boolean{
  return value.length>0&&value.length<=max&&value.trim()===value&&!/[\u0000-\u001f\u007f]/.test(value)
    &&Array.from(value).every(character=>{const point=character.codePointAt(0)!;return point<0xd800||point>0xdfff;});
}
export function validateAdvance(input:{activity:string;period:string;quantity:string;narrative:string}):FieldErrors{
  const errors:FieldErrors=validatePeriod(input.period);
  if(!input.activity)errors.activity='Selecciona la actividad a la que corresponde el avance.';
  if(input.quantity!==''&&(input.quantity.length>128||! /^-?(0|[1-9]\d*)(\.\d+)?$/.test(input.quantity)))errors.quantity='Usa un decimal con punto, por ejemplo 1.000. No uses comas ni notación científica.';
  if(!input.narrative.trim())errors.narrative='Describe el avance que deseas registrar.';
  else if(input.narrative.length>4000)errors.narrative='La descripción admite hasta 4.000 caracteres.';
  return errors;
}
export function validatePeriod(value:string):FieldErrors{return boundedText(value,128)?{}:{period:'Indica un periodo de hasta 128 caracteres, sin espacios al inicio o al final.'};}
export function validateEvidence(input:{reportId:string;name:string;storageReference:string;mediaType:string;bytes:string}):FieldErrors{
  const errors:FieldErrors={};
  if(!input.reportId)errors.reportId='Selecciona primero un reporte.';
  if(!boundedText(input.name,128)||['.','..'].includes(input.name)||/[/\\]/.test(input.name))errors.name='Escribe solo el nombre del archivo (hasta 128 caracteres), sin rutas ni espacios en los extremos.';
  if(input.storageReference.length>256||!/^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(input.storageReference))errors.storageReference='Usa una referencia opaca, por ejemplo demo:objeto:01. No se admiten URL, rutas o enlaces con tokens.';
  if(input.mediaType.length>127||!/^[a-z0-9][a-z0-9.+-]*\/[a-z0-9][a-z0-9.+-]*$/.test(input.mediaType))errors.mediaType='Indica un tipo MIME válido en minúsculas, por ejemplo application/pdf.';
  if(input.bytes.trim()===''||!Number.isSafeInteger(Number(input.bytes))||Number(input.bytes)<0)errors.bytes='Indica un tamaño en bytes entero y no negativo, dentro del rango seguro.';
  return errors;
}
export const technicalState=(state:string)=>state==='poc-draft'?'Borrador técnico':state==='poc-blocked'?'Bloqueado técnico':'Estado técnico no reconocido';
export const fichaTitle=(id:string)=>id==='synthetic-ficha-alpha'?'Ficha ALFA · Acompañamiento académico':`Ficha ${id}`;
