import { Link } from 'react-router-dom';
import { Button, Center, Group, Stack, Text, Title } from '@mantine/core';
import { useAuth } from '../auth/AuthContext';
import { HOME } from '../routes/navigation';

export default function NotFoundPage() {
  const { user } = useAuth();
  const home = user ? HOME[user.role] : '/login';
  return (
    <Center mih={420}>
      <Stack align="center" gap="md">
        <Text fz={72} fw={700} c="gray.4" lh={1}>404</Text>
        <Title order={1} fz={24}>This page does not exist</Title>
        <Text c="dimmed" maw={480} ta="center">
          The link may be old, or the address has a typing mistake.
        </Text>
        <Group>
          <Button component={Link} to={home}>Back home</Button>
          {user?.role === 'HRD_ADMIN' && (
            <Button variant="default" component={Link} to="/employees">Open employees</Button>
          )}
        </Group>
      </Stack>
    </Center>
  );
}
