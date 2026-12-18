(() => {
    const clock = document.querySelector('[data-obs-clock]');
    if (!clock) return;
    const output = clock.querySelector('output');
    const start = clock.querySelector('#file-start');
    const note = clock.querySelector('#note-time');
    const pauses = clock.querySelector('#paused-time');
    const tomorrow = clock.querySelector('#next-day');
    const clear = () => {
        output.value = '';
        for (const field of [start, note, pauses]) field.removeAttribute('aria-invalid');
    };
    const seconds = value => {
        if (!/^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(value.trim())) return NaN;
        const [h, m, s] = value.trim().split(':').map(Number);
        return h * 3600 + m * 60 + s;
    };
    const report = (field, message) => {
        field.setAttribute('aria-invalid', 'true');
        output.value = message;
        field.focus();
    };
    const calculate = () => {
        clear();
        const from = seconds(start.value);
        const to = seconds(note.value);
        if (!Number.isFinite(from)) return report(start, 'Enter the file start as a 24-hour time, for example 14:02:10.');
        if (!Number.isFinite(to)) return report(note, 'Enter the clock time of the note, for example 14:09:25.');
        const elapsed = to - from + (tomorrow.checked ? 86400 : 0);
        if (elapsed < 0) return report(note, 'The note is earlier than the start. Check the times or tick the next day box.');
        const missing = Number(pauses.value);
        if (!/^\d+$/.test(pauses.value.trim()) || missing > elapsed) {
            return report(pauses, 'Use whole seconds from zero up to the time between the two readings.');
        }
        const at = elapsed - missing;
        const position = [Math.floor(at / 3600), Math.floor(at / 60) % 60, at % 60]
            .map(n => String(n).padStart(2, '0')).join(':');
        output.value = 'Look around ' + position + ' in the original file.';
        document.dispatchEvent(new CustomEvent('htf:obs-time-calculated'));
    };
    clock.addEventListener('input', clear);
    clock.addEventListener('keydown', event => {
        if (event.key === 'Enter' && event.target.matches('input[type="text"]')) {
            event.preventDefault();
            calculate();
        }
    });
    clock.querySelector('button').addEventListener('click', calculate);
    clock.hidden = false;
})();
