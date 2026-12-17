'use client';

import { useState } from 'react';

import { Button, IconButton } from '@/components/ui/button';
import { DateRange, Input, Select, type DateRangeValue } from '@/components/ui/form';
import { ConfirmDialog, Dialog, Tabs, Tooltip } from '@/components/ui/overlay';
import { Table, type Column } from '@/components/ui/table';
import { Pagination } from '@/components/ui/pagination';
import { Count, DateTime, Duration, Money, Ratio } from '@/components/ui/numbers';
import type { PageMeta } from '@/lib/api/types';
import { LIMIT_DEMO_ROWS } from './demo-data';

/**
 * The interactive half of `/styleguide` (standards UI-18).
 *
 * Only parts that need a click, a keystroke or a focus live here; everything else on the
 * styleguide is a server component, as the pages will be (UI-56).
 */
export function ButtonsDemo() {
  const [clicks, setClicks] = useState(0);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button onClick={() => setClicks((value) => value + 1)}>Show failed runs</Button>
      <Button variant="quiet" onClick={() => setClicks((value) => value + 1)}>
        Show all runs
      </Button>
      <Button variant="text" onClick={() => setClicks((value) => value + 1)}>
        Clear filters
      </Button>
      <Button size="sm" onClick={() => setClicks((value) => value + 1)}>
        Show failed runs
      </Button>
      <Button disabled>Disabled</Button>
      <IconButton icon="menu" label="Open the menu" onClick={() => setClicks((value) => value + 1)} />
      <p aria-live="polite" className="text-sm text-foreground-muted">
        {clicks === 0 ? null : `Activated ${clicks} times.`}
      </p>
    </div>
  );
}

const POLICY_TYPES = [
  { value: 'AUTO', label: 'AUTO' },
  { value: 'HOME', label: 'HOME' },
  { value: 'HEALTH', label: 'HEALTH' },
] as const;

export function FormDemo() {
  const [text, setText] = useState('');
  const [policyType, setPolicyType] = useState<'AUTO' | 'HOME' | 'HEALTH' | ''>('');
  const [range, setRange] = useState<DateRangeValue>({ from: '', to: '' });

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <Input
        label="Run id"
        value={text}
        onChange={setText}
        placeholder="3f9a1c22b7d84e10"
        hint="Shown in full, as the platform spells it."
      />
      <Input
        label="Run id"
        value="not-a-run"
        onChange={() => undefined}
        error="That is not a run id."
      />
      <Select
        label="Policy type"
        value={policyType}
        options={POLICY_TYPES}
        onChange={setPolicyType}
        emptyLabel="All types"
      />
      <DateRange label="Months" value={range} onChange={setRange} hint="UTC months, as their first day." />
    </div>
  );
}

export function DialogDemo() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="quiet" onClick={() => setDialogOpen(true)}>
        Open the dialog
      </Button>
      <Button variant="quiet" onClick={() => setConfirmOpen(true)}>
        Open the confirmation
      </Button>
      <Dialog
        open={dialogOpen}
        title="What this metric means"
        onClose={() => setDialogOpen(false)}
        footer={
          <Button size="sm" onClick={() => setDialogOpen(false)}>
            Close
          </Button>
        }
      >
        <p>
          Net revenue is gross_revenue minus refunds, from gold.monthly_revenue_v2. Escape closes this
          box and focus goes back to the button that opened it.
        </p>
      </Dialog>
      <ConfirmDialog
        open={confirmOpen}
        title="Copy the run id?"
        body="Copying puts the id on the clipboard. Nothing on the platform changes."
        confirmLabel="Copy id"
        onConfirm={() => setConfirmOpen(false)}
        onClose={() => setConfirmOpen(false)}
      />
    </div>
  );
}

export function TabsDemo() {
  return (
    <Tabs
      label="How to view the answer"
      tabs={[
        {
          id: 'chart',
          label: 'Chart',
          content: <p className="text-sm text-foreground">A line chart answers how a value changed.</p>,
        },
        {
          id: 'table',
          label: 'Table',
          content: <p className="text-sm text-foreground">A table answers what the exact values are.</p>,
        },
      ]}
    />
  );
}

export function TooltipDemo() {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-foreground">Loss ratio</span>
      <Tooltip label="claims_paid divided by premium_earned. No value when nothing was earned." />
    </div>
  );
}

type DemoRow = (typeof LIMIT_DEMO_ROWS)[number];

const DEMO_COLUMNS: readonly Column<DemoRow>[] = [
  { key: 'runId', header: 'Run id', render: (row) => <span className="font-mono text-xs">{row.runId}</span> },
  { key: 'entity', header: 'Entity', render: (row) => row.entity },
  {
    key: 'duration',
    header: 'Duration',
    align: 'right',
    sortField: 'duration',
    render: (row) => <Duration seconds={row.seconds} />,
  },
  {
    key: 'rows',
    header: 'Rows',
    align: 'right',
    sortField: 'rows',
    render: (row) => <Count count={row.rows} />,
  },
  {
    key: 'net',
    header: 'Net revenue',
    align: 'right',
    sortField: 'net',
    render: (row) => <Money amount={row.amount} />,
  },
];

export function SortableTableDemo() {
  const [sort, setSort] = useState<{ field: string; direction: 'asc' | 'desc' }>({
    field: 'duration',
    direction: 'desc',
  });
  const [page, setPage] = useState(1);

  const rows = [...LIMIT_DEMO_ROWS].sort((a, b) => {
    const sign = sort.direction === 'asc' ? 1 : -1;
    const pick = (row: DemoRow): number =>
      sort.field === 'rows' ? row.rows : sort.field === 'net' ? row.seconds + row.rows : row.seconds;
    return (pick(a) - pick(b)) * sign;
  });

  const meta: PageMeta = { page, pageSize: 4, totalItems: rows.length, totalPages: Math.ceil(rows.length / 4) };

  return (
    <div className="flex flex-col gap-2">
      <Table
        caption="Runs, with a sorted column"
        columns={DEMO_COLUMNS}
        rows={rows.slice((page - 1) * 4, page * 4)}
        rowKey={(row) => row.runId}
        sort={sort}
        onSort={(field) =>
          setSort((current) =>
            current.field === field
              ? { field, direction: current.direction === 'asc' ? 'desc' : 'asc' }
              : { field, direction: 'desc' },
          )
        }
      />
      <Pagination page={meta} onPageChange={setPage} />
    </div>
  );
}

export function NumbersDemo() {
  return (
    <div className="grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
      <p>
        <Money amount="1234.5" />
      </p>
      <p>
        <Money amount="1200000" compact />
      </p>
      <p>
        <Money amount={null} />
      </p>
      <p>
        <Money amount={null} reason="notEarned" />
      </p>
      <p>
        <Ratio ratio={0.6231} />
      </p>
      <p>
        <Ratio ratio={null} reason="notDecided" />
      </p>
      <p>
        <Count count={157665} />
      </p>
      <p>
        <Count count={0} />
      </p>
      <p>
        <Duration seconds={252} />
      </p>
      <p>
        <Duration seconds={null} />
      </p>
      <p>
        <DateTime at="2026-12-16T02:00:00Z" />
      </p>
      <p>
        <DateTime at={null} />
      </p>
    </div>
  );
}
