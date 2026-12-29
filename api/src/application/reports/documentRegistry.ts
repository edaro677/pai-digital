import type {DocumentReferenceRegistry,DocumentBinding} from '../ports/documents.js';
import type {UnitOfWork} from '../ports/unitOfWork.js';
import type {ReportTools} from '../ports/reportTools.js';
import {documentReceiptScope,documentReceiptJson,validateDocumentReceipt} from '../../domain/documentReceipt.js';
import {IncompatibleStateError} from '../../domain/errors.js';
import type {StoredDocumentReceipt} from '../../domain/documentReceipt.js';
import type {UserId} from '../../domain/types.js';
/** Durable source backed by the existing append-only 0003 command receipt ledger.
 * No writes or fallback here; ReportProgressService writes it atomically with association. */
export class DurableDocumentReferenceRegistry implements DocumentReferenceRegistry {
 constructor(private readonly work:UnitOfWork,private readonly tools:Pick<ReportTools,'fingerprint'>,private readonly library:Readonly<{siteId:string;driveId:string}>,private readonly allowReader?:(receipt:StoredDocumentReceipt,actorId:UserId)=>Promise<boolean>){this.library=Object.freeze({...library});}
 async resolve(reference:Parameters<DocumentReferenceRegistry['resolve']>[0],reportId:Parameters<DocumentReferenceRegistry['resolve']>[1],actorId:Parameters<DocumentReferenceRegistry['resolve']>[2]):Promise<DocumentBinding|null>{
  const result=await this.work.runAtomic(async c=>{if(!c.formulation)throw new IncompatibleStateError();return c.formulation.findCommand(documentReceiptScope(reference));});
  const receipt=result?.result.documentReceipt;if(!receipt)return null;validateDocumentReceipt(receipt);
  if(result?.fingerprint!==this.tools.fingerprint(documentReceiptJson(receipt)))throw new IncompatibleStateError();
  if(receipt.reference!==reference||receipt.reportId!==reportId||receipt.siteId!==this.library.siteId||receipt.driveId!==this.library.driveId)return null;
  if(receipt.actorId!==actorId&&await this.allowReader?.(receipt,actorId)!==true)return null;
  return {siteId:receipt.siteId,driveId:receipt.driveId,itemId:receipt.itemId,versionId:receipt.versionId,reportId:receipt.reportId,actorId,period:receipt.period,target:JSON.parse(JSON.stringify(receipt.target)) as DocumentBinding['target']};
 }
}
