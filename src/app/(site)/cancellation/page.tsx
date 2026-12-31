import { Policy } from '@/components/policy';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('/cancellation');

export default function Page() {
  return <Policy path="/cancellation" />;
}
