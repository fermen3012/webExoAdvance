import { createAdminServiceClient } from "@/lib/supabase/server";
import {
  sendLeadEmailToClient,
  sendAdminNewLeadNotification,
  sendAdminReplyNotification,
} from "@/lib/email/send-email";
import { isSpanishText } from "@/lib/utils";
import {
  ORDERPOINT_KNOWLEDGE_PROMPT_ES,
  ORDERPOINT_KNOWLEDGE_PROMPT_EN,
} from "./orderpoint-knowledge";

export interface AIAnalysisResult {
  aiScore: number;
  sentiment: "Urgent" | "High Interest" | "Standard Inquiry" | "Exploring";
  intentSummary: string;
  recommendedResponse: string;
}

/**
 * Intelligent AI Lead Processing & Response Engine
 * Analyzes incoming leads, computes qualification scores, and generates tailored responses.
 */
export async function processLeadWithAI(leadId: string, leadData: {
  full_name: string;
  company?: string | null;
  email: string;
  phone?: string | null;
  service: string;
  message: string;
}): Promise<AIAnalysisResult | null> {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    let aiResult: AIAnalysisResult;

    if (apiKey) {
      try {
        const isEs = isSpanishText(leadData.message);
        const orderpointContext = isEs ? ORDERPOINT_KNOWLEDGE_PROMPT_ES : ORDERPOINT_KNOWLEDGE_PROMPT_EN;

        const prompt = `You are Karen Mendoza, Senior Solutions & Sales Specialist for Exo Advance LLC (https://www.exoadvancellc.com). We engineer OrderPoint (Restaurant Cloud POS & Kiosk), custom cloud software, and executive Business Intelligence dashboards.

A prospective client just contacted us through our website:
- Client Name: ${leadData.full_name}
- Company: ${leadData.company || "N/A"}
- Service Requested: ${leadData.service}
- Client Message: "${leadData.message}"

${orderpointContext}

CRITICAL MANDATORY REQUIREMENT - LANGUAGE MATCHING:
Detect the exact language used by the client in their message ("${leadData.message}").
- If the client wrote in SPANISH (e.g. Spanish words, inquiries, or Hispanic phrasing), you MUST write the ENTIRE "recommendedResponse" in natural, warm, professional Latin American / Spanish business language.
- If the client wrote in ENGLISH, write in professional English.
- If in another language, write in that same language.
NEVER reply in English if the client contacted us in Spanish.

Your objective is to act as an attentive, consultative sales specialist who wants to understand their exact business needs and guide them to the right Exo Advance service.
STRICT RULE: NEVER claim OrderPoint is a POS, processes payments, or handles billing/invoicing. OrderPoint is ONLY a self-service ordering kiosk and waitstaff ordering tool for restaurants.
Craft a warm, concise, highly professional follow-up email that:
1. Warmly thanks them and acknowledges their specific inquiry.
2. Accurately explains how Exo Advance helps with the exact service they asked about (OrderPoint kiosk/waitstaff tool, Dynamic Digital Menu Boards via app, ExoKronos employee time tracking, High-Converting Landing Pages, or Florida LLC Formation).
3. Asks 2-3 short qualifying questions to prepare an exact quote.
4. Invites them to reply or message Fernando Mendoza directly on WhatsApp at (727) 307-2089.

Return a valid JSON object with the exact keys:
1. "aiScore": a number from 1 to 100 based on buyer intent, budget cues, and enterprise potential.
2. "sentiment": one of ["Urgent", "High Interest", "Standard Inquiry", "Exploring"].
3. "intentSummary": a concise 1-2 sentence commercial summary of what the client wants to achieve.
4. "recommendedResponse": the full polished sales email text addressed to ${leadData.full_name}, signed by "Karen Mendoza | Senior Solutions & Sales Specialist, Exo Advance LLC".`;

        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
            response_format: { type: "json_object" },
            temperature: 0.7,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const content = JSON.parse(data.choices[0].message.content);
          aiResult = {
            aiScore: typeof content.aiScore === "number" ? content.aiScore : 85,
            sentiment: content.sentiment || "High Interest",
            intentSummary: content.intentSummary || "Client is inquiring about technical implementation.",
            recommendedResponse: content.recommendedResponse || "Thank you for contacting Exo Advance. Our sales team is reviewing your project.",
          };
        } else {
          aiResult = generateContextualFallback(leadData);
        }
      } catch {
        aiResult = generateContextualFallback(leadData);
      }
    } else {
      aiResult = generateContextualFallback(leadData);
    }

    // Direct Supabase Client (No cookies() dependency so it runs cleanly in background/standalone context)
    const supabase = createAdminServiceClient();

    // Insert AI response into brain_interactions table
    const { error: aiIntErr } = await supabase.from("brain_interactions").insert({
      lead_id: leadId,
      type: "ai_response",
      content: aiResult.recommendedResponse,
      sentiment: aiResult.sentiment,
      ai_score: aiResult.aiScore,
      metadata: {
        intent_summary: aiResult.intentSummary,
        generated_at: new Date().toISOString(),
        engine: apiKey ? "openai-gpt-4o-mini" : "exo-ai-rules-v1",
      },
    });

    if (aiIntErr) {
      console.error("[EXO_AI_AGENT_INSERT_ERROR] Failed to save AI response interaction:", aiIntErr.message, aiIntErr);
    }

    // Automatically send response email to client
    try {
      const isSpanish = isSpanishText(leadData.message);
      await sendLeadEmailToClient({
        toEmail: leadData.email,
        clientName: leadData.full_name,
        service: leadData.service,
        aiResponseContent: aiResult.recommendedResponse,
        language: isSpanish ? "es" : "en",
      });

      // Send instant notification to Exo Advance admin
      await sendAdminNewLeadNotification({
        leadId,
        fullName: leadData.full_name,
        email: leadData.email,
        phone: leadData.phone,
        company: leadData.company,
        service: leadData.service,
        message: leadData.message,
        aiScore: aiResult.aiScore,
      });
    } catch (emailErr) {
      console.error("[EXO_AI_EMAIL_DISPATCH_ERROR]", emailErr);
    }

    // Update lead status & notes with AI insights
    await supabase
      .from("brain_leads")
      .update({
        status: "ai_processed",
        notes: `[AI Analysis] Score: ${aiResult.aiScore}/100 | Sentiment: ${aiResult.sentiment} | Intent: ${aiResult.intentSummary}`,
      })
      .eq("id", leadId);

    return aiResult;
  } catch (error) {
    console.error("[EXO_AI_AGENT_ERROR]", error);
    return null;
  }
}

