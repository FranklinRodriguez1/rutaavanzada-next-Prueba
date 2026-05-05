import CompanyManager from "../company-manager";

export default function CompanyManagerPage() {
  return (
    <CompanyManager
      title="Gestión de Empresas"
      description="Administra las empresas registradas en el sistema."
      companies={[]}
    />
  );
}
