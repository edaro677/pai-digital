import type {ReportId,UserId} from './types.js';
import type {EvidenceTarget,VerifiedFile} from './evidence.js';
import {entityId,periodKey} from './types.js';
import {validateTarget,validateEvidenceInput,validateVerifiedFile} from './evidence.js';
import {InvalidValueError} from './errors.js';
export interface StoredDocumentReceipt {
 readonly format:'document-receipt-v1';readonly reference:string;
 readonly siteId:string;readonly driveId:string;readonly itemId:string;readonly versionId:string;
 readonly reportId:ReportId;readonly actorId:UserId;readonly period:string;readonly target:EvidenceTarget;
 readonly evidenceId:string;readonly name:string;readonly mediaType:string;readonly sizeBytes:number;readonly proof:VerifiedFile;
}
export function validateDocumentReceipt(r:StoredDocumentReceipt):void{
 if(!r||r.format!=='document-receipt-v1'||Object.keys(r).some(k=>!['format','reference','siteId','driveId','itemId','versionId','reportId','actorId','period','target','evidenceId','name','mediaType','sizeBytes','proof'].includes(k)))throw new InvalidValueError();
 if(![r.siteId,r.driveId,r.itemId,r.versionId].every(v=>typeof v==='string'&&/^[A-Za-z0-9!.,_-]{1,256}$/.test(v)))throw new InvalidValueError();
 entityId('report',r.reportId);entityId('user',r.actorId);periodKey(r.period);validateTarget(r.target);
 validateEvidenceInput({id:entityId('evidence',r.evidenceId),storageReference:r.reference,target:r.target,name:r.name,mediaType:r.mediaType,sizeBytes:r.sizeBytes});
 validateVerifiedFile(r.proof);
 if(r.proof.storageReference!==r.reference||r.proof.storageVersion!==r.versionId||r.proof.authorizedForReportId!==r.reportId||r.proof.authorizedForUserId!==r.actorId||r.proof.mediaType!==r.mediaType||r.proof.sizeBytes!==r.sizeBytes)throw new InvalidValueError();
}
export function documentReceiptScope(reference:string):string{
 if(typeof reference!=='string'||reference.length>256||!/^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(reference))throw new InvalidValueError();
 return JSON.stringify(['document-receipt-v1',reference]);
}
export function documentReceiptJson(receipt:StoredDocumentReceipt):string{
 validateDocumentReceipt(receipt);
 return JSON.stringify(receipt,(_key,value:unknown)=>value&&typeof value==='object'&&!Array.isArray(value)?Object.fromEntries(Object.entries(value).sort(([a],[b])=>a<b?-1:a>b?1:0)):value);
}
