// Un Déclic qu'aucun humain n'a relu n'est pas du contenu, c'est un brouillon. Il ne doit jamais
// arriver devant un élève.
//
// D'où le choix de mécanisme : `import.meta.env.DEV` est remplacé par `false` au moment du build,
// donc dans la version compilée pour les testeurs tout ce qui suit se réduit à « jamais ». Il n'y a
// pas de paramètre d'URL à deviner, pas de code secret à trouver, pas de réglage caché : dans ce
// bundle-là, le code qui affiche les brouillons n'existe pas. C'est la seule façon qui ne repose
// pas sur l'ignorance de celui qui cherche.
//
// En développement, l'interrupteur est dans les réglages et sa valeur reste sur l'appareil.
import { useSyncExternalStore } from "react";

/** Vrai dans `npm run dev` et sous les tests. Faux dans tout `vite build`, testeurs compris. */
export const DRAFTS_AVAILABLE: boolean = import.meta.env.DEV || import.meta.env.MODE === "test";

/** Sous les tests, les brouillons sont visibles par défaut : ce qu'on teste là, c'est le contenu
 *  lui-même, pas ce qu'un élève voit. Le test de la barrière, lui, la referme explicitement. */
const TESTING = import.meta.env.MODE === "test";

const KEY = "sapie_show_drafts";

function readStored(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

let shown = TESTING || (DRAFTS_AVAILABLE && readStored());
const listeners = new Set<() => void>();

export function draftsShown(): boolean {
  return shown;
}

export function setDraftsShown(on: boolean): void {
  if (!DRAFTS_AVAILABLE) return;
  shown = on;
  try {
    localStorage.setItem(KEY, on ? "1" : "0");
  } catch {
    // Navigation privée, stockage refusé : l'interrupteur marche quand même pour cette session.
  }
  for (const fn of listeners) fn();
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Pour un composant. Rend toujours `false` côté serveur et dans un build de production. */
export function useDraftsShown(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => shown,
    () => false,
  );
}
