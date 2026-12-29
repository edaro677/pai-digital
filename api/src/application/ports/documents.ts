import type {ReportId,UserId} from '../../domain/types.js';
import type {EvidenceTarget} from '../../domain/evidence.js';
export interface DocumentBinding {readonly siteId:string;readonly driveId:string;readonly itemId:string;readonly versionId:string;readonly reportId:ReportId;readonly actorId:UserId;readonly period:string;readonly target:EvidenceTarget}
export interface DocumentReferenceRegistry {resolve(reference:string,reportId:ReportId,actorId:UserId):Promise<DocumentBinding|null>}
export interface DocumentAccess {authorize(input:Readonly<{reportId:ReportId;actorId:UserId;period:string;target:EvidenceTarget;operation:'read'|'upload'}>):Promise<boolean>}
export interface DocumentUpload {readonly reportId:ReportId;readonly actorId:UserId;readonly period:string;readonly target:EvidenceTarget;readonly name:string;readonly mediaType:string;readonly bytes:Uint8Array}
export interface UploadedDocument {readonly status:'uploaded-unverified';readonly itemId:string;readonly siteId:string;readonly driveId:string;readonly reportId:ReportId;readonly target:EvidenceTarget;readonly period:string;readonly sizeBytes:number;readonly mediaType:string;readonly fileName?:string}
export interface DocumentWriter extends DocumentVersionReader {
 upload(input:DocumentUpload):Promise<UploadedDocument>;
 bindingForUpload(uploaded:UploadedDocument,actorId:UserId):Promise<DocumentBinding>;
}
/** Trusted read-only integration boundary, not HTTP input or an upload provider. */
export interface DocumentVersionReader {
  inspect(reference:string,scope:Readonly<{siteId:string;driveId:string;reportId:ReportId;actorId:UserId;period:string;target:EvidenceTarget}>):Promise<{
    exists:boolean;file:boolean;siteId:string;driveId:string;itemId:string;immutableVersion:string;
    sha256:string;digestSource:'content-bytes';mediaType:string;sizeBytes:number;
    authorizedReportId:ReportId;authorizedActorId:UserId;
  }>;
}
