javascript: (async function () {
    const EVENT_CHIPS_SELECTOR = '[data-eventchip]:not([data-stacked-layout-chip-container="true"])';
    const DELETE_BUTTON_SELECTOR = 'button[aria-label="Delete event"]';
    const DELETE_DIALOG_SELECTOR = 'div[role="dialog"]:not([data-chips-dialog="true"])';
    const OPTION_INPUT_SELECTOR = 'input[type="radio"]';
    const OK_BUTTON_SELECTOR = 'button[data-mdc-dialog-action="ok"]';

    const DELETE_BUTTON_TIMEOUT = 2000;
    const DELETE_DIALOG_TIMEOUT = 1000;

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function waitFor(selector, timeout) {
        return new Promise(resolve => {
            function finish(element) {
                observer.disconnect();
                clearTimeout(timer);
                resolve(element);
            }

            function check() {
                /* not actually using the mutation record inside the observers */
                const element = document.querySelector(selector);
                if (element) finish(element);
            }

            const timer = setTimeout(() => finish(null), timeout);
            const observer = new MutationObserver(check);
            observer.observe(document.body, { childList: true, subtree: true });
            check();
        });
    }

    async function deleteEvent(chip) {
        chip.click();

        const deleteButton = await waitFor(DELETE_BUTTON_SELECTOR, DELETE_BUTTON_TIMEOUT);
        if (!deleteButton) return;
        deleteButton.click();

        /* Might appear for recurring events */
        const deleteDialog = await waitFor(DELETE_DIALOG_SELECTOR, DELETE_DIALOG_TIMEOUT);
        if (deleteDialog) {
            /* Relies on "This event" being the first options */
            const optionButton = deleteDialog.querySelector(OPTION_INPUT_SELECTOR);
            if (optionButton) optionButton.click();
            const okButton = deleteDialog.querySelector(OK_BUTTON_SELECTOR);
            if (okButton) okButton.click();
        }

        await sleep(500);
    }

    const eventChips = document.querySelectorAll(EVENT_CHIPS_SELECTOR);
    for (const chip of eventChips)
        if (chip.isConnected && window.confirm(`Delete ${chip.firstChild.textContent}?`))
            await deleteEvent(chip);

    alert("All events processed!")
})()
