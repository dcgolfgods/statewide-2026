import {data as json} from 'react-router';
import {assertValidLocaleParam} from '~/lib/locale';
import {getVariantPrices, PRICE_COUNTRIES} from '~/lib/variantPrices.server';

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
  if (!PRICE_COUNTRIES.includes(country)) {
    return json({prices: {}}, {status: 400});
  }
  const ids = (url.searchParams.get('ids') || '').split(',');
  const prices = await getVariantPrices(storefront, ids, country);
  return json({prices}, {headers: {'cache-control': 'public, max-age=300'}});
}
