import {
    Outlet
} from "react-router-dom";


function App() {

    return (

        <div className="d-flex flex-column min-vh-100">

          

            <main className="container py-4 flex-grow-1">

                <Outlet />

            </main>

           

        </div>
    );
}

export default App;
