import { requireCompany } from "@/lib/data/context";
import { PageHeader } from "@/components/app/page-header";
import { SettingsForm } from "@/components/app/settings-form";

export const metadata = { title: "Configurações" };

export default async function SettingsPage() {
  const { profile, company, role } = await requireCompany();
  return (
    <div>
      <PageHeader title="Configurações" subtitle="Perfil e dados da empresa" />
      <div className="p-6"><SettingsForm profile={profile} company={company} role={role} /></div>
    </div>
  );
}
