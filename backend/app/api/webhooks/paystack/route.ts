import { prisma } from "@/lib/prisma";
import { errorResponse, HttpError, json, optionsResponse, uuid } from "@/lib/http";
import { PaystackTransaction, verifyPaystackSignature } from "@/lib/paystack";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PaystackWebhook = {
  event?: string;
  data?: PaystackTransaction;
};

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    if (!verifyPaystackSignature(rawBody, request.headers.get("x-paystack-signature"))) {
      throw new HttpError(401, "Invalid payment webhook signature.");
    }

    let payload: PaystackWebhook;
    try {
      payload = JSON.parse(rawBody) as PaystackWebhook;
    } catch {
      throw new HttpError(400, "Webhook body is not valid JSON.");
    }
    if (
      payload.event !== "charge.success" ||
      payload.data?.status !== "success"
    ) {
      return json({ received: true }, 200, request);
    }

    const transaction = payload.data;
    const userId = transaction?.metadata?.userId;
    const metadataDurationDays = transaction?.metadata?.durationDays;
    const rawTrackIds =
      transaction?.metadata?.trackIds ??
      (transaction?.metadata?.trackId ? [transaction.metadata.trackId] : []);
    if (
      !transaction.reference ||
      !userId ||
      !rawTrackIds.length ||
      rawTrackIds.length > 15
    ) {
      throw new HttpError(400, "Payment webhook is missing required transaction data.");
    }
    if (
      metadataDurationDays !== undefined &&
      metadataDurationDays !== null &&
      (!Number.isSafeInteger(metadataDurationDays) ||
        metadataDurationDays < 1 ||
        metadataDurationDays > 3650)
    ) {
      throw new HttpError(400, "Payment duration is invalid.");
    }

    const validUserId = uuid(userId, "User ID");
    const trackIds = rawTrackIds.map((id) => uuid(id, "Track ID"));
    if (new Set(trackIds).size !== trackIds.length) {
      throw new HttpError(400, "Payment webhook contains duplicate tracks.");
    }
    const tracks = await prisma.track.findMany({
      where: { id: { in: trackIds } },
    });
    if (tracks.length !== trackIds.length) {
      throw new HttpError(404, "A paid track was not found.");
    }
    if (new Set(tracks.map((track) => track.currency)).size !== 1) {
      throw new HttpError(400, "Tracks in one payment use different currencies.");
    }
    const decimals = Number(process.env.PAYSTACK_CURRENCY_DECIMALS ?? 2);
    if (!Number.isInteger(decimals) || decimals < 0 || decimals > 4) {
      throw new HttpError(500, "PAYSTACK_CURRENCY_DECIMALS is invalid.");
    }
    const expectedAmount = Math.round(
      tracks.reduce((total, track) => total + Number(track.price), 0) *
        10 ** decimals
    );
    const configuredCurrency = (process.env.PAYSTACK_CURRENCY ?? "NGN").toUpperCase();
    if (
      transaction.amount !== expectedAmount ||
      transaction.currency !== tracks[0].currency ||
      transaction.currency !== configuredCurrency
    ) {
      throw new HttpError(400, "Payment amount or currency does not match the track.");
    }

    await prisma.$transaction(async (tx) => {
      const existingPayment = await tx.paymentTransaction.findUnique({
        where: { reference: transaction.reference },
      });
      if (existingPayment && existingPayment.userId !== validUserId) {
        throw new HttpError(409, "Payment reference is already linked to another user.");
      }
      if (
        existingPayment &&
        (
          existingPayment.trackIds.length !== trackIds.length ||
          existingPayment.trackIds.some((id) => !trackIds.includes(id))
        )
      ) {
        throw new HttpError(409, "Payment reference does not match the purchased tracks.");
      }
      const payment = existingPayment ?? await tx.paymentTransaction.create({
        data: {
          userId: validUserId,
          reference: transaction.reference,
          trackIds,
        },
      });

      for (const track of tracks) {
        const existing = await tx.subscription.findUnique({
          where: {
            userId_trackId: { userId: validUserId, trackId: track.id },
          },
        });
        const durationDays = metadataDurationDays ?? track.passDurationDays;
        const expiresAt = durationDays
          ? new Date(Date.now() + durationDays * 86400000)
          : null;
        const alreadyActive =
          existing?.hasActivePass &&
          (!existing.expiresAt || existing.expiresAt > new Date());
        if (alreadyActive) continue;

        await tx.subscription.upsert({
          where: {
            userId_trackId: { userId: validUserId, trackId: track.id },
          },
          create: {
            userId: validUserId,
            trackId: track.id,
            paymentTransactionId: payment.id,
            hasActivePass: true,
            expiresAt,
          },
          update: {
            paymentTransactionId: payment.id,
            hasActivePass: true,
            expiresAt,
          },
        });
        await tx.track.update({
          where: { id: track.id },
          data: { purchased: { increment: 1 } },
        });
      }
    });
    return json({ received: true }, 200, request);
  } catch (error) {
    return errorResponse(error, request);
  }
}

export function OPTIONS(request: Request) {
  return optionsResponse(request);
}
