import './globals.css';
import AuthGate from './components/AuthGate';

export const metadata = {
  title: 'Portal Setor de Eventos - Porto Mais',
  description: 'Portal interno do Setor de Eventos da Porto Mais',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <AuthGate>{children}</AuthGate>
      </body>
    </html>
  );
}
