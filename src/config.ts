export type SocialType =
  | 'github'
  | 'linkedin'
  | 'instagram'
  | 'twitter'
  | 'youtube'
  | 'twitch'
  | 'discord'
  | 'website'
  | 'email'
  | 'bluesky'

export interface SocialLink {
  type: SocialType
  url: string
  label?: string
}

export interface BcardConfig {
  name: string
  username: string
  email: string
  avatarUrl?: string
  bio?: string
  location?: string
  socials: SocialLink[]
  discordId: string
  hideWhenEmpty: {
    spotify: boolean
  }
  theme: 'dark' | 'light'
}

export const config: BcardConfig = {
  name: 'Arnav Choudhury',
  username: '8coolguy',
  email: 'arnavc02@gmail.com',
  avatarUrl: 'https://i.imgur.com/6w9NlmU.png',
  bio: 'Backend engineer',
  location: '',
  socials: [
    { type: 'github', url: 'https://github.com/8coolguy' },
    { type: 'linkedin', url: 'https://www.linkedin.com/in/arnav-choudhury-scu/' },
    { type: 'instagram', url: 'https://www.instagram.com/notarnav123' },
    { type: 'youtube', url: 'https://www.youtube.com/@8coolguy' },
  ],
  discordId: '458499764217184257',
  hideWhenEmpty: {
    spotify: true,
  },
  theme: 'dark',
}
