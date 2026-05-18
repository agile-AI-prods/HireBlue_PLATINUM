import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    menu: true, // Sidebar visible by default
    chatSidebar: false,
    adminSidebarCollapsed: false, // Admin sidebar expanded by default
};

export const toggleSlice = createSlice({
    name: "toggle",
    initialState,
    reducers: {
        menuToggle: (state) => {
            console.log('Redux menuToggle called! Current state:', state.menu);
            state.menu = !state.menu;
            console.log('Redux menuToggle after! New state:', state.menu);
        },
        chatSidebarToggle: (state) => {
            state.chatSidebar = !state.chatSidebar;
        },
        adminSidebarToggle: (state) => {
            console.log('Redux adminSidebarToggle called! Current state:', state.adminSidebarCollapsed);
            state.adminSidebarCollapsed = !state.adminSidebarCollapsed;
            console.log('Redux adminSidebarToggle after! New state:', state.adminSidebarCollapsed);
        },
    },
});

export const { menuToggle, chatSidebarToggle, adminSidebarToggle } = toggleSlice.actions;
export default toggleSlice.reducer;
