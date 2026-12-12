declare class HydroBuddyElement extends HTMLElement {
    static get observedAttributes(): string[];
    private dailyGoal;
    private entries;
    private isOpen;
    private isCelebrating;
    private progressFill;
    private progressText;
    private remainingText;
    private totalText;
    private entriesText;
    private mascot;
    private panel;
    private reminderScheduler?;
    private reminderBubble;
    private liveRegion;
    private storageKey;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void;
    private startReminderScheduler;
    private showReminder;
    private hideReminder;
    private updateReminderMessage;
    private updateBranding;
    private updateMascotSize;
    private snoozeReminder;
    private readGoal;
    private readAmounts;
    private renderQuickAmounts;
    private getStorageKey;
    private getLocalDate;
    private loadData;
    private saveData;
    private getConsumed;
    private playMascotAnimation;
    private systemThemeQuery?;
    private handleSystemThemeChange;
    private updateTheme;
    private render;
    private setOpen;
    private drink;
    private undoLastDrink;
    private updateProgress;
}

declare function createMascot(): HTMLButtonElement;

export { HydroBuddyElement, createMascot };
