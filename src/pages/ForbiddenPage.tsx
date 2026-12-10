import { Link } from 'react-router-dom';
import { Button, Center, Group, Stack, Text, Title } from '@mantine/core';
import { useAuth } from '../auth/AuthContext';
import { HOME } from '../routes/navigation';

// 403 inside the shell: the user keeps the menu and a way back.
// The API answers 403 for a wrong role too, so page and server agree.
export default function ForbiddenPage() {
  const { user } = useAuth();
  const home = user ? HOME[user.role] : '/login';
  return (
    <Center mih={420}>
      <Stack align="center" gap="md">
        <Text fz={72} fw={700} c="gray.4" lh={1}>403</Text>
        <Title order={1} fz={24}>You do not have access to this page</Title>
        <Text c="dimmed" maw={480} ta="center">
          This page is for the other role. Your account keeps its own pages.
        </Text>
        <Group>
          <Button component={Link} to={home}>
            Back to {user?.role === 'HRD_ADMIN' ? 'Monitoring' : 'Today'}
          </Button>
        </Group>
      </Stack>
    </Center>
  );
}
