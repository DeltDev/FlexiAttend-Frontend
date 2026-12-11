import { useEffect, useState } from 'react';
import { Image, Loader, Text } from '@mantine/core';
import { fetchPhotoUrl } from '../api/photos';

/**
 * The photo route needs the bearer header, so the bytes are fetched as a blob
 * and shown from an object URL. The URL is revoked on unmount.
 */
export function PhotoPreview({ url, alt }: { url: string; alt: string }) {
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let revoked = false;
    let objectUrl: string | null = null;
    setSrc(null);
    setFailed(false);
    fetchPhotoUrl(url)
      .then((created) => {
        objectUrl = created;
        if (revoked) URL.revokeObjectURL(created);
        else setSrc(created);
      })
      .catch(() => setFailed(true));
    return () => {
      revoked = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url]);

  if (failed) return <Text size="xs" c="dimmed">Foto tidak dapat dimuat.</Text>;
  if (!src) return <Loader size="xs" />;
  return <Image src={src} alt={alt} h={160} w={220} fit="cover" radius="sm" />;
}
