import { z } from 'zod';

export const festivalSchema = z.object({
  nom: z.string().min(1),
  date_debut: z.iso.date(),
  date_fin: z.iso.date(),
  est_courant: z.boolean().optional(),
  est_publie: z.boolean().optional(),
});

export type FestivalInput = z.infer<typeof festivalSchema>;