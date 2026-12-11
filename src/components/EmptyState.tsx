import { Stack, Text, ThemeIcon, Title } from '@mantine/core';
import { IconInbox } from '@tabler/icons-react';

/** One empty state for every table, so no page writes its own wording. */
export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <Stack align="center" gap={6}>
      <ThemeIcon variant="light" size={40} radius="xl" color="sand">
        <IconInbox size={22} />
      </ThemeIcon>
      <Title order={5} fz={15}>
        {title}
      </Title>
      {description && (
        <Text size="xs" c="dimmed" ta="center">
          {description}
        </Text>
      )}
    </Stack>
  );
}
