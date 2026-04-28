import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Unesite ispravnu email adresu."),
  password: z.string().min(8, "Lozinka mora imati najmanje 8 karaktera."),
});

export const createCommunitySchema = z.object({
  address: z.string().min(3, "Adresa je obavezna."),
  pib: z.string().min(8, "PIB je obavezan."),
  mb: z.string().min(6, "MB je obavezan."),
  chargeInfo: z.string().min(3, "Zaduženje je obavezno."),
});

export const createWorkOrderSchema = z.object({
  communityId: z.string().min(1, "Izaberite stambenu zajednicu."),
  contactPerson: z.string().min(2, "Kontakt osoba je obavezna."),
  phone: z.string().min(6, "Broj telefona je obavezan."),
  issue: z.string().min(5, "Opis kvara je obavezan."),
});

export const workOrderStatusSchema = z.object({
  status: z.enum(["OPEN", "ON_HOLD", "IMPOSSIBLE"]),
});

export const completeWorkOrderSchema = z.object({
  executorName: z.string().min(2, "Ime i prezime izvršioca je obavezno."),
  material: z.string().min(2, "Materijal je obavezan."),
  amountCharged: z.string().min(1, "Naplaćeno je obavezno."),
  completionSummary: z.string().min(5, "Opis završetka je obavezan."),
  finishedAt: z.string().min(1, "Vreme završetka je obavezno."),
});

