import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { EmployeeService } from './employee.service';

// Each test gets its own copy, as a real HTTP response would. The service edits its list in place.
const seed = () => [
  { id: 1, name: 'Asha', email: 'asha@example.com', department: 'Engineering', role: 'Lead' },
  { id: 2, name: 'Ben', email: 'ben@example.com', department: 'Sales', role: 'Rep' },
];
const SEED = seed();

describe('EmployeeService (mock adapter)', () => {
  let service: EmployeeService;
  let http: HttpTestingController;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(EmployeeService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  // First call: the seed request must be answered before the 300 ms mock delay can start.
  const loadSeed = async () => {
    const pending = service.fetchEmployees();
    http.expectOne('data/employees.json').flush(seed());
    await vi.advanceTimersByTimeAsync(1000);
    return pending;
  };

  // Later calls: the list is already in memory, so only the mock delay runs.
  const settle = async <T>(pending: Promise<T>): Promise<T> => {
    await vi.advanceTimersByTimeAsync(1000);
    return pending;
  };

  it('loads the seed data once and reuses it', async () => {
    expect(await loadSeed()).toEqual(SEED);

    const again = service.fetchEmployees();
    await vi.advanceTimersByTimeAsync(1000);
    expect(await again).toHaveLength(2);
    http.expectNone('data/employees.json');
  });

  it('returns copies, so callers cannot change the in-memory list', async () => {
    const list = await loadSeed();
    list[0].name = 'Changed';

    const again = await settle(service.fetchEmployees());
    expect(again[0].name).toBe('Asha');
  });

  it('adds an employee with the next free id', async () => {
    await loadSeed();

    const created = await settle(
      service.addEmployee({
        name: 'Chen',
        email: 'chen@example.com',
        department: 'IT',
        role: 'Dev',
      }),
    );
    expect(created.id).toBe(3);

    const names = (await settle(service.fetchEmployees())).map((e) => e.name);
    expect(names).toContain('Chen');
  });

  it('replaces an employee on edit', async () => {
    await loadSeed();

    await settle(service.editEmployee({ ...SEED[0], role: 'Manager' }));
    const list = await settle(service.fetchEmployees());
    expect(list[0].role).toBe('Manager');
  });

  it('removes an employee', async () => {
    await loadSeed();

    await settle(service.removeEmployee(1));
    const list = await settle(service.fetchEmployees());
    expect(list.map((e) => e.id)).toEqual([2]);
  });

  it('rejects remove for an unknown id', async () => {
    await loadSeed();

    const pending = service.removeEmployee(99);
    const outcome = expect(pending).rejects.toThrow('Employee 99 was not found');
    await vi.advanceTimersByTimeAsync(1000);
    await outcome;
  });

  it('rejects seed data with the wrong shape', async () => {
    const pending = service.fetchEmployees();
    const outcome = expect(pending).rejects.toThrow('Employee seed data has an invalid format.');
    http.expectOne('data/employees.json').flush([{ id: 'x' }]);
    await outcome;
  });
});
