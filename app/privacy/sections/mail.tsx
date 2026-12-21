import { A } from '@/components/layout/legal-page';
import { CONTACT_EMAIL } from '@/lib/legal';

export const mail = <A href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</A>;
