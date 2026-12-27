import { handleApiRequest } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ segments: string[] }>;
};

export async function GET(request: Request, { params }: RouteContext) {
  return handleApiRequest(request, (await params).segments);
}

export async function POST(request: Request, { params }: RouteContext) {
  return handleApiRequest(request, (await params).segments);
}

export async function PUT(request: Request, { params }: RouteContext) {
  return handleApiRequest(request, (await params).segments);
}

export async function OPTIONS(request: Request, { params }: RouteContext) {
  return handleApiRequest(request, (await params).segments);
}
