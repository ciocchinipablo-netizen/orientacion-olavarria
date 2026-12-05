import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const CATEGORIES = ['Elegir', 'Herramientas', 'Para padres', 'Cambiar', 'Familia', 'Reflexión'] as const;

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.md' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    date: z.coerce.date(),
    category: z.enum(CATEGORIES),
    excerpt: z.string(),
    image: image().optional(),
    imageAlt: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

// Page copy edited from the CMS ("Páginas"): one YAML file per page in src/content/pages/.
// One collection per page so each gets its own typed schema. Text fields marked `md` are
// inline Markdown, rendered with src/lib/markdown.ts.
const pageFile = (name: string) => glob({ base: './src/content/pages', pattern: `${name}.yml` });
const seo = z.object({ title: z.string(), description: z.string() });
const card = z.object({ title: z.string(), text: z.string() /* md */ });
const step = z.object({ when: z.string(), title: z.string(), text: z.string() /* md */ });
const closing = z.object({ title: z.string(), lead: z.string() /* md */, cta: z.string() });

const pageInicio = defineCollection({
  loader: pageFile('inicio'),
  schema: ({ image }) => z.object({
    seo,
    hero: z.object({
      image: image(),
      image_alt: z.string().default(''),
      eyebrow: z.string(),
      title: z.string() /* md */,
      lead: z.string() /* md */,
      cta_primary: z.string(),
      cta_secondary: z.string(),
      note: z.string(),
    }),
    audience: z.object({ eyebrow: z.string(), title: z.string(), cards: z.array(card).min(1) }),
    process: z.object({ eyebrow: z.string(), title: z.string(), lead: z.string() /* md */, steps: z.array(step).min(1) }),
    blog: z.object({
      eyebrow: z.string(),
      title: z.string(),
      empty_meta: z.string(),
      empty_title: z.string(),
      empty_text: z.string() /* md */,
      cta: z.string(),
    }),
    closing,
  }),
});

const pageProceso = defineCollection({
  loader: pageFile('proceso'),
  schema: z.object({
    seo,
    hero: z.object({ eyebrow: z.string(), title: z.string(), lead: z.string() /* md */ }),
    facts: z.array(card).min(1),
    stages: z.object({ eyebrow: z.string(), title: z.string(), steps: z.array(step).min(1) }),
    nots: z.object({ eyebrow: z.string(), title: z.string(), items: z.array(card).min(1) }),
    closing,
  }),
});

const pageSobreMi = defineCollection({
  loader: pageFile('sobre-mi'),
  schema: ({ image }) => z.object({
    seo,
    photo: image(),
    photo_alt: z.string(),
    eyebrow: z.string(),
    title: z.string(),
    lead: z.string() /* md */,
    bio: z.string().default('') /* md, multi-paragraph; hidden while empty */,
    facts: z.array(z.object({ label: z.string(), value: z.string() })).min(1),
  }),
});

const pageContacto = defineCollection({
  loader: pageFile('contacto'),
  schema: z.object({
    seo,
    eyebrow: z.string(),
    title: z.string(),
    lead: z.string() /* md */,
  }),
});

export const collections = { blog, pageInicio, pageProceso, pageSobreMi, pageContacto };
