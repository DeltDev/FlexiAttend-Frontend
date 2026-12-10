import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Alert, Anchor, Button, Center, Grid, Paper, PasswordInput, Stack, Text, TextInput, Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconInfoCircle } from '@tabler/icons-react';
import { useAuth } from '../auth/AuthContext';
import { HOME } from '../routes/navigation';
import { toApiError } from '../api/errors';

export default function LoginPage() {
  const { signIn, user, ready } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Already signed in: go straight to the right home for the role.
  useEffect(() => {
    if (ready && user) navigate(HOME[user.role], { replace: true });
  }, [ready, user, navigate]);

  const form = useForm({
    initialValues: { identifier: '', password: '' },
    validate: {
      identifier: (v) => (!v.trim() ? 'Email wajib diisi' : v.includes('@') ? null : 'Format email tidak valid'),
      password: (v) => (v.length < 8 ? 'Password minimal 8 karakter' : null),
    },
  });

  const submit = form.onSubmit(async (values) => {
    setLoading(true);
    setError(null);
    try {
      const signed = await signIn(values.identifier.trim().toLowerCase(), values.password);
      navigate(HOME[signed.role], { replace: true });
    } catch (err) {
      const api = toApiError(err);
      // 401, 403 (inactive) and 429 each have their own sentence from
      // the API. Show it, do not invent one.
      setError(api.messages[0]);
      if (api.status === 429) notifications.show({ color: 'orange', message: api.messages[0] });
    } finally {
      setLoading(false);
    }
  });

  return (
    <Grid m={0} style={{ minHeight: '100vh' }}>
      <Grid.Col span={{ base: 0, md: 5 }} p={0}>
        <Center
          h="100%"
          p={56}
          style={{
            background: 'linear-gradient(160deg,var(--mantine-color-blue-9),var(--mantine-color-blue-6) 55%,var(--mantine-color-blue-4))',
            color: '#fff',
          }}
        >
          <Stack gap="lg" maw={400}>
            <Text fw={800} fz={20}>FlexiAttend</Text>
            <Title order={2} fz={36} lh={1.18}>Attendance, without the queue at the door.</Title>
            <Text c="blue.1">Check in from your phone. HRD sees every team, every day, in one place.</Text>
            <Stack gap={10} mt="md">
              <Text size="sm">- Photo proof on check-in and check-out</Text>
              <Text size="sm">- Late detection with a 09:00 start</Text>
              <Text size="sm">- One daily record per employee</Text>
            </Stack>
          </Stack>
        </Center>
      </Grid.Col>

      <Grid.Col span={{ base: 12, md: 7 }}>
        <Center h="100vh" p="md">
          <Paper w={400} p={0}>
            <Title order={1} fz={28} mb={4}>Sign in</Title>
            <Text size="sm" c="dimmed" mb="lg">Use the email from your HRD account.</Text>

            {params.get('expired') && (
              <Alert color="orange" mb="md" icon={<IconInfoCircle size={16} />}>
                Sesi Anda berakhir. Silakan login lagi.
              </Alert>
            )}

            <form onSubmit={submit} noValidate>
              <Stack gap="md">
                <TextInput
                  label="Email"
                  placeholder="budi@dexa.co.id"
                  required
                  autoFocus
                  autoComplete="username"
                  {...form.getInputProps('identifier')}
                />
                <PasswordInput
                  label="Password"
                  required
                  autoComplete="current-password"
                  {...form.getInputProps('password')}
                />
                {error && <Alert color="red">{error}</Alert>}
                <Button type="submit" loading={loading} fullWidth size="md">Sign in</Button>
              </Stack>
            </form>

            <Text size="xs" c="dimmed" mt="md">
              Demo: hrd@dexa.co.id / budi@dexa.co.id - password Rahasia#2026
            </Text>
            <Anchor size="xs" c="dimmed" mt={6} component="span">Forgot password? Contact HRD.</Anchor>
          </Paper>
        </Center>
      </Grid.Col>
    </Grid>
  );
}
