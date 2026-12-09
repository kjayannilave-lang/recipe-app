
import { createBrowserRouter } from "react-router-dom";

import App from "./App";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AddRecipe from "./pages/AddRecipe";
import MyProfile from "./pages/MyProfile";
import EditProfile from "./pages/EditProfile";

const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        children: [
            {
                index: true,
                element: <Login />
            },
            {
                path: "login",
                element: <Login />
            },
            {
                path: "register",
                element: <Register />
            },
            {
                path: "dashboard",
                element: <Dashboard />
            },

            // ADD RECIPE ROUTE - ADD HERE
            {
                path: "add-recipe",
                element: <AddRecipe />
            },

            {
                path: "my-recipes",
                element: <MyProfile />
            },
            {
                path: "profile",
                element: <EditProfile />
            },
            {
                path: "*",
                element: <h2>Page Not Found (404)</h2>
            }
        ]
    }
]);

export default router;



