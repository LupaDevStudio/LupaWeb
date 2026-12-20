import { IconName } from '../shared/icons';

/** External link of the studio. */
export interface SocialLink {
  label: string;
  url: string;
  icon: IconName;
}

export const CONTACT_EMAIL = 'contact@lupadevstudio.com';
export const GITHUB_URL = 'https://github.com/LupaDevStudio';
export const SPONSOR_URL = 'https://github.com/sponsors/LupaDevStudio';

export const SOCIAL_LINKS: readonly SocialLink[] = [
  { label: 'GitHub', url: GITHUB_URL, icon: 'github' },
  { label: 'YouTube', url: 'https://www.youtube.com/@LupaDevStudio', icon: 'youtube' },
  { label: 'Instagram', url: 'https://www.instagram.com/lupadevstudio/', icon: 'instagram' },
  { label: 'TikTok', url: 'https://www.tiktok.com/@lupadevstudio', icon: 'tiktok' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/company/lupadevstudio/', icon: 'linkedin' },
];

export const STORE_LINKS: readonly SocialLink[] = [
  {
    label: 'Google Play',
    url: 'https://play.google.com/store/apps/dev?id=7601849429544070782',
    icon: 'google-play',
  },
  { label: 'App Store', url: 'https://apps.apple.com/us/developer/paul-creusy/id1732838959', icon: 'apple' },
];
