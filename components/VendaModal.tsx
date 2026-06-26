"use client";

import { useState } from "react";

interface VendaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVender: (nome: string, numeros: number[]) => Promise<void>;
}

export function VendaModal({ isOpen, onClose, onVender }: VendaModalProps) {
  const [nome, setNome] = useState("");
  const [tipo, setTipo] = useState<"unico" | "intervalo">("unico");
  const [numUnico, setNumUnico] = useState<number | "">("");
  const [numInicio, setNumInicio] = useState<number | "">("");
  const [numFim, setNumFim] = useState<number | "">("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      let numerosParaVenda: number[] = [];

      if (tipo === "unico") {
        if (numUnico === "") throw new Error("Informe o número.");
        numerosParaVenda = [Number(numUnico)];
      } else {
        if (numInicio === "" || numFim === "") throw new Error("Informe o intervalo.");
        const inicio = Number(numInicio);
        const fim = Number(numFim);
        
        if (inicio > fim) throw new Error("Início não pode ser maior que o fim.");
        
        // Gera o array de números consecutivos
        for (let i = inicio; i <= fim; i++) {
          numerosParaVenda.push(i);
        }
      }

      await onVender(nome, numerosParaVenda);
      
      // Limpar campos e fechar
      setNome("");
      setNumUnico("");
      setNumInicio("");
      setNumFim("");
      onClose();
    } catch (err) {
      const error = err as Error;
      alert(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <h2 className="text-xl font-bold mb-4">Nova Venda 🎟️</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Nome do Comprador</label>
            <input 
              required
              className="w-full rounded-lg border border-slate-200 p-2 focus:ring-2 focus:ring-blue-500 outline-none"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: João Silva"
            />
          </div>

          <div className="flex gap-2 p-1 bg-slate-100 rounded-lg">
            <button 
              type="button"
              onClick={() => setTipo("unico")}
              className={`flex-1 py-1 text-sm font-medium rounded-md transition ${tipo === 'unico' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}
            >
              Número Único
            </button>
            <button 
              type="button"
              onClick={() => setTipo("intervalo")}
              className={`flex-1 py-1 text-sm font-medium rounded-md transition ${tipo === 'intervalo' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}
            >
              Vários (Sequência)
            </button>
          </div>

          {tipo === "unico" ? (
            <div>
              <label className="text-sm font-medium">Qual número?</label>
              <input 
                type="number"
                className="w-full rounded-lg border border-slate-200 p-2 outline-none focus:ring-2 focus:ring-blue-500"
                value={numUnico}
                onChange={(e) => setNumUnico(e.target.value === "" ? "" : Number(e.target.value))}
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Início</label>
                <input 
                  type="number"
                  className="w-full rounded-lg border border-slate-200 p-2 outline-none focus:ring-2 focus:ring-blue-500"
                  value={numInicio}
                  onChange={(e) => setNumInicio(e.target.value === "" ? "" : Number(e.target.value))}
                />
              </div>
              <div>
                <label className="text-sm font-medium">Fim</label>
                <input 
                  type="number"
                  className="w-full rounded-lg border border-slate-200 p-2 outline-none focus:ring-2 focus:ring-blue-500"
                  value={numFim}
                  onChange={(e) => setNumFim(e.target.value === "" ? "" : Number(e.target.value))}
                />
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button 
              type="button" 
              onClick={onClose}
              className="flex-1 rounded-lg border border-slate-200 py-2 font-medium hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              disabled={loading}
              className="flex-1 rounded-lg bg-blue-600 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Salvando..." : "Confirmar Venda"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}