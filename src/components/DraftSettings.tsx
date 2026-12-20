import { useState } from "react";
import { FileWarning, Shapes } from "lucide-react";
import { useApp } from "@/store";
import { sfx } from "@/lib/sound";
import { DRAFTS_AVAILABLE, draftsShown, setDraftsShown } from "@/lib/course/drafts";
import { FigureGallery } from "@/components/course/FigureGallery";

// L'interrupteur des brouillons, et il n'existe qu'en développement : `DRAFTS_AVAILABLE` vaut
// `import.meta.env.DEV`, remplacé par `false` au build, donc ce composant entier disparaît du
// bundle des testeurs. Un élève ne peut pas l'afficher, parce qu'il n'y a rien à afficher.
//
// Bascule par rechargement : ce qui change, c'est quels chapitres existent, et toute la
// bibliothèque en dépend. Un redémarrage propre vaut mieux qu'un demi-rafraîchissement.
export function DraftSettings() {
  const { state } = useApp();
  const [figures, setFigures] = useState(false);
  if (!DRAFTS_AVAILABLE) return null;
  const on = draftsShown();
  return (
    <>
      <div className="settings-label">Contenu</div>
      <div className="settings-group">
        <div className="settings-row">
          <span className="settings-row-main">
            <span className="settings-row-icon" aria-hidden="true">
              <FileWarning size={18} />
            </span>
            Afficher les brouillons
          </span>
          <button
            type="button"
            className="settings-btn"
            aria-pressed={on}
            onClick={() => {
              sfx.tap(state.soundOn);
              setDraftsShown(!on);
              window.location.reload();
            }}
          >
            {on ? "Masquer" : "Afficher"}
          </button>
        </div>
        <div className="settings-panel">
          <p className="settings-hint">
            Un Déclic n'apparaît pour un élève qu'une fois relu par un humain. Les brouillons
            portent un bandeau « BROUILLON, non validé ». Cet interrupteur n'existe pas dans la
            version donnée aux testeurs.
          </p>
        </div>
        {/* La planche des figures : ce que le moteur sait dessiner, à la taille réelle. On
            l'ouvre avant d'écrire une carte, pour savoir ce qu'on a le droit de lui demander. */}
        <div className="settings-row">
          <span className="settings-row-main">
            <span className="settings-row-icon" aria-hidden="true">
              <Shapes size={18} />
            </span>
            Les figures du moteur
          </span>
          <button
            type="button"
            className="settings-btn"
            aria-expanded={figures}
            onClick={() => {
              sfx.tap(state.soundOn);
              setFigures((v) => !v);
            }}
          >
            {figures ? "Replier" : "Voir"}
          </button>
        </div>
        {figures && (
          <div className="settings-panel">
            <FigureGallery />
          </div>
        )}
      </div>
    </>
  );
}
