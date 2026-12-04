import assert from 'node:assert/strict';
import test from 'node:test';

import {
    imageNavigationDirection,
    normalizeImageDeck,
    resolveDeckIndex
} from '../../assets/board/image-viewer.js';

test('normalizeImageDeck keeps only entries with non-empty sources', () => {
    assert.deepEqual(normalizeImageDeck([
        { sources: ['a'], name: 'A', href: 'https://a' },
        null,
        { sources: [], name: 'B' },
        { name: 'C' },
        { sources: ['b'], name: 'B' }
    ]), [
        { sources: ['a'], name: 'A', href: 'https://a' },
        { sources: ['b'], name: 'B' }
    ]);
});

test('normalizeImageDeck tolerates missing or invalid candidates', () => {
    assert.deepEqual(normalizeImageDeck(undefined), []);
    assert.deepEqual(normalizeImageDeck('not-a-list'), []);
    assert.deepEqual(normalizeImageDeck([]), []);
});

test('resolveDeckIndex clamps the requested index into the deck', () => {
    assert.equal(resolveDeckIndex(1, 5), 1);
    assert.equal(resolveDeckIndex(0, 5), 0);
    assert.equal(resolveDeckIndex(4, 5), 4);
    assert.equal(resolveDeckIndex(-3, 5), 0);
    assert.equal(resolveDeckIndex(99, 5), 4);
    assert.equal(resolveDeckIndex(2.9, 5), 2);
});

test('resolveDeckIndex falls back to the first image for invalid input', () => {
    assert.equal(resolveDeckIndex(undefined, 5), 0);
    assert.equal(resolveDeckIndex('nan', 5), 0);
    assert.equal(resolveDeckIndex(0, 0), 0);
    assert.equal(resolveDeckIndex(3, -1), 0);
});

test('imageNavigationDirection moves between images with arrow keys', () => {
    const context = { imageCount: 5, currentIndex: 2 };

    assert.equal(
        imageNavigationDirection({ key: 'ArrowLeft' }, context),
        -1
    );
    assert.equal(
        imageNavigationDirection({ key: 'ArrowRight' }, context),
        1
    );
});

test('imageNavigationDirection stops at the deck boundaries', () => {
    assert.equal(
        imageNavigationDirection({ key: 'ArrowLeft' }, { imageCount: 5, currentIndex: 0 }),
        0
    );
    assert.equal(
        imageNavigationDirection(
            { key: 'ArrowRight' },
            { imageCount: 5, currentIndex: 4 }
        ),
        0
    );
    assert.equal(
        imageNavigationDirection({ key: 'ArrowLeft' }, { imageCount: 1, currentIndex: 0 }),
        0
    );
    assert.equal(
        imageNavigationDirection({ key: 'ArrowRight' }, { imageCount: 1, currentIndex: 0 }),
        0
    );
});

test('imageNavigationDirection ignores other keys, modifiers and empty decks', () => {
    const context = { imageCount: 5, currentIndex: 2 };

    assert.equal(imageNavigationDirection({ key: 'a' }, context), 0);
    assert.equal(imageNavigationDirection({ key: ' ' }, context), 0);
    assert.equal(
        imageNavigationDirection({ key: 'ArrowLeft', ctrlKey: true }, context),
        0
    );
    assert.equal(
        imageNavigationDirection({ key: 'ArrowRight', metaKey: true }, context),
        0
    );
    assert.equal(
        imageNavigationDirection({ key: 'ArrowRight', altKey: true }, context),
        0
    );
    assert.equal(imageNavigationDirection(undefined, context), 0);
    assert.equal(
        imageNavigationDirection({ key: 'ArrowRight' }, { imageCount: 0, currentIndex: 0 }),
        0
    );
});
