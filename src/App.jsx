import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Products from './pages/Products';
import Transaction from './pages/Transaction';
import Dashboard from './pages/Dashboard';
import MyOrders from './pages/MyOrders';
import Reports from './pages/Reports';
import AddProduct from './pages/AddProduct';
import EditProduct from './pages/EditProduct';
import { getToken, getUser } from './services/api';

function ProtectedRoute({ children, adminOnly = false }) {
    const token = getToken();
    const user = getUser();
    if (!token) return <Navigate to="/login" replace />;
    if (adminOnly && user?.role !== 'admin') return <Navigate to="/products" replace />;
    return children;
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
                <Route path="/products" element={<ProtectedRoute><Products /></ProtectedRoute>} />
                <Route path="/transaction" element={<ProtectedRoute><Transaction /></ProtectedRoute>} />
                <Route path="/my-orders" element={<ProtectedRoute><MyOrders /></ProtectedRoute>} />
                <Route path="/dashboard" element={<ProtectedRoute adminOnly><Dashboard /></ProtectedRoute>} />
                <Route path="/reports" element={<ProtectedRoute adminOnly><Reports /></ProtectedRoute>} />
                <Route path="/products/new" element={<ProtectedRoute adminOnly><AddProduct /></ProtectedRoute>} />
                <Route path="/products/edit/:id" element={<ProtectedRoute adminOnly><EditProduct /></ProtectedRoute>} />
                <Route path="/" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;