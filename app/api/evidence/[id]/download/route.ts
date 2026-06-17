import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * GET /api/evidence/[id]/download
 *
 * Generates a short-lived signed URL for a private evidence file stored in
 * Supabase Storage and redirects the browser to it. This keeps storage paths
 * private — no bucket is ever public.
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const supabase = createClient();

  // Verify the user is authenticated
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  // Fetch the evidence record — RLS ensures the user can only see files
  // from their own workspace
  const { data: file, error } = await supabase
    .from("evidence_files")
    .select("id, file_name, storage_path, workspace_id")
    .eq("id", params.id)
    .is("deleted_at", null)
    .maybeSingle();

  if (error || !file) {
    return new NextResponse("Not found", { status: 404 });
  }

  // If there is no storage_path, this is an external URL record — nothing to download
  if (!file.storage_path) {
    return new NextResponse("This evidence item has no stored file", { status: 400 });
  }

  // Generate a signed URL that expires in 1 hour (3600 seconds)
  const { data: signed, error: signErr } = await supabase.storage
    .from("evidence")
    .createSignedUrl(file.storage_path, 3600, {
      download: file.file_name, // browser gets the original filename
    });

  if (signErr || !signed?.signedUrl) {
    console.error("Signed URL error:", signErr);
    return new NextResponse("Could not generate download link", { status: 500 });
  }

  // Redirect the browser to the signed URL
  return NextResponse.redirect(signed.signedUrl);
}
