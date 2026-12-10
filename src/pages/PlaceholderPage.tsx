import { PageHeader } from '../components/PageHeader';

/**
 * Temporary stub for a page that its own user story will replace.
 * US-2.2 only needs the route to exist so the role gate can be tested;
 * no data is fetched here.
 */
export function PlaceholderPage({ title, story }: { title: string; story: string }) {
  return <PageHeader title={title} subtitle={`Halaman ini menyusul (${story}).`} />;
}
