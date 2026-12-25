import {
  HomeOutlined,
  MergeCellsOutlined,
  ProductOutlined,
  ShoppingCartOutlined,
  DatabaseOutlined,
  TeamOutlined,
  StarOutlined,
} from "@ant-design/icons";

export const routerAdmin = [
  {
    id: 0,
    path: "/",
    content: "Dashboard",
    icon: <HomeOutlined />,
  },
  {
    id: 1,
    path: "/product-list",
    content: "Products",
    icon: <ProductOutlined />,
  },
  {
    id: 2,
    path: "/category",
    content: "Categories",
    icon: <MergeCellsOutlined />,
  },
  {
    id: 3,
    path: "/order",
    content: "Orders",
    icon: <ShoppingCartOutlined />,
  },
  {
    id: 4,
    path: "/inventory",
    content: "Inventory",
    icon: <DatabaseOutlined />,
  },
  {
    id: 5,
    path: "/customer",
    content: "Customers",
    icon: <TeamOutlined />,
  },
  {
    id: 6,
    path: "/review",
    content: "Reviews",
    icon: <StarOutlined />,
  },
];
