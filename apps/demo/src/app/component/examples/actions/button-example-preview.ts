export const UIButtonExampleTemplate = {
  severity: { ts: `protected readonly lastAction = signal('None');
protected readonly pinned = signal(false);
protected readonly loading = signal(false);
protected readonly loadingLabel = computed(() => this.loading() ? 'saving' : 'idle');

protected recordAction(action: string): void {
  this.lastAction.set(action);
}` },
  appearance: { ts: `protected recordAction(action: string): void {
  this.lastAction.set(action);
}` },
  icons: { ts: `protected recordAction(action: string): void {
  this.lastAction.set(action);
}` },
  states: { ts: `protected readonly loading = signal(false);
protected readonly pinned = signal(false);
protected readonly criticalButtonStyle = { fontWeight: 700 };

protected runLoadingDemo(): void {
  if (this.loading()) {
    return;
  }

  this.lastAction.set('Load started');
  this.loading.set(true);
}

protected finishLoadingDemo(): void {
  if (!this.loading()) {
    return;
  }

  this.loading.set(false);
  this.lastAction.set('Load finished');
}

protected togglePinned(): void {
  this.pinned.update(value => !value);
  this.lastAction.set(this.pinned() ? 'Pinned' : 'Unpinned');
}` },
  statesItem1: { html: `<ui-button label="Small" size="small" (onClick)="recordAction('Small')" />` },
  statesItem2: { html: `<ui-button label="Normal" (onClick)="recordAction('Normal')" />` },
  statesItem3: { html: `<ui-button label="Medium" size="medium" (onClick)="recordAction('Medium')" />` },
  statesItem4: { html: `<ui-button label="Large" size="large" (onClick)="recordAction('Large')" />` },
  statesItem5: { html: `<ui-button label="Load" loadingLabel="Saving" icon="sync" [loading]="loading()" (onClick)="runLoadingDemo()" />` },
  statesItem6: { html: `<ui-button label="Finish load" variant="secondary" [outlined]="true" [disabled]="!loading()" (onClick)="finishLoadingDemo()" />` },
  statesItem7: { html: `<ui-button label="Disabled" [disabled]="true" (onClick)="recordAction('Disabled should not fire')" />` },
  statesItem8: { html: `<ui-button label="Alerts" icon="bell" badge="8" badgeSeverity="danger" (onClick)="recordAction('Alerts')" />` },
  statesItem9: { html: `<ui-button
                  [label]="pinned() ? 'Pinned' : 'Pin'"
                  icon="thumbtack"
                  severity="help"
                  [outlined]="!pinned()"
                  [ariaPressed]="pinned()"
                  (onClick)="togglePinned()"
                />` },
  statesItem10: { html: `<ui-button
                  label="Finalize quarterly compliance review with notification"
                  variant="contrast"
                  [fullWidth]="true"
                  styleClass="is-label-wrap"
                  tooltip="Finalize quarterly compliance review with notification"
                  (onClick)="recordAction('Long label')"
                />` },
  statesItem11: { html: `<ui-button
                  buttonId="button-demo-review"
                  label="Review request"
                  icon="check"
                  severity="success"
                  [fullWidth]="true"
                  ariaControls="button-demo-review-panel"
                  [ariaExpanded]="true"
                  (onClick)="recordAction('Review request')"
                />` },
  statesItem12: { html: `<ui-button
                  label="Escalate to supervisor"
                  icon="send"
                  iconPos="right"
                  severity="warn"
                  [outlined]="true"
                  [fullWidth]="true"
                  [style]="criticalButtonStyle"
                  styleClass="button-demo-critical"
                  (onClick)="recordAction('Escalate to supervisor')"
                />` },
  iconsItem1: { html: `<ui-button label="Create" icon="plus" (onClick)="recordAction('Create')" />` },
  iconsItem2: { html: `<ui-button label="Next" icon="arrow-right" iconPos="right" (onClick)="recordAction('Next')" />` },
  iconsItem3: { html: `<ui-button label="Upload" icon="upload" iconPos="top" severity="info" (onClick)="recordAction('Upload')" />` },
  iconsItem4: { html: `<ui-button label="Archive" icon="box" iconPos="bottom" variant="secondary" (onClick)="recordAction('Archive')" />` },
  iconsItem5: { html: `<ui-button icon="refresh" ariaLabel="Refresh records" tooltip="Refresh records" (onClick)="recordAction('Refresh records')" />` },
  appearanceItem1: { html: `<ui-button [outlined]="true" label="Outlined" (onClick)="recordAction('Outlined')" />` },
  appearanceItem2: { html: `<ui-button [text]="true" label="Text" variant="secondary" (onClick)="recordAction('Text')" />` },
  appearanceItem3: { html: `<ui-button [text]="true" label="Text danger" severity="danger" (onClick)="recordAction('Text danger')" />` },
  appearanceItem4: { html: `<ui-button [raised]="true" label="Raised" variant="success" (onClick)="recordAction('Raised')" />` },
  appearanceItem5: { html: `<ui-button [rounded]="true" label="Rounded" variant="info" (onClick)="recordAction('Rounded')" />` },
  appearanceItem6: { html: `<ui-button [rounded]="true" [outlined]="true" icon="heart" variant="danger" ariaLabel="Favorite" (onClick)="recordAction('Favorite')" />` },
  appearanceItem7: { html: `<ui-button [rounded]="true" [text]="true" icon="cog" tooltip="Settings" (onClick)="recordAction('Settings')" />` },
  appearanceItem8: { html: `<ui-button [link]="true" label="Link action" severity="info" (onClick)="recordAction('Link action')" />` },
  severityItem1: { html: `<ui-button label="Primary" (onClick)="recordAction('Primary')" />` },
  severityItem2: { html: `<ui-button label="Secondary" variant="secondary" (onClick)="recordAction('Secondary')" />` },
  severityItem3: { html: `<ui-button label="Success" severity="success" (onClick)="recordAction('Success')" />` },
  severityItem4: { html: `<ui-button label="Info" severity="info" (onClick)="recordAction('Info')" />` },
  severityItem5: { html: `<ui-button label="Warning" severity="warn" (onClick)="recordAction('Warning')" />` },
  severityItem6: { html: `<ui-button label="Danger" severity="danger" (onClick)="recordAction('Danger')" />` },
  severityItem7: { html: `<ui-button label="Help" severity="help" (onClick)="recordAction('Help')" />` },
  severityItem8: { html: `<ui-button label="Contrast" variant="contrast" (onClick)="recordAction('Contrast')" />` }
} as const;
