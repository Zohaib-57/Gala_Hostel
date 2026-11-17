import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_KEY;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function POST(req: Request) {
  const authorization = req.headers.get("authorization");
  const accessToken = authorization?.startsWith("Bearer ") ? authorization.slice(7) : null;
  if (!accessToken) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }

  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return NextResponse.json({ error: "Server authentication is not configured" }, { status: 500 });
  }

  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const { data: authData, error: authError } = await authClient.auth.getUser(accessToken);
    if (authError || !authData.user) {
      return NextResponse.json({ error: "Invalid or expired session" }, { status: 401 });
    }

    const { data: actorProfile, error: profileLookupError } = await adminClient
      .from("profiles").select("role").eq("id", authData.user.id).single();
    if (profileLookupError || actorProfile?.role !== "admin") {
      return NextResponse.json({ error: "Administrator permission required" }, { status: 403 });
    }

    const body = await req.json();
    const { email, password, name, phone, branch_id } = body;
    if (typeof email !== "string" || !email.includes("@") ||
        typeof password !== "string" || password.length < 8 ||
        typeof name !== "string" || !name.trim() ||
        typeof phone !== "string" || !phone.trim() ||
        typeof branch_id !== "string") {
      return NextResponse.json({ error: "Please provide valid employee details; password must be at least 8 characters" }, { status: 400 });
    }

    const { data: branch, error: branchError } = await adminClient
      .from("branches").select("id").eq("id", branch_id).maybeSingle();
    if (branchError || !branch) {
      return NextResponse.json({ error: "Selected branch does not exist" }, { status: 400 });
    }

    const { data: userData, error: createError } = await adminClient.auth.admin.createUser({
      email: email.trim().toLowerCase(), password, email_confirm: true,
    });
    if (createError || !userData.user) {
      return NextResponse.json({ error: createError?.message || "Account creation failed" }, { status: 400 });
    }

    const userId = userData.user.id;
    const { error: newProfileError } = await adminClient.from("profiles").insert({
      id: userId, email: email.trim().toLowerCase(), full_name: name.trim(),
      phone: phone.trim(), role: "employee", branch_id,
    });
    if (newProfileError) {
      await adminClient.auth.admin.deleteUser(userId);
      return NextResponse.json({ error: "Could not create employee profile" }, { status: 500 });
    }

    const { error: employeeError } = await adminClient.from("employees").insert({
      user_id: userId, name: name.trim(), email: email.trim().toLowerCase(),
      phone: phone.trim(), role: "employee", branch_id, status: "active",
    });
    if (employeeError) {
      await adminClient.from("profiles").delete().eq("id", userId);
      await adminClient.auth.admin.deleteUser(userId);
      return NextResponse.json({ error: "Could not create employee record" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Employee creation failed:", error);
    return NextResponse.json({ error: "Unable to create employee" }, { status: 500 });
  }
}
