import { FileWarning } from "lucide-react";
import { useApp } from "@/store";
import { sfx } from "@/lib/sound";
import { DRAFTS_AVAILABLE, draftsShown, setDraftsShown } from "@/lib/course/drafts";

// L'interrupteur des brouillons, et il n'existe qu'en développement : `DRAFTS_AVAILABLE` vaut
// `import.meta.env.DEV`, remplacé par `false` au build, donc ce composant entier disparaît du
// bundle des testeurs. Un élève ne peut pas l'afficher, parce qu'il n'y a rien à afficher.
//
// Bascule par rechargement : ce qui change, c'est quels chapitres existent, et toute la
// bibliothèque en dépend. Un redémarrage propre vaut mieux qu'un demi-rafraîchissement.
export function DraftSettings() {
  const { state } = useApp();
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
      </div>
    </>
  );
}
