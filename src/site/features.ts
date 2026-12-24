/**
 * Parts of the site that wait for real content. Both stay off until there are real games and studios to show.
 * To look at one, add `?features=showcase,studio-logos` to an address.
 */
const FEATURES = { showcase: false, 'studio-logos': false }
export type Feature = keyof typeof FEATURES

export function featuresFor(search: string): ReadonlySet<string> {
  const asked = (new URLSearchParams(search).get('features') ?? '').split(',')
  return new Set(
    Object.entries(FEATURES)
      .filter(([name, on]) => on || asked.includes(name))
      .map(([name]) => name),
  )
}

/** Marks a part that a feature turns on. It is hidden until the page's script sees the feature. */
export const waitsFor = (feature: Feature | undefined) =>
  feature ? ` data-feature="${feature}"${FEATURES[feature] ? '' : ' hidden'}` : ''
export const isOn = (feature: Feature) => FEATURES[feature]
