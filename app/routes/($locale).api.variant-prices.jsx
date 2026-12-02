import {data as json} from 'react-router';
import {assertValidLocaleParam} from '~/lib/locale';

const MAX_IDS = 50;
const COUNTRIES = ['AU', 'NZ'];

/**
 * Shopify prices for a list of variant IDs in one market, e.g.
 * /api/variant-prices?country=NZ&ids=48424309621029,123
 *
 * Product tiles come from Algolia, which only has the AU price. NZ tiles use
 * this so they show the same price as the product page, cart and checkout.
 */
export async function loader({request, params, context: {storefront}}) {
  assertValidLocaleParam(params);
  const url = new URL(request.url);
  const country = (url.searchParams.get('country') || '').toUpperCase();
  if (!COUNTRIES.includes(country)) {
    return json({prices: {}}, {status: 400});
  }

  const ids = [
    ...new Set(
      (url.searchParams.get('ids') || '')
        .split(',')
        .map((id) => id.trim())
        .filter((id) => /^\d+$/.test(id)),
    ),
  ].slice(0, MAX_IDS);
  if (!ids.length) {
    return json({prices: {}});
  }

  const {nodes} = await storefront.query(VARIANT_PRICES_QUERY, {
    variables: {
      ids: ids.map((id) => `gid://shopify/ProductVariant/${id}`),
      country,
      language: storefront.i18n.language,
    },
    cache: storefront.CacheShort(),
  });

  const prices = {};
  for (const node of nodes || []) {
    const amount = node?.price?.amount;
    if (node?.id && amount != null) {
      prices[node.id.split('/').pop()] = amount;
    }
  }

  return json(
    {prices},
    {headers: {'cache-control': 'public, max-age=300'}},
  );
}

const VARIANT_PRICES_QUERY = `#graphql
  query VariantPrices(
    $ids: [ID!]!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    nodes(ids: $ids) {
      ... on ProductVariant {
        id
        price {
          amount
          currencyCode
        }
      }
    }
  }
`;