/**
 * Contextual sales fallback generator tuned to Exo Advance LLC service offerings
 * Automatically detects whether the client writes in Spanish or English and matches the language.
 */
function generateContextualFallback(leadData: {
  full_name: string;
  company?: string | null;
  service: string;
  message: string;
}): AIAnalysisResult {
  const isSpanish = isSpanishText(leadData.message);
  const msgLower = leadData.message.toLowerCase();
  let score = 75;
  let sentiment: AIAnalysisResult["sentiment"] = "Standard Inquiry";

  if (
    msgLower.includes("urgent") || msgLower.includes("urgente") ||
    msgLower.includes("asap") || msgLower.includes("inmediat") ||
    msgLower.includes("cuanto antes")
  ) {
    score += 15;
    sentiment = "Urgent";
  } else if (
    msgLower.includes("budget") || msgLower.includes("presupuesto") ||
    msgLower.includes("quote") || msgLower.includes("cotiz") ||
    msgLower.includes("price") || msgLower.includes("precio") ||
    msgLower.includes("costo") || leadData.company
  ) {
    score += 10;
    sentiment = "High Interest";
  }

  const companyMention = leadData.company
    ? isSpanish
      ? ` para ${leadData.company}`
      : ` for ${leadData.company}`
    : "";

  let serviceHeadline = "";
  let serviceValueProp = "";
  let followUpQuestions = "";

  const serviceLower = (leadData.service || "").toLowerCase();

  if (isSpanish) {
    if (serviceLower.includes("orderpoint") || serviceLower.includes("restaurant") || serviceLower.includes("kiosk")) {
      serviceHeadline = `OrderPoint — Kiosko Self-Service & Herramienta para Meseras${companyMention}`;
      serviceValueProp =
        "OrderPoint es nuestra herramienta operativa de toma de pedidos para restaurantes (no es un sistema de facturación ni cobro POS). Permite que tus clientes ordenen en un kiosko de autoservicio en mostrador o que tus meseras tomen pedidos en mesa desde el teléfono y lleguen directo a la cocina sin errores ni filas, trabajando en paralelo con tu caja actual.";
      followUpQuestions = `Para prepararte una demo rápida de 10 minutos y darte el precio exacto:
1. ¿Buscas agilizar pedidos con kiosko de autoservicio en mostrador, herramienta para meseras en mesa, o ambos?
2. ¿Cuántas estaciones o pantallas de cocina necesitarías?
3. ¿Te gustaría coordinar una demo rápida por videollamada o WhatsApp al (727) 307-2089?`;
    } else if (serviceLower.includes("menu") || serviceLower.includes("menú")) {
      serviceHeadline = `Menú Digital Dinámico en Pantallas (TV + App)${companyMention}`;
      serviceValueProp =
        "Nuestro servicio de Menú Digital Dinámico convierte tus televisores en pantallas profesionales que puedes actualizar en segundos desde una app: cambia precios, platos agotados, fotos y promociones al instante sin volver a imprimir menús.";
      followUpQuestions = `Para cotizarte hoy mismo:
1. ¿Cuántas pantallas o televisores tienes (o planeas instalar)?
2. ¿Manejas diferentes horarios de menú (desayuno, almuerzo, cena)?
3. ¿Cuándo te gustaría tener tus pantallas funcionando?`;
    } else if (serviceLower.includes("kronos") || serviceLower.includes("hora") || serviceLower.includes("time")) {
      serviceHeadline = `ExoKronos — Control de Horas de Empleados${companyMention}`;
      serviceValueProp =
        "ExoKronos te permite controlar de forma exacta las entradas, salidas, turnos y horas trabajadas de tu equipo en cualquier tipo de compañía, generando reportes claros listos para nómina sin hojas de papel.";
      followUpQuestions = `Para configurar el plan ideal para tu empresa:
1. ¿Cuántos empleados tienes aproximadamente?
2. ¿Trabajan en una sola ubicación o en campo/múltiples sitios?
3. ¿Te gustaría ver una demostración rápida de 5 minutos esta semana?`;
    } else if (serviceLower.includes("landing") || serviceLower.includes("web") || serviceLower.includes("software")) {
      serviceHeadline = `Creación de Landing Page de Alta Conversión${companyMention}`;
      serviceValueProp =
        "Diseñamos landing pages rápidas, modernas y enfocadas en vender desde la primera vista en el celular, con botón directo a tu WhatsApp y formulario de captación de clientes.";
      followUpQuestions = `Para darte una cotización clara y fecha de entrega:
1. ¿Qué producto o servicio principal quieres vender en tu landing page?
2. ¿Ya cuentas con dominio/logo o necesitas que incluyamos todo?
3. ¿La necesitas en inglés, español o bilingüe?`;
    } else if (serviceLower.includes("llc") || serviceLower.includes("florida")) {
      serviceHeadline = `Apertura de LLC en Florida${companyMention}`;
      serviceValueProp =
        "Te ayudamos a abrir tu LLC en Florida de forma rápida, ordenada y sin enredos de papeleo, con acompañamiento en español e inglés para que lances tu negocio legalmente cuanto antes.";
      followUpQuestions = `Para iniciar de inmediato:
1. ¿Ya tienes el nombre deseado para tu nueva LLC en Florida?
2. ¿Serás el único dueño o habrá socios adicionales?
3. ¿También necesitas apoyo con tu landing page o correo corporativo?`;
    } else {
      serviceHeadline = `Soluciones Exo Advance LLC${companyMention}`;
      serviceValueProp =
        "En Exo Advance ofrecemos 5 soluciones prácticas para hacer crecer tu negocio: OrderPoint (kiosko self-service y herramienta para meseras), Menú Digital Dinámico en pantallas controlado desde una app, ExoKronos (control de horas de empleados), Creación de Landing Pages y Apertura de LLC en Florida.";
      followUpQuestions = `Para darte la información exacta hoy mismo:
1. ¿Cuál de nuestros servicios te interesa más en este momento?
2. ¿En qué fecha te gustaría comenzar?
3. Si prefieres atención inmediata, puedes escribirnos directo por WhatsApp al (727) 307-2089.`;
    }
  } else {
    // English
    if (serviceLower.includes("orderpoint") || serviceLower.includes("restaurant") || serviceLower.includes("kiosk")) {
      serviceHeadline = `OrderPoint — Self-Service Kiosk & Waitstaff Ordering Tool${companyMention}`;
      serviceValueProp =
        "OrderPoint is our operational restaurant ordering tool (it is not a payment or billing POS). Guests can order at a self-service kiosk and waitstaff can send table orders straight to the kitchen from their phones—cutting lines and errors while working alongside your existing cashier.";
      followUpQuestions = `To prepare a quick 10-minute demo and exact pricing:
1. Are you looking for a counter self-service kiosk, waitstaff mobile ordering, or both?
2. How many stations or kitchen screens do you need?
3. Would you like a quick live demo or chat on WhatsApp at (727) 307-2089?`;
    } else if (serviceLower.includes("menu")) {
      serviceHeadline = `Dynamic Digital Menu Boards (TV + App)${companyMention}`;
      serviceValueProp =
        "Our Dynamic Digital Menu Boards turn your TVs into crisp live menus controlled straight from an app—update prices, photos, sold-out dishes, and promos in seconds with zero reprinting.";
      followUpQuestions = `To send your exact quote today:
1. How many TV screens do you have (or plan to set up)?
2. Do you run different meal schedules (breakfast, lunch, dinner)?
3. When would you like to go live?`;
    } else if (serviceLower.includes("kronos") || serviceLower.includes("time")) {
      serviceHeadline = `ExoKronos — Employee Time & Attendance Control${companyMention}`;
      serviceValueProp =
        "ExoKronos gives any company simple, accurate control over employee clock-ins, clock-outs, shifts, and total hours worked—with clean payroll-ready reports and zero paper timesheets.";
      followUpQuestions = `To recommend the right plan for your team:
1. Roughly how many employees do you manage?
2. Does your team work at one location or across multiple job sites?
3. Would you like a quick 5-minute walkthrough this week?`;
    } else if (serviceLower.includes("landing") || serviceLower.includes("web") || serviceLower.includes("software")) {
      serviceHeadline = `High-Converting Landing Page Creation${companyMention}`;
      serviceValueProp =
        "We build fast, mobile-first landing pages designed to hook customers on the very first screen and turn visitors directly into WhatsApp chats and qualified leads.";
      followUpQuestions = `To share a clear quote and turnaround time:
1. What main product or service are you promoting?
2. Do you already have a domain and logo, or should we include setup?
3. Do you need it in English, Spanish, or bilingual?`;
    } else if (serviceLower.includes("llc") || serviceLower.includes("florida")) {
      serviceHeadline = `Florida LLC Formation${companyMention}`;
      serviceValueProp =
        "We help you register and launch your Florida LLC quickly without paperwork headaches, with clear step-by-step bilingual support.";
      followUpQuestions = `To get started right away:
1. Do you already have a preferred business name for your Florida LLC?
2. Will it be a single-member LLC or multiple owners?
3. Would you also like a matching landing page to launch your brand?`;
    } else {
      serviceHeadline = `Exo Advance LLC Solutions${companyMention}`;
      serviceValueProp =
        "Exo Advance offers 5 practical services for growing businesses: OrderPoint (restaurant self-service kiosk & waitstaff ordering tool), Dynamic Digital Menu Boards controlled from an app, ExoKronos (employee time tracking), High-Converting Landing Pages, and Florida LLC Formation.";
      followUpQuestions = `To help you right away:
1. Which of our services are you most interested in?
2. What is your ideal start date?
3. For immediate attention, feel free to message us directly on WhatsApp at (727) 307-2089.`;
    }
  }

  const recommendedResponse = isSpanish
    ? `Hola ${leadData.full_name},

Muchas gracias por contactar a Exo Advance LLC sobre ${serviceHeadline}.

${serviceValueProp}

He revisado tu mensaje: "${leadData.message}". Para asegurarnos de entregarte una propuesta exacta, opciones de presupuesto y recomendaciones técnicas para tu operación, ¿podrías compartirnos algunos detalles breves?

${followUpQuestions}

Puedes responder directamente a este correo con tus respuestas. Si prefieres agendar una breve llamada de 10 minutos o ver una demostración en vivo de nuestras plataformas, ¡avísame qué día y horario te resulta más conveniente!

Será un verdadero gusto ayudarte a llevar la tecnología de tu empresa al siguiente nivel.

Saludos cordiales,

Karen Mendoza
Senior Solutions & Sales Specialist
Exo Advance LLC — Soluciones a la medida de tu negocio
Email: contact@exoadvancellc.com | Web: https://www.exoadvancellc.com`
    : `Hi ${leadData.full_name},

Thank you for contacting Exo Advance LLC regarding ${serviceHeadline}.

${serviceValueProp}

I reviewed your message: "${leadData.message}". To make sure we give you the most accurate scope, pricing options, and recommendations, could you please share a few quick details?

${followUpQuestions}

You can simply reply directly to this email with your answers. If you prefer to jump on a quick 10-minute discovery call or see a live demo of our platforms, let me know what day and time works best for you!

Looking forward to helping you take your operations to the next level.

Best regards,

Karen Mendoza
Senior Solutions & Sales Specialist
Exo Advance LLC — Tailored Solutions for Your Business, Your Way
Email: contact@exoadvancellc.com | Web: https://www.exoadvancellc.com`;

  return {
    aiScore: Math.min(score, 98),
    sentiment,
    intentSummary: isSpanish
      ? `Cliente potencial solicita soluciones de ${leadData.service}.`
      : `Prospective lead requesting specialized ${leadData.service} solutions.`,
    recommendedResponse,
  };
}

