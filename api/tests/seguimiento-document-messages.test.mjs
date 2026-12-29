import test from 'node:test';
import assert from 'node:assert/strict';
import {frontendModule} from './helpers/frontend-module.mjs';
const {institutionalFlowMessage}=await import(await frontendModule(new URL('../../src/features/planning-workspace/workflowMessages.ts',import.meta.url)));
for(const available of [true,false])test('Seguimiento: disponibilidad documental '+available+' no habilita envio ni revision',()=>{
 const message=institutionalFlowMessage(available);
 assert.ok(message.includes(available?'La verificación documental está disponible en Evidencias.':'La verificación documental no está disponible para esta sesión.'));
 assert.ok(message.includes('política institucional de envío está pendiente de ratificación'));
 for(const operation of ['envío','revisión','devolución','validación','socialización','cierre','reapertura'])assert.ok(message.includes(operation));
 assert.ok(message.includes('permanecen bloqueados'));
 assert.ok(!message.includes('No hay verificador confiable'));
});