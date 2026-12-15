import { useEffect, useRef } from 'react';
import { PageContainer } from '../components/PageContainer';
import { mountGalleryTour } from './galeri-tour/game';
import shell from './galeri-tour/shell.html?raw';
import css from './galeri-tour/tour.css?inline';

export function Galeri() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const root = element.shadowRoot ?? element.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = css;
    const template = document.createElement('template');
    // Static markup and artwork from this repository; no user content is inserted.
    template.innerHTML = shell;
    root.replaceChildren(style, template.content.cloneNode(true));
    const dispose = mountGalleryTour(root);
    return () => {
      dispose();
      root.replaceChildren();
    };
  }, []);

  return (
    <PageContainer>
      <div ref={host} data-gallery-tour />
    </PageContainer>
  );
}
