import {useMemo} from 'react';
import QuarterlyCircuitWorkspace from '../circuit/QuarterlyCircuitWorkspace';
import {createInstitutionalCircuitTransport} from '../../api/institutionalCircuit';
import type {WorkspaceRuntime} from '../../api/contracts';
export default function InstitutionalCircuitPanel({runtime,fichaId,period}:{runtime:WorkspaceRuntime;fichaId:string;period:string}){
 const transport=useMemo(()=>createInstitutionalCircuitTransport(runtime.request,fichaId,period),[runtime.request,fichaId,period]);
 if(runtime.session.circuitAvailable!==true||!runtime.session.circuitSessionKey||!/^[a-f0-9]{64}$/.test(runtime.session.circuitSessionKey))return null;
 return <QuarterlyCircuitWorkspace key={fichaId+'|'+period} transport={transport} storageKey={'pai-quarterly:'+runtime.session.circuitSessionKey+':'+fichaId+':'+period}/>;
}
