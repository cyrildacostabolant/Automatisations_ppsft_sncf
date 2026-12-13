import React, { useState } from 'react';
import {
  ExternalLink,
  CheckCircle2,
  Building2,
  Layers,
  RotateCcw,
} from 'lucide-react';
import { ErpTab } from '../types';
import { INITIAL_VENDOR_TABS } from '../data/tabsData';
import { NoPopupControls } from './NoPopupControls';

interface VendorCodificationProps {
  onShowNotification: (msg: string) => void;
  onOpenBypassModal: () => void;
}

export const VendorCodification: React.FC<VendorCodificationProps> = ({
  onShowNotification,
  onOpenBypassModal,
}) => {
  const [vendorTabs, setVendorTabs] = useState<ErpTab[]>(INITIAL_VENDOR_TABS);

  const openedCount = vendorTabs.filter((t) => t.opened).length;
  const allOpened = openedCount === vendorTabs.length;

  const handleMarkTabOpened = (tabId: number) => {
    setVendorTabs((prev) =>
      prev.map((t) => (t.id === tabId ? { ...t, opened: true } : t))
    );
  };

  const handleResetTabs = () => {
    setVendorTabs(INITIAL_VENDOR_TABS);
    onShowNotification('Séquence Codification Fournisseur réinitialisée.');
  };

  return (
    <div className="space-y-6">
      {/* 1. Zone d'action principale : Boutons AU-DESSUS de la séquence des onglets */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
        <div className="max-w-3xl mx-auto flex flex-col items-center text-center">
          {/* Big Icon Circle */}
          <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-4 shadow-inner border border-indigo-100/60">
            <Building2 className="w-8 h-8" />
          </div>

          <h2 className="text-2xl font-bold text-slate-800 mb-2">
            Module Codification Fournisseur
          </h2>
          <p className="text-sm text-slate-500 mb-6 max-w-lg">
            Ouvrez les {vendorTabs.length} interfaces et requêtes PeopleSoft sans déclencher le bloqueur de pop-ups grâce au mode flottant, à Ctrl+Clic / Clic molette, ou à l&apos;export Favoris / .bat.
          </p>

          {/* Contrôles Sans Popup + Bouton principal */}
          <div className="w-full mb-6">
            <NoPopupControls
              tabs={vendorTabs}
              openedCount={openedCount}
              moduleTitle="Codification Fournisseur"
              onMarkTabOpened={handleMarkTabOpened}
              onResetTabs={handleResetTabs}
              onOpenBypassModal={onOpenBypassModal}
              onShowNotification={onShowNotification}
            />
          </div>

          {/* Barre d'état */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-100 text-left">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                    allOpened
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-indigo-100 text-indigo-700'
                  }`}
                >
                  {openedCount}/{vendorTabs.length}
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Onglets Lancés
                  </span>
                  <span className="text-xs font-semibold text-slate-700">
                    {allOpened
                      ? `Tous les ${vendorTabs.length} ouverts`
                      : `${vendorTabs.length - openedCount} non ouverts`}
                  </span>
                </div>
              </div>
              {openedCount > 0 && (
                <button
                  onClick={handleResetTabs}
                  title="Réinitialiser l'état des onglets"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white border border-transparent hover:border-slate-200 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  allOpened
                    ? 'bg-emerald-100 text-emerald-600'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Statut
                </span>
                <span className="text-xs font-semibold text-slate-700">
                  {allOpened ? 'Séquence terminée' : 'Prêt à lancer'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Zone "Séquence des onglets" située AU-DESSOUS du bouton */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-sm border border-slate-200">
        <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">
                Séquence des {vendorTabs.length} onglets
              </h3>
              <p className="text-xs text-slate-400">
                Liens directs natifs (compatibles Ctrl+Clic et Clic molette)
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
            {openedCount}/{vendorTabs.length} ouverts
          </span>
        </div>

        {/* Grille des onglets */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {vendorTabs.map((tab, idx) => (
            <div
              key={tab.id}
              className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                tab.opened
                  ? 'bg-emerald-50/50 border-emerald-200 text-slate-800 shadow-sm'
                  : 'bg-slate-50/70 border-slate-200/80 text-slate-700 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                      tab.opened
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-indigo-700">
                      {tab.envName}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {tab.opened && (
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-md">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      Ouvert
                    </span>
                  )}
                  <a
                    href={tab.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => handleMarkTabOpened(tab.id)}
                    onAuxClick={(e) => {
                      if (e.button === 1) handleMarkTabOpened(tab.id);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-white transition-all border border-transparent hover:border-slate-200 shadow-xs"
                    title="Ouvrir cet onglet (lien direct sans popup)"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-800 line-clamp-1 mb-1">
                  {tab.name}
                </p>
                <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                  {tab.description}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200/50 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span className="truncate max-w-[180px]">{tab.code}</span>
                <a
                  href={tab.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleMarkTabOpened(tab.id)}
                  onAuxClick={(e) => {
                    if (e.button === 1) handleMarkTabOpened(tab.id);
                  }}
                  className="text-indigo-600 hover:text-indigo-800 font-sans font-bold flex items-center gap-1 hover:underline"
                >
                  Ouvrir <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
