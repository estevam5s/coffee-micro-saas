"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

export async function switchCompany(companyId: string) {
  cookies().set("company", companyId, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  cookies().delete("unit");
  revalidatePath("/app", "layout");
}

export async function switchUnit(unitId: string) {
  cookies().set("unit", unitId, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  revalidatePath("/app", "layout");
}
