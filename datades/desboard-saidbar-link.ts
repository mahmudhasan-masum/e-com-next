export type SidebarLinkType = {
    label: string;
    link?: string;
    children?: {
        label: string;
        link: string;
    }[];
}

export const sidebarLinks: SidebarLinkType[] = [
    {
        label: "Dashboard",
        link: "/back-end",
    },
    {
        label: "Products",
        children: [
            {
                label: "All Products",
                link: "/back-end/products",
            },
            {
                label: "Add Product",
                link: "/back-end/products/create",
            },
        ],
    },
    {
        label: "Orders",
        children: [
            {
                label: "All Orders",
                link: "/back-end/orders",
            },
            {
                label: "Pending Orders",
                link: "/back-end/orders/pending",
            },
        ],
    },
    {
        label: "Users",
        link: "/back-end/users",
    },
    {
        label: "Email",
        children: [
            {
                label: "Send Email",
                link: "/back-end/email",
            },
            {
                label: "Email History",
                link: "/back-end/email/history",
            },
        ],
    },
    {
        label: "Settings",
        link: "/back-end/settings",
    },
    {
        label: "Profile",
        link: "/back-end/profile",
    },
];