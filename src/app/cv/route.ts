import { NextResponse } from "next/server";
import { getActiveCvUrl } from "@/lib/settings";

export async function GET(request: Request) {
  const url = await getActiveCvUrl();
  // Falls back to the PDF already in public/cv if none is uploaded yet.
  return NextResponse.redirect(
    url ?? new URL("/cv/Izza_Iftikhar_CV.pdf", request.url)
  );
}