import { getAdmin, unauthorized } from "@/lib/admin/auth";
import { listLeads, storeConfigured } from "@/lib/leads/store";

/** Leads for the admin's Leads tool (signed-in editors and administrators only). */
export async function GET(request: Request) {
  if (!(await getAdmin(request))) return unauthorized();
  if (!storeConfigured) return Response.json({ error: "The leads store is not connected (SANITY_API_WRITE_TOKEN)." }, { status: 503 });
  try {
    return Response.json({ leads: await listLeads() });
  } catch (error) {
    console.error("[admin/leads]", error);
    // Admins only: show the store's own message so a setup problem can be fixed without reading server logs
    return Response.json({ error: `Could not load the leads. ${(error as Error).message}` }, { status: 502 });
  }
}
