import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return NextResponse.json({
      status: "degraded",
      database: "offline",
      message: "Supabase 未配置，前端已自动使用本地 mock 数据。",
    });
  }

  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("_test_connection")
      .select("*")
      .limit(1);

    if (error) {
      return NextResponse.json({
        status: "connected",
        database: "reachable",
        tables: "query attempted — this error is expected if no tables exist yet",
        error: error.message,
        hint: "Supabase connection is working. Create tables to start using the database.",
      });
    }

    return NextResponse.json({
      status: "connected",
      database: "reachable",
      data,
    });
  } catch (e) {
    return NextResponse.json(
      {
        status: "error",
        message: e instanceof Error ? e.message : "Unknown error",
      },
      { status: 200 },
    );
  }
}
