import { ArrowSide } from '@angular-signal-form-design-system/design-system/material/ui-popover/config/types/ui-popover.types';

export interface SpaceAvailable {
	top: number;
	bottom: number;
	left: number;
	right: number;
}

export interface ArrowConfig {
	side: ArrowSide;
	offset: number;
}
