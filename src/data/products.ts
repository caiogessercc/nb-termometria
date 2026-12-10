export interface Product {
    slug: string;
    name: string;
    summary: string;
    image: string;
}

export const PRODUCTS: readonly Product[] = [
    {
        slug: "cabo-pendulo",
        name: "Cabo Pêndulo",
        summary: "Precisão e confiança na medição de temperatura.",
        image: "cabo-pendulo.webp",
    },
    {
        slug: "cabo-sensor-termopar-tipo-k",
        name: "Cabo Sensor Termopar Tipo K",
        summary: "Precisão e resistência na medição térmica.",
        image: "cabo-sensor-termopar.webp",
    },
    {
        slug: "termometro-digital-td4a",
        name: "Termômetro Digital TD4A",
        summary: "Controle preciso em múltiplos pontos de temperatura.",
        image: "termometro-digital-td4a.webp",
    },
    {
        slug: "sensor-de-nivel-rotativo",
        name: "Sensor de Nível Rotativo",
        summary: "Segurança e precisão no controle de nível.",
        image: "sensor-de-nivel-rotativo.webp",
    },
    {
        slug: "termometria-thermo",
        name: "Thermo Smart",
        summary: "Controle inteligente da temperatura.",
        image: "thermo-smart.webp",
    },
    {
        slug: "caixas-de-tomadas-inteligentes",
        name: "Caixas de Tomadas Inteligentes",
        summary: "Praticidade e durabilidade em campo.",
        image: "caixas-de-tomadas-inteligentes.webp",
    },
];
