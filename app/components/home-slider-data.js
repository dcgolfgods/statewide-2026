import fridgeFilterDesktop from '~/assets/fridge-filter-promo-desktop.webp';
import fridgeFilterMobile from '~/assets/fridge-filter-promo-mobile.webp';

export const HOME_SLIDES = [
  {
    // Christmas trading banner (#4539): desktop 2094 x 350, mobile 2094 x 400.
    img: 'https://cdn.shopify.com/s/files/1/0799/5929/4245/files/Christmas_webbaner_Desktop.png',
    mobImg:
      'https://cdn.shopify.com/s/files/1/0799/5929/4245/files/Christmas_webbaner_Mobile.png',
    alt: "This Christmas it's business as usual! Orders, enquiries and dispatch continue, except on public holidays.",
  },
  {
    img: 'https://cdn.shopify.com/s/files/1/0799/5929/4245/files/Desktop_Pacvac_Superpro.webp?v=1782275641',
    url: '/new-commercial-equipment',
    mobImg:
      'https://cdn.shopify.com/s/files/1/0799/5929/4245/files/Mobile_Pacvac_Superpro.webp?v=1782275641',
  },
  {
    img: 'https://cdn.shopify.com/s/files/1/0799/5929/4245/files/DESKTOP_Home_Page_Banner_1_Miele.webp?v=1766007841',
    url: '/miele-vacuum-bags-filters',
    mobImg:
      'https://cdn.shopify.com/s/files/1/0799/5929/4245/files/MOBILE_Home_Page_Banner_1_Miele.webp?v=1766007841',
  },
  {
    // Fridge filter promotion, 12 Jan - 9 Feb 2027 (#4556): desktop 2094 x 350,
    // mobile 2094 x 400. Same banner for Australia and New Zealand.
    img: fridgeFilterDesktop,
    url: '/conditions-of-use',
    mobImg: fridgeFilterMobile,
    alt: 'Time for a fridge filter change? 15% off 2 or more items, flat rate shipping, limited time only. Promo code SAVE15. T&Cs apply.',
  },
];

export const FIRST_HOME_SLIDE = HOME_SLIDES[0];
