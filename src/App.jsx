import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import { Guest, Private } from './components/Guards.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Send from './pages/Send.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Guest><Login /></Guest>} />
        <Route path="/signup" element={<Guest><Signup /></Guest>} />
        <Route path="/dashboard" element={<Private><Dashboard /></Private>} />
        <Route path="/u/:username" element={<Send />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
