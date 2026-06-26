// components/SorteioModal.tsx
"use client";

import { useState, useEffect } from "react";
import { Trophy, RefreshCw } from "lucide-react";

interface SorteioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSortear: () => Promise<{ numero: number; nome: string } | undefined>;
}

export function SorteioModal({ isOpen, onClose, onSortear }: SorteioModalProps) {
  const [sorteando, setSorteando] = useState(false);
  const [resultado, setResultado] = useState<{ numero: number; nome: string } | null>(null);
  const [numeroAnimado, setNumeroAnimado] = useState(0);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (sorteando) {
      interval = setInterval(() => {
        setNumeroAnimado(Math.floor(Math.random() * 600));
      }, 50);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [sorteando]);

  async function iniciarSorteio() {
    setResultado(null);
    setSorteando(true);
    
    setTimeout(async () => {
      try {
        const res = await onSortear();
        if (res) setResultado(res);
      } catch (err) {
        const error = err as Error;
        alert(error.message);
        onClose();
      } finally {
        setSorteando(false);
      }
    }, 2000);
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 p-4 backdrop-blur-md">
      <div className="w-full max-w-lg text-center">
        {!resultado && !sorteando ? (
          <div className="space-y-6">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-amber-400 shadow-lg shadow-amber-500/50">
              <Trophy size={48} className="text-amber-900" />
            </div>
            <h2 className="text-3xl font-black text-white">Pronto para o sorteio?</h2>
            <button 
              onClick={iniciarSorteio}
              className="w-full rounded-2xl bg-amber-500 py-6 text-2xl font-black uppercase tracking-widest text-amber-950 transition hover:bg-amber-400 active:scale-95"
            >
              BOA SORTE! 🍀
            </button>
            <button onClick={onClose} className="text-slate-400 underline mt-4">Cancelar</button>
          </div>
        ) : sorteando ? (
          <div className="space-y-4">
            <p className="text-xl font-medium text-amber-400 animate-pulse uppercase tracking-widest">Sorteando...</p>
            <div className="text-8xl font-black text-white">{numeroAnimado}</div>
          </div>
        ) : resultado ? ( // Adicionada verificação 'resultado ?' aqui
          <div className="space-y-6 animate-in zoom-in duration-300">
            <p className="text-2xl font-bold text-green-400">🎉 PARABÉNS!</p>
            <div>
              <p className="text-sm uppercase tracking-widest text-slate-400">Número Sorteado</p>
              <div className="text-9xl font-black text-white">{resultado.numero}</div>
            </div>
            <div>
              <p className="text-sm uppercase tracking-widest text-slate-400">Ganhador</p>
              <p className="text-4xl font-bold text-white">{resultado.nome}</p>
            </div>
            <div className="flex flex-col gap-3 pt-6">
              <button 
                onClick={iniciarSorteio}
                className="flex items-center justify-center gap-2 rounded-xl bg-white/10 py-4 font-bold text-white hover:bg-white/20"
              >
                <RefreshCw size={20} /> Sortear Novamente
              </button>
              <button onClick={onClose} className="text-slate-400 underline">Fechar</button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}