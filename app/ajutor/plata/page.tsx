import Link from 'next/link';
import { Banknote, ShieldCheck, Clock, CheckCircle2 } from 'lucide-react';

export const metadata = {
  title: 'Metode de Plată & Ramburs | TOPinStock',
  description: 'Informații despre plata ramburs la livrare pe TOPinStock România.',
};

export default function PlataPage() {
  return (
    <div className="min-h-screen bg-gray-50/60 py-12">
      <div className="container-app max-w-4xl">
        {/* Breadcrumb */}
        <nav className="text-xs text-gray-500 mb-6 flex items-center gap-2">
          <Link href="/" className="hover:text-blue-900 transition-colors">Acasă</Link>
          <span>/</span>
          <Link href="/ajutor" className="hover:text-blue-900 transition-colors">Centru de Ajutor</Link>
          <span>/</span>
          <span className="text-gray-900 font-semibold">Metode de Plată</span>
        </nav>

        {/* Header */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-gray-100 shadow-xs mb-8">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold mb-4">
            <Banknote size={26} />
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-gray-900 mb-3 tracking-tight">
            Metode de Plată Disponibile
          </h1>
          <p className="text-sm text-gray-500 max-w-2xl leading-relaxed">
            Pe TOPinStock beneficiezi de plată sigură și fără risc prin ramburs la livrare, direct la înmânarea coletului de către curier.
          </p>
        </div>

        {/* Payment Methods Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {/* Ramburs */}
          <div className="bg-white rounded-3xl p-8 border-2 border-emerald-500/30 bg-emerald-50/10 shadow-xs space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <Banknote size={24} />
            </div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-gray-900">1. Ramburs la Livrare</h2>
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">Activ</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Plătești contravaloarea comenzii direct agentului de curierat în momentul înmânării coletului. Plata se poate efectua în numerar (cash) sau cu cardul bancar la POS-ul mobil al curierului (în funcție de disponibilitatea agentului DPD / Fan Courier).
            </p>
            <div className="bg-white border border-emerald-200 p-3.5 rounded-xl text-xs text-emerald-800 font-medium space-y-1">
              <div>✓ Nu necesită introducerea datelor bancare online.</div>
              <div>✓ Plătești doar când ai coletul în mână.</div>
            </div>
          </div>

          {/* Card Bancar Online (În curs de activare) */}
          <div className="bg-white rounded-3xl p-8 border border-gray-200 shadow-xs space-y-4 opacity-90">
            <div className="w-12 h-12 rounded-2xl bg-gray-100 text-gray-600 flex items-center justify-center font-bold">
              <Clock size={24} />
            </div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-gray-900">2. Card Bancar Online</h2>
              <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">În curând</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
              Plata online cu cardul bancar (Visa / Mastercard) prin protocol 3D Secure este în curs de implementare cu noul nostru procesator de plăți autorizat și va fi disponibilă în curând.
            </p>
            <div className="bg-gray-50 p-3.5 rounded-xl text-xs text-gray-500 font-medium">
              ℹ Momentan, toate comenzile se procesează prin Ramburs la curier.
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-gray-100 shadow-xs flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
            <ShieldCheck size={22} />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-sm sm:text-base">Siguranța Cumpărăturilor pe TOPinStock</h3>
            <p className="text-xs sm:text-sm text-gray-500 mt-1 leading-relaxed">
              Comenzile tale sunt protejate 100%. Beneficiezi de drept de retur în 30 de zile și garanție oficială a produselor. Nu plătești nimic în avans, ci doar la primirea coletului prin curier autorizat.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
