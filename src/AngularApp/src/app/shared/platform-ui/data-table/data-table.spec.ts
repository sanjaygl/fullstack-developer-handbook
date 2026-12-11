import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DataTable } from './data-table';
import { DataTableColumnDef } from './data-table-column-def';

interface Person {
  id: number;
  name: string;
  city: string;
}

// Angular 22 components are OnPush by default, so the host keeps its rows in a signal.
@Component({
  imports: [DataTable, DataTableColumnDef],
  template: `
    <app-data-table [rows]="rows()" [getRowKey]="key" emptyMessage="Nobody here">
      <ng-template appDataTableColumn="name" header="Name" let-row>{{ row.name }}</ng-template>
      <ng-template appDataTableColumn="city" header="City" let-row>{{ row.city }}</ng-template>
    </app-data-table>
  `,
})
class HostComponent {
  readonly rows = signal<Person[]>([
    { id: 1, name: 'Asha', city: 'Pune' },
    { id: 2, name: 'Ben', city: 'Leeds' },
  ]);
  key = (row: Person) => row.id;
}

describe('DataTable', () => {
  let fixture: ComponentFixture<HostComponent>;
  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  it('renders a header for each declared column', () => {
    const headers = Array.from(el().querySelectorAll('th')).map((th) => th.textContent?.trim());
    expect(headers).toEqual(['Name', 'City']);
  });

  it('renders each row using the column templates', () => {
    const rows = Array.from(el().querySelectorAll('tbody tr')).map((tr) =>
      Array.from(tr.querySelectorAll('td')).map((td) => td.textContent?.trim()),
    );
    expect(rows).toEqual([
      ['Asha', 'Pune'],
      ['Ben', 'Leeds'],
    ]);
  });

  it('labels each cell with its column header for the small-screen layout', () => {
    const labels = Array.from(el().querySelectorAll('tbody tr:first-child td')).map((td) =>
      td.getAttribute('data-label'),
    );
    expect(labels).toEqual(['Name', 'City']);
  });

  it('shows the empty message when there are no rows', () => {
    fixture.componentInstance.rows.set([]);
    fixture.detectChanges();
    expect(el().querySelector('p.data-table-empty')?.textContent?.trim()).toBe('Nobody here');
    expect(el().querySelector('table')).toBeNull();
  });

  it('updates when the rows change', () => {
    fixture.componentInstance.rows.set([{ id: 3, name: 'Chen', city: 'Oslo' }]);
    fixture.detectChanges();
    const names = Array.from(el().querySelectorAll('tbody td:first-child')).map((td) =>
      td.textContent?.trim(),
    );
    expect(names).toEqual(['Chen']);
  });
});
