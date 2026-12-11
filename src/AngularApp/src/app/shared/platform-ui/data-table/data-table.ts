import { ChangeDetectionStrategy, Component, contentChildren, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { DataTableColumnDef } from './data-table-column-def';

// Responsive table. Columns are declared by the parent with <ng-template appDataTableColumn>.
// On wide screens it is a normal table. Below 640px each row becomes a stacked card, and each
// cell shows its column header as a label (data-label), as in the React app.
@Component({
  selector: 'app-data-table',
  imports: [NgTemplateOutlet],
  templateUrl: './data-table.html',
  styleUrl: './data-table.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataTable<T> {
  readonly rows = input.required<readonly T[]>();
  readonly getRowKey = input.required<(row: T) => string | number>();
  readonly emptyMessage = input('No data.');

  protected readonly columns = contentChildren(DataTableColumnDef);
}
