import { FileWarning } from "lucide-react";
import type { DeclicDef } from "@/lib/course/types";

// Le rappel qu'un Déclic n'a pas été relu. Il ne s'affiche qu'en développement, puisqu'un
// brouillon n'atteint jamais une version compilée (voir lib/course/drafts.ts) — il est là pour
// qu'on ne confonde jamais, en relisant, « ça passe le validateur » et « quelqu'un l'a lu ».
export function DraftBanner({ declic }: { declic: DeclicDef }) {
  if (declic.statut?.etat === "valide") return null;
  const waiting = declic.statut?.a_verifier ?? [];
  return (
    <div className="declic-draft" role="status">
      <FileWarning size={14} aria-hidden="true" />
      <span>
        <b>BROUILLON</b>, non validé
        {waiting.length > 0 &&
          ` · ${waiting.length} point${waiting.length > 1 ? "s" : ""} à vérifier`}
      </span>
    </div>
  );
}
