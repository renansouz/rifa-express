import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Venda, Sorteio } from '@/lib/types';

export function useRifa() {
  const [vendas, setVendas] = useState<Venda[]>([]);
  const [sorteios, setSorteios] = useState<Sorteio[]>([]);
  const [totalMaximo, setTotalMaximo] = useState(600);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDados();
  }, []);

  async function fetchDados() {
    setLoading(true);
    
    // Busca Vendas
    const { data: dataVendas } = await supabase.from('vendas').select('*').order('criado_em', { ascending: false });
    // Busca Configuração (Limite de números)
    const { data: dataConfig } = await supabase.from('configuracao').select('total_numeros').single();
    // Busca Histórico de Sorteios
    const { data: dataSorteios } = await supabase.from('sorteios').select('*').order('criado_em', { ascending: false });

    if (dataVendas) setVendas(dataVendas);
    if (dataConfig) setTotalMaximo(dataConfig.total_numeros);
    if (dataSorteios) setSorteios(dataSorteios);
    
    setLoading(false);
  }

  // Helper para saber quais números já foram vendidos
  const numerosOcupados = vendas.flatMap(v => v.numeros);

  async function vender(nome: string, numeros: number[]) {
    // Validação: Verificar se algum número já está ocupado
    const jaVendidos = numeros.filter(n => numerosOcupados.includes(n));
    
    if (jaVendidos.length > 0) {
      const dono = vendas.find(v => v.numeros.includes(jaVendidos[0]))?.nome;
      throw new Error(`O número ${jaVendidos[0]} já pertence a ${dono}.`);
    }

    const { error } = await supabase.from('vendas').insert([{ nome, numeros }]);
    if (error) throw error;

    await fetchDados(); // Atualiza a lista
  }

  async function aumentarLimite(novoLimite: number) {
    const { error } = await supabase.from('configuracao').update({ total_numeros: novoLimite }).eq('id', 1);
    if (error) throw error;
    setTotalMaximo(novoLimite);
  }

  async function desfazerUltimaVenda() {
    if (vendas.length === 0) return;
    const ultimaVenda = vendas[0]; // Como ordenamos por criado_em desc
    const { error } = await supabase.from('vendas').delete().eq('id', ultimaVenda.id);
    if (error) throw error;
    await fetchDados();
  }

  async function realizarSorteio() {
    // 1. Pegar todos os números vendidos
    const todosVendidos = vendas.flatMap(v => v.numeros);
    
    // 2. Pegar números que JÁ ganharam (para não repetir)
    const jaSorteados = sorteios.map(s => s.numero_sorteado);
    
    // 3. Filtrar apenas quem pode ganhar
    const candidatos = todosVendidos.filter(n => !jaSorteados.includes(n));

    if (candidatos.length === 0) {
      throw new Error("Não há novos números vendidos para sortear!");
    }

    // 4. Sorteio Aleatório Robusto
    const randomIndex = window.crypto.getRandomValues(new Uint32Array(1))[0] % candidatos.length;
    const numeroEscolhido = candidatos[randomIndex];

    // 5. Achar o nome do dono
    const ganhador = vendas.find(v => v.numeros.includes(numeroEscolhido))!;

    // 6. Salvar no Banco
    const { error } = await supabase.from('sorteios').insert([{
      numero_sorteado: numeroEscolhido,
      ganhador_nome: ganhador.nome
    }]);

    if (error) throw error;

    await fetchDados(); // Atualiza histórico
    return { numero: numeroEscolhido, nome: ganhador.nome };
  }

  async function limparSorteios() {
    if (confirm("Tem certeza que deseja resetar TODOS os sorteios?")) {
      await supabase.from('sorteios').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await fetchDados();
    }
  }

  return {
    vendas,
    sorteios,
    totalMaximo,
    numerosOcupados,
    loading,
    vender,
    aumentarLimite,
    desfazerUltimaVenda,
    fetchDados,
    realizarSorteio,
    limparSorteios
  };
}