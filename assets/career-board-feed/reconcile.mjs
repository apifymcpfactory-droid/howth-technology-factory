/**
 * Refresh a curated list for the same employer boards.
 * Pass the existing rows, the complete new dataset, and OUTPUT from the same run.
 */
export function reconcile(previous, incoming, manifest) {
    if (!Array.isArray(previous) || !Array.isArray(incoming) || manifest?.schemaVersion !== 1 ||
        !Array.isArray(manifest.coverage) || manifest.totalRows !== incoming.length) {
        throw Error('Provide the complete dataset and coverage manifest from the same run.');
    }
    const stateByBoard = new Map();
    for (const entry of manifest.coverage) {
        const key = entry.provider + ':' + entry.board;
        if (stateByBoard.has(key)) throw Error('The manifest repeats a board.');
        stateByBoard.set(key, entry);
    }
    const newRows = new Map();
    const rowsByBoard = new Map();
    for (const row of incoming) {
        const board = row.provider + ':' + row.board;
        const { sourceKey } = row;
        if (!stateByBoard.has(board) || typeof sourceKey !== 'string' || !sourceKey.startsWith(board + ':') ||
            row.observedAt !== manifest.observedAt || newRows.has(sourceKey)) {
            throw Error('A row does not match this import manifest.');
        }
        newRows.set(sourceKey, row);
        rowsByBoard.set(board, (rowsByBoard.get(board) ?? 0) + 1);
    }
    for (const [key, entry] of stateByBoard) {
        if (entry.exported !== (rowsByBoard.get(key) ?? 0)) throw Error('The dataset is incomplete for ' + key + '.');
    }
    const preservedRows = previous.filter(row => {
        if (newRows.has(row.sourceKey)) return false;
        const entry = stateByBoard.get(row.provider + ':' + row.board);
        return !entry?.canReconcileRemovals || !['complete', 'complete-empty'].includes(entry.state);
    });
    return [...preservedRows, ...newRows.values()];
}
