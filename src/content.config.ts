import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const produtos = defineCollection({
    loader: glob({ pattern: "*.md", base: "./src/content/produtos" }),
    schema: ({ image }) =>
        z.object({
            name: z.string().min(1),
            summary: z.string().min(1),
            order: z.number().int().positive(),
            image: image(),
            imageAlt: z.string().min(1),
            card: z.string().regex(/\.webp$/),
        }),
});

const produtosTraduzidos = defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/produtos-traduzidos" }),
    schema: z
        .object({
            name: z.string().min(1),
            summary: z.string().min(1),
            imageAlt: z.string().min(1),
        })
        .strict(),
});

const faq = defineCollection({
    loader: glob({ pattern: "*.md", base: "./src/content/faq" }),
    schema: z.object({
        question: z.string().min(1),
        order: z.number().int().positive(),
    }),
});

export const collections = { produtos, produtosTraduzidos, faq };
