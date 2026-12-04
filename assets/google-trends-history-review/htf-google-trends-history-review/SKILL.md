---
name: htf-google-trends-history-review
description: Prepare a Google Trends Explore comparison or read a completed Howth Technology Factory Google Trends History Review on Apify. Use for relative search-interest questions with chosen terms and dates, a user-supplied export, or a licensed archive run.
compatibility: Requires an authenticated Apify MCP connection with access to the Actor or the selected saved run.
metadata:
  author: Howth Technology Factory
  version: "1.0.0"
---

# Google Trends History Review

## Choose the workflow

- For a new keyword, region and date comparison, prepare an Explore link. Open it in Google Trends to see the chart and export the English Interest over time CSV if the user wants a report. Link preparation carries no report fee and provides no historical result rows.
- For a completed user-owned report, use its existing Apify run ID. Reading the run starts no new Actor run.
- For a new report, confirm the user has authorised the charge and the chosen CSV or bundled archive. Compact reports cost US$0.01. Reports over 800 rows or 1,000,000 combined output bytes cost US$0.07. Before sending a confidential CSV, confirm that the user's Apify resource access configuration is Restricted. For the report input, use the [Actor's Input tab](https://apify.com/apifmcpfactory/google-trends-history-review/input-schema) and retain the separate `callOptions` cap shown below. Use `0.01` for compact-only or `0.07` if the user authorises either tier. A cap failure calls for checking the input size and the user's budget before retrying.

## Prepare an Explore link

Use the authenticated Apify MCP `call-actor` tool with the buyer's terms, geography and dates. Example tool arguments:

```json
{
  "actor": "apifmcpfactory/google-trends-history-review",
  "input": {
    "prepareExplore": true,
    "exploreTerms": ["heat pump", "solar panels"],
    "exploreRegion": "IE",
    "exploreFrom": "2025-01-01",
    "exploreThrough": "2025-12-31"
  },
  "callOptions": { "maxTotalChargeUsd": 0.01 }
}
```

Use the cap in `callOptions` on the generic `call-actor` tool. If the connected client cannot pass it, use the [documented REST workflow](https://howthtechnologyfactory.pro/products/google-trends-history-review.html) with the explicit query parameter or use the Console with the selected budget.

## Read a completed run

1. Use `get-actor-run` with the run ID. Confirm it belongs to the intended Actor and wait for `SUCCEEDED`. If the call to start a run times out, reconcile the user's existing runs before starting another.
2. Use `get-key-value-store-record` with `keyValueStoreId` from `defaultKeyValueStoreId` and `recordKey` set to `OUTPUT`. For Explore preparation, give the user `exploreUrl`. For a report, use the summary first and read only the required pages from `defaultDatasetId` if you need individual rows. Keep access credentials, unrelated runs and sensitive inputs out of the reply.
3. Describe the data source, period, region and scale. The figures are relative interest scores, so preserve the source scale, keep missing values distinct from measured zero and avoid interpreting the scores as counts or pooling separate charts as a single comparable series. Keep source attribution when sharing licensed archive results.
