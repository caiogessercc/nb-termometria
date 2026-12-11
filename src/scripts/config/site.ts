export interface ContactPhone {
    readonly label: string;
    readonly display: string;
    readonly tel: string;
}

export const CONTACT = {
    phones: [
        { label: "Vendas", display: "(66) 98467-5119", tel: "+5566984675119" },
        { label: "Escritório", display: "(66) 2013-2800", tel: "+556620132800" },
    ],
} as const satisfies { readonly phones: readonly ContactPhone[] };
