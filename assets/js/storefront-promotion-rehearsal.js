'use strict';

const promotionRehearsal = document.getElementById('promotion-price-rehearsal');
const promotionExamples = {
    'local-price': {
        plan: '€12.00',
        observation: '€12.00',
        action: 'Matches the local plan',
        decision: 'Both observations match their local plans.'
    },
    'price-drift': {
        plan: '€9.50',
        observation: '€12.00',
        action: 'Recheck the promotion window and variant rule',
        decision: 'WooCommerce shows €2.50 above its approved price. Verify the exact variant page before asking the offer owner to act.'
    },
    'capped-source': {
        plan: '€9.50',
        observation: 'Unverified',
        action: 'Open the original variant page',
        decision: 'The capped source provides no observation for this variant. Verify the original page before drawing a conclusion.'
    }
};

function showPromotionExample() {
    const selected = promotionRehearsal.querySelector('input[name="promotion-example"]:checked');
    const example = promotionExamples[selected.value];
    for (const [field, value] of Object.entries(example)) {
        promotionRehearsal.querySelector(`[data-promotion-${field}]`).textContent = value;
    }
}

promotionRehearsal.querySelector('fieldset').addEventListener('change', showPromotionExample);
showPromotionExample();
