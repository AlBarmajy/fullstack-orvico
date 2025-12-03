import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter} from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
// import 'bootstrap-icons/font/bootstrap-icons.css';

import App from './App.jsx'
import './index.css'
import { PostProvider } from "./Context/PostService.jsx";


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename="/Our_ORVICO">
      <PostProvider>
        <App />
      </PostProvider>
    </BrowserRouter>
  </StrictMode>,
)
