import { Card, Text } from '@mantine/core';

export interface KpiTileProps {
  label: string;
  value: string;
  hint: string;
}

/** One number, one label, and the sentence that stops it being ambiguous. */
export function KpiTile({ label, value, hint }: KpiTileProps) {
  return (
    <Card withBorder padding="md">
      <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
        {label}
      </Text>
      <Text fz={26} fw={700} lh={1.2} mt={4}>
        {value}
      </Text>
      <Text size="xs" c="dimmed" mt={2}>
        {hint}
      </Text>
    </Card>
  );
}
