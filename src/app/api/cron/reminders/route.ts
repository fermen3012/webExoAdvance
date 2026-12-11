import { NextRequest, NextResponse } from "next/server";
import { createAdminServiceClient } from "@/lib/supabase/server";
import { sendCustomAdminSMS } from "@/lib/sms/send-sms";

/**
 * EXO BRAIN Morning Briefing & Due Reminders Dispatcher
 * Triggered daily by Vercel Cron (0 13 * * * = 8:00 AM EST / 9:00 AM EDT).
 * Protected by CRON_SECRET when configured in environment variables.
 */
export async function GET(req: NextRequest) {
  try {
    const cronSecret = process.env.CRON_SECRET;
    if (cronSecret) {
      const authHeader = req.headers.get("authorization");
      if (authHeader !== `Bearer ${cronSecret}`) {
        return NextResponse.json({ error: "Unauthorized cron invocation" }, { status: 401 });
      }
    }

    const supabase = createAdminServiceClient();
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const { data: dueReminders, error } = await supabase
      .from("brain_reminders")
      .select("id, title, priority, category, due_at, notify_channel")
      .eq("status", "pending")
      .in("notify_channel", ["sms", "both"])
      .lte("due_at", endOfToday.toISOString())
      .order("due_at", { ascending: true })
      .limit(10);

    if (error) {
      console.error("[EXO_CRON_REMINDERS_DB_ERROR]", error.message);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const items = dueReminders || [];
    if (items.length === 0) {
      return NextResponse.json({
        success: true,
        dispatched: false,
        reason: "No pending SMS reminders due today.",
      });
    }

    const lines = items
      .map((r, idx) => `${idx + 1}. [${r.priority.toUpperCase()}] ${r.title}`)
      .join("\n");

    const smsBody = `🧠 [EXO BRAIN — BRIEFING DIARIO]\n📅 Tienes ${items.length} recordatorio(s) para hoy:\n${lines}\n\n🔗 Centro de Mando: exoadvancellc.com/admin/leads`;

    const smsRes = await sendCustomAdminSMS(smsBody);

    if (smsRes.success) {
      const ids = items.map((r) => r.id);
      await supabase
        .from("brain_reminders")
        .update({ notified_at: new Date().toISOString() })
        .in("id", ids);
    }

    return NextResponse.json({
      success: smsRes.success,
      dispatched: smsRes.success,
      reminderCount: items.length,
      smsId: smsRes.id || null,
      error: smsRes.error || null,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Cron execution failed";
    console.error("[EXO_CRON_REMINDERS_FATAL]", errorMsg);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
