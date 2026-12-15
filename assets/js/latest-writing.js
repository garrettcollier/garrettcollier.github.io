/* The newest-first Writing index also drives the homepage feature. */
(() => {
    const feature = document.querySelector('[data-latest-writing]');
    if (!feature) return;

    const update = async () => {
        try {
            const response = await fetch('/writing/', { cache: 'no-cache' });
            if (!response.ok) return;
            const writing = new DOMParser().parseFromString(await response.text(), 'text/html');
            const entry = writing.querySelector('.article-list > .flow-entry');
            const title = entry?.querySelector('h3 a');
            const summary = entry?.querySelector(':scope > p:not(.card-label)');
            const category = entry?.querySelector('.card-label');
            const metadata = entry?.querySelectorAll('.meta-row > span');
            if (!title?.textContent.trim() || !title.getAttribute('href') ||
                !summary || !category || !metadata || metadata.length < 2) return;

            const url = new URL(title.getAttribute('href'), new URL('/writing/', location.origin));
            if (url.origin !== location.origin || !url.pathname.startsWith('/writing/') ||
                url.pathname === '/writing/') return;

            const links = feature.querySelectorAll('[data-writing-link]');
            links.forEach(link => { link.href = url.href; });
            feature.querySelector('h3 [data-writing-link]').textContent = title.textContent.trim();
            feature.querySelector('[data-writing-summary]').textContent = summary.textContent.trim();
            feature.querySelector('[data-writing-category]').textContent = category.textContent.trim();
            const meta = feature.querySelector('[data-writing-meta]');
            meta.replaceChildren(...Array.from(metadata).slice(0, 2).map(source => {
                const span = document.createElement('span');
                span.textContent = source.textContent.trim();
                return span;
            }));
        } catch {
            // Retain the static article when the index cannot be loaded.
        }
    };

    update();
})();
