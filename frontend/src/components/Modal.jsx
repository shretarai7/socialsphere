import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
export default function Modal({ title, onClose, children }) {
  const ref = useRef();
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose}>
      <header className="row"><b>{title}</b><span className="grow" /><button className="ghost" aria-label="Close" onClick={onClose}><X size={16} /></button></header>
      {children}
    </dialog>
  );
}
