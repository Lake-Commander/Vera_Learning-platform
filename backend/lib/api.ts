import { Prisma } from "@/generated/prisma/client";
import { authenticatedUser } from "@/lib/auth";
import { errorResponse, HttpError, json, readJson, requireString, uuid } from "@/lib/http";
import { paystackRequest, PaystackTransaction } from "@/lib/paystack";
import { prisma } from "@/lib/prisma";

type JsonRecord = Record<string, unknown>;

function objectValue(value: Prisma.JsonValue | null): JsonRecord {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as JsonRecord)
    : {};
}

function allowOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return "*";
  const allowed = (process.env.CORS_ORIGINS ??
    "http://localhost:8081,http://127.0.0.1:8081")
    .split(",")
    .map((item) => item.trim());
  return allowed.includes(origin) ? origin : "";
}

function withCors(request: Request, response: Response) {
  const origin = allowOrigin(request);
  if (origin) response.headers.set("Access-Control-Allow-Origin", origin);
  response.headers.set("Vary", "Origin");
  response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS");
  response.headers.set(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization"
  );
  response.headers.set("Access-Control-Max-Age", "86400");
  return response;
}

function activePassWhere(userId: string, trackId: string) {
  return {
    userId,
    trackId,
    hasActivePass: true,
    OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
  };
}

async function assertTrackAccess(userId: string, trackId: string) {
  const track = await prisma.track.findUnique({ where: { id: trackId } });
  if (!track) throw new HttpError(404, "Track not found.");
  if (Number(track.price) > 0) {
    const subscription = await prisma.subscription.findFirst({
      where: activePassWhere(userId, trackId),
    });
    if (!subscription) throw new HttpError(403, "An active track pass is required.");
  }
  return track;
}

function itemForLegacyClient(
  item: {
    id: string;
    prompt: string;
    metadataJson: Prisma.JsonValue | null;
    explanationsJson: Prisma.JsonValue;
    estimatedSeconds: number;
    topic: { name: string };
  },
  questions: unknown[] = []
) {
  const metadata = objectValue(item.metadataJson);
  return {
    _id: item.id,
    title: String(metadata.title ?? item.prompt),
    description: String(metadata.description ?? item.prompt),
    videoUrl: String(metadata.videoUrl ?? ""),
    videoThumbnail: metadata.videoThumbnail ?? {},
    videoSection: String(metadata.videoSection ?? item.topic.name),
    videoLength: Number(metadata.videoLength ?? item.estimatedSeconds),
    videoPlayer: String(metadata.videoPlayer ?? "youtube"),
    links: Array.isArray(metadata.links) ? metadata.links : [],
    suggestion: String(metadata.suggestion ?? ""),
    questions,
    explanationsJson: item.explanationsJson,
  };
}

