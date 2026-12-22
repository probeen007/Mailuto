import { z } from "zod";

const base = { name: z.string().trim().min(1, "Template name is required").max(100), subject: z.string().trim().min(1, "Subject is required").max(200) };
const big = (what: string) => z.string().min(1, `${what} is required`).max(500_000, `${what} is too long`);

// Colours and links end up inside the email's HTML, so only known shapes get through
const color = z.string().regex(/^#[0-9a-f]{3,8}$/i, "Pick a valid color").optional();
const link = (message: string) => z.string().trim().max(2000).regex(/^(https?:\/\/|mailto:|tel:|\{\{)/i, message);
const align = z.enum(["left", "center", "right"]).optional();
const block = { id: z.string().max(100), order: z.number() };

const blockSchema = z.discriminatedUnion("type", [
  z.object({ ...block, type: z.literal("text"), content: z.string().trim().min(1, "A text block is empty").max(20_000), fontSize: z.number().min(8).max(72).optional(), fontWeight: z.enum(["normal", "bold"]).optional(), textAlign: align, color }),
  z.object({ ...block, type: z.literal("image"), imageUrl: z.string().trim().max(2000).regex(/^(https:\/\/|\{\{)/i, "A picture needs a link that starts with https://"), altText: z.string().max(300).default(""), linkUrl: link("A picture opens a link that is not valid").or(z.literal("")).optional(), width: z.number().min(1).max(2000).optional(), alignment: align }),
  z.object({ ...block, type: z.literal("button"), label: z.string().trim().min(1, "A button has no text").max(100), url: link("A button needs a link that starts with https://"), backgroundColor: color, textColor: color, alignment: align }),
  z.object({ ...block, type: z.literal("spacer"), height: z.number().min(0).max(500) }),
  z.object({ ...block, type: z.literal("divider"), color, thickness: z.number().min(0).max(50).optional() }),
]);
export const blocksInput = z.array(blockSchema).min(1, "Add at least one block").max(200, "Use at most 200 blocks");

/** One of three kinds. The unused fields are cleared, so a template never carries two bodies. */
export function templateInput(body: any) {
  if (body?.isBlockBased === true) {
    const d = z.object({ ...base, blocks: blocksInput }).parse(body);
    return { ...d, body: "", htmlBody: undefined, isBlockBased: true, isHtmlMode: false };
  }
  if (body?.isHtmlMode === true) {
    const d = z.object({ ...base, htmlBody: big("HTML") }).parse(body);
    return { ...d, body: "", blocks: undefined, isBlockBased: false, isHtmlMode: true };
  }
  const d = z.object({ ...base, body: big("Message") }).parse(body);
  return { ...d, htmlBody: undefined, blocks: undefined, isBlockBased: false, isHtmlMode: false };
}
