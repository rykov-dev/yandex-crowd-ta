(() => {
    const initStagesCarousel = () => {
        const carousel = document.querySelector('[data-stages-carousel]');

        if (!carousel) {
            return;
        }

        const viewport = carousel.querySelector('.stages-carousel__viewport');
        const track = carousel.querySelector('.stages-carousel__track');
        const slides = Array.from(carousel.querySelectorAll('.stages-carousel__slide'));
        const previousButton = carousel.querySelector('.stages-carousel__button--left');
        const nextButton = carousel.querySelector('.stages-carousel__button--right');
        const dots = Array.from(carousel.querySelectorAll('.stages-carousel__dot'));

        if (!viewport || !track || !slides.length || !previousButton || !nextButton || !dots.length) {
            return;
        }

        let activeIndex = 0;
        let pointerStartX = null;

        const getMaxIndex = () => slides.length - 1;

        const clampIndex = (index) => Math.min(Math.max(index, 0), getMaxIndex());

        const updateCarousel = () => {
            activeIndex = clampIndex(activeIndex);

            track.style.transform = `translateX(-${slides[activeIndex].offsetLeft}px)`;
            previousButton.disabled = activeIndex === 0;
            nextButton.disabled = activeIndex === getMaxIndex();

            dots.forEach((dot, index) => {
                dot.classList.toggle('stages-carousel__dot--active', index === activeIndex);
            });
        };

        const goToSlide = (index) => {
            activeIndex = clampIndex(index);
            updateCarousel();
        };

        previousButton.addEventListener('click', () => goToSlide(activeIndex - 1));
        nextButton.addEventListener('click', () => goToSlide(activeIndex + 1));

        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => goToSlide(index));
        });

        viewport.addEventListener('pointerdown', (event) => {
            if (event.pointerType === 'mouse') {
                return;
            }

            pointerStartX = event.clientX;
        });

        viewport.addEventListener('pointerup', (event) => {
            if (event.pointerType === 'mouse' || pointerStartX === null) {
                return;
            }

            const deltaX = event.clientX - pointerStartX;
            pointerStartX = null;

            if (Math.abs(deltaX) > 40) {
                goToSlide(activeIndex + (deltaX < 0 ? 1 : -1));
            }
        });

        viewport.addEventListener('pointercancel', () => {
            pointerStartX = null;
        });

        window.addEventListener('resize', updateCarousel);
        updateCarousel();
    };

    const initParticipantsCarousel = () => {
        const carousel = document.querySelector('[data-participants-carousel]');

        if (!carousel) {
            return;
        }

        const viewport = carousel.querySelector('.participants-carousel__viewport');
        const track = carousel.querySelector('.participants-carousel__track');
        const slides = Array.from(carousel.querySelectorAll('.participants-carousel__slide'));
        const previousButton = carousel.querySelector('.participants-carousel__button--left');
        const nextButton = carousel.querySelector('.participants-carousel__button--right');
        const current = carousel.querySelector('.participants-carousel__current');
        const total = carousel.querySelector('.participants-carousel__total');

        if (!viewport || !track || !slides.length || !previousButton || !nextButton || !current || !total) {
            return;
        }

        let activeIndex = 0;
        let autoplayId = null;
        let pointerStartX = null;
        const autoplayDelay = 4000;

        total.textContent = String(slides.length);

        const getSlidesPerView = () => {
            const slideWidth = slides[0].getBoundingClientRect().width;

            if (!slideWidth) {
                return 1;
            }

            return Math.max(1, Math.round(viewport.getBoundingClientRect().width / slideWidth));
        };

        const getMaxIndex = () => Math.max(0, slides.length - getSlidesPerView());

        const normalizeIndex = (index) => {
            const maxIndex = getMaxIndex();

            if (index > maxIndex) {
                return 0;
            }

            if (index < 0) {
                return maxIndex;
            }

            return index;
        };

        const updateCarousel = () => {
            activeIndex = normalizeIndex(activeIndex);

            const offset = slides[activeIndex].offsetLeft;
            const slidesPerView = getSlidesPerView();
            const currentNumber = Math.min(slides.length, activeIndex + slidesPerView);

            track.style.transform = `translateX(-${offset}px)`;
            current.textContent = String(currentNumber);
        };

        const goToSlide = (index) => {
            activeIndex = normalizeIndex(index);
            updateCarousel();
        };

        const stopAutoplay = () => {
            if (autoplayId) {
                window.clearInterval(autoplayId);
                autoplayId = null;
            }
        };

        const startAutoplay = () => {
            stopAutoplay();
            autoplayId = window.setInterval(() => goToSlide(activeIndex + 1), autoplayDelay);
        };

        previousButton.addEventListener('click', () => {
            goToSlide(activeIndex - 1);
            startAutoplay();
        });

        nextButton.addEventListener('click', () => {
            goToSlide(activeIndex + 1);
            startAutoplay();
        });

        carousel.addEventListener('mouseenter', stopAutoplay);
        carousel.addEventListener('mouseleave', startAutoplay);
        carousel.addEventListener('focusin', stopAutoplay);
        carousel.addEventListener('focusout', startAutoplay);

        viewport.addEventListener('pointerdown', (event) => {
            if (event.pointerType === 'mouse') {
                return;
            }

            pointerStartX = event.clientX;
            stopAutoplay();
        });

        viewport.addEventListener('pointerup', (event) => {
            if (event.pointerType === 'mouse' || pointerStartX === null) {
                return;
            }

            const deltaX = event.clientX - pointerStartX;
            pointerStartX = null;

            if (Math.abs(deltaX) > 40) {
                goToSlide(activeIndex + (deltaX < 0 ? 1 : -1));
            }

            startAutoplay();
        });

        viewport.addEventListener('pointercancel', () => {
            pointerStartX = null;
            startAutoplay();
        });

        window.addEventListener('resize', updateCarousel);
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                stopAutoplay();
            } else {
                startAutoplay();
            }
        });

        updateCarousel();
        startAutoplay();
    };

    const init = () => {
        initStagesCarousel();
        initParticipantsCarousel();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