async function listCourses() {
  const tracks = await prisma.track.findMany({
    include: {
      subjects: {
        orderBy: { orderIndex: "asc" },
        include: {
          topics: {
            orderBy: { orderIndex: "asc" },
            include: {
              items: {
                orderBy: { createdAt: "asc" },
                include: { topic: true },
              },
            },
          },
        },
      },
      reviews: {
        orderBy: { createdAt: "desc" },
        include: { user: { select: { id: true, name: true, avatar: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return {
    courses: tracks.map((track) => ({
      _id: track.id,
      name: track.name,
      description: track.description,
      categories: track.subjects.map((subject) => subject.name).join(", "),
      price: Number(track.price),
      estimatedPrice: Number(track.estimatedPrice),
      thumbnail: objectValue(track.thumbnail),
      tags: track.tags,
      level: track.level,
      benefits: track.benefits,
      prerequisites: track.prerequisites,
      ratings: track.ratings,
      purchased: track.purchased,
      courseData: track.subjects.flatMap((subject) =>
        subject.topics.flatMap((topic) =>
          topic.items.map((item) => itemForLegacyClient(item))
        )
      ),
      reviews: track.reviews.map((review) => ({
        user: {
          _id: review.user.id,
          name: review.user.name,
          avatar: review.user.avatar,
        },
        rating: review.rating,
        comment: review.comment,
        commentReplies: [],
      })),
    })),
  };
}

async function listCategories() {
  const subjects = await prisma.subject.findMany({
    distinct: ["name"],
    select: { name: true },
    orderBy: { name: "asc" },
  });
  return { layout: { categories: subjects.map(({ name }) => ({ title: name })) } };
}

async function getCurrentUser(request: Request) {
  const user = await authenticatedUser(request);
  const [subscriptions, stats] = await Promise.all([
    prisma.subscription.findMany({
      where: {
        userId: user.id,
        hasActivePass: true,
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
      select: { trackId: true },
    }),
    prisma.userStats.findUnique({ where: { userId: user.id } }),
  ]);
  return {
    user: {
      _id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      courses: subscriptions.map(({ trackId }) => ({ _id: trackId })),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      stats,
    },
  };
}

async function courseContent(request: Request, trackId: string) {
  const user = await authenticatedUser(request);
  await assertTrackAccess(user.id, uuid(trackId, "Track ID"));
  const items = await prisma.item.findMany({
    where: { topic: { subject: { trackId } } },
    include: {
      topic: true,
      questions: {
        orderBy: { createdAt: "asc" },
        include: {
          user: { select: { id: true, name: true, avatar: true } },
          answers: {
            orderBy: { createdAt: "asc" },
            include: { user: { select: { id: true, name: true, avatar: true } } },
          },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });
  return {
    content: items.map((item) =>
      itemForLegacyClient(
        item,
        item.questions.map((question) => ({
          _id: question.id,
          user: {
            _id: question.user.id,
            name: question.user.name,
            avatar: question.user.avatar,
          },
          question: question.prompt,
          questionReplies: question.answers.map((answer) => ({
            _id: answer.id,
            user: {
              _id: answer.user.id,
              name: answer.user.name,
              avatar: answer.user.avatar,
            },
            answer: answer.text,
          })),
        }))
      )
    ),
  };
}

async function addQuestion(request: Request) {
  const user = await authenticatedUser(request);
  const body = await readJson(request);
  const trackId = uuid(body.courseId, "Track ID");
  const itemId = uuid(body.contentId, "Item ID");
  const prompt = requireString(body.question, "Question", 5000);
  await assertTrackAccess(user.id, trackId);
  const item = await prisma.item.findFirst({
    where: { id: itemId, topic: { subject: { trackId } } },
    select: { id: true },
  });
  if (!item) throw new HttpError(404, "Track item was not found.");
  const question = await prisma.question.create({
    data: { userId: user.id, trackId, itemId, prompt },
    include: { user: { select: { id: true, name: true, avatar: true } } },
  });
  return {
    message: "Question created successfully.",
    question: {
      _id: question.id,
      question: question.prompt,
      questionReplies: [],
      user: {
        _id: question.user.id,
        name: question.user.name,
        avatar: question.user.avatar,
      },
    },
  };
}

async function addAnswer(request: Request) {
  const user = await authenticatedUser(request);
  const body = await readJson(request);
  const trackId = uuid(body.courseId, "Track ID");
  const itemId = uuid(body.contentId, "Item ID");
  const questionId = uuid(body.questionId, "Question ID");
  const text = requireString(body.answer, "Answer", 5000);
  await assertTrackAccess(user.id, trackId);
  const question = await prisma.question.findFirst({
    where: { id: questionId, trackId, itemId },
    select: { id: true },
  });
  if (!question) throw new HttpError(404, "Question was not found.");
  const answer = await prisma.answer.create({
    data: { questionId, userId: user.id, text },
    include: { user: { select: { id: true, name: true, avatar: true } } },
  });
  return {
    message: "Reply added successfully.",
    answer: {
      _id: answer.id,
      answer: answer.text,
      user: {
        _id: answer.user.id,
        name: answer.user.name,
        avatar: answer.user.avatar,
      },
    },
  };
}

async function addReview(request: Request, trackId: string) {
  const user = await authenticatedUser(request);
  const id = uuid(trackId, "Track ID");
  const body = await readJson(request);
  const comment = requireString(body.review, "Review", 5000);
  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new HttpError(400, "Rating must be a whole number from 1 to 5.");
  }
  await assertTrackAccess(user.id, id);
  try {
    const review = await prisma.$transaction(async (tx) => {
      const created = await tx.review.create({
        data: { trackId: id, userId: user.id, rating, comment },
      });
      const average = await tx.review.aggregate({
        where: { trackId: id },
        _avg: { rating: true },
      });
      await tx.track.update({
        where: { id },
        data: { ratings: average._avg.rating ?? 0 },
      });
      return created;
    });
    return {
      message: "Review added successfully.",
      review: {
        _id: review.id,
        rating: review.rating,
        comment: review.comment,
        commentReplies: [],
        user: { _id: user.id, name: user.name, avatar: user.avatar },
      },
    };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new HttpError(409, "You have already reviewed this track.");
    }
    throw error;
  }
}

async function updateAvatar(request: Request) {
  const user = await authenticatedUser(request);
  const body = await readJson(request);
  const avatar = requireString(body.avatar, "Avatar", 3_000_000);
  const match = avatar.match(
    /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z\d+/]+={0,2})$/
  );
  if (!match) throw new HttpError(400, "Avatar must be a base64 JPEG, PNG, or WebP image.");
  const imageBytes = Buffer.from(match[2], "base64");
  if (imageBytes.byteLength > 1_500_000) {
    throw new HttpError(413, "Avatar image must be smaller than 1.5 MB.");
  }
  const supabaseUrl = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  const accessToken = request.headers
    .get("authorization")
    ?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!supabaseUrl || !anonKey) {
    throw new HttpError(503, "Supabase Storage is not configured on the server.");
  }
  if (!accessToken) throw new HttpError(401, "Please sign in to continue.");

  const filePath = `${user.id}/avatar`;
  const arrayBuffer = new ArrayBuffer(imageBytes.byteLength);
  new Uint8Array(arrayBuffer).set(imageBytes);
  const response = await fetch(
    `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/avatars/${filePath}`,
    {
      method: "POST",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": match[1],
        "x-upsert": "true",
      },
      body: new Blob([arrayBuffer], { type: match[1] }),
      cache: "no-store",
    }
  );
  if (!response.ok) {
    console.error("Supabase Storage upload failed with status", response.status);
    throw new HttpError(502, "Could not upload the profile image.");
  }
  const url = `${supabaseUrl.replace(/\/$/, "")}/storage/v1/object/public/avatars/${filePath}`;
  const savedAvatar = { path: filePath, url };
  await prisma.user.update({
    where: { id: user.id },
    data: { avatar: savedAvatar },
  });
  return { avatar: savedAvatar };
}

async function createPayment(request: Request) {
  const user = await authenticatedUser(request);
  const body = await readJson(request);
  const submittedIds = Array.isArray(body.courseIds) ? body.courseIds : [body.trackId];
  if (submittedIds.length < 1 || submittedIds.length > 15) {
    throw new HttpError(400, "Select between 1 and 15 track passes.");
  }
  const trackIds = submittedIds.map((id) => uuid(id, "Track ID"));
  if (new Set(trackIds).size !== trackIds.length) {
    throw new HttpError(400, "The cart contains duplicate tracks.");
  }
  const callbackUrl = requireString(body.callbackUrl, "Payment callback URL", 2000);
  let callback: URL;
  try {
    callback = new URL(callbackUrl);
  } catch {
    throw new HttpError(400, "Payment callback URL is invalid.");
  }
  const allowedOrigins = (process.env.CORS_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim());
  if (
    callback.protocol !== "myapp:" &&
    !(["http:", "https:"].includes(callback.protocol) &&
      allowedOrigins.includes(callback.origin))
  ) {
    throw new HttpError(400, "Payment callback URL is not allowed.");
  }

  const tracks = await prisma.track.findMany({
    where: { id: { in: trackIds } },
  });
  if (tracks.length !== trackIds.length) throw new HttpError(404, "A track was not found.");
  if (tracks.some((track) => Number(track.price) <= 0)) {
    throw new HttpError(400, "Free tracks do not require a Paystack pass.");
  }
  const configuredCurrency = (process.env.PAYSTACK_CURRENCY ?? "NGN").toUpperCase();
  if (tracks.some((track) => track.currency !== configuredCurrency)) {
    throw new HttpError(500, "Track currency must match PAYSTACK_CURRENCY.");
  }
  const activePasses = await prisma.subscription.findMany({
    where: {
      userId: user.id,
      trackId: { in: trackIds },
      hasActivePass: true,
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
    select: { trackId: true },
  });
  if (activePasses.length) {
    throw new HttpError(409, "Your cart includes a track you already own.");
  }
  const currency = tracks[0].currency;
  if (tracks.some((track) => track.currency !== currency)) {
    throw new HttpError(400, "Tracks in one checkout must use the same currency.");
  }
  const decimals = Number(process.env.PAYSTACK_CURRENCY_DECIMALS ?? 2);
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 4) {
    throw new HttpError(500, "PAYSTACK_CURRENCY_DECIMALS is invalid.");
  }
  const amount = Math.round(
    tracks.reduce((total, track) => total + Number(track.price), 0) *
      10 ** decimals
  );
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new HttpError(400, "Track price must be greater than zero.");
  }
  const reference = `${user.id.replaceAll("-", "")}${Date.now()}`;
  const paymentTransaction = await prisma.$transaction(async (tx) => {
    const payment = await tx.paymentTransaction.create({
      data: { userId: user.id, reference, trackIds },
    });
    for (const track of tracks) {
      await tx.subscription.upsert({
        where: { userId_trackId: { userId: user.id, trackId: track.id } },
        create: {
          userId: user.id,
          trackId: track.id,
          paymentTransactionId: payment.id,
        },
        update: {
          paymentTransactionId: payment.id,
          hasActivePass: false,
          expiresAt: null,
        },
      });
    }
    return payment;
  });
  let checkout: { authorization_url: string; reference: string };
  try {
    checkout = await paystackRequest<{
      authorization_url: string;
      reference: string;
    }>("/transaction/initialize", {
      method: "POST",
      body: {
        email: user.email,
        amount,
        currency,
        reference,
        callback_url: callback.toString(),
        metadata: {
          userId: user.id,
          trackIds,
          ...(tracks.length === 1
            ? {
                trackId: tracks[0].id,
                durationDays: tracks[0].passDurationDays,
              }
            : {}),
        },
      },
    });
    if (!checkout.authorization_url || checkout.reference !== reference) {
      throw new HttpError(502, "Paystack returned an invalid checkout session.");
    }
  } catch (error) {
    await prisma.paymentTransaction.delete({ where: { id: paymentTransaction.id } });
    throw error;
  }
  return { authorizationUrl: checkout.authorization_url, reference };
}

async function grantPassForReference(
  reference: string,
  userId: string,
  transaction: PaystackTransaction
) {
  const paymentTransaction = await prisma.paymentTransaction.findUnique({
    where: { reference },
  });
  if (
    !paymentTransaction ||
    paymentTransaction.userId !== userId ||
    !paymentTransaction.trackIds.length
  ) {
    throw new HttpError(404, "Payment was not found.");
  }
  const tracks = await prisma.track.findMany({
    where: { id: { in: paymentTransaction.trackIds } },
  });
  if (tracks.length !== paymentTransaction.trackIds.length) {
    throw new HttpError(404, "A track for this payment was not found.");
  }
  const decimals = Number(process.env.PAYSTACK_CURRENCY_DECIMALS ?? 2);
  const currencies = new Set(tracks.map((track) => track.currency));
  const configuredCurrency = (process.env.PAYSTACK_CURRENCY ?? "NGN").toUpperCase();
  const amount = Math.round(
    tracks.reduce((total, track) => total + Number(track.price), 0) *
      10 ** decimals
  );
  if (
    transaction.status !== "success" ||
    transaction.reference !== reference ||
    transaction.amount !== amount ||
    currencies.size !== 1 ||
    transaction.currency !== tracks[0].currency ||
    transaction.currency !== configuredCurrency
  ) {
    throw new HttpError(402, "Paystack has not confirmed this payment.");
  }
  await prisma.$transaction(async (tx) => {
    for (const track of tracks) {
      const current = await tx.subscription.findUnique({
        where: { userId_trackId: { userId, trackId: track.id } },
      });
      const expiresAt = track.passDurationDays
        ? new Date(Date.now() + track.passDurationDays * 86400000)
        : null;
      const alreadyActive =
        current?.hasActivePass &&
        (!current.expiresAt || current.expiresAt > new Date());
      if (alreadyActive) continue;

      if (current) {
        await tx.subscription.update({
          where: { id: current.id },
          data: {
            paymentTransactionId: paymentTransaction.id,
            hasActivePass: true,
            expiresAt,
          },
        });
      } else {
        await tx.subscription.create({
          data: {
            userId,
            trackId: track.id,
            paymentTransactionId: paymentTransaction.id,
            hasActivePass: true,
            expiresAt,
          },
        });
      }
      await tx.track.update({
        where: { id: track.id },
        data: { purchased: { increment: 1 } },
      });
    }
  });
  return { message: "Track pass activated successfully." };
}

async function createMobileOrder(request: Request) {
  const user = await authenticatedUser(request);
  const body = await readJson(request);
  const reference = requireString(body.reference, "Paystack reference", 100);
  const transaction = await paystackRequest<PaystackTransaction>(
    `/transaction/verify/${encodeURIComponent(reference)}`,
    { method: "GET" }
  );
  return grantPassForReference(reference, user.id, transaction);
}

export async function handleApiRequest(
  request: Request,
  segments: string[]
): Promise<Response> {
  if (request.method === "OPTIONS") {
    return withCors(request, new Response(null, { status: 204 }));
  }
  try {
    const [resource, value, extra] = segments;
    if (extra) throw new HttpError(404, "API endpoint not found.");
    let result: unknown;
    let status = 200;
    if (resource === "health" && request.method === "GET") {
      await prisma.$queryRaw`SELECT 1`;
      result = { status: "ok", database: "connected" };
    } else if (resource === "registration" || resource === "activate-user" ||
      resource === "login" || resource === "refresh") {
      throw new HttpError(410, "Use Supabase Auth for account registration and sign-in.");
    } else if (resource === "me" && request.method === "GET") {
      result = await getCurrentUser(request);
    } else if (resource === "get-layout" && value === "Categories" && request.method === "GET") {
      result = await listCategories();
    } else if (resource === "get-courses" && request.method === "GET") {
      result = await listCourses();
    } else if (resource === "get-course-content" && value && request.method === "GET") {
      result = await courseContent(request, value);
    } else if (resource === "add-question" && request.method === "PUT") {
      result = await addQuestion(request);
      status = 201;
    } else if (resource === "add-answer" && request.method === "PUT") {
      result = await addAnswer(request);
      status = 201;
    } else if (resource === "add-review" && value && request.method === "PUT") {
      result = await addReview(request, value);
      status = 201;
    } else if (resource === "update-user-avatar" && request.method === "PUT") {
      result = await updateAvatar(request);
    } else if (resource === "payment" && request.method === "POST") {
      result = await createPayment(request);
      status = 201;
    } else if (resource === "create-mobile-order" && request.method === "POST") {
      result = await createMobileOrder(request);
      status = 201;
    } else {
      throw new HttpError(404, "API endpoint not found.");
    }
    return withCors(request, json(result, status));
  } catch (error) {
    const response = errorResponse(error);
    return withCors(request, response);
  }
}
