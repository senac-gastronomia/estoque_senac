import { connAdmin } from "./database.js";

const LOCAIS_PADRAO = [
  {
    nome: "Despensa / Estoque Seco",
    tipo: "Estoque Seco",
    temperatura_referencia: null,
    descricao: "Armários e prateleiras para ingredientes não perecíveis",
    ativo: true
  },
  {
    nome: "Câmara de congelamento",
    tipo: "Congelado",
    temperatura_referencia: -20.0,
    descricao: "Faixa oficial Senac: -20 °C a -12 °C",
    ativo: true
  },
  {
    nome: "Câmara para carnes",
    tipo: "Refrigerado",
    temperatura_referencia: 0.0,
    descricao: "Faixa oficial Senac: 0 °C a 4 °C",
    ativo: true
  },
  {
    nome: "Câmara para laticínios",
    tipo: "Refrigerado",
    temperatura_referencia: 0.0,
    descricao: "Faixa oficial Senac: 0 °C a 5 °C",
    ativo: true
  },
  {
    nome: "Câmara de hortifrúti",
    tipo: "Refrigerado",
    temperatura_referencia: 7.0,
    descricao: "Faixa oficial Senac: 7 °C a 10 °C",
    ativo: true
  },
  {
    nome: "Câmara fria das cozinhas",
    tipo: "Refrigerado",
    temperatura_referencia: 0.0,
    descricao: "Faixa oficial Senac: 0 °C a 10 °C",
    ativo: true
  },
  {
    nome: "Balcões refrigerados e geladeiras",
    tipo: "Refrigerado",
    temperatura_referencia: 0.0,
    descricao: "Faixa oficial Senac: 0 °C a 10 °C",
    ativo: true
  },
  {
    nome: "Freezer horizontal",
    tipo: "Congelado",
    temperatura_referencia: -20.0,
    descricao: "Faixa oficial Senac: -20 °C a -12 °C",
    ativo: true
  },
  {
    nome: "Adega",
    tipo: "Climatizado",
    temperatura_referencia: 12.0,
    descricao: "Faixa oficial Senac: 12 °C a 16 °C",
    ativo: true
  }
];

export async function garantirLocaisPadrao() {
  try {
    const { error } = await connAdmin
      .from("local_armazenamento")
      .upsert(LOCAIS_PADRAO, {
        onConflict: "nome",
        ignoreDuplicates: true
      });

    if (error) {
      console.error("Erro ao inicializar locais de armazenamento:", error.message);
    } else {
      console.log("Locais de armazenamento padrão verificados/sincronizados.");
    }
  } catch (err) {
    console.error("Falha inesperada no seed de locais:", err);
  }
}