import {homeReviewDesk, homeImages, homeImagesNZ} from './home-data';
import {Image} from '@shopify/hydrogen';
import {Link} from '~/components';
import {useMatches} from 'react-router';
import {useState} from 'react';
import {Swiper, SwiperSlide} from 'swiper/react';
import {Autoplay, Navigation, Controller} from 'swiper/modules';
import {DEFAULT_LOCALE} from '~/lib/utils';

/**
 * Homepage reviews + promo images.
 *
 * One reviews slider is shared by desktop and mobile (sizes switch with
 * `lg:` classes), so each review is in the HTML only once (JS Rendering Audit
 * feedback). It drives both the desktop and the mobile promo image sliders.
 */
export function HomeReviewSlider() {
  const [root] = useMatches();
  const [deskImagesSwiper, setDeskImagesSwiper] = useState(null);
  const [xsImagesSwiper, setXsImagesSwiper] = useState(null);

  const selectedLocale = root.data?.selectedLocale ?? DEFAULT_LOCALE;
  const images = selectedLocale.country == 'NZ' ? homeImagesNZ : homeImages;
  const controlled = [deskImagesSwiper, xsImagesSwiper].filter(Boolean);

  return (
    <>
      <div className="home-reviews py-[15px]">
        <div className="relative lg:px-0 container mx-auto">
          <div className="relative mx-auto">
            <Swiper
              controller={{control: controlled}}
              navigation={true}
              loop={true}
              speed={500}
              slidesPerView={1}
              autoHeight={true}
              modules={[Autoplay, Navigation, Controller]}
            >
              {homeReviewDesk.map((review, i) => {
                return (
                  <SwiperSlide key={i}>
                    <div className="lg:px-[50px]">
                      <Link to="/reviews" className="text-[#00aeef]">
                        <p className="mb-[10px] text-[#1e5097] font-bold text-center text-[14px] lg:text-[24px]">What our customers say about us...</p>
                        <div className="img w-[100px] lg:w-[140px] mx-auto pb-[12px] lg:pb-[15px]">
                          <Image src="https://cdn.shopify.com/s/files/1/0799/5929/4245/files/Frame_1597881981.png?v=1754046381" alt="" className="w-full" loading="lazy" />
                        </div>
                        <p className="msg text-[12px] lg:text-[14px] text-black mb-[12px] text-center">"{review.msg}"</p>
                        <p className="author text-[12px] lg:text-[14px] text-[#00aeef] lg:text-[#1e5097] font-bold mb-0 lg:mb-[10px] text-center">{review.user}</p>
                      </Link>
                    </div>
                  </SwiperSlide>
                );
              })}
            </Swiper>
            <div className="lg:hidden w-full flex justify-center my-4 relative z-[1]"></div>
          </div>
        </div>
      </div>

      <div className="home-images hidden lg:block">
        <div className="container mx-auto">
          <Swiper
            modules={[Controller]}
            onSwiper={setDeskImagesSwiper}
            autoHeight={true}
            loop={true}
            slidesPerView={1}
            navigation={false}
            speed={500}
          >
            {images.map((image, i) => {
              if (i % 2 === 0 && i + 1 < images.length) {
                const image1 = images[i];
                const image2 = images[i + 1];
                return (
                  <SwiperSlide key={i}>
                    <div className="flex gap-[30px] justify-center">
                      <Link to={image1.url} className="w-full block text-[#00aeef]">
                        <Image src={image1.img} alt={image1.alt} className="w-full block" loading="lazy" />
                      </Link>
                      <Link to={image2.url} className="w-full block text-[#00aeef]">
                        <Image src={image2.img} alt={image2.alt} className="w-full block" loading="lazy" />
                      </Link>
                    </div>
                  </SwiperSlide>
                );
              }
              return null;
            })}
          </Swiper>
        </div>
      </div>

      <div className="home-images lg:hidden">
        <div className="container mx-auto">
          <Swiper
            modules={[Controller]}
            onSwiper={setXsImagesSwiper}
            autoHeight={true}
            loop={true}
            slidesPerView={1}
            navigation={false}
            speed={500}
          >
            {images.map((image, i) => {
              return (
                <SwiperSlide key={i}>
                  <div className="flex gap-[30px] justify-center">
                    <Link to={image.url} className="w-full block text-[#00aeef]">
                      <Image src={image.img_mobile} alt={image.mobileAlt} className="w-full" loading="lazy" />
                    </Link>
                  </div>
                </SwiperSlide>
              );
            })}
          </Swiper>
        </div>
      </div>
    </>
  );
}
