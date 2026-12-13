import { z } from 'zod';

export const zonePlanSchema = z.object({
  festival_id: z.number().int().positive(),
  zone_tarifaire_id: z.number().int().positive(),
  nom: z.string().min(1),
  nb_tables_total: z.number().int().nonnegative(),
});

export type ZonePlanInput =
  z.infer<typeof zonePlanSchema>;