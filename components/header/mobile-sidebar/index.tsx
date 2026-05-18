"use client";

import {

  Sidebar,
  Menu,
  MenuItem,
  SubMenu,
} from "react-pro-sidebar";

import mobileMenuData from "../../../data/mobileMenuData";
import SidebarFooter from "./SidebarFooter";
import SidebarHeader from "./SidebarHeader";
import {
  isActiveLink,
  isActiveParentChaild,
} from "../../../utils/linkActiveChecker";
import { usePathname, useRouter } from "next/navigation";


const Index = () => {

  const router = useRouter()


  return (
    <div
      className="offcanvas offcanvas-start mobile_menu-contnet"
      tabIndex={-1}
      id="offcanvasMenu"
      data-bs-scroll="true"
    >
      <SidebarHeader />
      {/* End pro-header */}

      
        <Sidebar>
          <Menu>
            {mobileMenuData.map((item) => {
              // If item has only one sub-item and the label matches the sub-item name, make it a direct link
              if (item.items.length === 1 && item.label === item.items[0].name) {
                return (
                  <MenuItem
                    onClick={() => router.push(item.items[0].routePath)}
                    className={
                      isActiveLink(item.items[0].routePath, usePathname())
                        ? "menu-active-link"
                        : ""
                    }
                    key={item.id}
                  >
                    {item.label}
                  </MenuItem>
                );
              }
              
              // Otherwise, use SubMenu for items with multiple sub-items or different names
              return (
                <SubMenu
                  className={
                    isActiveParentChaild(item.items, usePathname())
                      ? "menu-active"
                      : ""
                  }
                  label={item.label}
                  key={item.id}
                >
                  {item.items.map((menuItem, i) => (
                    <MenuItem
                      onClick={() => router.push(menuItem.routePath)}
                      className={
                        isActiveLink(menuItem.routePath, usePathname())
                          ? "menu-active-link"
                          : ""
                      }
                      key={i}
                    >
                      {menuItem.name}
                    </MenuItem>
                  ))}
                </SubMenu>
              );
            })}
          </Menu>
        </Sidebar>


      <SidebarFooter />
    </div>
  );
};

export default Index;