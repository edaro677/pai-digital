import type {EvidenceVerifier} from '../../application/ports/progress.js';
import type {DocumentVersionReader} from '../../application/ports/documents.js';
import type {Clock} from '../../application/ports/clock.js';
import {IncompatibleStateError} from '../../domain/errors.js';
import {validateEvidenceInput,validateVerifiedFile} from '../../domain/evidence.js';
/** Prepared adapter. No default site, credentials, Graph client, or fake storage. */
export class SharePointEvidenceVerifier implements EvidenceVerifier {
  private readonly scope:Readonly<{siteId:string;driveId:string}>;
  constructor(scope:Readonly<{siteId:string;driveId:string}>,private readonly reader:DocumentVersionReader,private readonly clock:Clock){
    if(!scope||Object.keys(scope).some(k=>!['siteId','driveId'].includes(k))||![scope.siteId,scope.driveId].every(s=>typeof s==='string'&&/^[A-Za-z0-9!.,_-]{1,256}$/.test(s)))throw new IncompatibleStateError();
    this.scope=Object.freeze({...scope});
  }
  async verify(input:Parameters<EvidenceVerifier['verify']>[0],context:Parameters<EvidenceVerifier['verify']>[1]){
    validateEvidenceInput(input);
    try{
      const doc=await this.reader.inspect(input.storageReference,{...this.scope,reportId:context.report.id,actorId:context.actorId,period:context.report.period,target:input.target});
      if(doc.exists!==true||doc.file!==true||doc.siteId!==this.scope.siteId||doc.driveId!==this.scope.driveId||!doc.itemId||!doc.immutableVersion
        ||doc.digestSource!=='content-bytes'||doc.authorizedActorId!==context.actorId||doc.authorizedReportId!==context.report.id||doc.mediaType!==input.mediaType||doc.sizeBytes!==input.sizeBytes)throw new IncompatibleStateError();
      const result={status:'verified' as const,storageReference:input.storageReference,storageVersion:doc.immutableVersion,sha256:doc.sha256,mediaType:doc.mediaType,sizeBytes:doc.sizeBytes,verifiedAt:this.clock.now(),authorizedForReportId:context.report.id,authorizedForUserId:context.actorId};
      validateVerifiedFile(result);return result;
    }catch{throw new IncompatibleStateError();}
  }
}
