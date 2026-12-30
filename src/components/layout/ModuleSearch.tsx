import { ArrowRight } from 'lucide-react';
import {useEffect,useRef} from 'react';
import type { ChangeEvent } from 'react';
import type { Section } from '../../types/navigation';

type ModuleSearchProps = {
  showSearch: boolean;
  search: string;
  matches: Section[];
  onSearchChange: (event: ChangeEvent<HTMLInputElement>) => void;
  navigate: (name: string) => void;
};

export default function ModuleSearch({ showSearch, search, matches, onSearchChange, navigate }: ModuleSearchProps) {
  const previous=useRef<HTMLElement|null>(null);
  useEffect(()=>{if(!showSearch)return;previous.current=document.querySelector<HTMLElement>('[aria-label="Buscar módulo"]');return()=>{if(previous.current?.isConnected)previous.current.focus();};},[showSearch]);
  if (!showSearch) return null;

  return (
    <section className="search-popover" role="search" aria-label="Buscar en los módulos"><label htmlFor="module-search">Buscar módulo</label><input id="module-search" autoFocus type="search" value={search} onChange={onSearchChange} placeholder="Ej. Evidencias, Dashboard..."/>{matches.map(s=><button key={s.name} onClick={()=>navigate(s.name)}><s.icon size={16}/>{s.name}<ArrowRight size={14}/></button>)}{matches.length===0&&<p role="status">No se encontraron módulos.</p>}</section>
  );
}
