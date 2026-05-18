interface MenuItem {
  routePath: string;
  [key: string]: any;
}

interface MenuData {
  items: MenuItem[];
  [key: string]: any;
}

// is active parent check
export const isActiveParent = (data: MenuData[] = [], path: string): boolean => {
  if (data?.length !== 0) {
    return data?.some(({ items }) =>
      items?.some(
        (menu: MenuItem) =>
          menu.routePath?.split("/")[1]?.replace(/\/\d+/, "") ===
          path?.split("/")[1]?.replace(/\/\d+/, "")
      )
    );
  }
  return false;
};

// is active parent childe check
export const isActiveParentChaild = (data: MenuItem[] = [], path: string): boolean => {
  if (data?.length !== 0) {
    return data?.some(
      (menu: MenuItem) =>
        menu.routePath.replace(/\/\d+/, "") === path.replace(/\/\d+/, "")
    );
  }
  return false;
};

// is active link check
export const isActiveLink = (menuPath: string, routePath: string): boolean => {
  if (menuPath && routePath) {
    return menuPath.replace(/\/\d+/, "") === routePath.replace(/\/\d+/, "");
  }
  return false;
};
