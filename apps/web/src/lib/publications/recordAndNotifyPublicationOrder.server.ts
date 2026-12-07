import "server-only";

import {createClient} from "next-sanity";

type Order = {
  reference: string; email: string; customerName: string; phone: string;
  country: string; state: string; city: string; address: string; notes: string;
  quantity: number; amount: number; currency: string;
  courier: string; courierFeeStatus: string; courierFeePayer: string; courierPaymentStatus: string;
};

const endpoint = "https://sendlib.samueltuoyo.com/api/send";

function esc(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c] ?? c));
}

function buildEmail(order: Order, recipient: "customer" | "ecad") {
  const customerIntro = `Hello ${order.customerName}, your payment for the ECAD commemorative publication has been confirmed.`;
  const ecadIntro = "A new publication order has been paid successfully. Please arrange the separate DHL delivery quotation.";
  const rows: Array<[string,string]> = [
    ["Publication", "Thirty Years of Impact"],
    ["Quantity", String(order.quantity)],
    ["Amount paid", `${order.currency} ${order.amount.toLocaleString("en-NG")}`],
    ["Payment reference", order.reference],
    ["Customer", order.customerName],
    ["Customer email", order.email],
    ["Phone", order.phone],
    ["Delivery address", [order.address,order.city,order.state,order.country].filter(Boolean).join(", ")],
    ["Delivery instructions", order.notes || "None"],
    ["Courier", order.courier || "DHL Express"],
    ["Courier fee", "To be quoted and paid separately by the buyer before dispatch"],
  ];
  const html = `<!doctype html><html><body style="margin:0;background:#f4f5f2;padding:24px 12px"><main style="max-width:640px;margin:auto;background:#fff;border:1px solid #e5e7eb"><header style="padding:22px 26px;background:#17643b;color:#fff;font:700 18px Arial,sans-serif">ECAD DESIGN ARCHITECTS</header><section style="padding:26px;font:14px/1.6 Arial,sans-serif;color:#222"><h1 style="font-size:22px">${recipient === "customer" ? "Payment received" : "New paid publication order"}</h1><p>${esc(recipient === "customer" ? customerIntro : ecadIntro)}</p><table style="width:100%;border-collapse:collapse">${rows.map(([k,v]) => `<tr><td style="padding:9px;border-bottom:1px solid #ddd;color:#666">${esc(k)}</td><td style="padding:9px;border-bottom:1px solid #ddd;font-weight:600">${esc(v)}</td></tr>`).join("")}</table><p style="margin-top:22px;color:#555">DHL delivery is quoted and paid separately by the buyer. ECAD will contact the customer with the delivery quotation and payment instructions.</p><p>ECAD Architects</p></section></main></body></html>`;
  const text = rows.map(([k,v]) => `${k}: ${v}`).join("\n");
  return {html,text};
}

async function send(apiKey: string, from: string, to: string, replyTo: string, subject: string, content: {html:string;text:string}) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json"},
    body: JSON.stringify({from,to,replyTo,subject,html:content.html,text:content.text}),
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Sendlib returned HTTP ${response.status}`);
}

export async function recordAndNotifyPublicationOrder(order: Order) {
  const apiKey = process.env.SENDLIB_API_KEY?.trim();
  const from = process.env.CONTACT_EMAIL_FROM?.trim();
  const ecadTo = process.env.CONTACT_EMAIL_TO?.trim();
  const token = process.env.SANITY_API_WRITE_TOKEN?.trim();
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim();
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim();
  if (!apiKey || !from || !ecadTo || !token || !projectId || !dataset) {
    throw new Error("Publication email/order storage environment variables are incomplete.");
  }

  const sanity = createClient({projectId,dataset,apiVersion:"2026-09-17",useCdn:false,token});
  const id = `publication-order-${order.reference}`;
  await sanity.createIfNotExists({
    _id:id,_type:"publicationOrder",reference:order.reference,
    publication:"Thirty Years of Impact",quantity:order.quantity,amount:order.amount,currency:order.currency,
    customerName:order.customerName,customerEmail:order.email,customerPhone:order.phone,
    deliveryCountry:order.country,deliveryState:order.state,deliveryCity:order.city,
    deliveryAddress:order.address,deliveryNotes:order.notes,courier:order.courier,
    courierFeeStatus:order.courierFeeStatus,courierFeePayer:order.courierFeePayer,
    courierPaymentStatus:order.courierPaymentStatus,orderStatus:"paid",emailStatus:"pending",
    createdAt:new Date().toISOString(),
  });

  const jobs = [
    {kind:"customer",to:order.email,replyTo:ecadTo,subject:`ECAD publication payment confirmed — ${order.reference}`},
    {kind:"ecad",to:ecadTo,replyTo:order.email,subject:`New paid publication order — ${order.reference}`},
  ] as const;

  const outcomes:string[]=[];
  for (const job of jobs) {
    const lockId = `publication-email-${job.kind}-${order.reference}`;
    try {
      await sanity.create({_id:lockId,_type:"publicationEmailLock",reference:order.reference,recipientType:job.kind,status:"sending",createdAt:new Date().toISOString()});
    } catch (error) {
      // An existing lock means a prior verification already attempted this email.
      // Do not send again automatically: provider timeouts can be ambiguous.
      outcomes.push("already_attempted");
      continue;
    }
    try {
      const content = buildEmail(order,job.kind);
      await send(apiKey,from,job.to,job.replyTo,job.subject,content);
      await sanity.patch(lockId).set({status:"sent",sentAt:new Date().toISOString()}).commit();
      outcomes.push("sent");
    } catch (error) {
      await sanity.patch(lockId).set({status:"failed",error:error instanceof Error ? error.message.slice(0,180) : "Delivery failed"}).commit().catch(() => undefined);
      outcomes.push("failed");
      console.error("[publications] Notification delivery failed.",error);
    }
  }

  const emailStatus = outcomes.includes("failed") ? "partial_or_failed" : outcomes.every(x => x === "sent") ? "sent" : "attempted";
  await sanity.patch(id).set({emailStatus}).commit();
  return {emailStatus};
}
