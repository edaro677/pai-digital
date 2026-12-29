import test from 'node:test';import assert from 'node:assert/strict';
import {frontendModule} from './helpers/frontend-module.mjs';
const {ApiError}=await import(await frontendModule(new URL('../../src/api/errors.ts',import.meta.url)));
const {documentVerificationFailureMessage}=await import(await frontendModule(new URL('../../src/features/institutional/InstitutionalDocumentVerification.tsx',import.meta.url)));
test('a failed fresh verification preserves the meaning of durable SQL receipts and exposes only a bounded HTTP status',()=>{
 for(const error of [new ApiError(500,'private-data'),new ApiError(404,'private-data'),new ApiError(0,'private-data'),new Error('private native message')]){
  const message=documentVerificationFailureMessage(error);assert.ok(message.includes('Los datos persistidos no se modificaron.'));assert.ok(!message.includes('únicamente la declaración'));assert.ok(!message.includes('private'));
 }
 assert.ok(documentVerificationFailureMessage(new ApiError(500,'private')).includes('HTTP 500'));
});
