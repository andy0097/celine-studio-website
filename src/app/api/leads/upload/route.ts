import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { blobConfigured, blobToken, countLeadFiles } from "@/lib/leads/blob";
import { FILE_TYPES, leadFolder, MAX_FILE_BYTES, MAX_FILES } from "@/lib/leads/files";
import { isLeadId, isOpenLead, storeConfigured } from "@/lib/leads/store";

/**
 * Lets the site-visit form send a file straight to the private Blob store: it
 * gets a short-lived token for one file, only into the folder of a request
 * that is still being filled in, within the type, size and number limits.
 */
export async function POST(request: Request) {
  if (!blobConfigured || !storeConfigured) return Response.json({ error: "Uploads are not connected." }, { status: 503 });
  try {
    const body = (await request.json()) as HandleUploadBody;
    const result = await handleUpload({
      body,
      request,
      token: blobToken,
      onBeforeGenerateToken: async (pathname, leadId) => {
        if (!isLeadId(leadId) || !pathname.startsWith(leadFolder(leadId)) || pathname.includes("..")) throw new Error("Not allowed");
        if (!(await isOpenLead(leadId))) throw new Error("Not allowed");
        if ((await countLeadFiles(leadId)) >= MAX_FILES) throw new Error("Too many files");
        return { allowedContentTypes: FILE_TYPES, maximumSizeInBytes: MAX_FILE_BYTES, addRandomSuffix: true, validUntil: Date.now() + 10 * 60 * 1000 };
      },
    });
    return Response.json(result);
  } catch (error) {
    console.error("[leads] upload refused", error);
    return Response.json({ error: "The file could not be uploaded." }, { status: 400 });
  }
}
