import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  ExternalLink,
  MousePointerClick,
  RotateCcw,
  ShieldCheck,
  PictureInPicture2,
  Lock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { ErpTab } from '../types';

interface DocumentPictureInPictureApi {
  requestWindow: (options?: { width?: number; height?: number }) => Promise<Window>;
  window: Window | null;
}

declare global {
  interface Window {
    documentPictureInPicture?: DocumentPictureInPictureApi;
  }
}

interface NoPopupControlsProps {
  tabs: ErpTab[];
  openedCount: number;
  moduleTitle: string;
  onMarkTabOpened: (tabId: number) => void;
  onResetTabs: () => void;
  onOpenBypassModal: () => void;
  onShowNotification: (msg: string) => void;
}

export const NoPopupControls: React.FC<NoPopupControlsProps> = ({
  tabs,
  openedCount,
  moduleTitle,
  onMarkTabOpened,
  onResetTabs,
  onOpenBypassModal,
  onShowNotification,
}) => {
  const [requireBackgroundClick, setRequireBackgroundClick] = useState(true);
  const [simpleClickBlockedAlert, setSimpleClickBlockedAlert] = useState(false);
  const [pipContainer, setPipContainer] = useState<HTMLElement | null>(null);
  const [pipWindow, setPipWindow] = useState<Window | null>(null);

  const nextTab = tabs.find((t) => !t.opened);
  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;

  useEffect(() => {
    return () => {
      if (pipWindow && !pipWindow.closed) {
        pipWindow.close();
      }
    };
  }, [pipWindow]);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    tabId: number,
    fromPip = false
  ) => {
    // Inside PiP floating window, normal left-click keeps the mini-launcher on top!
    if (!fromPip && requireBackgroundClick && !e.ctrlKey && !e.metaKey && e.button === 0) {
      e.preventDefault();
      setSimpleClickBlockedAlert(true);
      onShowNotification(
        'Clic simple bloqué pour rester sur l\'appli : utilisez Ctrl + Clic ou Clic molette.'
      );
      return;
    }

    setSimpleClickBlockedAlert(false);
    setTimeout(() => onMarkTabOpened(tabId), 0);
  };

  const handleAuxClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    tabId: number
  ) => {
    if (e.button === 1) {
      setSimpleClickBlockedAlert(false);
      setTimeout(() => onMarkTabOpened(tabId), 0);
    }
  };

  const handleOpenFloatingLauncher = async () => {
    if (pipWindow && !pipWindow.closed) {
      pipWindow.close();
      setPipWindow(null);
      setPipContainer(null);
      return;
    }

    if (!window.documentPictureInPicture) {
      onShowNotification(
        'Le mini-lanceur flottant nécessite Chrome ou Edge récent.'
      );
      return;
    }

    if (isInIframe) {
      onShowNotification(
        'Ouvrez l\'application dans un onglet navigateur indépendant pour activer le mini-lanceur flottant.'
      );
      return;
    }

    try {
      const win = await window.documentPictureInPicture.requestWindow({
        width: 390,
        height: 460,
      });

      // Copy stylesheets into the Picture-in-Picture window
      Array.from(document.styleSheets).forEach((styleSheet) => {
        try {
          const cssRules = Array.from(styleSheet.cssRules)
            .map((rule) => rule.cssText)
            .join('');
          const style = win.document.createElement('style');
          style.textContent = cssRules;
          win.document.head.appendChild(style);
        } catch {
          if (styleSheet.href) {
            const link = win.document.createElement('link');
            link.rel = 'stylesheet';
            link.href = styleSheet.href;
            win.document.head.appendChild(link);
          }
        }
      });

      win.document.title = `Lanceur - ${moduleTitle}`;
      const container = win.document.createElement('div');
      container.className = 'min-h-screen bg-slate-50 p-4 font-sans text-slate-800';
      win.document.body.className = 'm-0 bg-slate-50';
      win.document.body.appendChild(container);

      win.addEventListener('pagehide', () => {
        setPipWindow(null);
        setPipContainer(null);
      });

      setPipWindow(win);
      setPipContainer(container);
      onShowNotification('Mini-lanceur flottant activé ! Vous pouvez cliquer sans perdre la fenêtre.');
    } catch (err) {
      console.error('Document PiP failed:', err);
      onShowNotification(
        'Impossible d\'ouvrir la fenêtre flottante (bloquée par le navigateur ou le contexte).'
      );
    }
  };

  return (
    <div className="space-y-3">
      {/* Primary Action Button: Ouvrir hors cadre (pour mode flottant) / Mini-lanceur flottant */}
      {isInIframe ? (
        <a
          href={typeof window !== 'undefined' ? window.location.href : '#'}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-bold py-4 px-6 rounded-2xl shadow-lg hover:shadow-indigo-500/25 transition-all flex items-center justify-center gap-3 cursor-pointer text-base sm:text-lg group"
          title="Ouvrir l'application dans un onglet dédié pour activer le mini-lanceur flottant toujours au-dessus"
        >
          <PictureInPicture2 className="w-6 h-6 text-amber-300 group-hover:scale-110 transition-transform shrink-0" />
          Ouvrir hors cadre (pour mode flottant)
        </a>
      ) : (
        <button
          onClick={handleOpenFloatingLauncher}
          className={`w-full active:scale-[0.99] font-bold py-4 px-6 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-3 cursor-pointer text-base sm:text-lg group ${
            pipWindow
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white hover:shadow-emerald-500/25'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-indigo-500/25'
          }`}
        >
          <PictureInPicture2 className="w-6 h-6 text-amber-300 group-hover:scale-110 transition-transform shrink-0" />
          {pipWindow
            ? 'Fermer le mini-lanceur flottant'
            : 'Mini-lanceur flottant (toujours au-dessus)'}
        </button>
      )}

      {/* Row of No-Popup Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
        {nextTab ? (
          <a
            key={nextTab.id}
            href={nextTab.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => handleLinkClick(e, nextTab.id, false)}
            onAuxClick={(e) => handleAuxClick(e, nextTab.id)}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-4 rounded-xl shadow-xs transition-all flex items-center justify-between gap-2 text-xs sm:text-sm"
            title="Maintenez Ctrl + Clic gauche ou utilisez le Clic molette pour ouvrir en arrière-plan sans quitter l'application"
          >
            <span className="flex items-center gap-2 min-w-0">
              <MousePointerClick className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="truncate">
                Sans popup ({openedCount + 1}/{tabs.length}) : {nextTab.code}
              </span>
            </span>
            <span className="shrink-0 text-[10px] font-mono bg-slate-700 text-emerald-300 px-2 py-0.5 rounded-md border border-slate-600">
              Ctrl+Clic / Molette
            </span>
          </a>
        ) : (
          <button
            onClick={onResetTabs}
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-emerald-600" />
            Séquence terminée &bull; Réinitialiser ({tabs.length}/{tabs.length})
          </button>
        )}

        <button
          onClick={onOpenBypassModal}
          className="bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 text-xs sm:text-sm cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
          Tout ouvrir d&apos;un coup (Favoris / .bat)
        </button>
      </div>

      {/* Stay-on-App Guard */}
      <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5 text-xs">
        <label className="flex items-center gap-2 text-slate-700 font-medium cursor-pointer select-none">
          <input
            type="checkbox"
            checked={requireBackgroundClick}
            onChange={(e) => {
              setRequireBackgroundClick(e.target.checked);
              setSimpleClickBlockedAlert(false);
            }}
            className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
          />
          <Lock className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
          <span>
            Rester sur l&apos;appli (exiger <strong>Ctrl+Clic</strong> ou <strong>Clic molette</strong>)
          </span>
        </label>
      </div>

      {/* Warning when user left-clicked without Ctrl/Middle-Click while guard is active */}
      {simpleClickBlockedAlert && (
        <div className="bg-amber-50 border border-amber-300 text-amber-950 rounded-xl px-3.5 py-2.5 text-xs flex items-start gap-2.5 text-left">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">
              Vous avez fait un clic gauche simple : le navigateur vous ferait quitter cette page.
            </p>
            <p className="text-[11px] text-amber-900 leading-relaxed">
              Pour ouvrir l&apos;onglet <strong>en arrière-plan tout en restant ici</strong>, faites un{' '}
              <strong>Clic molette</strong> (bouton du milieu) ou maintenez{' '}
              <kbd className="px-1.5 py-0.5 bg-white border border-amber-300 rounded font-mono font-bold">
                Ctrl
              </kbd>{' '}
              + <strong>Clic gauche</strong>. Sinon, utilisez le bouton{' '}
              <strong>« Tout ouvrir d&apos;un coup (Favoris / .bat) »</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Portal for Document Picture-in-Picture Floating Mini-Launcher */}
      {pipContainer &&
        createPortal(
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <div>
                <h4 className="font-bold text-slate-900 text-sm">{moduleTitle}</h4>
                <p className="text-[11px] text-slate-500">
                  Fenêtre flottante toujours visible &bull; Clic simple autorisé
                </p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700">
                {openedCount}/{tabs.length}
              </span>
            </div>

            {nextTab ? (
              <a
                key={nextTab.id}
                href={nextTab.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => handleLinkClick(e, nextTab.id, true)}
                onAuxClick={(e) => handleAuxClick(e, nextTab.id)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-between gap-2 text-sm"
              >
                <span className="truncate">
                  Ouvrir ({openedCount + 1}/{tabs.length}) : {nextTab.code}
                </span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            ) : (
              <button
                onClick={onResetTabs}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Tout ouvert ! Réinitialiser
              </button>
            )}

            <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
              {tabs.map((tab, idx) => (
                <a
                  key={tab.id}
                  href={tab.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => handleLinkClick(e, tab.id, true)}
                  onAuxClick={(e) => handleAuxClick(e, tab.id)}
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-xs transition-all ${
                    tab.opened
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-white border-slate-200 hover:border-indigo-300 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-bold shrink-0 ${
                        tab.opened
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="font-semibold truncate">{tab.code}</span>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0">
                      {tab.envName}
                    </span>
                  </div>
                  {tab.opened ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                </a>
              ))}
            </div>
          </div>,
          pipContainer
        )}
    </div>
  );
};
