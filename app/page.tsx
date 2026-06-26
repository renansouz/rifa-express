"use client";

import { useState } from "react";
import { useRifa } from "@/hooks/useRifa";
import { Search, Trophy, Plus, Undo2, QrCode, Settings } from "lucide-react";
import { VendaModal } from "@/components/VendaModal";
import { SorteioModal } from "@/components/SorteioModal";

export default function RifaPage() {
  const { 
    vendas, 
    totalMaximo, 
    numerosOcupados, 
    loading, 
    desfazerUltimaVenda,
    vender,
    realizarSorteio,
    sorteios,
    aumentarLimite
  } = useRifa();

  const [busca, setBusca] = useState("");
  const [modalVendaAberto, setModalVendaAberto] = useState(false);
  const [modalSorteioAberto, setModalSorteioAberto] = useState(false);

  const vendidos = numerosOcupados.length;
  const restantes = totalMaximo - vendidos;
  const progresso = totalMaximo > 0 ? (vendidos / totalMaximo) * 100 : 0;

  if (loading) return <div className="flex h-screen items-center justify-center font-sans bg-slate-50">Carregando...</div>;

  return (
    <main className="min-h-screen bg-slate-50 pb-24 font-sans text-slate-900">
      <header className="sticky top-0 z-10 border-b bg-white/80 p-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <h1 className="text-xl font-black tracking-tight text-slate-800">RIFA PRO 🎫</h1>
          <div className="flex gap-2">
            <button 
              onClick={() => { if(confirm("Desfazer última venda?")) desfazerUltimaVenda() }}
              className="flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-600 transition hover:bg-slate-200"
            >
              <Undo2 size={16} />
              <span className="hidden sm:inline">Desfazer</span>
            </button>
            <button 
              onClick={() => setModalVendaAberto(true)}
              className="flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 active:scale-95"
            >
              <Plus size={16} />
              <span>Vender</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-4xl p-4 space-y-6">
        
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
            <p className="text-xs font-black uppercase tracking-wider text-slate-400">Vendidos</p>
            <p className="text-3xl font-black text-blue-600">{vendidos}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
            <p className="text-xs font-black uppercase tracking-wider text-slate-400">Restantes</p>
            <p className="text-3xl font-black text-slate-300">{restantes}</p>
          </div>
          <div className="col-span-2 rounded-2xl bg-white p-5 shadow-sm border border-slate-100 sm:col-span-1">
             <div className="flex justify-between items-end mb-2">
                <p className="text-xs font-black uppercase tracking-wider text-slate-400">Meta</p>
                <p className="text-xs font-bold text-green-600">{progresso.toFixed(1)}%</p>
             </div>
             <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div 
                  className="h-full bg-green-500 transition-all duration-1000 ease-out" 
                  style={{ width: `${progresso}%` }}
                />
             </div>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm border border-slate-100">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-black text-slate-700 uppercase tracking-tight">Mapa Visual</h2>
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Pesquisar número ou nome..."
                className="w-full rounded-xl border-none bg-slate-100 py-3 pl-10 pr-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-10 md:grid-cols-15 lg:grid-cols-20">
            {Array.from({ length: totalMaximo + 1 }).map((_, i) => {
              const vendaRelacionada = vendas.find(v => v.numeros.includes(i));
              const isOcupado = !!vendaRelacionada;
              const dono = vendaRelacionada?.nome || "";
              
              if (busca && !i.toString().includes(busca) && !dono.toLowerCase().includes(busca.toLowerCase())) {
                return null;
              }

              return (
                <div
                  key={i}
                  title={dono || "Disponível"}
                  className={`group relative flex aspect-square items-center justify-center rounded-lg text-[10px] font-black transition-all
                    ${isOcupado 
                      ? "bg-rose-100 text-rose-600 border border-rose-200" 
                      : "bg-emerald-50 text-emerald-600 border border-emerald-100 hover:bg-emerald-500 hover:text-white cursor-pointer"
                    }`}
                >
                  {i}
                  {isOcupado && (
                    <div className="absolute bottom-full left-1/2 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-slate-800 px-2 py-1 text-[10px] text-white group-hover:block z-20">
                      {dono}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {sorteios.length > 0 && (
          <section className="rounded-3xl bg-white p-6 shadow-sm border border-slate-100 animate-in fade-in slide-in-from-bottom-4">
            <h2 className="font-black text-slate-700 uppercase tracking-tight mb-4 flex items-center gap-2">
              <Trophy size={20} className="text-amber-500" /> 
              Histórico de Prêmios
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {sorteios.map((s, idx) => (
                <div key={s.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-xs font-black text-amber-700">
                      {sorteios.length - idx}º
                    </span>
                    <div>
                      <p className="text-sm font-black text-slate-800 uppercase">{s.ganhador_nome}</p>
                      <p className="text-[10px] text-slate-400 font-bold">{new Date(s.criado_em).toLocaleTimeString()}</p>
                    </div>
                  </div>
                  <div className="text-2xl font-black text-blue-600 px-3">
                    {s.numero_sorteado}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="flex flex-col gap-4 sm:flex-row">
            <button 
              onClick={() => {
                const novo = prompt("Novo limite total de números:", totalMaximo.toString());
                if(novo) aumentarLimite(parseInt(novo));
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white p-4 text-sm font-bold text-slate-500 border border-dashed border-slate-300 hover:bg-slate-50 transition"
            >
              <Settings size={18} /> Aumentar Quantidade
            </button>
            <div className="flex flex-1 items-center justify-center gap-3 rounded-2xl bg-white p-4 border border-slate-100">
              <QrCode size={20} className="text-slate-400" />
              <span className="text-sm font-bold text-slate-600 tracking-tight">PIX para Pagamento</span>
            </div>
        </section>

        <button 
          onClick={() => setModalSorteioAberto(true)}
          className="fixed bottom-6 right-6 flex items-center gap-3 rounded-2xl bg-slate-900 px-8 py-5 text-white shadow-2xl transition-all hover:scale-105 active:scale-95 hover:bg-black"
        >
          <Trophy size={24} className="text-amber-400" />
          <span className="font-black uppercase tracking-widest">Realizar Sorteio</span>
        </button>

      </div>

      <VendaModal 
        isOpen={modalVendaAberto} 
        onClose={() => setModalVendaAberto(false)} 
        onVender={vender} 
      />

      <SorteioModal 
        isOpen={modalSorteioAberto} 
        onClose={() => setModalSorteioAberto(false)} 
        onSortear={realizarSorteio} 
      />
    </main>
  );
}