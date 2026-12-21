(() => {
    'use strict';
    // Mobile navigation
    const menu = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.main-nav');
    if (menu && nav) {
        menu.addEventListener('click', () => {
            const open = menu.getAttribute('aria-expanded') !== 'true';
            menu.setAttribute('aria-expanded', String(open));
            nav.classList.toggle('is-open', open);
        });
        nav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                nav.classList.remove('is-open');
                menu.setAttribute('aria-expanded', 'false');
            });
        });
    }
    document.querySelectorAll('[data-year]').forEach(element => {
        element.textContent = new Date().getFullYear();
    });
    // Product detail dialog
    const modal = document.getElementById('detail-modal');
    let previouslyFocused = null;
    function openModal(product) {
        if (!modal)
            return;
        previouslyFocused = document.activeElement;
        const title = product.dataset.productTitle || 'Photo sample';
        const description = product.dataset.productDescription ||
            'Contact us to enquire about this photo.';
        const image = document.getElementById('modal-image');
        document.getElementById('modal-title').textContent = title;
        document.getElementById('modal-copy').textContent = description;
        image.src = product.dataset.productImage;
        image.alt = description;
        const message = `Hello Mamtimande Blooms & Gifts, ` +
            `I would like to enquire about ${title}.`;
        const link = document.getElementById('modal-enquire');
        link.href = 'https://wa.me/27714973760?text=' +
            encodeURIComponent(message);
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        modal.querySelector('.modal-close').focus();
    }
    function closeModal() {
        if (!modal)
            return;
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        document.getElementById('modal-image').removeAttribute('src');
        previouslyFocused?.focus();
    }
    document.addEventListener('click', event => {
        const product = event.target.closest('[data-product-title]');
        if (product && !event.defaultPrevented)
            openModal(product);
    });
    document.addEventListener('keydown', event => {
        const product = event.target.closest('[data-product-title][role="button"]');
        if (product && ['Enter', ' '].includes(event.key)) {
            event.preventDefault();
            openModal(product);
        }
    });
    modal?.querySelectorAll('[data-close-modal]').forEach(button => {
        button.addEventListener('click', closeModal);
    });
    document.addEventListener('keydown', event => {
        if (modal?.getAttribute('aria-hidden') !== 'false')
            return;
        if (event.key === 'Escape')
            closeModal();
        if (event.key !== 'Tab')
            return;
        const focusables = [...modal.querySelectorAll('button,a[href]')];
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        }
        else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });
    // Contact form: opens WhatsApp without sending private form data to a server
    const form = document.getElementById('enquiry-form');
    form?.addEventListener('submit', event => {
        event.preventDefault();
        if (!form.reportValidity())
            return;
        const data = new FormData(form);
        const name = String(data.get('name')).trim();
        const type = data.get('type');
        const details = String(data.get('message')).trim();
        const phone = data.get('number');
        const message = `Hello Mamtimande Blooms & Gifts, ` +
            `my name is ${name}. I am interested in ${type}. ${details}`;
        const url = `https://wa.me/${phone}?text=` +
            encodeURIComponent(message);
        window.open(url, '_blank', 'noopener,noreferrer');
    });
})();
