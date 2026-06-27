"use server";

import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { nanoid } from "nanoid";

export async function createCompanyAction(formData: FormData) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const name = String(formData.get("name") || "").trim();
  const unitName = String(formData.get("unit") || "Unidade Principal").trim();
  if (!name) throw new Error("Informe o nome da cafeteria");

  const slug = `${slugify(name)}-${nanoid(5).toLowerCase()}`;
  const { data, error } = await supabase.rpc("create_company", {
    p_name: name, p_slug: slug, p_unit_name: unitName,
  });
  if (error) throw new Error(error.message);

  cookies().set("company", data as string, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  redirect("/app");
}
