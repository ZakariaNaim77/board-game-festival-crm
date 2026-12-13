import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string({ error: 'Adresse email requise.' })
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: 'Adresse email invalide.' })),
  motDePasse: z
    .string({ error: 'Mot de passe requis.' })
    .min(1, { error: 'Mot de passe requis.' }),
});

export type LoginInput = z.infer<typeof loginSchema>;