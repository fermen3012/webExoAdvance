import { NextRequest, NextResponse } from "next/server";
import { createAdminServiceClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limiter";
import { sendCustomAdminSMS } from "@/lib/sms/send-sms";
import { Json } from "@/lib/supabase/types";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function getRequestIP(req: NextRequest): string {
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  const fwdFor = req.headers.get("x-forwarded-for");
  if (fwdFor) return fwdFor.split(",")[0].trim();
  return "127.0.0.1";
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

/**
 * Multi-Site Client Website Lead Ingestion Endpoint
 * Routes leads from any client website into public.web_leads tagged by site_slug.
 */
export async function POST(req: NextRequest) {
  try {
    const ip = getRequestIP(req);
    const rate = checkRateLimit(`web_leads:${ip}`, 10, 10 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: `Rate limit exceeded. Try again in ${rate.resetInSeconds}s.` },
        { status: 429, headers: CORS_HEADERS }
      );
    }

    const body = (await req.json()) as Record<string, unknown>;

    // Silent honeypot check
    const hp = typeof body.website_url_hp === "string" ? body.website_url_hp.trim() : "";
    if (hp.length > 0) {
      return NextResponse.json({ success: true, id: "accepted" }, { status: 200, headers: CORS_HEADERS });
    }

    const siteSlug = typeof body.site_slug === "string" ? body.site_slug.trim().toLowerCase() : "";
    const fullName = typeof body.full_name === "string" ? body.full_name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : null;
    const phone = typeof body.phone === "string" ? body.phone.trim() : null;
    const companyName = typeof body.company_name === "string" ? body.company_name.trim() : null;
    const message = typeof body.message === "string" ? body.message.trim() : null;
    const sourceUrl =
      typeof body.source_url === "string"
        ? body.source_url.trim()
        : req.headers.get("referer") || null;

    if (!siteSlug || !fullName || (!email && !phone)) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields: site_slug, full_name, and email or phone are required.",
        },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const supabase = createAdminServiceClient();
    const metadata: NonNullable<Json> =
      body.metadata && typeof body.metadata === "object" && !Array.isArray(body.metadata)
        ? (body.metadata as NonNullable<Json>)
        : {};

    const { data, error } = await supabase
      .from("web_leads")
      .insert({
        site_slug: siteSlug,
        full_name: fullName,
        email,
        phone,
        company_name: companyName,
        message,
        source_url: sourceUrl,
        status: "new",
        metadata,
      })
      .select("id, site_slug, created_at")
      .single();

    if (error) {
      console.error("[EXO_WEB_LEADS_INSERT_ERROR]", error.message);
      return NextResponse.json(
        { success: false, error: "Failed to persist client website lead." },
        { status: 500, headers: CORS_HEADERS }
      );
    }

    // Best-effort SMS notification to Exo Advance admin
    try {
      await sendCustomAdminSMS(
        `🌐 [WEB LEAD - ${siteSlug}]\n👤 ${fullName}\n📱 ${phone || "N/A"}\n📧 ${email || "N/A"}\n💬 ${message || "Sin mensaje"}`
      );
    } catch {
      // Non-blocking alert failure
    }

    return NextResponse.json(
      { success: true, lead: data },
      { status: 201, headers: CORS_HEADERS }
    );
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Invalid request payload";
    return NextResponse.json(
      { success: false, error: errorMsg },
      { status: 400, headers: CORS_HEADERS }
    );
  }
}
