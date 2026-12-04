import './styles/App.css'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import RegisterPage from './pages/RegisterPage'
import { AuthProvider } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import AuthRequire from './components/AuthRequire'
import { BicyclesProvider } from './context/BicyclesContext'
import BicycleFormPage from './pages/BicycleFormPage'
import BicyclePage from './pages/Bicyclepage'
import { ImagesProvider } from './context/ImagesContext'
import { MaintenancesProvider } from './context/MaintenancesContext'
import MaintenanceFormPage from './pages/MaintenanceFormPage'
import MaintenancePage from './pages/MaintenancePage'
import MaintenancesPage from './pages/MaintenancesPage'

const App = () => {
  return (
    <AuthProvider>
      <ImagesProvider>
        <BicyclesProvider>
          <MaintenancesProvider>
            <BrowserRouter>
              <div className='container'>
                <Header />
                <Routes>
                  <Route element={<AuthRequire />}>
                    <Route path='/' element={<HomePage />} />
                    <Route path='/bicycles' element={<HomePage />} />
                    <Route path='/bicycles/new' element={<BicycleFormPage />} />
                    <Route path='/bicycles/:id' element={<BicyclePage />} />
                    <Route path='/bicycles/:id/edit' element={<BicycleFormPage />} />
                    <Route path='/bicycles/:bicycleId/maintenances/new' element={<MaintenanceFormPage />} />
                    <Route path='/bicycles/:bicycleId/maintenances/:id' element={<MaintenancePage />} />
                    <Route path='/bicycles/:bicycleId/maintenances/:id/edit' element={<MaintenanceFormPage />} />
                    <Route path='/maintenances' element={<MaintenancesPage />} />
                  </Route>
                  <Route path='/register' element={<RegisterPage />} />
                  <Route path='/login' element={<LoginPage />} />
                </Routes>
              </div>
            </BrowserRouter>
          </MaintenancesProvider>
        </BicyclesProvider>
      </ImagesProvider>
    </AuthProvider>
  )
}

export default App
