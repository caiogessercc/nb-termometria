import { getCollection, render } from "astro:content";
import type { CollectionEntry } from "astro:content";
import { DEFAULT_LOCALE, type Locale } from "./locales.ts";

type RenderedText = Awaited<ReturnType<typeof render>>;

export interface LocalizedProduct {
    id: string;
    order: number;
    image: CollectionEntry<"produtos">["data"]["image"];
    card: string;
    name: string;
    summary: string;
    imageAlt: string;
    hasText: boolean;
    renderText: () => Promise<RenderedText>;
}

function hasBody(body: string | undefined): boolean {
    return (body ?? "").trim().length > 0;
}

export async function getProducts(locale: Locale): Promise<LocalizedProduct[]> {
    const entries = (await getCollection("produtos")).sort((a, b) => a.data.order - b.data.order);
    const translations = new Map(
        (await getCollection("produtosTraduzidos"))
            .filter(({ id }) => id.startsWith(`${locale}/`))
            .map((entry) => [entry.id.slice(locale.length + 1), entry] as const),
    );

    return entries.map((entry) => {
        const { order, image, card } = entry.data;
        if (locale === DEFAULT_LOCALE) {
            const { name, summary, imageAlt } = entry.data;
            return {
                id: entry.id,
                order,
                image,
                card,
                name,
                summary,
                imageAlt,
                hasText: hasBody(entry.body),
                renderText: () => render(entry),
            };
        }
        const translation = translations.get(entry.id);
        if (translation === undefined) {
            throw new Error(`Falta a tradução do produto "${entry.id}" para "${locale}".`);
        }
        const { name, summary, imageAlt } = translation.data;
        return {
            id: entry.id,
            order,
            image,
            card,
            name,
            summary,
            imageAlt,
            hasText: hasBody(translation.body),
            renderText: () => render(translation),
        };
    });
}
