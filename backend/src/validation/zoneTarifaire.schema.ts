import { z } from 'zod';

export const zoneTarifaireSchema = z.object({
  festival_id: z.number().int().positive(),
  nom: z.string().min(1),

  nb_tables_total: z.number().int().positive(),

  surface_m2_par_table: z
    .number()
    .positive(),

  prix_table_centimes: z
    .number()
    .int()
    .nonnegative(),

  prix_m2_centimes: z
    .number()
    .int()
    .nonnegative(),
});

export type ZoneTarifaireInput =
  z.infer<typeof zoneTarifaireSchema>;