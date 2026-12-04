export function normalizeImageDeck(candidates) {
    return (Array.isArray(candidates) ? candidates : [])
        .filter(entry => entry && Array.isArray(entry.sources) && entry.sources.length > 0);
}

export function resolveDeckIndex(index, count) {
    const value = Number(index);

    if (!Number.isFinite(value) || count <= 0) {
        return 0;
    }

    return Math.min(Math.max(0, Math.trunc(value)), count - 1);
}

export function imageNavigationDirection(event, context = {}) {
    const { imageCount = 0, currentIndex = 0 } = context;

    if (!event || (event.ctrlKey || event.metaKey || event.altKey)) {
        return 0;
    }

    if (event.key === 'ArrowLeft' && currentIndex > 0) {
        return -1;
    }

    if (event.key === 'ArrowRight' && currentIndex < imageCount - 1) {
        return 1;
    }

    return 0;
}

export function createImageViewer(context) {
    const { root, signal } = context;
    const listenerOptions = { signal };
    const dialog = root.querySelector('#image-viewer');

    if (!dialog) {
        return { open: () => {} };
    }

    const image = dialog.querySelector('#image-viewer-image');
    const title = dialog.querySelector('#image-viewer-title');
    const counter = dialog.querySelector('#image-viewer-counter');
    const openLink = dialog.querySelector('#image-viewer-open');
    const unavailable = dialog.querySelector('#image-viewer-unavailable');
    const prevButton = dialog.querySelector('#image-viewer-prev');
    const nextButton = dialog.querySelector('#image-viewer-next');
    let images = [];
    let currentIndex = 0;
    let sourceIndex = 0;

    function close() {
        if (dialog.open) {
            dialog.close();
        }
    }

    function currentEntry() {
        return images[currentIndex];
    }

    function showCurrent() {
        const current = currentEntry();

        if (!current) {
            return;
        }

        sourceIndex = 0;
        title.textContent = current.name || '';
        image.alt = current.name || '';
        image.hidden = false;
        unavailable.hidden = true;
        image.src = current.sources[sourceIndex] || '';

        if (current.href) {
            openLink.href = current.href;
            openLink.hidden = false;
        } else {
            openLink.removeAttribute('href');
            openLink.hidden = true;
        }

        const multi = images.length > 1;
        counter.hidden = !multi;
        prevButton.hidden = !multi;
        nextButton.hidden = !multi;

        if (multi) {
            counter.textContent = `${currentIndex + 1}/${images.length}`;
            prevButton.disabled = currentIndex === 0;
            nextButton.disabled = currentIndex === images.length - 1;
        }
    }

    function open({ images: candidates, index } = {}) {
        images = normalizeImageDeck(candidates);

        if (images.length === 0) {
            return;
        }

        currentIndex = resolveDeckIndex(index, images.length);
        showCurrent();

        if (!dialog.open) {
            dialog.showModal();
        }
    }

    function step(direction) {
        const target = currentIndex + direction;

        if (target < 0 || target >= images.length) {
            return;
        }

        currentIndex = target;
        showCurrent();
    }

    image.addEventListener('error', () => {
        const current = currentEntry();

        if (!current) {
            return;
        }

        sourceIndex += 1;

        if (current.sources[sourceIndex]) {
            image.src = current.sources[sourceIndex];
            return;
        }

        image.hidden = true;
        unavailable.hidden = false;
    }, listenerOptions);

    prevButton.addEventListener(
        'click',
        () => step(-1),
        listenerOptions
    );
    nextButton.addEventListener(
        'click',
        () => step(1),
        listenerOptions
    );
    dialog.querySelector('#image-viewer-close')
        .addEventListener('click', close, listenerOptions);

    const body = dialog.querySelector('.image-viewer-body');

    dialog.addEventListener('click', event => {
        if (event.target === dialog || event.target === body) {
            close();
        }
    }, listenerOptions);

    dialog.addEventListener('keydown', event => {
        const direction = imageNavigationDirection(event, {
            imageCount: images.length,
            currentIndex
        });

        if (direction === 0) {
            return;
        }

        event.preventDefault();
        step(direction);
    }, listenerOptions);

    dialog.addEventListener('close', () => {
        image.removeAttribute('src');
        images = [];
        currentIndex = 0;
        sourceIndex = 0;
    }, listenerOptions);

    return { open, close };
}
