import { NextResponse } from "next/server";

// Reservation writes remain disabled until server-side spam protection and the
// transactional Supabase integration are configured.
export async function POST() {
  return NextResponse.json({ error: "As reservas online ainda não estão disponíveis." }, { status: 503 });
}
