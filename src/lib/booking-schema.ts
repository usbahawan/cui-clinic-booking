import { z } from "zod";

/** Used by the form in the browser and again by the Route Handler on the server. */
export const bookingSchema = z.object({
  resourceId: z.number({ error: "Choose a clinic slot" }).int().positive("Choose a clinic slot"),
  reason: z
    .string({ error: "Tell the doctor why you are coming" })
    .trim()
    .min(5, "Tell the doctor why you are coming (at least 5 characters)")
    .max(200, "Keep the reason under 200 characters"),
});

export type BookingInput = z.infer<typeof bookingSchema>;
export type BookingErrors = Partial<Record<keyof BookingInput, string>>;

/** First message for each field. */
export function fieldErrors(error: z.ZodError<BookingInput>): BookingErrors {
  const { fieldErrors } = z.flattenError(error);
  return { resourceId: fieldErrors.resourceId?.[0], reason: fieldErrors.reason?.[0] };
}