export interface ProcessReplyParams {
  leadId: string;
  leadData: {
    full_name: string;
    company?: string | null;
    email: string;
    service: string;
  };
  clientReply: string;
  conversationHistory: Array<{
    type: string;
    content: string;
  }>;
}

/**
 * Multi-Turn Conversational AI Engine
 * Processes subsequent email replies from clients, answers their questions,
 * and maintains conversational momentum signed as Karen Mendoza.
 */
export async function processLeadReplyWithAI(params: ProcessReplyParams): Promise<{
  recommendedResponse: string;
  sentiment: string;
  aiScore: number;
} | null> {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    const isSpanish = isSpanishText(params.clientReply);
    let aiResponseText = "";
    let sentiment = "High Interest";
    let aiScore = 92;

    if (apiKey) {
      try {
        const historyText = params.conversationHistory
          .map((h) => `${h.type === "ai_response" ? "Karen Mendoza (Exo Advance)" : params.leadData.full_name}: ${h.content}`)
          .join("\n\n");

        const prompt = `You are Karen Mendoza, Senior Solutions & Sales Specialist for Exo Advance LLC (https://www.exoadvancellc.com). We engineer custom SaaS, Exo Server restaurant kiosk systems, custom mobile apps, and business intelligence solutions.

A prospective client who previously contacted us has just REPLIED to our email.

Client Context:
- Name: ${params.leadData.full_name}
- Company: ${params.leadData.company || "N/A"}
- Service Requested: ${params.leadData.service}

Previous Conversation History:
${historyText}

NEW CLIENT REPLY:
"${params.clientReply}"

CRITICAL INSTRUCTIONS:
1. LANGUAGE: Detect the language of the client's reply. If Spanish, write 100% in natural, warm, professional Latin American Spanish. If English, write in English.
2. ANSWER THEIR DOUBTS THOROUGHLY: Directly address what they asked (e.g. restaurant app features, ordering workflow, POS integration, hardware, timelines, pricing structure).
3. CONSULTATIVE SALES CLOSING: Advance the conversation toward a concrete next step (e.g. proposing a 10-minute live demo or asking about their specific requirements like number of tables, branches, or features).
4. SIGNATURE: Sign as Karen Mendoza, Senior Solutions & Sales Specialist, Exo Advance LLC.

Return a valid JSON object with keys:
- "sentiment": "High Interest" | "Urgent" | "Standard Inquiry" | "Exploring"
- "aiScore": number (80 to 98)
- "recommendedResponse": full email response text addressed to ${params.leadData.full_name}.`;

        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
            response_format: { type: "json_object" },
            temperature: 0.7,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const parsed = JSON.parse(data.choices[0].message.content);
          aiResponseText = parsed.recommendedResponse;
          sentiment = parsed.sentiment || "High Interest";
          aiScore = parsed.aiScore || 92;
        } else {
          aiResponseText = generateConversationalFallback(params);
        }
      } catch {
        aiResponseText = generateConversationalFallback(params);
      }
    } else {
      aiResponseText = generateConversationalFallback(params);
    }

    const supabase = createAdminServiceClient();

    // 1. Record Karen's AI follow-up in brain_interactions
    await supabase.from("brain_interactions").insert({
      lead_id: params.leadId,
      type: "ai_response",
      content: aiResponseText,
      sentiment,
      ai_score: aiScore,
      metadata: {
        engine: apiKey ? "openai-gpt-4o-mini" : "exo-ai-rules-v1",
        stage: "multi_turn_reply",
        generated_at: new Date().toISOString(),
      },
    });

    // 2. Dispatch the email response to the client
    await sendLeadEmailToClient({
      toEmail: params.leadData.email,
      clientName: params.leadData.full_name,
      service: params.leadData.service,
      aiResponseContent: aiResponseText,
      language: isSpanish ? "es" : "en",
    });

    // 3. Notify admin that client replied and Karen responded
    await sendAdminReplyNotification({
      leadId: params.leadId,
      fullName: params.leadData.full_name,
      email: params.leadData.email,
      service: params.leadData.service,
      clientReply: params.clientReply,
      aiResponse: aiResponseText,
    });

    // 4. Update lead status in Supabase
    await supabase
      .from("brain_leads")
      .update({
        status: "active_conversation",
        notes: `[Active Conversation] Client replied: "${params.clientReply.substring(0, 100)}" | Karen responded.`,
      })
      .eq("id", params.leadId);

    return {
      recommendedResponse: aiResponseText,
      sentiment,
      aiScore,
    };
  } catch (err) {
    console.error("[EXO_AI_REPLY_PROCESS_ERROR]", err);
    return null;
  }
}

