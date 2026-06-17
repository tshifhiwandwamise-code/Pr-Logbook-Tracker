import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { renderToStream } from "@react-pdf/renderer";
import React from "react";
import { LogReportPDF } from "@/components/reports/LogReportPDF";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  // Fetch log details
  const { data: log, error } = await supabase
    .from("monthly_logs")
    .select(`
      *,
      projects (project_name, client, location, start_date, end_date),
      registration_tracks (track_type, target_category)
    `)
    .eq("id", params.id)
    .single();

  if (error || !log) {
    return new NextResponse("Log not found", { status: 404 });
  }

  // Fetch the candidate profile for the PDF header (only fields that exist in the schema)
  const { data: profile } = await supabase
    .from("user_profiles")
    .select("candidate_name, current_role, employer")
    .eq("user_id", user.id)
    .eq("workspace_id", log.workspace_id)
    .is("target_registration_category", null)
    .maybeSingle();

  // Generate the PDF stream
  const stream = await renderToStream(<LogReportPDF log={log} profile={profile} />);

  return new NextResponse(stream as unknown as ReadableStream, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="Log_Report_${log.year}_${log.month}.pdf"`,
    },
  });
}
