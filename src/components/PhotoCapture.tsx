import { useEffect, useRef, useState } from 'react';
import { Button, Group, Image, Stack, Text } from '@mantine/core';
import { IconCamera, IconRefresh, IconUpload } from '@tabler/icons-react';

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ['image/jpeg', 'image/png'];

/**
 * Camera capture with a file fallback. The checks mirror the server
 * exactly (JPEG/PNG, at most 5 MB), so the user sees the same Indonesian
 * message before the upload instead of after it.
 */
export function PhotoCapture({
  value,
  onChange,
  label = 'Foto bukti',
  error,
}: {
  value: File | Blob | null;
  onChange: (file: File | null) => void;
  label?: string;
  error?: string | null;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [live, setLive] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!value) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(value);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  useEffect(
    () => () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    },
    [],
  );

  // The <video> element exists only while live is true, so the stream can
  // be attached only after that render. Assigning it in startCamera (before
  // setLive) touched a null ref and the feed stayed black.
  useEffect(() => {
    if (!live || !videoRef.current || !streamRef.current) return;
    videoRef.current.srcObject = streamRef.current;
    void videoRef.current.play().catch(() => {
      setLocalError('Kamera tidak dapat diputar. Gunakan tombol pilih foto.');
    });
  }, [live]);

  async function startCamera() {
    setLocalError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      setLive(true);
    } catch {
      setLocalError('Kamera tidak dapat dibuka. Gunakan tombol pilih foto.');
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setLive(false);
  }

  function capture() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) {
      setLocalError('Kamera belum siap. Tunggu sebentar, lalu coba lagi.');
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        onChange(new File([blob], 'check-in.jpg', { type: 'image/jpeg' }));
        stopCamera();
      },
      'image/jpeg',
      0.9,
    );
  }

  function acceptFile(file: File | undefined) {
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) {
      setLocalError('Format foto harus JPEG atau PNG');
      return;
    }
    if (file.size > MAX_BYTES) {
      setLocalError('Ukuran foto maksimal 5 MB');
      return;
    }
    setLocalError(null);
    onChange(file);
  }

  const message = error ?? localError;

  return (
    <Stack gap={8}>
      <Text size="sm" fw={600}>
        {label}
      </Text>

      {live ? (
        <video
          ref={videoRef}
          muted
          playsInline
          style={{
            width: '100%',
            maxWidth: 360,
            borderRadius: 10,
            background: 'var(--mantine-color-black)',
          }}
        />
      ) : preview ? (
        <Image src={preview} alt="Pratinjau foto" h={200} w={300} fit="cover" radius="sm" />
      ) : null}

      <Group gap="sm">
        {live ? (
          <>
            <Button leftSection={<IconCamera size={16} />} onClick={capture}>
              Ambil foto
            </Button>
            <Button variant="default" onClick={stopCamera}>
              Batal
            </Button>
          </>
        ) : (
          <>
            <Button variant="default" leftSection={<IconCamera size={16} />} onClick={startCamera}>
              Buka kamera
            </Button>
            <Button
              variant="default"
              leftSection={<IconUpload size={16} />}
              component="label"
              htmlFor="photo-file"
            >
              Pilih foto
              <input
                id="photo-file"
                type="file"
                accept="image/jpeg,image/png"
                hidden
                onChange={(event) => acceptFile(event.currentTarget.files?.[0])}
              />
            </Button>
            {preview && (
              <Button variant="default" leftSection={<IconRefresh size={16} />} onClick={() => onChange(null)}>
                Ulangi
              </Button>
            )}
          </>
        )}
      </Group>

      {message && (
        <Text size="xs" c="sand.2" role="alert">
          {message}
        </Text>
      )}
    </Stack>
  );
}
