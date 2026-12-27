import type { APIRoute } from "astro";
import { avatarSvg, isAvatarLook } from "../../../../lib/avatar";

export const GET: APIRoute = ({ params }) => {
  const look = params.look?.replace(/-masked$/, "");
  return isAvatarLook(look) && params.id && /^\d{1,10}$/.test(params.id)
    ? new Response(avatarSvg(look, Number(params.id), look !== params.look), {
        headers: {
          "Content-Type": "image/svg+xml",
          "Cache-Control": "public, max-age=604800",
        },
      })
    : new Response("Not found", { status: 404 });
};
