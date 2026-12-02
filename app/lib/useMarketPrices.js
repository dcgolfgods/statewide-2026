import {useEffect, useState} from 'react';

/**
 * Shopify NZ prices for Algolia product tiles.
 *
 * Algolia only has the AU price, so NZ tiles read the price from Shopify
 * (the same price the product page, cart and checkout use). Returns
 * `withPrice(hit)`, which gives the tile Shopify's price once it has loaded.
 * AU tiles are left as they are.
 */
export function useMarketPrices(hits, selectedLocale) {
  const isNz = selectedLocale?.currency === 'NZD';
  const ids = isNz
    ? [...new Set((hits || []).map((hit) => hit?.objectID).filter(Boolean))]
    : [];
  const key = ids.join(',');

  const [prices, setPrices] = useState({});
  const [settled, setSettled] = useState({});

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    const markSettled = () => {
      if (cancelled) return;
      setSettled((prev) => {
        const next = {...prev};
        key.split(',').forEach((id) => {
          next[id] = true;
        });
        return next;
      });
    };
    fetch(`/api/variant-prices?country=NZ&ids=${encodeURIComponent(key)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.prices) {
          setPrices((prev) => ({...prev, ...data.prices}));
        }
      })
      .catch(() => {})
      .finally(markSettled);
    return () => {
      cancelled = true;
    };
  }, [key]);

  const withPrice = (hit) => {
    if (!isNz || !hit?.objectID) return hit;
    const amount = prices[hit.objectID];
    if (amount != null) {
      return {...hit, price: amount, shopify: true};
    }
    // Hide the price until Shopify answers, so it doesn't jump. If Shopify
    // has no price for it, fall back to the old estimate.
    return settled[hit.objectID] ? hit : {...hit, pricePending: true};
  };

  return withPrice;
}
