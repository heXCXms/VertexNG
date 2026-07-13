import { ChangeDetectionStrategy, Component, TemplateRef, computed, inject, signal, viewChild } from '@angular/core';
import { form } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';
import {
  UiAccordionComponent,
  type UiAccordionItem,
  UiBadgeComponent,
  UiBreadcrumbComponent,
  UiConfirmComponent,
  UiDateTimeRangeComponent,
  UiEmptyStateComponent,
  UiInlineBannerComponent,
  UiListComponent,
  UiLoadingOverlayComponent,
  UiPaginatorComponent,
  UiRatingComponent,
  UiSegmentedControlComponent,
  UiSignatureComponent,
  UiSpinnerComponent,
  UiTooltipComponent,
  UiTransferListComponent,
  UiTreeComponent,
  type UiDateTimeRangeValue
} from '@vertexng/design-system';
import { DocsPageComponent, DocsPageSection } from '../docs-page/docs-page.component';
import { ExamplePreviewComponent } from '../shared/example-preview.component';
import { ExamplesLayoutComponent } from '../shared/examples-layout.component';
import { UINewComponentExampleTemplate } from './new-component-example-preview';

interface PageMeta { title:string; description:string; kicker:string; snippet:keyof typeof UINewComponentExampleTemplate; }

const PAGE_META: Readonly<Record<string, PageMeta>> = {
  tooltip:{title:'Tooltip',description:'Accessible contextual labels with configurable placement and delay.',kicker:'Overlays',snippet:'tooltip'},
  breadcrumb:{title:'Breadcrumb',description:'Compact hierarchical navigation with current-page semantics.',kicker:'Navigation',snippet:'breadcrumb'},
  paginator:{title:'Paginator',description:'Material-backed paging with typed page events and size controls.',kicker:'Navigation',snippet:'paginator'},
  accordion:{title:'Accordion',description:'Single or multi-panel disclosure for structured content.',kicker:'Layout',snippet:'accordion'},
  badge:{title:'Badge',description:'Compact status metadata with semantic severity and dot modes.',kicker:'Data Display',snippet:'badge'},
  spinner:{title:'Spinner',description:'Accessible indeterminate progress for inline loading states.',kicker:'Feedback',snippet:'spinner'},
  'loading-overlay':{title:'Loading Overlay',description:'Non-disruptive busy treatment around existing content.',kicker:'Feedback',snippet:'loadingOverlay'},
  'empty-state':{title:'Empty State',description:'Consistent no-data messaging with optional actions.',kicker:'Data Display',snippet:'emptyState'},
  confirm:{title:'Confirm',description:'Focused destructive or consequential action confirmation.',kicker:'Overlays',snippet:'confirm'},
  'segmented-control':{title:'Segmented Control',description:'Typed compact single selection backed by Signal Forms.',kicker:'Forms',snippet:'segmented'},
  rating:{title:'Rating',description:'Keyboard-accessible numeric ratings backed by Signal Forms.',kicker:'Forms',snippet:'rating'},
  signature:{title:'Signature',description:'Pointer and touch signature capture with undo and clear.',kicker:'Forms',snippet:'signature'},
  'date-time-range':{title:'Date Time Range',description:'One typed date and time interval backed by Signal Forms.',kicker:'Forms',snippet:'dateTimeRange'},
  'transfer-list':{title:'Transfer List',description:'Searchable assignment between available and chosen collections.',kicker:'Forms',snippet:'transferList'},
  list:{title:'List',description:'Template-driven list and listbox rendering with selection state.',kicker:'Data Display',snippet:'list'},
  tree:{title:'Tree',description:'Expandable hierarchical data with tree semantics.',kicker:'Data Display',snippet:'tree'},
  'inline-banner':{title:'Inline Banner',description:'Persistent semantic feedback with action and dismissal slots.',kicker:'Feedback',snippet:'inlineBanner'}
};

