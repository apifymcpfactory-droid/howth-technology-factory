param([ValidatePattern('^[a-zA-Z0-9]{17}$')][string]$ExistingRun)

$ErrorActionPreference = 'Stop'
if ($env:APIFY_TOKEN -notmatch '^[a-zA-Z0-9_-]+$') { throw 'Set a valid APIFY_TOKEN in your environment.' }
$api = 'https://api.apify.com/v2'

function Read-ApifyJson($path, $body) {
    $config = 'header = "Authorization: Bearer ' + $env:APIFY_TOKEN + '"'
    $options = @('--config', '-', '--fail', '--silent', '--show-error', '--max-time', '75')
    if ($body) {
        $escaped = $body.Replace('\', '\\').Replace('"', '\"')
        $config += "`n" + 'header = "Content-Type: application/json"' + "`n" + ('data-binary = "' + $escaped + '"')
    }
    $reply = $config | curl.exe @options ($api + $path)
    if ($LASTEXITCODE -ne 0) { throw 'Apify request failed.' }
    $reply | ConvertFrom-Json
}

if ($ExistingRun) {
    $run = (Read-ApifyJson ('/actor-runs/' + $ExistingRun)).data
} else {
    $inputJson = @{
        mode = 'experimentPlan'
        brandUsername = 'nasa'
        rivalUsername = 'europeanspaceagency'
        sourceAction = 'preview'
        maxCollectionChargeUsd = 0
    } | ConvertTo-Json -Compress
    $run = (Read-ApifyJson '/acts/apifmcpfactory~htf-instagram-discovery/runs?waitForFinish=60' $inputJson).data
}
if ($run.status -ne 'SUCCEEDED') { throw ('Check run ' + $run.id + ' before trying again.') }
$output = Read-ApifyJson ('/key-value-stores/' + $run.defaultKeyValueStoreId + '/records/OUTPUT')
if ($output.mode -ne 'experimentPlan' -or $output.action -ne 'preview' -or $output.supplierRunsStarted -ne 0) {
    throw 'This run did not return the no-collection preview.'
}
[pscustomobject]@{
    build = $run.buildNumber
    maximumSupplierChargeForRequestedRowsUsd = $output.maximumSupplierChargeForRequestedRowsUsd
    supplierRunsStarted = $output.supplierRunsStarted
} | ConvertTo-Json
