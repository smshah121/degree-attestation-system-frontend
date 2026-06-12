import { Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import StudentDashboard from './component/student/StudentDashboard'
import HomePage from './component/Home/HomePage'
import AdminDashboard from './component/admin/AdminDashboard'
import OAuthSuccess from "./pages/OAuthSuccess"
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'

const App = () => {
  return (
    <>
     <Routes>
      <Route path="/login" element={<Login/>} />
      <Route path='/signup' element={<Signup/>}/>
      <Route path='/' element={<HomePage/>}/>
       <Route path="/oauth-success" element={<OAuthSuccess/>} />
      <Route path="/student-dashboard" element={<StudentDashboard/>}/>
      <Route path="/admin-dashboard" element={<AdminDashboard/>}/>
    </Routes>
    <ToastContainer 
        position="top-center" // 👈 Slides down cleanly from the exact top-middle of the viewport
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored" // 👈 CRITICAL: This fills the entire background with solid Green/Red instead of just a tiny edge icon!
      />
    </>
   
    
  )
}

export default App