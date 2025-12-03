import '@fortawesome/fontawesome-free/css/all.min.css'
import './App.css'
import { useRoutes } from 'react-router-dom'
import Routes from './Routes.jsx'
import UserContextProvider from './Context/UserContext.jsx'

function App() {
  const element= useRoutes(Routes);
  return <UserContextProvider>
          {element}
  </UserContextProvider> ;
  }

  export default App