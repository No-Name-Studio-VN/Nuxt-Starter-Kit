import type { HTMLAttributes } from 'vue';

export interface SidebarTreeListProps {
  level?: number;
  class?: HTMLAttributes['class'];
}

export interface SidebarTreeItemProps {
  to?: string;
  active?: boolean;
  truncate?: boolean;
  class?: HTMLAttributes['class'];
}
