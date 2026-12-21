'use strict';

// Bundled fallback catalog
const SEED_CATALOG = [
    {
        "id": "1",
        "category": "flowers",
        "name": "Red Ribbon Bouquet",
        "description": "Red ribbon flowers, beautifully wrapped.",
        "image": "assets/images/bouquet-red.webp",
        "price": null,
        "published": true
    },
    {
        "id": "2",
        "category": "flowers",
        "name": "Red Floral Gift Bouquet",
        "description": "Red floral arrangement for special occasions.",
        "image": "assets/images/bouquet-outdoor.webp",
        "price": null,
        "published": true
    },
    {
        "id": "3",
        "category": "chocolate",
        "name": "Cadbury Dairy Milk Bouquet",
        "description": "Purple wrapping and assorted Dairy Milk chocolates.",
        "image": "assets/images/cadbury.webp",
        "price": null,
        "published": true
    },
    {
        "id": "4",
        "category": "chocolate",
        "name": "Pink Roses & Ferrero Bouquet",
        "description": "Pink roses with gold-wrapped chocolates.",
        "image": "assets/images/ferrero.webp",
        "price": null,
        "published": true
    },
    {
        "id": "5",
        "category": "chocolate",
        "name": "KitKat & Red Roses Bouquet",
        "description": "Red roses and KitKat chocolates in cream wrapping.",
        "image": "assets/images/kitkat.webp",
        "price": null,
        "published": true
    },
    {
        "id": "6",
        "category": "chocolate",
        "name": "Luxury Mixed Chocolate Bouquet",
        "description": "Assorted chocolate bars in black wrapping.",
        "image": "assets/images/mixed.webp",
        "price": null,
        "published": true
    },
    {
        "id": "7",
        "category": "chocolate",
        "name": "Classic Assorted Chocolate Bouquet",
        "description": "Mixed chocolate bars in vintage-style wrapping.",
        "image": "assets/images/assorted.webp",
        "price": null,
        "published": true
    },
    {
        "id": "8",
        "category": "hampers",
        "name": "Classic Hamper",
        "description": "2 different snacks, chocolate, Maynards and juice.",
        "image": "assets/images/hamper180.webp",
        "price": 180,
        "published": true
    },
    {
        "id": "9",
        "category": "hampers",
        "name": "Deluxe Hamper",
        "description": "2 different snacks, chocolate, sweets, juice and cookies.",
        "image": "assets/images/hamper250.webp",
        "price": 250,
        "published": true
    },
    {
        "id": "10",
        "category": "hampers",
        "name": "Premium Hamper",
        "description": "3 varieties of snacks, 2 chocolates, sweets, cookies and 2 juices.",
        "image": "assets/images/hamper280.webp",
        "price": 280,
        "published": true
    },
    {
        "id": "11",
        "category": "hampers",
        "name": "Custom Gift Hamper",
        "description": "Gift hamper inspiration; contents on enquiry.",
        "image": "assets/images/hamper.webp",
        "price": null,
        "published": true
    },
    {
        "id": "12",
        "category": "perfumes",
        "name": "Perfume Collection",
        "description": "Clear perfume bottles; fragrance and size on enquiry.",
        "image": "assets/images/perfume-collection.webp",
        "price": null,
        "published": true
    },
    {
        "id": "13",
        "category": "perfumes",
        "name": "Assorted Perfumes",
        "description": "A selection of fragrance bottles.",
        "image": "assets/images/perfume-selection.webp",
        "price": null,
        "published": true
    },
    {
        "id": "14",
        "category": "perfumes",
        "name": "Amber Oud Perfume",
        "description": "Amber-colored perfume bottle with packaging; exact fragrance to confirm.",
        "image": "assets/images/perfume-amber.webp",
        "price": null,
        "published": true
    }
];
(async () => {
    const page = document.body.dataset.catalog;
    const groups = page === 'bouquets'
        ? [
            ['flowers', 'Flower Bouquets'],
            ['chocolate', 'Chocolate Bouquets']
        ]
        : [[page, page === 'hampers' ? 'Gift Hampers' : 'Perfumes']];
    const el = (tag, cls, text) => {
        const x = document.createElement(tag);
        if (cls)
            x.className = cls;
        if (text)
            x.textContent = text;
        return x;
    };
    const price = p => p.price == null
        ? 'Price on enquiry'
        : `R${Number(p.price).toFixed(2).replace(/\.00$/, '')}`;

    // Product photo controls
    function productButton(p, cls) {
        const b = el('button', cls);
        b.type = 'button';
        Object.assign(b.dataset, {
            productTitle: p.name,
            productDescription: p.description + ' · ' + price(p),
            productImage: p.image
        });
        const im = el('img', cls === 'orbit-card' ? '' : 'product-image');
        im.src = p.image;
        im.alt = p.name;
        im.draggable = false;
        b.append(
            im,
            el(
                'span',
                cls === 'orbit-card' ? '' : 'image-open',
                cls === 'orbit-card' ? p.name : 'View photo ↗'
            )
        );
        return b;
    }

    // Interactive 3D carousel
    function stage(items, key, title) {
        const wrap = el('div', 'catalog-stage-wrap');
        const st = el('div', 'display-stage');
        const scene = el('div', 'orbit-scene');
        const controls = el('div', 'stage-controls');
        let current = 0, start = null, suppress = false;
        const cards = items.map(p => productButton(p, 'orbit-card'));
        scene.append(...cards);
        const prev = el('button', 'circle-button', '←');
        const next = el('button', 'circle-button', '→');
        const label = el('span');
        prev.setAttribute('aria-label', 'Previous photo');
        next.setAttribute('aria-label', 'Next photo');
        label.setAttribute('aria-live', 'polite');
        controls.append(prev, label, next);
        st.append(el('div', 'display-halo'), scene, controls);
        function draw() {
            cards.forEach((c, i) => {
                const half = Math.floor(cards.length / 2);
                let off = (i - current + cards.length + half)
                    % cards.length - half;
                if (cards.length === 2)
                    off = i === current ? 0 : 1;
                c.style.transform = `translate(-50%,-50%) `
                    + `translate3d(${off * 115}px,${off ? 12 : 0}px,`
                    + `${off ? -100 : 65}px) rotateY(${off * 40}deg) `
                    + `scale(${off ? .78 : 1})`;
                c.style.opacity = Math.abs(off) > 1 ? '0' : off ? '.78' : '1';
                c.style.visibility = Math.abs(off) > 1 ? 'hidden' : 'visible';
                c.style.zIndex = 50 - Math.abs(off);
                c.tabIndex = off ? -1 : 0;
            });
            label.textContent = cards.length ? `${current + 1} / ${cards.length}` : 'No items';
            prev.disabled = next.disabled = cards.length < 2;
        }
        function move(d) {
            if (cards.length) {
                current = (current + d + cards.length) % cards.length;
                draw();
            }
        }
        prev.onclick = () => move(-1);
        next.onclick = () => move(1);
        scene.addEventListener('pointerdown', e => {
            start = e.clientX;
            suppress = false;
        });
        scene.addEventListener('pointerup', e => {
            if (start !== null && Math.abs(e.clientX - start) > 35) {
                suppress = true;
                move(e.clientX < start ? 1 : -1);
            }
            start = null;
        });
        scene.addEventListener('pointercancel', () => start = null);
        scene.addEventListener('click', e => {
            if (suppress) {
                e.preventDefault();
                e.stopPropagation();
                suppress = false;
            }
        }, true);
        st.addEventListener('keydown', e => {
            if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
                e.preventDefault();
                move(e.key === 'ArrowLeft' ? -1 : 1);
            }
        });
        draw();
        const link = el('a', 'button outline', 'Browse collection ↓');
        link.href = '#' + key;
        wrap.append(st, el('h3', '', title), link);
        return wrap;
    }

    // Product cards
    function card(p) {
        const a = el('article', 'product-card');
        const body = el('div', 'product-body');
        body.append(el('span', 'micro-label', price(p)), el('h3', '', p.name), el('p', '', p.description));
        const b = el('button', 'text-link', 'Enquire about this ↗');
        Object.assign(b.dataset, {
            productTitle: p.name,
            productDescription: p.description + ' · ' + price(p),
            productImage: p.image
        });
        body.append(b);
        a.append(productButton(p, 'product-image-button'), body);
        return a;
    }

    // Continuous collection scrolling
    function marquee(items, key, title) {
        const section = el('section', 'catalog-group');
        section.id = key;
        section.append(el('h3', 'catalog-group-title', title));
        if (!items.length) {
            section.append(el('p', '', 'No items currently listed.'));
            return section;
        }
        const windowEl = el('div', 'marquee-window'), track = el('div', 'marquee-track');
        const original = el('div', 'marquee-set');
        original.append(...items.map(card));
        track.append(original);
        windowEl.append(track);
        section.append(windowEl);
        let clones = [];
        function size() {
            clones.forEach(c => c.remove());
            clones = [];
            const w = original.getBoundingClientRect().width;
            if (!w)
                return;
            const repeat = Math.ceil(windowEl.clientWidth / w) + 1;
            for (let i = 0; i < repeat; i++) {
                const copy = original.cloneNode(true);
                copy.setAttribute('aria-hidden', 'true');
                copy.querySelectorAll('button').forEach(b => b.tabIndex = -1);
                track.append(copy);
                clones.push(copy);
            }
            track.style.setProperty('--travel', `${w}px`);
            track.style.setProperty('--duration', `${w / 38}s`);
        }
        requestAnimationFrame(size);
        new ResizeObserver(size).observe(windowEl);
        let held = new Set();
        windowEl.addEventListener('pointerdown', e => {
            if (!e.target.closest('.product-image-button') || e.button !== 0)
                return;
            held.add(e.pointerId);
            track.classList.add('held');
        });
        function release(e) {
            held.delete(e.pointerId);
            if (!held.size)
                track.classList.remove('held');
        }
        window.addEventListener('pointerup', release);
        window.addEventListener('pointercancel', release);
        window.addEventListener('blur', () => {
            held.clear();
            track.classList.remove('held');
        });
        return section;
    }

    // Catalog loading and offline fallback
    async function loadProducts() {
        if (location.protocol === 'file:' ||
            location.hostname.endsWith('.github.io'))
            return SEED_CATALOG;
        try {
            const r = await fetch('api/products', {
                cache: 'no-store',
                signal: AbortSignal.timeout(4000)
            });
            if (!r.ok)
                throw Error('API unavailable');
            const data = await r.json();
            if (!Array.isArray(data) || !data.every(p =>
                p && typeof p.name === 'string'
                && typeof p.image === 'string'
            ))
                throw Error('Invalid catalog');
            return data;
        }
        catch (e) {
            console.info('Using bundled catalog:', e.message);
            return SEED_CATALOG;
        }
    }
    try {
        const products = (await loadProducts()).filter(p => p.published);
        for (const [key, title] of groups) {
            const items = products.filter(p => p.category === key);
            document.querySelector('#catalog-stages').append(stage(items, key, title));
            document.querySelector('#catalog-products').append(marquee(items, key, title));
        }
    }
    catch (e) {
        console.error(e);
        document.querySelector('#catalog-products').textContent = 'Could not load the collection. Please refresh or contact us.';
    }
})();
