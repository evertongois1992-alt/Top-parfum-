import { NextRequest, NextResponse } from "next/server";

interface ShippingOption {
  id: string;
  name: string;
  price: number;
  days: number;
  code: string;
}

// Region-based pricing since direct Correios API requires registration
const shippingData: Record<string, { pac: number; sedex: number; pacDays: number; sedexDays: number }> = {
  "01": { pac: 18.90, sedex: 38.50, pacDays: 4, sedexDays: 1 }, // SP capital
  "02": { pac: 18.90, sedex: 38.50, pacDays: 4, sedexDays: 1 },
  "03": { pac: 18.90, sedex: 38.50, pacDays: 4, sedexDays: 1 },
  "04": { pac: 18.90, sedex: 38.50, pacDays: 4, sedexDays: 1 },
  "05": { pac: 18.90, sedex: 38.50, pacDays: 4, sedexDays: 1 },
  "06": { pac: 18.90, sedex: 38.50, pacDays: 4, sedexDays: 1 },
  "07": { pac: 18.90, sedex: 38.50, pacDays: 4, sedexDays: 1 },
  "08": { pac: 18.90, sedex: 38.50, pacDays: 4, sedexDays: 1 },
  "09": { pac: 18.90, sedex: 38.50, pacDays: 4, sedexDays: 1 },
  "10": { pac: 22.50, sedex: 43.80, pacDays: 5, sedexDays: 2 }, // SP interior
  "11": { pac: 22.50, sedex: 43.80, pacDays: 5, sedexDays: 2 },
  "12": { pac: 22.50, sedex: 43.80, pacDays: 5, sedexDays: 2 },
  "13": { pac: 22.50, sedex: 43.80, pacDays: 5, sedexDays: 2 },
  "20": { pac: 24.90, sedex: 46.50, pacDays: 5, sedexDays: 2 }, // RJ
  "21": { pac: 24.90, sedex: 46.50, pacDays: 5, sedexDays: 2 },
  "22": { pac: 24.90, sedex: 46.50, pacDays: 5, sedexDays: 2 },
  "23": { pac: 24.90, sedex: 46.50, pacDays: 5, sedexDays: 2 },
  "30": { pac: 26.50, sedex: 49.90, pacDays: 6, sedexDays: 2 }, // MG
  "31": { pac: 26.50, sedex: 49.90, pacDays: 6, sedexDays: 2 },
  "40": { pac: 28.90, sedex: 55.00, pacDays: 7, sedexDays: 3 }, // BA
  "50": { pac: 27.50, sedex: 52.00, pacDays: 7, sedexDays: 3 }, // MS/MT
  "60": { pac: 29.90, sedex: 58.00, pacDays: 8, sedexDays: 3 }, // CE/PI/MA
  "65": { pac: 29.90, sedex: 58.00, pacDays: 8, sedexDays: 3 },
  "69": { pac: 35.00, sedex: 68.00, pacDays: 12, sedexDays: 4 }, // AM/PA/Norte
  "70": { pac: 25.50, sedex: 48.00, pacDays: 5, sedexDays: 2 }, // DF/GO
  "80": { pac: 23.90, sedex: 44.50, pacDays: 5, sedexDays: 2 }, // PR
  "90": { pac: 24.90, sedex: 46.00, pacDays: 5, sedexDays: 2 }, // RS/SC
};

function getShipping(cep: string): { pac: number; sedex: number; pacDays: number; sedexDays: number } {
  const prefix2 = cep.slice(0, 2);
  return (
    shippingData[prefix2] || { pac: 32.00, sedex: 62.00, pacDays: 10, sedexDays: 4 }
  );
}

export async function POST(request: NextRequest) {
  try {
    const { cep, total } = await request.json();
    const cleanCep = cep.replace(/\D/g, "");

    if (cleanCep.length !== 8) {
      return NextResponse.json({ error: "CEP inválido" }, { status: 400 });
    }

    const data = getShipping(cleanCep);

    const options: ShippingOption[] = [
      {
        id: "pac",
        name: "PAC",
        price: total >= 299 ? 0 : data.pac,
        days: data.pacDays,
        code: "04510",
      },
      {
        id: "sedex",
        name: "SEDEX",
        price: data.sedex,
        days: data.sedexDays,
        code: "04014",
      },
    ];

    return NextResponse.json({ options });
  } catch (error) {
    console.error("Shipping error:", error);
    return NextResponse.json({ error: "Erro ao calcular frete" }, { status: 500 });
  }
}
