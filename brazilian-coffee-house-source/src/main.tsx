import { createRoot } from 'react-dom/client'
import { seed } from './seed'
import Shop from './Shop'
import './styles.css'

createRoot(document.getElementById('root')!).render(<Shop state={seed}/>)
