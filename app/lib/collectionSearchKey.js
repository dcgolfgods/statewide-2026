/**
 * Key that ties server-rendered collection results to the filters the
 * browser starts with (used by collectionPrerender.server and CollectionTemplate).
 */
export function getCollectionSearchKey({vendor, applianceType, partType, model, searchQuery, page}) {
  return JSON.stringify([
    vendor || '',
    applianceType || '',
    partType || '',
    model || '',
    searchQuery || '',
    page || 0,
  ]);
}
