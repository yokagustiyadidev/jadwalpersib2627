import { NextResponse } from "next/server";
import { getData } from "../../../lib/db.js";

export const dynamic = "force-dynamic";

// Data publik: jadwal, hasil, klasemen.
export async function GET() {
  try {
    const data = await getData();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: "Gagal membaca data.", detail: String(error?.message || error) },
      { status: 500 },
    );
  }
}
