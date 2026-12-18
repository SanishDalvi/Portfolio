import type { CSSProperties } from 'react';
import type { ImageFrame } from '../data/portfolio';

export interface DepthCarouselItem {
  image: string;
  alt?: string;
  imageFrame?: ImageFrame;
}

export interface DepthCarouselProps {
  items?: ReadonlyArray<string | DepthCarouselItem>;
  cardWidth?: number;
  cardHeight?: number;
  radius?: number;
  tint?: string;
  depth?: number;
  spread?: number;
  tilt?: number;
  tiltDirection?: 'left' | 'right';
  perspective?: number;
  visibleCards?: number;
  falloff?: number;
  blur?: number;
  duration?: number;
  ease?: string;
  autoplay?: boolean;
  autoplayDelay?: number;
  loop?: boolean;
  showControls?: boolean;
  showIndicators?: boolean;
  onChange?: (index: number, item: DepthCarouselItem) => void;
  className?: string;
  style?: CSSProperties;
}

export default function DepthCarousel(props: DepthCarouselProps): JSX.Element;
