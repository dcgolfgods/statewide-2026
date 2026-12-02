import {HomeReviewSlider} from './HomeReviewSlider';

/**
 * Homepage "What our customers say about us" reviews.
 * Rendered on the server so every review is in the first HTML (JS Rendering
 * Audit). Swiper's CSS shows only the first slide until JS runs, and the
 * server and browser output are the same, so the blocks below don't move.
 */
export function HomeReviews({skipResources}) {
  return <HomeReviewSlider skipResources={skipResources} />;
}
