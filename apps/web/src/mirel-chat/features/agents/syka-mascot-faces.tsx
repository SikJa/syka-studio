/** @jsxImportSource react */
import {useState} from 'react';
import {SykaOrganicMascot} from './syka-organic-mascot';
import type {MascotActivity} from '@/lib/syka-mascot';

const FACES: readonly {activity:MascotActivity; label:string}[] = [
  {activity:'idle',label:'Disponible'},{activity:'thinking',label:'Razonando'},{activity:'searching',label:'Buscando'},{activity:'listening',label:'Escuchando'},
  {activity:'ready',label:'Contenta'},{activity:'waiting',label:'Esperando'},{activity:'blocked',label:'Enojada'},{activity:'error',label:'Error'},
  {activity:'usage',label:'Sin uso'},{activity:'sleeping',label:'Durmiendo'},
];

/** The faces the mascot wears, in the style chosen in the settings. Still, until the pointer (or the keyboard) is on one: then it plays its animation. */
export function SykaMascotFaces() {
  const [playing,setPlaying]=useState<MascotActivity|null>(null);
  return <div className="syka-mascot-faces" role="list">
    {FACES.map(face=><figure key={face.activity} role="listitem" tabIndex={0} aria-label={`${face.label}: pasá el mouse para verla animada`}
      onPointerEnter={()=>setPlaying(face.activity)} onPointerLeave={()=>setPlaying(null)} onFocus={()=>setPlaying(face.activity)} onBlur={()=>setPlaying(null)}>
      <SykaOrganicMascot activity={face.activity} size={60} paused={playing!==face.activity} interactive={false}/>
      <figcaption>{face.label}</figcaption>
    </figure>)}
  </div>;
}
