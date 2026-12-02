import {createFetchRequester} from '@algolia/requester-fetch';
import algoliasearch from 'algoliasearch';

/**
 * Browser-only Algolia client for collection pages. Kept in a .client file so
 * the algoliasearch package stays out of the Oxygen server bundle.
 */
export function createCollectionSearchClient() {
  return algoliasearch('CW8UTBJWAG', '9238d494978f4cb3614880a79561abfa', {
    requester: createFetchRequester(),
  });
}
