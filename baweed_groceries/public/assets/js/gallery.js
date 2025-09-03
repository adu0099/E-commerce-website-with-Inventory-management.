// Gallery JavaScript
document.addEventListener('DOMContentLoaded', function () {
    console.log('Gallery page loaded');

    // Initialize slideshow
    initSlideshow();
});

function initSlideshow() {
    const slideshowContainer = document.getElementById('slideshow');
    if (!slideshowContainer) return;

    // Define the images for the slideshow
    const images = [
        { src: 'assets/images/gallery-1.jpg', alt: 'Fresh Apples' },
        { src: 'assets/images/gallery-2.jpg', alt: 'Fresh Grils' },
        { src: 'assets/images/gallery-3.jpg', alt: 'Fresh Oranges' },
        { src: 'assets/images/gallery-4.jpg', alt: 'Fresh Grapes' },
        { src: 'assets/images/gallery-5.jpg', alt: 'Fresh Strawberries' },
    ];

    let currentSlide = 0;

    // Create slideshow elements
    function createSlideshow() {
        slideshowContainer.innerHTML = '';

        // Create image element
        const img = document.createElement('img');
        img.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            opacity: 0;
            transition: opacity 1s ease-in-out;
        `;
        img.alt = images[currentSlide].alt;
        img.src = images[currentSlide].src;

        // Create navigation dots
        const dotsContainer = document.createElement('div');
        dotsContainer.style.cssText = `
            position: absolute;
            bottom: 20px;
            left: 50%;
            transform: translateX(-50%);
            display: flex;
            gap: 10px;
            z-index: 10;
        `;

        images.forEach((_, index) => {
            const dot = document.createElement('button');
            dot.style.cssText = `
                width: 12px;
                height: 12px;
                border-radius: 50%;
                border: none;
                background: ${index === currentSlide ? 'white' : 'rgba(255,255,255,0.5)'};
                cursor: pointer;
                transition: background 0.3s ease;
            `;
            dot.onclick = () => goToSlide(index);
            dotsContainer.appendChild(dot);
        });

        // Create navigation arrows
        const prevBtn = document.createElement('button');
        prevBtn.innerHTML = '‹';
        prevBtn.style.cssText = `
            position: absolute;
            left: 20px;
            top: 50%;
            transform: translateY(-50%);
            background: rgba(0,0,0,0.5);
            color: white;
            border: none;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            font-size: 24px;
            cursor: pointer;
            z-index: 10;
        `;
        prevBtn.onclick = () => goToSlide(currentSlide - 1);

        const nextBtn = document.createElement('button');
        nextBtn.innerHTML = '›';
        nextBtn.style.cssText = `
            position: absolute;
            right: 20px;
            top: 50%;
            transform: translateY(-50%);
            background: rgba(0,0,0,0.5);
            color: white;
            border: none;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            font-size: 24px;
            cursor: pointer;
            z-index: 10;
        `;
        nextBtn.onclick = () => goToSlide(currentSlide + 1);

        // Add elements to container
        slideshowContainer.appendChild(img);
        slideshowContainer.appendChild(dotsContainer);
        slideshowContainer.appendChild(prevBtn);
        slideshowContainer.appendChild(nextBtn);

        // Show first image
        img.style.opacity = '1';
    }

    function goToSlide(index) {
        // Handle circular navigation
        if (index < 0) index = images.length - 1;
        if (index >= images.length) index = 0;

        const img = slideshowContainer.querySelector('img');
        const dots = slideshowContainer.querySelectorAll('button');

        // Fade out current image
        img.style.opacity = '0';

        setTimeout(() => {
            // Update image and alt
            currentSlide = index;
            img.src = images[currentSlide].src;
            img.alt = images[currentSlide].alt;

            // Update dots
            dots.forEach((dot, i) => {
                dot.style.background = i === currentSlide ? 'white' : 'rgba(255,255,255,0.5)';
            });

            // Fade in new image
            img.style.opacity = '1';
        }, 500);
    }

    // Initialize slideshow
    createSlideshow();

    // Auto-advance slides every 4 seconds
    setInterval(() => {
        goToSlide(currentSlide + 1);
    }, 4000);

    // Add click functionality for full image view
    slideshowContainer.addEventListener('click', function (e) {
        if (e.target.tagName === 'IMG') {
            showFullImage(images[currentSlide].src, images[currentSlide].alt);
        }
    });
}

function showFullImage(src, alt) {
    // Create modal for full image view
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.9);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        cursor: pointer;
    `;

    const img = document.createElement('img');
    img.src = src;
    img.alt = alt;
    img.style.cssText = `
        max-width: 90%;
        max-height: 90%;
        object-fit: contain;
    `;

    modal.appendChild(img);
    document.body.appendChild(modal);

    // Close modal on click
    modal.addEventListener('click', () => {
        document.body.removeChild(modal);
    });
}
