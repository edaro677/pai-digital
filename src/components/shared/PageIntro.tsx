import type {Section} from '../../types/navigation';
export default function PageIntro({active,current}:{active:string;current:Section}){return <div className="page-intro"><div><div className="eyebrow">PLAN DE ACCIÓN INSTITUCIONAL</div><h1 id="page-title" tabIndex={-1}>{active==='Inicio'?'Tu espacio de planeación':active}</h1><p>{current.description}</p></div></div>;}
