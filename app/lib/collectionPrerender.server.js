// Server-side data for collection pages (PLPs), so the first HTML already has
// the product tiles, their links and the SEO copy (JS Rendering Audit).
// The browser still runs the normal Algolia search after load; these values
// only fill the page until then, so they must match what the client shows.

import {getCollectionSearchKey} from './collectionSearchKey';
import {getVariantPrices} from './variantPrices.server';

const ALGOLIA_APP_ID = 'CW8UTBJWAG';
// Public search-only key (same one the browser uses in CollectionPage.client).
const ALGOLIA_SEARCH_KEY = '9238d494978f4cb3614880a79561abfa';
const ALGOLIA_INDEX = 'shopify_products_new';
const HITS_PER_PAGE = 20;

// Large fields the product tile never reads; dropping them keeps the page small.
const ATTRIBUTES_TO_RETRIEVE = [
  '*',
  '-meta.product_extended_property.model_numbers',
  '-meta.product_extended_property.appliance_types_filters',
  '-meta.product_extended_property.brands_filters',
  '-_tags',
];

const CUSTOM_DATA_QUERY = `#graphql
  query CollectionCustomData {
    shop {
      customData: metafield(namespace: "custom", key: "custom_data") {
        value
      }
    }
  }
`;

let customDataCache = {raw: null, parsed: null};

function parseCustomData(raw) {
  if (!raw) return null;
  if (customDataCache.raw === raw) return customDataCache.parsed;
  try {
    const parsed = JSON.parse(raw);
    customDataCache = {raw, parsed};
    return parsed;
  } catch (_) {
    return null;
  }
}

/** Same page number rule as CollectionTemplate (?page=2 -> Algolia page 1). */
export function getCollectionPageIndex(request) {
  const pageParam = new URL(request.url).searchParams.get('page');
  const pageNumber = Number.parseInt(pageParam || '1', 10);
  return Number.isFinite(pageNumber) && pageNumber > 1 ? pageNumber - 1 : 0;
}

/** Same facet filters as CollectionTemplate.handleSearch for the first load. */
function buildFacetFilters({vendor, applianceType, partType, model, noFilter, country, kitchenware}) {
  const facetFilters = [];
  if (!noFilter) {
    if (vendor) {
      facetFilters.push([`meta.product_extended_property.brands_filters:${vendor}`]);
    }
    if (applianceType && model) {
      facetFilters.push([
        `meta.product_extended_property.appliance_types_filters:${applianceType}`,
        `meta.product_extended_property.model_numbers:${model}`,
      ]);
      facetFilters.push([`meta.product_extended_property.model_numbers:${model}`]);
    } else {
      if (applianceType) {
        facetFilters.push([
          `meta.product_extended_property.appliance_types_filters:${applianceType}`,
        ]);
      }
      if (model) {
        facetFilters.push([`meta.product_extended_property.model_numbers:${model}`]);
      }
    }
    if (partType) {
      facetFilters.push([`meta.product_extended_property.part_type:${partType}`]);
    }
    if (country == 'NZ') {
      facetFilters.push([`meta.product_extended_property.australia_only:false`]);
    }
  }
  if (kitchenware) {
    facetFilters.push([
      `meta.product_extended_property.enabled_popular_part_category:Kitchenware`,
    ]);
  }
  return facetFilters;
}

async function searchAlgolia({query, page, facetFilters}) {
  const response = await fetch(
    `https://${ALGOLIA_APP_ID}-dsn.algolia.net/1/indexes/${ALGOLIA_INDEX}/query`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Algolia-Application-Id': ALGOLIA_APP_ID,
        'X-Algolia-API-Key': ALGOLIA_SEARCH_KEY,
      },
      body: JSON.stringify({
        query,
        page,
        hitsPerPage: HITS_PER_PAGE,
        facetFilters,
        // The browser search asks for facets, and Algolia counts hits
        // differently when facets are requested (e.g. /lg 21695 vs 24930).
        // One small facet gives the same count and order as the browser.
        facets: ['vendor'],
        maxValuesPerFacet: 1,
        attributesToRetrieve: ATTRIBUTES_TO_RETRIEVE,
        attributesToHighlight: [],
        attributesToSnippet: [],
      }),
    },
  );
  if (!response.ok) return null;
  const data = await response.json();
  return {
    hits: data?.hits || [],
    nbHits: data?.nbHits || 0,
    nbPages: data?.nbPages || 0,
  };
}

async function getCollectionCustomData(storefront) {
  try {
    const {shop} = await storefront.query(CUSTOM_DATA_QUERY, {
      cache: storefront.CacheLong(),
    });
    return parseCustomData(shop?.customData?.value);
  } catch (_) {
    return null;
  }
}

/**
 * The shop "custom_data" metafield is ~700KB, mostly SEO copy for every
 * collection. Keep the small lists whole and only the description/banner
 * that match this page; the browser loads the full set after the page loads.
 */
function pickCollectionData(data, {vendor, applianceType, partType}) {
  if (!data) return null;
  const customDescription = (data.customDescription || []).filter(
    (item) =>
      ((item.dontCompareNull && !item.brand) || item.brand === vendor) &&
      ((item.dontCompareNull && !item.appliance) || item.appliance === applianceType) &&
      ((item.dontCompareNull && !item.part) || item.part === partType),
  );
  return {
    preText: data.preText || [],
    replaceTexts: data.replaceTexts || [],
    noSpares: data.noSpares || [],
    appliancesPartsCustomText: data.appliancesPartsCustomText || [],
    specialAppliancesPartsCustomText: data.specialAppliancesPartsCustomText || [],
    brandBanners: data.brandBanners || [],
    // Only the first match is used by CollectionTemplate.
    customDescription: customDescription.slice(0, 1),
    partial: true,
  };
}

/**
 * Inputs are the same values the route passes to <CollectionPage>.
 * Returns null on any error so the page falls back to the old client load.
 */
export async function getCollectionPrerender({
  context,
  request,
  vendor = null,
  applianceType = null,
  partType = null,
  model = null,
  searchQuery = '',
  noFilter = false,
}) {
  try {
    const page = getCollectionPageIndex(request);
    const country = context.storefront?.i18n?.country;
    const query = searchQuery || '';
    const kitchenware = query === 'Kitchenware' || query === 'kitchenware';
    const facetFilters = buildFacetFilters({
      vendor,
      applianceType,
      partType,
      model,
      noFilter,
      country,
      kitchenware,
    });

    const [search, customData] = await Promise.all([
      searchAlgolia({query: kitchenware ? '' : query, page, facetFilters}).catch(() => null),
      getCollectionCustomData(context.storefront),
    ]);

    // NZ tiles show Shopify's NZ price (GoodDay #4293), so put it in the
    // first HTML too instead of an empty price.
    let marketPrices = null;
    if (search?.hits?.length && context.storefront?.i18n?.country === 'NZ') {
      try {
        marketPrices = await getVariantPrices(
          context.storefront,
          search.hits.map((hit) => hit?.objectID),
          'NZ',
        );
      } catch (error) {
        console.error('NZ tile prices failed', error);
      }
    }

    return {
      search: search
        ? {
            ...search,
            marketPrices,
            key: getCollectionSearchKey({
              vendor,
              applianceType,
              partType,
              model,
              searchQuery: query,
              page,
            }),
          }
        : null,
      collectionData: pickCollectionData(customData, {vendor, applianceType, partType}),
    };
  } catch (error) {
    console.error('Collection prerender failed', error);
    return null;
  }
}
