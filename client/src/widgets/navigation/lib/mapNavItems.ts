import { NavItem } from '../types/NavItem';
import { isNavItemActive } from './isNavItemActive';

export const mapNavItems = (
  items: NavItem[] | null | undefined,
  pathname: string,
) =>
  items?.map((item) => ({
    ...item,
    isActive: isNavItemActive(item.href, pathname),
  })) ?? [];
