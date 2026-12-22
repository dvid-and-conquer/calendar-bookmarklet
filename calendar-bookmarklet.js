javascript: (async function () {
    /* not actually using the mutation record inside the observers */
    const observerConfig = { childList: true, subtree: true };
    let timer;
    let done;
    const deleteDialogObserver = new MutationObserver((_mutations, observer) => {
        const dialog = document.querySelector('[role="dialog"]:not([data-chips-dialog="true"])'); /* "Delete recurring event" dialog */
        if (dialog) {
            const optionButton = dialog.querySelector('[type="radio"]'); /* Relies on "This event" being the first options */
            if (optionButton) optionButton.click();

            const okButton = dialog.querySelector('button[data-mdc-dialog-action="ok"]');
            if (okButton) {
                clearTimeout(timer);
                okButton.click();
                observer.disconnect();
                setTimeout(done, 250);
            }
        }
    });
    const chipDialogObserver = new MutationObserver((_mutations, observer) => {
        const deleteButton = document.querySelector('[aria-label="Delete event"]');
        if (deleteButton) {
            deleteButton.click();
            observer.disconnect();
            deleteDialogObserver.observe(document.body, observerConfig);
            timer = setTimeout(() => {
                deleteDialogObserver.disconnect();
                done();
            }, 250);
        }
    });

    const eventChips = document.querySelectorAll('[data-eventchip]:not([data-stacked-layout-chip-container="true"])');
    for (const chip of eventChips) {
        if (chip.isConnected && window.confirm(`Delete ${chip.firstChild.textContent}?`)) {
            const finished = new Promise(resolve => done = resolve);
            chip.click();
            chipDialogObserver.observe(document.body, observerConfig);
            await finished;
        }
    }
})()
