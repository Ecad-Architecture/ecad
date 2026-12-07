import {NextRequest,NextResponse} from "next/server";
import {recordAndNotifyPublicationOrder} from "@/lib/publications/recordAndNotifyPublicationOrder.server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) return NextResponse.json({success:false,message:"Payment service is unavailable."},{status:503});
    const body = await request.json();
    const reference = String(body.reference ?? "").trim();
    if (!reference || reference.length > 120) return NextResponse.json({success:false,message:"Payment reference is required."},{status:400});

    const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,{
      method:"GET",headers:{Authorization:`Bearer ${secretKey}`,"Content-Type":"application/json"},cache:"no-store",
    });
    const result = await response.json();
    if (!response.ok || !result.status || !result.data) return NextResponse.json({success:false,message:"Unable to verify payment."},{status:400});

    const transaction = result.data;
    const metadata = transaction.metadata ?? {};
    const quantity = Number(metadata.quantity);
    const unitPrice = Number(metadata.unit_price);
    const expectedAmount = quantity * unitPrice * 100;
    const validPayment = transaction.status === "success" &&
      transaction.currency === "NGN" &&
      metadata.publication === "Thirty Years of Impact" &&
      Number.isSafeInteger(quantity) && quantity >= 1 &&
      Number.isSafeInteger(unitPrice) && unitPrice === 150000 &&
      transaction.amount === expectedAmount;

    if (!validPayment) return NextResponse.json({success:false,message:"Payment verification failed."},{status:400});

    const customer = metadata.customer ?? {};
    const delivery = metadata.delivery ?? {};
    const order = {
      reference:String(transaction.reference),email:String(transaction.customer?.email ?? ""),
      customerName:String(customer.full_name ?? ""),phone:String(customer.phone ?? ""),
      country:String(delivery.country ?? ""),state:String(delivery.state ?? ""),
      city:String(delivery.city ?? ""),address:String(delivery.address ?? ""),
      notes:String(delivery.notes ?? ""),courier:String(delivery.courier ?? "DHL Express"),
      courierFeeStatus:String(delivery.courier_fee_status ?? "pending_quote"),
      courierFeePayer:String(delivery.courier_fee_payer ?? "buyer"),
      courierPaymentStatus:String(delivery.courier_payment_status ?? "unpaid"),
      quantity,amount:transaction.amount/100,currency:String(transaction.currency),
    };

    let emailStatus = "pending_setup";
    try {
      const result = await recordAndNotifyPublicationOrder(order);
      emailStatus = result.emailStatus;
    } catch (error) {
      console.error("[publications] Order record/notification failed.",error);
      emailStatus = "pending_setup_or_failed";
    }

    return NextResponse.json({
      success:true,message:"Payment verified successfully.",reference:order.reference,email:order.email,
      customer:{fullName:order.customerName,phone:order.phone},
      delivery:{country:order.country,state:order.state,city:order.city,address:order.address,notes:order.notes,
        courier:order.courier,courierFeeStatus:order.courierFeeStatus,courierFeePayer:order.courierFeePayer,
        courierPaymentStatus:order.courierPaymentStatus},
      quantity,amount:order.amount,currency:order.currency,emailStatus,
    });
  } catch (error) {
    console.error("Payment verification error:",error);
    return NextResponse.json({success:false,message:"An unexpected error occurred."},{status:500});
  }
}
