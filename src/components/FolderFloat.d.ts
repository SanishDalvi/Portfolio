import type { CSSProperties } from 'react';

export interface FolderFloatItem {
  label: string;
  value: string;
}

export interface FolderFloatProps {
  items?: Array<string | FolderFloatItem>;
  label?: string;
  sublabel?: string;
  showSublabel?: boolean;
  trigger?: 'hover' | 'click';
  direction?: 'up' | 'down';
  align?: 'center' | 'right';
  defaultOpen?: boolean;
  closeOnSelect?: boolean;
  physics?: boolean;
  drift?: number;
  onSelect?: (value: string, index: number) => void;
  onOpenChange?: (open: boolean) => void;
  folderColor?: string;
  frontColor?: string;
  paperColor?: string;
  itemColor?: string;
  itemTextColor?: string;
  labelColor?: string;
  width?: number;
  height?: number;
  radius?: number;
  spread?: number;
  lift?: number;
  tilt?: number;
  flapAngle?: number;
  restAngle?: number;
  openDuration?: number;
  stagger?: number;
  bounce?: number;
  className?: string;
  style?: CSSProperties;
}

export default function FolderFloat(props: FolderFloatProps): JSX.Element;

