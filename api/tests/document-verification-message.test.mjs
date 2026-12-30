import test from 'node:test';import assert from 'node:assert/strict';import {frontendModule} from './helpers/frontend-module.mjs';
const {ApiError}=await import(await frontendModule(new URL('../../src/api/errors.ts',import.meta.url)));
const {documentVerificationFailureMessage}=await import(await frontendModule(new URL('../../src/features/institutional/InstitutionalDocumentVerification.tsx',import.meta.url)));
test('fresh verification failures never downgrade a durable association or expose native contents',()=>{
 for(const error of [new ApiError(500,'private-data'),new ApiError(404,'private-data'),new ApiError(0,'private-data'),new Error('private native message')]){const message=documentVerificationFailureMessage(error);assert.doesNotMatch(message,/únicamente la declaración|private|HTTP|SQL/);assert.match(message,/no se modific|conserva|sigue asociado|no está disponible/);}
 const expired=documentVerificationFailureMessage(new ApiError(401,'private'));const denied=documentVerificationFailureMessage(new ApiError(403,'private'));assert.notEqual(expired,denied);
});
