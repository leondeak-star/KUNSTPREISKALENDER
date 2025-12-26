import React, { useState, useEffect } from 'react';
import { Icons } from './Icons';

const CookieBanner: React.FC = () => {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!localStorage.getItem('kunstkalender_cookie_consent')) setShow(true);
  }, []);
  const handleAccept = () => {
    localStorage.setItem('kunstkalender_cookie_consent', 'true');
    setShow(false);
  };
  if (!show) return null;
  return (
    <div className="fixed bottom-0 left-0 right-0 z-[200] border-t border-art-200 bg-white p-4 shadow-xl animate-fade-in md:p-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 md:flex-row">
        <div className="flex items-start gap-4">
          <div className="hidden rounded-full bg-art-100 p-2 text-art-600 md:block"><Icons.ShieldCheck className="h-6 w-6" /></div>
          <div><h3 className="font-bold text-art-900">Privatsphäre & Datenschutz</h3><p className="mt-1 text-sm text-art-600 max-w-2xl">Wir verwenden Technologien wie LocalStorage und Cookies, um Ihre Einstellungen zu speichern. Durch die Nutzung der Seite stimmen Sie dem zu.</p></div>
        </div>
        <button onClick={handleAccept} className="whitespace-nowrap rounded-xl bg-art-900 px-8 py-3 text-sm font-bold text-white shadow-lg hover:bg-art-800">Einverstanden</button>
      </div>
    </div>
  );
};
export default CookieBanner;