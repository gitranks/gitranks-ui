import { FaTelegramPlane, FaWhatsapp } from 'react-icons/fa';

import { LandingSection } from './landing-ui';
import { TELEGRAM_BOT_URL, WHATSAPP_BOT_URL } from '@/app/app.consts';
import { Button } from '@/components/ui/button';

export const UpdatesSection = () => (
  <LandingSection
    id="updates"
    eyebrow="Rank updates"
    title="Your rank, in your messenger"
    intro="Get your GitHub rank daily or weekly, right in Telegram or WhatsApp."
  >
    <div className="flex flex-wrap gap-3">
      <Button asChild variant="outline">
        <a href={TELEGRAM_BOT_URL} target="_blank" rel="noopener">
          <FaTelegramPlane />
          Telegram bot
        </a>
      </Button>
      <Button asChild variant="outline">
        <a href={WHATSAPP_BOT_URL} target="_blank" rel="noopener">
          <FaWhatsapp />
          WhatsApp bot
        </a>
      </Button>
    </div>
  </LandingSection>
);
