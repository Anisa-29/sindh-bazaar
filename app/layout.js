import './globals.css';
export const metadata = { title: 'Sindhri | Sindhi Kitchen', description: 'Biryani, sajji, palla fish and sweets from Sukkur.' };
export default function L({ children }) {
  return (<html lang="en"><head>
    <link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Hanken+Grotesk:wght@400;500;600&display=swap" rel="stylesheet" />
  </head><body>{children}</body></html>);
}
