import {SharePointEvidenceVerifier} from '../.local-build/infrastructure/documents/sharePointVerifier.js';
/** Pass only the verifier's strict scope, not transport/upload configuration. */
export function createPilotDocumentVerifier(library,reader,clock){
 return new SharePointEvidenceVerifier({siteId:library.siteId,driveId:library.driveId},reader,clock);
}
