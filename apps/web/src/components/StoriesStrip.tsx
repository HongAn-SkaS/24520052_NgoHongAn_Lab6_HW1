import { useRef, useState } from 'react';
import type { StoryProps } from '../types/story';

interface StoriesStripProps {
  stories: readonly StoryProps[];
}

export function StoriesStrip({ stories }: StoriesStripProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<StoryProps | null>(null);

  function openStory(story: StoryProps) {
    setActive(story);
    dialogRef.current?.showModal();
  }

  return (
    <section aria-labelledby="stories-heading">
      <h2 id="stories-heading" className="visually-hidden">
        Incident stories
      </h2>
      <ul className="stories__list">
        {stories.map((story) => (
          <li key={story.id}>
            <button
              type="button"
              className="story"
              aria-haspopup="dialog"
              aria-label={`Open story: ${story.title}`}
              onClick={() => openStory(story)}
            >
              <span className="story__avatar" aria-hidden="true">
                {story.title.charAt(0)}
              </span>
              <span className="story__title">{story.title}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className="story-dialog"
        aria-labelledby="story-dialog-title"
        onClose={() => setActive(null)}
      >
        <h3 id="story-dialog-title">{active?.title}</h3>
        <p>{active?.body}</p>
        <button type="button" onClick={() => dialogRef.current?.close()}>
          Close
        </button>
      </dialog>
    </section>
  );
}