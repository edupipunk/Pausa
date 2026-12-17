import { useState } from 'react';
import { Download, Feather, Footprints, Sparkles, Wind } from 'lucide-react';
import RespirarTab from './components/RespirarTab';
import SoltarTab from './components/SoltarTab';
import DistraerTab from './components/DistraerTab';
import AccionTab from './components/AccionTab';
import CalmSoundControl from './components/CalmSoundControl';

type TabId = 'respirar' | 'soltar' | 'distraer' | 'accion';

interface NavTab {
  id: TabId;
  label: string;
  subtitle: string;
  icon: typeof Wind;
}

const TABS: NavTab[] = [
  { id: 'respirar', label: 'Respirar', subtitle: 'Bajar el cambio y volver al cuerpo', icon: Wind },
  { id: 'soltar', label: 'Soltar', subtitle: 'Tomar distancia del ruido mental', icon: Feather },
  { id: 'distraer', label: 'Distraer', subtitle: 'Mini-juegos zen sin presión', icon: Sparkles },
  { id: 'accion', label: 'Acción', subtitle: 'Un siguiente paso pequeño y concreto', icon: Footprints },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('respirar');

  const currentTab = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  return (
    <div className="min-h-[100dvh] flex flex-col text-[#F1F5F9]">
      {/* Top Bar: Clean 3-zone contract on desktop, minimal title on mobile */}
      <header className="w-full border-b border-[#CAD2C5]/10 bg-[#0F172A]/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          <a
            href="#respirar"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('respirar');
            }}
            className="font-display text-xl font-medium tracking-tight text-[#F1F5F9] whitespace-nowrap shrink-0"
          >
            Pausa
          </a>

          <nav
            aria-label="Secciones principales"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#CAD2C5]/75"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-1.5 transition-colors whitespace-nowrap shrink-0 border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84A98C] rounded-xs ${
                    active
                      ? 'text-[#F1F5F9] border-[#84A98C]'
                      : 'border-transparent hover:text-[#F1F5F9]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <a
              href="/pausa.html"
              download="pausa-ancla.html"
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#52796F]/30 hover:bg-[#52796F]/50 border border-[#84A98C]/30 text-xs font-medium text-[#CAD2C5] flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84A98C]"
            >
              <Download className="w-3.5 h-3.5 text-[#84A98C]" aria-hidden="true" />
              <span>Descargar HTML</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-28 md:pb-12 space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs text-[#84A98C] font-medium">
            Pausa · Espacio de calma cotidiana
          </p>
          <h1 className="text-2xl sm:text-3xl font-medium text-[#F1F5F9]">
            {currentTab.subtitle}
          </h1>
        </div>

        <CalmSoundControl />

        <div role="tabpanel" aria-label={currentTab.label}>
          {activeTab === 'respirar' && <RespirarTab />}
          {activeTab === 'soltar' && <SoltarTab />}
          {activeTab === 'distraer' && <DistraerTab />}
          {activeTab === 'accion' && <AccionTab />}
        </div>

        {/* Discrete Support Note Footer */}
        <footer className="pt-4 border-t border-[#CAD2C5]/10">
          <p className="text-xs text-[#CAD2C5]/60 leading-relaxed max-w-3xl">
            Herramienta de apoyo cotidiano. Los pensamientos intrusivos son frecuentes, pero si te generan mucho malestar o no ceden, hablar con un profesional de salud mental es siempre una gran ayuda.
          </p>
        </footer>
      </main>

      {/* Mobile Android-Style Bottom Navigation Bar */}
      <nav
        aria-label="Navegación inferior"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0F172A]/92 backdrop-blur-lg border-t border-[#CAD2C5]/12 pb-safe"
      >
        <div className="grid grid-cols-4 h-16 items-center max-w-lg mx-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-current={active ? 'page' : undefined}
                className={`min-h-[48px] h-full flex flex-col items-center justify-center gap-1 px-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#84A98C] ${
                  active ? 'text-[#84A98C]' : 'text-[#CAD2C5]/60 hover:text-[#CAD2C5]'
                }`}
              >
                <Icon
                  className={`w-[22px] h-[22px] transition-transform duration-150 ${
                    active ? 'scale-105' : ''
                  }`}
                  strokeWidth={active ? 2.2 : 1.75}
                  aria-hidden="true"
                />
                <span className="text-[11px] font-medium tracking-tight whitespace-nowrap shrink-0">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
