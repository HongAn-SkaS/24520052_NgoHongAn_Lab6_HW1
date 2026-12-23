export interface StoryProps {
  id: string;
  title: string;
  body: string;
}

export const STORIES: readonly StoryProps[] = [
  { id: 's1', title: 'Match timeline', body: 'Chronological log of match events submitted by the community.' },
  { id: 's2', title: 'Submitted evidence', body: 'Screenshots and clips uploaded by community members.' },
  { id: 's3', title: 'Moderator review', body: 'Moderator notes on which submissions have been verified.' },
  { id: 's4', title: 'Community updates', body: 'Latest announcements and calls for additional evidence.' },
  { id: 's5', title: 'Official statements', body: 'Public statements from the parties involved, linked when available.' },
];