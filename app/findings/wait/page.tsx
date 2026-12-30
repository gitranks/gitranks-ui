import { FINDINGS_WAIT_TITLE, FindingsWait } from '@/components/findings/findings-notice';
import { Header } from '@/components/layout/header/header';
import { findingsNoticeMetadata } from '@/lib/findings/seo';

export const metadata = findingsNoticeMetadata(FINDINGS_WAIT_TITLE);

/** `/findings/wait`, which the proxy shows with a 503 at an address whose state it could not read. It reads nothing. */
export default function FindingsWaitPage() {
  return (
    <>
      <Header />
      <FindingsWait />
    </>
  );
}
