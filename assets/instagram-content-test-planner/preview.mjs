const api = 'https://api.apify.com/v2';
const token = process.env.APIFY_TOKEN;
const previousRun = process.argv[2];
if (!token) throw new Error('Set APIFY_TOKEN in your environment.');
if (process.argv.length > 3 || (previousRun && !/^[a-zA-Z0-9]{17}$/.test(previousRun))) {
    throw new Error('Pass only an optional 17-character run ID.');
}

async function request(path, body) {
    const response = await fetch(api + path, {
        method: body ? 'POST' : 'GET',
        headers: { Authorization: 'Bearer ' + token, ...(body && { 'Content-Type': 'application/json' }) },
        body: body && JSON.stringify(body),
        redirect: 'error',
        signal: AbortSignal.timeout(75_000),
    });
    if (!response.ok) throw new Error('Apify returned HTTP ' + response.status + '.');
    return response.json();
}

const { data: run } = previousRun
    ? await request('/actor-runs/' + previousRun)
    : await request('/acts/apifmcpfactory~htf-instagram-discovery/runs?waitForFinish=60', {
        mode: 'experimentPlan',
        brandUsername: 'nasa',
        rivalUsername: 'europeanspaceagency',
        sourceAction: 'preview',
        maxCollectionChargeUsd: 0,
    });
if (run.status !== 'SUCCEEDED') throw new Error('Check run ' + run.id + ' in Apify before trying again.');
const output = await request('/key-value-stores/' + run.defaultKeyValueStoreId + '/records/OUTPUT');
if (output.mode !== 'experimentPlan' || output.action !== 'preview' || output.supplierRunsStarted !== 0) {
    throw new Error('This run did not return the no-collection preview.');
}
console.log(JSON.stringify({
    build: run.buildNumber,
    maximumSupplierChargeForRequestedRowsUsd: output.maximumSupplierChargeForRequestedRowsUsd,
    supplierRunsStarted: output.supplierRunsStarted,
}, null, 2));
