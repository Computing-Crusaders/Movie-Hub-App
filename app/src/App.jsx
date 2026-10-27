import Navbar from './components/Navbar'
import SearchBar from './components/SearchBar'
import './App.css'

function App() {
  return (
    <>
      <Navbar />

      <main>
        <h1>MovieHub</h1>
        <SearchBar />
      </main>
    </>
  )
}

export default App