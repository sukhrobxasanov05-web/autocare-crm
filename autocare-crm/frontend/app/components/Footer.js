export default function Footerr({ lang }) {
  const copyText = {
    ru: "AutoCare CRM • Система учёта автомойки и СТО",
    uz: "AutoCare CRM • Avtomoyka va STO hisob tizimi",
    en: "AutoCare CRM • Car Wash & Service Management System",
  };

  return (
    <footer className="mt-10 border-t border-gray-200 pt-4 text-sm text-gray-500">
      {copyText[lang] || copyText.ru}
    </footer>
  );
}