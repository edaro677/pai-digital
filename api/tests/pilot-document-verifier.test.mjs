import test from 'node:test';import assert from 'node:assert/strict';
import {createPilotDocumentVerifier} from '../scripts/pilot-document-verifier.mjs';
import {SharePointEvidenceVerifier} from '../.local-build/infrastructure/documents/sharePointVerifier.js';
test('pilot verifier narrows full library configuration to the strict approved site/drive scope',async()=>{
 const library={siteId:'test-site',driveId:'test-drive',uploadFolderId:'test-folder',downloadHosts:['example.test'],maxBytes:4194304,mediaTypes:['text/plain']};
 const reader={inspect:async(_reference,scope)=>({exists:true,file:true,...scope,itemId:'test-item',immutableVersion:'1.0',sha256:'a'.repeat(64),digestSource:'content-bytes',mediaType:'text/plain',sizeBytes:80,authorizedReportId:scope.reportId,authorizedActorId:scope.actorId})};
 const clock={now:()=> '2026-12-16T14:00:00.000Z'};
 assert.throws(()=>new SharePointEvidenceVerifier(library,reader,clock));
 const verifier=createPilotDocumentVerifier(library,reader,clock);
 const proof=await verifier.verify({id:'test-evidence',target:{kind:'activity',activityId:'test-activity'},storageReference:'document:test',name:'test.txt',mediaType:'text/plain',sizeBytes:80},{report:{id:'test-report',period:'2027-Q1'},actorId:'test-actor'});
 assert.equal(proof.status,'verified');assert.equal(proof.sha256,'a'.repeat(64));
});