@Component({
  selector:'app-new-components-examples',
  standalone:true,
  imports:[DocsPageComponent,ExamplePreviewComponent,ExamplesLayoutComponent,UiAccordionComponent,UiBadgeComponent,UiBreadcrumbComponent,UiConfirmComponent,UiDateTimeRangeComponent,UiEmptyStateComponent,UiInlineBannerComponent,UiListComponent,UiLoadingOverlayComponent,UiPaginatorComponent,UiRatingComponent,UiSegmentedControlComponent,UiSignatureComponent,UiSpinnerComponent,UiTooltipComponent,UiTransferListComponent,UiTreeComponent],
  template:`
    <app-docs-page [kicker]="meta().kicker" [title]="meta().title" [description]="meta().description" [sections]="sections()">
      <app-examples-layout [id]="section" [columns]="1" [title]="meta().title" [description]="meta().description">
        <app-example-preview [title]="meta().title" [description]="meta().description" [htmlCode]="snippet().html" [tsCode]="snippet().ts">
          <div preview class="new-component-preview">
            @switch(section){
              @case('tooltip'){<ui-tooltip text="Archive this record"><button type="button">Archive</button></ui-tooltip>}
              @case('breadcrumb'){<ui-breadcrumb [items]="breadcrumbs" />}
              @case('paginator'){<ui-paginator [length]="240" [pageSize]="25" />}
              @case('accordion'){<ui-accordion [items]="accordionItems" [content]="accordionContent()" />}
              @case('badge'){<div class="preview-row"><ui-badge>Draft</ui-badge><ui-badge severity="info">Review</ui-badge><ui-badge severity="success">Production</ui-badge><ui-badge severity="warning">At risk</ui-badge><ui-badge severity="danger">Blocked</ui-badge></div>}
              @case('spinner'){<ui-spinner label="Loading records" [showLabel]="true" />}
              @case('loading-overlay'){<ui-loading-overlay [loading]="loading()"><div class="loading-sample"><strong>Account summary</strong><p>Quarterly usage and billing data.</p></div></ui-loading-overlay><button type="button" (click)="loading.set(!loading())">Toggle loading</button>}
              @case('empty-state'){<ui-empty-state title="No invoices" description="Create an invoice or adjust your filters."><button type="button">Create invoice</button></ui-empty-state>}
              @case('confirm'){<button type="button" (click)="confirmOpen.set(true)">Delete invoice</button><ui-confirm [(visible)]="confirmOpen" title="Delete invoice" message="This action cannot be undone." />}
              @case('segmented-control'){<ui-segmented-control [control]="fields.view" [options]="viewOptions" label="View" />}
              @case('rating'){<ui-rating [control]="fields.rating" label="Service quality" hint="Rate from one to five" />}
              @case('signature'){<ui-signature [control]="fields.signature" label="Authorized signature" />}
              @case('date-time-range'){<ui-date-time-range [control]="fields.window" label="Maintenance window" hint="Dates are normalized when the end precedes the start." />}
              @case('transfer-list'){<ui-transfer-list [control]="fields.members" [options]="people" label="Project members" />}
              @case('list'){<ui-list [items]="records" [itemTemplate]="recordTemplate()" selectionMode="single" [isSelected]="isRecordSelected" (itemSelect)="selectedRecord.set($event.id)" />}
              @case('tree'){<ui-tree [nodes]="treeNodes" ariaLabel="Workspace navigation" />}
              @case('inline-banner'){<div class="banner-stack"><ui-inline-banner severity="info" title="Policy update" message="Review the revised retention policy." actionLabel="Review" /><ui-inline-banner severity="warning" title="Maintenance scheduled" message="Expect a brief interruption at 22:00." [dismissible]="true" /></div>}
            }
          </div>
        </app-example-preview>
      </app-examples-layout>
    </app-docs-page>
    <ng-template #accordionPanel let-item><p>{{item.title}} content is projected through a typed template.</p></ng-template>
    <ng-template #record let-item let-selected="selected"><div class="record-row"><strong>{{item.name}}</strong><span>{{item.status}}</span>@if(selected){<ui-badge severity="info">Selected</ui-badge>}</div></ng-template>
  `,
  styles:[`.new-component-preview{display:grid;gap:1rem;min-width:0}.preview-row,.record-row{display:flex;align-items:center;flex-wrap:wrap;gap:.65rem}.loading-sample{min-height:8rem;padding:1rem;border:1px solid var(--ds-border);border-radius:var(--ds-control-radius)}.loading-sample p{color:var(--ds-text-muted)}.banner-stack{display:grid;gap:.75rem}`],
  changeDetection:ChangeDetectionStrategy.OnPush
})
export class NewComponentsExamplesComponent {
  private readonly route=inject(ActivatedRoute);
  protected readonly section=this.route.snapshot.routeConfig?.path?.split('/').pop()??'badge';
  protected readonly meta=computed(()=>PAGE_META[this.section]??PAGE_META['badge']);
  protected readonly snippet=computed(()=>UINewComponentExampleTemplate[this.meta().snippet]);
  protected readonly sections=computed<DocsPageSection[]>(()=>[{id:this.section,label:this.meta().title}]);
  protected readonly loading=signal(true);
  protected readonly confirmOpen=signal(false);
  protected readonly selectedRecord=signal('1');
  protected readonly model=signal({view:'grid',rating:3,signature:'',window:{start:null,end:null} as UiDateTimeRangeValue,members:['1']});
  protected readonly fields=form(this.model);
  protected readonly viewOptions=[{label:'Grid',value:'grid',icon:'grid'},{label:'List',value:'list',icon:'list'}];
  protected readonly breadcrumbs=[{label:'Workspace',url:'/design-system/overview'},{label:'Components',url:'/design-system/overview'},{label:'Current page'}];
  protected readonly accordionItems=[{id:'overview',title:'Overview',description:'Purpose and usage',expanded:true},{id:'accessibility',title:'Accessibility',description:'Keyboard and screen reader behavior'}];
  protected readonly people=[{id:'1',label:'Aarav Shah',description:'Engineering'},{id:'2',label:'Maya Patel',description:'Design'},{id:'3',label:'Noah Williams',description:'Operations'}];
  protected readonly records=[{id:'1',name:'Northwind renewal',status:'Active'},{id:'2',name:'Contoso migration',status:'Planning'}];
  protected readonly treeNodes=[{id:'workspace',label:'Workspace',icon:'folder',children:[{id:'projects',label:'Projects',children:[{id:'active',label:'Active projects'},{id:'archive',label:'Archive'}]},{id:'people',label:'People'}]}];
  protected readonly isRecordSelected=(item:{id:string})=>this.selectedRecord()===item.id;
  protected readonly accordionContent=viewChild.required<TemplateRef<{$implicit:UiAccordionItem}>>('accordionPanel');
  protected readonly recordTemplate=viewChild.required<TemplateRef<{$implicit:{id:string;name:string;status:string};index:number;selected:boolean}>>('record');
}
