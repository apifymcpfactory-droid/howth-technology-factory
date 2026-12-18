// Howth Technology Factory — minimal vanilla JS. No framework, no build step.
const htfAnalyticsOnly = document.currentScript?.hasAttribute('data-analytics-only') === true;

document.addEventListener('DOMContentLoaded', () => {
    const ATTRIBUTION_KEYS = [
        'utm_source',
        'utm_medium',
        'utm_campaign',
        'utm_content',
        'htf_product',
        'htf_campaign',
        'htf_platform',
        'htf_post',
    ];
    const ATTRIBUTION_STORE = 'htf_campaign_attribution';
    const LEGACY_ATTRIBUTION_KEYS = {
        htf_product: 'htf_product_id',
        htf_campaign: 'htf_campaign_id',
        htf_platform: 'htf_platform_id',
        htf_post: 'htf_post_id',
    };

    const attributionValue = (params, key) => {
        const legacyKey = LEGACY_ATTRIBUTION_KEYS[key];
        return params.get(key) || (legacyKey ? params.get(legacyKey) : null);
    };

    const sendEvent = (name, params = {}) => {
        if (typeof window.gtag === 'function') {
            window.gtag('event', name, params);
        }
    };

    // Same-site placement links can label an action within the active campaign.
    const hasNewAttribution = (params, previous, sameSiteReferrer = false) => ATTRIBUTION_KEYS.some((key) => {
        if (key === 'htf_product' || (sameSiteReferrer && key === 'htf_post')) return false;
        const value = attributionValue(params, key);
        return value && value.slice(0, 100) !== previous[key];
    });

    const readAttribution = () => {
        const current = new URLSearchParams(window.location.search);
        let stored = {};
        try {
            stored = JSON.parse(window.sessionStorage.getItem(ATTRIBUTION_STORE) || '{}') || {};
        } catch {
            stored = {};
        }

        const referrerOrigin = document.referrer && new URL(document.referrer).origin;
        const sameSiteReferrer = referrerOrigin === window.location.origin;
        const resetAttribution = (referrerOrigin && !sameSiteReferrer) || hasNewAttribution(current, stored, sameSiteReferrer);
        if (resetAttribution) stored = {};

        const attribution = {};
        for (const key of ATTRIBUTION_KEYS) {
            const value = attributionValue(current, key) || stored[key];
            if (value) attribution[key] = value.slice(0, 100);
        }
        if (resetAttribution || Object.keys(attribution).length) {
            try {
                window.sessionStorage.setItem(ATTRIBUTION_STORE, JSON.stringify(attribution));
            } catch {
                // Tracking must never block navigation when storage is unavailable.
            }
        }
        return attribution;
    };

    const attribution = readAttribution();
    const eventAttribution = {
        product_id: attribution.htf_product,
        campaign_id: attribution.htf_campaign || attribution.utm_campaign,
        platform_id: attribution.htf_platform || attribution.utm_source,
        platform: attribution.htf_platform || attribution.utm_source,
        post_id: attribution.htf_post || attribution.utm_content,
        utm_source: attribution.utm_source,
        utm_medium: attribution.utm_medium,
        utm_campaign: attribution.utm_campaign,
        utm_content: attribution.utm_content,
    };

    const appendAttribution = (url) => {
        for (const [key, value] of Object.entries(attribution)) {
            if (!url.searchParams.has(key) && !attributionValue(url.searchParams, key)) {
                url.searchParams.set(key, value);
            }
        }
        return url;
    };

    // Preserve the originating campaign and post through owned-site navigation.
    if (!htfAnalyticsOnly && Object.keys(attribution).length) {
        document.querySelectorAll('a[href]').forEach((link) => {
            let url;
            try {
                url = new URL(link.href, window.location.href);
            } catch {
                return;
            }
            if (
                url.origin === window.location.origin &&
                /^https?:$/.test(url.protocol) &&
                !hasNewAttribution(url.searchParams, attribution)
            ) {
                link.href = appendAttribution(url).href;
            }
        });
    }

    const pageParameters = {
        ...eventAttribution,
        page_path: window.location.pathname,
        page_location: window.location.href,
    };
    const productPageId = window.location.pathname.match(/^\/products\/([^/]+)\.html$/)?.[1];
    if (/^\/insights\/[^/]+\.html$/.test(window.location.pathname)) {
        sendEvent('insight_view', pageParameters);
    }
    if (productPageId) {
        sendEvent('product_view', { ...pageParameters, product_id: productPageId });
    }

    document.addEventListener('htf:obs-time-calculated', () => {
        if (window.location.pathname !== '/insights/obs-recording-notes.html') return;
        sendEvent('obs_time_calculated', {
            ...pageParameters,
            product_id: 'production-operations-suite',
            campaign_id: eventAttribution.campaign_id || 'HTF-20261218-OBS-01',
        });
    }, { once: true });

    document.addEventListener('htf:report-example-completed', () => {
        const reports = {
            '/insights/confluence-report-totals.html': ['confluence-reporting-workbench', 'HTF-20261218-CONF-01'],
            '/insights/keyword-planner-export-bids.html': ['keyword-planner-export-review', 'HTF-20261218-KW-01'],
        };
        const report = reports[window.location.pathname];
        if (!report) return;
        sendEvent('report_example_complete', {
            ...pageParameters,
            product_id: report[0],
            campaign_id: eventAttribution.campaign_id || report[1],
        });
    }, { once: true });

    document.addEventListener('htf:planner-table-copied', () => {
        if (window.location.pathname !== '/insights/keyword-planner-export-bids.html') return;
        sendEvent('planner_table_copy', {
            ...pageParameters,
            product_id: 'keyword-planner-export-review',
            campaign_id: eventAttribution.campaign_id || 'HTF-20261218-KW-01',
        });
    });

    document.addEventListener('htf:registry-input-copied', () => {
        if (window.location.pathname !== '/insights/vendor-legal-entity-review.html') return;
        sendEvent('registry_input_copy', {
            ...pageParameters,
            product_id: 'legal-entity-identity-review',
            campaign_id: eventAttribution.campaign_id || 'HTF-20261218-LEI-01',
        });
    });

    document.querySelectorAll('details[data-worked-example]').forEach((example) => {
        const recordOpen = () => {
            if (!example.open) return;
            sendEvent('worked_example_open', {
                ...pageParameters,
                product_id: example.dataset.productId,
                campaign_id: eventAttribution.campaign_id || example.dataset.campaignId,
                post_id: eventAttribution.post_id || example.dataset.workedExample,
                example_id: example.dataset.workedExample,
            });
            example.removeEventListener('toggle', recordOpen);
        };
        example.addEventListener('toggle', recordOpen);
    });

    document.querySelectorAll('video[data-product-video]').forEach((video) => {
        video.addEventListener('playing', () => {
            sendEvent('product_video_start', {
                ...pageParameters,
                product_id: video.dataset.productVideo,
            });
        }, { once: true });
    });

    // Delegated measurement keeps future shopfronts covered when their product
    // links declare data-shopfront="<stable-name>". No hostname allow-list is used.
    document.addEventListener('click', (event) => {
        const link = event.target.closest('a[href]');
        if (!link) return;

        let url;
        try {
            url = new URL(link.href, window.location.href);
        } catch {
            return;
        }

        const enquiryProduct = link.dataset.enquiryProduct;
        if (enquiryProduct && url.origin === window.location.origin && url.pathname === '/contact.html' &&
            url.searchParams.get('htf_enquiry') === enquiryProduct) {
            sendEvent('product_enquiry_click', {
                ...eventAttribution,
                product_id: enquiryProduct,
                campaign_id: eventAttribution.campaign_id || link.dataset.campaignId,
                placement: link.dataset.placement,
                page_path: window.location.pathname,
            });
            return;
        }
        if (enquiryProduct && url.protocol === 'mailto:') {
            const pageLocation = new URL(window.location.pathname, window.location.origin);
            pageLocation.searchParams.set('htf_enquiry', enquiryProduct);
            sendEvent('product_enquiry_email_click', {
                ...eventAttribution,
                product_id: enquiryProduct,
                page_location: pageLocation.href,
            });
            return;
        }

        const common = {
            ...eventAttribution,
            link_url: htfAnalyticsOnly ? url.href : appendAttribution(url).href,
            placement: link.dataset.placement,
            source_post_id: eventAttribution.post_id,
            link_text: (link.textContent || '').trim().slice(0, 100),
            page_path: window.location.pathname,
            campaign_id: link.dataset.campaignId || eventAttribution.campaign_id,
            post_id: link.dataset.postId || link.dataset.contentId || eventAttribution.post_id,
        };

        if (link.dataset.homeTask && url.origin === window.location.origin &&
            ['/', '/index.html'].includes(window.location.pathname)) {
            const task = link.dataset.homeTask;
            sendEvent('home_task_click', {
                ...common,
                link_url: link.href,
                task_id: task,
                product_id: ['available', 'guides'].includes(task) ? undefined : task,
                placement: 'home-intro',
            });
            return;
        }

        if (link.dataset.guideLink && url.origin === window.location.origin &&
            url.pathname.startsWith('/insights/')) {
            sendEvent('guide_link_click', {
                ...common,
                product_id: link.dataset.guideLink,
                link_url: link.href,
                campaign_id: eventAttribution.campaign_id || link.dataset.campaignId,
            });
            return;
        }

        // Only measure the explicit download types offered by our workflow guides.
        const kind = link.dataset.workflowResource;
        const resource = (kind === 'json' && url.pathname.endsWith('.json')) ||
            (kind === 'csv' && url.pathname.endsWith('.csv')) ||
            (kind === 'csharp' && url.pathname.endsWith('.cs.txt'));
        if (resource && url.origin === window.location.origin) {
            sendEvent('workflow_resource_click', {
                ...common,
                link_url: link.href,
                product_id: link.dataset.productId || productPageId,
            });
            return;
        }

        const exampleProvider = link.dataset.marketplaceExample;
        if (exampleProvider && url.origin !== window.location.origin) {
            sendEvent('marketplace_example_click', {
                ...common,
                link_url: link.href,
                product_id: link.dataset.productId || productPageId || eventAttribution.product_id,
                shopfront_id: exampleProvider,
            });
            return;
        }

        const supportProvider = link.dataset.marketplaceSupport;
        if (supportProvider && url.origin !== window.location.origin) {
            sendEvent('marketplace_support_click', {
                ...common,
                link_url: link.href,
                shopfront_id: supportProvider,
            });
            return;
        }

        const shopfront = link.dataset.shopfront?.trim().toLowerCase();
        if (link.dataset.productDemo && url.origin === window.location.origin && url.pathname.startsWith('/products/demos/')) {
            sendEvent('product_demo_click', {
                ...common,
                product_id: link.dataset.productDemo,
                demo_path: url.pathname,
            });
        }
        if (shopfront && url.origin !== window.location.origin) {
            const safeShopfront = shopfront.replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 25);
            const shopfrontParameters = {
                ...common,
                product_id: link.dataset.productId || productPageId || eventAttribution.product_id,
                shopfront_id: shopfront,
            };
            sendEvent('shopfront_outbound_click', shopfrontParameters);
            if (safeShopfront) sendEvent(`${safeShopfront}_outbound_click`, shopfrontParameters);
            if (!htfAnalyticsOnly) link.href = common.link_url;
        }

        // Review destinations are evidence links, not campaign landing pages.
        // Measure the click with the active attribution, but leave the verified
        // third-party URL byte-for-byte unchanged.
        const reviewSource = link.dataset.reviewSource?.trim().toLowerCase();
        if (reviewSource && url.origin !== window.location.origin) {
            sendEvent('review_source_click', {
                ...common,
                product_id: link.dataset.productId || eventAttribution.product_id,
                review_source: reviewSource,
                destination_url: link.href,
                platform: eventAttribution.platform,
            });
        }

        const productDestination = url.pathname.match(/^\/products\/([^/]+)\.html$/);
        if (window.location.pathname.startsWith('/insights/') &&
            url.origin === window.location.origin && productDestination) {
            sendEvent('insight_to_product_click', {
                ...common,
                product_id: productDestination[1],
            });
        }
    });

    // Pages that already provide their own UI can opt into measurement only.
    if (htfAnalyticsOnly) return;

    // Icons (Lucide CDN)
    if (window.lucide) window.lucide.createIcons();

    // Scroll-reveal (AOS CDN)
    if (window.AOS) {
        window.AOS.init({ duration: 700, easing: 'ease-out-cubic', once: true, offset: 60 });
    }

    // Mobile nav toggle
    const navToggle = document.querySelector('[data-nav-toggle]');
    const mobileNav = document.querySelector('[data-mobile-nav]');
    if (navToggle && mobileNav) {
        navToggle.addEventListener('click', () => {
            const isOpen = mobileNav.classList.toggle('flex');
            mobileNav.classList.toggle('hidden', !isOpen);
            navToggle.setAttribute('aria-expanded', String(isOpen));
        });
        mobileNav.querySelectorAll('a').forEach((link) =>
            link.addEventListener('click', () => {
                mobileNav.classList.add('hidden');
                mobileNav.classList.remove('flex');
                navToggle.setAttribute('aria-expanded', 'false');
            }),
        );
    }

    // Sticky header shadow/opacity once page scrolls
    const header = document.querySelector('[data-site-header]');
    if (header) {
        const onScroll = () => header.classList.toggle('shadow-lg', window.scrollY > 8);
        document.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    // Contact form: submitted via FormSubmit's AJAX endpoint so the visitor
    // never leaves the site - no redirect, no losing the page. Falls back to
    // a normal (new-tab) submit if fetch is unavailable or the request fails.
    const formEl = document.querySelector('[data-contact-form]');
    const successEl = document.querySelector('[data-form-success]');
    const errorEl = document.querySelector('[data-form-error]');
    const submitBtn = formEl?.querySelector('[data-submit-btn]');
    const submitLabel = formEl?.querySelector('[data-submit-label]');

    if (formEl && successEl && window.fetch) {
        formEl.addEventListener('submit', async (event) => {
            event.preventDefault();
            errorEl?.classList.add('hidden');
            if (submitBtn) submitBtn.disabled = true;
            if (submitLabel) submitLabel.textContent = 'Sending…';

            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 15000);
            try {
                const data = new FormData(formEl);
                const product = formEl.dataset.enquiryProduct;
                if (product) data.set('Product', product);
                const response = await fetch(formEl.action, {
                    method: 'POST',
                    headers: { Accept: 'application/json' },
                    body: data,
                    signal: controller.signal,
                });
                if (!response.ok) throw new Error(`Request failed: ${response.status}`);
                const receipt = await response.json();
                if (receipt?.success !== true && receipt?.success !== 'true') {
                    throw new Error('Form provider did not acknowledge submission');
                }

                sendEvent('contact_submit', {
                    ...eventAttribution,
                    form_id: formEl.id || 'contact',
                    page_path: window.location.pathname,
                    product_id: product,
                });
                formEl.classList.add('hidden');
                successEl.classList.remove('hidden');
                successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } catch (err) {
                errorEl?.classList.remove('hidden');
                if (submitBtn) submitBtn.disabled = false;
                if (submitLabel) submitLabel.textContent = 'Send message';
            } finally {
                clearTimeout(timeout);
            }
        });
    }

    // Footer year stamp
    document.querySelectorAll('[data-year]').forEach((el) => {
        el.textContent = String(new Date().getFullYear());
    });
});
