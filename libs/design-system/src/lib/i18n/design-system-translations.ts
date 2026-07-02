export const DESIGN_SYSTEM_SCOPE = 'design-system';

export const DESIGN_SYSTEM_TRANSLATIONS: Record<string, Record<string, unknown>> = {
  en: {
    [DESIGN_SYSTEM_SCOPE]: {
      action: {
        close: 'Close',
        confirm: 'Confirm',
        cancel: 'Cancel',
        openMenu: 'Open menu'
      },
      feedback: {
        loading: 'Loading',
        success: 'Success',
        warning: 'Warning',
        error: 'Error',
        info: 'Information'
      },
      form: {
        required: 'This field is required',
        search: 'Search',
        selectPlaceholder: 'Select an option'
      },
      data: {
        empty: 'No records found'
      },
      docs: {
        primaryAction: 'Primary action',
        iconAction: 'Icon action',
        splitAction: 'Split action',
        name: 'Name',
        role: 'Role',
        admin: 'Administrator',
        clinician: 'Clinician',
        notes: 'Notes',
        active: 'Active',
        channel: 'Channel',
        email: 'Email',
        sms: 'SMS',
        successTitle: 'Request complete',
        successMessage: 'The component emitted a successful state.',
        cardEyebrow: 'Design system',
        cardTitle: 'Portable UI primitive',
        cardDescription: 'Standalone, signal-first, theme-aware, and registry-backed.',
        dialogTitle: 'Dialog example',
        drawerTitle: 'Drawer example',
        columnComponent: 'Component',
        columnCategory: 'Category',
        columnProperty: 'Property',
        columnDetail: 'Detail'
      }
    }
  }
};
