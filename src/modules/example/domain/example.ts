export const EXAMPLE_STATUSES = ['ACTIVE', 'ARCHIVED'] as const;

export type ExampleStatus = (typeof EXAMPLE_STATUSES)[number];

export interface Example {
  id: string;
  name: string;
  status: ExampleStatus;
  createdAt: Date;
}
