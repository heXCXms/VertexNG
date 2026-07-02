import {
	trigger,
	state,
	style,
	transition,
	animate,
	AnimationTriggerMetadata,
} from '@angular/animations';

export const popoverAnimations: AnimationTriggerMetadata[] = [
	// Content fade transition (loader to content)
	trigger('contentAnimation', [
		state('loading', style({ opacity: 1 })),
		state('loaded', style({ opacity: 1 })),
		transition('loading => loaded', [
			style({ opacity: 0 }),
			animate('200ms ease-out', style({ opacity: 1 })),
		]),
		transition('loaded => loading', [
			animate('150ms ease-in', style({ opacity: 0 })),
		]),
	]),

	// Popover enter/leave
	trigger('popoverAnimation', [
		transition(':enter', [
			style({ opacity: 0, transform: 'scale(0.95)' }),
			animate('200ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 1, transform: 'scale(1)' })),
		]),
		transition(':leave', [
			animate('150ms cubic-bezier(0.4, 0, 0.2, 1)', style({ opacity: 0, transform: 'scale(0.95)' })),
		]),
	]),

	// Mobile center animation
	trigger('mobileCenterAnimation', [
		transition(':enter', [
			style({ opacity: 0, transform: 'scale(0.9)' }),
			animate('250ms cubic-bezier(0.34, 1.56, 0.64, 1)', style({ opacity: 1, transform: 'scale(1)' })),
		]),
		transition(':leave', [
			animate('200ms ease-in', style({ opacity: 0, transform: 'scale(0.9)' })),
		]),
	]),

	// Mobile bottom sheet animation
	trigger('bottomSheetAnimation', [
		transition(':enter', [
			style({ transform: 'translateY(100%)' }),
			animate('300ms cubic-bezier(0.4, 0, 0.2, 1)', style({ transform: 'translateY(0)' })),
		]),
		transition(':leave', [
			animate('250ms ease-in', style({ transform: 'translateY(100%)' })),
		]),
	]),
];
