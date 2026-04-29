/*
 * Market Intelligence Tracker — Home.tsx
 * This page redirects to the static MIT dashboard (index.html in public/).
 * The dashboard is a pure HTML/CSS/JS app with no React dependencies.
 */
import { useEffect } from "react";

export default function Home() {
  useEffect(() => {
    window.location.replace("/mit/index.html");
  }, []);

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      fontFamily: "'Inter Tight', sans-serif",
      background: '#18181B',
      color: '#fff',
      fontSize: '14px',
      letterSpacing: '0.05em'
    }}>
      Loading Market Intelligence Tracker…
    </div>
  );
}
