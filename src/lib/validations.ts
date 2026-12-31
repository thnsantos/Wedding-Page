import { z } from "zod";
const clean = (value: string) => value.trim().replace(/[<>]/g, "");
export const rsvpSchema = z.object({ fullName: z.string().transform(clean).pipe(z.string().min(3).max(120)), wedding: z.boolean(), kitchenTea: z.boolean(), isPublic: z.boolean(), consent: z.literal(true) }).refine((data) => data.wedding || data.kitchenTea, { message:"Selecione ao menos um evento." });
export const messageSchema = z.object({ fullName: z.string().transform(clean).pipe(z.string().min(3).max(120)), message: z.string().transform(clean).pipe(z.string().min(5).max(700)), giftLabel: z.string().transform(clean).pipe(z.string().min(1).max(120)).optional() });
export const reservationSchema = z.object({ giftId: z.string().regex(/^[a-z0-9-]+$/), fullName: z.string().transform(clean).pipe(z.string().min(3).max(120)) });
export const giftPurchaseSchema = z.object({ giftId: z.string().regex(/^[a-z0-9-]+$/), fullName: z.string().transform(clean).pipe(z.string().min(3).max(120)) });
