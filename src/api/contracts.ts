export interface Ficha {id:string;dependencyId:string;cycleLabel:string;version:string}
export interface Activity {id:string;fichaId:string;description:string;version:string}
export interface Report {id:string;activityId:string;period:string;quantity:string|null;narrative:string;difficulties?:string;state:string;version:string;createdAt:string;updatedAt:string}
export interface Evidence {id:string;reportId:string;version:string;name:string;storageReference:string;mediaType:string;sizeBytes:number;status:'declared';declaredAt:string;target:{kind:'activity';activityId:string}|{kind:'goal';activityId:string;goalId:string}}
export interface Audit {id:string;action:string;reportId:string;occurredAt:string;beforeVersion?:string|null;afterVersion?:string}
export interface Session {circuitAvailable?:boolean;circuitSessionKey?:string;circuitContexts?:{fichaId:string;periods:string[]}[];mode:'synthetic-memory'|'institutional-api'|'controlled-api-double';actor:string;period:string;institutionalAuthentication:boolean;sql:boolean|null;fileVerification:false;submissionEnabled:false;planningStates:readonly string[];permissions:readonly {fichaId:string;canRead:boolean;canEditReport:boolean}[];goals:{activityId:string;label:string;institutional:false}[]}
export interface RequestOptions {method?:string;body?:unknown;key?:string}
export type ApiRequest=<T>(path:string,options?:RequestOptions)=>Promise<T>;
export interface WorkspaceRuntime {request:ApiRequest;session:Session;institutional:true;refreshSession?:()=>Promise<void>}
