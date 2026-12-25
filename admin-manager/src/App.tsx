import ConfigProviderTheme from "@/components/config";
import { SiderTheme } from "antd/es/layout/Sider";
import { useState } from "react";
import {
  Navigate,
  RouterProvider,
  createBrowserRouter,
} from "react-router-dom";
import { ToastContainer } from "react-toastify";
import GlobalStyle from "./GlobalStyles/GlobalStyle";
import { ThemeContext } from "./hook/useContext";
import { useAppSelector } from "./hook/useHookRedux";
import Index from "./routes";
import ErrorPage from "./routes/ErrorPage";
import {
  Authentication,
  CategoryList,
  CustomerDetail,
  CustomerList,
  Inventory,
  ReviewList,
  Checkout,
  MyOrderDetail,
  MyOrders,
  OrderDetail,
  OrderList,
  CreateCategory,
  CreateProduct,
  EditCategory,
  EditProduct,
  ProductDetail,
  ProductDetailSlug,
  ProductList,
  Profile,
  RootDefault,
  UpdateProfile,
} from "./routes/importRoot";

function App() {
  const [themeContext, setTheme] = useState<SiderTheme>(
    (localStorage.getItem("theme") as SiderTheme) || "light"
  );
  const user = useAppSelector((state) => state.auth.login.currentUser);
  const role: any = user?.user?.role;
  const routerAdmin = createBrowserRouter([
    {
      path: "/",
      element:
        user === undefined ? <Navigate to="/auth/login" /> : <RootDefault />,
      errorElement: <ErrorPage />,
      children: [
        { index: true, element: <Index /> },
        {
          path: "/product-list",
          element: <ProductList />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/product-list/edit/:id",
          element: <EditProduct />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/product-list/create",
          element: <CreateProduct />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/category",
          element: <CategoryList />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/category/create",
          element: <CreateCategory />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/category/edit/:id",
          element: <EditCategory />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/profile",
          element: <Profile />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/profile/update",
          element: <UpdateProfile />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/order",
          element: <OrderList />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/order/:id",
          element: <OrderDetail />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/inventory",
          element: <Inventory />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/review",
          element: <ReviewList />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/customer",
          element: <CustomerList />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/customer/:id",
          element: <CustomerDetail />,
          errorElement: <ErrorPage />,
        },
      ],
    },
    {
      path: "/auth/register",
      element: <Authentication />,
      errorElement: <ErrorPage />,
    },
    {
      path: "/auth/login",
      element: <Authentication />,
      errorElement: <ErrorPage />,
    },
    {
      path: "/auth/forgot-password",
      element: <Authentication />,
      errorElement: <ErrorPage />,
    },
    {
      path: "/auth/reset-password",
      element: <Authentication />,
      errorElement: <ErrorPage />,
    },
  ]);
  const routerUser = createBrowserRouter([
    {
      path: "/",
      element:
        user === undefined ? <Navigate to="/auth/login" /> : <RootDefault />,
      errorElement: <ErrorPage />,
      children: [
        {
          index: true,
          element: <ProductDetail />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/product-detail/:name",
          element: <ProductDetailSlug />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/profile",
          element: <Profile />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/profile/update",
          element: <UpdateProfile />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/checkout",
          element: <Checkout />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/orders",
          element: <MyOrders />,
          errorElement: <ErrorPage />,
        },
        {
          path: "/orders/:id",
          element: <MyOrderDetail />,
          errorElement: <ErrorPage />,
        },
      ],
    },
    {
      path: "/auth/login",
      element: <Authentication />,
      errorElement: <ErrorPage />,
    },
    {
      path: "/auth/forgot-password",
      element: <Authentication />,
      errorElement: <ErrorPage />,
    },
    {
      path: "/auth/reset-password",
      element: <Authentication />,
      errorElement: <ErrorPage />,
    },
    {
      path: "/auth/register",
      element: <Authentication />,
      errorElement: <ErrorPage />,
    },
  ]);

  return (
    <ConfigProviderTheme config={themeContext} role={role}>
      <GlobalStyle>
        <ToastContainer
          position="top-center"
          autoClose={2000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
        <ThemeContext.Provider value={{ themeContext, setTheme }}>
          {role === "ADMIN" ? (
            <RouterProvider router={routerAdmin} />
          ) : (
            <RouterProvider router={routerUser} />
          )}
        </ThemeContext.Provider>
      </GlobalStyle>
    </ConfigProviderTheme>
  );
}

export default App;