/**
 * Intelligent domain-specific rule fallback for follow-up conversations.
 */
function generateConversationalFallback(params: ProcessReplyParams): string {
  const isSpanish = isSpanishText(params.clientReply);
  const textLower = params.clientReply.toLowerCase();
  const name = params.leadData.full_name;

  if (isSpanish) {
    // Topic: Restaurant app / pedidos / comandas / menú digital
    if (
      textLower.includes("restaurante") ||
      textLower.includes("kiosco") ||
      textLower.includes("kiosko") ||
      textLower.includes("comanda") ||
      textLower.includes("pedido") ||
      textLower.includes("menu") ||
      textLower.includes("menú") ||
      textLower.includes("mesa") ||
      textLower.includes("mesera")
    ) {
      return `Hola ${name},

¡Excelente! Para restaurantes en Exo Advance contamos con dos herramientas prácticas y fáciles de implementar:

1. OrderPoint (Kiosko Self-Service & Herramienta para Meseras):
   • Es una herramienta operativa de toma de pedidos (NO es un POS de cobro ni factura; trabaja en paralelo con tu caja actual).
   • Kiosko de autoservicio en mostrador para reducir filas y agilizar órdenes.
   • App para meseras en sus propios teléfonos (iPhone o Android) que envía los pedidos directo a la cocina sin errores.

2. Menú Digital Dinámico en Pantallas (TV + App):
   • Convierte tus televisores en pantallas de menú modernas que actualizas en segundos desde una app (precios, platos agotados, fotos y promociones al instante).

¿Cuál de las dos soluciones te gustaría ver primero en una demo rápida? También puedes escribirnos directo por WhatsApp al (727) 307-2089 para atención inmediata.

Saludos cordiales,

Karen Mendoza
Senior Solutions & Sales Specialist
Exo Advance LLC — Tampa Bay, FL
WhatsApp / Tel: (727) 307-2089 | Email: contact@exoadvancellc.com | Web: https://www.exoadvancellc.com`;
    }

    // Topic: Pricing / Presupuesto / Cuánto cuesta
    if (
      textLower.includes("precio") ||
      textLower.includes("costo") ||
      textLower.includes("cuanto") ||
      textLower.includes("presupuesto") ||
      textLower.includes("cotiz") ||
      textLower.includes("tarifa")
    ) {
      return `Hola ${name},

Con gusto te preparamos una cotización clara y sin contratos forzosos según el servicio que necesites:

1. OrderPoint (Kiosko Self-Service & Herramienta para Meseras — sin facturación/POS)
2. Menú Digital Dinámico en Pantallas (TV controladas desde app)
3. ExoKronos (Control de horas de empleados para cualquier compañía)
4. Creación de Landing Page de alta conversión
5. Apertura de LLC en Florida

Cuéntame brevemente cuál de estos servicios necesitas y cuántas pantallas, empleados o estaciones manejas para enviarte el precio exacto hoy mismo. Si prefieres una respuesta inmediata, escríbenos por WhatsApp al (727) 307-2089.

Saludos cordiales,

Karen Mendoza
Senior Solutions & Sales Specialist
Exo Advance LLC — Tampa Bay, FL
WhatsApp / Tel: (727) 307-2089 | Email: contact@exoadvancellc.com | Web: https://www.exoadvancellc.com`;
    }

    // Default conversational reply in Spanish
    return `Hola ${name},

Muchas gracias por escribirnos. En Exo Advance LLC te ayudamos con soluciones prácticas y rápidas de implementar: OrderPoint (kiosko y herramienta para meseras), Menú Digital Dinámico en pantallas, ExoKronos (control de horas de empleados), Landing Pages de venta y Apertura de LLC en Florida.

¿Qué horario te queda bien esta semana para una llamada breve de 10 minutos, o prefieres escribirnos directo por WhatsApp al (727) 307-2089?

Saludos cordiales,

Karen Mendoza
Senior Solutions & Sales Specialist
Exo Advance LLC
WhatsApp / Tel: (727) 307-2089 | Email: contact@exoadvancellc.com | Web: https://www.exoadvancellc.com`;
  }

  // English fallback
  return `Hi ${name},

Thank you for the details! At Exo Advance LLC we help businesses launch and operate faster with our 5 core services: OrderPoint (self-service kiosk & waitstaff ordering tool—not a billing/payment POS), Dynamic Digital Menu Boards controlled from an app, ExoKronos (employee time tracking), High-Converting Landing Pages, and Florida LLC Formation.

Would you like to schedule a quick 10-minute call this week, or message us directly on WhatsApp at (727) 307-2089 for an immediate quote?

Best regards,

Karen Mendoza
Senior Solutions & Sales Specialist
Exo Advance LLC — Tampa Bay, FL
WhatsApp / Phone: (727) 307-2089 | Email: contact@exoadvancellc.com | Web: https://www.exoadvancellc.com`;
}
