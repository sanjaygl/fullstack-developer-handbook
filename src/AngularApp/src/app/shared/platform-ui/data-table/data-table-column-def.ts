import { Directive, TemplateRef, inject, input } from '@angular/core';

// Declares one column of a DataTable. The cell content is an <ng-template> that the table
// renders once per row, with the row as the implicit context value:
//
//   <app-data-table [rows]="rows" [getRowKey]="key">
//     <ng-template appDataTableColumn="name" header="Name" let-row>{{ row.name }}</ng-template>
//   </app-data-table>
//
// The row type is decided by the parent's rows, which this directive cannot see, so the context is
// typed `any`. Each cell template should read the fields it needs from a row of the parent's type.
@Directive({
  selector: 'ng-template[appDataTableColumn]',
})
export class DataTableColumnDef {
  readonly key = input.required<string>({ alias: 'appDataTableColumn' });
  readonly header = input.required<string>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- see the comment above: the row type is owned by the parent.
  readonly template = inject<TemplateRef<{ $implicit: any }>>(TemplateRef);
}
