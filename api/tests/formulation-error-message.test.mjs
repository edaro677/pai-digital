import test from 'node:test';
import assert from 'node:assert/strict';
import {frontendModule} from './helpers/frontend-module.mjs';
const {formulationFailureMessage}=await import(await frontendModule(new URL('../../src/features/planning-workspace/FormulationPanel.tsx',import.meta.url)));
const {ApiError}=await import(await frontendModule(new URL('../../src/api/errors.ts',import.meta.url)));
test('formulation messages distinguish HTTP rejection from unconfirmed writes without exposing error contents',()=>{
 for(const status of [400,401,403,404,409,413,415,500,503]){
  const result=formulationFailureMessage(new ApiError(status,'private-token-never-display'));
  assert.ok(result.includes('HTTP '+status));assert.ok(result.includes('No se repitió automáticamente.'));assert.ok(!result.includes('private-token'));
 }
 for(const error of [new Error('private identity or native driver message'),new ApiError(0,'private-token'),new ApiError(599,'private-token')]){
  const result=formulationFailureMessage(error);assert.ok(!result.includes('private'));assert.ok(result.includes('No se repitió automáticamente.'));
 }
});
