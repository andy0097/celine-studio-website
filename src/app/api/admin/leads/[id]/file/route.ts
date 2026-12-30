import { getAdmin, unauthorized } from "@/lib/admin/auth";
import { blobConfigured, readLeadFile } from "@/lib/leads/blob";
import { leadFolder } from "@/lib/leads/files";
import { isLeadId } from "@/lib/leads/store";

/** Hands one of a lead's files to the admin's Leads tool; the store itself is private. */
export async function GET(request: Request, { params }: RouteContext<"/api/admin/leads/[id]/file">) {
  if (!(await getAdmin(request))) return unauthorized();
  if (!blobConfigured) return Response.json({ error: "The file store is not connected (BLOB_READ_WRITE_TOKEN)." }, { status: 503 });
  const { id } = await params;
  const path = new URL(request.url).searchParams.get("path") ?? "";
  if (!isLeadId(id) || !path.startsWith(leadFolder(id)) || path.includes("..")) return Response.json({ error: "No such file." }, { status: 404 });
  try {
    const file = await readLeadFile(path);
    if (file?.statusCode !== 200) return Response.json({ error: "No such file." }, { status: 404 });
    return new Response(file.stream, {
      headers: { "Content-Type": file.blob.contentType, "Content-Disposition": "attachment", "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("[admin/leads/:id/file]", error);
    return Response.json({ error: "Could not read the file." }, { status: 502 });
  }
}
