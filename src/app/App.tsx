import RootLayout from "../shared/layout/RootLayout";
import FeedPage from "../features/feed/pages/FeedPage";
import NotFound from "../pages/NotFound";
import AuthPage from "../features/auth/pages/AuthPage";
import {createBrowserRouter, RouterProvider} from "react-router-dom"
import { ToastContainer} from 'react-toastify';
import PostDetailsPage from "../features/posts/pages/PostDetailsPage";
import ProfilePage from "../features/profile/pages/ProfilePage";
import ChangePasswordPage from "../features/auth/pages/ChangePasswordPage";
import NotificationsPage from "../features/notifications/pages/NotificationsPage";

export default function App() {
 const router = createBrowserRouter([
   { path:"/", element: <AuthPage /> }, 
  {
    element: <RootLayout />,
    errorElement: <NotFound />, 
    children: [
      { path: '/feed', element: <FeedPage /> },
      { path: "/profile", element: <ProfilePage /> },
      { path: "/notifications", element: <NotificationsPage /> },
      { path: "/profile/:id", element: <ProfilePage /> },
      { path: "/change-password", element: <ChangePasswordPage /> },
      { path: '/posts/:id', element: <PostDetailsPage /> },
    ],
  },
  {
    path: '*',
    element: <NotFound />,}
]);

  return (
    <div>
       <ToastContainer />
      <RouterProvider router={router}></RouterProvider>
    </div>
  )
}

