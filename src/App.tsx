import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Dashboard } from './pages/Dashboard';
import { TopicPage } from './pages/TopicPage';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen text-gray-100 font-sans selection:bg-purple-500/30 selection:text-white">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/topic/:topicId" element={<TopicPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;