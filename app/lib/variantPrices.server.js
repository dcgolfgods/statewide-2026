// Shopify prices for variant IDs in one market (AU or NZ). Product tiles come
// from Algolia, which only has the AU price, so NZ tiles use this to show the
// same price as the product page, cart and checkout (GoodDay #4293).

const MAX_IDS = 50;
export const PRICE_COUNTRIES = ['AU', 'NZ'];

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

/** Returns {variantId: amount} for numeric variant IDs. */
export async function getVariantPrices(storefront, ids, country) {
  const cleanIds = [
    ...new Set((ids || []).map((id) => String(id).trim()).filter((id) => /^\d+$/.test(id))),
  ].slice(0, MAX_IDS);
  if (!cleanIds.length || !PRICE_COUNTRIES.includes(country)) return {};

  const {nodes} = await storefront.query(VARIANT_PRICES_QUERY, {
    variables: {
      ids: cleanIds.map((id) => `gid://shopify/ProductVariant/${id}`),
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
  return prices;
}
