/**
 * What Waleed still has to check before the public sees it as final. Change false to true once he has.
 * Typed as boolean so that both sides of every switch stay compiled.
 */
export const CHECKED: Record<'ulezPrices' | 'essayFindings' | 'urduAsthma' | 'fines', boolean> = {
  ulezPrices: false, // the three vehicle prices on the ULEZ page. Hidden until true
  essayFindings: false, // his own findings on the ULEZ page. Hidden until true
  urduAsthma: false, // the Urdu asthma steps. Urdu readers get "call 1122" and the English steps until true
  fines: false, // the 2023 fine amounts. Shown with a "being checked" label until true
}
