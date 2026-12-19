 import "./globals.css";
import { LanguageProvider } from "./language";

export const metadata = {
  title: "AutoCare CRM",
  description: "Car service management system",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}