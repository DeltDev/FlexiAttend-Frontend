import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Alert,
  Button,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { IconInfoCircle } from '@tabler/icons-react';
import { useAuth } from '../auth/AuthContext';
import { HOME } from '../routes/navigation';
import { toApiError } from '../api/errors';
import { popIn, reveal } from '../lib/animations';

export default function LoginPage() {
  const { signIn, user, ready } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  // Already signed in: go straight to the right home for the role.
  useEffect(() => {
    if (ready && user) navigate(HOME[user.role], { replace: true });
  }, [ready, user, navigate]);

  // Entrance motion: hero lines, then the form card.
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    reveal(Array.from(root.querySelectorAll('[data-anim="hero"]')), { distance: 24, stagger: 90 });
    popIn(root.querySelector('[data-anim="card"]'), 120);
  }, []);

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
    <div className="login-page" ref={pageRef}>
      <section className="login-hero" aria-hidden="true">
        <Text className="brand-wordmark" fz={34} data-anim="hero">
          FlexiAttend
        </Text>
        <Title order={2} fz={40} lh={1.12} mt={28} maw={460} data-anim="hero">
          Attendance, without the queue at the door.
        </Title>
        <Text mt="md" maw={420} c="rgba(255,255,255,0.78)" data-anim="hero">
          Check in from your phone. HRD sees every team, every day, in one place.
        </Text>
        <Stack gap={10} mt={32} data-anim="hero">
          <Text size="sm">— Photo proof on check-in and check-out</Text>
          <Text size="sm">— Late detection with a 09:00 start</Text>
          <Text size="sm">— One daily record per employee</Text>
        </Stack>
      </section>

      <section className="login-form-side">
        <div className="login-card" data-anim="card">
          <Text className="brand-wordmark" fz={20} hiddenFrom="md" mb={24}>
            FlexiAttend
          </Text>
          <Title order={1} fz={30} mb={4}>
            Sign in
          </Title>
          <Text size="sm" c="rgba(255,255,255,0.7)" mb="lg">
            Use the email from your HRD account.
          </Text>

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
                size="md"
                {...form.getInputProps('identifier')}
              />
              <PasswordInput
                label="Password"
                required
                autoComplete="current-password"
                size="md"
                {...form.getInputProps('password')}
              />
              {error && <Alert color="red">{error}</Alert>}
              <Button
                type="submit"
                loading={loading}
                fullWidth
                size="md"
                variant="white"
                color="dexa"
                mt={4}
              >
                Sign in
              </Button>
            </Stack>
          </form>

          <Text size="xs" c="rgba(255,255,255,0.6)" mt="lg">
            Demo: hrd@dexa.co.id / budi@dexa.co.id - password ada di README
          </Text>
          <Text size="xs" c="rgba(255,255,255,0.6)" mt={6}>
            Forgot password? Contact HRD.
          </Text>
        </div>
      </section>
    </div>
  );
}
