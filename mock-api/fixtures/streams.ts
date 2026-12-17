/**
 * Sample stream health for `/v1/platform/streams` (version 2 page, contract A1).
 *
 * Shapes follow the two streams of spec §9.1: `stream_payments_cdc` and `stream_policy_events`.
 */
import type { StreamHealth } from '../../src/lib/api/types';

export function streams(): StreamHealth[] {
  return [
    {
      name: 'stream_payments_cdc',
      status: 'HEALTHY',
      lastProgressAt: '2026-12-16T01:59:40Z',
      consumerLagEvents: 128,
      checks: [
        { name: 'Connector status', status: 'HEALTHY', detail: 'RUNNING' },
        { name: 'Consumer lag', status: 'HEALTHY', detail: '128 events behind' },
        { name: 'Last progress', status: 'HEALTHY', detail: null },
      ],
    },
    {
      name: 'stream_policy_events',
      status: 'DEGRADED',
      lastProgressAt: '2026-12-16T01:41:02Z',
      consumerLagEvents: 18_402,
      checks: [
        { name: 'Connector status', status: 'HEALTHY', detail: 'RUNNING' },
        { name: 'Consumer lag', status: 'DEGRADED', detail: '18402 events behind' },
        { name: 'Last progress', status: 'DEGRADED', detail: 'No progress for 16 minutes' },
      ],
    },
  ];
}
