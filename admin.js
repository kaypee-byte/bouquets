'use strict';
(() => {
    const f = document.querySelector('#editor'),
        status = document.querySelector('#status'),
        list = document.querySelector('#items'),
        filter = document.querySelector('#filter'),
        preview = document.querySelector('#preview');
    let items = [];
    const field = n => f.elements.namedItem(n);

    // Product editor
    function reset() {
        f.reset();
        field('id').value = '';
        preview.hidden = true;
        preview.removeAttribute('src');
        document.querySelector('#editor-title').textContent = 'Add a product';
    }
    function edit(p) {
        reset();
        for (const k of [
            'id', 'name', 'category', 'price', 'description'
        ])
            field(k).value = p[k] ?? '';
        field('published').checked = p.published;
        preview.src = p.image;
        preview.hidden = false;
        document.querySelector('#editor-title').textContent = 'Edit product';
        f.scrollIntoView({
            behavior: 'smooth'
        });
    }

    // Server requests
    async function write(d) {
        const r = await fetch('api/admin/products', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Catalog-Write': '1'
            },
            body: JSON.stringify(d)
        });
        if (!r.ok) {
            let message = 'Save failed';
            try {
                message = (await r.json()).error || message;
            }
            catch {
            }
            throw Error(message);
        }
    }

    // Product list rendering
    function draw() {
        list.replaceChildren();
        for (const p of items.filter(p => !filter.value || p.category === filter.value)) {
            const row = document.createElement('article');
            row.className = 'admin-row';
            const im = document.createElement('img');
            im.src = p.image;
            im.alt = '';
            const info = document.createElement('div');
            const title = document.createElement('strong');
            title.textContent = p.name;
            const detail = document.createElement('p');
            detail.textContent = `${p.category} · ${p.price == null ? 'Enquire' : 'R' + p.price} · ${p.published ? 'Published' : 'Hidden'}`;
            info.append(title, detail);
            const actions = document.createElement('div');
            for (const [label, fn] of [['Edit', () => edit(p)], ['Delete', async () => {
                        if (!confirm('Delete ' + p.name + '?'))
                            return;
                        try {
                            await write({
                                action: 'delete',
                                id: p.id
                            });
                            reset();
                            await load();
                            status.textContent = 'Product deleted.';
                        }
                        catch (e) {
                            status.textContent = e.message;
                        }
                    }]]) {
                const b = document.createElement('button');
                b.className = 'button outline';
                b.textContent = label;
                b.onclick = fn;
                actions.append(b);
            }
            row.append(im, info, actions);
            list.append(row);
        }
    }

    // Load catalog and register events
    async function load() {
        const r = await fetch('api/admin/products');
        if (!r.ok)
            throw Error('Owner login or server connection required.');
        items = await r.json();
        draw();
    }
    filter.onchange = draw;
    document.querySelector('#new').onclick = reset;
    f.onsubmit = async (e) => {
        e.preventDefault();
        const submit = f.querySelector('[type=submit]');
        submit.disabled = true;
        try {
            const d = {
                action: 'save',
                id: field('id').value,
                name: field('name').value,
                category: field('category').value,
                price: field('price').value === '' ? null : Number(field('price').value),
                description: field('description').value,
                published: field('published').checked
            };
            const file = field('photo').files[0];
            if (file) {
                if (file.size > 6000000)
                    throw Error('Image exceeds 6 MB');
                d.upload = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(String(reader.result).split(',')[1]);
                    reader.onerror = reject;
                    reader.readAsDataURL(file);
                });
            }
            await write(d);
            reset();
            await load();
            status.textContent = 'Product saved.';
        }
        catch (e) {
            status.textContent = e.message || 'Upload failed.';
        }
        finally {
            submit.disabled = false;
        }
    };
    load().catch(e => status.textContent = e.message);
})();
